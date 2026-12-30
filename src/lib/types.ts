export const AREA_IDS = [
  "coding-assistants",
  "review-testing",
  "agentic-workflows",
  "governance-security",
  "metrics",
  "enablement-training",
] as const;

export type AreaId = (typeof AREA_IDS)[number];

export type ScoreValue = 1 | 2 | 3 | 4 | 5;

export type MaturityLevel = 1 | 2 | 3 | 4 | 5;

export type Answers = Record<string, ScoreValue>;

export type PartialAnswers = Partial<Record<string, ScoreValue>>;

export interface AreaDefinition {
  id: AreaId;
  name: string;
  shortName: string;
  summary: string;
}

export interface QuestionOption {
  value: ScoreValue;
  label: string;
}

export interface QuestionDefinition {
  id: string;
  areaId: AreaId;
  prompt: string;
  options: QuestionOption[];
}

export interface AreaScore {
  areaId: AreaId;
  name: string;
  rawScore: number;
  displayScore: number;
  level: MaturityLevel;
  levelName: string;
}

export interface AssessmentScore {
  overallRaw: number;
  overallDisplay: number;
  overallLevel: MaturityLevel;
  overallLevelName: string;
  areas: AreaScore[];
  strongestAreaIds: AreaId[];
  weakestAreaIds: AreaId[];
}

export interface StoredAssessment {
  version: 1;
  step: number;
  answers: PartialAnswers;
  teamSize: number;
  completed: boolean;
}

export interface SharedState {
  version: 1;
  answers: Answers;
  teamSize: number;
  sample: boolean;
}

export type DecodeResult =
  | { ok: true; state: SharedState }
  | { ok: false; error: string };
