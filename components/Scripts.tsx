"use client";
import { useEffect } from "react";

// Sıra önemli: her dosya bir öncekine bağlı.
const FILES = [
  "/js/01-data.js",
  "/js/02-utils.js",
  "/js/03-icons.js",
  "/js/04-artwork.js",
  "/js/05-lyrics.js",
  "/js/06-store.js",
  "/js/07-search.js",
  "/js/08-ui.js",
  "/js/09-router.js",
  "/js/10-public.js",
  "/js/11-song.js",
  "/js/12-boot.js"
];

export default function Scripts() {
  useEffect(() => {
    if (document.querySelector("script[data-app]")) return;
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
