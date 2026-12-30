import { describe, expect, it } from "vitest";
import { SAMPLE_ANSWERS, SAMPLE_TEAM_SIZE } from "./sample";
import {
  decodeSharedState,
  encodeSharedState,
} from "./url-state";

describe("URL state", () => {
  it("round-trips answers, team size, and sample flag", () => {
    const encoded = encodeSharedState({
      version: 1,
      answers: SAMPLE_ANSWERS,
      teamSize: 42,
      sample: true,
    });
    const decoded = decodeSharedState(encoded);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.state.answers).toEqual(SAMPLE_ANSWERS);
      expect(decoded.state.teamSize).toBe(42);
      expect(decoded.state.sample).toBe(true);
    }
    expect(SAMPLE_TEAM_SIZE).toBe(36);
  });

  it("rejects malformed, truncated, out-of-range, and unsupported links", () => {
    expect(decodeSharedState("v=1&a=123&t=20&s=0").ok).toBe(false);
    expect(decodeSharedState("v=1&a=111111111111111111&t=20").ok).toBe(false);
    expect(
      decodeSharedState("v=1&a=611111111111111111&t=20&s=0").ok,
    ).toBe(false);
    expect(
      decodeSharedState("v=9&a=111111111111111111&t=20&s=0").ok,
    ).toBe(false);
    expect(
      decodeSharedState("v=1&a=111111111111111111&t=900&s=0").ok,
    ).toBe(false);
    expect(decodeSharedState("#garbage").ok).toBe(false);
    expect(decodeSharedState("#a=123").ok).toBe(false);
  });
});
