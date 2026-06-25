import { NextResponse } from "next/server";
import { db } from "@/db";
import { agents, agentFiles, shareLinks } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const [link] = await db
    .select()
    .from(shareLinks)
    .where(and(eq(shareLinks.token, token), eq(shareLinks.isActive, true)));

  if (!link) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [agent] = await db
    .select({
      name: agents.name,
      description: agents.description,
    })
    .from(agents)
    .where(eq(agents.id, link.agentId));

  if (!agent) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const files = await db
    .select({ filename: agentFiles.filename, mimeType: agentFiles.mimeType })
    .from(agentFiles)
    .where(eq(agentFiles.agentId, link.agentId));

  return NextResponse.json({
    name: agent.name,
    description: agent.description,
    files: files.map((f) => ({ filename: f.filename, mimeType: f.mimeType })),
  });
}
