import { QUESTIONS } from "./questions";
import { parseTeamSize, TEAM_SIZE_MAX, TEAM_SIZE_MIN } from "./roi";
import { validateAnswers } from "./scoring";
import type { Answers, DecodeResult, ScoreValue, SharedState } from "./types";

export const URL_STATE_VERSION = 1;

export function encodeAnswers(answers: Answers): string {
  return QUESTIONS.map((question) => String(answers[question.id])).join("");
}

export function decodeAnswers(encoded: string): Answers {
  if (!/^[1-5]{18}$/.test(encoded)) {
    throw new Error("Answers must be 18 digits from 1 to 5.");
  }
  const answers: Answers = {};
  QUESTIONS.forEach((question, index) => {
    answers[question.id] = Number(encoded[index]) as ScoreValue;
  });
  return validateAnswers(answers);
}

export function encodeSharedState(state: SharedState): string {
  const params = new URLSearchParams();
  params.set("v", String(state.version));
  params.set("a", encodeAnswers(state.answers));
  params.set("t", String(state.teamSize));
  params.set("s", state.sample ? "1" : "0");
  return params.toString();
}

export function decodeSharedState(fragment: string): DecodeResult {
  const raw = fragment.startsWith("#") ? fragment.slice(1) : fragment;
  if (!raw.trim()) {
    return { ok: false, error: "This results link is empty." };
  }

  let params: URLSearchParams;
  try {
    params = new URLSearchParams(raw);
  } catch {
    return { ok: false, error: "This results link could not be read." };
  }

  const version = params.get("v");
  const encodedAnswers = params.get("a");
  const teamSizeRaw = params.get("t");
  const sampleRaw = params.get("s");

  if (!version || !encodedAnswers || !teamSizeRaw || sampleRaw === null) {
    return {
      ok: false,
      error: "This results link is incomplete or truncated.",
    };
  }

  if (version !== String(URL_STATE_VERSION)) {
    return {
      ok: false,
      error: "This results link uses an unsupported format version.",
    };
  }

  if (sampleRaw !== "0" && sampleRaw !== "1") {
    return { ok: false, error: "This results link has an invalid sample flag." };
  }

  try {
    const answers = decodeAnswers(encodedAnswers);
    const teamSize = parseTeamSize(teamSizeRaw);
    return {
      ok: true,
      state: {
        version: 1,
        answers,
        teamSize,
        sample: sampleRaw === "1",
      },
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "This results link is invalid.";
    if (message.includes("Team size")) {
      return {
        ok: false,
        error: `Team size must be a whole number from ${TEAM_SIZE_MIN} to ${TEAM_SIZE_MAX}.`,
      };
    }
    return {
      ok: false,
      error: "This results link has malformed or out-of-range answers.",
    };
  }
}

export function buildResultsPath(state: SharedState, path = "/results"): string {
  return `${path}#${encodeSharedState(state)}`;
}
