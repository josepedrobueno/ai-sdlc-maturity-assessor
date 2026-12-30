import type { MaturityLevel } from "./types";

export const LEVEL_NAMES: Record<MaturityLevel, string> = {
  1: "Ad hoc",
  2: "Emerging",
  3: "Defined",
  4: "Scaled",
  5: "AI-native",
};

export const LEVEL_SUMMARIES: Record<MaturityLevel, string> = {
  1: "AI use is inconsistent or absent, with little shared practice.",
  2: "Isolated experiments exist, but they are not yet a team habit.",
  3: "Some teams follow documented practices and repeat them.",
  4: "Most teams work this way consistently and measure the results.",
  5: "AI is integrated end to end and improved continuously.",
};

export const SCALE_OPTIONS: {
  value: MaturityLevel;
  label: string;
  description: string;
}[] = [
  {
    value: 1,
    label: "Ad hoc",
    description: "Not used or inconsistent",
  },
  {
    value: 2,
    label: "Emerging",
    description: "Isolated experiments",
  },
  {
    value: 3,
    label: "Defined",
    description: "Documented and repeated by some teams",
  },
  {
    value: 4,
    label: "Scaled",
    description: "Consistent across most teams and measured",
  },
  {
    value: 5,
    label: "AI-native",
    description: "Integrated end to end and continuously improved",
  },
];

export function roundToOneDecimal(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

export function formatScore(value: number): string {
  return roundToOneDecimal(value).toFixed(1);
}

export function levelFromDisplayedScore(displayed: number): MaturityLevel {
  if (displayed < 1.5) return 1;
  if (displayed < 2.5) return 2;
  if (displayed < 3.5) return 3;
  if (displayed < 4.5) return 4;
  return 5;
}
