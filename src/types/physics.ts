export type NavSection = 'hub' | 'curriculum' | 'formulas' | 'solver' | 'mock-tests';

export type ExamTrack = 'jee' | 'neet';

export type UnitKey = 'rolling' | 'carnot' | 'lc' | 'modern';

export interface ProblemParameter {
  label: string;
  value: string;
  isTarget?: boolean;
}

export interface DerivationStep {
  stepLabel: string;
  principle: string;
  explanation: string;
  equation: string;
}

export interface SolvedProblem {
  id: string;
  unitKey?: UnitKey;
  unitTitle: string;
  chapterMeta: string;
  cleanStatement: string;
  highlightedTerms: string[];
  parameters: ProblemParameter[];
  governingSystem: string;
  examBadge: string;
  steps: DerivationStep[];
  conceptBreakdown: string;
  examPitfall: string;
  finalAnswer: string;
  diagramImage?: string;
}

export interface SavedNotebookItem {
  id: string;
  savedAt: string;
  examTrack: ExamTrack;
  problem: SolvedProblem;
}

export interface CurriculumChapter {
  id: string;
  classLevel: 11 | 12;
  chapterNumber: string;
  title: string;
  unitKey?: UnitKey;
  jeeWeightage: string;
  neetWeightage: string;
  topicsCount: number;
  completed: boolean;
  sampleProblem: string;
}

export interface FormulaItem {
  id: string;
  unit: string;
  classLevel: 11 | 12;
  title: string;
  expression: string;
  variables: string;
  dimension: string;
  examTip: string;
  samplePrompt: string;
}

export interface PyqQuestion {
  id: string;
  examTag: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MockTestQuestion {
  id: string;
  unit: string;
  examTrack: 'jee' | 'neet' | 'both';
  examTag: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
