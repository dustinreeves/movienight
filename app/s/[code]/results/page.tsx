"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type ResultsPayload = {
  session: {
    name: string;
    joinCode: string;
    status: "open" | "finalized";
  };
  movies: { id: string; title: string; votes: number; vetoes: number }[];
  results: {
    winner: { id: string; title: string; votes: number; vetoes: number; rank: number } | null;
    ranked: { id: string; title: string; votes: number; vetoes: number; rank: number }[];
  };
};

export default function ResultsPage() {
  const params = useParams<{ code: string }>();
  const code = params.code.toUpperCase();
  const [data, setData] = useState<ResultsPayload | null>(null);

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/sessions/${code}`, { cache: "no-store" });
      if (response.ok) {
        const payload = await response.json();
        setData(payload);
      }
    };
    load();
  }, [code]);

  if (!data) {
    return <div className="text-sm text-slate-300">Loading results...</div>;
  }

  const totalVotes = data.movies.reduce((sum, movie) => sum + movie.votes, 0);
  const totalVetoes = data.movies.reduce((sum, movie) => sum + movie.vetoes, 0);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-semibold">Results for {data.session.name}</h1>
        <p className="text-sm text-slate-300">Join code: {data.session.joinCode}</p>
        <p className="mt-2 text-xs text-slate-400">Total votes: {totalVotes} • Total vetoes: {totalVetoes}</p>
      </div>

      {data.results.winner ? (
        <div className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 p-6">
          <h2 className="text-lg font-semibold">Winner</h2>
          <p className="mt-2 text-2xl font-bold text-emerald-200">{data.results.winner.title}</p>
          <p className="text-sm text-emerald-200">
            Votes: {data.results.winner.votes} • Vetoes: {data.results.winner.vetoes}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">No movies yet.</div>
      )}

      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold">Ranked list</h2>
        <div className="mt-4 space-y-2">
          {data.results.ranked.map((movie) => (
            <div key={movie.id} className="flex items-center justify-between rounded-md bg-slate-950 px-4 py-2">
              <div>
                <p className="font-semibold">
                  #{movie.rank} {movie.title}
                </p>
                <p className="text-xs text-slate-400">
                  Votes: {movie.votes} • Vetoes: {movie.vetoes}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
