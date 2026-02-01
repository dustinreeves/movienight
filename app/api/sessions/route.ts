import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { generateJoinCode } from "../../../lib/code";

const MAX_MOVIES = 10;

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const participants: string[] = Array.isArray(body.participants) ? body.participants : [];
  const movies = Array.isArray(body.movies) ? body.movies : [];
  const vetoMode = body.vetoMode === "soft" ? "soft" : "hard";

  if (!name) {
    return NextResponse.json({ error: "Session name required" }, { status: 400 });
  }

  const uniqueParticipants = Array.from(
    new Set(participants.map((participant) => String(participant).trim()).filter(Boolean))
  );

  if (uniqueParticipants.length === 0) {
    return NextResponse.json({ error: "Add at least one participant" }, { status: 400 });
  }

  if (movies.length === 0) {
    return NextResponse.json({ error: "Add at least one movie" }, { status: 400 });
  }

  if (movies.length > MAX_MOVIES) {
    return NextResponse.json({ error: "Max 10 movies" }, { status: 400 });
  }

  let joinCode = generateJoinCode();
  let attempts = 0;
  while (attempts < 5) {
    const existing = await prisma.session.findUnique({ where: { joinCode } });
    if (!existing) break;
    joinCode = generateJoinCode();
    attempts += 1;
  }

  const session = await prisma.session.create({
    data: {
      name,
      joinCode,
      vetoMode,
      participants: {
        create: uniqueParticipants.map((participant) => ({ name: participant }))
      },
      movies: {
        create: movies.map((movie: any) => ({
          title: String(movie.title).trim(),
          year: movie.year ? Number(movie.year) : null,
          service: movie.service ? String(movie.service) : null,
          url: movie.url ? String(movie.url) : null,
          imdbId: movie.imdbId ? String(movie.imdbId) : null,
          tmdbId: movie.tmdbId ? Number(movie.tmdbId) : null,
          posterUrl: movie.posterUrl ? String(movie.posterUrl) : null,
          genresJson: movie.genres ? JSON.stringify(movie.genres) : null,
          addedFromSource: movie.source ? String(movie.source) : null
        }))
      }
    }
  });

  return NextResponse.json({
    id: session.id,
    joinCode: session.joinCode,
    status: session.status,
    vetoMode: session.vetoMode
  });
}
