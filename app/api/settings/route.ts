import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getOrCreateDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({
    settings: {
      agencyName: user.agencyName ?? "",
      agencyLogo: user.agencyLogo ?? "",
      agencyPrimaryColor: user.agencyPrimaryColor ?? "#b38728",
      agencyWebsite: user.agencyWebsite ?? "",
      reportFooterText: user.reportFooterText ?? "",
    },
  });
}

export async function PATCH(req: Request) {
  const user = await getOrCreateDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json()) as {
    agencyName?: string;
    agencyLogo?: string;
    agencyPrimaryColor?: string;
    agencyWebsite?: string;
    reportFooterText?: string;
  };

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      agencyName: body.agencyName?.trim() || null,
      agencyLogo: body.agencyLogo?.trim() || null,
      agencyPrimaryColor: body.agencyPrimaryColor?.trim() || null,
      agencyWebsite: body.agencyWebsite?.trim() || null,
      reportFooterText: body.reportFooterText?.trim() || null,
    },
  });
  return NextResponse.json({ user: updated });
}
