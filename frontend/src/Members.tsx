import { useEffect, useState } from "react";

interface Member {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function Members() {
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Retrieve members from PostgreSQL through FastAPI
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/members", {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to retrieve members");
        }

        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          setMembers(data);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Unable to load members.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  // Search members in real time
  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.email} ${member.id}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  function openForm(member?: Member) {
    setEditing(member ?? null);
    setName(member?.name ?? "");
    setEmail(member?.email ?? "");
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditing(null);
    setName("");
    setEmail("");
    setError("");
  }

  // Create or update a member
  async function saveMember() {
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const url = editing
        ? `/api/members/${editing.id}`
        : "/api/members";

      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          typeof data.detail === "string"
            ? data.detail
            : data.detail?.[0]?.msg ?? "Check your information."
        );

        return;
      }

      if (editing) {
        setMembers((previous) =>
          previous.map((member) =>
            member.id === editing.id ? data : member
          )
        );
      } else {
        setMembers((previous) => [data, ...previous]);
      }

      setSearch("");
      closeForm();
    } catch {
      setError("Unable to save member. Check your connection.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Membership overview */}

      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#370009] to-[#791b0b] text-white">
        <div className="flex flex-wrap items-center justify-between gap-6 p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-100">
              Our community
            </p>

            <h2 className="mt-3 font-serif text-4xl">
              COLSA Members
            </h2>

            <p className="mt-3 text-sm text-white/70">
              Una comunidad lejos de casa.
            </p>
          </div>

          <div>
            <p className="text-5xl font-bold">
              {loading ? "..." : members.length}
            </p>

            <p className="mt-1 text-sm text-white/70">
              Total members
            </p>
          </div>
        </div>

        <div className="h-1.5 bg-[linear-gradient(90deg,#ffcd00_50%,#003893_50%_75%,#ce1126_75%)]" />
      </section>

      {/* Member directory */}

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold">
            Member directory
          </h2>

          <button
            disabled={loading || saving}
            onClick={() => openForm()}
            className="cursor-pointer rounded-xl bg-[#500000] px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#750000] hover:shadow-lg disabled:opacity-50"
          >
            + Add member
          </button>
        </div>

        {/* Search bar */}

        <input
          type="search"
          placeholder="Search by name, email or ID..."
          aria-label="Search members"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mt-6 w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-5 py-4 text-sm outline-none transition focus:border-[#500000] focus:ring-2 focus:ring-[#500000]/10"
        />

        {/* Registration form */}

        {showForm && (
          <form
            className="modal-animation mt-6 rounded-2xl border border-stone-100 bg-[#faf8f5] p-6"
            onSubmit={(e) => {
              e.preventDefault();
              void saveMember();
            }}
          >
            <h3 className="mb-5 text-lg font-bold">
              {editing ? "Edit member" : "Register a member"}
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="text"
                placeholder="Full name"
                aria-label="Full name"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white p-4 text-sm outline-none focus:border-[#500000]"
              />

              <input
                type="email"
                placeholder="Email address"
                aria-label="Email address"
                required
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white p-4 text-sm outline-none focus:border-[#500000]"
              />
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="submit"
                disabled={saving || !name.trim()}
                className="cursor-pointer rounded-xl bg-[#500000] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#750000] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editing
                  ? "Save changes"
                  : "Register member"}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={closeForm}
                className="cursor-pointer rounded-xl border border-stone-200 px-5 py-3 text-sm transition hover:bg-white"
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

        {/* Member list */}

        {loading && (
          <p className="py-8 text-center text-stone-500">
            Loading members...
          </p>
        )}

        {!loading && !error && filteredMembers.length === 0 && (
          <p className="py-10 text-center text-stone-500">
            No members found.
          </p>
        )}

        <div className="mt-4">
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 px-2 py-5 transition-colors duration-300 last:border-0 hover:bg-[#faf8f5]"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#500000] font-bold text-white">
                  {member.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <p className="font-semibold">
                    {member.name}
                  </p>

                  <p className="break-all text-sm text-stone-500">
                    {member.email}
                  </p>

                  <p className="mt-1 text-xs text-stone-400">
                    Member #{member.id}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    member.role === "admin"
                      ? "bg-[#500000] text-white"
                      : member.role === "officer"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {member.role}
                </span>

                <button
                  disabled={saving}
                  onClick={() => openForm(member)}
                  className="cursor-pointer rounded-lg border border-stone-200 px-4 py-2 text-sm transition hover:bg-[#500000] hover:text-white"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}