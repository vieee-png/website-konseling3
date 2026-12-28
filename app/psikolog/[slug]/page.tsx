import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { ServiceArt } from "@/components/service-art";
import { SlotPicker } from "@/components/slot-picker";
import { Avatar, Chips, License, modeList, Rating } from "@/components/ui";
import { SERVICES, SESSION_MINUTES } from "@/lib/config";
import { openSlots, psychologistBySlug } from "@/lib/data";
import { rupiah } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/psikolog/[slug]">): Promise<Metadata> {
  return { title: (await psychologistBySlug((await params).slug)).name };
}

export default async function Page({ params, searchParams }: PageProps<"/psikolog/[slug]">) {
  const p = await psychologistBySlug((await params).slug);
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);
  const days = await openSlots(p.id);
  return (
    <div className="page">
      <p><Link href="/psikolog">Semua psikolog</Link></p>
      <div className="card booker">
        <header className="booker-who">
          <Avatar name={p.name} photo={p.photo} size="big" />
          <div><h1>{p.name}</h1>{p.title && <p>{p.title}</p>}<Rating p={p} /></div>
          <License p={p} />
          {(p.short_bio || p.bio) && <p className="about-box"><span className="clamp">{p.short_bio || p.bio}</span></p>}
          <ul className="meta">
            <li><Icon name="work" />{p.experience_years} tahun pengalaman</li>
            <li><Icon name="clock" />{SESSION_MINUTES} menit per sesi</li>
            <li><Icon name={p.modes.includes("online") ? "video" : "pin"} />{modeList(p.modes)}</li>
            {p.modes.includes("offline") && p.address && <li><Icon name="pin" />{p.address}</li>}
          </ul>
          <p className="price"><strong>{rupiah(p.price)}</strong><span className="muted"> per sesi</span></p>
        </header>
        <section aria-labelledby="jadwal" className="booker-slots">
          <h2 id="jadwal">Pilih jadwal</h2>
          {days.length ? <SlotPicker slug={p.slug} days={days} price={p.price} layanan={pick("layanan")} mode={pick("mode")} start={pick("tanggal")} />
            : <p className="notice">Belum ada jam kosong untuk 14 hari ke depan. <Link href="/psikolog">Lihat psikolog lain</Link></p>}
        </section>
      </div>

      <div className="about">
        {p.bio && <section className="card wide"><h2>Tentang {p.name}</h2><p className="pre">{p.bio}</p></section>}
        {p.expertise.length > 0 && <section className="card"><span className="badge"><Icon name="check" /></span><h2>Kompetensi</h2><Chips items={p.expertise} /></section>}
        {p.education.length > 0 && <section className="card"><span className="badge"><Icon name="work" /></span><h2>Pendidikan</h2><ul className="plain">{p.education.map((e) => <li key={e}>{e}</li>)}</ul></section>}
        {p.approach && <section className="card"><span className="badge"><Icon name="chat" /></span><h2>Pendekatan</h2><p>{p.approach}</p></section>}
        <section className="wide"><h2>Layanan dari {p.name}</h2>
          <ul className="mini-services">{SERVICES.filter((s) => p.services.includes(s.id)).map((s) => <li key={s.id}><ServiceArt id={s.id} /><div><strong>{s.name}</strong><p className="muted">{s.desc}</p></div></li>)}</ul></section>
      </div>
    </div>
  );
}
