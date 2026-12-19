import Image from "next/image";
import {
  PITCH_CAPTIONS,
  PITCH_FALAS,
  PITCH_SLIDES,
} from "@/lib/pitch";

/**
 * Pitch na versão leve: todos os slides e narrações já vêm no HTML,
 * os áudios ficam em blocos <details> nativos e a galeria não usa JS.
 */
export function PitchGalleryLeve() {
  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-primary dark:bg-neutral-night">
        <div className="container-page relative py-16 sm:py-20">
          <span className="chip bg-white/15 text-white">
            Apresentação do projeto
          </span>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            O pitch do Brasil Transparente
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/75 sm:text-lg">
            Dez slides e um roteiro de pouco mais de dois minutos — a proposta,
            o problema e a visão de um monitoramento político neutro, autônomo e
            verificável.
          </p>
        </div>
      </section>

      <main className="container-page py-12">
        <section className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-primary dark:text-primary-light">
              Vídeo do pitch
            </h2>
            <a
              href="/pitch/brasil-transparente-pitch.mp4"
              download
              className="chip bg-accent/10 text-accent dark:bg-accent/20 dark:text-accent-light"
            >
              Baixar vídeo (.mp4)
            </a>
          </div>
          <div className="card mt-4 overflow-hidden">
            <video
              controls
              preload="metadata"
              poster={PITCH_SLIDES[0]}
              className="aspect-video w-full bg-black"
            >
              <source
                src="/pitch/brasil-transparente-pitch.mp4"
                type="video/mp4"
              />
              Seu navegador não suporta a reprodução de vídeo.
            </video>
            <p className="border-t border-neutral-dark/10 p-4 text-sm text-neutral-dark/70 dark:border-white/10 dark:text-neutral-300">
              Pitch de ~3 minutos: 10 slides com narração em voz IA (PT-BR).
              Abaixo, os slides individuais, cada narração e o roteiro completo.
            </p>
          </div>
        </section>

        <section aria-label="Slides do pitch" className="space-y-6">
          <h2 className="font-display text-2xl font-semibold text-primary dark:text-primary-light">
            Slides
          </h2>
          {PITCH_SLIDES.map((src, i) => (
            <figure key={src} className="card overflow-hidden">
              <Image
                src={src}
                alt={`Slide ${i + 1} — ${PITCH_CAPTIONS[i]}`}
                width={1280}
                height={720}
                priority={i === 0}
                loading={i === 0 ? undefined : "lazy"}
                className="h-auto w-full"
                sizes="(max-width: 768px) 100vw, 1152px"
              />
              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-dark/10 p-4 text-sm dark:border-white/10">
                <span>
                  <span className="font-semibold text-primary dark:text-primary-light">
                    {i + 1}. {PITCH_CAPTIONS[i]}
                  </span>
                  <span className="ml-2 text-neutral-dark/50 dark:text-neutral-500">
                    {i + 1} / {PITCH_SLIDES.length}
                  </span>
                </span>
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="chip bg-neutral-dark/10 text-neutral-dark/70 dark:bg-white/10 dark:text-neutral-300"
                >
                  Abrir slide
                </a>
              </figcaption>
            </figure>
          ))}
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-primary dark:text-primary-light">
              Roteiro da narração
            </h2>
            <a
              href="/pitch/roteiro.md"
              download
              className="chip bg-accent/10 text-accent dark:bg-accent/20 dark:text-accent-light"
            >
              Baixar roteiro (.md)
            </a>
          </div>
          <div className="card mt-4 space-y-5 p-6 sm:p-8">
            <p className="text-sm leading-relaxed text-neutral-dark/70 dark:text-neutral-300">
              Narração de ~2 minutos e meio (≈380 palavras, 10 slides). Voz IA
              PT-BR sugerida: concisa e neutra, com pausa entre slides.
            </p>
            {PITCH_FALAS.map((fala, i) => (
              <details key={PITCH_CAPTIONS[i]} open={i === 0} className="group">
                <summary className="cursor-pointer select-none font-semibold text-primary dark:text-primary-light">
                  <span className="mr-2 text-neutral-dark/40 dark:text-neutral-500">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {PITCH_CAPTIONS[i]}
                </summary>
                <div className="mt-2 pl-8">
                  <audio
                    controls
                    preload="none"
                    src={`/pitch/audio/fala-${String(i + 1).padStart(2, "0")}.mp3`}
                    className="w-full max-w-md dark:[color-scheme:dark]"
                  >
                    Seu navegador não suporta o player de áudio.
                  </audio>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-dark/70 dark:text-neutral-300">
                    {fala}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
