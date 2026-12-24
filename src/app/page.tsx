import { site as config } from "@/config/site";
import { getContent } from "@/lib/cms";
import { ContentProvider } from "@/components/providers/ContentProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Works } from "@/components/sections/Works";
import { Services } from "@/components/sections/Services";
import { About } from "@/components/sections/About";
import { BehindTheFrame } from "@/components/sections/BehindTheFrame";
import { Contact } from "@/components/sections/Contact";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { Marquee } from "@/components/ui/primitives";

function buildJsonLd({ site, services }: Awaited<ReturnType<typeof getContent>>) {
  return {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.brand,
  url: config.url,
  description: site.description,
  founder: { "@type": "Person", name: site.videographer, jobTitle: site.role },
  sameAs: [`https://instagram.com/${site.contact.instagram}`],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Video production services",
    itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.description } })),
  },
  };
}

export default async function Home() {
  const content = await getContent();
  const jsonLd = buildJsonLd(content);
  return (
    <ContentProvider value={content}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ScrollProgress />
      <Header />
      <main id="main">
        <Hero />
        <Marquee
          items={content.site.marquee}
          className="border-y border-white/[0.06] py-6 text-paper/90 md:py-8"
        />
        <Works />
        <Services />
        <About />
        <BehindTheFrame />
        <Contact />
      </main>
      <Footer />
    </ContentProvider>
  );
}
