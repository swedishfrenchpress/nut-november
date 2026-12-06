import type { PrizeKey } from "../context/DonationsContext";

/** Tuesday, December 8, 2026 at 16:00 UTC. */
export const CEREMONY_LABEL = "Tuesday, December 8, 16:00 UTC";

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
    tagline: "A mint reserve guarded by a blind zero-knowledge co-signer",
    site: "github.com/mvuk/cashu-blind-cosigner",
    image: "/ceremony/blind-cosigner.jpg",
    fit: "contain",
  },
  nutcheck: {
    name: "NutCheck.org",
    tagline: "Checks whether Cashu mints follow the rules",
    site: "nutcheck.org",
    image: "/ceremony/nutcheck.jpg",
  },
  hashu: {
    name: "Hashu",
    tagline: "Chaumian vouchers for hashrate",
    site: "mint.hashu.io",
    image: "/ceremony/hashu.jpg",
  },
  cashuCard: {
    name: "Cashu Card",
    tagline: "Cashu, now on a card",
    site: "cashucard.org",
    image: "/ceremony/cashucard.jpg",
  },
  hardwareOneLab: {
    name: "Hardware One Lab",
    tagline: "Hardware-backed Cashu P2PK signing",
    site: "github.com/Codepocketdev/hardware-one-lab",
    image: "/ceremony/hardware-one-lab.jpg",
  },
} satisfies Record<string, Project>;

/** Who won what. Announced from the smallest packet up to the Golden Nut. */
export const winners: { prize: PrizeKey; project: Project }[] = [
  { prize: "fresh", project: projects.giveswipe },
  { prize: "design", project: projects.bellota },
  { prize: "nuttiest", project: projects.nutcade },
  { prize: "hardest", project: projects.blindCosigner },
  { prize: "golden", project: projects.beepos },
];

export const honorableMentions: Project[] = [
  projects.nutcheck,
  projects.hashu,
  projects.cashuCard,
  projects.hardwareOneLab,
];

/** Builders showing their projects on the call, in speaking order. The demos
 *  open the call, before any award, so never print a result here. */
export const presenters: Project[] = [
  projects.hardwareOneLab,
  projects.blindCosigner,
  projects.beepos,
  projects.nutcheck,
];
