"use client";

import Link from "next/link";
import { ArrowRight, Building2, FileText, MapPin, MapPinned, Newspaper, Plus } from "lucide-react";

import { Badge, Card, EmptyState, PageHeader, StatCard, TableSkeleton, btn } from "@/components/admin/ui";
import { ErrorState } from "@/components/FetchState";
import { formatDate, getBlogs } from "@/lib/blogs";
import { getCities } from "@/lib/cities";
import { REGION_STATUSES, getRegions, type RegionStatus } from "@/lib/regions";
import { getSubcities } from "@/lib/subcities";
import { useFetch } from "@/lib/useFetch";

const statusTone: Record<RegionStatus, "green" | "gray" | "red"> = {
  active: "green",
  inactive: "gray",
  blocked: "red",
};

const statusBar: Record<RegionStatus, string> = {
  active: "bg-green-500",
  inactive: "bg-gray-400",
  blocked: "bg-red-500",
};

export default function AdminOverviewPage() {
  const blogs = useFetch(getBlogs);
  const regions = useFetch(getRegions);
  const cities = useFetch(getCities);
  const cityList = cities.state.status === "ready" ? cities.state.data : [];
  const subcities = useFetch(getSubcities);
  const subcityList = subcities.state.status === "ready" ? subcities.state.data : [];

  const blogList = blogs.state.status === "ready" ? blogs.state.data : [];
  const regionList = regions.state.status === "ready" ? regions.state.data : [];
  const published = blogList.filter((b) => b.published).length;
  const countBy = (s: RegionStatus) => regionList.filter((r) => r.status === s).length;

  return (
    <>
      <PageHeader
        title="Overview"
        description="A snapshot of the content and data managed by Dagu."
        action={
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/blogs?new=1" className={btn.secondary}>
              <Plus size={16} />
              New post
            </Link>
            <Link href="/admin/address/regions?new=1" className={btn.primary}>
              <Plus size={16} />
              Add region
            </Link>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Blog posts"
          icon={Newspaper}
          loading={blogs.state.status === "loading"}
          value={blogs.state.status === "error" ? "—" : blogList.length}
          hint={`${published} published · ${blogList.length - published} drafts`}
        />
        <StatCard
          label="Regions"
          icon={MapPinned}
          loading={regions.state.status === "loading"}
          value={regions.state.status === "error" ? "—" : regionList.length}
          hint={`${countBy("active")} active`}
        />
        <StatCard
          label="Cities"
          icon={Building2}
          loading={cities.state.status === "loading"}
          value={cities.state.status === "error" ? "—" : cityList.length}
          hint={`${cityList.filter((c) => c.status === "active").length} active`}
        />
        <StatCard
          label="Sub-cities"
          icon={MapPin}
          loading={subcities.state.status === "loading"}
          value={subcities.state.status === "error" ? "—" : subcityList.length}
          hint={`${subcityList.filter((s) => s.status === "active").length} active`}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Recent posts */}
        <Card>
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent posts</h2>
            <Link
              href="/admin/blogs"
              className="inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:text-green-800 dark:text-green-400"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {blogs.state.status === "loading" && <TableSkeleton rows={4} cols={3} />}
          {blogs.state.status === "error" && (
            <div className="p-6">
              <ErrorState message={blogs.state.message} onRetry={blogs.retry} />
            </div>
          )}
          {blogs.state.status === "ready" && blogList.length === 0 && (
            <EmptyState
              icon={FileText}
              title="No posts yet"
              text="Write your first post to show it on the public blog."
              action={
                <Link href="/admin/blogs?new=1" className={btn.primary}>
                  <Plus size={16} /> New post
                </Link>
              }
            />
          )}
          {blogList.length > 0 && (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {blogList.slice(0, 5).map((blog) => (
                <li key={blog._id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gray-900 dark:text-white">{blog.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{formatDate(blog.createdAt)}</p>
                  </div>
                  <Badge tone={blog.published ? "green" : "amber"}>{blog.published ? "Published" : "Draft"}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Regions by status */}
        <Card>
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Regions by status</h2>
            <Link
              href="/admin/address/regions"
              className="inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:text-green-800 dark:text-green-400"
            >
              Manage <ArrowRight size={14} />
            </Link>
          </div>
          <div className="p-5">
            {regions.state.status === "loading" && <TableSkeleton rows={3} cols={2} />}
            {regions.state.status === "error" && (
              <ErrorState message={regions.state.message} onRetry={regions.retry} />
            )}
            {regions.state.status === "ready" && (
              <ul className="space-y-5">
                {REGION_STATUSES.map((s) => {
                  const n = countBy(s);
                  const pct = regionList.length ? Math.round((n / regionList.length) * 100) : 0;
                  return (
                    <li key={s}>
                      <div className="mb-2 flex items-center justify-between">
                        <Badge tone={statusTone[s]}>{s}</Badge>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {n} <span className="font-normal text-gray-500">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                        <div className={`h-full rounded-full ${statusBar[s]}`} style={{ width: `${pct}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
