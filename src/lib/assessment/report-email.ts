// Detailed assessment report e-mail (pure builders, no I/O).
// The server action recomputes the result from the authoritative model +
// the answers the user consented to send; client-supplied scores are
// never trusted. Identity: navy #141936, teal #3fa7a3, original logo asset.
import { formatNumber, formatPct, maturityIndex, type AssessmentResult, type Priority } from "./calc";
import { resolveLevels, type AssessmentModel } from "./types";

export type ReportLocale = "ar" | "en";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length >= 3 &&
    value.length <= 254 &&
    !/[\r\n]/.test(value) &&
    EMAIL_RE.test(value.trim())
  );
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface ReportEmail {
  subject: string;
  text: string;
  html: string;
}

export function buildReportEmail(args: {
  model: AssessmentModel;
  result: AssessmentResult;
  locale: ReportLocale;
  name?: string;
  siteUrl: string;
  date: Date;
}): ReportEmail {
  const { model, result, locale, name, date } = args;
  const ar = locale === "ar";
  const site = args.siteUrl.replace(/\/+$/, "");
  const t = (a: string, e: string) => (ar ? a : e);
  const txt = (o: { ar: string; en: string }) => (ar ? o.ar : o.en);
  const levels = resolveLevels(model);
  const levelIdx = maturityIndex(result.overall, levels.length);
  const level = levels[levelIdx];
  const dateStr = new Intl.DateTimeFormat(ar ? "ar-SA-u-ca-gregory" : "en-GB", {
    dateStyle: "long",
  }).format(date);
  const priorityName = (p: Priority) =>
    p === "high" ? t("عالية", "High") : p === "medium" ? t("متوسطة", "Medium") : t("استدامة", "Sustain");
  const dimsSorted = [...result.dimensions].sort((a, b) => a.pct - b.pct);
  const priorities = result.items.filter((x) => x.answer < levels.length).slice(0, 5);
  const bookUrl = `${site}/${locale}/request-info?source=assessment-email&model=${model.slug}&score=${Math.round(result.overall)}`;
  const servicesUrl = `${site}/${locale}/services`;
  const title = txt(model.title);
  const subject = t(
    `تقريرك المفصل: ${title} — ${formatPct(result.overall)}`,
    `Your detailed report: ${title} — ${formatPct(result.overall)}`,
  );

  const dimLines = dimsSorted.map(
    (s) =>
      `- ${txt(model.dimensions[s.index].name)}: ${formatPct(s.pct)} (${t("الفجوة", "gap")} ${formatNumber(s.gap)} ${t("نقطة مئوية", "pp")}، ${t("الأولوية", "priority")}: ${priorityName(s.priority)})`,
  );
  const priorityLines = priorities.length
    ? priorities.map(
        (x, i) =>
          `${i + 1}. [${txt(model.dimensions[x.dimensionIndex].name)}] ${txt(x.recommendation)}`,
      )
    : [t("لا أولويات عاجلة؛ حافظ على الممارسات وراجعها دوريًا.", "No urgent priorities; sustain and review practices periodically.")];
  const roadmapLines = result.roadmap.flatMap((phase) => [
    `${phase.days} ${t("يومًا", "days")}:`,
    ...(phase.items.length
      ? phase.items.map((x) => `  - ${txt(model.dimensions[x.dimensionIndex].short)}: ${txt(x.recommendation)}`)
      : [`  - ${t("لا إجراءات متبقية في هذه المرحلة.", "No remaining actions in this phase.")}`]),
  ]);

  const text = [
    name ? t(`مرحبًا ${name}،`, `Hello ${name},`) : t("مرحبًا،", "Hello,"),
    "",
    t(`إليك تقريرك المفصل من مركز شروع للتقييم المؤسسي: ${title}.`, `Here is your detailed report from the SHURU Institutional Assessment Center: ${title}.`),
    `${t("تاريخ التقييم", "Assessment date")}: ${dateStr} · ${t("إصدار النموذج", "Model version")}: ${model.version}`,
    "",
    `${t("درجة النضج الإجمالية", "Overall maturity score")}: ${formatPct(result.overall)} — ${t("المستوى", "Level")} ${levelIdx + 1}/${levels.length}: ${txt(level.name)}`,
    txt(level.result),
    ...(result.criticalCount > 0
      ? [`${t("فجوات تستحق الانتباه", "Gaps requiring attention")}: ${result.criticalCount} ${t("ممارسات في أدنى مستويات التطبيق.", "practices at the lowest implementation levels.")}`]
      : []),
    "",
    t("الأداء حسب الأبعاد (من الأقل نضجًا):", "Performance by dimension (lowest first):"),
    ...dimLines,
    "",
    t("أولويات التحسين المخصصة:", "Personalized improvement priorities:"),
    ...priorityLines,
    "",
    t("خارطة التحسين 30 / 60 / 90 يومًا:", "30 / 60 / 90-day improvement roadmap:"),
    ...roadmapLines,
    "",
    `${t("احجز جلسة تشخيصية", "Book a diagnostic session")}: ${bookUrl}`,
    `${t("اطلب خدماتنا", "Request our services")}: ${servicesUrl}`,
    "",
    `${t("المنهجية", "Methodology")}: ${txt(model.methodology.basis)}`,
    t(
      "تقييم ذاتي استرشادي لأغراض التوعية والتخطيط الأولي؛ ليس اعتمادًا ولا شهادة ولا مقارنة معيارية، ولم يُختبر سيكومتريًا أو يُعاير على عينة سوقية.",
      "An indicative self-assessment for awareness and initial planning; not accreditation, certification or a benchmark, and not psychometrically validated or market-calibrated.",
    ),
    "SHURU | شروع — shuru.sa",
  ].join("\n");

  const dimRows = dimsSorted
    .map(
      (s) => `<tr>
        <td style="padding:10px 12px;border-bottom:1px solid #dde4e7;">${escapeHtml(txt(model.dimensions[s.index].name))}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #dde4e7;font-weight:700;" dir="ltr">${formatPct(s.pct)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #dde4e7;" dir="ltr">${formatNumber(s.gap)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #dde4e7;">${escapeHtml(priorityName(s.priority))}</td>
      </tr>`,
    )
    .join("");
  const priorityItems = priorities.length
    ? priorities
        .map(
          (x, i) => `<li style="margin-bottom:10px;"><strong>${i + 1}. ${escapeHtml(txt(model.dimensions[x.dimensionIndex].name))}:</strong> ${escapeHtml(txt(x.recommendation))}</li>`,
        )
        .join("")
    : `<li>${escapeHtml(priorityLines[0])}</li>`;
  const roadmapHtml = result.roadmap
    .map(
      (phase) => `<h3 style="color:#141936;margin:18px 0 8px;">${phase.days} ${escapeHtml(t("يومًا", "days"))}</h3>
      <ul style="margin:0;padding-inline-start:20px;color:#3d4457;">${
        phase.items.length
          ? phase.items
              .map(
                (x) =>
                  `<li style="margin-bottom:6px;"><strong>${escapeHtml(txt(model.dimensions[x.dimensionIndex].short))}:</strong> ${escapeHtml(txt(x.recommendation))}</li>`,
              )
              .join("")
          : `<li>${escapeHtml(t("لا إجراءات متبقية في هذه المرحلة.", "No remaining actions in this phase."))}</li>`
      }</ul>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="${locale}" dir="${ar ? "rtl" : "ltr"}">
<body style="margin:0;background:#f5f7f8;font-family:Arial,'Segoe UI',Tahoma,sans-serif;color:#171c36;line-height:1.7;">
  <div style="max-width:640px;margin:0 auto;padding:24px 16px;">
    <div style="background:#141936;border-radius:16px;padding:28px;color:#ffffff;">
      <img src="${site}/shuru-logo.svg" alt="SHURU | شروع" width="150" style="display:block;background:#ffffff;border-radius:10px;padding:6px;" />
      <p style="color:#a2e1de;font-size:13px;font-weight:700;letter-spacing:.05em;margin:18px 0 6px;">${escapeHtml(t("شروع · مركز التقييم المؤسسي", "SHURU · Institutional Assessment Center"))}</p>
      <h1 style="margin:0;font-size:26px;line-height:1.4;">${escapeHtml(title)}</h1>
      <p style="color:#c2c8dd;margin:10px 0 0;">${escapeHtml(t("تاريخ التقييم", "Assessment date"))}: ${escapeHtml(dateStr)} · ${escapeHtml(t("إصدار النموذج", "Model version"))}: <span dir="ltr">${escapeHtml(model.version)}</span></p>
    </div>
    <div style="background:#ffffff;border:1px solid #dde4e7;border-radius:16px;padding:24px;margin-top:16px;">
      <p style="margin-top:0;">${escapeHtml(name ? t(`مرحبًا ${name}، إليك تقريرك المفصل.`, `Hello ${name}, here is your detailed report.`) : t("مرحبًا، إليك تقريرك المفصل.", "Hello, here is your detailed report."))}</p>
      <p style="font-size:34px;font-weight:800;color:#141936;margin:8px 0 0;" dir="ltr">${formatPct(result.overall)}</p>
      <p style="margin:2px 0 0;"><strong>${escapeHtml(t("المستوى", "Level"))} <span dir="ltr">${levelIdx + 1}/${levels.length}</span>: ${escapeHtml(txt(level.name))}</strong></p>
      <p style="color:#3d4457;">${escapeHtml(txt(level.result))}</p>
      ${result.criticalCount > 0 ? `<p style="background:#fff9f3;border:1px solid #ead7c4;border-radius:10px;padding:12px 14px;color:#734e2d;"><strong>${escapeHtml(t("فجوات تستحق الانتباه", "Gaps requiring attention"))}:</strong> <span dir="ltr">${result.criticalCount}</span> ${escapeHtml(t("ممارسات في أدنى مستويات التطبيق، حتى لو كانت الدرجة الإجمالية مرتفعة.", "practices at the lowest implementation levels, even if the overall score is high."))}</p>` : ""}
      <h2 style="color:#141936;margin:24px 0 10px;">${escapeHtml(t("الأداء حسب الأبعاد", "Performance by dimension"))}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:15px;">
        <thead><tr style="background:#f6f8f9;color:#626a7a;text-align:start;">
          <th style="padding:10px 12px;text-align:start;">${escapeHtml(t("البُعد", "Dimension"))}</th>
          <th style="padding:10px 12px;text-align:start;">${escapeHtml(t("الدرجة", "Score"))}</th>
          <th style="padding:10px 12px;text-align:start;">${escapeHtml(t("الفجوة (نقطة مئوية)", "Gap (pp)"))}</th>
          <th style="padding:10px 12px;text-align:start;">${escapeHtml(t("الأولوية", "Priority"))}</th>
        </tr></thead>
        <tbody>${dimRows}</tbody>
      </table>
      <h2 style="color:#141936;margin:24px 0 10px;">${escapeHtml(t("أولويات التحسين المخصصة", "Personalized improvement priorities"))}</h2>
      <ol style="margin:0;padding-inline-start:20px;color:#3d4457;list-style:none;">${priorityItems}</ol>
      <h2 style="color:#141936;margin:24px 0 4px;">${escapeHtml(t("خارطة التحسين 30 / 60 / 90 يومًا", "30 / 60 / 90-day improvement roadmap"))}</h2>
      ${roadmapHtml}
      <p style="margin:28px 0 0;">
        <a href="${bookUrl}" style="display:inline-block;background:#3fa7a3;color:#141936;font-weight:700;text-decoration:none;border-radius:10px;padding:13px 22px;">${escapeHtml(t("احجز جلسة تشخيصية", "Book a diagnostic session"))}</a>
        <a href="${servicesUrl}" style="display:inline-block;color:#141936;font-weight:700;text-decoration:none;border:1px solid #dde4e7;border-radius:10px;padding:13px 22px;margin-inline-start:8px;">${escapeHtml(t("اطلب خدماتنا", "Request our services"))}</a>
      </p>
    </div>
    <div style="color:#626a7a;font-size:13px;padding:18px 6px;">
      <p><strong>${escapeHtml(t("المنهجية:", "Methodology:"))}</strong> ${escapeHtml(txt(model.methodology.basis))}</p>
      <p>${escapeHtml(t("تقييم ذاتي استرشادي لأغراض التوعية والتخطيط الأولي؛ ليس اعتمادًا ولا شهادة ولا مقارنة معيارية، ولم يُختبر سيكومتريًا أو يُعاير على عينة سوقية.", "An indicative self-assessment for awareness and initial planning; not accreditation, certification or a benchmark, and not psychometrically validated or market-calibrated."))}</p>
      <p>SHURU | شروع · <a href="${site}" style="color:#1f7a76;">shuru.sa</a> · <a href="mailto:info@shuru.sa" style="color:#1f7a76;">info@shuru.sa</a></p>
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html };
}
