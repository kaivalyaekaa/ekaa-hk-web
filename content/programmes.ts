import type { Programme } from "@/lib/types";

// Level 1 is seeded in full from level1-laptop.html (brief §5). Levels 2–5 have
// the family-page card content from hypnotherapy-laptop.html; learn/benefits/
// curriculum are empty until EKAA confirms, so those detail-page sections hide.
export const programmes: Programme[] = [
  {
    slug: "level-1",
    family: "hypnotherapy",
    levelNumber: 1,
    shortName: "Level 1",
    name: "Basic Course",
    fullName: "Level 1: Basic Course",
    durationDays: 2,
    description:
      "Your first step into clinical hypnotherapy: learn to work with the subconscious mind, master self-hypnosis and hypnotise others for suggestive healing.",
    factChips: ["2 days", "Level 1 of 5", "Certificate on completion", "No experience needed"],
    cardIntro:
      "Begin your journey into clinical hypnotherapy with fundamental techniques for subconscious reprogramming",
    cardPoints: [
      "How to identify and shift negative thought patterns",
      "Communicate based on individual suggestibility",
      "Master Self-Hypnosis for inner transformation",
      "Hypnotize others for suggestive healing",
    ],
    learn: [
      "How to identify and shift negative thought patterns",
      "Communicate based on individual suggestibility",
      "Master Self-Hypnosis for inner transformation",
      "Hypnotize others for suggestive healing",
      "Replace limiting beliefs with empowering self-talk",
      "Lay the foundation for a career in Clinical Hypnotherapy",
    ],
    benefits: [
      {
        title: "Immediate practical applications",
        points: [
          "Access your powerful Sub-Conscious mind",
          "Understand your suggestibility for better communication",
          "Begin rewiring your brain with right programming",
          "Gain clarity to change self-created illusions",
        ],
      },
      {
        title: "Long-term transformational outcomes",
        points: [
          "Transform your life from inside out",
          "Overcome struggles with confidence, money, or purpose",
          "Develop skills for suggestive healing",
          "Foundation for professional hypnotherapy practice",
        ],
      },
    ],
    curriculum: [
      "Introduction & History of Hypnosis",
      "History of Human Mind Development",
      "The Theory of Mind",
      "Hypnotic State Induction (Finger Spreading, Arm Raising, etc.)",
      "Dream Interpretation",
      "Theory & Laws of Suggestibility",
      "The FLIP (based on REBT)",
      "How to conduct a Hypnotic Session",
      "Deepening Techniques",
      "Effective Suggestion Framing",
      "Post-Hypnotic Techniques",
      "Awakening Techniques",
      "Self-Hypnosis: 21-Day Practice",
    ],
    thumbnail: "level-1",
    thumbnailAlt: "Level 1: Basic Course",
    videoUrl: undefined, // tint falls back to cream, play disc still shown
    order: 1,
    published: true,
    seoTitle: "Level 1 Hypnotherapy Course in Hong Kong | EKAA Hong Kong",
    seoDescription:
      "The Basic Course in clinical hypnotherapy: two days to learn self-hypnosis, suggestibility and how to hypnotise others for suggestive healing. No experience needed.",
  },

  {
    slug: "level-2",
    family: "hypnotherapy",
    levelNumber: 2,
    shortName: "Level 2",
    name: "Behavioral Resolutions",
    fullName: "Level 2: Behavioral Resolutions",
    durationDays: 5,
    description:
      "Certificate Course in Integrated Hypnotic Modalities for Behavioral Resolutions.",
    factChips: ["5 days", "Level 2 of 5", "Certificate on completion", "Requires Level 1"],
    prerequisite: "Requires Level 1",
    cardIntro:
      "Certificate Course in Integrated Hypnotic Modalities for Behavioral Resolutions",
    cardPoints: [
      "Advanced hypnotic techniques and emotional release tools",
      "Ericksonian hypnosis principles and indirect communication",
      "Effective use of regression and dream therapy",
      "How to apply emotional management tools in real-life cases",
    ],
    learn: [],
    benefits: [],
    curriculum: [],
    thumbnail: undefined,
    thumbnailAlt: "Level 2: Behavioral Resolutions",
    order: 2,
    published: true,
    seoTitle: "Level 2 Hypnotherapy in Hong Kong | EKAA Hong Kong",
    seoDescription:
      "Behavioral Resolutions: five days of advanced hypnotic techniques, Ericksonian principles and regression therapy. Requires Level 1.",
  },

  {
    slug: "level-3",
    family: "hypnotherapy",
    levelNumber: 3,
    shortName: "Level 3",
    name: "Health Resolutions",
    fullName: "Level 3: Health Resolutions",
    durationDays: 5,
    description:
      "Master Practitioner Certificate in Advanced Hypnotherapy & Regression Techniques.",
    factChips: ["5 days", "Level 3 of 5", "Certificate on completion", "Requires Level 1"],
    prerequisite: "Requires Level 1",
    cardIntro:
      "Master Practitioner Certificate in Advanced Hypnotherapy & Regression Techniques",
    cardPoints: [
      "Advanced regression therapy for trauma resolution",
      "Past life regression techniques and validation methods",
      "Somatic hypnosis for psychosomatic disorders",
      "Advanced pain management protocols",
      "Addiction breaking hypnotic frameworks",
    ],
    learn: [],
    benefits: [],
    curriculum: [],
    thumbnail: undefined,
    thumbnailAlt: "Level 3: Health Resolutions",
    order: 3,
    published: true,
    seoTitle: "Level 3 Hypnotherapy in Hong Kong | EKAA Hong Kong",
    seoDescription:
      "Health Resolutions: advanced regression therapy, past life regression and pain management over five days. Requires Level 1.",
  },

  {
    slug: "level-4",
    family: "hypnotherapy",
    levelNumber: 4,
    shortName: "Level 4",
    name: "Integrated Spiritual Hypnosis",
    fullName: "Level 4: Integrated Spiritual Hypnosis",
    durationDays: 6,
    description: "Certificate Course in Integrated Spiritual Hypnosis.",
    factChips: ["6 days", "Level 4 of 5", "Certificate on completion", "Requires Level 1"],
    prerequisite: "Requires Level 1",
    cardIntro: "Certificate Course in Integrated Spiritual Hypnosis",
    cardPoints: [
      "Foundational knowledge in Regression Therapy and its timeless applications",
      "Deep immersion into Past Life Regression & Therapy techniques",
      "Tools to reframe traumatic past life memories and access healing through spiritual perspectives",
      "Understand Life Between Lives (LBL) and its therapeutic significance",
    ],
    learn: [],
    benefits: [],
    curriculum: [],
    thumbnail: undefined,
    thumbnailAlt: "Level 4: Integrated Spiritual Hypnosis",
    order: 4,
    published: true,
    seoTitle: "Level 4 Hypnotherapy in Hong Kong | EKAA Hong Kong",
    seoDescription:
      "Integrated Spiritual Hypnosis: six days of past-life regression and spiritual-regression therapeutic work. Requires Level 1.",
  },

  {
    slug: "level-5",
    family: "hypnotherapy",
    levelNumber: 5,
    shortName: "Level 5",
    name: "Integrated Clinical Hypnotherapy",
    fullName: "Level 5: Integrated Clinical Hypnotherapy",
    durationDays: 8,
    description: "Certificate Course in Integrated Clinical Hypnotherapy.",
    factChips: ["8 days", "Level 5 of 5", "Certificate on completion", "Requires Level 1"],
    prerequisite: "Requires Level 1",
    cardIntro: "Certificate Course in Integrated Clinical Hypnotherapy",
    cardPoints: [
      "Core foundations in the concept of healing and integrated therapeutic frameworks",
      "Deep understanding of the origin and reversibility of disease",
      "Techniques for preparing as a professional therapist, including breathwork, chakra & meridian practices, and energy harmonization",
      "Scanning & healing human energy grids through tactile and crystal-based approaches",
      "Mind dynamics and direct dialogue with the Subconscious Mind",
    ],
    learn: [],
    benefits: [],
    curriculum: [],
    thumbnail: undefined,
    thumbnailAlt: "Level 5: Integrated Clinical Hypnotherapy",
    order: 5,
    published: true,
    seoTitle: "Level 5 Hypnotherapy in Hong Kong | EKAA Hong Kong",
    seoDescription:
      "Integrated Clinical Hypnotherapy: eight days of training for professional clinical hypnotherapy certification. Requires Level 1.",
  },
];
