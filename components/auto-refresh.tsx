"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Memuat ulang data halaman tiap 20 detik, tanpa menghapus isian formulir. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) router.refresh(); }, 20_000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
