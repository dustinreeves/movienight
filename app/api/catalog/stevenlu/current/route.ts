import { NextResponse } from "next/server";
import { fetchWithCache } from "../../../../../lib/catalogCache";
import { normalizeStevenLuMovies } from "../../../../../lib/stevenlu";

const CURRENT_URL = "https://popular-movies-data.stevenlu.com/movies.json";

export async function GET() {
  const cacheKey = "stevenlu:current";
  const result = await fetchWithCache(CURRENT_URL, cacheKey);
  if (result.status !== 200) {
    return NextResponse.json({ error: "Upstream unavailable" }, { status: result.status });
  }

  const normalized = normalizeStevenLuMovies(result.payload as any[], "stevenlu-current");
  return NextResponse.json({ source: "current", movies: normalized });
}
