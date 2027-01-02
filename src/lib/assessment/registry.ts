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
export const ASSESSMENT_MODELS: AssessmentModel[] = [
  SEMM_MODEL,
  PMO_MODEL,
  DECISION_MODEL,
  EXCELLENCE_MODEL,
  KNOWLEDGE_MODEL,
  AI_READINESS_MODEL,
];

// Fail fast at build/runtime if any model breaks structural rules
// (strict bilingual/weights/levels) or ids/slugs collide.
validateModels(ASSESSMENT_MODELS);

export function getModel(slug: string): AssessmentModel | undefined {
  return ASSESSMENT_MODELS.find((m) => m.slug === slug);
}
