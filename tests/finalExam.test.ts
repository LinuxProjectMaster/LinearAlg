import assert from 'node:assert/strict';
import { CURRICULUM } from '../src/data/curriculum.ts';
import { ALL_QUESTIONS } from '../src/data/questions.ts';
import {
  buildFinalExam,
  emptySubunitProgress,
  getUnexaminedSubunits,
  pickNextUnexaminedQuestion,
  recordPracticeOutcome,
  UNEXAMINED_SUBUNITS,
} from '../src/lib/scheduler.ts';

const allSubs = CURRICULUM.flatMap((u) => u.subunits.map((s) => s.id));
const unexamined = getUnexaminedSubunits(ALL_QUESTIONS, allSubs);

assert.deepEqual(Array.from(unexamined).sort(), ['10.1', '10.2', '10.3', '10.4']);

// 1. Verify exclusive Unit 10 practice only picks from 10.1-10.4 and rotates subunits/concepts
let prog = emptySubunitProgress();
const pickedSubs = new Set<string>();
for (let i = 0; i < 8; i++) {
  const q = pickNextUnexaminedQuestion(ALL_QUESTIONS, prog);
  assert.ok(q, 'Expected a Unit 10 question');
  assert.ok(UNEXAMINED_SUBUNITS.has(q.subunit), `Expected 10.1-10.4, got ${q.subunit}`);
  assert.notEqual(q.id, prog.lastQuestionId);
  pickedSubs.add(q.subunit);
  prog = recordPracticeOutcome(prog, q, true, 12);
}
assert.equal(pickedSubs.size, 4, 'Expected exclusive practice to rotate across all 4 Unit 10 subunits');

// 2. Verify Final Exam Practice weights Unit 10 heavily (10 of 16) + 6 from Units 6, 7, 8, 11
const { questions } = buildFinalExam(ALL_QUESTIONS, allSubs, [], 16);
assert.equal(questions.length, 16);
assert.equal(new Set(questions.map((q) => q.id)).size, 16, 'Expected 16 unique questions');

const unit10Qs = questions.filter((q) => UNEXAMINED_SUBUNITS.has(q.subunit));
const priorQs = questions.filter((q) => !UNEXAMINED_SUBUNITS.has(q.subunit));

assert.equal(unit10Qs.length, 10, 'Expected 10 Unit 10 questions (62.5%)');
assert.equal(priorQs.length, 6, 'Expected 6 Exam 1-3 unit questions (37.5%)');
assert.equal(new Set(unit10Qs.map((q) => q.subunit)).size, 4, 'Expected all 4 Unit 10 subunits covered');

// Verify second run picks fresh questions
const { questions: secondSet } = buildFinalExam(
  ALL_QUESTIONS,
  allSubs,
  questions.map((q) => q.id),
  16
);
const overlap = secondSet.filter((q) => questions.some((prev) => prev.id === q.id));
assert.ok(overlap.length <= 2, `Expected mostly fresh questions on second run, got overlap ${overlap.length}`);

console.log('FINAL EXAM & EXCLUSIVE UNIT 10 TESTS PASSED!');
