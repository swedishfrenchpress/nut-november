"use client";

import { CSSProperties, ReactNode, useId } from "react";
import Image from "next/image";
import { prizeCards, type PrizeCardData } from "../components/prize-card/prizes";
import { CEREMONY_LABEL, community, funFacts, highlights, honorableMentions, presenters, value4valueTrack, winners, type Project } from "./slides";
import "./ceremony.css";

// The deck is one 16:9 stage. Every size inside it is in cqw (1% of the
// stage's width), so the same frame renders on the shared screen, a
// projector, or as a thumbnail in the presenter window.

/*
 * Type system. Two families, six roles, nothing in between.
 *
 * Sauce TM is the voice and only ever appears very large:
 *   XL  14cqw  the wordmark, the foil prize words, the finale, "But first"
 *   L    9cqw  slide headings, project names, "And the winner is"
 * (The foil prize words also appear small on the recap, as artwork.)
 *
 * Whyte Inktrap (.ceremony-text, Archivo as the fallback) carries the rest:
 *   label   2cqw    bold, caps: cues
 *   body    2.2cqw  medium: taglines, blurbs, captions
 *   title   3cqw    bold: prize titles, list items, the judges' lines
 *   figure  3.4cqw  heavy: sat amounts
 */
const DISPLAY_XL = 14;
const DISPLAY_L = 9;
const sauce: CSSProperties = { fontFamily: "var(--font-sauce-tm)", letterSpacing: "0.03em", lineHeight: 0.92 };
const displayL: CSSProperties = { ...sauce, fontSize: `${DISPLAY_L}cqw` };
const type = {
  label: "text-[2cqw] font-bold uppercase tracking-[0.08em] leading-none",
  body: "text-[2.2cqw] font-medium leading-snug",
  title: "text-[3cqw] font-bold leading-tight",
  figure: "text-[3.4cqw] font-extrabold leading-none",
};

export type Slide = {
  /** Where this is in the show, for the presenter window. */
  band: string;
  /** Shown on the stage itself; only prize slides carry one. */
  footer?: string;
  /** How many key presses the slide takes; each step after 0 reveals more. */
  steps?: number;
  /** What each step shows, for the presenter window. */
  stepLabels?: string[];
  /** Speaker notes for the presenter window. Never shown on stage. */
  notes?: string;
  render: (step: number) => ReactNode;
};

type FoilFinish = PrizeCardData["finish"] | "copper";
type WinnerEntry = { project: Project; sats: number };

function prize(key: string): PrizeCardData {
  return prizeCards.find((p) => p.key === key)!;
}

const sats = (n: number) => n.toLocaleString("en-US");

function buildSlides(): Slide[] {
  const value4valueSlide: Slide = {
    band: "Nodesignal Value4Value track",
    footer: "Nodesignal Value4Value track",
    steps: 2,
    stepLabels: ["Value4Value, and the winner is", `${value4valueTrack.project.name} revealed`],
    notes: `Hand over to Nodesignal to present the Value4Value track winner: ${value4valueTrack.project.name}, ${sats(value4valueTrack.sats)} sats. Paste ${value4valueTrack.project.site} in the chat after the reveal.`,
    render: (step) => (
      <PrizeSlide
        prize={{
          word: value4valueTrack.word,
          title: value4valueTrack.title,
          blurb: value4valueTrack.blurb,
          finish: "copper",
        }}
        winner={value4valueTrack}
        moment={step > 0 ? "revealed" : "tease"}
        presentedBy={value4valueTrack.sponsor}
      />
    ),
  };

  const prizeSlides: Slide[] = winners.flatMap((w, i): Slide[] => {
    const band = `Prize ${i + 1} of ${winners.length}`;
    const p = prize(w.prize);
    const notes = `${p.title}: ${w.project.name}, ${sats(w.sats)} sats. Paste ${w.project.site} in the chat after the reveal.`;
    // Nodesignal's 400k Value4Value track sits right after the four smaller
    // prizes and before the Golden Nut. The Golden Nut itself stops on "And
    // the winner is", cuts to the sponsors, then comes back for the finale.
    if (w.prize === "golden") {
      return [
        value4valueSlide,
        {
          band,
          footer: band,
          notes: "Build it up, then cut away to the sponsors.",
          stepLabels: ["Golden Nut, and the winner is"],
          render: () => <PrizeSlide prize={p} winner={w} moment="tease" />,
        },
        {
          band: "A word from our sponsors",
          steps: 2,
          stepLabels: ["But first", "Our sponsors"],
          notes: `OpenCash put up 400,000 sats for the pool. Nodesignal put up 400,000 sats for the Value4Value track. ${community.donors} community donations added ${sats(community.sats)} sats.`,
          render: (step) => <SponsorsSlide step={step} />,
        },
        {
          band,
          footer: band,
          steps: 4,
          stepLabels: ["Back to the Golden Nut", "Drumroll", `${w.project.name} fills the stage`, `${w.project.name} card`],
          notes,
          render: (step) =>
            step === 2 ? (
              <FinaleSlide prize={p} winner={w} />
            ) : (
              <PrizeSlide prize={p} winner={w} moment={(["tease", "drumroll", "tease", "revealed"] as const)[step]} />
            ),
        },
      ];
    }
    return [
      {
        band,
        footer: band,
        steps: 2,
        stepLabels: [`${p.title}, and the winner is`, `${w.project.name} revealed`],
        notes,
        render: (step) => <PrizeSlide prize={p} winner={w} moment={step > 0 ? "revealed" : "tease"} />,
      },
    ];
  });

  return [
    {
      band: "Award ceremony",
      stepLabels: ["Title"],
      notes: "Welcome everyone. Cashu is bitcoin ecash: private, and you hold it like coins. Quick recap of November first, then Nodesignal, demos, and the prizes. The honorable mentions are a surprise, so don't announce them yet.",
      render: () => <TitleSlide />,
    },
    {
      band: "By the numbers",
      stepLabels: ["By the numbers"],
      notes: "138 unique projects this year vs 21 in 2025 — more than 6x growth. 98 came from first-time Cashu contributors, and sponsors plus 32 community donors pushed the total prize pool past 2.1 million sats.",
      render: () => <HighlightsSlide />,
    },
    {
      band: "Meanwhile in November",
      stepLabels: ["Fun facts"],
      notes: "A few fun stats from the submissions: Testnut Pocket beat the midnight UTC deadline by 38 seconds (30 projects landed on Nov 27 alone), five different builders named their project NutCheck, 12 entries came from self-declared AI agents, and one community donor dropped 836,100 sats.",
      render: () => <FunFactsSlide />,
    },
    {
      band: "Today",
      stepLabels: ["Agenda"],
      notes: "Nodesignal intro (~3 min), five demos, the four prizes, Nodesignal's Value4Value winner, and the Golden Nut. The honorable mentions are a surprise, so don't mention them.",
      render: () => <AgendaSlide />,
    },
    {
      band: "Nodesignal",
      stepLabels: ["Nodesignal intro"],
      notes: `Introduce Nodesignal (~3 min): who they are, why they sponsored the 400,000-sat Value4Value track, and note they'll be back to present their track winner. Paste ${value4valueTrack.sponsor.site} in the chat.`,
      render: () => <NodesignalIntroSlide />,
    },
    {
      band: "Show and tell",
      stepLabels: ["Show and tell"],
      notes: `Transition into the ${presenters.length} live demos. Speaking order: ${presenters.map((p) => p.name).join(", ")}. Up first: ${presenters[0].name}.`,
      render: () => <ShowAndTellSlide />,
    },
    ...presenters.map((p, i) => ({
      band: `Show and tell, ${i + 1} of ${presenters.length}`,
      stepLabels: [`${p.name} demo`],
      notes: `Hand over to ${p.name}. Paste ${p.site} in the chat.`,
      render: () => <DemoSlide project={p} upNext={presenters[i + 1]?.name} />,
    })),
    {
      band: "Honorable mentions",
      stepLabels: ["Honorable mentions"],
      notes: "Four more the judges couldn't leave out, one slide each.",
      render: () => <MentionsSlide />,
    },
    ...honorableMentions.flatMap((m, i): Slide[] => [
      {
        band: `Honorable mention ${i + 1} of ${honorableMentions.length}`,
        stepLabels: [`Honorable mention #${i + 1}`],
        notes: `A breather before the next one. Next up: ${m.project.name}.`,
        render: () => <MentionBreak number={i + 1} />,
      },
      {
        band: `Honorable mention ${i + 1} of ${honorableMentions.length}`,
        footer: `Honorable mention ${i + 1} of ${honorableMentions.length}`,
        stepLabels: [m.project.name],
        notes: `${m.project.name}: ${m.why} Paste ${m.project.site} in the chat.`,
        render: () => <MentionSlide project={m.project} why={m.why} />,
      },
    ]),
    ...prizeSlides,
    {
      band: "The winners",
      stepLabels: ["All winners"],
      notes: "Congratulations to all six winners. Winners, look out for a message about your sats.",
      render: () => <RecapSlide />,
    },
    {
      band: "Thank you",
      stepLabels: ["Thank you"],
      notes: "Thank the builders, the donors, OpenCash and Nodesignal. See you next November.",
      render: () => <ClosingSlide />,
    },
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
    <div className="ceremony-text relative flex aspect-video w-full flex-col overflow-hidden bg-cream-deep text-bark" style={{ containerType: "inline-size" }}>
      {/* key fades each new slide in once; reveal steps animate on their own */}
      <section key={s} aria-live="polite" className="ceremony-fade relative isolate flex min-h-0 flex-1 flex-col items-center justify-center px-[6cqw] py-[3cqw] text-center">
        {slide.render(step)}
      </section>
      {slide.footer && <p className={`absolute bottom-[2.4cqw] left-[4cqw] ${type.label}`}>{slide.footer}</p>}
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
      <p className="mt-[2.4cqw] text-pumpkin" style={displayL}>
        Award ceremony
      </p>
      <p className={`mt-[2cqw] ${type.body}`}>{CEREMONY_LABEL}</p>
      <p className={`mt-[0.6cqw] text-bark/85 ${type.body}`}>A month of building on Cashu, private bitcoin cash you hold like coins.</p>
    </>
  );
}

function HighlightsSlide() {
  return (
    <>
      <Heading>By the numbers</Heading>
      <dl className="mt-[4cqw] grid w-full max-w-[86cqw] grid-cols-3 gap-[4cqw] text-left">
        {highlights.map((item) => (
          <div key={item.label} className="border-t-[0.3cqw] border-bark pt-[2cqw]">
            <dd className="text-pumpkin" style={displayL}>
              {item.value}
            </dd>
            <dt className={`mt-[1.4cqw] ${type.title}`}>{item.label}</dt>
            <p className={`mt-[0.8cqw] text-bark/85 text-pretty ${type.body}`}>{item.detail}</p>
          </div>
        ))}
      </dl>
    </>
  );
}

function FunFactsSlide() {
  return (
    <>
      <Heading>Meanwhile in November</Heading>
      <ul className="mt-[3cqw] w-full max-w-[86cqw] text-left">
        {funFacts.map((fact) => (
          <li key={fact.hook} className="grid grid-cols-[26cqw_1fr] items-baseline gap-[3cqw] border-t-[0.3cqw] border-bark py-[1.6cqw] last:border-b-[0.3cqw]">
            <span className={`text-pumpkin ${type.title}`}>{fact.hook}</span>
            <span className={`text-bark/85 text-pretty ${type.body}`}>{fact.story}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function AgendaSlide() {
  const items = [
    ["Nodesignal", "A quick word from our Value4Value track sponsor"],
    ["Show and tell", presenters.map((p) => p.name).join(", ").replace(/, ([^,]*)$/, " and $1") + " show what they built"],
    ["The winners", `${winners.length} prizes plus Value4Value, building up to the Golden Nut`],
  ];
  return (
    <>
      <Heading>Today</Heading>
      <ol className="mt-[3cqw] w-full max-w-[84cqw] text-left">
        {items.map(([title, note]) => (
          <li key={title} className="grid grid-cols-[30cqw_1fr] items-baseline gap-[3cqw] border-t-[0.3cqw] border-bark py-[1.6cqw] last:border-b-[0.3cqw]">
            <span className={type.title}>{title}</span>
            <span className={`text-bark/85 text-pretty ${type.body}`}>{note}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

/** Opening spot for Nodesignal (~3 min) to introduce themselves and their track. */
function NodesignalIntroSlide() {
  const { sponsor } = value4valueTrack;
  return (
    <div className="grid w-full max-w-[80cqw] grid-cols-[24cqw_1fr] items-center gap-[5cqw] text-left">
      <div className="flex items-center justify-center bg-cream-deep">
        <Image
          src={sponsor.logo}
          alt={sponsor.name}
          width={sponsor.width}
          height={sponsor.height}
          className="h-[24cqw] w-auto object-contain mix-blend-multiply"
        />
      </div>
      <div className="flex flex-col">
        <p className={`text-pumpkin ${type.label}`}>Value4Value track sponsor</p>
        <p className="mt-[1.2cqw]" style={displayL}>
          {sponsor.name}
        </p>
        <p className={`mt-[1.6cqw] text-bark/85 text-pretty ${type.body}`}>
          German Bitcoin podcast and sponsor of the {sats(value4valueTrack.sats)}-sat Value4Value track for podcasts and creators.
        </p>
        <p className={`mt-[1.6cqw] ${type.body}`}>{sponsor.site}</p>
      </div>
    </div>
  );
}

function ShowAndTellSlide() {
  return (
    <>
      <Heading>Show and tell</Heading>
      <p className={`mt-[2.4cqw] text-bark/85 ${type.body}`}>Five builders showing what they built.</p>
      <p className={`mt-[2.6cqw] max-w-[74cqw] text-balance text-pumpkin ${type.body}`}>
        {presenters.map((p) => p.name).join(", ").replace(/, ([^,]*)$/, " and $1")}
      </p>
    </>
  );
}

/** A demo: the builder is talking over it, so the picture is the hero. */
function DemoSlide({ project, upNext }: { project: Project; upNext?: string }) {
  return (
    <>
      <figure className="absolute left-0 top-1/2 w-[60cqw] -translate-y-1/2">
        <div className="relative aspect-[16/10] overflow-hidden bg-white">
          <Picture project={project} />
        </div>
        <figcaption className={`mt-[1.4cqw] whitespace-nowrap pl-[4cqw] text-left ${type.body}`}>{project.site}</figcaption>
      </figure>
      <div className="ml-auto flex w-[30cqw] flex-col text-left">
        <p style={{ ...displayL, fontSize: `${fitName(project.name, 30)}cqw` }}>{project.name}</p>
        <p className={`mt-[1.6cqw] text-pretty ${type.body}`}>{project.tagline}</p>
      </div>
      {upNext && <p className={`absolute bottom-[2.4cqw] right-[4cqw] ${type.label}`}>Up next: {upNext}</p>}
    </>
  );
}

function MentionsSlide() {
  return (
    <>
      <Heading>Honorable mentions</Heading>
      <p className={`mt-[2.4cqw] text-bark/85 ${type.body}`}>Four more we couldn&apos;t leave out.</p>
    </>
  );
}

/** The pause before each mention, so the room can tell where it is. */
function MentionBreak({ number }: { number: number }) {
  return (
    <>
      <Heading>Honorable mention</Heading>
      <p className="mt-[1.6cqw] text-pumpkin" style={{ ...sauce, fontSize: `${DISPLAY_XL * 1.6}cqw` }}>
        #{number}
      </p>
    </>
  );
}

/** A mention: the picture on the right, and the judges' reason in their voice. */
function MentionSlide({ project, why }: { project: Project; why: string }) {
  return (
    <>
      <figure className="absolute right-0 top-1/2 w-[50cqw] -translate-y-1/2">
        <div className="relative aspect-[16/10] overflow-hidden bg-white">
          <Picture project={project} />
        </div>
        <figcaption className={`mt-[1.4cqw] whitespace-nowrap pr-[4cqw] text-right ${type.body}`}>{project.site}</figcaption>
      </figure>
      <div className="mr-auto flex w-[38cqw] flex-col text-left">
        <p style={{ ...displayL, fontSize: `${fitName(project.name, 38)}cqw` }}>{project.name}</p>
        <p className={`mt-[1.6cqw] text-pretty ${type.body}`}>{project.tagline}</p>
        <p className={`mt-[2.4cqw] text-pretty text-pumpkin ${type.title}`}>{why}</p>
      </div>
    </>
  );
}

type Moment = "tease" | "drumroll" | "revealed";

/**
 * A prize from tease to winner. The foil word holds its place at the top the
 * whole time; only the area under it changes, so the reveal is the one thing
 * on screen that moves.
 */
function PrizeSlide({
  prize,
  winner,
  moment,
  presentedBy,
}: {
  prize: Pick<PrizeCardData, "word" | "title" | "blurb"> & { finish: FoilFinish };
  winner: WinnerEntry;
  moment: Moment;
  presentedBy?: { name: string; logo: string; width: number; height: number };
}) {
  return (
    <div className="flex w-full flex-col items-center">
      <FoilWord finish={prize.finish} size={DISPLAY_XL}>
        {prize.word}
      </FoilWord>
      <div className="mt-[2.4cqw] flex h-[31cqw] w-full items-center justify-center">
        {moment === "revealed" ? (
          <WinnerReveal winner={winner} />
        ) : (
          <div className="flex flex-col items-center">
            <p className={type.title}>{prize.title}</p>
            <p className={`mt-[0.8cqw] max-w-[44ch] text-bark/85 text-balance ${type.body}`}>{prize.blurb}</p>
            {presentedBy && (
              <p className={`mt-[1.6cqw] flex items-center gap-[1.2cqw] ${type.label}`}>
                <span className="flex h-[3.4cqw] items-center justify-center bg-cream-deep">
                  <Image
                    src={presentedBy.logo}
                    alt={presentedBy.name}
                    width={presentedBy.width}
                    height={presentedBy.height}
                    className="h-full w-auto object-contain mix-blend-multiply"
                  />
                </span>
                <span>Presented by {presentedBy.name}</span>
              </p>
            )}
            {moment === "drumroll" ? (
              <p className="ceremony-drumroll mt-[4cqw] text-pumpkin" style={displayL}>
                Drumroll
                <span className="ceremony-dots" aria-hidden>
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </p>
            ) : (
              <p className={`${presentedBy ? "mt-[2.8cqw]" : "mt-[4cqw]"} text-pumpkin`} style={displayL}>
                And the winner is
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** The winner lands under their prize: picture first, name a beat later. */
function WinnerReveal({ winner }: { winner: WinnerEntry }) {
  const { project } = winner;
  const text = (
    <div className={`ceremony-reveal-name flex flex-col ${project.image ? "text-left" : "items-center text-center"}`}>
      {/* Long names would push the sats into the footer, so they set smaller */}
      <p className="text-pumpkin" style={{ ...displayL, fontSize: `${Math.min(fitName(project.name, 40), project.name.length > 14 ? 7 : DISPLAY_L)}cqw` }}>
        {project.name}
      </p>
      <p className={`mt-[1.4cqw] text-pretty ${type.body}`}>{project.tagline}</p>
      <p className="mt-[1.8cqw] flex items-baseline gap-[0.8cqw]">
        <span className={type.figure}>{sats(winner.sats)}</span>
        <span className={type.label}>sats</span>
      </p>
    </div>
  );
  // Fallback when a project has no screenshot: the name carries the reveal on its own
  if (!project.image) return text;
  return (
    <div className="grid w-full grid-cols-[1fr_1.1fr] items-center gap-[4cqw]">
      {text}
      <figure className="ceremony-reveal-picture">
        <div className="relative aspect-[16/10] overflow-hidden bg-white">
          <Picture project={project} />
        </div>
        <figcaption className={`mt-[1.2cqw] whitespace-nowrap text-right ${type.body}`}>
          {project.site}
        </figcaption>
      </figure>
    </div>
  );
}

/** The Golden Nut's own beat: the winner fills the stage in gold foil. */
function FinaleSlide({ prize, winner }: { prize: PrizeCardData; winner: WinnerEntry }) {
  return (
    <>
      <Confetti />
      <p className={`text-pumpkin ${type.title}`}>{prize.title} goes to</p>
      <div className="ceremony-reveal-name mt-[2cqw]">
        <FoilWord finish="gold" size={DISPLAY_XL}>
          {winner.project.name.toUpperCase()}
        </FoilWord>
      </div>
      <p className={`mt-[2.4cqw] ${type.body}`}>{winner.project.tagline}</p>
      <p className="mt-[1.2cqw] flex items-baseline gap-[0.8cqw]">
        <span className={`text-pumpkin ${type.figure}`}>{sats(winner.sats)}</span>
        <span className={type.label}>sats</span>
      </p>
    </>
  );
}

const sponsors = [
  { name: "OpenCash", logo: "/open-cash-logo.png", width: 2196, height: 1000, line: "put up 400,000 sats for the prize pool." },
  { name: "Nodesignal", logo: "/ceremony/nodesignal-logo.jpg", width: 1167, height: 1347, line: "put up 400,000 sats for the Value4Value track." },
];

/** Step 0 is the interruption on its own; step 1 brings in the sponsors. */
function SponsorsSlide({ step }: { step: number }) {
  if (step === 0) {
    return (
      <>
        <p style={{ ...sauce, fontSize: `${DISPLAY_XL}cqw` }}>But first</p>
        <p className={`mt-[2.4cqw] text-pumpkin ${type.title}`}>A word from our sponsors</p>
      </>
    );
  }
  return (
    <>
      <Heading>Our sponsors</Heading>
      <ul className="mt-[3.4cqw] flex w-full max-w-[76cqw] flex-col gap-[2.6cqw] text-left">
        {sponsors.map((sp) => (
          <li key={sp.name} className="grid grid-cols-[22cqw_1fr] items-center gap-[3cqw]">
            {/* multiply drops the logos' white grounds into the cream */}
            <span className="flex h-[10cqw] items-center justify-center bg-cream-deep">
              <Image src={sp.logo} alt={sp.name} width={sp.width} height={sp.height} className="h-full w-auto object-contain mix-blend-multiply" />
            </span>
            <p className={type.title}>
              {sp.name} {sp.line}
            </p>
          </li>
        ))}
      </ul>
      <p className={`mt-[3cqw] text-bark/85 ${type.body}`}>
        And {community.donors} of you chipped in another {sats(community.sats)} sats.
      </p>
    </>
  );
}

/** The one celebratory list: each winner under their own foil word. */
function RecapSlide() {
  return (
    <>
      <Heading>The winners</Heading>
      <ul className="mt-[2cqw] w-full max-w-[80cqw] text-left">
        {[...winners].reverse().map((w) => {
          const p = prize(w.prize);
          return (
            <li key={w.prize} className="grid grid-cols-[22cqw_1fr_auto] items-center gap-[3cqw] py-[0.55cqw]">
              <FoilWord finish={p.finish} size={4.4} align="left">
                {p.word}
              </FoilWord>
              <span className={type.title}>{w.project.name}</span>
              <span className={`text-pumpkin ${type.body}`}>{sats(w.sats)} sats</span>
            </li>
          );
        })}
        <li className="mt-[0.8cqw] grid grid-cols-[22cqw_1fr_auto] items-center gap-[3cqw] border-t-[0.2cqw] border-bark/25 pt-[1.1cqw]">
          <FoilWord finish="copper" size={4.4} align="left">
            {value4valueTrack.word}
          </FoilWord>
          <span className={type.title}>{value4valueTrack.project.name}</span>
          <span className={`text-pumpkin ${type.body}`}>{sats(value4valueTrack.sats)} sats</span>
        </li>
      </ul>
    </>
  );
}

function ClosingSlide() {
  return (
    <>
      <FoilWord finish="gold" size={DISPLAY_XL}>
        THANK YOU
      </FoilWord>
      <p className={`mt-[3cqw] max-w-[44ch] text-balance ${type.body}`}>
        To every builder who shipped, every donor who grew the pool, and everyone who couldn&apos;t hold their nuts.
      </p>
      <p className="mt-[3cqw] text-pumpkin" style={displayL}>
        See you next November
      </p>
      <p className={`mt-[1.6cqw] ${type.title}`}>nutnovember.org</p>
    </>
  );
}

/* Pieces */

/**
 * Display L, unless the name's longest word wouldn't fit its column on one
 * line (NutCheck.org): then just small enough that it does. Sauce TM averages
 * about 0.4em a character.
 */
function fitName(name: string, column: number) {
  const longest = Math.max(...name.split(" ").map((w) => w.length));
  return Math.min(DISPLAY_L, (column - 1) / (longest * 0.4));
}

// Confetti in the gold foil and the site's own colours only. Fewer, bigger
// pieces that fall slowly, so they survive a video call's frame rate and
// compression. Positions come from a fixed seed so every run looks the same.
const CONFETTI_COLORS = ["#e6c27c", "#c9973f", "#fbf0d4", "#B94A16", "#5C2E12", "#9c6a1e"];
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

/** The project's picture, or its foil name for a project without one. */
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
      <FoilWord finish="swirl" size={DISPLAY_L}>
        {project.name.toUpperCase()}
      </FoilWord>
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 style={displayL}>{children}</h2>;
}

/**
 * The hero's foil wordmark: letters cut out of the paper with a foil finish
 * behind them and one bark outline around the word. Same layering as Hero and
 * PrizeCard; the finishes live in globals.css. Never blur or filter this
 * element as a whole: that breaks the blend layers inside it.
 */
function FoilWord({
  finish,
  size,
  align = "center",
  children,
}: {
  finish: FoilFinish;
  size: number;
  align?: "center" | "left";
  children: ReactNode;
}) {
  const outlineId = `foil-outline-${useId().replace(/[^\w-]/g, "")}`;
  const style: CSSProperties = { ...sauce, fontSize: `${size}cqw`, lineHeight: 0.78, padding: "0.04em 0.12em" };
  return (
    <div className={`relative isolate w-fit ${align === "center" ? "mx-auto" : ""}`}>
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
          <feMorphology in="SourceAlpha" operator="dilate" radius={size < 6 ? 1.6 : 3} result="fat" />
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
