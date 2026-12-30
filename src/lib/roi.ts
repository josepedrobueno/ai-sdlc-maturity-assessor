export const TEAM_SIZE_MIN = 1;
export const TEAM_SIZE_MAX = 500;
export const DEFAULT_TEAM_SIZE = 20;
export const WORKING_WEEKS_PER_YEAR = 48;
export const HOURLY_VALUE = 75;
export const REALIZATION_RATE = 0.5;
export const WEEKLY_HOURS_CAP = 8;
export const INVESTMENT_PER_EFFORT_POINT = 4000;

export class RoiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RoiError";
  }
}

export interface RoiActionInput {
  id: string;
  effort: 1 | 2 | 3;
  weeklyHoursSaved: number;
}

export interface RoiAssumptions {
  teamSize: number;
  workingWeeksPerYear: number;
  hourlyValue: number;
  realizationRate: number;
  weeklyHoursCap: number;
  investmentPerEffortPoint: number;
}

export interface RoiResult {
  assumptions: RoiAssumptions;
  uncappedWeeklyHoursPerEngineer: number;
  weeklyHoursPerEngineer: number;
  capped: boolean;
  annualHoursSaved: number;
  annualBenefit: number;
  implementationInvestment: number;
  netBenefit: number;
  roi: number;
  formula: string;
}

export function parseTeamSize(value: unknown): number {
  const numeric =
    typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof numeric !== "number" || !Number.isInteger(numeric)) {
    throw new RoiError("Team size must be a whole number.");
  }
  if (numeric < TEAM_SIZE_MIN || numeric > TEAM_SIZE_MAX) {
    throw new RoiError(
      `Team size must be between ${TEAM_SIZE_MIN} and ${TEAM_SIZE_MAX}.`,
    );
  }
  return numeric;
}

export function calculateRoi(
  actions: RoiActionInput[],
  teamSizeInput: unknown = DEFAULT_TEAM_SIZE,
): RoiResult {
  const teamSize = parseTeamSize(teamSizeInput);
  const uncappedWeeklyHoursPerEngineer = actions.reduce(
    (sum, action) => sum + action.weeklyHoursSaved,
    0,
  );
  const weeklyHoursPerEngineer = Math.min(
    WEEKLY_HOURS_CAP,
    uncappedWeeklyHoursPerEngineer,
  );
  const annualHoursSaved =
    teamSize *
    weeklyHoursPerEngineer *
    WORKING_WEEKS_PER_YEAR *
    REALIZATION_RATE;
  const annualBenefit = annualHoursSaved * HOURLY_VALUE;
  const effortPoints = actions.reduce((sum, action) => sum + action.effort, 0);
  const implementationInvestment = effortPoints * INVESTMENT_PER_EFFORT_POINT;
  const netBenefit = annualBenefit - implementationInvestment;
  const roi =
    implementationInvestment === 0
      ? 0
      : (annualBenefit - implementationInvestment) / implementationInvestment;

  return {
    assumptions: {
      teamSize,
      workingWeeksPerYear: WORKING_WEEKS_PER_YEAR,
      hourlyValue: HOURLY_VALUE,
      realizationRate: REALIZATION_RATE,
      weeklyHoursCap: WEEKLY_HOURS_CAP,
      investmentPerEffortPoint: INVESTMENT_PER_EFFORT_POINT,
    },
    uncappedWeeklyHoursPerEngineer,
    weeklyHoursPerEngineer,
    capped: uncappedWeeklyHoursPerEngineer > WEEKLY_HOURS_CAP,
    annualHoursSaved,
    annualBenefit,
    implementationInvestment,
    netBenefit,
    roi,
    formula:
      "Annual hours saved = team size × weekly hours per engineer × 48 × 50% realization. Annual benefit = annual hours saved × 75. Implementation investment = total effort points × 4,000. ROI = (annual benefit − investment) ÷ investment.",
  };
}
