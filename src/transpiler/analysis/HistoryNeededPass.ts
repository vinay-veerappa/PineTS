// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 LuxAlgo

/**
 * Sound read-only AST pass that determines which context variables
 * (`const`, `var`, `let` on `$` or `$$`) can ever be observed at a historical
 * offset `k > 0` (or passed/returned as a `Series` handle).
 *
 * Any variable NOT in the returned set is provably only ever accessed as:
 *   - LHS of assignment (`$.let.x = ...`)
 *   - 1st arg of `$.init(v, ...)`, `$.initVar(v, ...)`, or `$.set(v, ...)`
 *   - 1st arg of `$.get(v, 0)` (literal `0` offset)
 *
 * Such variables never need per-bar historical array growth in `shiftVariables`:
 * keeping `Series.data` at length 1 preserves exact Pine `var`/`let`/`const`
 * current-bar semantics while immediately releasing superseded objects (UDTs,
 * drawings, arrays) for GC and eliminating millions of array pushes per run.
 */

const TRACKED_BAGS = new Set(['const', 'var', 'let']);

function asTrackedVarRef(node: any): string | null {
    if (!node || node.type !== 'MemberExpression' || node.computed) return null;
    const bagExpr = node.object;
    if (!bagExpr || bagExpr.type !== 'MemberExpression' || bagExpr.computed) return null;
    const root = bagExpr.object;
    if (!root || root.type !== 'Identifier') return null;
    if (root.name !== '$' && root.name !== '$$') return null;
    const bagName = bagExpr.property?.type === 'Identifier' ? bagExpr.property.name : null;
    if (!bagName || !TRACKED_BAGS.has(bagName)) return null;
    const keyName = node.property?.type === 'Identifier' ? node.property.name : null;
    if (!keyName) return null;
    return `${bagName}.${keyName}`;
}

function isDollarMethodCall(parent: any, methodName: string): boolean {
    return (
        parent &&
        parent.type === 'CallExpression' &&
        parent.callee?.type === 'MemberExpression' &&
        !parent.callee.computed &&
        parent.callee.object?.type === 'Identifier' &&
        parent.callee.object.name === '$' &&
        parent.callee.property?.type === 'Identifier' &&
        parent.callee.property.name === methodName
    );
}

function isSafeOffsetZeroOnlyUse(node: any, parent: any): boolean {
    if (!parent) return false;
    // Assignment target: `$.let.x = $.init($.let.x, ...)`
    if (parent.type === 'AssignmentExpression' && parent.left === node) {
        return true;
    }
    // 1st arg of `$.init(v, ...)`, `$.initVar(v, ...)`, or `$.set(v, ...)`
    if (
        parent.type === 'CallExpression' &&
        parent.arguments?.[0] === node &&
        (isDollarMethodCall(parent, 'init') ||
            isDollarMethodCall(parent, 'initVar') ||
            isDollarMethodCall(parent, 'set'))
    ) {
        return true;
    }
    // 1st arg of `$.get(v, 0)` where offset is literal 0
    if (
        parent.type === 'CallExpression' &&
        parent.arguments?.[0] === node &&
        isDollarMethodCall(parent, 'get') &&
        parent.arguments.length >= 2 &&
        parent.arguments[1]?.type === 'Literal' &&
        parent.arguments[1].value === 0
    ) {
        return true;
    }
    return false;
}

export function collectHistoryNeededVars(ast: any): Set<string> {
    const needed = new Set<string>();
    const seen = new WeakSet<object>();

    const walk = (node: any, parent: any): void => {
        if (!node || typeof node !== 'object') return;
        if (seen.has(node)) return;
        seen.add(node);

        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i++) {
                walk(node[i], parent);
            }
            return;
        }

        const varKey = asTrackedVarRef(node);
        if (varKey !== null) {
            if (!isSafeOffsetZeroOnlyUse(node, parent)) {
                needed.add(varKey);
            }
            return;
        }

        for (const k in node) {
            if (k === 'parent' || k === 'loc' || k === 'start' || k === 'end') continue;
            const child = node[k];
            if (child && typeof child === 'object') {
                walk(child, node);
            }
        }
    };

    walk(ast, null);
    return needed;
}
