import { AlertCircle, RotateCcw } from "lucide-react";

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center dark:border-red-900/60 dark:bg-red-950/20"
    >
      <AlertCircle className="text-red-600 dark:text-red-400" size={32} />
      <p className="mt-4 font-semibold text-gray-900 dark:text-white">
        Couldn&apos;t load this content
      </p>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-md bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
      >
        <RotateCcw size={16} />
        Try again
      </button>
    </div>
  );
}

export function SlowServerNote() {
  return (
    <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
      Waking up the server. The first load can take up to a minute.
    </p>
  );
}
