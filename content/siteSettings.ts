import type { SiteSettings } from "@/lib/types";

// Single source for cross-cutting copy. Stats pre-filled with the figures the
// approved mockup shows (the global ekaaindia.com totals); EKAA can override
// per-region here when Hong Kong-specific numbers are ready. Any missing stat
// value hides the whole numbers band — the band only renders if all six are set.
export const siteSettings: SiteSettings = {
  whatsappNumber: "919833402654",
  email: "support@ekaa.global",
  studentPortalUrl: "https://www.ekaa.global/studentportal/login",

  socials: {
    fb: "https://www.facebook.com/share/1LQY2EvYNu/?mibextid=wwXIfr",
    ig: "https://www.instagram.com/ekaa_institute?igsh=OTJneW5xM3RtcGV0",
    in: "https://www.linkedin.com/in/yuvraj-kapadia-ekaa",
  },

  stats: {
    country: 6,
    city: 27,
    center: 7,
    trainers: 70,
    therapists: 457,
    users: 14122,
  },
};
