import { answersFromList } from "./scoring";
import type { Answers, ScoreValue } from "./types";
import { encodeSharedState } from "./url-state";

export const SAMPLE_COMPANY_NAME = "Northbridge Retail";
export const SAMPLE_TEAM_SIZE = 36;
export const SAMPLE_FICTIONAL = true;

const SAMPLE_VALUES: ScoreValue[] = [
  4, 4, 3, // coding assistants: scaled strength
  3, 3, 2, // review and testing: defined, verification lags
  2, 1, 2, // agentic workflows: early experiments
  2, 2, 1, // governance: below 3, auditability is the gap
  2, 2, 3, // metrics: emerging
  3, 3, 2, // enablement: defined in places, uneven adoption
];

export const SAMPLE_ANSWERS: Answers = answersFromList(SAMPLE_VALUES);

export function sampleSharedState() {
  return {
    version: 1 as const,
    answers: SAMPLE_ANSWERS,
    teamSize: SAMPLE_TEAM_SIZE,
    sample: true,
  };
}

export function sampleResultsPath(): string {
  return `/results#${encodeSharedState(sampleSharedState())}`;
}
