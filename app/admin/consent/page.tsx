import type { Metadata } from "next";
import Link from "next/link";
import { ConsentSections } from "@/components/consent";
import { ReviewForm } from "@/components/forms-akun";
import { requireRole } from "@/lib/auth";
import { consentVersions } from "@/lib/consent";
import { jam, tanggal } from "@/lib/format";

export const metadata: Metadata = { title: "Versi informed consent" };

export default async function Page({ searchParams }: PageProps<"/admin/consent">) {
  await requireRole("admin");
  const versions = await consentVersions();
  const { terbit } = await searchParams;
  const [now] = versions;
  const empty = now.sections.filter((s) => s.body.includes("[ISI:")).length;
  return (
    <div className="page mid">
      <div className="split"><h1>Informed consent</h1><Link className="btn" href="/admin/consent/baru">Buat versi baru</Link></div>
      <p className="lead">Versi yang sudah terbit tidak bisa diubah, supaya catatan persetujuan lama tetap utuh. Satu versi memuat naskah online dan tatap muka, dan klien hanya membaca bagian yang sesuai dengan sesinya.</p>
      {terbit && <p className="notice good" role="status">Versi {now.version} sudah terbit.</p>}
      {!now.reviewed_by && (
        <section className="todo"><h2>Versi {now.version} belum disahkan</h2>
          <p>Naskah ini perlu ditinjau dan disahkan psikolog penanggung jawab sebelum dipakai untuk layanan sungguhan.{empty > 0 && ` Masih ada ${empty} bagian yang memuat [ISI: ...]. Lengkapi lewat versi baru.`}</p>
          {empty === 0 && <ReviewForm version={now.version} />}</section>
      )}
      {versions.map((v, i) => (
        <details key={v.version} className="card version" open={i === 0}>
          <summary>Versi {v.version}{i === 0 && ", berlaku sekarang"}</summary>
          <dl className="facts">
            <dt>Terbit</dt><dd>{tanggal(v.published_at)}, {jam(v.published_at)}</dd>
            <dt>Perubahan</dt><dd>{v.change_note}</dd>
            <dt>Persetujuan ulang</dt><dd>{v.requires_reconsent ? "Diminta sebelum sesi berikutnya" : "Tidak diminta"}</dd>
            <dt>Pengesahan</dt><dd>{v.reviewed_by ? `${v.reviewed_by}, dicatat ${tanggal(v.reviewed_at!)}` : "Belum disahkan"}</dd>
          </dl>
          <ConsentSections sections={v.sections} tags={v.offline} />
          {!v.offline && <p className="muted">Versi ini hanya untuk sesi online.</p>}
        </details>
      ))}
    </div>
  );
}
