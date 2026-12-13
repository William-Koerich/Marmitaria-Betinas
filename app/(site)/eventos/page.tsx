import type { Metadata } from "next";
import { servicosEventos, config } from "@/data/cardapio";
import { formatarPreco } from "@/lib/utils";
import { listarGaleria } from "@/lib/galeria";
import GaleriaEventos from "@/components/GaleriaEventos";
import FormEvento from "@/components/FormEvento";

export const metadata: Metadata = { title: `Eventos e Buffet — ${config.nome}` };

export default function EventosPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <p className="text-5xl">🎉</p>
        <h1 className="mt-2 text-4xl font-extrabold">Buffet para Eventos</h1>
        <p className="mt-3 text-cafe-claro max-w-xl mx-auto">
          Do aniversário ao casamento, cuidamos da comida para você aproveitar a festa.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {servicosEventos.map((s) => (
          <div key={s.nome} className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-extrabold">{s.nome}</h2>
            <p className="mt-2 text-cafe-claro">{s.descricao}</p>
            <p className="mt-3 font-extrabold text-tomate">
              {s.aPartirDe > 0 ? `A partir de ${formatarPreco(s.aPartirDe)} por pessoa` : "Sob consulta"}
            </p>
          </div>
        ))}
      </div>

      <GaleriaEventos midias={listarGaleria()} />

      <FormEvento />
    </div>
  );
}
