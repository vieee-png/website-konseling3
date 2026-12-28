import Link from "next/link";
import type { User } from "@/lib/auth";
import { availability, isOverdue, handledClients, listBookings, psychologistByUser, roomOpen, roomTimeOpen, roomTimes } from "@/lib/data";
import { hariKeDepan, hitungHari, isoDate, jam, tanggalPendek, WEEKDAYS } from "@/lib/format";
import { BookingRow, NextSession } from "./booking-row";
import { Icon } from "./icons";
import { Avatar, Empty, Rating } from "./ui";

/** Memakai nama klien dari listBookings. Jangan menambah email atau nomor klien di sini. */
export async function PsychologistDashboard({ user }: { user: User }) {
  const [p, all] = await Promise.all([psychologistByUser(user.id), listBookings(user)]);
  const hours = await availability(p.id);
  const overdue = all.filter(isOverdue);
  const confirmed = all.filter((b) => b.status === "terkonfirmasi" && !isOverdue(b));
  const today = confirmed.filter((b) => ["Hari ini", ""].includes(hitungHari(b.starts_at)));
  const unpaid = all.filter((b) => b.status === "menunggu");
  const past = all.filter((b) => ["selesai", "dibatalkan", "kedaluwarsa"].includes(b.status)).reverse();
  const [next, ...later] = confirmed;
  const clients = handledClients(all);
  return (
    <div className="page">
      <header className="greet compact">
        <Avatar name={p.name} photo={p.photo} size="mid" />
        <div><h1>Halo, {user.name}</h1>{(p.title || p.license) && <p>{[p.title, p.license && `Izin praktik ${p.license}`].filter(Boolean).join(". ")}</p>}<p>{today.length ? `Ada ${today.length} sesi hari ini.` : "Tidak ada sesi hari ini."}{overdue.length > 0 && ` ${overdue.length} sesi menunggu ringkasan.`}</p></div>
        <Link className="btn" href="/jadwal"><Icon name="calendar" />Atur jadwal praktik</Link>
      </header>
      {!p.active && <p className="notice">Profil Anda sedang disembunyikan admin, jadi klien belum bisa memesan sesi baru.</p>}

      <dl className="stats">
        <div><dt>Sesi hari ini</dt><dd>{today.length}</dd></div>
        <div><dt>Sesi mendatang</dt><dd>{confirmed.length}</dd></div>
        <div className={overdue.length ? "warn" : undefined}><dt>Perlu diselesaikan</dt><dd>{overdue.length}</dd></div>
      </dl>

      <section className="card agenda" aria-labelledby="agenda">
        <h2 id="agenda">Tujuh hari ke depan</h2>
        <ol>{hariKeDepan(7).map((date, i) => {
          const list = confirmed.filter((b) => isoDate(new Date(b.starts_at)) === date);
          const [weekday, rest] = tanggalPendek(`${date}T12:00:00+07:00`).split(", ");
          return (
            <li key={date} className={i === 0 ? "today" : undefined}>
              <p><span>{i === 0 ? "Hari ini" : weekday}</span><strong>{rest}</strong></p>
              {list.map((b) => <Link key={b.id} href={`/sesi/${b.id}`} aria-label={`${jam(b.starts_at)}, ${b.partner}`}>{jam(b.starts_at).replace(" WIB", "")}<Icon name={b.mode === "online" ? "video" : "pin"} /></Link>)}
              {!list.length && <span className="muted">Kosong</span>}
            </li>
          );
        })}</ol>
      </section>

      <div className="dash">
        <div className="dash-main">
          {overdue.length > 0 && <section><h2>Perlu diselesaikan</h2>
            <ul className="bookings">{overdue.map((b) => <BookingRow key={b.id} b={b} main href={`/sesi/${b.id}#catatan`} label="Tulis ringkasan" note="Waktu sesi sudah lewat. Klien menunggu ringkasan dari Anda." />)}</ul></section>}

          <section><h2>Sesi mendatang</h2>
            {next ? (
              <NextSession b={next}>
                <p>{next.mode === "offline" ? (next.consent === "belum" ? "Klien akan datang ke tempat praktik Anda. Mulai sesi setelah klien menyetujui informed consent." : "Klien akan datang ke tempat praktik Anda.")
                  : next.consent === "belum" ? "Ruang konseling terkunci sampai klien menyetujui informed consent."
                  : roomTimeOpen(next) ? "Ruang konseling sudah bisa dibuka."
                  : `Ruang konseling dibuka pukul ${jam(roomTimes(next).opens)} di hari sesi.`}</p>
                <Link className="btn light" href={`/sesi/${next.id}`}>{roomOpen(next) ? "Masuk ke sesi" : "Buka sesi"}</Link>
              </NextSession>
            ) : <Empty icon="calendar" title="Belum ada sesi yang dipesan."><p>{hours.length ? "Sesi baru muncul di sini setelah klien membayar." : "Isi jadwal praktik dulu supaya klien bisa memesan."}</p></Empty>}
            {later.length > 0 && <ul className="bookings">{later.map((b) => <BookingRow key={b.id} b={b} href={`/sesi/${b.id}`} label="Buka sesi" />)}</ul>}
          </section>

          {unpaid.length > 0 && <section><h2>Belum dibayar klien</h2>
            <ul className="bookings">{unpaid.map((b) => <BookingRow key={b.id} b={b} href={`/sesi/${b.id}`} label="Lihat detail" note="Jam ini ditahan sementara dan belum pasti." />)}</ul></section>}

          <section><div className="split"><h2>Riwayat terbaru</h2>{clients.length > 0 && <Link href="/klien">Riwayat per klien</Link>}</div>
            {past.length ? <ul className="bookings">{past.slice(0, 5).map((b) => <BookingRow key={b.id} b={b} href={`/sesi/${b.id}`} label={b.status === "selesai" ? "Lihat catatan" : "Lihat detail"} />)}</ul>
              : <p className="muted">Sesi yang selesai atau dibatalkan akan muncul di sini.</p>}
          </section>
        </div>

        <aside className="dash-side">
          <section className="card stack"><h2>Jadwal praktik</h2>
            {hours.length ? (
              <dl className="week-list">{[1, 2, 3, 4, 5, 6, 0].map((d) => {
                const list = hours.filter((h) => h.weekday === d).map((h) => `${String(h.hour).padStart(2, "0")}.00`);
                return <div key={d}><dt>{WEEKDAYS[d]}</dt><dd>{list.length ? list.join(", ") : <span className="muted">Libur</span>}</dd></div>;
              })}</dl>
            ) : <p className="notice">Belum ada jam praktik. Klien belum bisa memesan sesi dengan Anda.</p>}
            <Link className="btn ghost" href="/jadwal">Ubah jadwal</Link></section>
          <section className="card stack"><h2>Profil Anda</h2>
            <Rating p={p} />
            {p.active && <p><Link href={`/psikolog/${p.slug}`}>Lihat profil publik</Link></p>}
            <p><Link href="/profil">Ubah foto dan deskripsi</Link></p>
            <p className="muted">Nama, gelar, izin praktik, layanan, dan tarif diubah oleh admin.</p></section>
          <section className="card stack"><span className="badge"><Icon name="shield" /></span><h2>Privasi klien</h2>
            <p className="muted">Anda melihat nama klien yang Anda tangani. Email dan nomor WhatsApp tidak ditampilkan, jadi hubungi klien lewat chat sesi.</p></section>
        </aside>
      </div>
    </div>
  );
}
