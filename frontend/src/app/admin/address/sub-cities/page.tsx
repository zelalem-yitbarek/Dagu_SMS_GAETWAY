"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";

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
import { getCities, type City } from "@/lib/cities";
import { getRegions, type Region } from "@/lib/regions";
import {
  SUBCITY_STATUSES,
  createSubcity,
  deleteSubcity,
  getSubcities,
  updateSubcity,
  type Subcity,
  type SubcityInput,
  type SubcityStatus,
} from "@/lib/subcities";
import { useFetch } from "@/lib/useFetch";

const statusTone: Record<SubcityStatus, "green" | "gray" | "red"> = {
  active: "green",
  inactive: "gray",
  blocked: "red",
};

type Filter = "all" | SubcityStatus;

const statusSuffix = (s: string) => (s !== "active" ? ` · ${s}` : "");

/* ---------------- Create / edit form ---------------- */

function SubcityForm({
  subcity,
  regions,
  cities,
  defaults,
  onSaved,
  onCancel,
}: {
  subcity: Subcity | null;
  regions: Region[];
  cities: City[];
  defaults: { region: string; city: string };
  onSaved: () => void;
  onCancel: () => void;
}) {
  // The region only narrows the city list; the API stores the city
  const [region, setRegion] = useState(subcity?.city.region._id ?? defaults.region);
  const [values, setValues] = useState<SubcityInput>({
    name: subcity?.name ?? "",
    city: subcity?.city._id ?? defaults.city,
    status: subcity?.status ?? "active",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SubcityInput, string>>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const cityOptions = region ? cities.filter((c) => c.region._id === region) : cities;

  const pickRegion = (id: string) => {
    setRegion(id);
    // Clear the city if it isn't in the newly chosen region
    if (values.city && !cities.some((c) => c._id === values.city && (!id || c.region._id === id))) {
      setValues((v) => ({ ...v, city: "" }));
    }
  };

  // Mirrors the backend's validation so most mistakes are caught before sending
  const validate = () => {
    const next: typeof errors = {};
    const name = values.name.trim();
    if (name.length < 2) next.name = "Sub-city name must be at least 2 characters";
    else if (name.length > 100) next.name = "Sub-city name cannot exceed 100 characters";
    if (!values.city) next.city = "Choose the city this sub-city belongs to";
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
      if (subcity) {
        await updateSubcity(subcity._id, input);
        toast.success(`Sub-city "${input.name}" updated`);
      } else {
        await createSubcity(input);
        toast.success(`Sub-city "${input.name}" created`);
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

      <Field label="Sub-city name" error={errors.name}>
        {(id) => (
          <input
            id={id}
            autoFocus
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            placeholder="e.g. Bole"
            className={inputClass}
          />
        )}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Region" hint="Narrows the city list.">
          {(id) => (
            <select id={id} value={region} onChange={(e) => pickRegion(e.target.value)} className={inputClass}>
              <option value="">All regions</option>
              {regions.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name} ({r.code}){statusSuffix(r.status)}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field label="City" error={errors.city}>
          {(id) => (
            <select
              id={id}
              value={values.city}
              onChange={(e) => setValues({ ...values, city: e.target.value })}
              className={inputClass}
            >
              <option value="" disabled>
                {cityOptions.length ? "Choose a city…" : "No cities in this region"}
              </option>
              {cityOptions.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                  {region ? "" : ` (${c.region.name})`}
                  {statusSuffix(c.status)}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <Field label="Status">
        {(id) => (
          <select
            id={id}
            value={values.status}
            onChange={(e) => setValues({ ...values, status: e.target.value as SubcityStatus })}
            className={`${inputClass} capitalize`}
          >
            {SUBCITY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </Field>

      <p className="text-xs text-gray-500 dark:text-gray-400">Sub-city names must be unique within a city.</p>

      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={btn.secondary}>
          Cancel
        </button>
        <button type="submit" disabled={saving} className={btn.primary}>
          {saving ? "Saving…" : subcity ? "Save changes" : "Create sub-city"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- Page ---------------- */

function SubcitiesAdmin() {
  const searchParams = useSearchParams();
  const { state, reload, retry } = useFetch(getSubcities);
  const regionsFetch = useFetch(getRegions);
  const citiesFetch = useFetch(getCities);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  // `undefined` = closed, `null` = creating, a sub-city = editing it
  const [editing, setEditing] = useState<Subcity | null | undefined>(
    searchParams.get("new") === "1" ? null : undefined,
  );
  const [deleting, setDeleting] = useState<Subcity | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState<string | null>(null);

  const subcities = useMemo(() => (state.status === "ready" ? state.data : []), [state]);
  const regions = useMemo(
    () => (regionsFetch.state.status === "ready" ? regionsFetch.state.data : []),
    [regionsFetch.state],
  );
  const cities = useMemo(
    () => (citiesFetch.state.status === "ready" ? citiesFetch.state.data : []),
    [citiesFetch.state],
  );
  const lookupsReady = regionsFetch.state.status === "ready" && citiesFetch.state.status === "ready";
  const noCities = citiesFetch.state.status === "ready" && cities.length === 0;

  // The city filter only offers cities in the chosen region
  const cityFilterOptions = regionFilter === "all" ? cities : cities.filter((c) => c.region._id === regionFilter);

  const inScope = useMemo(
    () =>
      subcities.filter(
        (s) =>
          (regionFilter === "all" || s.city.region._id === regionFilter) &&
          (cityFilter === "all" || s.city._id === cityFilter),
      ),
    [subcities, regionFilter, cityFilter],
  );

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: inScope.length, active: 0, inactive: 0, blocked: 0 };
    inScope.forEach((s) => c[s.status]++);
    return c;
  }, [inScope]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inScope.filter(
      (s) =>
        (filter === "all" || s.status === filter) &&
        (!q ||
          s.name.toLowerCase().includes(q) ||
          s.city.name.toLowerCase().includes(q) ||
          s.city.region.name.toLowerCase().includes(q)),
    );
  }, [inScope, query, filter]);

  const changeStatus = async (subcity: Subcity, status: SubcityStatus) => {
    setStatusBusy(subcity._id);
    try {
      await updateSubcity(subcity._id, { status });
      toast.success(`${subcity.name} is now ${status}`);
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
      await deleteSubcity(deleting._id);
      toast.success(`Sub-city "${deleting.name}" deleted`);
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
      disabled={noCities || !lookupsReady}
      title={noCities ? "Add a city first" : undefined}
      className={btn.primary}
    >
      <Plus size={16} />
      Add sub-city
    </button>
  );

  return (
    <>
      <PageHeader
        title="Sub-cities"
        description="Sub-cities within each city. Every sub-city belongs to exactly one city."
        action={addButton}
      />

      {noCities && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
          Sub-cities need a city.{" "}
          <Link href="/admin/address/cities?new=1" className="font-semibold underline">
            Add a city first
          </Link>
          .
        </div>
      )}

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 dark:border-gray-800">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap gap-1 self-start rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
              {(["all", ...SUBCITY_STATUSES] as Filter[]).map((f) => (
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
                onChange={(e) => {
                  setRegionFilter(e.target.value);
                  setCityFilter("all");
                }}
                aria-label="Filter by region"
                className={`${inputClass} sm:w-44`}
              >
                <option value="all">All regions</option>
                {regions.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                aria-label="Filter by city"
                className={`${inputClass} sm:w-44`}
              >
                <option value="all">All cities</option>
                {cityFilterOptions.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="relative sm:w-56">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  aria-label="Search sub-cities"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>
          </div>
        </div>

        {state.status === "loading" && <TableSkeleton rows={5} cols={5} />}
        {state.status === "error" && (
          <div className="p-6">
            <ErrorState message={state.message} onRetry={retry} />
          </div>
        )}
        {state.status === "ready" && subcities.length === 0 && (
          <EmptyState
            icon={MapPin}
            title="No sub-cities yet"
            text="Add the sub-cities in each city that customers can choose."
            action={!noCities ? addButton : undefined}
          />
        )}
        {state.status === "ready" && subcities.length > 0 && visible.length === 0 && (
          <EmptyState icon={Search} title="No matching sub-cities" text="Try a different search, region, city or status." />
        )}

        {visible.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Sub-city</th>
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
                {visible.map((sub) => (
                  <tr key={sub._id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-5 py-3.5 font-medium text-gray-900 dark:text-white">{sub.name}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-700 dark:text-gray-300">{sub.city.name}</span>
                        {sub.city.status !== "active" && <Badge tone="amber">City {sub.city.status}</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-700 dark:text-gray-300">{sub.city.region.name}</span>
                        <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-widest text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                          {sub.city.region.code}
                        </code>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Badge tone={statusTone[sub.status]}>{sub.status}</Badge>
                        <select
                          value={sub.status}
                          disabled={statusBusy === sub._id}
                          onChange={(e) => changeStatus(sub, e.target.value as SubcityStatus)}
                          aria-label={`Change status of ${sub.name}`}
                          className="rounded-md border border-transparent bg-transparent py-1 pl-1 pr-6 text-xs text-gray-500 hover:border-gray-300 focus:border-green-500 focus:outline-none disabled:opacity-50 dark:text-gray-400 dark:hover:border-gray-700"
                        >
                          {SUBCITY_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              Set {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">{formatDate(sub.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(sub)}
                          disabled={!lookupsReady}
                          aria-label={`Edit ${sub.name}`}
                          title="Edit"
                          className={btn.ghost}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(sub)}
                          aria-label={`Delete ${sub.name}`}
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
        open={editing !== undefined && lookupsReady}
        title={editing ? `Edit ${editing.name}` : "Add sub-city"}
        description={editing ? "Update the sub-city's details." : "Create a sub-city inside a city."}
        onClose={() => setEditing(undefined)}
      >
        {editing !== undefined && (
          <SubcityForm
            key={editing?._id ?? "new"}
            subcity={editing}
            regions={regions}
            cities={cities}
            defaults={{
              region: regionFilter !== "all" ? regionFilter : "",
              city: cityFilter !== "all" ? cityFilter : "",
            }}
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
        title="Delete sub-city?"
        message={
          <>
            <strong>{deleting?.name}</strong> ({deleting?.city.name}) will be permanently deleted.
            This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete sub-city"
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

export default function AdminSubcitiesPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} cols={5} />}>
      <SubcitiesAdmin />
    </Suspense>
  );
}
