"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type ItemCarrinho = {
  chave: string; // identificador único (ex: "marmita-segunda-0-m")
  tipo: "marmita" | "prato";
  nome: string;
  detalhe: string; // ex: "Segunda (08/12) • Média 750g" ou "cento"
  preco: number;
  quantidade: number;
};

type CarrinhoCtx = {
  itens: ItemCarrinho[];
  adicionar: (item: Omit<ItemCarrinho, "quantidade">, quantidade?: number) => void;
  alterarQuantidade: (chave: string, quantidade: number) => void;
  remover: (chave: string) => void;
  limpar: () => void;
  total: number;
  totalItens: number;
  aberto: boolean;
  setAberto: (v: boolean) => void;
};

const Ctx = createContext<CarrinhoCtx | null>(null);
const STORAGE_KEY = "betinas-carrinho";

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [aberto, setAberto] = useState(false);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      if (salvo) setItens(JSON.parse(salvo));
    } catch {}
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    } catch {}
  }, [itens, carregado]);

  const adicionar: CarrinhoCtx["adicionar"] = (item, quantidade = 1) => {
    setItens((atual) => {
      const existe = atual.find((i) => i.chave === item.chave);
      if (existe) {
        return atual.map((i) =>
          i.chave === item.chave ? { ...i, quantidade: i.quantidade + quantidade } : i
        );
      }
      return [...atual, { ...item, quantidade }];
    });
  };

  const alterarQuantidade = (chave: string, quantidade: number) => {
    setItens((atual) =>
      quantidade <= 0
        ? atual.filter((i) => i.chave !== chave)
        : atual.map((i) => (i.chave === chave ? { ...i, quantidade } : i))
    );
  };

  const remover = (chave: string) => setItens((atual) => atual.filter((i) => i.chave !== chave));
  const limpar = () => setItens([]);

  const total = itens.reduce((s, i) => s + i.preco * i.quantidade, 0);
  const totalItens = itens.reduce((s, i) => s + i.quantidade, 0);

  return (
    <Ctx.Provider
      value={{ itens, adicionar, alterarQuantidade, remover, limpar, total, totalItens, aberto, setAberto }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useCarrinho() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCarrinho precisa estar dentro de CarrinhoProvider");
  return ctx;
}
