import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const clients = await prisma.client.findMany({
    where: { userId: user.id },
    include: {
      _count: { select: { releases: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ clients });
}

export async function POST(req: Request) {
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    name: string;
    industry: string;
    website?: string;
    spokesperson?: string;
    title?: string;
    boilerplate?: string;
    tone?: string;
    notes?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.name?.trim() || !body.industry?.trim()) {
    return NextResponse.json({ error: "name and industry are required" }, { status: 400 });
  }

  const client = await prisma.client.create({
    data: {
      userId: user.id,
      name: body.name.trim(),
      industry: body.industry.trim(),
      website: body.website?.trim() || null,
      spokesperson: body.spokesperson?.trim() || null,
      title: body.title?.trim() || null,
      boilerplate: body.boilerplate?.trim() || null,
      tone: body.tone?.trim() || "Professional",
      notes: body.notes?.trim() || null,
    },
  });

  return NextResponse.json({ client });
}
