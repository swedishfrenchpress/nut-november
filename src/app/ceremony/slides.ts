import type { PrizeKey } from "../context/DonationsContext";

/** Tuesday, December 8, 2026 at 16:00 UTC. */
export const CEREMONY_LABEL = "Tuesday, December 8, 16:00 UTC";

/** Who won what. Announced from the smallest packet up to the Golden Nut. */
export const winners: { prize: PrizeKey; project: string }[] = [
  { prize: "fresh", project: "Giveswipe" },
  { prize: "design", project: "Bellota" },
  { prize: "nuttiest", project: "Nutcade" },
  { prize: "hardest", project: "Cashu Blind Cosigner" },
  { prize: "golden", project: "Beepos" },
];

export const honorableMentions: { project: string; note?: string }[] = [
  { project: "NutCheck.org" },
  { project: "Hashu" },
  { project: "Cashu Card" },
  { project: "Hardware One Lab", note: "Hardware-backed Cashu P2PK signing" },
];

/** Builders showing their projects on the call, in speaking order. */
export const presenters: { project: string; note: string }[] = [
  { project: "Hardware One Lab", note: "Honorable mention" },
  { project: "Cashu Blind Cosigner", note: "Hardest Nut to Crack" },
  { project: "Beepos", note: "The Golden Nut" },
  { project: "NutCheck", note: "Honorable mention" },
];
