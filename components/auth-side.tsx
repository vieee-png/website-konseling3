import { SERVICES } from "@/lib/config";
import { ServiceArt } from "./service-art";

/** Gambaran jenis konseling di samping formulir masuk dan daftar. */
export const AuthSide = () => (
  <aside className="auth-side" aria-label="Layanan konseling">
    <h2>Ruang untuk berbagai cerita</h2>
    <ul>{SERVICES.map((s) => <li key={s.id}><ServiceArt id={s.id} /><strong>{s.name}</strong></li>)}</ul>
  </aside>
);
