"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { ExternalLink, FileText, Info, Plus, Search } from "lucide-react";

import {
  Badge,
  Card,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  TableSkeleton,
  btn,
  inputClass,
} from "@/components/admin/ui";
import { ErrorState } from "@/components/FetchState";
import { getErrorMessage } from "@/lib/api";
import { createBlog, formatDate, getBlogs, readingTime, type BlogInput } from "@/lib/blogs";
import { useFetch } from "@/lib/useFetch";

type Filter = "all" | "published" | "draft";

/* ---------------- New post form ---------------- */

function NewPostForm({ onSaved, onCancel }: { onSaved: () => void; onCancel: () => void }) {
  const [values, setValues] = useState<BlogInput>({
    title: "",
    content: "",
    author: "anonymous",
    published: false,
  });
  const [errors, setErrors] = useState<Partial<Record<"title" | "content", string>>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // Same limits as the backend validator
  const validate = () => {
    const next: typeof errors = {};
    const title = values.title.trim();
    const content = values.content.trim();
    if (title.length < 5) next.title = "Title must be at least 5 characters";
    else if (title.length > 200) next.title = "Title must not exceed 200 characters";
    if (content.length < 10) next.content = "Content must be at least 10 characters";
    else if (content.length > 40_000) next.content = "Content must not exceed 40,000 characters";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSaving(true);
    try {
      const blog = await createBlog({ ...values, title: values.title.trim(), content: values.content.trim() });
      toast.success(blog.published ? "Post published" : "Draft saved");
      onSaved();
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {serverError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {serverError}
        </p>
      )}

      <Field label="Title" hint="The link (slug) is made from the title automatically." error={errors.title}>
        {(id) => (
          <input
            id={id}
            autoFocus
            value={values.title}
            onChange={(e) => setValues({ ...values, title: e.target.value })}
            placeholder="e.g. How to send OTPs with Dagu"
            className={inputClass}
          />
        )}
      </Field>

      <Field
        label="Content"
        hint={`${values.content.trim().length.toLocaleString()} / 40,000 characters. Blank lines start new paragraphs.`}
        error={errors.content}
      >
        {(id) => (
          <textarea
            id={id}
            rows={10}
            value={values.content}
            onChange={(e) => setValues({ ...values, content: e.target.value })}
            placeholder="Write the post…"
            className={`${inputClass} resize-y leading-relaxed`}
          />
        )}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Author">
          {(id) => (
            <select
              id={id}
              value={values.author}
              onChange={(e) => setValues({ ...values, author: e.target.value as BlogInput["author"] })}
              className={inputClass}
            >
              <option value="anonymous">Anonymous</option>
              <option value="user">User</option>
            </select>
          )}
        </Field>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Visibility</span>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-300 px-3.5 py-2.5 dark:border-gray-700">
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {values.published ? "Published" : "Draft"}
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={values.published}
              onChange={(e) => setValues({ ...values, published: e.target.checked })}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative h-6 w-11 rounded-full bg-gray-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-green-600 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-green-500/40 dark:bg-gray-600"
            />
          </label>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={btn.secondary}>
          Cancel
        </button>
        <button type="submit" disabled={saving} className={btn.primary}>
          {saving ? "Saving…" : values.published ? "Publish post" : "Save draft"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- Page ---------------- */

function BlogsAdmin() {
  const searchParams = useSearchParams();
  const { state, reload, retry } = useFetch(getBlogs);
  const [creating, setCreating] = useState(searchParams.get("new") === "1");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const blogs = useMemo(() => (state.status === "ready" ? state.data : []), [state]);

  const counts = useMemo(
    () => ({
      all: blogs.length,
      published: blogs.filter((b) => b.published).length,
      draft: blogs.filter((b) => !b.published).length,
    }),
    [blogs],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter(
      (b) =>
        (filter === "all" || (filter === "published") === b.published) &&
        (!q || b.title.toLowerCase().includes(q) || b.slug.includes(q)),
    );
  }, [blogs, query, filter]);

  return (
    <>
      <PageHeader
        title="Blogs"
        description="Posts shown on the public blog page."
        action={
          <button type="button" onClick={() => setCreating(true)} className={btn.primary}>
            <Plus size={16} />
            New post
          </button>
        }
      />

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
        <Info size={16} className="mt-0.5 shrink-0 text-gray-400" />
        <p>
          Editing and deleting posts will appear here once the backend supports them. For now you
          can create posts and view them on the site.
        </p>
      </div>

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between dark:border-gray-800">
          <div className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
            {(
              [
                ["all", "All"],
                ["published", "Published"],
                ["draft", "Drafts"],
              ] as [Filter, string][]
            ).map(([f, label]) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  filter === f
                    ? "bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                }`}
              >
                {label} <span className="text-gray-400">{counts[f]}</span>
              </button>
            ))}
          </div>
          <div className="relative md:w-72">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts"
              aria-label="Search posts"
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        {state.status === "loading" && <TableSkeleton rows={5} cols={4} />}
        {state.status === "error" && (
          <div className="p-6">
            <ErrorState message={state.message} onRetry={retry} />
          </div>
        )}
        {state.status === "ready" && blogs.length === 0 && (
          <EmptyState
            icon={FileText}
            title="No posts yet"
            text="Write your first post to show it on the public blog."
            action={
              <button type="button" onClick={() => setCreating(true)} className={btn.primary}>
                <Plus size={16} /> New post
              </button>
            }
          />
        )}
        {state.status === "ready" && blogs.length > 0 && visible.length === 0 && (
          <EmptyState icon={Search} title="No matching posts" text="Try a different search or filter." />
        )}

        {visible.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Post</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Author</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Created</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {visible.map((blog) => (
                  <tr key={blog._id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="max-w-sm px-5 py-3.5">
                      <p className="truncate font-medium text-gray-900 dark:text-white">{blog.title}</p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                        /{blog.slug} · {readingTime(blog.content)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={blog.published ? "green" : "amber"}>{blog.published ? "Published" : "Draft"}</Badge>
                    </td>
                    <td className="px-5 py-3.5 capitalize text-gray-600 dark:text-gray-400">{blog.author}</td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{formatDate(blog.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <a
                        href={`/blogs/${blog._id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-700 hover:text-green-800 dark:text-green-400"
                      >
                        View <ExternalLink size={14} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={creating}
        size="lg"
        title="New post"
        description="Save it as a draft or publish it right away."
        onClose={() => setCreating(false)}
      >
        {creating && (
          <NewPostForm
            onCancel={() => setCreating(false)}
            onSaved={() => {
              setCreating(false);
              reload();
            }}
          />
        )}
      </Modal>
    </>
  );
}

export default function AdminBlogsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} cols={4} />}>
      <BlogsAdmin />
    </Suspense>
  );
}
