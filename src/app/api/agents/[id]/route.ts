import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { agents, agentFiles, shareLinks } from "@/db/schema";
import { eq, and } from "drizzle-orm";

async function verifyOwnership(agentId: string, ownerId: string) {
  const [agent] = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, agentId), eq(agents.ownerId, ownerId)));
  return agent ?? null;
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const agent = await verifyOwnership(id, session.user.id);
  if (!agent) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const { name, description, systemPrompt, model } = body;

  const [updated] = await db
    .update(agents)
    .set({
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(systemPrompt !== undefined && { systemPrompt }),
      ...(model !== undefined && { model }),
      updatedAt: new Date(),
    })
    .where(eq(agents.id, id))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const agent = await verifyOwnership(id, session.user.id);
  if (!agent) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.delete(agents).where(eq(agents.id, id));

  return NextResponse.json({ ok: true });
}
