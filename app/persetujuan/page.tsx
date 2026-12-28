import type { Metadata } from "next";
import Link from "next/link";
import { Empty } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { modeName, serviceName } from "@/lib/config";
import { myConsents } from "@/lib/consent";
import { jam, tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Persetujuan saya" };

export default async function Page() {
  const list = await myConsents(await requireRole("klien"));
  return (
    <div className="page mid">
      <p><Link href="/dashboard">Kembali ke dashboard</Link></p>
      <h1>Persetujuan saya</h1>
      <p className="lead">Informed consent yang pernah Anda setujui, sesuai isi yang Anda baca saat itu.</p>
      {list.length ? <ul className="bookings">{list.map((c) => (
        <li key={c.id} className="booking plain-row"><div><strong>{c.psychologist}</strong><p>{serviceName(c.service)} {modeName(c.mode)}, versi {c.version}</p><p className="muted">Disetujui {tanggal(c.agreed_at)}, {jam(c.agreed_at)}</p></div>
          <div className="booking-side"><Link className="btn ghost small" href={`/persetujuan/${c.id}`} aria-label={`Baca persetujuan dengan ${c.psychologist}, versi ${c.version}`}>Baca kembali</Link></div></li>
      ))}</ul> : <Empty icon="note" title="Belum ada persetujuan."><p>Formulirnya muncul di halaman sesi setelah pesanan Anda terkonfirmasi.</p></Empty>}
    </div>
  );
}
