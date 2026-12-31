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

  it("gives every question five topic-specific options, and no two questions share an option set", () => {
    const seen = new Map<string, string>();
    for (const question of QUESTIONS) {
      expect(question.options.map((option) => option.value)).toEqual([
        1, 2, 3, 4, 5,
      ]);
      for (const option of question.options) {
        expect(option.label.trim().length).toBeGreaterThan(0);
        expect(option.label.length).toBeLessThanOrEqual(72);
      }
      const key = question.options.map((option) => option.label).join(" | ");
      const previous = seen.get(key);
      expect(previous, `${question.id} repeats the option set of ${previous}`).toBeUndefined();
      seen.set(key, question.id);
    }
    expect(seen.size).toBe(18);
  });
});
