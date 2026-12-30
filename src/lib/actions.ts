import type { AreaId } from "./types";

export type RoadmapPhaseId = 30 | 60 | 90;

export interface ActionDefinition {
  id: string;
  areaId: AreaId;
  title: string;
  summary: string;
  appliesBelow: number;
  impact: 1 | 2 | 3;
  effort: 1 | 2 | 3;
  weeklyHoursSaved: number;
  prerequisites: string[];
  preferredPhase: RoadmapPhaseId;
  foundational?: boolean;
  agenticExpansion?: boolean;
  maintenance?: boolean;
}

export const ACTIONS: ActionDefinition[] = [
  {
    id: "gov-approved-tools",
    areaId: "governance-security",
    title: "Publish approved tools and data rules",
    summary:
      "Name the allowed assistants and agents, and state what data may be shared with them.",
    appliesBelow: 3,
    impact: 3,
    effort: 1,
    weeklyHoursSaved: 0.3,
    prerequisites: [],
    preferredPhase: 30,
    foundational: true,
  },
  {
    id: "gov-security-gate",
    areaId: "governance-security",
    title: "Add a security check for AI-assisted changes",
    summary:
      "Require the same security review for AI-assisted changes as for hand-written changes.",
    appliesBelow: 4.5,
    impact: 3,
    effort: 2,
    weeklyHoursSaved: 0.2,
    prerequisites: ["gov-approved-tools"],
    preferredPhase: 60,
  },
  {
    id: "gov-audit-trail",
    areaId: "governance-security",
    title: "Record where AI changed the codebase",
    summary:
      "Keep a simple trail of AI-assisted pull requests so later reviews can see what changed.",
    appliesBelow: 5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.15,
    prerequisites: ["gov-approved-tools"],
    preferredPhase: 90,
  },
  {
    id: "ca-team-default",
    areaId: "coding-assistants",
    title: "Make assistants the default for routine coding",
    summary:
      "Give every engineer access and a short starting guide for daily implementation work.",
    appliesBelow: 3.5,
    impact: 3,
    effort: 1,
    weeklyHoursSaved: 0.8,
    prerequisites: [],
    preferredPhase: 30,
  },
  {
    id: "ca-context-pack",
    areaId: "coding-assistants",
    title: "Share a context pack and coding standards",
    summary:
      "Provide repository notes, style rules, and example prompts so assistants start with the same context.",
    appliesBelow: 4.5,
    impact: 3,
    effort: 1,
    weeklyHoursSaved: 0.5,
    prerequisites: [],
    preferredPhase: 30,
  },
  {
    id: "ca-full-path",
    areaId: "coding-assistants",
    title: "Extend assistant use across the implementation path",
    summary:
      "Cover refactoring, documentation, and routine fixes, not only first drafts.",
    appliesBelow: 5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.4,
    prerequisites: ["ca-team-default"],
    preferredPhase: 60,
  },
  {
    id: "rt-verify-checklist",
    areaId: "review-testing",
    title: "Require a human check of AI output",
    summary:
      "Add a short verification checklist for generated code, reviews, and tests before merge.",
    appliesBelow: 3.5,
    impact: 3,
    effort: 1,
    weeklyHoursSaved: 0.35,
    prerequisites: [],
    preferredPhase: 30,
  },
  {
    id: "rt-review-pilot",
    areaId: "review-testing",
    title: "Pilot AI-assisted review on one repository",
    summary:
      "Run AI review comments beside human review and keep only the comments that hold up.",
    appliesBelow: 4.5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.4,
    prerequisites: ["rt-verify-checklist"],
    preferredPhase: 60,
  },
  {
    id: "rt-test-maintain",
    areaId: "review-testing",
    title: "Keep useful generated tests in the suite",
    summary:
      "Review generated tests, retain the ones that catch real faults, and maintain them with the code.",
    appliesBelow: 5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.35,
    prerequisites: ["rt-verify-checklist"],
    preferredPhase: 90,
  },
  {
    id: "aw-oversight",
    areaId: "agentic-workflows",
    title: "Define oversight before agents take multi-step work",
    summary:
      "Set approval points, action limits, and a rollback path before agents change shared systems.",
    appliesBelow: 3.5,
    impact: 3,
    effort: 2,
    weeklyHoursSaved: 0.2,
    prerequisites: ["gov-approved-tools"],
    preferredPhase: 30,
  },
  {
    id: "aw-pilot",
    areaId: "agentic-workflows",
    title: "Pilot one bounded agent workflow",
    summary:
      "Choose a single multi-step task with a clear finish line and run it with human review.",
    appliesBelow: 4.5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.45,
    prerequisites: ["aw-oversight"],
    preferredPhase: 60,
    agenticExpansion: true,
  },
  {
    id: "aw-integrate",
    areaId: "agentic-workflows",
    title: "Connect successful agent work to the delivery path",
    summary:
      "Land agent output in the same repositories, tickets, and pipelines that teams already use.",
    appliesBelow: 5,
    impact: 2,
    effort: 3,
    weeklyHoursSaved: 0.4,
    prerequisites: ["aw-pilot"],
    preferredPhase: 90,
    agenticExpansion: true,
  },
  {
    id: "mt-baseline",
    areaId: "metrics",
    title: "Record a delivery and adoption baseline",
    summary:
      "Capture current speed, quality, and AI adoption so later changes have a comparison point.",
    appliesBelow: 3.5,
    impact: 3,
    effort: 1,
    weeklyHoursSaved: 0.15,
    prerequisites: [],
    preferredPhase: 30,
  },
  {
    id: "mt-cadence",
    areaId: "metrics",
    title: "Review speed, quality, and adoption on a cadence",
    summary:
      "Look at the same few measures each cycle and note what changed.",
    appliesBelow: 4.5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.2,
    prerequisites: ["mt-baseline"],
    preferredPhase: 60,
  },
  {
    id: "mt-decide",
    areaId: "metrics",
    title: "Change practice when the measures move",
    summary:
      "Use the review to keep, adjust, or stop a pilot rather than collecting numbers alone.",
    appliesBelow: 5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.15,
    prerequisites: ["mt-cadence"],
    preferredPhase: 90,
  },
  {
    id: "et-starter-training",
    areaId: "enablement-training",
    title: "Run a short starter session for every team",
    summary:
      "Teach the approved tools, data rules, and verification habits in one practical session.",
    appliesBelow: 3.5,
    impact: 3,
    effort: 1,
    weeklyHoursSaved: 0.25,
    prerequisites: [],
    preferredPhase: 30,
  },
  {
    id: "et-playbooks",
    areaId: "enablement-training",
    title: "Publish playbooks and name champions",
    summary:
      "Write the few workflows that work, and name a person on each team who can help others.",
    appliesBelow: 4.5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.3,
    prerequisites: ["et-starter-training"],
    preferredPhase: 60,
  },
  {
    id: "et-even-adoption",
    areaId: "enablement-training",
    title: "Close adoption gaps between teams",
    summary:
      "Pair slower teams with champions until the shared bar for good practice is met.",
    appliesBelow: 5,
    impact: 2,
    effort: 2,
    weeklyHoursSaved: 0.25,
    prerequisites: ["et-playbooks"],
    preferredPhase: 90,
  },
  {
    id: "maint-review-measures",
    areaId: "metrics",
    title: "Keep the measurement cadence",
    summary:
      "Continue reviewing speed, quality, and adoption so a high score does not drift.",
    appliesBelow: 6,
    impact: 2,
    effort: 1,
    weeklyHoursSaved: 0.1,
    prerequisites: [],
    preferredPhase: 30,
    maintenance: true,
  },
  {
    id: "maint-refresh-playbooks",
    areaId: "enablement-training",
    title: "Refresh playbooks after each quarter",
    summary:
      "Update shared guidance when tools or practices change.",
    appliesBelow: 6,
    impact: 2,
    effort: 1,
    weeklyHoursSaved: 0.1,
    prerequisites: [],
    preferredPhase: 60,
    maintenance: true,
  },
  {
    id: "maint-audit-sample",
    areaId: "governance-security",
    title: "Sample recent AI-assisted changes",
    summary:
      "Review a small set of recent changes to confirm policy, security, and oversight still hold.",
    appliesBelow: 6,
    impact: 2,
    effort: 1,
    weeklyHoursSaved: 0.1,
    prerequisites: [],
    preferredPhase: 90,
    maintenance: true,
  },
];

export const ACTION_ORDER = ACTIONS.map((action) => action.id);

export function getAction(id: string): ActionDefinition {
  const action = ACTIONS.find((item) => item.id === id);
  if (!action) {
    throw new Error(`Unknown action: ${id}`);
  }
  return action;
}
