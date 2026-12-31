import { LEVEL_NAMES, levelFromDisplayedScore, roundToOneDecimal } from "./levels";
import { AREAS, QUESTIONS, QUESTION_IDS } from "./questions";
import type {
  Answers,
  AreaId,
  AreaScore,
  AssessmentScore,
  ScoreValue,
} from "./types";

export class ScoringError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScoringError";
  }
}

function isScoreValue(value: unknown): value is ScoreValue {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function validateAnswers(input: unknown): Answers {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    throw new ScoringError("Answers must be an object keyed by question ID.");
  }

  const record = input as Record<string, unknown>;
  const keys = Object.keys(record);

  for (const key of keys) {
    if (!QUESTION_IDS.includes(key)) {
      throw new ScoringError(`Unknown question ID: ${key}`);
    }
  }

  const answers: Answers = {};
  for (const question of QUESTIONS) {
    if (!(question.id in record)) {
      throw new ScoringError(`Missing answer for question ID: ${question.id}`);
    }
    const value = record[question.id];
    if (!isScoreValue(value)) {
      throw new ScoringError(
        `Answer for ${question.id} must be an integer from 1 to 5.`,
      );
    }
    answers[question.id] = value;
  }

  return answers;
}

function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function pickTiedAreas(
  areas: AreaScore[],
  compare: (score: number, best: number) => boolean,
): AreaId[] {
  let best = areas[0]?.displayScore ?? 0;
  for (const area of areas) {
    if (compare(area.displayScore, best)) {
      best = area.displayScore;
    }
  }
  return AREAS.filter((definition) =>
    areas.some(
      (area) => area.areaId === definition.id && area.displayScore === best,
    ),
  ).map((definition) => definition.id);
}

export function scoreAssessment(input: unknown): AssessmentScore {
  const answers = validateAnswers(input);

  const areas: AreaScore[] = AREAS.map((area) => {
    const values = QUESTIONS.filter((question) => question.areaId === area.id).map(
      (question) => answers[question.id],
    );
    const rawScore = mean(values);
    const displayScore = roundToOneDecimal(rawScore);
    const level = levelFromDisplayedScore(displayScore);
    return {
      areaId: area.id,
      name: area.name,
      rawScore,
      displayScore,
      level,
      levelName: LEVEL_NAMES[level],
    };
  });

  const overallRaw = mean(QUESTIONS.map((question) => answers[question.id]));
  const overallDisplay = roundToOneDecimal(overallRaw);
  const overallLevel = levelFromDisplayedScore(overallDisplay);

  return {
    overallRaw,
    overallDisplay,
    overallLevel,
    overallLevelName: LEVEL_NAMES[overallLevel],
    areas,
    strongestAreaIds: pickTiedAreas(areas, (score, best) => score > best),
    weakestAreaIds: pickTiedAreas(areas, (score, best) => score < best),
  };
}

export function answersFromList(values: ScoreValue[]): Answers {
  if (values.length !== QUESTIONS.length) {
    throw new ScoringError("Expected exactly 18 answers.");
  }
  const answers: Answers = {};
  QUESTIONS.forEach((question, index) => {
    answers[question.id] = values[index];
  });
  return answers;
}
