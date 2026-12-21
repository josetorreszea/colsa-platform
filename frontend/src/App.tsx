import { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import RSVPButton from "./RSVPButton";
import type { ColsaEvent } from "./CreateEvent";


function App() {
  const [events, setEvents] = useState<ColsaEvent[]>([]);
  const [showDashboard, setShowDashboard] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/events")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load events");
        }

        return response.json();
      })
      .then((data) => setEvents(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (showDashboard) {
    return (
      <div className="min-h-screen bg-[#faf8f5] p-8">
        <button
          onClick={() => setShowDashboard(false)}
          className="mb-8 cursor-pointer rounded-full bg-[#500000] px-6 py-3 text-white transition hover:bg-[#750000]"
        >
          ← Back to Home
        </button>

        <Dashboard
          events={events}
          onEventCreated={(newEvent) => {
            setEvents((previous) =>
              [...previous, newEvent].sort(
                (a, b) =>
                  new Date(a.starts_at).getTime() -
                  new Date(b.starts_at).getTime()
              )
            );
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#500000]">

      {/* NAVIGATION */}

      <header className="absolute top-0 z-10 w-full text-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-12">

          <a
            href="#home"
            className="flex items-center gap-3"
          >
            <span className="text-3xl font-black tracking-tight italic">
              COLSA
            </span>

            <div className="flex -skew-x-12 gap-1">
              <div className="h-4 w-3 bg-[#FCD116]" />
              <div className="h-4 w-2 bg-[#2055ad]" />
              <div className="h-4 w-2 bg-[#CE1126]" />
            </div>
          </a>

          <div className="hidden items-center gap-10 font-medium md:flex">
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

          <button
            onClick={() => setShowDashboard(true)}
            className="cursor-pointer rounded-full border border-white/60 px-5 py-2 text-sm font-semibold transition-all duration-300 hover:bg-white hover:text-[#500000]"
          >
            Officer Dashboard ↗
          </button>

        </nav>
      </header>

      {/* HERO SECTION */}

      <section
        id="home"
        className="hero relative flex min-h-[90vh] items-center justify-center overflow-hidden px-6 text-center text-white"
      >
        <div className="hero-content relative z-10 max-w-5xl">

          <div className="mb-8 flex items-center justify-center gap-4">
            <div className="h-px w-12 bg-[#FCD116]" />

            <p className="text-xs font-semibold tracking-[0.3em] uppercase md:text-sm">
              Texas A&M University
            </p>

            <div className="h-px w-12 bg-[#FCD116]" />
          </div>

          <h1 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-7xl lg:text-8xl">
            A little piece of{" "}
            <span className="italic">Colombia</span>
            <br />
            in Aggieland.
          </h1>

          <p className="mt-7 text-lg font-light text-white/90 md:text-2xl">
            Una comunidad lejos de casa.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">

            <a
              href="#community"
              className="rounded-full bg-[#fff8eb] px-9 py-4 font-bold text-[#500000] transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
            >
              Discover COLSA
            </a>

            <a
              href="#events"
              className="rounded-full border border-white/70 px-9 py-4 font-semibold transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#500000]"
            >
              Explore Events →
            </a>

          </div>
        </div>

        <div className="absolute bottom-8 left-8 hidden text-sm text-white/70 md:block">
          College Station, Texas
        </div>

        <a
          href="#events"
          aria-label="Scroll to events"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 motion-safe:animate-bounce text-2xl"
        >
          ↓
        </a>

      </section>

      {/* COLOMBIAN FLAG */}

      <div className="flex h-1.5 w-full">
        <div className="w-1/2 bg-[#FCD116]" />
        <div className="w-1/4 bg-[#003893]" />
        <div className="w-1/4 bg-[#CE1126]" />
      </div>

      {/* EVENTS */}

      <section
        id="events"
        className="mx-auto max-w-7xl px-6 py-24 md:px-12"
      >
        <p className="mb-4 text-xs font-bold tracking-[0.3em] uppercase">
          What's happening
        </p>

        <h2 className="mb-12 font-serif text-5xl md:text-6xl">
          Our Events
        </h2>

        {loading && <p>Loading events...</p>}

        {error && (
          <p>Unable to load events. Check the backend.</p>
        )}

        {!loading && !error && events.length === 0 && (
          <p>No events available yet.</p>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {events.map((event) => (
            <article
              key={event.id}
              className="group rounded-3xl border border-[#500000]/10 bg-white p-8 shadow-sm transition-all duration-300"
            >
              <div className="mb-6 flex items-center justify-between">

                <span className="rounded-full bg-[#500000]/5 px-4 py-2 text-sm font-semibold">
                  {new Date(event.starts_at).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      timeZone: "America/Chicago",
                    }
                  )}
                </span>

                <span className="font-bold">
                  {event.ticket_price === 0
                    ? "Free"
                    : `$${Number(event.ticket_price).toFixed(2)}`}
                </span>

              </div>

              <h3 className="mb-3 text-2xl font-bold">
                {event.name}
              </h3>

              <p className="mb-6 leading-relaxed text-neutral-500">
                {event.description}
              </p>

              <div className="border-t border-neutral-100 pt-5">
                <p className="text-sm font-medium">
                  {event.location}
                </p>

                <p className="mt-2 text-sm text-neutral-500">
                  {new Date(event.starts_at).toLocaleTimeString(
                    "en-US",
                    {
                      hour: "numeric",
                      minute: "2-digit",
                      timeZone: "America/Chicago",
                    }
                  )} CT
                </p>
              </div>
              <RSVPButton
                eventId={event.id}
                eventName={event.name}
              />
            </article>
          ))}

        </div>
      </section>

      {/* COMMUNITY */}

      <section
        id="community"
        className="bg-[#500000] px-6 py-28 text-center text-[#fff8eb]"
      >
        <p className="mb-6 text-xs tracking-[0.3em] uppercase">
          Our Community
        </p>

        <h2 className="font-serif text-5xl md:text-7xl">
          Aquí hay <span className="italic">casa.</span>
        </h2>

        <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-white/80">
          From a shared plate of empanadas to a first salsa
          lesson, we bring a little piece of Colombia to
          College Station. Come share your traditions or
          discover a new one.
        </p>
      </section>

      {/* FOOTER */}

      <footer className="flex flex-wrap items-center justify-between gap-4 px-8 py-8">
        <p className="text-xl font-black italic">COLSA</p>

        <p className="text-sm">
          Colombian Student Association · Texas A&M University
        </p>

        <a href="#home" className="font-medium hover:underline">
          Back to top ↑
        </a>
      </footer>

    </div>
  );
}

export default App;