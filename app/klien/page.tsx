import type { Metadata } from "next";
import Link from "next/link";
import { ConsentStatus } from "@/components/consent";
import { Avatar, Empty } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { handledClients, isOverdue, listBookings } from "@/lib/data";
import { jam, tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Klien saya" };

export default async function Page() {
  const clients = handledClients(await listBookings(await requireRole("psikolog")));
  return (
    <div className="page mid">
      <p><Link href="/dashboard">Kembali ke dashboard</Link></p>
      <h1>Klien saya</h1>
      <p className="lead">Hanya klien yang memesan sesi dengan Anda. Sesi mereka dengan psikolog lain tidak ditampilkan.</p>
      {clients.length ? <ul className="bookings">{clients.map((c) => {
        const next = c.list.find((b) => b.status === "terkonfirmasi" && !isOverdue(b));
        return (
          <li key={c.key} className="booking"><Avatar name={c.name} anonymous />
            <div><strong>{c.name}</strong><p className="muted">{c.list.filter((b) => b.status === "selesai").length} sesi selesai</p>
              {next && <><p>Berikutnya {tanggal(next.starts_at)}, {jam(next.starts_at)}</p><ConsentStatus b={next} /></>}</div>
            <div className="booking-side"><Link className="btn ghost small" href={`/klien/${c.key}`} aria-label={`Lihat riwayat ${c.name}`}>Lihat riwayat</Link></div></li>
        );
      })}</ul> : <Empty icon="person" title="Belum ada klien."><p>Klien muncul di sini setelah sesinya terkonfirmasi.</p></Empty>}
    </div>
  );
}
