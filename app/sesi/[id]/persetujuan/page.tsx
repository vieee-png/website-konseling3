import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ConsentText } from "@/components/consent";
import { ConsentForm } from "@/components/forms-akun";
import { requireUser } from "@/lib/auth";
import { modeName } from "@/lib/config";
import { bookingConsent, consentDocument } from "@/lib/consent";
import { accountDomicile, getBooking } from "@/lib/data";

export const metadata: Metadata = { title: "Informed consent" };

export default async function Page({ params }: PageProps<"/sesi/[id]/persetujuan">) {
  const { id } = await params;
  const user = await requireUser(`/sesi/${id}/persetujuan`);
  const b = await getBooking(id, user);
  if (b.view !== "klien" || b.consent === "tidak_perlu" || b.status !== "terkonfirmasi") redirect(`/sesi/${id}`);
  const old = await bookingConsent(id);
  if (b.consent === "sudah" && old) redirect(`/persetujuan/${old.id}`);
  const [{ doc, hash }, domicile] = await Promise.all([consentDocument(b), accountDomicile(user)]);
  return (
    <div className="page mid">
      <p><Link href={`/sesi/${id}`}>Kembali ke sesi</Link></p>
      <div className="intro"><h1>Informed consent konseling {modeName(b.mode)}</h1>
        <p className="lead">Baca isi di bawah ini sebelum sesi. Bila ada yang belum jelas, <Link href={`/sesi/${id}`}>tanyakan kepada psikolog lewat chat</Link> dulu.</p>
        <p className="muted">Versi {doc.version}. Berlaku untuk sesi {modeName(b.mode)} berikutnya dengan psikolog dan layanan yang sama, sampai isinya diperbarui. Sesi {modeName(b.mode === "online" ? "offline" : "online")} punya persetujuan sendiri.</p></div>
      {old && <p className="notice"><strong>Isinya sudah diperbarui.</strong> Anda pernah menyetujui versi {old.version}. Baca versi baru ini sebelum sesi berikutnya. <Link href={`/persetujuan/${old.id}`}>Lihat persetujuan lama</Link></p>}
      <ConsentText doc={doc} />
      <ConsentForm id={id} hash={hash} name={user.name} phone={user.phone} email={user.email} domicile={domicile} />
    </div>
  );
}
