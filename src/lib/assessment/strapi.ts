// No-code model source: published Assessment Models from Strapi.
//
// P0 fallback semantics — a disabled model must never be resurrected:
//  * NEXT_PUBLIC_STRAPI_URL unset/empty  -> CMS is NOT configured. Serve the
//    bundled registry only, tagged source="bundled". There is deliberately
//    NO default production CMS URL.
//  * CMS configured and reachable (HTTP ok + data array, even if empty) ->
//    CMS is authoritative. An empty list is intentional: serve zero models,
//    never the bundled ones. A slug with no active version is a tombstone (hidden);
//    a retired old version never hides a newer active version, and the
//    highest active bilingual version wins regardless of API order. Structurally invalid entries are skipped and are
//    NOT replaced by a bundled model with the same slug.
//  * CMS configured but down / malformed -> serve the Last Known Good (LKG)
//    catalog (in-process snapshot of the last successful CMS response, or a
//    persisted snapshot file via ASSESSMENT_LKG_FILE) with its fingerprint
//    and fetch date, still honouring its tombstones. Only if no LKG exists
//    serve the bundled registry, tagged "bundled-fallback", with a warning.
import { ASSESSMENT_MODELS, orderModels } from "./registry";
import {
  STANDARD_DISCLAIMER,
  contentHashOf,
  modelContentHash,
  tagModel,
  validateModel,
  validateModels,
  type AssessmentModel,
  type AssessmentSource,
  type Localized,
} from "./types";

type AnyRecord = Record<string, unknown>;

export interface AssessmentCatalog {
  models: AssessmentModel[];
  source: AssessmentSource;
  /** Slugs explicitly disabled (active=false) by the authoritative source. */
  disabledSlugs: string[];
  /** Slugs present in CMS but skipped as structurally invalid. */
  invalidSlugs: string[];
  /** Fingerprint of models + tombstones actually served. */
  hash: string;
  /** ISO date of the CMS response this catalog came from, when known. */
  fetchedAt?: string;
  /** User-visible warning (fallback / invalid entries), when applicable. */
  notice?: Localized;
}

interface LkgSnapshot {
  models: AssessmentModel[];
  disabledSlugs: string[];
  hash: string;
  fetchedAt: string;
}

let lastKnownGood: LkgSnapshot | null = null;

/** Test/ops hook: forget the in-process LKG snapshot. */
export function resetAssessmentLkgCache(): void {
  lastKnownGood = null;
}

function catalogHash(models: AssessmentModel[], disabledSlugs: string[]): string {
  return contentHashOf({
    models: models.map((m) => ({ slug: m.slug, hash: modelContentHash(m) })),
    disabledSlugs: [...disabledSlugs].sort(),
  });
}

function bundledCatalog(source: "bundled" | "bundled-fallback", notice?: Localized): AssessmentCatalog {
  const models = orderModels(ASSESSMENT_MODELS.map((m) => tagModel(m, source)));
  return {
    models,
    source,
    disabledSlugs: [],
    invalidSlugs: [],
    hash: catalogHash(models, []),
    notice,
  };
}

/** Configured CMS base URL, or null when CMS is not configured at all. */
function strapiBase(): string | null {
  const raw = process.env.NEXT_PUBLIC_STRAPI_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/+$/, "");
}

async function fetchLocale(base: string, locale: "ar" | "en"): Promise<AnyRecord[]> {
  // No active=true filter: tombstones (active=false) must be visible so a
  // disabled model is hidden instead of falling back to the bundled copy.
  const url =
    `${base}/api/assessment-models` +
    `?locale=${locale}&status=published&pagination[pageSize]=50` +
    `&populate[dimensions][populate]=questions&populate[levels]=true`;
  const res = await fetch(url, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(5000),
  } as RequestInit);
  if (!res.ok) throw new Error(`Strapi ${res.status}`);
  const json = (await res.json()) as { data?: unknown };
  if (!Array.isArray(json.data)) {
    throw new Error("Strapi response malformed: data is not an array");
  }
  return json.data as AnyRecord[];
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Bilingual pair with NO silent cross-locale fallback: if either side is
 * missing/empty the model is invalid and validateModel will reject it.
 */
function pair(ar: AnyRecord | undefined, en: AnyRecord | undefined, key: string): Localized {
  return { ar: text(ar?.[key]), en: text(en?.[key]) };
}

function asRecords(value: unknown): AnyRecord[] {
  return Array.isArray(value) ? (value as AnyRecord[]) : [];
}

/** Sort components by their configured `order` (stable; missing = last). */
function byOrder(records: AnyRecord[]): AnyRecord[] {
  return records
    .map((r, i) => ({ r, i, o: typeof r.order === "number" ? r.order : Number.MAX_SAFE_INTEGER }))
    .sort((a, b) => a.o - b.o || a.i - b.i)
    .map((x) => x.r);
}

/** Numeric semver-ish compare: "2.0.0" > "1.10" > "1.9"; invalid = lowest. */
function compareVersion(a: string, b: string): number {
  const pa = a.split(".").map((n) => Number.parseInt(n, 10));
  const pb = b.split(".").map((n) => Number.parseInt(n, 10));
  if (pa.some(Number.isNaN) || pb.some(Number.isNaN)) return a.localeCompare(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

function mapModel(ar: AnyRecord, en: AnyRecord | undefined): AssessmentModel {
  const dims = byOrder(asRecords(ar.dimensions));
  const dimsEn = byOrder(asRecords(en?.dimensions));
  if (dims.length !== dimsEn.length) {
    throw new Error(`Model ${String(ar.slug)}: ar/en dimension count mismatch`);
  }
  const levelsAr = byOrder(asRecords(ar.levels));
  const levelsEn = byOrder(asRecords(en?.levels));
  if (levelsAr.length !== levelsEn.length) {
    throw new Error(`Model ${String(ar.slug)}: ar/en level count mismatch`);
  }
  const levels = levelsAr.map((l, i) => ({
    name: pair(l, levelsEn[i], "name"),
    option: pair(l, levelsEn[i], "optionLabel"),
    desc: pair(l, levelsEn[i], "description"),
    result: pair(l, levelsEn[i], "result"),
  }));
  const hasDisclaimer = Boolean(text(ar.disclaimer) || text(en?.disclaimer));
  return {
    id: String(ar.slug ?? ""),
    slug: String(ar.slug ?? ""),
    // No invented defaults for identity fields: validateModel rejects blanks.
    version: text(ar.version),
    title: pair(ar, en, "title"),
    subtitle: pair(ar, en, "subtitle"),
    description: pair(ar, en, "description"),
    estimatedMinutes: text(ar.estimatedMinutes),
    dimensions: dims.map((d, i) => {
      const questions = byOrder(asRecords(d.questions));
      const questionsEn = byOrder(asRecords(dimsEn[i]?.questions));
      if (questions.length !== questionsEn.length) {
        throw new Error(`Model ${String(ar.slug)}: ar/en question count mismatch`);
      }
      return {
        weight: typeof d.weight === "number" ? d.weight : Number.NaN,
        name: pair(d, dimsEn[i], "name"),
        short: pair(d, dimsEn[i], "shortName"),
        icon: text(d.icon),
        desc: pair(d, dimsEn[i], "description"),
        questions: questions.map((q, j) => ({
          question: pair(q, questionsEn[j], "question"),
          recommendation: pair(q, questionsEn[j], "recommendation"),
        })),
      };
    }),
    // Any configured level count (>= 2 per validateModel); omitted = defaults.
    levels: levels.length > 0 ? levels : undefined,
    methodology: {
      basis: pair(ar, en, "methodologyBasis"),
      sources: text(ar.methodologySources)
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      // Explicit standard disclaimer only when CMS provides none at all;
      // a half-translated disclaimer is invalid, not silently completed.
      disclaimer: hasDisclaimer ? pair(ar, en, "disclaimer") : STANDARD_DISCLAIMER,
    },
  };
}

/** Build the authoritative catalog from a successful CMS response.
 *
 * Version selection (P0 fixes): entries are grouped by slug. A slug is a
 * tombstone ONLY when no active published version exists in either locale;
 * a retired old version (active=false) never hides a newer active one.
 * Among active versions present in BOTH locales, the highest version wins
 * deterministically, regardless of API ordering. If active versions exist
 * but none is complete in both locales, the slug is invalid (never silently
 * downgraded to an older/retired version or the bundled copy).
 */
function catalogFromCms(arList: AnyRecord[], enList: AnyRecord[], fetchedAt: string): AssessmentCatalog {
  const slugs = new Set<string>();
  for (const e of [...arList, ...enList]) {
    if (typeof e.slug === "string" && e.slug) slugs.add(e.slug);
  }
  const disabledSlugs: string[] = [];
  const invalidSlugs: string[] = [];
  const models: AssessmentModel[] = [];
  for (const slug of [...slugs].sort()) {
    const arEntries = arList.filter((e) => e.slug === slug);
    const enEntries = enList.filter((e) => e.slug === slug);
    const arActive = arEntries.filter((e) => e.active !== false);
    const enActive = enEntries.filter((e) => e.active !== false);
    if (arActive.length === 0 && enActive.length === 0) {
      disabledSlugs.push(slug); // every published version retired/disabled
      continue;
    }
    // Candidate versions complete in both locales; highest version wins.
    const enByVersion = new Map(enActive.map((e) => [text(e.version), e]));
    const candidates = arActive
      .filter((e) => enByVersion.has(text(e.version)))
      .sort((a, b) => compareVersion(text(b.version), text(a.version)));
    if (candidates.length === 0) {
      invalidSlugs.push(slug);
      continue;
    }
    const ar = candidates[0];
    try {
      const model = mapModel(ar, enByVersion.get(text(ar.version)));
      validateModel(model);
      models.push(tagModel(model, "cms"));
    } catch {
      invalidSlugs.push(slug);
    }
  }
  const ordered = orderModels(models);
  models.length = 0;
  models.push(...ordered);
  const hash = catalogHash(models, disabledSlugs);
  lastKnownGood = {
    models: models.map((m) => ({ ...m, source: "lkg" as const })),
    disabledSlugs,
    hash,
    fetchedAt,
  };
  return {
    models,
    source: "cms",
    disabledSlugs,
    invalidSlugs,
    hash,
    fetchedAt,
    notice:
      invalidSlugs.length > 0
        ? {
            ar: "بعض نماذج التقييم غير متاحة حاليًا لعدم اكتمال بياناتها في نظام المحتوى.",
            en: "Some assessment models are unavailable because their CMS data is incomplete.",
          }
        : undefined,
  };
}

/**
 * Optional persisted LKG snapshot (JSON: {fetchedAt, hash, disabledSlugs,
 * models}) so a cold start during a CMS outage still honours tombstones.
 * The stored fingerprint must match the recomputed one, and every model
 * must pass strict validation, or the snapshot is ignored.
 */
async function loadPersistedLkg(): Promise<LkgSnapshot | null> {
  const path = process.env.ASSESSMENT_LKG_FILE?.trim();
  if (!path) return null;
  try {
    const { readFile } = await import("node:fs/promises");
    const parsed = JSON.parse(await readFile(path, "utf8")) as Partial<LkgSnapshot>;
    if (!Array.isArray(parsed.models) || !Array.isArray(parsed.disabledSlugs)) return null;
    if (typeof parsed.fetchedAt !== "string" || typeof parsed.hash !== "string") return null;
    validateModels(parsed.models);
    const disabledSlugs = parsed.disabledSlugs.filter(
      (s): s is string => typeof s === "string",
    );
    const models = parsed.models
      .filter((m) => !disabledSlugs.includes(m.slug))
      .map((m) => tagModel(m, "lkg"));
    if (catalogHash(models, disabledSlugs) !== parsed.hash) return null;
    return { models, disabledSlugs, hash: parsed.hash, fetchedAt: parsed.fetchedAt };
  } catch {
    return null;
  }
}

export async function getAssessmentCatalog(): Promise<AssessmentCatalog> {
  const base = strapiBase();
  if (base === null) {
    // CMS not configured: bundled models only, tagged as such. No implicit
    // production CMS is ever contacted.
    return bundledCatalog("bundled");
  }
  try {
    const [arList, enList] = await Promise.all([
      fetchLocale(base, "ar"),
      fetchLocale(base, "en"),
    ]);
    // Reachable CMS is authoritative, including an intentionally empty list.
    return catalogFromCms(arList, enList, new Date().toISOString());
  } catch {
    const lkg = lastKnownGood ?? (await loadPersistedLkg());
    if (lkg) {
      return {
        models: orderModels(lkg.models.filter((m) => !lkg.disabledSlugs.includes(m.slug))),
        source: "lkg",
        disabledSlugs: lkg.disabledSlugs,
        invalidSlugs: [],
        hash: lkg.hash,
        fetchedAt: lkg.fetchedAt,
        notice: {
          ar: `تعذّر الوصول إلى نظام المحتوى؛ تُعرض آخر نسخة معروفة بتاريخ ${lkg.fetchedAt.slice(0, 10)}.`,
          en: `Content system unreachable; showing the last known version from ${lkg.fetchedAt.slice(0, 10)}.`,
        },
      };
    }
    return bundledCatalog("bundled-fallback", {
      ar: "تعذّر الوصول إلى نظام المحتوى ولا توجد نسخة محفوظة؛ تُعرض النماذج المدمجة مؤقتًا.",
      en: "Content system unreachable and no saved copy exists; bundled models are shown temporarily.",
    });
  }
}

export async function getAssessmentModels(): Promise<AssessmentModel[]> {
  return (await getAssessmentCatalog()).models;
}

export async function getAssessmentModel(
  slug: string,
): Promise<AssessmentModel | undefined> {
  const catalog = await getAssessmentCatalog();
  if (catalog.disabledSlugs.includes(slug)) return undefined;
  return catalog.models.find((m) => m.slug === slug);
}
