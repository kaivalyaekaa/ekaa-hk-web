// Legal pages (Privacy, Terms). Each page is BUILT per Part 2 §A3, but ships
// with `approved: false` until EKAA has reviewed the HK adaptation. When
// unapproved the page renders a one-line holding paragraph and adds
// `robots: noindex`. The footer "Legal" column links always resolve so the
// enquiry form's "Privacy" link never 404s.
//
// Bracketed items from the source drafts ([date], [EKAA Hong Kong legal entity
// name], [brackets]) are stripped — their enclosing sentence is also dropped
// per the brief rule "a bracketed item hides its sentence; never show
// brackets". Review-note quotes (lines starting with ">") are omitted
// entirely.

export type LegalSection = { id: string; title: string; paragraphs?: string[]; bullets?: string[] };

export type LegalDoc = {
  slug: "privacy" | "terms";
  eyebrow: string;
  title: string;
  lead: string;
  lastUpdated?: string;
  approved: boolean;
  importantNotice?: string;
  sections: LegalSection[];
  contactLine: string;
};

const PRIVACY: LegalDoc = {
  slug: "privacy",
  eyebrow: "Data protection & privacy",
  title: "Privacy Policy",
  lead:
    "Your privacy matters to us. This policy explains what personal data EKAA Hong Kong collects through this website, why, and how you can access or correct it.",
  approved: false,
  sections: [
    {
      id: "who-we-are",
      title: "Who we are",
      paragraphs: [
        "This website (ekaahk.com) is operated by EKAA Hong Kong (\"EKAA Hong Kong\", \"we\", \"us\"), part of the EKAA group, which offers training in Integrated Clinical Hypnotherapy, DECODE, TASSO and experiential workshops. We never sell or rent your personal data.",
      ],
    },
    {
      id: "what-we-collect",
      title: "What we collect",
      paragraphs: [
        "When you send an enquiry or contact form we collect: your name, phone or WhatsApp number, email address, the programme or session you asked about, and any message you choose to write. Our website also records technical data such as IP address, browser and device type, and pages visited.",
        "We do not take payments on this website and we do not ask for identity documents, dates of birth or health information. Please do not include sensitive personal information (for example health details) in the message box.",
      ],
    },
    {
      id: "how-we-collect",
      title: "How we collect it",
      paragraphs: [
        "Directly from you, when you complete a form or contact us by WhatsApp or email; and automatically, through server logs and the cookies described in the Cookies and analytics section.",
      ],
    },
    {
      id: "why-we-use",
      title: "Why we use it",
      paragraphs: ["We use your personal data to:"],
      bullets: [
        "reply to your enquiry and give you information about the programmes and dates you asked about;",
        "arrange your registration if you decide to join a programme;",
        "keep a record of enquiries so we can follow up and improve our service;",
        "keep the website secure and working properly.",
      ],
    },
    {
      id: "marketing",
      title: "Direct marketing",
      paragraphs: [
        "We will only send you news about upcoming programmes, workshops or newsletters if you have agreed to receive them. You can withdraw your consent at any time, free of charge, by replying \"STOP\" on WhatsApp, using the unsubscribe link in an email, or writing to support@ekaa.global.",
      ],
    },
    {
      id: "sharing",
      title: "Who we share it with",
      paragraphs: ["We share your data only as needed to deal with your enquiry or registration:"],
      bullets: [
        "EKAA trainers and staff who run the programme you asked about;",
        "the EKAA group's head office team in India, who manage enquiries, scheduling and certification on our behalf;",
        "service providers who host this website, send our emails and provide WhatsApp messaging, under confidentiality obligations;",
        "authorities, where the law requires it.",
      ],
    },
    {
      id: "transfers",
      title: "Transfers outside Hong Kong",
      paragraphs: [
        "Some of the people and services above are located outside Hong Kong (including India, and the countries where our hosting, email and messaging providers operate). By sending us your details you understand that your data may be processed there. We take reasonable steps to make sure it is protected to a standard comparable to this policy.",
      ],
    },
    {
      id: "security-retention",
      title: "Security and retention",
      paragraphs: [
        "We protect your data with encrypted connections (HTTPS), restricted access for authorised staff only, and secure hosting. We keep enquiry records for a limited period after our last contact with you, then delete them, unless you become a student, in which case student records are kept as long as needed for training and certification.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies and analytics",
      paragraphs: [
        "This website uses only the cookies needed for it to work and, if enabled, anonymous traffic analytics to understand which pages are useful. You can block cookies in your browser; the site will still work.",
      ],
    },
    {
      id: "rights",
      title: "Your rights: access and correction",
      paragraphs: [
        "You may ask to see the personal data we hold about you and to have it corrected. Write to support@ekaa.global with the subject \"Data access request\" or \"Data correction request\". We will reply within 40 days, as the Ordinance requires. We may charge a reasonable fee for an access request, and will tell you the amount first.",
      ],
    },
    {
      id: "under-18",
      title: "Under-18s",
      paragraphs: [
        "Our programmes are for adults aged 18 and above. We do not knowingly collect personal data from anyone under 18 without the consent of a parent or guardian.",
      ],
    },
    {
      id: "changes",
      title: "Changes and contact",
      paragraphs: [
        "We may update this policy; the new version will appear on this page with a new \"Last updated\" date.",
        "Questions, or requests about your data: support@ekaa.global.",
      ],
    },
  ],
  contactLine: "Questions about your data? Write to support@ekaa.global.",
};

const TERMS: LegalDoc = {
  slug: "terms",
  eyebrow: "Student terms",
  title: "Terms & Conditions",
  lead:
    "Please read these terms before using this website or registering for an EKAA Hong Kong programme.",
  approved: false,
  importantNotice:
    "EKAA provides educational courses, self-development workshops and certification programmes. Taking part in an EKAA programme is not medical treatment, psychiatric therapy or clinical diagnosis, and does not replace advice from a doctor or other qualified health professional.",
  sections: [
    {
      id: "about",
      title: "About these terms",
      paragraphs: [
        "These terms apply between you and EKAA Hong Kong (\"EKAA Hong Kong\", \"we\"). By using ekaahk.com or registering for a programme, you agree to them. If you do not agree, please do not use the site or register.",
      ],
    },
    {
      id: "disclaimer",
      title: "Educational and health disclaimer",
      bullets: [
        "EKAA courses teach Integrated Clinical Hypnotherapy, regression therapy, mind sciences and personal growth as complementary education.",
        "Nothing on this website or in our sessions, recordings or manuals is medical, psychiatric or psychological advice. Never disregard medical advice or delay treatment because of something learned at EKAA.",
        "Experiential exercises (such as guided meditation, hypnosis demonstrations, regression or inner child work) are voluntary. You are responsible for your own physical, mental and emotional wellbeing while taking part, and should tell your trainer about anything that may affect your participation.",
      ],
    },
    {
      id: "eligibility",
      title: "Eligibility",
      paragraphs: [
        "You must be 18 or older to register. Anyone under 18 may join only with written consent from a parent or legal guardian, where the programme allows it. You agree to give accurate information when you register.",
      ],
    },
    {
      id: "registration",
      title: "Registration and enrolment",
      bullets: [
        "Registration is confirmed only when EKAA Hong Kong confirms it to you in writing (email or WhatsApp) and the fee is paid.",
        "Levels build on each other: Levels 2–5, TASSO modules and specialisations require completion of the earlier levels and, where applicable, the case submissions described on the Roadmap page.",
        "To qualify for a certificate you must attend at least 90% of the live contact hours of each level.",
        "We may change dates, timings, venue or trainer if needed. We will tell you as early as we can.",
      ],
    },
    {
      id: "fees",
      title: "Fees and payment",
      paragraphs: [
        "Fees are shown in Hong Kong dollars (HK$) and confirmed to you before you pay. Full payment, or the agreed instalment, is due before the programme starts.",
      ],
    },
    {
      id: "cancellation",
      title: "Cancellation, transfer and refunds",
      bullets: [
        "If you cancel at least 7 days before the start date, we will refund your fee less an administration charge of 15%.",
        "If you cancel within 7 days of the start, or do not attend, the fee is not refundable. You may ask to transfer to a later batch, subject to seats and approval, or transfer your place to another participant.",
        "If we cancel a programme, you may choose a full refund or a transfer to another date at no extra cost.",
        "Approved refunds are paid within 10–14 business days by the original payment method.",
      ],
    },
    {
      id: "ip",
      title: "Intellectual property",
      paragraphs: [
        "All course content, manuals, recordings, names and logos belong to EKAA. You may not record, copy, share or sell any course material without written permission. Breaches may lead to removal from the programme, cancellation of certification and legal action.",
      ],
    },
    {
      id: "conduct",
      title: "Code of conduct",
      paragraphs: [
        "Students and practitioners must act ethically, keep client and classmate information confidential, and treat everyone with respect. Harassment, discrimination, abusive behaviour or soliciting other participants is not allowed. We may remove anyone who breaks this code, without refund.",
      ],
    },
    {
      id: "certification",
      title: "Certification",
      paragraphs: [
        "Certificates are issued only to students who meet the attendance, evaluation and case-submission requirements. Certificates can be verified using their certificate ID. EKAA may revoke a certificate for proven misconduct, fraud or serious ethical breaches.",
      ],
    },
    {
      id: "liability",
      title: "Limitation of liability",
      paragraphs: [
        "To the extent permitted by Hong Kong law, EKAA is not liable for indirect or consequential loss arising from taking part in a programme or relying on information on this website. Our total liability for any claim is limited to the fees you paid for the programme concerned. Nothing in these terms excludes liability that cannot be excluded by law.",
      ],
    },
    {
      id: "law",
      title: "Governing law",
      paragraphs: [
        "These terms are governed by the laws of the Hong Kong Special Administrative Region, and the courts of Hong Kong have jurisdiction.",
      ],
    },
    {
      id: "contact",
      title: "Contact",
      paragraphs: ["Questions? support@ekaa.global."],
    },
  ],
  contactLine: "Questions about these terms? Write to support@ekaa.global.",
};

export const legalPages: Record<"privacy" | "terms", LegalDoc> = {
  privacy: PRIVACY,
  terms: TERMS,
};

export const legalHoldingMessage =
  "Our full policy is being finalised. For any question in the meantime, write to support@ekaa.global.";
