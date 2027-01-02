import type { AssessmentModel } from '../types';
import { STANDARD_DISCLAIMER } from '../types';

// Data ported verbatim from SHURU SEMM handoff v0.3 (model.js).
export const SEMM_MODEL: AssessmentModel = {
  id: 'semm',
  slug: 'strategy-execution-maturity',
  version: '0.3.0',
  title: { ar: 'تقييم نضج تنفيذ الاستراتيجية', en: 'Strategy Execution Maturity Assessment' },
  subtitle: { ar: 'هل تنفّذ منظمتك استراتيجيتها بفاعلية؟', en: 'Is your organization executing its strategy effectively?' },
  description: {
    ar: 'قيّم نضج تنفيذ الاستراتيجية عبر خمسة أبعاد مترابطة، واكتشف الفجوات وأولويات التحسين في منظمتك.',
    en: 'Assess strategy execution across five connected dimensions. Discover your gaps and identify what to improve first.',
  },
  estimatedMinutes: '5–8',
  dimensions: [
 {
  "weight": 20,
   "name": {
   "ar": "المواءمة الاستراتيجية",
   "en": "Strategic alignment"
  },
  "short": {
   "ar": "المواءمة",
   "en": "Alignment"
  },
  "icon": "◎",
  "desc": {
   "ar": "ترجمة التوجه الاستراتيجي إلى أولويات ومخرجات واضحة.",
   "en": "Translate strategic intent into clear priorities and outcomes."
  },
  "questions": [
   {
    "question": {
     "ar": "إلى أي مدى ترتبط أهداف الإدارات بالأهداف الاستراتيجية للمنظمة؟",
     "en": "To what extent are departmental objectives linked to the organization's strategic objectives?"
    },
    "recommendation": {
     "ar": "اربط أهداف الإدارات بالأهداف الاستراتيجية عبر مصفوفة مواءمة، وحدد مالكًا لكل هدف.",
     "en": "Map departmental objectives to strategic objectives and assign an accountable owner to each."
    }
   },
   {
    "question": {
     "ar": "إلى أي مدى تُترجم الاستراتيجية إلى مبادرات ومخرجات قابلة للتنفيذ والقياس؟",
     "en": "To what extent is strategy translated into actionable initiatives and measurable outcomes?"
    },
    "recommendation": {
     "ar": "حوّل الأهداف إلى مبادرات محددة بمخرجات ومؤشرات ومالكين ومواعيد.",
     "en": "Translate objectives into initiatives with defined deliverables, measures, owners and deadlines."
    }
   },
   {
    "question": {
     "ar": "هل تُستخدم الأولويات الاستراتيجية فعليًا لاختيار الأعمال التي تستحق التنفيذ أو التأجيل؟",
     "en": "Are strategic priorities actively used to decide what to execute or defer?"
    },
    "recommendation": {
     "ar": "اعتمد معايير واضحة لإعطاء الأولوية، وراجع قائمة الأعمال لاستبعاد ما لا يحقق أثرًا استراتيجيًا.",
     "en": "Adopt explicit prioritization criteria and review the work backlog for activities with limited strategic value."
    }
   },
   {
    "question": {
     "ar": "إلى أي مدى يفهم الموظفون كيف يساهم عملهم اليومي في تحقيق الاستراتيجية؟",
     "en": "To what extent do employees understand how their daily work contributes to strategy?"
    },
    "recommendation": {
     "ar": "أطلق جلسات توضيح قصيرة تربط أعمال الفرق بالأهداف ومؤشرات النجاح ذات الصلة.",
     "en": "Run focused sessions connecting teams' daily work to objectives and relevant success measures."
    }
   },
   {
    "question": {
     "ar": "هل تُراجع الاستراتيجية وخطط التنفيذ عند تغير البيئة أو الافتراضات؟",
     "en": "Are strategy and execution plans reviewed when conditions or assumptions change?"
    },
    "recommendation": {
     "ar": "ضع آلية لمراجعة الافتراضات ربع سنويًا وتحديث الأولويات وخطط التنفيذ عند تغيرها.",
     "en": "Establish quarterly assumption reviews and update priorities and execution plans when conditions change."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "الحوكمة وصلاحيات القرار",
   "en": "Governance & decision rights"
  },
  "short": {
   "ar": "الحوكمة",
   "en": "Governance"
  },
  "icon": "◇",
  "desc": {
   "ar": "وضوح المسؤوليات والقرارات والتصعيد والمساءلة.",
   "en": "Clarify accountability, decisions and escalation."
  },
  "questions": [
   {
    "question": {
     "ar": "إلى أي مدى تتحدد صلاحيات اتخاذ القرارات والمسؤوليات التنفيذية بوضوح؟",
     "en": "To what extent are decision-making authority and execution responsibilities clearly defined?"
    },
    "recommendation": {
     "ar": "وثّق مصفوفة صلاحيات القرار والمسؤوليات واعتمدها مع أصحاب المصلحة.",
     "en": "Document and approve a decision-rights and accountability matrix with stakeholders."
    }
   },
   {
    "question": {
     "ar": "هل توجد آلية واضحة لتصعيد العوائق والقرارات المتأخرة وحسمها؟",
     "en": "Is there a clear mechanism to escalate and resolve blockers and delayed decisions?"
    },
    "recommendation": {
     "ar": "أنشئ مسار تصعيد بزمن استجابة محدد وسجل قرارات يُراجع دوريًا.",
     "en": "Create a time-bound escalation path and regularly reviewed decision log."
    }
   },
   {
    "question": {
     "ar": "إلى أي مدى تُعقد اجتماعات الحوكمة لاتخاذ قرارات ومتابعة تنفيذها، وليس لمجرد عرض الحالة؟",
     "en": "To what extent do governance meetings make decisions and track follow-through rather than merely report status?"
    },
    "recommendation": {
     "ar": "أعد تصميم اجتماعات الحوكمة حول القرارات المطلوبة، مع مالك وموعد لكل إجراء.",
     "en": "Redesign governance meetings around required decisions and assign an owner and due date to each action."
    }
   },
   {
    "question": {
     "ar": "هل يتحمل مالكو الأهداف والمبادرات مسؤولية واضحة عن النتائج المتفق عليها؟",
     "en": "Are objective and initiative owners held clearly accountable for agreed outcomes?"
    },
    "recommendation": {
     "ar": "عيّن مالكًا مسؤولًا عن كل هدف ومبادرة، وحدد متطلبات المساءلة والمراجعة.",
     "en": "Assign one accountable owner per objective and initiative, with explicit review and accountability expectations."
    }
   },
   {
    "question": {
     "ar": "إلى أي مدى تتم مراقبة مخاطر التنفيذ وتعارض المصالح والاعتماديات بين الإدارات؟",
     "en": "To what extent are execution risks, competing interests and interdepartmental dependencies monitored?"
    },
    "recommendation": {
     "ar": "وحد سجل المخاطر والاعتماديات واربطه بمراجعة الحوكمة واتخاذ القرار.",
     "en": "Consolidate risks and dependencies in a shared register linked to governance reviews and decisions."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "المبادرات والمحافظ",
   "en": "Initiatives & portfolios"
  },
  "short": {
   "ar": "المحافظ",
   "en": "Portfolios"
  },
  "icon": "▤",
  "desc": {
   "ar": "اختيار المبادرات وإدارتها وموازنة المحفظة وفق القيمة.",
   "en": "Select, manage and balance initiatives around value."
  },
  "questions": [
   {
    "question": {
     "ar": "هل توجد محفظة موحدة توضح المبادرات الاستراتيجية وحالتها وارتباطها بالأهداف؟",
     "en": "Is there a unified portfolio showing strategic initiatives, their status and links to objectives?"
    },
    "recommendation": {
     "ar": "أنشئ سجلًا موحدًا للمحفظة يربط كل مبادرة بهدف وحالة ومالك ومخرجات.",
     "en": "Create a single portfolio register linking every initiative to an objective, status, owner and deliverables."
    }
   },
   {
    "question": {
     "ar": "هل تخضع المبادرات لتقييم منهجي للقيمة والتكلفة والمخاطر والجدوى قبل اعتمادها؟",
     "en": "Are initiatives systematically assessed for value, cost, risk and feasibility before approval?"
    },
    "recommendation": {
     "ar": "فرض بطاقة تقييم مبادرة موحدة تتضمن القيمة والتكلفة والمخاطر والجدوى قبل اعتمادها.",
     "en": "Require a standard initiative assessment covering value, cost, risk and feasibility before approval."
    }
   },
   {
    "question": {
     "ar": "إلى أي مدى تستخدم المنظمة معايير موحدة للتخطيط والمتابعة وإدارة التغيير في المبادرات؟",
     "en": "To what extent does the organization use consistent planning, tracking and change-control standards across initiatives?"
    },
    "recommendation": {
     "ar": "ضع حدًا أدنى موحدًا لخطة المبادرة والتقارير وإدارة التغييرات حسب حجمها وتعقيدها.",
     "en": "Define minimum standards for initiative planning, reporting and change control proportionate to complexity."
    }
   },
   {
    "question": {
     "ar": "هل تُدار الاعتماديات بين المبادرات استباقيًا لتجنب التعارض والتأخير؟",
     "en": "Are dependencies between initiatives proactively managed to avoid conflict and delays?"
    },
    "recommendation": {
     "ar": "ارسم خريطة الاعتماديات بين المبادرات، وراجع المسارات الحرجة والتعارضات بانتظام.",
     "en": "Map initiative dependencies and review critical paths and conflicts regularly."
    }
   },
   {
    "question": {
     "ar": "هل تُعاد موازنة المحفظة بإيقاف أو تعديل المبادرات التي لم تعد تحقق قيمة كافية؟",
     "en": "Is the portfolio rebalanced by stopping or adjusting initiatives that no longer generate sufficient value?"
    },
    "recommendation": {
     "ar": "اعتمد مراجعة دورية للمحفظة تتضمن قرارات الاستمرار أو التعديل أو الإيقاف بناء على القيمة.",
     "en": "Institute recurring portfolio reviews with explicit continue, adapt or stop decisions based on value."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "قياس الأداء والأثر",
   "en": "Performance & impact"
  },
  "short": {
   "ar": "الأداء",
   "en": "Performance"
  },
  "icon": "◉",
  "desc": {
   "ar": "قياس النتائج والمنافع والتعلم من الانحرافات.",
   "en": "Measure results and benefits, and learn from deviations."
  },
  "questions": [
   {
    "question": {
     "ar": "هل ترتبط مؤشرات الأداء بالأهداف الاستراتيجية والنتائج المطلوبة وليس بالأنشطة فقط؟",
     "en": "Are performance indicators linked to strategic objectives and intended outcomes, not just activities?"
    },
    "recommendation": {
     "ar": "راجع المؤشرات واستبدل المؤشرات النشاطية غير المفيدة بمقاييس نتائج ترتبط بالأهداف.",
     "en": "Review KPIs and replace low-value activity metrics with outcome measures tied to objectives."
    }
   },
   {
    "question": {
     "ar": "هل لكل مؤشر أداء تعريف موحد وخط أساس ومستهدف ومصدر بيانات ومالك واضح؟",
     "en": "Does each performance indicator have a consistent definition, baseline, target, data source and owner?"
    },
    "recommendation": {
     "ar": "أنشئ قاموس مؤشرات معتمدًا يحدد التعريف وخط الأساس والمستهدف والمصدر والمالك.",
     "en": "Build an approved KPI dictionary covering definitions, baselines, targets, data sources and owners."
    }
   },
   {
    "question": {
     "ar": "إلى أي مدى تُستخدم بيانات الأداء لاتخاذ إجراءات تصحيحية عند الانحراف عن المستهدفات؟",
     "en": "To what extent are performance data used to trigger corrective action when targets are missed?"
    },
    "recommendation": {
     "ar": "اربط مراجعة الانحرافات بتحليل السبب الجذري وإجراءات تصحيحية بمواعيد ومالكين.",
     "en": "Link variance reviews to root-cause analysis and time-bound corrective actions with named owners."
    }
   },
   {
    "question": {
     "ar": "هل تُحدد المنافع المتوقعة للمبادرات ويُقاس تحققها بعد تسليم المخرجات؟",
     "en": "Are expected initiative benefits defined and their realization measured after deliverables are handed over?"
    },
    "recommendation": {
     "ar": "أعد خطة تحقيق منافع تحدد مؤشرات المنافع ومالكيها وتوقيت قياسها بعد التسليم.",
     "en": "Create a benefits realization plan defining benefit measures, owners and post-delivery measurement dates."
    }
   },
   {
    "question": {
     "ar": "هل تتحقق المنظمة دوريًا من جودة البيانات وتتعلم من نتائج التنفيذ لتحسين قراراتها؟",
     "en": "Does the organization periodically validate data quality and learn from execution results to improve decisions?"
    },
    "recommendation": {
     "ar": "نفّذ فحوصًا دورية لجودة البيانات ومراجعات تعلم تربط الدروس بتحديث القرارات والمنهجيات.",
     "en": "Perform periodic data-quality checks and learning reviews that feed lessons into decisions and methods."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "الموارد والقدرات",
   "en": "Resources & capabilities"
  },
  "short": {
   "ar": "الموارد",
   "en": "Resources"
  },
  "icon": "▦",
  "desc": {
   "ar": "تخصيص الموارد وتطوير القدرات وتمكين التغيير.",
   "en": "Allocate resources, build capabilities and enable change."
  },
  "questions": [
   {
    "question": {
     "ar": "هل ترتبط الميزانيات وتخصيص الموارد بالأولويات الاستراتيجية بصورة واضحة؟",
     "en": "Are budgets and resource allocations clearly tied to strategic priorities?"
    },
    "recommendation": {
     "ar": "اربط قرارات الميزانية وتخصيص الموارد بالأولويات والقيمة المتوقعة لكل مبادرة.",
     "en": "Link budget and resource decisions to strategic priorities and expected initiative value."
    }
   },
   {
    "question": {
     "ar": "هل تُقاس القدرة الاستيعابية للفرق قبل اعتماد أعمال ومبادرات جديدة؟",
     "en": "Is team capacity assessed before approving new work and initiatives?"
    },
    "recommendation": {
     "ar": "طبّق تخطيط القدرة الاستيعابية لمقارنة الطلب بالموارد المتاحة قبل الالتزام بأعمال جديدة.",
     "en": "Use capacity planning to compare demand against available resources before committing new work."
    }
   },
   {
    "question": {
     "ar": "هل تمتلك الفرق المهارات والأدوات اللازمة لتنفيذ الاستراتيجية ومتابعتها؟",
     "en": "Do teams have the skills and tools needed to execute and monitor strategy?"
    },
    "recommendation": {
     "ar": "قيّم فجوات المهارات والأدوات، وضع خطة تأهيل ودعم مرتبطة بمتطلبات التنفيذ الفعلية.",
     "en": "Assess capability and tooling gaps and create a development plan tied to execution requirements."
    }
   },
   {
    "question": {
     "ar": "إلى أي مدى تُدار جاهزية أصحاب المصلحة وتبنّي التغيير ضمن خطط التنفيذ؟",
     "en": "To what extent are stakeholder readiness and change adoption managed within execution plans?"
    },
    "recommendation": {
     "ar": "أدرج تحليل أصحاب المصلحة وخطة تواصل وقياس تبنّي التغيير في خطط المبادرات.",
     "en": "Include stakeholder analysis, communications and adoption measures in initiative plans."
    }
   },
   {
    "question": {
     "ar": "هل تستطيع المنظمة إعادة تخصيص الموارد بسرعة عندما تتغير الأولويات أو تظهر فرص أعلى قيمة؟",
     "en": "Can the organization reallocate resources promptly when priorities shift or higher-value opportunities emerge?"
    },
    "recommendation": {
     "ar": "أنشئ آلية دورية لإعادة تخصيص الموارد بناء على القيمة والأولويات والقدرة الاستيعابية.",
     "en": "Establish periodic resource reallocation decisions based on value, priorities and capacity."
    }
   }
  ]
 }
],
  methodology: {
    basis: {
      ar: 'نموذج شروع الأصلي (SEMM v0.3): خمسة أبعاد لتنفيذ الاستراتيجية، خمسة أسئلة لكل بُعد، ومقياس ممارسة من خمس درجات.',
      en: 'SHURU original model (SEMM v0.3): five strategy-execution dimensions, five questions each, on a five-point practice scale.',
    },
    sources: ['SHURU SEMM handoff v0.3 (internal prototype)'],
    disclaimer: STANDARD_DISCLAIMER,
  },
};
