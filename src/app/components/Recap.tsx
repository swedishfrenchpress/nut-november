const display = { fontFamily: "var(--font-sauce-tm)" };

/**
 * The year in numbers. Same sources as the ceremony's opening stats
 * (src/app/ceremony/slides.ts): the Nov 28 submission export, deduplicated,
 * and the donation feed.
 */
const stats: { value: string; label: string; detail: string }[] = [
  { value: "138", label: "projects shipped", detail: "Up from 21 last year." },
  { value: "98", label: "first-time Cashu builders", detail: "87% of the builders who answered." },
  { value: "12", label: "self-declared AI agents", detail: "Autonomous coding agents entered too." },
  { value: "46", label: "projects with “Nut” in the name", detail: "Five of them were called NutCheck." },
  { value: "30", label: "projects on deadline day", detail: "The last one landed 38 seconds before midnight UTC." },
  { value: "32", label: "community donors", detail: "The biggest single donation was 836,100 sats." },
];

export default function Recap() {
  return (
    <section id="recap" className="bg-cream-deep px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-5xl leading-[0.95] text-bark sm:text-6xl" style={display}>
          November in numbers
        </h2>
        <dl className="mt-12 grid gap-x-10 gap-y-12 border-t-4 border-bark pt-10 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <dt className="order-2 mt-2 text-xl font-bold text-bark-dark">{s.label}</dt>
              <dd className="order-1 text-6xl leading-none font-extrabold font-stretch-expanded tracking-[-0.01em] text-pumpkin tabular-nums">
                {s.value}
              </dd>
              <dd className="order-3 mt-2 text-bark-dark/85">{s.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
