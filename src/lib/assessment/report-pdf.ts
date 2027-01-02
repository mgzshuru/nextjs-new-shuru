// Actual PDF report attachment, generated server-side.
// Pages are rendered with @napi-rs/canvas (HarfBuzz shaping => correct
// Arabic RTL) using the site fonts, then assembled into a real PDF with
// DCTDecode page images. No new dependency. The SHURU symbol is the exact
// symbol cropped from the supplied brand asset (public/shuru-symbol.png),
// paired with the شروع / SHURU wordmark as text — never the
// "SHURU Consulting" variant.
import fs from "fs";
import path from "path";
import { createCanvas, GlobalFonts, loadImage, type Canvas, type SKRSContext2D } from "@napi-rs/canvas";
import { formatNumber, formatPct, maturityIndex, type AssessmentResult, type Priority } from "./calc";
import { resolveLevels, type AssessmentModel } from "./types";
import type { ReportLocale } from "./report-email";

const W = 1240;
const H = 1754; // A4 @150dpi
const MARGIN = 90;
const NAVY = "#141936";
const TEAL = "#3fa7a3";
const TEAL_DARK = "#1f7a76";
const INK = "#171c36";
const MUTED = "#4b5468";
const LINE = "#dde4e7";

let fontsReady = false;
function ensureFonts() {
  if (fontsReady) return;
  const dir = path.join(process.cwd(), "public", "fonts");
  const files: Array<[string, string]> = [
    ["Bahij_TheSansArabic-Plain.woff2", "BahijTheSans"],
    ["Bahij_TheSansArabic-Bold.woff2", "BahijTheSansBold"],
    ["Tajawal-Regular.ttf", "Tajawal"],
    ["Tajawal-Bold.ttf", "TajawalBold"],
    ["Inter-Regular.ttf", "Inter"],
    ["Inter-Bold.ttf", "InterBold"],
  ];
  for (const [file, name] of files) {
    const p = path.join(dir, file);
    if (fs.existsSync(p)) {
      try {
        GlobalFonts.registerFromPath(p, name);
      } catch {
        /* fall through to next family in the stack */
      }
    }
  }
  fontsReady = true;
}

export async function buildReportPdf(args: {
  model: AssessmentModel;
  result: AssessmentResult;
  locale: ReportLocale;
  name?: string;
  date: Date;
}): Promise<Buffer> {
  ensureFonts();
  const { model, result, locale, name, date } = args;
  const ar = locale === "ar";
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

  const regular = ar ? "BahijTheSans, Tajawal, Inter" : "Inter, BahijTheSans, Tajawal";
  const bold = ar ? "BahijTheSansBold, TajawalBold, InterBold" : "InterBold, BahijTheSansBold, TajawalBold";
  const startX = ar ? W - MARGIN : MARGIN;
  const align = ar ? "right" : "left";

  type Page = { canvas: Canvas; ctx: SKRSContext2D };
  const pages: Page[] = [];
  let page!: Page;
  let y = 0;

  const symbolPath = path.join(process.cwd(), "public", "shuru-symbol.png");
  const symbol = fs.existsSync(symbolPath) ? await loadImage(symbolPath) : null;

  function newPage(first = false) {
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    page = { canvas, ctx };
    pages.push(page);
    y = first ? 0 : 110;
    if (!first) {
      // Running header: symbol + wordmark, small, at the start edge.
      drawLockup(ctx, 44, 54, NAVY);
      ctx.strokeStyle = LINE;
      ctx.beginPath();
      ctx.moveTo(MARGIN, 92);
      ctx.lineTo(W - MARGIN, 92);
      ctx.stroke();
    }
  }

  function drawLockup(ctx: SKRSContext2D, top: number, height: number, color: string) {
    // Symbol at the start edge, wordmark beside it (شروع over SHURU).
    const symW = symbol ? (symbol.width / symbol.height) * height : 0;
    const symX = ar ? W - MARGIN - symW : MARGIN;
    if (symbol) ctx.drawImage(symbol, symX, top, symW, height);
    const textX = ar ? symX - 18 : symX + symW + 18;
    ctx.fillStyle = color;
    ctx.textAlign = ar ? "right" : "left";
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.font = `${Math.round(height * 0.52)}px ${bold}`;
    ctx.fillText("شروع", textX, top + height * 0.52);
    ctx.font = `700 ${Math.round(height * 0.34)}px InterBold, Inter`;
    ctx.direction = "ltr";
    ctx.textAlign = ar ? "right" : "left";
    ctx.fillText("SHURU", textX, top + height * 0.94);
  }

  function ensure(space: number) {
    if (y + space > H - 110) newPage();
  }

  function wrap(text: string, font: string, maxWidth: number): string[] {
    const { ctx } = page;
    ctx.font = font;
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = trial;
      }
    }
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }

  function para(
    text: string,
    opts: { size?: number; bold?: boolean; color?: string; gap?: number; lineHeight?: number } = {},
  ) {
    const size = opts.size ?? 30;
    const lh = opts.lineHeight ?? Math.round(size * 1.55);
    const font = `${opts.bold ? "" : ""}${size}px ${opts.bold ? bold : regular}`;
    for (const line of wrap(text, font, W - MARGIN * 2)) {
      ensure(lh);
      const { ctx } = page;
      ctx.font = font;
      ctx.fillStyle = opts.color ?? INK;
      ctx.textAlign = align;
      ctx.direction = ar ? "rtl" : "ltr";
      y += lh;
      ctx.fillText(line, startX, y - Math.round((lh - size) / 2));
    }
    y += opts.gap ?? 10;
  }

  function heading(text: string) {
    ensure(80);
    y += 26;
    const { ctx } = page;
    // Teal tick at the start edge.
    ctx.fillStyle = TEAL;
    const tickX = ar ? W - MARGIN - 8 : MARGIN;
    ctx.fillRect(tickX, y - 34, 8, 44);
    ctx.font = `40px ${bold}`;
    ctx.fillStyle = NAVY;
    ctx.textAlign = align;
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.fillText(text, ar ? startX - 26 : startX + 26, y);
    y += 22;
  }

  // ---- Page 1 header band ----
  newPage(true);
  {
    const { ctx } = page;
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, W, 430);
    ctx.fillStyle = TEAL;
    ctx.fillRect(0, 430, W, 8);
    drawLockup(ctx, 56, 104, "#ffffff");
    y = 196;
    // Title block inside the band (white text).
    const titleLines = wrap(txt(model.title), `56px ${bold}`, W - MARGIN * 2);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = align;
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.font = `56px ${bold}`;
    for (const line of titleLines) {
      y += 76;
      ctx.fillText(line, startX, y);
    }
    y += 52;
    ctx.font = `28px ${regular}`;
    ctx.fillStyle = "#a2e1de";
    ctx.fillText(
      t("شروع · مركز التقييم المؤسسي", "SHURU · Institutional Assessment Center"),
      startX,
      y,
    );
    y = 430 + 8;
  }

  y += 44;
  para(
    `${t("تاريخ التقييم", "Assessment date")}: ${dateStr} · ${t("إصدار النموذج", "Model version")}: ${model.version}${name ? ` · ${name}` : ""}`,
    { size: 27, color: MUTED, gap: 6 },
  );

  // ---- Overall score ----
  heading(t("مستوى النضج الإجمالي", "Overall maturity"));
  {
    ensure(210);
    const { ctx } = page;
    const boxY = y + 6;
    ctx.fillStyle = "#f6f8f9";
    ctx.strokeStyle = LINE;
    ctx.beginPath();
    ctx.roundRect(MARGIN, boxY, W - MARGIN * 2, 190, 22);
    ctx.fill();
    ctx.stroke();
    // Score at the start edge, level text beside it.
    ctx.fillStyle = NAVY;
    ctx.font = `92px ${bold}`;
    ctx.direction = "ltr";
    ctx.textAlign = ar ? "right" : "left";
    const scoreX = ar ? W - MARGIN - 44 : MARGIN + 44;
    ctx.fillText(formatPct(result.overall), scoreX, boxY + 122);
    const scoreW = ctx.measureText(formatPct(result.overall)).width;
    const textX = ar ? scoreX - scoreW - 56 : scoreX + scoreW + 56;
    ctx.textAlign = align;
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.font = `38px ${bold}`;
    ctx.fillStyle = TEAL_DARK;
    ctx.fillText(
      `${t("المستوى", "Level")} ${levelIdx + 1}/${levels.length}: ${txt(level.name)}`,
      textX,
      boxY + 76,
    );
    ctx.font = `29px ${regular}`;
    ctx.fillStyle = MUTED;
    const maxW = ar ? textX - MARGIN - 36 : W - MARGIN - textX - 36;
    let ly = boxY + 122;
    for (const line of wrap(txt(level.result), `29px ${regular}`, Math.max(240, maxW)).slice(0, 2)) {
      ctx.fillText(line, textX, ly);
      ly += 44;
    }
    y = boxY + 190 + 14;
  }
  if (result.criticalCount > 0) {
    para(
      `${t("فجوات تستحق الانتباه", "Gaps requiring attention")}: ${result.criticalCount} ${t("ممارسات في أدنى مستويات التطبيق، حتى لو كانت الدرجة الإجمالية مرتفعة.", "practices at the lowest implementation levels, even if the overall score is high.")}`,
      { size: 29, color: "#734e2d", gap: 8 },
    );
  }

  // ---- Dimensions ----
  heading(t("الأداء حسب الأبعاد والفجوات", "Performance by dimension and gaps"));
  for (const s of dimsSorted) {
    ensure(104);
    const { ctx } = page;
    y += 42;
    ctx.font = `31px ${bold}`;
    ctx.fillStyle = INK;
    ctx.textAlign = align;
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.fillText(txt(model.dimensions[s.index].name), startX, y);
    ctx.font = `29px ${regular}`;
    ctx.fillStyle = MUTED;
    ctx.textAlign = ar ? "left" : "right";
    ctx.direction = ar ? "rtl" : "ltr";
    ctx.fillText(
      `${formatPct(s.pct)} · ${t("الفجوة", "gap")} ${formatNumber(s.gap)} ${t("نقطة", "pp")} · ${priorityName(s.priority)}`,
      ar ? MARGIN : W - MARGIN,
      y,
    );
    // Bar: track + fill from the start edge.
    const barY = y + 16;
    const barW = W - MARGIN * 2;
    ctx.fillStyle = "#e3ebed";
    ctx.beginPath();
    ctx.roundRect(MARGIN, barY, barW, 16, 8);
    ctx.fill();
    const fillW = Math.max(16, (barW * Math.min(100, Math.max(0, s.pct))) / 100);
    ctx.fillStyle = s.pct < 40 ? "#c2703d" : TEAL;
    ctx.beginPath();
    ctx.roundRect(ar ? W - MARGIN - fillW : MARGIN, barY, fillW, 16, 8);
    ctx.fill();
    y = barY + 30;
  }

  // ---- Priorities ----
  heading(t("أولويات التحسين المخصصة", "Personalized improvement priorities"));
  if (priorities.length) {
    priorities.forEach((x, i) => {
      para(`${i + 1}. ${txt(model.dimensions[x.dimensionIndex].name)}`, {
        size: 31,
        bold: true,
        color: NAVY,
        gap: 2,
      });
      para(txt(x.recommendation), { size: 29, color: MUTED, gap: 10 });
    });
  } else {
    para(
      t("لا أولويات عاجلة؛ حافظ على الممارسات وراجعها دوريًا.", "No urgent priorities; sustain and review practices periodically."),
      { size: 29, color: MUTED },
    );
  }

  // ---- Roadmap ----
  heading(t("خارطة التحسين 30 / 60 / 90 يومًا", "30 / 60 / 90-day improvement roadmap"));
  for (const phase of result.roadmap) {
    para(`${phase.days} ${t("يومًا", "days")}`, { size: 33, bold: true, color: TEAL_DARK, gap: 4 });
    if (phase.items.length) {
      for (const x of phase.items) {
        para(`• ${txt(model.dimensions[x.dimensionIndex].short)}: ${txt(x.recommendation)}`, {
          size: 29,
          color: MUTED,
          gap: 8,
        });
      }
    } else {
      para(t("لا إجراءات متبقية في هذه المرحلة.", "No remaining actions in this phase."), {
        size: 29,
        color: MUTED,
        gap: 8,
      });
    }
    y += 8;
  }

  // ---- Methodology / disclaimer ----
  heading(t("المنهجية", "Methodology"));
  para(txt(model.methodology.basis), { size: 27, color: MUTED });
  para(txt(model.methodology.disclaimer), { size: 27, color: MUTED });
  para(
    t(
      "تقييم ذاتي استرشادي لأغراض التوعية والتخطيط الأولي؛ ليس اعتمادًا ولا شهادة ولا مقارنة معيارية، ولم يُختبر سيكومتريًا أو يُعاير على عينة سوقية.",
      "An indicative self-assessment for awareness and initial planning; not accreditation, certification or a benchmark, and not psychometrically validated or market-calibrated.",
    ),
    { size: 27, color: MUTED },
  );

  // ---- Footers ----
  pages.forEach(({ ctx }, i) => {
    ctx.strokeStyle = LINE;
    ctx.beginPath();
    ctx.moveTo(MARGIN, H - 78);
    ctx.lineTo(W - MARGIN, H - 78);
    ctx.stroke();
    ctx.font = `24px ${regular}`;
    ctx.fillStyle = MUTED;
    ctx.direction = "ltr";
    ctx.textAlign = "left";
    ctx.fillText("SHURU | shuru.sa", MARGIN, H - 40);
    ctx.textAlign = "right";
    ctx.fillText(`${i + 1} / ${pages.length}`, W - MARGIN, H - 40);
  });

  const jpegs = await Promise.all(
    pages.map(async ({ canvas }) => Buffer.from(await canvas.encode("jpeg", 88))),
  );
  return assemblePdf(jpegs, txt(model.title));
}

/** Minimal PDF 1.4 with one full-page JPEG (DCTDecode) per page. */
function assemblePdf(jpegs: Buffer[], title: string): Buffer {
  const objects: Buffer[] = [];
  const add = (body: Buffer | string) => {
    objects.push(typeof body === "string" ? Buffer.from(body, "utf8") : body);
    return objects.length; // 1-based object number
  };
  // Reserve 1 = catalog, 2 = pages; fill after page objects are known.
  add("");
  add("");
  const pageNums: number[] = [];
  for (const jpeg of jpegs) {
    const imgNum = add(
      Buffer.concat([
        Buffer.from(
          `<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
          "utf8",
        ),
        jpeg,
        Buffer.from("\nendstream", "utf8"),
      ]),
    );
    const content = `q 595.28 0 0 841.89 0 0 cm /Im${imgNum} Do Q`;
    const contentNum = add(
      `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    );
    pageNums.push(
      add(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${imgNum} ${imgNum} 0 R >> >> /Contents ${contentNum} 0 R >>`,
      ),
    );
  }
  const infoNum = add(
    `<< /Title (${title.replace(/[()\\]/g, "")}) /Producer (SHURU Assessment Center) >>`,
  );
  objects[0] = Buffer.from("<< /Type /Catalog /Pages 2 0 R >>", "utf8");
  objects[1] = Buffer.from(
    `<< /Type /Pages /Kids [${pageNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageNums.length} >>`,
    "utf8",
  );

  const chunks: Buffer[] = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "binary")];
  const offsets: number[] = [];
  let pos = chunks[0].length;
  objects.forEach((body, i) => {
    offsets.push(pos);
    const head = Buffer.from(`${i + 1} 0 obj\n`, "utf8");
    const tail = Buffer.from("\nendobj\n", "utf8");
    chunks.push(head, body, tail);
    pos += head.length + body.length + tail.length;
  });
  const xrefPos = pos;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) xref += `${String(off).padStart(10, "0")} 00000 n \n`;
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoNum} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, "utf8"));
  return Buffer.concat(chunks);
}

export function reportPdfFilename(model: AssessmentModel, locale: ReportLocale): string {
  return locale === "ar"
    ? `تقرير-شروع-${model.slug}.pdf`
    : `shuru-report-${model.slug}.pdf`;
}
