import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import { countWords } from "@/lib/word-count";

export async function GET() {
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const releases = await prisma.pressRelease.findMany({
    where: { userId: user.id },
    include: { client: true, distributions: { orderBy: { submittedAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ releases });
}

export async function POST(req: Request) {
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: {
    clientId?: string | null;
    headline: string;
    type: string;
    content: string;
    status?: string;
    scheduledDate?: string | null;
  };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!payload.headline?.trim() || !payload.type?.trim() || !payload.content?.trim()) {
    return NextResponse.json(
      { error: "headline, type, and content are required" },
      { status: 400 },
    );
  }

  const wordCount = countWords(payload.content);

  const release = await prisma.pressRelease.create({
    data: {
      userId: user.id,
      clientId: payload.clientId || null,
      headline: payload.headline.trim(),
      type: payload.type.trim(),
      content: payload.content,
      wordCount,
      status: payload.status?.trim() || "DRAFT",
      scheduledDate: payload.scheduledDate ? new Date(payload.scheduledDate) : null,
    },
    include: { client: true, distributions: { orderBy: { submittedAt: "desc" }, take: 1 } },
  });

  return NextResponse.json({ release });
}
