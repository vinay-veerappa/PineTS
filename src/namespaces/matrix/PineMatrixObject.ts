// SPDX-License-Identifier: AGPL-3.0-only
// This file is auto-generated. Do not edit manually.
// Run: npm run generate:matrix-index

import { add_col as add_col_factory } from './methods/add_col';
import { add_row as add_row_factory } from './methods/add_row';
import { avg as avg_factory } from './methods/avg';
import { col as col_factory } from './methods/col';
import { columns as columns_factory } from './methods/columns';
import { concat as concat_factory } from './methods/concat';
import { copy as copy_factory } from './methods/copy';
import { det as det_factory } from './methods/det';
import { diff as diff_factory } from './methods/diff';
import { eigenvalues as eigenvalues_factory } from './methods/eigenvalues';
import { eigenvectors as eigenvectors_factory } from './methods/eigenvectors';
import { elements_count as elements_count_factory } from './methods/elements_count';
import { fill as fill_factory } from './methods/fill';
import { get as get_factory } from './methods/get';
import { inv as inv_factory } from './methods/inv';
import { is_antidiagonal as is_antidiagonal_factory } from './methods/is_antidiagonal';
import { is_antisymmetric as is_antisymmetric_factory } from './methods/is_antisymmetric';
import { is_binary as is_binary_factory } from './methods/is_binary';
import { is_diagonal as is_diagonal_factory } from './methods/is_diagonal';
import { is_identity as is_identity_factory } from './methods/is_identity';
import { is_square as is_square_factory } from './methods/is_square';
import { is_stochastic as is_stochastic_factory } from './methods/is_stochastic';
import { is_symmetric as is_symmetric_factory } from './methods/is_symmetric';
import { is_triangular as is_triangular_factory } from './methods/is_triangular';
import { is_zero as is_zero_factory } from './methods/is_zero';
import { kron as kron_factory } from './methods/kron';
import { max as max_factory } from './methods/max';
import { median as median_factory } from './methods/median';
import { min as min_factory } from './methods/min';
import { mode as mode_factory } from './methods/mode';
import { mult as mult_factory } from './methods/mult';
import { pinv as pinv_factory } from './methods/pinv';
import { pow as pow_factory } from './methods/pow';
import { rank as rank_factory } from './methods/rank';
import { remove_col as remove_col_factory } from './methods/remove_col';
import { remove_row as remove_row_factory } from './methods/remove_row';
import { reshape as reshape_factory } from './methods/reshape';
import { reverse as reverse_factory } from './methods/reverse';
import { row as row_factory } from './methods/row';
import { rows as rows_factory } from './methods/rows';
import { set as set_factory } from './methods/set';
import { sort as sort_factory } from './methods/sort';
import { submatrix as submatrix_factory } from './methods/submatrix';
import { sum as sum_factory } from './methods/sum';
import { swap_columns as swap_columns_factory } from './methods/swap_columns';
import { swap_rows as swap_rows_factory } from './methods/swap_rows';
import { trace as trace_factory } from './methods/trace';
import { transpose as transpose_factory } from './methods/transpose';
import { spreadNamedArgs } from '../namedArgs';
import { MATRIX_PARAMS } from '../collectionParams';
import { assertMatrixDimensions, chargeCollectionAllocation } from '../collectionCapacity';
import { MATRIX_STORE, adoptMatrix, guardGrid } from './capacity';

type MatrixMethodTable = {
    add_col: any;
    add_row: any;
    avg: any;
    col: any;
    columns: any;
    concat: any;
    copy: any;
    det: any;
    diff: any;
    eigenvalues: any;
    eigenvectors: any;
    elements_count: any;
    fill: any;
    get: any;
    inv: any;
    is_antidiagonal: any;
    is_antisymmetric: any;
    is_binary: any;
    is_diagonal: any;
    is_identity: any;
    is_square: any;
    is_stochastic: any;
    is_symmetric: any;
    is_triangular: any;
    is_zero: any;
    kron: any;
    max: any;
    median: any;
    min: any;
    mode: any;
    mult: any;
    pinv: any;
    pow: any;
    rank: any;
    remove_col: any;
    remove_row: any;
    reshape: any;
    reverse: any;
    row: any;
    rows: any;
    set: any;
    sort: any;
    submatrix: any;
    sum: any;
    swap_columns: any;
    swap_rows: any;
    trace: any;
    transpose: any;
};

const MATRIX_METHODS_BY_CONTEXT = new WeakMap<object, MatrixMethodTable>();

function buildMatrixMethods(context: any): MatrixMethodTable {
    return {
        add_col: add_col_factory(context),
        add_row: add_row_factory(context),
        avg: avg_factory(context),
        col: col_factory(context),
        columns: columns_factory(context),
        concat: concat_factory(context),
        copy: copy_factory(context),
        det: det_factory(context),
        diff: diff_factory(context),
        eigenvalues: eigenvalues_factory(context),
        eigenvectors: eigenvectors_factory(context),
        elements_count: elements_count_factory(context),
        fill: fill_factory(context),
        get: get_factory(context),
        inv: inv_factory(context),
        is_antidiagonal: is_antidiagonal_factory(context),
        is_antisymmetric: is_antisymmetric_factory(context),
        is_binary: is_binary_factory(context),
        is_diagonal: is_diagonal_factory(context),
        is_identity: is_identity_factory(context),
        is_square: is_square_factory(context),
        is_stochastic: is_stochastic_factory(context),
        is_symmetric: is_symmetric_factory(context),
        is_triangular: is_triangular_factory(context),
        is_zero: is_zero_factory(context),
        kron: kron_factory(context),
        max: max_factory(context),
        median: median_factory(context),
        min: min_factory(context),
        mode: mode_factory(context),
        mult: mult_factory(context),
        pinv: pinv_factory(context),
        pow: pow_factory(context),
        rank: rank_factory(context),
        remove_col: remove_col_factory(context),
        remove_row: remove_row_factory(context),
        reshape: reshape_factory(context),
        reverse: reverse_factory(context),
        row: row_factory(context),
        rows: rows_factory(context),
        set: set_factory(context),
        sort: sort_factory(context),
        submatrix: submatrix_factory(context),
        sum: sum_factory(context),
        swap_columns: swap_columns_factory(context),
        swap_rows: swap_rows_factory(context),
        trace: trace_factory(context),
        transpose: transpose_factory(context),
    };
}

function getMatrixMethods(context: any): MatrixMethodTable {
    if (context && typeof context === 'object') {
        let table = MATRIX_METHODS_BY_CONTEXT.get(context);
        if (!table) {
            table = buildMatrixMethods(context);
            MATRIX_METHODS_BY_CONTEXT.set(context, table);
        }
        return table;
    }
    return buildMatrixMethods(context);
}

export class PineMatrixObject {
    // The plain rows the built-ins read, under a symbol no script can name (see capacity.ts).
    private [MATRIX_STORE]: any[][];
    // The guard handed to outside code and to structural built-ins through `matrix`, built on first use.
    private _matrix: any[][] | undefined;
    private readonly _m: MatrixMethodTable;

    constructor(
        rows: number = 0,
        cols: number = 0,
        initialValue: any = NaN,
        public context: any
    ) {
        const size = assertMatrixDimensions(rows, cols, 'matrix.new');
        chargeCollectionAllocation(context, size, 'matrix.new');
        const matrix: any[][] = [];
        if (rows > 0 && cols > 0) {
            for (let i = 0; i < rows; i++) {
                matrix.push(Array(cols).fill(initialValue));
            }
        }
        this[MATRIX_STORE] = adoptMatrix(matrix, context, false);
        this._matrix = undefined;
        this._m = getMatrixMethods(this.context);
    }

    get matrix(): any[][] { return (this._matrix ??= guardGrid(this[MATRIX_STORE], this.context)); }
    set matrix(value: any[][]) {
        this[MATRIX_STORE] = adoptMatrix(value, this.context, true);
        this._matrix = undefined;
    }

    toString(): string {
        const rows = this[MATRIX_STORE];
        let result = '';
        for (let i = 0; i < rows.length; i++) {
            result += result === '' ? '' : '\n';
            result += '[' + rows[i].join(', ') + ']';
        }
        return result;
    }

    add_col(...args: any[]) {
        return this._m.add_col(this, ...spreadNamedArgs(args, MATRIX_PARAMS.add_col, 1));
    }

    add_row(...args: any[]) {
        return this._m.add_row(this, ...spreadNamedArgs(args, MATRIX_PARAMS.add_row, 1));
    }

    avg(...args: any[]) {
        return this._m.avg(this, ...spreadNamedArgs(args, MATRIX_PARAMS.avg, 1));
    }

    col(...args: any[]) {
        return this._m.col(this, ...spreadNamedArgs(args, MATRIX_PARAMS.col, 1));
    }

    columns(...args: any[]) {
        return this._m.columns(this, ...spreadNamedArgs(args, MATRIX_PARAMS.columns, 1));
    }

    concat(...args: any[]) {
        return this._m.concat(this, ...spreadNamedArgs(args, MATRIX_PARAMS.concat, 1));
    }

    copy(...args: any[]) {
        return this._m.copy(this, ...spreadNamedArgs(args, MATRIX_PARAMS.copy, 1));
    }

    det(...args: any[]) {
        return this._m.det(this, ...spreadNamedArgs(args, MATRIX_PARAMS.det, 1));
    }

    diff(...args: any[]) {
        return this._m.diff(this, ...spreadNamedArgs(args, MATRIX_PARAMS.diff, 1));
    }

    eigenvalues(...args: any[]) {
        return this._m.eigenvalues(this, ...spreadNamedArgs(args, MATRIX_PARAMS.eigenvalues, 1));
    }

    eigenvectors(...args: any[]) {
        return this._m.eigenvectors(this, ...spreadNamedArgs(args, MATRIX_PARAMS.eigenvectors, 1));
    }

    elements_count(...args: any[]) {
        return this._m.elements_count(this, ...spreadNamedArgs(args, MATRIX_PARAMS.elements_count, 1));
    }

    fill(...args: any[]) {
        return this._m.fill(this, ...spreadNamedArgs(args, MATRIX_PARAMS.fill, 1));
    }

    get(...args: any[]) {
        return this._m.get(this, ...spreadNamedArgs(args, MATRIX_PARAMS.get, 1));
    }

    inv(...args: any[]) {
        return this._m.inv(this, ...spreadNamedArgs(args, MATRIX_PARAMS.inv, 1));
    }

    is_antidiagonal(...args: any[]) {
        return this._m.is_antidiagonal(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_antidiagonal, 1));
    }

    is_antisymmetric(...args: any[]) {
        return this._m.is_antisymmetric(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_antisymmetric, 1));
    }

    is_binary(...args: any[]) {
        return this._m.is_binary(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_binary, 1));
    }

    is_diagonal(...args: any[]) {
        return this._m.is_diagonal(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_diagonal, 1));
    }

    is_identity(...args: any[]) {
        return this._m.is_identity(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_identity, 1));
    }

    is_square(...args: any[]) {
        return this._m.is_square(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_square, 1));
    }

    is_stochastic(...args: any[]) {
        return this._m.is_stochastic(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_stochastic, 1));
    }

    is_symmetric(...args: any[]) {
        return this._m.is_symmetric(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_symmetric, 1));
    }

    is_triangular(...args: any[]) {
        return this._m.is_triangular(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_triangular, 1));
    }

    is_zero(...args: any[]) {
        return this._m.is_zero(this, ...spreadNamedArgs(args, MATRIX_PARAMS.is_zero, 1));
    }

    kron(...args: any[]) {
        return this._m.kron(this, ...spreadNamedArgs(args, MATRIX_PARAMS.kron, 1));
    }

    max(...args: any[]) {
        return this._m.max(this, ...spreadNamedArgs(args, MATRIX_PARAMS.max, 1));
    }

    median(...args: any[]) {
        return this._m.median(this, ...spreadNamedArgs(args, MATRIX_PARAMS.median, 1));
    }

    min(...args: any[]) {
        return this._m.min(this, ...spreadNamedArgs(args, MATRIX_PARAMS.min, 1));
    }

    mode(...args: any[]) {
        return this._m.mode(this, ...spreadNamedArgs(args, MATRIX_PARAMS.mode, 1));
    }

    mult(...args: any[]) {
        return this._m.mult(this, ...spreadNamedArgs(args, MATRIX_PARAMS.mult, 1));
    }

    pinv(...args: any[]) {
        return this._m.pinv(this, ...spreadNamedArgs(args, MATRIX_PARAMS.pinv, 1));
    }

    pow(...args: any[]) {
        return this._m.pow(this, ...spreadNamedArgs(args, MATRIX_PARAMS.pow, 1));
    }

    rank(...args: any[]) {
        return this._m.rank(this, ...spreadNamedArgs(args, MATRIX_PARAMS.rank, 1));
    }

    remove_col(...args: any[]) {
        return this._m.remove_col(this, ...spreadNamedArgs(args, MATRIX_PARAMS.remove_col, 1));
    }

    remove_row(...args: any[]) {
        return this._m.remove_row(this, ...spreadNamedArgs(args, MATRIX_PARAMS.remove_row, 1));
    }

    reshape(...args: any[]) {
        return this._m.reshape(this, ...spreadNamedArgs(args, MATRIX_PARAMS.reshape, 1));
    }

    reverse(...args: any[]) {
        return this._m.reverse(this, ...spreadNamedArgs(args, MATRIX_PARAMS.reverse, 1));
    }

    row(...args: any[]) {
        return this._m.row(this, ...spreadNamedArgs(args, MATRIX_PARAMS.row, 1));
    }

    rows(...args: any[]) {
        return this._m.rows(this, ...spreadNamedArgs(args, MATRIX_PARAMS.rows, 1));
    }

    set(...args: any[]) {
        return this._m.set(this, ...spreadNamedArgs(args, MATRIX_PARAMS.set, 1));
    }

    sort(...args: any[]) {
        return this._m.sort(this, ...spreadNamedArgs(args, MATRIX_PARAMS.sort, 1));
    }

    submatrix(...args: any[]) {
        return this._m.submatrix(this, ...spreadNamedArgs(args, MATRIX_PARAMS.submatrix, 1));
    }

    sum(...args: any[]) {
        return this._m.sum(this, ...spreadNamedArgs(args, MATRIX_PARAMS.sum, 1));
    }

    swap_columns(...args: any[]) {
        return this._m.swap_columns(this, ...spreadNamedArgs(args, MATRIX_PARAMS.swap_columns, 1));
    }

    swap_rows(...args: any[]) {
        return this._m.swap_rows(this, ...spreadNamedArgs(args, MATRIX_PARAMS.swap_rows, 1));
    }

    trace(...args: any[]) {
        return this._m.trace(this, ...spreadNamedArgs(args, MATRIX_PARAMS.trace, 1));
    }

    transpose(...args: any[]) {
        return this._m.transpose(this, ...spreadNamedArgs(args, MATRIX_PARAMS.transpose, 1));
    }
}
