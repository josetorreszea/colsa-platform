import { useEffect, useState } from "react";
import Members from "./Members";
import CreateEvent from "./CreateEvent";
import type { ColsaEvent } from "./CreateEvent";



type Payment = {
    id: number;
    member_name: string | null;
    amount: number;
    payment_method: string;
    category: string;
    status: "pending" | "confirmed" | "rejected";
};

type Report = {
    summary: {
        total_revenue: number;
        pending_amount: number;
        ticket_revenue: number;
        food_revenue: number;
    };
    payments: Payment[];
    registrations: {
        id: number;
        member_id: number;
        name: string;
        status: string;
        registered_at: string;
    }[];
};

const money = (n: number) => `$${Number(n).toFixed(2)}`;

const primary =
    "rounded-xl bg-[#500000] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#790000] disabled:opacity-50 cursor-pointer";

const field =
    "min-w-0 rounded-xl border border-stone-200 bg-white p-3 text-sm";

export default function Dashboard({
    events,
    onEventCreated,
    onEventDeleted,
}: {
    events: ColsaEvent[];
    onEventCreated: (event: ColsaEvent) => void;
    onEventDeleted: (id: number) => void;
}) {
    const [id, setId] = useState(2);
    const [activeTab, setActiveTab] = useState("events");

    const event = events.find((e) => e.id === id) ?? events[0];

    return (
        <main className="mx-auto max-w-6xl text-[#500000]">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold tracking-[.2em]">
                        COLSA · TEXAS A&M
                    </p>

                    <h1 className="mt-2 font-serif text-4xl">
                        Officer Dashboard
                    </h1>
                </div>

                {activeTab === "events" && event && (
                    <select
                        className={field + " w-full sm:w-80"}
                        aria-label="Select event"
                        value={event.id}
                        onChange={(e) => setId(Number(e.target.value))}
                    >
                        {events.map((e) => (
                            <option key={e.id} value={e.id}>
                                #{e.id} · {e.name} · {money(e.ticket_price)}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* Dashboard navigation */}

            <div className="mb-6 flex gap-2 rounded-2xl bg-white p-2 shadow-sm">
                <button
                    onClick={() => setActiveTab("events")}
                    className={`flex-1 cursor-pointer rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300 ${activeTab === "events"
                            ? "bg-[#500000] text-white shadow-md"
                            : "text-stone-500 hover:bg-stone-100"
                        }`}
                >
                    Events & Payments
                </button>

                <button
                    onClick={() => setActiveTab("members")}
                    className={`flex-1 cursor-pointer rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300 ${activeTab === "members"
                            ? "bg-[#500000] text-white shadow-md"
                            : "text-stone-500 hover:bg-stone-100"
                        }`}
                >
                    Members
                </button>
            </div>






            {activeTab === "events" && (
                <CreateEvent
                   key={`create-${event?.id ?? "empty"}`}
                    selectedEvent={event}

                    onCreated={(newEvent) => {
                        onEventCreated(newEvent);
                        setId(newEvent.id);
                    }}

                    onDeleted={(deletedId) => {
                        onEventDeleted(deletedId);

                        const remaining = events.filter(
                            (e) => e.id !== deletedId
                        );

                        setId(remaining[0]?.id ?? 0);
                    }}
                />
            )}
            {/* Dashboard content */}

            {activeTab === "events" ? (
                event ? (
                    <EventReport key={`report-${event.id}`} event={event} />
                ) : (
                    <p>No events available.</p>
                )
            ) : (
                <Members />
            )}
        </main>
    );
}

function EventReport({ event }: { event: ColsaEvent }) {
    const base = `/api/events/${event.id}`;

    const [report, setReport] = useState<Report | null>(null);
    const [refresh, setRefresh] = useState(0);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [open, setOpen] = useState(false);

    // Retrieve information from FastAPI
    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        async function read(path: string) {
            const response = await fetch(base + path, { signal });

            if (!response.ok) {
                throw new Error(path);
            }

            return response.json();
        }

        Promise.all([
            read("/payments/summary"),
            read("/payments"),
            read("/registrations"),
        ])
            .then(([summary, payments, registrations]) => {
                if (!signal.aborted) {
                    setReport({ summary, payments, registrations });
                }
            })
            .catch(() => {
                if (!signal.aborted) {
                    setError("Could not load the report. Check FastAPI.");
                }
            });

        return () => controller.abort();
    }, [base, refresh]);
    // Cancel an existing RSVP
    async function cancelRegistration(
        memberId: number,
        memberName: string
    ) {
        if (busy) return;

        const confirmed = window.confirm(
            `Cancel ${memberName}'s registration for ${event.name}?`
        );

        if (!confirmed) return;

        setBusy(true);

        try {
            const response = await fetch(
                `${base}/registrations/${memberId}/cancel`,
                {
                    method: "PATCH",
                }
            );

            if (!response.ok) {
                const data = await response.json();

                window.alert(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Unable to cancel registration."
                );

                return;
            }

            reload();
        } catch {
            window.alert("Unable to connect to the server.");
        } finally {
            setBusy(false);
        }
    }
    // Refresh dashboard data
    function reload() {
        setReport(null);
        setError("");
        setRefresh((n) => n + 1);
    }

    // Create, confirm or reject payments
    async function save(path: string, body?: object) {
        if (busy) return;

        setBusy(true);
        setError("");

        try {
            const response = await fetch(
                base + "/payments" + path,
                body
                    ? {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify(body),
                    }
                    : {
                        method: "PATCH",
                    }
            );

            if (!response.ok) {
                const data = await response.json();

                setError(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Check your payment details."
                );

                return;
            }

            setOpen(false);
            reload();
        } catch {
            setError("Could not verify the result. Refresh before trying again.");
        } finally {
            setBusy(false);
        }
    }

    if (!report) {
        return error ? (
            <button className={primary} onClick={reload}>
                {error} Retry
            </button>
        ) : (
            <p>Loading event report…</p>
        );
    }

    const { summary, payments, registrations } = report;

    const count = registrations.filter(
        (r) => r.status === "confirmed"
    ).length;

    const cards = [
        ["Ticket sales", money(summary.ticket_revenue)],
        ["Food sales", money(summary.food_revenue)],
        ["Pending", money(summary.pending_amount)],
        ["RSVPs", event.capacity ? `${count} / ${event.capacity}` : count],
    ];

    return (
        <div className="space-y-5">
            {/* Main revenue card */}

            <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#370009] to-[#791b0b] text-white">
                <div className="p-7">
                    <h2 className="font-serif text-3xl">
                        {event.name}
                    </h2>

                    <p className="mt-6 text-sm text-orange-100">
                        Confirmed revenue
                    </p>

                    <p className="text-5xl font-bold tracking-tight">
                        {money(summary.total_revenue)}
                    </p>
                </div>

                <div className="h-1.5 bg-[linear-gradient(90deg,#ffcd00_50%,#003893_50%_75%,#ce1126_75%)]" />
            </section>

            {/* Statistics cards */}

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {cards.map(([label, value]) => (
                    <div
                        key={label}
                        className="rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-1"
                    >
                        <p className="text-sm text-stone-600">
                            {label}
                        </p>

                        <p className="mt-1 text-xl font-bold sm:text-2xl">
                            {value}
                        </p>
                    </div>
                ))}
            </div>
            {/* RSVP Management */}

            <details className="group rounded-3xl bg-white p-6 shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold">
                            Guest list
                        </h2>

                        <p className="mt-1 text-sm text-stone-500">
                            {count} confirmed attendees
                        </p>
                    </div>

                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#500000]/5 text-xl transition-transform duration-300 group-open:rotate-180">
                        ↓
                    </span>
                </summary>

                <div className="mt-5 space-y-3">
                    {registrations.length === 0 && (
                        <p className="text-sm text-stone-500">
                            No registrations yet.
                        </p>
                    )}

                    {registrations.map((registration) => (
                        <div
                            key={registration.id}
                            className="flex items-center justify-between rounded-2xl border border-stone-100 p-4 transition-all duration-300 hover:bg-[#faf8f5]"
                        >
                            <div className="flex items-center gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#500000] font-bold text-white">
                                    {registration.name.charAt(0).toUpperCase()}
                                </div>

                                <div>
                                    <p className="font-semibold">
                                        {registration.name}
                                    </p>

                                    <p className="text-xs text-stone-500">
                                        Member #{registration.member_id}
                                    </p>

                                    <p className="mt-1 text-xs text-stone-400">
                                        {new Date(
                                            registration.registered_at
                                        ).toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                            timeZone: "America/Chicago",
                                        })}
                                    </p>
                                </div>
                            </div>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${registration.status === "confirmed"
                                        ? "bg-emerald-50 text-emerald-800"
                                        : "bg-red-50 text-red-800"
                                    }`}
                            >
                                {registration.status}
                            </span>
                            {registration.status === "confirmed" && (
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                        cancelRegistration(
                                            registration.member_id,
                                            registration.name
                                        )
                                    }
                                    className="cursor-pointer rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                                >
                                    Cancel RSVP
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </details>
            {/* Payment management */}

            <section className="rounded-3xl bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold">
                        Payment history
                    </h2>

                    <div className="flex items-center gap-4">
                        <button
                            disabled={busy}
                            onClick={reload}
                            className="cursor-pointer text-sm"
                        >
                            Refresh
                        </button>

                        <button
                            disabled={busy}
                            className={primary}
                            onClick={() => setOpen(!open)}
                        >
                            {open ? "Close" : "+ Record payment"}
                        </button>
                    </div>
                </div>

                {error && (
                    <p role="alert" className="mt-4 text-red-700">
                        {error}
                    </p>
                )}

                {/* New payment form */}

                {open && (
                    <form
                        className="mt-4 grid gap-3 rounded-2xl bg-[#faf8f5] p-4 sm:grid-cols-2"
                        onSubmit={(e) => {
                            e.preventDefault();

                            const form = new FormData(e.currentTarget);

                            void save("", {
                                amount: form.get("amount"),
                                member_id: Number(form.get("member")) || null,
                                payment_method: form.get("method"),
                                category: form.get("category"),
                            });
                        }}
                    >
                        <input
                            className={field}
                            name="amount"
                            type="number"
                            min="0.01"
                            max="99999999.99"
                            step="0.01"
                            required
                            placeholder="Amount (USD)"
                            aria-label="Amount in dollars"
                        />

                        <input
                            className={field}
                            name="member"
                            type="number"
                            min="1"
                            placeholder="Member ID (optional)"
                            aria-label="Member ID (optional)"
                        />

                        <select
                            className={field}
                            name="method"
                            aria-label="Payment method"
                        >
                            <option value="zelle">Zelle</option>
                            <option value="venmo">Venmo</option>
                            <option value="cash">Cash</option>
                        </select>

                        <select
                            className={field}
                            name="category"
                            aria-label="Category"
                        >
                            <option value="ticket">Ticket</option>
                            <option value="food">Food</option>
                        </select>

                        <button className={primary} disabled={busy}>
                            Save as pending
                        </button>
                    </form>
                )}

                {/* Payment list */}

                {!payments.length && (
                    <p className="mt-6">No payments yet.</p>
                )}

                {payments.map((p) => (
                    <div
                        key={p.id}
                        className="mt-4 flex flex-wrap items-center gap-3 border-t border-stone-100 pt-4"
                    >
                        <div className="mr-auto">
                            <p className="font-bold">
                                {p.member_name ?? "Guest"} · #{p.id}
                            </p>

                            <p className="text-sm capitalize text-stone-500">
                                {p.category} · {p.payment_method}
                            </p>
                        </div>

                        <span className="font-bold">
                            {money(p.amount)}
                        </span>

                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${p.status === "confirmed"
                                    ? "bg-emerald-50 text-emerald-800"
                                    : p.status === "rejected"
                                        ? "bg-red-50 text-red-800"
                                        : "bg-amber-50 text-amber-900"
                                }`}
                        >
                            {p.status}
                        </span>

                        {/* Payment verification buttons */}

                        {p.status === "pending" && !open && (
                            <div className="flex gap-3">
                                {(["confirm", "reject"] as const).map((action) => (
                                    <button
                                        key={action}
                                        disabled={busy}
                                        className={primary + " capitalize"}
                                        onClick={() => {
                                            if (
                                                window.confirm(
                                                    `Do you want to ${action} payment #${p.id} for ${money(p.amount)}?`
                                                )
                                            ) {
                                                void save(`/${p.id}/${action}`);
                                            }
                                        }}
                                    >
                                        {action}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </section>
        </div>
    );
}