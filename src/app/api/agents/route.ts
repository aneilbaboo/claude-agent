import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { agents } from "@/db/schema";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, description, systemPrompt, model } = body;

  if (!name || !systemPrompt) {
    return NextResponse.json(
      { error: "Name and system prompt are required" },
      { status: 400 }
    );
  }

  const [agent] = await db
    .insert(agents)
    .values({
      ownerId: session.user.id,
      name,
      description: description || null,
      systemPrompt,
      model: model || "claude-sonnet-4-6",
    })
    .returning();

  return NextResponse.json(agent, { status: 201 });
}
