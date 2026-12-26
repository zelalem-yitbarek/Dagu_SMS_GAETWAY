import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  title: "Admin | Dagu",
  // Keep the admin area out of search results
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
