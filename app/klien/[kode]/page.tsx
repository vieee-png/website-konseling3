import type { Metadata } from "next";
import Link from "next/link";
import { ConsentStatus } from "@/components/consent";
import { DateBlock } from "@/components/booking-row";
import { Mode, Status } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { serviceName } from "@/lib/config";
import { clientHistory } from "@/lib/data";
import { jam, tanggal } from "@/lib/format";
import { logAccess } from "@/lib/log";

export const metadata: Metadata = { title: "Riwayat klien" };

export default async function Page({ params }: PageProps<"/klien/[kode]">) {
  const user = await requireRole("psikolog");
  const { kode } = await params;
  const rows = await clientHistory(user, kode);
  await logAccess(user, "buka_riwayat", `Klien ${kode}`);
  return (
    <div className="page mid">
      <p><Link href="/klien">Semua klien saya</Link></p>
      <h1>Riwayat {rows[0].partner}</h1>
      <p className="lead">Sesi klien ini dengan Anda. Pembukaan halaman ini dicatat.</p>
      <ul className="bookings">{rows.map((b) => (
        <li key={b.id} className="booking"><DateBlock at={b.starts_at} />
          <div><strong>{tanggal(b.starts_at)}, {jam(b.starts_at)}</strong>
            <p className="muted row tight"><span>{serviceName(b.service)}</span><Mode mode={b.mode} /></p>
            {b.status === "terkonfirmasi" && <ConsentStatus b={b} />}
            {b.summary && <p className="pre">{b.summary}</p>}
            {b.recommendation && <p className="pre"><strong>Tindak lanjut:</strong> {b.recommendation}</p>}</div>
          <div className="booking-side"><Status s={b.status} /><Link className="btn ghost small" href={`/sesi/${b.id}`} aria-label={`Buka sesi ${tanggal(b.starts_at)}`}>Buka sesi</Link></div></li>
      ))}</ul>
    </div>
  );
}
