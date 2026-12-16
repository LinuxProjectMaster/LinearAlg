import type { Question } from '../types/question';
import { instantiateQuestion } from './questionGenerator.ts';

export interface ReviewItem {
  conceptType: string;
  cooldown: number;
}

export interface SubunitProgress {
  correctCount: number;
  completed: boolean;
  answeredIds: string[];
  seenIds?: string[];
  masteredConcepts: string[];
  reviewQueue: ReviewItem[];
  lastQuestionId: string | null;
  lastConceptType: string | null;
}

export interface UnitQuizProgress {
  passed: boolean;
  bestScore: number;
  total: number;
}

export interface FinalExamProgress {
  attempts: number;
  bestScore: number;
  total: number;
  seenIds: string[];
}

export interface NotesFrqProgress {
  passedIds: string[];
  bestScore: number;
  total: number;
}

export interface AppProgress {
  subunits: Record<string, SubunitProgress>;
  quizzes: Record<number, UnitQuizProgress>;
  finalExam?: FinalExamProgress;
  unexaminedPractice?: SubunitProgress;
  notesFrq?: NotesFrqProgress;
}

export function emptySubunitProgress(): SubunitProgress {
  return {
    correctCount: 0,
    completed: false,
    answeredIds: [],
    seenIds: [],
    masteredConcepts: [],
    reviewQueue: [],
    lastQuestionId: null,
    lastConceptType: null,
  };
}

export function getConceptTypes(pool: Question[]): string[] {
  return Array.from(new Set(pool.map((q) => q.conceptType)));
}

export function countMasteredConcepts(
  progress: SubunitProgress,
  requiredConcepts: string[]
): number {
  if (requiredConcepts.length === 0) return progress.masteredConcepts.length;
  const masteredSet = new Set(progress.masteredConcepts);
  return requiredConcepts.filter((c) => masteredSet.has(c)).length;
}

export function isSubunitCompleted(
  progress: SubunitProgress,
  requiredConcepts: string[]
): boolean {
  if (requiredConcepts.length === 0) return progress.completed;
  const masteredSet = new Set(progress.masteredConcepts);
  return requiredConcepts.every((c) => masteredSet.has(c));
}

export function pickNextPracticeQuestion(
  pool: Question[],
  progress: SubunitProgress
): Question | null {
  if (pool.length === 0) return null;
  if (pool.length === 1) return instantiateQuestion(pool[0]);

  const candidates = pool.filter((q) => q.id !== progress.lastQuestionId);
  const answeredSet = new Set(progress.answeredIds);
  const seenSet = new Set(progress.seenIds ?? []);
  const masteredSet = new Set(progress.masteredConcepts);

  const unseenUnmastered = candidates.filter(
    (q) => !seenSet.has(q.id) && !masteredSet.has(q.conceptType)
  );
  const unseenCandidates = candidates.filter((q) => !seenSet.has(q.id) && !answeredSet.has(q.id));
  const unmasteredCandidates = candidates.filter((q) => !masteredSet.has(q.conceptType));
  const activePool =
    unseenUnmastered.length > 0
      ? unseenUnmastered
      : unseenCandidates.length > 0
        ? unseenCandidates
        : unmasteredCandidates.length > 0
          ? unmasteredCandidates
          : candidates;

  const dueReview = progress.reviewQueue.find((r) => r.cooldown <= 0);
  if (dueReview) {
    const dueMatch = activePool.filter(
      (q) => q.conceptType === dueReview.conceptType && q.conceptType !== progress.lastConceptType
    );
    if (dueMatch.length > 0) {
      return instantiateQuestion(dueMatch[0]);
    }
  }

  const scored = activePool.map((q) => {
    let score = 0;
    if (!seenSet.has(q.id)) score += 100;
    if (!masteredSet.has(q.conceptType)) score += 80;
    if (!answeredSet.has(q.id)) score += 60;
    if (q.conceptType !== progress.lastConceptType) score += 40;
    if (q.source === 'exam' || q.source === 'webwork') score += 15;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return instantiateQuestion(scored[0].q);
}

export function recordPracticeOutcome(
  prev: SubunitProgress,
  question: Question,
  outcome: boolean | 'skip',
  target: number | string[],
  poolSize?: number
): SubunitProgress {
  const answeredSet = new Set(prev.answeredIds);
  const seenSet = new Set(prev.seenIds ?? []);
  const masteredSet = new Set(prev.masteredConcepts);

  seenSet.add(question.id);
  if (poolSize && seenSet.size >= poolSize) {
    seenSet.clear();
    seenSet.add(question.id);
  }

  let nextReview = prev.reviewQueue
    .map((item) => ({ ...item, cooldown: item.cooldown - 1 }))
    .filter((item) => !(outcome === true && item.conceptType === question.conceptType));

  let nextCorrectCount = prev.correctCount;
  if (outcome === true) {
    if (!answeredSet.has(question.id)) {
      nextCorrectCount += 1;
    }
    answeredSet.add(question.id);
    masteredSet.add(question.conceptType);
  } else if (outcome === false) {
    if (!nextReview.some((r) => r.conceptType === question.conceptType)) {
      nextReview = [...nextReview, { conceptType: question.conceptType, cooldown: 1 }];
    }
  }

  const masteredList = Array.from(masteredSet);
  const completed = Array.isArray(target)
    ? target.length > 0 && target.every((c) => masteredSet.has(c))
    : nextCorrectCount >= target;

  return {
    correctCount: nextCorrectCount,
    completed,
    answeredIds: Array.from(answeredSet),
    seenIds: Array.from(seenSet),
    masteredConcepts: masteredList,
    reviewQueue: nextReview,
    lastQuestionId: question.id,
    lastConceptType: question.conceptType,
  };
}

export function buildUnitQuiz(
  unitQuestions: Question[],
  subunitIds: string[],
  count: number
): Question[] {
  const picked: Question[] = [];
  const usedIds = new Set<string>();
  const usedConcepts = new Set<string>();

  const srcRank = (s: Question['source']) => (s === 'exam' ? 3 : s === 'webwork' ? 2 : 1);

  for (const sub of subunitIds) {
    if (picked.length >= count) break;
    const subPool = unitQuestions.filter((q) => q.subunit === sub && !usedIds.has(q.id));
    if (subPool.length === 0) continue;
    subPool.sort((a, b) => srcRank(b.source) - srcRank(a.source));
    const choice = subPool[0];
    picked.push(choice);
    usedIds.add(choice.id);
    usedConcepts.add(choice.conceptType);
  }

  if (picked.length < count) {
    const remaining = unitQuestions
      .filter((q) => !usedIds.has(q.id))
      .sort((a, b) => {
        const conceptBonusA = usedConcepts.has(a.conceptType) ? 0 : 10;
        const conceptBonusB = usedConcepts.has(b.conceptType) ? 0 : 10;
        return conceptBonusB + srcRank(b.source) - (conceptBonusA + srcRank(a.source));
      });
    for (const q of remaining) {
      if (picked.length >= count) break;
      picked.push(q);
      usedIds.add(q.id);
      usedConcepts.add(q.conceptType);
    }
  }

  return picked.map(instantiateQuestion);
}

/**
 * Post-Exam 3 topics not covered on Exams 1, 2, or 3:
 * 3.5 Markov Chains, 8.4 SVD, 10.1 Inner Product Spaces, 11.1 Quadratic Forms.
 */
export const UNEXAMINED_SUBUNITS = new Set(['3.5', '8.4', '10.1', '11.1']);

export function getUnexaminedSubunits(_allQuestions?: Question[], _allSubunits?: string[]): Set<string> {
  return new Set(UNEXAMINED_SUBUNITS);
}

export function pickNextUnexaminedQuestion(
  allQuestions: Question[],
  progress: SubunitProgress
): Question | null {
  const pool = allQuestions.filter((q) => UNEXAMINED_SUBUNITS.has(q.subunit));
  if (pool.length === 0) return null;

  const lastSubunit = pool.find((q) => q.id === progress.lastQuestionId)?.subunit ?? null;
  const candidates = pool.filter((q) => q.id !== progress.lastQuestionId);
  const answeredSet = new Set(progress.answeredIds);
  const seenSet = new Set(progress.seenIds ?? []);
  const masteredSet = new Set(progress.masteredConcepts);

  const unseenUnmastered = candidates.filter(
    (q) => !seenSet.has(q.id) && !masteredSet.has(q.conceptType)
  );
  const unseenCandidates = candidates.filter((q) => !seenSet.has(q.id) && !answeredSet.has(q.id));
  const unmasteredCandidates = candidates.filter((q) => !masteredSet.has(q.conceptType));
  const activePool =
    unseenUnmastered.length > 0
      ? unseenUnmastered
      : unseenCandidates.length > 0
        ? unseenCandidates
        : unmasteredCandidates.length > 0
          ? unmasteredCandidates
          : candidates;

  const countBySub: Record<string, number> = { '3.5': 0, '8.4': 0, '10.1': 0, '11.1': 0 };
  for (const q of pool) {
    if (answeredSet.has(q.id) || seenSet.has(q.id)) {
      countBySub[q.subunit] = (countBySub[q.subunit] ?? 0) + 1;
    }
  }
  const minSubCount = Math.min(...Object.values(countBySub));

  const dueReview = progress.reviewQueue.find((r) => r.cooldown <= 0);
  if (dueReview) {
    const dueMatch = activePool.filter(
      (q) => q.conceptType === dueReview.conceptType && q.conceptType !== progress.lastConceptType
    );
    if (dueMatch.length > 0) {
      return instantiateQuestion(dueMatch[0]);
    }
  }

  const scored = activePool.map((q) => {
    let score = 0;
    if (!seenSet.has(q.id)) score += 100;
    if (!masteredSet.has(q.conceptType)) score += 80;
    if (!answeredSet.has(q.id)) score += 60;
    if (q.conceptType !== progress.lastConceptType) score += 40;
    if ((countBySub[q.subunit] ?? 0) === minSubCount) score += 60;
    if (q.subunit !== lastSubunit) score += 25;
    if (q.source === 'exam' || q.source === 'webwork') score += 15;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return instantiateQuestion(scored[0].q);
}

/**
 * Builds a weighted Final Exam Practice set:
 * - Heavily weights Post-Exam 3 topics (3.5, 8.4, 10.1, 11.1): 10 of 16 questions (~62.5%)
 * - Includes 6 questions from Exam 1-3 units (1..8 excluding post-Exam 3 subunits)
 */
export function buildFinalExam(
  allQuestions: Question[],
  _allSubunits: string[],
  seenIds: string[] = [],
  totalCount = 16
): { questions: Question[]; unexaminedSubunits: Set<string> } {
  const unexamined = new Set(UNEXAMINED_SUBUNITS);
  const seenSet = new Set(seenIds);
  const picked: Question[] = [];
  const usedIds = new Set<string>();
  const usedConcepts = new Set<string>();

  const pickBestFromPool = (pool: Question[], preferExamOrWebwork: boolean): Question | null => {
    const avail = pool.filter((q) => !usedIds.has(q.id));
    if (avail.length === 0) return null;
    avail.sort((a, b) => {
      const score = (q: Question) => {
        let s = 0;
        if (!seenSet.has(q.id)) s += 100;
        if (!usedConcepts.has(q.conceptType)) s += 30;
        if (preferExamOrWebwork) {
          if (q.source === 'exam') s += 20;
          else if (q.source === 'webwork') s += 15;
        }
        return s;
      };
      return score(b) - score(a);
    });
    return avail[0];
  };

  // 1. Heavy weight: 10 questions from Post-Exam 3 subunits (at least 2 per subunit)
  const postExamTarget = Math.min(10, Math.round(totalCount * 0.625));
  const postExamSubs = ['3.5', '8.4', '10.1', '11.1'];
  for (let round = 0; round < 2; round++) {
    for (const sub of postExamSubs) {
      if (picked.length >= postExamTarget) break;
      const chosen = pickBestFromPool(
        allQuestions.filter((q) => q.subunit === sub),
        true
      );
      if (chosen) {
        picked.push(chosen);
        usedIds.add(chosen.id);
        usedConcepts.add(chosen.conceptType);
      }
    }
  }
  while (picked.length < postExamTarget) {
    const chosen = pickBestFromPool(
      allQuestions.filter((q) => unexamined.has(q.subunit)),
      true
    );
    if (!chosen) break;
    picked.push(chosen);
    usedIds.add(chosen.id);
    usedConcepts.add(chosen.conceptType);
  }

  // 2. Remaining slots: cover Exam 1-3 units
  const priorUnits = [1, 2, 3, 4, 5, 6, 7, 8];
  for (const u of priorUnits) {
    if (picked.length >= totalCount) break;
    const chosen = pickBestFromPool(
      allQuestions.filter((q) => q.unit === u && !unexamined.has(q.subunit)),
      true
    );
    if (chosen) {
      picked.push(chosen);
      usedIds.add(chosen.id);
      usedConcepts.add(chosen.conceptType);
    }
  }

  while (picked.length < totalCount) {
    const chosen =
      pickBestFromPool(
        allQuestions.filter((q) => !unexamined.has(q.subunit)),
        true
      ) ?? pickBestFromPool(allQuestions, true);
    if (!chosen) break;
    picked.push(chosen);
    usedIds.add(chosen.id);
    usedConcepts.add(chosen.conceptType);
  }

  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return { questions: picked.map(instantiateQuestion), unexaminedSubunits: unexamined };
}
