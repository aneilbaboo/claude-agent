import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AgentForm } from "@/components/agent-form";

export default async function NewAgentPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Create Agent
        </h1>
        <AgentForm />
      </div>
    </div>
  );
}
