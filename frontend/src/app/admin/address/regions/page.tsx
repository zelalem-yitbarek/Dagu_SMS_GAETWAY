"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { MapPinned, Pencil, Plus, Search, Trash2 } from "lucide-react";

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
  REGION_STATUSES,
  createRegion,
  deleteRegion,
  getRegions,
  updateRegion,
  type Region,
  type RegionInput,
  type RegionStatus,
} from "@/lib/regions";
import { useFetch } from "@/lib/useFetch";

const statusTone: Record<RegionStatus, "green" | "gray" | "red"> = {
  active: "green",
  inactive: "gray",
  blocked: "red",
};

type Filter = "all" | RegionStatus;

/* ---------------- Create / edit form ---------------- */

function RegionForm({
  region,
  onSaved,
  onCancel,
}: {
  region: Region | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<RegionInput>({
    name: region?.name ?? "",
    code: region?.code ?? "",
    status: region?.status ?? "active",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof RegionInput, string>>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // Mirrors the backend's validation so most mistakes are caught before sending
  const validate = () => {
    const next: typeof errors = {};
    const name = values.name.trim();
    if (name.length < 2) next.name = "Region name must be at least 2 characters";
    else if (name.length > 100) next.name = "Region name cannot exceed 100 characters";
    if (values.code.trim().length !== 3) next.code = "Code must be exactly 3 characters";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSaving(true);
    const input = { ...values, name: values.name.trim(), code: values.code.trim().toUpperCase() };
    try {
      if (region) {
        await updateRegion(region._id, input);
        toast.success(`Region "${input.name}" updated`);
      } else {
        await createRegion(input);
        toast.success(`Region "${input.name}" created`);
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

      <Field label="Region name" error={errors.name}>
        {(id) => (
          <input
            id={id}
            autoFocus
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            placeholder="e.g. Oromia"
            className={inputClass}
          />
        )}
      </Field>

      <Field label="Code" hint="Exactly 3 letters, saved in capitals (e.g. ORO)." error={errors.code}>
        {(id) => (
          <input
            id={id}
            value={values.code}
            maxLength={3}
            onChange={(e) => setValues({ ...values, code: e.target.value.toUpperCase() })}
            placeholder="ORO"
            className={`${inputClass} font-mono uppercase tracking-widest`}
          />
        )}
      </Field>

      <Field label="Status">
        {(id) => (
          <select
            id={id}
            value={values.status}
            onChange={(e) => setValues({ ...values, status: e.target.value as RegionStatus })}
            className={`${inputClass} capitalize`}
          >
            {REGION_STATUSES.map((s) => (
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
          {saving ? "Saving…" : region ? "Save changes" : "Create region"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- Page ---------------- */

function RegionsAdmin() {
  const searchParams = useSearchParams();
  const { state, reload, retry } = useFetch(getRegions);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  // `undefined` = closed, `null` = creating, a region = editing it
  const [editing, setEditing] = useState<Region | null | undefined>(
    searchParams.get("new") === "1" ? null : undefined,
  );
  const [deleting, setDeleting] = useState<Region | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState<string | null>(null);

  const regions = useMemo(() => (state.status === "ready" ? state.data : []), [state]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: regions.length, active: 0, inactive: 0, blocked: 0 };
    regions.forEach((r) => c[r.status]++);
    return c;
  }, [regions]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return regions.filter(
      (r) =>
        (filter === "all" || r.status === filter) &&
        (!q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q)),
    );
  }, [regions, query, filter]);

  const changeStatus = async (region: Region, status: RegionStatus) => {
    setStatusBusy(region._id);
    try {
      await updateRegion(region._id, { status });
      toast.success(`${region.name} is now ${status}`);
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
      await deleteRegion(deleting._id);
      toast.success(`Region "${deleting.name}" deleted`);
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
        title="Regions"
        description="Regions customers can choose. Inactive and blocked regions are hidden from them."
        action={
          <button type="button" onClick={() => setEditing(null)} className={btn.primary}>
            <Plus size={16} />
            Add region
          </button>
        }
      />

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between dark:border-gray-800">
          <div className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
            {(["all", ...REGION_STATUSES] as Filter[]).map((f) => (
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
              placeholder="Search name or code"
              aria-label="Search regions"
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
        {state.status === "ready" && regions.length === 0 && (
          <EmptyState
            icon={MapPinned}
            title="No regions yet"
            text="Add the regions your customers can select."
            action={
              <button type="button" onClick={() => setEditing(null)} className={btn.primary}>
                <Plus size={16} /> Add region
              </button>
            }
          />
        )}
        {state.status === "ready" && regions.length > 0 && visible.length === 0 && (
          <EmptyState icon={Search} title="No matching regions" text="Try a different search or filter." />
        )}

        {visible.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Region</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Code</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Last updated</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {visible.map((region) => (
                  <tr key={region._id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-5 py-3.5 font-medium text-gray-900 dark:text-white">{region.name}</td>
                    <td className="px-5 py-3.5">
                      <code className="rounded bg-gray-100 px-2 py-1 font-mono text-xs font-semibold tracking-widest text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {region.code}
                      </code>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Badge tone={statusTone[region.status]}>{region.status}</Badge>
                        <select
                          value={region.status}
                          disabled={statusBusy === region._id}
                          onChange={(e) => changeStatus(region, e.target.value as RegionStatus)}
                          aria-label={`Change status of ${region.name}`}
                          className="rounded-md border border-transparent bg-transparent py-1 pl-1 pr-6 text-xs text-gray-500 hover:border-gray-300 focus:border-green-500 focus:outline-none disabled:opacity-50 dark:text-gray-400 dark:hover:border-gray-700"
                        >
                          {REGION_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              Set {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{formatDate(region.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(region)}
                          aria-label={`Edit ${region.name}`}
                          title="Edit"
                          className={btn.ghost}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(region)}
                          aria-label={`Delete ${region.name}`}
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
        title={editing ? `Edit ${editing.name}` : "Add region"}
        description={editing ? "Update the region's details." : "Create a region customers can select."}
        onClose={() => setEditing(undefined)}
      >
        {editing !== undefined && (
          <RegionForm
            key={editing?._id ?? "new"}
            region={editing}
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
        title="Delete region?"
        message={
          <>
            <strong>{deleting?.name}</strong> ({deleting?.code}) will be permanently deleted. This
            can&apos;t be undone.
          </>
        }
        confirmLabel="Delete region"
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

export default function AdminRegionsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} cols={4} />}>
      <RegionsAdmin />
    </Suspense>
  );
}
