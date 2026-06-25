"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShareDialog } from "./share-dialog";

interface AgentCardProps {
  agent: {
    id: string;
    name: string;
    description: string | null;
    updatedAt: Date | null;
  };
}

export function AgentCard({ agent }: AgentCardProps) {
  const router = useRouter();
  const [showDelete, setShowDelete] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    const res = await fetch(`/api/agents/${agent.id}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    }
    setDeleting(false);
    setShowDelete(false);
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
            {agent.name}
          </h3>
          {agent.description && (
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {agent.description}
            </p>
          )}
        </div>
      </div>

      {agent.updatedAt && (
        <p className="mb-4 text-xs text-zinc-400 dark:text-zinc-500">
          Updated {new Date(agent.updatedAt).toLocaleDateString()}
        </p>
      )}

      <div className="flex gap-2">
        <Link
          href={`/agents/${agent.id}/edit`}
          className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Edit
        </Link>
        <button
          onClick={() => setShowShare(true)}
          className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Share
        </button>
        <button
          onClick={() => setShowDelete(true)}
          className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
        >
          Delete
        </button>
      </div>

      <ShareDialog
        agentId={agent.id}
        agentName={agent.name}
        open={showShare}
        onClose={() => setShowShare(false)}
      />

      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h4 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-50">
              Delete &ldquo;{agent.name}&rdquo;?
            </h4>
            <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
              This will permanently delete the agent, all uploaded files, and
              any share links.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowDelete(false)}
                className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
