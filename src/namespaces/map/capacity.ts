// SPDX-License-Identifier: AGPL-3.0-only

import { MAP_ENTRY_BYTES, chargeCollectionAllocation, creditCollectionRelease, preflightCollectionGrowth } from '../collectionCapacity';

/** All map writes, including calls through the exposed map property, share the same cap. */
export class BoundedPineMap extends Map<any, any> {
    constructor(private readonly context: any) {
        super();
    }

    override set(key: any, value: any): this {
        if (!this.has(key)) {
            preflightCollectionGrowth(this.context, this.size, this.size + 1, 'map.put', MAP_ENTRY_BYTES);
            chargeCollectionAllocation(this.context, 1, 'map.put', MAP_ENTRY_BYTES);
        }
        return super.set(key, value);
    }

    override delete(key: any): boolean {
        const deleted = super.delete(key);
        if (deleted) {
            creditCollectionRelease(this.context, 1, MAP_ENTRY_BYTES);
        }
        return deleted;
    }

    override clear(): void {
        const count = this.size;
        super.clear();
        if (count > 0) {
            creditCollectionRelease(this.context, count, MAP_ENTRY_BYTES);
        }
    }
}
