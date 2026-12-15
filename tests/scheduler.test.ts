import assert from 'node:assert/strict';
import { ALL_QUESTIONS, getSubunitQuestions } from '../src/data/questions.ts';
import {
  emptySubunitProgress,
  pickNextPracticeQuestion,
  pickNextUnexaminedQuestion,
  recordPracticeOutcome,
  UNEXAMINED_SUBUNITS,
} from '../src/lib/scheduler.ts';

// 1. Skipping in subunit 7.1 (9 distinct questions) must show all 9 without repeating
const pool71 = getSubunitQuestions('7.1');
let prog71 = emptySubunitProgress();
const seen71: string[] = [];

let q = pickNextPracticeQuestion(pool71, prog71);
for (let i = 0; i < pool71.length; i++) {
  assert.ok(q);
  assert.ok(!seen71.includes(q.id), `Repeated ${q.id} during skip pass in 7.1: ${seen71.join(', ')}`);
  seen71.push(q.id);
  prog71 = recordPracticeOutcome(prog71, q, 'skip', 4, pool71.length);
  q = pickNextPracticeQuestion(pool71, prog71);
}
assert.equal(seen71.length, pool71.length);
// Next skip after seeing all should not repeat the immediately preceding question
assert.ok(q);
assert.notEqual(q.id, seen71[seen71.length - 1]);

// 2. Skipping in Non-Exam Practice (Unit 10, 39 questions) must show all 39 without repeating
const pool10 = ALL_QUESTIONS.filter((item) => UNEXAMINED_SUBUNITS.has(item.subunit));
let prog10 = emptySubunitProgress();
const seen10: string[] = [];

let uq = pickNextUnexaminedQuestion(ALL_QUESTIONS, prog10);
for (let i = 0; i < pool10.length; i++) {
  assert.ok(uq);
  assert.ok(!seen10.includes(uq.id), `Repeated ${uq.id} during Unit 10 skip pass at index ${i}`);
  seen10.push(uq.id);
  prog10 = recordPracticeOutcome(prog10, uq, 'skip', 12, pool10.length);
  uq = pickNextUnexaminedQuestion(ALL_QUESTIONS, prog10);
}
assert.equal(seen10.length, pool10.length);

console.log(`SKIP UNIQUENESS TESTS PASSED! (7.1: ${seen71.length}/${pool71.length}, Unit 10: ${seen10.length}/${pool10.length})`);
