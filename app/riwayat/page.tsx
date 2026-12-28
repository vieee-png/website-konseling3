import type { Metadata } from "next";
import Link from "next/link";
import { BookingRow } from "@/components/booking-row";
import { Avatar, Empty } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { groupByPartner, isOverdue, listBookings } from "@/lib/data";

export const metadata: Metadata = { title: "Riwayat konseling" };

export default async function Page() {
  const all = await listBookings(await requireRole("klien"));
  const past = all.filter((b) => ["selesai", "dibatalkan", "kedaluwarsa"].includes(b.status) || isOverdue(b)).reverse();
  const groups = groupByPartner(past);
  return (
    <div className="page mid">
      <p><Link href="/dashboard">Kembali ke dashboard</Link></p>
      <h1>Riwayat konseling</h1>
      <p className="lead">Dikelompokkan per psikolog. Setiap psikolog hanya bisa melihat sesinya sendiri dengan Anda.</p>
      {groups.length > 1 && <nav className="row" aria-label="Lompat ke psikolog">{groups.map((g) => <a key={g.key} className="btn ghost small" href={`#${g.key}`}>{g.name}</a>)}</nav>}
      {groups.length ? groups.map((g) => {
        const done = g.list.filter((b) => b.status === "selesai").length;
        return (
          <section key={g.key} id={g.key} className="history" aria-label={`Riwayat dengan ${g.name}`}>
            <header className="mini"><Avatar name={g.name} photo={g.photo} /><div><h2>{g.name}</h2><p className="muted">{done} sesi selesai dari {g.list.length} catatan</p></div></header>
            <ul className="bookings">{g.list.map((b) => <BookingRow key={b.id} b={b} href={`/sesi/${b.id}`} label={b.status === "selesai" ? "Lihat hasil" : "Lihat detail"} />)}</ul>
          </section>
        );
      }) : <Empty icon="note" title="Belum ada riwayat."><p>Sesi yang selesai atau dibatalkan akan muncul di sini.</p><Link className="btn" href="/psikolog">Cari psikolog</Link></Empty>}
    </div>
  );
}
