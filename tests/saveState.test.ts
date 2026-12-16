import assert from 'node:assert/strict';
import { ALL_QUESTIONS } from '../src/data/questions.ts';
import { decodeSaveInput, encodeSaveCode, type SavePayload } from '../src/lib/saveState.ts';
import { emptySubunitProgress } from '../src/lib/scheduler.ts';

const sampleQuestion = ALL_QUESTIONS[0];
const payload: SavePayload = {
  v: 1,
  savedAt: '2026-12-16T17:00:00.000Z',
  progress: {
    subunits: {
      '1.1': {
        ...emptySubunitProgress(),
        correctCount: 2,
        answeredIds: ['ex1-q1', 'ex1-q7'],
      },
    },
    quizzes: {
      1: { passed: false, bestScore: 3, total: 4 },
    },
  },
  session: {
    expandedUnit: 1,
    mode: { type: 'practice', unit: 1, subunit: '1.1' },
    question: sampleQuestion,
    inputs: { a: 'A,C' },
    attempts: 1,
    showHint: true,
    status: 'wrong',
    statusMsg: 'Not quite — try once more.',
    quizQuestions: [],
    quizIndex: 0,
    quizResults: [],
    quizFinished: false,
  },
};

const code = encodeSaveCode(payload);
assert.ok(code.startsWith('LAP1:'));
assert.deepEqual(decodeSaveInput(code), payload);

const fakeUrl = `http://localhost:5173/#save=${encodeURIComponent(code)}`;
assert.deepEqual(decodeSaveInput(fakeUrl), payload);
assert.deepEqual(decodeSaveInput(JSON.stringify(payload)), payload);
assert.throws(() => decodeSaveInput('not-valid-save'), /Invalid|JSON|Unexpected/);

console.log('SAVE/LOAD ROUND-TRIP TESTS PASSED!');
