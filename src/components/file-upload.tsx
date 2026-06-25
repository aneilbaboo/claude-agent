"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

interface AgentFile {
  id: string;
  filename: string;
  sizeBytes: number;
  mimeType: string;
}

interface FileUploadProps {
  agentId: string;
  files: AgentFile[];
}

export function FileUpload({ agentId, files: initialFiles }: FileUploadProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<AgentFile[]>(initialFiles);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`/api/agents/${agentId}/files`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Upload failed");
    } else {
      const newFile = await res.json();
      setFiles((prev) => [...prev, newFile]);
    }

    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleDelete(fileId: string) {
    const res = await fetch(`/api/agents/${agentId}/files/${fileId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
    }
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Files
      </label>

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between rounded-md border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700"
            >
              <span className="text-zinc-700 dark:text-zinc-300">
                {f.filename}{" "}
                <span className="text-zinc-400">({formatSize(f.sizeBytes)})</span>
              </span>
              <button
                type="button"
                onClick={() => handleDelete(f.id)}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <div>
        <input
          ref={fileRef}
          type="file"
          onChange={handleUpload}
          disabled={uploading}
          className="text-sm text-zinc-500 file:mr-3 file:rounded-md file:border file:border-zinc-300 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-zinc-700 hover:file:bg-zinc-50 dark:text-zinc-400 dark:file:border-zinc-700 dark:file:bg-zinc-900 dark:file:text-zinc-300"
        />
        {uploading && (
          <span className="ml-2 text-sm text-zinc-400">Uploading...</span>
        )}
      </div>
    </div>
  );
}
