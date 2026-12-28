import "server-only";
import { cache } from "react";
import { CHANGE_HOURS, SITE } from "./config";
import { q } from "./db";

export type Settings = { email: string; phone: string; hours: string; responsible: string; change_hours: number };

/** Konfigurasi yang diubah admin di halaman Konfigurasi. Isian yang belum diatur memakai nilai awal dari config.ts. */
export const settings = cache(async (): Promise<Settings> => {
  const rows = await q<{ key: string; value: string }>("select key, value from settings");
  const v = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    email: v.email || SITE.email, phone: v.phone ?? "", hours: v.hours ?? "", responsible: v.responsible ?? "",
    change_hours: v.change_hours ? Number(v.change_hours) : CHANGE_HOURS,
  };
});
