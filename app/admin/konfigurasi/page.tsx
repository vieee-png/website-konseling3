import type { Metadata } from "next";
import { SettingsForm } from "@/components/forms-akun";
import { requireRole } from "@/lib/auth";
import { settings } from "@/lib/settings";

export const metadata: Metadata = { title: "Konfigurasi" };

export default async function Page() {
  await requireRole("admin");
  return (
    <div className="page mid">
      <h1>Konfigurasi layanan</h1>
      <p className="lead">Kontak dan batas perubahan jadwal. Bila perubahan ini juga mengubah isi informed consent, terbitkan versi barunya.</p>
      <SettingsForm s={await settings()} />
    </div>
  );
}
