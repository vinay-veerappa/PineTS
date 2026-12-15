// SPDX-License-Identifier: AGPL-3.0-only

import { PineArrayObject } from '../PineArrayObject';
import { emptyArray } from '../utils';
import { arrayStore, creditArrayShrink } from '../capacity';

export function pop(context: any) {
    return (id: PineArrayObject): any => {
        const plain = arrayStore(id);
        if (plain.length === 0) emptyArray('pop');
        const removed = plain.pop();
        creditArrayShrink(plain, 1, context);
        return removed;
    };
}
