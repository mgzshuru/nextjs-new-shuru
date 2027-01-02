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
    t("تجد نسخة PDF من هذا التقرير مرفقة بهذا البريد.", "A PDF copy of this report is attached to this e-mail."),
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
        <td style="padding:11px 14px;border-bottom:1px solid #dde4e7;font-weight:700;color:#141936;">${escapeHtml(txt(model.dimensions[s.index].name))}</td>
        <td align="center" style="padding:11px 14px;border-bottom:1px solid #dde4e7;font-weight:800;color:#1f7a76;" dir="ltr">${formatPct(s.pct)}</td>
        <td align="center" style="padding:11px 14px;border-bottom:1px solid #dde4e7;" dir="ltr">${formatNumber(s.gap)}</td>
        <td align="center" style="padding:11px 14px;border-bottom:1px solid #dde4e7;">${escapeHtml(priorityName(s.priority))}</td>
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

  // Table-based layout for e-mail clients. Direction is explicit on
  // html/body/every table: RTL for Arabic pages, LTR for English.
  // The logo is an inline CID attachment (see the server action), never
  // an external URL, so it cannot render as a broken-image placeholder.
  const dir = ar ? "rtl" : "ltr";
  const alignStart = ar ? "right" : "left";
  const fontStack = ar
    ? "'Bahij TheSansArabic','Segoe UI',Tahoma,Arial,sans-serif"
    : "'Segoe UI',Arial,Helvetica,sans-serif";
  const html = `<!doctype html>
<html lang="${locale}" dir="${dir}" xmlns="http://www.w3.org/1999/xhtml">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>${escapeHtml(subject)}</title></head>
<body dir="${dir}" style="margin:0;padding:0;background:#eef2f3;font-family:${fontStack};color:#171c36;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(t("تقريرك المفصل مرفق بصيغة PDF", "Your detailed report is attached as a PDF"))} · ${formatPct(result.overall)}</div>
<table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f3;">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" dir="${dir}" width="640" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;">
  <tr><td style="background:#141936;border-radius:18px 18px 0 0;padding:30px 34px;">
    <table role="presentation" dir="${dir}" cellpadding="0" cellspacing="0"><tr>
      <td style="vertical-align:middle;"><img src="cid:shuru-symbol" alt="SHURU | شروع" width="52" height="76" style="display:block;border:0;" /></td>
      <td style="vertical-align:middle;padding-inline-start:14px;color:#ffffff;">
        <div dir="rtl" style="font-size:26px;font-weight:800;line-height:1.15;text-align:${alignStart};">شروع</div>
        <div dir="ltr" style="font-size:17px;font-weight:800;letter-spacing:.14em;line-height:1.2;text-align:${alignStart};">SHURU</div>
      </td>
    </tr></table>
    <p style="color:#a2e1de;font-size:13px;font-weight:700;margin:22px 0 6px;text-align:${alignStart};">${escapeHtml(t("شروع · مركز التقييم المؤسسي", "SHURU · Institutional Assessment Center"))}</p>
    <h1 style="margin:0;color:#ffffff;font-size:27px;line-height:1.45;text-align:${alignStart};">${escapeHtml(title)}</h1>
    <p style="color:#c2c8dd;font-size:14px;margin:10px 0 0;text-align:${alignStart};">${escapeHtml(t("تاريخ التقييم", "Assessment date"))}: ${escapeHtml(dateStr)} · ${escapeHtml(t("إصدار النموذج", "Model version"))}: <span dir="ltr">${escapeHtml(model.version)}</span></p>
  </td></tr>
  <tr><td style="background:#3fa7a3;height:6px;font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr><td dir="${dir}" style="background:#ffffff;padding:30px 34px;text-align:${alignStart};line-height:1.8;">
    <p style="margin:0 0 6px;font-size:16px;">${escapeHtml(name ? t(`مرحبًا ${name}،`, `Hello ${name},`) : t("مرحبًا،", "Hello,"))}</p>
    <p style="margin:0 0 18px;color:#3d4457;">${escapeHtml(t("إليك تقريرك المفصل. تجد نسخة PDF منه مرفقة بهذا البريد.", "Here is your detailed report. A PDF copy is attached to this e-mail."))}</p>
    <table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f8f9;border:1px solid #dde4e7;border-radius:14px;">
      <tr>
        <td style="padding:20px 24px;vertical-align:middle;width:170px;text-align:center;">
          <div dir="ltr" style="font-size:46px;font-weight:800;color:#141936;line-height:1.1;">${formatPct(result.overall)}</div>
          <div style="color:#626a7a;font-size:13px;">${escapeHtml(t("درجة النضج الإجمالية", "Overall maturity score"))}</div>
        </td>
        <td style="padding:20px 24px;vertical-align:middle;text-align:${alignStart};">
          <div style="font-size:18px;font-weight:800;color:#1f7a76;">${escapeHtml(t("المستوى", "Level"))} <span dir="ltr">${levelIdx + 1}/${levels.length}</span>: ${escapeHtml(txt(level.name))}</div>
          <div style="color:#3d4457;margin-top:6px;">${escapeHtml(txt(level.result))}</div>
        </td>
      </tr>
    </table>
    ${result.criticalCount > 0 ? `<p style="background:#fff9f3;border:1px solid #ead7c4;border-radius:10px;padding:12px 16px;color:#734e2d;margin:16px 0 0;"><strong>${escapeHtml(t("فجوات تستحق الانتباه", "Gaps requiring attention"))}:</strong> <span dir="ltr">${result.criticalCount}</span> ${escapeHtml(t("ممارسات في أدنى مستويات التطبيق، حتى لو كانت الدرجة الإجمالية مرتفعة.", "practices at the lowest implementation levels, even if the overall score is high."))}</p>` : ""}
    <h2 style="color:#141936;font-size:20px;margin:28px 0 10px;text-align:${alignStart};">${escapeHtml(t("الأداء حسب الأبعاد", "Performance by dimension"))}</h2>
    <table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px;">
      <thead><tr style="background:#141936;color:#ffffff;">
        <th align="${alignStart}" style="padding:11px 14px;text-align:${alignStart};border-radius:${ar ? "0 10px 0 0" : "10px 0 0 0"};">${escapeHtml(t("البُعد", "Dimension"))}</th>
        <th align="center" style="padding:11px 14px;">${escapeHtml(t("الدرجة", "Score"))}</th>
        <th align="center" style="padding:11px 14px;">${escapeHtml(t("الفجوة (نقطة مئوية)", "Gap (pp)"))}</th>
        <th align="center" style="padding:11px 14px;border-radius:${ar ? "10px 0 0 0" : "0 10px 0 0"};">${escapeHtml(t("الأولوية", "Priority"))}</th>
      </tr></thead>
      <tbody>${dimRows}</tbody>
    </table>
    <h2 style="color:#141936;font-size:20px;margin:28px 0 10px;text-align:${alignStart};">${escapeHtml(t("أولويات التحسين المخصصة", "Personalized improvement priorities"))}</h2>
    <ol dir="${dir}" style="margin:0;padding-inline-start:22px;color:#3d4457;text-align:${alignStart};">${priorityItems}</ol>
    <h2 style="color:#141936;font-size:20px;margin:28px 0 4px;text-align:${alignStart};">${escapeHtml(t("خارطة التحسين 30 / 60 / 90 يومًا", "30 / 60 / 90-day improvement roadmap"))}</h2>
    ${roadmapHtml}
    <table role="presentation" dir="${dir}" cellpadding="0" cellspacing="0" style="margin-top:30px;"><tr>
      <td style="background:#3fa7a3;border-radius:11px;"><a href="${bookUrl}" style="display:inline-block;color:#141936;font-weight:800;text-decoration:none;padding:14px 24px;font-size:15px;">${escapeHtml(t("احجز جلسة تشخيصية", "Book a diagnostic session"))}</a></td>
      <td style="padding-inline-start:10px;"><a href="${servicesUrl}" style="display:inline-block;color:#141936;font-weight:800;text-decoration:none;border:1px solid #c9d4d8;border-radius:11px;padding:13px 24px;font-size:15px;">${escapeHtml(t("اطلب خدماتنا", "Request our services"))}</a></td>
    </tr></table>
  </td></tr>
  <tr><td dir="${dir}" style="background:#f6f8f9;border-radius:0 0 18px 18px;padding:22px 34px;color:#626a7a;font-size:13px;line-height:1.75;text-align:${alignStart};">
    <p style="margin:0 0 8px;"><strong style="color:#141936;">${escapeHtml(t("المنهجية:", "Methodology:"))}</strong> ${escapeHtml(txt(model.methodology.basis))}</p>
    <p style="margin:0 0 8px;">${escapeHtml(t("تقييم ذاتي استرشادي لأغراض التوعية والتخطيط الأولي؛ ليس اعتمادًا ولا شهادة ولا مقارنة معيارية، ولم يُختبر سيكومتريًا أو يُعاير على عينة سوقية.", "An indicative self-assessment for awareness and initial planning; not accreditation, certification or a benchmark, and not psychometrically validated or market-calibrated."))}</p>
    <p style="margin:0;">SHURU | شروع · <a href="${site}" style="color:#1f7a76;text-decoration:none;">shuru.sa</a> · <a href="mailto:info@shuru.sa" style="color:#1f7a76;text-decoration:none;">info@shuru.sa</a></p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  return { subject, text, html };
}
