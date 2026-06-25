"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MODELS = [
  { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
  { value: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5" },
  { value: "claude-opus-4-8", label: "Claude Opus 4.8" },
];

interface AgentFormProps {
  agent?: {
    id: string;
    name: string;
    description: string | null;
    systemPrompt: string;
    model: string;
  };
}

export function AgentForm({ agent }: AgentFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!agent;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const body = {
      name: form.get("name"),
      description: form.get("description") || null,
      systemPrompt: form.get("systemPrompt"),
      model: form.get("model"),
    };

    const res = await fetch(
      isEdit ? `/api/agents/${agent.id}` : "/api/agents",
      {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      setLoading(false);
      return;
    }

    router.push("/agents");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:ring-zinc-300";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="space-y-2">
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={agent?.name}
          placeholder="My Agent"
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Description
        </label>
        <input
          id="description"
          name="description"
          defaultValue={agent?.description ?? ""}
          placeholder="A short description of what this agent does"
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="systemPrompt" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          System Prompt
        </label>
        <textarea
          id="systemPrompt"
          name="systemPrompt"
          required
          rows={8}
          defaultValue={agent?.systemPrompt}
          placeholder="You are a helpful assistant..."
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="model" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Model
        </label>
        <select
          id="model"
          name="model"
          defaultValue={agent?.model ?? "claude-sonnet-4-6"}
          className={inputClass}
        >
          {MODELS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {loading ? "Saving..." : isEdit ? "Update Agent" : "Create Agent"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/agents")}
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
