import { db } from "@/db";
import { agents, shareLinks } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ChatUI } from "./chat-ui";

export default async function SharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const [link] = await db
    .select()
    .from(shareLinks)
    .where(and(eq(shareLinks.token, token), eq(shareLinks.isActive, true)));

  if (!link) notFound();

  const [agent] = await db
    .select({ name: agents.name, description: agents.description })
    .from(agents)
    .where(eq(agents.id, link.agentId));

  if (!agent) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {agent.name}
        </h1>
        {agent.description && (
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {agent.description}
          </p>
        )}
      </header>
      <ChatUI token={token} />
    </div>
  );
}
