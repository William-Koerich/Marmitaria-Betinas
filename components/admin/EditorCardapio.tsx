"use client";

import { useActionState, useRef, useState } from "react";
import { salvarCardapio } from "@/app/admin/cardapio/actions";
import { diaMes, nomeDoDia } from "@/lib/prazo";

export type DiaEditor = { data: string; nome: string; itens: string };

const campo = "mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5 outline-tomate";
const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Lê o texto do cardápio inteiro (como no PDF) e separa por dia da semana */
function lerTextoCardapio(texto: string) {
  const dias: Record<string, string[]> = {};
  let atual: string | null = null;
  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta.replace(/\s+/g, " ").trim();
    if (!linha) continue;
    const s = semAcento(linha).replace(/[^a-z ]/g, "").trim();
    if (/^valores|^marmita [pmg]\b|^r\$/.test(s)) break; // fim do cardápio (parte de preços)
    const dia = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado"].find(
      (d) => s === d || s === `${d} feira` || s === `${d}feira`
    );
    if (dia) {
      atual = dia;
      dias[dia] = [];
    } else if (atual) {
      dias[atual].push(linha.replace(/[\s.;,]+$/, ""));
    }
  }
  return dias;
}

export default function EditorCardapio({ semana, dias }: { semana: string; dias: DiaEditor[] }) {
  const [estado, acao, salvando] = useActionState(salvarCardapio, null);
  const [valores, setValores] = useState(dias);
  const [colar, setColar] = useState("");
  const [avisoColar, setAvisoColar] = useState("");
  const form = useRef<HTMLFormElement>(null);

  const mudar = (data: string, campo: "nome" | "itens", v: string) =>
    setValores((atual) => atual.map((d) => (d.data === data ? { ...d, [campo]: v } : d)));

  function preencherDoTexto() {
    const lidos = lerTextoCardapio(colar);
    const achados = Object.keys(lidos).length;
    if (!achados) return setAvisoColar("Não encontrei os dias (Segunda, Terça...). Confira o texto colado.");
    setValores((atual) =>
      atual.map((d) => {
        const itens = lidos[semAcento(nomeDoDia(d.data))];
        return itens ? { ...d, itens: itens.join("\n") } : d;
      })
    );
    setAvisoColar(`✓ ${achados} dia(s) preenchido(s). Agora dê um nome (destaque) para cada dia e salve.`);
  }

  return (
    <>
      <details className="mt-5 rounded-3xl bg-white p-5 shadow-sm">
        <summary className="cursor-pointer font-extrabold">📋 Colar o cardápio inteiro (do jeito que você escreve no PDF)</summary>
        <textarea
          value={colar}
          onChange={(e) => setColar(e.target.value)}
          rows={8}
          className={campo}
          placeholder={"Segunda\nArroz\nFeijão\nBife acebolado\nSalada\n\nTerça\nArroz\n..."}
        />
        <button type="button" onClick={preencherDoTexto} className="mt-2 rounded-full bg-cafe px-5 py-2 font-bold text-creme">
          Preencher os dias
        </button>
        {avisoColar && <p className="mt-2 text-sm font-bold">{avisoColar}</p>}
      </details>

      <form ref={form} action={acao} className="mt-5 space-y-4">
        <input type="hidden" name="semana" value={semana} />
        <div className="grid gap-4 md:grid-cols-2">
          {valores.map((d) => {
            const vazio = !d.nome.trim() && !d.itens.trim();
            return (
              <section key={d.data} className={`rounded-3xl bg-white p-5 shadow-sm ${vazio ? "opacity-70" : ""}`}>
                <div className="flex items-baseline justify-between">
                  <h2 className="text-2xl font-extrabold">{nomeDoDia(d.data)}</h2>
                  <span className="text-sm font-bold text-cafe-claro">{vazio ? "Fechado • " : ""}{diaMes(d.data)}</span>
                </div>
                <label className="mt-3 block">
                  <span className="text-sm font-bold">Nome do prato (destaque)</span>
                  <input
                    name={`nome_${d.data}`}
                    value={d.nome}
                    onChange={(e) => mudar(d.data, "nome", e.target.value)}
                    className={campo}
                    placeholder="Ex: Strogonoff de frango + Bisteca suína"
                  />
                </label>
                <label className="mt-3 block">
                  <span className="text-sm font-bold">O que vem na marmita (um item por linha)</span>
                  <textarea
                    name={`itens_${d.data}`}
                    value={d.itens}
                    onChange={(e) => mudar(d.data, "itens", e.target.value)}
                    rows={7}
                    className={campo}
                    placeholder={"Arroz\nFeijão\nMacarrão\n...\nSalada"}
                  />
                </label>
                {!vazio && (
                  <button type="button" onClick={() => { mudar(d.data, "nome", ""); mudar(d.data, "itens", ""); }} className="mt-1 text-xs font-bold text-tomate underline">
                    Deixar este dia fechado
                  </button>
                )}
              </section>
            );
          })}
        </div>

        <div className="sticky bottom-0 -mx-4 bg-creme/95 px-4 py-3 backdrop-blur">
          {estado?.erro && <p className="mb-2 font-bold text-tomate">{estado.erro}</p>}
          {estado?.ok && <p className="mb-2 font-bold text-oliva">✅ {estado.ok}</p>}
          <button
            disabled={salvando}
            className="w-full sm:w-auto rounded-full bg-tomate px-10 py-3.5 text-lg font-extrabold text-white hover:bg-tomate-escuro disabled:opacity-60"
          >
            {salvando ? "Salvando..." : "Salvar cardápio da semana"}
          </button>
        </div>
      </form>
    </>
  );
}
