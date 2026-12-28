/** `mode` kosong berarti bagian itu dipakai untuk sesi online dan tatap muka. */
export type ConsentSection = { title: string; body: string; mode?: "online" | "offline" };

/**
 * Naskah contoh informed consent, dipakai sebagai versi 1 saat database belum punya versi apa pun.
 * Bagian [ISI: ...] sengaja tidak dikarang. Admin melengkapinya dengan menerbitkan versi baru,
 * setelah isinya ditinjau dan disahkan psikolog penanggung jawab.
 */
// Pasangan tatap muka untuk bagian yang hanya cocok bagi sesi online, menurut judul bagian online-nya.
const OFFLINE: Record<string, ConsentSection> = {
  "Layanan dan media komunikasi": {
    mode: "offline", title: "Layanan tatap muka",
    body: "Konseling berlangsung tatap muka di alamat praktik psikolog yang tercantum pada Rincian sesi. Chat di website dipakai untuk pertanyaan seputar sesi.\n[ISI: ruang lingkup layanan dan hal yang tidak dilayani secara tatap muka]",
  },
  "Risiko dan keterbatasan konseling online": {
    mode: "offline", title: "Risiko dan keterbatasan sesi tatap muka",
    body: "- Membicarakan pengalaman yang berat bisa terasa tidak nyaman. Anda boleh meminta jeda atau berhenti.\n- Orang lain mungkin melihat Anda datang ke tempat praktik.\n[ISI: ketentuan privasi dan keamanan di tempat praktik]",
  },
  "Tempat yang aman dan privat": {
    mode: "offline", title: "Datang ke tempat praktik",
    body: "Datang sesuai jadwal dan alamat di halaman sesi, lalu sebutkan nama dan jam sesi Anda. Bila terlambat atau kesulitan menemukan lokasi, tulis di chat.\n[ISI: ketentuan kedatangan dan pendamping]",
  },
};

/** Menambahkan naskah tatap muka ke naskah yang sebelumnya hanya untuk sesi online. */
export function withOffline(sections: ConsentSection[]): ConsentSection[] {
  const missing = { ...OFFLINE };
  const list = sections.flatMap((s): ConsentSection[] => {
    const pair = missing[s.title];
    if (!pair) return [s];
    delete missing[s.title];
    return [{ ...s, mode: "online" }, pair];
  });
  return [...list, ...Object.values(missing)];
}

export const DEFAULT_CONSENT: ConsentSection[] = withOffline([
  {
    title: "Layanan dan media komunikasi",
    body: "Konseling online berlangsung lewat video call dan chat di website ini, bersama psikolog yang Anda pilih. Anda tidak perlu memasang aplikasi lain.\n[ISI: ruang lingkup layanan dan hal yang tidak dilayani secara online]",
  },
  {
    title: "Tujuan konseling",
    body: "Konseling membantu Anda memahami masalah yang sedang dihadapi dan mencari langkah yang sesuai. Tujuan sesi dibahas bersama psikolog. Hasilnya berbeda untuk setiap orang dan tidak bisa dijamin.",
  },
  {
    title: "Hak Anda",
    body: "- Mendapat penjelasan tentang psikolog, layanan, dan biaya sebelum sesi.\n- Bertanya, menolak menjawab, atau menghentikan sesi kapan saja.\n- Membaca ringkasan yang dibagikan psikolog dan membaca kembali persetujuan ini.\n- Meminta salinan, perbaikan, atau penghapusan data pribadi sesuai aturan yang berlaku.",
  },
  {
    title: "Kewajiban Anda",
    body: "- Memberikan informasi yang benar dan diperlukan untuk konseling.\n- Hadir sesuai jadwal, atau mengubah jadwal sebelum batas waktunya.\n- Memberi tahu psikolog bila keselamatan Anda atau orang lain sedang terancam.\n- Menjaga kerahasiaan akun dan tidak membagikan akses halaman sesi.",
  },
  {
    title: "Kerahasiaan dan batasnya",
    body: "Isi konseling dirahasiakan. Psikolog Anda melihat nama akun Anda, tetapi email dan nomor WhatsApp Anda tidak ditampilkan kepadanya. Wajah dan suara Anda juga dikenali saat sesi.\nKerahasiaan dapat dibuka seperlunya bila ada risiko serius terhadap keselamatan Anda atau orang lain, atau bila diwajibkan hukum. Dalam keadaan itu, psikolog dapat meminta kontak Anda kepada pengelola.\n[ISI: ketentuan kode etik dan hukum yang menjadi acuan layanan ini]",
  },
  {
    title: "Risiko dan keterbatasan konseling online",
    body: "- Sambungan internet bisa terputus, dan gambar atau suara bisa terganggu.\n- Ekspresi dan bahasa tubuh lebih sulit terbaca dibanding tatap muka.\n- Percakapan bisa terdengar atau terlihat orang lain di sekitar Anda.\n- Perangkat atau akun yang dipakai bersama dapat membuka informasi Anda kepada orang lain.\nBila sambungan terputus, buka kembali halaman sesi. Bila tetap gagal, tulis di chat. [ISI: prosedur bila sesi tidak bisa dilanjutkan]",
  },
  {
    title: "Tempat yang aman dan privat",
    body: "Ikuti sesi dari tempat yang tenang, aman, dan tidak terdengar orang lain. Pakai earphone bila bisa. Jangan mengikuti sesi sambil mengemudi. Bila tempat Anda tidak lagi aman, beri tahu psikolog atau keluar dari sesi.",
  },
  {
    title: "Perekaman",
    body: "Website ini tidak menyediakan fitur rekam dan tidak menyimpan gambar atau suara sesi. Klien dan psikolog tidak merekam sesi, kecuali keduanya sudah memberi persetujuan khusus sebelum perekaman dimulai.",
  },
  {
    title: "Biaya, durasi, dan perubahan jadwal",
    body: "Biaya, durasi, dan batas waktu mengubah atau membatalkan jadwal tercantum pada Rincian sesi di halaman ini. Setelah batas itu lewat, hubungi psikolog lewat chat.\n[ISI: kebijakan pengembalian dana, keterlambatan, dan ketidakhadiran]",
  },
  {
    title: "Data pribadi",
    body: "Data pada formulir ini dipakai untuk mencatat siapa yang menyetujui, dan bisa dibuka admin untuk keperluan administrasi. Psikolog melihat status, versi, dan waktu persetujuan, bukan isi formulir ini.\nKami juga menyimpan jadwal, keluhan awal, chat, catatan psikolog, dan ringkasan sesi. Penjelasan lengkapnya ada di Kebijakan privasi.\n[ISI: lama penyimpanan data dan cara penghapusannya]",
  },
  {
    title: "Keadaan darurat",
    body: "Konseling ini bukan layanan darurat, dan chat tidak selalu dibalas segera. Bila Anda atau orang lain dalam bahaya, telepon 119 lalu tekan 8 (Healing119, Kementerian Kesehatan), atau datangi IGD terdekat.\n[ISI: prosedur dan kontak darurat layanan ini]",
  },
  {
    title: "Persetujuan sukarela",
    body: "Anda memberikan persetujuan ini secara sukarela. Anda boleh bertanya kepada psikolog lewat chat di halaman sesi sebelum menyetujui, dan boleh tidak menyetujui. Tanpa persetujuan, sesi tidak bisa dimulai.\nAnda bisa menarik persetujuan untuk sesi berikutnya dengan menghubungi pengelola.",
  },
]);

/**
 * Kalimat lama yang menjanjikan nama klien disembunyikan dari psikolog, dan penggantinya.
 * Dipakai saat server mulai untuk menerbitkan versi baru di database yang masih memuat janji itu.
 */
export const NAME_SHOWN: [string, string][] = [
  ["Psikolog melihat Anda sebagai kode klien, bukan nama, email, atau nomor WhatsApp. Wajah dan suara Anda tetap bisa dikenali saat video call.", "Psikolog Anda melihat nama akun Anda, tetapi email dan nomor WhatsApp Anda tidak ditampilkan kepadanya. Wajah dan suara Anda juga bisa dikenali saat video call."],
  ["psikolog dapat meminta pengelola mencocokkan kode dengan akun Anda.", "psikolog dapat meminta kontak Anda kepada pengelola."],
  ["Psikolog hanya melihat status, versi, dan waktu persetujuan.", "Psikolog melihat status, versi, dan waktu persetujuan, bukan isi formulir ini."],
];

/** Kalimat di naskah online lama yang diganti supaya cocok juga untuk sesi tatap muka. Maknanya untuk sesi online tetap sama. */
export const BOTH_MODES: [string, string][] = [
  ["Wajah dan suara Anda juga bisa dikenali saat video call.", "Wajah dan suara Anda juga dikenali saat sesi."],
  ["- Menjaga kerahasiaan akun dan tidak membagikan akses ruang sesi.", "- Menjaga kerahasiaan akun dan tidak membagikan akses halaman sesi."],
  ["Konseling online bukan layanan darurat, dan chat", "Konseling ini bukan layanan darurat, dan chat"],
  ["Tanpa persetujuan, ruang konseling online tidak bisa dibuka.", "Tanpa persetujuan, sesi tidak bisa dimulai."],
];
