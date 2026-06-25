import { db } from "@/db";
import { agents, shareLinks } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function getAgentsByOwner(ownerId: string) {
  return db
    .select()
    .from(agents)
    .where(eq(agents.ownerId, ownerId))
    .orderBy(agents.updatedAt);
}

export async function getAgentById(id: string, ownerId: string) {
  const [agent] = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, id), eq(agents.ownerId, ownerId)));
  return agent ?? null;
}

export async function getActiveShareLink(agentId: string) {
  const [link] = await db
    .select()
    .from(shareLinks)
    .where(and(eq(shareLinks.agentId, agentId), eq(shareLinks.isActive, true)));
  return link ?? null;
}
