"use client";

import { CSSProperties, ReactNode, useId } from "react";
import Image from "next/image";
import { prizeCards, type PrizeCardData } from "../components/prize-card/prizes";
import { CEREMONY_LABEL, community, honorableMentions, presenters, winners, type Project } from "./slides";
import "./ceremony.css";

// The deck is one 16:9 stage. Every size inside it is in cqw (1% of the
// stage's width), so the same frame renders on the shared screen, a
// projector, or as a thumbnail in the presenter window.

/*
 * Type system. Two families, six roles, nothing in between.
 *
 * Sauce TM is the voice and only ever appears very large:
 *   XL  14cqw  the wordmark, the foil prize words, the finale, "But first"
 *   L    9cqw  slide headings, winner and presenter names
 *
 * Archivo carries everything else:
 *   label   1.6cqw  bold, condensed, caps: cues and the footer
 *   body    2.2cqw  medium: taglines, blurbs, captions
 *   title   3cqw    bold: prize titles, list items, project names
 *   figure  3.4cqw  extra bold, expanded: sat amounts
 */
const DISPLAY_XL = 14;
const DISPLAY_L = 9;
const sauce: CSSProperties = { fontFamily: "var(--font-sauce-tm)", letterSpacing: "0.03em", lineHeight: 0.92 };
const displayL: CSSProperties = { ...sauce, fontSize: `${DISPLAY_L}cqw` };
const type = {
  label: "text-[1.6cqw] font-bold font-stretch-condensed uppercase tracking-[0.06em] leading-none",
  body: "text-[2.2cqw] font-medium leading-snug",
  title: "text-[3cqw] font-bold leading-tight",
  figure: "text-[3.4cqw] font-extrabold font-stretch-expanded leading-none tabular-nums",
};

export type Slide = {
  /** Printed small at the foot of the slide. */
  band: string;
  /** How many key presses the slide takes; each step after 0 reveals more. */
  steps?: number;
  /** What each step shows, for the presenter window. */
  stepLabels?: string[];
  /** Speaker notes for the presenter window. Never shown on stage. */
  notes?: string;
  render: (step: number) => ReactNode;
};

function prize(key: string): PrizeCardData {
  return prizeCards.find((p) => p.key === key)!;
}

const sats = (n: number) => n.toLocaleString("en-US");
const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

function buildSlides(): Slide[] {
  const prizeSlides: Slide[] = winners.flatMap((w, i): Slide[] => {
    const band = `Prize ${i + 1} of ${winners.length}`;
    const p = prize(w.prize);
    const notes = `${p.title}: ${w.project.name}, ${sats(w.sats)} sats. Paste ${w.project.site} in the chat after the reveal.`;
    // The troll: the Golden Nut stops on "And the winner is", cuts to the
    // sponsors, then comes back to the same screen, a drumroll, the winner
    // filling the stage, and finally their card.
    if (w.prize === "golden") {
      return [
        {
          band,
          notes: "Build it up, then cut away to the sponsors.",
          stepLabels: ["Golden Nut, and the winner is"],
          render: () => <PrizeSlide prize={p} />,
        },
        {
          band: "A word from our sponsors",
          steps: 2,
          stepLabels: ["But first", "Our sponsors"],
          notes: `OpenCash: 400,000 sats into the pool. Nodesignal: 400,000 sats for the Value4Value track. ${community.donors} community donations added ${sats(community.sats)} sats.`,
          render: (step) => <SponsorsSlide step={step} />,
        },
        {
          band,
          steps: 4,
          stepLabels: ["Golden Nut, and the winner is", "Drumroll", `${w.project.name} fills the stage`, `${w.project.name} card`],
          notes,
          render: (step) =>
            step === 2 ? (
              <FinaleSlide prize={p} winner={w} />
            ) : step === 3 ? (
              <ProjectSlide project={w.project} prize={p} sats={w.sats} />
            ) : (
              <PrizeSlide prize={p} drumroll={step === 1} />
            ),
        },
      ];
    }
    return [
      {
        band,
        steps: 2,
        stepLabels: [`${p.title}, sealed`, `${w.project.name} revealed`],
        notes,
        render: (step) => (step > 0 ? <ProjectSlide project={w.project} prize={p} sats={w.sats} /> : <PrizeSlide prize={p} />),
      },
    ];
  });

  return [
    { band: "Award ceremony", stepLabels: ["Title"], notes: "Welcome everyone. Demos first, then honorable mentions, then the five prizes.", render: () => <TitleSlide /> },
    { band: "Tonight", stepLabels: ["Agenda"], render: () => <AgendaSlide /> },
    { band: "Show and tell", stepLabels: ["The demos"], render: () => <ShowAndTellSlide /> },
    ...presenters.map((p, i) => ({
      band: `Show and tell, ${i + 1} of ${presenters.length}`,
      stepLabels: [`Now presenting ${p.name}`],
      notes: `Hand over to ${p.name}. Paste ${p.site} in the chat.`,
      render: () => <ProjectSlide project={p} upNext={presenters[i + 1]?.name ?? "Honorable mentions"} />,
    })),
    { band: "Honorable mentions", stepLabels: ["Honorable mentions"], render: () => <MentionsSlide /> },
    ...honorableMentions.map((m, i) => ({
      band: `Honorable mention, ${i + 1} of ${honorableMentions.length}`,
      stepLabels: [m.name],
      notes: `${m.name}. Paste ${m.site} in the chat.`,
      render: () => <ProjectSlide project={m} />,
    })),
    ...prizeSlides,
    { band: "The winners", stepLabels: ["All five winners"], render: () => <RecapSlide /> },
    { band: "Thank you", stepLabels: ["Thank you"], render: () => <ClosingSlide /> },
  ];
}

export const slides = buildSlides();
/** Every key press is one frame: a slide, or one step of a slide's reveal. */
export const frames = slides.flatMap((slide, s) => Array.from({ length: slide.steps ?? 1 }, (_, step) => ({ s, step })));

export function describeFrame(frame: number) {
  const f = frames[frame];
  if (!f) return "End of the deck";
  const slide = slides[f.s];
  return slide.stepLabels?.[f.step] ?? slide.band;
}

/** One full-bleed slide for one frame, sized to its container's width. */
export function Stage({ frame }: { frame: number }) {
  const { s, step } = frames[frame];
  const slide = slides[s];
  return (
    <div className="relative flex aspect-video w-full flex-col overflow-hidden bg-cream-deep text-bark" style={{ containerType: "inline-size" }}>
      {/* key replays the entrance once per slide, not per reveal step */}
      <section key={s} aria-live="polite" className="relative isolate flex min-h-0 flex-1 flex-col items-center justify-center px-[6cqw] pt-[2.4cqw] text-center">
        {slide.render(step)}
      </section>
      <div className={`flex items-center justify-between px-[4cqw] pb-[2cqw] text-bark/70 ${type.label}`}>
        <p>{slide.band}</p>
        <p className="tabular-nums">
          {s + 1} / {slides.length}
        </p>
      </div>
    </div>
  );
}

/* Slides */

function TitleSlide() {
  return (
    <>
      <FoilWord finish="gold" size={DISPLAY_XL}>
        NUT
        <br />
        NOVEMBER
      </FoilWord>
      <p className="ceremony-enter-2 mt-[2.4cqw] text-pumpkin" style={displayL}>
        Award ceremony
      </p>
      <p className={`ceremony-enter-3 mt-[1.6cqw] ${type.body}`}>{CEREMONY_LABEL}</p>
      <Sticker />
    </>
  );
}

function AgendaSlide() {
  const items = [
    ["Show and tell", `${presenters.length} builders demo what they made`],
    ["Honorable mentions", `${honorableMentions.length} projects we loved`],
    ["The winners", `${winners.length} prizes, from Freshly Minted to the Golden Nut`],
  ];
  return (
    <>
      <Heading>Tonight</Heading>
      <ol className="ceremony-enter-2 mt-[3.4cqw] w-full max-w-[80cqw] text-left">
        {items.map(([title, note]) => (
          <li key={title} className="flex items-baseline justify-between gap-[3cqw] border-t-[0.3cqw] border-bark py-[2cqw] last:border-b-[0.3cqw]">
            <span className={`whitespace-nowrap ${type.title}`}>{title}</span>
            <span className={`whitespace-nowrap text-bark/85 ${type.body}`}>{note}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

function MentionsSlide() {
  return (
    <>
      <Heading>Honorable mentions</Heading>
      <p className={`ceremony-enter-2 mt-[2.4cqw] text-bark/85 ${type.body}`}>
        {NUMBER_WORDS[honorableMentions.length]} projects we loved, one at a time.
      </p>
    </>
  );
}

/** A prize before its winner: the foil word, what it's for, a sealed card. */
function PrizeSlide({ prize, drumroll = false }: { prize: PrizeCardData; drumroll?: boolean }) {
  return (
    <>
      <FoilWord finish={prize.finish} size={DISPLAY_XL}>
        {prize.word}
      </FoilWord>
      <div className="mt-[2.4cqw] grid w-full grid-cols-[1fr_1.1fr] items-center gap-[4cqw] text-left">
        <div className="ceremony-enter-2">
          <p className={type.title}>{prize.title}</p>
          <p className={`mt-[0.8cqw] text-bark/85 text-pretty ${type.body}`}>{prize.blurb}</p>
          <div className="mt-[2cqw] border-t-[0.3cqw] border-bark pt-[2cqw]">
            {drumroll ? (
              <p className="ceremony-drumroll text-pumpkin" style={displayL}>
                Drumroll
                <span className="ceremony-dots" aria-hidden>
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </p>
            ) : (
              <p className={type.label}>And the winner is</p>
            )}
          </div>
        </div>
        <div className={`ceremony-enter-3 ${drumroll ? "ceremony-shudder" : ""}`}>
          <div className="flex aspect-[16/10] flex-col items-center justify-center gap-[1cqw] border-[0.25cqw] border-bark/40 bg-cream">
            <span className="text-[7cqw] leading-none" aria-hidden>
              {prize.reveal}
            </span>
            <span className={`text-bark/80 ${type.label}`}>{drumroll ? "Any second now" : "Sealed"}</span>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * One project, given the room it deserves: its picture runs large off the
 * right edge, the name sits beside it in the display face. Used for every
 * demo, honorable mention and winner.
 */
function ProjectSlide({
  project,
  prize,
  sats: amount,
  upNext,
}: {
  project: Project;
  prize?: PrizeCardData;
  sats?: number;
  upNext?: string;
}) {
  return (
    <>
      <figure className="ceremony-picture absolute right-0 top-1/2 w-[52cqw] -translate-y-1/2">
        <div className="relative aspect-[16/10] overflow-hidden border-y-[0.25cqw] border-l-[0.25cqw] border-bark bg-white shadow-[0_1cqw_2.4cqw_-1cqw_rgba(67,32,12,0.4)]">
          <Picture project={project} />
        </div>
        <figcaption className={`mt-[1.4cqw] whitespace-nowrap pr-[4cqw] text-right text-bark/70 ${type.body}`}>{project.site}</figcaption>
      </figure>
      <div className="ceremony-enter mr-auto flex w-[38cqw] flex-col text-left">
        <p className="text-balance" style={{ ...displayL, color: prize ? "var(--pumpkin)" : undefined }}>
          <Breakable name={project.name} />
        </p>
        {prize && <p className={`mt-[1.8cqw] ${type.title}`}>{prize.title}</p>}
        <p className={`mt-[1.4cqw] text-pretty ${type.body}`}>{project.tagline}</p>
        {amount !== undefined && (
          <p className="mt-[2cqw] flex items-baseline gap-[0.8cqw]">
            <span className={type.figure}>{sats(amount)}</span>
            <span className={type.label}>sats</span>
          </p>
        )}
      </div>
      {upNext && <p className={`absolute bottom-[1.4cqw] left-[6cqw] text-bark/80 ${type.label}`}>Up next: {upNext}</p>}
    </>
  );
}

/** Lets a name like NutCheck.org break before the dot instead of overflowing. */
function Breakable({ name }: { name: string }) {
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return <>{name}</>;
  return (
    <>
      {name.slice(0, dot)}
      <wbr />
      {name.slice(dot)}
    </>
  );
}

/** The Golden Nut's own beat: the winner fills the stage in gold foil. */
function FinaleSlide({ prize, winner }: { prize: PrizeCardData; winner: (typeof winners)[number] }) {
  return (
    <>
      <Confetti />
      <span aria-hidden className="ceremony-trophy text-[8cqw] leading-none">
        🏆
      </span>
      <p className={`mt-[1.6cqw] text-pumpkin ${type.title}`}>{prize.title} goes to</p>
      <div className="mt-[1.6cqw]">
        <FoilWord finish="gold" size={DISPLAY_XL}>
          {winner.project.name.toUpperCase()}
        </FoilWord>
      </div>
      <p className={`ceremony-enter-3 mt-[2.4cqw] ${type.body}`}>{winner.project.tagline}</p>
      <p className="ceremony-enter-3 mt-[1.2cqw] flex items-baseline gap-[0.8cqw]">
        <span className={`text-pumpkin ${type.figure}`}>{sats(winner.sats)}</span>
        <span className={type.label}>sats</span>
      </p>
    </>
  );
}

const sponsors = [
  {
    name: "OpenCash",
    logo: "/open-cash-logo.png",
    width: 2196,
    height: 1000,
    // A wide wordmark fills less height to match the square logo's weight
    logoHeight: "72%",
    what: "seeded the prize pool",
  },
  {
    name: "Nodesignal",
    logo: "/ceremony/nodesignal-logo.jpg",
    width: 1167,
    height: 1347,
    logoHeight: "100%",
    what: "funded the Value4Value track",
  },
];

/** Step 0 is the interruption on its own; step 1 brings in the sponsors. */
function SponsorsSlide({ step }: { step: number }) {
  if (step === 0) {
    return (
      <>
        <p className="ceremony-enter" style={{ ...sauce, fontSize: `${DISPLAY_XL}cqw` }}>
          But first
        </p>
        <p className={`ceremony-enter-2 mt-[2.4cqw] text-pumpkin ${type.title}`}>A word from our sponsors</p>
      </>
    );
  }
  return (
    <>
      <Heading>Our sponsors</Heading>
      <ul className="mt-[3cqw] grid w-full max-w-[82cqw] grid-cols-2 gap-[4cqw] text-left">
        {sponsors.map((sp, i) => (
          <li key={sp.name} className={i ? "ceremony-enter-3" : "ceremony-enter-2"}>
            <div className="flex h-[16cqw] items-center justify-center border-[0.25cqw] border-bark bg-white p-[1.6cqw]">
              <Image src={sp.logo} alt={sp.name} width={sp.width} height={sp.height} className="w-auto object-contain" style={{ height: sp.logoHeight }} />
            </div>
            <p className="mt-[1.6cqw] flex items-baseline gap-[0.8cqw]">
              <span className={`text-pumpkin ${type.figure}`}>400,000</span>
              <span className={type.label}>sats</span>
            </p>
            <p className={`mt-[0.6cqw] ${type.body}`}>
              {sp.name} {sp.what}
            </p>
          </li>
        ))}
      </ul>
      <p className={`ceremony-enter-3 mt-[2.4cqw] text-bark/85 ${type.body}`}>
        And {community.donors} community donations zapped {sats(community.sats)} sats into the pool.
      </p>
    </>
  );
}

function RecapSlide() {
  return (
    <>
      <Heading>The winners</Heading>
      <ul className="ceremony-enter-2 mt-[2.4cqw] w-full max-w-[84cqw] text-left">
        {[...winners].reverse().map((w) => {
          const p = prize(w.prize);
          return (
            <li key={w.prize} className="grid grid-cols-[1fr_auto_11cqw] items-baseline gap-[3cqw] border-t-[0.3cqw] border-bark py-[0.9cqw] last:border-b-[0.3cqw]">
              <span className={`text-bark/85 ${type.body}`}>{p.title}</span>
              <span className={type.title}>{w.project.name}</span>
              <span className={`text-right tabular-nums text-pumpkin ${type.body}`}>{sats(w.sats)}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ShowAndTellSlide() {
  return (
    <>
      <Heading>Show and tell</Heading>
      <ol className="ceremony-enter-2 mt-[3.4cqw] grid w-full max-w-[80cqw] grid-cols-2 gap-x-[4cqw] text-left">
        {presenters.map((p) => (
          <li key={p.name} className={`border-t-[0.3cqw] border-bark py-[2cqw] ${type.title}`}>
            {p.name}
          </li>
        ))}
      </ol>
    </>
  );
}

function ClosingSlide() {
  return (
    <>
      <FoilWord finish="gold" size={DISPLAY_XL}>
        THANK YOU
      </FoilWord>
      <p className={`ceremony-enter-2 mt-[3cqw] max-w-[44ch] text-balance ${type.body}`}>
        To every builder who shipped, every donor who grew the pool, and everyone who couldn&apos;t hold their nuts.
      </p>
      <p className={`ceremony-enter-3 mt-[3cqw] text-pumpkin ${type.label}`}>See you next November</p>
      <p className={`ceremony-enter-3 mt-[1cqw] ${type.title}`}>nutnovember.org</p>
      <Sticker />
    </>
  );
}

/* Pieces */

// Confetti in the site's colours and the prize foils'. Fewer, bigger pieces
// that fall slowly, so they survive a video call's frame rate and compression.
// Positions come from a fixed seed so every run looks the same.
const CONFETTI_COLORS = ["#B94A16", "#e6c27c", "#fbf0d4", "#c9973f", "#5C2E12", "#3fe0a0", "#ff4fa3", "#2fd8ff"];
const confettiPieces = (() => {
  let seed = 8;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 64 }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const reach = 18 + rand() * 40;
    return {
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx: `${Math.cos(angle) * reach}cqw`,
      dy: `${Math.sin(angle) * reach * 0.6 - 12}cqw`,
      fall: `${26 + rand() * 30}cqw`,
      spin: `${(rand() - 0.5) * 900}deg`,
      delay: `${rand() * 0.3 + (i % 2) * 0.6}s`,
      duration: `${5 + rand() * 1.4}s`,
      w: `${0.9 + rand() * 0.8}cqw`,
      h: `${1.4 + rand() * 1.2}cqw`,
      round: rand() > 0.7,
    };
  });
})();

function Confetti() {
  return (
    // Behind the text, so no piece lands on the name or the sats
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {confettiPieces.map((c, i) => (
        <span
          key={i}
          className="ceremony-confetti"
          style={
            {
              background: c.color,
              width: c.w,
              height: c.round ? c.w : c.h,
              borderRadius: c.round ? "50%" : "2px",
              animationDelay: c.delay,
              animationDuration: c.duration,
              "--dx": c.dx,
              "--dy": c.dy,
              "--fall": c.fall,
              "--spin": c.spin,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** The project's picture, or a foil name card for a project without one. */
function Picture({ project }: { project: Project }) {
  if (project.image) {
    return (
      <Image
        src={project.image}
        alt={`${project.name}: ${project.tagline}`}
        fill
        sizes="60vw"
        className={project.fit === "contain" ? "object-contain" : "object-cover object-top"}
      />
    );
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-cream-deep">
      <FoilWord finish="swirl" size={DISPLAY_L} animate={false}>
        {project.name.toUpperCase()}
      </FoilWord>
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="ceremony-enter" style={displayL}>
      {children}
    </h2>
  );
}

/**
 * The hero's foil wordmark: letters cut out of the paper with a foil finish
 * behind them and one bark outline around the word. Same layering as Hero and
 * PrizeCard; the finishes live in globals.css. Its entrance moves and fades
 * only: a blur on this element would break the blend layers inside it.
 */
function FoilWord({
  finish,
  size,
  animate = true,
  children,
}: {
  finish: PrizeCardData["finish"];
  size: number;
  animate?: boolean;
  children: ReactNode;
}) {
  const outlineId = `foil-outline-${useId().replace(/[^\w-]/g, "")}`;
  const style: CSSProperties = { ...sauce, fontSize: `${size}cqw`, lineHeight: 0.78, padding: "0.04em 0.12em" };
  return (
    <div className={`${animate ? "ceremony-enter " : ""}relative isolate mx-auto w-fit`}>
      {/* Inset a pixel so the foil never peeks past the paper at small sizes */}
      <div className="prize-holo absolute inset-px" data-finish={finish} aria-hidden>
        <span className="prize-holo-bands" />
        <span className="prize-holo-foil" />
        <span className="prize-holo-glare" />
      </div>
      <p className="relative bg-white text-black mix-blend-screen" style={style}>
        {children}
      </p>
      <div aria-hidden className="absolute inset-0 bg-cream-deep text-white mix-blend-multiply" style={style}>
        {children}
      </div>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id={outlineId} x="-5%" y="-10%" width="110%" height="120%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="fat" />
          <feMorphology in="SourceAlpha" operator="erode" radius="0.6" result="thin" />
          <feComposite in="fat" in2="thin" operator="out" result="ring" />
          <feFlood floodColor="#5C2E12" />
          <feComposite in2="ring" operator="in" />
        </filter>
      </svg>
      <div aria-hidden className="absolute inset-0 text-bark [transform:translateZ(0)]" style={{ ...style, filter: `url(#${outlineId})` }}>
        {children}
      </div>
    </div>
  );
}

/** The hero's "100% nutty" sticker, stuck on the slide's corner. */
function Sticker() {
  const ringId = useId();
  return (
    <div className="ceremony-enter-3 absolute right-[3cqw] top-[3cqw] w-[12cqw] rotate-6 rounded-full border-[0.3cqw] border-cream bg-bark p-[0.3cqw] shadow-[0_0.6cqw_1.6cqw_-0.6cqw_rgba(67,32,12,0.45)]">
      <div className="relative aspect-square">
        <span className="absolute inset-0 flex items-center justify-center text-[3cqw]">🌰</span>
        <svg viewBox="0 0 200 200" className="rotate-circle absolute inset-0 h-full w-full">
          <defs>
            <path id={ringId} d="M100 100m-75 0a75 75 0 1 0 150 0a75 75 0 1 0-150 0" />
          </defs>
          <text className="fill-white uppercase" style={{ fontFamily: "var(--font-archivo)", fontStretch: "75%", fontSize: "20px", fontWeight: 700 }}>
            <textPath href={`#${ringId}`} textLength="468" lengthAdjust="spacing">
              {"100% NUTTY   100% CERTIFIED ORGANIC   "}
            </textPath>
          </text>
        </svg>
      </div>
    </div>
  );
}
