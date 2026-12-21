import { NextResponse } from "next/server";
import { categoriasPratos, tamanhos } from "@/data/cardapio";
import { calcularTaxa, formatarPreco, hojeISO } from "@/lib/utils";
import { supabaseAdmin, TABELA_PEDIDOS } from "@/lib/supabase";
import { agoraBrasilia, dataDaChave, motivoEncerrado } from "@/lib/prazo";
import { TABELA_CARDAPIO, type PratoDia } from "@/lib/cardapio-db";

/* Recebe o pedido que o cliente envia pelo site (o mesmo que vai para o WhatsApp)
   e registra no painel como "Novo". Os preços são recalculados aqui, sem confiar no navegador. */

type ItemRecebido = { chave?: unknown; tipo?: unknown; nome?: unknown; detalhe?: unknown; quantidade?: unknown };

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const FORMAS: Record<string, string> = { Pix: "pix", Dinheiro: "dinheiro", "Cartão (na entrega)": "cartao" };

export async function POST(req: Request) {
  let corpo: Record<string, unknown>;
  try {
    const bruto = await req.text();
    if (bruto.length > 20_000) return NextResponse.json({ erro: "Pedido grande demais" }, { status: 413 });
    corpo = JSON.parse(bruto);
  } catch {
    return NextResponse.json({ erro: "Pedido inválido" }, { status: 400 });
  }

  const cliente = texto(corpo.nome, 120);
  const entrega = corpo.entrega === "entrega" ? "entrega" : "retirada";
  const bairro = entrega === "entrega" ? texto(corpo.bairro, 120) : "";
  const endereco = entrega === "entrega" ? texto(corpo.endereco, 300) : "";
  const itensRecebidos = Array.isArray(corpo.itens) ? (corpo.itens as ItemRecebido[]) : [];
  if (!cliente || itensRecebidos.length === 0 || itensRecebidos.length > 60) {
    return NextResponse.json({ erro: "Pedido inválido" }, { status: 400 });
  }

  const produtos = categoriasPratos.flatMap((c) => c.itens);
  const agora = agoraBrasilia();

  // Dias do cardápio citados no pedido, para conferir se existem
  const datas = [...new Set(itensRecebidos.map((i) => dataDaChave(texto(i.chave, 120))).filter((d): d is string => !!d))];
  const { data: diasCardapio } = datas.length
    ? await supabaseAdmin().from(TABELA_CARDAPIO).select("data, pratos").in("data", datas)
    : { data: [] as { data: string; pratos: PratoDia[] }[] };
  const marmitas: Record<string, number> = {};
  const linhas: string[] = [];
  let subtotal = 0;

  for (const item of itensRecebidos) {
    const chave = texto(item.chave, 120);
    const qtd = Number(item.quantidade);
    if (!Number.isInteger(qtd) || qtd < 1 || qtd > 500) return NextResponse.json({ erro: "Quantidade inválida" }, { status: 400 });

    let preco: number | undefined;
    if (item.tipo === "marmita") {
      const data = dataDaChave(chave);
      const indice = Number(chave.split("-")[4]);
      const dia = diasCardapio?.find((d) => d.data === data);
      const motivo = !data || !dia?.pratos[indice] ? "Prato não encontrado no cardápio" : motivoEncerrado(data, agora);
      if (motivo) return NextResponse.json({ erro: motivo }, { status: 400 });
      const t = tamanhos.find((x) => x.id === chave.split("-").pop());
      if (t) {
        preco = t.preco;
        marmitas[t.id] = (marmitas[t.id] ?? 0) + qtd;
      }
    } else if (item.tipo === "prato") {
      preco = produtos.find((p) => `prato-${p.id}` === chave)?.preco;
    }
    if (preco === undefined) return NextResponse.json({ erro: "Item não encontrado no cardápio" }, { status: 400 });

    subtotal += preco * qtd;
    linhas.push(`${qtd}x ${texto(item.nome, 120)} — ${texto(item.detalhe, 120)} (${formatarPreco(preco * qtd)})`);
  }

  const qtdMarmitas = Object.values(marmitas).reduce((s, n) => s + n, 0);
  const { taxa } = calcularTaxa({ entrega, bairro, qtdMarmitas });
  const troco = texto(corpo.troco, 40);
  const obs = [texto(corpo.obs, 1500), troco && `Troco para ${troco}`].filter(Boolean).join(" • ");

  const { error } = await supabaseAdmin()
    .from(TABELA_PEDIDOS)
    .insert({
      data: hojeISO(),
      origem: "site",
      situacao: "novo",
      cliente,
      itens: linhas.join("\n"),
      marmitas,
      qtd_marmitas: qtdMarmitas,
      entrega,
      endereco: endereco || null,
      bairro: bairro || null,
      taxa_entrega: taxa,
      valor_total: Math.round((subtotal + taxa) * 100) / 100,
      forma_pagamento: FORMAS[texto(corpo.pagamento, 40)] ?? "outro",
      pago: false,
      observacoes: obs || null,
    });

  if (error) {
    console.error("[pedidos] erro ao salvar", error.message);
    return NextResponse.json({ erro: "Não foi possível registrar" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
