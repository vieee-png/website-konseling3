import "server-only";
import type { User } from "./auth";
import { q } from "./db";

export const LOG_ACTIONS = {
  buka_sesi: "Membuka detail sesi klien",
  buka_riwayat: "Membuka riwayat klien",
  setuju: "Menyetujui informed consent",
  buka_persetujuan: "Membuka catatan persetujuan",
  daftar_persetujuan: "Membuka daftar persetujuan",
  daftar_akun: "Membuka daftar akun",
  daftar_refund: "Membuka data pengembalian dana",
  ubah_akun: "Mengubah status akun",
  ubah_jadwal: "Mengubah jadwal psikolog",
  hapus_psikolog: "Menghapus psikolog",
  ubah_konfigurasi: "Mengubah konfigurasi layanan",
  terbit_versi: "Menerbitkan versi informed consent",
  sahkan_versi: "Mencatat pengesahan informed consent",
} as const;

export type LogAction = keyof typeof LOG_ACTIONS;

/**
 * Mencatat siapa membuka data sensitif. `detail` tidak boleh berisi nama, kontak, atau isi konseling.
 * Pembukaan yang sama dalam 10 menit dicatat sekali, sedangkan perubahan (`every`) selalu dicatat.
 */
export const logAccess = (user: User, action: LogAction, detail = "", every = false) =>
  q(
    `insert into access_logs (actor_id, action, detail) select $1::uuid, $2::text, $3::text
     where $4::boolean or not exists (select 1 from access_logs
       where actor_id=$1::uuid and action=$2::text and detail=$3::text and at > now() - interval '10 minutes')`,
    [user.id, action, detail, every],
  );

export const recentLogs = () =>
  q<{ id: string; at: Date; action: LogAction; detail: string; name: string; role: string }>(
    // Klien ditulis dengan kodenya, jadi catatan ini tidak menambah tempat munculnya nama klien. Admin bisa mencocokkannya di halaman Akun.
    `select l.id, l.at, l.action, l.detail, case when u.role='klien' then 'Klien ' || u.client_code else u.name end as name, u.role
     from access_logs l join users u on u.id=l.actor_id order by l.id desc limit 200`,
  );
