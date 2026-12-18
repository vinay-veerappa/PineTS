// SPDX-License-Identifier: AGPL-3.0-only

import { Series } from '../../../Series';

export function param(context: any) {
    return (source: any, index: any, name?: string) => {
        if (typeof source === 'string') return source;

        if (source instanceof Series) {
            if (index) {
                return new Series(source.data, source.offset + index);
            }
            return source;
        }

        if (!Array.isArray(source) && typeof source === 'object') return source;

        if (Array.isArray(source)) {
            if (!context.params[name]) {
                context.params[name] = [];
                context._varsVersion = (context._varsVersion ?? 0) + 1;
            }
            return new Series(source, index || 0);
        } else {
            let arr = context.params[name];
            if (!arr) {
                arr = [source];
                context.params[name] = arr;
                context._varsVersion = (context._varsVersion ?? 0) + 1;
            } else if (arr.length === 0) {
                arr.push(source);
            } else {
                arr[arr.length - 1] = source;
            }
            if (name !== undefined && !index) {
                const cache = context._paramSeries ?? (context._paramSeries = {});
                let s = cache[name];
                if (!s || s.data !== arr) {
                    s = new Series(arr, 0);
                    cache[name] = s;
                } else {
                    s.beforeStart = NaN;
                }
                return s;
            }
            return new Series(arr, index || 0);
        }
    };
}
