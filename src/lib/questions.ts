import type { AreaDefinition, QuestionDefinition } from "./types";

export const AREAS: AreaDefinition[] = [
  {
    id: "coding-assistants",
    name: "AI coding assistants",
    shortName: "Assistants",
    summary: "How widely assistants are used, and with what context.",
  },
  {
    id: "review-testing",
    name: "AI code review & testing",
    shortName: "Review",
    summary: "How AI helps review and test, and how people verify the output.",
  },
  {
    id: "agentic-workflows",
    name: "Agentic workflows",
    shortName: "Agents",
    summary: "How agents handle multi-step work, and how that work is overseen.",
  },
  {
    id: "governance-security",
    name: "Governance & security",
    shortName: "Governance",
    summary: "Approved tools, data policy, security checks, and auditability.",
  },
  {
    id: "metrics",
    name: "Metrics",
    shortName: "Metrics",
    summary: "Baselines, tracking, and decisions based on results.",
  },
  {
    id: "enablement-training",
    name: "Enablement & training",
    shortName: "Enablement",
    summary: "Training, playbooks, champions, and consistency across teams.",
  },
];

export const QUESTIONS: QuestionDefinition[] = [
  {
    id: "ca-adoption",
    areaId: "coding-assistants",
    prompt: "How widely do engineers use AI coding assistants in daily work?",
    lowHint: "A few people try tools on their own, with no shared expectation.",
    highHint: "Assistants are the default for implementation work across teams.",
  },
  {
    id: "ca-tasks",
    areaId: "coding-assistants",
    prompt:
      "Across which implementation tasks are assistants used, from drafting code to refactoring and documentation?",
    lowHint: "Use is limited to one-off snippets or autocomplete.",
    highHint: "Assistants support the full implementation path, including docs.",
  },
  {
    id: "ca-context",
    areaId: "coding-assistants",
    prompt:
      "How consistently do teams give assistants the right context, coding standards, and repository guidance?",
    lowHint: "People paste ad hoc prompts with little shared context.",
    highHint: "Shared context packs and standards travel with every request.",
  },
  {
    id: "rt-review",
    areaId: "review-testing",
    prompt: "How is AI used during code review?",
    lowHint: "Review is fully manual, or AI comments are ignored.",
    highHint: "AI review is part of the standard pull-request path.",
  },
  {
    id: "rt-tests",
    areaId: "review-testing",
    prompt: "How are AI-generated tests used?",
    lowHint: "Tests are written by hand, or generated tests are unused.",
    highHint: "Generated tests are reviewed, kept, and maintained with the code.",
  },
  {
    id: "rt-verify",
    areaId: "review-testing",
    prompt: "How do people verify AI-generated code, reviews, and tests?",
    lowHint: "AI output is accepted with little checking.",
    highHint: "Verification steps are defined, repeated, and recorded.",
  },
  {
    id: "aw-multistep",
    areaId: "agentic-workflows",
    prompt: "How are agents used for multi-step engineering tasks?",
    lowHint: "Agents are unused, or used only as chat.",
    highHint: "Agents complete multi-step tasks with clear start and finish criteria.",
  },
  {
    id: "aw-integration",
    areaId: "agentic-workflows",
    prompt:
      "How well are agent workflows integrated with repositories, tickets, and delivery pipelines?",
    lowHint: "Agents sit outside the normal delivery tools.",
    highHint: "Agent work lands in the same repos, tickets, and pipelines as people.",
  },
  {
    id: "aw-oversight",
    areaId: "agentic-workflows",
    prompt: "How is human oversight applied to agent actions?",
    lowHint: "Agent actions run with little review or rollback path.",
    highHint: "Approvals, limits, and rollback are defined before agents act.",
  },
  {
    id: "gs-policy",
    areaId: "governance-security",
    prompt: "How clear are the approved tools and data-handling rules for AI use?",
    lowHint: "Teams pick tools independently, with unclear data rules.",
    highHint: "Approved tools and data rules are published and followed.",
  },
  {
    id: "gs-security",
    areaId: "governance-security",
    prompt: "How are security checks applied to AI-assisted changes?",
    lowHint: "AI-assisted changes skip the usual security review.",
    highHint: "Security checks cover AI-assisted changes as a normal gate.",
  },
  {
    id: "gs-audit",
    areaId: "governance-security",
    prompt: "How auditable is AI use across the development lifecycle?",
    lowHint: "It is hard to tell where AI was used or what it changed.",
    highHint: "AI use, prompts or tasks, and resulting changes can be traced.",
  },
  {
    id: "mt-baseline",
    areaId: "metrics",
    prompt: "Has the team recorded a baseline for delivery speed, quality, and AI adoption?",
    lowHint: "No baseline exists, so change is hard to judge.",
    highHint: "A current baseline is known and used as the comparison point.",
  },
  {
    id: "mt-tracking",
    areaId: "metrics",
    prompt: "How regularly are speed, quality, and adoption tracked?",
    lowHint: "Tracking is occasional or anecdotal.",
    highHint: "The same measures are reviewed on a steady cadence.",
  },
  {
    id: "mt-decisions",
    areaId: "metrics",
    prompt: "How often do leaders change practice based on those results?",
    lowHint: "Results are collected but rarely change decisions.",
    highHint: "Roadmap and practice change when the measures move.",
  },
  {
    id: "et-training",
    areaId: "enablement-training",
    prompt: "How is training provided for AI-assisted development?",
    lowHint: "People learn alone, if they learn at all.",
    highHint: "Role-based training is available and kept current.",
  },
  {
    id: "et-playbooks",
    areaId: "enablement-training",
    prompt: "Are there shared playbooks and named champions?",
    lowHint: "Tips live in private notes or chat threads.",
    highHint: "Playbooks and champions are known and used across teams.",
  },
  {
    id: "et-consistency",
    areaId: "enablement-training",
    prompt: "How consistent is AI adoption across teams?",
    lowHint: "A few teams move ahead while others do not start.",
    highHint: "Adoption is even, with a shared bar for good practice.",
  },
];

export const QUESTION_IDS = QUESTIONS.map((question) => question.id);

export function questionsForArea(areaId: AreaDefinition["id"]): QuestionDefinition[] {
  return QUESTIONS.filter((question) => question.areaId === areaId);
}

export function getArea(areaId: AreaDefinition["id"]): AreaDefinition {
  const area = AREAS.find((item) => item.id === areaId);
  if (!area) {
    throw new Error(`Unknown area: ${areaId}`);
  }
  return area;
}
