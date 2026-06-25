import { streamText } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { db } from "@/db";
import { agents, agentFiles, shareLinks, usageEvents } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { checkRateLimit } from "@/lib/rate-limit";
import { createHash } from "crypto";
import { headers } from "next/headers";

const anthropic = createAnthropic();

function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headersList.get("x-real-ip") ??
    "unknown";

  const rateCheck = await checkRateLimit(token, ip);
  if (!rateCheck.allowed) {
    return new Response(
      JSON.stringify({
        error: "Rate limit exceeded",
        resetMs: rateCheck.resetMs,
      }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  const [link] = await db
    .select()
    .from(shareLinks)
    .where(and(eq(shareLinks.token, token), eq(shareLinks.isActive, true)));

  if (!link) {
    return new Response("Not found", { status: 404 });
  }

  const [agent] = await db
    .select()
    .from(agents)
    .where(eq(agents.id, link.agentId));

  if (!agent) {
    return new Response("Not found", { status: 404 });
  }

  const files = await db
    .select()
    .from(agentFiles)
    .where(eq(agentFiles.agentId, agent.id));

  const { messages } = await req.json();

  const fileBlocks = files.map((f) => ({
    type: "file" as const,
    data: f.anthropicFileId,
    mimeType: f.mimeType,
  }));

  const result = streamText({
    model: anthropic(agent.model),
    system: agent.systemPrompt,
    messages: messages.map(
      (msg: { role: string; content: string }, i: number) => {
        if (i === 0 && msg.role === "user" && fileBlocks.length > 0) {
          return {
            role: "user" as const,
            content: [
              ...fileBlocks,
              { type: "text" as const, text: msg.content },
            ],
          };
        }
        return msg;
      }
    ),
    onFinish: async ({ usage }) => {
      await db.insert(usageEvents).values({
        shareLinkId: link.id,
        ipHash: hashIp(ip),
        inputTokens: usage.inputTokens ?? 0,
        outputTokens: usage.outputTokens ?? 0,
      });
    },
  });

  return result.toUIMessageStreamResponse();
}
