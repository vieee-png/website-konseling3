# Temu Teduh: website konseling psikolog

Next.js 16 (App Router), TypeScript, dan PostgreSQL.

## Menjalankan di komputer

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Database lokal dibuat otomatis di folder `.data`. Hapus folder itu untuk mengulang dari awal.

`npm run dev` berjalan dalam mode demo. Kata sandi akun demo dibuat acak di komputer Anda, disimpan di `.env.local`, dan ditampilkan di terminal.

| Peran | Email |
| --- | --- |
| Klien | klien@demo.test |
| Psikolog | ratna@demo.test, bagas@demo.test, maria@demo.test, yusuf@demo.test, ni@demo.test |
| Admin | admin@demo.test |

Untuk mencoba video call, buka sesi yang sama sebagai klien dan sebagai psikolog di dua browser berbeda.

## Mengubah isi

- Nama website, email, dan daftar layanan: `lib/config.ts`
- Warna dan tampilan: `app/globals.css`
- Kebijakan privasi: `app/privasi/page.tsx`
- Ilustrasi layanan: `components/service-art.tsx` (digambar sendiri, tanpa gambar dari situs lain)
- Psikolog: masuk sebagai admin, buka halaman Admin, lalu tekan Ubah profil. Nama, gelar, izin praktik, layanan, tarif, dan jadwal diubah di sana. Tombol Hapus ada di daftar yang sama. Psikolog mengubah foto, deskripsi, kompetensi, dan pendekatannya sendiri di halaman Profil.
- Kontak, psikolog penanggung jawab, dan batas ubah jadwal: Admin, lalu Konfigurasi
- Informed consent: Admin, lalu Informed consent. Naskah awalnya ada di `lib/consent-default.ts` dan hanya dipakai saat database belum punya versi.
- Syarat layanan dan bantuan: `app/syarat/page.tsx` dan `app/bantuan/page.tsx`

## Alur penggunaan

**Klien**

1. Membuat akun, lalu memilih psikolog dan jam yang kosong.
2. Memilih layanan, menulis keluhan awal, dan membayar (simulasi dalam mode demo).
3. Di halaman sesi, membaca informed consent, mengisi identitas, mencentang pernyataan, lalu menekan "Saya telah membaca dan menyetujui".
4. Masuk ke ruang konseling saat jadwal tiba, atau datang ke tempat praktik untuk sesi tatap muka.
5. Membaca ringkasan, menilai sesi, dan melihat Riwayat per psikolog.

**Psikolog**

1. Melengkapi Profil dan Jadwal praktik.
2. Melihat janji dan status informed consent di Dashboard.
3. Membuka sesi, membaca keluhan awal, lalu masuk ke ruang konseling.
4. Menulis catatan pribadi dan ringkasan untuk klien, lalu menyelesaikan sesi.
5. Melihat riwayat klien yang ditanganinya di halaman Klien.

## Data yang disimpan

| Bagian | Tabel | Isi |
| --- | --- | --- |
| Akun | `users`, `identity_history`, `sessions`, `login_attempts` | nama, email, nomor WhatsApp, domisili, peran, status aktif, kode klien, hash kata sandi, nomor lama, token login (hash) |
| Psikolog | `psychologists`, `psychologist_photos`, `availability` | gelar, izin, pendidikan, kompetensi, layanan, tarif, foto, jadwal |
| Janji | `bookings`, `payments` | psikolog, layanan, cara bertemu, waktu, keluhan awal, status, pembayaran |
| Sesi | `messages`, `session_notes`, `evaluations`, `signals` | chat, catatan pribadi psikolog, ringkasan, penilaian, data penyambung video. Gambar dan suara tidak disimpan |
| Riwayat | tidak ada tabel sendiri | dibaca dari janji dan sesi, sesuai hak akses |
| Informed consent | `consent_versions`, `consents` | isi setiap versi, identitas klien, psikolog, layanan, cara bertemu, waktu, versi, dan salinan isi yang disetujui |
| Catatan akses | `access_logs` | pelaku, tindakan, dan waktu, tanpa isi konseling |
| Konfigurasi | `settings` | kontak, penanggung jawab, batas ubah jadwal |

## Informed consent

- Wajib untuk sesi online dan tatap muka. Server menolak ruang konseling online sebelum klien menyetujui, dan menolak penyelesaian sesi tatap muka yang belum disetujui. Website tidak bisa mencegah pertemuan fisiknya, jadi psikolog perlu melihat statusnya sebelum mulai.
- Satu persetujuan berlaku untuk psikolog, layanan, dan cara bertemu yang sama. Persetujuan online tidak berlaku untuk tatap muka, dan sebaliknya.
- Satu versi memuat kedua naskah. Admin menandai bagian yang khusus online atau khusus tatap muka, dan klien hanya membaca yang sesuai.
- Database lama otomatis mendapat versi baru dengan naskah tatap muka saat server mulai. Persetujuan online yang sudah ada tetap berlaku. Sesi tatap muka yang waktunya sudah lewat sebelum itu tidak memerlukan persetujuan.
- Versi yang sudah terbit tidak bisa diubah. Saat menerbitkan versi baru, admin memilih apakah klien perlu menyetujui ulang. Versi yang terbit saat sesi berlangsung baru berlaku untuk sesi berikutnya.
- Klien di bawah `MIN_CONSENT_AGE` tahun (`lib/config.ts`) tidak bisa menyetujui sendiri. Batas ini perlu dipastikan oleh pengelola.
- Naskah awal adalah contoh. **Isinya harus ditinjau dan disahkan psikolog penanggung jawab** sebelum dipakai. Bagian `[ISI: ...]` sengaja dibiarkan kosong, dan website menandainya. Website ini tidak menyatakan sudah memenuhi semua ketentuan hukum atau etika profesi.

## Hak akses

| Data | Klien | Psikolog | Admin |
| --- | --- | --- | --- |
| Janji, chat, ringkasan | miliknya | klien yang ditanganinya | tidak |
| Catatan pribadi psikolog | tidak | miliknya | tidak |
| Status dan waktu persetujuan | miliknya | klien yang ditanganinya | ya |
| Nama klien | miliknya | klien yang ditanganinya | ya, dicatat |
| Email dan nomor klien | miliknya | tidak | ya, dicatat |
| Isian identitas di persetujuan | miliknya | tidak | ya, dicatat |
| Daftar akun | tidak | tidak | ya, dicatat |

## Foto dan penilaian psikolog

- Foto disimpan di database (tabel `psychologist_photos`), bukan di folder website, karena file di server Netlify hilang setiap kali deploy.
- Admin memilih JPG, PNG, atau WebP sampai 8 MB. Browser memperkecilnya dan membuang data lokasi, lalu server memeriksa lagi isi dan ukurannya. Nama file asli tidak dipakai. Batasnya ada di `lib/config.ts`.
- Bintang dan jumlah ulasan dihitung dari tabel `evaluations`, yang hanya terisi setelah klien menilai sesi yang selesai. Komentar klien tidak ditampilkan di profil.
- Database lama mendapat tabel dan kolom baru otomatis saat server mulai. Data yang sudah ada tidak berubah.

## Menghapus psikolog

- Admin, lalu Hapus di daftar psikolog. Halaman konfirmasi menampilkan jumlah sesi yang terdampak.
- Psikolog yang belum pernah dipesan dihapus seluruhnya dari database.
- Psikolog yang sudah punya janji hilang dari website dan tidak bisa masuk. Foto, jadwal, email, dan nomornya dihapus. Nama, riwayat sesi, penilaian, dan informed consent tetap tersimpan untuk klien (`psychologists.deleted_at`).
- Sesi yang belum berlangsung dibatalkan, dan pembayarannya masuk daftar pengembalian dana.
- Penghapusan tidak bisa dibatalkan. Untuk menutup sementara, pakai Sembunyikan. Profil contoh yang dihapus tidak dibuat lagi.

## Keamanan kode publik

- Tidak ada kata sandi, API key, atau data orang sungguhan di kode. Semua psikolog dan akun demo fiktif.
- Rahasia hanya dibaca dari environment variables. Daftarnya ada di `.env.example`, tanpa isi.
- `.env.local` dan `.data` diabaikan oleh Git. Mengunggah lewat situs GitHub (seret file) tidak memeriksa aturan itu, jadi jangan pernah menyeret `.env.local`, `.data`, atau `node_modules`.
- Kata sandi pengguna disimpan sebagai hash scrypt, dan token login disimpan sebagai hash.

## Privasi klien

- Psikolog melihat nama akun klien yang ditanganinya. Pesanan yang tidak pernah dibayar hanya tertulis "Calon klien". Psikolog lain tidak bisa membukanya.
- Kode acak (`users.client_code`) dipakai di URL riwayat dan catatan akses, supaya nama klien tidak tertulis di sana.
- Klien dan psikolog memakai query terpisah di `lib/data.ts`. Query psikolog tidak mengambil email, telepon, ID akun, atau nomor referensi pembayaran. Pertahankan aturan ini saat menambah fitur, termasuk notifikasi.
- Email dan nomor HP di keluhan, chat, dan komentar disamarkan di server (`lib/mask.ts`). Teks aslinya tetap tersimpan di database. Akun media sosial dan petunjuk lain tidak tertangkap.
- Klien mengubah atau membatalkan jadwal sendiri sampai batas jam yang diatur di Admin, Konfigurasi. Pembatalan masuk daftar pengembalian dana.
- Dalam keadaan darurat, psikolog meminta kontak klien kepada admin. Admin melihatnya di halaman Akun, dan pembukaannya dicatat. Siapkan prosedurnya sebelum layanan dibuka.
- Database yang masih memuat janji lama "psikolog melihat kode klien" di informed consent otomatis mendapat versi baru saat server mulai. Klien menyetujuinya ulang sebelum sesi online berikutnya, dan persetujuan lama tetap tersimpan. Bila kalimat itu sudah diubah sendiri oleh admin, perbaiki lewat Admin, Informed consent.
- Data tidak dienkripsi lagi oleh aplikasi. Perlindungan saat disimpan bergantung pada enkripsi penyedia database.

## Memasang di Netlify

Website ini punya server dan database, jadi harus dipasang lewat GitHub. Netlify Drop (seret folder) hanya untuk website statis.

1. **Database.** Buat proyek PostgreSQL, misalnya paket gratis di neon.com. Salin connection string yang diawali `postgresql://`.
2. **GitHub.** Buat repository, lalu unggah isi folder ini dari zip yang baru diekstrak dan belum pernah dijalankan.
3. **Netlify.** Pilih Add new project, lalu Import an existing project, dan pilih repository tadi. Pengaturan build sudah ada di `netlify.toml`.
4. **Environment variables.** Isi sebelum menekan Deploy:

| Nama | Isi |
| --- | --- |
| `DATABASE_URL` | connection string dari langkah 1 |
| `DEMO_MODE` | `true` untuk tugas atau presentasi |
| `DEMO_PASSWORD` | kata sandi akun demo buatan Anda, minimal 12 karakter |

5. Tekan Deploy. Tabel dan akun demo dibuat saat website pertama kali dibuka.

Setelah mengubah environment variables, jalankan deploy ulang. `DEMO_PASSWORD` hanya dipakai saat akun demo pertama kali dibuat, jadi mengubahnya nanti butuh database yang baru.

Dalam mode demo siapa pun bisa mendaftar, jadi jangan pakai untuk data sungguhan. Chat dan video call memeriksa pembaruan setiap beberapa detik, dan itu memakai kuota Netlify selama halaman sesi terbuka.

## Sebelum dibuka untuk klien sungguhan

1. Siapkan PostgreSQL dan isi `DATABASE_URL`. Tabel dibuat otomatis.
2. Isi `ADMIN_EMAIL` dan `ADMIN_PASSWORD`. Jangan aktifkan `DEMO_MODE`.
3. Hubungkan payment gateway di fungsi `pay` (`lib/actions.ts`). Tanpa itu, hanya sesi bertarif Rp0 yang bisa dipesan sampai selesai. Tandai lunas hanya dari notifikasi server gateway yang sudah diverifikasi.
4. Siapkan server TURN (`TURN_URL`) supaya video call tersambung di jaringan kantor atau seluler yang ketat. Bila terisi, sambungan klien selalu lewat server ini sehingga alamat IP-nya tidak terkirim ke psikolog. Tanpa TURN, alamat IP klien bisa terlihat.
5. Pasang HTTPS. Kamera dan login tidak berfungsi tanpa HTTPS.
6. Lengkapi dan sahkan informed consent, lalu tinjau syarat layanan dan kebijakan privasi dengan ahli hukum. Cari tanda "Belum diisi pengelola" di website, dan pastikan enkripsi serta cadangan database aktif.

Belum tersedia: lupa kata sandi, verifikasi email, dan pengingat jadwal lewat email atau WhatsApp.

## Tampilan HP dan desktop

Tata letak menyesuaikan lebar layar mulai dari 320 piksel. Di layar sampai 720 piksel, menu atas menjadi tombol Menu (`components/nav.tsx`). Aturan ukuran layar ada di bagian akhir `app/globals.css`.
