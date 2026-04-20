import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import { countWords } from "@/lib/word-count";

type Ctx = { params: { id: string } };

export async function PATCH(req: Request, ctx: Ctx) {
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = ctx.params;
  const existing = await prisma.pressRelease.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: Partial<{
    status: string;
    headline: string;
    type: string;
    content: string;
    clientId: string | null;
    scheduledDate: string | null;
  }>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const data: {
    status?: string;
    headline?: string;
    type?: string;
    content?: string;
    wordCount?: number;
    clientId?: string | null;
    scheduledDate?: Date | null;
  } = {};

  if (body.status !== undefined) data.status = body.status;
  if (body.headline !== undefined) data.headline = body.headline;
  if (body.type !== undefined) data.type = body.type;
  if (body.content !== undefined) {
    data.content = body.content;
    data.wordCount = countWords(body.content);
  }
  if (body.clientId !== undefined) data.clientId = body.clientId;
  if (body.scheduledDate !== undefined) {
    data.scheduledDate = body.scheduledDate ? new Date(body.scheduledDate) : null;
  }

  const release = await prisma.pressRelease.update({
    where: { id },
    data,
    include: { client: true, distributions: { orderBy: { submittedAt: "desc" }, take: 1 } },
  });

  return NextResponse.json({ release });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = ctx.params;
  const existing = await prisma.pressRelease.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.pressRelease.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
