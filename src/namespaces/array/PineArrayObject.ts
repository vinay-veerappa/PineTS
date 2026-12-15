// SPDX-License-Identifier: AGPL-3.0-only
// This file is auto-generated. Do not edit manually.
// Run: npm run generate:array-index

import { abs as abs_factory } from './methods/abs';
import { avg as avg_factory } from './methods/avg';
import { binary_search as binary_search_factory } from './methods/binary_search';
import { binary_search_leftmost as binary_search_leftmost_factory } from './methods/binary_search_leftmost';
import { binary_search_rightmost as binary_search_rightmost_factory } from './methods/binary_search_rightmost';
import { clear as clear_factory } from './methods/clear';
import { concat as concat_factory } from './methods/concat';
import { copy as copy_factory } from './methods/copy';
import { covariance as covariance_factory } from './methods/covariance';
import { every as every_factory } from './methods/every';
import { fill as fill_factory } from './methods/fill';
import { first as first_factory } from './methods/first';
import { get as get_factory } from './methods/get';
import { includes as includes_factory } from './methods/includes';
import { indexof as indexof_factory } from './methods/indexof';
import { insert as insert_factory } from './methods/insert';
import { join as join_factory } from './methods/join';
import { last as last_factory } from './methods/last';
import { lastindexof as lastindexof_factory } from './methods/lastindexof';
import { max as max_factory } from './methods/max';
import { median as median_factory } from './methods/median';
import { min as min_factory } from './methods/min';
import { mode as mode_factory } from './methods/mode';
import { percentile_linear_interpolation as percentile_linear_interpolation_factory } from './methods/percentile_linear_interpolation';
import { percentile_nearest_rank as percentile_nearest_rank_factory } from './methods/percentile_nearest_rank';
import { percentrank as percentrank_factory } from './methods/percentrank';
import { pop as pop_factory } from './methods/pop';
import { push as push_factory } from './methods/push';
import { range as range_factory } from './methods/range';
import { remove as remove_factory } from './methods/remove';
import { reverse as reverse_factory } from './methods/reverse';
import { set as set_factory } from './methods/set';
import { shift as shift_factory } from './methods/shift';
import { size as size_factory } from './methods/size';
import { slice as slice_factory } from './methods/slice';
import { some as some_factory } from './methods/some';
import { sort as sort_factory } from './methods/sort';
import { sort_indices as sort_indices_factory } from './methods/sort_indices';
import { standardize as standardize_factory } from './methods/standardize';
import { stdev as stdev_factory } from './methods/stdev';
import { sum as sum_factory } from './methods/sum';
import { unshift as unshift_factory } from './methods/unshift';
import { variance as variance_factory } from './methods/variance';
import { spreadNamedArgs } from '../namedArgs';
import { ARRAY_PARAMS } from '../collectionParams';
import { boundedArrayText } from './format';
import { MAX_STRING_CODE_UNITS } from '../limits';
import { ARRAY_STORE, adoptArray, guardArray } from './capacity';

type ArrayMethodTable = {
    abs: any;
    avg: any;
    binary_search: any;
    binary_search_leftmost: any;
    binary_search_rightmost: any;
    clear: any;
    concat: any;
    copy: any;
    covariance: any;
    every: any;
    fill: any;
    first: any;
    get: any;
    includes: any;
    indexof: any;
    insert: any;
    join: any;
    last: any;
    lastindexof: any;
    max: any;
    median: any;
    min: any;
    mode: any;
    percentile_linear_interpolation: any;
    percentile_nearest_rank: any;
    percentrank: any;
    pop: any;
    push: any;
    range: any;
    remove: any;
    reverse: any;
    set: any;
    shift: any;
    size: any;
    slice: any;
    some: any;
    sort: any;
    sort_indices: any;
    standardize: any;
    stdev: any;
    sum: any;
    unshift: any;
    variance: any;
};

const ARRAY_METHODS_BY_CONTEXT = new WeakMap<object, ArrayMethodTable>();

function buildArrayMethods(context: any): ArrayMethodTable {
    return {
        abs: abs_factory(context),
        avg: avg_factory(context),
        binary_search: binary_search_factory(context),
        binary_search_leftmost: binary_search_leftmost_factory(context),
        binary_search_rightmost: binary_search_rightmost_factory(context),
        clear: clear_factory(context),
        concat: concat_factory(context),
        copy: copy_factory(context),
        covariance: covariance_factory(context),
        every: every_factory(context),
        fill: fill_factory(context),
        first: first_factory(context),
        get: get_factory(context),
        includes: includes_factory(context),
        indexof: indexof_factory(context),
        insert: insert_factory(context),
        join: join_factory(context),
        last: last_factory(context),
        lastindexof: lastindexof_factory(context),
        max: max_factory(context),
        median: median_factory(context),
        min: min_factory(context),
        mode: mode_factory(context),
        percentile_linear_interpolation: percentile_linear_interpolation_factory(context),
        percentile_nearest_rank: percentile_nearest_rank_factory(context),
        percentrank: percentrank_factory(context),
        pop: pop_factory(context),
        push: push_factory(context),
        range: range_factory(context),
        remove: remove_factory(context),
        reverse: reverse_factory(context),
        set: set_factory(context),
        shift: shift_factory(context),
        size: size_factory(context),
        slice: slice_factory(context),
        some: some_factory(context),
        sort: sort_factory(context),
        sort_indices: sort_indices_factory(context),
        standardize: standardize_factory(context),
        stdev: stdev_factory(context),
        sum: sum_factory(context),
        unshift: unshift_factory(context),
        variance: variance_factory(context),
    };
}

function getArrayMethods(context: any): ArrayMethodTable {
    if (context && typeof context === 'object') {
        let table = ARRAY_METHODS_BY_CONTEXT.get(context);
        if (!table) {
            table = buildArrayMethods(context);
            ARRAY_METHODS_BY_CONTEXT.set(context, table);
        }
        return table;
    }
    return buildArrayMethods(context);
}

export enum PineArrayType {
    any = '',
    box = 'box',
    bool = 'bool',
    color = 'color',
    float = 'float',
    int = 'int',
    label = 'label',
    line = 'line',
    linefill = 'linefill',
    string = 'string',
    table = 'table',
}

export class PineArrayObject {
    // What the built-ins operate on, under a symbol no script can name (see capacity.ts).
    private [ARRAY_STORE]: any[];
    // The guard handed to outside code through `array`, built on first use.
    private _array: any[] | undefined;
    private readonly _m: ArrayMethodTable;

    constructor(array: any[], public type: PineArrayType, public context: any) {
        this[ARRAY_STORE] = adoptArray(array, context);
        this._array = undefined;
        this._m = getArrayMethods(this.context);
    }

    get array(): any[] { return (this._array ??= guardArray(this[ARRAY_STORE], this.context)); }
    set array(value: any[]) {
        this[ARRAY_STORE] = adoptArray(value, this.context);
        this._array = undefined;
    }

    // Element count for JavaScript callers (PineTS syntax: `line.all.length`); Pine uses size().
    get length(): number {
        return this[ARRAY_STORE].length;
    }

    toString(): string {
        return boundedArrayText(this, 'tostring', MAX_STRING_CODE_UNITS, 'array.toString', (work, bytes) => {
            this.context?.executionBudget?.chargeWork(work, 'array.toString');
            this.context?.executionBudget?.chargeMemory(bytes, 'array.toString');
        });
    }

    [Symbol.iterator]() {
        return this[ARRAY_STORE][Symbol.iterator]();
    }

    abs(...args: any[]) {
        return this._m.abs(this, ...spreadNamedArgs(args, ARRAY_PARAMS.abs, 1));
    }

    avg(...args: any[]) {
        return this._m.avg(this, ...spreadNamedArgs(args, ARRAY_PARAMS.avg, 1));
    }

    binary_search(...args: any[]) {
        return this._m.binary_search(this, ...spreadNamedArgs(args, ARRAY_PARAMS.binary_search, 1));
    }

    binary_search_leftmost(...args: any[]) {
        return this._m.binary_search_leftmost(this, ...spreadNamedArgs(args, ARRAY_PARAMS.binary_search_leftmost, 1));
    }

    binary_search_rightmost(...args: any[]) {
        return this._m.binary_search_rightmost(this, ...spreadNamedArgs(args, ARRAY_PARAMS.binary_search_rightmost, 1));
    }

    clear(...args: any[]) {
        return this._m.clear(this, ...spreadNamedArgs(args, ARRAY_PARAMS.clear, 1));
    }

    concat(...args: any[]) {
        return this._m.concat(this, ...spreadNamedArgs(args, ARRAY_PARAMS.concat, 1));
    }

    copy(...args: any[]) {
        return this._m.copy(this, ...spreadNamedArgs(args, ARRAY_PARAMS.copy, 1));
    }

    covariance(...args: any[]) {
        return this._m.covariance(this, ...spreadNamedArgs(args, ARRAY_PARAMS.covariance, 1));
    }

    every(...args: any[]) {
        return this._m.every(this, ...spreadNamedArgs(args, ARRAY_PARAMS.every, 1));
    }

    fill(...args: any[]) {
        return this._m.fill(this, ...spreadNamedArgs(args, ARRAY_PARAMS.fill, 1));
    }

    first(...args: any[]) {
        return this._m.first(this, ...spreadNamedArgs(args, ARRAY_PARAMS.first, 1));
    }

    get(...args: any[]) {
        return this._m.get(this, ...spreadNamedArgs(args, ARRAY_PARAMS.get, 1));
    }

    includes(...args: any[]) {
        return this._m.includes(this, ...spreadNamedArgs(args, ARRAY_PARAMS.includes, 1));
    }

    indexof(...args: any[]) {
        return this._m.indexof(this, ...spreadNamedArgs(args, ARRAY_PARAMS.indexof, 1));
    }

    insert(...args: any[]) {
        return this._m.insert(this, ...spreadNamedArgs(args, ARRAY_PARAMS.insert, 1));
    }

    join(...args: any[]) {
        return this._m.join(this, ...spreadNamedArgs(args, ARRAY_PARAMS.join, 1));
    }

    last(...args: any[]) {
        return this._m.last(this, ...spreadNamedArgs(args, ARRAY_PARAMS.last, 1));
    }

    lastindexof(...args: any[]) {
        return this._m.lastindexof(this, ...spreadNamedArgs(args, ARRAY_PARAMS.lastindexof, 1));
    }

    max(...args: any[]) {
        return this._m.max(this, ...spreadNamedArgs(args, ARRAY_PARAMS.max, 1));
    }

    median(...args: any[]) {
        return this._m.median(this, ...spreadNamedArgs(args, ARRAY_PARAMS.median, 1));
    }

    min(...args: any[]) {
        return this._m.min(this, ...spreadNamedArgs(args, ARRAY_PARAMS.min, 1));
    }

    mode(...args: any[]) {
        return this._m.mode(this, ...spreadNamedArgs(args, ARRAY_PARAMS.mode, 1));
    }

    percentile_linear_interpolation(...args: any[]) {
        return this._m.percentile_linear_interpolation(this, ...spreadNamedArgs(args, ARRAY_PARAMS.percentile_linear_interpolation, 1));
    }

    percentile_nearest_rank(...args: any[]) {
        return this._m.percentile_nearest_rank(this, ...spreadNamedArgs(args, ARRAY_PARAMS.percentile_nearest_rank, 1));
    }

    percentrank(...args: any[]) {
        return this._m.percentrank(this, ...spreadNamedArgs(args, ARRAY_PARAMS.percentrank, 1));
    }

    pop(...args: any[]) {
        return this._m.pop(this, ...spreadNamedArgs(args, ARRAY_PARAMS.pop, 1));
    }

    push(...args: any[]) {
        return this._m.push(this, ...spreadNamedArgs(args, ARRAY_PARAMS.push, 1));
    }

    range(...args: any[]) {
        return this._m.range(this, ...spreadNamedArgs(args, ARRAY_PARAMS.range, 1));
    }

    remove(...args: any[]) {
        return this._m.remove(this, ...spreadNamedArgs(args, ARRAY_PARAMS.remove, 1));
    }

    reverse(...args: any[]) {
        return this._m.reverse(this, ...spreadNamedArgs(args, ARRAY_PARAMS.reverse, 1));
    }

    set(...args: any[]) {
        return this._m.set(this, ...spreadNamedArgs(args, ARRAY_PARAMS.set, 1));
    }

    shift(...args: any[]) {
        return this._m.shift(this, ...spreadNamedArgs(args, ARRAY_PARAMS.shift, 1));
    }

    size(...args: any[]) {
        return this._m.size(this, ...spreadNamedArgs(args, ARRAY_PARAMS.size, 1));
    }

    slice(...args: any[]) {
        return this._m.slice(this, ...spreadNamedArgs(args, ARRAY_PARAMS.slice, 1));
    }

    some(...args: any[]) {
        return this._m.some(this, ...spreadNamedArgs(args, ARRAY_PARAMS.some, 1));
    }

    sort(...args: any[]) {
        return this._m.sort(this, ...spreadNamedArgs(args, ARRAY_PARAMS.sort, 1));
    }

    sort_indices(...args: any[]) {
        return this._m.sort_indices(this, ...spreadNamedArgs(args, ARRAY_PARAMS.sort_indices, 1));
    }

    standardize(...args: any[]) {
        return this._m.standardize(this, ...spreadNamedArgs(args, ARRAY_PARAMS.standardize, 1));
    }

    stdev(...args: any[]) {
        return this._m.stdev(this, ...spreadNamedArgs(args, ARRAY_PARAMS.stdev, 1));
    }

    sum(...args: any[]) {
        return this._m.sum(this, ...spreadNamedArgs(args, ARRAY_PARAMS.sum, 1));
    }

    unshift(...args: any[]) {
        return this._m.unshift(this, ...spreadNamedArgs(args, ARRAY_PARAMS.unshift, 1));
    }

    variance(...args: any[]) {
        return this._m.variance(this, ...spreadNamedArgs(args, ARRAY_PARAMS.variance, 1));
    }
}
