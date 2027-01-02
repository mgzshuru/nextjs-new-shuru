// Private assessment-completion register (server-only).
// Every completed assessment is recorded in Strapi so SHURU can see who
// completed one. Anonymous by default: identity (name/e-mail) is stored
// only when the user submits the report-by-e-mail form. Reading the
// register requires ASSESSMENT_REGISTRY_KEY (see admin page).
//
// Strapi Draft & Publish: a plain POST creates a DRAFT and a plain GET
// returns only PUBLISHED entries, so records never showed in the register.
// Create as published, and list drafts + published merged (so records
// created before this fix, still drafts, also appear).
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

export async function recordCompletion(rec: CompletionRecord): Promise<boolean> {
  const post = (suffix: string) =>
    fetch(`${getStrapiBaseUrl()}/api/assessment-completions${suffix}`, {
      method: "POST",
      headers: { ...getStrapiWriteHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ data: rec }),
      cache: "no-store",
    });
  try {
    const published = await post("?status=published");
    if (published.ok) return true;
    // Fall back for content types without Draft & Publish.
    const plain = await post("");
    return plain.ok;
  } catch {
    return false; // register must never break the assessment/result/e-mail
  }
}

export async function listCompletions(limit = 500): Promise<Array<Record<string, unknown>>> {
  const fetchStatus = async (status: string) => {
    const res = await fetch(
      `${getStrapiBaseUrl()}/api/assessment-completions?status=${status}&sort=createdAt:desc&pagination[pageSize]=${limit}`,
      { headers: { ...getStrapiWriteHeaders() }, cache: "no-store" },
    );
    if (!res.ok) throw new Error(`Strapi ${res.status}`);
    const json = await res.json();
    return Array.isArray(json?.data) ? (json.data as Array<Record<string, unknown>>) : [];
  };
  const results = await Promise.allSettled([fetchStatus("draft"), fetchStatus("published")]);
  const rows: Array<Record<string, unknown>> = [];
  const seen = new Set<string>();
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const row of result.value) {
      const key = String(row.documentId ?? row.id ?? JSON.stringify(row));
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push(row);
    }
  }
  if (!rows.length && results.every((r) => r.status === "rejected")) {
    throw (results[0] as PromiseRejectedResult).reason;
  }
  rows.sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));
  return rows.slice(0, limit);
}

export function registryKeyValid(provided: string | null | undefined): boolean {
  const expected = process.env.ASSESSMENT_REGISTRY_KEY || "";
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
