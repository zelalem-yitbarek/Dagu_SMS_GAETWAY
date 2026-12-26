import { redirect } from "next/navigation";

// /admin/address has no page of its own: open the first address level
export default function AddressIndex() {
  redirect("/admin/address/regions");
}
