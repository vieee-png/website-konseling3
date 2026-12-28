import Link from "next/link";
import { Calendar } from "@/components/calendar";
import { Icon } from "@/components/icons";
import { ServiceArt } from "@/components/service-art";
import { ShadeTree } from "@/components/shade-tree";
import { Avatar, Heading, License, modeList, PsychologistCard, Rating } from "@/components/ui";
import { CHANGE_HOURS, HOLD_MINUTES, SERVICES, SESSION_MINUTES } from "@/lib/config";
import { listPsychologists, openSlots, type Day, type Psychologist } from "@/lib/data";
import { rupiah, tanggal } from "@/lib/format";

const FAQ = [
  ["Apakah psikolog tahu nama saya?", "Tidak dari website ini. Psikolog melihat kode klien, bukan nama, email, atau nomor telepon. Wajah dan suara Anda tetap bisa dikenali saat bertemu, dan pengelola masih menyimpan data akun untuk menjalankan layanan."],
  ["Bagaimana sesi online berlangsung?", "Lewat video call di halaman sesi, tanpa aplikasi tambahan. Anda bisa masuk dengan kamera mati, dan website tidak merekam sesi."],
  ["Bisakah jadwal diubah atau dibatalkan?", `Bisa, sendiri lewat halaman sesi, sampai ${CHANGE_HOURS} jam sebelum jadwal. Setelah itu, tulis di chat supaya psikolog bisa membantu.`],
  ["Kapan pesanan saya terkonfirmasi?", `Setelah pembayaran berhasil. Jam pilihan Anda ditahan ${HOLD_MINUTES} menit selama menunggu pembayaran.`],
  ["Saya belum tahu butuh konseling apa.", "Pilih yang paling dekat dengan situasi Anda. Psikolog bisa membantu mengarahkan lagi di sesi pertama."],
];

/** Contoh nyata: psikolog dan tanggal kosongnya diambil dari database, dan setiap tanggal bisa dibuka. */
function LiveCalendar({ p, days }: { p: Psychologist; days: Day[] }) {
  return (
    <div className="live">
      <div className="live-who">
        <Avatar name={p.name} photo={p.photo} />
        <div><p className="muted">Jadwal kosong</p><h2>{p.name}</h2></div>
        <Rating p={p} /><License p={p} />
        <ul className="meta">
          <li><Icon name="clock" />{SESSION_MINUTES} menit</li>
          <li><Icon name={p.modes.includes("online") ? "video" : "pin"} />{modeList(p.modes)}</li>
          <li><Icon name="wallet" />{rupiah(p.price)}</li>
        </ul>
      </div>
      <Calendar days={days} cell={(d, n) => <Link key={d.date} href={`/psikolog/${p.slug}?tanggal=${d.date}#jadwal`} prefetch={false} aria-label={`${tanggal(d.slots[0])}, ${d.slots.length} jam kosong`}>{n}</Link>} />
    </div>
  );
}

export default async function Home() {
  const psychologists = await listPsychologists();
  let live: { p: Psychologist; days: Day[] } | undefined;
  for (const p of psychologists.slice(0, 3)) {
    const days = await openSlots(p.id);
    if (days.length) { live = { p, days }; break; }
  }
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          <p className="pill"><Icon name="shield" />Psikolog melihat kode, bukan nama Anda</p>
          <h1>Temukan psikolog yang cocok untuk cerita Anda</h1>
          <p>Lihat keahlian dan izin praktiknya, pilih jam yang kosong, lalu bicara lewat video call atau tatap muka.</p>
          <form action="/psikolog" className="finder">
            <label className="field"><span>Saya butuh</span>
              <select name="layanan" id="layanan">
                {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></label>
            <label className="field"><span>Bertemu secara</span>
              <select name="mode" id="mode"><option value="">Semua cara</option><option value="online">Online</option><option value="offline">Tatap muka</option></select></label>
            <button className="btn wide">Cari psikolog<Icon name="arrow" /></button>
          </form>
        </div>
        <div className="hero-art"><ShadeTree />{live && <LiveCalendar {...live} />}</div>
      </section>

      <section className="band">
        <Heading icon="note" label="Layanan" title="Konseling untuk berbagai cerita">Pilih yang paling dekat dengan situasi Anda.</Heading>
        <ul className="services">
          {SERVICES.map((s) => {
            const count = psychologists.filter((p) => p.services.includes(s.id)).length;
            return (
              <li key={s.id}><Link href={`/psikolog?layanan=${s.id}`}>
                <ServiceArt id={s.id} />
                <strong>{s.name}</strong><span>{s.desc}</span>
                <span className="go">{count ? `Lihat ${count} psikolog` : "Lihat layanan"}<Icon name="arrow" /></span>
              </Link></li>
            );
          })}
          <li><Link href="/psikolog">
            <ServiceArt id="bingung" />
            <strong>Belum yakin?</strong><span>Tidak apa-apa. Baca profil semua psikolog dulu, lalu pilih yang terasa cocok.</span>
            <span className="go">Lihat semua psikolog<Icon name="arrow" /></span>
          </Link></li>
        </ul>
      </section>

      <section className="band">
        <Heading icon="calendar" label="Cara kerja" title="Dari mencari sampai selesai konseling" />
        <ol className="steps">
          <li><strong>Pilih psikolog</strong><p>Saring menurut layanan, lalu baca pendidikan, izin praktik, dan keahliannya.</p>
            <div className="peek" aria-hidden="true"><div className="peek-row"><span className="dot" /><i /><Icon name="check" /></div><div className="peek-row dim"><span className="dot" /><i /></div><div className="peek-row dim"><span className="dot" /><i /></div></div></li>
          <li><strong>Pesan jam yang kosong</strong><p>Buat akun, tulis keluhan awal, dan bayar. Jam ditahan {HOLD_MINUTES} menit untuk Anda.</p>
            <div className="peek peek-grid" aria-hidden="true">{["09.00", "10.00", "13.00", "14.00", "15.00", "16.00"].map((t) => <span key={t} className={t === "13.00" ? "on" : undefined}>{t}</span>)}</div></li>
          <li><strong>Jalani sesi dan simpan hasilnya</strong><p>Setujui informed consent, bertemu online atau tatap muka, lalu baca ringkasannya kapan saja di dashboard.</p>
            <div className="peek peek-art" aria-hidden="true"><ServiceArt id="online" /></div></li>
        </ol>
      </section>

      <section className="band">
        <div className="split"><h2>Psikolog kami</h2><Link className="btn ghost small" href="/psikolog">Lihat semua<Icon name="arrow" /></Link></div>
        {psychologists.length ? <ul className="psys">{psychologists.slice(0, 3).map((p) => <PsychologistCard key={p.id} p={p} />)}</ul> : <p>Psikolog akan segera tersedia.</p>}
      </section>

      <section className="band">
        <Heading icon="shield" label="Rasa aman" title="Dirancang supaya Anda leluasa bercerita" />
        <ul className="bento">
          <li className="wide"><div><strong>Nama Anda tidak ditampilkan ke psikolog</strong><p>Psikolog mengenali Anda lewat kode yang sama di setiap sesi.</p></div>
            <div className="swap" aria-hidden="true"><span>Nama, email, telepon</span><Icon name="arrow" /><span className="on"><Icon name="person" />Klien 7F3A92B1</span></div></li>
          <li><span className="badge"><Icon name="video" /></span><strong>Video call di website</strong><p>Tidak direkam website, dan bisa masuk dengan kamera mati.</p></li>
          <li><span className="badge"><Icon name="chat" /></span><strong>Chat dengan psikolog</strong><p>Untuk pertanyaan seputar sesi yang sudah terkonfirmasi.</p></li>
          <li><span className="badge"><Icon name="note" /></span><strong>Ringkasan tersimpan</strong><p>Saran tindak lanjut bisa dibaca lagi di dashboard.</p></li>
          <li><span className="badge"><Icon name="calendar" /></span><strong>Jadwal bisa diubah</strong><p>Ubah atau batalkan sendiri sampai {CHANGE_HOURS} jam sebelum sesi.</p></li>
        </ul>
      </section>

      <section className="band">
        <Heading icon="chat" label="Tanya jawab" title="Yang sering ditanyakan" />
        <div className="faq">{FAQ.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="closing">
        <div><h2>Mulai dari satu percakapan</h2><p>Pilih psikolog dan jam yang nyaman untuk Anda.</p>
          <p className="row"><Link className="btn" href="/psikolog">Cari psikolog<Icon name="arrow" /></Link><Link className="btn ghost" href="/privasi">Baca kebijakan privasi</Link></p></div>
        <ShadeTree />
      </section>
    </div>
  );
}
