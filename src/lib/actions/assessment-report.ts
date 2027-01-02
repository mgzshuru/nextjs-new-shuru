"use server";

// Send the detailed assessment report by e-mail, after the result.
// No registration before starting: the assessment itself stays local;
// answers reach the server only when the user submits this form with
// explicit consent. The result is recomputed server-side from the
// authoritative model (CMS/bundled catalog) — client scores are ignored.
import fs from "fs";
import { createHash } from "crypto";
import path from "path";
import nodemailer from "nodemailer";
import { headers } from "next/headers";
import { evaluate, isComplete } from "@/lib/assessment/calc";
import { buildReportEmail, isValidEmail, type ReportLocale } from "@/lib/assessment/report-email";
import { buildReportPdf, reportPdfFilename } from "@/lib/assessment/report-pdf";
import { getAssessmentModel } from "@/lib/assessment/strapi";
import { resolveLevels } from "@/lib/assessment/types";
import { maturityIndex } from "@/lib/assessment/calc";
import { recordCompletion } from "@/lib/assessment/completion-registry";

export type AssessmentReportResult =
  | { success: true }
  | {
      success: false;
      error:
        | "invalid_email"
        | "consent_required"
        | "invalid_request"
        | "model_unavailable"
        | "incomplete_answers"
        | "rate_limited"
        | "smtp_unavailable"
        | "send_failed";
    };

// In-process rate limits (per instance): enough to stop form abuse /
// duplicate-click storms without a new dependency or store.
const HOUR = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

function rateLimited(key: string, limit: number, now: number): boolean {
  const recent = (hits.get(key) ?? []).filter((at) => now - at < HOUR);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((at) => now - at >= HOUR)) hits.delete(k);
  }
  return false;
}

// Idempotency lock: at most ONE e-mail per report request, however many
// times it is submitted (double-click, retry, remount, concurrent calls).
// Keyed by the client idempotency key AND by a content hash
// (e-mail + locale + model + answers), so a regenerated client key still
// dedupes. Concurrent duplicates await the in-flight send and return its
// result; successful sends are remembered for 24h. Failures are not
// cached, so a genuine retry after an error still works.
const DEDUP_TTL = 24 * 60 * 60 * 1000;
const inFlight = new Map<string, Promise<AssessmentReportResult>>();
const sentAt = new Map<string, number>();

export async function sendAssessmentReport(data: {
  email: string;
  name?: string;
  /** Required: consent to send the detailed report (with PDF) by e-mail. */
  consent: boolean;
  /** Client-generated idempotency key for this report request. */
  idempotencyKey?: string;
  locale: ReportLocale;
  modelSlug: string;
  answers: number[];
  /** Honeypot: real users leave this empty. */
  website?: string;
}): Promise<AssessmentReportResult> {
  // Bots that fill the honeypot get a quiet success and no e-mail.
  if (data.website) return { success: true };
  if (data.consent !== true) return { success: false, error: "consent_required" };
  if (!isValidEmail(data.email)) return { success: false, error: "invalid_email" };
  const email = data.email.trim().toLowerCase();
  const name =
    typeof data.name === "string" && !/[\r\n]/.test(data.name)
      ? data.name.trim().slice(0, 80) || undefined
      : undefined;
  if (data.locale !== "ar" && data.locale !== "en") {
    return { success: false, error: "invalid_request" };
  }
  if (typeof data.modelSlug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.modelSlug)) {
    return { success: false, error: "invalid_request" };
  }
  if (
    !Array.isArray(data.answers) ||
    data.answers.length === 0 ||
    data.answers.length > 200 ||
    !data.answers.every((v) => Number.isInteger(v))
  ) {
    return { success: false, error: "invalid_request" };
  }

  const contentKey =
    "content:" +
    createHash("sha256")
      .update([email, data.locale, data.modelSlug, data.answers.join(",")].join("|"))
      .digest("hex");
  const clientKey =
    typeof data.idempotencyKey === "string" && /^[A-Za-z0-9-]{8,128}$/.test(data.idempotencyKey)
      ? `client:${data.idempotencyKey}`
      : null;
  const keys = clientKey ? [clientKey, contentKey] : [contentKey];
  const nowMs = Date.now();
  for (const [k, at] of sentAt) if (nowMs - at >= DEDUP_TTL) sentAt.delete(k);
  if (keys.some((k) => sentAt.has(k))) return { success: true }; // already sent once
  const existing = keys.map((k) => inFlight.get(k)).find(Boolean);
  if (existing) return existing; // concurrent duplicate: same single send
  const promise = doSend(data, email, name, contentKey);
  for (const k of keys) inFlight.set(k, promise);
  try {
    const result = await promise;
    if (result.success) for (const k of keys) sentAt.set(k, Date.now());
    return result;
  } finally {
    for (const k of keys) if (inFlight.get(k) === promise) inFlight.delete(k);
  }
}

async function doSend(
  data: Parameters<typeof sendAssessmentReport>[0],
  email: string,
  name: string | undefined,
  contentKey: string,
): Promise<AssessmentReportResult> {
  const now = Date.now();
  const forwarded = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
  if (rateLimited(`email:${email}`, 3, now) || (forwarded && rateLimited(`ip:${forwarded}`, 10, now))) {
    return { success: false, error: "rate_limited" };
  }

  const model = await getAssessmentModel(data.modelSlug);
  if (!model) return { success: false, error: "model_unavailable" };
  const levelCount = resolveLevels(model).length;
  if (!isComplete(data.answers, model.dimensions, levelCount)) {
    return { success: false, error: "incomplete_answers" };
  }
  const result = evaluate(data.answers, model.dimensions, levelCount);

  // Same SMTP configuration pattern as the existing site actions
  // (consultation/contact/request-info).
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const smtpUser = process.env.SMTP_USERNAME || process.env.SMTP_USER || "";
  let smtpPass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS || "";
  if (smtpPass.startsWith('"') && smtpPass.endsWith('"')) smtpPass = smtpPass.slice(1, -1);
  if (!smtpHost || !smtpUser || !smtpPass) {
    console.error("Assessment report: SMTP is not configured");
    return { success: false, error: "smtp_unavailable" };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://shuru.sa";
  let pdf: Buffer;
  try {
    pdf = await buildReportPdf({
      model,
      result,
      locale: data.locale,
      name,
      date: new Date(),
    });
  } catch (error) {
    console.error("Assessment report PDF generation failed:", error);
    return { success: false, error: "send_failed" };
  }
  const logoPath = path.join(process.cwd(), "public", "shuru-symbol.png");
  const report = buildReportEmail({
    model,
    result,
    locale: data.locale,
    name,
    siteUrl,
    date: new Date(),
  });

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465 || process.env.SMTP_PORT === "465",
      auth: { user: smtpUser, pass: smtpPass },
      tls: { rejectUnauthorized: false },
    });
    await transporter.sendMail({
      // "from" must be the authenticated SMTP user (Hostinger rejects
      // spoofed senders); replies go to the SHURU inbox.
      from: `"SHURU | شروع" <${smtpUser}>`,
      to: email,
      replyTo: "info@shuru.sa",
      // Deterministic Message-ID for this exact report request.
      messageId: `<assessment-${contentKey.slice("content:".length, "content:".length + 32)}@shuru.sa>`,
      subject: report.subject,
      text: report.text,
      html: report.html,
      attachments: [
        {
          filename: reportPdfFilename(model, data.locale),
          content: pdf,
          contentType: "application/pdf",
        },
        // Inline logo (CID) so it renders without any external URL.
        ...(fs.existsSync(logoPath)
          ? [
              {
                filename: "shuru-symbol.png",
                path: logoPath,
                cid: "shuru-logo",
                contentType: "image/png",
                contentDisposition: "inline" as const,
              },
            ]
          : []),
      ],
    });
    // Private register: identity record (user submitted the form).
    await recordCompletion({
      modelSlug: model.slug,
      modelTitle: data.locale === "ar" ? model.title.ar : model.title.en,
      locale: data.locale,
      score: Math.round(result.overall * 10) / 10,
      level: maturityIndex(result.overall, levelCount) + 1,
      dimensionScores: result.dimensions.map((d, i) => ({
        dimension: data.locale === "ar" ? model.dimensions[i].short.ar : model.dimensions[i].short.en,
        score: Math.round(d.pct * 10) / 10,
      })),
      name: name || undefined,
      email,
      reportRequested: true,
      source: "report-email",
    });
    return { success: true };
  } catch (error) {
    console.error("Assessment report send failed:", error);
    return { success: false, error: "send_failed" };
  }
}
