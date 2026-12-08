// Verbatim from docs/content-source/workshops.md (ekaaindia.com/workshops,
// read 2 Dec 2026). Family Constellation ships first so the home "Family
// Constellation" tile and the Workshops grid both lead with it.
//
// Elemental Currents ships UNPUBLISHED — ekaaindia has no real description.
// Fractals carries a "For EKAA graduates & therapists" prerequisite chip.
// Insomnia + Family Constellation flagged in CONTENT_NEEDED.md for HK
// health-claim wording review.

export type WorkshopSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type Workshop = {
  slug: string;
  name: string;
  subtitle?: string;
  thumbnail?: string;         // base stem in /public/assets/media
  intro: string;              // first sentence for the grid card + detail lead
  durationLabel?: string;     // "3 days", "4-week course", …
  format?: string;            // "Retreat", "Workshop", …
  prerequisiteChip?: string;  // e.g. "For EKAA graduates"
  // Line-art mandala shown on the shelf tile at low opacity behind the
  // text. Part 5 §7 Direction A — DESIGN_ASSETS.md specs these as
  // `mandala-{slug}.png`, 600x600, transparent. The disc is designed
  // to look finished without the mandala, so this stays unset until
  // each PNG lands.
  mark?: string;              // absolute path under /public
  sections: WorkshopSection[];
  published: boolean;
  order: number;
  seoTitle: string;
  seoDescription: string;
};

export const workshops: Workshop[] = [
  {
    slug: "family-constellation",
    name: "Family Constellation",
    intro:
      "A systemic approach to healing that looks beyond the individual to the family system we belong to across generations.",
    thumbnail: "family-constellation",
    durationLabel: "1 session",
    format: "Guided session",
    sections: [
      {
        id: "what",
        title: "What is Family Constellation?",
        paragraphs: [
          "Developed by German psychotherapist Bert Hellinger in the 1990s, Family Constellation is a systemic approach to healing that looks beyond the individual. It recognises that we are deeply connected to our family systems — not just our parents and siblings, but ancestors across generations — and that unresolved trauma, loss, or broken bonds within that system can continue to influence us in the present.",
          "Unlike conventional talk therapy, Family Constellation does not work through analysis or intellectual understanding. It works through direct, felt experience — surfacing what has been hidden and creating space for a new order to emerge within your family system.",
          "At EKAA, we hold Family Constellation sessions with care, depth, and a commitment to your wholeness.",
        ],
      },
      {
        id: "how",
        title: "How does it work?",
        paragraphs: [
          "In a Family Constellation session, you bring a theme — a relationship that feels blocked, a pattern that keeps repeating, a weight you can't quite name. From there, the constellation unfolds.",
          "This process draws on what Bert Hellinger called the Knowing Field — a shared, intuitive awareness through which the truth of a family system becomes accessible. What emerges often surprises people: the source of their struggle may lie not in their own life, but in the life of a grandparent, an excluded ancestor, or an event that was never spoken about.",
          "Through the session, new healing sentences, movements, and resolutions are offered — allowing the system to reorganise and restoring a sense of belonging, dignity, and flow.",
        ],
      },
      {
        id: "help",
        title: "What can Family Constellation help with?",
        paragraphs: ["Family Constellation can support healing in a wide range of areas, including:"],
        bullets: [
          "Repeating patterns in relationships — conflict, abandonment, difficulty trusting",
          "Unexplained anxiety, depression, or grief",
          "Feeling disconnected from family or a sense of not belonging",
          "Chronic physical symptoms without clear cause",
          "Blocks in career, finances, or creative expression",
          "Difficulty moving on from the past",
          "Parenting struggles and parent-child relationship dynamics",
          "Generational or ancestral trauma",
          "Feelings of unworthiness, guilt, or shame that don't feel entirely \"yours\"",
        ],
      },
      {
        id: "expect",
        title: "What to expect in a Family Constellation session",
        paragraphs: [
          "A Family Constellation session at EKAA is a safe, held, and deeply experiential space.",
          "Before the session: You identify the issue, relationship, or pattern you wish to explore. No extensive backstory is needed — the constellation itself reveals what is true.",
          "During the session: The facilitator guides the process as representatives (or objects) are placed to represent your family members / energetic elements that influence your lives. As the constellation develops, hidden dynamics emerge — loyalties, entanglements, exclusions, and unspoken grief — and the facilitator supports movement toward resolution.",
          "After the session: Integration continues long after the session ends. Shifts may be immediate or may unfold gradually over days and weeks, as the new ordering settles into your body, relationships, and daily life.",
          "Sessions are conducted with complete confidentiality and deep respect for all members of your family system.",
        ],
      },
      {
        id: "for",
        title: "Who is this for",
        paragraphs: ["Family Constellation is for anyone who:"],
        bullets: [
          "Senses that their struggles run deeper than their personal story",
          "Has tried other approaches but still feels something unresolved",
          "Wants to understand and heal generational patterns",
          "Is open to an experiential, body-felt process",
          "Wishes to break cycles — for themselves and for future generations",
        ],
      },
      {
        id: "why",
        title: "Why EKAA",
        paragraphs: [
          "At EKAA, we hold constellation work with sensitivity, depth, and rigour. We create a space where the truth of your family system can emerge safely — and where resolution is approached with compassion for every soul in the constellation, including those who caused harm.",
          "We believe that healing one person within a family system creates ripples. When you free yourself from what was not yours to carry, you also lighten the load for those who come after you.",
        ],
      },
    ],
    published: true,
    order: 1,
    seoTitle: "Family Constellation sessions in Hong Kong | EKAA Hong Kong",
    seoDescription:
      "Heal generational and family-system patterns through experiential Family Constellation sessions in Hong Kong. The Hellinger approach, held with care by EKAA.",
  },

  {
    slug: "hidden-colors",
    name: "Hidden Colors",
    subtitle: "A retreat into the subconscious",
    intro: "A retreat that illuminates the invisible forces running your life and frees you to live beyond them.",
    thumbnail: "hidden-colors",
    durationLabel: "Retreat",
    format: "Retreat",
    sections: [
      {
        id: "what-makes",
        title: "What makes this retreat unique",
        bullets: [
          "Allegorical Inner Mirror – Access the subconscious through symbols and stories",
          "Projection & Introjection Work – Release what's not truly yours",
          "Color as Emotional Language – Decode the hidden messages in your perception",
          "Meditative Journeys – Explore and heal the suppressed parts of you",
          "Group Integration – Heal through mirroring, reflection, and shared insight",
        ],
      },
      {
        id: "why-name",
        title: "Why \"Hidden Colors\"?",
        paragraphs: [
          "Because the most powerful forces in your life are the ones you can't see. This retreat helps you illuminate the invisible, not to fear it—but to finally understand and free yourself from it.",
        ],
      },
      {
        id: "for",
        title: "This is for you if",
        bullets: [
          "You feel stuck in repeating emotional or life patterns.",
          "You swing between emotional highs and lows.",
          "You're ready to break internal loops and create lasting inner change.",
          "You're new to inner work or looking to go deeper.",
          "You need a sacred space to pause, reset, and realign.",
          "You value retreats as powerful catalysts for real transformation.",
        ],
      },
      {
        id: "why",
        title: "Why you can't miss this",
        paragraphs: [
          "Begin your journey at the root—not the surface. This retreat offers a safe, nurturing space for deep reflection, healing, and rest. You'll uncover hidden parts of yourself you didn't even know were quietly running the show. It's the perfect opportunity to break old cycles and experience true inner shifts.",
          "Even if you are someone who has attended Yuvraj Kapadia's retreats before—this one is different.",
          "For the first time, he brings an in-deep exploration of the hidden psyche into a retreat setting using methods, structures, and flow never used before. It's a deeper descent. One that brings to light what was never touched before. If you have felt stirred by his past work—this one is not to be missed.",
          "After years of conducting transformational workshops across the globe, Yuvraj Kapadia brings forth a never-before-explored dimension in retreat work— designed specifically to help you uncover and shift the hidden architecture that quietly runs your life. World-renowned master healer Yuvraj Kapadia is a leading expert in the science of the subconscious mind and the Founder-Director of EKAA, whose visionary leadership drives its global mission of conscious transformation.",
        ],
      },
    ],
    published: true,
    order: 2,
    seoTitle: "Hidden Colors retreat in Hong Kong | EKAA Hong Kong",
    seoDescription:
      "A retreat with Yuvraj Kapadia into the hidden architecture of the subconscious — projections, inner colors, suppressed parts, meditative journeys.",
  },

  {
    slug: "the-quest",
    name: "The Quest",
    subtitle: "A sensory, immersive healing retreat",
    intro:
      "An immersive sensory retreat to find your missing piece and experience being wholesome in life.",
    durationLabel: "Retreat",
    format: "Retreat",
    sections: [
      {
        id: "wholeness",
        title: "The Quest for Wholeness",
        paragraphs: [
          "In a world often driven by chaos, speed, and fleeting trends, the quest for something wholesome becomes more than just a pursuit; it becomes a necessity. This journey is not merely about avoiding negativity but actively seeking goodness, sincerity, and meaningful experiences that nourish the mind, body, and soul.",
        ],
      },
      {
        id: "drive",
        title: "What drives you in life? What is your quest for wholeness?",
        bullets: [
          "To feel fulfilled with success and financial abundance?",
          "Or to experience the joy of love with companionship and in relationships?",
          "To experience harmony with good health, vitality, and enjoy the good life?",
          "Perhaps it is peace you wish to experience, knowing your worth, identity, and purpose?",
        ],
        paragraphs: [
          "Join us for a unique sensory, immersive healing retreat to understand your quest and be wholesome in life! Find your missing piece and experience being wholesome!",
          "Feel and experience the power of Crystals, Sound, Color, and Aromas for a deep, sensuous healing journey. Begin with a sacred Cacao Ceremony to open the heart chakra and receive the flow of grace.",
        ],
      },
    ],
    published: true,
    order: 3,
    seoTitle: "The Quest — sensory healing retreat | EKAA Hong Kong",
    seoDescription:
      "An immersive sensory healing retreat exploring Crystals, Sound, Color and Aromas — a journey to find your missing piece.",
  },

  {
    slug: "tamas",
    name: "Tamas",
    subtitle: "Embracing your Dark Side",
    intro:
      "A journey to trace the origin of your soul and uncover the repressed aspects that slow your spiritual growth.",
    durationLabel: "Retreat",
    format: "Retreat",
    sections: [
      {
        id: "about",
        title: "About the retreat",
        paragraphs: [
          "The texture of your soul is defined to be the purest form of the consciousness that you were meant to be when you decided to play the game of life. It kept on getting diluted over many incarnations because the human mind goes through many cycles of conditioning through various eras and yugas, progressing to the current time-space, which we call KALI (Dark) Yuga (Time Space). The journey of the consciousness that you are on can be well aligned with its purity if you can trace the origin of your soul.",
          "That's right: Not all souls originate in the same dimensions of the universe, and it is these differences that make our paths, our purposes, and in turn our personalities so unique and different from each other.",
        ],
      },
      {
        id: "embracing",
        title: "Embracing your Dark Side",
        paragraphs: [
          "TAMAS is a chapter in the journey of your life dedicated to helping you align your path, your personality, and your purpose by tracing the origin of your soul in the various realms of the Universe. Most of us wish to be perceived as good people; nobody wants to show their dark side. And as the body is a master of repression, in our daily lives, we tend to repress our triggers, our inner children, and even unhealed past lives, which are simply the representations of our darkness. At the same time, these aspects continue to magnetize and influence our present reality by unconsciously expressing our aura. These layers of darkness, which cover us in fact, slow down our spiritual growth. The emotional baggage we gather over the years and sometimes lifetimes ensures that we spend time and effort away from the light, even if we, with our willingness, continue trying to literally drag ourselves toward our spiritual goals.",
          "The truth is that the soul is never dark: The very quality of our soul is light, yet across lifetimes, it is covered under layers of darkness that belong to the unfulfilled mind. Hence, the time and energy shift that we are going through requires us to recognize these repressed aspects within that are resistant or passively aggressive, to persist on the path of light. It is time to uncover the true nature of the soul, which operates on the spirit of oneness.",
        ],
      },
    ],
    published: true,
    order: 4,
    seoTitle: "Tamas — Embracing your Dark Side | EKAA Hong Kong",
    seoDescription:
      "A retreat to trace the origin of your soul and recognise the repressed layers that slow your spiritual growth.",
  },

  {
    slug: "insomnia",
    name: "Insomnia",
    subtitle: "A 4-week deep work",
    intro:
      "A four-week course that reconnects mind, body and spirit to uncover and resolve the root causes of insomnia.",
    durationLabel: "4-week course",
    format: "4 weekly sessions · 2 hours each",
    sections: [
      {
        id: "about",
        title: "What this course is about",
        paragraphs: [
          "This is a deep and transformative journey where we will reconnect your mind, body, and spirit to the core of who you are. Each week we will go a little deeper, uncovering and working on the root causes of your insomnia to give you a long-lasting solution. With a combination of individual attention and group work, the healing process will be taken to a whole new level.",
        ],
      },
      {
        id: "experience",
        title: "What you will learn and experience",
        paragraphs: [
          "We will explore the connection between the mind, breath, and beliefs, and how a shift in one brings about a change in the others. You will learn how to decode the mind and uproot deep negative belief systems that may be feeding the problem. We will also work through the fears that are contributing to your insomnia and dive into inner child work to help you create a healthier, more peaceful future.",
        ],
      },
      {
        id: "format",
        title: "Format",
        paragraphs: ["4 weekly sessions of 2 hours each."],
      },
    ],
    published: true,
    order: 5,
    seoTitle: "Insomnia — 4-week course | EKAA Hong Kong",
    seoDescription:
      "A four-week deep course that uncovers the root causes of insomnia through mind, breath, belief and inner-child work.",
  },

  {
    slug: "fractals",
    name: "Fractals",
    subtitle: "The Hidden Design of The Core Child",
    intro:
      "For EKAA graduates and therapists: a workshop that surfaces the invisible pattern still shaping your own healing work.",
    durationLabel: "Workshop",
    format: "Workshop",
    prerequisiteChip: "For EKAA graduates & therapists",
    sections: [
      {
        id: "about",
        title: "About Fractals",
        paragraphs: [
          "Many of us end up in therapy looking for trying to make sense or solve a key issue in our lives, and in the bargain, we become professional healers or therapists ourselves. This journey is often a spiritual eye-opener and comes with more than a fair share of knowledge and understanding.",
          "Yet, there is invariably a key issue that refuses to leave our lives. Healing transforms many things, but the persistent repetitive pattern that reflects our original issue often lingers in our background like an invisible apparition. It ensures that we do not lose track or sight of our core issue with the geometrical profession.",
          "The Fractal Design is a unique workshop meant for EKAA graduates and therapists who have done a good amount of self-work. Yet, a certain facet almost by Divine Design keeps repeating. The workshop aims at discovering, understanding and then bringing back to peace and wholesomeness, that vital missing element of our presence.",
        ],
      },
    ],
    published: true,
    order: 6,
    seoTitle: "Fractals — for EKAA graduates and therapists | EKAA Hong Kong",
    seoDescription:
      "A workshop for EKAA graduates and therapists exploring the persistent pattern that still shapes your healing work.",
  },

  {
    slug: "koshas",
    name: "Koshas",
    intro:
      "A four-day workshop to understand and shift the layers of your being from unconscious patterns to conscious creation.",
    durationLabel: "4 days",
    format: "Workshop",
    sections: [
      {
        id: "about",
        title: "About Koshas",
        paragraphs: [
          "Koshas is a 4 day workshop guiding you to understand and shift the layers of your being from unconscious patterns to conscious creation of your desired reality.",
        ],
      },
    ],
    published: true,
    order: 7,
    seoTitle: "Koshas — four-day workshop | EKAA Hong Kong",
    seoDescription:
      "A four-day workshop that guides you through the layers of your being, from unconscious patterns to conscious creation.",
  },

  {
    slug: "elemental-currents",
    name: "Elemental Currents",
    intro: "",
    durationLabel: undefined,
    format: undefined,
    sections: [],
    // No real description on ekaaindia; stays unpublished until EKAA supplies text.
    published: false,
    order: 8,
    seoTitle: "Elemental Currents | EKAA Hong Kong",
    seoDescription: "Elemental Currents.",
  },

  {
    slug: "the-labyrinth",
    name: "The Labyrinth",
    subtitle: "An immersive retreat",
    intro:
      "An immersive retreat for those at crossroads, ready to release old identities and reconnect with their inner purpose.",
    durationLabel: "Retreat",
    format: "Retreat",
    sections: [
      {
        id: "who",
        title: "Who is this for?",
        bullets: [
          "For those feeling stuck, at crossroads, or searching for deeper meaning and direction",
          "Questioning what is blocking you and how to move forward with clarity",
          "Wanting to release past baggage, old identities, and limiting patterns",
          "Seeking greater peace, harmony, and alignment within yourself and your life",
          "Ready to reconnect with your inner purpose and begin anew",
        ],
      },
      {
        id: "includes",
        title: "This immersive retreat includes",
        bullets: [
          "Guided meditations and therapeutic processes",
          "Deep reflective inner work",
          "The sacred walking of the ancient Labyrinth path",
          "A journey that invites trust in your own path and growth through the process",
        ],
      },
    ],
    published: true,
    order: 9,
    seoTitle: "The Labyrinth — immersive retreat | EKAA Hong Kong",
    seoDescription:
      "An immersive retreat for those at crossroads — guided meditation, inner work and the sacred walking of the ancient Labyrinth path.",
  },

  {
    slug: "circle-of-life",
    name: "Circle of Life",
    intro:
      "A four-day experiential workshop to align with your unique role in the bigger picture, shifting from lack to inner harmony and purpose.",
    durationLabel: "4 days",
    format: "Experiential workshop",
    sections: [
      {
        id: "about",
        title: "About Circle of Life",
        paragraphs: [
          "The Circle of Life is a 4 day experiential workshop that helps you align with your unique role in the bigger picture, shifting from lack to inner harmony and purpose.",
        ],
      },
      {
        id: "for-you",
        title: "Is this for you?",
        paragraphs: [
          "Who says healing can't be fun? Let's once again begin from where it all started…",
          "Connect and rediscover the uncorrupted potential, awe, imagination, and energy of the child-like you!",
          "You have mostly everything, yet feel something is missing… Perhaps it's Motivation, Desire, Creativity, Purpose, or Joy. If this resonates, join us for this workshop!",
        ],
      },
    ],
    published: true,
    order: 10,
    seoTitle: "Circle of Life — four-day workshop | EKAA Hong Kong",
    seoDescription:
      "A four-day experiential workshop to align with your role in the bigger picture and shift from lack to inner harmony and purpose.",
  },

  {
    slug: "core-realignment",
    name: "Core Realignment",
    intro:
      "A process of awakening beyond the limitations of identity — stepping into alignment with your highest potential.",
    durationLabel: "Workshop",
    format: "Workshop",
    sections: [
      {
        id: "about",
        title: "About Core Realignment",
        paragraphs: [
          "Core Realignment is a process of awakening beyond the limitations of identity. What you perceive as \"self\" can often be the very boundary holding you back. Through guided awareness and focused protocols, explore different dimensions of your being. Step into alignment with your highest potential and expanded possibilities.",
        ],
      },
      {
        id: "invitation",
        title: "The Invitation",
        paragraphs: [
          "We are spiritual beings having a human experience, equipped with both primal survival instincts and the profound ability to access our inner Divine intelligence. Life unfolds as a dynamic interplay between destiny and free will. Within you exist untapped cosmic resources—waiting to be accessed, understood, and expressed.",
        ],
      },
      {
        id: "experience",
        title: "What you will experience",
        bullets: [
          "Break free from limiting identity patterns",
          "Understand and reframe past imprints and deviations",
          "Access your inner intelligence and creative power",
          "Explore the concept of One Self, Infinite Possibilities",
          "Gain insight into energy awareness & the morphogenetic field",
          "Step into alignment with your highest potential",
        ],
      },
      {
        id: "shift",
        title: "The Shift",
        bullets: [
          "From being unconsciously driven by the past to consciously designing your future",
          "From limitation to expansion",
          "From identity to infinite possibility",
        ],
      },
    ],
    published: true,
    order: 11,
    seoTitle: "Core Realignment workshop | EKAA Hong Kong",
    seoDescription:
      "A workshop to move beyond limiting identity patterns and step into alignment with your highest potential — Core Realignment.",
  },
];
