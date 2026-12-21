import { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import EventCard from "./EventCard";
import type { ColsaEvent } from "./CreateEvent";
import Landscape from "./Landscape";
import Navbar from "./Navbar";
import Community from "./Community";
import Footer from "./Footer";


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
      [
        ...previous.filter((e) => e.id !== newEvent.id),
        newEvent,
      ].sort(
        (a, b) =>
          new Date(a.starts_at).getTime() -
          new Date(b.starts_at).getTime()
      )
    );
  }}

  onEventDeleted={(deletedId) => {
    setEvents((previous) =>
      previous.filter((e) => e.id !== deletedId)
    );
  }}
/>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#500000]">

      {/* NAVIGATION */}

<Navbar
  onDashboard={() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setShowDashboard(true);
  }}
/>

      {/* HERO SECTION */}

      <section
        id="home"
        className="hero relative flex min-h-[90vh] items-center justify-center overflow-hidden px-6 text-center text-white"
      >
        <Landscape />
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
           <EventCard key={event.id} event={event} />
          ))}

        </div>
      </section>

      {/* COMMUNITY */}
      <Community />

      {/* FOOTER */}

     <Footer />

    </div>
  );
}

export default App;