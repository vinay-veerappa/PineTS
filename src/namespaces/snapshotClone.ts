// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 LuxAlgo

import { PineArrayObject } from './array/PineArrayObject';
import { ARRAY_STORE, arrayStore } from './array/capacity';
import { PineMatrixObject } from './matrix/PineMatrixObject';
import { MATRIX_STORE, matrixStore } from './matrix/capacity';
import { PineMapObject } from './map/PineMapObject';
import { PineTypeObject } from './PineTypeObject';

/**
 * Deep-clone the mutable Pine values reachable from a `var` variable's current value for
 * streaming rollback (see `PineTS._snapshotVarState` / `_restoreVarState`).
 *
 * A `var` Series' last value is stored by reference. Pine collections (arrays, matrices, maps)
 * and UDT instances are mutated IN PLACE across a forming bar's re-executions (`arr.push(...)`,
 * `obj.field := ...`), so recording only the reference cannot roll the value back: the mutation
 * made by a discarded execution survives and compounds on every live tick. Snapshotting a
 * clone (and cloning the snapshot again on restore, so the snapshot stays pristine) fixes that.
 *
 * Only Pine value types whose state lives in the JS heap graph are cloned. Everything else
 * (Series, drawing objects, functions, host objects) is shared by reference: drawings are rolled
 * back by `Context.rollbackDrawings`, and Series / host objects must keep their identity.
 * Clones bypass the collection constructors' allocation charging: a rollback copy is an
 * engine-internal duplicate, not script-retained memory.
 */
export function cloneSnapshotValue(value: any, memo: WeakMap<object, any>): any {
    if (value === null || typeof value !== 'object') return value;

    const seen = memo.get(value);
    if (seen !== undefined) return seen;

    if (value instanceof PineArrayObject) {
        const clone = new PineArrayObject([], value.type, value.context);
        memo.set(value, clone);
        const store = arrayStore(value);
        const out = new Array(store.length);
        for (let i = 0; i < store.length; i += 1) out[i] = cloneSnapshotValue(store[i], memo);
        (clone as any)[ARRAY_STORE] = out;
        (clone as any)._array = undefined;
        return clone;
    }

    if (value instanceof PineMatrixObject) {
        const clone = new PineMatrixObject(0, 0, NaN, value.context);
        memo.set(value, clone);
        const rows = matrixStore(value);
        const out = new Array(rows.length);
        for (let r = 0; r < rows.length; r += 1) {
            const row = rows[r]!;
            const outRow = new Array(row.length);
            for (let c = 0; c < row.length; c += 1) outRow[c] = cloneSnapshotValue(row[c], memo);
            out[r] = outRow;
        }
        (clone as any)[MATRIX_STORE] = out;
        (clone as any)._matrix = undefined;
        return clone;
    }

    if (value instanceof PineMapObject) {
        const clone = new PineMapObject(value.context);
        clone.valueType = value.valueType;
        memo.set(value, clone);
        const dest = clone.map;
        for (const [k, v] of value.map as Map<any, any>) {
            // Bypass BoundedPineMap.set's growth charge: this is an engine-internal copy.
            Map.prototype.set.call(dest, cloneSnapshotValue(k, memo), cloneSnapshotValue(v, memo));
        }
        return clone;
    }

    if (value instanceof PineTypeObject) {
        const clone = new PineTypeObject({}, value.context, value._udt);
        memo.set(value, clone);
        const fields = value._fieldValues();
        for (const key of Object.keys(fields)) {
            const v = cloneSnapshotValue(fields[key], memo);
            (clone as any)[key] = v;
            (clone as any)._definition[key] = v;
        }
        return clone;
    }

    if (Array.isArray(value)) {
        const out: any[] = new Array(value.length);
        memo.set(value, out);
        for (let i = 0; i < value.length; i += 1) out[i] = cloneSnapshotValue(value[i], memo);
        return out;
    }

    const proto = Object.getPrototypeOf(value);
    if (proto === Object.prototype || proto === null) {
        const out: Record<string, any> = proto === null ? Object.create(null) : {};
        memo.set(value, out);
        for (const key of Object.keys(value)) out[key] = cloneSnapshotValue(value[key], memo);
        return out;
    }

    return value;
}
