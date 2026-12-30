import { describe, expect, it } from "vitest";
import { AREAS, QUESTIONS } from "./questions";

describe("question bank", () => {
  it("contains exactly 18 questions with unique stable IDs", () => {
    expect(QUESTIONS).toHaveLength(18);
    const ids = QUESTIONS.map((question) => question.id);
    expect(new Set(ids).size).toBe(18);
  });

  it("has exactly 3 questions in each of the 6 areas", () => {
    expect(AREAS).toHaveLength(6);
    for (const area of AREAS) {
      expect(
        QUESTIONS.filter((question) => question.areaId === area.id),
      ).toHaveLength(3);
    }
  });
});
