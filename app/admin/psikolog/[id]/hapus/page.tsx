import type { Metadata } from "next";
import Link from "next/link";
import { DeletePsychologistForm } from "@/components/forms-akun";
import { requireRole } from "@/lib/auth";
import { deletionImpact, psychologistById } from "@/lib/data";

export const metadata: Metadata = { title: "Hapus psikolog" };

export default async function Page({ params }: PageProps<"/admin/psikolog/[id]/hapus">) {
  await requireRole("admin");
  const p = await psychologistById((await params).id);
  const n = await deletionImpact(p.id);
  return (
    <div className="page narrow">
      <p><Link href="/admin#psikolog">Kembali ke Admin</Link></p>
      <h1>Hapus {p.name}?</h1>
      <ul className="dots">
        <li>{p.name} hilang dari website, tidak bisa dipesan, dan tidak bisa masuk lagi.</li>
        {n.paid > 0 && <li><strong>{n.paid} sesi terkonfirmasi dibatalkan.</strong> Pembayarannya masuk daftar pengembalian dana. Website belum mengirim notifikasi, jadi kabari kliennya.</li>}
        {n.unpaid > 0 && <li><strong>{n.unpaid} pesanan yang belum dibayar dibatalkan.</strong></li>}
        {n.overdue > 0 && <li><strong>{n.overdue} sesi yang sudah lewat belum diselesaikan.</strong> Ringkasannya tidak bisa ditulis lagi setelah psikolog dihapus.</li>}
        <li>{n.history ? "Foto, jadwal, email, dan nomornya dihapus. Riwayat sesi, penilaian, dan informed consent klien tetap tersimpan." : "Psikolog ini belum pernah dipesan, jadi seluruh datanya dihapus."}</li>
      </ul>
      {p.active && <p className="notice">Hanya ingin menutup sementara? Pakai tombol Sembunyikan di halaman Admin.</p>}
      <DeletePsychologistForm id={p.id} />
    </div>
  );
}
