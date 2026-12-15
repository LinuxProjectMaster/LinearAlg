import type { Question } from '../types/question';
import { instantiateQuestion } from './questionGenerator';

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

/**
 * Selects the next practice question for a subunit so the learner:
 * 1) Never repeats the exact same question or consecutive concept type unnecessarily
 * 2) Covers WebAssign, Checkpoint, and Exam questions across diverse concept types
 * 3) Re-encounters any missed concept type after 1-2 intervening questions to ensure mastery
 */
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

  // Strictly prefer problems not yet seen/skipped/answered in the current cycle
  const unseenCandidates = candidates.filter((q) => !seenSet.has(q.id) && !answeredSet.has(q.id));
  const activePool = unseenCandidates.length > 0 ? unseenCandidates : candidates;

  // 1. Check due review item (missed earlier, now cooled down)
  const dueReview = progress.reviewQueue.find((r) => r.cooldown <= 0);
  if (dueReview) {
    const dueMatch = activePool.filter(
      (q) => q.conceptType === dueReview.conceptType && q.conceptType !== progress.lastConceptType
    );
    if (dueMatch.length > 0) {
      return instantiateQuestion(dueMatch[0]);
    }
  }

  // Score candidates to prioritize:
  // - unseen questions (+100)
  // - unmastered concept types (+50)
  // - different concept type from last question (+40)
  // - checkpoint / exam questions mixed in early (+15)
  const scored = activePool.map((q) => {
    let score = 0;
    if (!seenSet.has(q.id)) score += 100;
    if (!answeredSet.has(q.id)) score += 60;
    if (!masteredSet.has(q.conceptType)) score += 50;
    if (q.conceptType !== progress.lastConceptType) score += 40;
    if (q.source === 'checkpoint' || q.source === 'exam') score += 15;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return instantiateQuestion(scored[0].q);
}

/**
 * Updates subunit progress after finishing or skipping a question.
 */
export function recordPracticeOutcome(
  prev: SubunitProgress,
  question: Question,
  outcome: boolean | 'skip',
  targetCorrect: number,
  poolSize?: number
): SubunitProgress {
  const answeredSet = new Set(prev.answeredIds);
  const seenSet = new Set(prev.seenIds ?? []);
  const masteredSet = new Set(prev.masteredConcepts);

  seenSet.add(question.id);
  if (poolSize && seenSet.size >= poolSize) {
    // Once all problems in the section have been seen, start a fresh cycle keeping only the current question marked seen
    seenSet.clear();
    seenSet.add(question.id);
  }

  // Tick down existing cooldowns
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
    // Missed twice: schedule concept for follow-up after 1-2 other questions
    if (!nextReview.some((r) => r.conceptType === question.conceptType)) {
      nextReview = [...nextReview, { conceptType: question.conceptType, cooldown: 1 }];
    }
  }

  return {
    correctCount: nextCorrectCount,
    completed: nextCorrectCount >= targetCorrect,
    answeredIds: Array.from(answeredSet),
    seenIds: Array.from(seenSet),
    masteredConcepts: Array.from(masteredSet),
    reviewQueue: nextReview,
    lastQuestionId: question.id,
    lastConceptType: question.conceptType,
  };
}

/**
 * Builds a Unit Quiz covering all subunits in the unit,
 * drawing from Exam, Checkpoint, and WebAssign questions with distinct concept types.
 */
export function buildUnitQuiz(
  unitQuestions: Question[],
  subunitIds: string[],
  count: number
): Question[] {
  const picked: Question[] = [];
  const usedIds = new Set<string>();
  const usedConcepts = new Set<string>();

  // First pass: pick 1 strong question (preferring exam/checkpoint) per subunit
  for (const sub of subunitIds) {
    if (picked.length >= count) break;
    const subPool = unitQuestions.filter((q) => q.subunit === sub && !usedIds.has(q.id));
    if (subPool.length === 0) continue;
    subPool.sort((a, b) => {
      const rank = (s: Question['source']) => (s === 'exam' ? 3 : s === 'checkpoint' ? 2 : 1);
      return rank(b.source) - rank(a.source);
    });
    const choice = subPool[0];
    picked.push(choice);
    usedIds.add(choice.id);
    usedConcepts.add(choice.conceptType);
  }

  // Second pass: fill remaining slots with diverse concept types, preferring exam/checkpoint
  if (picked.length < count) {
    const remaining = unitQuestions
      .filter((q) => !usedIds.has(q.id))
      .sort((a, b) => {
        const conceptBonusA = usedConcepts.has(a.conceptType) ? 0 : 10;
        const conceptBonusB = usedConcepts.has(b.conceptType) ? 0 : 10;
        const srcRank = (s: Question['source']) => (s === 'exam' ? 3 : s === 'checkpoint' ? 2 : 1);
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

export const UNEXAMINED_SUBUNITS = new Set(['10.1', '10.2', '10.3', '10.4']);

/**
 * Returns the subunit IDs not covered on Exams 1, 2, or 3 (Unit 10: 10.1-10.4).
 */
export function getUnexaminedSubunits(_allQuestions?: Question[], _allSubunits?: string[]): Set<string> {
  return new Set(UNEXAMINED_SUBUNITS);
}

/**
 * Picks the next question for the exclusive Unit 10 (non-Exam 1-3) practice mode,
 * cycling across 10.1, 10.2, 10.3, and 10.4 without getting stuck on one type.
 */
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

  const unseenCandidates = candidates.filter((q) => !seenSet.has(q.id) && !answeredSet.has(q.id));
  const activePool = unseenCandidates.length > 0 ? unseenCandidates : candidates;

  const countBySub: Record<string, number> = { '10.1': 0, '10.2': 0, '10.3': 0, '10.4': 0 };
  for (const q of pool) {
    if (answeredSet.has(q.id) || seenSet.has(q.id)) countBySub[q.subunit] = (countBySub[q.subunit] ?? 0) + 1;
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
    if (!answeredSet.has(q.id)) score += 60;
    if (!masteredSet.has(q.conceptType)) score += 50;
    if (q.conceptType !== progress.lastConceptType) score += 40;
    if ((countBySub[q.subunit] ?? 0) === minSubCount) score += 60;
    if (q.subunit !== lastSubunit) score += 25;
    if (q.source === 'checkpoint') score += 15;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return instantiateQuestion(scored[0].q);
}

/**
 * Builds a weighted Final Exam Practice set:
 * - Heavily weights Unit 10 (10.1-10.4, not covered on Exams 1-3): 10 of 16 questions (~62.5%)
 * - Includes 6 questions across Units 6, 7, 8, and 11 (prioritizing Exam/Checkpoint items)
 * - Prioritizes unseen questions across Retake/New Set runs and diverse conceptTypes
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

  const pickBestFromPool = (pool: Question[], preferCheckpointOrExam: boolean): Question | null => {
    const avail = pool.filter((q) => !usedIds.has(q.id));
    if (avail.length === 0) return null;
    avail.sort((a, b) => {
      const score = (q: Question) => {
        let s = 0;
        if (!seenSet.has(q.id)) s += 100;
        if (!usedConcepts.has(q.conceptType)) s += 30;
        if (preferCheckpointOrExam) {
          if (q.source === 'checkpoint') s += 20;
          else if (q.source === 'exam') s += 15;
        }
        return s;
      };
      return score(b) - score(a);
    });
    return avail[0];
  };

  // 1. Heavy weight: 10 questions from Unit 10 (at least 2 from each of 10.1, 10.2, 10.3, 10.4)
  const unit10Target = Math.min(10, Math.round(totalCount * 0.625));
  const unit10Subs = ['10.1', '10.2', '10.3', '10.4'];
  // 2 per subunit first (8 questions), then 2 more across 10.1-10.4
  for (let round = 0; round < 2; round++) {
    for (const sub of unit10Subs) {
      if (picked.length >= unit10Target) break;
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
  while (picked.length < unit10Target) {
    const chosen = pickBestFromPool(
      allQuestions.filter((q) => unexamined.has(q.subunit)),
      true
    );
    if (!chosen) break;
    picked.push(chosen);
    usedIds.add(chosen.id);
    usedConcepts.add(chosen.conceptType);
  }

  // 2. Remaining slots (~37.5%): cover Exam 1-3 units (Units 6, 7, 8, 11)
  const priorUnits = [6, 7, 8, 11];
  for (const u of priorUnits) {
    if (picked.length >= totalCount) break;
    const chosen = pickBestFromPool(
      allQuestions.filter((q) => q.unit === u),
      true
    );
    if (chosen) {
      picked.push(chosen);
      usedIds.add(chosen.id);
      usedConcepts.add(chosen.conceptType);
    }
  }

  // Fill remaining slots (e.g. 2 more from Units 7 & 11)
  while (picked.length < totalCount) {
    const chosen = pickBestFromPool(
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

