import { describe, expect, it } from "vitest";
import { QUESTIONS } from "./questions";
import { SAMPLE_ANSWERS, SAMPLE_COMPANY_NAME, SAMPLE_FICTIONAL } from "./sample";
import { validateAnswers } from "./scoring";

describe("Northbridge Retail sample", () => {
  it("has exactly 18 valid answers and is marked fictional", () => {
    expect(SAMPLE_COMPANY_NAME).toBe("Northbridge Retail");
    expect(SAMPLE_FICTIONAL).toBe(true);
    expect(Object.keys(SAMPLE_ANSWERS)).toHaveLength(18);
    expect(validateAnswers(SAMPLE_ANSWERS)).toEqual(SAMPLE_ANSWERS);
    for (const question of QUESTIONS) {
      expect(SAMPLE_ANSWERS[question.id]).toBeGreaterThanOrEqual(1);
      expect(SAMPLE_ANSWERS[question.id]).toBeLessThanOrEqual(5);
    }
  });
});
