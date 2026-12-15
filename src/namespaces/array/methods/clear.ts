// SPDX-License-Identifier: AGPL-3.0-only

import { PineArrayObject } from '../PineArrayObject';
import { arrayStore, creditArrayShrink } from '../capacity';

export function clear(context: any) {
    return (id: PineArrayObject): void => {
        const plain = arrayStore(id);
        const removed = plain.length;
        plain.length = 0;
        creditArrayShrink(plain, removed, context);
    };
}

