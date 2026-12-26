"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Building2, Pencil, Plus, Search, Trash2 } from "lucide-react";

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
  CITY_STATUSES,
  createCity,
  deleteCity,
  getCities,
  updateCity,
  type City,
  type CityInput,
  type CityStatus,
} from "@/lib/cities";
import { getRegions, type Region } from "@/lib/regions";
import { useFetch } from "@/lib/useFetch";

const statusTone: Record<CityStatus, "green" | "gray" | "red"> = {
  active: "green",
  inactive: "gray",
  blocked: "red",
};

type Filter = "all" | CityStatus;

/* ---------------- Create / edit form ---------------- */

function CityForm({
  city,
  regions,
  defaultRegion,
  onSaved,
  onCancel,
}: {
  city: City | null;
  regions: Region[];
  defaultRegion: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<CityInput>({
    name: city?.name ?? "",
    region: city?.region._id ?? defaultRegion,
    status: city?.status ?? "active",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CityInput, string>>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // Mirrors the backend's validation so most mistakes are caught before sending
  const validate = () => {
    const next: typeof errors = {};
    const name = values.name.trim();
    if (name.length < 2) next.name = "City name must be at least 2 characters";
    else if (name.length > 100) next.name = "City name cannot exceed 100 characters";
    if (!values.region) next.region = "Choose the region this city belongs to";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSaving(true);
    const input = { ...values, name: values.name.trim() };
    try {
      if (city) {
        await updateCity(city._id, input);
        toast.success(`City "${input.name}" updated`);
      } else {
        await createCity(input);
        toast.success(`City "${input.name}" created`);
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

      <Field label="City name" error={errors.name}>
        {(id) => (
          <input
            id={id}
            autoFocus
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            placeholder="e.g. Adama"
            className={inputClass}
          />
        )}
      </Field>

      <Field label="Region" hint="City names must be unique within a region." error={errors.region}>
        {(id) => (
          <select
            id={id}
            value={values.region}
            onChange={(e) => setValues({ ...values, region: e.target.value })}
            className={inputClass}
          >
            <option value="" disabled>
              Choose a region…
            </option>
            {regions.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name} ({r.code}){r.status !== "active" ? ` · ${r.status}` : ""}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Status">
        {(id) => (
          <select
            id={id}
            value={values.status}
            onChange={(e) => setValues({ ...values, status: e.target.value as CityStatus })}
            className={`${inputClass} capitalize`}
          >
            {CITY_STATUSES.map((s) => (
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
          {saving ? "Saving…" : city ? "Save changes" : "Create city"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- Page ---------------- */

function CitiesAdmin() {
  const searchParams = useSearchParams();
  const { state, reload, retry } = useFetch(getCities);
  const regionsFetch = useFetch(getRegions);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [regionFilter, setRegionFilter] = useState("all");
  // `undefined` = closed, `null` = creating, a city = editing it
  const [editing, setEditing] = useState<City | null | undefined>(
    searchParams.get("new") === "1" ? null : undefined,
  );
  const [deleting, setDeleting] = useState<City | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState<string | null>(null);

  const cities = useMemo(() => (state.status === "ready" ? state.data : []), [state]);
  const regions = useMemo(
    () => (regionsFetch.state.status === "ready" ? regionsFetch.state.data : []),
    [regionsFetch.state],
  );
  const noRegions = regionsFetch.state.status === "ready" && regions.length === 0;

  // Status counts follow the region filter, so the tabs match what the table can show
  const inRegion = useMemo(
    () => (regionFilter === "all" ? cities : cities.filter((c) => c.region._id === regionFilter)),
    [cities, regionFilter],
  );

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: inRegion.length, active: 0, inactive: 0, blocked: 0 };
    inRegion.forEach((city) => c[city.status]++);
    return c;
  }, [inRegion]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inRegion.filter(
      (c) =>
        (filter === "all" || c.status === filter) &&
        (!q || c.name.toLowerCase().includes(q) || c.region.name.toLowerCase().includes(q)),
    );
  }, [inRegion, query, filter]);

  const changeStatus = async (city: City, status: CityStatus) => {
    setStatusBusy(city._id);
    try {
      await updateCity(city._id, { status });
      toast.success(`${city.name} is now ${status}`);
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
      await deleteCity(deleting._id);
      toast.success(`City "${deleting.name}" deleted`);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  };

  const addButton = (
    <button
      type="button"
      onClick={() => setEditing(null)}
      disabled={noRegions || regionsFetch.state.status !== "ready"}
      title={noRegions ? "Add a region first" : undefined}
      className={btn.primary}
    >
      <Plus size={16} />
      Add city
    </button>
  );

  return (
    <>
      <PageHeader
        title="Cities"
        description="Cities within each region. Every city belongs to exactly one region."
        action={addButton}
      />

      {noRegions && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
          Cities need a region.{" "}
          <Link href="/admin/address/regions?new=1" className="font-semibold underline">
            Add a region first
          </Link>
          .
        </div>
      )}

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 xl:flex-row xl:items-center xl:justify-between dark:border-gray-800">
          <div className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
            {(["all", ...CITY_STATUSES] as Filter[]).map((f) => (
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
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label="Filter by region"
              className={`${inputClass} sm:w-52`}
            >
              <option value="all">All regions</option>
              {regions.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>
            <div className="relative sm:w-64">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or region"
                aria-label="Search cities"
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>
        </div>

        {state.status === "loading" && <TableSkeleton rows={5} cols={4} />}
        {state.status === "error" && (
          <div className="p-6">
            <ErrorState message={state.message} onRetry={retry} />
          </div>
        )}
        {state.status === "ready" && cities.length === 0 && (
          <EmptyState
            icon={Building2}
            title="No cities yet"
            text="Add the cities in each region that customers can choose."
            action={!noRegions ? addButton : undefined}
          />
        )}
        {state.status === "ready" && cities.length > 0 && visible.length === 0 && (
          <EmptyState icon={Search} title="No matching cities" text="Try a different search, region or status." />
        )}

        {visible.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">City</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Region</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Last updated</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {visible.map((city) => (
                  <tr key={city._id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-5 py-3.5 font-medium text-gray-900 dark:text-white">{city.name}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-700 dark:text-gray-300">{city.region.name}</span>
                        <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-widest text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                          {city.region.code}
                        </code>
                        {city.region.status !== "active" && <Badge tone="amber">Region {city.region.status}</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Badge tone={statusTone[city.status]}>{city.status}</Badge>
                        <select
                          value={city.status}
                          disabled={statusBusy === city._id}
                          onChange={(e) => changeStatus(city, e.target.value as CityStatus)}
                          aria-label={`Change status of ${city.name}`}
                          className="rounded-md border border-transparent bg-transparent py-1 pl-1 pr-6 text-xs text-gray-500 hover:border-gray-300 focus:border-green-500 focus:outline-none disabled:opacity-50 dark:text-gray-400 dark:hover:border-gray-700"
                        >
                          {CITY_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              Set {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{formatDate(city.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(city)}
                          disabled={regionsFetch.state.status !== "ready"}
                          aria-label={`Edit ${city.name}`}
                          title="Edit"
                          className={btn.ghost}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(city)}
                          aria-label={`Delete ${city.name}`}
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
        open={editing !== undefined && regionsFetch.state.status === "ready"}
        title={editing ? `Edit ${editing.name}` : "Add city"}
        description={editing ? "Update the city's details." : "Create a city inside a region."}
        onClose={() => setEditing(undefined)}
      >
        {editing !== undefined && (
          <CityForm
            key={editing?._id ?? "new"}
            city={editing}
            regions={regions}
            defaultRegion={regionFilter !== "all" ? regionFilter : ""}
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
        title="Delete city?"
        message={
          <>
            <strong>{deleting?.name}</strong> ({deleting?.region.name}) will be permanently deleted.
            This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete city"
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

export default function AdminCitiesPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} cols={4} />}>
      <CitiesAdmin />
    </Suspense>
  );
}
