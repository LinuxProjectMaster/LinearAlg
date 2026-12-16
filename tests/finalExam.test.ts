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

assert.deepEqual(Array.from(unexamined).sort(), ['10.1', '11.1', '3.5', '8.4']);

// 1. Verify Post-Exam 3 practice rotates across all 4 unexamined subunits
let prog = emptySubunitProgress();
const pickedSubs = new Set<string>();
for (let i = 0; i < 8; i++) {
  const q = pickNextUnexaminedQuestion(ALL_QUESTIONS, prog);
  assert.ok(q, 'Expected a Post-Exam 3 question');
  assert.ok(UNEXAMINED_SUBUNITS.has(q.subunit), `Expected 3.5/8.4/10.1/11.1, got ${q.subunit}`);
  assert.notEqual(q.id, prog.lastQuestionId);
  pickedSubs.add(q.subunit);
  prog = recordPracticeOutcome(prog, q, true, 12);
}
assert.equal(pickedSubs.size, 4, 'Expected Post-Exam 3 practice to rotate across all 4 subunits');

// 2. Verify Final Exam Practice weights Post-Exam 3 heavily (10 of 16) + 6 from Exam 1-3 topics
const { questions } = buildFinalExam(ALL_QUESTIONS, allSubs, [], 16);
assert.equal(questions.length, 16);
assert.equal(new Set(questions.map((q) => q.id)).size, 16, 'Expected 16 unique questions');

const postQs = questions.filter((q) => UNEXAMINED_SUBUNITS.has(q.subunit));
const priorQs = questions.filter((q) => !UNEXAMINED_SUBUNITS.has(q.subunit));

assert.equal(postQs.length, 10, 'Expected 10 Post-Exam 3 questions (62.5%)');
assert.equal(priorQs.length, 6, 'Expected 6 Exam 1-3 questions (37.5%)');
assert.equal(new Set(postQs.map((q) => q.subunit)).size, 4, 'Expected all 4 Post-Exam 3 subunits covered');

// Verify second run picks fresh questions
const { questions: secondSet } = buildFinalExam(
  ALL_QUESTIONS,
  allSubs,
  questions.map((q) => q.id),
  16
);
const overlap = secondSet.filter((q) => questions.some((prev) => prev.id === q.id));
assert.ok(overlap.length <= 2, `Expected mostly fresh questions on second run, got overlap ${overlap.length}`);

console.log('FINAL EXAM & POST-EXAM 3 TESTS PASSED!');
