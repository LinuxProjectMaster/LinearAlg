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

// 1. Antiderivative with equivalent forms & + C check
const pAnti1 = { id: 'a', kind: 'antiderivative' as const, answer: '\\frac{1}{2}x - \\frac{1}{4}\\sin(2x) + C', requireConstant: true, variables: ['x'] };
expectPass(pAnti1, '\\frac{1}{2}(x - \\sin x \\cos x) + C', 'trig identity + C');
expectPass(pAnti1, '0.5x - 0.25\\sin(2x) + c', 'lowercase + c');
expectFail(pAnti1, '\\frac{1}{2}x - \\frac{1}{4}\\sin(2x)', 'missing + C');
const resMissingC = gradePart(pAnti1, '\\frac{1}{2}x - \\frac{1}{4}\\sin(2x)');
assert.equal(resMissingC.missingConstant, true);

// 2. Antiderivative differing by constant (arcsinh vs ln)
const pAnti2 = { id: 'a', kind: 'antiderivative' as const, answer: '\\ln\\left|\\frac{\\sqrt{x^2+4}+x}{2}\\right| + C', requireConstant: true, variables: ['x'] };
expectPass(pAnti2, '\\ln(\\sqrt{x^2+4}+x) + C', 'ln without /2 + C');
expectPass(pAnti2, '\\operatorname{arcsinh}(x/2) + C', 'arcsinh + C');

// 3. Integral setup equivalence (factored constants & coordinate shift!)
const pInt1 = { id: 'a', kind: 'integral_expr' as const, answer: '\\int_1^4 2\\pi x\\ln(x)\\,dx', variables: ['x'] };
expectPass(pInt1, '2\\pi \\int_1^4 x\\ln(x)\\,dx', 'factored 2pi');
expectFail(pInt1, '22.845', 'plain number instead of integral');
expectFail(pInt1, '\\int_0^1 (22.845)\\,dx', 'constant integrand');

// Coordinate shift invariance for hydrostatic force (y=0 bottom vs y=0 water surface!)
const pHydro = { id: 'a', kind: 'integral_expr' as const, answer: '\\int_0^2 9800(2-y)\\left(4+\\frac{y}{3}\\right)dy', variables: ['y'] };
expectPass(pHydro, '9800 \\int_0^2 y\\left(4 + \\frac{2-y}{3}\\right) dy', 'depth variable y from surface');

// 4. Tuple
const pTuple = { id: 'a', kind: 'tuple' as const, answer: '(4, -\\frac{1}{2})' };
expectPass(pTuple, '(4, -0.5)', 'tuple decimal');
expectFail(pTuple, '(4, 0.5)', 'tuple wrong sign');

// 5. Interval
const pInterval = { id: 'a', kind: 'interval' as const, answer: '(-\\sqrt{\\frac{7}{5}}, \\sqrt{\\frac{7}{5}})' };
expectPass(pInterval, '\\left(-\\frac{\\sqrt{35}}{5}, \\frac{\\sqrt{35}}{5}\\right)', 'rationalized interval');
expectFail(pInterval, '[-\\sqrt{7/5}, \\sqrt{7/5})', 'wrong bracket');

const pInf = { id: 'a', kind: 'interval' as const, answer: '(-\\infty, \\infty)' };
expectPass(pInf, '(-\\infty, +\\infty)', 'infinite interval');

// 6. Numeric with fraction or rounded decimal
const pNum = { id: 'a', kind: 'numeric' as const, answer: '102.23', tolerance: 0.02 };
expectPass(pNum, '102.225', 'rounded decimal');
expectFail(pNum, '102.5', 'outside tolerance');

// 7. Series general term
const pSeries = { id: 'a', kind: 'expression' as const, answer: '\\frac{(-1)^n x^{3n}}{16 \\cdot 8^n}', variables: ['x', 'n'] };
expectPass(pSeries, '\\frac{(-1)^n x^{3n}}{2^{3n+4}}', 'equivalent power of 2');
expectFail(pSeries, '\\frac{x^{3n}}{16 \\cdot 8^n}', 'missing (-1)^n');

// 8. Equation
const pEq = { id: 'a', kind: 'equation' as const, answer: 'y = 2x - 1', variables: ['x', 'y'] };
expectPass(pEq, '2y - 4x = -2', 'scaled rearranged equation');
expectFail(pEq, 'y = 2x + 1', 'wrong intercept');

console.log('ALL MATH ENGINE TESTS PASSED!');
