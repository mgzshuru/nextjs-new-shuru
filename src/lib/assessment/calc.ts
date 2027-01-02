// Unified scoring for every Assessment Center model. Nothing here assumes
// 5 dimensions, 5 questions per dimension, or 5 levels: the level count is
// a parameter (defaulting to the standard 5-level scale) and dimension /
// question counts come from the model itself.
//
// THE weighted formula (single source of truth; UI copy must mirror this):
//   answer a in 1..L  ->  normalized = (a - 1) / (L - 1) * 100
//   dimension score   =  mean of its questions' normalized scores
//   overall score     =  sum(dimensionScore_i * weight_i) / 100
//                        (weights are percentages summing to exactly 100)
//   gap               =  100 - dimension score (percentage points)
//   maturity level    =  equal bands of 100/L points:
//                        index = min(L - 1, floor(pct / (100 / L)))
import type { AssessmentDimension, Localized } from "./types";

export type Answer = number | null;
export type Priority = "high" | "medium" | "sustain";

export interface DimensionResult {
  index: number;
  pct: number;
  gap: number;
  lowest: number;
  priority: Priority;
}

export interface ItemResult {
  dimensionIndex: number;
  questionIndex: number;
  number: number;
  answer: number;
  question: Localized;
  recommendation: Localized;
  dimensionPct: number;
}

export interface RoadmapPhase {
  days: 30 | 60 | 90;
  items: ItemResult[];
}

export interface AssessmentResult {
  overall: number;
  dimensions: DimensionResult[];
  items: ItemResult[];
  criticalCount: number;
  roadmap: RoadmapPhase[];
}

function requireLevelCount(levelCount: number): void {
  if (!Number.isInteger(levelCount) || levelCount < 2) {
    throw new Error(`levelCount must be an integer >= 2, got ${levelCount}`);
  }
}

export function scoreValues(values: number[], levelCount = 5): number {
  requireLevelCount(levelCount);
  if (values.length === 0) throw new Error("scoreValues: no values");
  for (const v of values) {
    if (!Number.isInteger(v) || v < 1 || v > levelCount) {
      throw new Error(`scoreValues: answer ${v} outside 1..${levelCount}`);
    }
  }
  const sum = values.reduce((s, v) => s + (v - 1), 0);
  return (sum * 100) / ((levelCount - 1) * values.length);
}

/** Equal bands of 100/levelCount points; pct=100 lands in the top band. */
export function maturityIndex(pct: number, levelCount = 5): number {
  requireLevelCount(levelCount);
  if (!Number.isFinite(pct)) throw new Error(`maturityIndex: pct must be finite, got ${pct}`);
  const band = 100 / levelCount;
  return Math.min(levelCount - 1, Math.max(0, Math.floor(pct / band)));
}

/**
 * Priority from the dimension score and its weakest answer.
 * high: score <40% or a practice at the lowest level (1).
 * medium: score below 80% or a practice at the second-lowest level
 * (2, only meaningful when there are more than 2 levels).
 */
export function priorityFor(pct: number, lowest: number, levelCount = 5): Priority {
  requireLevelCount(levelCount);
  if (pct < 40 || lowest <= 1) return "high";
  if (pct < 80 || (levelCount > 2 && lowest === 2)) return "medium";
  return "sustain";
}

export function isComplete(
  answers: Answer[],
  dimensions: AssessmentDimension[],
  levelCount = 5,
): answers is number[] {
  requireLevelCount(levelCount);
  const total = dimensions.reduce((s, d) => s + d.questions.length, 0);
  return (
    answers.length === total &&
    answers.every(
      (v) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= levelCount,
    )
  );
}

/**
 * 30/60/90 roadmap from the weakest practices (answer below the top level):
 * 30 days = stabilize (lowest answers first), 60 = build, 90 = institutionalize.
 * Deterministic; at most 3 actions per phase.
 */
export function buildRoadmap(items: ItemResult[], levelCount = 5): RoadmapPhase[] {
  requireLevelCount(levelCount);
  const weak = items.filter((x) => x.answer < levelCount);
  return [
    { days: 30, items: weak.slice(0, 3) },
    { days: 60, items: weak.slice(3, 6) },
    { days: 90, items: weak.slice(6, 9) },
  ];
}

export function evaluate(
  answers: number[],
  dimensionsData: AssessmentDimension[],
  levelCount = 5,
): AssessmentResult {
  requireLevelCount(levelCount);
  if (!isComplete(answers, dimensionsData, levelCount)) {
    throw new Error("Complete all answers before evaluating.");
  }
  const totalWeight = dimensionsData.reduce((s, d) => s + d.weight, 0);
  if (
    dimensionsData.some((d) => !Number.isFinite(d.weight) || d.weight <= 0) ||
    Math.abs(totalWeight - 100) > 1e-9
  ) {
    throw new Error(`Dimension weights must be positive and sum to 100, got ${totalWeight}`);
  }

  let offset = 0;
  const dimensions: DimensionResult[] = dimensionsData.map((d, i) => {
    const slice = answers.slice(offset, offset + d.questions.length);
    offset += d.questions.length;
    const pct = scoreValues(slice, levelCount);
    const lowest = Math.min(...slice);
    return {
      index: i,
      pct,
      gap: 100 - pct,
      lowest,
      priority: priorityFor(pct, lowest, levelCount),
    };
  });

  offset = 0;
  const items: ItemResult[] = dimensionsData.flatMap((d, i) => {
    const start = offset;
    offset += d.questions.length;
    return d.questions.map((q, j) => ({
      dimensionIndex: i,
      questionIndex: j,
      number: start + j + 1,
      answer: answers[start + j],
      question: q.question,
      recommendation: q.recommendation,
      dimensionPct: dimensions[i].pct,
    }));
  });
  items.sort(
    (a, b) =>
      a.answer - b.answer ||
      a.dimensionPct - b.dimensionPct ||
      a.dimensionIndex - b.dimensionIndex ||
      a.questionIndex - b.questionIndex,
  );

  // Weighted overall: sum(dimensionScore * weight) / 100. See header.
  const overall =
    dimensions.reduce((s, d, i) => s + d.pct * dimensionsData[i].weight, 0) / 100;
  return {
    overall,
    dimensions,
    items,
    // Practices at the bottom two levels (just the bottom one on a 2-level scale).
    criticalCount: items.filter((x) => x.answer <= Math.min(2, levelCount - 1)).length,
    roadmap: buildRoadmap(items, levelCount),
  };
}

/** At most one decimal place (e.g. 62.5, 100, 0). Never "-0". */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) throw new Error(`formatNumber: value must be finite, got ${value}`);
  const rounded = Math.round(value * 10) / 10;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    useGrouping: false,
  }).format(rounded === 0 ? 0 : rounded);
}

export function formatPct(value: number): string {
  return `${formatNumber(value)}%`;
}
