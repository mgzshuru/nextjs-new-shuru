import type { AssessmentModel } from '../types';
import { STANDARD_DISCLAIMER } from '../types';

export const PMO_MODEL: AssessmentModel = {
  id: 'pmo-maturity',
  slug: 'pmo-maturity',
  version: '1.0.0',
  title: {"ar": "تقييم نضج مكتب إدارة المشاريع", "en": "PMO Maturity Assessment"},
  subtitle: {"ar": "ما مدى نضج مكتب إدارة المشاريع في منظمتك؟", "en": "How mature is your project management office?"},
  description: {"ar": "قيّم نضج مكتب إدارة المشاريع عبر التفويض والمحفظة والمنهجيات والأداء والقدرات.", "en": "Assess PMO maturity across mandate, portfolio, methods, performance and capability."},
  estimatedMinutes: '5–8',
  dimensions: [
 {
  "weight": 20,
   "name": {
   "ar": "تفويض مكتب إدارة المشاريع وحوكمته",
   "en": "PMO mandate & governance"
  },
  "short": {
   "ar": "التفويض",
   "en": "Mandate"
  },
  "icon": "◎",
  "desc": {
   "ar": "وضوح دور المكتب وصلاحياته وعلاقته بالقيادة.",
   "en": "Clarity of the PMO role, authority and leadership sponsorship."
  },
  "questions": [
   {
    "question": {
     "ar": "هل لمكتب إدارة المشاريع تفويض مكتوب ومعتمد يحدد دوره وصلاحياته؟",
     "en": "Does the PMO have a written, approved mandate defining its role and authority?"
    },
    "recommendation": {
     "ar": "اعتمد وثيقة تفويض للمكتب تحدد الخدمات والصلاحيات وحدود التدخل.",
     "en": "Approve a PMO charter defining services, authority and intervention boundaries."
    }
   },
   {
    "question": {
     "ar": "هل يرتبط المكتب بقيادة عليا ترعى قراراته وتزيل عوائقه؟",
     "en": "Is the PMO sponsored by senior leadership that backs its decisions and removes blockers?"
    },
    "recommendation": {
     "ar": "عيّن راعيًا تنفيذيًا للمكتب واربط تقاريره باجتماع قيادة دوري.",
     "en": "Assign an executive sponsor and link PMO reporting to a recurring leadership forum."
    }
   },
   {
    "question": {
     "ar": "هل تُميَّز مسؤوليات المكتب عن مسؤوليات مديري المشاريع ومالكي الأعمال؟",
     "en": "Are PMO responsibilities distinguished from project managers and business owners?"
    },
    "recommendation": {
     "ar": "وثّق مصفوفة مسؤوليات تفصل بين المكتب ومديري المشاريع والمالكين.",
     "en": "Document a responsibility matrix separating the PMO, project managers and owners."
    }
   },
   {
    "question": {
     "ar": "هل تُراجع خدمات المكتب وقيمته دوريًا مع المستفيدين؟",
     "en": "Are PMO services and value reviewed periodically with stakeholders?"
    },
    "recommendation": {
     "ar": "أجرِ مراجعة نصف سنوية لخدمات المكتب ورضا المستفيدين وخطط التحسين.",
     "en": "Run a semi-annual review of PMO services, stakeholder satisfaction and improvements."
    }
   },
   {
    "question": {
     "ar": "هل يملك المكتب صلاحية إيقاف أو تصعيد المشاريع المتعثرة فعليًا؟",
     "en": "Can the PMO actually stop or escalate troubled projects?"
    },
    "recommendation": {
     "ar": "فعّل بوابات قرار تمنح المكتب حق التصعيد والتوصية بالإيقاف بمعايير واضحة.",
     "en": "Activate decision gates giving the PMO escalation and stop-recommendation rights against clear criteria."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "إدارة المحفظة والأولويات",
   "en": "Portfolio & prioritization"
  },
  "short": {
   "ar": "المحفظة",
   "en": "Portfolio"
  },
  "icon": "▤",
  "desc": {
   "ar": "اختيار المشاريع وموازنتها وفق القيمة والقدرة.",
   "en": "Selecting and balancing projects by value and capacity."
  },
  "questions": [
   {
    "question": {
     "ar": "هل توجد محفظة موحدة بكل المشاريع وحالتها وارتباطها بالأهداف؟",
     "en": "Is there a unified portfolio of all projects, status and strategic links?"
    },
    "recommendation": {
     "ar": "أنشئ سجل محفظة موحدًا يربط كل مشروع بهدف ومالك وحالة ومخرجات.",
     "en": "Create a single portfolio register linking each project to objective, owner, status and deliverables."
    }
   },
   {
    "question": {
     "ar": "هل تُقيَّم المشاريع الجديدة بالقيمة والتكلفة والمخاطر قبل الاعتماد؟",
     "en": "Are new projects assessed for value, cost and risk before approval?"
    },
    "recommendation": {
     "ar": "فرض بطاقة جدوى موحدة قبل اعتماد أي مشروع جديد.",
     "en": "Require a standard business-case assessment before approving any new project."
    }
   },
   {
    "question": {
     "ar": "هل تُقاس القدرة الاستيعابية قبل الالتزام بمشاريع جديدة؟",
     "en": "Is capacity assessed before committing to new projects?"
    },
    "recommendation": {
     "ar": "طبّق تخطيط قدرة يقارن الطلب بالموارد المتاحة قبل الالتزام.",
     "en": "Use capacity planning comparing demand with available resources before committing."
    }
   },
   {
    "question": {
     "ar": "هل تُعاد موازنة المحفظة بإيقاف المشاريع منخفضة القيمة؟",
     "en": "Is the portfolio rebalanced by stopping low-value projects?"
    },
    "recommendation": {
     "ar": "اعتمد مراجعة محفظة دورية بقرارات استمرار أو تعديل أو إيقاف.",
     "en": "Institute recurring portfolio reviews with continue, adapt or stop decisions."
    }
   },
   {
    "question": {
     "ar": "هل تُدار الاعتماديات والتعارضات بين المشاريع استباقيًا؟",
     "en": "Are cross-project dependencies and conflicts managed proactively?"
    },
    "recommendation": {
     "ar": "ارسم خريطة اعتماديات وراجع المسارات الحرجة بانتظام.",
     "en": "Map dependencies and review critical paths regularly."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "منهجيات ومعايير التسليم",
   "en": "Delivery standards & methods"
  },
  "short": {
   "ar": "المنهجيات",
   "en": "Methods"
  },
  "icon": "◇",
  "desc": {
   "ar": "توحيد دورة حياة المشروع والقوالب والبوابات.",
   "en": "Standard lifecycle, templates and stage gates."
  },
  "questions": [
   {
    "question": {
     "ar": "هل توجد منهجية موحدة لدورة حياة المشروع متناسبة مع حجمه؟",
     "en": "Is there a standard project lifecycle proportionate to project size?"
    },
    "recommendation": {
     "ar": "اعتمد منهجية بمسارات مبسطة وكاملة حسب الحجم والتعقيد.",
     "en": "Adopt a lifecycle with light and full paths by size and complexity."
    }
   },
   {
    "question": {
     "ar": "هل تُستخدم قوالب موحدة للميثاق والخطة والتقارير والمخاطر؟",
     "en": "Are standard templates used for charter, plan, reporting and risks?"
    },
    "recommendation": {
     "ar": "وحّد القوالب الأساسية واجعلها متاحة وملزمة بالحد الأدنى.",
     "en": "Standardize core templates and mandate their minimum use."
    }
   },
   {
    "question": {
     "ar": "هل توجد بوابات مرحلية بقرارات موثقة قبل الانتقال للمرحلة التالية؟",
     "en": "Are there stage gates with documented decisions before proceeding?"
    },
    "recommendation": {
     "ar": "فعّل بوابات مرحلية بمعايير قبول وقرار موثق ومالك قرار.",
     "en": "Activate stage gates with acceptance criteria, documented decisions and decision owners."
    }
   },
   {
    "question": {
     "ar": "هل تُدار التغييرات على النطاق والجدول والتكلفة بآلية معتمدة؟",
     "en": "Are scope, schedule and cost changes managed through an approved process?"
    },
    "recommendation": {
     "ar": "طبّق آلية تحكم بالتغيير بتقييم أثر واعتماد حسب الصلاحية.",
     "en": "Apply change control with impact assessment and authority-based approval."
    }
   },
   {
    "question": {
     "ar": "هل تُوثَّق الدروس المستفادة وتُستخدم في المشاريع اللاحقة؟",
     "en": "Are lessons learned documented and reused in later projects?"
    },
    "recommendation": {
     "ar": "أنشئ سجل دروس يُراجع عند بدء كل مشروع جديد.",
     "en": "Create a lessons register reviewed at every project initiation."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "الأداء والمنافع",
   "en": "Performance & benefits"
  },
  "short": {
   "ar": "الأداء",
   "en": "Performance"
  },
  "icon": "◉",
  "desc": {
   "ar": "قياس حالة المشاريع وتحقق المنافع بعد التسليم.",
   "en": "Tracking project health and benefits after delivery."
  },
  "questions": [
   {
    "question": {
     "ar": "هل تُقاس صحة المشاريع بمؤشرات موحدة للجدول والتكلفة والنطاق والمخاطر؟",
     "en": "Is project health measured with standard schedule, cost, scope and risk indicators?"
    },
    "recommendation": {
     "ar": "اعتمد لوحة صحة موحدة بحدود إنذار واضحة لكل مؤشر.",
     "en": "Adopt a standard health dashboard with clear thresholds per indicator."
    }
   },
   {
    "question": {
     "ar": "هل تقارير المكتب موثوقة وحديثة وتُبنى عليها قرارات؟",
     "en": "Are PMO reports trusted, current and used for decisions?"
    },
    "recommendation": {
     "ar": "وحّد مصادر البيانات ومواعيد التحديث واربط التقارير بقرارات محددة.",
     "en": "Unify data sources and update cadence, and tie reports to specific decisions."
    }
   },
   {
    "question": {
     "ar": "هل تُحدد المنافع المتوقعة ويُقاس تحققها بعد التسليم؟",
     "en": "Are expected benefits defined and measured after delivery?"
    },
    "recommendation": {
     "ar": "أعد خطة منافع بمالك ومؤشر وتوقيت قياس بعد التسليم.",
     "en": "Create a benefits plan with owner, measure and post-delivery timing."
    }
   },
   {
    "question": {
     "ar": "هل تُتخذ إجراءات تصحيحية عند انحراف المشاريع عن خططها؟",
     "en": "Is corrective action taken when projects deviate from plan?"
    },
    "recommendation": {
     "ar": "اربط الانحرافات بتحليل سبب جذري وخطة تصحيح بمالك وموعد.",
     "en": "Link deviations to root-cause analysis and owned, dated corrective plans."
    }
   },
   {
    "question": {
     "ar": "هل تُقيَّم دقة التقديرات والتوقعات لتحسين التخطيط المستقبلي؟",
     "en": "Is estimate and forecast accuracy evaluated to improve planning?"
    },
    "recommendation": {
     "ar": "قارن التقديرات بالفعلي دوريًا وحدّث أسس التقدير.",
     "en": "Compare estimates with actuals periodically and update estimating bases."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "القدرات والأدوات",
   "en": "People, capability & tools"
  },
  "short": {
   "ar": "القدرات",
   "en": "Capability"
  },
  "icon": "▦",
  "desc": {
   "ar": "كفاءات مديري المشاريع والأدوات الرقمية الداعمة.",
   "en": "Project talent and supporting digital tools."
  },
  "questions": [
   {
    "question": {
     "ar": "هل توجد معايير كفاءة واضحة لمديري المشاريع ومسارات تطوير؟",
     "en": "Are there clear competency standards and development paths for project managers?"
    },
    "recommendation": {
     "ar": "اعتمد إطار كفاءات وخطط تطوير وشهادات مهنية مناسبة.",
     "en": "Adopt a competency framework with development plans and suitable certifications."
    }
   },
   {
    "question": {
     "ar": "هل يُسند مديرو المشاريع وفق التعقيد والخبرة لا التوفر فقط؟",
     "en": "Are project managers assigned by complexity and experience, not availability alone?"
    },
    "recommendation": {
     "ar": "طبّق معايير إسناد تراعي التعقيد والخبرة والحمل الحالي.",
     "en": "Apply assignment criteria covering complexity, experience and current load."
    }
   },
   {
    "question": {
     "ar": "هل تستخدم المنظمة أداة موحدة لإدارة المشاريع والمحفظة؟",
     "en": "Does the organization use a unified project and portfolio tool?"
    },
    "recommendation": {
     "ar": "وحّد أداة إدارة المشاريع واربطها بالتقارير والمحفظة.",
     "en": "Standardize one PPM tool linked to reporting and the portfolio."
    }
   },
   {
    "question": {
     "ar": "هل بيانات الأداة محدثة وموثوقة بما يكفي للاعتماد عليها؟",
     "en": "Is tool data current and reliable enough to depend on?"
    },
    "recommendation": {
     "ar": "ضع ضوابط جودة بيانات ومسؤوليات تحديث ومراجعة دورية.",
     "en": "Set data-quality controls, update responsibilities and periodic reviews."
    }
   },
   {
    "question": {
     "ar": "هل تُبنى قدرة داخلية تقلل الاعتماد على أفراد أو موردين محددين؟",
     "en": "Is internal capability built to reduce dependence on specific individuals or vendors?"
    },
    "recommendation": {
     "ar": "وثّق المعرفة ووزّع الأدوار الحرجة وخطط للإحلال.",
     "en": "Document knowledge, distribute critical roles and plan succession."
    }
   }
  ]
 }
],
  methodology: {
    basis: {"ar": "نموذج شروع استرشادي مستلهم من ممارسات إدارة المشاريع والمحافظ المعروفة عالميًا، بأبعاد خمسة ومقياس ممارسة من خمس درجات. لا يتبع منهجية جهة بعينها ولا يدّعي اعتمادها.", "en": "A SHURU indicative model inspired by widely known project and portfolio management practices, with five dimensions on a five-point practice scale. It does not follow or claim any specific body's methodology."},
    sources: ["PMI PMBOK Guide & portfolio management practice (general reference)", "AXELOS P3M3 maturity concept (general reference)"],
    disclaimer: STANDARD_DISCLAIMER,
  },
};
