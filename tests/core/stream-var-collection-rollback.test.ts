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
        closeTime: openFuture ? Date.now() + 600_000 : baseTime + (i + 1) * MINUTE - 1,
    };
}

/**
 * Regression tests for streaming rollback of `var` values that are mutated in place:
 * Pine arrays, maps, matrices and UDT instances live by reference in the variable's
 * Series, so snapshotting only the reference let mutations made by a discarded execution
 * of the forming bar leak into the next tick and compound on every live update
 * (the Candle Science indicator's `var array<Triplet> hist` grew once per tick).
 */
describe('stream() rollback of in-place-mutated var collections', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    async function runTicks(
        source: string,
        opts: { n?: number; ticks?: number; extraBar?: boolean } = {},
    ) {
        vi.useFakeTimers();
        const N = opts.n ?? 8;
        const ticks = opts.ticks ?? 6;
        const baseTime = Date.now() - N * MINUTE;
        const candles = Array.from({ length: N }, (_, i) => makeCandle(i, baseTime, undefined, i === N - 1));
        let tick = 0;
        let appended = false;
        const provider = {
            getMarketData: async (_ticker: string, _tf: string, _limit?: number, sDate?: number) => {
                const lastOpen = candles[N - 1].openTime;
                if (sDate !== undefined && sDate >= lastOpen) {
                    if (opts.extraBar && !appended && tick === ticks - 2) {
                        appended = true;
                        // Close the forming bar and open a new one.
                        const next = makeCandle(N, baseTime, 500, true);
                        candles.push(next);
                        const prev = { ...candles[N - 1], closeTime: next.openTime };
                        candles[N - 1] = prev;
                    }
                    tick++;
                    const last = candles[candles.length - 1];
                    return [{ ...last, close: 200 + tick, high: Math.max(last.high, 200 + tick) }];
                }
                return candles;
            },
            getSymbolInfo: async () => null,
        };

        const pine = new PineTS(provider as any, 'TEST', '1');
        const emissions: number[] = [];
        let lastCtx: any = null;
        let streamErr: any = null;
        const evt = pine.stream(source, { pageSize: N, live: true, interval: 100, minTickDelayMs: 0 });
        evt.on('error', (err: any) => {
            streamErr = err;
        });
        evt.on('data', (ctx: any) => {
            lastCtx = ctx;
            const series = ctx.plots['N'];
            if (series && series.data.length > 0) emissions.push(series.data[series.data.length - 1].value);
        });

        const wanted = ticks + 1;
        for (let i = 0; i < wanted + 4 && emissions.length < wanted; i++) {
            await vi.advanceTimersByTimeAsync(150);
        }
        evt.stop();
        expect(streamErr).toBeNull();
        return { emissions, lastCtx, count: emissions.length };
    }

    it('var array appended on the forming bar does not grow across live ticks', async () => {
        const { emissions, count } = await runTicks(`
//@version=6
indicator("t")
var array<float> hist = array.new<float>()
if bar_index >= 2
    hist.push(close)
plot(hist.size(), "N")
`);
        expect(count).toBeGreaterThanOrEqual(3);
        expect(new Set(emissions).size).toBe(1);
        expect(emissions[0]).toBe(6); // N - 2 bars collected: the forming bar's push is rolled back, not duplicated
    });

    it('var array grows by exactly one when a new bar opens after live ticks', async () => {
        const { emissions } = await runTicks(
            `
//@version=6
indicator("t")
var array<float> hist = array.new<float>()
if bar_index >= 2
    hist.push(close)
if barstate.islast
    hist.set(hist.size() - 1, close * 2)
plot(hist.size(), "N")
`,
            { ticks: 6, extraBar: true },
        );
        const first = emissions[0];
        const last = emissions[emissions.length - 1];
        expect(first).toBe(6);
        expect(last).toBe(7);
    });

    it('var map mutated on the last bar does not drift across live ticks', async () => {
        const { emissions } = await runTicks(`
//@version=6
indicator("t")
var map<string, int> m = map.new<string, int>()
if barstate.islast
    m.put("k" + str.tostring(bar_index), 1)
plot(m.size(), "N")
`);
        expect(new Set(emissions).size).toBe(1);
        expect(emissions[0]).toBe(1);
    });

    it('var UDT field mutated on the last bar does not drift across live ticks', async () => {
        const { emissions } = await runTicks(`
//@version=6
indicator("t")
type Counter
    int n
var Counter c = Counter.new(0)
if barstate.islast
    c.n += 1
plot(c.n, "N")
`);
        expect(new Set(emissions).size).toBe(1);
        expect(emissions[0]).toBe(1);
    });

    it('var matrix mutated on the last bar does not drift across live ticks', async () => {
        const { emissions } = await runTicks(`
//@version=6
indicator("t")
var matrix<float> m = matrix.new<float>(1, 1, 0)
if barstate.islast
    m.set(0, 0, 1)
plot(m.get(0, 0), "N")
`);
        expect(new Set(emissions).size).toBe(1);
        expect(emissions[0]).toBe(1);
    });
});
