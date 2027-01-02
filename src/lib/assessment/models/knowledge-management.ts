import type { AssessmentModel } from '../types';
import { STANDARD_DISCLAIMER } from '../types';

export const KNOWLEDGE_MODEL: AssessmentModel = {
 "id": "knowledge-maturity",
 "slug": "knowledge-management-maturity",
 "version": "1.0.0",
 "title": {
  "ar": "تقييم نضج إدارة المعرفة",
  "en": "Knowledge Management Maturity Assessment"
 },
 "subtitle": {
  "ar": "ما مدى قدرة منظمتك على تحويل المعرفة إلى قرارات وقيمة؟",
  "en": "How well does your organization turn knowledge into decisions and value?"
 },
 "description": {
  "ar": "قيّم نضج إدارة المعرفة عبر الاستراتيجية والحوكمة، والالتقاط والتوثيق، والتنظيم والإتاحة، والمشاركة والتعلم، وقياس الأثر.",
  "en": "Assess knowledge management maturity across strategy and governance, capture and documentation, organization and access, sharing and learning, and impact measurement."
 },
 "estimatedMinutes": "5–8",
 "dimensions": [
  {
   "weight": 20,
   "name": {
    "ar": "استراتيجية المعرفة وحوكمتها",
    "en": "Knowledge strategy & governance"
   },
   "short": {
    "ar": "الاستراتيجية",
    "en": "Strategy"
   },
   "icon": "◎",
   "desc": {
    "ar": "توجه واضح وملكية وحوكمة للمعرفة الحرجة.",
    "en": "Clear direction, ownership and governance for critical knowledge."
   },
   "questions": [
    {
     "question": {
      "ar": "هل توجد استراتيجية معرفة مرتبطة بأهداف المنظمة وأولوياتها؟",
      "en": "Is there a knowledge strategy linked to organizational goals and priorities?"
     },
     "recommendation": {
      "ar": "اعتمد استراتيجية معرفة مختصرة مرتبطة بالأهداف والمخاطر والقرارات الحرجة.",
      "en": "Adopt a concise knowledge strategy linked to goals, risks and critical decisions."
     }
    },
    {
     "question": {
      "ar": "هل حُددت المعارف الحرجة التي تعتمد عليها العمليات والقرارات؟",
      "en": "Has the critical knowledge that operations and decisions depend on been identified?"
     },
     "recommendation": {
      "ar": "ابنِ خريطة معرفة حرجة بالمالكين والمخاطر وخطط الاستمرارية.",
      "en": "Build a critical-knowledge map with owners, risks and continuity plans."
     }
    },
    {
     "question": {
      "ar": "هل توجد ملكية واضحة لإدارة المعرفة وأدوار للخبراء ومالكي المحتوى؟",
      "en": "Is there clear ownership of knowledge management and roles for experts and content owners?"
     },
     "recommendation": {
      "ar": "عيّن مالكًا لإدارة المعرفة ومالكي محتوى وخبراء لكل مجال حرج.",
      "en": "Appoint a knowledge owner plus content owners and experts for each critical domain."
     }
    },
    {
     "question": {
      "ar": "هل تُراجع مبادرات المعرفة ونتائجها قياديًا بصورة دورية؟",
      "en": "Are knowledge initiatives and outcomes reviewed periodically by leadership?"
     },
     "recommendation": {
      "ar": "اعقد مراجعة قيادية دورية لمؤشرات المعرفة والفجوات والأولويات.",
      "en": "Hold periodic leadership reviews of knowledge indicators, gaps and priorities."
     }
    },
    {
     "question": {
      "ar": "هل تُدار مخاطر فقدان المعرفة عند التقاعد أو التنقل أو انتهاء العقود؟",
      "en": "Are knowledge-loss risks managed for retirement, mobility and contract endings?"
     },
     "recommendation": {
      "ar": "فعّل خطط نقل معرفة وإحلال للوظائف والخبرات الحرجة قبل مغادرتها.",
      "en": "Activate knowledge-transfer and succession plans for critical roles before they leave."
     }
    }
   ]
  },
  {
   "weight": 20,
   "name": {
    "ar": "التقاط المعرفة وتوثيقها",
    "en": "Knowledge capture & documentation"
   },
   "short": {
    "ar": "التوثيق",
    "en": "Capture"
   },
   "icon": "▦",
   "desc": {
    "ar": "تحويل الخبرة الضمنية والدروس إلى أصول موثقة قابلة للاستخدام.",
    "en": "Turning tacit expertise and lessons into documented, usable assets."
   },
   "questions": [
    {
     "question": {
      "ar": "هل تُلتقط خبرات الخبراء الضمنية بأساليب منظمة لا بمقابلات عابرة؟",
      "en": "Is experts' tacit knowledge captured through structured methods, not ad-hoc interviews?"
     },
     "recommendation": {
      "ar": "استخدم جلسات التقاط منظمة ودراسات حالة وقصص قرار للخبرات الحرجة.",
      "en": "Use structured capture sessions, case studies and decision stories for critical expertise."
     }
    },
    {
     "question": {
      "ar": "هل توثَّق الإجراءات والقرارات وأسبابها لا نتائجها فقط؟",
      "en": "Are procedures and decisions documented with their rationale, not only outcomes?"
     },
     "recommendation": {
      "ar": "وثّق القرار وسياقه وبدائله وأسبابه ضمن سجل قابل للبحث.",
      "en": "Document each decision with context, alternatives and rationale in a searchable log."
     }
    },
    {
     "question": {
      "ar": "هل تُستخلص الدروس المستفادة بعد المشاريع والأحداث وتُتابع إجراءاتها؟",
      "en": "Are lessons learned captured after projects and events, with actions followed up?"
     },
     "recommendation": {
      "ar": "اعتمد مراجعات بعد التنفيذ بخطوات ومالكين ومواعيد ومتابعة إغلاق.",
      "en": "Adopt after-action reviews with actions, owners, deadlines and closure tracking."
     }
    },
    {
     "question": {
      "ar": "هل توجد قوالب ومعايير موحدة لتوثيق المعرفة ومراجعتها؟",
      "en": "Are there standard templates and criteria for documenting and reviewing knowledge?"
     },
     "recommendation": {
      "ar": "وحّد قوالب التوثيق ومعايير الجودة ودورة المراجعة والتحديث.",
      "en": "Standardize documentation templates, quality criteria and review cycles."
     }
    },
    {
     "question": {
      "ar": "هل يُحدَّث المحتوى المعرفي ويُتقادم القديم منه بانتظام؟",
      "en": "Is knowledge content updated and obsolete material retired regularly?"
     },
     "recommendation": {
      "ar": "جدول مراجعات دورية ووسم تاريخ الصلاحية وأرشف المحتوى المتقادم.",
      "en": "Schedule periodic reviews, mark validity dates and archive obsolete content."
     }
    }
   ]
  },
  {
   "weight": 20,
   "name": {
    "ar": "تنظيم المعرفة وإتاحتها",
    "en": "Knowledge organization & access"
   },
   "short": {
    "ar": "الإتاحة",
    "en": "Access"
   },
   "icon": "▤",
   "desc": {
    "ar": "تصنيف وبحث ومنصات تجعل المعرفة الصحيحة سهلة الوصول.",
    "en": "Taxonomy, search and platforms that make the right knowledge easy to find."
   },
   "questions": [
    {
     "question": {
      "ar": "هل يوجد تصنيف معرفي موحد يعكس مجالات العمل والعمليات؟",
      "en": "Is there a unified knowledge taxonomy reflecting business domains and processes?"
     },
     "recommendation": {
      "ar": "ابنِ تصنيفًا معرفيًا موحدًا مرتبطًا بالعمليات والخدمات والمخاطر.",
      "en": "Build a unified taxonomy linked to processes, services and risks."
     }
    },
    {
     "question": {
      "ar": "هل يستطيع الموظف الوصول إلى المعرفة الصحيحة بسرعة عبر بحث فعّال؟",
      "en": "Can staff reach the right knowledge quickly through effective search?"
     },
     "recommendation": {
      "ar": "حسّن البحث والبيانات الوصفية واختبر زمن الوصول إلى الإجابة.",
      "en": "Improve search and metadata and test time-to-answer."
     }
    },
    {
     "question": {
      "ar": "هل المنصات المعرفية متكاملة بدل جزر متفرقة من الملفات والأنظمة؟",
      "en": "Are knowledge platforms integrated rather than scattered islands of files and systems?"
     },
     "recommendation": {
      "ar": "اربط المستودعات ببوابة معرفة واحدة وروابط وصلاحيات موحدة.",
      "en": "Connect repositories through one knowledge portal with unified links and permissions."
     }
    },
    {
     "question": {
      "ar": "هل تُدار صلاحيات الوصول بما يوازن الإتاحة والسرية؟",
      "en": "Are access permissions managed to balance availability and confidentiality?"
     },
     "recommendation": {
      "ar": "صنّف المحتوى حساسية وطبّق صلاحيات بحسب الدور والحاجة.",
      "en": "Classify content by sensitivity and apply role- and need-based permissions."
     }
    },
    {
     "question": {
      "ar": "هل تُتاح المعرفة في سياق العمل نفسه لا في مستودع منفصل فقط؟",
      "en": "Is knowledge available within the workflow itself, not only in a separate repository?"
     },
     "recommendation": {
      "ar": "ضمّن المعرفة في الأنظمة والعمليات حيث يُتخذ القرار ويُنفذ العمل.",
      "en": "Embed knowledge in the systems and processes where decisions and work happen."
     }
    }
   ]
  },
  {
   "weight": 20,
   "name": {
    "ar": "المشاركة والثقافة والتعلم",
    "en": "Sharing, culture & learning"
   },
   "short": {
    "ar": "المشاركة",
    "en": "Sharing"
   },
   "icon": "◇",
   "desc": {
    "ar": "ثقافة ومجتمعات ممارسة وتعلم يجعل المشاركة سلوكًا يوميًا.",
    "en": "Culture, communities of practice and learning that make sharing daily behaviour."
   },
   "questions": [
    {
     "question": {
      "ar": "هل تشجع القيادة مشاركة المعرفة وتكافئ المساهمين فيها؟",
      "en": "Does leadership encourage knowledge sharing and recognize contributors?"
     },
     "recommendation": {
      "ar": "اربط المشاركة بالتقدير والتقييم واعرض قصص أثرها قياديًا.",
      "en": "Link sharing to recognition and appraisal and showcase its impact."
     }
    },
    {
     "question": {
      "ar": "هل توجد مجتمعات ممارسة نشطة للخبرات والمجالات الحرجة؟",
      "en": "Are there active communities of practice for critical expertise and domains?"
     },
     "recommendation": {
      "ar": "أنشئ مجتمعات ممارسة بقيادات وميسرين وأهداف ومخرجات قابلة للقياس.",
      "en": "Create communities of practice with leads, facilitators, goals and measurable outputs."
     }
    },
    {
     "question": {
      "ar": "هل يتعلم الموظفون الجدد من خبرات سابقيهم بمسارات إرشاد واضحة؟",
      "en": "Do new staff learn from predecessors through clear mentoring paths?"
     },
     "recommendation": {
      "ar": "فعّل إرشادًا ومرافقة خبراء ومسارات تعلم للوظائف الحرجة.",
      "en": "Enable mentoring, expert shadowing and learning paths for critical roles."
     }
    },
    {
     "question": {
      "ar": "هل تُستخدم المعرفة المتاحة قبل بدء عمل أو مشروع جديد؟",
      "en": "Is available knowledge used before starting new work or projects?"
     },
     "recommendation": {
      "ar": "اجعل البحث في الدروس والخبرات خطوة إلزامية عند بدء المشاريع.",
      "en": "Make searching lessons and expertise a mandatory project-start step."
     }
    },
    {
     "question": {
      "ar": "هل بيئة العمل آمنة لطرح الأسئلة والاعتراف بعدم المعرفة؟",
      "en": "Is the work environment safe for asking questions and admitting not knowing?"
     },
     "recommendation": {
      "ar": "عزز الأمان النفسي وافصل التعلم من الخطأ عن اللوم.",
      "en": "Strengthen psychological safety and separate learning from blame."
     }
    }
   ]
  },
  {
   "weight": 20,
   "name": {
    "ar": "قياس أثر المعرفة وتحسينها",
    "en": "Knowledge impact & improvement"
   },
   "short": {
    "ar": "الأثر",
    "en": "Impact"
   },
   "icon": "◉",
   "desc": {
    "ar": "مؤشرات تربط المعرفة بالقرارات والأداء والتحسين المستمر.",
    "en": "Indicators linking knowledge to decisions, performance and continuous improvement."
   },
   "questions": [
    {
     "question": {
      "ar": "هل تُقاس مؤشرات استخدام المعرفة وجودتها ورضا مستخدميها؟",
      "en": "Are knowledge use, quality and user satisfaction measured?"
     },
     "recommendation": {
      "ar": "اعتمد مؤشرات استخدام وجودة ورضا وحدّثها دوريًا.",
      "en": "Adopt usage, quality and satisfaction indicators updated periodically."
     }
    },
    {
     "question": {
      "ar": "هل تُربط مبادرات المعرفة بنتائج أعمال قابلة للقياس؟",
      "en": "Are knowledge initiatives linked to measurable business outcomes?"
     },
     "recommendation": {
      "ar": "اربط كل مبادرة معرفة بنتيجة أعمال وخط أساس ومستهدف.",
      "en": "Link each knowledge initiative to a business outcome, baseline and target."
     }
    },
    {
     "question": {
      "ar": "هل تُحلَّل فجوات المعرفة التي تؤثر في القرارات والأداء؟",
      "en": "Are knowledge gaps affecting decisions and performance analysed?"
     },
     "recommendation": {
      "ar": "حلّل الفجوات بحسب أثرها على القرار والمخاطر والأداء.",
      "en": "Analyse gaps by their impact on decisions, risk and performance."
     }
    },
    {
     "question": {
      "ar": "هل تُستخدم تحليلات البحث والطلب لتطوير المحتوى والخدمات المعرفية؟",
      "en": "Are search and demand analytics used to improve content and knowledge services?"
     },
     "recommendation": {
      "ar": "استخدم تحليلات الطلب والبحث الفاشل لتحديد أولويات المحتوى.",
      "en": "Use demand and failed-search analytics to prioritize content."
     }
    },
    {
     "question": {
      "ar": "هل توجد دورة تحسين مستمرة لنظام إدارة المعرفة نفسه؟",
      "en": "Is there a continuous-improvement cycle for the knowledge system itself?"
     },
     "recommendation": {
      "ar": "راجع نظام المعرفة سنويًا وحوّل الفجوات إلى خطة تحسين ممولة.",
      "en": "Review the knowledge system annually and turn gaps into a funded improvement plan."
     }
    }
   ]
  }
 ],
  methodology: {
 "basis": {
  "ar": "نموذج شروع استرشادي مستلهم من مبادئ إدارة المعرفة المعروفة (استراتيجية، التقاط، تنظيم، مشاركة، قياس أثر)، دون ارتباط بأي جهة اعتماد أو مقارنة معيارية.",
  "en": "A SHURU indicative model inspired by established knowledge-management principles (strategy, capture, organization, sharing, impact), with no affiliation to any accreditation body or benchmark."
 },
 "sources": [
  "ISO 30401 knowledge management systems (general reference)",
  "APQC knowledge management framework logic (general reference)"
 ],
    disclaimer: STANDARD_DISCLAIMER,
  },
};
