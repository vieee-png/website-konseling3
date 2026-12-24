const TZ = "Asia/Jakarta";
export const WEEKDAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export const rupiah = (n: number) => (n === 0 ? "Gratis" : "Rp" + n.toLocaleString("id-ID"));

export const jam = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(d)) + " WIB";

export const tanggal = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(d));

export const tanggalPendek = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).format(new Date(d));

/** Tanggal WIB dalam bentuk YYYY-MM-DD. */
export const isoDate = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);

/** "Hari ini", "Besok", atau "3 hari lagi" menurut tanggal WIB. Kosong untuk tanggal yang sudah lewat. */
export function hitungHari(d: Date | string) {
  const n = Math.round((Date.parse(isoDate(new Date(d))) - Date.parse(isoDate(new Date()))) / 86400_000);
  return n < 0 ? "" : n === 0 ? "Hari ini" : n === 1 ? "Besok" : `${n} hari lagi`;
}

const DAY = 86400_000;
export type CalendarDay = { date: string; day: number };

/** Minggu penuh, Senin sampai Minggu, yang memuat semua tanggal YYYY-MM-DD di dalam daftar terurut. */
export function kalender(dates: string[]) {
  const first = Date.parse(dates[0]);
  const last = Date.parse(dates[dates.length - 1]);
  const start = first - ((new Date(first).getUTCDay() + 6) % 7) * DAY;
  const cells: CalendarDay[] = [];
  for (let t = start; t <= last || cells.length % 7; t += DAY) cells.push({ date: new Date(t).toISOString().slice(0, 10), day: new Date(t).getUTCDate() });
  const month = (t: number, year: boolean) => new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", month: "long", ...(year && { year: "numeric" }) }).format(t);
  const same = dates[0].slice(0, 7) === dates[dates.length - 1].slice(0, 7);
  return { cells, title: same ? month(first, true) : `${month(first, false)} – ${month(last, true)}` };
}

/** Tanggal WIB mulai hari ini, dalam bentuk YYYY-MM-DD. */
export const hariKeDepan = (n: number) => Array.from({ length: n }, (_, i) => isoDate(new Date(Date.now() + i * DAY)));

export const initials = (name: string) =>
  name.replace(/,.*$/, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");
