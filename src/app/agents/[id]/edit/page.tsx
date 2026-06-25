import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { getAgentById } from "@/lib/agents";
import { AgentForm } from "@/components/agent-form";
import { FileUpload } from "@/components/file-upload";
import { db } from "@/db";
import { agentFiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function EditAgentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const { id } = await params;
  const agent = await getAgentById(id, session.user.id);
  if (!agent) notFound();

  const files = await db
    .select()
    .from(agentFiles)
    .where(eq(agentFiles.agentId, id));

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Edit Agent
        </h1>
        <div className="space-y-8">
          <AgentForm agent={agent} />
          <FileUpload agentId={agent.id} files={files} />
        </div>
      </div>
    </div>
  );
}
