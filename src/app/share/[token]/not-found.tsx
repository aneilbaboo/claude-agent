export default function ShareNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Link not available
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          This share link has been revoked or the agent has been deleted.
        </p>
      </div>
    </div>
  );
}
