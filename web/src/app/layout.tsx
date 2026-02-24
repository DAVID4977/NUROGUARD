import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "NeuroGuard System — AI-Powered Burnout Detection",
  description:
    "Real-time ECG & EMG biosignal analysis powered by machine learning. Monitor stress, track fatigue, and receive early warnings.",
  keywords: "burnout detection, ECG, EMG, biosignals, machine learning, health monitoring, HRV",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Theme init — runs before paint to prevent flash */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){var t=localStorage.getItem('theme')||'dark';document.documentElement.setAttribute('data-theme',t);})();` }} />
        <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <script
          id="tailwind-config"
          dangerouslySetInnerHTML={{
            __html: `
              tailwind.config = {
                corePlugins: { preflight: false },
                darkMode: "class",
                theme: {
                  extend: {
                    colors: {
                      "bg-main": "#0a0e1a",
                      "card-bg": "#111827",
                      "neuro-blue": "#3b82f6",
                      "neuro-purple": "#a855f7",
                      "neuro-green": "#22c55e",
                      "neuro-yellow": "#eab308",
                      "neuro-red": "#ef4444",
                    },
                    fontFamily: {
                      "sans": ["Inter", "sans-serif"],
                      "heading": ["Space Grotesk", "sans-serif"],
                      "mono": ["JetBrains Mono", "monospace"]
                    },
                  },
                },
              }
            `,
          }}
        />
      </head>
      <body className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
