import { setRequestLocale } from "next-intl/server";
import { AssessmentEngine } from "@/components/assessment/assessment-engine";
import { notFound } from "next/navigation";
import { getAssessmentCatalog } from "@/lib/assessment/strapi";
import { buildMetadata } from "@/lib/seo";
import { type Locale, isLocale, defaultLocale } from "@/lib/i18n";

// Staging: page is not linked from navigation and is noindex until approved
// for production launch (flip noIndex and add nav/sitemap entry then).
// Resolved through the assessment catalog (not the bundled model directly)
// so a CMS tombstone for this slug hides this page too.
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
    path: "/maturity",
    title: ar
      ? "تقييم نضج تنفيذ الاستراتيجية | شروع"
      : "Strategy Execution Maturity Assessment | SHURU",
    description: ar
      ? "قيّم نضج تنفيذ الاستراتيجية في منظمتك واكتشف الفجوات وأولويات التحسين."
      : "Assess your organization's strategy execution maturity and identify gaps and improvement priorities.",
    keywords: ar
      ? ["تقييم النضج", "تنفيذ الاستراتيجية", "استشارات إدارية"]
      : ["maturity assessment", "strategy execution", "management consulting"],
    noIndex: true,
  });
}

export default async function MaturityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? (rawLocale as Locale) : defaultLocale;
  setRequestLocale(locale);
  const catalog = await getAssessmentCatalog();
  const model = catalog.models.find((m) => m.slug === "strategy-execution-maturity");
  if (!model) notFound();
  return (
    <AssessmentEngine
      locale={locale === "ar" ? "ar" : "en"}
      model={model}
      notice={catalog.notice}
    />
  );
}
