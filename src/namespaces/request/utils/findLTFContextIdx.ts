// SPDX-License-Identifier: AGPL-3.0-only

export function findLTFContextIdx(
    myOpenTime: number,
    myCloseTime: number,
    openTime: number[],
    closeTime: number[],
    lookahead: boolean = false,
    mainContextEDate?: number,
    gaps: boolean = false
): number {
    const len = openTime.length;
    if (len === 0) return -1;

    // Binary search for the rightmost index with openTime[i] <= myCloseTime (O(log M)).
    let lo = 0;
    let hi = len;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (openTime[mid] <= myCloseTime) lo = mid + 1;
        else hi = mid;
    }

    // Walk backward only across bars inside [myOpenTime, myCloseTime].
    for (let i = lo - 1; i >= 0; i--) {
        if (closeTime[i] <= myCloseTime && openTime[i] >= myOpenTime) {
            // Found the last intrabar for this chart bar.
            // lookahead=true returns the FIRST intrabar of the chart bar, with or without gaps
            // (TradingView, historical bars: 5m request on a 60m chart).
            if (lookahead) {
                let l = 0;
                let r = i;
                while (l < r) {
                    const m = (l + r) >>> 1;
                    if (openTime[m] < myOpenTime) l = m + 1;
                    else r = m;
                }
                return l;
            }

            // lookahead=false: return the last intrabar
            return i;
        }

        // Optimization: if the bar closes before our bar opens, we went too far back
        if (closeTime[i] < myOpenTime) {
            break;
        }
    }

    return -1;
}
