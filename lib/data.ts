import "server-only";
import { notFound } from "next/navigation";
import type { User } from "./auth";
import { DEMO, ROOM_AFTER_MINUTES, ROOM_BEFORE_MINUTES, SESSION_MINUTES } from "./config";
import { q } from "./db";
import { isoDate } from "./format";
import { contactMask } from "./mask";

export type Psychologist = {
  id: string; user_id: string; slug: string; name: string; title: string; license: string; education: string[];
  experience_years: number; short_bio: string; bio: string; approach: string; expertise: string[]; services: string[];
  modes: string[]; address: string; price: number; is_sample: boolean; active: boolean;
  rating: number | null; reviews: number;
  /** Alamat foto di website ini, atau null bila belum ada foto. */
  photo: string | null;
};

const PHOTO = "(select '/foto/' || p.id::text || '/' || f.version from psychologist_photos f where f.psychologist_id=p.id) as photo";

const PSY = `select p.*, u.name, ${PHOTO},
  (select avg(e.rating)::float from evaluations e join bookings b on b.id=e.booking_id where b.psychologist_id=p.id) as rating,
  (select count(*)::int from evaluations e join bookings b on b.id=e.booking_id where b.psychologist_id=p.id) as reviews
  from psychologists p join users u on u.id=p.user_id`;

export const listPsychologists = (f: { layanan?: string; mode?: string; cari?: string } = {}) =>
  q<Psychologist>(
    `${PSY} where p.active and u.active
      and ($1::text is null or $1 = any(p.services))
      and ($2::text is null or $2 = any(p.modes))
      and ($3::text is null or position(lower($3) in lower(u.name || ' ' || p.short_bio || ' ' || p.bio || ' ' || array_to_string(p.expertise,' '))) > 0)
     order by p.experience_years desc`,
    [f.layanan || null, f.mode || null, f.cari?.trim() || null],
  );

export const allPsychologists = () => q<Psychologist>(`${PSY} where p.deleted_at is null order by u.name`);

export async function psychologistBySlug(slug: string) {
  const [p] = await q<Psychologist>(`${PSY} where p.slug=$1 and p.active and u.active`, [slug]);
  return p ?? notFound();
}

/** Termasuk psikolog yang sedang disembunyikan, tetapi tidak yang sudah dihapus. Dipakai admin dan formulir persetujuan. */
export async function psychologistById(id: string) {
  if (!UUID.test(id)) notFound();
  const [p] = await q<Psychologist>(`${PSY} where p.id=$1 and p.deleted_at is null`, [id]);
  return p ?? notFound();
}

/** Yang ikut terdampak bila psikolog ini dihapus. Hanya jumlahnya, tanpa data klien. */
export async function deletionImpact(id: string) {
  await releaseExpired();
  const [n] = await q<{ paid: number; unpaid: number; overdue: number; history: boolean }>(
    `select count(*) filter (where status='terkonfirmasi' and ${NOT_OVER})::int as paid,
       count(*) filter (where status='menunggu')::int as unpaid,
       count(*) filter (where status='terkonfirmasi' and not ${NOT_OVER})::int as overdue,
       count(*) > 0 as history
     from bookings where psychologist_id=$1`, [id]);
  return n;
}

export async function psychologistByUser(userId: string) {
  const [p] = await q<Psychologist>(`${PSY} where p.user_id=$1`, [userId]);
  return p ?? notFound();
}

/** Sesi yang belum berakhir. Dipakai saat menghapus psikolog, supaya hitungan dan pembatalannya selalu sama. */
export const NOT_OVER = `starts_at + interval '${SESSION_MINUTES} minutes' > now()`;

export const availability = (id: string) =>
  q<{ weekday: number; hour: number }>("select weekday, hour from availability where psychologist_id=$1 order by weekday, hour", [id]);

export const releaseExpired = () =>
  q("update bookings set status='kedaluwarsa' where status='menunggu' and hold_until < now()");

export type Day = { date: string; slots: string[] };

/** Slot kosong selama 14 hari ke depan, dalam ISO dengan zona WIB. */
export async function openSlots(psychologistId: string): Promise<Day[]> {
  await releaseExpired();
  const [hours, taken] = await Promise.all([
    availability(psychologistId),
    q<{ starts_at: Date }>(
      "select starts_at from bookings where psychologist_id=$1 and status in ('menunggu','terkonfirmasi','selesai') and starts_at > now()",
      [psychologistId],
    ),
  ]);
  const busy = new Set(taken.map((t) => new Date(t.starts_at).getTime()));
  const earliest = Date.now() + 60 * 60 * 1000;
  const days: Day[] = [];
  for (let i = 0; i < 14; i++) {
    const date = isoDate(new Date(Date.now() + i * 86400_000));
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    const slots = hours
      .filter((h) => h.weekday === weekday)
      .map((h) => `${date}T${String(h.hour).padStart(2, "0")}:00:00+07:00`)
      .filter((s) => new Date(s).getTime() > earliest && !busy.has(new Date(s).getTime()));
    if (slots.length) days.push({ date, slots });
  }
  return days;
}

/** Baris di dashboard. `partner` berisi nama pasangannya: psikolog untuk klien, dan klien untuk psikolog. */
export type BookingItem = {
  id: string; service: string; mode: "online" | "offline"; starts_at: Date; status: string; rating: number | null; hold_until: Date | null; partner: string;
  /** Pengelompok riwayat: slug psikolog untuk klien, kode klien untuk psikolog. Dipakai di URL supaya nama klien tidak ikut di sana. */
  partner_key: string;
  /** Status informed consent. "tidak_perlu" hanya untuk sesi tatap muka dari masa sebelum naskah tatap muka ada. */
  consent: "sudah" | "belum" | "tidak_perlu";
  /** Foto psikolog, hanya terisi untuk klien. */
  photo: string | null;
  /** Psikolognya sudah dihapus admin, jadi tidak bisa dipesan atau membalas lagi. */
  psy_deleted: boolean;
};

type BookingBase = BookingItem & {
  client_code: string; complaint: string; price: number; psy_address: string; pay_status: string | null;
  summary: string | null; recommendation: string | null; follow_up: string | null; shared: boolean | null; comment: string | null;
};
export type ClientBooking = BookingBase & {
  view: "klien"; psychologist_id: string; psy_slug: string; pay_method: string | null; pay_reference: string | null;
};
/** Nama klien ada di `partner`. Sengaja tidak punya email, telepon, ID akun, atau nomor referensi pembayaran klien. */
export type PsychologistBooking = BookingBase & { view: "psikolog" };
export type Booking = ClientBooking | PsychologistBooking;

const FROM = `from bookings b join users c on c.id=b.client_id join psychologists p on p.id=b.psychologist_id
  join users pu on pu.id=p.user_id left join payments y on y.booking_id=b.id
  left join session_notes n on n.booking_id=b.id left join evaluations e on e.booking_id=b.id`;

// Versi terakhir yang meminta persetujuan ulang berlaku sejak ruang sesi dibuka, jadi terbitnya versi baru
// tidak memutus sesi yang sedang berjalan.
// Persetujuan online tidak berlaku untuk tatap muka, dan sebaliknya, karena isinya berbeda.
const OPENS = `b.starts_at - interval '${ROOM_BEFORE_MINUTES} minutes'`;
const CONSENT = `case when b.mode='offline' and not exists (select 1 from consent_versions v where v.offline and v.published_at <= ${OPENS}) then 'tidak_perlu'
  when exists (
  select 1 from consents k where k.client_id=b.client_id and k.psychologist_id=b.psychologist_id and k.service=b.service and k.mode=b.mode
    and k.version >= coalesce(
      (select max(v.version) from consent_versions v where v.requires_reconsent and v.published_at <= ${OPENS} and (b.mode='online' or v.offline)),
      (select min(v.version) from consent_versions v where b.mode='online' or v.offline))
) then 'sudah' else 'belum' end as consent`;

const ITEM = `b.id, b.service, b.mode, b.starts_at, b.status, b.hold_until, e.rating, ${CONSENT}`;
const DETAIL = `${ITEM}, c.client_code, b.complaint, b.price, p.address as psy_address, y.status as pay_status,
  n.summary, n.recommendation, n.follow_up::text as follow_up, n.shared, e.comment`;

// Psikolog punya query sendiri, jadi kontak klien tidak pernah ikut terbaca, bukan sekadar disembunyikan.
// Nama tampil setelah orang itu menjadi kliennya. Pesanan yang tidak pernah dibayar hanya tertulis "Calon klien".
const CLIENT_NAME = `case when b.status in ('terkonfirmasi','selesai') or y.status is not null or exists (
  select 1 from bookings h where h.client_id=b.client_id and h.psychologist_id=b.psychologist_id and h.status in ('terkonfirmasi','selesai')
) then c.name else 'Calon klien' end`;
const VIEW = {
  klien: {
    partner: `pu.name as partner, p.slug as partner_key, p.deleted_at is not null as psy_deleted, ${PHOTO}`, owner: "b.client_id",
    detail: `${DETAIL}, 'klien' as view, b.psychologist_id, p.slug as psy_slug, y.method as pay_method, y.reference as pay_reference`,
  },
  psikolog: { partner: `${CLIENT_NAME} as partner, c.client_code as partner_key, null as photo, false as psy_deleted`, owner: "p.user_id", detail: `${DETAIL}, 'psikolog' as view` },
};

export async function listBookings(user: User): Promise<BookingItem[]> {
  if (user.role === "admin") return [];
  await releaseExpired();
  const v = VIEW[user.role];
  return q<BookingItem>(`select ${ITEM}, ${v.partner} ${FROM} where ${v.owner}=$1 order by b.starts_at`, [user.id]);
}

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Nomor klien hanya dibaca di dalam fungsi ini, untuk menyamarkan kontak di teks yang akan dilihat psikolog. */
async function maskFor(bookingId: string) {
  const all = await q<{ phone: string }>(
    `with c as (select client_id as id from bookings where id=$1)
     select phone from users where id=(select id from c)
     union select phone from identity_history where user_id=(select id from c)
     union select whatsapp from consents where client_id=(select id from c)`, [bookingId]);
  return contactMask(all.map((c) => c.phone));
}

/** Mengembalikan booking hanya bila pengguna adalah klien atau psikolognya, dengan isi sesuai perannya. */
export async function findBooking(id: string, user: User): Promise<Booking | null> {
  if (!UUID.test(id) || user.role === "admin") return null;
  await releaseExpired();
  const v = VIEW[user.role];
  const [b] = await q<Booking>(`select ${v.detail}, ${v.partner} ${FROM} where b.id=$1 and ${v.owner}=$2`, [id, user.id]);
  if (!b) return null;
  if (b.view === "psikolog") {
    // Pesanan yang belum dibayar belum menjadi klien psikolog ini, jadi keluhannya belum dibuka.
    if (["menunggu", "kedaluwarsa"].includes(b.status)) return { ...b, complaint: "Ditampilkan setelah klien membayar." };
    const mask = await maskFor(b.id);
    return { ...b, complaint: mask(b.complaint), comment: b.comment && mask(b.comment) };
  }
  // Ringkasan yang belum dibagikan tidak pernah keluar ke klien.
  return b.shared ? b : { ...b, summary: null, recommendation: null, follow_up: null };
}

export async function getBooking(id: string, user: User) {
  return (await findBooking(id, user)) ?? notFound();
}

export async function listMessages(b: Booking, user: User, after: number) {
  const rows = await q<{ id: string; mine: boolean; body: string; at: Date }>(
    "select id, sender_id=$3 as mine, body, created_at as at from messages where booking_id=$1 and id>$2 order by id limit 200",
    [b.id, after, user.id],
  );
  const mask = b.view === "psikolog" && rows.some((m) => !m.mine) ? await maskFor(b.id) : (s: string) => s;
  return rows.map((m) => ({ id: Number(m.id), mine: m.mine, body: m.mine ? m.body : mask(m.body), at: m.at }));
}

export async function privateNotes(bookingId: string) {
  const [n] = await q<{ private_notes: string }>("select private_notes from session_notes where booking_id=$1", [bookingId]);
  return n?.private_notes ?? "";
}

/** Klien bisa mengubah atau membatalkan sendiri sampai `hours` jam sebelum sesi. */
export const canChange = (b: Pick<Booking, "starts_at" | "status">, hours: number) =>
  b.status === "terkonfirmasi" && new Date(b.starts_at).getTime() > Date.now() + hours * 3600_000;

export function roomTimes(b: Pick<Booking, "starts_at">) {
  const start = new Date(b.starts_at).getTime();
  return { opens: new Date(start - ROOM_BEFORE_MINUTES * 60_000), closes: new Date(start + (SESSION_MINUTES + ROOM_AFTER_MINUTES) * 60_000) };
}

/** Waktunya sudah masuk jam buka ruang, tanpa melihat persetujuan. */
export function roomTimeOpen(b: Pick<Booking, "starts_at" | "status">) {
  if (b.status !== "terkonfirmasi") return false;
  if (DEMO) return true;
  const { opens, closes } = roomTimes(b);
  return Date.now() > opens.getTime() && Date.now() < closes.getTime();
}

/** Ruang online hanya terbuka bila waktunya tiba dan informed consent sudah disetujui klien. */
export const roomOpen = (b: Pick<Booking, "mode" | "starts_at" | "status" | "consent">) => b.mode === "online" && b.consent === "sudah" && roomTimeOpen(b);

/** Sesi terkonfirmasi yang waktunya sudah habis, tetapi belum diselesaikan psikolog. */
export const isOverdue = (b: Pick<Booking, "starts_at" | "status">) => b.status === "terkonfirmasi" && roomTimes(b).closes.getTime() < Date.now();

export const msUntil = (d: Date | string) => Math.max(0, new Date(d).getTime() - Date.now());

/** Riwayat satu klien di mata satu psikolog. Klien yang belum pernah menjadi kliennya dianggap tidak ada. */
export async function clientHistory(user: User, code: string) {
  if (user.role !== "psikolog" || !/^[0-9A-F]{8}$/.test(code)) notFound();
  const rows = await q<BookingItem & { summary: string | null; recommendation: string | null }>(
    `select ${ITEM}, ${VIEW.psikolog.partner}, n.summary, n.recommendation ${FROM}
     where p.user_id=$1 and c.client_code=$2 and b.status in ('terkonfirmasi','selesai','dibatalkan') order by b.starts_at desc`,
    [user.id, code],
  );
  return rows.some((b) => HANDLED.includes(b.status)) ? rows : notFound();
}

/** Status yang membuat seseorang terhitung sebagai klien psikolog. */
const HANDLED = ["terkonfirmasi", "selesai"];

/** Mengelompokkan sesi menurut pasangannya, dengan urutan kemunculan pertama. */
export function groupByPartner<T extends BookingItem>(items: T[]) {
  const groups = new Map<string, T[]>();
  for (const b of items) groups.set(b.partner_key, [...(groups.get(b.partner_key) ?? []), b]);
  return [...groups].map(([key, list]) => ({ key, name: list[0].partner, photo: list[0].photo, list }));
}

/** Klien yang pernah atau akan ditangani psikolog ini. */
export const handledClients = (items: BookingItem[]) => groupByPartner(items).filter((g) => g.list.some((b) => HANDLED.includes(b.status)));

export const listAccounts = () =>
  q<{ id: string; name: string; email: string; role: string; client_code: string; active: boolean }>(
    `select id, name, email, role, client_code, active from users u
     where not exists (select 1 from psychologists p where p.user_id=u.id and p.deleted_at is not null) order by created_at desc limit 500`);

export async function accountDomicile(user: User) {
  const [u] = await q<{ domicile: string }>("select domicile from users where id=$1", [user.id]);
  return u.domicile;
}

export const refundsDue = () =>
  q<{ booking_id: string; amount: number; method: string; reference: string; name: string; email: string }>(
    `select y.booking_id, y.amount, y.method, y.reference, u.name, u.email from payments y
     join bookings b on b.id=y.booking_id join users u on u.id=b.client_id where y.status='perlu_refund' order by y.paid_at`,
  );
