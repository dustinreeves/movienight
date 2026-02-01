import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { computeResults } from "../../../../lib/results";

export async function GET(request: Request, { params }: { params: { code: string } }) {
  const code = params.code.toUpperCase();
  const { searchParams } = new URL(request.url);
  const participantId = searchParams.get("participantId");

  const session = await prisma.session.findUnique({
    where: { joinCode: code },
    include: {
      participants: true,
      movies: true,
      votes: true,
      vetoes: true
    }
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const voteCounts: Record<string, number> = {};
  session.votes.forEach((vote) => {
    voteCounts[vote.movieId] = (voteCounts[vote.movieId] ?? 0) + 1;
  });

  const vetoCounts: Record<string, number> = {};
  session.vetoes.forEach((veto) => {
    vetoCounts[veto.movieId] = (vetoCounts[veto.movieId] ?? 0) + 1;
  });

  const participantVotes = participantId
    ? session.votes.filter((vote) => vote.participantId === participantId).map((vote) => vote.movieId)
    : [];
  const participantVetoes = participantId
    ? session.vetoes.filter((veto) => veto.participantId === participantId).map((veto) => veto.movieId)
    : [];

  const vetoesUsed = participantVetoes.length;

  const results = computeResults(
    session.movies.map((movie) => ({
      id: movie.id,
      title: movie.title,
      votes: voteCounts[movie.id] ?? 0,
      vetoes: vetoCounts[movie.id] ?? 0,
      addedAt: movie.createdAt.toISOString()
    })),
    session.vetoMode
  );

  return NextResponse.json({
    session: {
      id: session.id,
      name: session.name,
      joinCode: session.joinCode,
      status: session.status,
      vetoMode: session.vetoMode,
      participants: session.participants.map((participant) => ({
        id: participant.id,
        name: participant.name,
        joinedAt: participant.joinedAt
      }))
    },
    movies: session.movies.map((movie) => ({
      id: movie.id,
      title: movie.title,
      year: movie.year,
      service: movie.service,
      url: movie.url,
      imdbId: movie.imdbId,
      tmdbId: movie.tmdbId,
      posterUrl: movie.posterUrl,
      genres: movie.genresJson ? JSON.parse(movie.genresJson) : [],
      addedFromSource: movie.addedFromSource,
      votes: voteCounts[movie.id] ?? 0,
      vetoes: vetoCounts[movie.id] ?? 0
    })),
    participant: participantId
      ? {
          id: participantId,
          vetoesUsed,
          remainingVetoes: Math.max(0, 3 - vetoesUsed),
          votedMovieIds: participantVotes,
          vetoedMovieIds: participantVetoes
        }
      : null,
    results
  });
}
