// Unified SHURU Assessment Center engine types.
// Adding a model = adding one data file under models/ + one registry entry.
// No engine, calculation or UI changes are required for new models.
export type Localized = { ar: string; en: string };

export interface AssessmentQuestion {
  question: Localized;
  recommendation: Localized;
}

export interface AssessmentDimension {
  /** Percentage weight; all dimension weights must sum to 100. */
  weight: number;
  name: Localized;
  short: Localized;
  icon: string;
  desc: Localized;
  questions: AssessmentQuestion[];
}

export interface AssessmentLevel {
  name: Localized;
  option: Localized;
  desc: Localized;
  result: Localized;
}

/** Where a served model came from; shown to users as a source tag. */
export type AssessmentSource = "cms" | "bundled" | "lkg" | "bundled-fallback";

export interface AssessmentModel {
  /** Provenance tag attached by the catalog layer (not part of content). */
  source?: AssessmentSource;
  /** Deterministic content fingerprint attached by the catalog layer. */
  contentHash?: string;
  /** Stable id, also used as the localStorage namespace. Never rename. */
  id: string;
  slug: string;
  /** Model version (semver). Bump on any question/weight change;
      stored answers are namespaced by id+version. */
  version: string;
  title: Localized;
  subtitle: Localized;
  description: Localized;
  dimensions: AssessmentDimension[];
  /** Defaults to DEFAULT_LEVELS when omitted. */
  levels?: AssessmentLevel[];
  estimatedMinutes: string;
  methodology: {
    /** What the model is based on, in plain language. */
    basis: Localized;
    /** Public references that informed the design. Inspiration only:
        no affiliation, endorsement, certification or benchmarking is claimed. */
    sources: string[];
    disclaimer: Localized;
  };
}

export const DEFAULT_LEVELS: AssessmentLevel[] = [
  {
    name: { ar: "ابتدائي", en: "Initial" },
    option: { ar: "غير مطبّقة", en: "Not established" },
    desc: {
      ar: "الممارسة غائبة أو تعتمد على جهود فردية غير منتظمة.",
      en: "The practice is absent or relies on inconsistent individual effort.",
    },
    result: {
      ar: "الممارسات تعتمد على الأفراد؛ الأولوية هي تأسيس الحد الأدنى من الضوابط.",
      en: "Practices rely on individuals; the priority is to establish basic controls.",
    },
  },
  {
    name: { ar: "ناشئ", en: "Emerging" },
    option: { ar: "مطبّقة جزئيًا", en: "Partially established" },
    desc: {
      ar: "توجد جهود متفرقة، دون توحيد أو اتساق عبر المنظمة.",
      en: "Some efforts exist, but adoption is fragmented and inconsistent.",
    },
    result: {
      ar: "توجد جهود أولية؛ حان الوقت لتوحيد الممارسات والمسؤوليات.",
      en: "Early practices exist; standardize processes and responsibilities.",
    },
  },
  {
    name: { ar: "منظّم", en: "Defined" },
    option: { ar: "مطبّقة بوضوح", en: "Defined and implemented" },
    desc: {
      ar: "الممارسة محددة وموثقة وتُستخدم على نطاق ملحوظ.",
      en: "The practice is defined, documented and applied to a meaningful extent.",
    },
    result: {
      ar: "الممارسات محددة؛ ركّز على توسيع التطبيق ورفع اتساقه.",
      en: "Practices are defined; expand adoption and improve consistency.",
    },
  },
  {
    name: { ar: "مُدار", en: "Managed" },
    option: { ar: "مُدارة ومقاسة", en: "Managed and measured" },
    desc: {
      ar: "الممارسة متسقة وتُتابع فعاليتها من خلال البيانات والمساءلة.",
      en: "The practice is consistent and its effectiveness is monitored using data and accountability.",
    },
    result: {
      ar: "توجد قدرة جيدة؛ ركّز على تحسين الأثر وإدارة الفجوات المتبقية.",
      en: "Capability is strong; improve impact and close remaining gaps.",
    },
  },
  {
    name: { ar: "متطوّر", en: "Optimized" },
    option: { ar: "مُحسّنة باستمرار", en: "Continuously optimized" },
    desc: {
      ar: "تُراجع الممارسة وتُحسّن بانتظام بناء على الأدلة والتعلم.",
      en: "The practice is regularly improved using evidence and learning.",
    },
    result: {
      ar: "الممارسات ناضجة وفق التقييم الذاتي؛ حافظ على التعلم والتحسين المستمر.",
      en: "Self-reported practices are mature; sustain learning and continuous improvement.",
    },
  },
];

export const STANDARD_DISCLAIMER: Localized = {
  ar: "تقييم ذاتي استرشادي أُعدّ لأغراض التوعية والتخطيط الأولي. ليس اعتمادًا ولا شهادة ولا مقارنة معيارية، ولم يُختبر سيكومتريًا أو يُعاير على عينة سوقية. تُحفظ الإجابات محليًا في متصفحك فقط ولا تُرسل إلى شروع.",
  en: "An indicative self-assessment for awareness and initial planning. It is not accreditation, certification or a benchmark, and has not undergone psychometric validation or market calibration. Answers are stored only in your browser and are not sent to SHURU.",
};

export function questionCount(model: AssessmentModel): number {
  return model.dimensions.reduce((s, d) => s + d.questions.length, 0);
}

export function resolveLevels(model: AssessmentModel): AssessmentLevel[] {
  return model.levels ?? DEFAULT_LEVELS;
}

function isNonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** Both languages must be present and non-empty; no silent cross-locale fallback. */
function requireLocalized(value: Localized | undefined, label: string, modelId: string): void {
  if (!value || !isNonEmpty(value.ar) || !isNonEmpty(value.en)) {
    throw new Error(`Model ${modelId}: incomplete bilingual ${label} (ar and en both required)`);
  }
}

/**
 * Strict structural validation. Throws on: malformed/empty id or slug,
 * missing version, any incomplete bilingual field, fewer than 2 levels,
 * non-positive or non-finite weights, weights not summing to 100 (tolerance 0.001, same as Strapi publish gate),
 * empty dimensions/questions, empty methodology basis/disclaimer/sources.
 */
export function validateModel(model: AssessmentModel): void {
  const id = model?.id;
  if (!isNonEmpty(id)) throw new Error("Model: id required");
  if (!isNonEmpty(model.slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(model.slug)) {
    throw new Error(`Model ${id}: slug must be lowercase kebab-case, got ${JSON.stringify(model.slug)}`);
  }
  if (!isNonEmpty(model.version)) throw new Error(`Model ${id}: version required`);
  if (!isNonEmpty(model.estimatedMinutes)) throw new Error(`Model ${id}: estimatedMinutes required`);
  requireLocalized(model.title, "title", id);
  requireLocalized(model.subtitle, "subtitle", id);
  requireLocalized(model.description, "description", id);

  const levels = resolveLevels(model);
  if (!Array.isArray(levels) || levels.length < 2) {
    throw new Error(`Model ${id}: at least 2 levels required, got ${levels?.length ?? 0}`);
  }
  levels.forEach((level, i) => {
    requireLocalized(level.name, `levels[${i}].name`, id);
    requireLocalized(level.option, `levels[${i}].option`, id);
    requireLocalized(level.desc, `levels[${i}].desc`, id);
    requireLocalized(level.result, `levels[${i}].result`, id);
  });

  if (!Array.isArray(model.dimensions) || model.dimensions.length === 0) {
    throw new Error(`Model ${id}: at least one dimension required`);
  }
  let totalWeight = 0;
  model.dimensions.forEach((d, i) => {
    if (!Number.isFinite(d.weight) || d.weight <= 0 || d.weight > 100) {
      throw new Error(`Model ${id}: dimensions[${i}].weight must be finite and in (0, 100], got ${d.weight}`);
    }
    totalWeight += d.weight;
    requireLocalized(d.name, `dimensions[${i}].name`, id);
    requireLocalized(d.short, `dimensions[${i}].short`, id);
    requireLocalized(d.desc, `dimensions[${i}].desc`, id);
    if (!isNonEmpty(d.icon)) throw new Error(`Model ${id}: dimensions[${i}].icon required`);
    if (!Array.isArray(d.questions) || d.questions.length === 0) {
      throw new Error(`Model ${id}: dimensions[${i}] has no questions`);
    }
    d.questions.forEach((q, j) => {
      requireLocalized(q.question, `dimensions[${i}].questions[${j}].question`, id);
      requireLocalized(q.recommendation, `dimensions[${i}].questions[${j}].recommendation`, id);
    });
  });
  if (Math.abs(totalWeight - 100) > 0.001) {
    throw new Error(`Model ${id}: dimension weights sum to ${totalWeight}, must be 100`);
  }

  if (!model.methodology) throw new Error(`Model ${id}: methodology required`);
  requireLocalized(model.methodology.basis, "methodology.basis", id);
  requireLocalized(model.methodology.disclaimer, "methodology.disclaimer", id);
  if (
    !Array.isArray(model.methodology.sources) ||
    model.methodology.sources.length === 0 ||
    model.methodology.sources.some((src) => !isNonEmpty(src))
  ) {
    throw new Error(`Model ${id}: methodology.sources must be non-empty strings`);
  }
}

/** Validate a whole catalog: every model valid, ids and slugs unique. */
export function validateModels(models: AssessmentModel[]): void {
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const model of models) {
    validateModel(model);
    if (ids.has(model.id)) throw new Error(`Duplicate assessment model id: ${model.id}`);
    if (slugs.has(model.slug)) throw new Error(`Duplicate assessment model slug: ${model.slug}`);
    ids.add(model.id);
    slugs.add(model.slug);
  }
}

/** Canonical JSON: object keys sorted recursively, arrays kept in order. */
export function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonicalStringify).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalStringify(v)}`).join(",")}}`;
}

/** FNV-1a 64-bit over UTF-8 bytes. Deterministic across server/browser. */
export function contentHashOf(value: unknown): string {
  const bytes = new TextEncoder().encode(canonicalStringify(value));
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (const byte of bytes) {
    hash ^= BigInt(byte);
    hash = (hash * prime) & mask;
  }
  return `fnv1a64:${hash.toString(16).padStart(16, "0")}`;
}

/**
 * Fingerprint of everything that affects how answers are interpreted or
 * scored (identity, version, copy, dimensions/weights/questions, resolved
 * levels, methodology). Provenance tags (source/contentHash) are excluded.
 */
export function modelContentHash(model: AssessmentModel): string {
  return contentHashOf({
    id: model.id,
    slug: model.slug,
    version: model.version,
    title: model.title,
    subtitle: model.subtitle,
    description: model.description,
    estimatedMinutes: model.estimatedMinutes,
    dimensions: model.dimensions,
    levels: resolveLevels(model),
    methodology: model.methodology,
  });
}

/** Return a copy tagged with its source and content fingerprint. */
export function tagModel(model: AssessmentModel, source: AssessmentSource): AssessmentModel {
  return { ...model, source, contentHash: modelContentHash(model) };
}
