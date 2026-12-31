import { describe, expect, it } from "vitest";
import { calculateRoi, parseTeamSize, RoiError } from "./roi";

describe("ROI estimates", () => {
  it("matches a hand-worked example", () => {
    const result = calculateRoi(
      [
        { id: "a", effort: 1, weeklyHoursSaved: 0.5 },
        { id: "b", effort: 2, weeklyHoursSaved: 0.4 },
      ],
      20,
    );
    // 20 * 0.9 * 48 * 0.5 = 432 hours; * 75 = 32400
    // investment = 3 * 4000 = 12000
    // net = 20400; ROI = 1.7
    expect(result.weeklyHoursPerEngineer).toBeCloseTo(0.9);
    expect(result.annualHoursSaved).toBeCloseTo(432);
    expect(result.annualBenefit).toBeCloseTo(32400);
    expect(result.implementationInvestment).toBe(12000);
    expect(result.netBenefit).toBeCloseTo(20400);
    expect(result.roi).toBeCloseTo(1.7);
  });

  it("caps weekly savings at 8 hours per engineer", () => {
    const result = calculateRoi(
      [
        { id: "a", effort: 1, weeklyHoursSaved: 5 },
        { id: "b", effort: 1, weeklyHoursSaved: 5 },
      ],
      10,
    );
    expect(result.capped).toBe(true);
    expect(result.weeklyHoursPerEngineer).toBe(8);
    expect(result.annualHoursSaved).toBe(10 * 8 * 48 * 0.5);
  });

  it("rejects invalid team sizes", () => {
    expect(() => parseTeamSize(0)).toThrow(RoiError);
    expect(() => parseTeamSize(501)).toThrow(RoiError);
    expect(() => parseTeamSize(2.5)).toThrow(RoiError);
    expect(() => parseTeamSize("abc")).toThrow(RoiError);
    expect(parseTeamSize("36")).toBe(36);
  });
});
