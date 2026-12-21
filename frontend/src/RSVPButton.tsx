import { useState } from "react";

interface RSVPButtonProps {
  eventId: number;
  eventName: string;
}

function RSVPButton({ eventId, eventName }: RSVPButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [memberId, setMemberId] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleRSVP() {
    if (loading) return;

    if (!Number.isInteger(Number(memberId)) || Number(memberId) <= 0) {
      setError("Please enter a valid member ID.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/events/${eventId}/registrations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            member_id: Number(memberId),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to register."
        );
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  function closeModal() {
    if (loading) return;

    setIsOpen(false);
    setMemberId("");
    setError("");
    setSuccess(false);
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="mt-6 w-full cursor-pointer rounded-xl bg-[#500000] py-3 font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#750000] hover:shadow-lg active:scale-95"
      >
        RSVP →
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`RSVP for ${eventName}`}
            className="modal-animation relative w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              disabled={loading}
              aria-label="Close"
              className="absolute top-5 right-6 cursor-pointer text-2xl text-neutral-400 hover:text-black"
            >
              ×
            </button>

            {success ? (
                 <div key="success" className="success-animation text-center">

                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
                  ✓
                </div>

                <h2 className="font-serif text-4xl text-[#500000]">
                  ¡Nos vemos!
                </h2>

                <p className="mt-4 text-neutral-500">
                  Your registration for {eventName} is confirmed.
                </p>

                <button
                  onClick={closeModal}
                  className="mt-8 w-full cursor-pointer rounded-xl bg-[#500000] py-3 font-semibold text-white"
                >
                  Done
                </button>

              </div>
            ) : (
              <>
                <p className="mb-3 text-xs font-bold tracking-widest text-neutral-400 uppercase">
                  Event Registration
                </p>

                <h2 className="pr-5 font-serif text-3xl text-[#500000]">
                  {eventName}
                </h2>

                <p className="mt-3 text-sm text-neutral-500">
                  Enter your COLSA member ID to reserve your spot.
                </p>

                <label
                  htmlFor={`member-${eventId}`}
                  className="mt-7 mb-2 block text-sm font-semibold"
                >
                  Member ID
                </label>

                <input
                  id={`member-${eventId}`}
                  type="number"
                  min="1"
                  placeholder="Enter your member ID"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-black outline-none transition focus:border-[#500000] focus:ring-2 focus:ring-[#500000]/10"
                />

                {error && (
                  <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

                <button
                  onClick={handleRSVP}
                  disabled={loading}
                  className="mt-6 w-full cursor-pointer rounded-xl bg-[#500000] py-3 font-semibold text-white transition hover:bg-[#750000] disabled:opacity-50"
                >
                  {loading ? "Registering..." : "Confirm RSVP"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default RSVPButton;