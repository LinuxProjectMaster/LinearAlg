import assert from 'node:assert/strict';
import { gradePart } from '../src/lib/mathEngine.ts';

function expectPass(part: Parameters<typeof gradePart>[0], input: string, label: string) {
  const res = gradePart(part, input);
  assert.equal(res.correct, true, `Expected PASS for "${label}" with input "${input}", got ${JSON.stringify(res)}`);
}

function expectFail(part: Parameters<typeof gradePart>[0], input: string, label: string) {
  const res = gradePart(part, input);
  assert.equal(res.correct, false, `Expected FAIL for "${label}" with input "${input}", got ${JSON.stringify(res)}`);
}

// 1. Matrix grading (LaTeX, brackets, rationalized sqrt, scalar prefix)
const pMat = { id: 'a', kind: 'matrix' as const, answer: '\\begin{bmatrix} \\frac{1}{\\sqrt{2}} & -\\frac{1}{\\sqrt{2}} \\\\ \\frac{1}{\\sqrt{2}} & \\frac{1}{\\sqrt{2}} \\end{bmatrix}' };
expectPass(pMat, '\\begin{bmatrix} \\frac{\\sqrt{2}}{2} & -\\frac{\\sqrt{2}}{2} \\\\ \\frac{\\sqrt{2}}{2} & \\frac{\\sqrt{2}}{2} \\end{bmatrix}', 'rationalized sqrt matrix');
expectPass(pMat, '\\frac{1}{\\sqrt{2}} \\begin{bmatrix} 1 & -1 \\\\ 1 & 1 \\end{bmatrix}', 'scalar * matrix');
expectFail(pMat, '\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}', 'wrong matrix');

// 2. Vector grading (column matrix vs tuple vs symbolic entries)
const pVec = { id: 'a', kind: 'vector' as const, variables: ['s', 't'], answer: '\\begin{bmatrix} \\frac{1}{2}-\\frac{t}{6} \\\\ -\\frac{t}{3} \\\\ -1-s \\\\ t \\\\ s \\end{bmatrix}' };
expectPass(pVec, '\\begin{bmatrix} (1-t/3)/2 \\\\ -t/3 \\\\ -s-1 \\\\ t \\\\ s \\end{bmatrix}', 'equivalent parametric vector');
expectFail(pVec, '\\begin{bmatrix} 1 \\\\ 0 \\\\ -1 \\\\ t \\\\ s \\end{bmatrix}', 'wrong parametric vector');

// 3. Basis grading (any linearly independent basis spanning the same subspace!)
const pBasis = { id: 'a', kind: 'basis' as const, answer: '\\left\\{ \\begin{bmatrix} -2 \\\\ 1 \\\\ 0 \\\\ 0 \\\\ 0 \\end{bmatrix}, \\begin{bmatrix} 1 \\\\ 0 \\\\ -3 \\\\ 1 \\\\ 0 \\end{bmatrix} \\right\\}' };
expectPass(pBasis, '\\left\\{ \\begin{bmatrix} 2 \\\\ -1 \\\\ 0 \\\\ 0 \\\\ 0 \\end{bmatrix}, \\begin{bmatrix} -1 \\\\ 1 \\\\ -3 \\\\ 1 \\\\ 0 \\end{bmatrix} \\right\\}', 'scaled and linear-combination basis');
expectFail(pBasis, '\\left\\{ \\begin{bmatrix} -2 \\\\ 1 \\\\ 0 \\\\ 0 \\\\ 0 \\end{bmatrix}, \\begin{bmatrix} -4 \\\\ 2 \\\\ 0 \\\\ 0 \\\\ 0 \\end{bmatrix} \\right\\}', 'linearly dependent vectors');
expectFail(pBasis, '\\left\\{ \\begin{bmatrix} -2 \\\\ 1 \\\\ 0 \\\\ 0 \\\\ 0 \\end{bmatrix} \\right\\}', 'wrong dimension');

// 4. Orthogonal basis (Gram-Schmidt)
const pOrthoBasis = { id: 'a', kind: 'orthogonal_basis' as const, answer: '\\left\\{ \\begin{bmatrix} -1 \\\\ 1 \\\\ 0 \\end{bmatrix}, \\begin{bmatrix} -1 \\\\ -1 \\\\ 1 \\end{bmatrix} \\right\\}' };
expectPass(pOrthoBasis, '\\left\\{ \\begin{bmatrix} -2 \\\\ 0 \\\\ 1 \\end{bmatrix}, \\begin{bmatrix} -\\frac{1}{5} \\\\ 1 \\\\ -\\frac{2}{5} \\end{bmatrix} \\right\\}', 'Gram-Schmidt starting with second vector');
expectFail(pOrthoBasis, '\\left\\{ \\begin{bmatrix} -1 \\\\ 1 \\\\ 0 \\end{bmatrix}, \\begin{bmatrix} -2 \\\\ 0 \\\\ 1 \\end{bmatrix} \\right\\}', 'non-orthogonal basis of same span');

// 5. Orthogonal matrix target Q^T Q = I and Q D Q^T = A
const pOrthoDiag = {
  id: 'a',
  kind: 'matrix' as const,
  orthoTarget: {
    A: [[2, 1, 2], [1, 2, 2], [2, 2, 5]],
    D: [[7, 0, 0], [0, 1, 0], [0, 0, 1]],
  },
  answer: '\\begin{bmatrix} \\frac{1}{\\sqrt{6}} & -\\frac{1}{\\sqrt{2}} & -\\frac{1}{\\sqrt{3}} \\\\ \\frac{1}{\\sqrt{6}} & \\frac{1}{\\sqrt{2}} & -\\frac{1}{\\sqrt{3}} \\\\ \\frac{2}{\\sqrt{6}} & 0 & \\frac{1}{\\sqrt{3}} \\end{bmatrix}',
};
expectPass(pOrthoDiag, '\\begin{bmatrix} -\\frac{1}{\\sqrt{6}} & \\frac{1}{\\sqrt{2}} & -\\frac{1}{\\sqrt{3}} \\\\ -\\frac{1}{\\sqrt{6}} & -\\frac{1}{\\sqrt{2}} & -\\frac{1}{\\sqrt{3}} \\\\ -\\frac{2}{\\sqrt{6}} & 0 & \\frac{1}{\\sqrt{3}} \\end{bmatrix}', 'sign-flipped orthogonal eigenvectors');
expectFail(pOrthoDiag, '\\begin{bmatrix} 1 & -1 & -1 \\\\ 1 & 1 & -1 \\\\ 2 & 0 & 1 \\end{bmatrix}', 'unnormalized eigenvectors');

// 6. Multi-choice & Number set
const pMulti = { id: 'a', kind: 'multi_choice' as const, answer: ['A', 'C'] };
expectPass(pMulti, 'C,A', 'multi_choice order independent');
expectFail(pMulti, 'A', 'partial credit rejected');

const pSet = { id: 'a', kind: 'number_set' as const, answer: '2, 5' };
expectPass(pSet, '\\{5, 2\\}', 'number_set reversed braces');
expectFail(pSet, '2, 3', 'wrong eigenvalue');

// 7. Equations with subscripts and \neq
const pEqSub = { id: 'a', kind: 'equation' as const, variables: ['x_1', 'x_2'], answer: 'x_1 + x_2 = 300' };
expectPass(pEqSub, '300 - x_1 - x_2 = 0', 'rearranged traffic equation');
expectFail(pEqSub, 'x_1 - x_2 = 300', 'wrong sign');

const pNeq = { id: 'a', kind: 'equation' as const, variables: ['k'], answer: 'k \\ne \\frac{3}{4}' };
expectPass(pNeq, 'k != 0.75', 'decimal != equivalent');
expectFail(pNeq, 'k = 0.75', 'equals instead of not-equals');

// 8. Diagonalization diagTarget S (accepts any nonzero column scaling)
const pDiag = {
  id: 's',
  kind: 'matrix' as const,
  diagTarget: {
    A: [[-8, 0.5], [-142.5, 9]],
    D: [[-0.5, 0], [0, 1.5]],
  },
  answer: '\\begin{bmatrix} 1 & 1 \\\\ 15 & 19 \\end{bmatrix}',
};
expectPass(pDiag, '\\begin{bmatrix} 2 & -2 \\\\ 30 & -38 \\end{bmatrix}', 'scaled & sign-flipped eigenvectors');
expectFail(pDiag, '\\begin{bmatrix} 1 & 1 \\\\ 15 & 15 \\end{bmatrix}', 'singular S rejected');

console.log('ALL LINEAR ALGEBRA MATH ENGINE TESTS PASSED!');
