import "server-only";

// Email dan nomor HP Indonesia. Polanya sengaja sempit supaya dosis, tanggal, dan skor tidak ikut hilang.
const EMAIL = /[^\s@<>(),;:]+@[^\s@<>(),;:]+\.[a-z]{2,}/gi;
const PHONE = /(?<!\d)(?:\+?62|0)[\s.()-]{0,3}8[1-9](?:\d{7,10}|\d{0,2}(?:[\s.-]{1,3}\d{2,5}){2,4})(?!\d)/g;

/** Menyamarkan email dan nomor HP di teks klien, termasuk semua nomor yang pernah dipakainya. */
export function contactMask(phones: string[]) {
  const own = phones.map((p) => p.replace(/\D/g, "").replace(/^(62|0)/, "")).filter((d) => d.length >= 7)
    .map((d) => new RegExp(`(?<!\\d)(?:\\+?62|0)?[\\s.()-]{0,3}${[...d].join("[\\s.()-]{0,3}")}(?!\\d)`, "g"));
  return (text: string) =>
    [...own, PHONE].reduce((t, pattern) => t.replace(pattern, "[nomor disamarkan]"), text.replace(EMAIL, "[email disamarkan]"));
}
