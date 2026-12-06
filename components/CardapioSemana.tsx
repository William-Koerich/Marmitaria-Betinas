"use client";

import { useState } from "react";
import { cardapioSemana, tamanhos } from "@/data/cardapio";
import { disponiveis, formatarPreco } from "@/lib/utils";
import { useCarrinho } from "./CarrinhoContext";
import Quantidade from "./Quantidade";

type Prato = { nome: string; descricao?: string; disponivel?: boolean };

function CartaoPrato({ dia, data, prato, indice }: { dia: string; data: string; prato: Prato; indice: number }) {
  const { adicionar, setAberto } = useCarrinho();
  const [tamanho, setTamanho] = useState(tamanhos[1]?.id ?? tamanhos[0].id);
  const [qtd, setQtd] = useState(1);
  const [ok, setOk] = useState(false);

  const t = tamanhos.find((x) => x.id === tamanho)!;

  function add() {
    adicionar(
      {
        chave: `marmita-${dia}-${indice}-${t.id}`,
        tipo: "marmita",
        nome: prato.nome,
        detalhe: `${dia} (${data}) • ${t.nome} ${t.descricao}`,
        preco: t.preco,
      },
      qtd
    );
    setOk(true);
    setQtd(1);
    setTimeout(() => setOk(false), 1800);
  }

  return (
    <div className="rounded-2xl bg-creme p-4">
      <p className="font-extrabold text-lg leading-tight">{prato.nome}</p>
      {prato.descricao && <p className="text-sm text-cafe-claro mt-1">{prato.descricao}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {tamanhos.map((tm) => (
          <button
            key={tm.id}
            onClick={() => setTamanho(tm.id)}
            className={`rounded-full px-3 py-1 text-sm font-bold border-2 transition ${
              tamanho === tm.id ? "border-tomate bg-tomate text-white" : "border-creme-escuro bg-white"
            }`}
          >
            {tm.nome}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
        <Quantidade valor={qtd} onChange={setQtd} min={1} />
        <button
          onClick={add}
          className={`rounded-full px-5 py-2.5 font-extrabold transition ${
            ok ? "bg-oliva text-white" : "bg-tomate text-white hover:bg-tomate-escuro"
          }`}
        >
          {ok ? "✓ Adicionado" : `Adicionar • ${formatarPreco(t.preco * qtd)}`}
        </button>
      </div>
      {ok && (
        <button onClick={() => setAberto(true)} className="mt-2 text-sm font-bold text-tomate underline">
          Ver meu pedido
        </button>
      )}
    </div>
  );
}

export default function CardapioSemana() {
  return (
    <div className="mt-10 grid gap-5 md:grid-cols-2">
      {cardapioSemana.map((d) => {
        const pratos = disponiveis(d.pratos as Prato[]);
        if (pratos.length === 0) return null;
        return (
          <section key={d.dia} className="rounded-3xl bg-white p-5 shadow-sm">
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-2xl font-extrabold">{d.dia}</h2>
              <span className="text-sm font-bold text-cafe-claro">{d.data}</span>
            </div>
            <div className="space-y-3">
              {pratos.map((p, i) => (
                <CartaoPrato key={p.nome} dia={d.dia} data={d.data} prato={p} indice={i} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
