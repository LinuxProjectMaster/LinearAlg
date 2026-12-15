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

export function formatFrqResponsesTxt(
  items: NotesFrqItem[],
  orderedIds: string[],
  responses: Record<string, string>,
  filterLabel = 'All',
  formulas: Record<string, string> = {}
): string {
  const ordered = orderedIds
    .map((id) => items.find((it) => it.id === id))
    .filter((it): it is NotesFrqItem => Boolean(it));

  const answeredCount = ordered.filter(
    (it) =>
      (responses[it.id] ?? '').trim().length > 0 ||
      (formulas[it.id] ?? '').trim().length > 0
  ).length;
  const lines: string[] = [
    'APMA 1110 - Calc II Notes FRQ Responses',
    `Section Filter: ${filterLabel}`,
    `Exported: ${new Date().toISOString()}`,
    `Answered: ${answeredCount} / ${ordered.length}`,
    '',
  ];

  ordered.forEach((item, idx) => {
    const resp = (responses[item.id] ?? '').trim();
    const form = (formulas[item.id] ?? '').trim();
    lines.push('============================================================');
    lines.push(`Q${idx + 1} [${item.id}] ${item.section} - ${item.title} (Notes ${item.notesPages})`);
    lines.push(`Question: ${item.examplePrompt}`);
    lines.push('My Approach:');
    lines.push(resp || '[No response]');
    if (form) {
      lines.push(`My Formula (LaTeX): ${form}`);
    }
    lines.push('');
  });

  return lines.join('\n');
}
