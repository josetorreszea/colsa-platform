import { useState } from "react";

const experiences = [
  {
    number: "01",
    title: "Culture",
    subtitle: "Nuestras raíces",
    description:
      "From Colombian traditions and regional cuisine to the music that brings us together, celebrate the culture that connects us.",
  },
  {
    number: "02",
    title: "Community",
    subtitle: "Nuestra gente",
    description:
      "Meet fellow Aggies, build friendships and find a little piece of home in College Station.",
  },
  {
    number: "03",
    title: "Experiences",
    subtitle: "Nuestros momentos",
    description:
      "Discover salsa nights, cultural celebrations, food sales and opportunities to create unforgettable memories.",
  },
];

export default function Community() {
  const [active, setActive] = useState<number | null>(0);

  return (
    <section
      id="community"
      className="relative overflow-hidden bg-[#500000] text-[#fff8eb]"
    >
      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 select-none font-serif text-[25vw] leading-none text-white/[0.035]"
      >
        COLSA
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-28 md:px-12 lg:grid-cols-2 lg:py-40">

        {/* Left column */}

        <div>
          <div className="mb-8 flex items-center gap-4">
            <div className="h-px w-12 bg-[#FCD116]" />

            <p className="text-xs font-semibold tracking-[0.3em] uppercase">
              Our Community
            </p>
          </div>

          <h2 className="font-serif text-7xl leading-[0.95] tracking-tight md:text-8xl">
            Aquí hay
            <br />

            <span className="text-[#ffda91] italic">
              casa.
            </span>
          </h2>

          <p className="mt-8 max-w-md text-lg leading-relaxed text-white/75">
            Somewhere between a shared plate of empanadas
            and your first salsa lesson, College Station
            starts feeling a little more like home.
          </p>

          <p className="mt-5 max-w-md leading-relaxed text-white/65">
            We are the Colombian Student Association at
            Texas A&M University. A community built around
            friendship, culture and the joy of bringing
            people together.
          </p>

          <a
            href="#events"
            className="group mt-10 inline-flex items-center gap-4 rounded-full bg-[#fff8eb] px-7 py-4 font-semibold text-[#500000] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            Explore our events

            <span className="transition-transform duration-300 group-hover:translate-x-2">
              →
            </span>
          </a>
        </div>

        {/* Interactive right column */}

        <div>
          {experiences.map((item, index) => (
            <div
              key={item.number}
              className="border-b border-white/20"
            >
              <button
                type="button"
                aria-expanded={active === index}
                onClick={() =>
                  setActive(active === index ? null : index)
                }
                className="group flex w-full cursor-pointer items-center justify-between gap-4 py-8 text-left"
              >
                <div className="flex items-center gap-5">
                  <span className="text-xs tracking-widest text-[#ffda91]">
                    {item.number}
                  </span>

                  <div>
                    <h3 className="font-serif text-3xl transition-colors duration-300 group-hover:text-[#ffda91] md:text-4xl">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm text-white/60 italic">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-2xl transition-all duration-500 ${
                    active === index
                      ? "rotate-45 bg-[#fff8eb] text-[#500000]"
                      : "group-hover:border-[#ffda91]"
                  }`}
                >
                  +
                </span>
              </button>

              <div
                className={`grid transition-all duration-500 ease-in-out ${
                  active === index
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-md pb-8 pl-10 leading-relaxed text-white/75">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Colombian flag */}

      <div className="flex h-1">
        <div className="w-1/2 bg-[#FCD116]" />
        <div className="w-1/4 bg-[#003893]" />
        <div className="w-1/4 bg-[#CE1126]" />
      </div>
    </section>
  );
}