"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppState";
import { LEVEL_NAMES } from "@/lib/levels";
import { AREAS, QUESTIONS, questionsForArea } from "@/lib/questions";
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
  const [showValidation, setShowValidation] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef<number | null>(null);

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

  useEffect(() => {
    if (!ready) {
      return;
    }
    if (previousStep.current === null) {
      previousStep.current = step;
      return;
    }
    if (previousStep.current === step) {
      return;
    }
    previousStep.current = step;
    window.scrollTo(0, 0);
    headingRef.current?.focus();
  }, [ready, step]);

  const error =
    showValidation && missing.length > 0
      ? `Answer every question in this step before continuing. Still open: ${missing
          .map((question) => question.prompt)
          .join(" ")}`
      : showValidation && step === AREAS.length - 1 && answeredCount < QUESTIONS.length
        ? "Answer all 18 questions before viewing results."
        : null;

  if (!ready) {
    return <p>Loading assessment…</p>;
  }

  const goNext = () => {
    if (missing.length > 0) {
      setShowValidation(true);
      return;
    }
    setShowValidation(false);
    if (step < AREAS.length - 1) {
      setStep(step + 1);
      return;
    }
    if (!completeAssessment()) {
      setShowValidation(true);
      return;
    }
    router.push("/results");
  };

  return (
    <div className="stack">
      <p className="kicker">
        Step {step + 1} of {AREAS.length}
      </p>
      <h1 ref={headingRef} tabIndex={-1}>
        {area.name}
      </h1>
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
            Choose the statement that best matches this team. 1 is Ad hoc and 5
            is AI-native.
          </p>
          <div className="scale">
            {question.options.map((option) => {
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
                    <span className="option-scale">
                      {option.value} {LEVEL_NAMES[option.value]}
                    </span>
                    <span className="option-label"> — {option.label}</span>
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
            setShowValidation(false);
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
            setShowValidation(false);
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
