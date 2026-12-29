import Link from "next/link";
import type { User } from "@/lib/auth";
import { isOverdue, listBookings, msUntil, roomOpen, roomTimeOpen, roomTimes } from "@/lib/data";
import { modeName, SERVICES, serviceName } from "@/lib/config";
import { jam } from "@/lib/format";
import { BookingRow, NextSession } from "./booking-row";
import { Countdown } from "./countdown";
import { Icon } from "./icons";
import { ServiceArt } from "./service-art";
import { Empty } from "./ui";

export async function ClientDashboard({ user }: { user: User }) {
  const all = await listBookings(user);
  const unpaid = all.filter((b) => b.status === "menunggu");
  const confirmed = all.filter((b) => b.status === "terkonfirmasi" && !isOverdue(b));
  const waiting = all.filter(isOverdue);
  const unrated = all.filter((b) => b.status === "selesai" && !b.rating).reverse();
  const past = all.filter((b) => ["selesai", "dibatalkan", "kedaluwarsa"].includes(b.status)).reverse();
  const [next, ...later] = confirmed;
  // Satu persetujuan berlaku untuk semua sesi dengan psikolog, layanan, dan cara bertemu yang sama.
  const unsigned = confirmed.filter((b, i, list) => b.consent === "belum" && list.findIndex((x) => x.consent === "belum" && x.partner_key === b.partner_key && x.service === b.service && x.mode === b.mode) === i);
  return (
    <div className="page">
      <header className="greet">
        <div><p className="pill"><Icon name="shield" />Kontak Anda tidak ditampilkan ke psikolog</p><h1>Halo, {user.name}</h1>
          <p>{next ? "Sesi Anda berikutnya sudah siap di bawah ini." : "Kapan pun Anda siap, pilih psikolog dan jam yang nyaman."}</p>
          <Link className="btn accent" href="/psikolog"><Icon name="calendar" />Buat janji baru</Link></div>
        <ServiceArt id="individu" />
      </header>

      {unpaid.length > 0 && (
        <section className="todo" aria-labelledby="bayar">
          <h2 id="bayar">Menunggu pembayaran Anda</h2>
          <ul>{unpaid.map((b) => (
            <li key={b.id}><div><strong>{b.partner}</strong><p>Belum terkonfirmasi. Sisa waktu bayar <Countdown ms={msUntil(b.hold_until!)} /></p></div><Link className="btn small" href={`/bayar/${b.id}`} aria-label={`Bayar sekarang, sesi dengan ${b.partner}`}>Bayar sekarang</Link></li>
          ))}</ul>
        </section>
      )}

      {unsigned.length > 0 && (
        <section className="todo" aria-labelledby="persetujuan">
          <h2 id="persetujuan">Perlu dibaca sebelum sesi</h2>
          <ul>{unsigned.map((b) => (
            <li key={b.id}><div><strong>Informed consent, {b.partner}</strong><p>{serviceName(b.service)} {modeName(b.mode)}. {b.mode === "online" ? "Ruang konseling terbuka" : "Sesi bisa dimulai"} setelah Anda menyetujuinya.</p></div><Link className="btn small" href={`/sesi/${b.id}/persetujuan`} aria-label={`Baca persetujuan untuk sesi ${modeName(b.mode)} dengan ${b.partner}`}>Baca persetujuan</Link></li>
          ))}</ul>
        </section>
      )}

      <div className="dash">
        <div className="dash-main">
          <section><h2>Sesi mendatang</h2>
            {next ? (
              <NextSession b={next}>
                <p>{next.mode === "offline" ? (next.consent === "belum" ? "Baca dan setujui informed consent dulu supaya sesi bisa dimulai." : "Buka detail sesi untuk melihat alamat praktik.")
                  : next.consent === "belum" ? "Baca dan setujui informed consent dulu supaya ruang konseling bisa dibuka."
                  : roomTimeOpen(next) ? "Ruang konseling sudah bisa dibuka."
                  : `Ruang konseling dibuka pukul ${jam(roomTimes(next).opens)} di hari sesi.`}</p>
                <Link className="btn light" href={`/sesi/${next.id}`}>{roomOpen(next) ? "Masuk ke sesi" : "Lihat detail sesi"}</Link>
              </NextSession>
            ) : (
              <Empty icon="calendar" title="Anda belum punya sesi yang terkonfirmasi."><p>Pilih psikolog dan jam yang cocok untuk memulai.</p><Link className="btn" href="/psikolog">Cari psikolog</Link></Empty>
            )}
            {later.length > 0 && <ul className="bookings">{later.map((b) => <BookingRow key={b.id} b={b} href={`/sesi/${b.id}`} label="Lihat detail" />)}</ul>}
          </section>

          {waiting.length > 0 && <section><h2>Menunggu ringkasan psikolog</h2>
            <ul className="bookings">{waiting.map((b) => <BookingRow key={b.id} b={b} href={`/sesi/${b.id}`} label="Buka sesi" note={b.psy_deleted ? "Psikolog ini sudah tidak tersedia. Hubungi pengelola lewat halaman Bantuan." : "Waktu sesi sudah lewat. Ringkasan muncul setelah psikolog menyelesaikan sesi."} />)}</ul></section>}

          <section><div className="split"><h2>Riwayat terbaru</h2>{past.length > 0 && <Link href="/riwayat">Riwayat per psikolog</Link>}</div>
            {past.length ? <ul className="bookings">{past.slice(0, 5).map((b) => <BookingRow key={b.id} b={b} href={`/sesi/${b.id}`} label={b.status === "selesai" ? "Lihat hasil" : "Lihat detail"} />)}</ul>
              : <p className="muted">Sesi yang selesai atau dibatalkan akan muncul di sini.</p>}
          </section>
        </div>

        <aside className="dash-side">
          <section className="card stack"><h2>Cari menurut layanan</h2>
            <ul className="quick-services">{SERVICES.map((s) => <li key={s.id}><Link href={`/psikolog?layanan=${s.id}`}><ServiceArt id={s.id} /><span>{s.name.replace("Konseling ", "").replace(/^./, (c) => c.toUpperCase())}</span><Icon name="arrow" /></Link></li>)}</ul></section>
          {unrated.length > 0 && (
            <section className="card stack"><h2>Beri penilaian</h2>
              <p className="muted">Nilai Anda membantu klien lain memilih. Nama Anda tidak tampil di profil publik.</p>
              <ul className="links">{unrated.slice(0, 3).map((b) => <li key={b.id}><Link href={`/sesi/${b.id}#nilai`}>Nilai sesi dengan {b.partner}<Icon name="arrow" /></Link></li>)}</ul></section>
          )}
          <section className="card stack"><span className="badge"><Icon name="shield" /></span><h2>Identitas Anda</h2>
            <p>Psikolog Anda melihat nama akun Anda, bukan email atau nomor WhatsApp.</p>
            <p><Link href="/persetujuan">Persetujuan yang pernah Anda berikan</Link></p>
            <p><Link href="/privasi">Cara kami menjaga privasi</Link></p></section>
        </aside>
      </div>
    </div>
  );
}
