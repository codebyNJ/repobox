import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { Footer, Pricing, Privacy } from "@/components/Sections";
import { jsonLd } from "@/lib/content";

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD built from our own content
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <main>
        <HowItWorks />
        <Privacy />
        <Pricing />
      </main>
      <Footer />
    </>
  );
}
