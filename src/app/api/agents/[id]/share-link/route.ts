import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { agents, shareLinks } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const [agent] = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, id), eq(agents.ownerId, session.user.id)));

  if (!agent) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [link] = await db
    .select()
    .from(shareLinks)
    .where(and(eq(shareLinks.agentId, id), eq(shareLinks.isActive, true)));

  return NextResponse.json({ link: link ?? null });
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const [agent] = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, id), eq(agents.ownerId, session.user.id)));

  if (!agent) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [link] = await db
    .insert(shareLinks)
    .values({
      agentId: id,
      token: nanoid(21),
    })
    .returning();

  return NextResponse.json({ link }, { status: 201 });
}
