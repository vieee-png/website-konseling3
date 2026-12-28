import "server-only";
import { createHash } from "node:crypto";
import { notFound } from "next/navigation";
import type { User } from "./auth";
import { modeName, serviceName, SESSION_MINUTES } from "./config";
import type { ConsentSection } from "./consent-default";
import { psychologistById, UUID, type ClientBooking } from "./data";
import { q } from "./db";
import { rupiah } from "./format";
import { logAccess } from "./log";
import { settings } from "./settings";

export type ConsentVersion = {
  version: number; sections: ConsentSection[]; change_note: string; requires_reconsent: boolean; published_at: Date;
  reviewed_by: string; reviewed_at: Date | null;
  /** Versi ini juga memuat naskah tatap muka. */
  offline: boolean;
};
/** Isi persis yang dibaca klien. Disimpan utuh bersama persetujuannya. */
export type ConsentDocument = { version: number; facts: [string, string][]; sections: ConsentSection[]; reviewed_by: string };

export const consentVersions = () => q<ConsentVersion>("select * from consent_versions order by version desc");

export async function latestVersion() {
  const [v] = await q<ConsentVersion>("select * from consent_versions order by version desc limit 1");
  return v;
}

/** Menyusun formulir untuk satu booking. `hash` memastikan klien menyetujui isi yang sama dengan yang tampil di layarnya. */
export async function consentDocument(b: ClientBooking) {
  const [v, p, s] = await Promise.all([latestVersion(), psychologistById(b.psychologist_id), settings()]);
  const facts: [string, string][] = [
    ["Psikolog", p.name],
    ["Gelar", p.title || "Belum diisi"],
    ["Izin praktik", p.is_sample ? "Profil contoh, bukan psikolog sungguhan" : p.license || "Belum diisi"],
    ["Pendidikan", p.education.join(", ") || "Belum diisi"],
    ["Kompetensi", p.expertise.join(", ") || "Belum diisi"],
    ["Layanan", `${serviceName(b.service)}, ${b.mode === "online" ? "online lewat video call" : "tatap muka"}`],
    ...(b.mode === "online" ? [] : [["Tempat praktik", p.address || "Belum diisi"] as [string, string]]),
    ["Durasi", `${SESSION_MINUTES} menit per sesi`],
    ["Biaya", `${rupiah(b.price)} untuk sesi ini`],
    ["Ubah atau batal", `Sendiri di website sampai ${s.change_hours} jam sebelum sesi`],
    ["Kontak pengelola", [s.email, s.phone].filter(Boolean).join(", ")],
  ];
  const doc: ConsentDocument = { version: v.version, facts, sections: v.sections.filter((s) => !s.mode || s.mode === b.mode), reviewed_by: v.reviewed_by };
  return { doc, hash: createHash("sha256").update(JSON.stringify(doc)).digest("hex") };
}

const ROW = `k.id, k.version, k.service, k.mode, k.agreed_at, pu.name as psychologist from consents k
  join psychologists p on p.id=k.psychologist_id join users pu on pu.id=p.user_id`;
export type ConsentItem = { id: string; version: number; service: string; mode: string; agreed_at: Date; psychologist: string };

/** Contoh: "konseling individu tatap muka". */
export const consentFor = (c: Pick<ConsentItem, "service" | "mode">) => `${serviceName(c.service).toLowerCase()} ${modeName(c.mode)}`;

export const myConsents = (user: User) => q<ConsentItem>(`select ${ROW} where k.client_id=$1 order by k.agreed_at desc`, [user.id]);

/** Persetujuan terbaru untuk psikolog, layanan, dan cara bertemu pada booking ini, untuk pasangan klien dan psikolog yang bersangkutan. */
export async function bookingConsent(bookingId: string) {
  const [c] = await q<{ id: string; version: number; agreed_at: Date }>(
    `select k.id, k.version, k.agreed_at from bookings b join consents k
       on k.client_id=b.client_id and k.psychologist_id=b.psychologist_id and k.service=b.service and k.mode=b.mode
     where b.id=$1 order by k.version desc limit 1`, [bookingId]);
  return c ?? null;
}

export type ConsentRecord = ConsentItem & {
  client_id: string; full_name: string; age: number; whatsapp: string; email: string; domicile: string; document: ConsentDocument;
};

/** Hanya untuk klien pemiliknya dan admin. Psikolog tidak bisa membuka identitas di formulir ini. */
export async function consentRecord(id: string, user: User) {
  if (!UUID.test(id) || user.role === "psikolog") notFound();
  const [c] = await q<ConsentRecord>(
    `select k.client_id, k.full_name, k.age, k.whatsapp, k.email, k.domicile, k.document, ${ROW} where k.id=$1 and ($2::boolean or k.client_id=$3)`,
    [id, user.role === "admin", user.id],
  );
  if (!c) notFound();
  if (user.role === "admin") await logAccess(user, "buka_persetujuan", id.slice(0, 8));
  return c;
}

export const allConsents = () =>
  q<ConsentItem & { full_name: string }>(`select k.full_name, ${ROW} order by k.agreed_at desc limit 200`);
