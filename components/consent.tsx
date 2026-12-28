import { modeName } from "@/lib/config";
import type { ConsentDocument } from "@/lib/consent";
import type { ConsentSection } from "@/lib/consent-default";
import type { BookingItem } from "@/lib/data";
import { Icon } from "./icons";

/** Bagian [ISI: ...] yang belum dilengkapi pengelola diberi tanda, supaya tidak terbaca sebagai isi yang sudah sah. */
function Line({ text }: { text: string }) {
  return text.split(/(\[ISI:[^\]]*\])/).map((t, i) => (t.startsWith("[ISI:") ? <mark key={i}>Belum diisi pengelola: {t.slice(5, -1).trim()}</mark> : t));
}

function Body({ text }: { text: string }) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const bullets = lines.filter((l) => l.startsWith("- "));
  const before = lines.slice(0, lines.findIndex((l) => l.startsWith("- ")) + 1 ? lines.findIndex((l) => l.startsWith("- ")) : lines.length);
  const after = bullets.length ? lines.slice(before.length).filter((l) => !l.startsWith("- ")) : [];
  return (
    <>
      {before.map((l, i) => <p key={i}><Line text={l} /></p>)}
      {bullets.length > 0 && <ul>{bullets.map((l, i) => <li key={i}><Line text={l.slice(2)} /></li>)}</ul>}
      {after.map((l, i) => <p key={i}><Line text={l} /></p>)}
    </>
  );
}

/** Daftar bagian. Di halaman admin, bagian yang khusus satu cara bertemu ikut diberi keterangan. */
export const ConsentSections = ({ sections, tags }: { sections: ConsentSection[]; tags?: boolean }) => (
  <ol className="consent-doc">{sections.map((s, i) => <li key={i}><h3>{s.title}</h3>{tags && s.mode && <p className="muted">Khusus sesi {modeName(s.mode)}</p>}<Body text={s.body} /></li>)}</ol>
);

export const ReviewNotice = ({ by }: { by: string }) =>
  by ? <p className="notice good">Isi versi ini dicatat sudah ditinjau dan disahkan oleh {by}.</p>
    : <p className="notice"><strong>Naskah contoh.</strong> Isi ini belum ditinjau dan disahkan psikolog penanggung jawab, jadi belum boleh dipakai untuk layanan sungguhan.</p>;

export function ConsentText({ doc }: { doc: ConsentDocument }) {
  return (
    <>
      <ReviewNotice by={doc.reviewed_by} />
      <section className="card stack"><h2>Rincian sesi</h2>
        <dl className="facts">{doc.facts.map(([k, v]) => <div key={k} className="contents"><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
      <section className="card stack"><h2>Isi persetujuan</h2><ConsentSections sections={doc.sections} /></section>
    </>
  );
}

/** Status persetujuan untuk satu sesi. Tidak memuat identitas klien, jadi aman dipakai di sisi psikolog. */
export function ConsentStatus({ b }: { b: Pick<BookingItem, "consent"> }) {
  if (b.consent === "tidak_perlu") return null;
  return b.consent === "sudah"
    ? <span className="consent-tag ok"><Icon name="check" />Informed consent disetujui</span>
    : <span className="consent-tag"><Icon name="clock" />Informed consent belum disetujui</span>;
}
