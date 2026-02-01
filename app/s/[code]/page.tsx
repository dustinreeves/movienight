"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QRCode from "qrcode.react";

type SessionState = {
  session: {
    id: string;
    name: string;
    joinCode: string;
    status: "open" | "finalized";
    vetoMode: "hard" | "soft";
    participants: { id: string; name: string; joinedAt: string | null }[];
  };
  movies: {
    id: string;
    title: string;
    year?: number | null;
    posterUrl?: string | null;
    votes: number;
    vetoes: number;
  }[];
  participant: {
    id: string;
    vetoesUsed: number;
    remainingVetoes: number;
    votedMovieIds: string[];
    vetoedMovieIds: string[];
  } | null;
};

const STORAGE_PREFIX = "movienight";

export default function SessionPage() {
  const params = useParams<{ code: string }>();
  const code = params.code.toUpperCase();
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [state, setState] = useState<SessionState | null>(null);
  const [selectedName, setSelectedName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [joinUrl, setJoinUrl] = useState("");

  useEffect(() => {
    const stored = window.localStorage.getItem(`${STORAGE_PREFIX}:${code}`);
    if (stored) {
      setParticipantId(stored);
    }
  }, [code]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setJoinUrl(`${window.location.origin}/s/${code}`);
    }
  }, [code]);

  const loadSession = async () => {
    const url = participantId
      ? `/api/sessions/${code}?participantId=${participantId}`
      : `/api/sessions/${code}`;
    const response = await fetch(url, { cache: "no-store" });
    if (response.ok) {
      const payload = await response.json();
      setState(payload);
    }
  };

  useEffect(() => {
    loadSession();
    const interval = setInterval(loadSession, 2000);
    return () => clearInterval(interval);
  }, [participantId]);

  const joinSession = async () => {
    setError(null);
    const response = await fetch("/api/sessions/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, name: selectedName })
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error ?? "Unable to join.");
      return;
    }
    window.localStorage.setItem(`${STORAGE_PREFIX}:${code}`, payload.participantId);
    setParticipantId(payload.participantId);
    setSelectedName("");
    await loadSession();
  };

  const toggleVote = async (movieId: string) => {
    await fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participantId, movieId })
    });
    await loadSession();
  };

  const toggleVeto = async (movieId: string) => {
    await fetch("/api/veto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participantId, movieId })
    });
    await loadSession();
  };

  const finalizeSession = async () => {
    await fetch("/api/finalize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });
    await loadSession();
  };

  if (!state) {
    return <div className="text-sm text-slate-300">Loading session...</div>;
  }

  const availableNames = state.session.participants.filter((participant) => !participant.joinedAt);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{state.session.name}</h1>
            <p className="text-sm text-slate-300">Join code: {state.session.joinCode}</p>
            <p className="text-xs text-slate-400">Veto mode: {state.session.vetoMode}</p>
          </div>
          <div className="rounded-md border border-slate-800 bg-slate-950 p-3 text-center">
            {joinUrl ? (
              <QRCode value={joinUrl} size={96} bgColor="#0f172a" fgColor="#e2e8f0" />
            ) : (
              <div className="h-24 w-24 animate-pulse rounded bg-slate-800" />
            )}
            <p className="mt-2 text-xs text-slate-400">Scan to join</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <span
            className={`rounded-full px-3 py-1 ${
              state.session.status === "open" ? "bg-emerald-500/20 text-emerald-200" : "bg-slate-700 text-slate-200"
            }`}
          >
            {state.session.status === "open" ? "Open" : "Finalized"}
          </span>
          <a
            href={`/s/${code}/results`}
            className="rounded-full border border-slate-700 px-3 py-1 text-slate-200"
          >
            View results
          </a>
        </div>
      </div>

      {!participantId && state.session.status === "open" && (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold">Join session</h2>
          <p className="mt-1 text-sm text-slate-300">Pick your name to lock your spot.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {availableNames.map((participant) => (
              <button
                key={participant.id}
                onClick={() => setSelectedName(participant.name)}
                className={`rounded-md px-3 py-1 text-sm ${
                  selectedName === participant.name
                    ? "bg-indigo-500 text-white"
                    : "bg-slate-800 text-slate-200"
                }`}
              >
                {participant.name}
              </button>
            ))}
          </div>
          {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
          <button
            onClick={joinSession}
            disabled={!selectedName}
            className="mt-4 rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            Join
          </button>
        </div>
      )}

      {participantId && (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Voting</h2>
            <p className="text-sm text-slate-300">
              Vetoes left: {state.participant?.remainingVetoes ?? 0}
            </p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {state.movies.map((movie) => {
              const voted = state.participant?.votedMovieIds.includes(movie.id);
              const vetoed = state.participant?.vetoedMovieIds.includes(movie.id);
              return (
                <div key={movie.id} className="rounded-md border border-slate-800 bg-slate-950 p-4">
                  {movie.posterUrl && (
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="h-48 w-full rounded object-cover"
                    />
                  )}
                  <div className="mt-3">
                    <h3 className="text-lg font-semibold">{movie.title}</h3>
                    <p className="text-xs text-slate-400">Votes: {movie.votes} • Vetoes: {movie.vetoes}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => toggleVote(movie.id)}
                      disabled={state.session.status !== "open"}
                      className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold ${
                        voted ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-200"
                      } disabled:opacity-50`}
                    >
                      {voted ? "Unvote" : "Vote"}
                    </button>
                    <button
                      onClick={() => toggleVeto(movie.id)}
                      disabled={
                        state.session.status !== "open" ||
                        (!vetoed && (state.participant?.remainingVetoes ?? 0) === 0)
                      }
                      className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold ${
                        vetoed ? "bg-red-500 text-white" : "bg-slate-800 text-slate-200"
                      } disabled:opacity-50`}
                    >
                      {vetoed ? "Remove veto" : "Veto"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold">Host controls</h2>
        <p className="text-sm text-slate-300">Finalize to lock votes and reveal results.</p>
        <button
          onClick={finalizeSession}
          disabled={state.session.status !== "open"}
          className="mt-3 rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Finalize session
        </button>
      </div>
    </div>
  );
}
