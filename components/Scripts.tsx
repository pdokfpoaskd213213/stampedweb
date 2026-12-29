"use client";
import { useEffect } from "react";

// Sıra önemli: her dosya bir öncekine bağlı.
const FILES = [
  "/js/01-data.js",
  "/js/02-utils.js",
  "/js/03-icons.js",
  "/js/04-artwork.js",
  "/js/05-lyrics.js",
  "/js/05b-remote.js",
  "/js/06-store.js",
  "/js/07-search.js",
  "/js/08-ui.js",
  "/js/09-router.js",
  "/js/09b-account.js",
  "/js/10-public.js",
  "/js/11-song.js",
  "/js/09c-profile.js",
  "/js/09d-admin.js",
  "/js/09e-site.js",
  "/js/09f-notes.js",
  "/js/09g-watch.js",
  "/js/09h-soundloop.js",
  "/js/12-boot.js"
];

export default function Scripts() {
  useEffect(() => {
    if (document.querySelector("script[data-app]")) return;
    // Supabase bilgileri (publishable key tarayıcıda görünmek üzere tasarlanmıştır)
    (window as unknown as { STAMPED_ENV: object }).STAMPED_ENV = {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    };
    for (const src of FILES) {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.dataset.app = "";
      document.body.appendChild(s);
    }
  }, []);
  return null;
}
