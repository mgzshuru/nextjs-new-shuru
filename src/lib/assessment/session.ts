// Browser-session identity for assessment answers.
//
// A session is bound to slug + version + content hash. If the model content
// changes (even without a version bump), the hash differs and previously
// stored answers must NOT be reinterpreted against the new questions: the
// engine archives the stale payload untouched and starts fresh with a notice.
import { modelContentHash, questionCount, resolveLevels, type AssessmentModel } from "./types";
import type { Answer } from "./calc";

export interface StoredSession {
  slug: string;
  version: string;
  hash: string;
  answers: Answer[];
  step: number;
  savedAt: string;
}

export function sessionKey(model: AssessmentModel): string {
  return `shuru-assessment-${model.slug}-${model.version}-${modelContentHash(model)}`;
}

/** Prefix covering every session/archive key ever written for this model. */
export function sessionPrefix(model: AssessmentModel): string {
  return `shuru-assessment-${model.slug}-`;
}

/** Legacy pre-hash key shape (id + version), still scanned for archiving. */
export function legacySessionPrefix(model: AssessmentModel): string {
  return `shuru-assessment-${model.id}-`;
}

export function archiveKey(model: AssessmentModel, originalKey: string, now = new Date()): string {
  return `${sessionPrefix(model)}archive-${now.toISOString()}-${originalKey}`;
}

export function isArchiveKey(model: AssessmentModel, key: string): boolean {
  return key.startsWith(`${sessionPrefix(model)}archive-`);
}

export function serializeSession(
  model: AssessmentModel,
  answers: Answer[],
  step: number,
  now = new Date(),
): string {
  const payload: StoredSession = {
    slug: model.slug,
    version: model.version,
    hash: modelContentHash(model),
    answers,
    step,
    savedAt: now.toISOString(),
  };
  return JSON.stringify(payload);
}

export type SessionParse =
  | { status: "ok"; answers: Answer[]; step: number }
  | { status: "mismatch" | "invalid" };

/**
 * Parse a stored payload for THIS exact model revision. Anything whose
 * slug/version/hash does not match, or whose answers do not fit the current
 * question/level counts, is rejected instead of being reinterpreted.
 */
export function parseSession(raw: string | null, model: AssessmentModel): SessionParse {
  if (!raw) return { status: "invalid" };
  let saved: unknown;
  try {
    saved = JSON.parse(raw);
  } catch {
    return { status: "invalid" };
  }
  if (!saved || typeof saved !== "object") return { status: "invalid" };
  const s = saved as Partial<StoredSession>;
  if (s.slug !== model.slug || s.version !== model.version || s.hash !== modelContentHash(model)) {
    return { status: "mismatch" };
  }
  const total = questionCount(model);
  const levelCount = resolveLevels(model).length;
  if (!Array.isArray(s.answers) || s.answers.length !== total) return { status: "mismatch" };
  const answers: Answer[] = s.answers.map((v) =>
    Number.isInteger(v) && (v as number) >= 1 && (v as number) <= levelCount
      ? (v as number)
      : null,
  );
  const step =
    Number.isInteger(s.step) && (s.step as number) >= 0 && (s.step as number) < total
      ? (s.step as number)
      : 0;
  return { status: "ok", answers, step };
}
