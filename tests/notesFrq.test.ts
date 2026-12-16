import assert from 'node:assert/strict';
import { NOTES_FRQ_ITEMS } from '../src/data/notesFrq.ts';
import { formatFrqResponsesTxt, gradeFrqApproach } from '../src/lib/frqGrader.ts';

assert.ok(NOTES_FRQ_ITEMS.length >= 12, `Expected >=12 FRQ items, got ${NOTES_FRQ_ITEMS.length}`);

const groups = new Set(NOTES_FRQ_ITEMS.map((it) => it.group));
for (const g of ['Exam 1', 'Exam 2', 'Exam 3', 'Post-Exam 3']) {
  assert.ok(groups.has(g as never), `Missing group ${g}`);
}

const seenIds = new Set<string>();
for (const item of NOTES_FRQ_ITEMS) {
  assert.ok(!seenIds.has(item.id), `Duplicate FRQ id ${item.id}`);
  seenIds.add(item.id);

  const emptyRes = gradeFrqApproach(item, '');
  assert.equal(emptyRes.passed, false, `Empty answer passed for ${item.id}`);
  const badRes = gradeFrqApproach(item, 'just guess zero');
  assert.equal(badRes.passed, false, `Irrelevant answer passed for ${item.id}`);

  const goodRes = gradeFrqApproach(item, item.generalApproach);
  assert.equal(
    goodRes.passed,
    true,
    `General approach failed rubric for ${item.id}: ${JSON.stringify(goodRes.breakdown)}`
  );
}

const svdItem = NOTES_FRQ_ITEMS.find((i) => i.id === 'frq-8.4-svd')!;
assert.equal(
  gradeFrqApproach(
    svdItem,
    'Orthogonally diagonalize A^T A to find V and singular values sqrt(lambda), compute (1/sigma) A v_i, and use Null(A^T) to complete U.'
  ).passed,
  true
);

const txtOut = formatFrqResponsesTxt(
  NOTES_FRQ_ITEMS,
  ['frq-1.1-rref', 'frq-8.4-svd'],
  { 'frq-1.1-rref': 'Row reduce [A | b] to RREF and assign free variables.' },
  'All',
  { 'frq-8.4-svd': 'A = U \\Sigma V^T' }
);
assert.ok(txtOut.includes('APMA 3080 - Linear Algebra'));
assert.ok(txtOut.includes('Answered: 2 / 2'));
assert.ok(txtOut.includes('My Formula (LaTeX): A = U \\Sigma V^T'));
console.log(`NOTES FRQ RUBRIC & EXPORT TESTS PASSED! (${NOTES_FRQ_ITEMS.length} types verified)`);
