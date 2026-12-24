import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Roboto_Flex } from "next/font/google";
import { site } from "@/config/site";
import { getContent } from "@/lib/cms";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const sans = Roboto_Flex({
  variable: "--font-archivo",
  subsets: ["latin", "cyrillic"],
  axes: ["wdth", "opsz"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { site: cms } = await getContent();
  const title = `${cms.brand} — видеосъёмка, видеопродакшн и постпродакшн`;
  const description = cms.description;
  return {
  metadataBase: new URL(site.url),
  title: {
    default: title,
    template: `%s — ${cms.brand}`,
  },
  description: description,
  keywords: [...site.keywords],
  applicationName: cms.brand,
  authors: [{ name: cms.videographer }],
  creator: cms.videographer,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: cms.brand,
    title,
    description: description,
    locale: "ru_RU",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${sans.variable} ${mono.variable} antialiased`}>
      <body>
        <a
          href="#main"
          className="label fixed left-4 top-4 z-[100] -translate-y-24 bg-rec px-4 py-3 text-paper transition-transform focus:translate-y-0"
        >
          Перейти к содержимому
        </a>
        <Providers>{children}</Providers>
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
