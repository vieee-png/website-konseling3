export const SCHEMA = `
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text not null default '',
  password_hash text not null,
  role text not null default 'klien' check (role in ('klien','psikolog','admin')),
  consent_version text,
  consent_at timestamptz,
  created_at timestamptz not null default now()
);
-- Kode acak untuk URL dan catatan akses, supaya nama klien tidak tertulis di sana. Tidak diturunkan dari data pribadi.
-- Database lama ikut mendapat kolom ini, dan setiap akun yang sudah ada diberi kode sendiri.
alter table users add column if not exists client_code text not null unique
  default upper(substr(gen_random_uuid()::text, 1, 8));
create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create table if not exists login_attempts (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists login_attempts_key on login_attempts(key, at);
create table if not exists psychologists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  slug text not null unique,
  license text not null default '',
  education text[] not null default '{}',
  experience_years int not null default 0,
  bio text not null default '',
  approach text not null default '',
  expertise text[] not null default '{}',
  services text[] not null default '{}',
  modes text[] not null default '{online}',
  address text not null default '',
  price int not null default 0 check (price >= 0),
  is_sample boolean not null default false,
  active boolean not null default true
);
-- Kalimat pendek untuk kartu psikolog. Database lama mendapat kolom kosong, dan kartunya memakai awal dari bio.
alter table psychologists add column if not exists short_bio text not null default '';
-- Foto disimpan di database karena file di server Netlify hilang setiap kali deploy.
-- Tabelnya terpisah supaya isi foto tidak ikut terbaca saat memuat daftar psikolog.
create table if not exists psychologist_photos (
  psychologist_id uuid primary key references psychologists(id) on delete cascade,
  mime text not null check (mime in ('image/jpeg','image/png','image/webp')),
  data bytea not null,
  version text not null default substr(gen_random_uuid()::text, 1, 8),
  updated_at timestamptz not null default now()
);
create table if not exists availability (
  psychologist_id uuid not null references psychologists(id) on delete cascade,
  weekday int not null check (weekday between 0 and 6),
  hour int not null check (hour between 0 and 23),
  primary key (psychologist_id, weekday, hour)
);
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references users(id),
  psychologist_id uuid not null references psychologists(id),
  service text not null,
  mode text not null check (mode in ('online','offline')),
  starts_at timestamptz not null,
  complaint text not null,
  price int not null,
  status text not null check (status in ('menunggu','terkonfirmasi','selesai','dibatalkan','kedaluwarsa')),
  hold_until timestamptz,
  created_at timestamptz not null default now()
);
-- Satu slot hanya bisa dipegang satu booking aktif, walau dua orang memesan bersamaan.
create unique index if not exists bookings_one_per_slot on bookings(psychologist_id, starts_at)
  where status in ('menunggu','terkonfirmasi','selesai');
create index if not exists bookings_client on bookings(client_id, starts_at);
create table if not exists payments (
  booking_id uuid primary key references bookings(id) on delete cascade,
  amount int not null,
  method text not null,
  status text not null check (status in ('lunas','perlu_refund','refund')),
  reference text not null,
  simulated boolean not null,
  paid_at timestamptz not null default now()
);
create table if not exists messages (
  id bigserial primary key,
  booking_id uuid not null references bookings(id) on delete cascade,
  sender_id uuid not null references users(id),
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_booking on messages(booking_id, id);
create table if not exists signals (
  id bigserial primary key,
  booking_id uuid not null references bookings(id) on delete cascade,
  sender_id uuid not null references users(id),
  payload text not null,
  created_at timestamptz not null default now()
);
create index if not exists signals_booking on signals(booking_id, id);
create table if not exists session_notes (
  booking_id uuid primary key references bookings(id) on delete cascade,
  private_notes text not null default '',
  summary text not null default '',
  recommendation text not null default '',
  follow_up date,
  shared boolean not null default false,
  updated_at timestamptz not null default now()
);
create table if not exists evaluations (
  booking_id uuid primary key references bookings(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);
-- Kolom akun dan profil yang ditambahkan belakangan. Akun lama tetap aktif.
alter table users add column if not exists active boolean not null default true;
alter table users add column if not exists domicile text not null default '';
alter table psychologists add column if not exists title text not null default '';
-- Terisi bila admin menghapus psikolog yang sudah punya janji. Barisnya disimpan supaya riwayat klien tetap utuh.
alter table psychologists add column if not exists deleted_at timestamptz;
-- Nomor lama tetap diingat, supaya teks lama yang memuatnya tetap disamarkan dari psikolog. Kolom name tidak dipakai lagi.
create table if not exists identity_history (
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  phone text not null,
  replaced_at timestamptz not null default now()
);
create index if not exists identity_history_user on identity_history(user_id);
create table if not exists settings (
  key text primary key,
  value text not null
);
-- Isi versi yang sudah terbit tidak pernah diubah. Perbaikan selalu menjadi versi baru.
create table if not exists consent_versions (
  version int primary key,
  sections jsonb not null,
  change_note text not null default '',
  requires_reconsent boolean not null default true,
  published_at timestamptz not null default now(),
  reviewed_by text not null default '',
  reviewed_at timestamptz
);
-- document menyimpan isi persis yang dibaca klien saat menyetujui.
create table if not exists consents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references users(id),
  psychologist_id uuid not null references psychologists(id),
  service text not null,
  version int not null references consent_versions(version),
  full_name text not null,
  age int not null,
  whatsapp text not null,
  email text not null,
  domicile text not null,
  document jsonb not null,
  agreed_at timestamptz not null default now(),
  unique (client_id, psychologist_id, service, version)
);
-- Persetujuan online dan tatap muka dicatat terpisah, karena isinya berbeda. Semua persetujuan lama adalah untuk sesi online.
alter table consents add column if not exists mode text not null default 'online' check (mode in ('online','offline'));
alter table consents drop constraint if exists consents_client_id_psychologist_id_service_version_key;
create unique index if not exists consents_once on consents(client_id, psychologist_id, service, mode, version);
-- Bernilai true bila versi ini juga memuat naskah tatap muka.
alter table consent_versions add column if not exists offline boolean not null default false;
create table if not exists access_logs (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor_id uuid not null references users(id) on delete cascade,
  action text not null,
  detail text not null default ''
);
create index if not exists access_logs_actor on access_logs(actor_id, action, at);
`;
