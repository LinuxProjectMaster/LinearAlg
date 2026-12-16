export type QuestionSource = 'exam' | 'notes' | 'webwork';

export type AnswerKind =
  | 'expression'
  | 'numeric'
  | 'tuple'
  | 'interval'
  | 'equation'
  | 'matrix'
  | 'vector'
  | 'basis'
  | 'orthogonal_basis'
  | 'number_set'
  | 'choice'
  | 'multi_choice';

export interface QuestionOption {
  id: string;
  label: string;
}

export interface OrthoDiagTarget {
  /** Target symmetric matrix A */
  A: number[][];
  /** Fixed diagonal matrix D */
  D: number[][];
}

export interface DiagTarget {
  /** Target diagonalizable matrix A */
  A: number[][];
  /** Fixed diagonal matrix D */
  D: number[][];
}

export interface QuestionPart {
  id: string;
  label?: string;
  prefix?: string;
  suffix?: string;
  kind: AnswerKind;
  answer: string | string[];
  tolerance?: number;
  variables?: string[];
  options?: QuestionOption[];
  placeholder?: string;
  /** Optional matrix verification for orthogonal diagonalization Q where Q^T Q = I and Q D Q^T = A */
  orthoTarget?: OrthoDiagTarget;
  /** Optional matrix verification for diagonalization P where det(P) != 0 and A P = P D */
  diagTarget?: DiagTarget;
}

export interface Question {
  id: string;
  unit: number;
  subunit: string;
  source: QuestionSource;
  sourceLabel: string;
  conceptType: string;
  prompt: string;
  diagram?: string;
  parts: QuestionPart[];
  hint: string;
  solution: string;
}
