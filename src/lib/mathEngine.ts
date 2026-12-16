import { ComputeEngine, type Expression } from '@cortex-js/compute-engine';
import type { AnswerKind, QuestionPart } from '../types/question';

const ce = new ComputeEngine();

export interface GradeResult {
  correct: boolean;
  missingConstant?: boolean;
  message?: string;
}

const CONTINUOUS_SAMPLE_POINTS = [
  0.37, 0.71, 1.13, 1.49, -0.43,
  2.31, 3.17, 4.53, 5.29, 7.11,
  8.23, 10.41, 13.7, -8.23, -10.41,
  -1.37, -2.61, 0.19, 0.89, 1.83,
];

const INTEGER_SAMPLE_POINTS = [1, 2, 3, 4, 5, 6, 7];

export function normalizeLatex(raw: string): string {
  let s = raw.trim();
  s = s.replace(/\\displaystyle/g, '');
  s = s.replace(/\\left/g, '').replace(/\\right/g, '');
  s = s.replace(/\\[,;:!]/g, ' ');
  s = s.replace(/\\mathbb\{([A-Za-z])\}/g, '$1');
  s = s.replace(/\\mathbf\{([A-Za-z])\}/g, '$1');
  s = s.replace(/\\text\{([^}]*)\}/g, '$1');
  s = s.replace(/\\mathrm\{([^}]*)\}/g, '$1');
  s = s.replace(/\\operatorname\{([^}]*)\}/g, '\\$1');
  s = s.replace(/\\arcsinh/g, '\\operatorname{arcsinh}');
  s = s.replace(/\\arccosh/g, '\\operatorname{arccosh}');
  s = s.replace(/\\arctanh/g, '\\operatorname{arctanh}');
  s = s.replace(/\\ln\s*\|([^|]+)\|/g, '\\ln(\\left|$1\\right|)');
  s = s.replace(/\\log\s*\|([^|]+)\|/g, '\\ln(\\left|$1\\right|)');
  return s.trim();
}

function isDne(s: string): boolean {
  const cleaned = s.replace(/\\text\{|\}|\\mathrm\{|\s+/g, '').toLowerCase();
  return cleaned === 'dne' || cleaned === 'doesnotexist' || cleaned === 'none';
}

function toRealNumber(expr: Expression): number | null {
  try {
    const num = expr.N();
    const val = num.valueOf();
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (val && typeof val === 'object' && 're' in val && 'im' in val) {
      const re = Number((val as { re: number; im: number }).re);
      const im = Number((val as { re: number; im: number }).im);
      if (Number.isFinite(re) && Number.isFinite(im) && Math.abs(im) < 1e-8) {
        return re;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function evalAt(expr: Expression, bindings: Record<string, number>): number | null {
  try {
    const sub = expr.subs(bindings);
    return toRealNumber(sub);
  } catch {
    return null;
  }
}

function extractFreeSymbols(expr: Expression): string[] {
  const syms = new Set<string>();
  const reserved = new Set([
    'Pi',
    'ExponentialE',
    'ImaginaryUnit',
    'PositiveInfinity',
    'NegativeInfinity',
    'Infinity',
    'True',
    'False',
  ]);
  function walk(node: unknown) {
    if (typeof node === 'string') {
      if (!reserved.has(node) && /^[a-zA-Z]/.test(node)) syms.add(node);
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 1; i < node.length; i++) walk(node[i]);
    }
  }
  walk(expr.json);
  return Array.from(syms);
}

function isInfinityLatex(raw: string): 'pos' | 'neg' | null {
  const s = normalizeLatex(raw).replace(/\s+/g, '');
  if (s === '\\infty' || s === '+\\infty' || s === 'inf' || s === '+inf' || s === 'infty') return 'pos';
  if (s === '-\\infty' || s === '-inf' || s === '-infty') return 'neg';
  return null;
}

export function expressionsEquivalent(
  userExpr: Expression,
  expExpr: Expression,
  varsHint?: string[]
): boolean {
  const uInf = isInfinityLatex(userExpr.latex);
  const eInf = isInfinityLatex(expExpr.latex);
  if (uInf || eInf) {
    return uInf !== null && uInf === eInf;
  }

  try {
    const diff = ce.box(['Subtract', userExpr, expExpr]).simplify();
    if (diff.isSame(ce.Zero) || diff.latex === '0') return true;
  } catch {
    // fall through to numerical check
  }

  const vars =
    varsHint && varsHint.length > 0
      ? varsHint
      : Array.from(new Set([...extractFreeSymbols(userExpr), ...extractFreeSymbols(expExpr)])).filter(
          (v) => v !== 'e' && v !== 'i'
        );

  if (vars.length === 0) {
    const uVal = toRealNumber(userExpr);
    const eVal = toRealNumber(expExpr);
    if (uVal !== null && eVal !== null) {
      const scale = Math.max(1, Math.abs(eVal));
      return Math.abs(uVal - eVal) <= 1e-6 * scale;
    }
    return false;
  }

  const usesIntegerK = vars.length === 1 && (vars[0] === 'n' || vars[0] === 'k');
  const pool = usesIntegerK ? INTEGER_SAMPLE_POINTS : CONTINUOUS_SAMPLE_POINTS;

  let matches = 0;
  for (let idx = 0; idx < pool.length && matches < 5; idx++) {
    const bindings: Record<string, number> = {};
    vars.forEach((v, vi) => {
      if (v === 'n' || v === 'k') {
        bindings[v] = INTEGER_SAMPLE_POINTS[(idx + vi) % INTEGER_SAMPLE_POINTS.length];
      } else {
        bindings[v] = pool[(idx + vi * 3) % pool.length];
      }
    });

    const uVal = evalAt(userExpr, bindings);
    const eVal = evalAt(expExpr, bindings);
    if (uVal === null || eVal === null) continue;

    const scale = Math.max(1, Math.abs(eVal));
    if (Math.abs(uVal - eVal) > 1e-5 * scale) {
      return false;
    }
    matches++;
  }

  return matches >= 3;
}

function splitTopLevel(inner: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let i = 0;
  let cur = '';
  while (i < inner.length) {
    const ch = inner[i];
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);

    if (depth === 0 && inner.startsWith(sep, i)) {
      parts.push(cur.trim());
      cur = '';
      i += sep.length;
    } else {
      cur += ch;
      i++;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function splitTopLevelCommas(inner: string): string[] {
  return splitTopLevel(inner, ',');
}

function splitMatrixRows(body: string): string[] {
  // Split on \\ or \cr at top-level
  const rows: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);

    if (depth === 0 && body[i] === '\\' && body[i + 1] === '\\') {
      rows.push(cur.trim());
      cur = '';
      i++;
      continue;
    }
    if (depth === 0 && body.startsWith('\\cr', i)) {
      rows.push(cur.trim());
      cur = '';
      i += 2;
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) rows.push(cur.trim());
  return rows.filter((r) => r.length > 0);
}

function splitMatrixCols(row: string): string[] {
  return splitTopLevel(row, '&').map((c) => c.trim());
}

/**
 * Parses a LaTeX or bracket matrix (with optional leading scalar multiplier like `\frac{1}{\sqrt{5}}\begin{bmatrix}1\\2\end{bmatrix}`)
 * into a 2D array of LaTeX cell strings.
 */
export function parseMatrixCells(raw: string): string[][] | null {
  let s = normalizeLatex(raw).trim();
  // Strip outer brackets if MathLive wrapped \begin{matrix} in [...]
  const bracketedEnv = s.match(/^[\[(]\s*(\\begin\{[bpvBV]?matrix\}[\s\S]+\\end\{[bpvBV]?matrix\})\s*[\])]$/);
  if (bracketedEnv) s = bracketedEnv[1];

  // Match optional scalar prefix before \begin{...matrix}
  const envMatch = s.match(
    /^([\s\S]*?)\\begin\{(bmatrix|pmatrix|vmatrix|Bmatrix|smallmatrix|matrix)\}([\s\S]*?)\\end\{\2\}$/
  );
  if (envMatch) {
    let prefix = envMatch[1].trim();
    const body = envMatch[3].trim();
    if (prefix.endsWith('\\cdot') || prefix.endsWith('*')) {
      prefix = prefix.replace(/(?:\\cdot|\*)\s*$/, '').trim();
    }
    if (prefix === '-') prefix = '-1';
    if (prefix === '+') prefix = '';

    const rows = splitMatrixRows(body);
    if (rows.length === 0) return null;
    const grid = rows.map(splitMatrixCols);
    const colCount = grid[0].length;
    if (colCount === 0 || grid.some((r) => r.length !== colCount)) return null;

    if (prefix) {
      return grid.map((r) => r.map((cell) => `(${prefix})*(${cell})`));
    }
    return grid;
  }

  // Fallback 1: [[1, 2], [3, 4]]
  if (s.startsWith('[[') && s.endsWith(']]')) {
    const inner = s.slice(1, -1).trim();
    const rowStrings = splitTopLevelCommas(inner);
    const grid: string[][] = [];
    for (const rs of rowStrings) {
      const m = rs.match(/^\[([\s\S]*)\]$/);
      if (!m) return null;
      const cols = splitTopLevelCommas(m[1]);
      if (cols.length === 0) return null;
      grid.push(cols);
    }
    const colCount = grid[0]?.length ?? 0;
    if (colCount === 0 || grid.some((r) => r.length !== colCount)) return null;
    return grid;
  }

  // Fallback 2: [1, 2; 3, 4]
  if (s.startsWith('[') && s.endsWith(']') && s.includes(';')) {
    const inner = s.slice(1, -1).trim();
    const rows = splitTopLevel(inner, ';').filter((r) => r.length > 0);
    const grid = rows.map((r) => splitTopLevelCommas(r));
    const colCount = grid[0]?.length ?? 0;
    if (colCount === 0 || grid.some((r) => r.length !== colCount)) return null;
    return grid;
  }

  return null;
}

/**
 * Parses a vector entered as a column/row matrix, (x1, x2, ...), or <x1, x2, ...>
 */
export function parseVectorCells(raw: string): string[] | null {
  const mat = parseMatrixCells(raw);
  if (mat) {
    if (mat.length === 1) return mat[0];
    if (mat[0].length === 1) return mat.map((r) => r[0]);
    return null;
  }

  const s = normalizeLatex(raw).trim();
  const tupleMatch =
    s.match(/^\(([\s\S]+)\)$/) ||
    s.match(/^\[([\s\S]+)\]$/) ||
    s.match(/^\\langle([\s\S]+)\\rangle$/) ||
    s.match(/^<([\s\S]+)>$/);
  if (tupleMatch) {
    const parts = splitTopLevelCommas(tupleMatch[1]);
    if (parts.length > 0) return parts;
  }
  return null;
}

/**
 * Splits a set of vectors entered as:
 * - `{ \begin{bmatrix}...\end{bmatrix}, \begin{bmatrix}...\end{bmatrix} }`
 * - `\begin{bmatrix}...\end{bmatrix}, \begin{bmatrix}...\end{bmatrix}`
 * - `(1, 0), (0, 1)` or `{(1, 0), (0, 1)}`
 * - `\vec{v}_1 = ..., \vec{v}_2 = ...` or semicolon-separated
 */
export function parseVectorSet(raw: string): string[][] | null {
  let s = normalizeLatex(raw).trim();
  if (s.startsWith('\\{') && s.endsWith('\\}')) {
    s = s.slice(2, -2).trim();
  } else if (s.startsWith('{') && s.endsWith('}')) {
    s = s.slice(1, -1).trim();
  }

  // Try splitting top-level commas first
  let items = splitTopLevelCommas(s);
  if (items.length === 1 && s.includes(';')) {
    items = splitTopLevel(s, ';');
  }
  // If user entered vectors separated only by whitespace (e.g. \begin{bmatrix}...\end{bmatrix} \begin{bmatrix}...\end{bmatrix})
  if (items.length === 1) {
    const matches = s.match(
      /(?:[^\\\s]*?(?:\\cdot|\*)?\s*)?\\begin\{(bmatrix|pmatrix|matrix|smallmatrix)\}[\s\S]*?\\end\{\1\}/g
    );
    if (matches && matches.length > 1) {
      items = matches;
    }
  }

  const vecs: string[][] = [];
  for (const item of items) {
    // Strip optional label like w_1 = ...
    const cleaned = item.replace(/^[a-zA-Z\\_{}0-9]+\s*=\s*/, '').trim();
    const cells = parseVectorCells(cleaned);
    if (!cells) return null;
    vecs.push(cells);
  }
  if (vecs.length === 0) return null;
  const dim = vecs[0].length;
  if (vecs.some((v) => v.length !== dim)) return null;
  return vecs;
}

function evalMatrixNumeric(grid: string[][]): number[][] | null {
  const out: number[][] = [];
  for (const row of grid) {
    const numRow: number[] = [];
    for (const cell of row) {
      const val = toRealNumber(ce.parse(cell));
      if (val === null) return null;
      numRow.push(val);
    }
    out.push(numRow);
  }
  return out;
}

function evalVectorsNumeric(vecs: string[][]): number[][] | null {
  const out: number[][] = [];
  for (const vec of vecs) {
    const nums: number[] = [];
    for (const cell of vec) {
      const val = toRealNumber(ce.parse(cell));
      if (val === null) return null;
      nums.push(val);
    }
    out.push(nums);
  }
  return out;
}

/**
 * Computes numerical rank of an m x k matrix whose columns are `cols`.
 */
function matrixRankFromColumns(cols: number[][], tol = 1e-6): number {
  if (cols.length === 0) return 0;
  const m = cols[0].length;
  const k = cols.length;
  // Build row-major m x k matrix
  const mat: number[][] = Array.from({ length: m }, (_, r) =>
    Array.from({ length: k }, (_, c) => cols[c][r])
  );
  let maxNorm = 1;
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < k; c++) {
      maxNorm = Math.max(maxNorm, Math.abs(mat[r][c]));
    }
  }
  const eps = tol * maxNorm;

  let rank = 0;
  for (let col = 0; col < k && rank < m; col++) {
    let pivotRow = rank;
    let bestVal = Math.abs(mat[pivotRow][col]);
    for (let r = rank + 1; r < m; r++) {
      if (Math.abs(mat[r][col]) > bestVal) {
        bestVal = Math.abs(mat[r][col]);
        pivotRow = r;
      }
    }
    if (bestVal <= eps) continue;
    [mat[rank], mat[pivotRow]] = [mat[pivotRow], mat[rank]];
    const piv = mat[rank][col];
    for (let r = rank + 1; r < m; r++) {
      const factor = mat[r][col] / piv;
      if (Math.abs(factor) <= eps) continue;
      for (let c = col; c < k; c++) {
        mat[r][c] -= factor * mat[rank][c];
      }
    }
    rank++;
  }
  return rank;
}

function checkMatrix(
  userRaw: string,
  expRaw: string,
  varsHint?: string[],
  orthoTarget?: { A: number[][]; D: number[][] },
  diagTarget?: { A: number[][]; D: number[][] }
): GradeResult {
  const uGrid = parseMatrixCells(userRaw);
  if (!uGrid) {
    return { correct: false, message: 'Enter a matrix (use the Matrix buttons below).' };
  }

  if (orthoTarget) {
    const Q = evalMatrixNumeric(uGrid);
    const { A, D } = orthoTarget;
    const n = A.length;
    if (!Q || Q.length !== n || Q[0].length !== n) {
      return { correct: false, message: `Expected a ${n}×${n} orthogonal matrix.` };
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let dot = 0;
        for (let r = 0; r < n; r++) dot += Q[r][i] * Q[r][j];
        const target = i === j ? 1 : 0;
        if (Math.abs(dot - target) > 1e-4) {
          return { correct: false, message: 'Columns of Q must be orthonormal (Q^T Q = I).' };
        }
      }
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let val = 0;
        for (let k = 0; k < n; k++) {
          val += Q[i][k] * D[k][k] * Q[j][k];
        }
        const scale = Math.max(1, Math.abs(A[i][j]));
        if (Math.abs(val - A[i][j]) > 1e-4 * scale) {
          return { correct: false };
        }
      }
    }
    return { correct: true };
  }

  if (diagTarget) {
    const S = evalMatrixNumeric(uGrid);
    const { A, D } = diagTarget;
    const n = A.length;
    if (!S || S.length !== n || S[0].length !== n) {
      return { correct: false, message: `Expected an invertible ${n}×${n} matrix.` };
    }
    const cols = Array.from({ length: n }, (_, c) => S.map((r) => r[c]));
    if (matrixRankFromColumns(cols) < n) {
      return { correct: false, message: 'Columns must be linearly independent (invertible matrix).' };
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let lhs = 0;
        for (let k = 0; k < n; k++) lhs += A[i][k] * S[k][j];
        const rhs = S[i][j] * D[j][j];
        const scale = Math.max(1, Math.abs(rhs));
        if (Math.abs(lhs - rhs) > 1e-4 * scale) {
          return { correct: false };
        }
      }
    }
    return { correct: true };
  }

  const eGrid = parseMatrixCells(expRaw);
  if (!eGrid) return { correct: false };
  if (uGrid.length !== eGrid.length || uGrid[0].length !== eGrid[0].length) {
    return {
      correct: false,
      message: `Expected a ${eGrid.length}×${eGrid[0].length} matrix.`,
    };
  }

  for (let r = 0; r < eGrid.length; r++) {
    for (let c = 0; c < eGrid[0].length; c++) {
      if (!expressionsEquivalent(ce.parse(uGrid[r][c]), ce.parse(eGrid[r][c]), varsHint)) {
        return { correct: false };
      }
    }
  }
  return { correct: true };
}

function checkVector(userRaw: string, expRaw: string, varsHint?: string[]): GradeResult {
  const uVec = parseVectorCells(userRaw);
  const eVec = parseVectorCells(expRaw);
  if (!uVec) {
    return { correct: false, message: 'Enter a vector (e.g. column matrix or (a, b, c)).' };
  }
  if (!eVec || uVec.length !== eVec.length) {
    return {
      correct: false,
      message: eVec ? `Expected a vector in R^${eVec.length}.` : undefined,
    };
  }
  for (let i = 0; i < eVec.length; i++) {
    if (!expressionsEquivalent(ce.parse(uVec[i]), ce.parse(eVec[i]), varsHint)) {
      return { correct: false };
    }
  }
  return { correct: true };
}

function checkBasis(userRaw: string, expRaw: string, requireOrthogonal: boolean): GradeResult {
  const uVecs = parseVectorSet(userRaw);
  const eVecs = parseVectorSet(expRaw);
  if (!uVecs) {
    return {
      correct: false,
      message: 'Enter a set of vectors, e.g. using { , } and vector buttons.',
    };
  }
  if (!eVecs) return { correct: false };

  if (uVecs[0].length !== eVecs[0].length) {
    return { correct: false, message: `Each vector should have ${eVecs[0].length} entries.` };
  }
  if (uVecs.length !== eVecs.length) {
    return { correct: false, message: `A basis for this subspace needs ${eVecs.length} vector(s).` };
  }

  const uNums = evalVectorsNumeric(uVecs);
  const eNums = evalVectorsNumeric(eVecs);
  if (!uNums || !eNums) return { correct: false };

  const expectedDim = matrixRankFromColumns(eNums);
  const userRank = matrixRankFromColumns(uNums);
  if (userRank !== uNums.length || userRank !== expectedDim) {
    return { correct: false, message: 'Your vectors are not linearly independent.' };
  }

  const combinedRank = matrixRankFromColumns([...eNums, ...uNums]);
  if (combinedRank !== expectedDim) {
    return { correct: false };
  }

  if (requireOrthogonal) {
    for (let i = 0; i < uNums.length; i++) {
      const normI = Math.hypot(...uNums[i]);
      if (normI < 1e-8) return { correct: false, message: 'Basis vectors must be nonzero.' };
      for (let j = i + 1; j < uNums.length; j++) {
        const normJ = Math.hypot(...uNums[j]);
        let dot = 0;
        for (let k = 0; k < uNums[i].length; k++) dot += uNums[i][k] * uNums[j][k];
        if (Math.abs(dot) > 1e-5 * Math.max(1, normI * normJ)) {
          return { correct: false, message: 'Vectors span the right space, but are not mutually orthogonal.' };
        }
      }
    }
  }

  return { correct: true };
}

function checkNumberSet(userRaw: string, expRaw: string, varsHint?: string[]): GradeResult {
  let uStr = normalizeLatex(userRaw).trim();
  let eStr = normalizeLatex(expRaw).trim();
  uStr = uStr.replace(/^\\?\{([\s\S]*)\\?\}$/, '$1').trim();
  eStr = eStr.replace(/^\\?\{([\s\S]*)\\?\}$/, '$1').trim();
  // Strip optional "\lambda =" prefix
  uStr = uStr.replace(/^\\?(?:lambda|x|k|t|h)\s*=\s*/i, '').trim();
  eStr = eStr.replace(/^\\?(?:lambda|x|k|t|h)\s*=\s*/i, '').trim();

  const uItems = splitTopLevelCommas(uStr).filter(Boolean);
  const eItems = splitTopLevelCommas(eStr).filter(Boolean);
  if (uItems.length === 0 || uItems.length !== eItems.length) {
    return { correct: false };
  }

  const uExprs = uItems.map((it) => ce.parse(it));
  const eExprs = eItems.map((it) => ce.parse(it));
  const matchedExp = new Set<number>();

  for (const ue of uExprs) {
    let found = -1;
    for (let j = 0; j < eExprs.length; j++) {
      if (!matchedExp.has(j) && expressionsEquivalent(ue, eExprs[j], varsHint)) {
        found = j;
        break;
      }
    }
    if (found === -1) return { correct: false };
    matchedExp.add(found);
  }
  return { correct: matchedExp.size === eExprs.length };
}

function checkTuple(userRaw: string, expRaw: string): GradeResult {
  const uNorm = normalizeLatex(userRaw).replace(/^\((.*)\)$/, '$1').trim();
  const eNorm = normalizeLatex(expRaw).replace(/^\((.*)\)$/, '$1').trim();
  const uParts = splitTopLevelCommas(uNorm);
  const eParts = splitTopLevelCommas(eNorm);
  if (uParts.length !== eParts.length) return { correct: false };
  for (let i = 0; i < eParts.length; i++) {
    if (!expressionsEquivalent(ce.parse(uParts[i]), ce.parse(eParts[i]))) {
      return { correct: false };
    }
  }
  return { correct: true };
}

function parseInterval(raw: string): { left: string; right: string; a: string; b: string } | null {
  const s = normalizeLatex(raw).trim();
  const m = s.match(/^([(\[])(.+)([)\]])$/);
  if (!m) return null;
  const parts = splitTopLevelCommas(m[2]);
  if (parts.length !== 2) return null;
  return { left: m[1], right: m[3], a: parts[0], b: parts[1] };
}

function endpointEqual(aRaw: string, bRaw: string): boolean {
  const na = aRaw.replace(/\s+/g, '').replace(/\\infty/g, 'inf').replace(/\+inf/g, 'inf');
  const nb = bRaw.replace(/\s+/g, '').replace(/\\infty/g, 'inf').replace(/\+inf/g, 'inf');
  if ((na === 'inf' || na === '-inf') && (nb === 'inf' || nb === '-inf')) {
    return na === nb;
  }
  if (na === 'inf' || na === '-inf' || nb === 'inf' || nb === '-inf') return false;
  return expressionsEquivalent(ce.parse(aRaw), ce.parse(bRaw));
}

function checkInterval(userRaw: string, expRaw: string): GradeResult {
  const uInt = parseInterval(userRaw);
  const eInt = parseInterval(expRaw);
  if (!uInt || !eInt) {
    return { correct: false, message: 'Use interval notation like (-1, 1] or (-\\infty, \\infty).' };
  }
  const ok =
    uInt.left === eInt.left &&
    uInt.right === eInt.right &&
    endpointEqual(uInt.a, eInt.a) &&
    endpointEqual(uInt.b, eInt.b);
  return { correct: ok };
}

function parseInequalityOrEq(raw: string): { lhs: string; op: string; rhs: string } | null {
  const s = normalizeLatex(raw).trim();
  const ops = ['\\neq', '\\ne', '!=', '\\le', '\\ge', '<=', '>=', '<', '>', '='];
  for (const op of ops) {
    const idx = s.indexOf(op);
    if (idx !== -1) {
      const lhs = s.slice(0, idx).trim();
      const rhs = s.slice(idx + op.length).trim();
      const normOp =
        op === '<='
          ? '\\le'
          : op === '>='
            ? '\\ge'
            : op === '!=' || op === '\\neq'
              ? '\\ne'
              : op;
      return { lhs, op: normOp, rhs };
    }
  }
  return null;
}

function flipOp(op: string): string {
  if (op === '<') return '>';
  if (op === '>') return '<';
  if (op === '\\le') return '\\ge';
  if (op === '\\ge') return '\\le';
  return op;
}

function checkEquation(userRaw: string, expRaw: string, varsHint?: string[]): GradeResult {
  const uParsed = parseInequalityOrEq(userRaw);
  const eParsed = parseInequalityOrEq(expRaw);
  if (!uParsed || !eParsed) {
    return { correct: false, message: 'Enter an equation or inequality.' };
  }

  if (uParsed.op !== eParsed.op) {
    if (uParsed.op === flipOp(eParsed.op)) {
      return checkEquation(`${uParsed.rhs} ${eParsed.op} ${uParsed.lhs}`, expRaw, varsHint);
    }
    return { correct: false };
  }

  const uDiff = ce.parse(`(${uParsed.lhs}) - (${uParsed.rhs})`);
  const eDiff = ce.parse(`(${eParsed.lhs}) - (${eParsed.rhs})`);

  if (expressionsEquivalent(uDiff, eDiff, varsHint)) return { correct: true };
  if ((uParsed.op === '=' || uParsed.op === '\\ne') && expressionsEquivalent(ce.box(['Negate', uDiff]), eDiff, varsHint)) {
    return { correct: true };
  }

  const vars =
    varsHint && varsHint.length > 0
      ? varsHint
      : Array.from(new Set([...extractFreeSymbols(uDiff), ...extractFreeSymbols(eDiff)])).filter(
          (v) => v !== 'e' && v !== 'i'
        );
  if (vars.length > 0) {
    const ratios: number[] = [];
    for (let idx = 0; idx < CONTINUOUS_SAMPLE_POINTS.length && ratios.length < 5; idx++) {
      const bindings: Record<string, number> = {};
      vars.forEach((v, vi) => {
        bindings[v] = CONTINUOUS_SAMPLE_POINTS[(idx + vi * 3) % CONTINUOUS_SAMPLE_POINTS.length];
      });
      const uv = evalAt(uDiff, bindings);
      const ev = evalAt(eDiff, bindings);
      if (uv === null || ev === null || Math.abs(ev) < 1e-8) continue;
      ratios.push(uv / ev);
    }
    if (ratios.length >= 3 && Math.abs(ratios[0]) > 1e-8) {
      const base = ratios[0];
      if (uParsed.op !== '=' && uParsed.op !== '\\ne' && base < 0) return { correct: false };
      if (ratios.every((r) => Math.abs(r - base) <= 1e-5 * Math.abs(base))) {
        return { correct: true };
      }
    }
  }
  return { correct: false };
}

export function gradePart(part: QuestionPart, rawUserInput: string): GradeResult {
  const userInput = rawUserInput.trim();
  if (!userInput) {
    return { correct: false, message: 'Enter an answer first.' };
  }

  const expectedList = Array.isArray(part.answer) ? part.answer : [part.answer];

  if (part.kind === 'choice') {
    return { correct: expectedList.includes(userInput) };
  }

  if (part.kind === 'multi_choice') {
    const uSet = new Set(userInput.split(',').map((s) => s.trim()).filter(Boolean));
    const eSet = new Set(expectedList);
    return { correct: uSet.size === eSet.size && [...eSet].every((x) => uSet.has(x)) };
  }

  if (isDne(userInput)) {
    return { correct: expectedList.some((e) => isDne(e)) };
  }
  if (expectedList.every((e) => isDne(e))) {
    return { correct: false };
  }

  for (const exp of expectedList) {
    let res: GradeResult = { correct: false };
    switch (part.kind as AnswerKind) {
      case 'numeric': {
        const uVal = toRealNumber(ce.parse(normalizeLatex(userInput)));
        const eVal = toRealNumber(ce.parse(normalizeLatex(exp)));
        if (uVal !== null && eVal !== null) {
          const tol = part.tolerance ?? 1e-3;
          res = { correct: Math.abs(uVal - eVal) <= tol };
        }
        break;
      }
      case 'matrix': {
        res = checkMatrix(userInput, exp, part.variables, part.orthoTarget, part.diagTarget);
        break;
      }
      case 'vector': {
        res = checkVector(userInput, exp, part.variables);
        break;
      }
      case 'basis': {
        res = checkBasis(userInput, exp, false);
        break;
      }
      case 'orthogonal_basis': {
        res = checkBasis(userInput, exp, true);
        break;
      }
      case 'number_set': {
        res = checkNumberSet(userInput, exp, part.variables);
        break;
      }
      case 'tuple': {
        res = checkTuple(userInput, exp);
        break;
      }
      case 'interval': {
        res = checkInterval(userInput, exp);
        break;
      }
      case 'equation': {
        res = checkEquation(userInput, exp, part.variables);
        break;
      }
      case 'expression':
      default: {
        // Exact normalized string fallback for non-numeric tokens like "OK", "R^n", "RREF"
        const uSimple = normalizeLatex(userInput).replace(/\s+/g, '').toUpperCase();
        const eSimple = normalizeLatex(exp).replace(/\s+/g, '').toUpperCase();
        if (uSimple === eSimple) {
          res = { correct: true };
          break;
        }
        const uParsed = ce.parse(normalizeLatex(userInput));
        const eParsed = ce.parse(normalizeLatex(exp));
        res = { correct: expressionsEquivalent(uParsed, eParsed, part.variables) };
        break;
      }
    }
    if (res.correct) return res;
  }

  return { correct: false };
}
