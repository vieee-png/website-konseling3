import type { Metadata } from "next";
import { AccountList } from "@/components/forms-akun";
import { requireRole } from "@/lib/auth";
import { listAccounts } from "@/lib/data";
import { logAccess } from "@/lib/log";

export const metadata: Metadata = { title: "Akun" };

export default async function Page() {
  const user = await requireRole("admin");
  await logAccess(user, "daftar_akun");
  const accounts = await listAccounts();
  return (
    <div className="page mid">
      <h1>Akun</h1>
      <p className="lead">Akun yang dinonaktifkan langsung keluar dan tidak bisa masuk. Sesi yang sudah dipesan tidak dibatalkan otomatis.</p>
      <p className="notice">Kode klien adalah penanda akun di Catatan akses. Berikan kontak klien kepada psikolog hanya dalam keadaan darurat. Menampilkan 500 akun terbaru.</p>
      <AccountList accounts={accounts.map((a) => ({ ...a, self: a.id === user.id }))} />
    </div>
  );
}
