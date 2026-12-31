import type {
  AreaDefinition,
  QuestionDefinition,
  QuestionOption,
  ScoreValue,
} from "./types";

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

function options(
  labels: [string, string, string, string, string],
): QuestionOption[] {
  return labels.map((label, index) => ({
    value: (index + 1) as ScoreValue,
    label,
  }));
}

export const QUESTIONS: QuestionDefinition[] = [
  {
    id: "ca-adoption",
    areaId: "coding-assistants",
    prompt: "How widely do engineers use AI coding assistants in daily work?",
    options: options([
      "Not used in daily coding",
      "A few engineers try assistants on their own",
      "Some teams use assistants for everyday coding",
      "Most engineers use assistants, and usage is tracked",
      "Assistants are the default, and the practice is improved",
    ]),
  },
  {
    id: "ca-tasks",
    areaId: "coding-assistants",
    prompt:
      "Across which implementation tasks are assistants used, from drafting code to refactoring and documentation?",
    options: options([
      "Not used",
      "Used ad hoc for autocomplete or snippets",
      "Used to write code and fix bugs",
      "Used to write code, write and run tests, and review PRs",
      "Used end to end for code, tests, docs, and reviews, with human review",
    ]),
  },
  {
    id: "ca-context",
    areaId: "coding-assistants",
    prompt:
      "How consistently do teams give assistants the right context, coding standards, and repository guidance?",
    options: options([
      "No shared context; prompts are one-off",
      "People sometimes paste a style note or repo snippet",
      "Some teams share coding standards with the assistant",
      "Most teams send standards and repo guidance with each request",
      "Shared context packs travel with every request and stay current",
    ]),
  },
  {
    id: "rt-review",
    areaId: "review-testing",
    prompt: "How is AI used during code review?",
    options: options([
      "Review is fully manual",
      "A few people paste diffs into a chat tool",
      "Some teams use AI comments, then a person decides",
      "Most pull requests get an AI review that a person checks",
      "AI review is part of every pull request, with human sign-off",
    ]),
  },
  {
    id: "rt-tests",
    areaId: "review-testing",
    prompt: "How are AI-generated tests used?",
    options: options([
      "Tests are written only by hand",
      "Generated tests are tried and usually discarded",
      "Some teams keep generated tests after a person edits them",
      "Most teams review, keep, and maintain generated tests",
      "Generated tests stay in the suite and improve with the code",
    ]),
  },
  {
    id: "rt-verify",
    areaId: "review-testing",
    prompt: "How do people verify AI-generated code, reviews, and tests?",
    options: options([
      "AI output is accepted with little checking",
      "People spot-check AI output when something looks off",
      "Some teams follow a written check before accepting AI output",
      "Most teams repeat the same checks and note the result",
      "Checks are defined, repeated, and recorded for AI output",
    ]),
  },
  {
    id: "aw-multistep",
    areaId: "agentic-workflows",
    prompt: "How are agents used for multi-step engineering tasks?",
    options: options([
      "Agents are unused, or used only as chat",
      "People try an agent on a one-off task",
      "Some teams give agents a bounded multi-step task",
      "Most teams use agents for multi-step work with a clear finish",
      "Agents finish multi-step tasks, and people review the result",
    ]),
  },
  {
    id: "aw-integration",
    areaId: "agentic-workflows",
    prompt:
      "How well are agent workflows integrated with repositories, tickets, and delivery pipelines?",
    options: options([
      "Agents sit outside repos, tickets, and pipelines",
      "Agent output is copied into the tools by hand",
      "Some teams land agent work in a repo or ticket",
      "Most agent work lands in the same repos, tickets, and pipelines",
      "Agent work moves through the normal delivery path",
    ]),
  },
  {
    id: "aw-oversight",
    areaId: "agentic-workflows",
    prompt: "How is human oversight applied to agent actions?",
    options: options([
      "Agent actions run with little review or rollback",
      "A person checks agent work after the fact",
      "Some teams require approval before an agent changes shared code",
      "Most teams set limits, approvals, and a rollback path",
      "Approvals, limits, and rollback are set before agents act",
    ]),
  },
  {
    id: "gs-policy",
    areaId: "governance-security",
    prompt: "How clear are the approved tools and data-handling rules for AI use?",
    options: options([
      "Teams pick AI tools on their own, with unclear data rules",
      "A few people know which AI tools are allowed",
      "Approved tools and data rules are written down for some teams",
      "Most teams follow the published tool and data rules",
      "Approved tools and data rules are published, followed, and updated",
    ]),
  },
  {
    id: "gs-security",
    areaId: "governance-security",
    prompt: "How are security checks applied to AI-assisted changes?",
    options: options([
      "AI-assisted changes skip the usual security review",
      "Security review happens only when someone remembers",
      "Some teams run the usual security checks on AI-assisted changes",
      "Most AI-assisted changes pass the same security gate",
      "Security checks cover AI-assisted changes as a normal gate",
    ]),
  },
  {
    id: "gs-audit",
    areaId: "governance-security",
    prompt: "How auditable is AI use across the development lifecycle?",
    options: options([
      "It is hard to tell where AI was used or what it changed",
      "A few teams note AI use in a pull request or ticket",
      "Some teams can trace an AI-assisted change to the request",
      "Most AI use and the resulting changes can be traced",
      "AI use, tasks, and resulting changes are traced end to end",
    ]),
  },
  {
    id: "mt-baseline",
    areaId: "metrics",
    prompt:
      "Has the team recorded a baseline for delivery speed, quality, and AI adoption?",
    options: options([
      "No baseline for speed, quality, or AI adoption",
      "People have an informal sense of current speed or quality",
      "A baseline exists for some teams or some measures",
      "A current baseline covers speed, quality, and adoption",
      "The baseline is current, shared, and used for comparison",
    ]),
  },
  {
    id: "mt-tracking",
    areaId: "metrics",
    prompt: "How regularly are speed, quality, and adoption tracked?",
    options: options([
      "Speed, quality, and adoption are not tracked",
      "Tracking is occasional or anecdotal",
      "Some teams review the same measures on a loose cadence",
      "Most teams review speed, quality, and adoption regularly",
      "The same measures are reviewed, and the tracking is improved",
    ]),
  },
  {
    id: "mt-decisions",
    areaId: "metrics",
    prompt: "How often do leaders change practice based on those results?",
    options: options([
      "Results are not used in decisions",
      "Leaders notice results but rarely change practice",
      "Some teams change a practice when a measure moves",
      "Most leaders change practice when the measures move",
      "Roadmap and practice change from the results, then are reviewed",
    ]),
  },
  {
    id: "et-training",
    areaId: "enablement-training",
    prompt: "How is training provided for AI-assisted development?",
    options: options([
      "People learn alone, if they learn at all",
      "A few people share tips or attend a one-off session",
      "Some roles have written training for AI-assisted work",
      "Most engineers have role-based training that stays current",
      "Role-based training is used and updated as practice changes",
    ]),
  },
  {
    id: "et-playbooks",
    areaId: "enablement-training",
    prompt: "Are there shared playbooks and named champions?",
    options: options([
      "Tips live in private notes or chat threads",
      "A few people keep personal playbooks",
      "Some teams share a playbook or name a champion",
      "Most teams use shared playbooks and know their champions",
      "Playbooks and champions are used across teams and kept current",
    ]),
  },
  {
    id: "et-consistency",
    areaId: "enablement-training",
    prompt: "How consistent is AI adoption across teams?",
    options: options([
      "A few teams move ahead while others do not start",
      "Adoption differs widely, with no shared bar",
      "Some teams follow the same AI practices",
      "Most teams meet a shared bar for AI practice",
      "Adoption is even, and the shared bar is reviewed",
    ]),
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
