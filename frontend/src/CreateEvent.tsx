import { useState } from "react";

export type ColsaEvent = {
  id: number;
  name: string;
  description: string | null;
  location: string;
  starts_at: string;
  ticket_price: number;
  capacity: number | null;
  created_by: number | null;
  created_at: string;
};

interface Props {
  onCreated: (event: ColsaEvent) => void;
}

export default function CreateEvent({ onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const field =
    "w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#500000] focus:ring-2 focus:ring-[#500000]/10";

  async function handleSubmit(form: HTMLFormElement) {
    if (loading) return;

    setLoading(true);
    setError("");

    const data = new FormData(form);

    try {
      const response = await fetch("/api/events", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name: String(data.get("name")).trim(),
          description: data.get("description") || null,
          location: String(data.get("location")).trim(),

          starts_at: new Date(
            String(data.get("starts_at"))
          ).toISOString(),

          ticket_price: Number(data.get("ticket_price")),
          capacity: Number(data.get("capacity")) || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(
          typeof result.detail === "string"
            ? result.detail
            : result.detail?.[0]?.msg ?? "Check event information."
        );

        return;
      }

      onCreated(result);
      setOpen(false);
    } catch {
      setError("Unable to verify event creation. Refresh before retrying.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-6">
      <div className="flex justify-end">
        <button
          disabled={loading}
          onClick={() => {
            setOpen(!open);
            setError("");
          }}
          className="cursor-pointer rounded-xl bg-[#500000] px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#750000] hover:shadow-lg"
        >
          {open ? "Close" : "+ Create event"}
        </button>
      </div>

      {open && (
        <form
          className="modal-animation mt-5 rounded-3xl bg-white p-7 shadow-sm"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit(e.currentTarget);
          }}
        >
          <p className="text-xs font-bold tracking-[0.2em]">
            COLSA · EVENT MANAGEMENT
          </p>

          <h2 className="mt-2 mb-6 font-serif text-3xl">
            Create an event
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="space-y-2 text-sm font-semibold">
              Event name

              <input
                name="name"
                required
                maxLength={150}
                placeholder="Colombian Cultural Night"
                className={field}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold">
              Location

              <input
                name="location"
                required
                maxLength={255}
                placeholder="Memorial Student Center"
                className={field}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold md:col-span-2">
              Description

              <textarea
                name="description"
                rows={3}
                placeholder="Tell the community about this event..."
                className={field}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold">
              Date and time (local)

              <input
                name="starts_at"
                type="datetime-local"
                required
                className={field}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold">
              Capacity

              <input
                name="capacity"
                type="number"
                min="1"
                placeholder="Unlimited"
                className={field}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold">
              Ticket price (USD)

              <input
                name="ticket_price"
                type="number"
                min="0"
                max="99999999.99"
                step="0.01"
                defaultValue="0"
                required
                className={field}
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-xl bg-[#500000] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#750000] disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create event"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-xl border border-stone-200 px-6 py-3 text-sm transition hover:bg-stone-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}