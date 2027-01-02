import type { AssessmentModel } from '../types';
import { STANDARD_DISCLAIMER } from '../types';

export const EXCELLENCE_MODEL: AssessmentModel = {
  id: 'excellence-readiness',
  slug: 'excellence-readiness',
  version: '1.0.0',
  title: {"ar": "تقييم جاهزية التميز المؤسسي", "en": "Institutional Excellence Readiness Assessment"},
  subtitle: {"ar": "ما مدى جاهزية منظمتك لمعايير وجوائز التميز؟", "en": "How ready is your organization for excellence criteria and awards?"},
  description: {"ar": "قيّم الجاهزية عبر القيادة والعاملين والعمليات والمستفيدين والنتائج والأدلة.", "en": "Assess readiness across leadership, people, processes, beneficiaries, results and evidence."},
  estimatedMinutes: '5–8',
  dimensions: [
 {
  "weight": 20,
   "name": {
   "ar": "القيادة والاستراتيجية",
   "en": "Leadership & strategy"
  },
  "short": {
   "ar": "القيادة",
   "en": "Leadership"
  },
  "icon": "◎",
  "desc": {
   "ar": "توجه قيادي واستراتيجية واضحة وقيم مطبقة.",
   "en": "Leadership direction, clear strategy and lived values."
  },
  "questions": [
   {
    "question": {
     "ar": "هل للمنظمة رؤية ورسالة وقيم معلنة ومفهومة للعاملين؟",
     "en": "Does the organization have a declared vision, mission and values understood by staff?"
    },
    "recommendation": {
     "ar": "وضّح الرؤية والقيم واربطها بسلوكيات وممارسات يومية.",
     "en": "Clarify vision and values and link them to daily behaviours."
    }
   },
   {
    "question": {
     "ar": "هل تُترجم الاستراتيجية إلى أهداف ومؤشرات ومبادرات واضحة؟",
     "en": "Is strategy translated into clear objectives, measures and initiatives?"
    },
    "recommendation": {
     "ar": "حوّل الاستراتيجية إلى خطة تنفيذ بمؤشرات ومالكين.",
     "en": "Translate strategy into an execution plan with measures and owners."
    }
   },
   {
    "question": {
     "ar": "هل تمارس القيادة الحوكمة والشفافية والمساءلة فعليًا؟",
     "en": "Does leadership practice governance, transparency and accountability in fact?"
    },
    "recommendation": {
     "ar": "فعّل تقارير حوكمة دورية ومساءلة قيادية موثقة.",
     "en": "Enable periodic governance reporting and documented leadership accountability."
    }
   },
   {
    "question": {
     "ar": "هل تُراجع الاستراتيجية بناء على البيئة وأصحاب المصلحة؟",
     "en": "Is strategy reviewed based on environment and stakeholders?"
    },
    "recommendation": {
     "ar": "راجع الاستراتيجية دوريًا بتحليل بيئة واحتياجات أصحاب مصلحة.",
     "en": "Review strategy periodically with environmental and stakeholder analysis."
    }
   },
   {
    "question": {
     "ar": "هل توجد أدلة موثقة على ممارسات القيادة ونتائجها؟",
     "en": "Is there documented evidence of leadership practices and results?"
    },
    "recommendation": {
     "ar": "ابنِ ملف أدلة يربط الممارسات بنتائجها عبر سنوات.",
     "en": "Build an evidence file linking practices to results over years."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "العاملون والثقافة",
   "en": "People & culture"
  },
  "short": {
   "ar": "العاملون",
   "en": "People"
  },
  "icon": "▦",
  "desc": {
   "ar": "استقطاب العاملين وتطويرهم وإشراكهم.",
   "en": "Attracting, developing and engaging people."
  },
  "questions": [
   {
    "question": {
     "ar": "هل تُخطط القوى العاملة وفق احتياجات الاستراتيجية؟",
     "en": "Is workforce planning aligned to strategic needs?"
    },
    "recommendation": {
     "ar": "اربط تخطيط القوى العاملة بالأهداف والقدرات المطلوبة.",
     "en": "Link workforce planning to objectives and required capabilities."
    }
   },
   {
    "question": {
     "ar": "هل تُقاس كفاءات العاملين وتُطوَّر بخطط واضحة؟",
     "en": "Are employee competencies assessed and developed with clear plans?"
    },
    "recommendation": {
     "ar": "اعتمد إطار كفاءات وخطط تطوير فردية وجماعية.",
     "en": "Adopt a competency framework with individual and team development plans."
    }
   },
   {
    "question": {
     "ar": "هل يُقاس رضا العاملين واندماجهم ويُعمل على النتائج؟",
     "en": "Are employee satisfaction and engagement measured and acted upon?"
    },
    "recommendation": {
     "ar": "قِس الاندماج دوريًا وحوّل النتائج إلى خطط تحسين.",
     "en": "Measure engagement periodically and convert findings into improvement plans."
    }
   },
   {
    "question": {
     "ar": "هل أنظمة التقييم والمكافآت عادلة ومرتبطة بالأداء؟",
     "en": "Are appraisal and reward systems fair and performance-linked?"
    },
    "recommendation": {
     "ar": "راجع عدالة التقييم والمكافآت واربطها بالأداء والقيم.",
     "en": "Review appraisal and reward fairness and link them to performance and values."
    }
   },
   {
    "question": {
     "ar": "هل تُشجع ثقافة الابتكار واقتراح التحسينات؟",
     "en": "Does culture encourage innovation and improvement suggestions?"
    },
    "recommendation": {
     "ar": "فعّل قنوات اقتراح وتكريم للأفكار المنفذة.",
     "en": "Enable suggestion channels and recognition for implemented ideas."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "العمليات والخدمات",
   "en": "Processes & services"
  },
  "short": {
   "ar": "العمليات",
   "en": "Processes"
  },
  "icon": "▤",
  "desc": {
   "ar": "عمليات موثقة ومحسنة وخدمات مصممة للمستفيد.",
   "en": "Documented, improved processes and beneficiary-centred services."
  },
  "questions": [
   {
    "question": {
     "ar": "هل العمليات الرئيسية موثقة ومملوكة ومقاسة؟",
     "en": "Are core processes documented, owned and measured?"
    },
    "recommendation": {
     "ar": "وثّق العمليات الرئيسية بمالك ومؤشرات أداء.",
     "en": "Document core processes with owners and performance indicators."
    }
   },
   {
    "question": {
     "ar": "هل تُصمم الخدمات بناء على احتياجات المستفيدين ورحلتهم؟",
     "en": "Are services designed around beneficiary needs and journeys?"
    },
    "recommendation": {
     "ar": "صمم الخدمات بخرائط رحلة مستفيد واختبار تجربة.",
     "en": "Design services using beneficiary journey maps and experience testing."
    }
   },
   {
    "question": {
     "ar": "هل تُقاس جودة الخدمة وزمنها وأخطاؤها بانتظام؟",
     "en": "Are service quality, timeliness and errors measured regularly?"
    },
    "recommendation": {
     "ar": "اعتمد مؤشرات جودة خدمة ومراجعة انحرافات دورية.",
     "en": "Adopt service-quality indicators with periodic variance review."
    }
   },
   {
    "question": {
     "ar": "هل تُستخدم التقنية والأتمتة لتحسين العمليات لا لرقمنة الفوضى؟",
     "en": "Is technology used to improve processes, not digitize disorder?"
    },
    "recommendation": {
     "ar": "حسّن العملية قبل أتمتتها وقِس أثر الأتمتة.",
     "en": "Improve processes before automating and measure automation impact."
    }
   },
   {
    "question": {
     "ar": "هل توجد آلية تحسين مستمر موثقة بنتائجها؟",
     "en": "Is there a documented continuous-improvement mechanism with results?"
    },
    "recommendation": {
     "ar": "فعّل دورات تحسين موثقة بخط أساس ونتيجة محققة.",
     "en": "Run documented improvement cycles with baseline and achieved results."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "المستفيدون وأصحاب المصلحة",
   "en": "Beneficiaries & stakeholders"
  },
  "short": {
   "ar": "المستفيدون",
   "en": "Beneficiaries"
  },
  "icon": "◇",
  "desc": {
   "ar": "فهم احتياجات المستفيدين وقياس رضاهم والشراكات.",
   "en": "Understanding beneficiary needs, satisfaction and partnerships."
  },
  "questions": [
   {
    "question": {
     "ar": "هل تُحدد فئات المستفيدين واحتياجات كل فئة بوضوح؟",
     "en": "Are beneficiary segments and each segment's needs clearly defined?"
    },
    "recommendation": {
     "ar": "جزّئ المستفيدين ووثّق احتياجات وتوقعات كل فئة.",
     "en": "Segment beneficiaries and document each segment's needs and expectations."
    }
   },
   {
    "question": {
     "ar": "هل يُقاس رضا المستفيدين بمنهجية موثوقة دوريًا؟",
     "en": "Is beneficiary satisfaction measured with a reliable periodic method?"
    },
    "recommendation": {
     "ar": "اعتمد قياس رضا بعينة ومنهجية موثقة واتجاهات زمنية.",
     "en": "Adopt satisfaction measurement with documented sampling, method and trends."
    }
   },
   {
    "question": {
     "ar": "هل تُدار الشكاوى والملاحظات بزمن استجابة وتصعيد واضح؟",
     "en": "Are complaints managed with clear response times and escalation?"
    },
    "recommendation": {
     "ar": "فعّل نظام شكاوى بمهل وتصعيد وتحليل أسباب جذرية.",
     "en": "Enable a complaints system with deadlines, escalation and root-cause analysis."
    }
   },
   {
    "question": {
     "ar": "هل تُبنى شراكات استراتيجية بقيمة متبادلة مقاسة؟",
     "en": "Are strategic partnerships built with measured mutual value?"
    },
    "recommendation": {
     "ar": "قيّم الشراكات بقيمة متبادلة ومؤشرات أداء مشتركة.",
     "en": "Evaluate partnerships by mutual value and shared indicators."
    }
   },
   {
    "question": {
     "ar": "هل تُدار السمعة والتواصل مع المجتمع بمسؤولية موثقة؟",
     "en": "Are reputation and community engagement managed responsibly and documented?"
    },
    "recommendation": {
     "ar": "وثّق مبادرات المسؤولية المجتمعية وأثرها المقاس.",
     "en": "Document community initiatives and their measured impact."
    }
   }
  ]
 },
 {
  "weight": 20,
   "name": {
   "ar": "النتائج والتحسين",
   "en": "Results & improvement"
  },
  "short": {
   "ar": "النتائج",
   "en": "Results"
  },
  "icon": "◉",
  "desc": {
   "ar": "نتائج مقاسة باتجاهات ومقارنات وتحسين مبني عليها.",
   "en": "Measured results with trends, comparisons and improvement."
  },
  "questions": [
   {
    "question": {
     "ar": "هل توجد نتائج رئيسية مقاسة لعدة سنوات باتجاهات واضحة؟",
     "en": "Are key results measured over several years with clear trends?"
    },
    "recommendation": {
     "ar": "ابنِ سلاسل زمنية للنتائج الرئيسية بتعريفات ثابتة.",
     "en": "Build time series for key results with stable definitions."
    }
   },
   {
    "question": {
     "ar": "هل تُقارن النتائج بمستهدفات ومرجعيات مناسبة؟",
     "en": "Are results compared with targets and suitable references?"
    },
    "recommendation": {
     "ar": "قارن النتائج بالمستهدفات ومرجعيات موثقة المصدر.",
     "en": "Compare results with targets and sourced references."
    }
   },
   {
    "question": {
     "ar": "هل تُجزأ النتائج حسب الفئات والمواقع والخدمات؟",
     "en": "Are results segmented by group, location and service?"
    },
    "recommendation": {
     "ar": "جزّئ النتائج لكشف الفجوات بين الفئات والمواقع.",
     "en": "Segment results to reveal gaps across groups and locations."
    }
   },
   {
    "question": {
     "ar": "هل تُربط النتائج بالممارسات التي أنتجتها؟",
     "en": "Are results linked to the practices that produced them?"
    },
    "recommendation": {
     "ar": "اربط كل نتيجة رئيسية بالممارسات والمبادرات المؤثرة فيها.",
     "en": "Link each key result to the practices and initiatives driving it."
    }
   },
   {
    "question": {
     "ar": "هل يوجد ملف ترشح/أدلة جاهز ومنظم لجوائز التميز؟",
     "en": "Is an organized evidence/submission file ready for excellence awards?"
    },
    "recommendation": {
     "ar": "جهّز ملف أدلة مصنفًا بمعايير الجوائز ومحدّثًا دوريًا.",
     "en": "Prepare an evidence file organized by award criteria and updated periodically."
    }
   }
  ]
 }
],
  methodology: {
    basis: {"ar": "نموذج شروع استرشادي مستلهم من منطق نماذج التميز المؤسسي المعروفة (ممارسات ونتائج وأدلة)، دون ارتباط بأي جائزة أو جهة مانحة ودون ضمان نتيجة ترشح.", "en": "A SHURU indicative model inspired by the logic of well-known excellence models (practices, results, evidence), with no affiliation to any award or awarding body and no guarantee of submission outcomes."},
    sources: ["EFQM Model logic (general reference)", "Baldrige Excellence Framework logic (general reference)"],
    disclaimer: STANDARD_DISCLAIMER,
  },
};
