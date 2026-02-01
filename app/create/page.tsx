"use client";

import { useEffect, useMemo, useState } from "react";
import { listSnapshotDates, type MovieCandidate } from "../../lib/stevenlu";

const MAX_MOVIES = 10;

type DraftMovie = {
  title: string;
  year?: string;
  service?: string;
  url?: string;
  imdbId?: string | null;
  tmdbId?: number | null;
  posterUrl?: string | null;
  genres?: string[] | null;
  source?: string;
};

export default function CreateSessionPage() {
  const [name, setName] = useState("");
  const [participantsText, setParticipantsText] = useState("");
  const [movies, setMovies] = useState<DraftMovie[]>([]);
  const [manual, setManual] = useState<DraftMovie>({ title: "" });
  const [activeTab, setActiveTab] = useState<"manual" | "popular">("manual");
  const [source, setSource] = useState<"current" | "snapshot">("current");
  const [snapshotDate, setSnapshotDate] = useState("");
  const [catalog, setCatalog] = useState<MovieCandidate[]>([]);
  const [search, setSearch] = useState("");
  const [vetoMode, setVetoMode] = useState<"hard" | "soft">("hard");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const snapshotDates = useMemo(() => listSnapshotDates(90), []);

  useEffect(() => {
    if (snapshotDates.length > 0 && !snapshotDate) {
      setSnapshotDate(snapshotDates[0]);
    }
  }, [snapshotDates, snapshotDate]);

  const addMovie = (movie: DraftMovie) => {
    if (movies.length >= MAX_MOVIES) {
      setError("Movie limit reached (10).");
      return;
    }
    if (!movie.title.trim()) {
      setError("Movie title is required.");
      return;
    }
    setMovies((prev) => [...prev, movie]);
    setError(null);
  };

  const addManual = () => {
    addMovie({ ...manual, title: manual.title.trim() });
    setManual({ title: "" });
  };

  const removeMovie = (index: number) => {
    setMovies((prev) => prev.filter((_, i) => i !== index));
  };

  const loadCatalog = async () => {
    setError(null);
    setCatalog([]);
    const url =
      source === "current"
        ? "/api/catalog/stevenlu/current"
        : `/api/catalog/stevenlu/snapshot?date=${snapshotDate}`;
    const response = await fetch(url);
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error ?? "Failed to load list.");
      return;
    }
    const payload = await response.json();
    setCatalog(payload.movies ?? []);
  };

  const filteredCatalog = catalog.filter((movie) =>
    movie.title.toLowerCase().includes(search.toLowerCase())
  );

  const createSession = async () => {
    setError(null);
    setSuccess(null);
    const participants = participantsText
      .split("\n")
      .map((entry) => entry.trim())
      .filter(Boolean);

    const response = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        participants,
        movies,
        vetoMode
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error ?? "Failed to create session.");
      return;
    }

    setSuccess(`Session created! Join code: ${payload.joinCode}`);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-semibold">Create a session</h1>
        <p className="mt-2 text-sm text-slate-300">
          Add your participants and curate up to 10 movies. Participants will vote with three vetoes each.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-lg border border-slate-800 bg-slate-900 p-6">
          <label className="block text-sm text-slate-300">Session name</label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
            placeholder="Friday Movie Night"
          />
          <label className="block text-sm text-slate-300">Participant names (one per line)</label>
          <textarea
            value={participantsText}
            onChange={(event) => setParticipantsText(event.target.value)}
            className="min-h-[160px] w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
            placeholder="Alex\nJordan\nPriya"
          />
          <div>
            <label className="block text-sm text-slate-300">Veto mode</label>
            <select
              value={vetoMode}
              onChange={(event) => setVetoMode(event.target.value as "hard" | "soft")}
              className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
            >
              <option value="hard">Hard veto (default)</option>
              <option value="soft">Soft veto (-3 points)</option>
            </select>
          </div>
          <div className="rounded-md border border-slate-800 bg-slate-950 p-4 text-sm text-slate-300">
            <p className="font-semibold text-slate-200">Movies added: {movies.length} / {MAX_MOVIES}</p>
            <ul className="mt-3 space-y-2">
              {movies.map((movie, index) => (
                <li key={`${movie.title}-${index}`} className="flex items-center justify-between gap-2">
                  <span>{movie.title}</span>
                  <button
                    onClick={() => removeMovie(index)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          {success && <p className="text-sm text-emerald-400">{success}</p>}
          <button
            onClick={createSession}
            className="w-full rounded-md bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400"
          >
            Create session
          </button>
        </div>

        <div className="space-y-4 rounded-lg border border-slate-800 bg-slate-900 p-6">
          <div className="flex gap-3">
            <button
              onClick={() => setActiveTab("manual")}
              className={`rounded-md px-3 py-1 text-sm ${
                activeTab === "manual" ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-200"
              }`}
            >
              Manual add
            </button>
            <button
              onClick={() => setActiveTab("popular")}
              className={`rounded-md px-3 py-1 text-sm ${
                activeTab === "popular" ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-200"
              }`}
            >
              Popular lists
            </button>
          </div>

          {activeTab === "manual" ? (
            <div className="space-y-3">
              <label className="block text-sm text-slate-300">Movie title</label>
              <input
                value={manual.title}
                onChange={(event) => setManual({ ...manual, title: event.target.value })}
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
                placeholder="Inception"
              />
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={manual.year ?? ""}
                  onChange={(event) => setManual({ ...manual, year: event.target.value })}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
                  placeholder="Year"
                />
                <input
                  value={manual.service ?? ""}
                  onChange={(event) => setManual({ ...manual, service: event.target.value })}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
                  placeholder="Service (Netflix)"
                />
              </div>
              <input
                value={manual.url ?? ""}
                onChange={(event) => setManual({ ...manual, url: event.target.value })}
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
                placeholder="Link (optional)"
              />
              <button
                onClick={addManual}
                className="rounded-md bg-emerald-500 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-400"
              >
                Add movie
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <select
                  value={source}
                  onChange={(event) => setSource(event.target.value as "current" | "snapshot")}
                  className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="current">Current list</option>
                  <option value="snapshot">Snapshot date</option>
                </select>
                {source === "snapshot" && (
                  <select
                    value={snapshotDate}
                    onChange={(event) => setSnapshotDate(event.target.value)}
                    className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                  >
                    {snapshotDates.map((date) => (
                      <option key={date} value={date}>
                        {date}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <button
                onClick={loadCatalog}
                className="rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:border-slate-500"
              >
                Load list
              </button>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                placeholder="Search titles"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredCatalog.map((movie) => (
                  <div key={`${movie.title}-${movie.imdbId ?? movie.tmdbId ?? ""}`} className="rounded-md border border-slate-800 bg-slate-950 p-3">
                    {movie.posterUrl && (
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="h-40 w-full rounded object-cover"
                      />
                    )}
                    <div className="mt-2 text-sm font-semibold text-white">{movie.title}</div>
                    <button
                      onClick={() =>
                        addMovie({
                          title: movie.title,
                          imdbId: movie.imdbId ?? undefined,
                          tmdbId: movie.tmdbId ?? undefined,
                          posterUrl: movie.posterUrl ?? undefined,
                          genres: movie.genres ?? undefined,
                          source: movie.source
                        })
                      }
                      className="mt-2 w-full rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-400"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
