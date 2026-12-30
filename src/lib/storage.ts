import { DEFAULT_TEAM_SIZE, parseTeamSize } from "./roi";
import type { PartialAnswers, ScoreValue, StoredAssessment } from "./types";
import { QUESTIONS } from "./questions";

export const STORAGE_KEY = "ai-sdlc-maturity-assessor:v1";

export const EMPTY_ASSESSMENT: StoredAssessment = {
  version: 1,
  step: 0,
  answers: {},
  teamSize: DEFAULT_TEAM_SIZE,
  completed: false,
};

function isScoreValue(value: unknown): value is ScoreValue {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function sanitizeStoredAssessment(input: unknown): StoredAssessment {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return { ...EMPTY_ASSESSMENT, answers: {} };
  }

  const record = input as Record<string, unknown>;
  const answers: PartialAnswers = {};
  if (record.answers && typeof record.answers === "object") {
    const rawAnswers = record.answers as Record<string, unknown>;
    for (const question of QUESTIONS) {
      const value = rawAnswers[question.id];
      if (isScoreValue(value)) {
        answers[question.id] = value;
      }
    }
  }

  let teamSize = DEFAULT_TEAM_SIZE;
  try {
    teamSize = parseTeamSize(record.teamSize ?? DEFAULT_TEAM_SIZE);
  } catch {
    teamSize = DEFAULT_TEAM_SIZE;
  }

  const step =
    typeof record.step === "number" &&
    Number.isInteger(record.step) &&
    record.step >= 0 &&
    record.step <= 5
      ? record.step
      : 0;

  const completed =
    record.completed === true &&
    QUESTIONS.every((question) => isScoreValue(answers[question.id]));

  return {
    version: 1,
    step,
    answers,
    teamSize,
    completed,
  };
}

export function loadAssessment(
  storage: Pick<Storage, "getItem"> | null,
): StoredAssessment {
  if (!storage) {
    return { ...EMPTY_ASSESSMENT, answers: {} };
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...EMPTY_ASSESSMENT, answers: {} };
    }
    return sanitizeStoredAssessment(JSON.parse(raw) as unknown);
  } catch {
    return { ...EMPTY_ASSESSMENT, answers: {} };
  }
}

export function saveAssessment(
  storage: Pick<Storage, "setItem"> | null,
  assessment: StoredAssessment,
): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(assessment));
    return true;
  } catch {
    return false;
  }
}

export function clearAssessment(
  storage: Pick<Storage, "removeItem"> | null,
): void {
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}

export function getBrowserStorage(): Storage | null {
  try {
    if (typeof window === "undefined") {
      return null;
    }
    const probe = "__aisdlc_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}
