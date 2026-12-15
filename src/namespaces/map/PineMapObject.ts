// SPDX-License-Identifier: AGPL-3.0-only
// This file is auto-generated. Do not edit manually.
// Run: npm run generate:map-index

import { clear as clear_factory } from './methods/clear';
import { contains as contains_factory } from './methods/contains';
import { copy as copy_factory } from './methods/copy';
import { get as get_factory } from './methods/get';
import { keys as keys_factory } from './methods/keys';
import { put as put_factory } from './methods/put';
import { put_all as put_all_factory } from './methods/put_all';
import { remove as remove_factory } from './methods/remove';
import { size as size_factory } from './methods/size';
import { values as values_factory } from './methods/values';
import { spreadNamedArgs } from '../namedArgs';
import { MAP_PARAMS } from '../collectionParams';
import { BoundedPineMap } from './capacity';

type MapMethodTable = {
    clear: any;
    contains: any;
    copy: any;
    get: any;
    keys: any;
    put: any;
    put_all: any;
    remove: any;
    size: any;
    values: any;
};

const MAP_METHODS_BY_CONTEXT = new WeakMap<object, MapMethodTable>();

function buildMapMethods(context: any): MapMethodTable {
    return {
        clear: clear_factory(context),
        contains: contains_factory(context),
        copy: copy_factory(context),
        get: get_factory(context),
        keys: keys_factory(context),
        put: put_factory(context),
        put_all: put_all_factory(context),
        remove: remove_factory(context),
        size: size_factory(context),
        values: values_factory(context),
    };
}

function getMapMethods(context: any): MapMethodTable {
    if (context && typeof context === 'object') {
        let table = MAP_METHODS_BY_CONTEXT.get(context);
        if (!table) {
            table = buildMapMethods(context);
            MAP_METHODS_BY_CONTEXT.set(context, table);
        }
        return table;
    }
    return buildMapMethods(context);
}

export class PineMapObject {
    private _map: BoundedPineMap;
    // 'string' for map<K, string>, whose missing keys read as the na string ("")
    public valueType?: string;
    private readonly _m: MapMethodTable;

    constructor(public context: any) {
        this._map = new BoundedPineMap(context);
        this._m = getMapMethods(this.context);
    }

    get map(): Map<any, any> { return this._map; }
    set map(value: Map<any, any>) {
        // Build the replacement completely before making it visible to callers.
        const next = new BoundedPineMap(this.context);
        for (const [key, entry] of value) next.set(key, entry);
        this._map = next;
    }

    toString(): string {
        return `PineMapObject(${this.map.size})`;
    }

    clear(...args: any[]) {
        return this._m.clear(this, ...spreadNamedArgs(args, MAP_PARAMS.clear, 1));
    }

    contains(...args: any[]) {
        return this._m.contains(this, ...spreadNamedArgs(args, MAP_PARAMS.contains, 1));
    }

    copy(...args: any[]) {
        return this._m.copy(this, ...spreadNamedArgs(args, MAP_PARAMS.copy, 1));
    }

    get(...args: any[]) {
        return this._m.get(this, ...spreadNamedArgs(args, MAP_PARAMS.get, 1));
    }

    keys(...args: any[]) {
        return this._m.keys(this, ...spreadNamedArgs(args, MAP_PARAMS.keys, 1));
    }

    put(...args: any[]) {
        return this._m.put(this, ...spreadNamedArgs(args, MAP_PARAMS.put, 1));
    }

    put_all(...args: any[]) {
        return this._m.put_all(this, ...spreadNamedArgs(args, MAP_PARAMS.put_all, 1));
    }

    remove(...args: any[]) {
        return this._m.remove(this, ...spreadNamedArgs(args, MAP_PARAMS.remove, 1));
    }

    size(...args: any[]) {
        return this._m.size(this, ...spreadNamedArgs(args, MAP_PARAMS.size, 1));
    }

    values(...args: any[]) {
        return this._m.values(this, ...spreadNamedArgs(args, MAP_PARAMS.values, 1));
    }
}
