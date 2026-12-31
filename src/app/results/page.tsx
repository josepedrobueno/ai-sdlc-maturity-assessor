"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/components/AppState";
import { RadarChart } from "@/components/RadarChart";
import { ShareLink } from "@/components/ShareLink";
import { LEVEL_SUMMARIES, formatScore } from "@/lib/levels";
import { sampleResultsPath } from "@/lib/sample";
import { scoreAssessment } from "@/lib/scoring";
import { encodeSharedState } from "@/lib/url-state";

export default function ResultsPage() {
  const router = useRouter();
  const {
    ready,
    shareError,
    viewingShared,
    completedAnswers,
    activeTeamSize,
    isSample,
    resetAssessment,
    editSharedCopy,
    setStep,
    local,
  } = useAppState();

  useEffect(() => {
    // Re-read the fragment after client navigation.
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);

  const score = useMemo(() => {
    if (!completedAnswers) return null;
    return scoreAssessment(completedAnswers);
  }, [completedAnswers]);

  if (!ready) {
    return <p>Loading results…</p>;
  }

  if (shareError) {
    return (
      <div className="stack">
        <h1>This results link cannot be opened</h1>
        <p className="alert" role="alert">
          {shareError}
        </p>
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

  if (!score || !completedAnswers) {
    return (
      <div className="stack">
        <h1>No completed assessment yet</h1>
        <p className="lede">
          Finish the 18 questions, or open the fictional Northbridge Retail
          sample.
        </p>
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

  const shareUrl =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}/results#${encodeSharedState({
          version: 1,
          answers: completedAnswers,
          teamSize: activeTeamSize,
          sample: isSample,
        })}`;

  const roadmapHref = viewingShared
    ? `/roadmap#${encodeSharedState({
        version: 1,
        answers: completedAnswers,
        teamSize: activeTeamSize,
        sample: isSample,
      })}`
    : "/roadmap";

  const even =
    score.strongestAreaIds.length === score.areas.length &&
    score.weakestAreaIds.length === score.areas.length;

  return (
    <div className="stack">
      {isSample ? (
        <p className="kicker">Fictional sample · Northbridge Retail</p>
      ) : (
        <p className="kicker">Your assessment</p>
      )}
      <div className="score-hero">
        <h1>
          {formatScore(score.overallDisplay)} / 5
        </h1>
        <p>
          <strong>{score.overallLevelName}</strong>
        </p>
        <p className="lede">{LEVEL_SUMMARIES[score.overallLevel]}</p>
      </div>

      <RadarChart areas={score.areas} />

      <section className="area-grid" aria-label="Area scores">
        {score.areas.map((area) => {
          const strongest = !even && score.strongestAreaIds.includes(area.areaId);
          const focus = !even && score.weakestAreaIds.includes(area.areaId);
          return (
            <article className="card" key={area.areaId}>
              <h2>{area.name}</h2>
              <p>
                {formatScore(area.displayScore)} / 5 · {area.levelName}
              </p>
              {strongest ? <p className="badge strong">Strongest area</p> : null}
              {focus ? <p className="badge focus">Area to focus on</p> : null}
            </article>
          );
        })}
      </section>

      <details className="panel">
        <summary>How scoring works</summary>
        <p>
          Each area score is the average of its 3 answers. The overall score is
          the average of all 18 answers, so every area has equal weight. Scores
          are shown to one decimal place. The displayed score sets the level:
          below 1.5 Ad hoc, 1.5 to below 2.5 Emerging, 2.5 to below 3.5 Defined,
          3.5 to below 4.5 Scaled, and 4.5 or above AI-native.
        </p>
      </details>

      <div className="actions">
        <Link className="button" href={roadmapHref}>
          See 30/60/90-day roadmap
        </Link>
        {viewingShared ? (
          <button
            className="button secondary"
            type="button"
            onClick={() => {
              editSharedCopy();
              router.push("/assess");
            }}
          >
            Edit a copy
          </button>
        ) : (
          <Link
            className="button secondary"
            href="/assess"
            onClick={() => setStep(0)}
          >
            Edit answers
          </Link>
        )}
        <button
          className="button secondary"
          type="button"
          onClick={() => {
            resetAssessment();
            router.push("/");
          }}
        >
          Start over
        </button>
      </div>

      {viewingShared ? (
        <p className="muted">
          {isSample
            ? "This is the fictional Northbridge Retail sample. Start your own assessment whenever you are ready."
            : "You are viewing a shared result. Your own in-progress answers were not replaced. Choose Edit a copy to change this result."}
        </p>
      ) : null}

      {local.answers &&
      Object.keys(local.answers).length > 0 &&
      viewingShared &&
      !isSample ? (
        <p className="muted">
          A local assessment is still saved in this browser.
        </p>
      ) : null}

      <ShareLink url={shareUrl} />
    </div>
  );
}
