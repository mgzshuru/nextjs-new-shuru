// Private assessment-completion register (server-only).
// Every completed assessment is recorded in Strapi so SHURU can see who
// completed one. Anonymous by default: identity (name/e-mail) is stored
// only when the user submits the report-by-e-mail form. Reading the
// register requires ASSESSMENT_REGISTRY_KEY (see admin page).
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
  contactConsent?: boolean;
  source?: string;
}

export async function recordCompletion(rec: CompletionRecord): Promise<boolean> {
  try {
    const res = await fetch(`${getStrapiBaseUrl()}/api/assessment-completions`, {
      method: "POST",
      headers: { ...getStrapiWriteHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ data: rec }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false; // register must never break the assessment/result/e-mail
  }
}

export async function listCompletions(limit = 500): Promise<Array<Record<string, unknown>>> {
  const res = await fetch(
    `${getStrapiBaseUrl()}/api/assessment-completions?sort=createdAt:desc&pagination[pageSize]=${limit}`,
    { headers: { ...getStrapiWriteHeaders() }, cache: "no-store" },
  );
  if (!res.ok) throw new Error(`Strapi ${res.status}`);
  const json = await res.json();
  return Array.isArray(json?.data) ? (json.data as Array<Record<string, unknown>>) : [];
}

export function registryKeyValid(provided: string | null | undefined): boolean {
  const expected = process.env.ASSESSMENT_REGISTRY_KEY || "";
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
