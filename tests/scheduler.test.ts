import assert from 'node:assert/strict';
import { ALL_QUESTIONS, getSubunitConceptTypes, getSubunitQuestions } from '../src/data/questions.ts';
import {
  countMasteredConcepts,
  emptySubunitProgress,
  isSubunitCompleted,
  pickNextPracticeQuestion,
  pickNextUnexaminedQuestion,
  recordPracticeOutcome,
  UNEXAMINED_SUBUNITS,
} from '../src/lib/scheduler.ts';

// 1. Skipping in subunit 1.1 must show all questions without repeating
const pool11 = getSubunitQuestions('1.1');
const req11 = getSubunitConceptTypes('1.1');
let prog11 = emptySubunitProgress();
const seen11: string[] = [];

let q = pickNextPracticeQuestion(pool11, prog11);
for (let i = 0; i < pool11.length; i++) {
  assert.ok(q);
  assert.ok(!seen11.includes(q.id), `Repeated ${q.id} during skip pass in 1.1: ${seen11.join(', ')}`);
  seen11.push(q.id);
  prog11 = recordPracticeOutcome(prog11, q, 'skip', req11, pool11.length);
  q = pickNextPracticeQuestion(pool11, prog11);
}
assert.equal(seen11.length, pool11.length);
assert.ok(q);
assert.notEqual(q.id, seen11[seen11.length - 1]);

// 2. Completing a subunit requires solving 1 of every question type (not just 4 questions)
let masteryProg = emptySubunitProgress();
for (let i = 0; i < req11.length; i++) {
  const nextQ = pickNextPracticeQuestion(pool11, masteryProg);
  assert.ok(nextQ);
  masteryProg = recordPracticeOutcome(masteryProg, nextQ, true, req11, pool11.length);
  if (i < req11.length - 1) {
    assert.equal(
      masteryProg.completed,
      false,
      `Subunit 1.1 should NOT be complete after ${i + 1}/${req11.length} types`
    );
  }
}
assert.equal(countMasteredConcepts(masteryProg, req11), req11.length);
assert.equal(masteryProg.completed, true);
assert.equal(isSubunitCompleted(masteryProg, req11), true);

// 3. Duplicate conceptType questions: solving two of the same type does not satisfy another type,
// and scheduler prefers unmastered conceptTypes next.
const sharedPool = [
  { ...pool11[0], id: 'dup-a1', conceptType: 'type-a' },
  { ...pool11[1], id: 'dup-a2', conceptType: 'type-a' },
  { ...pool11[2], id: 'dup-b1', conceptType: 'type-b' },
];
const sharedReq = ['type-a', 'type-b'];
let dupProg = recordPracticeOutcome(emptySubunitProgress(), sharedPool[0], true, sharedReq, sharedPool.length);
assert.equal(dupProg.completed, false);
const pickedAfterA = pickNextPracticeQuestion(sharedPool, dupProg);
assert.equal(pickedAfterA?.conceptType, 'type-b');

dupProg = recordPracticeOutcome(dupProg, sharedPool[1], true, sharedReq, sharedPool.length);
assert.equal(dupProg.completed, false, 'Solving two type-a questions must not complete type-b');
assert.equal(countMasteredConcepts(dupProg, sharedReq), 1);

dupProg = recordPracticeOutcome(dupProg, sharedPool[2], true, sharedReq, sharedPool.length);
assert.equal(dupProg.completed, true);
assert.equal(countMasteredConcepts(dupProg, sharedReq), 2);

// 4. Skipping in Post-Exam 3 Practice must show all items without repeating
const poolPost = ALL_QUESTIONS.filter((item) => UNEXAMINED_SUBUNITS.has(item.subunit));
let progPost = emptySubunitProgress();
const seenPost: string[] = [];

let uq = pickNextUnexaminedQuestion(ALL_QUESTIONS, progPost);
for (let i = 0; i < poolPost.length; i++) {
  assert.ok(uq);
  assert.ok(!seenPost.includes(uq.id), `Repeated ${uq.id} during Post-Exam 3 skip pass at index ${i}`);
  seenPost.push(uq.id);
  progPost = recordPracticeOutcome(progPost, uq, 'skip', poolPost.map((x) => x.conceptType), poolPost.length);
  uq = pickNextUnexaminedQuestion(ALL_QUESTIONS, progPost);
}
assert.equal(seenPost.length, poolPost.length);

console.log(`SCHEDULER & TYPE-MASTERY TESTS PASSED! (1.1: ${seen11.length}/${pool11.length}, Post-Exam 3: ${seenPost.length}/${poolPost.length})`);
