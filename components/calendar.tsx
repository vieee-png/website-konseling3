import type { ReactNode } from "react";
import type { Day } from "@/lib/data";
import { kalender } from "@/lib/format";

/** Kalender dua sampai tiga minggu. `cell` menggambar tanggal yang punya jam kosong, dan tanggal lain hanya teks redup. */
export function Calendar({ days, cell }: { days: Day[]; cell: (d: Day, day: number) => ReactNode }) {
  const { cells, title } = kalender(days.map((d) => d.date));
  return (
    <div className="calendar">
      <p className="month">{title}</p>
      <div className="weekdays" aria-hidden="true">{["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((w) => <span key={w}>{w}</span>)}</div>
      <div className="dates" role="group" aria-label="Pilih tanggal">
        {cells.map((c) => {
          const open = days.find((d) => d.date === c.date);
          return open ? cell(open, c.day) : <span key={c.date} aria-hidden="true">{c.day}</span>;
        })}
      </div>
    </div>
  );
}
