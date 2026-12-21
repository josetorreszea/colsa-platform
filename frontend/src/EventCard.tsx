import RSVPButton from "./RSVPButton";
import type { ColsaEvent } from "./CreateEvent";

interface EventCardProps {
  event: ColsaEvent;
}

function getTheme(name: string) {
  const title = name.toLowerCase();

  if (
    title.includes("salsa") ||
    title.includes("dance") ||
    title.includes("bachata")
  ) {
    return {
      background: "linear-gradient(135deg, #7b1717, #d65a30)",
      accent: "#ffd381",
      illustration: "music",
    };
  }

  if (
    title.includes("cultural") ||
    title.includes("colombia")
  ) {
    return {
      background: "linear-gradient(135deg, #102b47, #255d80)",
      accent: "#ffce61",
      illustration: "mountains",
    };
  }

  if (
    title.includes("food") ||
    title.includes("empanada")
  ) {
    return {
      background: "linear-gradient(135deg, #b65322, #e99a37)",
      accent: "#fff0bb",
      illustration: "sun",
    };
  }

  return {
    background: "linear-gradient(135deg, #350008, #790e20)",
    accent: "#f8cc85",
    illustration: "sun",
  };
}

export default function EventCard({ event }: EventCardProps) {
  const theme = getTheme(event.name);

  const date = new Date(event.starts_at);

  const month = date.toLocaleDateString("en-US", {
    month: "short",
    timeZone: "America/Chicago",
  });

  const day = date.toLocaleDateString("en-US", {
    day: "2-digit",
    timeZone: "America/Chicago",
  });

  const year = date.toLocaleDateString("en-US", {
    year: "numeric",
    timeZone: "America/Chicago",
  });

  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Chicago",
  });

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-black/5 bg-white shadow-sm transition-shadow duration-500 hover:shadow-xl">

      {/* EVENT POSTER */}

      <div
        className="relative h-52 overflow-hidden rounded-t-3xl"
        style={{ background: theme.background }}
      >
        {/* Decorative illustration */}

        <div
          aria-hidden="true"
          className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-110"
        >
          {/* Music events */}

          {theme.illustration === "music" && (
            <svg
              viewBox="0 0 400 240"
              className="h-full w-full"
              preserveAspectRatio="xMidYMid slice"
            >
              <circle
                cx="315"
                cy="135"
                r="132"
                fill="#210d18"
              />

              {[45, 55, 65, 75, 85, 95, 105, 115].map((r) => (
                <circle
                  key={r}
                  cx="315"
                  cy="135"
                  r={r}
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity="0.12"
                />
              ))}

              <circle
                cx="315"
                cy="135"
                r="40"
                fill={theme.accent}
              />

              <circle
                cx="315"
                cy="135"
                r="8"
                fill="#210d18"
              />

              <path
                d="M0 210 Q100 150 190 210 T400 200"
                stroke={theme.accent}
                strokeWidth="3"
                fill="none"
                opacity="0.5"
              />
            </svg>
          )}

          {/* Cultural events */}

          {theme.illustration === "mountains" && (
            <svg
              viewBox="0 0 400 240"
              className="h-full w-full"
              preserveAspectRatio="xMidYMid slice"
            >
              <circle
                cx="300"
                cy="95"
                r="55"
                fill={theme.accent}
              />

              <path
                d="M0 180 L130 100 L210 160 L300 95 L400 160 V240 H0Z"
                fill="#4c8591"
              />

              <path
                d="M0 155 L110 200 L240 135 L330 175 L400 130 V240 H0Z"
                fill="#245563"
              />

              <path
                d="M0 185 Q120 150 200 210 Q310 150 400 175 V240 H0Z"
                fill="#103442"
              />

              <path
                d="M0 220 Q100 180 240 225 T400 205 V240 H0Z"
                fill="#092331"
              />
            </svg>
          )}

          {/* Other events */}

          {theme.illustration === "sun" && (
            <svg
              viewBox="0 0 400 240"
              className="h-full w-full"
              preserveAspectRatio="xMidYMid slice"
            >
              {Array.from({ length: 24 }).map((_, i) => (
                <line
                  key={i}
                  x1="300"
                  y1="65"
                  x2="300"
                  y2="15"
                  stroke={theme.accent}
                  strokeWidth="3"
                  transform={`rotate(${i * 15} 300 135)`}
                  opacity="0.6"
                />
              ))}

              <circle
                cx="300"
                cy="135"
                r="58"
                fill={theme.accent}
              />

              <path
                d="M0 200 Q130 140 250 215 T400 170 V240 H0Z"
                fill="#300010"
                opacity="0.45"
              />
            </svg>
          )}
        </div>

        {/* Date */}

        <div className="relative z-10 flex h-full flex-col justify-center px-7 text-white">
          <p className="text-sm font-bold tracking-[0.25em] uppercase">
            {month}
          </p>

          <p className="font-serif text-7xl leading-none">
            {day}
          </p>

          <p className="mt-2 text-sm tracking-[0.2em] text-white/80">
            {year}
          </p>
        </div>
      </div>

      {/* EVENT INFORMATION */}

      <div className="flex flex-1 flex-col p-7">

        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="text-2xl leading-tight font-bold tracking-tight text-[#500000]">
            {event.name}
          </h3>

          <span className="shrink-0 rounded-full bg-[#500000]/5 px-3 py-1.5 text-sm font-semibold text-[#500000]">
            {Number(event.ticket_price) === 0
              ? "Free"
              : `$${Number(event.ticket_price).toFixed(2)}`}
          </span>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-stone-500">
          {event.description || "Join us for this COLSA event."}
        </p>

        {/* Location and time */}

        <div className="mt-auto space-y-3 border-t border-stone-100 pt-5">

          <div className="flex items-center gap-3 text-sm text-stone-600">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="shrink-0 text-[#500000]"
              aria-hidden="true"
            >
              <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>

            {event.location}
          </div>

          <div className="flex items-center gap-3 text-sm text-stone-600">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="shrink-0 text-[#500000]"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>

            {time} CT
          </div>

          {event.capacity !== null && (
            <div className="flex items-center gap-3 text-sm text-stone-600">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="shrink-0 text-[#500000]"
                aria-hidden="true"
              >
                <circle cx="9" cy="7" r="4" />
                <path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2" />
                <path d="M16 3a4 4 0 0 1 0 8M18 14a5 5 0 0 1 4 5v2" />
              </svg>

              Capacity: {event.capacity}
            </div>
          )}
        </div>

        <RSVPButton
          eventId={event.id}
          eventName={event.name}
        />
      </div>
    </article>
  );
}