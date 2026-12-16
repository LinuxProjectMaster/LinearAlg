import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CURRICULUM, type SubunitDef, type UnitDef } from './data/curriculum';
import {
  ALL_QUESTIONS,
  getSubunitConceptTypes,
  getSubunitQuestions,
  getUnitQuestions,
} from './data/questions';
import type { Question } from './types/question';
import { gradePart } from './lib/mathEngine';
import {
  buildFinalExam,
  buildUnitQuiz,
  countMasteredConcepts,
  emptySubunitProgress,
  getConceptTypes,
  isSubunitCompleted,
  pickNextPracticeQuestion,
  pickNextUnexaminedQuestion,
  recordPracticeOutcome,
  UNEXAMINED_SUBUNITS,
  type AppProgress,
  type SubunitProgress,
} from './lib/scheduler';
import {
  clearLocalState,
  decodeSaveInput,
  encodeSaveCode,
  loadLocalProgress,
  loadLocalSession,
  saveLocalState,
  type AppMode,
  type FrqGroupFilter,
  type QuestionStatus,
  type SavePayload,
  type SessionSnapshot,
} from './lib/saveState';
import { NOTES_FRQ_ITEMS } from './data/notesFrq';
import { formatFrqResponsesTxt, gradeFrqApproach, type FrqGradeResult } from './lib/frqGrader';
import { MathText } from './components/MathText';
import { DesmosMathInput } from './components/DesmosMathInput';
import { ConfettiBurst } from './components/ConfettiBurst';

function getInitialBootState(): { progress: AppProgress; session: SessionSnapshot | null } {
  try {
    const hash = window.location.hash;
    if (hash && hash.includes('save=')) {
      const decoded = decodeSaveInput(hash);
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      return {
        progress: decoded.progress,
        session: decoded.session ?? null,
      };
    }
  } catch {
    // fallback to localStorage if URL hash is malformed
  }
  return {
    progress: loadLocalProgress(),
    session: loadLocalSession(),
  };
}

const SOURCE_NAMES: Record<Question['source'], string> = {
  exam: 'Exam',
  notes: 'Notes',
  webwork: 'WeBWorK',
};

const ENCOURAGEMENTS = [
  'Nice work!',
  'Spot on!',
  'You got it!',
  'Great job!',
  'Nailed it!',
  'Well done!',
];

export default function App() {
  const boot = useMemo(getInitialBootState, []);
  const [progress, setProgress] = useState<AppProgress>(boot.progress);
  const [expandedUnit, setExpandedUnit] = useState<number>(boot.session?.expandedUnit ?? 1);
  const [mode, setMode] = useState<AppMode>(
    boot.session?.mode ?? { type: 'practice', unit: 1, subunit: '1.1' }
  );

  // Active practice question state
  const [question, setQuestion] = useState<Question | null>(boot.session?.question ?? null);
  const [inputs, setInputs] = useState<Record<string, string>>(boot.session?.inputs ?? {});
  const [attempts, setAttempts] = useState(boot.session?.attempts ?? 0);
  const [showHint, setShowHint] = useState(boot.session?.showHint ?? false);
  const [status, setStatus] = useState<QuestionStatus>(boot.session?.status ?? 'idle');
  const [statusMsg, setStatusMsg] = useState(boot.session?.statusMsg ?? '');
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiBig, setConfettiBig] = useState(false);

  // Active quiz state
  const [quizQuestions, setQuizQuestions] = useState<Question[]>(boot.session?.quizQuestions ?? []);
  const [quizIndex, setQuizIndex] = useState(boot.session?.quizIndex ?? 0);
  const [quizResults, setQuizResults] = useState<{ question: Question; correct: boolean }[]>(
    boot.session?.quizResults ?? []
  );
  const [quizFinished, setQuizFinished] = useState(boot.session?.quizFinished ?? false);

  // Save/Load modal state
  const [saveOpen, setSaveOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  // Notes FRQ Test state
  const [frqFilter, setFrqFilter] = useState<FrqGroupFilter>(boot.session?.frqFilter ?? 'All');
  const [frqIds, setFrqIds] = useState<string[]>(
    boot.session?.frqIds ?? NOTES_FRQ_ITEMS.map((item) => item.id)
  );
  const [frqIndex, setFrqIndex] = useState<number>(boot.session?.frqIndex ?? 0);
  const [frqText, setFrqText] = useState<string>(boot.session?.frqText ?? '');
  const [frqFormula, setFrqFormula] = useState<string>(boot.session?.frqFormula ?? '');
  const [frqResponses, setFrqResponses] = useState<Record<string, string>>(
    boot.session?.frqResponses ?? {}
  );
  const [frqFormulas, setFrqFormulas] = useState<Record<string, string>>(
    boot.session?.frqFormulas ?? {}
  );
  const [frqExportNotice, setFrqExportNotice] = useState('');
  const [frqGrade, setFrqGrade] = useState<FrqGradeResult | null>(boot.session?.frqGrade ?? null);
  const [frqResults, setFrqResults] = useState<{ id: string; passed: boolean }[]>(
    boot.session?.frqResults ?? []
  );
  const [frqFinished, setFrqFinished] = useState<boolean>(boot.session?.frqFinished ?? false);

  const skipInitialModePickRef = useRef<boolean>(
    Boolean(
      boot.session &&
        (boot.session.question !== null ||
          boot.session.quizQuestions.length > 0 ||
          boot.session.mode.type === 'notesFrq')
    )
  );

  useEffect(() => {
    saveLocalState(progress, {
      expandedUnit,
      mode,
      question,
      inputs,
      attempts,
      showHint,
      status,
      statusMsg,
      quizQuestions,
      quizIndex,
      quizResults,
      quizFinished,
      frqFilter,
      frqIds,
      frqIndex,
      frqText,
      frqFormula,
      frqResponses,
      frqFormulas,
      frqGrade,
      frqResults,
      frqFinished,
    });
  }, [
    progress,
    expandedUnit,
    mode,
    question,
    inputs,
    attempts,
    showHint,
    status,
    statusMsg,
    quizQuestions,
    quizIndex,
    quizResults,
    quizFinished,
    frqFilter,
    frqIds,
    frqIndex,
    frqText,
    frqFormula,
    frqResponses,
    frqFormulas,
    frqGrade,
    frqResults,
    frqFinished,
  ]);

  const currentUnitDef: UnitDef = useMemo(
    () =>
      CURRICULUM.find(
        (u) => u.unit === (mode.type === 'practice' || mode.type === 'quiz' ? mode.unit : 10)
      ) ?? CURRICULUM[0],
    [mode]
  );

  const currentSubunitDef: SubunitDef | undefined = useMemo(() => {
    if (mode.type !== 'practice') return undefined;
    return currentUnitDef.subunits.find((s) => s.id === mode.subunit);
  }, [currentUnitDef, mode]);

  const unexaminedReqConcepts = useMemo(
    () => getConceptTypes(ALL_QUESTIONS.filter((q) => UNEXAMINED_SUBUNITS.has(q.subunit))),
    []
  );

  const getSubProg = (subId: string): SubunitProgress => {
    const raw = progress.subunits[subId] ?? emptySubunitProgress();
    const req = getSubunitConceptTypes(subId);
    return {
      ...raw,
      completed: isSubunitCompleted(raw, req),
    };
  };

  const isUnitSubunitsDone = (u: UnitDef): boolean =>
    u.subunits.every((s) => getSubProg(s.id).completed);

  const resetQuestionUi = () => {
    setInputs({});
    setAttempts(0);
    setShowHint(false);
    setStatus('idle');
    setStatusMsg('');
  };

  // Load initial / next question when switching into practice mode
  useEffect(() => {
    if (skipInitialModePickRef.current) {
      skipInitialModePickRef.current = false;
      return;
    }
    if (mode.type === 'practice') {
      const pool = getSubunitQuestions(mode.subunit);
      const subProg = progress.subunits[mode.subunit] ?? emptySubunitProgress();
      setQuestion(pickNextPracticeQuestion(pool, subProg));
      resetQuestionUi();
    } else if (mode.type === 'unexamined') {
      const uProg = progress.unexaminedPractice ?? emptySubunitProgress();
      setQuestion(pickNextUnexaminedQuestion(ALL_QUESTIONS, uProg));
      resetQuestionUi();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const startQuiz = (unitNum: number) => {
    const unitDef = CURRICULUM.find((u) => u.unit === unitNum)!;
    const unitQs = getUnitQuestions(unitNum);
    const picked = buildUnitQuiz(
      unitQs,
      unitDef.subunits.map((s) => s.id),
      unitDef.quizQuestionCount
    );
    setExpandedUnit(unitNum);
    setMode({ type: 'quiz', unit: unitNum });
    setQuizQuestions(picked);
    setQuizIndex(0);
    setQuizResults([]);
    setQuizFinished(false);
    setQuestion(picked[0] ?? null);
    resetQuestionUi();
  };

  const [unexaminedSubunits, setUnexaminedSubunits] = useState<Set<string>>(
    () => new Set(UNEXAMINED_SUBUNITS)
  );

  const startFinalExam = () => {
    const allSubIds = CURRICULUM.flatMap((u) => u.subunits.map((s) => s.id));
    const seen = progress.finalExam?.seenIds ?? [];
    const { questions: picked, unexaminedSubunits: unex } = buildFinalExam(ALL_QUESTIONS, allSubIds, seen, 16);
    setUnexaminedSubunits(unex);
    setMode({ type: 'final' });
    setQuizQuestions(picked);
    setQuizIndex(0);
    setQuizResults([]);
    setQuizFinished(false);
    setQuestion(picked[0] ?? null);
    resetQuestionUi();
  };

  const openPractice = (unitNum: number, subunitId: string) => {
    setExpandedUnit(unitNum);
    setMode({ type: 'practice', unit: unitNum, subunit: subunitId });
  };

  const openUnexaminedPractice = () => {
    setExpandedUnit(10);
    setMode({ type: 'unexamined' });
  };

  const isAssessmentMode = mode.type === 'quiz' || mode.type === 'final';
  const activeQuestion = isAssessmentMode ? (quizQuestions[quizIndex] ?? null) : question;

  const handleCheck = () => {
    if (!activeQuestion) return;
    if (status === 'correct' || status === 'revealed') return;

    let allCorrect = true;
    let missingC = false;
    let firstMsg = '';

    for (const part of activeQuestion.parts) {
      const val = inputs[part.id] ?? '';
      const res = gradePart(part, val);
      if (!res.correct) {
        allCorrect = false;
        if (res.missingConstant) missingC = true;
        if (res.message && !firstMsg) firstMsg = res.message;
      }
    }

    if (allCorrect) {
      let completedNow = false;
      if (mode.type === 'practice' && currentSubunitDef) {
        const pool = getSubunitQuestions(mode.subunit);
        const reqConcepts = getSubunitConceptTypes(mode.subunit);
        const cur = getSubProg(mode.subunit);
        const updated = recordPracticeOutcome(
          cur,
          activeQuestion,
          true,
          reqConcepts,
          pool.length
        );
        completedNow = !cur.completed && updated.completed;
        setProgress((prev) => ({ ...prev, subunits: { ...prev.subunits, [mode.subunit]: updated } }));
      } else if (mode.type === 'unexamined') {
        const uPoolSize = ALL_QUESTIONS.filter((q) => UNEXAMINED_SUBUNITS.has(q.subunit)).length;
        const curRaw = progress.unexaminedPractice ?? emptySubunitProgress();
        const wasDone = isSubunitCompleted(curRaw, unexaminedReqConcepts);
        const updated = recordPracticeOutcome(curRaw, activeQuestion, true, unexaminedReqConcepts, uPoolSize);
        completedNow = !wasDone && updated.completed;
        setProgress((prev) => ({ ...prev, unexaminedPractice: updated }));
      }

      const praise = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
      setStatus('correct');
      setStatusMsg(completedNow ? `Subunit complete — ${praise}` : praise);
      setConfettiBig(completedNow);
      setConfettiKey((k) => k + 1);
      return;
    }

    if (missingC) {
      setStatus('missing_c');
      setStatusMsg(firstMsg || 'Remember + C.');
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (isAssessmentMode) {
      // In quiz / final mode, show solution right away after 1 check so it flows smoothly
      setStatus('revealed');
      setStatusMsg(firstMsg || 'Incorrect');
      return;
    }

    if (nextAttempts >= 2) {
      // Anti-stall: reveal solution after 2 tries and queue concept for follow-up later
      setStatus('revealed');
      setStatusMsg('Review solution below, then continue.');
      if (mode.type === 'practice' && currentSubunitDef) {
        const pool = getSubunitQuestions(mode.subunit);
        const reqConcepts = getSubunitConceptTypes(mode.subunit);
        const cur = getSubProg(mode.subunit);
        const updated = recordPracticeOutcome(
          cur,
          activeQuestion,
          false,
          reqConcepts,
          pool.length
        );
        setProgress((prev) => ({ ...prev, subunits: { ...prev.subunits, [mode.subunit]: updated } }));
      } else if (mode.type === 'unexamined') {
        const uPoolSize = ALL_QUESTIONS.filter((q) => UNEXAMINED_SUBUNITS.has(q.subunit)).length;
        const cur = progress.unexaminedPractice ?? emptySubunitProgress();
        const updated = recordPracticeOutcome(cur, activeQuestion, false, unexaminedReqConcepts, uPoolSize);
        setProgress((prev) => ({ ...prev, unexaminedPractice: updated }));
      }
    } else {
      setStatus('wrong');
      setStatusMsg(firstMsg || 'Not quite — try once more.');
      setShowHint(true);
    }
  };

  const handleNext = () => {
    if (mode.type === 'practice') {
      const pool = getSubunitQuestions(mode.subunit);
      const subProg = getSubProg(mode.subunit);
      const nextQ = pickNextPracticeQuestion(pool, subProg);
      setQuestion(nextQ);
      resetQuestionUi();
    } else if (mode.type === 'unexamined') {
      const uProg = progress.unexaminedPractice ?? emptySubunitProgress();
      setQuestion(pickNextUnexaminedQuestion(ALL_QUESTIONS, uProg));
      resetQuestionUi();
    } else {
      // Quiz advance
      const wasCorrect = status === 'correct';
      const nextResults = [...quizResults, { question: activeQuestion!, correct: wasCorrect }];
      setQuizResults(nextResults);

      if (quizIndex + 1 >= quizQuestions.length) {
        setQuizFinished(true);
        const score = nextResults.filter((r) => r.correct).length;
        const total = nextResults.length;
        if (total > 0 && score / total >= 0.75) {
          setConfettiBig(true);
          setConfettiKey((k) => k + 1);
        }
        if (mode.type === 'quiz') {
          const passed = total > 0 && score / total >= currentUnitDef.quizPassRatio;
          setProgress((prev) => {
            const prevQuiz = prev.quizzes[mode.unit];
            return {
              ...prev,
              quizzes: {
                ...prev.quizzes,
                [mode.unit]: {
                  passed: Boolean(prevQuiz?.passed || passed),
                  bestScore: Math.max(prevQuiz?.bestScore ?? 0, score),
                  total,
                },
              },
            };
          });
        } else if (mode.type === 'final') {
          setProgress((prev) => {
            const prevFinal = prev.finalExam;
            const mergedSeen = Array.from(
              new Set([...(prevFinal?.seenIds ?? []), ...nextResults.map((r) => r.question.id)])
            );
            return {
              ...prev,
              finalExam: {
                attempts: (prevFinal?.attempts ?? 0) + 1,
                bestScore: Math.max(prevFinal?.bestScore ?? 0, score),
                total,
                seenIds: mergedSeen.length >= ALL_QUESTIONS.length ? [] : mergedSeen,
              },
            };
          });
        }
      } else {
        const nextIdx = quizIndex + 1;
        setQuizIndex(nextIdx);
        setQuestion(quizQuestions[nextIdx]);
        resetQuestionUi();
      }
    }
  };

  const handleSkip = () => {
    if (!activeQuestion) return;
    if (mode.type === 'practice' && currentSubunitDef) {
      const pool = getSubunitQuestions(mode.subunit);
      const reqConcepts = getSubunitConceptTypes(mode.subunit);
      const cur = getSubProg(mode.subunit);
      const updated = recordPracticeOutcome(
        cur,
        activeQuestion,
        'skip',
        reqConcepts,
        pool.length
      );
      const nextQ = pickNextPracticeQuestion(pool, updated);
      setProgress((prev) => ({ ...prev, subunits: { ...prev.subunits, [mode.subunit]: updated } }));
      setQuestion(nextQ);
      resetQuestionUi();
    } else if (mode.type === 'unexamined') {
      const uPoolSize = ALL_QUESTIONS.filter((q) => UNEXAMINED_SUBUNITS.has(q.subunit)).length;
      const cur = progress.unexaminedPractice ?? emptySubunitProgress();
      const updated = recordPracticeOutcome(cur, activeQuestion, 'skip', unexaminedReqConcepts, uPoolSize);
      const nextQ = pickNextUnexaminedQuestion(ALL_QUESTIONS, updated);
      setProgress((prev) => ({ ...prev, unexaminedPractice: updated }));
      setQuestion(nextQ);
      resetQuestionUi();
    }
  };

  const handleResetProgress = () => {
    clearLocalState();
    setProgress({ subunits: {}, quizzes: {} });
    openPractice(1, '1.1');
  };

  const buildCurrentPayload = (): SavePayload => ({
    v: 1,
    savedAt: new Date().toISOString(),
    progress,
    session: {
      expandedUnit,
      mode,
      question,
      inputs,
      attempts,
      showHint,
      status,
      statusMsg,
      quizQuestions,
      quizIndex,
      quizResults,
      quizFinished,
      frqFilter,
      frqIds,
      frqIndex,
      frqText,
      frqFormula,
      frqResponses,
      frqFormulas,
      frqGrade,
      frqResults,
      frqFinished,
    },
  });

  const handleCopySaveLink = async () => {
    const code = encodeSaveCode(buildCurrentPayload());
    const url = `${window.location.origin}${window.location.pathname}#save=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      setSaveNotice('Save link copied.');
    } catch {
      setImportText(url);
      setSaveNotice('Save link ready below — copy it manually.');
    }
  };

  const handleCopySaveCode = async () => {
    const code = encodeSaveCode(buildCurrentPayload());
    try {
      await navigator.clipboard.writeText(code);
      setSaveNotice('Save code copied.');
    } catch {
      setImportText(code);
      setSaveNotice('Save code ready below — copy it manually.');
    }
  };

  const handleDownloadSave = () => {
    const json = JSON.stringify(buildCurrentPayload(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apma3080-prep-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSaveNotice('Downloaded save file.');
  };

  const applyImportedPayload = (payload: SavePayload) => {
    setProgress(payload.progress);
    if (payload.session) {
      skipInitialModePickRef.current = Boolean(
        payload.session.question !== null || payload.session.quizQuestions.length > 0
      );
      setExpandedUnit(payload.session.expandedUnit);
      setMode(payload.session.mode);
      setQuestion(payload.session.question);
      setInputs(payload.session.inputs ?? {});
      setAttempts(payload.session.attempts ?? 0);
      setShowHint(Boolean(payload.session.showHint));
      setStatus(payload.session.status ?? 'idle');
      setStatusMsg(payload.session.statusMsg ?? '');
      setQuizQuestions(payload.session.quizQuestions ?? []);
      setQuizIndex(payload.session.quizIndex ?? 0);
      setQuizResults(payload.session.quizResults ?? []);
      setQuizFinished(Boolean(payload.session.quizFinished));
      if (payload.session.frqFilter) setFrqFilter(payload.session.frqFilter);
      if (payload.session.frqIds) setFrqIds(payload.session.frqIds);
      if (typeof payload.session.frqIndex === 'number') setFrqIndex(payload.session.frqIndex);
      if (typeof payload.session.frqText === 'string') setFrqText(payload.session.frqText);
      if (typeof payload.session.frqFormula === 'string') setFrqFormula(payload.session.frqFormula);
      if (payload.session.frqResponses) setFrqResponses(payload.session.frqResponses);
      if (payload.session.frqFormulas) setFrqFormulas(payload.session.frqFormulas);
      if ('frqGrade' in payload.session) setFrqGrade(payload.session.frqGrade ?? null);
      if (payload.session.frqResults) setFrqResults(payload.session.frqResults);
      if (typeof payload.session.frqFinished === 'boolean') setFrqFinished(payload.session.frqFinished);
    }
    setSaveNotice('Save loaded.');
    setImportText('');
    setSaveOpen(false);
  };

  const handleLoadText = () => {
    try {
      const payload = decodeSaveInput(importText);
      applyImportedPayload(payload);
    } catch (err) {
      setSaveNotice(err instanceof Error ? err.message : 'Could not read save data.');
    }
  };

  const handleLoadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = decodeSaveInput(text);
      applyImportedPayload(payload);
    } catch (err) {
      setSaveNotice(err instanceof Error ? err.message : 'Invalid save file.');
    } finally {
      e.target.value = '';
    }
  };

  const startNotesFrq = (filter: FrqGroupFilter = frqFilter, shuffle = false, customIds?: string[]) => {
    const baseItems = customIds
      ? NOTES_FRQ_ITEMS.filter((it) => customIds.includes(it.id))
      : filter === 'All'
        ? NOTES_FRQ_ITEMS
        : NOTES_FRQ_ITEMS.filter((it) => it.group === filter);
    const ids = baseItems.map((it) => it.id);
    if (shuffle) {
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
    setFrqFilter(filter);
    setFrqIds(ids);
    setFrqIndex(0);
    setFrqText(ids[0] ? (frqResponses[ids[0]] ?? '') : '');
    setFrqFormula(ids[0] ? (frqFormulas[ids[0]] ?? '') : '');
    setFrqExportNotice('');
    setFrqGrade(null);
    setFrqResults([]);
    setFrqFinished(false);
    setMode({ type: 'notesFrq' });
  };

  const activeFrqItem = useMemo(() => {
    if (mode.type !== 'notesFrq') return null;
    const id = frqIds[frqIndex];
    return NOTES_FRQ_ITEMS.find((it) => it.id === id) ?? null;
  }, [mode.type, frqIds, frqIndex]);

  const handleFrqTextChange = (val: string) => {
    setFrqText(val);
    if (activeFrqItem) {
      setFrqResponses((prev) => ({ ...prev, [activeFrqItem.id]: val }));
    }
  };

  const handleFrqFormulaChange = (latex: string) => {
    setFrqFormula(latex);
    if (activeFrqItem) {
      setFrqFormulas((prev) => ({ ...prev, [activeFrqItem.id]: latex }));
    }
  };

  const handleDownloadFrqTxt = () => {
    const latestResponses = activeFrqItem
      ? { ...frqResponses, [activeFrqItem.id]: frqText }
      : frqResponses;
    const latestFormulas = activeFrqItem
      ? { ...frqFormulas, [activeFrqItem.id]: frqFormula }
      : frqFormulas;
    const txt = formatFrqResponsesTxt(
      NOTES_FRQ_ITEMS,
      frqIds,
      latestResponses,
      frqFilter,
      latestFormulas
    );
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apma3080-notes-frq-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setFrqExportNotice('Downloaded .txt');
  };

  const handleCopyFrqTxt = async () => {
    const latestResponses = activeFrqItem
      ? { ...frqResponses, [activeFrqItem.id]: frqText }
      : frqResponses;
    const latestFormulas = activeFrqItem
      ? { ...frqFormulas, [activeFrqItem.id]: frqFormula }
      : frqFormulas;
    const txt = formatFrqResponsesTxt(
      NOTES_FRQ_ITEMS,
      frqIds,
      latestResponses,
      frqFilter,
      latestFormulas
    );
    try {
      await navigator.clipboard.writeText(txt);
      setFrqExportNotice('Copied .txt');
    } catch {
      setFrqExportNotice('Use Download .txt');
    }
  };

  const handleSubmitAllFrq = () => {
    const latestResponses = activeFrqItem
      ? { ...frqResponses, [activeFrqItem.id]: frqText }
      : frqResponses;
    const latestFormulas = activeFrqItem
      ? { ...frqFormulas, [activeFrqItem.id]: frqFormula }
      : frqFormulas;
    setFrqResponses(latestResponses);
    setFrqFormulas(latestFormulas);

    const results = frqIds.map((id) => {
      const item = NOTES_FRQ_ITEMS.find((it) => it.id === id);
      if (!item) return { id, passed: false };
      const combined = `${latestResponses[id] ?? ''}\n${latestFormulas[id] ?? ''}`.trim();
      return { id, passed: combined.length > 0 && gradeFrqApproach(item, combined).passed };
    });

    setFrqResults(results);
    setFrqFinished(true);

    const newlyPassed = results.filter((r) => r.passed).map((r) => r.id);
    if (newlyPassed.length > 0) {
      setProgress((prev) => {
        const curPassed = new Set(prev.notesFrq?.passedIds ?? []);
        for (const id of newlyPassed) curPassed.add(id);
        return {
          ...prev,
          notesFrq: {
            passedIds: Array.from(curPassed),
            bestScore: Math.max(prev.notesFrq?.bestScore ?? 0, curPassed.size),
            total: NOTES_FRQ_ITEMS.length,
          },
        };
      });
    }

    const score = results.filter((r) => r.passed).length;
    if (results.length > 0 && score / results.length >= 0.75) {
      setConfettiBig(true);
      setConfettiKey((k) => k + 1);
    }
  };

  const handlePrevFrq = () => {
    if (!activeFrqItem || frqIndex <= 0) return;
    const updatedResponses = { ...frqResponses, [activeFrqItem.id]: frqText };
    const updatedFormulas = { ...frqFormulas, [activeFrqItem.id]: frqFormula };
    setFrqResponses(updatedResponses);
    setFrqFormulas(updatedFormulas);
    const prevIdx = frqIndex - 1;
    const prevId = frqIds[prevIdx];
    setFrqIndex(prevIdx);
    setFrqText(updatedResponses[prevId] ?? '');
    setFrqFormula(updatedFormulas[prevId] ?? '');
  };

  const handleNextFrq = () => {
    if (!activeFrqItem) return;
    if (frqIndex + 1 >= frqIds.length) {
      handleSubmitAllFrq();
      return;
    }
    const updatedResponses = { ...frqResponses, [activeFrqItem.id]: frqText };
    const updatedFormulas = { ...frqFormulas, [activeFrqItem.id]: frqFormula };
    setFrqResponses(updatedResponses);
    setFrqFormulas(updatedFormulas);
    const nextIdx = frqIndex + 1;
    const nextId = frqIds[nextIdx];
    setFrqIndex(nextIdx);
    setFrqText(updatedResponses[nextId] ?? '');
    setFrqFormula(updatedFormulas[nextId] ?? '');
  };

  // Determine next subunit or Unit Quiz CTA when current subunit is complete
  const nextTarget = useMemo(() => {
    if (mode.type !== 'practice') return null;
    const idx = currentUnitDef.subunits.findIndex((s) => s.id === mode.subunit);
    if (idx === -1) return null;
    if (idx + 1 < currentUnitDef.subunits.length) {
      const nextSub = currentUnitDef.subunits[idx + 1];
      return { type: 'subunit' as const, label: `Next: ${nextSub.id} ${nextSub.title}`, subunit: nextSub.id };
    }
    return { type: 'quiz' as const, label: `Start Unit ${currentUnitDef.unit} Quiz` };
  }, [currentUnitDef, mode]);

  const currentSubProg = mode.type === 'practice' ? getSubProg(mode.subunit) : null;

  return (
    <div className="layout">
      <ConfettiBurst triggerKey={confettiKey} big={confettiBig} />
      <aside className="sidebar">
        <div className="brand">
          <span>APMA 3080 Prep</span>
          <div className="brand-actions">
            <button
              type="button"
              className="reset-link"
              onClick={() => {
                setSaveNotice('');
                setSaveOpen(true);
              }}
            >
              Save
            </button>
            <button type="button" className="reset-link" onClick={handleResetProgress}>
              Reset
            </button>
          </div>
        </div>

        {CURRICULUM.map((unit) => {
          const isExpanded = expandedUnit === unit.unit;
          const completedSubs = unit.subunits.filter((s) => getSubProg(s.id).completed).length;
          const quizDone = progress.quizzes[unit.unit]?.passed;
          const allSubsDone = completedSubs === unit.subunits.length;

          return (
            <div key={unit.unit} className="unit-group">
              <button
                type="button"
                className={`unit-header ${mode.type !== 'final' && mode.type !== 'unexamined' && mode.type !== 'notesFrq' && mode.unit === unit.unit ? 'active' : ''}`}
                onClick={() => setExpandedUnit(isExpanded ? -1 : unit.unit)}
              >
                <span>Unit {unit.unit}: {unit.title}</span>
                <span className={`unit-badge ${quizDone ? 'done' : ''}`}>
                  {quizDone ? '✓' : `${completedSubs}/${unit.subunits.length}`}
                </span>
              </button>

              {isExpanded && (
                <div className="subunit-list">
                  {unit.subunits.map((sub) => {
                    const sp = getSubProg(sub.id);
                    const reqConcepts = getSubunitConceptTypes(sub.id);
                    const masteredCount = countMasteredConcepts(sp, reqConcepts);
                    const isActive = mode.type === 'practice' && mode.subunit === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        className={`subunit-btn ${isActive ? 'active' : ''}`}
                        onClick={() => openPractice(unit.unit, sub.id)}
                      >
                        <span>{sub.id} {sub.title}</span>
                        <span className={`pill ${sp.completed ? 'done' : ''}`}>
                          {sp.completed ? '✓' : `${masteredCount}/${reqConcepts.length}`}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    className={`subunit-btn quiz ${mode.type === 'quiz' && mode.unit === unit.unit ? 'active' : ''} ${!allSubsDone ? 'locked' : ''}`}
                    onClick={() => startQuiz(unit.unit)}
                  >
                    <span>Unit {unit.unit} Quiz</span>
                    <span className={`pill ${quizDone ? 'done' : ''}`}>
                      {quizDone
                        ? '✓'
                        : allSubsDone
                          ? 'Ready'
                          : `${completedSubs}/${unit.subunits.length}`}
                    </span>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        <div className="final-nav-wrap">
          <button
            type="button"
            className={`subunit-btn final-btn ${mode.type === 'unexamined' ? 'active' : ''}`}
            onClick={openUnexaminedPractice}
          >
            <span>Post-Exam 3 (3.5, 8.4, 10.1, 11.1)</span>
            {(() => {
              const uProg = progress.unexaminedPractice ?? emptySubunitProgress();
              const uDone = isSubunitCompleted(uProg, unexaminedReqConcepts);
              const uCount = countMasteredConcepts(uProg, unexaminedReqConcepts);
              return (
                <span className={`pill ${uDone ? 'done' : ''}`}>
                  {uDone ? '✓' : `${uCount}/${unexaminedReqConcepts.length}`}
                </span>
              );
            })()}
          </button>

          <button
            type="button"
            className={`subunit-btn final-btn ${mode.type === 'final' ? 'active' : ''}`}
            onClick={startFinalExam}
          >
            <span>Final Exam Practice</span>
            <span className={`pill ${progress.finalExam && progress.finalExam.bestScore / progress.finalExam.total >= 0.75 ? 'done' : ''}`}>
              {progress.finalExam ? `${progress.finalExam.bestScore}/${progress.finalExam.total}` : '16 Qs'}
            </span>
          </button>

          <button
            type="button"
            className={`subunit-btn final-btn ${mode.type === 'notesFrq' ? 'active' : ''}`}
            onClick={() => {
              if (frqIds.length > 0 && mode.type !== 'notesFrq') {
                setMode({ type: 'notesFrq' });
              } else {
                startNotesFrq('All', false);
              }
            }}
          >
            <span>Notes FRQ Test</span>
            <span className={`pill ${(progress.notesFrq?.passedIds.length ?? 0) >= NOTES_FRQ_ITEMS.length ? 'done' : ''}`}>
              {progress.notesFrq && progress.notesFrq.passedIds.length > 0
                ? `${progress.notesFrq.passedIds.length}/${NOTES_FRQ_ITEMS.length}`
                : `${NOTES_FRQ_ITEMS.length} Qs`}
            </span>
          </button>
        </div>
      </aside>

      <main className="main">
        {mode.type === 'notesFrq' ? (
          frqFinished ? (
            <div className="card quiz-summary">
              <div className="card-top">
                <span className="crumb">Notes FRQ Test · {frqFilter}</span>
                <span className="source-tag">
                  {frqResults.filter((r) => r.passed).length} / {frqResults.length}
                </span>
              </div>

              <div className="quiz-score">
                {frqResults.filter((r) => r.passed).length} / {frqResults.length}
              </div>

              <div className="actions" style={{ marginTop: 0 }}>
                <div className="btn-group">
                  <button type="button" className="btn primary" onClick={handleDownloadFrqTxt}>
                    Download .txt
                  </button>
                  <button type="button" className="btn" onClick={handleCopyFrqTxt}>
                    Copy .txt
                  </button>
                  {frqExportNotice && (
                    <span className="save-notice" style={{ alignSelf: 'center' }}>{frqExportNotice}</span>
                  )}
                </div>
              </div>

              {frqResults.map((res, idx) => {
                const item = NOTES_FRQ_ITEMS.find((it) => it.id === res.id);
                if (!item) return null;
                const savedResp = (frqResponses[item.id] ?? '').trim();
                const savedForm = (frqFormulas[item.id] ?? '').trim();
                const grade = gradeFrqApproach(item, `${savedResp}\n${savedForm}`.trim());
                return (
                  <div key={item.id} className="review-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong>Q{idx + 1} · {item.section} · <MathText text={item.title} /></strong>
                      <span style={{ color: res.passed ? 'var(--success)' : 'var(--warn)', fontWeight: 600 }}>
                        {res.passed ? `Solid (${grade.matchedCount}/${grade.totalCount})` : `Review (${grade.matchedCount}/${grade.totalCount})`}
                      </span>
                    </div>
                    <div style={{ marginBottom: 6, color: 'var(--muted)' }}>
                      <strong>Yours:</strong> {savedResp || '[No response]'}
                    </div>
                    {savedForm && (
                      <div style={{ marginBottom: 6 }}>
                        <strong>Formula: </strong>
                        <MathText text={`$${savedForm}$`} />
                      </div>
                    )}
                    <div className="solution-box" style={{ marginTop: 6 }}>
                      <strong>Notes Approach: </strong>
                      <MathText text={item.generalApproach} />
                    </div>
                  </div>
                );
              })}

              <div className="actions">
                <div className="btn-group">
                  <button type="button" className="btn primary" onClick={handleDownloadFrqTxt}>
                    Download .txt
                  </button>
                  <button type="button" className="btn" onClick={handleCopyFrqTxt}>
                    Copy .txt
                  </button>
                </div>

                <div className="btn-group">
                  <button
                    type="button"
                    className="btn"
                    disabled={frqResults.every((r) => r.passed)}
                    onClick={() =>
                      startNotesFrq(
                        frqFilter,
                        false,
                        frqResults.filter((r) => !r.passed).map((r) => r.id)
                      )
                    }
                  >
                    Practice Missed
                  </button>
                  <button type="button" className="btn" onClick={() => startNotesFrq(frqFilter, true)}>
                    Shuffle &amp; Restart
                  </button>
                </div>
              </div>
            </div>
          ) : activeFrqItem ? (
            <div className="card">
              <div className="frq-filters">
                {(['All', 'Exam 1', 'Exam 2', 'Exam 3', 'Post-Exam 3'] as FrqGroupFilter[]).map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    className={`frq-filter-pill ${frqFilter === grp ? 'active' : ''}`}
                    onClick={() => startNotesFrq(grp, false)}
                  >
                    {grp}
                  </button>
                ))}
                <button
                  type="button"
                  className="frq-filter-pill"
                  onClick={() => startNotesFrq(frqFilter, true)}
                >
                  Shuffle
                </button>
                <button
                  type="button"
                  className="frq-filter-pill"
                  onClick={handleDownloadFrqTxt}
                  title="Download all FRQ responses as a .txt file"
                >
                  Download .txt
                </button>
                <button
                  type="button"
                  className="frq-filter-pill"
                  onClick={handleCopyFrqTxt}
                >
                  Copy .txt
                </button>
                {frqExportNotice && <span className="save-notice">{frqExportNotice}</span>}
              </div>

              <div className="card-top">
                <span className="crumb">
                  Notes FRQ · {frqIndex + 1} / {frqIds.length}
                </span>
                <span className="source-tag">
                  {frqIds.filter((id) => {
                    const r = (id === activeFrqItem.id ? frqText : frqResponses[id]) ?? '';
                    const f = (id === activeFrqItem.id ? frqFormula : frqFormulas[id]) ?? '';
                    return r.trim().length > 0 || f.trim().length > 0;
                  }).length}/{frqIds.length} answered
                </span>
              </div>

              <div className="prompt">
                <MathText text={activeFrqItem.examplePrompt} />
              </div>

              <div className="frq-ask">How do you solve this? Outline your general approach.</div>

              <textarea
                className="frq-textarea"
                rows={4}
                placeholder="Write the method, substitutions/tests, and key checks..."
                value={frqText}
                onChange={(e) => handleFrqTextChange(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleNextFrq();
                  }
                }}
              />

              <div className="frq-ask">Formula / Setup (optional — insert vectors/matrices or type LaTeX)</div>
              <div style={{ marginBottom: 14 }}>
                <DesmosMathInput
                  value={frqFormula}
                  onChange={handleFrqFormulaChange}
                />
              </div>

              <div className="actions">
                <button
                  type="button"
                  className="btn"
                  disabled={frqIndex <= 0}
                  onClick={handlePrevFrq}
                >
                  ← Prev
                </button>

                <div className="btn-group">
                  {frqIndex + 1 < frqIds.length && (
                    <button type="button" className="btn" onClick={handleSubmitAllFrq}>
                      Submit All
                    </button>
                  )}
                  <button type="button" className="btn primary" onClick={handleNextFrq}>
                    {frqIndex + 1 >= frqIds.length ? 'Submit All' : 'Next →'}
                  </button>
                </div>
              </div>
            </div>
          ) : null
        ) : isAssessmentMode && quizFinished ? (
          <div className="card quiz-summary">
            <div className="card-top">
              <span className="crumb">
                {mode.type === 'final' ? 'Final Exam Practice' : `Unit ${currentUnitDef.unit} Quiz`}
              </span>
              <span className="source-tag">
                {quizResults.filter((r) => r.correct).length / Math.max(1, quizResults.length) >= 0.75
                  ? 'Passed'
                  : 'Keep Practicing'}
              </span>
            </div>

            <div className="quiz-score">
              {quizResults.filter((r) => r.correct).length} / {quizResults.length}
            </div>

            {mode.type === 'final' && (() => {
              const highWeight = quizResults.filter((r) => unexaminedSubunits.has(r.question.subunit));
              const priorExam = quizResults.filter((r) => !unexaminedSubunits.has(r.question.subunit));
              return (
                <div className="final-breakdown">
                  <span>
                    Post-Exam 3 (3.5, 8.4, 10.1, 11.1):{' '}
                    <strong>{highWeight.filter((r) => r.correct).length}/{highWeight.length}</strong>
                  </span>
                  <span>
                    Exam 1–3 topics (Units 1–8):{' '}
                    <strong>{priorExam.filter((r) => r.correct).length}/{priorExam.length}</strong>
                  </span>
                </div>
              );
            })()}

            {quizResults.map((item, idx) => (
              <div key={item.question.id} className="review-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>Q{idx + 1} · {item.question.subunit} · {item.question.sourceLabel}</strong>
                  <span style={{ color: item.correct ? 'var(--success)' : 'var(--error)', fontWeight: 600 }}>
                    {item.correct ? 'Correct' : 'Missed'}
                  </span>
                </div>
                <div><MathText text={item.question.prompt} /></div>
                {!item.correct && (
                  <div className="solution-box">
                    <MathText text={item.question.solution} />
                  </div>
                )}
              </div>
            ))}

            <div className="actions">
              {mode.type === 'quiz' ? (
                <>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => openPractice(currentUnitDef.unit, currentUnitDef.subunits[0].id)}
                  >
                    Back to Unit {currentUnitDef.unit}
                  </button>
                  <button type="button" className="btn primary" onClick={() => startQuiz(currentUnitDef.unit)}>
                    Retake Quiz
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn"
                    onClick={openUnexaminedPractice}
                  >
                    Practice Post-Exam 3
                  </button>
                  <button type="button" className="btn primary" onClick={startFinalExam}>
                    New Final Set
                  </button>
                </>
              )}
            </div>
          </div>
        ) : activeQuestion ? (
          <div className="card">
            <div className="card-top">
              <span className="crumb">
                {mode.type === 'practice'
                  ? `Unit ${currentUnitDef.unit} › ${mode.subunit} ${currentSubunitDef?.title ?? ''}`
                  : mode.type === 'unexamined'
                    ? `Post-Exam 3 Practice › ${activeQuestion.subunit}`
                    : mode.type === 'final'
                      ? `Final Exam · ${quizIndex + 1} / ${quizQuestions.length}`
                      : `Unit ${currentUnitDef.unit} Quiz · ${quizIndex + 1} / ${quizQuestions.length}`}
              </span>

              <div className="progress-row">
                {mode.type === 'practice' && currentSubunitDef && currentSubProg && (() => {
                  const reqConcepts = getSubunitConceptTypes(currentSubunitDef.id);
                  const masteredSet = new Set(currentSubProg.masteredConcepts);
                  const masteredCount = countMasteredConcepts(currentSubProg, reqConcepts);
                  return (
                    <div className="dots" title={`${masteredCount}/${reqConcepts.length} question types solved`}>
                      {reqConcepts.map((concept) => {
                        const isDone = masteredSet.has(concept);
                        const isCurrent = !isDone && activeQuestion?.conceptType === concept;
                        return (
                          <span
                            key={concept}
                            title={concept.replace(/-/g, ' ')}
                            className={`dot ${isDone ? 'filled' : isCurrent ? 'current' : ''}`}
                          />
                        );
                      })}
                    </div>
                  );
                })()}
                {mode.type === 'unexamined' && (() => {
                  const uProg = progress.unexaminedPractice ?? emptySubunitProgress();
                  const uCount = countMasteredConcepts(uProg, unexaminedReqConcepts);
                  return (
                    <span className="source-tag" title="Question types solved across Post-Exam 3 topics">
                      {uCount}/{unexaminedReqConcepts.length} types
                    </span>
                  );
                })()}
                {mode.type === 'final' && unexaminedSubunits.has(activeQuestion.subunit) && (
                  <span className="source-tag focus-tag">High-weight · {activeQuestion.subunit}</span>
                )}
                <span className="source-tag">
                  {SOURCE_NAMES[activeQuestion.source]} · {activeQuestion.sourceLabel}
                </span>
              </div>
            </div>

            {mode.type === 'quiz' && !isUnitSubunitsDone(currentUnitDef) && quizIndex === 0 && status === 'idle' && (
              <div className="feedback warn" style={{ marginTop: 0, marginBottom: 16 }}>
                Subunits {currentUnitDef.subunits.filter((s) => !getSubProg(s.id).completed).map((s) => s.id).join(', ')} still in progress.
              </div>
            )}

            <div className="prompt">
              <MathText text={activeQuestion.prompt} />
            </div>

            {activeQuestion.diagram && (
              <div className="diagram-box">
                <img
                  src={`${import.meta.env.BASE_URL}${activeQuestion.diagram.replace(/^\//, '')}`}
                  alt="Question diagram"
                />
              </div>
            )}

            <div className="parts">
              {activeQuestion.parts.map((part) => {
                const val = inputs[part.id] ?? '';
                const locked = status === 'correct' || status === 'revealed';
                return (
                  <div key={part.id} className="part-block">
                    {part.label && (
                      <div className="part-label">
                        <MathText text={part.label} />
                      </div>
                    )}

                    {part.kind === 'choice' && part.options ? (
                      <div className="choices">
                        {part.options.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={locked}
                            className={`choice-btn ${val === opt.id ? 'selected' : ''}`}
                            onClick={() => setInputs((prev) => ({ ...prev, [part.id]: opt.id }))}
                          >
                            <MathText text={opt.label} />
                          </button>
                        ))}
                      </div>
                    ) : part.kind === 'multi_choice' && part.options ? (
                      <div className="choices">
                        <div className="multi-choice-note">
                          {activeQuestion.source === 'exam'
                            ? 'Select 1 or 2 correct statements:'
                            : 'Select all correct statements:'}
                        </div>
                        {part.options.map((opt) => {
                          const selectedSet = new Set(val.split(',').map((s) => s.trim()).filter(Boolean));
                          const isSelected = selectedSet.has(opt.id);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={locked}
                              className={`choice-btn ${isSelected ? 'selected' : ''}`}
                              onClick={() => {
                                const next = new Set(selectedSet);
                                if (next.has(opt.id)) next.delete(opt.id);
                                else next.add(opt.id);
                                setInputs((prev) => ({
                                  ...prev,
                                  [part.id]: Array.from(next).sort().join(','),
                                }));
                              }}
                            >
                              <span className="choice-check" aria-hidden="true">
                                {isSelected ? '✓' : ''}
                              </span>
                              <MathText text={opt.label} />
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="input-row">
                        {part.prefix && (
                          <span className="affix">
                            <MathText text={`$${part.prefix}$`} />
                          </span>
                        )}
                        <DesmosMathInput
                          value={val}
                          disabled={locked}
                          placeholder={part.placeholder}
                          onChange={(latex) => setInputs((prev) => ({ ...prev, [part.id]: latex }))}
                          onSubmit={handleCheck}
                        />
                        {part.suffix && (
                          <span className="affix">
                            <MathText
                              text={
                                part.suffix.includes('$')
                                  ? part.suffix
                                  : part.suffix.includes('\\')
                                    ? `$${part.suffix}$`
                                    : part.suffix
                              }
                            />
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="actions">
              <div className="btn-group">
                {(mode.type === 'practice' || mode.type === 'unexamined') && status !== 'correct' && status !== 'revealed' && (
                  <>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setShowHint((h) => !h)}
                    >
                      {showHint ? 'Hide Hint' : 'Hint'}
                    </button>
                    <button type="button" className="btn" onClick={handleSkip}>
                      Skip
                    </button>
                  </>
                )}
              </div>

              <div className="btn-group">
                {status !== 'correct' && status !== 'revealed' ? (
                  <button type="button" className="btn primary" onClick={handleCheck}>
                    Check
                  </button>
                ) : (
                  <>
                    {mode.type === 'practice' && currentSubProg?.completed && nextTarget && (
                      <button
                        type="button"
                        className="btn success"
                        onClick={() => {
                          if (nextTarget.type === 'subunit') {
                            openPractice(currentUnitDef.unit, nextTarget.subunit);
                          } else {
                            startQuiz(currentUnitDef.unit);
                          }
                        }}
                      >
                        {nextTarget.label} →
                      </button>
                    )}
                    <button type="button" className="btn primary" onClick={handleNext}>
                      {isAssessmentMode && quizIndex + 1 >= quizQuestions.length
                        ? mode.type === 'final' ? 'Finish Final' : 'Finish Quiz'
                        : 'Next'}
                    </button>
                  </>
                )}
              </div>
            </div>

            {showHint && status !== 'correct' && status !== 'revealed' && (
              <div className="solution-box">
                <strong>Hint: </strong>
                <MathText text={activeQuestion.hint} />
              </div>
            )}

            {status !== 'idle' && (
              <div
                className={`feedback ${
                  status === 'correct' ? 'ok' : status === 'missing_c' ? 'warn' : 'err'
                }`}
              >
                {status === 'correct' && (
                  <span className="check-badge" aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5l3.5 3.5 7.5-8" />
                    </svg>
                  </span>
                )}
                <span>{statusMsg}</span>
              </div>
            )}

            {(status === 'revealed' || status === 'correct') && (
              <div className="solution-box">
                <MathText text={activeQuestion.solution} />
              </div>
            )}
          </div>
        ) : (
          <div className="card">No questions available for this section.</div>
        )}
      </main>

      {saveOpen && (
        <div className="modal-backdrop" onClick={() => setSaveOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong>Save &amp; Load Progress</strong>
              <button type="button" className="reset-link" onClick={() => setSaveOpen(false)}>
                Close
              </button>
            </div>

            <div className="modal-actions-row">
              <button type="button" className="btn primary" onClick={handleCopySaveLink}>
                Copy Save Link
              </button>
              <button type="button" className="btn" onClick={handleCopySaveCode}>
                Copy Code
              </button>
              <button type="button" className="btn" onClick={handleDownloadSave}>
                Download .json
              </button>
            </div>

            <div className="modal-divider" />

            <textarea
              className="save-textarea"
              rows={3}
              placeholder="Paste save link, save code, or JSON here..."
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />

            <div className="modal-actions-row" style={{ justifyContent: 'space-between' }}>
              <label className="btn file-btn">
                Upload .json
                <input type="file" accept=".json,application/json" hidden onChange={handleLoadFile} />
              </label>
              <button type="button" className="btn primary" onClick={handleLoadText}>
                Load Save
              </button>
            </div>

            {saveNotice && <div className="save-notice">{saveNotice}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
