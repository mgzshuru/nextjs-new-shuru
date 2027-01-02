"use server";

// Record a completed assessment in the private register when the result
// is shown. Anonymous: no name/e-mail/answers identity — model, score,
// level, locale and time only. Score is recomputed server-side.
import { headers } from "next/headers";
import { evaluate, isComplete, maturityIndex } from "@/lib/assessment/calc";
import { getAssessmentModel } from "@/lib/assessment/strapi";
import { resolveLevels } from "@/lib/assessment/types";
import { recordCompletion } from "@/lib/assessment/completion-registry";

const HOUR = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

export async function recordAssessmentCompletion(data: {
  slug: string;
  locale: "ar" | "en";
  answers: (number | null)[];
}): Promise<{ success: boolean }> {
  try {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((at) => now - at < HOUR);
    if (recent.length >= 20) return { success: false };
    recent.push(now);
    hits.set(ip, recent);

    const model = await getAssessmentModel(data.slug).catch(() => null);
    if (!model) return { success: false };
    const dims = model.dimensions;
    const levels = resolveLevels(model);
    if (!isComplete(data.answers, dims, levels.length)) return { success: false };
    const result = evaluate(data.answers as number[], dims, levels.length);
    const ar = data.locale === "ar";
    const ok = await recordCompletion({
      modelSlug: model.slug,
      modelTitle: ar ? model.title.ar : model.title.en,
      locale: data.locale,
      score: Math.round(result.overall * 10) / 10,
      level: maturityIndex(result.overall, levels.length) + 1,
      levelName: ar ? levels[maturityIndex(result.overall, levels.length)].name.ar : levels[maturityIndex(result.overall, levels.length)].name.en,
      dimensionScores: result.dimensions.map((d, i) => ({
        dimension: ar ? dims[i].short.ar : dims[i].short.en,
        score: Math.round(d.pct * 10) / 10,
      })),
      source: "result",
    });
    return { success: ok };
  } catch {
    return { success: false };
  }
}
