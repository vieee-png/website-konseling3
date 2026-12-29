import type { Query } from "./db";
import { randomBytes } from "node:crypto";
import { DEMO } from "./config";
import { BOTH_MODES, DEFAULT_CONSENT, NAME_SHOWN, withOffline, type ConsentSection } from "./consent-default";
import { hashPassword } from "./password";

// Profil contoh. Orang-orang ini fiktif dan ditandai "Profil contoh" di website.
const SAMPLES = [
  {
    name: "Ratna Kusumawati", slug: "ratna-kusumawati", years: 11, price: 250000,
    education: ["Magister Profesi Psikologi Klinis", "Sarjana Psikologi"],
    bio: "Mendampingi orang dewasa yang menghadapi kecemasan, kehilangan, dan kelelahan kerja. Sesi pertama biasanya dipakai untuk memahami cerita Anda, tanpa terburu-buru memberi solusi.",
    approach: "Terapi kognitif perilaku (CBT) dan latihan kesadaran diri.",
    expertise: ["Kecemasan", "Duka", "Burnout"], services: ["individu", "diri"],
    modes: ["online", "offline"], address: "Alamat contoh: Ruang Praktik 2, Jakarta Selatan",
    days: { 1: [9, 10, 13, 14], 3: [9, 10, 13, 14], 5: [9, 10, 15] },
  },
  {
    name: "Bagas Prakoso", slug: "bagas-prakoso", years: 8, price: 300000,
    education: ["Magister Profesi Psikologi Klinis Dewasa", "Sarjana Psikologi"],
    bio: "Bekerja dengan pasangan yang ingin memperbaiki komunikasi, mempersiapkan pernikahan, atau mengambil keputusan sulit bersama.",
    approach: "Terapi pasangan berfokus emosi (EFT).",
    expertise: ["Komunikasi pasangan", "Pranikah", "Perceraian"], services: ["hubungan", "pernikahan", "keluarga"],
    modes: ["online"], address: "",
    days: { 2: [16, 17, 19, 20], 4: [16, 17, 19, 20], 6: [10, 11, 13] },
  },
  {
    name: "Maria Lestari Simanjuntak", slug: "maria-lestari-simanjuntak", years: 14, price: 275000,
    education: ["Magister Profesi Psikologi Klinis Anak", "Sarjana Psikologi"],
    bio: "Membantu keluarga dengan anak dan remaja, mulai dari pola asuh, konflik di rumah, sampai kesulitan menyesuaikan diri di sekolah.",
    approach: "Terapi keluarga sistemik dan konsultasi pola asuh.",
    expertise: ["Pola asuh", "Remaja", "Konflik keluarga"], services: ["keluarga", "anak", "akademik"],
    modes: ["online", "offline"], address: "Alamat contoh: Klinik Lantai 1, Bandung",
    days: { 1: [13, 14, 15], 2: [9, 10, 11], 4: [9, 10, 11], 6: [9, 10] },
  },
  {
    name: "Yusuf Hidayat", slug: "yusuf-hidayat", years: 5, price: 150000,
    education: ["Magister Profesi Psikologi Pendidikan", "Sarjana Psikologi"],
    bio: "Mendampingi pelajar dan mahasiswa yang kehilangan motivasi, cemas menghadapi ujian, atau bingung memilih jurusan dan karier.",
    approach: "Konseling singkat berfokus solusi dan asesmen minat.",
    expertise: ["Motivasi belajar", "Pilihan jurusan", "Cemas ujian"], services: ["akademik", "diri"],
    modes: ["online"], address: "",
    days: { 1: [18, 19, 20], 2: [18, 19, 20], 3: [18, 19, 20], 5: [18, 19] },
  },
  {
    name: "Ni Luh Ayu Paramitha", slug: "ni-luh-ayu-paramitha", years: 9, price: 225000,
    education: ["Magister Profesi Psikologi Klinis", "Sarjana Psikologi"],
    bio: "Menemani orang yang sedang membangun kepercayaan diri, belajar menetapkan batasan, atau pulih dari hubungan yang tidak sehat.",
    approach: "Terapi penerimaan dan komitmen (ACT).",
    expertise: ["Kepercayaan diri", "Batasan diri", "Pemulihan hubungan"], services: ["diri", "individu", "hubungan"],
    modes: ["online", "offline"], address: "Alamat contoh: Ruang Konseling, Denpasar",
    days: { 3: [10, 11, 14, 15], 4: [10, 11, 14, 15], 0: [10, 11] },
  },
];

async function addUser(q: Query, name: string, email: string, role: string, password: string) {
  const [row] = await q<{ id: string }>(
    `insert into users (name, email, role, password_hash, consent_version, consent_at)
     values ($1,$2,$3,$4,'awal',now()) on conflict (email) do nothing returning id`,
    [name, email, role, await hashPassword(password)],
  );
  return row?.id;
}

export async function seed(q: Query) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const [exists] = await q("select 1 from users where email=$1", [ADMIN_EMAIL.toLowerCase()]);
    if (!exists) await addUser(q, "Admin", ADMIN_EMAIL.toLowerCase(), "admin", ADMIN_PASSWORD);
  }
  // Naskah contoh menjadi versi 1. Versi berikutnya diterbitkan admin.
  await q(
    `insert into consent_versions (version, sections, change_note, offline) select 1, $1::jsonb, 'Naskah contoh awal', true
     where not exists (select 1 from consent_versions) on conflict do nothing`,
    [JSON.stringify(DEFAULT_CONSENT)],
  );
  // Psikolog sekarang melihat nama klien. Versi terakhir yang masih menjanjikan sebaliknya diganti versi baru
  // yang perlu disetujui ulang. Versi lama dan persetujuannya tidak diubah.
  await q(
    `insert into consent_versions (version, sections, change_note, offline)
     select v.version + 1, replace(replace(replace(v.sections::text, $1, $2), $3, $4), $5, $6)::jsonb, 'Psikolog sekarang melihat nama klien', v.offline
     from consent_versions v where v.version=(select max(version) from consent_versions) and position($1 in v.sections::text) > 0
     on conflict do nothing`,
    NAME_SHOWN.flat(),
  );
  // Naskah yang hanya untuk sesi online dilengkapi naskah tatap muka. Maknanya untuk sesi online tidak berubah,
  // jadi persetujuan online yang sudah ada tetap berlaku.
  const [latest] = await q<{ version: number; sections: ConsentSection[]; offline: boolean }>("select version, sections, offline from consent_versions order by version desc limit 1");
  if (!latest.offline) {
    const sections = withOffline(latest.sections).map((s) => ({ ...s, body: BOTH_MODES.reduce((t, [a, b]) => t.replaceAll(a, b), s.body) }));
    await q(
      `insert into consent_versions (version, sections, change_note, requires_reconsent, offline)
       values ($1, $2::jsonb, 'Ditambah naskah untuk sesi tatap muka', false, true) on conflict do nothing`,
      [latest.version + 1, JSON.stringify(sections)],
    );
  }
  if (!DEMO) return;

  // Penanda sekali jalan, supaya contoh yang sudah dihapus atau diubah admin tidak dibuat lagi saat server mulai.
  const first = async (key: string) => (await q("insert into settings (key, value) values ($1,'1') on conflict (key) do nothing returning key", [key])).length > 0;
  // Profil contoh dari database lama ikut mendapat layanan baru.
  if (await first("contoh_layanan_baru"))
    await q(
      `update psychologists p set services = array_append(p.services, t.service)
       from (values ('maria-lestari-simanjuntak','anak'), ('bagas-prakoso','pernikahan')) as t(slug, service)
       where p.slug=t.slug and p.is_sample and not t.service = any(p.services)`,
    );
  const [seeded] = await q("select 1 from psychologists limit 1");
  if (!(await first("contoh_dibuat")) || seeded) return;

  // Tanpa DEMO_PASSWORD, akun demo diberi kata sandi acak sehingga tidak ada yang bisa memakainya.
  const password = process.env.DEMO_PASSWORD || randomBytes(24).toString("hex");
  await addUser(q, "Admin Demo", "admin@demo.test", "admin", password);
  await addUser(q, "Klien Demo", "klien@demo.test", "klien", password);
  for (const p of SAMPLES) {
    const uid = await addUser(q, p.name, `${p.slug.split("-")[0]}@demo.test`, "psikolog", password);
    if (!uid) continue;
    const [{ id }] = await q<{ id: string }>(
      `insert into psychologists (user_id, slug, education, experience_years, bio, approach, expertise, services, modes, address, price, is_sample)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true) returning id`,
      [uid, p.slug, p.education, p.years, p.bio, p.approach, p.expertise, p.services, p.modes, p.address, p.price],
    );
    const slots = Object.entries(p.days).flatMap(([day, hours]) => hours.map((h: number) => [Number(day), h]));
    await q("insert into availability select $1, d, h from unnest($2::int[], $3::int[]) as t(d,h)", [id, slots.map((s) => s[0]), slots.map((s) => s[1])]);
  }
}
