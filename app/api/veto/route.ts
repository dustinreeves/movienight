import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

const MAX_VETOES = 3;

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

  const existing = await prisma.veto.findUnique({
    where: { participantId_movieId: { participantId, movieId } }
  });

  if (existing) {
    await prisma.veto.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true });
  }

  const vetoCount = await prisma.veto.count({
    where: { participantId, sessionId: movie.sessionId }
  });

  if (vetoCount >= MAX_VETOES) {
    return NextResponse.json({ error: "No vetoes remaining" }, { status: 400 });
  }

  await prisma.veto.create({
    data: {
      participantId,
      movieId,
      sessionId: movie.sessionId
    }
  });

  return NextResponse.json({ ok: true });
}
