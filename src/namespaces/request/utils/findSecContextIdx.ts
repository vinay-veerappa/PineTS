// SPDX-License-Identifier: AGPL-3.0-only

export function findSecContextIdx(
    myOpenTime: number,
    myCloseTime: number,
    openTime: number[],
    closeTime: number[],
    lookahead: boolean = false,
    isRealtime: boolean = false
): number {
    const len = openTime.length;
    if (len === 0) return -1;

    // Binary search for the rightmost index with openTime[i] <= myOpenTime (O(log M)).
    let lo = 0;
    let hi = len;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (openTime[mid] <= myOpenTime) lo = mid + 1;
        else hi = mid;
    }
    let i = lo - 1;
    if (i < 0 || !(myOpenTime < closeTime[i])) {
        return -1;
    }
    // Preserve first-match semantics if adjacent secondary bars ever overlap.
    while (i > 0 && openTime[i - 1] <= myOpenTime && myOpenTime < closeTime[i - 1]) {
        i--;
    }

    if (lookahead) {
        return i;
    }
    // For lookahead=false (default):
    // If the HTF bar is closed (myCloseTime >= closeTime[i]), we can use its value (i).
    // If the HTF bar is still open, we must use the previous bar (i-1) to avoid future leak.
    // Exception: on the realtime (last) bar, TradingView returns the current developing
    // HTF values (i) — lookahead_off only prevents future leak on historical bars.
    if (isRealtime) {
        return i;
    }
    return myCloseTime >= closeTime[i] ? i : i - 1;
}
