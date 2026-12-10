// Verbatim from docs/content-source/about.md (ekaaindia.com/about, read 2 Dec 2026).
// Director photos: Yuvraj's asset ships; Abhishek and Priya have no photo
// (photoBase undefined → the photo slot is hidden, bio still renders).
// Affiliation descriptions are shortened to the first sentence on the HK site.

export type Director = {
  id: string;
  name: string;
  role: string;
  photoBase?: string;
  paragraphs: string[];
};

export type Affiliation = {
  name: string;
  firstSentence: string;
  url: string;
  /** Logo stem under /public/assets/media/ (e.g. "affiliation-1" →
     /assets/media/affiliation-1.png). Omit to render the row without a
     logo (Part 4 §4 empty-slot rule). */
  logo?: string;
};

export const about = {
  // "Who we are" — verbatim from ekaaindia.com/about and
  // ekaaindia.com/ekaa-trainer. No founding year is stated on either
  // page, so none is asserted here.
  whoWeAre: [
    "EKAA is an institute of Integrated Clinical Hypnotherapy. We train therapists — from a first course in how the subconscious works through to full clinical certification — and we run experiential programmes for people who aren't training professionally but want to understand themselves better.",
    "The institute was previously known as CHII. Its present form was shaped by three directors: Yuvraj Kapadia, who founded it; Priya KP, Director since 2011, who led the change from CHII to EKAA; and Abhishek Kapadia, who joined in 2015 and has driven its growth beyond India.",
    "Certification here is not a formality. Every EKAA graduate's final interview is conducted personally by Priya KP, the institute's certifying authority — a step that has never been delegated, however far the institute has grown.",
    "Our founder is one of only five trainers worldwide recognised by TASSO International, and has represented EKAA at successive World Congresses on Regression Therapy. EKAA's work has been brought into organisations including Fidelity Investments, HSBC and the TAJ Group of Hotels.",
  ],

  presence:
    "EKAA has taught in Hong Kong before — our founder has been a keynote trainer here, as in Dubai, Singapore and Bangkok.",
  // PENDING EKAA: a closing positioning sentence belongs here, saying what
  // EKAA Hong Kong actually is — a permanent entity, a recurring
  // programme, or something looser. Draft for EKAA to approve or replace:
  // "EKAA Hong Kong gives that work a permanent home."
  // Do NOT render this until EKAA confirms it. It is the site's whole
  // positioning claim and nobody has signed it off.

  vision:
    "A world where every person lives with emotional clarity, inner peace, and holistic well-being.",
  mission:
    "To spread self-healing and conscious living through professional hypnotherapy education and awareness programs.",

  directors: [
    {
      id: "yuvraj",
      name: "Yuvraj Kapadia",
      role: "Founder-Director",
      photoBase: "yuvraj-kapadia",
      paragraphs: [
        "Yuvraj Kapadia, a gold medalist in Microbiology from Mumbai University, began his career as a financial expert before dedicating his life to empowering minds. Today, he is a globally respected hypnotherapy and regression training expert who encourages independent thinking and self-liberation from limiting beliefs and conditioning.",
        "He has conducted transformational workshops for leading organizations such as Fidelity Investments, HSBC, and the TAJ Group of Hotels. Internationally, he has been a keynote trainer in cities like Dubai, Singapore, Hong Kong, and Bangkok.",
        "A distinguished global Trainer member of TASSO International, Dr. Kapadia is one of only five trainers worldwide recognized by the institute. He has represented EKAA (formerly CHII) at multiple World Congresses on Regression Therapies (WCRT), presenting pioneering work on emotional empowerment, parallel realities, and the body–mind connection in healing.",
        "His visionary leadership continues to shape EKAA's mission to spread conscious transformation across the world.",
      ],
    },
    {
      id: "abhishek",
      name: "Abhishek Kapadia",
      role: "Director",
      paragraphs: [
        "Abhishek took on the role of Strategic Business Head at EKAA in January 2015 with a single, powerful vision—to scale EKAA into a global benchmark for holistic wellness and alternative healing. Over the years, he has transformed that vision into a thriving reality, leading EKAA through an era of unprecedented growth, innovation, and international recognition.",
        "With a forward-thinking, entrepreneurial approach, Abhishek has expanded EKAA's presence to new territories across the world, including Oman, Kenya, Singapore, Lebanon, and the United States, while strengthening its strongholds in Dubai and Hong Kong. His leadership has redefined the organization's global strategy, opening doors to new business ventures, partnerships, and opportunities that align with EKAA's mission to touch lives through integrated healing practices.",
        "A firm believer in the power of accessibility and technology, Abhishek has spearheaded EKAA's digital transformation—building a robust online presence and virtual learning platforms that have made EKAA's programs available to students and practitioners worldwide. His focus on innovation and scalability has not only streamlined operations but has also elevated EKAA's reputation as a trusted and forward-looking institution in the holistic wellness space.",
        "Guided by his vision of making alternative healing a mainstream and respected discipline, Abhishek continues to lead EKAA with passion, strategic insight, and a relentless drive for excellence. Under his stewardship, EKAA is poised to reach new heights, becoming the global leader in holistic wellness education and services.",
      ],
    },
    {
      id: "priya",
      name: "Priya KP",
      role: "Director",
      paragraphs: [
        "Priya has been an integral force behind EKAA's evolution and expansion since officially stepping into her role as Director in 2011. With a Master's degree in Microbiology from Bangalore University and an Advanced Diploma in Psychology and Counselling from ICI, Sydney, she brings a unique combination of scientific insight and therapeutic depth to EKAA's leadership.",
        "Priya has been central to shaping the organization's internal structure, philosophy, and offerings. She was instrumental in guiding the transformation from CHII to EKAA, laying the groundwork for what has now become a globally respected institution in Integrated Clinical Hypnotherapy.",
        "As the head of quality control across EKAA, Priya ensures that the highest standards are maintained across all programs, trainers, and student experiences. She is also the certifying authority for all EKAA graduates and personally conducts the final interviews with each student—an essential step that reflects her unwavering commitment to professional integrity and the transformative power of the work.",
        "She is the visionary behind many of EKAA's signature retreats and specialized modules, designing immersive experiences that blend therapeutic rigor with personal growth. Her creativity and precision have led to the development of breakthrough programs that address emotional healing, trauma release, and mind-body wellness.",
        "Priya's work extends beyond operations—she actively engages in global conversations around mental health, family systems, and early childhood development. Her incorporation of expressive modalities such as Movement Therapy adds a dynamic dimension to EKAA's approach, making it truly holistic and future-ready.",
        "With deep dedication, clarity of purpose, and a hands-on leadership style, Priya continues to shape EKAA's journey toward becoming the world's leading institution in holistic healing and Integrated Clinical Hypnotherapy.",
      ],
    },
  ] as Director[],

  affiliations: [
    {
      name: "Hypnosis Alliance",
      firstSentence:
        "The International Medical and Dental Hypnotherapy Association connects individuals with certified hypnotherapists trained to support healing and wellness.",
      url: "https://hypnosisalliance.com/",
      logo: "affiliation-1",
    },
    {
      name: "Tasso International",
      firstSentence:
        "Tasso International offers a 1 to 1.5-year training in Transpersonal Regression Therapy, combining online and in-person modules.",
      url: "https://www.tassointernational.com/",
      logo: "affiliation-2",
    },
    {
      name: "Earth Association",
      firstSentence:
        "The Earth Association for Regression Therapy (EARTh) is a global organization promoting high standards in regression therapy.",
      url: "https://earthassociation.org/",
      logo: "affiliation-3",
    },
    {
      name: "American Hypnosis Association",
      firstSentence:
        "The American Hypnosis Association (AHA) is a national association of hypnotherapists, other professionals and, private persons interested in hypnosis and related fields.",
      url: "https://hypnosis.edu/aha/",
      logo: "affiliation-4",
    },
    {
      name: "International Association For Counselling",
      firstSentence:
        "The International Association for Counselling (IAC) is the world body for the counselling profession.",
      url: "https://www.iac-irtac.org/",
      logo: "affiliation-5",
    },
    {
      name: "International Practitioners Of Holistic Medicine",
      firstSentence:
        "International Practitioners of Holistic Medicine (IPHM) is one of the world's leading independent accreditation boards for holistic therapists, healers, and training providers.",
      url: "https://www.iphm.co.uk/",
      logo: "affiliation-6",
    },
    {
      name: "International Hypnosis Association",
      firstSentence:
        "The International Hypnosis Association (IHA) provides credentialing and certification for Hypnotherapists, NLP Practitioners, and NLP Master Practitioners around the world, with members in over 60 countries.",
      url: "https://hypnosiscredentials.com/",
      logo: "affiliation-7",
    },
  ] as Affiliation[],

  franchiseeTeaser:
    "Connect with an EKAA certified franchisee and begin your journey toward growth, healing, and transformation.",
};
