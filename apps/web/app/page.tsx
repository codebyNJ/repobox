import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Nav } from "@/components/sections/Nav";
import { OpenSource } from "@/components/sections/OpenSource";
import { Privacy } from "@/components/sections/Privacy";
import { jsonLd } from "@/lib/content";

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD built from our own content
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Nav />
      <Hero />
      <main>
        <HowItWorks />
        <Privacy />
        <OpenSource />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
