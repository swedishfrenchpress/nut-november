import type { PrizeKey } from "../context/DonationsContext";

/** Tuesday, December 8, 2026 at 16:00 UTC. */
export const CEREMONY_LABEL = "Tuesday, December 8, 16:00 UTC";
export const CEREMONY_STARTS_AT = Date.UTC(2026, 11, 8, 16);

export interface Project {
  name: string;
  /** One line of context, in the project's own words where possible. */
  tagline: string;
  /** Where to find it, printed under the picture. */
  site: string;
  /** A screenshot or photo in public/ceremony; no image falls back to a card. */
  image?: string;
  /** "contain" for pictures that can't lose their edges (slides, diagrams). */
  fit?: "cover" | "contain";
}

export const projects = {
  beepos: {
    name: "Beepos",
    tagline: "The cash register from the future",
    site: "beepos.sbd.design",
    image: "/ceremony/beepos-about.jpg",
  },
  bellota: {
    name: "Bellota",
    tagline: "A Cashu wallet where your sats are acorns",
    site: "bellotacashu.vercel.app",
    image: "/ceremony/bellota.jpg",
  },
  giveswipe: {
    name: "GiveSwipe",
    tagline: "Swipe right to give a nickel to charity",
    site: "giveswipe.cartercole.net",
    image: "/ceremony/giveswipe.jpg",
  },
  nutcade: {
    name: "Nutcade",
    tagline: "A Cashu wallet with a 1980s arcade built in",
    site: "github.com/Random21m/nutcade",
  },
  blindCosigner: {
    name: "Cashu Blind Cosigner",
    tagline: "A mint whose reserve only moves when a co-signer that never sees the payment signs off",
    site: "github.com/mvuk/cashu-blind-cosigner",
    image: "/ceremony/blind-cosigner.jpg",
    fit: "contain",
  },
  nutcheck: {
    name: "NutCheck.org",
    tagline: "Tests every Cashu mint and grades whether it follows the rules",
    site: "nutcheck.org",
    image: "/ceremony/nutcheck-hero.jpg",
  },
  hashu: {
    name: "Hashu",
    tagline: "Buy bitcoin mining hashrate as ecash, redeem it whenever you like",
    site: "mint.hashu.io",
    image: "/ceremony/hashu-hero.jpg",
  },
  cashuCard: {
    name: "Cashu Card",
    tagline: "Ecash on a tap-to-pay card that works offline",
    site: "cashucard.org",
    image: "/ceremony/cashucard.jpg",
  },
  hardwareOneLab: {
    name: "Hardware One Lab",
    tagline: "Ecash locked to a hardware wallet, spent with a button press",
    site: "github.com/Codepocketdev/hardware-one-lab",
    image: "/ceremony/hardware-one-lab.jpg",
  },
} satisfies Record<string, Project>;

/**
 * The final pool, frozen so the call never depends on a live API. OpenCash's
 * 400,000 sats are split per prize (src/app/lib/donations.ts) and the 32
 * community donations, 1,315,043 sats as of Dec 6, 2026, are shared evenly
 * across the five: 263,008 each. Check api.nutnovember.org/donations before
 * the call and update if anyone donated since.
 */
export const community = { donors: 32, sats: 1_315_043 };

/** Who won what. Announced from the smallest packet up to the Golden Nut. */
export const winners: { prize: PrizeKey; project: Project; sats: number }[] = [
  { prize: "fresh", project: projects.giveswipe, sats: 313_008 },
  { prize: "design", project: projects.bellota, sats: 313_008 },
  { prize: "nuttiest", project: projects.nutcade, sats: 313_008 },
  { prize: "hardest", project: projects.blindCosigner, sats: 363_008 },
  { prize: "golden", project: projects.beepos, sats: 413_008 },
];

/** Each mention says, in one line, why it caught the judges' eye. */
export const honorableMentions: { project: Project; why: string }[] = [
  { project: projects.nutcheck, why: "It graded 35 mints so you don't have to." },
  { project: projects.hashu, why: "Hashrate you can hold as ecash. We didn't see that coming." },
  { project: projects.cashuCard, why: "Ecash you can tap, even with no signal." },
  { project: projects.hardwareOneLab, why: "Ecash that needs a button press on real hardware to spend." },
];

/** Builders showing their projects on the call, in speaking order. The demos
 *  open the call, before any award, so never print a result here. */
export const presenters: Project[] = [
  projects.hardwareOneLab,
  projects.blindCosigner,
  projects.beepos,
  projects.nutcheck,
  projects.giveswipe,
];
