import type { Metadata } from "next";
import { semana, tamanhos, config } from "@/data/cardapio";
import { formatarPreco } from "@/lib/utils";
import CardapioSemana from "@/components/CardapioSemana";

export const metadata: Metadata = { title: `Marmitas — ${config.nome}` };

export default function MarmitasPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <p className="text-5xl">🍱</p>
        <h1 className="mt-2 text-4xl font-extrabold">Marmitas da Semana</h1>
        <p className="mt-2 inline-block rounded-full bg-tomate text-white px-4 py-1 font-bold">
          {semana.titulo}
        </p>
        <p className="mt-3 text-cafe-claro">{semana.observacao}</p>
        <p className="text-sm text-cafe-claro">⏰ {config.horarioPedidos}</p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {tamanhos.map((t) => (
          <div key={t.id} className="rounded-2xl bg-white px-5 py-3 shadow-sm text-center">
            <p className="font-extrabold">{t.nome}</p>
            <p className="text-xs text-cafe-claro">{t.descricao}</p>
            <p className="font-extrabold text-tomate">{formatarPreco(t.preco)}</p>
          </div>
        ))}
      </div>

      <CardapioSemana />
    </div>
  );
}
