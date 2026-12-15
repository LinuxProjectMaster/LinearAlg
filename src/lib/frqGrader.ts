export interface FrqKeyPoint {
  label: string;
  /** Any matching regex pattern satisfies this key step */
  patterns: string[];
}

export interface NotesFrqItem {
  id: string;
  section: string;      // e.g. "6.3", "7.3", "Complex"
  group: 'Exam 1' | 'Exam 2' | 'Exam 3' | 'Unit 10' | 'Complex';
  title: string;        // short type name
  notesPages: string;   // e.g. "pp. 2–3"
  examplePrompt: string;
  keyPoints: FrqKeyPoint[];
  generalApproach: string;
}

export interface FrqGradeResult {
  passed: boolean;
  matchedCount: number;
  totalCount: number;
  breakdown: { label: string; matched: boolean }[];
}

function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
    .replace(/\\(left|right|displaystyle|text|mathrm)/g, ' ')
    .replace(/\\/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function gradeFrqApproach(item: NotesFrqItem, userAnswer: string): FrqGradeResult {
  const norm = normalizeAnswer(userAnswer);
  if (!norm) {
    return {
      passed: false,
      matchedCount: 0,
      totalCount: item.keyPoints.length,
      breakdown: item.keyPoints.map((kp) => ({ label: kp.label, matched: false })),
    };
  }

  const breakdown = item.keyPoints.map((kp) => {
    const matched = kp.patterns.some((pat) => new RegExp(pat, 'i').test(norm));
    return { label: kp.label, matched };
  });

  const matchedCount = breakdown.filter((b) => b.matched).length;
  const totalCount = breakdown.length;
  // Pass when hitting all points (for <=2 points) or at least ceil(0.67 * total) for 3+ points
  const required = totalCount <= 2 ? totalCount : Math.ceil(totalCount * 0.66);
  return {
    passed: matchedCount >= required,
    matchedCount,
    totalCount,
    breakdown,
  };
}
