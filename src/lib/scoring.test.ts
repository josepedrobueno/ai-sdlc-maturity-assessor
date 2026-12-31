import { describe, expect, it } from "vitest";
import { levelFromDisplayedScore, LEVEL_NAMES } from "./levels";
import { QUESTIONS } from "./questions";
import {
  answersFromList,
  scoreAssessment,
  ScoringError,
} from "./scoring";
import type { ScoreValue } from "./types";

function fill(value: ScoreValue) {
  return answersFromList(Array.from({ length: 18 }, () => value));
}

describe("scoring engine", () => {
  it("scores all 1s as 1.0 Ad hoc and all 5s as 5.0 AI-native", () => {
    const low = scoreAssessment(fill(1));
    const high = scoreAssessment(fill(5));
    expect(low.overallDisplay).toBe(1);
    expect(low.overallLevelName).toBe("Ad hoc");
    expect(high.overallDisplay).toBe(5);
    expect(high.overallLevelName).toBe("AI-native");
  });

  it("scores a mixed fixture by area and overall", () => {
    const answers = answersFromList([
      4, 4, 3, 3, 3, 2, 2, 1, 2, 2, 2, 1, 2, 2, 3, 3, 3, 2,
    ]);
    const score = scoreAssessment(answers);
    expect(score.areas.map((area) => area.displayScore)).toEqual([
      3.7, 2.7, 1.7, 1.7, 2.3, 2.7,
    ]);
    expect(score.overallDisplay).toBe(2.4);
    expect(score.overallLevelName).toBe("Emerging");
    expect(score.strongestAreaIds).toEqual(["coding-assistants"]);
    expect(score.weakestAreaIds).toEqual([
      "agentic-workflows",
      "governance-security",
    ]);
  });

  it("maps every documented level boundary from the displayed score", () => {
    expect(LEVEL_NAMES[levelFromDisplayedScore(1.4)]).toBe("Ad hoc");
    expect(LEVEL_NAMES[levelFromDisplayedScore(1.5)]).toBe("Emerging");
    expect(LEVEL_NAMES[levelFromDisplayedScore(2.4)]).toBe("Emerging");
    expect(LEVEL_NAMES[levelFromDisplayedScore(2.5)]).toBe("Defined");
    expect(LEVEL_NAMES[levelFromDisplayedScore(3.4)]).toBe("Defined");
    expect(LEVEL_NAMES[levelFromDisplayedScore(3.5)]).toBe("Scaled");
    expect(LEVEL_NAMES[levelFromDisplayedScore(4.4)]).toBe("Scaled");
    expect(LEVEL_NAMES[levelFromDisplayedScore(4.5)]).toBe("AI-native");

    const boundaryAnswers = [
      { values: Array(18).fill(1) as ScoreValue[], display: 1, label: "Ad hoc" },
      {
        values: [
          2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ] as ScoreValue[],
        display: 1.3,
        label: "Ad hoc",
      },
    ];
    for (const fixture of boundaryAnswers) {
      const score = scoreAssessment(answersFromList(fixture.values));
      expect(score.overallDisplay).toBe(fixture.display);
      expect(score.overallLevelName).toBe(fixture.label);
    }

    const fifteen = answersFromList([
      2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    ]);
    const score15 = scoreAssessment(fifteen);
    expect(score15.overallDisplay).toBe(1.5);
    expect(score15.overallLevelName).toBe("Emerging");

    const twentyFive = answersFromList([
      3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    ]);
    const score25 = scoreAssessment(twentyFive);
    expect(score25.overallDisplay).toBe(2.5);
    expect(score25.overallLevelName).toBe("Defined");

    const thirtyFive = answersFromList([
      4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    ]);
    const score35 = scoreAssessment(thirtyFive);
    expect(score35.overallDisplay).toBe(3.5);
    expect(score35.overallLevelName).toBe("Scaled");

    const fortyFive = answersFromList([
      5, 5, 5, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    ]);
    const score45 = scoreAssessment(fortyFive);
    expect(score45.overallDisplay).toBe(4.5);
    expect(score45.overallLevelName).toBe("AI-native");
  });

  it("keeps the displayed score and label in agreement", () => {
    const score = scoreAssessment(
      answersFromList([
        2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3,
      ]),
    );
    expect(score.overallDisplay.toFixed(1)).toBe("2.1");
    expect(score.overallLevelName).toBe("Emerging");
  });

  it("rejects missing answers, unknown IDs, and invalid values", () => {
    const valid = fill(3);
    const missing = { ...valid };
    delete missing[QUESTIONS[0].id];
    expect(() => scoreAssessment(missing)).toThrow(ScoringError);
    expect(() => scoreAssessment({ ...valid, extra: 3 })).toThrow(/Unknown/);
    expect(() =>
      scoreAssessment({ ...valid, [QUESTIONS[0].id]: 6 }),
    ).toThrow(/1 to 5/);
    expect(() =>
      scoreAssessment({ ...valid, [QUESTIONS[0].id]: 2.5 }),
    ).toThrow(/1 to 5/);
  });

  it("is deterministic and breaks strongest/weakest ties by area order", () => {
    const answers = fill(3);
    const first = scoreAssessment(answers);
    const second = scoreAssessment(answers);
    expect(second).toEqual(first);
    expect(first.strongestAreaIds).toEqual([
      "coding-assistants",
      "review-testing",
      "agentic-workflows",
      "governance-security",
      "metrics",
      "enablement-training",
    ]);
    expect(first.weakestAreaIds).toEqual(first.strongestAreaIds);
  });
});
