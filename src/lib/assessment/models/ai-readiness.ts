import type { AssessmentModel } from '../types';
import { STANDARD_DISCLAIMER } from '../types';

export const AI_READINESS_MODEL: AssessmentModel = {
 "id": "ai-readiness",
 "slug": "ai-readiness",
 "version": "1.0.0",
 "title": {
  "ar": "تقييم جاهزية المؤسسة للذكاء الاصطناعي",
  "en": "Enterprise AI Readiness Assessment"
 },
 "subtitle": {
  "ar": "ما مدى جاهزية بياناتك وحوكمتك لتبني ذكاء اصطناعي موثوق؟",
  "en": "How ready are your data and governance for trustworthy AI adoption?"
 },
 "description": {
  "ar": "قيّم الجاهزية مع تركيز على إدارة البيانات وحوكمتها، إلى جانب الاستراتيجية والقدرات وحالات الاستخدام والمخاطر.",
  "en": "Assess readiness with a focus on data management and governance, alongside strategy, capabilities, use cases and risk."
 },
 "estimatedMinutes": "5–8",
 "dimensions": [
  {
   "weight": 20,
   "name": {
    "ar": "استراتيجية الذكاء الاصطناعي وحوكمته",
    "en": "AI strategy & governance"
   },
   "short": {
    "ar": "الاستراتيجية",
    "en": "Strategy"
   },
   "icon": "◎",
   "desc": {
    "ar": "توجه وملكية وحوكمة مسؤولة لتبني الذكاء الاصطناعي.",
    "en": "Direction, ownership and responsible governance for AI adoption."
   },
   "questions": [
    {
     "question": {
      "ar": "هل توجد استراتيجية ذكاء اصطناعي مرتبطة بأهداف المنظمة لا بمبادرات متفرقة؟",
      "en": "Is there an AI strategy linked to organizational goals rather than scattered initiatives?"
     },
     "recommendation": {
      "ar": "اعتمد استراتيجية ذكاء اصطناعي بأولويات قيمة ومخاطر ومالك تنفيذي.",
      "en": "Adopt an AI strategy with value priorities, risks and an executive owner."
     }
    },
    {
     "question": {
      "ar": "هل توجد حوكمة واضحة لاعتماد حلول الذكاء الاصطناعي ومتابعتها؟",
      "en": "Is there clear governance for approving and overseeing AI solutions?"
     },
     "recommendation": {
      "ar": "أنشئ لجنة/آلية حوكمة ببوابات اعتماد ومراجعة دورية.",
      "en": "Establish AI governance with approval gates and periodic review."
     }
    },
    {
     "question": {
      "ar": "هل حُددت سياسات الاستخدام المسؤول والأخلاقيات والمساءلة البشرية؟",
      "en": "Are responsible-use, ethics and human-accountability policies defined?"
     },
     "recommendation": {
      "ar": "اعتمد سياسة استخدام مسؤول بمساءلة بشرية وحدود استخدام واضحة.",
      "en": "Adopt a responsible-use policy with human accountability and clear use boundaries."
     }
    },
    {
     "question": {
      "ar": "هل تُقيَّم مخاطر الذكاء الاصطناعي قبل النشر وأثناء التشغيل؟",
      "en": "Are AI risks assessed before deployment and during operation?"
     },
     "recommendation": {
      "ar": "قيّم المخاطر قبل النشر وراقب الانحراف والأخطاء أثناء التشغيل.",
      "en": "Assess risk pre-deployment and monitor drift and errors in operation."
     }
    },
    {
     "question": {
      "ar": "هل توجد خطة تمويل وقدرات مرحلية لتبني الذكاء الاصطناعي؟",
      "en": "Is there a phased funding and capability plan for AI adoption?"
     },
     "recommendation": {
      "ar": "ضع خارطة مرحلية بتمويل وقدرات ومؤشرات قيمة لكل مرحلة.",
      "en": "Set a phased roadmap with funding, capabilities and value indicators per phase."
     }
    }
   ]
  },
  {
   "weight": 25,
   "name": {
    "ar": "جاهزية البيانات وجودتها",
    "en": "Data readiness & quality"
   },
   "short": {
    "ar": "البيانات",
    "en": "Data"
   },
   "icon": "▦",
   "desc": {
    "ar": "بيانات موثوقة ومتاحة ومفهومة تصلح أساسًا للذكاء الاصطناعي.",
    "en": "Trusted, accessible and understood data fit to power AI."
   },
   "questions": [
    {
     "question": {
      "ar": "هل حُددت مصادر البيانات الحرجة ومالكوها ودرجة موثوقيتها؟",
      "en": "Are critical data sources, owners and trust levels identified?"
     },
     "recommendation": {
      "ar": "ابنِ سجل مصادر بيانات حرجة بالمالكين والموثوقية والاعتماديات.",
      "en": "Build a critical data-source register with owners, trust and dependencies."
     }
    },
    {
     "question": {
      "ar": "هل تُقاس جودة البيانات (اكتمال، دقة، اتساق، حداثة) وتُعالج عيوبها؟",
      "en": "Is data quality (completeness, accuracy, consistency, timeliness) measured and remediated?"
     },
     "recommendation": {
      "ar": "اعتمد مؤشرات جودة بيانات وخطط معالجة بأولويات أثر.",
      "en": "Adopt data-quality indicators and impact-prioritized remediation plans."
     }
    },
    {
     "question": {
      "ar": "هل البيانات متاحة للتحليل والنماذج دون عوائق تقنية أو إجرائية مفرطة؟",
      "en": "Is data accessible for analytics and models without excessive technical or procedural barriers?"
     },
     "recommendation": {
      "ar": "يسّر الوصول المنضبط عبر منصات بيانات وواجهات موثقة.",
      "en": "Enable controlled access through data platforms and documented interfaces."
     }
    },
    {
     "question": {
      "ar": "هل توجد بيانات وصفية وكتالوج يوضح معنى البيانات ومصدرها ونسبها؟",
      "en": "Are metadata and a catalog available explaining data meaning, source and lineage?"
     },
     "recommendation": {
      "ar": "فعّل كتالوج بيانات ببيانات وصفية ونسب ومالكين وتعريفات موحدة.",
      "en": "Activate a data catalog with metadata, lineage, owners and shared definitions."
     }
    },
    {
     "question": {
      "ar": "هل تُجهَّز البيانات وتُوسم وتُحدَّث بعمليات منتظمة قابلة للتكرار؟",
      "en": "Is data prepared, labelled and refreshed through regular repeatable processes?"
     },
     "recommendation": {
      "ar": "أتمت تجهيز البيانات ووسمها وتحديثها بمراقبة جودة مستمرة.",
      "en": "Automate data preparation, labelling and refresh with continuous quality monitoring."
     }
    }
   ]
  },
  {
   "weight": 25,
   "name": {
    "ar": "حوكمة البيانات والأمن والخصوصية",
    "en": "Data governance, security & privacy"
   },
   "short": {
    "ar": "حوكمة البيانات",
    "en": "Data governance"
   },
   "icon": "▤",
   "desc": {
    "ar": "سياسات وصلاحيات وحماية تجعل استخدام البيانات آمنًا ومشروعًا.",
    "en": "Policies, permissions and protection making data use safe and lawful."
   },
   "questions": [
    {
     "question": {
      "ar": "هل توجد سياسات حوكمة بيانات معتمدة وأدوار مالكين ومشرفين؟",
      "en": "Are approved data-governance policies and owner/steward roles in place?"
     },
     "recommendation": {
      "ar": "اعتمد سياسات حوكمة بيانات بأدوار مالكين ومشرفين ومساءلة واضحة.",
      "en": "Approve data-governance policies with owner/steward roles and clear accountability."
     }
    },
    {
     "question": {
      "ar": "هل تُصنَّف البيانات بحسب الحساسية وتُطبق حماية متناسبة معها؟",
      "en": "Is data classified by sensitivity with proportionate protection applied?"
     },
     "recommendation": {
      "ar": "صنّف البيانات واربط كل مستوى بضوابط حماية ووصول محددة.",
      "en": "Classify data and link each level to defined protection and access controls."
     }
    },
    {
     "question": {
      "ar": "هل تُدار صلاحيات الوصول والهويات وتراجع دوريًا؟",
      "en": "Are access permissions and identities managed and reviewed periodically?"
     },
     "recommendation": {
      "ar": "طبّق أقل امتياز وراجع الصلاحيات دوريًا وسجّل الوصول.",
      "en": "Apply least privilege, review permissions periodically and log access."
     }
    },
    {
     "question": {
      "ar": "هل تُحمى البيانات الشخصية وفق الأنظمة وموافقات الاستخدام؟",
      "en": "Is personal data protected in line with regulations and use consents?"
     },
     "recommendation": {
      "ar": "راجع أسس معالجة البيانات الشخصية وموافقاتها وحقوق أصحابها.",
      "en": "Review personal-data processing bases, consents and data-subject rights."
     }
    },
    {
     "question": {
      "ar": "هل توجد ضوابط لمنع تسرب البيانات إلى أدوات ذكاء اصطناعي خارجية؟",
      "en": "Are there controls preventing data leakage to external AI tools?"
     },
     "recommendation": {
      "ar": "اعتمد أدوات معتمدة وضوابط إدخال بيانات وتوعية ومراقبة تسرب.",
      "en": "Approve sanctioned tools with input controls, awareness and leakage monitoring."
     }
    }
   ]
  },
  {
   "weight": 15,
   "name": {
    "ar": "البنية والقدرات والمهارات",
    "en": "Platforms, capabilities & skills"
   },
   "short": {
    "ar": "القدرات",
    "en": "Capabilities"
   },
   "icon": "◇",
   "desc": {
    "ar": "بنية تقنية ومهارات بشرية قادرة على بناء الحلول وتشغيلها.",
    "en": "Technical platforms and human skills able to build and run solutions."
   },
   "questions": [
    {
     "question": {
      "ar": "هل البنية التقنية والسحابية قادرة على تشغيل حلول ذكاء اصطناعي بأمان وتوسع؟",
      "en": "Can the technical and cloud platform run AI solutions securely and at scale?"
     },
     "recommendation": {
      "ar": "قيّم جاهزية المنصة أمنًا وتوسعًا وتكاملًا مع الأنظمة القائمة.",
      "en": "Assess platform readiness for security, scale and integration."
     }
    },
    {
     "question": {
      "ar": "هل تتوفر مهارات بيانات وذكاء اصطناعي أو خطة لبنائها والاستعانة بها؟",
      "en": "Are data and AI skills available, or is there a plan to build/source them?"
     },
     "recommendation": {
      "ar": "ضع خطة قدرات توازن التوظيف والتطوير والشراكات.",
      "en": "Set a capability plan balancing hiring, development and partnerships."
     }
    },
    {
     "question": {
      "ar": "هل يستطيع الموظفون استخدام أدوات الذكاء الاصطناعي بوعي ومهارة؟",
      "en": "Can staff use AI tools skilfully and responsibly?"
     },
     "recommendation": {
      "ar": "درّب الموظفين على الاستخدام الفعال والتحقق من المخرجات.",
      "en": "Train staff on effective use and output verification."
     }
    },
    {
     "question": {
      "ar": "هل توجد ممارسات هندسة نماذج واختبار ونشر ومراقبة (MLOps)؟",
      "en": "Are model engineering, testing, deployment and monitoring practices (MLOps) in place?"
     },
     "recommendation": {
      "ar": "اعتمد دورة حياة نموذج باختبار ونشر مراقب وتراجع آمن.",
      "en": "Adopt a model lifecycle with testing, monitored deployment and safe rollback."
     }
    },
    {
     "question": {
      "ar": "هل تُدار التكاليف والاعتماد على الموردين والنماذج الخارجية؟",
      "en": "Are costs and dependence on vendors and external models managed?"
     },
     "recommendation": {
      "ar": "راقب تكلفة الاستخدام وخطط بدائل لتقليل الاعتماد الحرج.",
      "en": "Monitor usage cost and plan alternatives to reduce critical dependence."
     }
    }
   ]
  },
  {
   "weight": 15,
   "name": {
    "ar": "حالات الاستخدام والقيمة والمخاطر",
    "en": "Use cases, value & risk"
   },
   "short": {
    "ar": "القيمة",
    "en": "Value"
   },
   "icon": "◉",
   "desc": {
    "ar": "حالات استخدام ذات قيمة مقاسة ومخاطر مدروسة قبل التوسع.",
    "en": "Use cases with measured value and assessed risk before scaling."
   },
   "questions": [
    {
     "question": {
      "ar": "هل حُددت حالات استخدام ذكاء اصطناعي ذات قيمة وأولوية واضحة؟",
      "en": "Are AI use cases with clear value and priority identified?"
     },
     "recommendation": {
      "ar": "رتّب حالات الاستخدام بالقيمة والجدوى والمخاطر وتوفر البيانات.",
      "en": "Prioritize use cases by value, feasibility, risk and data availability."
     }
    },
    {
     "question": {
      "ar": "هل تُقاس قيمة كل حالة استخدام بخط أساس ومؤشرات قبل التوسع؟",
      "en": "Is each use case's value measured with a baseline and indicators before scaling?"
     },
     "recommendation": {
      "ar": "قِس القيمة بتجربة محدودة وخط أساس قبل التوسع.",
      "en": "Measure value through a bounded pilot with a baseline before scaling."
     }
    },
    {
     "question": {
      "ar": "هل تُراجع مخرجات الذكاء الاصطناعي بشريًا في القرارات المؤثرة؟",
      "en": "Are AI outputs human-reviewed for consequential decisions?"
     },
     "recommendation": {
      "ar": "فرض مراجعة بشرية للقرارات المؤثرة وحدود ثقة واضحة.",
      "en": "Require human review for consequential decisions with clear confidence limits."
     }
    },
    {
     "question": {
      "ar": "هل تُراقب التحيزات والأخطاء وتدهور الأداء بعد النشر؟",
      "en": "Are bias, errors and performance degradation monitored after deployment?"
     },
     "recommendation": {
      "ar": "راقب التحيز والأخطاء والانحراف بمؤشرات وإنذارات وتصحيح.",
      "en": "Monitor bias, errors and drift with indicators, alerts and correction."
     }
    },
    {
     "question": {
      "ar": "هل توجد خطة لإيقاف أو تراجع أي حل ذكاء اصطناعي عند الخطر؟",
      "en": "Is there a plan to stop or roll back any AI solution when risk emerges?"
     },
     "recommendation": {
      "ar": "جهّز خطة إيقاف وتراجع وبديل تشغيلي لكل حل حرج.",
      "en": "Prepare stop, rollback and operational fallback plans for each critical solution."
     }
    }
   ]
  }
 ],
  methodology: {
 "basis": {
  "ar": "نموذج شروع استرشادي يركز على جاهزية إدارة البيانات وحوكمتها أساسًا لذكاء اصطناعي موثوق، مستلهم من مبادئ حوكمة البيانات والذكاء الاصطناعي المسؤول، دون اعتماد أو مقارنة معيارية.",
  "en": "A SHURU indicative model focused on data-management and governance readiness as the foundation for trustworthy AI, inspired by data-governance and responsible-AI principles, with no accreditation or benchmark."
 },
 "sources": [
  "NIST AI Risk Management Framework logic (general reference)",
  "DAMA-DMBOK data management principles (general reference)"
 ],
    disclaimer: STANDARD_DISCLAIMER,
  },
};
