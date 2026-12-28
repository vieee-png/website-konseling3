import type { Metadata } from "next";
import Link from "next/link";
import { ConsentVersionForm } from "@/components/forms-akun";
import { requireRole } from "@/lib/auth";
import { latestVersion } from "@/lib/consent";

export const metadata: Metadata = { title: "Versi baru informed consent" };

export default async function Page() {
  await requireRole("admin");
  const v = await latestVersion();
  return (
    <div className="page mid">
      <p><Link href="/admin/consent">Kembali ke daftar versi</Link></p>
      <h1>Buat versi {v.version + 1}</h1>
      <p className="lead">Isian dimulai dari versi {v.version}. Ganti setiap [ISI: ...] dengan ketentuan yang sudah ditetapkan. Awali baris dengan tanda hubung untuk membuat daftar.</p>
      <p className="notice">Rincian psikolog, tempat, durasi, biaya, dan batas ubah jadwal ditambahkan otomatis di atas isi ini. Pilihan Dipakai untuk menentukan bagian mana yang dibaca klien online dan klien tatap muka.</p>
      <ConsentVersionForm sections={v.sections} />
    </div>
  );
}
