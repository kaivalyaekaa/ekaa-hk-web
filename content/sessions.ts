import type { Session } from "@/lib/types";

// Production data is empty until EKAA supplies real Hong Kong dates (brief §7).
// In development we load `sessions.sample.ts` through a top-level
// `process.env.NODE_ENV` guard — Next.js replaces that constant at compile
// time, so Webpack/Turbopack tree-shakes both the require and the sample file
// out of the production bundle. Verify with `npm run build`: schedule-laptop
// sample dates should appear only on `npm run dev`.
let runtimeSessions: Session[] = [];

if (process.env.NODE_ENV === "development") {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require("./sessions.sample") as typeof import("./sessions.sample");
  runtimeSessions = mod.sampleSessions;
}

export const sessions: Session[] = runtimeSessions;
