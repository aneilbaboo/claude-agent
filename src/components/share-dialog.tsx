"use client";

import { useState, useEffect } from "react";

interface ShareDialogProps {
  agentId: string;
  agentName: string;
  open: boolean;
  onClose: () => void;
}

export function ShareDialog({ agentId, agentName, open, onClose }: ShareDialogProps) {
  const [link, setLink] = useState<{ token: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch(`/api/agents/${agentId}/share-link`)
      .then((r) => r.json())
      .then((data) => {
        setLink(data.link);
        setLoading(false);
      });
  }, [open, agentId]);

  async function generateLink() {
    setLoading(true);
    const res = await fetch(`/api/agents/${agentId}/share-link`, {
      method: "POST",
    });
    const data = await res.json();
    setLink(data.link);
    setLoading(false);
  }

  async function revokeAndRegenerate() {
    setLoading(true);
    await fetch(`/api/agents/${agentId}/share-link/revoke`, { method: "POST" });
    await generateLink();
  }

  function getShareUrl() {
    if (!link) return "";
    const base = typeof window !== "undefined" ? window.location.origin : "";
    return `${base}/share/${link.token}`;
  }

  async function copyToClipboard() {
    await navigator.clipboard.writeText(getShareUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Share &ldquo;{agentName}&rdquo;
        </h3>

        {loading ? (
          <p className="text-sm text-zinc-500">Loading...</p>
        ) : link ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={getShareUrl()}
                className="flex-1 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              />
              <button
                onClick={copyToClipboard}
                className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <button
              onClick={revokeAndRegenerate}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Revoke &amp; regenerate link
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No active share link. Generate one to let anyone chat with this
              agent.
            </p>
            <button
              onClick={generateLink}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Generate link
            </button>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
