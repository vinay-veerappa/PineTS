import { describe, it, expect, vi, afterEach } from 'vitest';
import { PineTS } from '../../src/PineTS.class';

const MINUTE = 60_000;

function makeCandle(i: number, baseTime: number, closeOverride?: number, openFuture = false) {
    const close = closeOverride ?? 100 + i;
    return {
        open: close - 1,
        high: close + 1,
        low: close - 2,
        close,
        volume: 1000 + i,
        openTime: baseTime + i * MINUTE,
        // Keep the forming bar open in the future so stream() treats it as live
        closeTime: openFuture ? Date.now() + 600_000 : baseTime + (i + 1) * MINUTE - 1,
    };
}

describe('PineTS stream() plot rollback, stop timer cancellation, and empty-data guard', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('keeps plots[k].data.length equal to bar count across 20 live tick updates on the same forming bar', async () => {
        vi.useFakeTimers();
        const N = 5;
        const baseTime = Date.now() - N * MINUTE;
        const initialCandles = Array.from({ length: N }, (_, i) =>
            makeCandle(i, baseTime, undefined, i === N - 1),
        );

        let tick = 0;
        const provider = {
            getMarketData: async (_ticker: string, _tf: string, _limit?: number, sDate?: number) => {
                const lastOpen = initialCandles[N - 1].openTime;
                if (sDate !== undefined && sDate >= lastOpen) {
                    tick++;
                    return [makeCandle(N - 1, baseTime, 200 + tick, true)];
                }
                return initialCandles;
            },
            getSymbolInfo: async () => null,
        };

        const pine = new PineTS(provider as any, 'TEST', '1');
        const indicator = ($: any) => {
            const { close } = $.data;
            const { plot, plotchar } = $.pine;
            var count = 0;
            count = count + 1;
            plot(close, 'Close');
            plot(close, 'OffsetClose', { offset: -2 });
            plotchar(close > 0, 'Signal', 'x');
            plot(count, 'Count');
        };

        const observedCloseLengths: number[] = [];
        const observedOffsetLengths: number[] = [];
        const observedCharLengths: number[] = [];
        const observedCountLengths: number[] = [];
        let lastCtx: any = null;
        let streamErr: any = null;

        const evt = pine.stream(indicator, {
            pageSize: N,
            live: true,
            interval: 100,
            sourceMode: 'trustedJavaScript',
        });

        evt.on('error', (err: any) => {
            streamErr = err;
        });

        evt.on('data', (ctx: any) => {
            lastCtx = ctx;
            observedCloseLengths.push(ctx.plots['Close'].data.length);
            observedOffsetLengths.push(ctx.plots['OffsetClose'].data.length);
            observedCharLengths.push(ctx.plots['Signal'].data.length);
            observedCountLengths.push(ctx.plots['Count'].data.length);
        });

        // Initial page + 20 live ticks on the same forming bar
        for (let i = 0; i < 22 && observedCloseLengths.length < 21; i++) {
            await vi.advanceTimersByTimeAsync(1100);
        }
        evt.stop();

        expect(streamErr).toBeNull();
        expect(observedCloseLengths.length).toBeGreaterThanOrEqual(21);

        // Every single emission (initial + 20 live ticks) must keep plot lengths equal to N
        expect(observedCloseLengths.every((len) => len === N)).toBe(true);
        expect(observedOffsetLengths.every((len) => len === N)).toBe(true);
        expect(observedCharLengths.every((len) => len === N)).toBe(true);
        expect(observedCountLengths.every((len) => len === N)).toBe(true);

        // Historical points and offset metadata remain intact; forming bar reflects latest tick without var drift
        const closeData = lastCtx.plots['Close'].data;
        const offsetData = lastCtx.plots['OffsetClose'].data;
        const countData = lastCtx.plots['Count'].data;

        for (let i = 0; i < N - 1; i++) {
            expect(closeData[i].time).toBe(initialCandles[i].openTime);
            expect(closeData[i].value).toBe(initialCandles[i].close);
            expect(offsetData[i].options.offset).toBe(-2);
        }
        expect(closeData[N - 1].time).toBe(initialCandles[N - 1].openTime);
        expect(closeData[N - 1].value).toBe(200 + tick);
        expect(offsetData[N - 1].options.offset).toBe(-2);
        expect(countData[N - 1].value).toBe(N);
    });

    it('stop() immediately cancels pending sleep timer and exits without waiting interval', async () => {
        const N = 4;
        const baseTime = Date.now() - N * MINUTE;
        const candles = Array.from({ length: N }, (_, i) =>
            makeCandle(i, baseTime, undefined, i === N - 1),
        );

        let fetchCount = 0;
        const provider = {
            getMarketData: async (_ticker: string, _tf: string, _limit?: number, sDate?: number) => {
                fetchCount++;
                if (sDate !== undefined) return [];
                return candles;
            },
            getSymbolInfo: async () => null,
        };

        const pine = new PineTS(provider as any, 'TEST', '1');
        const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
        const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');

        const startMs = Date.now();
        let dataCount = 0;

        await new Promise<void>((resolve, reject) => {
            const evt = pine.stream(
                ($: any) => {
                    const { plot } = $.pine;
                    plot($.data.close, 'Close');
                },
                {
                    pageSize: N,
                    live: true,
                    interval: 10_000,
                    sourceMode: 'trustedJavaScript',
                },
            );

            evt.on('error', reject);
            evt.on('data', () => {
                dataCount++;
                // Schedule on next tick so stream() enters its 10_000ms sleep(interval)
                setTimeout(() => {
                    const clearCountBefore = clearTimeoutSpy.mock.calls.length;
                    const sleepTimersBefore = setTimeoutSpy.mock.calls.filter((call) => call[1] === 10_000).length;
                    expect(sleepTimersBefore).toBe(1);

                    evt.stop();

                    // Sleep timer must be cleared synchronously by stop()
                    expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThan(clearCountBefore);

                    // Give microtasks/event loop a short tick to confirm no extra fetches occur
                    setTimeout(() => {
                        try {
                            expect(dataCount).toBe(1);
                            expect(fetchCount).toBe(1);
                            expect(Date.now() - startMs).toBeLessThan(500);
                            resolve();
                        } catch (err) {
                            reject(err);
                        }
                    }, 20);
                }, 0);
            });
        });
    });

    it('handles empty initial data in _updateMarketData without throwing TypeError and seeds data cleanly', async () => {
        const baseTime = Date.now() - 3 * MINUTE;
        const delayedCandles = [
            makeCandle(0, baseTime, 101, false),
            makeCandle(1, baseTime, 102, false),
            makeCandle(2, baseTime, 103, true),
        ];

        let phase = 0;
        const provider = {
            getMarketData: async (_ticker: string, _tf: string, _limit?: number, sDate?: number) => {
                if (phase === 0) return [];
                if (phase === 1) return delayedCandles;
                if (sDate !== undefined && sDate >= delayedCandles[2].openTime) {
                    return [makeCandle(2, baseTime, 104, true)];
                }
                return delayedCandles;
            },
            getSymbolInfo: async () => null,
        };

        // 1) Direct _updateMarketData() call when data is empty
        const pineDirect = new PineTS(provider as any, 'TEST', '1');
        await pineDirect.ready();
        expect(pineDirect.data.length).toBe(0);

        const emptyRes = await (pineDirect as any)._updateMarketData();
        expect(emptyRes).toEqual({ newCandles: 0, updatedLastCandle: false });
        expect(pineDirect.data.length).toBe(0);

        phase = 1;
        const seededRes = await (pineDirect as any)._updateMarketData();
        expect(seededRes).toEqual({ newCandles: 3, updatedLastCandle: false });
        expect(pineDirect.data.length).toBe(3);
        expect(pineDirect.close).toEqual([101, 102, 103]);
        expect(pineDirect.openTime).toEqual(delayedCandles.map((c) => c.openTime));

        // 2) Live stream() starting with empty initial data seeds and streams cleanly
        vi.useFakeTimers();
        phase = 0;
        const pineStream = new PineTS(provider as any, 'TEST', '1');
        const emissions: number[] = [];
        let streamErr: any = null;

        const evt = pineStream.stream(
            ($: any) => {
                const { plot } = $.pine;
                plot($.data.close, 'Close');
            },
            { live: true, interval: 100, sourceMode: 'trustedJavaScript' },
        );
        evt.on('error', (e: any) => {
            streamErr = e;
        });
        evt.on('data', (ctx: any) => {
            emissions.push(ctx.plots['Close'].data.length);
        });

        // Empty poll -> yields null -> sleep(100)
        await vi.advanceTimersByTimeAsync(150);
        expect(emissions).toEqual([]);
        expect(streamErr).toBeNull();

        // Seed 3 bars
        phase = 1;
        await vi.advanceTimersByTimeAsync(150);
        expect(emissions).toEqual([3]);

        // Live tick on bar 2
        phase = 2;
        await vi.advanceTimersByTimeAsync(1200);
        evt.stop();

        expect(streamErr).toBeNull();
        expect(emissions).toEqual([3, 3]);
    });
});
