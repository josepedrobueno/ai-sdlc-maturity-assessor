import {
  ACTION_ORDER,
  ACTIONS,
  type ActionDefinition,
  type RoadmapPhaseId,
} from "./actions";
import { formatScore } from "./levels";
import { AREAS } from "./questions";
import { scoreAssessment } from "./scoring";
import type { AreaId, AssessmentScore } from "./types";

export interface RecommendedAction {
  id: string;
  areaId: AreaId;
  title: string;
  summary: string;
  reason: string;
  impact: 1 | 2 | 3;
  effort: 1 | 2 | 3;
  weeklyHoursSaved: number;
  prerequisites: string[];
  phase: RoadmapPhaseId;
}

export interface RoadmapPhase {
  id: RoadmapPhaseId;
  label: string;
  intent: string;
  actions: RecommendedAction[];
}

export interface RoadmapResult {
  maintenance: boolean;
  quickWins: RecommendedAction[];
  phases: RoadmapPhase[];
  actions: RecommendedAction[];
}

const PHASE_META: Record<
  RoadmapPhaseId,
  { label: string; intent: string }
> = {
  30: {
    label: "Days 1–30",
    intent: "Quick wins and foundations.",
  },
  60: {
    label: "Days 31–60",
    intent: "Pilot improvements in the priority areas.",
  },
  90: {
    label: "Days 61–90",
    intent: "Scale successful pilots and measure results.",
  },
};

const MAX_ACTIONS_PER_PHASE = 3;

function areaScoreMap(score: AssessmentScore): Record<AreaId, number> {
  return Object.fromEntries(
    score.areas.map((area) => [area.areaId, area.displayScore]),
  ) as Record<AreaId, number>;
}

function areaIndex(areaId: AreaId): number {
  return AREAS.findIndex((area) => area.id === areaId);
}

function actionIndex(id: string): number {
  return ACTION_ORDER.indexOf(id);
}

function compareActions(
  a: ActionDefinition,
  b: ActionDefinition,
  scores: Record<AreaId, number>,
  governanceLow: boolean,
): number {
  if (governanceLow) {
    const aFoundational = a.foundational ? 0 : 1;
    const bFoundational = b.foundational ? 0 : 1;
    if (aFoundational !== bFoundational) {
      return aFoundational - bFoundational;
    }
    const aAgentic = a.agenticExpansion ? 1 : 0;
    const bAgentic = b.agenticExpansion ? 1 : 0;
    if (aAgentic !== bAgentic) {
      return aAgentic - bAgentic;
    }
  }

  if (scores[a.areaId] !== scores[b.areaId]) {
    return scores[a.areaId] - scores[b.areaId];
  }
  if (a.impact !== b.impact) {
    return b.impact - a.impact;
  }
  if (a.effort !== b.effort) {
    return a.effort - b.effort;
  }
  if (areaIndex(a.areaId) !== areaIndex(b.areaId)) {
    return areaIndex(a.areaId) - areaIndex(b.areaId);
  }
  return actionIndex(a.id) - actionIndex(b.id);
}

function reasonFor(
  action: ActionDefinition,
  score: AssessmentScore,
  maintenance: boolean,
): string {
  if (maintenance) {
    return `Every area is already AI-native, so this keeps ${action.areaId === "metrics" ? "measurement" : "practice"} from drifting.`;
  }
  const area = score.areas.find((item) => item.areaId === action.areaId);
  if (!area) {
    return action.summary;
  }
  return `${area.name} scored ${formatScore(area.displayScore)} (${area.levelName}), so this action is recommended next.`;
}

function prerequisiteSatisfied(
  prerequisiteId: string,
  selectedIds: Set<string>,
  scores: Record<AreaId, number>,
): boolean {
  if (selectedIds.has(prerequisiteId)) {
    return true;
  }
  const prerequisite = ACTIONS.find((action) => action.id === prerequisiteId);
  if (!prerequisite) {
    return false;
  }
  return scores[prerequisite.areaId] >= prerequisite.appliesBelow;
}

function assignPhase(
  action: ActionDefinition,
  assigned: Map<string, RoadmapPhaseId>,
  governanceLow: boolean,
): RoadmapPhaseId {
  let phase = action.preferredPhase;
  if (governanceLow && action.foundational) {
    phase = 30;
  }
  if (governanceLow && action.agenticExpansion && phase < 60) {
    phase = 60;
  }
  for (const prerequisiteId of action.prerequisites) {
    const prerequisitePhase = assigned.get(prerequisiteId);
    if (prerequisitePhase && prerequisitePhase > phase) {
      phase = prerequisitePhase;
    }
  }
  return phase;
}

function toRecommended(
  action: ActionDefinition,
  phase: RoadmapPhaseId,
  score: AssessmentScore,
  maintenance: boolean,
): RecommendedAction {
  return {
    id: action.id,
    areaId: action.areaId,
    title: action.title,
    summary: action.summary,
    reason: reasonFor(action, score, maintenance),
    impact: action.impact,
    effort: action.effort,
    weeklyHoursSaved: action.weeklyHoursSaved,
    prerequisites: action.prerequisites,
    phase,
  };
}

export function buildRoadmap(answers: unknown): RoadmapResult {
  const score = scoreAssessment(answers);
  const scores = areaScoreMap(score);
  const maintenance = score.areas.every((area) => area.displayScore >= 5);
  const governanceLow = (scores["governance-security"] ?? 5) < 3;

  const pool = maintenance
    ? ACTIONS.filter((action) => action.maintenance)
    : ACTIONS.filter(
        (action) =>
          !action.maintenance && scores[action.areaId] < action.appliesBelow,
      );

  const selected: ActionDefinition[] = [];
  const selectedIds = new Set<string>();

  const ranked = [...pool].sort((a, b) =>
    compareActions(a, b, scores, governanceLow),
  );

  for (const action of ranked) {
    const missing = action.prerequisites.filter(
      (prerequisiteId) =>
        !prerequisiteSatisfied(prerequisiteId, selectedIds, scores),
    );
    for (const prerequisiteId of missing) {
      const prerequisite = ACTIONS.find((item) => item.id === prerequisiteId);
      if (prerequisite && !selectedIds.has(prerequisite.id)) {
        selected.push(prerequisite);
        selectedIds.add(prerequisite.id);
      }
    }
    if (!selectedIds.has(action.id)) {
      selected.push(action);
      selectedIds.add(action.id);
    }
  }

  const ordered = [...selected].sort((a, b) =>
    compareActions(a, b, scores, governanceLow),
  );

  const assigned = new Map<string, RoadmapPhaseId>();
  const phaseBuckets: Record<RoadmapPhaseId, ActionDefinition[]> = {
    30: [],
    60: [],
    90: [],
  };

  const place = (action: ActionDefinition) => {
    let phase = assignPhase(action, assigned, governanceLow);
    const order: RoadmapPhaseId[] = [30, 60, 90];
    let index = order.indexOf(phase);
    while (
      index < order.length - 1 &&
      phaseBuckets[order[index]].length >= MAX_ACTIONS_PER_PHASE
    ) {
      index += 1;
    }
    phase = order[index];
    if (phaseBuckets[phase].length >= MAX_ACTIONS_PER_PHASE) {
      return;
    }
    assigned.set(action.id, phase);
    phaseBuckets[phase].push(action);
  };

  for (const action of ordered) {
    const blocked = action.prerequisites.some((prerequisiteId) => {
      if (!selectedIds.has(prerequisiteId)) {
        return false;
      }
      return !assigned.has(prerequisiteId);
    });
    if (blocked) {
      continue;
    }
    place(action);
  }

  for (const action of ordered) {
    if (!assigned.has(action.id)) {
      const blocked = action.prerequisites.some(
        (prerequisiteId) =>
          selectedIds.has(prerequisiteId) && !assigned.has(prerequisiteId),
      );
      if (!blocked) {
        place(action);
      }
    }
  }

  const recommended = ([30, 60, 90] as RoadmapPhaseId[]).flatMap((phase) =>
    phaseBuckets[phase].map((action) =>
      toRecommended(action, phase, score, maintenance),
    ),
  );

  const quickWins = recommended
    .filter((action) => action.impact === 3 && action.effort === 1)
    .slice(0, 3);

  return {
    maintenance,
    quickWins,
    phases: ([30, 60, 90] as RoadmapPhaseId[]).map((phase) => ({
      id: phase,
      label: PHASE_META[phase].label,
      intent: PHASE_META[phase].intent,
      actions: recommended.filter((action) => action.phase === phase),
    })),
    actions: recommended,
  };
}
