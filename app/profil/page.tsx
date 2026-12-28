import type { Metadata } from "next";
import Link from "next/link";
import { ClientProfileForm, OwnProfileForm, PasswordForm } from "@/components/forms-akun";
import { requireUser } from "@/lib/auth";
import { accountDomicile, ownClientCode, psychologistByUser } from "@/lib/data";

export const metadata: Metadata = { title: "Profil" };

export default async function Page() {
  const user = await requireUser("/profil");
  const psy = user.role === "psikolog" ? await psychologistByUser(user.id) : null;
  const client = user.role === "klien" ? await Promise.all([accountDomicile(user), ownClientCode(user)]) : null;
  return (
    <div className="page mid">
      <h1>Profil</h1>
      {client && <>
        <p className="lead">Psikolog mengenal Anda sebagai Klien {client[1]}. Data di halaman ini tidak ditampilkan kepadanya.</p>
        <ClientProfileForm p={{ name: user.name, email: user.email, phone: user.phone, domicile: client[0] }} /></>}
      {psy && <>
        <section className="card stack"><h2>Identitas profesional</h2>
          <dl className="facts">
            <dt>Nama asli</dt><dd>{psy.name}</dd>
            <dt>Gelar</dt><dd>{psy.title || "Belum diisi admin"}</dd>
            <dt>Izin praktik</dt><dd>{psy.license || (psy.is_sample ? "Profil contoh" : "Belum diisi admin")}</dd>
            <dt>Pendidikan</dt><dd>{psy.education.join(", ") || "Belum diisi admin"}</dd>
          </dl>
          <p className="muted">Bagian ini diperiksa dan diubah admin. {psy.active && <Link href={`/psikolog/${psy.slug}`}>Lihat profil publik</Link>}</p></section>
        <OwnProfileForm p={{ name: psy.name, photo: psy.photo, short_bio: psy.short_bio, bio: psy.bio, approach: psy.approach, expertise: psy.expertise }} /></>}
      <PasswordForm />
    </div>
  );
}
