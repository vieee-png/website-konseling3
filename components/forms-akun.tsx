"use client";

import Link from "next/link";
import { useState } from "react";
import * as actions from "@/lib/actions";
import { MIN_CONSENT_AGE, SHORT_BIO_MAX } from "@/lib/config";
import type { ConsentSection } from "@/lib/consent-default";
import type { Psychologist } from "@/lib/data";
import type { Settings } from "@/lib/settings";
import { Area, Field, FieldError, Form, Notice, Submit, useForm } from "./forms";
import { PhotoField } from "./photo-field";

const PHONE = /^\+?[\d\s-]{9,18}$/;

function checkConsent(f: FormData) {
  const e: Record<string, string> = {};
  const v = (k: string) => String(f.get(k) ?? "").trim();
  const age = Number(v("age"));
  if (v("full_name").length < 2) e.full_name = "Isi nama lengkap Anda.";
  if (!Number.isInteger(age) || age < 1 || age > 120) e.age = "Isi usia dengan angka.";
  else if (age < MIN_CONSENT_AGE) e.age = `Klien di bawah ${MIN_CONSENT_AGE} tahun memerlukan persetujuan orang tua atau wali. Hubungi pengelola lewat halaman Bantuan.`;
  if (!PHONE.test(v("whatsapp"))) e.whatsapp = "Nomor WhatsApp belum benar. Contoh: 081234567890.";
  if (v("domicile").length < 2) e.domicile = "Isi kota atau kabupaten tempat tinggal Anda.";
  if (!f.get("agree")) e.agree = "Centang pernyataan ini bila Anda setuju.";
  return e;
}

export function ConsentForm(p: { id: string; hash: string; name: string; phone: string; email: string; domicile: string }) {
  const form = useForm(actions.agreeConsent);
  return (
    <Form use={form} className="card stack" check={checkConsent}>
      <input type="hidden" name="id" value={p.id} />
      <input type="hidden" name="hash" value={p.hash} />
      <h2>Identitas Anda</h2>
      <p className="muted">Data ini hanya untuk catatan persetujuan. Psikolog melihat nama akun Anda, bukan isian formulir ini.</p>
      <div className="two">
        <Field label="Nama lengkap" name="full_name" autoComplete="name" defaultValue={p.name} maxLength={100} />
        <Field label="Usia" name="age" type="number" inputMode="numeric" min={1} max={120} />
        <Field label="Nomor WhatsApp" name="whatsapp" type="tel" autoComplete="tel" defaultValue={p.phone} />
        <Field label="Domisili" name="domicile" autoComplete="address-level2" defaultValue={p.domicile} maxLength={100} hint="Cukup kota atau kabupaten." />
      </div>
      <p>Email akun: <strong>{p.email}</strong></p>
      <div>
        <label className="check">
          <input type="checkbox" name="agree" aria-describedby="agree-error" />
          <span>Saya sudah membaca dan memahami isi persetujuan ini, sudah punya kesempatan bertanya, dan menyetujuinya secara sukarela.</span>
        </label>
        <FieldError name="agree" />
      </div>
      <Notice state={form[0]} />
      <div><Submit className="btn accent">Saya telah membaca dan menyetujui</Submit></div>
    </Form>
  );
}

export function ClientProfileForm({ p }: { p: { name: string; email: string; phone: string; domicile: string } }) {
  const form = useForm(actions.updateAccount);
  return (
    <Form use={form} className="card stack">
      <h2>Data diri</h2>
      <Field label="Nama" name="name" autoComplete="name" defaultValue={p.name} required minLength={2} maxLength={100} />
      <Field label="Nomor WhatsApp" name="phone" type="tel" autoComplete="tel" defaultValue={p.phone} required />
      <Field label="Domisili (opsional)" name="domicile" autoComplete="address-level2" defaultValue={p.domicile} maxLength={100} hint="Cukup kota atau kabupaten. Dipakai untuk mengisi formulir persetujuan." />
      <p className="muted">Email untuk masuk: {p.email}. Hubungi pengelola bila perlu diganti.</p>
      <div><Submit>Simpan data diri</Submit></div>
    </Form>
  );
}

export function OwnProfileForm({ p }: { p: Pick<Psychologist, "name" | "photo" | "short_bio" | "bio" | "approach" | "expertise"> }) {
  const form = useForm(actions.updateOwnProfile);
  return (
    <Form use={form} className="card stack">
      <h2>Profil profesional</h2>
      <PhotoField key={p.photo ?? "kosong"} name={p.name} current={p.photo} />
      <Field label="Deskripsi singkat" name="short_bio" defaultValue={p.short_bio} maxLength={SHORT_BIO_MAX} hint={`Satu kalimat untuk kartu di daftar psikolog, maksimal ${SHORT_BIO_MAX} karakter.`} />
      <Area label="Tentang Anda" name="bio" rows={5} defaultValue={p.bio} maxLength={2000} hint="Tampil di halaman profil." />
      <Field label="Kompetensi" name="expertise" defaultValue={p.expertise.join(", ")} hint="Pisahkan dengan koma. Contoh: Kecemasan, Duka." />
      <Field label="Pendekatan" name="approach" defaultValue={p.approach} maxLength={500} />
      <div><Submit>Simpan profil</Submit></div>
    </Form>
  );
}

export function PasswordForm() {
  const form = useForm(actions.changePassword);
  return (
    <Form use={form} className="card stack">
      <h2>Ganti kata sandi</h2>
      <Field label="Kata sandi sekarang" name="current" type="password" autoComplete="current-password" required />
      <Field label="Kata sandi baru" name="password" type="password" autoComplete="new-password" required minLength={8} hint="Minimal 8 karakter. Perangkat lain akan keluar dari akun ini." />
      <div><Submit>Ganti kata sandi</Submit></div>
    </Form>
  );
}

// ---------- Admin ----------

export function SettingsForm({ s }: { s: Settings }) {
  const form = useForm(actions.saveSettings);
  return (
    <Form use={form} className="card stack">
      <Field label="Email kontak" name="email" type="email" defaultValue={s.email} required hint="Tampil di bagian bawah website dan halaman Bantuan." />
      <Field label="Nomor kontak (opsional)" name="phone" type="tel" defaultValue={s.phone} />
      <Field label="Jam layanan pengelola (opsional)" name="hours" defaultValue={s.hours} maxLength={100} />
      <Field label="Psikolog penanggung jawab (opsional)" name="responsible" defaultValue={s.responsible} maxLength={150} hint="Nama dan nomor izin praktik. Bila kosong, halaman Syarat layanan menandainya sebagai belum diisi." />
      <Field label="Batas ubah atau batal (jam sebelum sesi)" name="change_hours" type="number" min={0} max={168} defaultValue={s.change_hours} required hint="Berlaku juga untuk sesi yang sudah dipesan." />
      <div><Submit>Simpan konfigurasi</Submit></div>
    </Form>
  );
}

export function ConsentVersionForm({ sections }: { sections: ConsentSection[] }) {
  const form = useForm(actions.publishConsent);
  const [rows, setRows] = useState(() => sections.map((s, i) => ({ ...s, key: i })));
  return (
    <Form use={form}>
      {rows.map((s, i) => (
        <fieldset key={s.key} className="card stack"><legend>Bagian {i + 1}</legend>
          <Field label="Judul" name="title" defaultValue={s.title} required maxLength={150} />
          <label className="field"><span>Dipakai untuk</span>
            <select name="mode" defaultValue={s.mode ?? ""}><option value="">Online dan tatap muka</option><option value="online">Online saja</option><option value="offline">Tatap muka saja</option></select></label>
          <Area label="Isi" name="body" defaultValue={s.body} rows={6} required maxLength={5000} />
          {rows.length > 1 && <div><button type="button" className="btn ghost small" onClick={() => setRows(rows.filter((r) => r.key !== s.key))} aria-label={`Hapus bagian ${i + 1}, ${s.title}`}>Hapus bagian ini</button></div>}
        </fieldset>
      ))}
      <div><button type="button" className="btn ghost" onClick={() => setRows([...rows, { title: "", body: "", key: Math.max(...rows.map((r) => r.key)) + 1 }])}>Tambah bagian</button></div>
      <section className="card stack">
        <h2>Terbitkan</h2>
        <Field label="Apa yang berubah?" name="change_note" required maxLength={300} />
        <Field label="Ditinjau dan disahkan oleh (opsional)" name="reviewed_by" maxLength={150} hint="Nama dan nomor izin psikolog penanggung jawab. Isi hanya bila ia benar-benar sudah meninjau naskah ini. Bila kosong, versi ini tampil sebagai naskah contoh." />
        <label className="check"><input type="checkbox" name="requires_reconsent" defaultChecked />
          <span>Minta persetujuan ulang sebelum sesi berikutnya. Lepas centang hanya untuk perbaikan kecil yang tidak mengubah makna.</span></label>
        <div><Submit>Terbitkan versi baru</Submit></div>
      </section>
    </Form>
  );
}

export function ReviewForm({ version }: { version: number }) {
  const form = useForm(actions.reviewConsent);
  return (
    <Form use={form}>
      <input type="hidden" name="version" value={version} />
      <Field label="Nama dan nomor izin psikolog yang mengesahkan" name="reviewed_by" required maxLength={150} />
      <div><Submit className="btn ghost">Catat pengesahan versi {version}</Submit></div>
    </Form>
  );
}

export type Account = { id: string; name: string; email: string; role: string; client_code: string; active: boolean; self: boolean };

/** Pencarian berjalan di browser, jadi nama dan email tidak pernah masuk ke alamat halaman. */
export function AccountList({ accounts }: { accounts: Account[] }) {
  const [find, setFind] = useState("");
  const shown = accounts.filter((a) => `${a.name} ${a.email} ${a.role} ${a.client_code}`.toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <div className="stack">
      <label className="field"><span>Cari nama, email, peran, atau kode klien</span><input type="search" value={find} onChange={(e) => setFind(e.target.value)} autoComplete="off" /></label>
      <p className="muted" role="status">{shown.length} akun</p>
      <ul className="bookings">{shown.map((a) => (
        <li key={a.id} className="booking plain-row">
          <div><strong>{a.name}</strong><p>{a.email}</p><p className="muted">{a.role === "klien" ? `Klien ${a.client_code}` : a.role === "psikolog" ? "Psikolog" : "Admin"}. {a.active ? "Aktif" : "Dinonaktifkan"}.</p></div>
          {a.self ? <p className="muted">Akun Anda</p> : (
            <form className="booking-side" action={actions.setAccountActive}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="active" value={a.active ? "0" : "1"} />
              <button className="btn ghost small" aria-label={`${a.active ? "Nonaktifkan" : "Aktifkan"} akun ${a.name}`}>{a.active ? "Nonaktifkan" : "Aktifkan"}</button></form>
          )}
        </li>
      ))}</ul>
    </div>
  );
}

const checkDelete = (f: FormData): Record<string, string> => (f.get("sure") ? {} : { sure: "Centang pernyataan ini untuk menghapus." });

export function DeletePsychologistForm({ id }: { id: string }) {
  const form = useForm(actions.deletePsychologist);
  return (
    <Form use={form} className="card stack" check={checkDelete}>
      <input type="hidden" name="id" value={id} />
      <div>
        <label className="check"><input type="checkbox" name="sure" aria-describedby="sure-error" /><span>Saya mengerti bahwa penghapusan ini tidak bisa dibatalkan.</span></label>
        <FieldError name="sure" />
      </div>
      <Notice state={form[0]} />
      <div className="row"><Submit className="btn danger">Hapus psikolog</Submit><Link className="btn ghost" href="/admin#psikolog">Batal</Link></div>
    </Form>
  );
}
