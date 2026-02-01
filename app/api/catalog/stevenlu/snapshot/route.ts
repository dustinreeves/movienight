import { NextResponse } from "next/server";
import { fetchWithCache } from "../../../../../lib/catalogCache";
import { normalizeStevenLuMovies } from "../../../../../lib/stevenlu";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  if (!date || !/^\d{8}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }

  const url = `https://popular-movies-data.stevenlu.com/movies-${date}.json`;
  const cacheKey = `stevenlu:snapshot:${date}`;
  const result = await fetchWithCache(url, cacheKey);

  if (result.status === 404) {
    return NextResponse.json({ error: "No snapshot for this date" }, { status: 404 });
  }

  if (result.status !== 200) {
    return NextResponse.json({ error: "Upstream unavailable" }, { status: result.status });
  }

  const normalized = normalizeStevenLuMovies(result.payload as any[], `stevenlu-snapshot:${date}`);
  return NextResponse.json({ source: `snapshot:${date}`, movies: normalized });
}
