import type { Metadata } from "next";
import Link from "next/link";
import { HOLD_MINUTES, MIN_CONSENT_AGE, SESSION_MINUTES } from "@/lib/config";
import { settings } from "@/lib/settings";

export const metadata: Metadata = { title: "Syarat layanan" };

export default async function Page() {
  const s = await settings();
  return (
    <article className="page narrow prose">
      <h1>Syarat layanan</h1>
      <p className="notice">Naskah contoh. Pengelola perlu meninjaunya bersama psikolog penanggung jawab dan ahli hukum sebelum layanan dibuka.</p>
      <h2>Tentang layanan</h2>
      <p>Website ini membantu Anda memilih psikolog, memesan sesi, dan mengikuti konseling online atau tatap muka. Layanan ini bukan layanan darurat.</p>
      <p>Psikolog penanggung jawab: {s.responsible || <mark>Belum diisi pengelola</mark>}</p>
      <h2>Akun</h2>
      <p>Isi data yang benar dan jaga kata sandi Anda. Klien berusia di bawah {MIN_CONSENT_AGE} tahun memerlukan persetujuan orang tua atau wali, dan perlu menghubungi pengelola lebih dulu.</p>
      <h2>Pemesanan dan jadwal</h2>
      <p>Jam yang Anda pilih ditahan {HOLD_MINUTES} menit sampai pembayaran selesai. Satu sesi berlangsung {SESSION_MINUTES} menit. Anda bisa mengubah atau membatalkan sendiri sampai {s.change_hours} jam sebelum sesi. Pembayaran sesi yang dibatalkan dalam batas itu masuk daftar pengembalian dana.</p>
      <p>Ketentuan keterlambatan dan ketidakhadiran: <mark>Belum diisi pengelola</mark></p>
      <h2>Informed consent</h2>
      <p>Sebelum sesi online atau tatap muka, Anda perlu membaca dan menyetujui informed consent. Keduanya dicatat terpisah karena isinya berbeda. Persetujuan ulang diminta bila isinya berubah dan perubahannya memerlukan itu.</p>
      <h2>Selama sesi</h2>
      <p>Hormati psikolog dan klien. Jangan merekam atau menyebarkan isi sesi tanpa persetujuan khusus dari kedua pihak.</p>
      <h2>Pertanyaan</h2>
      <p>Lihat <Link href="/bantuan">halaman Bantuan</Link> atau <Link href="/privasi">Kebijakan privasi</Link>.</p>
    </article>
  );
}
