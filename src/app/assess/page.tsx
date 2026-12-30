"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppState";
import { SCALE_OPTIONS } from "@/lib/levels";
import { AREAS, QUESTIONS, questionsForArea } from "@/lib/questions";
import { encodeSharedState } from "@/lib/url-state";
import type { ScoreValue } from "@/lib/types";

export default function AssessPage() {
  const router = useRouter();
  const {
    ready,
    local,
    setAnswer,
    setStep,
    completeAssessment,
    resetAssessment,
  } = useAppState();
  const [error, setError] = useState<string | null>(null);

  const step = local.step;
  const area = AREAS[step];
  const questions = questionsForArea(area.id);
  const answeredCount = QUESTIONS.filter(
    (question) => local.answers[question.id],
  ).length;

  const missing = useMemo(
    () => questions.filter((question) => !local.answers[question.id]),
    [local.answers, questions],
  );

  if (!ready) {
    return <p>Loading assessment…</p>;
  }

  const goNext = () => {
    if (missing.length > 0) {
      setError(
        `Answer every question in this step before continuing. Still open: ${missing
          .map((question) => question.prompt)
          .join(" ")}`,
      );
      return;
    }
    setError(null);
    if (step < AREAS.length - 1) {
      setStep(step + 1);
      return;
    }
    if (!completeAssessment()) {
      setError("Answer all 18 questions before viewing results.");
      return;
    }
    const answers = QUESTIONS.reduce(
      (record, question) => {
        record[question.id] = local.answers[question.id] as ScoreValue;
        return record;
      },
      {} as Record<string, ScoreValue>,
    );
    const hash = encodeSharedState({
      version: 1,
      answers,
      teamSize: local.teamSize,
      sample: false,
    });
    router.push(`/results#${hash}`);
  };

  return (
    <div className="stack">
      <p className="kicker">
        Step {step + 1} of {AREAS.length}
      </p>
      <h1>{area.name}</h1>
      <p className="muted">{area.summary}</p>
      <div className="progress" aria-live="polite">
        <p>
          {answeredCount} of {QUESTIONS.length} answered
        </p>
        <div
          className="progress-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={answeredCount}
          aria-label="Assessment progress"
        >
          <span style={{ width: `${(answeredCount / QUESTIONS.length) * 100}%` }} />
        </div>
      </div>

      {questions.map((question) => (
        <fieldset className="question" key={question.id}>
          <legend>{question.prompt}</legend>
          <p className="help">
            Low: {question.lowHint} High: {question.highHint}
          </p>
          <div className="scale">
            {SCALE_OPTIONS.map((option) => {
              const inputId = `${question.id}-${option.value}`;
              return (
                <label className="scale-option" htmlFor={inputId} key={option.value}>
                  <input
                    id={inputId}
                    type="radio"
                    name={question.id}
                    value={option.value}
                    checked={local.answers[question.id] === option.value}
                    onChange={() =>
                      setAnswer(question.id, option.value as ScoreValue)
                    }
                  />
                  <span>
                    {option.value} {option.label}
                    <span className="muted"> — {option.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}

      <div className="actions">
        <button
          className="button secondary"
          type="button"
          onClick={() => {
            setError(null);
            setStep(Math.max(0, step - 1));
          }}
          disabled={step === 0}
        >
          Back
        </button>
        <button className="button" type="button" onClick={goNext}>
          {step === AREAS.length - 1 ? "See results" : "Next"}
        </button>
        <button
          className="button secondary"
          type="button"
          onClick={() => {
            resetAssessment();
            setError(null);
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
