import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const participantId = String(body.participantId ?? "");
  const movieId = String(body.movieId ?? "");

  if (!participantId || !movieId) {
    return NextResponse.json({ error: "Missing participant or movie" }, { status: 400 });
  }

  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
    include: { session: true }
  });

  if (!movie) {
    return NextResponse.json({ error: "Movie not found" }, { status: 404 });
  }

  if (movie.session.status !== "open") {
    return NextResponse.json({ error: "Session finalized" }, { status: 400 });
  }

  const existing = await prisma.vote.findUnique({
    where: { participantId_movieId: { participantId, movieId } }
  });

  if (existing) {
    await prisma.vote.delete({ where: { id: existing.id } });
  } else {
    await prisma.vote.create({
      data: {
        participantId,
        movieId,
        sessionId: movie.sessionId
      }
    });
  }

  return NextResponse.json({ ok: true });
}
