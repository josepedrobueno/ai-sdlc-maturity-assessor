"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAppState } from "@/components/AppState";
import { formatScore } from "@/lib/levels";
import { buildRoadmap } from "@/lib/roadmap";
import {
  calculateRoi,
  parseTeamSize,
  TEAM_SIZE_MAX,
  TEAM_SIZE_MIN,
} from "@/lib/roi";
import { sampleResultsPath } from "@/lib/sample";
import { scoreAssessment } from "@/lib/scoring";
import { encodeSharedState } from "@/lib/url-state";

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function RoadmapPage() {
  const {
    ready,
    shareError,
    completedAnswers,
    activeTeamSize,
    isSample,
    viewingShared,
    setTeamSize,
  } = useAppState();
  const [phase, setPhase] = useState<30 | 60 | 90>(30);
  const [teamDraft, setTeamDraft] = useState<string | null>(null);
  const [teamError, setTeamError] = useState<string | null>(null);
  const teamInput = teamDraft ?? String(activeTeamSize);

  useEffect(() => {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);

  const score = useMemo(() => {
    if (!completedAnswers) return null;
    return scoreAssessment(completedAnswers);
  }, [completedAnswers]);

  const roadmap = useMemo(() => {
    if (!completedAnswers) return null;
    return buildRoadmap(completedAnswers);
  }, [completedAnswers]);

  const roi = useMemo(() => {
    if (!roadmap) return null;
    try {
      return calculateRoi(roadmap.actions, activeTeamSize);
    } catch {
      return null;
    }
  }, [roadmap, activeTeamSize]);

  if (!ready) {
    return <p>Loading roadmap…</p>;
  }

  if (shareError) {
    return (
      <div className="stack">
        <h1>This results link cannot be opened</h1>
        <p className="alert">{shareError}</p>
        <div className="actions">
          <Link className="button" href="/assess">
            Start assessment
          </Link>
          <Link className="button secondary" href={sampleResultsPath()}>
            See sample results
          </Link>
        </div>
      </div>
    );
  }

  if (!score || !roadmap || !completedAnswers) {
    return (
      <div className="stack">
        <h1>No roadmap yet</h1>
        <p>Complete an assessment or open the sample results first.</p>
        <div className="actions">
          <Link className="button" href="/assess">
            Start assessment
          </Link>
          <Link className="button secondary" href={sampleResultsPath()}>
            See sample results
          </Link>
        </div>
      </div>
    );
  }

  const resultsHref = viewingShared
    ? `/results#${encodeSharedState({
        version: 1,
        answers: completedAnswers,
        teamSize: activeTeamSize,
        sample: isSample,
      })}`
    : "/results";

  const currentPhase = roadmap.phases.find((item) => item.id === phase);

  return (
    <div className="stack">
      {isSample ? (
        <p className="kicker">Fictional sample · Northbridge Retail</p>
      ) : (
        <p className="kicker">Recommended next steps</p>
      )}
      <h1>30/60/90-day roadmap</h1>
      <p className="lede">
        Overall score {formatScore(score.overallDisplay)} / 5 ·{" "}
        {score.overallLevelName}. Actions follow fixed rules from the area
        scores.
      </p>

      {roadmap.quickWins.length > 0 ? (
        <section className="stack" aria-labelledby="quick-wins">
          <h2 id="quick-wins">Quick wins</h2>
          <div className="card-grid">
            {roadmap.quickWins.map((action) => (
              <article className="card" key={action.id}>
                <h3>{action.title}</h3>
                <p>{action.summary}</p>
                <p className="muted">{action.reason}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <div className="tabs" role="tablist" aria-label="Roadmap phases">
        {roadmap.phases.map((item) => (
          <button
            key={item.id}
            className="tab"
            type="button"
            role="tab"
            aria-selected={phase === item.id}
            onClick={() => setPhase(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {currentPhase ? (
        <section className="stack" aria-label={currentPhase.label}>
          <h2>{currentPhase.label}</h2>
          <p className="muted">{currentPhase.intent}</p>
          {currentPhase.actions.length === 0 ? (
            <p>No additional actions in this phase.</p>
          ) : (
            currentPhase.actions.map((action) => (
              <article className="card" key={action.id}>
                <h3>{action.title}</h3>
                <p>{action.summary}</p>
                <p className="muted">{action.reason}</p>
                <p className="muted">
                  Impact {action.impact} · Effort {action.effort}
                </p>
              </article>
            ))
          )}
        </section>
      ) : null}

      <section className="stack" aria-labelledby="roi-heading">
        <h2 id="roi-heading">ROI estimates</h2>
        <p className="alert">
          Estimates based on fictional assumptions. These figures are not a
          forecast for a real organization.
        </p>
        <div className="field">
          <label htmlFor="team-size">
            Team size ({TEAM_SIZE_MIN}–{TEAM_SIZE_MAX} engineers)
          </label>
          <input
            id="team-size"
            inputMode="numeric"
            value={teamInput}
            onChange={(event) => {
              const next = event.target.value;
              setTeamDraft(next);
              try {
                const parsed = parseTeamSize(next);
                setTeamError(null);
                setTeamSize(parsed);
              } catch (error) {
                setTeamError(
                  error instanceof Error
                    ? error.message
                    : "Enter a valid team size.",
                );
              }
            }}
          />
        </div>
        {teamError ? (
          <p className="alert" role="alert">
            {teamError}
          </p>
        ) : null}
        {roi ? (
          <>
            <div className="card-grid">
              <article className="card">
                <h3>Annual hours saved</h3>
                <p>{Math.round(roi.annualHoursSaved).toLocaleString("en-US")}</p>
              </article>
              <article className="card">
                <h3>Annual benefit</h3>
                <p>{money(roi.annualBenefit)}</p>
              </article>
              <article className="card">
                <h3>Implementation investment</h3>
                <p>{money(roi.implementationInvestment)}</p>
              </article>
              <article className="card">
                <h3>Net benefit</h3>
                <p>{money(roi.netBenefit)}</p>
              </article>
              <article className="card">
                <h3>ROI</h3>
                <p>{(roi.roi * 100).toFixed(0)}%</p>
              </article>
            </div>
            <details className="panel" open>
              <summary>Assumptions and formula</summary>
              <ul>
                <li>Team size: {roi.assumptions.teamSize} engineers</li>
                <li>
                  Weekly hours saved per engineer:{" "}
                  {roi.weeklyHoursPerEngineer.toFixed(2)}
                  {roi.capped
                    ? ` (capped from ${roi.uncappedWeeklyHoursPerEngineer.toFixed(2)})`
                    : ""}
                </li>
                <li>
                  Working weeks per year: {roi.assumptions.workingWeeksPerYear}
                </li>
                <li>
                  Notional hourly value: {money(roi.assumptions.hourlyValue)}
                </li>
                <li>
                  Realization of estimated time savings:{" "}
                  {roi.assumptions.realizationRate * 100}%
                </li>
                <li>
                  Implementation investment:{" "}
                  {money(roi.assumptions.investmentPerEffortPoint)} per effort
                  point
                </li>
              </ul>
              <p>{roi.formula}</p>
            </details>
          </>
        ) : null}
      </section>

      <div className="actions">
        <Link className="button secondary" href={resultsHref}>
          Back to results
        </Link>
      </div>
    </div>
  );
}
