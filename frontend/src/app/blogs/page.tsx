"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, FileText } from "lucide-react";

import { ErrorState, SlowServerNote } from "@/components/FetchState";
import { getErrorMessage } from "@/lib/api";
import { excerpt, formatDate, getBlogs, readingTime, type Blog } from "@/lib/blogs";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; blogs: Blog[] };

export default function BlogsPage() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getBlogs()
      .then((blogs) => active && setState({ status: "ready", blogs }))
      .catch((err) => active && setState({ status: "error", message: getErrorMessage(err) }));
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((a) => a + 1);
  };

  return (
    <>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-[#f3f3f3] px-6 py-16 dark:border-gray-800 dark:bg-gray-950">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[360px] w-[800px] -translate-x-1/2 rounded-full bg-green-500/15 blur-3xl dark:bg-green-500/10"
        />
        <div className="relative mx-auto max-w-7xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Blog</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-900 md:text-5xl dark:text-white">
            News &amp; <span className="text-green-600">guides</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-300">
            Updates, tips and tutorials from the Dagu SMS Gateway team.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        {state.status === "loading" && (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading posts">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="mt-5 h-6 w-4/5 rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="mt-4 space-y-2">
                    <div className="h-4 rounded bg-gray-200 dark:bg-gray-800" />
                    <div className="h-4 rounded bg-gray-200 dark:bg-gray-800" />
                    <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-800" />
                  </div>
                </div>
              ))}
            </div>
            <SlowServerNote />
          </>
        )}

        {state.status === "error" && <ErrorState message={state.message} onRetry={retry} />}

        {state.status === "ready" && state.blogs.length === 0 && (
          <div className="mx-auto max-w-md rounded-2xl border border-dashed border-gray-300 px-6 py-14 text-center dark:border-gray-700">
            <FileText className="mx-auto text-gray-400" size={32} />
            <p className="mt-4 font-semibold text-gray-900 dark:text-white">No posts yet</p>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Check back soon for news and guides.
            </p>
          </div>
        )}

        {state.status === "ready" && state.blogs.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {state.blogs.map((blog) => (
              <Link
                key={blog._id}
                href={`/blogs/${blog._id}`}
                className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900 dark:hover:border-green-800"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    {formatDate(blog.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} />
                    {readingTime(blog.content)}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold leading-snug text-gray-900 transition-colors group-hover:text-green-700 dark:text-white dark:group-hover:text-green-400">
                  {blog.title}
                </h2>

                <p className="mt-3 flex-1 text-[15px] leading-6 text-gray-600 dark:text-gray-400">
                  {excerpt(blog.content)}
                </p>

                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-green-700 dark:text-green-400">
                  Read more
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
