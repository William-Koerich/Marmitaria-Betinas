"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { tamanhos } from "@/data/cardapio";
import { criarSessao, encerrarSessao, exigirLogin, senhaConfere } from "@/lib/sessao";
import { FORMAS, ORIGENS, SITUACOES, supabaseAdmin, TABELA_PEDIDOS } from "@/lib/supabase";

export async function entrar(_: string | null, dados: FormData) {
  const ok = senhaConfere(String(dados.get("usuario") ?? ""), String(dados.get("senha") ?? ""));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 1000)); // atrasa tentativas de adivinhar a senha
    return "Usuário ou senha incorretos.";
  }
  await criarSessao();
  redirect("/admin");
}

export async function sair() {
  await encerrarSessao();
  redirect("/admin/login");
}

const texto = (d: FormData, campo: string, max: number) => String(d.get(campo) ?? "").trim().slice(0, max);
const valor = (d: FormData, campo: string) => {
  const n = Number(String(d.get(campo) ?? "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN;
};
const umDe = <T extends Record<string, string>>(opcoes: T, v: string) => (v in opcoes ? (v as keyof T) : null);

export async function salvarPedido(_: string | null, d: FormData) {
  await exigirLogin();

  const id = texto(d, "id", 60);
  const data = texto(d, "data", 10);
  const cliente = texto(d, "cliente", 120);
  const origem = umDe(ORIGENS, texto(d, "origem", 20));
  const forma = umDe(FORMAS, texto(d, "forma_pagamento", 20));
  const situacao = umDe(SITUACOES, texto(d, "situacao", 20));
  const entrega = texto(d, "entrega", 20) === "entrega" ? "entrega" : "retirada";
  const taxa = valor(d, "taxa_entrega");
  const total = valor(d, "valor_total");

  const marmitas: Record<string, number> = {};
  for (const t of tamanhos) {
    const q = Number(d.get(`qtd_${t.id}`) ?? 0);
    if (!Number.isInteger(q) || q < 0 || q > 1000) return "Quantidade de marmitas inválida.";
    if (q > 0) marmitas[t.id] = q;
  }
  const qtdMarmitas = Object.values(marmitas).reduce((s, n) => s + n, 0);
  const itens = texto(d, "itens", 4000);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return "Informe a data do pedido.";
  if (!cliente) return "Informe o nome do cliente.";
  if (!origem || !forma || !situacao) return "Preencha origem, pagamento e situação.";
  if (qtdMarmitas === 0 && !itens) return "Informe as marmitas ou descreva os itens do pedido.";
  if (Number.isNaN(taxa) || Number.isNaN(total)) return "Valor inválido. Use números, ex: 22,00";

  const registro = {
    data,
    cliente,
    telefone: texto(d, "telefone", 40) || null,
    origem,
    itens,
    marmitas,
    qtd_marmitas: qtdMarmitas,
    entrega,
    endereco: entrega === "entrega" ? texto(d, "endereco", 300) || null : null,
    bairro: entrega === "entrega" ? texto(d, "bairro", 120) || null : null,
    taxa_entrega: entrega === "entrega" ? taxa : 0,
    valor_total: total,
    forma_pagamento: forma,
    pago: d.get("pago") === "on",
    situacao,
    observacoes: texto(d, "observacoes", 2000) || null,
  };

  const tabela = supabaseAdmin().from(TABELA_PEDIDOS);
  const { error } = id ? await tabela.update(registro).eq("id", id) : await tabela.insert(registro);
  if (error) return `Erro ao salvar: ${error.message}`;

  revalidatePath("/admin");
  redirect(`/admin?de=${data}&ate=${data}`);
}

export async function marcarPago(id: string, pago: boolean) {
  await exigirLogin();
  await supabaseAdmin().from(TABELA_PEDIDOS).update({ pago }).eq("id", id);
  revalidatePath("/admin");
}

export async function mudarSituacao(id: string, situacao: keyof typeof SITUACOES) {
  await exigirLogin();
  if (!(situacao in SITUACOES)) return;
  await supabaseAdmin().from(TABELA_PEDIDOS).update({ situacao }).eq("id", id);
  revalidatePath("/admin");
}

export async function excluirPedido(id: string) {
  await exigirLogin();
  await supabaseAdmin().from(TABELA_PEDIDOS).delete().eq("id", id);
  revalidatePath("/admin");
  redirect("/admin");
}
