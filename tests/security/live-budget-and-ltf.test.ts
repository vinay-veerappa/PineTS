// SPDX-License-Identifier: AGPL-3.0-only

import { describe, expect, it } from 'vitest';
import { PineTS } from '../../src/PineTS.class';
import type { IProvider } from '../../src/marketData/IProvider';
import { findSecContextIdx } from '../../src/namespaces/request/utils/findSecContextIdx';
import { findLTFContextIdx } from '../../src/namespaces/request/utils/findLTFContextIdx';

describe('live streaming budget reset & incremental LTF fast path', () => {
    it('applies constructor budget options before eager _loadData', async () => {
        const candles = Array.from({ length: 120 }, (_, i) => ({
            openTime: 1_700_000_000_000 + i * 60_000,
            closeTime: 1_700_000_000_000 + (i + 1) * 60_000,
            open: 100 + i, high: 101 + i, low: 99 + i, close: 100 + i, volume: 10,
        }));
        const provider: IProvider = {
            getMarketData: async () => candles,
            getSymbolInfo: async () => ({ ticker: 'TEST', tickerid: 'TEST', mintick: 0.25 } as any),
        };
        const pine = new PineTS(provider, 'TEST', '1', 120, undefined, undefined, {
            maxProviderRawBars: 500,
            maxBars: 500,
            maxMemoryBytes: 128 * 1024 * 1024,
        });
        await pine.ready();
        const ctx = await pine.run(`//@version=5\nindicator("t")\nplot(close, "p")`);
        expect(ctx.plots.p.data).toHaveLength(120);
    });

    it('resets per-tick budget counters and uses incremental tail updates on security_lower_tf fast path', async () => {
        const base = Date.UTC(2026, 0, 5, 14, 30, 0);
        const bars5m = Array.from({ length: 10 }, (_, i) => ({
            openTime: base + i * 300_000,
            closeTime: base + (i + 1) * 300_000,
            open: 100 + i, high: 105 + i, low: 95 + i, close: 102 + i, volume: 100,
        }));
        const bars30s = Array.from({ length: 100 }, (_, i) => ({
            openTime: base + i * 30_000,
            closeTime: base + (i + 1) * 30_000,
            open: 100 + Math.floor(i / 10), high: 106 + Math.floor(i / 10), low: 94 + Math.floor(i / 10),
            close: 101 + (i % 10), volume: 10,
        }));

        const secCalls: Array<{ sDate?: number; eDate?: number }> = [];
        let tick = 0;
        const provider: IProvider = {
            getMarketData: async (_ticker, tf, _limit, sDate, eDate) => {
                if (tf === '30S' || tf === '30s') {
                    secCalls.push({ sDate, eDate });
                    if (sDate != null && eDate == null) {
                        const tail = bars30s.filter((b) => b.openTime >= sDate);
                        return tail.map((b) => ({ ...b, high: b.high + tick }));
                    }
                    return bars30s.map((b) => ({ ...b }));
                }
                if (sDate != null) {
                    tick++;
                    const last = { ...bars5m[bars5m.length - 1], close: 102 + 9 + tick, high: 105 + 9 + tick };
                    bars5m[bars5m.length - 1] = last;
                    return [last];
                }
                return bars5m.map((b) => ({ ...b }));
            },
            getSymbolInfo: async () => ({ ticker: 'NQ', tickerid: 'NQ', mintick: 0.25 } as any),
        };

        // Tight providerRawBars ceiling (150): initial load is 10 + 100 = 110 bars.
        // Without incremental LTF tail + per-tick reset, tick 2 would immediately
        // exceed 150 raw bars (110 + 100 = 210 > 150).
        const pine = new PineTS(provider, 'NQ', '5', 10, undefined, undefined, {
            maxProviderRawBars: 150,
            maxProviderCalls: 10,
            maxBars: 20,
        });

        const source = `//@version=5
indicator("ltf-fast")
hArr = request.security_lower_tf(syminfo.tickerid, "30S", high)
plot(array.size(hArr) > 0 ? array.max(hArr) : na, "hmax")`;

        const emissions: number[] = [];
        await new Promise<void>((resolve, reject) => {
            const handle = pine.stream(source, { live: true, interval: 10, minTickDelayMs: 0, pageSize: 10 });
            handle.on('error', (err: any) => {
                handle.stop();
                reject(err);
            });
            handle.on('data', (ctx: any) => {
                const pts = ctx.fullContext.plots.hmax.data;
                emissions.push(pts[pts.length - 1].value);
                if (emissions.length >= 4) {
                    handle.stop();
                    resolve();
                } else {
                    handle.wake();
                }
            });
        });

        expect(emissions.length).toBeGreaterThanOrEqual(4);
        // Tick 1 was initial load (eDate set); subsequent ticks must be incremental tail polls (eDate undefined)
        expect(secCalls.length).toBeGreaterThanOrEqual(4);
        expect(secCalls[0].eDate).toBeDefined();
        for (let i = 1; i < secCalls.length; i++) {
            expect(secCalls[i].eDate).toBeUndefined();
            expect(secCalls[i].sDate).toBe(bars30s[bars30s.length - 1].openTime);
        }
        // Values should reflect updated live highs
        expect(emissions[emissions.length - 1]).toBeGreaterThan(emissions[0]);
    });

    it('returns a tuple of empty PineArrayObjects when a tuple security_lower_tf bar has zero LTF bars', async () => {
        const base = Date.UTC(2026, 0, 5, 14, 30, 0);
        const bars5m = Array.from({ length: 10 }, (_, i) => ({
            openTime: base + i * 300_000,
            closeTime: base + (i + 1) * 300_000,
            open: 100 + i, high: 105 + i, low: 95 + i, close: 102 + i, volume: 100,
        }));
        // Only supply 30S bars for the LAST 2 chart bars; bars 0..7 have 0 LTF bars.
        const bars30s = Array.from({ length: 20 }, (_, i) => ({
            openTime: base + 8 * 300_000 + i * 30_000,
            closeTime: base + 8 * 300_000 + (i + 1) * 30_000,
            open: 108, high: 112, low: 104, close: 110, volume: 5,
        }));
        const provider: IProvider = {
            getMarketData: async (_t, tf) => (tf === '30S' || tf === '30s' ? bars30s : bars5m),
            getSymbolInfo: async () => ({ ticker: 'NQ', tickerid: 'NQ', mintick: 0.25 } as any),
        };
        const pine = new PineTS(provider, 'NQ', '5', 10);
        const ctx = await pine.run(`//@version=5
indicator("ltf-empty-tuple")
[hArr, lArr] = request.security_lower_tf(syminfo.tickerid, "30S", [high, low])
plot(array.size(hArr) + array.size(lArr), "cnt")`);
        const pts = ctx.plots.cnt.data;
        expect(pts).toHaveLength(10);
        expect(pts[0].value).toBe(0);
        expect(pts[9].value).toBe(20);
    });

    it('binary search findSecContextIdx and findLTFContextIdx match linear scans across all bars', () => {
        const htfOpen = Array.from({ length: 200 }, (_, i) => i * 300_000);
        const htfClose = htfOpen.map((t) => t + 300_000);
        const ltfOpen = Array.from({ length: 1000 }, (_, i) => i * 60_000);
        const ltfClose = ltfOpen.map((t) => t + 60_000);

        for (let i = 0; i < ltfOpen.length; i++) {
            for (const lookahead of [false, true]) {
                for (const rt of [false, true]) {
                    const got = findSecContextIdx(ltfOpen[i], ltfClose[i], htfOpen, htfClose, lookahead, rt);
                    let expected = -1;
                    for (let k = 0; k < htfOpen.length; k++) {
                        if (htfOpen[k] <= ltfOpen[i] && ltfOpen[i] < htfClose[k]) {
                            expected = lookahead || rt ? k : (ltfClose[i] >= htfClose[k] ? k : k - 1);
                            break;
                        }
                    }
                    expect(got).toBe(expected);
                }
            }
        }

        for (let i = 0; i < htfOpen.length; i++) {
            for (const lookahead of [false, true]) {
                const got = findLTFContextIdx(htfOpen[i], htfClose[i], ltfOpen, ltfClose, lookahead);
                let expected = -1;
                for (let k = ltfOpen.length - 1; k >= 0; k--) {
                    if (ltfClose[k] <= htfClose[i] && ltfOpen[k] >= htfOpen[i]) {
                        if (lookahead) {
                            let j = k;
                            while (j > 0 && ltfOpen[j - 1] >= htfOpen[i]) j--;
                            expected = j;
                        } else {
                            expected = k;
                        }
                        break;
                    }
                    if (ltfClose[k] < htfOpen[i]) break;
                }
                expect(got).toBe(expected);
            }
        }
    });
});
