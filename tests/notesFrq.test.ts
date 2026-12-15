import assert from 'node:assert/strict';
import { NOTES_FRQ_ITEMS } from '../src/data/notesFrq.ts';
import { formatFrqResponsesTxt, gradeFrqApproach } from '../src/lib/frqGrader.ts';

assert.ok(NOTES_FRQ_ITEMS.length >= 40, `Expected >=40 FRQ items, got ${NOTES_FRQ_ITEMS.length}`);

const groups = new Set(NOTES_FRQ_ITEMS.map((it) => it.group));
for (const g of ['Exam 1', 'Exam 2', 'Exam 3', 'Unit 10', 'Complex']) {
  assert.ok(groups.has(g as never), `Missing group ${g}`);
}

const seenIds = new Set<string>();
for (const item of NOTES_FRQ_ITEMS) {
  assert.ok(!seenIds.has(item.id), `Duplicate FRQ id ${item.id}`);
  seenIds.add(item.id);

  // 1. Empty or unrelated text must fail
  const emptyRes = gradeFrqApproach(item, '');
  assert.equal(emptyRes.passed, false, `Empty answer passed for ${item.id}`);
  const badRes = gradeFrqApproach(item, 'just guess zero');
  assert.equal(badRes.passed, false, `Irrelevant answer passed for ${item.id}`);

  // 2. General approach itself must pass all rubric checks
  const goodRes = gradeFrqApproach(item, item.generalApproach);
  assert.equal(
    goodRes.passed,
    true,
    `General approach failed rubric for ${item.id}: ${JSON.stringify(goodRes.breakdown)}`
  );
}

// 3. Test realistic natural student shorthand
const trigSubSec = NOTES_FRQ_ITEMS.find((i) => i.id === 'frq-7.3-sec')!;
assert.equal(
  gradeFrqApproach(trigSubSec, 'Use x = 5 sec theta, simplify sqrt, integrate sec theta, use right triangle back to x').passed,
  true
);

const powerSeries = NOTES_FRQ_ITEMS.find((i) => i.id === 'frq-11.8-power-series')!;
assert.equal(
  gradeFrqApproach(powerSeries, 'Do ratio test < 1 to find ROC, then plug in both endpoints to test convergence').passed,
  true
);
// Missing endpoints should fail
assert.equal(
  gradeFrqApproach(powerSeries, 'Just do ratio test < 1').passed,
  false
);

const complexRoots = NOTES_FRQ_ITEMS.find((i) => i.id === 'frq-complex-roots')!;
assert.equal(
  gradeFrqApproach(complexRoots, 'Convert to polar cis form, take r^(1/n) and (theta + 2kpi)/n for k=0..n-1').passed,
  true
);

console.log(`NOTES FRQ RUBRIC TESTS PASSED! (${NOTES_FRQ_ITEMS.length} types verified across all 45 notes pages)`);

// 4. Test .txt export format (including optional formula space)
const txtOut = formatFrqResponsesTxt(
  NOTES_FRQ_ITEMS,
  ['frq-6.3-shell', 'frq-complex-roots', 'frq-7.1-liate'],
  { 'frq-6.3-shell': 'Use shell method 2pi x (top - bottom) dx' },
  'All',
  { 'frq-complex-roots': 'w_k = r^{1/n} \\operatorname{cis}(\\frac{\\theta + 2k\\pi}{n})' }
);
assert.ok(txtOut.includes('Answered: 2 / 3'));
assert.ok(txtOut.includes('Q1 [frq-6.3-shell]'));
assert.ok(txtOut.includes('Use shell method 2pi x (top - bottom) dx'));
assert.ok(txtOut.includes('My Formula (LaTeX): w_k = r^{1/n} \\operatorname{cis}(\\frac{\\theta + 2k\\pi}{n})'));
assert.ok(txtOut.includes('[No response]'));
console.log('NOTES FRQ TXT EXPORT TESTS PASSED!');
