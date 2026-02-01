import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const code = String(body.code ?? "").trim().toUpperCase();
  const name = String(body.name ?? "").trim();

  if (!code || !name) {
    return NextResponse.json({ error: "Code and name required" }, { status: 400 });
  }

  const session = await prisma.session.findUnique({
    where: { joinCode: code },
    include: { participants: true }
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  if (session.status !== "open") {
    return NextResponse.json({ error: "Session finalized" }, { status: 400 });
  }

  const participant = session.participants.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (!participant) {
    return NextResponse.json({ error: "Name not in list" }, { status: 400 });
  }

  if (participant.joinedAt) {
    return NextResponse.json({ error: "Name already joined" }, { status: 400 });
  }

  const updated = await prisma.participant.update({
    where: { id: participant.id },
    data: { joinedAt: new Date() }
  });

  return NextResponse.json({
    participantId: updated.id,
    sessionId: session.id,
    name: updated.name
  });
}
