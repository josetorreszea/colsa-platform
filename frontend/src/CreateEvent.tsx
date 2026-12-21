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
  selectedEvent?: ColsaEvent;
  onCreated: (event: ColsaEvent) => void;
  onDeleted: (id: number) => void;
}

export default function CreateEvent({
  selectedEvent,
  onCreated,
  onDeleted,
}: Props) {
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const editing = mode === "edit" ? selectedEvent : undefined;

  const field =
    "w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#500000]";

  function localDate(value: string) {
    const date = new Date(value);

    return new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16);
  }

  // CREATE OR UPDATE EVENT

  async function handleSubmit(form: HTMLFormElement) {
    if (loading) return;

    setLoading(true);
    setError("");

    const data = new FormData(form);

    try {
      const url = editing
        ? `/api/events/${editing.id}`
        : "/api/events";

      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",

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
            : result.detail?.[0]?.msg ?? "Invalid event information."
        );

        return;
      }

      onCreated(result);
      setMode(null);
    } catch {
      setError("Unable to verify the result. Refresh before retrying.");
    } finally {
      setLoading(false);
    }
  }

  // DELETE EVENT

  async function deleteEvent() {
    if (!selectedEvent || loading) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${selectedEvent.name}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/events/${selectedEvent.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        setError(
          "Unable to delete this event. Check for associated payments or registrations."
        );

        return;
      }

      onDeleted(selectedEvent.id);
      setMode(null);
    } catch {
      setError("Unable to verify deletion. Refresh before retrying.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-6">
      <div className="flex flex-wrap justify-end gap-3">

        {selectedEvent && (
          <>
            <button
              disabled={loading}
              onClick={() => {
                setMode("edit");
                setError("");
              }}
              className="cursor-pointer rounded-xl border border-[#500000]/20 bg-white px-5 py-3 text-sm font-semibold transition hover:bg-stone-100"
            >
              Edit event
            </button>

            <button
              disabled={loading}
              onClick={deleteEvent}
              className="cursor-pointer rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              Delete event
            </button>
          </>
        )}

        <button
          disabled={loading}
          onClick={() => {
            setMode("create");
            setError("");
          }}
          className="cursor-pointer rounded-xl bg-[#500000] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#750000]"
        >
          + Create event
        </button>
      </div>

      {mode && (
        <form
          key={mode}
          className="modal-animation mt-5 rounded-3xl bg-white p-7 shadow-sm"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit(e.currentTarget);
          }}
        >
          <h2 className="mb-6 font-serif text-3xl">
            {editing ? "Edit event" : "Create an event"}
          </h2>

          <div className="grid gap-5 md:grid-cols-2">

            <label className="text-sm font-semibold">
              Event name

              <input
                name="name"
                required
                maxLength={150}
                defaultValue={editing?.name ?? ""}
                className={field}
              />
            </label>

            <label className="text-sm font-semibold">
              Location

              <input
                name="location"
                required
                maxLength={255}
                defaultValue={editing?.location ?? ""}
                className={field}
              />
            </label>

            <label className="text-sm font-semibold md:col-span-2">
              Description

              <textarea
                name="description"
                rows={3}
                defaultValue={editing?.description ?? ""}
                className={field}
              />
            </label>

            <label className="text-sm font-semibold">
              Date and time (local)

              <input
                name="starts_at"
                type="datetime-local"
                required
                defaultValue={
                  editing ? localDate(editing.starts_at) : ""
                }
                className={field}
              />
            </label>

            <label className="text-sm font-semibold">
              Capacity

              <input
                name="capacity"
                type="number"
                min="1"
                placeholder="Unlimited"
                defaultValue={editing?.capacity ?? ""}
                className={field}
              />
            </label>

            <label className="text-sm font-semibold">
              Ticket price (USD)

              <input
                name="ticket_price"
                type="number"
                min="0"
                max="99999999.99"
                step="0.01"
                defaultValue={editing?.ticket_price ?? 0}
                required
                className={field}
              />
            </label>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-xl bg-[#500000] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : editing
                ? "Save changes"
                : "Create event"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setMode(null);
                setError("");
              }}
              className="cursor-pointer rounded-xl border border-stone-200 px-6 py-3 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}