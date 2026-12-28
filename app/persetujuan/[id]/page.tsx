import type { Metadata } from "next";
import Link from "next/link";
import { ConsentText } from "@/components/consent";
import { requireUser } from "@/lib/auth";
import { serviceName } from "@/lib/config";
import { consentRecord } from "@/lib/consent";
import { jam, tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Catatan persetujuan" };

export default async function Page({ params }: PageProps<"/persetujuan/[id]">) {
  const user = await requireUser();
  const c = await consentRecord((await params).id, user);
  const admin = user.role === "admin";
  return (
    <div className="page mid">
      <p>{admin ? <Link href="/admin/persetujuan">Kembali ke catatan persetujuan</Link> : <Link href="/persetujuan">Semua persetujuan saya</Link>}</p>
      <h1>Catatan persetujuan</h1>
      <p className="notice good"><strong>Disetujui {tanggal(c.agreed_at)}, {jam(c.agreed_at)}.</strong> Versi {c.version}, untuk {serviceName(c.service).toLowerCase()} online dengan {c.psychologist}.</p>
      <section className="card stack"><h2>Identitas klien</h2>
        <dl className="facts">
          <dt>Nama lengkap</dt><dd>{c.full_name}</dd>
          <dt>Usia</dt><dd>{c.age} tahun</dd>
          <dt>Nomor WhatsApp</dt><dd>{c.whatsapp}</dd>
          <dt>Email</dt><dd>{c.email}</dd>
          <dt>Domisili</dt><dd>{c.domicile}</dd>
        </dl>
        <p className="muted">Psikolog melihat nama akun Anda, bukan isian formulir ini.</p></section>
      <ConsentText doc={c.document} />
    </div>
  );
}
