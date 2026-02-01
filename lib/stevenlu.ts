export type MovieCandidate = {
  title: string;
  imdbId?: string | null;
  tmdbId?: number | null;
  posterUrl?: string | null;
  genres?: string[] | null;
  source: string;
};

type StevenLuMovie = {
  title: string;
  imdb_id?: string | null;
  tmdb_id?: number | null;
  poster_url?: string | null;
  genres?: string[] | null;
};

export function normalizeStevenLuMovies(
  movies: StevenLuMovie[],
  source: string
): MovieCandidate[] {
  return movies
    .filter((movie) => movie.title && movie.title.trim().length > 0)
    .map((movie) => ({
      title: movie.title.trim(),
      imdbId: movie.imdb_id ?? null,
      tmdbId: movie.tmdb_id ?? null,
      posterUrl: movie.poster_url ?? null,
      genres: movie.genres ?? null,
      source
    }));
}

export function listSnapshotDates(days = 90): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < days; i += 1) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    d.setUTCDate(d.getUTCDate() - i);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    dates.push(`${y}${m}${day}`);
  }
  return dates;
}
