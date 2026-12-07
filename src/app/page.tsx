import App from "@/components/App";
import { FAQ } from "@/components/Guide";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Know Your Polling Booth, NIRC of ICSI Election 2026",
      inLanguage: "en-IN",
      description: "Find your ICSI NIRC 2026 polling booth, date, timing and directions, or your remote e-voting status, with your ACS or FCS membership number.",
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <App />
    </>
  );
}
