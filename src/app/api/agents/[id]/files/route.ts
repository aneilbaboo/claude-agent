import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { agents, agentFiles } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getAnthropicClient } from "@/lib/anthropic";

const MAX_FILES_PER_AGENT = 10;
const MAX_FILE_SIZE = 30 * 1024 * 1024; // 30MB

export async function POST(
  req: Request,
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

  const existingFiles = await db
    .select()
    .from(agentFiles)
    .where(eq(agentFiles.agentId, id));

  if (existingFiles.length >= MAX_FILES_PER_AGENT) {
    return NextResponse.json(
      { error: `Maximum ${MAX_FILES_PER_AGENT} files per agent` },
      { status: 400 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File too large (max 30MB)" },
      { status: 400 }
    );
  }

  const anthropic = getAnthropicClient();

  const uploaded = await anthropic.beta.files.upload({ file });

  const [row] = await db
    .insert(agentFiles)
    .values({
      agentId: id,
      anthropicFileId: uploaded.id,
      filename: file.name,
      sizeBytes: file.size,
      mimeType: file.type || "application/octet-stream",
    })
    .returning();

  return NextResponse.json(row, { status: 201 });
}
