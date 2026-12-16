import assert from 'node:assert/strict';
import { ALL_QUESTIONS } from '../src/data/questions.ts';
import { instantiateQuestion } from '../src/lib/questionGenerator.ts';
import { gradePart } from '../src/lib/mathEngine.ts';

let totalChecked = 0;
let variedTemplates = 0;

for (const base of ALL_QUESTIONS) {
  const seenPrompts = new Set<string>();
  const seenAnswers = new Set<string>();

  for (let iter = 0; iter < 30; iter++) {
    const q = instantiateQuestion(base);
    seenPrompts.add(q.prompt);
    seenAnswers.add(JSON.stringify(q.parts.map((p) => p.answer)));

    for (const part of q.parts) {
      const exp =
        part.kind === 'multi_choice' && Array.isArray(part.answer)
          ? part.answer.join(',')
          : Array.isArray(part.answer)
            ? part.answer[0]
            : part.answer;
      const res = gradePart(part, exp);
      assert.equal(
        res.correct,
        true,
        `Generator self-grade failed for ${q.id} (iter ${iter}): part ${part.id}, ans=${exp}, res=${JSON.stringify(res)}`
      );
      totalChecked++;
    }
  }

  if (seenPrompts.size > 1 || seenAnswers.size > 1) {
    variedTemplates++;
  }
}

console.log(
  `GENERATOR STRESS TEST PASSED! Checked ${totalChecked} generated parts across ${ALL_QUESTIONS.length} base templates (${variedTemplates} parametric templates producing fresh variants).`
);
