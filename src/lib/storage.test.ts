import { describe, expect, it } from "vitest";
import {
  loadAssessment,
  sanitizeStoredAssessment,
  saveAssessment,
  STORAGE_KEY,
} from "./storage";

describe("assessment storage", () => {
  it("restores valid progress and ignores invalid data", () => {
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
    };

    saveAssessment(storage, {
      version: 1,
      step: 2,
      answers: { "ca-adoption": 4 },
      teamSize: 20,
      completed: false,
    });
    expect(loadAssessment(storage).step).toBe(2);
    expect(loadAssessment(storage).answers["ca-adoption"]).toBe(4);

    memory.set(STORAGE_KEY, "{not json");
    expect(loadAssessment(storage).answers).toEqual({});

    expect(sanitizeStoredAssessment({ step: 99, answers: { nope: 9 } }).step).toBe(
      0,
    );
  });

  it("works when storage is unavailable", () => {
    expect(loadAssessment(null).step).toBe(0);
    expect(
      saveAssessment(null, {
        version: 1,
        step: 0,
        answers: {},
        teamSize: 20,
        completed: false,
      }),
    ).toBe(false);
  });
});
