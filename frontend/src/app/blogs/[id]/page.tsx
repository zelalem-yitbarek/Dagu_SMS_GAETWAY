"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, FileQuestion } from "lucide-react";

import { ErrorState, SlowServerNote } from "@/components/FetchState";
import { getErrorMessage } from "@/lib/api";
import { formatDate, getBlog, readingTime, type Blog } from "@/lib/blogs";
import { isAxiosError } from "axios";

type State =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "ready"; blog: Blog };

export default function BlogPostPage() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getBlog(id)
      .then((blog) => active && setState({ status: "ready", blog }))
      .catch((err) => {
        if (!active) return;
        const code = isAxiosError(err) ? err.response?.status : undefined;
        // 400 = malformed id, 404 = no such post
        if (code === 400 || code === 404) setState({ status: "not-found" });
        else setState({ status: "error", message: getErrorMessage(err) });
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((a) => a + 1);
  };

  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <Link
        href="/blogs"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-green-700 dark:text-gray-400 dark:hover:text-green-400"
      >
        <ArrowLeft size={16} />
        All posts
      </Link>

      <div className="mt-8">
        {state.status === "loading" && (
          <div aria-busy="true" aria-label="Loading post" className="animate-pulse">
            <div className="h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="mt-5 h-10 w-4/5 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="mt-10 space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="h-4 rounded bg-gray-200 dark:bg-gray-800" />
              ))}
            </div>
            <SlowServerNote />
          </div>
        )}

        {state.status === "error" && <ErrorState message={state.message} onRetry={retry} />}

        {state.status === "not-found" && (
          <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-14 text-center dark:border-gray-700">
            <FileQuestion className="mx-auto text-gray-400" size={32} />
            <p className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">Post not found</p>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              It may have been removed, or the link is incorrect.
            </p>
          </div>
        )}

        {state.status === "ready" && (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={14} />
                {formatDate(state.blog.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} />
                {readingTime(state.blog.content)}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-gray-900 md:text-5xl dark:text-white">
              {state.blog.title}
            </h1>

            <div className="mt-10 whitespace-pre-line text-lg leading-8 text-gray-700 dark:text-gray-300">
              {state.blog.content}
            </div>
          </>
        )}
      </div>
    </article>
  );
}
