"use client";

// SHURU Strategy Execution Maturity Assessment (SEMM v0.3 prototype port).
// Answers stay in the browser (localStorage); they are sent to the server
// only if the user requests the detailed report by e-mail after the result,
// with explicit consent. Starting never requires registration.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { questionCount, resolveLevels, type AssessmentModel, type Localized } from "@/lib/assessment/types";
import {
  archiveKey,
  isArchiveKey,
  legacySessionPrefix,
  parseSession,
  serializeSession,
  sessionKey,
  sessionPrefix,
} from "@/lib/assessment/session";
import {
  evaluate,
  formatNumber,
  formatPct,
  isComplete,
  maturityIndex,
  type Answer,
  type Priority,
} from "@/lib/assessment/calc";
import { sendAssessmentReport } from "@/lib/actions/assessment-report";
import { recordAssessmentCompletion } from "@/lib/actions/assessment-completion";
import styles from "./assessment.module.css";
type Screen = "home" | "quiz" | "results";

function RadarChart({ values, labels }: { values: number[]; labels: string[] }) {
  const cx = 160, cy = 150, R = 105;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / values.length - Math.PI / 2;
    return [cx + R * (v / 100) * Math.cos(a), cy + R * (v / 100) * Math.sin(a)] as const;
  };
  const poly = (v: number) =>
    values.map((_, i) => pt(i, v).join(",")).join(" ");
  return (
    <svg viewBox="0 0 320 300" role="img" aria-label={labels.join(", ")} style={{ width: "100%", maxWidth: 360, display: "block", margin: "0 auto" }}>
      {[25, 50, 75, 100].map((v) => (
        <polygon key={v} points={poly(v)} fill="none" stroke="#dde4e7" />
      ))}
      {values.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#dde4e7" />;
      })}
      <polygon
        points={values.map((v, i) => pt(i, v).join(",")).join(" ")}
        fill="rgba(63,167,163,0.35)"
        stroke="#216e6c"
        strokeWidth="2"
      />
      {values.map((v, i) => {
        const [x, y] = pt(i, v);
        const [lx, ly] = pt(i, 118);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="4" fill="#141936" />
            <text x={lx} y={ly} textAnchor="middle" fontSize="11" fill="#626a7a">
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}


export function AssessmentEngine({
  locale,
  model,
}: {
  locale: "ar" | "en";
  model: AssessmentModel;
  notice?: Localized;
}) {
  const DIMENSIONS = model.dimensions;
  const LEVELS = resolveLevels(model);
  const LEVEL_COUNT = LEVELS.length;
  const TOTAL = questionCount(model);
  // Session identity = slug + version + content hash (see lib/session.ts).
  const STORAGE_KEY = sessionKey(model);
  const ar = locale === "ar";
  const t = useCallback((a: string, e: string) => (ar ? a : e), [ar]);
  const txt = useCallback(
    (o: { ar: string; en: string }) => (ar ? o.ar : o.en),
    [ar],
  );

  const [answers, setAnswers] = useState<Answer[]>(Array(TOTAL).fill(null));
  const [step, setStep] = useState(0);
  const [screen, setScreen] = useState<Screen>("home");
  const [loaded, setLoaded] = useState(false);
  const [sessionNotice, setSessionNotice] = useState(false);
  // Assessment date shown in the print/PDF header. Set on the client only
  // (entering results / beforeprint) to avoid SSR hydration mismatch.
  const [printDate, setPrintDate] = useState("");
  // Detailed-report-by-e-mail form (after the result only; starting the
  // assessment never requires registration or an e-mail address).
  const [reportEmail, setReportEmail] = useState("");
  const [reportName, setReportName] = useState("");
  const [reportConsent, setReportConsent] = useState(false);
  // Separate OPTIONAL consent for SHURU to follow up; off by default.
  const [contactConsent, setContactConsent] = useState(false);
  const [reportHoneypot, setReportHoneypot] = useState("");
  const [reportState, setReportState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [reportError, setReportError] = useState("");
  const lastChooseAtRef = useRef(0);
  const recordedRef = useRef(false);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Restore locally saved progress (resume / edit). Sessions stored under a
  // different version/content hash are archived untouched and a fresh
  // session starts with a notice; old answers are never reinterpreted
  // against changed questions.
  useEffect(() => {
    try {
      let archived = false;
      const staleKeys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || key === STORAGE_KEY || isArchiveKey(model, key)) continue;
        if (key.startsWith(sessionPrefix(model)) || key.startsWith(legacySessionPrefix(model))) {
          staleKeys.push(key);
        }
      }
      for (const key of staleKeys) {
        const raw = localStorage.getItem(key);
        if (raw) localStorage.setItem(archiveKey(model, key), raw);
        localStorage.removeItem(key);
        archived = true;
      }
      const parsed = parseSession(localStorage.getItem(STORAGE_KEY), model);
      if (parsed.status === "ok") {
        // Restoring from localStorage (an external system) once on mount;
        // lazy useState init would break SSR hydration.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAnswers(parsed.answers);
        setStep(parsed.step);
      } else if (parsed.status === "mismatch") {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) localStorage.setItem(archiveKey(model, STORAGE_KEY), raw);
        localStorage.removeItem(STORAGE_KEY);
        archived = true;
      }
      if (archived) setSessionNotice(true);
    } catch {
      /* corrupted/unavailable storage: start fresh */
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, serializeSession(model, answers, step));
    } catch {
      /* storage unavailable (private mode): assessment still works in-memory */
    }
  }, [answers, step, loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const count = answers.filter((v) => v !== null).length;
  const dimStart = (i: number) =>
    DIMENSIONS.slice(0, i).reduce((sum, d) => sum + d.questions.length, 0);
  const currentDim = (() => {
    let acc = 0;
    for (let i = 0; i < DIMENSIONS.length; i++) {
      if (step < acc + DIMENSIONS[i].questions.length) return i;
      acc += DIMENSIONS[i].questions.length;
    }
    return DIMENSIONS.length - 1;
  })();
  const currentQ = step - dimStart(currentDim);
  const complete = isComplete(answers, DIMENSIONS, LEVEL_COUNT);

  useEffect(() => {
    const stamp = () =>
      setPrintDate(
        new Intl.DateTimeFormat(ar ? "ar-SA-u-ca-gregory" : "en-GB", {
          dateStyle: "long",
        }).format(new Date()),
      );
    if (screen === "results") stamp();
    window.addEventListener("beforeprint", stamp);
    return () => window.removeEventListener("beforeprint", stamp);
  }, [screen, ar]);

  // Private register: record completion once when the result is shown
  // (anonymous; identity only via the report e-mail form below).
  useEffect(() => {
    if (screen !== "results" || !complete || recordedRef.current) return;
    recordedRef.current = true;
    void recordAssessmentCompletion({ slug: model.slug, locale: ar ? "ar" : "en", answers });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, complete]);

  const goto = (s: Screen) => {
    setScreen(s);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const focusQuestion = useCallback(() => {
    requestAnimationFrame(() => {
      const h = questionRef.current;
      if (!h) return;
      h.focus({ preventScroll: true });
      const card = h.closest("article");
      if (card && card.getBoundingClientRect().top < 90) {
        card.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
      }
    });
  }, []);

  const choose = (rating: number) => {
    // Time lock: ignore repeat taps/clicks within 350ms so a double-click
    // cannot answer two questions (e.detail alone misses fast re-taps).
    const now = Date.now();
    if (now - lastChooseAtRef.current < 350) return;
    lastChooseAtRef.current = now;
    // Clear focus/selection highlight so it does not carry to next question.
    (document.activeElement as HTMLElement | null)?.blur();
    const wasComplete = count === TOTAL;
    const next = [...answers];
    next[step] = rating;
    setAnswers(next);
    const nowComplete = next.every((v) => v !== null);
    if (nowComplete && (!wasComplete || step === TOTAL - 1)) {
      goto("results");
      return;
    }
    if (step === TOTAL - 1) {
      setStep(next.findIndex((v) => v === null));
    } else {
      setStep(step + 1);
    }
    focusQuestion();
  };

  const restart = () => dialogRef.current?.showModal();
  const clearData = () => {
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith(sessionPrefix(model)) || key.startsWith(legacySessionPrefix(model)))) {
          keys.push(key);
        }
      }
      keys.forEach((key) => localStorage.removeItem(key));
    } catch { /* ignore */ }
    setSessionNotice(false);
    setAnswers(Array(TOTAL).fill(null));
    setStep(0);
    recordedRef.current = false;
    goto("home");
  };
  const confirmRestart = () => {
    dialogRef.current?.close();
    setAnswers(Array(TOTAL).fill(null));
    setStep(0);
    recordedRef.current = false;
    goto("quiz");
  };

  const result = useMemo(
    () => (complete ? evaluate(answers as number[], DIMENSIONS, LEVEL_COUNT) : null),
    [answers, complete, DIMENSIONS, LEVEL_COUNT],
  );

  const submitReportEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportState === "sending" || reportState === "sent") return;
    const email = reportEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setReportState("error");
      setReportError(t("أدخل بريدًا إلكترونيًا صحيحًا.", "Enter a valid e-mail address."));
      return;
    }
    if (!reportConsent) {
      setReportState("error");
      setReportError(t("يلزم الموافقة على إرسال التقرير إلى بريدك.", "Consent is required to send the report to your e-mail."));
      return;
    }
    setReportState("sending");
    setReportError("");
    try {
      const res = await sendAssessmentReport({
        email,
        name: reportName.trim() || undefined,
        consent: reportConsent,
        contactConsent,
        locale,
        modelSlug: model.slug,
        answers: answers as number[],
        website: reportHoneypot,
      });
      if (res.success) {
        setReportState("sent");
        return;
      }
      setReportState("error");
      setReportError(
        res.error === "invalid_email"
          ? t("أدخل بريدًا إلكترونيًا صحيحًا.", "Enter a valid e-mail address.")
          : res.error === "consent_required"
            ? t("يلزم الموافقة على إرسال التقرير إلى بريدك.", "Consent is required to send the report to your e-mail.")
            : res.error === "rate_limited"
              ? t("أُرسل التقرير عدة مرات؛ انتظر قليلًا ثم حاول مجددًا.", "The report was sent several times; please wait a while and try again.")
              : t("تعذّر إرسال التقرير الآن. حاول مجددًا بعد قليل.", "The report could not be sent right now. Please try again shortly."),
      );
    } catch {
      setReportState("error");
      setReportError(t("تعذّر إرسال التقرير الآن. حاول مجددًا بعد قليل.", "The report could not be sent right now. Please try again shortly."));
    }
  };

  const priorityName = (p: Priority) =>
    p === "high" ? t("عالية", "High") : p === "medium" ? t("متوسطة", "Medium") : t("استدامة", "Sustain");
  const priorityClass = (p: Priority) =>
    p === "high" ? styles.high : p === "medium" ? styles.medium : styles.maintain;


  return (
    <div className={styles.root} dir={ar ? "rtl" : "ltr"}>
      {sessionNotice && (
        <div className={`${styles.wrap} ${styles["no-print"]}`} role="status" style={{ paddingTop: 16 }}>
          <div className={styles.note}>
            <span aria-hidden="true">ⓘ</span>
            <div>
              {t(
                "تغيّر محتوى هذا النموذج منذ إجاباتك السابقة، فأُرشفت إجاباتك القديمة في متصفحك وبدأ تقييم جديد حتى لا تُفسَّر الإجابات على أسئلة مختلفة.",
                "This model changed since your previous answers, so your old answers were archived in your browser and a fresh assessment was started rather than reinterpreting them against different questions.",
              )}
            </div>
          </div>
        </div>
      )}
      {screen === "home" && (
        <>
          <section className={styles.hero}>
            <div className={`${styles.wrap} ${styles["hero-grid"]}`}>
              <div>
                <div className={styles.eyebrow}>SHURU ASSESSMENT CENTER</div>
                <h1>
                  {txt(model.title)}
                </h1>
                <p>
{txt(model.description)}
                </p>
                <div className={styles.actions}>
                  <button
                    className={styles.primary}
                    onClick={() => {
                      if (count === TOTAL) goto("results");
                      else {
                        setStep(answers.findIndex((v) => v === null));
                        goto("quiz");
                      }
                    }}
                  >
                    {count === TOTAL
                      ? t("عرض نتيجتي", "View my results")
                      : count > 0
                        ? t("متابعة التقييم", "Resume assessment")
                        : t("ابدأ التقييم المجاني", "Start free assessment")}
                  </button>
                  {count > 0 && (
                    <button className={styles.ghost} onClick={clearData}>
                      {t("مسح بياناتي المحلية", "Clear my local data")}
                    </button>
                  )}
                  {count > 0 && (
                    <button className={styles.ghost} onClick={restart}>
                      {t("تقييم جديد", "New assessment")}
                    </button>
                  )}
                </div>
                <div className={styles.meta}>
                  <span><b>{TOTAL}</b> {t("سؤالًا", "questions")}</span>
                  <span><b>{DIMENSIONS.length}</b> {t("أبعاد", "dimensions")}</span>
                  <span><b dir="ltr">{model.estimatedMinutes}</b> {t("دقائق تقريبًا", "minutes approx.")}</span>
                </div>
              </div>
              <div className={styles["hero-art"]}>
                <div className={styles["art-head"]}>
                  <span className={styles["art-title"]}>{t("رحلة النضج", "Maturity journey")}</span>
                  <span className={styles["art-tag"]}>{LEVEL_COUNT} {t("مستويات", "levels")}</span>
                </div>
                <div className={styles.ladder}>
                  {LEVELS.map((l, i) => (
                    <div className={styles["ladder-row"]} key={i}>
                      <strong>0{i + 1}</strong>
                      <div className={styles["ladder-track"]}>
                        <div className={styles["ladder-fill"]} style={{ width: `${((i + 1) / LEVEL_COUNT) * 100}%` }} />
                      </div>
                      <span>{txt(l.name)}</span>
                    </div>
                  ))}
                </div>
                <div className={styles["art-foot"]}>
                  {t(
                    "من ممارسات فردية إلى تنفيذ مؤسسي قائم على الأدلة والتحسين المستمر.",
                    "From individual efforts to evidence-driven execution and continuous improvement.",
                  )}
                </div>
              </div>
            </div>
          </section>
          <section className={styles.section}>
            <div className={styles.wrap}>
              <div className={styles["section-heading"]}>
                <h2>{t("ماذا نقيس؟", "What we assess")}</h2>
                <p>{t(`${DIMENSIONS.length} أبعاد لصورة متكاملة عن التنفيذ.`, `${DIMENSIONS.length} dimensions for a complete view of execution.`)}</p>
              </div>
              <div className={styles["dimension-grid"]}>
                {DIMENSIONS.map((d, i) => (
                  <article className={styles["dim-card"]} key={i}>
                    <div className={styles["dim-icon"]} aria-hidden="true">{d.icon}</div>
                    <h3>{txt(d.name)}</h3>
                    <p>{txt(d.desc)}</p>
                  </article>
                ))}
              </div>
              <div className={styles.note}>
                <span aria-hidden="true">ⓘ</span>
                <div>
                  <strong>{t("قبل البدء:", "Before you begin:")}</strong>{" "}
                  {t(
                    "أجب بحسب الممارسات الفعلية لا المخطط لها. هذا نموذج ذاتي تجريبي وليس شهادة أو تقييمًا معتمدًا. تُحفظ إجاباتك في متصفحك. عند إتمام التقييم يُسجَّل إكماله مجهولًا (النموذج والنتيجة والوقت) لأغراض إحصائية، ولا يُربط باسمك أو بريدك إلا إذا طلبت التقرير المفصل بالبريد.",
                    "Answer based on actual practices, not anticipated ones. This experimental self-assessment is not a certification or accredited assessment. Your answers stay in your browser. Completing the assessment records an anonymous completion (model, score and time) for statistics; it is linked to your name or e-mail only if you request the detailed report by e-mail.",
                  )}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {screen === "quiz" && (
        <section className={`${styles.assessment} ${styles.wrap}`}>
          <div className={styles["assessment-top"]}>
            <div>
              <h1>{txt(model.title)}</h1>
              <p>{t("أجب بحسب الممارسات الفعلية والأدلة المتاحة، لا الأهداف المستقبلية.", "Answer based on actual practices and available evidence, not future ambitions.")}</p>
            </div>
            <strong dir="ltr" aria-live="polite">{count}/{TOTAL}</strong>
          </div>
          <div
            className={styles.progress}
            role="progressbar"
            aria-label={t("الإجابات المكتملة", "Completed answers")}
            aria-valuemin={0}
            aria-valuemax={TOTAL}
            aria-valuenow={count}
          >
            <div style={{ width: `${(count / TOTAL) * 100}%` }} />
          </div>
          <div className={styles["quiz-grid"]}>
            <aside className={styles.sidebar}>
              <h2>{t("أبعاد التقييم", "Assessment dimensions")}</h2>
              <nav className={styles["sidebar-nav"]} aria-label={t("الأبعاد", "Dimensions")}>
                {DIMENSIONS.map((dim, i) => {
                  const c = answers.slice(dimStart(i), dimStart(i) + DIMENSIONS[i].questions.length).filter((v) => v !== null).length;
                  const active = i === currentDim;
                  return (
                    <button
                      key={i}
                      className={`${styles["dim-nav"]} ${active ? styles.active : ""}`}
                      aria-label={`${txt(dim.name)} ${c}/${dim.questions.length}`}
                      aria-current={active ? "step" : undefined}
                      onClick={() => {
                        const first = answers.slice(dimStart(i), dimStart(i) + DIMENSIONS[i].questions.length).findIndex((v) => v === null);
                        setStep(dimStart(i) + (first < 0 ? 0 : first));
                        focusQuestion();
                      }}
                    >
                      <span className={styles.bubble}>{c === dim.questions.length ? "✓" : i + 1}</span>
                      <span className={styles["nav-name"]}>{txt(dim.short)}</span>
                      <small dir="ltr">{c}/{dim.questions.length}</small>
                    </button>
                  );
                })}
              </nav>
            </aside>
            <article className={styles["question-card"]}>
              <div className={styles["question-meta"]}>
                <span>{txt(DIMENSIONS[currentDim].name)}</span>
                <span>
                  {t("السؤال", "Question")} <bdi dir="ltr">{step + 1} / {TOTAL}</bdi>
                </span>
              </div>
              <h2 id="maturity-question" tabIndex={-1} ref={questionRef}>
                {txt(DIMENSIONS[currentDim].questions[currentQ].question)}
              </h2>
              <p>{t("اختر الوصف الأقرب للممارسة الفعلية؛ ستنتقل تلقائيًا إلى السؤال التالي.", "Choose the statement closest to actual practice; the next question opens automatically.")}</p>
              <div className={styles.options} role="group" aria-labelledby="maturity-question">
                {LEVELS.map((l, i) => (
                  <button
                    key={`${step}-${i}`}
                    type="button"
                    className={`${styles.option} ${answers[step] === i + 1 ? styles.selected : ""}`}
                    aria-pressed={answers[step] === i + 1}
                    onClick={(e) => {
                      if (e.detail > 1) return; // ignore double-tap repeats
                      choose(i + 1);
                    }}
                  >
                    <span className={styles["choice-indicator"]} aria-hidden="true" />
                    <span className={styles["option-text"]}>
                      <strong>{i + 1}. {txt(l.option)}</strong>
                      <small>{txt(l.desc)}</small>
                    </span>
                  </button>
                ))}
              </div>
              <div className={styles["quiz-buttons"]}>
                <button
                  className={styles.secondary}
                  onClick={() => {
                    if (step === 0) goto("home");
                    else {
                      setStep(step - 1);
                      focusQuestion();
                    }
                  }}
                >
                  {step === 0 ? t("الرئيسية", "Home") : t("السابق", "Previous")}
                </button>
                <div className={styles.dots} aria-hidden="true">
                  {Array.from({ length: DIMENSIONS[currentDim].questions.length }, (_, i) => (
                    <span
                      key={i}
                      className={`${styles.dot} ${answers[dimStart(currentDim) + i] !== null ? styles.done : ""} ${currentQ === i ? styles.current : ""}`}
                    />
                  ))}
                </div>
                {count === TOTAL ? (
                  <button className={styles.primary} onClick={() => goto("results")}>
                    {t("العودة للتقرير", "Return to report")}
                  </button>
                ) : (
                  <span className={styles["auto-hint"]}>{t("انتقال تلقائي", "Auto-advance")}</span>
                )}
              </div>
            </article>
          </div>
          <p className={styles.helper}>
            {t("يمكنك العودة إلى السؤال السابق أو اختيار أي بُعد لتعديل الإجابات.", "Return to the previous question or choose any dimension to edit your answers.")}
          </p>
        </section>
      )}

      {screen === "results" && !result && (<section className={`${styles.wrap} ${styles.results}`}><div className={styles.panel}><h2>{t("أكمل الإجابات لعرض النتيجة","Complete answers to view results")}</h2><p className={styles.muted}>{count}/{TOTAL}</p><button className={styles.primary} onClick={() => { setStep(Math.max(0, answers.findIndex((v) => v === null))); goto("quiz"); }}>{t("متابعة التقييم","Resume assessment")}</button></div></section>)}
      {screen === "results" && result && (
        <>
          {/* Print/PDF-only report header (AC-06): original SHURU logo asset
              (public/shuru-logo.svg, byte-identical copy of the supplied
              brand vector), model name/version, assessment date,
              methodology and indicative disclaimer. Hidden on screen. */}
          <span className={styles["print-running-logo"]} aria-hidden="true"><Image src="/shuru-logo.svg" alt="SHURU" width={180} height={90} unoptimized /></span>
          <div className={`${styles.wrap} ${styles["print-header"]}`} aria-hidden="true">
            <div className={styles["print-header-top"]}>
              <span className={styles["print-logo"]}>
                <Image
                  src="/shuru-logo.svg"
                  alt=""
                  width={180}
                  height={90}
                  unoptimized
                  loading="eager"
                />
              </span>
              <div className={styles["print-header-meta"]}>
                <p className={styles["print-eyebrow"]}>
                  {t("شروع · مركز التقييم المؤسسي", "SHURU · Institutional Assessment Center")}
                </p>
                <p className={styles["print-title"]}>{txt(model.title)}</p>
                <p className={styles["print-meta-line"]}>
                  {t("إصدار النموذج", "Model version")}{" "}
                  <bdi dir="ltr">{model.version}</bdi>
                  {" · "}
                  {t("تاريخ التقييم", "Assessment date")}: {printDate}
                </p>
              </div>
            </div>
            <p className={styles["print-method"]}>
              <strong>{t("المنهجية:", "Methodology:")}</strong> {txt(model.methodology.basis)}{" "}
              <strong>{t("مراجع استرشادية:", "Reference sources:")}</strong>{" "}
              {model.methodology.sources.join(" · ")}
            </p>
            <p className={styles["print-disclaimer"]}>{txt(model.methodology.disclaimer)}</p>
          </div>
          <section className={styles["result-head"]}>
            <div className={styles.wrap}>
              <div>
                <span className={styles["result-logo"]}>
                  <Image src="/shuru-logo.svg" alt="SHURU | شروع" width={300} height={300} unoptimized />
                </span>
                <div className={styles.eyebrow}>SHURU · ASSESSMENT CENTER</div>
                <h1>{txt(model.title)}</h1>
                <p>{t("ملخص ذاتي استرشادي مبني على إجاباتك.", "Indicative self-assessment based on your responses.")}</p>
              </div>
              <div className={styles.actions}>
                <button className={styles.ghost} onClick={() => { setStep(0); goto("quiz"); }}>
                  {t("مراجعة الإجابات", "Review answers")}
                </button>
              </div>
            </div>
          </section>
          <div className={`${styles.wrap} ${styles.results}`}>
            <div className={styles["score-grid"]}>
              <section className={styles.panel}>
                <h2>{t("مستوى النضج الإجمالي", "Overall maturity")}</h2>
                <div className={styles["score-main"]}>
                  <div
                    className={styles.ring}
                    style={{
                      background: `conic-gradient(var(--teal) 0% ${result.overall}%,#e3ebed ${result.overall}% 100%)`,
                    }}
                  >
                    <div className={styles["ring-inner"]}>
                      <strong>{formatPct(result.overall)}</strong>
                      <small>{t("درجة النضج", "Maturity score")}</small>
                    </div>
                  </div>
                  <div className={styles["score-info"]}>
                    <span className={styles["level-pill"]}>
                      {t("المستوى", "Level")} <bdi dir="ltr">{maturityIndex(result.overall, LEVEL_COUNT) + 1} / {LEVEL_COUNT}</bdi>
                    </span>
                    <h3>{txt(LEVELS[maturityIndex(result.overall, LEVEL_COUNT)].name)}</h3>
                    <p>{txt(LEVELS[maturityIndex(result.overall, LEVEL_COUNT)].result)}</p>
                  </div>
                </div>
                <div className={styles["levels-strip"]}>
                  {LEVELS.map((l, i) => (
                    <div key={i} className={i === maturityIndex(result.overall, LEVEL_COUNT) ? styles.current : ""}>
                      <b>{i + 1}</b>
                      {txt(l.name)}
                    </div>
                  ))}
                </div>
              </section>
              <section className={styles.panel}>
                <h2>{t("الأداء حسب الأبعاد", "Performance by dimension")}</h2>
                {result.dimensions.map((s) => (
                  <div className={styles.scorebar} key={s.index}>
                    <div className={styles["bar-label"]}>
                      <span>{txt(DIMENSIONS[s.index].name)}</span>
                      <b>{formatPct(s.pct)}</b>
                    </div>
                    <div className={styles.track} aria-label={formatPct(s.pct)}>
                      <div className={s.pct < 40 ? styles.low : ""} style={{ width: `${s.pct}%` }} />
                    </div>
                  </div>
                ))}
              </section>
            </div>

            {result.criticalCount > 0 && (
              <div className={`${styles.note} ${styles["risk-note"]}`}>
                <span aria-hidden="true">ⓘ</span>
                <div>
                  <strong>{t("فجوات تستحق الانتباه", "Gaps requiring attention")}:</strong>{" "}
                  {t("ممارسات في أدنى مستويات التطبيق:", "Practices at the lowest implementation levels:")}{" "}
                  <bdi dir="ltr">{result.criticalCount}/{TOTAL}</bdi>.{" "}
                  {t("حتى لو كانت الدرجة الإجمالية مرتفعة. راجع أولويات التحسين أدناه.", "even if the overall score is high. Review the improvement priorities below.")}
                </div>
              </div>
            )}


            <section className={styles["results-section"]}>
              <h2>{t("خارطة الأبعاد (رادار)", "Dimension radar")}</h2>
              <div className={styles.panel}>
                <RadarChart
                  values={result.dimensions.map((d) => d.pct)}
                  labels={DIMENSIONS.map((d) => txt(d.short))}
                />
              </div>
            </section>

            <section className={styles["results-section"]}>
              <h2>{t("تحليل الفجوات", "Gap analysis")}</h2>
              <p>
                {result.dimensions.every((d) => d.pct === 100)
                  ? t("جميع الأبعاد عند الحد الأعلى وفق إجاباتك. تحقق من النتائج بالأدلة المستقلة.", "All dimensions are at the maximum based on your responses. Validate results with independent evidence.")
                  : t("رتّبنا الأبعاد بدءًا من الأقل نضجًا. الفجوة محسوبة مقابل الحد الأعلى للنموذج (100%).", "Dimensions are ranked from lowest maturity. Gaps are measured against the model maximum (100%).")}
              </p>
              <div className={styles["gap-table"]}>
                <table>
                  <thead>
                    <tr>
                      <th>{t("البُعد", "Dimension")}</th>
                      <th>{t("الدرجة", "Score")}</th>
                      <th>{t("الفجوة (نقطة مئوية)", "Gap (pp)")}</th>
                      <th>{t("المستوى", "Level")}</th>
                      <th>{t("أولوية التحسين", "Priority")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...result.dimensions]
                      .sort((a, b) => a.pct - b.pct)
                      .map((s) => (
                        <tr key={s.index}>
                          <td><strong>{txt(DIMENSIONS[s.index].name)}</strong></td>
                          <td data-label={t("الدرجة", "Score")}>{formatPct(s.pct)}</td>
                          <td data-label={t("الفجوة (نقطة مئوية)", "Gap (pp)")}>{formatNumber(s.gap)}</td>
                          <td data-label={t("المستوى", "Level")}>{txt(LEVELS[maturityIndex(s.pct, LEVEL_COUNT)].name)}</td>
                          <td data-label={t("الأولوية", "Priority")}>
                            <span className={`${styles.priority} ${priorityClass(s.priority)}`}>
                              {priorityName(s.priority)}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className={styles["results-section"]}>
              <h2>{t("أولويات التحسين المخصصة", "Personalized improvement priorities")}</h2>
              <p>{t("أهم الممارسات التي تستدعي الاهتمام، مرتبة بحسب أدنى الإجابات ثم أدنى درجات الأبعاد.", "Practices requiring attention, prioritized by lowest answers then lowest dimension scores.")}</p>
              <div className={styles["rec-grid"]}>
                {result.items.filter((x) => x.answer < LEVEL_COUNT).length > 0 ? (
                  result.items
                    .filter((x) => x.answer < LEVEL_COUNT)
                    .slice(0, 5)
                    .map((x, i) => (
                      <article className={styles["rec-card"]} key={x.number}>
                        <span
                          className={`${styles.priority} ${x.answer <= 1 ? styles.high : LEVEL_COUNT > 2 && x.answer === 2 ? styles.medium : styles.maintain}`}
                        >
                          {t("الأولوية", "Priority")} {i + 1} · <bdi dir="ltr">{x.answer}/{LEVEL_COUNT}</bdi>
                        </span>
                        <h3>{txt(DIMENSIONS[x.dimensionIndex].name)}</h3>
                        <p>{txt(x.recommendation)}</p>
                        <div className={styles["rec-source"]}>
                          {t("مرتبطة بالسؤال", "Linked to question")} {x.number} · {txt(LEVELS[x.answer - 1].option)}
                        </div>
                      </article>
                    ))
                ) : (
                  <article className={styles["rec-card"]}>
                    <span className={`${styles.priority} ${styles.maintain}`}>{t("استدامة", "Sustain")}</span>
                    <h3>{t("التحقق والتحسين المستمر", "Validate and continuously improve")}</h3>
                    <p>{t("اختبر النتائج مع أصحاب المصلحة والأدلة المستقلة، وراجع الممارسات دوريًا لضمان استمرار فعاليتها.", "Validate results with stakeholders and independent evidence, and review practices regularly to sustain effectiveness.")}</p>
                  </article>
                )}
              </div>
            </section>


            <section className={styles["results-section"]}>
              <h2>{t("خارطة التحسين 30 / 60 / 90 يومًا", "30 / 60 / 90-day improvement roadmap")}</h2>
              <p>{t("مرتبة من أضعف الممارسات: تثبيت الأساسيات، ثم البناء، ثم المأسسة والقياس.", "Sequenced from the weakest practices: stabilize, build, then institutionalize and measure.")}</p>
              <div className={styles["rec-grid"]}>
                {result.roadmap.map((phase) => (
                  <article className={styles["rec-card"]} key={phase.days}>
                    <span className={`${styles.priority} ${phase.days === 30 ? styles.high : phase.days === 60 ? styles.medium : styles.maintain}`}>
                      {phase.days} {t("يومًا", "days")}
                    </span>
                    <h3>
                      {phase.days === 30
                        ? t("التثبيت والحسم", "Stabilize & decide")
                        : phase.days === 60
                          ? t("البناء والتطبيق", "Build & implement")
                          : t("المأسسة والقياس", "Institutionalize & measure")}
                    </h3>
                    {phase.items.length > 0 ? (
                      <ul style={{ margin: 0, paddingInlineStart: 18 }}>
                        {phase.items.map((x) => (
                          <li key={x.number} style={{ marginBottom: 8 }}>
                            <strong>{txt(DIMENSIONS[x.dimensionIndex].short)}:</strong> {txt(x.recommendation)}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>{t("لا إجراءات متبقية في هذه المرحلة وفق إجاباتك؛ حافظ على الممارسات وراجعها دوريًا.", "No remaining actions in this phase based on your answers; sustain and review practices periodically.")}</p>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <section className={`${styles["results-section"]} ${styles["no-print"]}`}>
              <div className={`${styles.panel} ${styles["report-email"]}`}>
                <h2>{t("أرسل التقرير المفصل إلى بريدك", "Send the detailed report to your e-mail")}</h2>
                <p>
                  {t(
                    "نتيجتك كاملة أمامك الآن بلا تسجيل. إن رغبت، نرسل نسخة مفصلة إلى بريدك مع ملف PDF مرفق، تشمل الأبعاد والفجوات والأولويات وخارطة 30/60/90 يومًا.",
                    "Your full result is above, with no registration. If you wish, we will e-mail a detailed copy with a PDF attached, covering dimensions, gaps, priorities and the 30/60/90-day roadmap.",
                  )}
                </p>
                {reportState === "sent" ? (
                  <p className={styles["report-status-ok"]} role="status">
                    {t(
                      "أُرسل التقرير مع ملف PDF إلى بريدك. إن لم يصلك خلال دقائق، تحقق من مجلد الرسائل غير المرغوبة.",
                      "The report was sent to your e-mail with a PDF attached. If it does not arrive within a few minutes, check your spam folder.",
                    )}
                  </p>
                ) : (
                  <form onSubmit={submitReportEmail} noValidate>
                    <div className={styles["report-fields"]}>
                      <label>
                        <span>{t("البريد الإلكتروني", "E-mail address")} *</span>
                        <input
                          type="email"
                          name="email"
                          autoComplete="email"
                          dir="ltr"
                          required
                          value={reportEmail}
                          onChange={(e) => setReportEmail(e.target.value)}
                          placeholder="name@company.com"
                        />
                      </label>
                      <label>
                        <span>{t("الاسم (اختياري)", "Name (optional)")}</span>
                        <input
                          type="text"
                          name="name"
                          autoComplete="name"
                          maxLength={80}
                          value={reportName}
                          onChange={(e) => setReportName(e.target.value)}
                        />
                      </label>
                    </div>
                    {/* Honeypot: hidden from people, filled by bots. */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className={styles.honeypot}
                      value={reportHoneypot}
                      onChange={(e) => setReportHoneypot(e.target.value)}
                    />
                    <label className={styles["report-consent"]}>
                      <input
                        type="checkbox"
                        checked={reportConsent}
                        onChange={(e) => setReportConsent(e.target.checked)}
                      />
                      <span>
                        {t(
                          "أوافق على إرسال التقرير المفصل مع ملف PDF إلى بريدي. تُستخدم إجاباتي لإعداد التقرير عند الإرسال فقط.",
                          "I agree to receive the detailed report with a PDF attached by e-mail. My answers are used to prepare the report when I submit.",
                        )}
                      </span>
                    </label>
                    <label className={styles["report-consent"]}>
                      <input
                        type="checkbox"
                        checked={contactConsent}
                        onChange={(e) => setContactConsent(e.target.checked)}
                      />
                      <span>
                        {t(
                          "اختياري: أوافق على تواصل شروع معي بخصوص نتيجتي. بدونه يصلك التقرير فقط ولا يتواصل معك أحد.",
                          "Optional: I agree to SHURU following up about my result. Without it, you only receive the report and nobody contacts you.",
                        )}
                      </span>
                    </label>
                    {reportState === "error" && (
                      <p className={styles["report-status-error"]} role="alert">{reportError}</p>
                    )}
                    <button
                      type="submit"
                      className={styles.primary}
                      disabled={reportState === "sending"}
                    >
                      {reportState === "sending"
                        ? t("جارٍ الإرسال…", "Sending…")
                        : t("إرسال التقرير إلى بريدي", "Send the report to my e-mail")}
                    </button>
                  </form>
                )}
              </div>
            </section>

            <div className={`${styles.actions} ${styles["result-actions"]} ${styles["no-print"]}`}>
              <a className={styles.primary} href={`/${ar ? "ar" : "en"}/request-info?source=assessment&model=${model.slug}&score=${Math.round(result.overall)}`}>
                {t("احجز جلسة تشخيصية", "Book a diagnostic session")}
              </a>
              <a className={styles.secondary} href={`/${ar ? "ar" : "en"}/services`}>
                {t("اطلب خدماتنا", "Request our services")}
              </a>
            </div>
            <details className={styles.method} open>
              <summary>{t("كيف احتُسبت النتائج؟", "How was the score calculated?")}</summary>
              <p>{t(
                `كل سؤال يأخذ درجة من 1 إلى ${LEVEL_COUNT}، وتُحوّل إلى مقياس من 0 إلى 100 وفق المعادلة: (الدرجة − 1) ÷ ${LEVEL_COUNT - 1} × 100. درجة البُعد هي متوسط درجات أسئلته، والدرجة الإجمالية موزونة بأوزان الأبعاد: مجموع (درجة البُعد × وزنه) ÷ 100، حيث الأوزان: ${DIMENSIONS.map((d) => `${txt(d.short)} ${formatNumber(d.weight)}%`).join("، ")} (مجموعها 100%).`,
                `Each response is scored from 1 to ${LEVEL_COUNT} and normalized to 0–100 using (score − 1) ÷ ${LEVEL_COUNT - 1} × 100. A dimension score is the mean of its questions, and the overall score is weighted by dimension weights: sum(dimension score × weight) ÷ 100, with weights ${DIMENSIONS.map((d) => `${txt(d.short)} ${formatNumber(d.weight)}%`).join(", ")} (summing to 100%).`,
              )}</p>
              <p>{t(
                `حدود المستويات (نطاقات متساوية بعرض ${formatNumber(100 / LEVEL_COUNT)} نقطة): ${LEVELS.map((l, i) => `${txt(l.name)} ${formatNumber((i * 100) / LEVEL_COUNT)} إلى ${i === LEVEL_COUNT - 1 ? "100" : `أقل من ${formatNumber(((i + 1) * 100) / LEVEL_COUNT)}`}`).join("؛ ")}. الأولويات: عالية إذا كانت درجة البُعد أقل من 40% أو توجد ممارسة عند أدنى مستوى (1/${LEVEL_COUNT})؛ متوسطة إذا كانت أقل من 80% أو توجد ممارسة عند المستوى الثاني (2/${LEVEL_COUNT}) دون تحقق الأولوية العالية؛ واستدامة بخلاف ذلك. لا تغيّر تنبيهات الفجوات الدرجة الإجمالية.`,
                `Level bands (equal bands of ${formatNumber(100 / LEVEL_COUNT)} points): ${LEVELS.map((l, i) => `${txt(l.name)} ${formatNumber((i * 100) / LEVEL_COUNT)} to ${i === LEVEL_COUNT - 1 ? "100" : `under ${formatNumber(((i + 1) * 100) / LEVEL_COUNT)}`}`).join("; ")}. Priorities: high if a dimension scores below 40% or any practice is at the lowest level (1/${LEVEL_COUNT}); medium if below 80% or any practice is at the second level (2/${LEVEL_COUNT}), unless high applies; sustain otherwise. Gap alerts do not change the overall score.`,
              )}</p>
              <p><strong>{t("أساس النموذج:", "Model basis:")}</strong> {txt(model.methodology.basis)}</p>
              <p><strong>{t("مراجع استرشادية:", "Reference sources:")}</strong> {model.methodology.sources.join(" · ")}</p>
              <p>{txt(model.methodology.disclaimer)}</p>
              <p>{t("هذه منهجية تجريبية أعدت للنموذج الأولي ولم تُختبر سيكومتريًا أو تُعاير على عينة سوقية. النتائج ليست اعتمادًا أو مقارنة معيارية.", "This experimental prototype methodology has not undergone psychometric validation or market benchmarking. Results are neither accreditation nor a benchmark.")}</p>
            </details>

            <div className={`${styles.actions} ${styles["result-actions"]}`}>
              <button className={styles.secondary} onClick={restart}>
                {t("بدء تقييم جديد", "Start new assessment")}
              </button>
            </div>
          </div>
        </>
      )}

      <dialog ref={dialogRef} aria-labelledby="maturity-dialog-title">
        <div className={styles["dialog-inner"]}>
          <h2 id="maturity-dialog-title">{t("هل تريد بدء تقييم جديد؟", "Start a new assessment?")}</h2>
          <p>{t("سيتم مسح الإجابات السابقة المحفوظة في هذا المتصفح.", "Your previous responses stored in this browser will be cleared.")}</p>
          <div className={styles.actions}>
            <button className={styles.primary} onClick={confirmRestart}>
              {t("ابدأ تقييمًا جديدًا", "Start new assessment")}
            </button>
            <button className={styles.secondary} onClick={() => dialogRef.current?.close()}>
              {t("إلغاء", "Cancel")}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
