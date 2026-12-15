// SPDX-License-Identifier: AGPL-3.0-only

import { PineArrayObject } from '../PineArrayObject';
import { emptyArray } from '../utils';
import { arrayStore, creditArrayShrink } from '../capacity';

export function shift(context: any) {
    return (id: PineArrayObject): any => {
        const plain = arrayStore(id);
        if (plain.length === 0) emptyArray('shift');
        const removed = plain.shift();
        creditArrayShrink(plain, 1, context);
        return removed;
    };
}
