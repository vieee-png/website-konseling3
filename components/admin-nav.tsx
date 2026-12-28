"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [["/admin", "Psikolog dan dana"], ["/admin/akun", "Akun"], ["/admin/consent", "Informed consent"], ["/admin/persetujuan", "Catatan persetujuan"], ["/admin/konfigurasi", "Konfigurasi"], ["/admin/akses", "Catatan akses"]];

export function AdminNav() {
  const path = usePathname();
  return <nav className="tabs" aria-label="Halaman admin">{PAGES.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}</nav>;
}
