// Verbatim from docs/content-source/roadmap.md (ekaaindia.com/ekaa-roadmap).
// SOURCE TYPO verbatim in `leadQuote` — "comes up with" is likely "comes with";
// kept per the "use text verbatim" rule and flagged in CONTENT_NEEDED.md.
// Refund-policy conflict with Terms is also flagged there.

export type InternshipRow = {
  after: string;
  submit: string;
  cases: string;
  mode: string;
};

export type CompletedCase = {
  title: string;
  body: string;
};

export const roadmap = {
  leadQuote:
    "The therapist's role is one that comes up with great responsibility. We have a clear path to guide you toward becoming an Integrated Clinical Hypnotherapist.",

  steps: [
    {
      title: "The Training Curriculum",
      body:
        "You would have to complete all the 5 Levels of the EKAA curriculum in totality. Any class missed will have to be repeated with your trainer at the next opportunity available.",
    },
    {
      title: "The Internship Programme",
      body:
        "From Level 2 onwards, you will have to start working as an Intern Hypnotherapist, working with willing clients, and seeking to address their concerns through Clinical Hypnotherapy.",
    },
    {
      title: "The Final Certification",
      body:
        "The Final Certification requires the completion of the training modules, internship cases, a final interview.",
    },
  ],

  internshipObjectiveIntro:
    "Designed to create a system where students assimilate the curriculum deeply. Your trainer acts as a mentor, guiding you through practical applications with real clients.",

  internshipObjectivePoints: [
    "Deep assimilation before moving to next level",
    "Monthly mentoring with your assigned trainer",
    "Practical assessment of clinical competence",
    "Focus on personal growth and self-healing",
  ],

  internshipTable: [
    { after: "Level 2", submit: "Level 2 trainer", cases: "2", mode: "Online / offline" },
    { after: "Level 3", submit: "Level 3 trainer", cases: "2", mode: "Online / offline" },
    { after: "Level 4", submit: "Level 4 trainer", cases: "3", mode: "Mandatory in-person" },
    { after: "Level 5", submit: "Level 5 trainer", cases: "3", mode: "Mandatory in-person" },
  ] as InternshipRow[],

  internshipTableNote:
    "Total 10 cases to be brought to completion with recorded sessions and written testimonials.",

  completedCases: {
    intro: "Every detail matters in your path to mastery",
    items: [
      {
        title: "Diversity",
        body: "10 different people on 10 different issues using integrated techniques.",
      },
      {
        title: "Verification",
        body: "Obtain a written testimonial from the client for every resolved case.",
      },
      {
        title: "Documentation",
        body:
          "Clear description of techniques used, inclusive of 5 audio recordings.",
      },
    ] as CompletedCase[],
    closingQuote:
      "At EKAA our objective is to create high-quality Clinical Hypnotherapists who have integrated the curriculum into their own lives before they guide others on the journey within.",
  },

  repeaterPolicy: {
    title: "Repeater Policy",
    body:
      "Users are allowed to repeat the EKAA curriculum from Level 1 to 5 with applicable repeater charges for a maximum period of 3 years. After that, students must redo as Fresher.",
  },

  refundPolicy: {
    title: "Refund Policy",
    points: [
      "Non-refundable after payment (exceptions for extreme cases)",
      "Transferable to another participant",
      "Admin guidelines apply for all transfers",
    ],
  },

  tassoLinkRow: {
    title: "Advanced specialisation — Post Graduate Diploma",
    body:
      "Offered by the Tasso Institute, Netherlands in association with EKAA. Enhance your skills as a Professional Regression Therapist.",
    href: "/tasso",
    cta: "Explore TASSO →",
  },
};
