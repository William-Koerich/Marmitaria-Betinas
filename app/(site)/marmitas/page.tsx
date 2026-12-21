import type { Metadata } from "next";
import { tamanhos, config, observacaoMarmitas } from "@/data/cardapio";
import { formatarPreco } from "@/lib/utils";
import { tituloCardapio } from "@/lib/prazo";
import { cardapioAtualSeguro } from "@/lib/cardapio-db";
import CardapioSemana from "@/components/CardapioSemana";

export const metadata: Metadata = { title: `Marmitas — ${config.nome}` };
// O cardápio vem do painel; a página também se atualiza na hora em que ele é salvo
export const revalidate = 300;

export default async function MarmitasPage() {
  const dias = await cardapioAtualSeguro();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <p className="text-5xl">🍱</p>
        <h1 className="mt-2 text-4xl font-extrabold">Marmitas da Semana</h1>
        <p className="mt-2 inline-block rounded-full bg-tomate text-white px-4 py-1 font-bold">
          {tituloCardapio(dias.map((d) => d.data))}
        </p>
        <p className="mt-3 text-cafe-claro">{observacaoMarmitas}</p>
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

      {dias.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-sm">
          <p className="text-4xl">👩‍🍳</p>
          <p className="mt-2 text-xl font-extrabold">O cardápio da próxima semana sai em breve!</p>
          <p className="mt-1 text-cafe-claro">Enquanto isso, fale com a gente no WhatsApp.</p>
        </div>
      ) : (
        <CardapioSemana dias={dias} />
      )}
    </div>
  );
}
