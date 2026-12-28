import type { Metadata } from "next";
import Link from "next/link";
import { PsychologistForm } from "@/components/forms";
import { requireRole } from "@/lib/auth";
import { psychologistById } from "@/lib/data";

export const metadata: Metadata = { title: "Ubah profil psikolog" };

export default async function Page({ params, searchParams }: PageProps<"/admin/psikolog/[id]">) {
  await requireRole("admin");
  const p = await psychologistById((await params).id);
  const { id, name, title, license, education, experience_years, short_bio, bio, approach, expertise, services, modes, address, price, photo, is_sample } = p;
  return (
    <div className="page mid">
      <p><Link href="/admin">Kembali ke Admin</Link></p>
      {(await searchParams).baru && <p className="notice good" role="status">{name} sudah ditambahkan. Minta psikolog masuk dan mengisi jadwal praktik supaya klien bisa memesan.</p>}
      <div className="split"><h1>Ubah profil {name}</h1><div className="row"><Link href={`/admin/psikolog/${id}/jadwal`}>Atur jadwal</Link>{p.active && <Link href={`/psikolog/${p.slug}`}>Lihat profil di website</Link>}</div></div>
      <PsychologistForm p={{ id, name, title, license, education, experience_years, short_bio, bio, approach, expertise, services, modes, address, price, photo, is_sample }} />
    </div>
  );
}
