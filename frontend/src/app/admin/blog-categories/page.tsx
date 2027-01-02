"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FolderTree, Pencil, Plus, Search, Trash2 } from "lucide-react";

import {
  Badge,
  Card,
  ConfirmDialog,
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
import { formatDate } from "@/lib/blogs";
import {
  BLOG_CATEGORY_STATUSES,
  createBlogCategory,
  deleteBlogCategory,
  getBlogCategories,
  toSlug,
  updateBlogCategory,
  type BlogCategory,
  type BlogCategoryInput,
  type BlogCategoryStatus,
} from "@/lib/blogCategories";
import { useFetch } from "@/lib/useFetch";

const statusTone: Record<BlogCategoryStatus, "green" | "gray" | "red"> = {
  active: "green",
  inactive: "gray",
  blocked: "red",
};

type Filter = "all" | BlogCategoryStatus;

/* ---------------- Create / edit form ---------------- */

function BlogCategoryForm({
  category,
  onSaved,
  onCancel,
}: {
  category: BlogCategory | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<BlogCategoryInput>({
    name: category?.name ?? "",
    url: category?.url ?? "",
    status: category?.status ?? "active",
  });
  // New categories get their URL from the name until the admin edits the URL themselves
  const [urlTouched, setUrlTouched] = useState(Boolean(category));
  const [errors, setErrors] = useState<Partial<Record<keyof BlogCategoryInput, string>>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // Mirrors the backend's validation so most mistakes are caught before sending
  const validate = () => {
    const next: typeof errors = {};
    const name = values.name.trim();
    const url = toSlug(values.url);
    if (name.length < 2) next.name = "Category name must be at least 2 characters";
    else if (name.length > 100) next.name = "Category name cannot exceed 100 characters";
    if (url.length < 2) next.url = "URL must be at least 2 characters";
    else if (url.length > 100) next.url = "URL cannot exceed 100 characters";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSaving(true);
    const input = { ...values, name: values.name.trim(), url: toSlug(values.url) };
    try {
      if (category) {
        await updateBlogCategory(category._id, input);
        toast.success(`Category "${input.name}" updated`);
      } else {
        await createBlogCategory(input);
        toast.success(`Category "${input.name}" created`);
      }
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

      <Field label="Category name" error={errors.name}>
        {(id) => (
          <input
            id={id}
            autoFocus
            value={values.name}
            maxLength={100}
            onChange={(e) => {
              const name = e.target.value;
              setValues((v) => ({ ...v, name, url: urlTouched ? v.url : toSlug(name) }));
            }}
            placeholder="e.g. SMS Marketing"
            className={inputClass}
          />
        )}
      </Field>

      <Field
        label="URL"
        hint="Lowercase letters, numbers and dashes. Filled in from the name until you change it."
        error={errors.url}
      >
        {(id) => (
          <input
            id={id}
            value={values.url}
            maxLength={100}
            onChange={(e) => {
              setUrlTouched(true);
              // Keep it URL-safe while typing; a trailing dash is allowed until saving
              const url = e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-{2,}/g, "-");
              setValues((v) => ({ ...v, url }));
            }}
            placeholder="sms-marketing"
            className={`${inputClass} font-mono`}
          />
        )}
      </Field>

      <Field label="Status" hint="Only active categories should be shown on the website.">
        {(id) => (
          <select
            id={id}
            value={values.status}
            onChange={(e) => setValues((v) => ({ ...v, status: e.target.value as BlogCategoryStatus }))}
            className={`${inputClass} capitalize`}
          >
            {BLOG_CATEGORY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </Field>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={btn.secondary}>
          Cancel
        </button>
        <button type="submit" disabled={saving} className={btn.primary}>
          {saving ? "Saving…" : category ? "Save changes" : "Create category"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- Page ---------------- */

function BlogCategoriesAdmin() {
  const searchParams = useSearchParams();
  const { state, reload, retry } = useFetch(getBlogCategories);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  // `undefined` = closed, `null` = creating, a category = editing it
  const [editing, setEditing] = useState<BlogCategory | null | undefined>(
    searchParams.get("new") === "1" ? null : undefined,
  );
  const [deleting, setDeleting] = useState<BlogCategory | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState<string | null>(null);

  const categories = useMemo(() => (state.status === "ready" ? state.data : []), [state]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: categories.length, active: 0, inactive: 0, blocked: 0 };
    categories.forEach((cat) => c[cat.status]++);
    return c;
  }, [categories]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter(
      (cat) =>
        (filter === "all" || cat.status === filter) &&
        (!q || cat.name.toLowerCase().includes(q) || cat.url.toLowerCase().includes(q)),
    );
  }, [categories, query, filter]);

  const changeStatus = async (category: BlogCategory, status: BlogCategoryStatus) => {
    setStatusBusy(category._id);
    try {
      await updateBlogCategory(category._id, { status });
      toast.success(`${category.name} is now ${status}`);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setStatusBusy(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteBlogCategory(deleting._id);
      toast.success(`Category "${deleting.name}" deleted`);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Blog categories"
        description="Group blog posts by topic. Inactive and blocked categories should be hidden from readers."
        action={
          <button type="button" onClick={() => setEditing(null)} className={btn.primary}>
            <Plus size={16} />
            Add category
          </button>
        }
      />

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between dark:border-gray-800">
          <div className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
            {(["all", ...BLOG_CATEGORY_STATUSES] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${
                  filter === f
                    ? "bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                }`}
              >
                {f} <span className="text-gray-400">{counts[f]}</span>
              </button>
            ))}
          </div>
          <div className="relative md:w-72">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or URL"
              aria-label="Search blog categories"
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
        {state.status === "ready" && categories.length === 0 && (
          <EmptyState
            icon={FolderTree}
            title="No blog categories yet"
            text="Add categories to group your blog posts by topic."
            action={
              <button type="button" onClick={() => setEditing(null)} className={btn.primary}>
                <Plus size={16} /> Add category
              </button>
            }
          />
        )}
        {state.status === "ready" && categories.length > 0 && visible.length === 0 && (
          <EmptyState icon={Search} title="No matching categories" text="Try a different search or filter." />
        )}

        {visible.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-5 py-3 font-semibold">URL</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Last updated</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {visible.map((category) => (
                  <tr key={category._id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-5 py-3.5 font-medium text-gray-900 dark:text-white">{category.name}</td>
                    <td className="px-5 py-3.5">
                      <code className="rounded bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {category.url}
                      </code>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Badge tone={statusTone[category.status]}>{category.status}</Badge>
                        <select
                          value={category.status}
                          disabled={statusBusy === category._id}
                          onChange={(e) => changeStatus(category, e.target.value as BlogCategoryStatus)}
                          aria-label={`Change status of ${category.name}`}
                          className="rounded-md border border-transparent bg-transparent py-1 pl-1 pr-6 text-xs text-gray-500 hover:border-gray-300 focus:border-green-500 focus:outline-none disabled:opacity-50 dark:text-gray-400 dark:hover:border-gray-700"
                        >
                          {BLOG_CATEGORY_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              Set {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{formatDate(category.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(category)}
                          aria-label={`Edit ${category.name}`}
                          title="Edit"
                          className={btn.ghost}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(category)}
                          aria-label={`Delete ${category.name}`}
                          title="Delete"
                          className={`${btn.ghost} hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-950/40`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={editing !== undefined}
        title={editing ? `Edit ${editing.name}` : "Add blog category"}
        description={editing ? "Update the category's details." : "Create a category to group blog posts."}
        onClose={() => setEditing(undefined)}
      >
        {editing !== undefined && (
          <BlogCategoryForm
            key={editing?._id ?? "new"}
            category={editing}
            onCancel={() => setEditing(undefined)}
            onSaved={() => {
              setEditing(undefined);
              reload();
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete blog category?"
        message={
          <>
            <strong>{deleting?.name}</strong> (<code>{deleting?.url}</code>) will be permanently deleted.
            This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete category"
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

export default function AdminBlogCategoriesPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} cols={4} />}>
      <BlogCategoriesAdmin />
    </Suspense>
  );
}
