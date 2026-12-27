import { redirect } from "next/navigation";

export default function AdminRootPage() {
  redirect("/commerce/admin/dashboard");
}
