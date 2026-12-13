import assert from 'node:assert/strict';
import { ALL_QUESTIONS } from '../src/data/questions.ts';
import { decodeSaveInput, encodeSaveCode, type SavePayload } from '../src/lib/saveState.ts';
import { emptySubunitProgress } from '../src/lib/scheduler.ts';

const sampleQuestion = ALL_QUESTIONS[0];
const payload: SavePayload = {
  v: 1,
  savedAt: '2026-12-13T17:00:00.000Z',
  progress: {
    subunits: {
      '6.3': {
        ...emptySubunitProgress(),
        correctCount: 2,
        answeredIds: ['wa-6.3-1', 'wa-6.3-2'],
      },
    },
    quizzes: {
      6: { passed: false, bestScore: 3, total: 5 },
    },
  },
  session: {
    expandedUnit: 6,
    mode: { type: 'practice', unit: 6, subunit: '6.3' },
    question: sampleQuestion,
    inputs: { a: '\\int_1^4 2\\pi x\\ln(x)\\,dx' },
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

// 1. Round-trip compact save code
const code = encodeSaveCode(payload);
assert.ok(code.startsWith('C2P1:'));
const decodedFromCode = decodeSaveInput(code);
assert.deepEqual(decodedFromCode, payload);

// 2. Round-trip bookmarkable URL hash
const fakeUrl = `https://linuxprojectmaster.github.io/calc2-prep/#save=${encodeURIComponent(code)}`;
const decodedFromUrl = decodeSaveInput(fakeUrl);
assert.deepEqual(decodedFromUrl, payload);

// 3. Round-trip raw JSON file
const decodedFromJson = decodeSaveInput(JSON.stringify(payload));
assert.deepEqual(decodedFromJson, payload);

// 4. Reject invalid input cleanly
assert.throws(() => decodeSaveInput('not-valid-save'), /Invalid|JSON|Unexpected/);

console.log('SAVE/LOAD ROUND-TRIP TESTS PASSED!');
