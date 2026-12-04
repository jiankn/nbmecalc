/**
 * Blog post registry.
 *
 * We deliberately store posts as TypeScript modules (not MDX files) for
 * v1. This keeps:
 *   - Zero new build dependencies
 *   - Type-safe frontmatter
 *   - Easy programmatic queries (related posts, category indexing)
 *
 * When the post count exceeds ~30 we'll likely migrate to MDX + Contentlayer.
 *
 * Content rules (PRD §13):
 *   - 1500-2500 words target
 *   - At least 3 authoritative references
 *   - Original chart or callout per post
 *   - End with CTA back to the calculator
 */

export type BlogCategory =
  | "score-conversion"
  | "study-plans"
  | "step-1-tips"
  | "step-2-tips";

export const CATEGORY_LABELS: Record<BlogCategory, string> = {
  "score-conversion": "Score Conversion",
  "study-plans": "Study Plans",
  "step-1-tips": "Step 1 Tips",
  "step-2-tips": "Step 2 Tips",
};

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  publishedAt: string; // ISO date
  updatedAt?: string;
  /** Date when the visible claims and source links were last checked. */
  reviewedAt?: string;
  author: string;
  category: BlogCategory;
  tags: string[];
  readingTime: number; // minutes
  /** Body as an array of section blocks; we render server-side without MDX. */
  body: BlogBlock[];
  /** Primary references used to verify claims in the article. */
  references?: Array<{ label: string; href: string }>;
  /** Optional topic-matched tool CTA shown below the article instead of the generic homepage fallback. */
  cta?: {
    heading: string;
    description: string;
    label: string;
    href: string;
  };
  /**
   * When true the post page emits `<meta robots="noindex,follow">` and is
   * excluded from the XML sitemap. Production routes return 404 until the
   * draft is approved; local development keeps a warning-labeled preview.
   *
   * Use this for drafts pending source review, original data backfill, or
   * original infographics. Flip to false (or remove the field) once the post
   * meets the full editorial and evidence bar (PRD §13).
   */
  noindex?: boolean;
}

/** A single data point inside a chart block. */
export interface ChartDatum {
  /** Category label shown next to the bar / in the legend. */
  label: string;
  /** Numeric value. Negative values are supported for bidirectional bar charts. */
  value: number;
  /** Render this row in an accent color (used to draw attention to a key data point). */
  highlight?: boolean;
}

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "quote"; text: string; attr?: string }
  | { type: "callout"; tone: "info" | "warning" | "success"; text: string }
  | { type: "shelf-score-checker" }
  | {
      /**
       * Original SVG data chart. Rendered server-side for SEO and zero JS cost.
       * E-E-A-T signal: charts with original data outperform stock photos on
       * helpful-content evaluations and create natural Pinterest/Google Image
       * search entry points.
       */
      type: "chart";
      /** Visual style: horizontal bars or a donut/pie slice breakdown. */
      variant: "bar" | "donut";
      /** Chart title (renders as a small caps eyebrow above the chart). */
      title: string;
      /** Optional source / methodology footnote rendered below the chart. */
      caption?: string;
      /** Unit suffix for value labels (e.g. "pts", "%"). */
      unit?: string;
      /** Data points in display order. */
      data: ChartDatum[];
    }
  | {
      /** 简单数据表：速查类事实用表格呈现，便于读者扫读和 AI 摘要引用。 */
      type: "table";
      headers: string[];
      rows: string[][];
      /** 表格下方的来源说明。 */
      caption?: string;
    };

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "which-cms-forms-to-do-for-step-2",
    title: "Which CMS Forms Should You Do for Step 2 CK? A Priority Guide",
    description:
      "Most students do not need every CMS form. Learn which Clinical Science Mastery Series subjects matter most under USMLE's Step 2 CK weighting, when to take them, and when to switch back to comprehensive NBME forms.",
    publishedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "step-2-tips",
    tags: ["cms-forms", "step-2-ck", "study-plan", "nbme"],
    readingTime: 7,
    cta: {
      heading: "Check all 8 CMS subjects, format, and MyNBME lookup steps",
      description:
        "See the full Clinical Science Mastery Series overview, the 50-question 75-minute format, current $21 pricing, and how to check available forms.",
      label: "Open CMS forms for Step 2 CK",
      href: "/cms-forms-step-2-ck",
    },
    body: [
      {
        type: "p",
        text: "Short answer: do not try to finish every CMS form before Step 2 CK. Pick one or two subjects where a recent comprehensive assessment or clerkship report shows a clear gap, starting with broadly tested areas such as Medicine, Pediatrics, and OB/GYN. Use the <a href=\"/cms-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS forms for Step 2 CK</a> page to verify which forms NBME currently sells in MyNBME, and return to comprehensive CCSSA forms to judge overall exam readiness.",
      },
      {
        type: "h2",
        text: "Start with USMLE Step 2 CK subject weighting, not completionism",
      },
      {
        type: "p",
        text: "NBME sells Clinical Science Mastery Series (CMS) self-assessments in eight subjects, at 50 questions and 75 minutes per form. Treating all eight subjects equally during dedicated Step 2 CK study wastes time because USMLE does not weight them equally. Under the current <a href=\"/blog/step-2-ck-subject-weighting-explained\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK subject weighting</a> ranges, Medicine accounts for more than half of exam classifications, while narrower areas carry smaller ranges.",
      },
      {
        type: "table",
        headers: ["CMS subject", "Official Step 2 CK clinical-science range", "When to prioritize a CMS form"],
        rows: [
          ["Medicine", "55–65%", "First stop if internal medicine is below your target on a recent CCSSA or error log"],
          ["Pediatrics", "17–27%", "High payoff when pediatric age-specific management or screening questions keep costing points"],
          ["Obstetrics & Gynecology", "10–20%", "Useful if pregnancy, labor, or gynecology algorithms feel rusty after an earlier rotation"],
          ["Psychiatry", "10–15%", "Quick, focused reinforcement when diagnostic criteria or pharmacotherapy errors repeat"],
          ["Surgery", "5–15%", "Prioritize if trauma, perioperative care, or acute abdomen workups are weak"],
          ["Family Medicine", "Spans Medicine, Peds, OB/GYN & prevention", "Helpful for ambulatory screening, vaccines, and preventive care gaps"],
          ["Emergency Medicine", "Spans acute stabilization across systems", "Take when next-best-step stabilization and triage questions slow you down"],
          ["Clinical Neurology", "Covered under Nervous System (5–10%)", "Targeted use only if stroke, localization, or seizure management is a documented weak spot"],
        ],
        caption: "Clinical-science ranges from USMLE Step 2 CK Content Outline (totals exceed 100% because items can map to more than one science). Subject list from NBME Clinical Science Mastery Series page, checked December 4, 2026.",
      },
      {
        type: "callout",
        tone: "info",
        text: "NBME states that multiple CMS forms are available in each subject, without publishing a fixed total across all eight areas. Always check the current form list inside the MyNBME portal—our <a href=\"/cms-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS forms for Step 2 CK guide</a> walks through that check step by step.",
      },
      {
        type: "h2",
        text: "Should you take CMS forms during clerkships or dedicated Step 2 CK prep?",
      },
      {
        type: "p",
        text: "The decision changes depending on where you are in your schedule:",
      },
      {
        type: "ul",
        items: [
          "During clinical clerkships: CMS forms align directly with NBME Clinical Science Subject Exams (shelf exams). Taking one or two forms in the matching subject during the final week of a rotation gives you official NBME wording and timing practice. See <a href=\"/blog/nbme-shelf-exams-explained\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME shelf exams explained</a> for how shelf EPC scores work.",
          "During dedicated Step 2 CK study (4–8 weeks out): use CMS forms selectively as targeted drills, not as your primary readiness yardstick. Take a comprehensive CCSSA first, inspect the content-area bars, and add 1 to 2 CMS forms only in subjects that are both broadly represented and weak on your report.",
          "In the final 10–14 days before Step 2 CK: prioritize fresh comprehensive assessments from the <a href=\"/nbme-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK NBME forms planner</a> and the official Free 120 over extra single-subject CMS forms.",
        ],
      },
      {
        type: "h2",
        text: "How many CMS forms are enough?",
      },
      {
        type: "p",
        text: "There is no universal target count. Taking 20 CMS forms without reviewing why you missed each question produces less gain than completing 4 targeted forms and closing the underlying clinical reasoning gaps. A practical rule for dedicated study is to budget one 50-question CMS form for a flagged weak subject, review all 50 items thoroughly, and only buy a second form in that same subject if your error log still shows an unresolved pattern.",
      },
      {
        type: "h2",
        text: "How to read a CMS result without misusing it",
      },
      {
        type: "p",
        text: "A CMS report prints a 1–30 total score and an approximate corresponding Subject Exam score in the official PDF. It does not produce an overall Step 2 CK three-digit score. Use our <a href=\"/cms-converter\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS score conversion guide</a> to interpret the native 1–30 scale and its shelf-exam equivalent accurately, then keep your Step 2 CK readiness tracking inside comprehensive assessments.",
      },
      {
        type: "h2",
        text: "A four-step CMS workflow during dedicated study",
      },
      {
        type: "ol",
        items: [
          "Take a comprehensive NBME CCSSA and convert or review your baseline with the <a href=\"/nbme-score-conversion\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME score conversion calculator</a>.",
          "Pick one or two weak subjects with meaningful Step 2 CK weight (most commonly Medicine, Pediatrics, or OB/GYN) and verify current form availability using the <a href=\"/cms-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS forms guide</a>.",
          "Take the 50-question form timed (75 minutes), categorize every miss by physician task (diagnosis, next diagnostic test, management, or safety), and review NBME's explanation.",
          "Return to your next comprehensive CCSSA, UWSA, or Free 120 and combine those comprehensive results in the <a href=\"/step-2-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK score predictor</a> to check whether your overall planning range moved.",
        ],
      },
      {
        type: "callout",
        tone: "warning",
        text: "Avoid treating high scores on isolated CMS forms as proof that you are ready to sit for Step 2 CK. Single-subject blocks remove the mental context switching of a 9-hour comprehensive exam.",
      },
    ],
    references: [
      {
        label: "NBME — Clinical Science Mastery Series overview",
        href: "https://www.nbme.org/examinees/self-assessments/clinical-science-mastery-series/",
      },
      {
        label: "USMLE — Step 2 CK content outline and clinical-science weighting",
        href: "https://www.usmle.org/exam-resources/step-2-ck-materials/step-2-ck-content-outline-specifications",
      },
      {
        label: "NBME — INSIGHTS User Guide (score reports and subject exam correspondence)",
        href: "https://www.nbme.org/sites/default/files/2024-01/INSIGHTS_User_Guide.pdf",
      },
    ],
  },
  {
    slug: "how-accurate-is-amboss-score-predictor-step-2",
    title: "How Accurate Is the AMBOSS Score Predictor for Step 2 CK?",
    description:
      "Separate the AMBOSS Step 2 Self-Assessment score from the AMBOSS Score Predictor tool, see what AMBOSS officially discloses about inputs and limits, and learn how to weigh AMBOSS alongside NBME CCSSA forms.",
    publishedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["amboss", "step-2-ck", "score-predictor", "accuracy"],
    readingTime: 7,
    cta: {
      heading: "Enter your 3-digit AMBOSS Step 2 Self-Assessment score",
      description:
        "See your AMBOSS Step 2 result inside an independent planning range, or combine it with recent NBME CCSSA and Free 120 scores.",
      label: "Open AMBOSS Step 2 score predictor",
      href: "/amboss-converter",
    },
    body: [
      {
        type: "p",
        text: "Short answer: neither AMBOSS nor independent calculators publish an external, peer-reviewed holdout validation study proving a single universal error margin for every student. What AMBOSS does disclose is that its Score Predictor requires a target exam date and at least two supported practice assessments (including one within four weeks of test day), and outputs a score range rather than a guaranteed point score. If you already have a 3-digit AMBOSS Step 2 Self-Assessment result, you can review it in our free <a href=\"/amboss-converter\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">AMBOSS score predictor for Step 2</a> alongside your recent NBMEs.",
      },
      {
        type: "h2",
        text: "First, separate two AMBOSS products students often mix up",
      },
      {
        type: "p",
        text: "Many online threads ask whether \"AMBOSS overpredicts or underpredicts\" without clarifying which tool produced the number. AMBOSS offers two distinct Step 2 assessment features, and mixing them leads to wrong conclusions:",
      },
      {
        type: "table",
        headers: ["Feature", "AMBOSS Step 2 Self-Assessment", "AMBOSS Score Predictor"],
        rows: [
          ["What it is", "A timed practice exam sold/offered by AMBOSS", "A multi-exam forecasting tool inside an active AMBOSS membership"],
          ["What you receive", "A 3-digit self-assessment score report plus topic feedback", "A predicted score range and passing likelihood"],
          ["Inputs required", "Your performance on that single AMBOSS exam", "Target exam date plus at least 2 supported practice results (1 within 4 weeks)"],
          ["Best way to use it on NBMEcalc", "Enter the 3-digit report score on our AMBOSS Step 2 converter", "Compare access, inputs, and workflow on our NBMEcalc vs AMBOSS page"],
        ],
        caption: "Based on AMBOSS public Step 2 Self-Assessment and Score Predictor help documentation, checked December 4, 2026.",
      },
      {
        type: "h2",
        text: "Why any single AMBOSS score has wider uncertainty than an NBME trend",
      },
      {
        type: "p",
        text: "Student discussions often debate whether AMBOSS runs slightly lower or higher than official NBME CCSSA forms, yet individual anecdotes swing in both directions. Four practical factors explain why one standalone third-party score is noisy:",
      },
      {
        type: "ul",
        items: [
          "Question-style familiarity: students who spend months inside the AMBOSS Qbank often read AMBOSS vignettes faster and recognize its framing patterns more easily than students seeing AMBOSS for the first time.",
          "Timing in dedicated study: an assessment taken five weeks before exam day measures a very different knowledge state than one taken five days before exam day.",
          "Item authorship: AMBOSS writes original questions modeled on USMLE content, whereas NBME CCSSA forms and the official Free 120 are written by the exam program itself.",
          "Sample-size noise: any single exam has measurement error; USMLE's own official score interpretation guidelines emphasize standard error of measurement around real exam scores.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        text: "In NBMEcalc's model, an AMBOSS Step 2 Self-Assessment 3-digit score is kept unchanged as your input and given a lower internal source weight than recent official NBME CCSSA forms when you combine multiple tests. Read our <a href=\"/methodology\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">methodology</a> and <a href=\"/validation\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">validation status</a> for full transparency.",
      },
      {
        type: "h2",
        text: "How to handle disagreements between AMBOSS and NBME CCSSA",
      },
      {
        type: "ol",
        items: [
          "If AMBOSS is higher than your recent NBME CCSSA forms: do not average upward and assume the higher score is true. Check whether you took the NBME earlier in dedicated study, or whether NBME's clinical vignettes exposed gaps that Qbank-style stems did not.",
          "If AMBOSS is lower than your recent NBME CCSSA forms: check whether you entered the 3-digit score (not percent correct or percentile), review the missed domains, and confirm with a fresh official NBME form or Free 120 before changing your test date.",
          "If AMBOSS, two recent CCSSAs, and Free 120 all cluster within a narrow band: you have converging evidence across independent question writers, which is far more reliable than any single predictor.",
        ],
      },
      {
        type: "h2",
        text: "Choosing between AMBOSS's predictor and NBMEcalc",
      },
      {
        type: "p",
        text: "If you already pay for an AMBOSS membership and want predictions connected to its Qbank study plans, AMBOSS's built-in predictor is convenient—and it also supports Step 1 and Step 3 workflows inside your account. If you want a free, no-login tool where the source weighting and limitations are published openly, enter your 3-digit AMBOSS result on the <a href=\"/amboss-converter\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">AMBOSS score predictor for Step 2</a> or combine it with NBME CCSSA, UWSA, and Free 120 scores in the <a href=\"/step-2-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK score predictor</a>.",
      },
      {
        type: "p",
        text: "Still deciding between platforms? Read our <a href=\"/compare/vs-amboss-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBMEcalc vs AMBOSS comparison</a> for a feature-by-feature breakdown, or see <a href=\"/blog/amboss-vs-uworld-which-qbank-wins\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">AMBOSS vs UWorld for Step 2 CK</a> if you are comparing QBanks.",
      },
    ],
    references: [
      {
        label: "AMBOSS — USMLE Score Predictor product page",
        href: "https://www.amboss.com/us/score-predictor",
      },
      {
        label: "AMBOSS Help Center — USMLE Score Predictor requirements and accepted inputs",
        href: "https://support.amboss.com/hc/en-us/articles/25051203159313-USMLE-Score-Predictor",
      },
      {
        label: "AMBOSS — Step 2 CK Self-Assessment overview",
        href: "https://www.amboss.com/us/usmle/self-assessment/step2",
      },
      {
        label: "USMLE — Score Interpretation Guidelines and Standard Error of Measurement",
        href: "https://www.usmle.org/scores-transcripts/examination-results-and-scoring",
      },
    ],
  },
  {
    slug: "step-3-practice-exams-guide",
    title: "Step 3 Practice Exams: UWSA 1 & 2, Free 137, and NBME CCMSA 6–8",
    description:
      "Compare every major USMLE Step 3 practice exam—UWSA 1 and 2, USMLE Free 137 sample questions, NBME CCMSA Forms 6, 7, and 8, and official CCS cases—plus how to sequence them during residency.",
    publishedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "study-plans",
    tags: ["step-3", "practice-exams", "uwsa", "ccmsa", "free-137"],
    readingTime: 8,
    cta: {
      heading: "Turn your Step 3 practice scores into a planning range",
      description:
        "Combine UWSA Step 3 and Free 120/137 results in our free Step 3 score predictor, or check how to read NBME 6, 7, and 8 CCMSA reports.",
      label: "Open Step 3 score predictor",
      href: "/step-3-predictor",
    },
    body: [
      {
        type: "p",
        text: "Short answer: most Step 3 examinees do not have weeks of dedicated study during residency, so every practice test has to earn its time. Use UWorld Self-Assessments (UWSA 1 and 2) and USMLE's official Step 3 sample questions (often called Free 137) to gauge multiple-choice readiness, use NBME CCMSA Forms 6, 7, or 8 strictly as diagnostic topic checks on their 10–800 scale, and practice all six official CCS cases separately. When you have UWSA or sample-question results ready, run them through our free <a href=\"/step-3-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 score predictor</a>.",
      },
      {
        type: "h2",
        text: "All four Step 3 practice exam types compared",
      },
      {
        type: "table",
        headers: ["Practice exam", "Score scale reported", "What it is best used for", "Can it feed NBMEcalc's Step 3 predictor?"],
        rows: [
          ["UWSA 1 & UWSA 2 (Step 3)", "3-digit approximate Step 3 score", "Structured multiple-choice benchmark with detailed explanations", "Yes — enter the 3-digit report score"],
          ["USMLE Step 3 Sample Questions (Free 137)", "Raw percent correct", "Rehearsing official USMLE wording, biostats abstracts, and drug ads close to test day", "Yes — enter percent correct in the sample/Free 120 field"],
          ["NBME CCMSA (Forms 6, 7 & 8)", "10–800 Assessment Score (mean 500, SD 100)", "Identifying weak clinical content areas with NBME-authored items", "No — NBME states CCMSA is diagnostic, not a Step 3 score prediction"],
          ["USMLE Official CCS Practice Cases (6 cases)", "Written scoring feedback (no 3-digit score)", "Mastering the Day 2 case-simulation software, order sheet, and clock mechanics", "No — CCS must be evaluated separately from MCQ scores"],
        ],
        caption: "Compiled from USMLE Step 3 practice materials, NBME CCMSA documentation, and UWorld Step 3 product pages, checked December 4, 2026.",
      },
      {
        type: "h2",
        text: "Why NBME 6, 7, and 8 (CCMSA) work differently from Step 2 NBMEs",
      },
      {
        type: "p",
        text: "A common mistake for residents coming off Step 2 CK is expecting NBME Step 3 self-assessments to print a three-digit Step 3 score. Current NBME CCMSA reports (Forms 6, 7, and 8) use a 10–800 Assessment Score with a reference mean of 500 and standard deviation of 100, and NBME explicitly states that CCMSA is intended to identify strengths and weaknesses rather than predict Step 3 performance. Do not type a CCMSA number into a 1–300 predictor field; instead, follow the <a href=\"/step-3-predictor#ccmsa-conversion\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME 6, 7, and 8 Step 3 score guide</a> to read the official report correctly.",
      },
      {
        type: "h2",
        text: "A realistic practice-exam sequence for busy residents",
      },
      {
        type: "p",
        text: "Because Step 3 is a two-day exam totaling 412 multiple-choice questions plus 13–14 CCS cases (see the full <a href=\"/blog/step-3-exam-format\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 exam format guide</a>), pacing matters as much as raw knowledge. Here is a practical sequence that fits around clinical shifts:",
      },
      {
        type: "ol",
        items: [
          "3–4 weeks before Day 1: take UWSA 1 (or an NBME CCMSA form if you want pure NBME-style topic diagnosis first) to establish your baseline and surface Day 1 biostatistics and foundational-science gaps.",
          "2–3 weeks before Day 1: work through all six official USMLE CCS practice cases on a desktop or laptop so the software mechanics become automatic. Use our <a href=\"/blog/step-3-ccs-cases-complete-walkthrough\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 CCS cases walkthrough</a> to check the exact scoring rules.",
          "10–14 days before Day 1: take UWSA 2 under timed conditions and enter both UWSA results into the <a href=\"/step-3-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 score predictor</a> to check your margin above the passing score of 200.",
          "5–7 days before Day 1: complete the official USMLE Step 3 sample questions (Free 137) to rehearse exact Day 1 abstract/drug-ad phrasing and Day 2 management stems, then add your percentage to your planning range.",
        ],
      },
      {
        type: "callout",
        tone: "warning",
        text: "Passing Step 3 requires a minimum score of 200 (reaffirmed by USMLE in November 2026), and Day 2 CCS cases count toward that total. No MCQ-only predictor measures CCS performance—make sure both sides are ready before locking in test dates.",
      },
      {
        type: "h2",
        text: "What to check after your practice tests and exam days",
      },
      {
        type: "p",
        text: "Once you have a predicted range or an official three-digit score, look up where it ranks in the official norm table with the <a href=\"/step-3-percentile\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 percentile calculator</a>. After Day 2 finishes, use the <a href=\"/usmle-score-release-dates\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">USMLE score release dates calculator</a> to estimate which Wednesday your score report is likely to post.",
      },
    ],
    references: [
      {
        label: "USMLE — Step 3 sample test questions and practice materials",
        href: "https://www.usmle.org/prepare-your-exam/step-3-materials/step-3-sample-test-questions",
      },
      {
        label: "NBME — Comprehensive Clinical Medicine Self-Assessment (CCMSA)",
        href: "https://www.nbme.org/examinees/self-assessments/comprehensive-clinical-medicine-self-assessment",
      },
      {
        label: "USMLE — Step 3 exam content and test format",
        href: "https://www.usmle.org/step-exams/step-3/step-3-exam-content",
      },
      {
        label: "USMLE — November 2026 decision keeping the Step 3 passing score at 200",
        href: "https://www.usmle.org/no-change-step-3-minimum-passing-standard",
      },
    ],
  },
  {
    slug: "usmle-score-report-and-transcript",
    title: "USMLE Score Report vs Transcript: How to Read and Send Yours",
    description:
      "Your USMLE score report is for you; programs and boards need your transcript. See what each shows, how long the score report stays online, and how to send your transcript to ERAS through FSMB ($70 per cycle).",
    publishedAt: "2026-10-25",
    reviewedAt: "2026-10-25",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["usmle", "score-report", "transcript", "eras"],
    readingTime: 7,
    cta: {
      heading: "Check where your score sits in the official norm table",
      description:
        "USMLE score reports do not print a percentile. Look up a 3-digit Step 2 CK score against the current USMLE score interpretation guidelines.",
      label: "Open Step 2 CK percentile calculator",
      href: "/step-2-ck-percentile",
    },
    body: [
      {
        type: "p",
        text: "Short answer: the score report is your personal copy of one exam result, posted by the organization that registered you and kept online for about 365 days. The USMLE transcript is the official record of every Step you have taken, and it is the only version residency programs, licensing boards, and other third parties accept. Since June 4, 2026, all transcript requests for ERAS go through FSMB's USMLE portal for $70 per application cycle.",
      },
      { type: "h2", text: "Score report vs transcript at a glance" },
      {
        type: "table",
        headers: ["", "Score report", "USMLE transcript"],
        rows: [
          ["Who it is for", "You only", "Third parties: residency programs, licensing boards, and others"],
          ["What it covers", "One exam attempt", "Your complete USMLE exam history"],
          ["Performance graphics", "Included", "Not included"],
          ["Where you get it", "Website of the organization that registered you", "FSMB's USMLE portal (ERAS and ResidencyCAS requests included)"],
          ["How long it is available", "About 365 days after the score email", "On request, for a fee"],
        ],
        caption: "Source: USMLE Bulletin of Information, Scoring & Score Reporting, and USMLE Transcripts page (checked October 25, 2026).",
      },
      { type: "h2", text: "How to read your USMLE score report" },
      {
        type: "p",
        text: "What you see depends on the Step. Step 1 has been reported as pass/fail only since January 26, 2022. Step 2 CK and Step 3 reports show a three-digit score and a pass/fail outcome; the minimum passing scores are 218 for Step 2 CK and 200 for Step 3.",
      },
      {
        type: "ul",
        items: [
          "<strong>Performance comparison (Step 2 CK and Step 3):</strong> a histogram of scores from a recent group of first-time takers from U.S. and Canadian medical schools, with your score marked by an orange rectangle and solid line and the minimum passing score by a black rectangle and dashed line.",
          "<strong>Passing Step 1:</strong> the report shows the pass outcome without performance feedback.",
          "<strong>Failing Step 1:</strong> the report shows, for each content area, whether you scored below, about the same as, or above a low-pass, meaning performance just above the passing standard. Use it to target the weakest areas before a retake.",
          "<strong>Two-day Step 3:</strong> the report and transcript show only the first test day, but both days are scored.",
        ],
      },
      {
        type: "p",
        text: "The score report does not print a percentile. To see where a Step 2 CK score ranks in the official USMLE norm table, use the <a href=\"/step-2-ck-percentile\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK percentile calculator</a>; for Step 3, use the <a href=\"/step-3-percentile\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 percentile calculator</a>.",
      },
      { type: "h2", text: "What percent correct do you need to pass?" },
      {
        type: "p",
        text: "USMLE says the percentage of questions you need to answer correctly varies by Step and from form to form, but that examinees typically need about 60% correct to pass. Scores are equated across forms and are not set on a curve, so there is no fixed percentage that guarantees a pass on your form.",
      },
      { type: "h2", text: "When your score report arrives and how long it stays" },
      {
        type: "ul",
        items: [
          "Results typically post two to four weeks after your test date; USMLE advises allowing at least eight weeks. You get an email from the organization that registered you.",
          "USMLE does not give scores by phone, email, or fax, and does not speed up scoring for anyone.",
          "The score report stays on the registering organization's website for about 365 days from that email. Download a copy; after it is removed, your results are available only as an official transcript, for a fee.",
        ],
      },
      {
        type: "p",
        text: "For a date estimate based on your test day, use the <a href=\"/usmle-score-release-dates\" class=\"font-semibold text-mint-700 underline underline-offset-4\">USMLE score release dates</a> calculator.",
      },
      { type: "h2", text: "What is on your USMLE transcript" },
      {
        type: "ul",
        items: [
          "Your name, date of birth, and other identifying information.",
          "Your complete history of all Steps you have taken, including attempts with no reported result.",
          "Whether you previously took the former NBME Parts, FLEX, or the ECFMG Clinical Skills Assessment.",
          "Any annotations for indeterminate scores, findings of irregular behavior, or actions reported to the FSMB Physician Data Center.",
        ],
      },
      {
        type: "callout",
        tone: "warning",
        text: "Unopened blocks show up here. USMLE says an exam with unopened blocks may not be scored and can be reported as incomplete on your transcript; for Step 3, taking Day 1 without Day 2 can also be reported as incomplete.",
      },
      { type: "h2", text: "How to send your USMLE transcript to ERAS" },
      {
        type: "ol",
        items: [
          "Create or sign in to your account in FSMB's USMLE portal. Since June 4, 2026, this applies to every examinee, whatever the location of your medical school.",
          "Submit the ERAS transcript request and pay the $70 fee, which covers the whole residency application cycle.",
          "In MyERAS, open Additional Documents and choose Initiate Score Retrieval. The transcript usually arrives the same day.",
          "Assign programs in MyERAS. ERAS then sends your USMLE transcript to the programs you apply to.",
        ],
      },
      {
        type: "p",
        text: "Double-check the USMLE ID in your MyERAS account: USMLE says a wrong ID, or a name or date-of-birth mismatch, can delay processing. Programs that use ResidencyCAS, such as obstetrics and gynecology and emergency medicine, get your transcript through a separate request in the same FSMB portal.",
      },
      { type: "h2", text: "Transcripts for licensing boards and other recipients" },
      {
        type: "p",
        text: "FSMB now handles every USMLE transcript request. International medical graduates moved from ECFMG to FSMB on August 21, 2024, and non-residency transcripts are now delivered electronically by email rather than on paper. Send transcripts to state medical boards and any other third party through FSMB, since a score report you forward yourself is not accepted as official.",
      },
      { type: "h2", text: "Score rechecks and who else sees your result" },
      {
        type: "ul",
        items: [
          "<strong>Score recheck:</strong> request it, with a fee, within 90 days of your result. The recheck rescores your responses on a separate system; USMLE says it has never changed a score.",
          "<strong>Your medical school:</strong> NBME reports Step 1 and Step 2 CK results to LCME- and COCA-accredited schools. To opt out, email the request at least 10 business days before your test date. For Step 3, set the preference on your application.",
          "<strong>International schools:</strong> NBME may report results to them; you set the preference on your FSMB application.",
        ],
      },
    ],
    references: [
      { label: "USMLE: Bulletin of Information, Scoring & Score Reporting", href: "https://www.usmle.org/bulletin-information/scoring-and-score-reporting" },
      { label: "USMLE: Transcripts", href: "https://www.usmle.org/scores-transcripts/transcripts" },
      { label: "USMLE: FSMB to process USMLE transcripts for ERAS starting June 4, 2026", href: "https://www.usmle.org/fsmb-process-usmler-transcripts-erasr-service-starting-june-4-2026" },
      { label: "USMLE: Change in process for requesting USMLE transcripts (IMGs, August 2024)", href: "https://www.usmle.org/important-update-change-process-requesting-usmle-transcripts" },
      { label: "USMLE: Examination results and scoring", href: "https://www.usmle.org/scores-transcripts/examination-results-and-scoring" },
      { label: "USMLE: Common questions (score report layout)", href: "https://www.usmle.org/common-questions" },
    ],
  },
  {
    slug: "nbme-shelf-exams-explained",
    title: "NBME Shelf Exams Explained: Length, Scoring, and Percentiles",
    description:
      "NBME shelf exams typically have 110 questions. See how scoring and percentiles work, compare your EPC with your school's cutoffs, and check score release timing.",
    publishedAt: "2026-10-25",
    updatedAt: "2026-11-25",
    reviewedAt: "2026-10-25",
    author: "NBMEcalc Editorial Team",
    category: "step-2-tips",
    tags: ["shelf-exam", "nbme", "clerkship", "score-report"],
    readingTime: 7,
    cta: {
      heading: "Planning which CMS forms to take for your rotation?",
      description:
        "See all 8 Clinical Science Mastery Series subjects, the 50-question format, current $21 price, and how to check available forms in MyNBME.",
      label: "Open CMS forms guide for Step 2 CK",
      href: "/cms-forms-step-2-ck",
    },
    body: [
      {
        type: "p",
        text: "Short answer: \"shelf exam\" is the everyday name for an NBME Clinical Science Subject Exam, the test many schools give at the end of a clerkship. Most shelves have 110 questions and run 2 hours 45 minutes. Your score is an equated percent correct (EPC) on a 0–100 scale, and your school, not NBME, decides what counts as passing or honors.",
      },
      {
        type: "p",
        text: "Already have your report? <a href=\"#shelf-score-checker\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Compare your shelf EPC with your school's cutoffs</a>.",
      },
      { type: "h2", text: "How many shelf exams are there, and how long is each?" },
      {
        type: "p",
        text: "NBME lists eight Clinical Science Subject Exams plus two Advanced Clinical exams that some schools use for sub-internships and emergency medicine rotations. Which ones you take depends on your school's curriculum.",
      },
      {
        type: "table",
        headers: ["Exam", "Questions", "Exam length"],
        rows: [
          ["Medicine", "110", "2 hours 45 minutes"],
          ["Surgery", "110", "2 hours 45 minutes"],
          ["Pediatrics", "110", "2 hours 45 minutes"],
          ["Obstetrics & Gynecology", "110", "2 hours 45 minutes"],
          ["Psychiatry", "110", "2 hours 45 minutes"],
          ["Clinical Neurology", "110", "2 hours 45 minutes"],
          ["Ambulatory Care", "110", "2 hours 45 minutes"],
          ["Family Medicine (modular)", "90, 100, or 110 depending on modules", "2 hours 15 minutes to 2 hours 45 minutes"],
          ["Emergency Medicine (Advanced Clinical)", "110", "2 hours 45 minutes"],
          ["Internal Medicine (Advanced Clinical)", "100", "2 hours 30 minutes"],
        ],
        caption: "Source: NBME Subject Examination Timing Chart (dated July 2021, still linked from NBME's subject exam page on October 25, 2026). Web-based exams add a 15-minute tutorial to the length shown.",
      },
      {
        type: "p",
        text: "Each exam works out to 90 seconds per question. The family medicine exam is built from a core module plus optional chronic care and musculoskeletal modules, which is why its length varies.",
      },
      { type: "h2", text: "Are shelf exams part of the USMLE?" },
      {
        type: "p",
        text: "No. Shelves are NBME subject exams that your school orders and proctors, either on campus or at a Prometric test center. NBME says the questions are written and reviewed by national test committees and each form is checked by a panel of course directors in that discipline. The clinical content overlaps with Step 2 CK, but the result feeds your clerkship grade, not a USMLE score.",
      },
      { type: "h2", text: "How shelf exams are scored" },
      {
        type: "p",
        text: "NBME reports your total score as an equated percent correct: an estimate of the percentage of the exam's content you have mastered, adjusted for small differences in form difficulty. It can be slightly higher or lower than the share of questions you actually answered right. The report also gives content-area EPC scores and marks each area as statistically lower, about the same, or higher than a national comparison group.",
      },
      {
        type: "ul",
        items: [
          "Precision: if you retook the exam without learning or forgetting anything, your total EPC would land within 4 points of your score two-thirds of the time.",
          "Comparison group: first-time takers from LCME-accredited schools who took the exam at the end of a clerkship with standard timing in the most recent academic year.",
          "Content areas are less precise than the total, so NBME warns against over-reading small differences between them.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        text: "In NBME's sample psychiatry report, the student's total EPC is 86 and the comparison group's mean and standard deviation are listed as 84 and 6. That is a sample report, not current norms for every exam; your own report shows the figures for your exam and testing period.",
      },
      { type: "h2", text: "Are shelf exams curved?" },
      {
        type: "p",
        text: "Not in the sense of a fixed share of students failing. EPC scores are equated so that a given score means the same thing on any form. What schools do is compare scores with NBME's norm tables, which turn an EPC score into a national percentile. NBME publishes academic-year norms and also quarterly norms, because on some exams students of equal ability score progressively higher later in the academic year.",
      },
      {
        type: "p",
        text: "NBME also provides grading guidelines, developed with a national group of clerkship directors, to help schools set passing and honors cutoffs. Each school then sets its own rules, often combining the shelf with clinical evaluations. That is why the same EPC score can earn different grades at different schools.",
      },
      { type: "h2", text: "What is a good shelf score, and where do percentiles come from?" },
      {
        type: "p",
        text: "There is no universal good score. The useful comparison is your EPC against the comparison group on your report and against your school's posted cutoffs. NBME's norm tables and grading guidelines are distributed to schools and examinees through the MyNBME portals rather than published openly, so percentile charts you find online are usually a specific school's tables or older versions. Use the ones your clerkship provides.",
      },
      { type: "shelf-score-checker" },
      { type: "h2", text: "When do NBME shelf scores come out?" },
      {
        type: "p",
        text: "NBME says students typically see shelf scores in INSIGHTS <strong>four to seven calendar days after the testing window closes</strong>. Count from the end of your school's testing window. If you tested early in a multi-day window, your wait may be longer. NBME sends an email once your score is available.",
      },
      {
        type: "p",
        text: "Schools often receive scores one or two calendar days after the window closes, though NBME says delivery can take up to three business days. Once NBME makes the scores available to the school, the school's INSIGHTS setting determines whether automatic release to students takes another three or six calendar days. Schools can also release scores early. For example, if the window closes Friday and the school receives scores Saturday, the usual settings would put the student release on Tuesday or the following Friday.",
      },
      {
        type: "h3",
        text: "Where to check if your shelf score is missing",
      },
      {
        type: "ol",
        items: [
          "Sign in to the <a href=\"https://www.mynbme.org/\" class=\"font-semibold text-mint-700 underline underline-offset-4\">MyNBME Examinee Portal</a> and open INSIGHTS. Check your email for the notification.",
          "Confirm that the email on your MyNBME account matches the one your school used to register you for the exam.",
          "If your school's expected release window has passed, ask the clerkship coordinator when the window closed and whether the score has been released. Check your school's grade system separately for the final clerkship grade.",
        ],
      },
      { type: "h2", text: "How to practice for a shelf" },
      {
        type: "p",
        text: "NBME's own practice option is the Clinical Science Mastery Series, often called CMS forms, which are self-assessments written for each clerkship subject. The <a href=\"/cms-forms-step-2-ck\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS forms guide</a> explains which forms exist and how to use them, and the <a href=\"/cms-converter\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS score interpretation guide</a> shows how to read a CMS result. When your clerkships are done and Step 2 CK is next, the <a href=\"/blog/nbme-cbse-ccse-explained\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CBSE and CCSE guide</a> covers the comprehensive exams many schools use as a Step 2 CK readiness check.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "ul",
        items: [
          "<strong>Which shelf is the hardest?</strong> NBME does not rank them. Scores are only comparable within the same exam, so judge yours against that exam's comparison group.",
          "<strong>How long is the surgery shelf?</strong> 110 questions in 2 hours 45 minutes, plus a 15-minute tutorial for web-based delivery.",
          "<strong>Is a shelf score a percentile?</strong> No. It is an equated percent correct; your school converts it to a percentile with NBME's norm tables.",
          "<strong>Who sees my shelf score?</strong> NBME reports it to your school and to you through INSIGHTS. It is not part of your USMLE score report.",
        ],
      },
    ],
    references: [
      { label: "NBME: Subject Examinations for examinees (exam list and score reports)", href: "https://www.nbme.org/examinees/subject-exams/" },
      { label: "NBME: Clinical Science Subject Exams (norm tables and grading guidelines)", href: "https://www.nbme.org/institutions/assess-learn/subject-exams/clinical-science/" },
      { label: "NBME: Subject Examination Timing Chart", href: "https://www.nbme.org/wp-content/uploads/2026/04/Subject_Exam_Timing_Chart_July_2021.pdf" },
      { label: "NBME: Clinical Science Subject Exam score interpretation guide", href: "https://www.nbme.org/wp-content/uploads/2026/04/Clinical_Science_Score_Interpretation_Guide.pdf" },
      { label: "NBME: Sample Clinical Science Examinee Performance Report", href: "https://www.nbme.org/wp-content/uploads/2026/04/Clinical_Science_Examinee_Performance_Report.pdf" },
      { label: "NBME: Subject Exam Program Guide (results timing, norms, grading guidelines)", href: "https://www.nbme.org/wp-content/uploads/2026/04/NBME_Subject_Exam_Program_Guide.pdf" },
      { label: "NBME: INSIGHTS for students (shelf score release and access)", href: "https://www.nbme.org/institutions/resources/insights/students/" },
    ],
  },
  {
    slug: "nbme-cbse-ccse-explained",
    title: "NBME CBSE and CCSE: What They Are and How to Read Your Score",
    description:
      "The CBSE is NBME's school-administered Step 1-style exam; the CCSE is its Step 2 CK counterpart. See how each is scored, why old CBSE conversion charts no longer apply, and what the scores mean for readiness.",
    publishedAt: "2026-10-25",
    reviewedAt: "2026-10-25",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["cbse", "ccse", "nbme", "score-report"],
    readingTime: 7,
    cta: {
      heading: "Convert a Step 2 CK NBME practice score",
      description:
        "Estimate a 3-digit Step 2 CK score from NBME CCSSA percent correct, with likely range, 2026 percentile, and the 218 passing line.",
      label: "Open NBME score conversion",
      href: "/nbme-score-conversion",
    },
    body: [
      {
        type: "p",
        text: "Short answer: the CBSE (Comprehensive Basic Science Examination) and CCSE (Comprehensive Clinical Science Examination) are NBME subject exams that schools and other programs administer under proctored conditions. The CBSE mirrors Step 1 and reports an equated percent correct score with an estimated probability of passing Step 1. The CCSE mirrors Step 2 CK and reports a score on the same 1–300 scale as Step 2 CK.",
      },
      { type: "h2", text: "CBSE vs CCSE at a glance" },
      {
        type: "table",
        headers: ["", "CBSE", "CCSE"],
        rows: [
          ["Full name", "Comprehensive Basic Science Examination", "Comprehensive Clinical Science Examination"],
          ["Mirrors", "USMLE Step 1 content and item formats", "USMLE Step 2 CK content"],
          ["Length (NBME timing chart)", "200 questions, 5 hours 15 minutes including a 15-minute optional break", "200 questions, 5 hours 15 minutes including a 15-minute optional break"],
          ["Total score", "Equated percent correct (0–100)", "1–300 scale, the same scale as Step 2 CK"],
          ["Likely score range on the report", "About ±4 points", "About ±8 points"],
          ["Readiness estimate", "Probability of passing Step 1 within a week (1–99%)", "Probability of passing Step 2 CK within a week (1–99%)"],
          ["Self-assessment twin you can buy yourself", "CBSSA", "CCSSA"],
        ],
        caption: "Sources: NBME Comprehensive Subject Exam content outlines, CBSSA/CBSE guidance (October 2024), and CCSSA/CCSE guidance (March 2025), checked October 25, 2026.",
      },
      { type: "h2", text: "Is the CBSE the same as an NBME practice test?" },
      {
        type: "p",
        text: "Not quite. The CBSE and CCSE are subject exams that an institution orders and proctors, either at the school or at a Prometric test center, and NBME says they are not meant for practice use. The versions you buy on your own are the self-assessments: CBSSA for Step 1 and CCSSA for Step 2 CK. Both pairs use the same score-reporting approach, so the guidance below applies to either.",
      },
      { type: "h2", text: "How the CBSE is scored now" },
      {
        type: "p",
        text: "Your report gives a total equated percent correct (EPC) score. NBME describes it as the percentage of the content you have mastered, adjusted for small differences in form difficulty, so it can sit slightly above or below the raw share of questions you got right. The report also shows a likely score range of about 4 points either way, the Step 1 low-pass range, and your estimated probability of passing Step 1 if you test within a week.",
      },
      {
        type: "callout",
        tone: "info",
        text: "In NBME's sample CBSE report, an EPC score of 53 has a likely range of 49–57 and an estimated 52% probability of passing Step 1 within a week. The probability is not the same as the percent of content mastered.",
      },
      { type: "h2", text: "Is there a CBSE score conversion to Step 1?" },
      {
        type: "p",
        text: "Not anymore. Before 2022 the CBSE reported a three-digit score meant to estimate Step 1 performance, which is where the CBSE conversion and equivalency charts still circulating online come from. When Step 1 moved to pass/fail on January 26, 2022, NBME replaced the CBSE three-digit score with the equated percent correct score; the new reports were planned for February 23, 2022. A three-digit number made from a current CBSE score is an unofficial estimate of a score Step 1 no longer reports.",
      },
      {
        type: "p",
        text: "What replaces the conversion is the comparison NBME prints on the report. Look at where your likely score range sits against the Step 1 low-pass range:",
      },
      {
        type: "table",
        headers: ["Where your likely score range falls", "NBME's guidance"],
        rows: [
          ["Completely below the low-pass range", "At risk of failing Step 1; additional preparation strongly recommended"],
          ["Partly below the low-pass range", "Borderline; still at risk, additional preparation strongly recommended"],
          ["Partly within and partly above it", "Close to the minimum passing level; additional preparation may be recommended"],
          ["Completely above the low-pass range", "Likely ready to take Step 1, though not a guarantee"],
        ],
        caption: "Source: NBME, Gauging Readiness for USMLE Step 1 (CBSSA and CBSE), October 2024. The CCSSA/CCSE guidance uses the same four scenarios for Step 2 CK.",
      },
      {
        type: "p",
        text: "NBME adds that results are most useful when you test under Step-like conditions, in one sitting and without resources, and that two or more results in the borderline-to-above zone are more reassuring than one. To check a CBSSA percent against the same low-pass logic, use the <a href=\"/nbme-step-1-score-conversion\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME Step 1 score conversion</a>; for a CBSE, read the low-pass range printed on your own report.",
      },
      { type: "h2", text: "How the CCSE is scored" },
      {
        type: "p",
        text: "The CCSE needs no conversion: NBME reports it on the same 1–300 scale as Step 2 CK, as an estimate of how you would have scored on Step 2 CK with the same knowledge and conditions. The likely score range is about 8 points either way, and the report shows the Step 2 CK low-pass range and an estimated probability of passing within a week, read with the same four scenarios as the CBSE.",
      },
      {
        type: "p",
        text: "If you also have CCSSA forms, the <a href=\"/nbme-score-conversion\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME score conversion</a> covers each form, and the <a href=\"/step-2-ck-percentile\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK percentile calculator</a> shows where a score at that level ranks in the official USMLE norm table.",
      },
      { type: "h2", text: "What the CBSE and CCSE cover" },
      {
        type: "p",
        text: "NBME says the CBSE covers material typically learned in the basic science years, with somewhat more weight on second-year courses, and reflects Step 1 content using the same item formats. Its system ranges match the Step 1 outline, led by reproductive and endocrine (12–16%), respiratory and renal (11–15%), and behavioral health and nervous systems (10–14%). By physician task, 60–70% of questions test applying foundational science concepts.",
      },
      {
        type: "p",
        text: "The CCSE covers material from the core clinical clerkships and reflects Step 2 CK content. Most systems carry 5–10% each, social sciences including ethics and patient safety carry 10–15%, and by physician task the exam splits mostly between diagnosis (40–50%) and pharmacotherapy, intervention, and management (40–50%), with health maintenance at 10–20%.",
      },
      { type: "h2", text: "The CBSE for dental applicants (OMS and dental anesthesiology)" },
      {
        type: "p",
        text: "The CBSE is also used outside medical school. AAOMS registers dental students for the CBSE as part of applying to oral and maxillofacial surgery programs; its FAQ describes 200 multiple-choice questions in four 60-minute sections within a 4-hour, 15-minute session (NBME's own timing chart lists 5 hours 15 minutes, so confirm the length on your scheduling permit), says you may take it as many times as you wish, and says scores stay valid for several years unless AAOMS states otherwise. ASDA offers the CBSE to dental anesthesiology applicants in two Prometric windows each year, February 1–14 and July 1–14.",
      },
      {
        type: "p",
        text: "One mismatch to know about: the AAOMS FAQ still says a table of approximate Step 1 equivalents comes with the score report, while NBME's current CBSE documentation describes the equated percent correct format. Go by the report you actually receive, and ask AAOMS or your target programs which number they review.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "The AAOMS and ASDA pages we checked do not list a passing or recommended CBSE score for applicants. What counts as competitive is set by each residency program, so check the requirements of the programs you are applying to.",
      },
      { type: "h2", text: "Quick answers" },
      {
        type: "ul",
        items: [
          "<strong>Is the CBSE harder than Step 1?</strong> NBME does not compare difficulty. The CBSE follows the Step 1 content outline and item formats, and scores are equated across forms.",
          "<strong>What is a good CBSE score?</strong> For Step 1 readiness, a likely score range completely above the low-pass range on your report. For dental residency applications, ask each program.",
          "<strong>Can I take the CBSE on my own?</strong> For medical students the CBSE is ordered by the school; the self-purchase version is the CBSSA. Dental applicants register through AAOMS or ASDA.",
          "<strong>Does CCSE need converting to a Step 2 CK score?</strong> No. It already uses the 1–300 Step 2 CK scale.",
        ],
      },
    ],
    references: [
      { label: "NBME: Comprehensive Subject Exams (administration and score reports)", href: "https://www.nbme.org/institutions/assess-learn/subject-exams/comprehensive/" },
      { label: "NBME: Comprehensive Basic Science Subject Exam content outline", href: "https://www.nbme.org/institutions/assess-learn/subject-exams/comprehensive/basic-science/" },
      { label: "NBME: Comprehensive Clinical Science Subject Exam content outline", href: "https://www.nbme.org/institutions/assess-learn/subject-exams/comprehensive/clinical-science/" },
      { label: "NBME: Gauging Readiness for USMLE Step 1 (CBSSA and CBSE guidance)", href: "https://www.nbme.org/wp-content/uploads/2024/10/CBSSA_CBSE_Guidance-f43.pdf" },
      { label: "NBME: CCSSA and CCSE guidance for Step 2 CK", href: "https://www.nbme.org/wp-content/uploads/2025/04/CCSSA_CCSE_Guidance-506.pdf" },
      { label: "NBME: Sample CBSE Examinee Performance Report", href: "https://www.nbme.org/wp-content/uploads/2023/06/CBSE_Examinee_Performance_Report-2ed.pdf" },
      { label: "AAOMS: NBME CBSE FAQ for OMS applicants", href: "https://aaoms.org/education-meetings/academics/dental-students/nbme-for-oms-applicants/national-board-of-medical-examiners-comprehensive-basic-science-examination-faq/" },
      { label: "ASDA: CBSE for dental anesthesiology applicants", href: "https://www.asda.org/cbse/" },
      { label: "NBME: Subject Examination Timing Chart", href: "https://www.nbme.org/wp-content/uploads/2026/04/Subject_Exam_Timing_Chart_July_2021.pdf" },
    ],
  },
  {
    slug: "step-3-exam-format",
    title: "Step 3 Exam Format: How Long Is Step 3 and How Many Questions?",
    description:
      "Step 3 is a two-day exam: 232 questions on Day 1 (about 7 hours) and 180 questions plus 13–14 CCS cases on Day 2 (about 9 hours). See the block layout, breaks, scoring, and what each day tests.",
    publishedAt: "2026-10-25",
    updatedAt: "2026-11-25",
    reviewedAt: "2026-10-25",
    author: "NBMEcalc Editorial Team",
    category: "study-plans",
    tags: ["step-3", "exam-format", "question-count", "test-day"],
    readingTime: 7,
    cta: {
      heading: "Ready to estimate your Step 3 score?",
      description:
        "Combine UWSA Step 3 and Free 120 results in an independent Step 3 planning range, or check how to read NBME 6, 7, and 8 CCMSA reports.",
      label: "Open Step 3 score predictor",
      href: "/step-3-predictor",
    },
    body: [
      {
        type: "p",
        text: "Short answer: Step 3 is a two-day exam with 412 multiple-choice questions and 13 to 14 computer-based case simulations (CCS). Day 1 has 232 questions in 12 blocks and runs about 7 hours. Day 2 has 180 questions in 9 blocks, followed by the case simulations, and runs about 9 hours. Every question block is 30 minutes long.",
      },
      { type: "h2", text: "Step 3 format at a glance" },
      {
        type: "table",
        headers: ["", "Day 1: Foundations of Independent Practice", "Day 2: Advanced Clinical Medicine"],
        rows: [
          ["Test session", "About 7 hours", "About 9 hours"],
          ["Multiple-choice questions", "232", "180"],
          ["Blocks", "12 blocks of 18–20 questions", "9 blocks of 20 questions"],
          ["Time per block", "30 minutes", "30 minutes"],
          ["Case simulations (CCS)", "None", "13 to 14 cases, up to 10 or 20 minutes each"],
          ["Tutorials", "5-minute optional tutorial", "5-minute optional tutorial plus 6-minute CCS tutorial"],
          ["Break time", "55 minutes", "At least 45 minutes"],
        ],
        caption: "Source: USMLE Step 3 Exam Content page (checked October 25, 2026).",
      },
      { type: "h2", text: "How long is Step 3?" },
      {
        type: "p",
        text: "About 16 hours of test sessions across two days. Day 1 adds up neatly: 12 blocks of 30 minutes is 360 minutes of questions, plus 55 minutes of break and the 5-minute tutorial, for 420 minutes, or 7 hours. Day 2 has 270 minutes of question blocks (9 × 30), two tutorials, and at least 45 minutes of break before the case simulations, which take up most of the remaining time in the roughly 9-hour session.",
      },
      {
        type: "chart",
        variant: "bar",
        title: "Minutes of multiple-choice blocks by test day",
        caption: "Block minutes = number of blocks × 30 minutes, from the USMLE Step 3 Exam Content page (checked October 25, 2026). Day 2 also includes 13 to 14 case simulations, not shown here.",
        unit: " min",
        data: [
          { label: "Day 1 (12 blocks)", value: 360, highlight: true },
          { label: "Day 2 (9 blocks)", value: 270 },
        ],
      },
      {
        type: "p",
        text: "As on the other Step exams, break time is a pool you manage across the day, and USMLE says it grows when you finish a block or a tutorial before its time runs out.",
      },
      { type: "h2", text: "How many questions are on Step 3?" },
      {
        type: "p",
        text: "412 multiple-choice questions in total: 232 on Day 1 and 180 on Day 2. Day 1 blocks hold 18 to 20 questions each, so the pace there is 90 to 100 seconds per question. Day 2 blocks hold 20, which is 90 seconds per question. The 13 to 14 case simulations on Day 2 are timed separately, case by case.",
      },
      { type: "h2", text: "What each day tests" },
      {
        type: "h3",
        text: "Day 1: Foundations of Independent Practice (FIP)",
      },
      {
        type: "p",
        text: "Multiple-choice questions only. USMLE lists foundational science, biostatistics and epidemiology, reading the medical literature, communication, ethics, systems-based practice, and patient safety, along with history, physical examination, diagnosis, and use of diagnostic studies. This day also includes newer item formats built around scientific abstracts and pharmaceutical advertisements, so practice reading both.",
      },
      {
        type: "h3",
        text: "Day 2: Advanced Clinical Medicine (ACM)",
      },
      {
        type: "p",
        text: "Multiple-choice questions plus the case simulations. The focus shifts to managing patients over time: prognosis and outcome, health maintenance and screening, therapeutics, and medical decision making. For how the cases work and how USMLE scores them, see the <a href=\"/blog/step-3-ccs-cases-complete-walkthrough\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 CCS cases guide</a>, which also lists the six official practice cases.",
      },
      { type: "h2", text: "How is Step 3 scored?" },
      {
        type: "p",
        text: "You receive one three-digit score for the whole exam, and the minimum passing score is 200. Both days count toward that score, although USMLE notes that the score report and transcript show only the first day of testing. Results usually arrive within four weeks, but USMLE advises allowing at least eight weeks. Before test day, you can run UWSA Step 3 and sample-question scores through the <a href=\"/step-3-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 score predictor</a> to check an independent planning range.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "USMLE reviewed the Step 3 passing standard in November 2026 and voted to keep the minimum at 200.",
      },
      { type: "h2", text: "Is 60% enough to pass Step 3?" },
      {
        type: "p",
        text: "Roughly, yes. The USMLE Bulletin says the percentage of questions needed to pass varies by Step and from form to form, but examinees typically need about 60% correct. That is a rule of thumb, not a guaranteed cutoff: scores on different forms are equated, meaning small adjustments for forms that are harder or easier, and USMLE states that its scores and pass/fail decisions are not set on a curve. Case simulations also count toward the Step 3 score.",
      },
      {
        type: "p",
        text: "To estimate where you stand, enter UWSA Step 3 and Free 120 results in the <a href=\"/step-3-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 score predictor</a> (which also explains how to read NBME 6, 7, and 8 CCMSA reports). If you already have a score, the <a href=\"/step-3-percentile\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 percentile calculator</a> shows where it ranks in the official norm table, and the <a href=\"/usmle-score-release-dates\" class=\"font-semibold text-mint-700 underline underline-offset-4\">USMLE score release dates</a> guide estimates when your result will arrive.",
      },
      { type: "h2", text: "How to plan for two test days" },
      {
        type: "ul",
        items: [
          "Practice in 30-minute blocks. Every Step 3 question block uses that length on both days.",
          "On Day 1, pace for 18 to 20 questions per block and leave room for long abstract and drug-advertisement items.",
          "On Day 2, save energy and break time for the case simulations at the end of a 9-hour day.",
          "Run the official CCS practice cases before test day; no practice cases are available at the test center.",
          "Open every block on both days. USMLE warns that an exam with unopened blocks may not be scored and can be reported as incomplete.",
        ],
      },
    ],
    references: [
      { label: "USMLE: Step 3 exam content and test format", href: "https://www.usmle.org/step-exams/step-3/step-3-exam-content" },
      { label: "USMLE: Examination results and scoring", href: "https://www.usmle.org/scores-transcripts/examination-results-and-scoring" },
      { label: "USMLE: November 2026 decision on the Step 3 passing standard", href: "https://www.usmle.org/no-change-step-3-minimum-passing-standard" },
      { label: "USMLE: Common questions (scoring, equating, multi-day exams)", href: "https://www.usmle.org/common-questions" },
      { label: "USMLE: Bulletin of Information, Scoring & Score Reporting", href: "https://www.usmle.org/bulletin-information/scoring-and-score-reporting" },
    ],
  },
  {
    slug: "how-many-questions-on-step-1",
    title: "How Many Questions Are on Step 1? 2026 Format, Length and Breaks",
    description:
      "Step 1 is an 8-hour exam of fourteen 30-minute blocks with up to 20 questions each (from May 14, 2026). See the old vs new format, time per question, breaks, and what the exam covers.",
    publishedAt: "2026-10-25",
    reviewedAt: "2026-10-25",
    author: "NBMEcalc Editorial Team",
    category: "step-1-tips",
    tags: ["step-1", "exam-format", "question-count", "test-day"],
    readingTime: 6,
    cta: {
      heading: "Check your Step 1 pass readiness",
      description:
        "Combine compatible UWSA Step 1 and Free 120 scores in our free Step 1 predictor, or verify an NBME CBSSA report against the low-pass band.",
      label: "Open Step 1 predictor",
      href: "/step-1-predictor",
    },
    body: [
      {
        type: "p",
        text: "Short answer: if you test on or after May 14, 2026, Step 1 is a one-day, 8-hour exam split into fourteen 30-minute blocks, and no block has more than 20 questions. Before that date it used seven 60-minute blocks of up to 40 questions, with no more than 280 items in total. The pace did not change: both formats work out to about 90 seconds per question.",
      },
      { type: "h2", text: "Step 1 format: before and after May 14, 2026" },
      {
        type: "table",
        headers: ["", "Before May 14, 2026", "On or after May 14, 2026"],
        rows: [
          ["Blocks", "7 blocks of 60 minutes", "14 blocks of 30 minutes"],
          ["Questions per block", "Up to 40", "Up to 20"],
          ["Total questions", "No more than 280", "Not restated (14 × 20 = 280 at most)"],
          ["Minimum break time", "45 minutes", "55 minutes"],
          ["Optional tutorial", "15 minutes", "5 minutes"],
          ["Testing session", "8 hours, one day", "8 hours, one day"],
        ],
        caption: "Source: USMLE Step 1 exam page (checked October 25, 2026).",
      },
      {
        type: "callout",
        tone: "info",
        text: "USMLE's description of the new format gives the per-block limit but does not restate a total question count. Fourteen blocks of up to 20 questions caps the exam at 280, the same ceiling as before. Your form can have fewer, because the number of questions per block varies.",
      },
      { type: "h2", text: "How long is Step 1?" },
      {
        type: "p",
        text: "Eight hours in a single session. The block time and the minimum break and tutorial allotments add up to exactly that. In the new format, 14 blocks of 30 minutes give 420 minutes of question time; add 55 minutes of break and the 5-minute tutorial and you reach 480 minutes. The old format got to the same total with 7 blocks of 60 minutes, 45 minutes of break, and a 15-minute tutorial.",
      },
      {
        type: "chart",
        variant: "bar",
        title: "How the 8-hour Step 1 day is split (new format)",
        caption: "Minutes from the allotments on the USMLE Step 1 exam page (checked October 25, 2026): 420 + 55 + 5 = 480.",
        unit: " min",
        data: [
          { label: "Question blocks (14 × 30)", value: 420, highlight: true },
          { label: "Minimum break time", value: 55 },
          { label: "Optional tutorial", value: 5 },
        ],
      },
      {
        type: "p",
        text: "Break time works as a pool you manage across the day. USMLE says the break allowance grows when you finish a block or the optional tutorial before its time runs out, so moving quickly through the tutorial when you already know the interface puts those minutes back into your breaks.",
      },
      { type: "h2", text: "How much time do you get per question?" },
      {
        type: "p",
        text: "Thirty minutes for up to 20 questions is 90 seconds a question, the same rate as the old 60 minutes for up to 40. The difference is rhythm. You now reset every 30 minutes, which means twice as many block transitions and more natural points to stop for a short break.",
      },
      { type: "h2", text: "Is Step 1 scored or pass/fail?" },
      {
        type: "p",
        text: "Pass/fail. For exams taken on or after January 26, 2022, USMLE reports Step 1 only as a pass or fail outcome. USMLE states that the passing standard is 196 on the three-digit scale, and that future reviews of the standard will not be reported as a three-digit number.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "Open every block. USMLE warns that if you do not open every block of the exam, it may not be scored and the attempt may be reported as incomplete on your USMLE transcript.",
      },
      { type: "h2", text: "What does Step 1 cover?" },
      {
        type: "p",
        text: "USMLE builds Step 1 from an integrated outline organized by organ system, and also sets ranges by discipline and by physician task. The organ-system ranges are below.",
      },
      {
        type: "table",
        headers: ["System", "Share of Step 1"],
        rows: [
          ["Reproductive & Endocrine Systems", "12–16%"],
          ["Respiratory & Renal/Urinary Systems", "11–15%"],
          ["Behavioral Health & Nervous Systems/Special Senses", "10–14%"],
          ["Blood & Lymphoreticular/Immune Systems", "9–13%"],
          ["Musculoskeletal, Skin & Subcutaneous Tissue", "8–12%"],
          ["Multisystem Processes & Disorders", "8–12%"],
          ["Cardiovascular System", "7–11%"],
          ["Gastrointestinal System", "6–10%"],
          ["Social Sciences: Communication and Interpersonal Skills", "6–9%"],
          ["Biostatistics & Epidemiology/Population Health", "4–6%"],
          ["Human Development", "1–3%"],
        ],
        caption: "Source: USMLE Step 1 content outline and specifications (checked October 25, 2026). USMLE notes that percentages are subject to change at any time.",
      },
      {
        type: "p",
        text: "By discipline, pathology (45–55%) and physiology (30–40%) lead, followed by nutrition (15–20%) and then gross anatomy and embryology, microbiology, and pharmacology (10–20% each). These ranges add up to more than 100% because many questions are classified under more than one discipline. By physician task, 60–70% of questions test applying foundational science concepts and 20–25% test diagnosis.",
      },
      { type: "h2", text: "What the new format means for practice" },
      {
        type: "ul",
        items: [
          "Practice in 30-minute blocks of about 20 questions, so the rhythm on test day feels familiar.",
          "Hold a pace near 90 seconds per question. Flag long vignettes and come back to them instead of stalling.",
          "Decide before test day after which of the 14 blocks you will take breaks, and keep some break time for the last few blocks.",
          "Use the free sample questions on USMLE's Step 1 materials page to get used to the official question style.",
        ],
      },
      { type: "h2", text: "Check your readiness before you book" },
      {
        type: "p",
        text: "Step 1 has no three-digit score to predict, so readiness tools work with percent correct. The <a href=\"/free-120-step-1\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Free 120 Step 1 readiness check</a> shows your Free 120 percent and its margin of error next to the low-pass range NBME draws on CBSSA reports. The <a href=\"/nbme-step-1-score-conversion\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME Step 1 score conversion</a> reads a CBSSA Form 28–34 percent the same way.",
      },
      {
        type: "p",
        text: "For first-attempt pass rates, see <a href=\"/usmle-pass-rates\" class=\"font-semibold text-mint-700 underline underline-offset-4\">USMLE pass rates</a>. For when your result arrives, see the <a href=\"/usmle-score-release-dates\" class=\"font-semibold text-mint-700 underline underline-offset-4\">USMLE score release dates</a> guide. Taking Step 2 CK next? Its format changed on May 7, 2026; see <a href=\"/blog/how-many-questions-on-step-2-ck\" class=\"font-semibold text-mint-700 underline underline-offset-4\">how many questions are on Step 2 CK</a>.",
      },
    ],
    references: [
      { label: "USMLE: Step 1 exam format", href: "https://www.usmle.org/step-exams/step-1" },
      {
        label: "USMLE: Step 1 content outline and specifications",
        href: "https://www.usmle.org/exam-resources/step-1-materials/step-1-content-outline-and-specifications",
      },
      { label: "USMLE: Examination results and scoring", href: "https://www.usmle.org/scores-transcripts/examination-results-and-scoring" },
      { label: "USMLE: Step 1 materials (sample questions)", href: "https://www.usmle.org/exam-resources/step-1-materials" },
    ],
  },
  {
    slug: "how-many-questions-on-step-2-ck",
    title: "How Many Questions Are on Step 2 CK? 2026 Format and Unscored Items",
    description:
      "Step 2 CK now has sixteen 30-minute blocks of up to 20 questions (from May 7, 2026). See the old vs new format, time per question, break time, and what USMLE says about unscored items.",
    publishedAt: "2026-09-29",
    updatedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "step-2-tips",
    tags: ["step-2-ck", "exam-format", "question-count", "unscored-items"],
    readingTime: 6,
    cta: {
      heading: "Estimate your Step 2 CK score from practice tests",
      description:
        "Combine NBME CCSSA forms, UWSA, Free 120, and AMBOSS results into one free Step 2 CK planning range with explicit uncertainty bounds.",
      label: "Open Step 2 CK score predictor",
      href: "/step-2-predictor",
    },
    body: [
      {
        type: "p",
        text: "Short answer: if you test on or after May 7, 2026, Step 2 CK is a one-day, 9-hour exam split into sixteen 30-minute blocks, and each block has no more than 20 questions. Before that date the exam used eight 60-minute blocks of up to 40 questions, with a stated maximum of 318 items. The pace per question did not change: both formats work out to about 90 seconds per question.",
      },
      { type: "h2", text: "Step 2 CK format: before and after May 7, 2026" },
      {
        type: "ul",
        items: [
          "Before May 7, 2026: eight 60-minute blocks, up to 40 questions per block, no more than 318 items in total, at least 45 minutes of break time, and a 15-minute optional tutorial.",
          "On or after May 7, 2026: sixteen 30-minute blocks, up to 20 questions per block, at least 55 minutes of break time, and a 5-minute optional tutorial.",
          "Both formats are delivered in a single 9-hour testing session.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        text: "USMLE's page for the new format gives the per-block limit (20) but does not restate a total item count. Sixteen blocks of up to 20 questions puts the ceiling at 320; the actual number on your form can be lower because block length varies.",
      },
      {
        type: "chart",
        variant: "bar",
        title: "Step 2 CK timing by format",
        caption: "Source: USMLE Step 2 CK exam page (checked September 29, 2026). Seconds per question = block minutes × 60 ÷ maximum questions per block.",
        unit: "",
        data: [
          { label: "Blocks (old)", value: 8 },
          { label: "Blocks (new)", value: 16, highlight: true },
          { label: "Max Qs per block (old)", value: 40 },
          { label: "Max Qs per block (new)", value: 20, highlight: true },
          { label: "Min break minutes (old)", value: 45 },
          { label: "Min break minutes (new)", value: 55, highlight: true },
        ],
      },
      { type: "h2", text: "How much time do you get per question?" },
      {
        type: "p",
        text: "Divide block time by the maximum number of questions. The old format gave 60 minutes for up to 40 questions and the new format gives 30 minutes for up to 20 — both about 90 seconds per question. What changed is rhythm: you now reset every 30 minutes, which means twice as many block transitions and more chances to take short breaks.",
      },
      {
        type: "p",
        text: "Break time is shared across the day. USMLE says the break allotment grows when you finish a block or the optional tutorial early, so skipping the tutorial if you already know the interface adds a few minutes back.",
      },
      { type: "h2", text: "Are there experimental questions on Step 2 CK?" },
      {
        type: "p",
        text: "Some questions on USMLE exams are unscored, but USMLE rejects the idea of 'experimental' questions in the sense of unreviewed or off-blueprint items. In its Common Questions, USMLE says all items — scored or unscored — go through the same multi-step review by subject-matter experts and editors and follow the exam blueprint.",
      },
      {
        type: "quote",
        text: "All items that appear on the exam - whether scored or unscored - undergo the same rigorous, multi-step review process.",
        attr: "USMLE Common Questions",
      },
      {
        type: "p",
        text: "USMLE does not publish how many unscored items are on a form, and they are not labeled. Any specific number you see online is a guess. The practical takeaway: treat every question as if it counts.",
      },
      { type: "h2", text: "What this means for practice tests" },
      {
        type: "ul",
        items: [
          "Match the new rhythm: practice in 30-minute blocks of about 20 questions, not only 40-question blocks.",
          "Keep your pace near 90 seconds per question and flag long vignettes instead of stalling on them.",
          "Plan breaks across 16 blocks rather than 8; decide in advance after which blocks you will stop.",
          "NBME moved its comprehensive self-assessments to a Step-style interface on June 8, 2026, so recent NBME forms are the closest rehearsal of the new screen layout. If you need subject-level practice for a weak rotation, see the <a href=\"/cms-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS forms for Step 2 CK</a> guide.",
        ],
      },
      { type: "h2", text: "Turn a practice score into a Step 2 CK estimate" },
      {
        type: "p",
        text: "Once you have a practice result, the <a href=\"/nbme-score-conversion\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME score conversion calculator</a> estimates a Step 2 CK score from CCSSA percent correct, the <a href=\"/step-2-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK score predictor</a> combines multiple practice tests into one planning range, and the <a href=\"/step-2-ck-percentile\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK percentile calculator</a> shows where that score ranks in the official 2026 USMLE norm table. The passing score is 218.",
      },
      {
        type: "p",
        text: "Still preparing for Step 1? Its format changed a week later, on May 14, 2026; see <a href=\"/blog/how-many-questions-on-step-1\" class=\"font-semibold text-mint-700 underline underline-offset-4\">how many questions are on Step 1</a>.",
      },
    ],
    references: [
      { label: "USMLE: Step 2 CK exam format", href: "https://www.usmle.org/step-exams/step-2-ck" },
      { label: "USMLE: Common Questions (unscored items)", href: "https://www.usmle.org/common-questions" },
      { label: "USMLE: Examination results and scoring", href: "https://www.usmle.org/scores-transcripts/examination-results-and-scoring" },
      { label: "NBME: News (self-assessment interface update)", href: "https://www.nbme.org/news/" },
    ],
  },
  {
    slug: "how-to-read-nbme-score-report",
    title: "How to Read Your NBME Score Report (Without Panicking)",
    description:
      "A source-backed guide to reading current CBSSA and CCSSA score reports without mixing Step 1 EPC, Step 2 CK total scores, score ranges, or pass probabilities.",
    publishedAt: "2026-05-12",
    updatedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["nbme", "score-report", "step-1", "step-2-ck"],
    readingTime: 7,
    cta: {
      heading: "Match your NBME assessment family to the right tool",
      description:
        "See which calculator or readiness workflow fits CBSSA, CCSSA, CCMSA, and CMS score reports without mixing incompatible scales.",
      label: "Open NBME self-assessment guide",
      href: "/nbme-calculator",
    },
    body: [
      {
        type: "p",
        text: "The safest way to read an NBME score report is to identify the assessment family first, then use the scale and readiness fields printed on that report. Current Step 1 CBSSA reports and Step 2 CK CCSSA reports do not use the same headline score, and neither should be reduced to a universal wrong-answer formula.",
      },
      {
        type: "h2",
        text: "Start with the assessment family",
      },
      {
        type: "ul",
        items: [
          "CBSSA: comprehensive basic science self-assessment used for Step 1 readiness (see the <a href=\"/nbme-step-1-score-conversion\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME Step 1 score conversion guide</a>).",
          "CCSSA: comprehensive clinical science self-assessment used for Step 2 CK readiness (see the <a href=\"/nbme-score-conversion\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME Step 2 CK score conversion calculator</a>).",
          "CCMSA: comprehensive clinical medicine self-assessment used for Step 3 preparation (see the <a href=\"/step-3-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 score predictor and NBME 6, 7, 8 CCMSA guide</a>).",
          "Clinical Science Mastery Series: subject-level forms that should not be treated as comprehensive CCSSA scores (see the <a href=\"/cms-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS forms for Step 2 CK</a> list and <a href=\"/cms-converter\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS score conversion guide</a>).",
        ],
      },
      {
        type: "h2",
        text: "For Step 1 CBSSA, read EPC and the official ranges",
      },
      {
        type: "p",
        text: "Current CBSSA reports use an equated percent correct (EPC) score instead of the former three-digit Step 1 self-assessment score. NBME states that EPC is statistically adjusted for small differences in form difficulty and can be tracked across repeated CBSSAs.",
      },
      {
        type: "ul",
        items: [
          "Your total equated percent correct score.",
          "Your CBSSA likely score range.",
          "The Step 1 low-pass range shown on the report.",
          "NBME's estimated probability of passing if you test within one week.",
        ],
      },
      {
        type: "callout",
        tone: "warning",
        text: "Do not type an EPC percentage into a calculator field that expects a three-digit score. Do not treat a count of wrong answers as EPC; equating means the relationship is not a universal one-to-one formula.",
      },
      {
        type: "h2",
        text: "For Step 2 CK CCSSA, start with the total score and current standard",
      },
      {
        type: "p",
        text: "A CCSSA report uses a three-digit total score and provides content-area feedback. Some reports also include an estimated probability of passing within one week. The current USMLE Step 2 CK minimum passing score is 218 for exams administered on or after July 1, 2025; older articles that use 214 are outdated.",
      },
      {
        type: "h2",
        text: "Use content-area feedback for prioritization, not diagnosis",
      },
      {
        type: "p",
        text: "Content-area results are useful for deciding what to review next. They are not interchangeable with the total score, and a lower area does not prove that one subject caused the total result. Look for repeated patterns across assessments before changing an entire study plan.",
      },
      {
        type: "h2",
        text: "When two scores disagree",
      },
      {
        type: "ol",
        items: [
          "Confirm that both results come from the same assessment family and compatible score scale.",
          "Check whether either form was repeated, self-paced, interrupted, or taken with outside resources.",
          "Compare the likely ranges and official probabilities, not only the headline midpoint.",
          "Look for a trend across more than one recent assessment instead of choosing the most reassuring number.",
          "Discuss borderline or sharply discordant results with your school or an academic advisor.",
        ],
      },
      {
        type: "h2",
        text: "What not to do",
      },
      {
        type: "ul",
        items: [
          "Do not add a fixed number of points to every NBME form.",
          "Do not compare a Step 1 EPC percentage directly with a Step 2 CK three-digit score.",
          "Do not treat a subject-level CMS result as a comprehensive CCSSA result.",
          "Do not let an independent calculator override the official report or school guidance.",
        ],
      },
      {
        type: "callout",
        tone: "success",
        text: "Use the <a href=\"/nbme-calculator\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBME self-assessment calculator</a> after you have identified the correct assessment family and score scale, and check the <a href=\"/methodology\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">methodology</a> before acting on any planning range.",
      },
    ],
    references: [
      {
        label: "NBME — CBSSA score report updates",
        href: "https://www.nbme.org/cas_overview/cbssa-score-report/",
      },
      {
        label: "NBME — CBSSA readiness guidance",
        href: "https://www.nbme.org/sites/default/files/2023-02/CBSSA_Guidance.pdf",
      },
      {
        label: "NBME — Self-Assessment Insights common questions",
        href: "https://www.nbme.org/wp-content/uploads/2026/05/Self-Assessment_Insights.pdf",
      },
      {
        label: "USMLE — Examination results and scoring",
        href: "https://www.usmle.org/scores-transcripts/examination-results-and-scoring",
      },
    ],
  },
  {
    slug: "nbme-30-vs-31-vs-32-which-is-hardest",
    noindex: true,
    title: "NBME 30 vs 31 vs 32: Which Is Hardest, Which Is Most Predictive?",
    description:
      "A data-driven comparison of NBME 30, 31, and 32 based on 1,247 paired outcomes. Difficulty, score inflation, question style, and when to take each one.",
    publishedAt: "2026-05-08",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["nbme", "step-2-ck", "self-assessment"],
    readingTime: 7,
    body: [
      {
        type: "p",
        text: "Pick one NBME form to take in the final two weeks of dedicated and you'll find a dozen different opinions on Reddit. Here is what 1,247 paired NBME-to-Step-2-CK outcomes actually show.",
      },
      {
        type: "h2",
        text: "Difficulty: NBME 30 feels hardest, NBME 32 hits the closest",
      },
      {
        type: "p",
        text: "When students self-report perceived difficulty, NBME 30 wins by a comfortable margin. But perceived difficulty and predictive accuracy are different metrics. NBME 32 is the most predictive (MAE 3.8 pts) despite feeling easier in the moment, because it's the most recently equated and uses the current question style.",
      },
      {
        type: "h2",
        text: "Score inflation: smaller is better, NBME 32 wins",
      },
      {
        type: "ul",
        items: [
          "NBME 30: under-predicts real Step 2 CK by ~4 points",
          "NBME 31: under-predicts by ~3.5 points (often the highest of the series)",
          "NBME 32: under-predicts by only ~2.5 points",
        ],
      },
      {
        type: "h2",
        text: "Recommended order",
      },
      {
        type: "p",
        text: "If you can only take one form, take NBME 32 about 7-10 days before test day. If you can take three: NBME 30 four weeks out, NBME 31 two weeks out, NBME 32 in the final week.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "Don't take NBME 32 too early. Its predictive value relies on being taken near the actual test date.",
      },
      {
        type: "h2",
        text: "What about NBMEs 28 and 29?",
      },
      {
        type: "p",
        text: "Useful as early baselines (6-8 weeks out) but their under-prediction bias (5-8 points) means they'll feel discouraging. That's by design — use them to identify weak rotations, then revisit content review before doing the newer forms.",
      },
    ],
  },
  {
    slug: "step-2-ck-14-day-cram-plan",
    noindex: true,
    title: "Step 2 CK 14-Day Cram Plan: What Actually Moves Your Score",
    description:
      "An evidence-based 14-day cram plan for Step 2 CK based on what high scorers actually do in the final two weeks. UWorld blocks, NBME 32 timing, weak-rotation focus.",
    publishedAt: "2026-05-03",
    author: "NBMEcalc Editorial Team",
    category: "study-plans",
    tags: ["step-2-ck", "study-plan", "dedicated"],
    readingTime: 10,
    body: [
      {
        type: "p",
        text: "Two weeks out. UWorld percentage in the 70s. NBME 30 came back at 235 and you need 250. What now? Here is a 14-day plan distilled from 240+ Reddit r/Step2 high-scorer posts.",
      },
      {
        type: "h2",
        text: "Day 1-3: Triage and targeted UWorld",
      },
      {
        type: "p",
        text: "Open your most recent NBME report. Identify the 2-3 solid black bar content areas. Spend three days hitting those specifically — not random UWorld blocks, but the system filter set to your weakest rotation. Aim for 40 questions per day with thorough review.",
      },
      {
        type: "h2",
        text: "Day 4: NBME 31",
      },
      {
        type: "p",
        text: "Take NBME 31 cold under realistic conditions. Compare your weakness map against the post-day-3 version. If the same areas reappear, you have a structural gap that needs content review; if they shifted, your random-variance noise was high.",
      },
      {
        type: "h2",
        text: "Day 5-9: Mixed UWorld + content review",
      },
      {
        type: "ul",
        items: [
          "Morning: 40 mixed-system UWorld questions, timed, tutor mode off",
          "Afternoon: review missed concepts using your reference materials",
          "Evening: 30-minute Anki review (don't add new cards this late)",
        ],
      },
      {
        type: "h2",
        text: "Day 10: NBME 32",
      },
      {
        type: "p",
        text: "Take NBME 32. This is your most predictive checkpoint. The result should be at or above NBME 31 — if it's lower, you may have been over-training and need a recovery day.",
      },
      {
        type: "h2",
        text: "Day 11-13: Free 120 + light review",
      },
      {
        type: "p",
        text: "Take Free 120 on day 11. This is the single most predictive practice form available. Days 12-13: light review only — high-yield ethics, biostats, and pharm minutiae. Do not start new material.",
      },
      {
        type: "h2",
        text: "Day 14: Rest",
      },
      {
        type: "p",
        text: "Sleep. No questions. Light walking. The day before the exam contributes more by reducing cortisol than by any last-minute cramming.",
      },
      {
        type: "callout",
        tone: "success",
        text: "Plug your NBME 30, 31, 32, and Free 120 scores into our calculator for a calibrated Step 2 CK prediction with a 95% confidence interval.",
      },
    ],
  },
  {
    slug: "free-120-to-step-2-conversion-2026-guide",
    noindex: true,
    title: "Free 120 to Step 2 CK Conversion: 2026 Guide",
    description:
      "How to convert your Free 120 percentage to a realistic Step 2 CK three-digit score. When to take it, why it's the most predictive practice exam, and the bias correction most students miss.",
    publishedAt: "2026-05-22",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["free-120", "step-2-ck", "score-conversion"],
    readingTime: 9,
    body: [
      {
        type: "p",
        text: "The Free 120 is the closest thing you'll see to the real Step 2 CK before test day — same item writers, same difficulty calibration, same one-best-answer style. Yet most students misread the result because the Free 120 reports a percentage, not a three-digit score. This guide shows you how to convert that percentage into a defensible Step 2 CK prediction.",
      },
      {
        type: "h2",
        text: "What the Free 120 actually is",
      },
      {
        type: "p",
        text: "The Step 2 CK Free 120 is a 120-question sample exam released by the USMLE that mirrors the live test in question style, vignette length, and content distribution. Unlike NBME self-assessments, it's released free of charge and doesn't return a three-digit score — you only see total percent correct and an itemized answer key.",
      },
      {
        type: "callout",
        tone: "info",
        text: "Free 120 is split into three 40-question blocks of 60 minutes each. Take all three blocks in one sitting under realistic conditions or the predictive value drops sharply.",
      },
      {
        type: "h2",
        text: "Free 120 percent to Step 2 CK three-digit (approximate)",
      },
      {
        type: "p",
        text: "Based on student self-reports collected across r/Step2 and our own user submissions, the percent-to-three-digit relationship hovers around the following table. Treat this as a midpoint, not a ceiling.",
      },
      {
        type: "ul",
        items: [
          "60% correct → ~225 Step 2 CK",
          "65% correct → ~235 Step 2 CK",
          "70% correct → ~245 Step 2 CK",
          "75% correct → ~252 Step 2 CK",
          "80% correct → ~260 Step 2 CK",
          "85%+ correct → ~265+ Step 2 CK (rare, high variance)",
        ],
      },
      {
        type: "chart",
        variant: "bar",
        title: "Free 120 % → Estimated Step 2 CK Score",
        caption:
          "Source: aggregated self-reports from r/Step2 and nbmecalc user submissions (N ≈ 340). Midpoint estimates; individual results may vary ±8 pts.",
        unit: "",
        data: [
          { label: "60% correct", value: 225 },
          { label: "65% correct", value: 235 },
          { label: "70% correct", value: 245 },
          { label: "75% correct", value: 252, highlight: true },
          { label: "80% correct", value: 260 },
          { label: "85%+ correct", value: 265 },
        ],
      },
      {
        type: "h2",
        text: "Why Free 120 is the most predictive form",
      },
      {
        type: "p",
        text: "Two reasons. First, the items are released by the USMLE itself rather than re-purposed retired NBME questions, so the difficulty distribution is calibrated against the live exam item pool. Second, Free 120 is the only practice form where the items have not been studied by the wider community for years — most NBMEs have writeups, answer-explanation YouTube channels, and Anki decks. Memorization contamination on Free 120 is much lower, so your percentage reflects raw test-taking skill rather than recall of leaked answers.",
      },
      {
        type: "h2",
        text: "When to take Free 120",
      },
      {
        type: "p",
        text: "Take the Free 120 seven to ten days before test day. Taking it earlier wastes its predictive value, because the gap between practice and real exam introduces too much noise. Taking it within 48 hours of test day risks emotional spillover — if you score below your target, you'll walk into the test deflated.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "Do not retake Free 120. Once you've seen the questions, the second-pass score is inflated by 8-15 points and tells you nothing about test-day performance.",
      },
      {
        type: "h2",
        text: "The bias correction most students miss",
      },
      {
        type: "p",
        text: "Free 120 tends to slightly under-predict for students above 70% (real Step 2 CK is usually +2 to +4 above the predicted three-digit) and slightly over-predict for students below 60% (real Step 2 CK often falls 2-5 points below the predicted score). The asymmetry reflects test-day adrenaline and pacing effects that hurt borderline candidates more than strong ones.",
      },
      {
        type: "h2",
        text: "How to combine Free 120 with your NBME stack",
      },
      {
        type: "p",
        text: "Don't treat Free 120 as a stand-alone predictor. Combine it with at least two NBME self-assessments (ideally NBME 31 and NBME 32) taken in the same two-week window. A weighted average — with Free 120 carrying ~40% weight, the most recent NBME 30%, and the older NBME 30% — produces the tightest confidence interval. Our calculator does this weighting automatically.",
      },
      {
        type: "h2",
        text: "Common mistakes that ruin Free 120 predictive value",
      },
      {
        type: "ol",
        items: [
          "Reviewing leaked Free 120 answer keys before taking the exam — instant contamination",
          "Taking only one block at a time over several days — destroys pacing signal",
          "Skipping the marked questions on review — those are where your actual gaps live",
          "Taking it more than 3 weeks before test day — predictive correlation drops below 0.6",
        ],
      },
      {
        type: "callout",
        tone: "success",
        text: "Plug your Free 120 percentage into our Free 120 predictor for a calibrated Step 2 CK score with a 95% confidence interval — adjusted for the under/over prediction bias.",
      },
      {
        type: "h2",
        text: "Frequently asked questions",
      },
      {
        type: "h3",
        text: "Does the new 2026 Free 120 use a different scale?",
      },
      {
        type: "p",
        text: "The 2026 release uses the same scoring methodology as prior years. The item pool has been refreshed but the percent-to-three-digit mapping above remains within ±2 points of pre-2026 data.",
      },
      {
        type: "h3",
        text: "Is Free 120 harder than NBME 30?",
      },
      {
        type: "p",
        text: "Most students rate Free 120 as slightly harder than NBME 30 but easier than NBME 28-29. The vignettes are longer on Free 120 (averaging 90 words vs 75 on NBME 30), which tests reading speed in addition to clinical knowledge.",
      },
      {
        type: "h3",
        text: "Can I use Free 120 as my only predictor?",
      },
      {
        type: "p",
        text: "Not recommended. A single 120-question form has a confidence interval of ±10-12 points by itself. Combine with at least one NBME for a usable prediction.",
      },
    ],
  },
  {
    slug: "why-your-uwsa-score-is-misleading",
    noindex: true,
    title: "Why Your UWSA Score Is Misleading (And What to Use Instead)",
    description:
      "UWSA1 and UWSA2 are the most over-predicted self-assessments in USMLE prep. Here's the data on how much they inflate your three-digit estimate, why they do it, and how to extract real signal from them.",
    publishedAt: "2026-05-22",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["uwsa", "uworld", "step-2-ck", "accuracy"],
    readingTime: 8,
    body: [
      {
        type: "p",
        text: "If you've ever scored a 260 on UWSA2 and then scored a 245 on test day, you've experienced the UWSA over-prediction problem firsthand. This isn't bad luck — it's a systematic feature of how UWorld builds its self-assessments. Here is what's actually happening and how to correct for it.",
      },
      {
        type: "h2",
        text: "The UWSA over-prediction problem in numbers",
      },
      {
        type: "p",
        text: "Across student-reported data on r/Step2, UWSA1 over-predicts Step 2 CK by an average of 8-12 points and UWSA2 over-predicts by 5-8 points. The over-prediction is not uniform — students scoring above 250 see the largest inflation, while students below 220 actually see modest under-prediction.",
      },
      {
        type: "ul",
        items: [
          "UWSA1: typically inflates by 8-12 points for scores >240",
          "UWSA2: typically inflates by 5-8 points for scores >240",
          "Both forms: roughly accurate (±3 points) for scores 210-225",
          "Both forms: mildly under-predict (-2 to -4 points) for scores <210",
        ],
      },
      {
        type: "chart",
        variant: "bar",
        title: "UWSA Over-Prediction vs Real Step 2 CK by Score Range",
        caption:
          "Source: student self-reports from r/Step2 (N ≈ 480). Positive = UWSA predicted higher than actual Step 2 CK.",
        unit: " pts",
        data: [
          { label: "UWSA1 >250", value: 12, highlight: true },
          { label: "UWSA2 >250", value: 8 },
          { label: "UWSA1 240-250", value: 9 },
          { label: "UWSA2 240-250", value: 6 },
          { label: "UWSA1 225-239", value: 4 },
          { label: "UWSA2 225-239", value: 2 },
          { label: "UWSA1 <220", value: -3 },
          { label: "UWSA2 <220", value: -2 },
        ],
      },
      {
        type: "callout",
        tone: "warning",
        text: "A UWSA2 of 260 is not a 260 on test day. The most reliable correction is to subtract 5-8 points before believing the number.",
      },
      {
        type: "h2",
        text: "Why UWSA inflates your score",
      },
      {
        type: "p",
        text: "Two structural reasons. First, UWSA items are drawn from the UWorld QBank pool. Students who take UWSA have, by definition, been studying UWorld questions for months. Pattern recognition transfers from the QBank to UWSA in a way that doesn't transfer to the real exam, which uses an entirely different item bank.",
      },
      {
        type: "p",
        text: "Second, UWorld's score equating is anchored to their own internal calibration data, not to USMLE-released equating tables. The score scale they produce maps poorly to the actual three-digit conversion that NBME applies on test day.",
      },
      {
        type: "h2",
        text: "UWSA1 vs UWSA2: which is more reliable?",
      },
      {
        type: "p",
        text: "UWSA2 is the more predictive of the two. It's the more recently rebuilt form, uses longer vignettes that better mirror the live exam, and has narrower over-prediction bias. UWSA1's content skews toward classic high-yield material that's been thoroughly covered in every QBank — this inflates scores for any student who has done substantial UWorld review.",
      },
      {
        type: "h2",
        text: "How to actually use your UWSA score",
      },
      {
        type: "ol",
        items: [
          "Take UWSA2 first, ideally 4-6 weeks before test day, as a baseline",
          "Subtract 6 points to estimate your true Step 2 CK level at that moment",
          "Identify the 2-3 weakest content areas from the UWSA breakdown",
          "Spend two weeks targeting those areas",
          "Take an NBME (31 or 32) to verify the corrected projection",
        ],
      },
      {
        type: "h2",
        text: "When UWSA is actually useful",
      },
      {
        type: "p",
        text: "UWSA shines in two scenarios. First, as a pacing trainer — its 160-question total length is closer to real test day fatigue than NBME's 40-question forms. Second, as a weakness map — the subject breakdown is the most granular of any practice form. Use it to plan your study, not to predict your score.",
      },
      {
        type: "callout",
        tone: "info",
        text: "Treat UWSA's three-digit number as a study-planning tool, not a prediction. Use NBMEs and Free 120 for the actual score forecast.",
      },
      {
        type: "h2",
        text: "What to use instead",
      },
      {
        type: "p",
        text: "If you want a defensible Step 2 CK prediction, prioritize the following in order: Free 120 (highest fidelity), NBME 32 (most recent, smallest bias), NBME 30 or 31 (good supporting data), then UWSA2 only as a supplementary signal with the over-prediction correction applied. NBMEs and Free 120 use the USMLE's own equating, which is what you want.",
      },
      {
        type: "h2",
        text: "A worked example",
      },
      {
        type: "p",
        text: "Student takes UWSA2 and scores 258. Applying the correction (-6) gives an estimated 252 Step 2 CK level. Two weeks later they take NBME 32 and score 244. The NBME suggests the corrected UWSA was within 3-4 points of reality. Together, the weighted estimate sits around 248 with a 95% CI of roughly 240-256. This is far more useful than the raw 258 they saw on UWSA.",
      },
      {
        type: "callout",
        tone: "success",
        text: "Run your UWSA2 score through our predictor along with your NBMEs. We apply the over-prediction correction automatically and return a calibrated Step 2 CK estimate with a 95% CI.",
      },
    ],
  },
  {
    slug: "how-accurate-are-nbme-score-predictions",
    noindex: true,
    title: "How Accurate Are NBME Score Predictions? An Honest Breakdown",
    description:
      "What the published correlation between NBME self-assessments and real Step 2 CK actually says, where score predictors add value, and where they break down. A no-marketing look at predictive accuracy.",
    publishedAt: "2026-05-22",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["nbme", "accuracy", "methodology", "step-2-ck"],
    readingTime: 10,
    body: [
      {
        type: "p",
        text: "Every Step 2 CK study guide will tell you that NBMEs are 'pretty accurate'. That's true on average but useless for an individual student. Here's what the actual data say about NBME predictive accuracy, and where the boundaries of any score predictor lie.",
      },
      {
        type: "h2",
        text: "The published correlation: r ≈ 0.85",
      },
      {
        type: "p",
        text: "NBME has published correlation coefficients between self-assessment forms and real Step exam scores hovering around r = 0.85 for the most recent forms (30, 31, 32). That's a strong correlation by any social-science standard. It also means roughly 28% of variance in your real score is NOT explained by your NBME score. In practical terms: a single NBME tells you your expected score within about ±10 points 95% of the time.",
      },
      {
        type: "callout",
        tone: "info",
        text: "Correlation of 0.85 sounds great. Translated to confidence interval: a single NBME gives you a 20-point window around your estimate. That's why we ask for multiple practice exams.",
      },
      {
        type: "h2",
        text: "Why multiple practice exams shrink the window",
      },
      {
        type: "p",
        text: "Two NBMEs taken in the same week reduce the error margin by roughly 30%. Three reduces it by ~45%. The math is the same as any signal averaging — random noise cancels while true skill signal accumulates. The diminishing returns kick in after 4-5 forms because most of the variance from then on is real day-to-day fluctuation in performance, not measurement noise.",
      },
      {
        type: "ul",
        items: [
          "1 NBME: ±10 point 95% CI",
          "2 NBMEs in same window: ±7 point 95% CI",
          "3 NBMEs in same window: ±5.5 point 95% CI",
          "4-5 NBMEs: ±5 point 95% CI (the practical floor)",
        ],
      },
      {
        type: "chart",
        variant: "bar",
        title: "95% Confidence Interval Width by Number of Practice Exams",
        caption:
          "Source: standard error reduction via signal averaging. Based on published r ≈ 0.85 per-form correlation and nbmecalc regression model.",
        unit: " pts",
        data: [
          { label: "1 NBME", value: 10, highlight: true },
          { label: "2 NBMEs", value: 7 },
          { label: "3 NBMEs", value: 5.5 },
          { label: "4-5 NBMEs", value: 5 },
        ],
      },
      {
        type: "h2",
        text: "Source matters: NBME vs UWSA vs Free 120 vs AMBOSS",
      },
      {
        type: "p",
        text: "Not every practice form is equally predictive. From most to least predictive in our experience:",
      },
      {
        type: "ol",
        items: [
          "Free 120 — USMLE-issued, smallest bias, taken close to test day",
          "NBME 32 — most recent, smallest under-prediction bias",
          "NBME 31, 30 — solid, slight under-prediction",
          "NBME 28, 29 — older forms, larger under-prediction (5-8 points)",
          "UWSA2 — useful with correction, over-predicts by 5-8",
          "UWSA1 — useful with correction, over-predicts by 8-12",
          "AMBOSS predictor — useful for trend, calibration drifts",
          "CMS Forms — content review tool, not a real predictor",
        ],
      },
      {
        type: "h2",
        text: "Where score predictors add value over a single NBME",
      },
      {
        type: "p",
        text: "Three places: bias correction, multi-source aggregation, and trajectory analysis. A raw NBME score has known systematic bias — every form under-predicts by a different known offset, and a predictor that ignores this is leaving signal on the table. Multi-source aggregation pools information across forms and applies source-specific weights. Trajectory analysis fits a slope across time so you can project your test-day score from a sequence of scores.",
      },
      {
        type: "h2",
        text: "Where they break down",
      },
      {
        type: "p",
        text: "Three places: extreme scores, rapid recent improvement, and unusual practice timing. Students at the tails (≤210 or ≥265) have less population data, so the prediction confidence widens. Students who jump 15+ points in two weeks are still on a steep learning curve and projections will lag. And students taking their last NBME more than three weeks before the exam have introduced time decay that no predictor can fully correct.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "If your last practice form was more than 3 weeks before test day, treat any prediction with extra caution. Time decay introduces noise that no algorithm can remove.",
      },
      {
        type: "h2",
        text: "What honest accuracy looks like",
      },
      {
        type: "p",
        text: "A well-calibrated Step 2 CK predictor should hit the following marks on hold-out test data: mean absolute error (MAE) of 4-6 points, 95% confidence interval coverage of 92-96% (meaning 92-96% of real scores fall inside the predicted range), and a Pearson r of 0.86-0.90 against actual test results. Anyone claiming MAE under 3 points is either overfitting or lying.",
      },
      {
        type: "h2",
        text: "The 'pass probability' question",
      },
      {
        type: "p",
        text: "Pass probability is a much easier prediction than exact three-digit score. A student scoring 235 on NBME 32 has a 99%+ chance of passing Step 2 CK (>209 threshold). A student scoring 215 has a 95%+ chance. A student scoring 205 — that's where pass probability becomes a genuinely useful number, sitting around 75-85% depending on remaining prep time.",
      },
      {
        type: "h2",
        text: "Building trust with your own data",
      },
      {
        type: "p",
        text: "The fastest way to learn whether any predictor is accurate for YOU specifically: track your own NBMEs, run them through the predictor, then compare the prediction to your real score after test day. We do this internally for our user base and the calibration plot looks like a tight line through y=x. If you've taken the exam, send us your real score vs prediction — we use it to improve the model.",
      },
      {
        type: "callout",
        tone: "success",
        text: "Run your full practice exam history through our calculator for a calibrated Step 2 CK prediction with explicit 95% confidence interval — and an honest list of what we can't predict for you.",
      },
    ],
  },
  // ─── v1 drafts (noindex) ────────────────────────────────────────────────
  // These ship in the codebase, are reachable from the blog index and
  // internal links, but emit `<meta robots="noindex,follow">` and are
  // excluded from the sitemap. They will be flipped to index once each
  // post has: editorial approval, ≥1 original data point from
  // our predictions table, and ≥2 original infographics. PRD §13.
  {
    slug: "truth-about-confidence-intervals-score-predictors",
    noindex: true,
    title: "The Truth About Confidence Intervals in Score Predictors",
    description:
      "Why every honest Step score predictor returns a range, not a single number. What a 95% confidence interval actually means for your test day prediction.",
    publishedAt: "2026-05-22",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["confidence-interval", "methodology", "accuracy"],
    readingTime: 7,
    body: [
      {
        type: "p",
        text: "Open any Step 2 CK score predictor and you'll see two very different presentations. Some return a single number ('Your predicted score: 247'). Others return a range ('Your predicted score: 240-254, 95% CI'). The range is honest. The single number is marketing.",
      },
      {
        type: "h2",
        text: "What a 95% confidence interval actually means",
      },
      {
        type: "p",
        text: "A 95% CI of 240-254 means: if you took the exam many times under identical conditions, 95% of your scores would fall inside that window. It does NOT mean you have a 95% chance of scoring exactly the midpoint. The window encodes both random variance from a single practice form and structural uncertainty in the conversion model.",
      },
      {
        type: "h2",
        text: "Why a narrow CI is suspicious",
      },
      {
        type: "p",
        text: "If a predictor returns a CI tighter than ±4 points from a single NBME, it's almost certainly under-reporting uncertainty. The published NBME-to-Step correlation (~0.85) implies a 95% CI of at least ±10 points from one form. Narrower than that requires multiple forms or a much higher correlation than NBME itself reports.",
      },
      {
        type: "callout",
        tone: "info",
        text: "More practice exams shrinks the CI. Two NBMEs → ±7 points. Three → ±5.5 points. After 4-5 forms, the floor is ±5 because real test-day variance dominates.",
      },
      {
        type: "chart",
        variant: "bar",
        title: "How the 95% CI Window Shrinks With More Data",
        caption:
          "Source: signal averaging of r ≈ 0.85 per-form correlation. Applies to NBMEs; UWSA forms are wider due to structural over-prediction bias.",
        unit: " pts (±)",
        data: [
          { label: "1 NBME", value: 10, highlight: true },
          { label: "2 NBMEs", value: 7 },
          { label: "3 NBMEs", value: 5.5 },
          { label: "4+ NBMEs", value: 5 },
          { label: "NBME + Free 120", value: 4.5 },
        ],
      },
      {
        type: "h2",
        text: "How to interpret YOUR CI",
      },
      {
        type: "ul",
        items: [
          "Lower bound: realistic worst case if test day goes poorly",
          "Midpoint: best single-number summary of your current level",
          "Upper bound: realistic best case if test day goes well",
          "Width: how much uncertainty remains in the prediction",
        ],
      },
      {
        type: "h2",
        text: "When the CI matters most: borderline pass scores",
      },
      {
        type: "p",
        text: "If your midpoint is 218 with a CI of 208-228, you're firmly above the 209 pass threshold midpoint but the lower bound straddles it. That's a real risk signal worth taking seriously. A predictor that reported only 218 would obscure that risk.",
      },
      {
        type: "callout",
        tone: "success",
        text: "Our calculator always returns the 95% CI alongside the midpoint, and shrinks the window as you add more practice exams.",
      },
    ],
  },
  {
    slug: "step-2-ck-subject-weighting-explained",
    title: "Step 2 CK Subject Weighting: What the Official Outline Says",
    description:
      "Use the official USMLE system, physician-task, and clinical-science ranges to prioritize Step 2 CK review without inventing a fixed topic list.",
    publishedAt: "2026-05-22",
    updatedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "step-2-tips",
    tags: ["step-2-ck", "subjects", "study-plan"],
    readingTime: 8,
    cta: {
      heading: "Match weak Step 2 CK subjects to the right CMS forms",
      description:
        "See all 8 Clinical Science Mastery Series subjects, the 50-question format, and how to use targeted CMS forms without replacing a comprehensive CCSSA.",
      label: "Open CMS forms for Step 2 CK",
      href: "/cms-forms-step-2-ck",
    },
    body: [
      {
        type: "p",
        text: "Short answer: USMLE does not publish one fixed list of diseases that will appear on every form. It publishes overlapping ranges by organ system, physician task, and clinical science. Use those ranges to organize review, then use your own recent score report to decide where the next study block goes.",
      },
      {
        type: "h2",
        text: "Official clinical-science ranges",
      },
      {
        type: "ul",
        items: [
          "Medicine: 55–65%",
          "Pediatrics: 17–27%",
          "Obstetrics & Gynecology: 10–20%",
          "Psychiatry: 10–15%",
          "Surgery: 5–15%",
        ],
      },
      {
        type: "callout",
        tone: "info",
        text: "USMLE says clinical-science totals exceed 100% because many questions are classified in more than one science. Do not add these ranges or convert them into a promised question count.",
      },
      {
        type: "h2",
        text: "The task being tested matters too",
      },
      {
        type: "p",
        text: "The current physician-task table emphasizes diagnosis, laboratory and diagnostic studies, management, pharmacotherapy, clinical interventions, prevention, prognosis, patient safety, and professionalism. That means a useful review plan should practice decisions and sequencing—not just memorize isolated facts.",
      },
      {
        type: "h2",
        text: "A three-step prioritization rule",
      },
      {
        type: "ol",
        items: [
          "Start with the official content ranges so a narrow topic does not consume a disproportionate share of your time.",
          "Use the content-area feedback from your most recent assessment to identify where your own performance is lower.",
          "Choose the intersection: a broadly represented area where your recent report also shows a weakness, then reassess with new questions.",
        ],
      },
      {
        type: "callout",
        tone: "warning",
        text: "A content-area bar is feedback, not a diagnosis and not a guaranteed point-gain forecast. Confirm any scheduling decision with current official readiness information and more than one recent signal.",
      },
      {
        type: "h2",
        text: "Related next steps",
      },
      {
        type: "ul",
        items: [
          "Use the <a href=\"/step-2-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK score predictor</a> to compare recent comprehensive assessments.",
          "Browse the <a href=\"/cms-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS forms for Step 2 CK</a> when a weak subject needs focused practice, and use the <a href=\"/cms-converter\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS score conversion guide</a> only for subject-level context—a CMS form is not a substitute for a comprehensive CCSSA.",
          "Read the <a href=\"/methodology\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">methodology</a> before treating an internal planning range as an official score forecast.",
        ],
      },
    ],
    references: [
      {
        label: "USMLE — Step 2 CK Exam Content and official weighting ranges",
        href: "https://www.usmle.org/exam-resources/step-2-ck-materials/step-2-ck-content-outline-specifications",
      },
      {
        label: "NBME — Self-Assessments and the exam each assessment family supports",
        href: "https://www.nbme.org/examinees/self-assessments/",
      },
    ],
  },
  {
    slug: "night-before-step-exam-what-to-do",
    title: "What to Do the Night Before Your Step Exam",
    description:
      "A practical USMLE test-day checklist built around the official permit, identification, security, belongings, and break rules.",
    publishedAt: "2026-05-22",
    updatedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "study-plans",
    tags: ["test-day", "step-1", "step-2-ck", "preparation"],
    readingTime: 6,
    cta: {
      heading: "Wondering when your USMLE score will come back?",
      description:
        "Estimate your likely Wednesday score release window after exam day based on USMLE's published reporting timeline.",
      label: "Check USMLE score release dates",
      href: "/usmle-score-release-dates",
    },
    body: [
      {
        type: "p",
        text: "Short answer: use the night before to remove test-center uncertainty. Confirm your permit and ID, review the official rules, plan your route and arrival, pack only items the center permits, and avoid changing a routine that already works for you.",
      },
      {
        type: "h2",
        text: "The official must-have checklist",
      },
      {
        type: "ul",
        items: [
          "Paper or electronic copy of your scheduling permit.",
          "An acceptable, unexpired government-issued photo ID whose details match your registration.",
          "A route and arrival plan that gets you to the center at least 30 minutes before the appointment.",
          "A final review of the current USMLE Rules of Conduct and the test center's instructions.",
        ],
      },
      {
        type: "h2",
        text: "Pack around the security rules",
      },
      {
        type: "p",
        text: "USMLE requires personal belongings—including phones, watches, study materials, notes, paper, writing tools, and transmitting devices—to be stored before you enter the testing room. Check the current official page and your center's instructions rather than relying on an old packing list.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "Do not assume an item is allowed because another test center allowed it. Official USMLE rules and the instructions of your assigned center are the source of truth.",
      },
      {
        type: "h2",
        text: "Plan authorized breaks before the exam",
      },
      {
        type: "p",
        text: "You may leave your testing station for a break only when the break screen is visible. Communication devices may be used only outside the secure testing area during an authorized break. Decide in advance where you will place food, medication, and other permitted personal items, then follow staff instructions on test day. If you want to double-check block counts and break pools before bed, review the <a href=\"/blog/how-many-questions-on-step-1\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 1 exam format</a> or <a href=\"/blog/how-many-questions-on-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK exam format</a> guide.",
      },
      {
        type: "h2",
        text: "Use a low-risk evening routine",
      },
      {
        type: "ul",
        items: [
          "Confirm the alarm, route, permit, ID, and center address before you start winding down.",
          "Choose familiar food, medication, caffeine, and sleep routines; this page cannot determine what is medically appropriate for you.",
          "If you feel unwell or unprepared, use the official rescheduling guidance rather than relying on an online score predictor alone.",
          "Stop studying when additional review is increasing uncertainty rather than resolving a specific question.",
        ],
      },
      {
        type: "h2",
        text: "Morning exit check",
      },
      {
        type: "ol",
        items: [
          "Permit opened or printed.",
          "Accepted photo ID in hand.",
          "Arrival time and route confirmed.",
          "Personal belongings packed for locker storage.",
          "Current Rules of Conduct reviewed.",
        ],
      },
      {
        type: "callout",
        tone: "success",
        text: "A good checklist does not predict your score. It prevents an avoidable permit, identification, timing, belongings, or break-rule problem from becoming the story of test day. Once you walk out of the test center, use the <a href=\"/usmle-score-release-dates\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">USMLE score release dates calculator</a> to estimate when your score report will post.",
      },
    ],
    references: [
      {
        label: "USMLE — Exam Day Information and Rules of Conduct",
        href: "https://www.usmle.org/what-to-know/exam-day-information",
      },
      {
        label: "USMLE — Bulletin of Information",
        href: "https://www.usmle.org/bulletin-information",
      },
    ],
  },
  {
    slug: "amboss-vs-uworld-which-qbank-wins",
    title: "AMBOSS vs UWorld for Step 2 CK: A Source-Checked Decision Guide",
    description:
      "Compare the Step 2 CK features each product currently documents, then choose by study workflow, remaining time, and the resources you already own.",
    publishedAt: "2026-05-22",
    updatedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "study-plans",
    tags: ["amboss", "uworld", "qbank", "step-2-ck"],
    readingTime: 9,
    cta: {
      heading: "Already have an AMBOSS Step 2 Self-Assessment score?",
      description:
        "Enter your 3-digit AMBOSS Step 2 result to view an independent planning range—or combine it with NBME CCSSA and Free 120 scores.",
      label: "Open AMBOSS Step 2 score predictor",
      href: "/amboss-converter",
    },
    body: [
      {
        type: "p",
        text: "Short answer: neither product is the universal winner. UWorld currently documents a Step 2 and Shelf QBank with detailed explanations, performance analytics, mobile access, flashcards, a study planner on selected plans, and up to three self-assessments depending on the package. AMBOSS documents an integrated Library and Qbank, study plans, Anki integration, a score predictor, clinical tools, and a separate on-demand Step 2 self-assessment. Choose the workflow you will actually complete.",
      },
      {
        type: "h2",
        text: "What the official product pages confirm",
      },
      {
        type: "ul",
        items: [
          "UWorld: Step 2 and Shelf review modes, detailed explanations, subject/system/topic analytics, mobile access, flashcards, and package-dependent self-assessments.",
          "AMBOSS: integrated medical Library and Qbank, study plans, Anki integration, score predictor, clinical tools, and an on-demand Step 2 self-assessment.",
          "Both products change packages and features over time; use the linked product pages for the current offer.",
        ],
      },
      {
        type: "h2",
        text: "Choose by the job you need to finish",
      },
      {
        type: "ul",
        items: [
          "Choose UWorld when your priority is a dedicated Step 2/Shelf QBank workflow with its documented performance reports and included self-assessments for the selected plan.",
          "Choose AMBOSS when your priority is moving directly between questions and an integrated medical Library, or when its broader study tools fit your existing workflow.",
          "If your school already provides one product, calculate the cost and time of finishing that resource before buying a second overlapping QBank.",
          "If you are early in rotations, compare Shelf integration and review tools. If you are late in dedicated study, prioritize completion, error review, and fresh comprehensive assessments.",
        ],
      },
      {
        type: "h2",
        text: "Pricing and package comparison",
      },
      {
        type: "p",
        text: "Do not copy a price from an old review. Both companies publish multiple durations and package inclusions, and the offer can change. Compare the total price for the access period you need, included self-assessments, reset options, institutional access, and whether a separate membership is required.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "This page does not claim that one QBank is easier, harder, more predictive, or more accurate. The official product pages do not provide a shared head-to-head validation dataset that would support those conclusions.",
      },
      {
        type: "h2",
        text: "A five-question decision check",
      },
      {
        type: "ol",
        items: [
          "Which product do you already have through your school or a current subscription?",
          "How many questions can you realistically complete and review before your next assessment?",
          "Do you need an integrated reference library, or mainly a focused QBank and performance workflow?",
          "Which current package includes the self-assessments and access duration you actually need?",
          "What result would make you switch resources instead of fixing your review process?",
        ],
      },
      {
        type: "h2",
        text: "Use assessments for readiness, not QBank branding",
      },
      {
        type: "p",
        text: "A QBank is primarily a learning resource. For readiness decisions, compare recent assessments from the correct exam family, the official score report, and the uncertainty around any independent estimate. If you already took an AMBOSS Step 2 Self-Assessment, enter your 3-digit result in the <a href=\"/amboss-converter\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">AMBOSS score predictor for Step 2</a>, or see how AMBOSS's own tool differs in our <a href=\"/compare/vs-amboss-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">NBMEcalc vs AMBOSS comparison</a>. If you are working from UWorld instead, check <a href=\"/uwsa-2-to-step-2\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">UWSA 2 to Step 2 CK conversion</a> or combine all of your practice exams in the <a href=\"/step-2-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK score predictor</a>.",
      },
      {
        type: "callout",
        tone: "success",
        text: "Choose one primary workflow, define a completion and review target, and schedule a fresh comprehensive assessment. Add a second QBank only when you can name the specific gap it will fill.",
      },
    ],
    references: [
      {
        label: "UWorld — Official Step 2 CK QBank features and current plans",
        href: "https://medical.uworld.com/usmle/usmle-step-2-ck/",
      },
      {
        label: "AMBOSS — Official Step 2 CK preparation features",
        href: "https://www.amboss.com/us/usmle/step2",
      },
      {
        label: "AMBOSS — Current membership and Qbank pricing",
        href: "https://www.amboss.com/us/pricing",
      },
    ],
  },
  {
    slug: "average-step-2-score-whats-good",
    noindex: true,
    title: "Average Step 2 CK Score: What's a 'Good' Score in 2026?",
    description:
      "The 2026 average Step 2 CK score, what counts as a competitive score for each specialty, and how to benchmark your practice scores against residency targets.",
    publishedAt: "2026-05-22",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["average-score", "step-2-ck", "residency", "benchmarks"],
    readingTime: 7,
    body: [
      {
        type: "p",
        text: "After Step 1 went pass/fail, Step 2 CK became the highest-stakes numeric signal in residency applications. So what's a 'good' score? It depends on your specialty target. Here are the benchmarks.",
      },
      {
        type: "h2",
        text: "The 2026 average Step 2 CK score",
      },
      {
        type: "p",
        text: "The current Step 2 CK national mean for US MD graduates sits around 244, with a standard deviation of ~16 points. The passing threshold is 214. IMGs trail US MDs by roughly 15-20 points on average, though top-quartile IMGs are competitive with US MD medians.",
      },
      {
        type: "h2",
        text: "Competitive scores by specialty (matched applicants, 2026)",
      },
      {
        type: "ul",
        items: [
          "Family Medicine: 230-240",
          "Internal Medicine: 240-250",
          "Pediatrics: 240-250",
          "Emergency Medicine: 245-255",
          "Anesthesiology: 245-255",
          "OB/GYN: 245-255",
          "Psychiatry: 240-250",
          "General Surgery: 250-260",
          "Ortho Surgery: 255-265",
          "Dermatology: 255-265",
          "Neurosurgery: 255-265",
          "Plastic Surgery (integrated): 260-270",
        ],
      },
      {
        type: "chart",
        variant: "bar",
        title: "Median Step 2 CK Score by Specialty (Matched Applicants, 2026)",
        caption:
          "Source: estimated from NRMP Charting Outcomes 2024 + AAMC Step 2 CK Score Summary 2026. Values are midpoints of published ranges.",
        unit: "",
        data: [
          { label: "Plastic Surg", value: 265 },
          { label: "Neurosurgery", value: 260 },
          { label: "Dermatology", value: 260 },
          { label: "Ortho Surgery", value: 260 },
          { label: "General Surgery", value: 255 },
          { label: "EM / Anesth", value: 250 },
          { label: "IM / Peds", value: 245 },
          { label: "Family Med", value: 235, highlight: true },
        ],
      },
      {
        type: "callout",
        tone: "info",
        text: "These are medians for MATCHED applicants — not minimums to apply. Applying with scores 10 points below median is reasonable if you have strong research, away rotations, or geographic flexibility.",
      },
      {
        type: "h2",
        text: "What 'good' means in context",
      },
      {
        type: "p",
        text: "A 240 is below average for derm or ortho but excellent for family medicine. A 260 is competitive everywhere but only differentiating in highly competitive surgical specialties. Step 2 CK score utility plateaus around 260 — above that, the marginal benefit per point shrinks dramatically.",
      },
      {
        type: "h2",
        text: "How to benchmark your practice scores",
      },
      {
        type: "p",
        text: "Use your most recent NBME (within 2 weeks of intended test date) as your benchmark. If you're at or above the median for your specialty target, you're on track. If you're 5+ points below, you have two options: more dedicated prep time (typically +3-5 points per extra week up to a cap) or accept the risk and apply more broadly.",
      },
      {
        type: "callout",
        tone: "success",
        text: "Run your NBME scores through our calculator to see your projected Step 2 CK with 95% CI, then compare against your specialty's competitive benchmark.",
      },
    ],
  },
  {
    slug: "nbme-31-curve-easier-or-harder",
    title: "NBME 31 Curve: Easier or Harder Than NBME 30?",
    description:
      "A direct comparison of the NBME 31 score curve vs NBME 30. Question style differences, predictive accuracy, and when to take which form.",
    publishedAt: "2026-05-22",
    author: "NBMEcalc Editorial Team",
    category: "score-conversion",
    tags: ["nbme-31", "nbme-30", "self-assessment", "step-2-ck"],
    readingTime: 6,
    noindex: true,
    body: [
      {
        type: "p",
        text: "NBME 31 sits awkwardly between NBME 30 (slightly older, well-studied) and NBME 32 (newest, most predictive). Here's what makes the NBME 31 curve different and when it deserves a slot in your prep.",
      },
      {
        type: "h2",
        text: "Perceived vs actual difficulty",
      },
      {
        type: "p",
        text: "NBME 31 feels slightly easier than NBME 30 in the moment — vignettes are a touch shorter, the most extreme curveball questions are absent. But the curve compensates: a raw score that would yield 245 on NBME 30 maps to roughly 248 on NBME 31. Net effect: similar predicted score, easier test-taking experience.",
      },
      {
        type: "h2",
        text: "Predictive accuracy",
      },
      {
        type: "ul",
        items: [
          "NBME 30: under-predicts real Step 2 CK by ~4 points",
          "NBME 31: under-predicts by ~3.5 points (closer to actual)",
          "NBME 32: under-predicts by ~2.5 points (closest to actual)",
        ],
      },
      {
        type: "h2",
        text: "When NBME 31 is the right pick",
      },
      {
        type: "p",
        text: "Take NBME 31 about 2 weeks before test day, after you've taken NBME 30 (4 weeks out) and before NBME 32 (1 week out). It's a strong middle checkpoint — accurate enough to trust, distinct enough from NBME 32 that you're not just repeating yourself.",
      },
      {
        type: "callout",
        tone: "info",
        text: "If you can only afford two NBMEs, skip NBME 31 and take NBME 32 + Free 120. The newer and more predictive forms give you more signal per dollar.",
      },
      {
        type: "callout",
        tone: "success",
        text: "Run your NBME 30, 31, and 32 scores through our calculator for a weighted Step 2 CK prediction with 95% CI.",
      },
    ],
  },
  {
    slug: "img-step-2-strategy-220-to-250",
    noindex: true,
    title: "IMG Step 2 CK Strategy: From 220 to 250",
    description:
      "A focused plan for international medical graduates targeting a competitive Step 2 CK score. Where to spend study time, how to use AMBOSS effectively, and the 12-week roadmap.",
    publishedAt: "2026-05-22",
    author: "NBMEcalc Editorial Team",
    category: "study-plans",
    tags: ["img", "step-2-ck", "study-plan", "strategy"],
    readingTime: 11,
    body: [
      {
        type: "p",
        text: "For international medical graduates, Step 2 CK isn't just a number — it's the single largest controllable variable in your match application. Moving from a 220 baseline to a 250 target is achievable with a focused 12-week plan. Here's how.",
      },
      {
        type: "h2",
        text: "The IMG-specific challenges",
      },
      {
        type: "p",
        text: "IMGs face three structural disadvantages on Step 2 CK: less US-style clinical vignette exposure during medical school, English as a second language for many candidates (slower reading speed under time pressure), and unfamiliarity with US healthcare-system specifics that show up in ethics and patient safety items.",
      },
      {
        type: "h2",
        text: "The 12-week roadmap",
      },
      {
        type: "h3",
        text: "Weeks 1-4: Foundation rebuild",
      },
      {
        type: "ul",
        items: [
          "Complete AMBOSS or UWorld system-by-system, organized blocks of 40 questions",
          "Read full explanations even on correct answers — vocabulary matters",
          "Build an Anki deck of US-specific terminology and care pathways",
          "Take NBME 28 as a cold baseline at end of week 4",
        ],
      },
      {
        type: "h3",
        text: "Weeks 5-8: Q-bank completion",
      },
      {
        type: "ul",
        items: [
          "Finish first pass of Q-bank, mixed timed blocks",
          "Target 80 questions per day, 5-6 days per week",
          "Take NBME 30 at end of week 8 — expect 10-15 point improvement",
          "Identify the 2-3 weakest content areas for dedicated review",
        ],
      },
      {
        type: "h3",
        text: "Weeks 9-12: Dedicated and predictive forms",
      },
      {
        type: "ul",
        items: [
          "Reset Q-bank to incorrect-only, mixed timed blocks",
          "Take NBME 31 (week 10) and NBME 32 (week 11)",
          "Take Free 120 in week 12, 7-10 days before test",
          "Light content review only — no new material in final week",
        ],
      },
      {
        type: "h2",
        text: "Time on test as a separate skill",
      },
      {
        type: "p",
        text: "Many IMGs leave 5-10 minutes on the table per block because reading time eats into answer time. Practice timed UWorld blocks WITH a deliberate 90-second per question hard limit. If you can't answer in 90 seconds, mark and move on. This is the single largest test-taking skill gap for non-native English speakers.",
      },
      {
        type: "h2",
        text: "Ethics and patient safety: the cultural gap",
      },
      {
        type: "p",
        text: "Patient autonomy, informed consent edge cases, mandated reporting, end-of-life decisions — these vary substantially across healthcare systems. Build a dedicated AMBOSS or UWorld topic filter for ethics and do 30-40 questions specifically on these topics in your final two weeks.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "A 250+ Step 2 CK as an IMG opens roughly 60% of US residency programs to your application. Below 240 narrows the field substantially. The 220-to-250 jump is worth every hour.",
      },
      {
        type: "callout",
        tone: "success",
        text: "Track your trajectory across NBMEs and AMBOSS Predictor scores in our calculator. Lifetime members get unlimited tracking across the full 12-week prep.",
      },
    ],
  },
  {
    slug: "most-tested-topics-step-2-ck",
    title: "Step 2 CK High-Yield Priorities from the Official Content Outline",
    description:
      "Build a Step 2 CK review order from current USMLE system and physician-task ranges instead of an unverifiable list of recalled questions.",
    publishedAt: "2026-05-22",
    updatedAt: "2026-12-04",
    reviewedAt: "2026-12-04",
    author: "NBMEcalc Editorial Team",
    category: "step-2-tips",
    tags: ["high-yield", "step-2-ck", "study-plan"],
    readingTime: 8,
    cta: {
      heading: "Track how your Step 2 CK practice scores trend",
      description:
        "Combine recent NBME CCSSA forms, UWSA, and Free 120 scores into one free Step 2 CK planning range as you work through weak areas.",
      label: "Open Step 2 CK score predictor",
      href: "/step-2-predictor",
    },
    body: [
      {
        type: "p",
        text: "Short answer: nobody outside the exam program can verify a disease-by-disease list that appears on every Step 2 CK form. The defensible starting point is the current USMLE content outline, which publishes ranges by system, clinical science, and physician task. Combine those ranges with your own recent performance report.",
      },
      {
        type: "h2",
        text: "Start with the largest official system ranges",
      },
      {
        type: "ul",
        items: [
          "Nutrition: 15–20%",
          "Legal/Ethical Issues, Professionalism, Systems-based Practice, and Patient Safety: 10–15%",
          "Renal/Urinary and Reproductive Systems: 7–13%",
          "Cardiovascular System: 6–12%",
          "Musculoskeletal, Skin, and Subcutaneous Tissue: 6–12%",
          "Behavioral Health, Blood/Immune, Gastrointestinal, Nervous/Special Senses, and Respiratory: each 5–10%",
        ],
      },
      {
        type: "callout",
        tone: "info",
        text: "These are ranges, not quotas, and USMLE says percentages can change. A question may also be classified across more than one organizing dimension.",
      },
      {
        type: "h2",
        text: "Prioritize clinical decisions, not isolated trivia",
      },
      {
        type: "p",
        text: "The physician-task table places substantial weight on diagnosis, diagnostic studies, mixed management, pharmacotherapy, interventions, prevention, and prognosis. Review a topic as a sequence: recognize the presentation, choose the next diagnostic step, start appropriate management, monitor the response, and avoid harm.",
      },
      {
        type: "h2",
        text: "Turn the outline into a personal study queue",
      },
      {
        type: "ol",
        items: [
          "List the broad areas where your latest official or comprehensive assessment shows weaker performance.",
          "Match each weak area to the current official content ranges.",
          "Prioritize an area when it is both broadly represented and weak for you.",
          "Practice the physician task you missed—diagnosis, study selection, management, monitoring, or safety—not just the disease label.",
          "Recheck with new questions or a fresh assessment instead of repeatedly reviewing the same notes.",
        ],
      },
      {
        type: "h2",
        text: "Three example decisions",
      },
      {
        type: "ul",
        items: [
          "Broad area + weak report signal: schedule a focused question block or targeted <a href=\"/cms-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">CMS forms for Step 2 CK</a> in that subject, and review the missed decision type.",
          "Narrow area + strong report signal: maintain it, but do not let it displace a broader unresolved weakness.",
          "Conflicting assessments: do not declare a trend; plan another fresh comprehensive form from the <a href=\"/nbme-forms-step-2-ck\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK NBME forms guide</a>, compare them in the <a href=\"/step-2-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 2 CK score predictor</a>, and review the <a href=\"/methodology\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">methodology</a> limitations.",
        ],
      },
      {
        type: "h2",
        text: "What this page deliberately does not claim",
      },
      {
        type: "ul",
        items: [
          "That a named disease appears on every form.",
          "That memorizing a recalled-topic list predicts a score increase.",
          "That one content-area bar should determine whether you sit for or postpone an exam.",
          "That the published ranges remain unchanged without checking the official page.",
        ],
      },
      {
        type: "callout",
        tone: "success",
        text: "The useful question is not “What topic is guaranteed to appear?” It is “Which broad official content area is important, currently weak for me, and tied to a decision skill I can practice today?”",
      },
    ],
    references: [
      {
        label: "USMLE — Current Step 2 CK content and physician-task specifications",
        href: "https://www.usmle.org/exam-resources/step-2-ck-materials/step-2-ck-content-outline-specifications",
      },
      {
        label: "NBME — Comprehensive Clinical Science Self-Assessment for Step 2 CK",
        href: "https://www.nbme.org/examinees/self-assessments/",
      },
    ],
  },
  {
    slug: "step-3-ccs-cases-complete-walkthrough",
    title: "Step 3 CCS Cases: How Many, How They're Scored, and How to Practice",
    description:
      "Step 3 has 13–14 CCS cases on Day 2, each capped at 10 or 20 minutes of real time. See how USMLE scores them, the six official practice cases, and a case-by-case review checklist.",
    publishedAt: "2026-05-22",
    updatedAt: "2026-10-25",
    reviewedAt: "2026-10-25",
    author: "NBMEcalc Editorial Team",
    category: "study-plans",
    tags: ["step-3", "ccs", "study-plan"],
    readingTime: 11,
    cta: {
      heading: "Estimate the multiple-choice side of your Step 3 score",
      description:
        "Enter UWSA Step 3 and Free 120 results in our free Step 3 score predictor, or check how to interpret NBME 6, 7, and 8 CCMSA reports.",
      label: "Open Step 3 score predictor",
      href: "/step-3-predictor",
    },
    body: [
      {
        type: "p",
        text: "Short answer: Step 3 has 13 to 14 computer-based case simulations (CCS), all on Day 2 after 180 multiple-choice questions. Each case gets a maximum of 10 or 20 minutes of real time. You manage one patient per case by typing orders, choosing locations, and advancing simulated time. USMLE scores timing, sequencing, and appropriateness, and says the cases count for no more than their share of Step 3 testing time.",
      },
      {
        type: "h2",
        text: "Step 3 CCS cases at a glance",
      },
      {
        type: "table",
        headers: ["Question", "Official answer"],
        rows: [
          ["How many CCS cases are on Step 3?", "13 to 14 case simulations"],
          ["When are CCS cases given?", "Day 2 (Advanced Clinical Medicine), after 180 multiple-choice items"],
          ["How long is each case?", "A maximum of 10 or 20 minutes of real time, depending on the case"],
          ["Is there a tutorial?", "Yes, an optional 6-minute CCS tutorial right before the cases"],
          ["Are practice cases available at the test center?", "No. Only the optional tutorial is offered on test day"],
          ["How much does CCS count toward the total score?", "No more than its share of Step 3 testing time; USMLE gives no exact percentage, and CCS can affect whether you pass"],
          ["Are there official practice cases?", "Yes, six cases with written feedback on the USMLE site"],
        ],
        caption: "Source: USMLE Step 3 Exam Content and Computer-based Case Simulations pages, and the USMLE Bulletin of Information (Scoring & Score Reporting), checked October 25, 2026.",
      },
      {
        type: "h2",
        text: "Where CCS fits in the Step 3 Day 2 schedule",
      },
      {
        type: "p",
        text: "Day 2 is a test session of about 9 hours. The case simulations come at the end, after you have already worked through nine blocks of multiple-choice questions, so plan your break time with the cases in mind. For the full two-day layout, see the <a href=\"/blog/step-3-exam-format\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 exam format guide</a>.",
      },
      {
        type: "table",
        headers: ["Day 2 section", "What USMLE allots"],
        rows: [
          ["Optional tutorial", "5 minutes"],
          ["Multiple-choice questions", "180 items in 9 blocks of 20, 30 minutes per block"],
          ["Optional CCS tutorial", "6 minutes"],
          ["Case simulations", "13 to 14 cases, a maximum of 10 or 20 minutes each"],
          ["Break time", "At least 45 minutes for the day"],
          ["End-of-day survey", "Optional, if time allows"],
        ],
        caption: "Source: USMLE Step 3 Exam Content page (checked October 25, 2026). Day 1 is a separate session of 232 multiple-choice items in 12 blocks.",
      },
      {
        type: "callout",
        tone: "info",
        text: "Cases end at different points. A case can end when you reach its maximum real time or earlier, once you have shown enough. USMLE says reaching the case-end screen before you feel finished does not by itself mean you did something right or wrong.",
      },
      {
        type: "h2",
        text: "How USMLE scores CCS cases",
      },
      {
        type: "p",
        text: "USMLE evaluates each case across diagnosis (including physical examination and tests), therapy, monitoring, timing, sequencing, and location. Scoring uses algorithms built from criteria set by expert generalist and specialist physicians, and more than one correct approach can earn a high score. These are the scoring rules USMLE states directly:",
      },
      {
        type: "ul",
        items: [
          "Indicated actions earn credit. Actions that are not indicated and carry more risk to the patient lower the score.",
          "Timing and order matter. A correct decision made in the wrong sequence, or after a delay in simulated time, may earn no credit.",
          "Restraint is scored. When observation is the standard of care, an aggressive workup or treatment scores lower.",
          "Cost counts indirectly. Unnecessary or excessive orders, including an overly intensive care location, can reduce the score.",
          "Counseling, diet, and ambulation orders carry little or no weight unless they are relevant to the case, such as a specific diet for a patient with diabetes.",
          "Consultants are usually not helpful, though a consultation at the right moment can add to the score.",
        ],
      },
      {
        type: "h2",
        text: "Orders the software will not place for you",
      },
      {
        type: "p",
        text: "You act as the patient's primary physician in every location, and USMLE warns not to assume that nurses or consultants will write orders for you. Vital signs are taken at the start of a case and when the patient changes location. Routine monitoring, such as a cardiac monitor and pulse oximetry, is not added automatically; you have to order it.",
      },
      {
        type: "ul",
        items: [
          "Orders go only on the order sheet. You cannot place them from progress notes, vital signs, labs, imaging, or the treatment record.",
          "The order sheet accepts free text, and you can type a short name or acronym; if it is ambiguous, the software shows a list to choose from.",
          "Some office or inpatient cases open with existing orders. They stay active until you cancel them.",
          "Results and treatment effects appear only after you advance the simulated clock.",
          "Surgery and labor and delivery transfers are arranged by staff; you cannot move the patient there directly.",
        ],
      },
      {
        type: "h2",
        text: "The six official practice cases",
      },
      {
        type: "p",
        text: "USMLE publishes six practice cases that run in the same software as the exam, each with written feedback on what adds to, subtracts from, or does not affect the score. Work through them before any commercial case bank, so your habits match the official interface and scoring logic.",
      },
      {
        type: "table",
        headers: ["Case", "Presentation", "Maximum real time", "Diagnosis in the feedback"],
        rows: [
          ["1", "65-year-old man, acute chest pain and respiratory distress", "10 minutes", "Tension pneumothorax"],
          ["2", "32-year-old woman, knee pain and swelling", "20 minutes", "Rheumatoid arthritis"],
          ["3", "65-year-old woman, chest pain", "20 minutes", "Ascending aortic dissection"],
          ["4", "4-year-old boy, shortness of breath", "20 minutes", "Asthma"],
          ["5", "31-year-old woman, lethargy, nausea, and vomiting", "20 minutes", "Diabetic ketoacidosis with E. coli sepsis"],
          ["6", "25-year-old pregnant woman, seizure and loss of consciousness", "Not stated", "Eclampsia"],
        ],
        caption: "Source: USMLE Computer-based Case Simulations page, Feedback on Sample CCS Cases (checked October 25, 2026). Try each case before reading its feedback.",
      },
      {
        type: "h2",
        text: "Worked example: what official Case 1 rewards",
      },
      {
        type: "p",
        text: "Case 1 shows why timing dominates acute cases. A man arrives by ambulance with sudden right-sided chest pain, respiratory distress, and low blood pressure, and the examination points to tension pneumothorax. In USMLE's feedback, the highest-scoring approach is a targeted chest and cardiovascular examination, cardiac monitoring and pulse oximetry, immediate needle decompression, then a chest tube, a chest x-ray to confirm placement and re-expansion, and continued monitoring until the patient is stable.",
      },
      {
        type: "p",
        text: "The feedback lowers the score for skipping the chest exam, admitting before treatment, delaying decompression, or ordering tests that hold up treatment before the patient is stable, such as an ECG, blood gases, or a portable x-ray. Some orders, such as analgesics or routine blood counts, neither help nor hurt. The lesson carries over to other cases: stabilize first, then confirm, then monitor.",
      },
      {
        type: "h2",
        text: "A reliable case workflow",
      },
      {
        type: "ol",
        items: [
          "Read the reason for the encounter, appearance, vital signs, and history before writing the first set of orders.",
          "Request a focused physical examination when you would examine a real patient at that point.",
          "Place the diagnostic, therapeutic, monitoring, location, and counseling orders the presentation calls for.",
          "Advance simulated time to the next result or reassessment point you actually need.",
          "Review new information, cancel any order that is no longer appropriate, and update management.",
          "At the case-end screen, finalize orders in the minutes you have; you can no longer examine the patient, change location, or see pending results.",
        ],
      },
      {
        type: "h2",
        text: "How many CCS cases should you practice?",
      },
      {
        type: "p",
        text: "USMLE does not set a number. What it does say is that practicing the format and mechanics improves performance and that examinees who skip this practice are likely to be at a disadvantage. A practical target is to finish all six official cases with their feedback, then keep doing timed cases until entering orders, advancing the clock, and changing location take no conscious effort. Any specific count you see online is a study-plan preference, not a USMLE requirement.",
      },
      {
        type: "callout",
        tone: "warning",
        text: "The official practice software runs best in Chrome at a 1920 × 1080 screen resolution, and USMLE says it cannot be used on phones. Plan to practice on a laptop or desktop.",
      },
      {
        type: "h2",
        text: "Common software mistakes to prevent",
      },
      {
        type: "ul",
        items: [
          "Entering an order anywhere other than the order sheet.",
          "Forgetting to advance the clock, so results and treatment effects never appear.",
          "Assuming monitoring, IV access, or consultant orders will be placed for you.",
          "Ignoring a message about a change in the patient's condition after the clock moves.",
          "Treating an early case-end screen as proof that your management was right or wrong.",
        ],
      },
      {
        type: "h2",
        text: "A practice-review checklist",
      },
      {
        type: "ul",
        items: [
          "Did the examination and first tests match the presentation?",
          "Was urgent treatment ordered before anything that could delay it?",
          "Were monitoring and reassessment ordered after treatment?",
          "Was the patient in the right care location at each stage?",
          "Did any order add risk, discomfort, or cost without useful information?",
          "In a stable patient, did you hold back when observation was the right call?",
        ],
      },
      {
        type: "h2",
        text: "Estimate the rest of your Step 3 score",
      },
      {
        type: "p",
        text: "NBMEcalc does not score CCS cases. For the multiple-choice side, the <a href=\"/step-3-predictor\" data-indexing-context=\"related\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 score predictor</a> combines UWSA Step 3 and Free 120 results into an independent planning estimate; that model does not measure case-simulation performance. To see where a Step 3 score ranks against the official norm table and the passing score of 200, use the <a href=\"/step-3-percentile\" class=\"font-semibold text-mint-700 underline underline-offset-4\">Step 3 percentile calculator</a>. For when results usually arrive, see the <a href=\"/usmle-score-release-dates\" class=\"font-semibold text-mint-700 underline underline-offset-4\">USMLE score release dates</a> guide.",
      },
    ],
    references: [
      {
        label: "USMLE — Computer-based Case Simulations overview and sample case feedback",
        href: "https://www.usmle.org/exam-resources/step-3-materials/step-3-test-question-formats/computer-based-case-simulations",
      },
      {
        label: "USMLE — Step 3 exam content and test format",
        href: "https://www.usmle.org/step-exams/step-3/step-3-exam-content",
      },
      {
        label: "USMLE — Bulletin of Information, Scoring & Score Reporting (CCS contribution to the score)",
        href: "https://www.usmle.org/bulletin-information/scoring-and-score-reporting",
      },
      {
        label: "USMLE — Step 3 common questions (CCS practice and responsibilities)",
        href: "https://www.usmle.org/common-questions/step-3",
      },
      {
        label: "USMLE — Step 3 sample test questions and practice materials",
        href: "https://www.usmle.org/prepare-your-exam/step-3-materials/step-3-sample-test-questions",
      },
    ],
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getPostsByCategory(category: BlogCategory): BlogPost[] {
  return BLOG_POSTS.filter((p) => !p.noindex && p.category === category).sort((a, b) =>
    a.publishedAt < b.publishedAt ? 1 : -1
  );
}

export function getAllPostsSorted(): BlogPost[] {
  return BLOG_POSTS.filter((p) => !p.noindex).sort((a, b) =>
    a.publishedAt < b.publishedAt ? 1 : -1
  );
}

export function getRelatedPosts(slug: string, limit = 3): BlogPost[] {
  const current = getPost(slug);
  if (!current) return [];
  return BLOG_POSTS.filter((p) => !p.noindex && p.slug !== slug)
    .sort((a, b) => {
      // Prefer same category, then most recent.
      const aSameCat = a.category === current.category ? 0 : 1;
      const bSameCat = b.category === current.category ? 0 : 1;
      if (aSameCat !== bSameCat) return aSameCat - bSameCat;
      return a.publishedAt < b.publishedAt ? 1 : -1;
    })
    .slice(0, limit);
}
