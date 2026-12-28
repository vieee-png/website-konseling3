import type { Metadata } from "next";
import { PRIVACY_VERSION } from "@/lib/config";
import { tanggal } from "@/lib/format";
import { settings } from "@/lib/settings";

export const metadata: Metadata = { title: "Kebijakan privasi" };

export default async function Page() {
  const { email } = await settings();
  return (
    <article className="page narrow prose">
      <h1>Kebijakan privasi</h1>
      <p className="notice">Naskah awal, berlaku mulai {tanggal(PRIVACY_VERSION)}. Pengelola perlu meninjaunya bersama ahli hukum sebelum layanan dibuka.</p>
      <h2>Data yang kami simpan</h2>
      <ul className="dots">
        <li><strong>Akun:</strong> nama, email, nomor WhatsApp, domisili bila diisi, kode klien, dan kata sandi dalam bentuk hash. Nomor lama disimpan supaya tetap bisa disamarkan.</li>
        <li><strong>Janji:</strong> psikolog, layanan, jadwal, keluhan awal, status, dan catatan pembayaran.</li>
        <li><strong>Sesi:</strong> chat, catatan psikolog, ringkasan, dan penilaian. Gambar dan suara tidak disimpan.</li>
        <li><strong>Riwayat:</strong> disusun dari data janji dan sesi, tanpa salinan terpisah.</li>
        <li><strong>Informed consent:</strong> nama lengkap, usia, nomor WhatsApp, email, domisili, psikolog, layanan, cara bertemu, waktu, versi, dan isi yang Anda setujui.</li>
        <li><strong>Catatan akses:</strong> siapa membuka atau mengubah data penting, dan kapan.</li>
      </ul>
      <p>Data tentang kesehatan termasuk data pribadi yang bersifat spesifik menurut Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
      <h2>Untuk apa data dipakai</h2>
      <p>Menjalankan sesi konseling, mengatur jadwal, memproses pembayaran, dan memenuhi kewajiban hukum. Kami tidak menjual data Anda.</p>
      <h2>Yang dilihat psikolog tentang Anda</h2>
      <p>Psikolog melihat nama akun Anda setelah pesanan Anda terkonfirmasi. Psikolog lain tidak bisa melihatnya. Email, nomor WhatsApp, isian identitas di informed consent, dan nomor referensi pembayaran Anda tidak ditampilkan atau dikirim ke psikolog.</p>
      <p>Kami menyimpan data akun dan kontak untuk login, pemesanan, dan pengembalian dana. Penyedia pembayaran juga dapat mengenali Anda dari transaksi.</p>
      <p>Alamat email dan nomor HP yang Anda tulis di keluhan, chat, atau komentar disamarkan otomatis sebelum dilihat psikolog. Penyamaran ini tidak menangkap semua hal, misalnya akun media sosial atau nama tempat kerja. Wajah dan suara Anda juga bisa dikenali saat video call atau tatap muka.</p>
      <h2>Siapa yang bisa melihat</h2>
      <p>Keluhan, chat, dan ringkasan ditampilkan kepada Anda dan psikolog Anda. Psikolog hanya melihat riwayat sesi Anda dengannya, bukan dengan psikolog lain. Catatan asesmen hanya ditampilkan kepada psikolog. Admin bisa melihat daftar akun, catatan persetujuan, dan pembayaran yang perlu dikembalikan. Pembukaannya dicatat, dan halaman admin tidak menampilkan isi konseling. Pengelola teknis database bisa memiliki akses ke data tersimpan dan wajib menjaga kerahasiaannya.</p>
      <h2>Video call</h2>
      <p>Gambar dan suara dikirim terenkripsi antara browser Anda dan psikolog. Website tidak merekam sesi. {process.env.TURN_URL ? "Sambungan Anda lewat server perantara, sehingga alamat IP Anda tidak dikirim ke psikolog." : "Sambungan ini dapat memperlihatkan alamat IP satu sama lain secara teknis."} Anda bisa masuk dengan kamera mati.</p>
      <h2>Batas kerahasiaan</h2>
      <p>Psikolog dapat membuka informasi seperlunya bila ada risiko serius terhadap keselamatan Anda atau orang lain, atau bila diwajibkan hukum. Karena psikolog tidak memegang kontak Anda, dalam keadaan itu psikolog dapat memintanya kepada pengelola.</p>
      <h2>Hak Anda</h2>
      <p>Anda dapat meminta salinan, perbaikan, atau penghapusan data, dan menarik persetujuan. Hubungi <a href={`mailto:${email}`}>{email}</a>. Lama penyimpanan data: <mark>Belum diisi pengelola</mark></p>
    </article>
  );
}
