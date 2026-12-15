import type { Question } from '../types/question';
import type { FrqGradeResult } from './frqGrader';
import type { AppProgress } from './scheduler';

export type AppMode =
  | { type: 'practice'; unit: number; subunit: string }
  | { type: 'quiz'; unit: number }
  | { type: 'unexamined' }
  | { type: 'final' }
  | { type: 'notesFrq' };

export type FrqGroupFilter = 'All' | 'Exam 1' | 'Exam 2' | 'Exam 3' | 'Unit 10' | 'Complex';

export type QuestionStatus = 'idle' | 'correct' | 'missing_c' | 'wrong' | 'revealed';

export interface SessionSnapshot {
  expandedUnit: number;
  mode: AppMode;
  question: Question | null;
  inputs: Record<string, string>;
  attempts: number;
  showHint: boolean;
  status: QuestionStatus;
  statusMsg: string;
  quizQuestions: Question[];
  quizIndex: number;
  quizResults: { question: Question; correct: boolean }[];
  quizFinished: boolean;
  frqFilter?: FrqGroupFilter;
  frqIds?: string[];
  frqIndex?: number;
  frqText?: string;
  frqFormula?: string;
  frqResponses?: Record<string, string>;
  frqFormulas?: Record<string, string>;
  frqGrade?: FrqGradeResult | null;
  frqResults?: { id: string; passed: boolean }[];
  frqFinished?: boolean;
}

export interface SavePayload {
  v: 1;
  savedAt: string;
  progress: AppProgress;
  session?: SessionSnapshot;
}

export const PROGRESS_STORAGE_KEY = 'calc2_prep_progress_v1';
export const SESSION_STORAGE_KEY = 'calc2_prep_session_v1';

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 === 0 ? '' : '='.repeat(4 - (norm.length % 4));
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeSaveCode(payload: SavePayload): string {
  return `C2P1:${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeSaveInput(rawInput: string): SavePayload {
  let trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Paste a save code, save link, or choose a JSON file.');
  }

  // Extract #save=... if a full URL or hash was pasted
  const hashMatch = trimmed.match(/#save=([^&\s]+)/);
  if (hashMatch) {
    trimmed = decodeURIComponent(hashMatch[1]);
  }

  let jsonText = trimmed;
  if (trimmed.startsWith('C2P1:')) {
    jsonText = fromBase64Url(trimmed.slice(5));
  } else if (!trimmed.startsWith('{')) {
    jsonText = fromBase64Url(trimmed);
  }

  const parsed = JSON.parse(jsonText) as Partial<SavePayload>;
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !parsed.progress ||
    typeof parsed.progress !== 'object' ||
    !parsed.progress.subunits ||
    !parsed.progress.quizzes
  ) {
    throw new Error('Invalid Calc II Prep save data.');
  }

  return {
    v: 1,
    savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
    progress: parsed.progress,
    session: parsed.session,
  };
}

export function loadLocalProgress(): AppProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AppProgress;
  } catch {
    // ignore storage errors
  }
  return { subunits: {}, quizzes: {} };
}

export function loadLocalSession(): SessionSnapshot | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SessionSnapshot;
      if (parsed && parsed.mode && typeof parsed.expandedUnit === 'number') {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveLocalState(progress: AppProgress, session: SessionSnapshot): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function clearLocalState(): void {
  try {
    localStorage.removeItem(PROGRESS_STORAGE_KEY);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}
