import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { AssessmentEngine } from "@/components/assessment/assessment-engine";
import { getAssessmentCatalog } from "@/lib/assessment/strapi";
import { buildMetadata } from "@/lib/seo";
import { type Locale, isLocale, defaultLocale } from "@/lib/i18n";

// Always dynamic and resolved through the catalog: a model disabled in the
// CMS (active=false) or absent from an intentionally empty CMS list must
// 404, never fall back to a statically generated bundled copy.
export const dynamic = "force-dynamic";

// Staging: noindex until approved for production launch.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; model: string }>;
}) {
  const { locale: rawLocale, model: slug } = await params;
  const locale = isLocale(rawLocale) ? (rawLocale as Locale) : defaultLocale;
  const catalog = await getAssessmentCatalog();
  const model = catalog.models.find((m) => m.slug === slug);
  if (!model) return {};
  const ar = locale === "ar";
  return buildMetadata({
    locale,
    path: `/assessments/${model.slug}`,
    title: `${ar ? model.title.ar : model.title.en} | ${ar ? "شروع" : "SHURU"}`,
    description: ar ? model.description.ar : model.description.en,
    noIndex: true,
  });
}

export default async function AssessmentModelPage({
  params,
}: {
  params: Promise<{ locale: string; model: string }>;
}) {
  const { locale: rawLocale, model: slug } = await params;
  const locale = isLocale(rawLocale) ? (rawLocale as Locale) : defaultLocale;
  setRequestLocale(locale);
  const catalog = await getAssessmentCatalog();
  const model = catalog.models.find((m) => m.slug === slug);
  if (!model) notFound();
  return (
    <AssessmentEngine
      locale={locale === "ar" ? "ar" : "en"}
      model={model}
      notice={catalog.notice}
    />
  );
}
