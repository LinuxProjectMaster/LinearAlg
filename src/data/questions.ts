import type { Question } from '../types/question';
import u6 from './questions_u6.json';
import u7 from './questions_u7.json';
import u8 from './questions_u8.json';
import u10 from './questions_u10.json';
import u11 from './questions_u11.json';
import ce from './questions_ce.json';

export const ALL_QUESTIONS: Question[] = [
  ...(u6 as Question[]),
  ...(u7 as Question[]),
  ...(u8 as Question[]),
  ...(u10 as Question[]),
  ...(u11 as Question[]),
  ...(ce as Question[]),
];

export function getSubunitQuestions(subunitId: string): Question[] {
  return ALL_QUESTIONS.filter((q) => q.subunit === subunitId);
}

export function getUnitQuestions(unitNumber: number): Question[] {
  return ALL_QUESTIONS.filter((q) => q.unit === unitNumber);
}
