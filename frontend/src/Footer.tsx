export default function Footer() {
  return (
    <footer className="bg-[#faf8f5] text-[#500000]">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-12">

        <div className="grid gap-12 md:grid-cols-3">

          {/* Brand */}

          <div>
            <a
              href="#home"
              className="inline-flex items-center gap-3"
            >
              <span className="text-4xl font-black tracking-tight italic">
                COLSA
              </span>

              <div className="flex -skew-x-12 gap-1">
                <div className="h-5 w-4 bg-[#FCD116]" />
                <div className="h-5 w-2 bg-[#003893]" />
                <div className="h-5 w-2 bg-[#CE1126]" />
              </div>
            </a>

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-stone-500">
              Colombian Student Association
              <br />
              Texas A&M University
              <br />
              College Station, Texas
            </p>
          </div>

          {/* Navigation */}

          <div>
            <h3 className="mb-5 text-xs font-bold tracking-[0.2em] uppercase">
              Explore
            </h3>

            <div className="flex flex-col items-start gap-3 text-sm">
              <a href="#home" className="nav-link">
                Home
              </a>

              <a href="#events" className="nav-link">
                Events
              </a>

              <a href="#community" className="nav-link">
                Community
              </a>
            </div>
          </div>

          {/* Closing message */}

          <div>
            <p className="font-serif text-4xl leading-tight">
              From Colombia,
              <br />

              <span className="italic">
                with love.
              </span>
            </p>

            <a
              href="#home"
              className="mt-6 inline-flex items-center gap-3 rounded-full border border-[#500000]/20 px-5 py-3 text-sm font-semibold transition-all duration-300 hover:-translate-y-1 hover:bg-[#500000] hover:text-white"
            >
              Back to top ↑
            </a>
          </div>
        </div>

        {/* Bottom section */}

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#500000]/10 pt-7 text-xs text-stone-500">
          <p>
            © {new Date().getFullYear()} COLSA.
            All rights reserved.
          </p>

          <p className="tracking-wide">
            Hecho con cariño en Aggieland.
          </p>
        </div>
      </div>
    </footer>
  );
}