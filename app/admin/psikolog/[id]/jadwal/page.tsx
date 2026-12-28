import type { Metadata } from "next";
import Link from "next/link";
import { ScheduleForm } from "@/components/forms";
import { requireRole } from "@/lib/auth";
import { availability, psychologistById } from "@/lib/data";

export const metadata: Metadata = { title: "Jadwal psikolog" };

export default async function Page({ params }: PageProps<"/admin/psikolog/[id]/jadwal">) {
  await requireRole("admin");
  const p = await psychologistById((await params).id);
  const rows = await availability(p.id);
  return (
    <div className="page">
      <p><Link href={`/admin/psikolog/${p.id}`}>Kembali ke profil {p.name}</Link></p>
      <h1>Jadwal {p.name}</h1>
      <p className="lead">Jam mulai sesi setiap minggu, dalam WIB. Sesi yang sudah dipesan tidak ikut berubah.</p>
      <ScheduleForm psychologist={p.id} slots={rows.map((r) => `${r.weekday}-${r.hour}`)} />
    </div>
  );
}
