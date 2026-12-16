import fs from 'node:fs';
import path from 'node:path';
import { CURRICULUM } from '../src/data/curriculum.ts';
import { ALL_QUESTIONS } from '../src/data/questions.ts';
import { gradePart } from '../src/lib/mathEngine.ts';

console.log('Total questions loaded:', ALL_QUESTIONS.length);

const bySource: Record<string, number> = {};
const bySubunit: Record<string, number> = {};
const seenIds = new Set<string>();
const validSubunits = new Set(CURRICULUM.flatMap((u) => u.subunits.map((s) => s.id)));

let failures = 0;

for (const q of ALL_QUESTIONS) {
  if (seenIds.has(q.id)) {
    console.error('DUPLICATE ID:', q.id);
    failures++;
  }
  seenIds.add(q.id);

  if (!validSubunits.has(q.subunit)) {
    console.error('INVALID SUBUNIT:', q.id, q.subunit);
    failures++;
  }

  bySource[q.source] = (bySource[q.source] || 0) + 1;
  bySubunit[q.subunit] = (bySubunit[q.subunit] || 0) + 1;

  if (q.diagram) {
    const filePath = path.join(process.cwd(), 'public', q.diagram.replace(/^\//, ''));
    if (!fs.existsSync(filePath)) {
      console.error('MISSING DIAGRAM:', q.id, filePath);
      failures++;
    }
  }

  for (const part of q.parts) {
    const exp =
      part.kind === 'multi_choice' && Array.isArray(part.answer)
        ? part.answer.join(',')
        : Array.isArray(part.answer)
          ? part.answer[0]
          : part.answer;
    const res = gradePart(part, exp);
    if (!res.correct) {
      console.error('SELF-GRADE FAIL:', q.id, 'part:', part.id, 'kind:', part.kind, 'ans:', exp, 'res:', res);
      failures++;
    }
  }
}

console.log('By source:', bySource);
console.log('Subunits covered:', Object.keys(bySubunit).length, '/', validSubunits.size);
for (const s of validSubunits) {
  if (!bySubunit[s]) {
    console.error('EMPTY SUBUNIT:', s);
    failures++;
  }
}

if (failures > 0) {
  console.error('TOTAL FAILURES:', failures);
  process.exit(1);
}
console.log(`ALL ${ALL_QUESTIONS.length} QUESTIONS SELF-GRADED AND VALIDATED CLEANLY!`);
