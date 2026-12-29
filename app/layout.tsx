import type { Metadata, Viewport } from "next";
import "../styles/globals.css";

const FALLBACK = {
  title: "stamped — sözler, anlamlar ve arkasındaki hikâyeler",
  description: "stamped, şarkı sözlerinin ve onları okumanın pek çok yolunun bağımsız arşividir.",
};

/* Panelde kaydedilen meta bilgileri sunucuda okunur; dakikada bir tazelenir. */
export async function generateMetadata(): Promise<Metadata> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let st: Record<string, string> = {};
  if (url && key) {
    try {
      const res = await fetch(`${url}/rest/v1/site_content?key=eq.settings&select=value`, { headers: { apikey: key }, next: { revalidate: 60 } });
      if (res.ok) st = (await res.json())[0]?.value ?? {};
    } catch {}
  }
  const title = st.seoTitle || FALLBACK.title;
  const description = st.seoDescription || FALLBACK.description;
  const images = st.ogImage ? [st.ogImage] : undefined;
  return {
    title,
    description,
    icons: st.favicon ? { icon: st.favicon } : undefined,
    openGraph: { title, description, images, type: "website" },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400..900;1,400..700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
