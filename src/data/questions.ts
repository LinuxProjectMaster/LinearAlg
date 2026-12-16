import type { Question } from '../types/question';
import exam1 from './questions_exam1.json' with { type: 'json' };
import exam2 from './questions_exam2.json' with { type: 'json' };
import exam3 from './questions_exam3.json' with { type: 'json' };
import post3 from './questions_post3.json' with { type: 'json' };
import ww1 from './questions_ww_1.json' with { type: 'json' };
import ww2 from './questions_ww_2.json' with { type: 'json' };
import ww3 from './questions_ww_3.json' with { type: 'json' };

export const ALL_QUESTIONS: Question[] = [
  ...(exam1 as Question[]),
  ...(exam2 as Question[]),
  ...(exam3 as Question[]),
  ...(post3 as Question[]),
  ...(ww1 as Question[]),
  ...(ww2 as Question[]),
  ...(ww3 as Question[]),
];

export function getSubunitQuestions(subunitId: string): Question[] {
  return ALL_QUESTIONS.filter((q) => q.subunit === subunitId);
}

export function getSubunitConceptTypes(subunitId: string): string[] {
  return Array.from(new Set(getSubunitQuestions(subunitId).map((q) => q.conceptType)));
}

export function getUnitQuestions(unitNumber: number): Question[] {
  return ALL_QUESTIONS.filter((q) => q.unit === unitNumber);
}
