import type { AssessmentModel } from '../types';
import { STANDARD_DISCLAIMER } from '../types';

export const DECISION_MODEL: AssessmentModel = {
  id: 'decision-governance',
  slug: 'decision-governance',
  version: '1.0.0',
  title: {"ar": "تقييم حوكمة اتخاذ القرار", "en": "Decision Governance Assessment"},
  subtitle: {"ar": "هل تُتخذ القرارات في منظمتك بوضوح وسرعة ومساءلة؟", "en": "Are decisions in your organization clear, timely and accountable?"},
  description: {"ar": "قيّم حوكمة القرار عبر الصلاحيات والتصعيد والأدلة والمنتديات والمساءلة.", "en": "Assess decision governance across rights, escalation, evidence, forums and accountability."},
  estimatedMinutes: '5–8',
  dimensions: [
 {
  "weight": 20,
   "name": {
   "ar": "صلاحيات القرار وملكيته",
   "en": "Decision rights & ownership"
  },
  "short": {
   "ar": "الصلاحيات",
   "en": "Rights"
  },
  "icon": "◎",
  "desc": {
   "ar": "من يقرر ماذا، وبأي حدود ومساءلة.",
   "en": "Who decides what, within which limits and accountability."
  },
  "questions": [
   {
    "question": {
     "ar": "هل صلاحيات القرار موثقة لكل نوع قرار رئيسي؟",
     "en": "Are decision rights documented for each major decision type?"
    },
    "recommendation": {
     "ar": "وثّق مصفوفة صلاحيات قرار معتمدة ومتاحة للمعنيين.",
     "en": "Document an approved, accessible decision-rights matrix."
    }
   },
   {
    "question": {
     "ar": "هل لكل قرار مهم مالك واحد مسؤول عن حسمه؟",
     "en": "Does every important decision have one accountable owner?"
    },
    "recommendation": {
     "ar": "عيّن مالكًا واحدًا لكل قرار وامنع الملكية الجماعية الغامضة.",
     "en": "Assign one owner per decision and avoid ambiguous collective ownership."
    }
   },
   {
    "question": {
     "ar": "هل حدود التفويض المالي والتشغيلي واضحة ومطبقة؟",
     "en": "Are financial and operational delegation limits clear and applied?"
    },
    "recommendation": {
     "ar": "حدّث مصفوفة التفويض وراجع الالتزام بها دوريًا.",
     "en": "Update the delegation matrix and review compliance periodically."
    }
   },
   {
    "question": {
     "ar": "هل تُفصل أدوار المقترح والمقرر والمنفذ عند الحاجة؟",
     "en": "Are proposer, decider and executor roles separated where needed?"
    },
    "recommendation": {
     "ar": "افصل الأدوار في القرارات عالية المخاطر ووثّق التعارضات.",
     "en": "Separate roles for high-risk decisions and document conflicts."
    }
   },
   {
    "question": {
     "ar": "هل تُراجع الصلاحيات عند تغير الهيكل أو الاستراتيجية؟",
     "en": "Are decision rights reviewed when structure or strategy changes?"
    },
    "recommendation": {
     "ar": "اربط مراجعة الصلاحيات بأي تغيير تنظيمي أو استراتيجي.",
     "en": "Tie rights reviews to organizational or strategic change."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "التصعيد وزمن القرار",
   "en": "Escalation & decision latency"
  },
  "short": {
   "ar": "التصعيد",
   "en": "Escalation"
  },
  "icon": "◇",
  "desc": {
   "ar": "سرعة حسم القرارات ومسارات التصعيد.",
   "en": "Speed of decisions and escalation paths."
  },
  "questions": [
   {
    "question": {
     "ar": "هل توجد مسارات تصعيد واضحة بمهل زمنية محددة؟",
     "en": "Are there clear escalation paths with defined time limits?"
    },
    "recommendation": {
     "ar": "أنشئ مسار تصعيد بمهلة لكل مستوى وتصعيد تلقائي عند التجاوز.",
     "en": "Create escalation paths with per-level deadlines and automatic escalation."
    }
   },
   {
    "question": {
     "ar": "هل تُقاس مدة اتخاذ القرارات المهمة وتُتابع؟",
     "en": "Is decision cycle time measured and tracked for important decisions?"
    },
    "recommendation": {
     "ar": "قِس زمن القرار من الطلب إلى الحسم وراجعه دوريًا.",
     "en": "Measure decision latency from request to resolution and review it."
    }
   },
   {
    "question": {
     "ar": "هل توجد قاعدة لما يحدث عند غياب الرد أو تأخره؟",
     "en": "Is there a default rule when responses are absent or delayed?"
    },
    "recommendation": {
     "ar": "اعتمد قاعدة افتراضية معلنة عند انتهاء المهلة دون رد.",
     "en": "Adopt a declared default when deadlines pass without response."
    }
   },
   {
    "question": {
     "ar": "هل تُحسم العوائق التشغيلية دون انتظار اجتماعات دورية؟",
     "en": "Are operational blockers resolved without waiting for periodic meetings?"
    },
    "recommendation": {
     "ar": "فعّل آلية حسم سريع للعوائق بصلاحيات مفوضة.",
     "en": "Enable rapid blocker resolution with delegated authority."
    }
   },
   {
    "question": {
     "ar": "هل تُراجع القرارات المؤجلة وأسباب تأجيلها بانتظام؟",
     "en": "Are deferred decisions and their reasons reviewed regularly?"
    },
    "recommendation": {
     "ar": "راجع سجل القرارات المؤجلة وكلفة التأجيل شهريًا.",
     "en": "Review deferred decisions and delay cost monthly."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "الأدلة والمعلومات",
   "en": "Evidence & information"
  },
  "short": {
   "ar": "الأدلة",
   "en": "Evidence"
  },
  "icon": "◉",
  "desc": {
   "ar": "جودة المعلومات المقدمة لصناع القرار.",
   "en": "Quality of information provided to decision makers."
  },
  "questions": [
   {
    "question": {
     "ar": "هل تُعرض القرارات بخيارات وبدائل لا بخيار واحد؟",
     "en": "Are decisions presented with options rather than a single choice?"
    },
    "recommendation": {
     "ar": "اشترط عرض بدائل بمزايا ومخاطر وتكلفة لكل قرار مهم.",
     "en": "Require options with benefits, risks and cost for major decisions."
    }
   },
   {
    "question": {
     "ar": "هل تُدعم التوصيات ببيانات موثوقة ومصادر واضحة؟",
     "en": "Are recommendations supported by reliable data with clear sources?"
    },
    "recommendation": {
     "ar": "حدد معايير جودة للبيانات المقدمة للقرار ومصادرها.",
     "en": "Set data-quality standards for decision inputs and their sources."
    }
   },
   {
    "question": {
     "ar": "هل تُذكر الافتراضات والمخاطر صراحة في طلبات القرار؟",
     "en": "Are assumptions and risks stated explicitly in decision requests?"
    },
    "recommendation": {
     "ar": "أضف قسم افتراضات ومخاطر إلزاميًا في نموذج طلب القرار.",
     "en": "Add mandatory assumptions and risks sections to decision requests."
    }
   },
   {
    "question": {
     "ar": "هل يُستمع لآراء مخالفة قبل حسم القرارات الكبرى؟",
     "en": "Are dissenting views heard before major decisions are settled?"
    },
    "recommendation": {
     "ar": "فعّل مراجعة نقدية مستقلة للقرارات الكبرى قبل اعتمادها.",
     "en": "Enable independent critical review of major decisions before approval."
    }
   },
   {
    "question": {
     "ar": "هل تصل المعلومات الصحيحة لصانع القرار في الوقت المناسب؟",
     "en": "Does the right information reach decision makers in time?"
    },
    "recommendation": {
     "ar": "حدد حزم معلومات قياسية ومواعيد إرسال قبل الاجتماعات.",
     "en": "Define standard information packs sent ahead of meetings."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "منتديات الحوكمة وإيقاعها",
   "en": "Governance forums & cadence"
  },
  "short": {
   "ar": "المنتديات",
   "en": "Forums"
  },
  "icon": "▤",
  "desc": {
   "ar": "اجتماعات تصنع قرارات لا تعرض حالات فقط.",
   "en": "Meetings that decide, not merely report."
  },
  "questions": [
   {
    "question": {
     "ar": "هل لكل منتدى حوكمة غرض وصلاحيات وعضوية واضحة؟",
     "en": "Does each governance forum have a clear purpose, authority and membership?"
    },
    "recommendation": {
     "ar": "وثّق ميثاق كل منتدى وصلاحياته وعلاقته بغيره.",
     "en": "Document each forum's charter, authority and relationships."
    }
   },
   {
    "question": {
     "ar": "هل تُبنى جداول الأعمال حول قرارات مطلوبة؟",
     "en": "Are agendas built around required decisions?"
    },
    "recommendation": {
     "ar": "صمم الأجندة حول القرارات لا العروض، مع زمن محدد لكل بند.",
     "en": "Design agendas around decisions, not presentations, with timed items."
    }
   },
   {
    "question": {
     "ar": "هل تُوثق القرارات والإجراءات بمالك وموعد في محاضر معتمدة؟",
     "en": "Are decisions and actions documented with owner and date in approved minutes?"
    },
    "recommendation": {
     "ar": "اعتمد سجل قرارات وإجراءات يُراجع في كل اجتماع.",
     "en": "Maintain a decision and action log reviewed at every meeting."
    }
   },
   {
    "question": {
     "ar": "هل تُتابع الإجراءات المتأخرة وتُصعَّد عند الحاجة؟",
     "en": "Are overdue actions followed up and escalated when needed?"
    },
    "recommendation": {
     "ar": "راجع الإجراءات المتأخرة وفعّل التصعيد التلقائي.",
     "en": "Review overdue actions and trigger automatic escalation."
    }
   },
   {
    "question": {
     "ar": "هل يُقيَّم أداء منتديات الحوكمة نفسها دوريًا؟",
     "en": "Is governance forum effectiveness itself evaluated periodically?"
    },
    "recommendation": {
     "ar": "قيّم فعالية المنتديات سنويًا وادمج أو ألغِ المكرر.",
     "en": "Evaluate forums annually and merge or retire duplicates."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "المساءلة والتعلم",
   "en": "Accountability & learning"
  },
  "short": {
   "ar": "المساءلة",
   "en": "Accountability"
  },
  "icon": "▦",
  "desc": {
   "ar": "متابعة نتائج القرارات والتعلم منها.",
   "en": "Tracking decision outcomes and learning from them."
  },
  "questions": [
   {
    "question": {
     "ar": "هل تُراجع نتائج القرارات الكبرى مقابل ما كان متوقعًا؟",
     "en": "Are major decision outcomes reviewed against expectations?"
    },
    "recommendation": {
     "ar": "نفّذ مراجعات ما بعد القرار للقرارات الكبرى بمواعيد محددة.",
     "en": "Run post-decision reviews for major decisions on set dates."
    }
   },
   {
    "question": {
     "ar": "هل يتحمل مالكو القرارات مسؤولية النتائج لا التنفيذ فقط؟",
     "en": "Are decision owners accountable for outcomes, not just execution?"
    },
    "recommendation": {
     "ar": "اربط المساءلة بالنتائج المحققة ومؤشراتها.",
     "en": "Tie accountability to realized outcomes and their measures."
    }
   },
   {
    "question": {
     "ar": "هل تُوثق أسباب القرارات ليمكن فهمها لاحقًا؟",
     "en": "Are decision rationales documented for later understanding?"
    },
    "recommendation": {
     "ar": "وثّق مبررات القرار والبدائل المرفوضة في سجل القرارات.",
     "en": "Record rationale and rejected options in the decision log."
    }
   },
   {
    "question": {
     "ar": "هل تُستخدم الدروس من قرارات سابقة في قرارات لاحقة؟",
     "en": "Are lessons from past decisions used in later ones?"
    },
    "recommendation": {
     "ar": "اربط مراجعات الدروس بنماذج طلب القرار الجديدة.",
     "en": "Link lessons reviews to new decision request templates."
    }
   },
   {
    "question": {
     "ar": "هل توجد حماية لمن يرفع مخاطر أو اعتراضات مشروعة؟",
     "en": "Are people protected when raising legitimate risks or objections?"
    },
    "recommendation": {
     "ar": "اعتمد قنوات إبلاغ آمنة وسياسة عدم انتقام معلنة.",
     "en": "Adopt safe reporting channels and a declared non-retaliation policy."
    }
   }
  ]
 }
],
  methodology: {
    basis: {"ar": "نموذج شروع استرشادي مستلهم من مبادئ الحوكمة المؤسسية العامة وإدارة زمن القرار، دون تبنّي إطار جهة بعينها أو ادعاء اعتماد.", "en": "A SHURU indicative model inspired by general corporate-governance principles and decision-latency practice, without adopting or claiming any specific framework."},
    sources: ["OECD Principles of Corporate Governance (general reference)", "ISO 37000 governance of organizations (general reference)", "COSO internal control concepts (general reference)"],
    disclaimer: STANDARD_DISCLAIMER,
  },
};
