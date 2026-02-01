export type MovieScore = {
  id: string;
  title: string;
  votes: number;
  vetoes: number;
  addedAt: string;
};

export type RankedResult = MovieScore & { rank: number };

export type ResultsSummary = {
  winner: RankedResult | null;
  ranked: RankedResult[];
};

export function computeResults(
  movies: MovieScore[],
  vetoMode: "hard" | "soft" = "hard"
): ResultsSummary {
  if (movies.length === 0) {
    return { winner: null, ranked: [] };
  }

  const sortedByAdded = [...movies].sort(
    (a, b) => new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime()
  );

  const hardEligible = sortedByAdded.filter((movie) => movie.vetoes === 0);
  let candidates = hardEligible;

  if (vetoMode === "soft") {
    candidates = sortedByAdded;
  }

  if (candidates.length === 0) {
    candidates = sortedByAdded;
  }

  const ranked = [...candidates]
    .sort((a, b) => {
      if (vetoMode === "soft") {
        const scoreA = a.votes - a.vetoes * 3;
        const scoreB = b.votes - b.vetoes * 3;
        if (scoreA !== scoreB) {
          return scoreB - scoreA;
        }
      } else if (candidates.length === sortedByAdded.length && hardEligible.length === 0) {
        if (a.vetoes !== b.vetoes) {
          return a.vetoes - b.vetoes;
        }
      }

      if (a.votes !== b.votes) {
        return b.votes - a.votes;
      }
      return new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime();
    })
    .map((movie, index) => ({ ...movie, rank: index + 1 }));

  return {
    winner: ranked[0] ?? null,
    ranked
  };
}
