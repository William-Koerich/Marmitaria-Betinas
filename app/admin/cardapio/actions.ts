"use server";

import { revalidatePath } from "next/cache";
import { exigirLogin } from "@/lib/sessao";
import { supabaseAdmin } from "@/lib/supabase";
import { TABELA_CARDAPIO, type PratoDia } from "@/lib/cardapio-db";
import { segundaDaSemana, somarDias, nomeDoDia } from "@/lib/prazo";

/** Separa a lista de itens: um por linha (como no PDF) ou separados por vírgula */
function separarItens(texto: string) {
  const linhas = texto.split(/\r?\n/).length > 1 ? texto.split(/\r?\n/) : texto.split(",");
  return linhas
    .map((l) => l.replace(/\s+/g, " ").replace(/[\s.;,]+$/, "").trim())
    .filter(Boolean);
}

/** ["Arroz", "Feijão", "Salada"] → "Arroz, feijão e salada." */
function juntarItens(itens: string[]) {
  const t = itens.map((x, i) => (i === 0 ? x : x.charAt(0).toLowerCase() + x.slice(1)));
  return t.length > 1 ? `${t.slice(0, -1).join(", ")} e ${t[t.length - 1]}.` : t.length ? `${t[0]}.` : "";
}

export async function salvarCardapio(_: { ok?: string; erro?: string } | null, d: FormData) {
  await exigirLogin();

  const semana = String(d.get("semana") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(semana) || segundaDaSemana(semana) !== semana) return { erro: "Semana inválida." };

  const salvar: { data: string; pratos: PratoDia[]; atualizado_em: string }[] = [];
  const apagar: string[] = [];

  for (let i = 0; i < 6; i++) {
    const data = somarDias(semana, i);
    const nome = String(d.get(`nome_${data}`) ?? "").trim().slice(0, 120);
    const itens = separarItens(String(d.get(`itens_${data}`) ?? "").slice(0, 3000)).slice(0, 40);
    if (!nome && itens.length === 0) {
      apagar.push(data);
      continue;
    }
    salvar.push({
      data,
      pratos: [{ nome: nome || `Marmita de ${nomeDoDia(data).toLowerCase()}`, descricao: juntarItens(itens), itens }],
      atualizado_em: new Date().toISOString(),
    });
  }

  const db = supabaseAdmin().from(TABELA_CARDAPIO);
  if (salvar.length) {
    const { error } = await db.upsert(salvar, { onConflict: "data" });
    if (error) return { erro: `Erro ao salvar: ${error.message}` };
  }
  if (apagar.length) {
    const { error } = await supabaseAdmin().from(TABELA_CARDAPIO).delete().in("data", apagar);
    if (error) return { erro: `Erro ao apagar dias vazios: ${error.message}` };
  }

  revalidatePath("/marmitas");
  revalidatePath("/");
  revalidatePath("/admin/cardapio");
  return { ok: `Cardápio salvo! ${salvar.length} dia(s) com marmita. Já está no site.` };
}
