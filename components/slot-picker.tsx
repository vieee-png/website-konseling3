"use client";

import { useId, useState } from "react";
import type { Day } from "@/lib/data";
import { jam, rupiah, tanggal } from "@/lib/format";
import { Calendar } from "./calendar";

/** Pilih tanggal, lalu jam. Jam semua tanggal tetap ada di formulir, hanya tanggal terpilih yang terlihat. */
export function SlotFields({ days, value, onPick, start = "" }: { days: Day[]; value: string; onPick: (slot: string) => void; start?: string }) {
  const [picked, setDay] = useState(start);
  // Tanggal terpilih bisa hilang dari daftar setelah jam terakhirnya dipesan.
  const day = days.some((d) => d.date === picked) ? picked : days[0].date;
  return (
    <div className="slot-fields">
      <Calendar days={days} cell={(d, n) => (
        <button key={d.date} type="button" aria-pressed={d.date === day} aria-label={`${tanggal(d.slots[0])}, ${d.slots.length} jam kosong`} onClick={() => setDay(d.date)}>
          {n}{d.slots.includes(value) && <i />}
        </button>
      )} />
      <div className="times">
        {days.map((d) => (
          <fieldset key={d.date} hidden={d.date !== day}>
            <legend>{tanggal(d.slots[0])}<small>Jam mulai dalam WIB</small></legend>
            <div className="hours">
              {d.slots.map((s) => (
                <label key={s} className="hour"><input type="radio" name="slot" value={s} checked={value === s} onChange={() => onPick(s)} /><span>{jam(s).replace(" WIB", "")}</span></label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </div>
  );
}

type Props = { slug: string; days: Day[]; price: number; layanan?: string; mode?: string; start?: string };

/** Membawa jam terpilih ke halaman pemesanan lewat alamat, jadi pilihannya tidak hilang saat pengguna perlu mendaftar. */
export function SlotPicker({ slug, days, price, layanan, mode, start }: Props) {
  const [slot, setSlot] = useState("");
  const [warn, setWarn] = useState(false);
  const id = useId();
  return (
    <form action={`/booking/${slug}`} className="picker" onSubmit={(e) => { if (!slot) { e.preventDefault(); setWarn(true); } }}>
      <SlotFields days={days} value={slot} start={start} onPick={(s) => { setSlot(s); setWarn(false); }} />
      {layanan && <input type="hidden" name="layanan" value={layanan} />}
      {mode && <input type="hidden" name="mode" value={mode} />}
      <div className="picked">
        <p role="status" id={id} className={warn ? "field-error" : undefined}>
          {slot ? <><span className="muted">Pilihan Anda</span><strong>{tanggal(slot)}, {jam(slot)}</strong></> : warn ? "Pilih satu jam dulu untuk melanjutkan." : "Belum ada jam yang dipilih."}
        </p>
        <button className="btn accent" aria-describedby={id}>Lanjut memesan, {rupiah(price)}</button>
      </div>
    </form>
  );
}
