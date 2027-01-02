import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { getAssessmentCatalog } from "@/lib/assessment/strapi";
import { questionCount } from "@/lib/assessment/types";
import { buildMetadata } from "@/lib/seo";
import { type Locale, isLocale, defaultLocale } from "@/lib/i18n";
import styles from "@/components/assessment/assessment.module.css";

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
    noIndex: false,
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
  const t = (a: string, e: string) => (ar ? a : e);

  return (
    <main className={styles.root} dir={ar ? "rtl" : "ltr"}>
      <section className={styles["catalog-hero"]}>
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>SHURU ASSESSMENT CENTER</p>
          <h1>{t("مركز التقييم المؤسسي", "Institutional Assessment Center")}</h1>
          <p className={styles["catalog-lede"]}>
            {t(
              "قيّم نضج مؤسستك في دقائق: نتائج فورية، تحليل فجوات واضح، وخارطة تحسين عملية 30/60/90 يومًا — دون تسجيل، مع خيار إرسال التقرير المفصل إلى بريدك بعد النتيجة.",
              "Assess your organisation's maturity in minutes: instant results, a clear gap analysis and a practical 30/60/90-day improvement roadmap — no sign-up, with the option to e-mail yourself the detailed report after the result.",
            )}
          </p>
          <ul className={styles["catalog-stats"]}>
            <li>
              <strong dir="ltr">{models.length}</strong>
              <span>{t("نماذج تقييم", "assessment models")}</span>
            </li>
            <li>
              <strong dir="ltr">30/60/90</strong>
              <span>{t("خارطة تحسين بالأيام", "day improvement roadmap")}</span>
            </li>
            <li>
              <strong>{t("فوري", "Instant")}</strong>
              <span>{t("تقرير مفصل بالبريد مع PDF", "detailed report by e-mail with PDF")}</span>
            </li>
          </ul>
        </div>
      </section>

      <section className={styles["catalog-body"]}>
        <div className={styles.wrap}>
          <div className={styles["section-heading"]}>
            <h2>{t("اختر التقييم المناسب", "Choose your assessment")}</h2>
            <p>
              {t(
                "كل نموذج يقيس أبعادًا محددة ويمنحك أولويات تحسين مرتبة بالأثر.",
                "Each model measures defined dimensions and ranks improvement priorities by impact.",
              )}
            </p>
          </div>

          {models.length === 0 ? (
            <p className={styles.muted}>
              {t("لا توجد تقييمات متاحة حاليًا.", "No assessments are currently available.")}
            </p>
          ) : (
            <div className={styles["catalog-grid"]}>
              {models.map((m, i) => (
                <article key={m.id} className={styles["model-card"]}>
                  <div className={styles["model-card-top"]}>
                    <span className={styles["model-index"]} dir="ltr">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={styles["model-time"]}>
                      <span dir="ltr">{m.estimatedMinutes}</span>{" "}
                      {t("دقائق", "minutes")}
                    </span>
                  </div>
                  <h3>{ar ? m.title.ar : m.title.en}</h3>
                  <p className={styles["model-desc"]}>
                    {ar ? m.description.ar : m.description.en}
                  </p>
                  <ul className={styles["model-dims"]} aria-label={t("الأبعاد", "Dimensions")}>
                    {m.dimensions.map((d) => (
                      <li key={d.short.en}>{ar ? d.short.ar : d.short.en}</li>
                    ))}
                  </ul>
                  <div className={styles["model-meta"]}>
                    <span>
                      <strong dir="ltr">{questionCount(m)}</strong>{" "}
                      {t("سؤالًا", "questions")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      <strong dir="ltr">{m.dimensions.length}</strong>{" "}
                      {t("أبعاد", "dimensions")}
                    </span>
                  </div>
                  <Link
                    href={`/${locale}/assessments/${m.slug}`}
                    className={styles["model-cta"]}
                  >
                    <span>{t("ابدأ التقييم", "Start assessment")}</span>
                    <span aria-hidden="true" className={styles["model-arrow"]}>
                      {ar ? "←" : "→"}
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          )}

          <div className={styles.note}>
            <span aria-hidden="true">ⓘ</span>
            <div>
              <strong>{t("تنبيه منهجي:", "Methodology note:")}</strong>{" "}
              {t(
                "هذه تقييمات ذاتية استرشادية لأغراض التوعية والتخطيط الأولي، وليست اعتمادًا أو شهادة أو مقارنة معيارية. تُحفظ إجاباتك في متصفحك، ويُسجَّل إكمال التقييم مجهولًا لأغراض إحصائية، ولا يُربط بهويتك إلا إذا طلبت التقرير المفصل بالبريد.",
                "These are indicative self-assessments for awareness and initial planning — not accreditation, certification or a benchmark. Your answers stay in your browser; completing an assessment records an anonymous completion for statistics, linked to your identity only if you request the detailed report by e-mail.",
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
