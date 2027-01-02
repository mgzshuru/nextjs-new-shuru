import { validateModels, type AssessmentModel } from "./types";
import { SEMM_MODEL } from "./models/semm";
import { PMO_MODEL } from "./models/pmo";
import { DECISION_MODEL } from "./models/decision-governance";
import { EXCELLENCE_MODEL } from "./models/excellence-readiness";
import { KNOWLEDGE_MODEL } from "./models/knowledge-management";
import { AI_READINESS_MODEL } from "./models/ai-readiness";

/**
 * Phase 1 of the SHURU Assessment Center.
 * Future models (planned, up to ten): add a data file under models/
 * and one entry here. Engine, UI, scoring, radar, roadmap and print
 * are model-agnostic.
 */
// Commercial order on the centre page: flagship strategy-execution
// offer first, then the most concrete/bought demand (PMO), excellence
// awards readiness, the current AI/data-governance demand, then the
// narrower governance and knowledge specialisms.
export const ASSESSMENT_MODELS: AssessmentModel[] = [
  SEMM_MODEL,
  PMO_MODEL,
  EXCELLENCE_MODEL,
  AI_READINESS_MODEL,
  DECISION_MODEL,
  KNOWLEDGE_MODEL,
];

// Fail fast at build/runtime if any model breaks structural rules
// (strict bilingual/weights/levels) or ids/slugs collide.
validateModels(ASSESSMENT_MODELS);

/** Commercial display order (slugs), applied whatever the model source. */
export const MODEL_DISPLAY_ORDER: string[] = ASSESSMENT_MODELS.map((m) => m.slug);

/** Sort models into commercial display order; unknown slugs keep their
 * relative order after the known ones. */
export function orderModels<T extends { slug: string }>(models: T[]): T[] {
  const rank = new Map(MODEL_DISPLAY_ORDER.map((slug, i) => [slug, i]));
  return models
    .map((m, i) => ({ m, i, r: rank.get(m.slug) ?? Number.MAX_SAFE_INTEGER }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.m);
}

export function getModel(slug: string): AssessmentModel | undefined {
  return ASSESSMENT_MODELS.find((m) => m.slug === slug);
}
