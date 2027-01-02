// Private register of completed assessments — for Abdullah/SHURU only.
// Access: /ar/assessments/admin?key=<ASSESSMENT_REGISTRY_KEY>
// The key is a server env var (Dokploy), compared timing-safe; without
// it the page reveals nothing. Also visible in Strapi admin under
// "Assessment Completions". noindex + never linked from navigation.
import type { Metadata } from "next";
import { listCompletions, registryKeyValid } from "@/lib/assessment/completion-registry";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AssessmentRegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ key?: string }>;
}) {
  const { locale } = await params;
  const { key } = await searchParams;
  const ar = locale === "ar";
  if (!registryKeyValid(key)) {
    return (
      <main dir={ar ? "rtl" : "ltr"} style={{ padding: 40, fontFamily: "sans-serif" }}>
        <h1>{ar ? "سجل التقييمات" : "Assessment register"}</h1>
        <p>{ar ? "غير مصرح. أضف مفتاح الوصول في الرابط." : "Unauthorized. Add the access key to the URL."}</p>
      </main>
    );
  }
  let rows: Array<Record<string, unknown>> = [];
  let error = "";
  try { rows = await listCompletions(500); } catch (e) { error = String(e); }
  const identified = rows.filter((r) => r.email).length;
  return (
    <main dir={ar ? "rtl" : "ltr"} style={{ padding: 32, fontFamily: "sans-serif", maxWidth: 1100, margin: "0 auto" }}>
      <h1>{ar ? "سجل التقييمات المكتملة" : "Completed assessments register"}</h1>
      <p>{ar ? `الإجمالي: ${rows.length} · بهوية (طلبوا التقرير): ${identified} · مجهول: ${rows.length - identified}`
             : `Total: ${rows.length} · Identified (requested report): ${identified} · Anonymous: ${rows.length - identified}`}</p>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <div style={{ overflowX: "auto" }}>
      <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
        <thead><tr>{[ar?"الوقت":"Time",ar?"النموذج":"Model",ar?"النتيجة":"Score",ar?"المستوى":"Level",ar?"الاسم":"Name",ar?"البريد":"E-mail",ar?"طلب تقرير":"Report",ar?"موافقة تواصل":"Contact consent"].map(h=><th key={h} style={{border:"1px solid #ccc",padding:8,textAlign:"start",background:"#141936",color:"#fff"}}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((raw) => { const r = raw as Record<string, string | number | boolean | undefined>; return (
            <tr key={String(r.id ?? r.documentId ?? r.createdAt)}>
              <td style={{border:"1px solid #ccc",padding:8}}>{r.createdAt ? new Date(String(r.createdAt)).toLocaleString(ar?"ar-SA-u-ca-gregory":"en-GB",{timeZone:"Asia/Riyadh"}) : ""}</td>
              <td style={{border:"1px solid #ccc",padding:8}}>{r.modelTitle || r.modelSlug}</td>
              <td style={{border:"1px solid #ccc",padding:8}}>{r.score ?? ""}%</td>
              <td style={{border:"1px solid #ccc",padding:8}}>{r.level ?? ""} {r.levelName || ""}</td>
              <td style={{border:"1px solid #ccc",padding:8}}>{r.name || "—"}</td>
              <td style={{border:"1px solid #ccc",padding:8}} dir="ltr">{r.email || "—"}</td>
              <td style={{border:"1px solid #ccc",padding:8}}>{r.reportRequested ? "✓" : "—"}</td>
              <td style={{border:"1px solid #ccc",padding:8}}>{r.contactConsent ? "✓" : "—"}</td>
            </tr>
          ); })}
        </tbody>
      </table>
      </div>
    </main>
  );
}
