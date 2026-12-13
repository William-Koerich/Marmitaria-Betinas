"use client";

import { useActionState, useState } from "react";
import { tamanhos } from "@/data/cardapio";
import { calcularTaxa, formatarPreco } from "@/lib/utils";
import { FORMAS, ORIGENS, SITUACOES, type Pedido } from "@/lib/supabase";
import { salvarPedido } from "@/app/admin/actions";
import Quantidade from "@/components/Quantidade";

const campo = "mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5 outline-tomate";
const rotulo = "text-sm font-bold";
const dinheiro = (n: number) => n.toFixed(2).replace(".", ",");
const numero = (s: string) => Number(s.replace(",", ".")) || 0;

export default function FormPedido({ pedido, hoje }: { pedido?: Pedido; hoje: string }) {
  const [erro, acao, salvando] = useActionState(salvarPedido, null);

  const [marmitas, setMarmitas] = useState<Record<string, number>>(pedido?.marmitas ?? {});
  const [entrega, setEntrega] = useState<"entrega" | "retirada">(pedido?.entrega ?? "retirada");
  const [bairro, setBairro] = useState(pedido?.bairro ?? "");
  const [taxa, setTaxa] = useState(dinheiro(pedido?.taxa_entrega ?? 0));
  const [total, setTotal] = useState(pedido ? dinheiro(pedido.valor_total) : "0,00");

  const subtotal = (m: Record<string, number>) => tamanhos.reduce((s, t) => s + (m[t.id] ?? 0) * t.preco, 0);

  /** Recalcula taxa e total quando muda o que influencia o preço */
  function recalcular(m = marmitas, e = entrega, b = bairro) {
    const qtd = Object.values(m).reduce((s, n) => s + n, 0);
    const t = calcularTaxa({ entrega: e, bairro: b, qtdMarmitas: qtd }).taxa;
    setTaxa(dinheiro(t));
    setTotal(dinheiro(subtotal(m) + t));
  }

  const sugerido = subtotal(marmitas) + (entrega === "entrega" ? numero(taxa) : 0);

  return (
    <form action={acao} className="space-y-5">
      {pedido && <input type="hidden" name="id" value={pedido.id} />}

      <section className="rounded-3xl bg-white p-5 shadow-sm grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={rotulo}>Cliente *</span>
          <input name="cliente" defaultValue={pedido?.cliente} required className={campo} />
        </label>
        <label className="block">
          <span className={rotulo}>Telefone</span>
          <input name="telefone" type="tel" defaultValue={pedido?.telefone ?? ""} className={campo} />
        </label>
        <label className="block">
          <span className={rotulo}>Data do pedido *</span>
          <input name="data" type="date" defaultValue={pedido?.data ?? hoje} required className={campo} />
        </label>
        <label className="block">
          <span className={rotulo}>Veio por</span>
          <select name="origem" defaultValue={pedido?.origem ?? "whatsapp"} className={campo}>
            {Object.entries(ORIGENS).map(([v, n]) => (
              <option key={v} value={v}>{n}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm space-y-4">
        <h2 className="text-xl font-extrabold">O que pediu</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {tamanhos.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-2xl bg-creme px-4 py-3">
              <div>
                <p className="font-bold">{t.nome}</p>
                <p className="text-xs text-cafe-claro">{formatarPreco(t.preco)}</p>
              </div>
              <input type="hidden" name={`qtd_${t.id}`} value={marmitas[t.id] ?? 0} />
              <Quantidade
                valor={marmitas[t.id] ?? 0}
                onChange={(v) => {
                  const m = { ...marmitas, [t.id]: v };
                  setMarmitas(m);
                  recalcular(m);
                }}
              />
            </div>
          ))}
        </div>
        <label className="block">
          <span className={rotulo}>Detalhes / outros itens</span>
          <textarea
            name="itens"
            defaultValue={pedido?.itens}
            rows={3}
            className={campo}
            placeholder="Ex: marmita de sexta sem farofa, 1 refrigerante, 50 coxinhas..."
          />
        </label>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm space-y-4">
        <h2 className="text-xl font-extrabold">Entrega</h2>
        <div className="grid grid-cols-2 gap-2">
          {(["retirada", "entrega"] as const).map((op) => (
            <label
              key={op}
              className={`cursor-pointer rounded-xl py-2.5 text-center font-bold border-2 ${
                entrega === op ? "border-tomate bg-tomate/10 text-tomate" : "border-creme-escuro"
              }`}
            >
              <input
                type="radio"
                name="entrega"
                value={op}
                checked={entrega === op}
                onChange={() => {
                  setEntrega(op);
                  recalcular(marmitas, op);
                }}
                className="sr-only"
              />
              {op === "entrega" ? "🛵 Entrega" : "🏠 Retirada"}
            </label>
          ))}
        </div>
        {entrega === "entrega" && (
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className={rotulo}>Endereço</span>
              <input name="endereco" defaultValue={pedido?.endereco ?? ""} className={campo} />
            </label>
            <label className="block">
              <span className={rotulo}>Bairro</span>
              <input
                name="bairro"
                value={bairro}
                onChange={(e) => {
                  setBairro(e.target.value);
                  recalcular(marmitas, entrega, e.target.value);
                }}
                className={campo}
              />
            </label>
            <label className="block">
              <span className={rotulo}>Taxa de entrega (R$)</span>
              <input
                name="taxa_entrega"
                inputMode="decimal"
                value={taxa}
                onChange={(e) => {
                  setTaxa(e.target.value);
                  setTotal(dinheiro(subtotal(marmitas) + numero(e.target.value)));
                }}
                className={campo}
              />
            </label>
          </div>
        )}
        {entrega === "retirada" && <input type="hidden" name="taxa_entrega" value="0" />}
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={rotulo}>Valor vendido (R$) *</span>
          <span className="block text-xs text-cafe-claro">
            Vem com o preço do cardápio. Fez promoção ou desconto? É só trocar pelo valor que cobrou.
          </span>
          <input
            name="valor_total"
            inputMode="decimal"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            required
            className={`${campo} text-xl font-extrabold`}
          />
          {Math.abs(numero(total) - sugerido) > 0.009 && (
            <button type="button" onClick={() => setTotal(dinheiro(sugerido))} className="mt-1 text-xs font-bold text-tomate underline">
              Voltar ao valor do cardápio: {formatarPreco(sugerido)}
            </button>
          )}
          {sugerido > 0 && numero(total) < sugerido - 0.009 && (
            <p className="mt-1 text-xs font-bold text-oliva">
              🏷️ Desconto de {formatarPreco(sugerido - numero(total))} sobre o cardápio
            </p>
          )}
        </label>
        <label className="block">
          <span className={rotulo}>Forma de pagamento</span>
          <select name="forma_pagamento" defaultValue={pedido?.forma_pagamento ?? "pix"} className={campo}>
            {Object.entries(FORMAS).map(([v, n]) => (
              <option key={v} value={v}>{n}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-3 rounded-2xl bg-creme px-4 py-3 font-extrabold cursor-pointer">
          <input type="checkbox" name="pago" defaultChecked={pedido?.pago ?? false} className="h-6 w-6 accent-oliva" />
          ✅ Já foi pago
        </label>
        <label className="block">
          <span className={rotulo}>Situação</span>
          <select name="situacao" defaultValue={pedido?.situacao ?? "confirmado"} className={campo}>
            {Object.entries(SITUACOES).map(([v, n]) => (
              <option key={v} value={v}>{n}</option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className={rotulo}>Observações</span>
          <textarea name="observacoes" defaultValue={pedido?.observacoes ?? ""} rows={2} className={campo} />
        </label>
      </section>

      {erro && <p className="font-bold text-tomate">{erro}</p>}
      <button
        disabled={salvando}
        className="w-full sm:w-auto rounded-full bg-tomate px-10 py-3.5 text-lg font-extrabold text-white hover:bg-tomate-escuro disabled:opacity-60"
      >
        {salvando ? "Salvando..." : "Salvar pedido"}
      </button>
    </form>
  );
}
