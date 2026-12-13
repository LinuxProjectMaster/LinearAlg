export type QuestionSource = 'webassign' | 'checkpoint' | 'exam';

export type AnswerKind =
  | 'expression'
  | 'antiderivative'
  | 'integral_expr'
  | 'numeric'
  | 'tuple'
  | 'interval'
  | 'equation'
  | 'choice'
  | 'multi_choice';

export interface QuestionOption {
  id: string;
  label: string;
}

export interface QuestionPart {
  id: string;
  label?: string;
  prefix?: string;
  suffix?: string;
  kind: AnswerKind;
  answer: string | string[];
  requireConstant?: boolean;
  tolerance?: number;
  variables?: string[];
  options?: QuestionOption[];
  placeholder?: string;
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
