import { AdminNav } from "@/components/admin-nav";
import { requireRole } from "@/lib/auth";

// Setiap halaman admin tetap memeriksa perannya sendiri. Pemeriksaan di sini hanya untuk menu.
export default async function Layout({ children }: LayoutProps<"/admin">) {
  await requireRole("admin");
  return <><AdminNav />{children}</>;
}
