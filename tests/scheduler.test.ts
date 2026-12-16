import assert from 'node:assert/strict';
import { ALL_QUESTIONS, getSubunitQuestions } from '../src/data/questions.ts';
import {
  emptySubunitProgress,
  pickNextPracticeQuestion,
  pickNextUnexaminedQuestion,
  recordPracticeOutcome,
  UNEXAMINED_SUBUNITS,
} from '../src/lib/scheduler.ts';

// 1. Skipping in subunit 1.1 must show all questions without repeating
const pool11 = getSubunitQuestions('1.1');
let prog11 = emptySubunitProgress();
const seen11: string[] = [];

let q = pickNextPracticeQuestion(pool11, prog11);
for (let i = 0; i < pool11.length; i++) {
  assert.ok(q);
  assert.ok(!seen11.includes(q.id), `Repeated ${q.id} during skip pass in 1.1: ${seen11.join(', ')}`);
  seen11.push(q.id);
  prog11 = recordPracticeOutcome(prog11, q, 'skip', 4, pool11.length);
  q = pickNextPracticeQuestion(pool11, prog11);
}
assert.equal(seen11.length, pool11.length);
assert.ok(q);
assert.notEqual(q.id, seen11[seen11.length - 1]);

// 2. Skipping in Post-Exam 3 Practice must show all items without repeating
const poolPost = ALL_QUESTIONS.filter((item) => UNEXAMINED_SUBUNITS.has(item.subunit));
let progPost = emptySubunitProgress();
const seenPost: string[] = [];

let uq = pickNextUnexaminedQuestion(ALL_QUESTIONS, progPost);
for (let i = 0; i < poolPost.length; i++) {
  assert.ok(uq);
  assert.ok(!seenPost.includes(uq.id), `Repeated ${uq.id} during Post-Exam 3 skip pass at index ${i}`);
  seenPost.push(uq.id);
  progPost = recordPracticeOutcome(progPost, uq, 'skip', 12, poolPost.length);
  uq = pickNextUnexaminedQuestion(ALL_QUESTIONS, progPost);
}
assert.equal(seenPost.length, poolPost.length);

console.log(`SKIP UNIQUENESS TESTS PASSED! (1.1: ${seen11.length}/${pool11.length}, Post-Exam 3: ${seenPost.length}/${poolPost.length})`);
