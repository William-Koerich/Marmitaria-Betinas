"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Midia } from "@/lib/galeria";

const botao = "rounded-full bg-white/15 text-white text-2xl font-bold w-12 h-12 hover:bg-white/30 transition";

export default function GaleriaEventos({ midias }: { midias: Midia[] }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const atual = aberta === null ? null : midias[aberta];

  useEffect(() => {
    if (aberta !== null && !dialogo.current?.open) dialogo.current?.showModal();
  }, [aberta]);

  const fechar = () => dialogo.current?.close();
  const mover = (passo: number) =>
    setAberta((i) => (i === null ? i : (i + passo + midias.length) % midias.length));

  return (
    <section className="mt-12">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold">Conheça nosso trabalho</h2>
        <p className="mt-2 text-cafe-claro">Fotos e vídeos de como preparamos cada evento.</p>
      </div>

      {midias.length === 0 ? (
        <div className="mt-6 rounded-3xl border-2 border-dashed border-creme-escuro bg-white p-10 text-center">
          <p className="text-4xl">📸</p>
          <p className="mt-2 font-bold text-cafe-claro">Em breve, fotos e vídeos dos nossos eventos por aqui!</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {midias.map((m, i) => (
            <button
              key={m.src}
              onClick={() => setAberta(i)}
              aria-label={`Abrir ${m.tipo === "video" ? "vídeo" : "foto"}${m.legenda ? `: ${m.legenda}` : ` ${i + 1}`}`}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-creme-escuro shadow-sm cursor-pointer"
            >
              {m.tipo === "foto" ? (
                <Image
                  src={m.src}
                  alt={m.legenda || "Foto de evento"}
                  fill
                  sizes="(min-width: 768px) 320px, 50vw"
                  className="object-cover transition group-hover:scale-105"
                />
              ) : (
                <>
                  {/* #t=0.1 faz o celular mostrar o primeiro quadro como capa */}
                  <video src={`${m.src}#t=0.1`} preload="metadata" muted playsInline className="h-full w-full object-cover" />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid place-items-center rounded-full bg-black/60 text-white text-xl w-14 h-14 pl-1">▶</span>
                  </span>
                </>
              )}
              {m.legenda && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pt-8 pb-2 text-left text-sm font-bold text-white">
                  {m.legenda}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialogo}
        aria-label="Galeria de eventos"
        onClose={() => setAberta(null)}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLVideoElement) return; // setas avançam o próprio vídeo
          if (e.key === "ArrowRight") mover(1);
          if (e.key === "ArrowLeft") mover(-1);
        }}
        className="m-0 h-dvh w-screen max-h-none max-w-none bg-black/90 p-4 backdrop:bg-black/60"
      >
        {atual && (
          <div className="flex h-full flex-col gap-3">
            <div className="flex justify-end">
              <button onClick={fechar} aria-label="Fechar" className={botao}>✕</button>
            </div>
            <div className="relative min-h-0 flex-1" onClick={(e) => e.target === e.currentTarget && fechar()}>
              {atual.tipo === "foto" ? (
                <Image key={atual.src} src={atual.src} alt={atual.legenda || "Foto de evento"} fill sizes="100vw" className="object-contain" />
              ) : (
                <video key={atual.src} src={atual.src} controls autoPlay playsInline className="h-full w-full object-contain" />
              )}
            </div>
            <div className="flex items-center justify-between gap-3 text-white">
              <button onClick={() => mover(-1)} aria-label="Anterior" className={botao}>‹</button>
              <p className="text-center font-bold">{atual.legenda}</p>
              <button onClick={() => mover(1)} aria-label="Próxima" className={botao}>›</button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
