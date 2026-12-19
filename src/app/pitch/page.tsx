import type { Metadata } from "next";
import { PitchGallery } from "@/components/pitch-gallery";
import { PitchGalleryLeve } from "@/components/lite/pitch-gallery-leve";
import { JsonLd } from "@/components/json-ld";
import { absoluto } from "@/lib/seo";
import { estaEmModoLeve } from "@/lib/modo";

export const metadata: Metadata = {
  title: "Pitch — O Brasil Transparente",
  description:
    "Apresentação do Brasil Transparente em 10 slides: o problema da informação política fragmentada, a proposta de monitoramento neutro e as fontes de verificação.",
  alternates: { canonical: "/pitch" },
};

export default async function PitchPage() {
  const leve = await estaEmModoLeve();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: "Pitch do Brasil Transparente",
          url: absoluto("/pitch"),
          description:
            "Apresentação em 10 slides com narração do projeto Brasil Transparente.",
          about: "monitoramento político neutro e verificável",
        }}
      />
      {leve ? <PitchGalleryLeve /> : <PitchGallery />}
    </>
  );
}