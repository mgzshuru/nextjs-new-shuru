// Private assessment-completion register (server-only).
// Every completed assessment is recorded in Strapi so SHURU can see who
// completed one. Anonymous by default: identity (name/e-mail) is stored
// only when the user submits the report-by-e-mail form. Reading the
// register requires ASSESSMENT_REGISTRY_KEY (see admin page).
//
// Root causes of the empty register (diagnosed live 2027-01-02):
// 1. The Strapi schema (assessment-completion) has NO level, levelName,
//    dimensionScores, reportRequested or source columns, and Strapi
//    rejects unknown keys with a 400 validation error. Those fields are
//    now mapped onto the columns that exist (band, percentage,
//    completedAt) and preserved inside the `answers` JSON.
// 2. Draft & Publish is disabled for this collection, so the previous
//    ?status=published handling was a red herring.
// 3. Live Strapi has no API tokens, so a configured STRAPI_*_API_TOKEN
//    cannot authenticate and writes were forbidden. The Public role now
//    grants `create` only for this collection (find stays forbidden, so
//    the register is write-only from outside). We try the configured
//    token first and fall back to an unauthenticated write on 401/403,
//    so creating a real token later keeps working. Reading the register
//    still requires a token with find access (or the Strapi admin).
import { timingSafeEqual } from "crypto";
import { getStrapiBaseUrl, getStrapiWriteHeaders } from "@/lib/strapi";

export interface CompletionRecord {
  modelSlug: string;
  modelTitle?: string;
  locale?: string;
  score?: number;
  level?: number;
  levelName?: string;
  dimensionScores?: unknown;
  answers?: unknown;
  name?: string;
  email?: string;
  reportRequested?: boolean;
  source?: string;
}

function toStrapiData(rec: CompletionRecord) {
  return {
    modelSlug: rec.modelSlug,
    modelTitle: rec.modelTitle,
    locale: rec.locale,
    score: rec.score,
    percentage: rec.score,
    band: rec.levelName,
    answers: {
      answers: rec.answers ?? null,
      dimensionScores: rec.dimensionScores ?? null,
      level: rec.level ?? null,
      levelName: rec.levelName ?? null,
      reportRequested: rec.reportRequested ?? false,
      source: rec.source ?? null,
    },
    name: rec.name,
    email: rec.email,
    completedAt: new Date().toISOString(),
  };
}

export async function recordCompletion(rec: CompletionRecord): Promise<boolean> {
  const url = `${getStrapiBaseUrl()}/api/assessment-completions`;
  const body = JSON.stringify({ data: toStrapiData(rec) });
  const post = (headers: Record<string, string>) =>
    fetch(url, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body,
      cache: "no-store",
    });
  try {
    const headers = getStrapiWriteHeaders() as Record<string, string>;
    let res = await post(headers);
    if ((res.status === 401 || res.status === 403) && headers.Authorization) {
      const { Authorization: _ignored, ...anonymous } = headers;
      res = await post(anonymous);
    }
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(
        `[assessment] completion registry write failed: ${res.status} ${detail.slice(0, 500)}`,
      );
    }
    return res.ok;
  } catch (error) {
    console.error("[assessment] completion registry write error:", error);
    return false; // register must never break the assessment/result/e-mail
  }
}

function fromStrapiRow(row: Record<string, unknown>): Record<string, unknown> {
  const stored =
    row.answers && typeof row.answers === "object"
      ? (row.answers as Record<string, unknown>)
      : {};
  const hasNested = "answers" in stored || "dimensionScores" in stored;
  return {
    ...row,
    level: stored.level ?? null,
    levelName: row.band ?? stored.levelName ?? null,
    dimensionScores: stored.dimensionScores ?? null,
    answers: hasNested ? (stored.answers ?? null) : row.answers,
    reportRequested: stored.reportRequested ?? false,
    source: stored.source ?? null,
  };
}

export async function listCompletions(
  limit = 500,
): Promise<Array<Record<string, unknown>>> {
  const res = await fetch(
    `${getStrapiBaseUrl()}/api/assessment-completions?sort=createdAt:desc&pagination[pageSize]=${limit}`,
    { headers: { ...getStrapiWriteHeaders() }, cache: "no-store" },
  );
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Strapi ${res.status} ${detail.slice(0, 300)}`);
  }
  const json = await res.json();
  const rows = Array.isArray(json?.data)
    ? (json.data as Array<Record<string, unknown>>)
    : [];
  return rows.map(fromStrapiRow);
}

export function registryKeyValid(provided: string | null | undefined): boolean {
  const expected = process.env.ASSESSMENT_REGISTRY_KEY;
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
