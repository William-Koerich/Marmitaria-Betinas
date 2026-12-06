"use client";

import { useState } from "react";
import { useCarrinho } from "./CarrinhoContext";
import Quantidade from "./Quantidade";
import { formatarPreco } from "@/lib/utils";

export type Produto = {
  id: string;
  nome: string;
  descricao?: string;
  preco: number;
  unidade: string;
  minimo?: number;
  disponivel?: boolean;
};

export default function CartaoProduto({ produto }: { produto: Produto }) {
  const { adicionar, itens, setAberto } = useCarrinho();
  const minimo = produto.minimo ?? 1;
  const [qtd, setQtd] = useState(minimo);
  const [ok, setOk] = useState(false);

  const chave = `prato-${produto.id}`;
  const noCarrinho = itens.find((i) => i.chave === chave)?.quantidade ?? 0;

  function add() {
    adicionar(
      { chave, tipo: "prato", nome: produto.nome, detalhe: produto.unidade, preco: produto.preco },
      qtd
    );
    setOk(true);
    setQtd(minimo);
    setTimeout(() => setOk(false), 1800);
  }

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm flex flex-col">
      <p className="font-extrabold text-lg leading-tight">{produto.nome}</p>
      {produto.descricao && <p className="text-sm text-cafe-claro mt-1">{produto.descricao}</p>}
      <p className="mt-2">
        <span className="text-xl font-extrabold text-tomate">{formatarPreco(produto.preco)}</span>
        <span className="text-sm text-cafe-claro"> / {produto.unidade}</span>
      </p>
      {produto.minimo && (
        <p className="text-xs text-cafe-claro">
          Mínimo: {produto.minimo} {produto.unidade}
        </p>
      )}

      <div className="mt-auto pt-4 flex items-center justify-between gap-2 flex-wrap">
        <Quantidade valor={qtd} onChange={setQtd} min={minimo} pequeno />
        <button
          onClick={add}
          className={`rounded-full px-4 py-2 font-extrabold text-sm transition ${
            ok ? "bg-oliva text-white" : "bg-tomate text-white hover:bg-tomate-escuro"
          }`}
        >
          {ok ? "✓ Adicionado" : "Adicionar"}
        </button>
      </div>
      {noCarrinho > 0 && (
        <button onClick={() => setAberto(true)} className="mt-2 text-xs font-bold text-oliva text-left">
          ✓ {noCarrinho} {produto.unidade} no pedido — ver
        </button>
      )}
    </div>
  );
}
