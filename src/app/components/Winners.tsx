import type { CSSProperties } from "react";
import { honorableMentions, value4valueTrack, winners, type Project } from "../ceremony/slides";
import Image from "next/image";
import PrizeCard from "./prize-card/PrizeCard";
import { prizeCards, type PrizeCardData } from "./prize-card/prizes";

const display: CSSProperties = { fontFamily: "var(--font-sauce-tm)" };

/** Golden Nut first: the page reads top down, unlike the ceremony's build-up. */
const awards = [...winners].reverse().map((w) => ({
  ...w,
  card: prizeCards.find((c) => c.key === w.prize)!,
}));

/** Plain underlined words: the project's live deploy and its code. */
function ProjectLinks({ project, className = "" }: { project: Project; className?: string }) {
  const link =
    "font-bold text-pumpkin-dark underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-bark";
  return (
    <p className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {project.live && (
        <a href={project.live} target="_blank" rel="noopener noreferrer" className={link}>
          Try it live
        </a>
      )}
      <a href={project.code} target="_blank" rel="noopener noreferrer" className={link}>
        See the code
      </a>
    </p>
  );
}

function Shot({ project }: { project: Project }) {
  if (!project.image) return <div className="h-full w-full bg-bark/10" />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={project.image}
      alt={`${project.name} screenshot`}
      loading="lazy"
      className={`h-full w-full ${project.fit === "contain" ? "bg-white object-contain" : "object-cover object-top"}`}
    />
  );
}

/** Nodesignal's track gets a card of its own in the copper the ceremony used. */
const v4vCard: Omit<PrizeCardData, "key"> = {
  word: value4valueTrack.word,
  title: value4valueTrack.title,
  blurb: value4valueTrack.blurb,
  track: "Sponsor",
  finish: "copper",
  reveal: "🎙️",
};

export default function Winners() {
  const [golden, ...rest] = awards;
  const entries = [
    ...rest.map((a) => ({ card: a.card, project: a.project, sponsor: undefined })),
    { card: v4vCard, project: value4valueTrack.project, sponsor: value4valueTrack.sponsor },
  ];
  return (
    <section id="winners" className="overflow-x-clip bg-cream px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-5xl leading-[0.95] text-bark sm:text-6xl" style={display}>
          The winners
        </h2>
        <p className="mt-5 max-w-[52ch] text-lg text-bark-dark/90 sm:text-xl">
          138 projects shipped this November. These are the ones that took home the sats.
        </p>

        {/* The Golden Nut: its card beside a full-size look at the project */}
        <article className="mt-14 grid items-center gap-10 lg:grid-cols-[300px_1fr] lg:gap-14">
          <div className="mx-auto w-full max-w-[300px]">
            <PrizeCard prize={golden.card} />
          </div>
          <div className="grid overflow-hidden border-2 border-bark bg-cream-deep xl:grid-cols-[1.2fr_1fr] xl:items-center">
            <div className="aspect-[16/10] border-b-2 border-bark xl:border-r-2 xl:border-b-0">
              <Shot project={golden.project} />
            </div>
            <div className="flex flex-col p-7 sm:p-9">
              <h3 className="text-5xl leading-[0.95] text-bark sm:text-6xl" style={display}>
                {golden.project.name}
              </h3>
              <p className="mt-4 text-xl text-bark-dark/90">{golden.project.tagline}</p>
              <p className="mt-5 text-lg text-bark-dark">
                Built by <strong className="font-semibold">{golden.project.builder}</strong>
              </p>
              <ProjectLinks project={golden.project} className="mt-auto pt-7 text-lg" />
            </div>
          </div>
        </article>

        {/* The other four prizes and Nodesignal's track: the same pairing, a size down */}
        <ul className="mt-16 grid gap-x-10 gap-y-16 md:grid-cols-2">
          {entries.map((e) => (
            <li
              key={e.card.word}
              className={`grid items-start gap-6 sm:grid-cols-[200px_1fr] ${
                e.sponsor ? "md:col-span-2 md:mx-auto md:w-[calc(50%-1.25rem)]" : ""
              }`}
            >
              <div className="w-full max-w-[220px]">
                <PrizeCard prize={e.card} />
                {e.sponsor && (
                  <p className="mt-5 flex items-center gap-3 border-2 border-bark bg-cream-deep p-2 pr-3 text-sm font-bold leading-tight text-bark">
                    <Image
                      src={e.sponsor.logo}
                      alt=""
                      width={e.sponsor.width}
                      height={e.sponsor.height}
                      className="h-10 w-auto shrink-0 mix-blend-multiply"
                    />
                    <span>
                      Sponsored by{" "}
                      <a
                        href={`https://${e.sponsor.site}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-2 underline-offset-2 hover:text-pumpkin-dark"
                      >
                        {e.sponsor.name}
                      </a>
                    </span>
                  </p>
                )}
              </div>
              <div className="flex min-w-0 flex-col">
                <div className="aspect-[16/10] overflow-hidden border-2 border-bark">
                  <Shot project={e.project} />
                </div>
                <h3 className="mt-5 text-3xl leading-none text-bark" style={display}>
                  {e.project.name}
                </h3>
                <p className="mt-2 text-bark-dark/90">{e.project.tagline}</p>
                <p className="mt-3 text-bark-dark">
                  Built by <strong className="font-semibold">{e.project.builder}</strong>
                </p>
                <ProjectLinks project={e.project} className="mt-4" />
              </div>
            </li>
          ))}
        </ul>

        {/* Honorable mentions */}
        <h3 className="mt-20 text-4xl leading-none text-bark" style={display}>
          Honorable mentions
        </h3>
        <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {honorableMentions.map(({ project, why }) => (
            <li key={project.name} className="flex flex-col">
              <div className="aspect-[16/10] overflow-hidden border-2 border-bark">
                <Shot project={project} />
              </div>
              <h4 className="mt-4 text-xl font-bold text-bark-dark">{project.name}</h4>
              <p className="mt-1 text-bark-dark/90">{why}</p>
              <p className="mt-2 text-bark-dark/90">Built by {project.builder}</p>
              <ProjectLinks project={project} className="mt-auto pt-3" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
