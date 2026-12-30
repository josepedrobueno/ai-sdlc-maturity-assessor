import { describe, expect, it } from "vitest";
import { ACTIONS } from "./actions";
import { answersFromList, scoreAssessment } from "./scoring";
import { buildRoadmap } from "./roadmap";
import { SAMPLE_ANSWERS } from "./sample";
import type { ScoreValue } from "./types";

function fill(value: ScoreValue) {
  return answersFromList(Array.from({ length: 18 }, () => value));
}

describe("roadmap rules", () => {
  it("is deterministic for the same answers", () => {
    expect(buildRoadmap(SAMPLE_ANSWERS)).toEqual(buildRoadmap(SAMPLE_ANSWERS));
  });

  it("gives earlier attention to lower-scoring areas", () => {
    const answers = answersFromList([
      5, 5, 5, 4, 4, 4, 1, 1, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    ]);
    const roadmap = buildRoadmap(answers);
    const firstArea = roadmap.phases[0].actions[0]?.areaId;
    expect(firstArea).toBe("agentic-workflows");
  });

  it("puts foundational governance in the first 30 days before agentic expansion when governance is below 3", () => {
    const roadmap = buildRoadmap(SAMPLE_ANSWERS);
    const firstPhase = roadmap.phases[0].actions;
    expect(firstPhase.some((action) => action.id === "gov-approved-tools")).toBe(
      true,
    );
    const govIndex = roadmap.actions.findIndex(
      (action) => action.id === "gov-approved-tools",
    );
    const agenticIndex = roadmap.actions.findIndex(
      (action) => action.id === "aw-pilot" || action.id === "aw-integrate",
    );
    if (agenticIndex >= 0) {
      expect(govIndex).toBeGreaterThanOrEqual(0);
      expect(govIndex).toBeLessThan(agenticIndex);
    }
    expect(
      roadmap.phases[0].actions.every((action) => !action.id.startsWith("aw-pilot")),
    ).toBe(true);
  });

  it("keeps prerequisites in the same or an earlier phase", () => {
    const roadmap = buildRoadmap(fill(1));
    const phaseById = Object.fromEntries(
      roadmap.actions.map((action) => [action.id, action.phase]),
    );
    for (const action of roadmap.actions) {
      for (const prerequisite of action.prerequisites) {
        if (phaseById[prerequisite]) {
          expect(phaseById[prerequisite]).toBeLessThanOrEqual(action.phase);
        }
      }
    }
  });

  it("breaks remaining ties by impact, effort, then fixed order", () => {
    const tiedAreas = answersFromList([
      2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    ]);
    const tied = buildRoadmap(tiedAreas);
    const codingIndex = tied.actions.findIndex(
      (action) => action.areaId === "coding-assistants",
    );
    const reviewIndex = tied.actions.findIndex(
      (action) => action.areaId === "review-testing",
    );
    expect(codingIndex).toBeGreaterThanOrEqual(0);
    expect(reviewIndex).toBeGreaterThanOrEqual(0);
    expect(codingIndex).toBeLessThan(reviewIndex);

    const roadmap = buildRoadmap(fill(2));
    expect(roadmap.actions.map((action) => action.id)).toEqual([
      "gov-approved-tools",
      "ca-team-default",
      "ca-context-pack",
      "rt-verify-checklist",
      "mt-baseline",
      "et-starter-training",
      "aw-oversight",
      "gov-security-gate",
      "ca-full-path",
    ]);
    expect(buildRoadmap(fill(2)).actions.map((action) => action.id)).toEqual(
      roadmap.actions.map((action) => action.id),
    );
  });

  it("produces sensible roadmaps for all-low, all-high, and mixed assessments", () => {
    const low = buildRoadmap(fill(1));
    const high = buildRoadmap(fill(5));
    const mixed = buildRoadmap(SAMPLE_ANSWERS);

    expect(low.maintenance).toBe(false);
    expect(low.quickWins.length).toBeGreaterThan(0);
    expect(low.quickWins.length).toBeLessThanOrEqual(3);
    expect(low.phases).toHaveLength(3);
    expect(low.actions.every((action) => action.reason.length > 0)).toBe(true);

    expect(high.maintenance).toBe(true);
    expect(high.actions.length).toBeGreaterThan(0);
    expect(high.actions.every((action) => action.reason.length > 0)).toBe(true);

    expect(mixed.maintenance).toBe(false);
    expect(scoreAssessment(SAMPLE_ANSWERS).areas.some((area) => area.displayScore < 3)).toBe(
      true,
    );
    expect(mixed.quickWins.length).toBeLessThanOrEqual(3);
  });

  it("only recommends catalog actions", () => {
    const ids = new Set(ACTIONS.map((action) => action.id));
    for (const action of buildRoadmap(SAMPLE_ANSWERS).actions) {
      expect(ids.has(action.id)).toBe(true);
    }
  });
});
