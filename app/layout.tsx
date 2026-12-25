import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import ServiceWorkerRegistrar from "../components/pwa/ServiceWorkerRegistrar";
import "./globals.css";

const anek = Anek_Latin({
  subsets: ["latin", "latin-ext"], // latin-ext carries the ₹ sign
  variable: "--font-anek",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tijori",
  description: "Your family's cards, in one safe place.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Tijori",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#181117" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Same rules as applyPrefs() in store/prefsStore.ts, run before first paint so the theme never flashes.
const SET_THEME = `try{var t=localStorage.getItem('theme')||'auto',r=document.documentElement;r.dataset.theme=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';if(localStorage.getItem('big_text')==='1')r.dataset.big=''}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={anek.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SET_THEME }} />
      </head>
      <body>
        <ServiceWorkerRegistrar />
        {children}
      </body>
    </html>
  );
}
