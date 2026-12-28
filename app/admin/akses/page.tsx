import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { jam, tanggalPendek } from "@/lib/format";
import { LOG_ACTIONS, recentLogs } from "@/lib/log";

export const metadata: Metadata = { title: "Catatan akses" };

export default async function Page() {
  await requireRole("admin");
  const logs = await recentLogs();
  return (
    <div className="page mid">
      <h1>Catatan akses</h1>
      <p className="lead">Siapa membuka atau mengubah data penting. Isi konseling tidak ikut dicatat. Menampilkan 200 terbaru.</p>
      {logs.length ? (
        <div className="card table-wrap" tabIndex={0} role="region" aria-label="Tabel catatan akses">
          <table><thead><tr><th scope="col">Waktu</th><th scope="col">Pelaku</th><th scope="col">Tindakan</th><th scope="col">Data</th></tr></thead>
            <tbody>{logs.map((l) => <tr key={l.id}><td>{tanggalPendek(l.at)}, {jam(l.at)}</td><td>{l.name}</td><td>{LOG_ACTIONS[l.action] ?? l.action}</td><td>{l.detail}</td></tr>)}</tbody></table>
        </div>
      ) : <p className="muted">Belum ada catatan.</p>}
    </div>
  );
}
