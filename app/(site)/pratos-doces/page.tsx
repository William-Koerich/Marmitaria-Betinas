import type { Metadata } from "next";
import { categoriasPratos, config } from "@/data/cardapio";
import { disponiveis } from "@/lib/utils";
import CartaoProduto, { type Produto } from "@/components/CartaoProduto";

export const metadata: Metadata = { title: `Pratos & Doces — ${config.nome}` };

export default function PratosDocesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <p className="text-5xl">🍰</p>
        <h1 className="mt-2 text-4xl font-extrabold">Pratos Salgados & Doces</h1>
        <p className="mt-3 text-cafe-claro">
          Encomendas para festas e ocasiões especiais. Faça seu pedido com antecedência!
        </p>
      </div>

      {/* Atalhos para as categorias */}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {categoriasPratos.map((c) => (
          <a
            key={c.nome}
            href={`#${c.nome}`}
            className="rounded-full bg-white px-4 py-2 font-bold shadow-sm hover:bg-creme-escuro"
          >
            {c.emoji} {c.nome}
          </a>
        ))}
      </div>

      <div className="mt-10 space-y-12">
        {categoriasPratos.map((c) => {
          const itens = disponiveis(c.itens as Produto[]);
          if (itens.length === 0) return null;
          return (
            <section key={c.nome} id={c.nome} className="scroll-mt-32">
              <h2 className="text-3xl font-extrabold mb-4">
                {c.emoji} {c.nome}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {itens.map((p) => (
                  <CartaoProduto key={p.id} produto={p} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
