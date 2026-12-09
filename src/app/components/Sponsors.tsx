import Image from "next/image";
import { community, FINAL_POOL, value4valueTrack } from "../ceremony/slides";

const formatSats = (n: number) => `${n.toLocaleString("en-US")} sats`;

export default function Sponsors() {
  const { sponsor } = value4valueTrack;
  return (
    <section id="sponsors" className="harvest px-6 py-24 text-cream">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <h2
            className="text-5xl sm:text-6xl leading-[0.95]"
            style={{ fontFamily: "var(--font-sauce-tm)" }}
          >
            Thank you for the sats
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-cream">
            OpenCash seeded the pool with 400,000 sats, Nodesignal put up 400,000 for the
            Value4Value track, and {community.donors} donors added {formatSats(community.sats)} on top.
          </p>

          <p className="mt-10 text-5xl leading-none font-extrabold font-stretch-expanded tracking-[-0.01em] tabular-nums sm:text-6xl">
            {formatSats(FINAL_POOL)}
          </p>
          <p className="mt-3 text-lg text-cream">Paid out to this year&apos;s winners.</p>
        </div>

        <div className="lg:justify-self-end">
          <p className="text-lg font-bold font-stretch-condensed uppercase tracking-[0.04em] text-cream">
            Sponsored by
          </p>
          <div className="mt-3 flex flex-wrap items-stretch gap-4">
            <a
              href="https://opencash.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center bg-cream p-6 transition-colors duration-150 hover:bg-white"
            >
              <Image src="/open-cash-logo.png" alt="OpenCash" width={200} height={100} className="h-auto max-w-full" />
            </a>
            <a
              href={`https://${sponsor.site}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center bg-cream p-4 transition-colors duration-150 hover:bg-white"
            >
              <Image
                src={sponsor.logo}
                alt={sponsor.name}
                width={sponsor.width}
                height={sponsor.height}
                className="h-24 w-auto mix-blend-multiply"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
