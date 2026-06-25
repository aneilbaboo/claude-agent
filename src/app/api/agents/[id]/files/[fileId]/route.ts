import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { agents, agentFiles } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getAnthropicClient } from "@/lib/anthropic";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; fileId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, fileId } = await params;

  const [agent] = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, id), eq(agents.ownerId, session.user.id)));

  if (!agent) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [file] = await db
    .select()
    .from(agentFiles)
    .where(and(eq(agentFiles.id, fileId), eq(agentFiles.agentId, id)));

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const anthropic = getAnthropicClient();
  try {
    await anthropic.beta.files.delete(file.anthropicFileId);
  } catch {
    // File may already be deleted on Anthropic's side
  }

  await db.delete(agentFiles).where(eq(agentFiles.id, fileId));

  return NextResponse.json({ ok: true });
}
