import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { getAssessmentCatalog } from "@/lib/assessment/strapi";
import { questionCount } from "@/lib/assessment/types";
import { buildMetadata } from "@/lib/seo";
import { type Locale, isLocale, defaultLocale } from "@/lib/i18n";

// Staging: not linked from navigation, noindex until approved for launch.
// Always dynamic: a CMS tombstone (active=false) must hide a model on the
// next request, never serve a statically baked bundled copy.
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? (rawLocale as Locale) : defaultLocale;
  const ar = locale === "ar";
  return buildMetadata({
    locale,
    path: "/assessments",
    title: ar ? "مركز التقييم المؤسسي | شروع" : "Institutional Assessment Center | SHURU",
    description: ar
      ? "تقييمات ذاتية استرشادية لنضج تنفيذ الاستراتيجية ومكتب إدارة المشاريع وحوكمة القرار وجاهزية التميز المؤسسي."
      : "Indicative self-assessments for strategy execution, PMO maturity, decision governance and institutional excellence readiness.",
    noIndex: true,
  });
}

export default async function AssessmentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? (rawLocale as Locale) : defaultLocale;
  setRequestLocale(locale);
  const ar = locale === "ar";
  const catalog = await getAssessmentCatalog();
  const models = catalog.models;
  const sourceTag =
    catalog.source === "cms"
      ? ar ? "المصدر: نظام المحتوى" : "Source: CMS"
      : catalog.source === "lkg"
        ? ar ? "المصدر: آخر نسخة محفوظة" : "Source: last known good"
        : catalog.source === "bundled-fallback"
          ? ar ? "المصدر: نماذج مدمجة (احتياطي)" : "Source: bundled (fallback)"
          : ar ? "المصدر: نماذج مدمجة" : "Source: bundled";
  return (
    <main
      dir={ar ? "rtl" : "ltr"}
      style={{ background: "#f5f7f8", padding: "56px 20px 72px" }}
    >
      <div style={{ maxWidth: 1160, margin: "0 auto" }}>
        <p style={{ color: "#216e6c", fontWeight: 700, letterSpacing: ".07em" }}>
          SHURU ASSESSMENT CENTER
        </p>
        <h1 style={{ color: "#141936", fontSize: "clamp(2rem,4vw,3.2rem)", margin: "10px 0" }}>
          {ar ? "مركز التقييم المؤسسي" : "Institutional Assessment Center"}
        </h1>
        <p style={{ color: "#626a7a", maxWidth: 720, fontSize: 18 }}>
          {ar
            ? "تقييمات ذاتية استرشادية بمحرك موحد: نتائج فورية، تحليل فجوات، وخارطة تحسين 30/60/90 يومًا. تُحفظ الإجابات محليًا في متصفحك فقط."
            : "Indicative self-assessments on one unified engine: instant results, gap analysis and a 30/60/90-day roadmap. Answers stay in your browser only."}
        </p>
        <p style={{ color: "#626a7a", fontSize: 14 }}>{sourceTag}</p>
        {catalog.notice && (
          <p role="status" style={{ color: "#8a5a00", background: "#fff4d6", border: "1px solid #e8d28a", borderRadius: 12, padding: "12px 16px", maxWidth: 720 }}>
            {ar ? catalog.notice.ar : catalog.notice.en}
          </p>
        )}
        {models.length === 0 && (
          <p style={{ color: "#626a7a", fontSize: 18, marginTop: 36 }}>
            {ar ? "لا توجد تقييمات متاحة حاليًا." : "No assessments are currently available."}
          </p>
        )}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
            gap: 16,
            marginTop: 36,
          }}
        >
          {models.map((m) => (
            <article
              key={m.id}
              style={{
                background: "#fff",
                border: "1px solid #dde4e7",
                borderRadius: 18,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <h2 style={{ color: "#141936", fontSize: 20, margin: 0 }}>
                {ar ? m.title.ar : m.title.en}
              </h2>
              <p style={{ color: "#626a7a", margin: 0, flex: 1 }}>
                {ar ? m.description.ar : m.description.en}
              </p>
              <p style={{ color: "#626a7a", fontSize: 14, margin: 0 }}>
                {questionCount(m)} {ar ? "سؤالًا" : "questions"} · {m.dimensions.length}{" "}
                {ar ? "أبعاد" : "dimensions"} · <span dir="ltr">{m.estimatedMinutes}</span>{" "}
                {ar ? "دقائق" : "minutes"}
              </p>
              <Link
                href={`/${locale}/assessments/${m.slug}`}
                style={{
                  background: "#3fa7a3",
                  color: "#141936",
                  fontWeight: 700,
                  borderRadius: 10,
                  padding: "12px 18px",
                  textAlign: "center",
                  textDecoration: "none",
                }}
              >
                {ar ? "ابدأ التقييم" : "Start assessment"}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
