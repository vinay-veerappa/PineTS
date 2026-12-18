import { describe, it, expect, vi, afterEach } from 'vitest';
import { PineTS } from '../../src/PineTS.class';

const MIN = 60_000;
const HOUR = 3_600_000;

/**
 * `request.security` reads a secondary context's per-bar values from
 * `secContext.params[name][barIndex]`, a plain array advanced by one trailing copy per bar.
 * `updateTail()` re-executes the last secondary bar; if that plain array is not truncated and
 * restored alongside the Series state, the new value lands in the trailing copy and the
 * secondary's own bar index keeps the stale value forever.
 */
describe('request.security secondary params rollback on updateTail', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('refreshes a tuple security value when the forming HTF bar is updated', async () => {
        vi.useFakeTimers();
        const base = Date.UTC(2026, 0, 15, 16, 15, 0); // 16:15 forming 1m bar; 16:00 forming 60m bar
        vi.setSystemTime(base + 30_000);

        const bars1m: Array<{ time: number; open: number; high: number; low: number; close: number; volume: number }> = [];
        for (let t = base - 3 * HOUR; t <= base; t += MIN) {
            const i = (t - (base - 3 * HOUR)) / MIN;
            const p = 100 + i * 0.1;
            bars1m.push({ time: t, open: p, high: p + 0.5, low: p - 0.5, close: p + 0.2, volume: 1 });
        }

        const agg60 = () => {
            const out: Array<{ time: number; open: number; high: number; low: number; close: number; volume: number; closeTime: number }> = [];
            for (const b of bars1m) {
                const t = Math.floor(b.time / HOUR) * HOUR;
                let cur = out[out.length - 1];
                if (!cur || cur.time !== t) {
                    cur = { time: t, open: b.open, high: b.high, low: b.low, close: b.close, volume: 0, closeTime: t + HOUR };
                    out.push(cur);
                } else {
                    cur.high = Math.max(cur.high, b.high);
                    cur.low = Math.min(cur.low, b.low);
                    cur.close = b.close;
                    cur.volume += b.volume;
                }
            }
            return out;
        };

        const provider = {
            getMarketData: async (_ticker: string, tf: string, _limit?: number, sDate?: number) => {
                if (String(tf) === '60') {
                    return agg60()
                        .filter((b) => sDate == null || b.time >= sDate)
                        .map((b) => ({ openTime: b.time, open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume, closeTime: b.closeTime }));
                }
                return bars1m
                    .filter((b) => sDate == null || b.time >= sDate)
                    .map((b) => ({ openTime: b.time, open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume, closeTime: b.time + MIN }));
            },
            getSymbolInfo: async () => null,
        };

        const pine = new PineTS(provider as any, 'TEST', '1');
        const ctx = await pine.run(`
//@version=6
indicator("t")
f() =>
    [close, nz(close[1], close), barstate.isconfirmed]
[v, prev, confirmed] = request.security(syminfo.tickerid, "60", f(), lookahead = barmerge.lookahead_off)
plot(v, "v")
plot(prev, "prev")
plot(confirmed ? 1 : 0, "confirmed")
`);

        const lastValue = (key: string) => {
            const series = ctx.plots[key].data;
            return series[series.length - 1].value;
        };
        const initialClose = bars1m[bars1m.length - 1]!.close;
        const prevBefore = lastValue('prev');
        expect(lastValue('v')).toBeCloseTo(initialClose, 6);
        expect(lastValue('confirmed')).toBe(0); // developing 60m bar is not confirmed

        // Live tick: forming 1m bar trades higher, moving the developing 60m bar's close.
        const last = bars1m[bars1m.length - 1]!;
        last.close += 2;
        last.high = Math.max(last.high, last.close);
        const updated = await pine.updateTail(ctx);
        expect(updated).toBe(true);

        // The developing HTF bar's refreshed close must appear on the chart's last bar.
        expect(lastValue('v')).toBeCloseTo(initialClose + 2, 6);
        expect(lastValue('prev')).toBeCloseTo(prevBefore, 6); // previous 60m bar's close untouched
        expect(lastValue('confirmed')).toBe(0);
    });
});
