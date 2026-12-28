import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { serviceName } from "@/lib/config";
import { allConsents } from "@/lib/consent";
import { jam, tanggal } from "@/lib/format";
import { logAccess } from "@/lib/log";

export const metadata: Metadata = { title: "Catatan persetujuan klien" };

export default async function Page() {
  const user = await requireRole("admin");
  await logAccess(user, "daftar_persetujuan");
  const list = await allConsents();
  return (
    <div className="page mid">
      <h1>Catatan persetujuan</h1>
      <p className="lead">Untuk administrasi. Setiap pembukaan tercatat di Catatan akses. Menampilkan 200 terbaru.</p>
      {list.length ? <ul className="bookings">{list.map((c) => (
        <li key={c.id} className="booking plain-row"><div><strong>{c.full_name}</strong><p>{c.psychologist}, {serviceName(c.service).toLowerCase()}</p><p className="muted">Versi {c.version}, {tanggal(c.agreed_at)}, {jam(c.agreed_at)}</p></div>
          <div className="booking-side"><Link className="btn ghost small" href={`/persetujuan/${c.id}`} aria-label={`Buka persetujuan ${c.full_name}`}>Buka catatan</Link></div></li>
      ))}</ul> : <p className="muted">Belum ada klien yang menyetujui informed consent.</p>}
    </div>
  );
}
