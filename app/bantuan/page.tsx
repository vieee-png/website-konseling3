import type { Metadata } from "next";
import Link from "next/link";
import { settings } from "@/lib/settings";

export const metadata: Metadata = { title: "Bantuan" };

export default async function Page() {
  const s = await settings();
  return (
    <article className="page narrow prose">
      <h1>Bantuan</h1>
      <section className="todo"><h2>Dalam keadaan darurat</h2>
        <p>Konseling online bukan layanan darurat. Telepon <a href="tel:119">119</a> lalu tekan 8 (Healing119, Kementerian Kesehatan), atau datangi IGD terdekat.</p></section>
      <h2>Alur untuk klien</h2>
      <ol className="how">
        <li>Buat akun, lalu <Link href="/psikolog">pilih psikolog</Link> dan jam yang kosong.</li>
        <li>Pilih layanan, tulis keluhan awal, dan selesaikan pembayaran.</li>
        <li>Buka halaman sesi, lalu tekan Baca informed consent. Isi identitas, centang pernyataan, dan setujui.</li>
        <li>Saat jadwal tiba, tekan Masuk ke ruang konseling di halaman sesi. Untuk tatap muka, datang ke alamat yang tertulis di sana.</li>
        <li>Setelah sesi, baca ringkasan dan lihat sesi sebelumnya di Riwayat.</li>
      </ol>
      <h2>Alur untuk psikolog</h2>
      <ol className="how">
        <li>Masuk, lengkapi Profil, lalu isi Jadwal praktik.</li>
        <li>Lihat janji di Dashboard, termasuk status informed consent setiap sesi.</li>
        <li>Buka sesi untuk membaca keluhan awal. Ruang konseling online terbuka, dan sesi tatap muka bisa diselesaikan, setelah klien menyetujui informed consent.</li>
        <li>Setelah sesi, tulis catatan dan ringkasan, lalu selesaikan sesi.</li>
        <li>Buka Klien untuk melihat riwayat klien yang Anda tangani.</li>
      </ol>
      <h2>Video call tidak tersambung</h2>
      <p>Izinkan kamera dan mikrofon di browser, tutup aplikasi lain yang memakai kamera, lalu muat ulang halaman sesi. Anda juga bisa masuk dengan kamera mati. Bila tetap gagal, tulis di chat.</p>
      <h2>Hubungi pengelola</h2>
      <p>Email <a href={`mailto:${s.email}`}>{s.email}</a>{s.phone && <>, telepon <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></>}. Jam layanan: {s.hours || <mark>Belum diisi pengelola</mark>}</p>
      <p className="muted">Jangan kirim isi konseling lewat email.</p>
    </article>
  );
}
