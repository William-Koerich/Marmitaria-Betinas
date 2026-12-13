import Link from "next/link";
import { tamanhos } from "@/data/cardapio";
import { exigirLogin } from "@/lib/sessao";
import { dataBR, formatarPreco, hojeISO } from "@/lib/utils";
import { FORMAS, ORIGENS, SITUACOES, supabaseAdmin, TABELA_PEDIDOS, type Pedido } from "@/lib/supabase";
import { marcarPago, mudarSituacao } from "./actions";

export const dynamic = "force-dynamic";

type Busca = { de?: string; ate?: string; ver?: string };

const iso = /^\d{4}-\d{2}-\d{2}$/;
function somarDias(data: string, dias: number) {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

const corSituacao: Record<Pedido["situacao"], string> = {
  novo: "bg-amber-100 text-amber-800",
  confirmado: "bg-sky-100 text-sky-800",
  entregue: "bg-lime-100 text-lime-800",
  cancelado: "bg-stone-200 text-stone-600 line-through",
};

function Cartao({ titulo, valor, destaque }: { titulo: string; valor: string; destaque?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-cafe-claro">{titulo}</p>
      <p className={`mt-1 text-2xl font-extrabold ${destaque ?? ""}`}>{valor}</p>
    </div>
  );
}

export default async function PainelPage({ searchParams }: { searchParams: Promise<Busca> }) {
  await exigirLogin();
  const busca = await searchParams;
  const hoje = hojeISO();
  const aReceber = busca.ver === "receber";
  const de = busca.de && iso.test(busca.de) ? busca.de : hoje;
  const ate = busca.ate && iso.test(busca.ate) && busca.ate >= de ? busca.ate : de;

  let consulta = supabaseAdmin().from(TABELA_PEDIDOS).select("*").order("data", { ascending: false }).order("criado_em", { ascending: false });
  consulta = aReceber ? consulta.eq("pago", false).neq("situacao", "cancelado") : consulta.gte("data", de).lte("data", ate);
  const { data, error } = await consulta.limit(1000);

  const pedidos = (data ?? []).map((p: Pedido) => ({ ...p, valor_total: Number(p.valor_total), taxa_entrega: Number(p.taxa_entrega) }));
  const validos = pedidos.filter((p) => p.situacao !== "cancelado");
  const soma = (lista: typeof pedidos) => lista.reduce((s, p) => s + p.valor_total, 0);
  const pagos = validos.filter((p) => p.pago);
  const novos = validos.filter((p) => p.situacao === "novo").length;

  // atalhos de período
  const diaSemana = new Date(`${hoje}T12:00:00Z`).getUTCDay(); // 0 = domingo
  const segunda = somarDias(hoje, -((diaSemana + 6) % 7));
  const atalhos = [
    { nome: "Hoje", de: hoje, ate: hoje },
    { nome: "Ontem", de: somarDias(hoje, -1), ate: somarDias(hoje, -1) },
    { nome: "Esta semana", de: segunda, ate: hoje },
    { nome: "Este mês", de: `${hoje.slice(0, 8)}01`, ate: hoje },
  ];
  const variosDias = aReceber || de !== ate;

  return (
    <>
      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        {atalhos.map((a) => {
          const ativo = !aReceber && a.de === de && a.ate === ate;
          return (
            <Link
              key={a.nome}
              href={`/admin?de=${a.de}&ate=${a.ate}`}
              className={`rounded-full px-4 py-1.5 text-sm font-bold border-2 ${ativo ? "border-tomate bg-tomate text-white" : "border-creme-escuro bg-white"}`}
            >
              {a.nome}
            </Link>
          );
        })}
        <Link
          href="/admin?ver=receber"
          className={`rounded-full px-4 py-1.5 text-sm font-bold border-2 ${aReceber ? "border-tomate bg-tomate text-white" : "border-tomate/40 bg-white text-tomate"}`}
        >
          💸 Tudo a receber
        </Link>
      </div>
      <form className="mt-3 flex flex-wrap items-end gap-2 text-sm">
        <label>
          <span className="block font-bold">De</span>
          <input type="date" name="de" defaultValue={de} className="rounded-xl border border-creme-escuro bg-white px-3 py-1.5" />
        </label>
        <label>
          <span className="block font-bold">Até</span>
          <input type="date" name="ate" defaultValue={ate} className="rounded-xl border border-creme-escuro bg-white px-3 py-1.5" />
        </label>
        <button className="rounded-full bg-cafe px-4 py-2 font-bold text-creme">Ver período</button>
      </form>

      <h1 className="mt-6 text-2xl font-extrabold">
        {aReceber ? "Todos os pedidos ainda não pagos" : de === ate ? `Pedidos de ${dataBR(de)}` : `Pedidos de ${dataBR(de)} a ${dataBR(ate)}`}
      </h1>
      {error && <p className="mt-2 font-bold text-tomate">Erro ao carregar: {error.message}</p>}

      {/* Resumo do caixa */}
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Cartao titulo="Total vendido" valor={formatarPreco(soma(validos))} />
        <Cartao titulo="Recebido" valor={formatarPreco(soma(pagos))} destaque="text-oliva" />
        <Cartao titulo="A receber" valor={formatarPreco(soma(validos) - soma(pagos))} destaque="text-tomate" />
        <Cartao titulo="Pedidos / marmitas" valor={`${validos.length} / ${validos.reduce((s, p) => s + p.qtd_marmitas, 0)}`} />
      </div>
      {pagos.length > 0 && (
        <p className="mt-3 text-sm text-cafe-claro">
          <b>Recebido por forma:</b>{" "}
          {Object.entries(FORMAS)
            .map(([f, nome]) => [nome, soma(pagos.filter((p) => p.forma_pagamento === f))] as const)
            .filter(([, v]) => v > 0)
            .map(([nome, v]) => `${nome} ${formatarPreco(v)}`)
            .join(" • ")}
        </p>
      )}
      {novos > 0 && (
        <p className="mt-3 rounded-2xl bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900">
          🔔 {novos} pedido(s) novo(s) do site: confira no WhatsApp e clique em “Confirmar” (ou cancele se não veio).
        </p>
      )}

      {/* Lista */}
      <div className="mt-5 space-y-3">
        {pedidos.length === 0 && (
          <p className="rounded-2xl bg-white p-8 text-center text-cafe-claro">Nenhum pedido aqui.</p>
        )}
        {pedidos.map((p) => {
          const resumoMarmitas = tamanhos
            .filter((t) => p.marmitas?.[t.id])
            .map((t) => `${p.marmitas[t.id]} ${t.id.toUpperCase()}`)
            .join(" + ");
          return (
            <article key={p.id} className={`rounded-2xl bg-white p-4 shadow-sm ${p.situacao === "cancelado" ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-extrabold leading-tight">
                    {p.cliente}
                    {variosDias && <span className="ml-2 text-sm font-bold text-cafe-claro">{dataBR(p.data)}</span>}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1 text-xs font-bold">
                    <span className="rounded-full bg-creme-escuro px-2 py-0.5">{ORIGENS[p.origem]}</span>
                    <span className={`rounded-full px-2 py-0.5 ${corSituacao[p.situacao]}`}>{SITUACOES[p.situacao]}</span>
                    {p.entrega === "entrega" ? (
                      <span className="rounded-full bg-creme-escuro px-2 py-0.5">🛵 {p.bairro || "Entrega"}</span>
                    ) : (
                      <span className="rounded-full bg-creme-escuro px-2 py-0.5">🏠 Retirada</span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-extrabold">{formatarPreco(p.valor_total)}</p>
                  <p className={`text-sm font-extrabold ${p.pago ? "text-oliva" : "text-tomate"}`}>
                    {p.pago ? "✅ Pago" : "⏳ Não pago"} • {FORMAS[p.forma_pagamento]}
                  </p>
                </div>
              </div>

              {resumoMarmitas && <p className="mt-2 font-bold">🍱 {resumoMarmitas}</p>}
              {p.itens && <p className="mt-1 whitespace-pre-line text-sm text-cafe-claro">{p.itens}</p>}
              {p.endereco && <p className="mt-1 text-sm">📍 {p.endereco}{p.bairro ? ` — ${p.bairro}` : ""}</p>}
              {p.observacoes && <p className="mt-1 text-sm">📝 {p.observacoes}</p>}

              <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
                <form action={marcarPago.bind(null, p.id, !p.pago)}>
                  <button className={`rounded-full px-4 py-1.5 ${p.pago ? "border-2 border-creme-escuro" : "bg-oliva text-white"}`}>
                    {p.pago ? "Desfazer pago" : "💰 Marcar como pago"}
                  </button>
                </form>
                {p.situacao === "novo" && (
                  <form action={mudarSituacao.bind(null, p.id, "confirmado")}>
                    <button className="rounded-full bg-sky-600 px-4 py-1.5 text-white">Confirmar</button>
                  </form>
                )}
                {p.situacao === "confirmado" && (
                  <form action={mudarSituacao.bind(null, p.id, "entregue")}>
                    <button className="rounded-full border-2 border-creme-escuro px-4 py-1.5">Entregue</button>
                  </form>
                )}
                <Link href={`/admin/${p.id}`} className="rounded-full border-2 border-creme-escuro px-4 py-1.5">
                  Editar
                </Link>
                {p.telefone && (
                  <a
                    href={`https://wa.me/${p.telefone.replace(/\D/g, "").replace(/^(?!55)/, "55")}`}
                    target="_blank"
                    className="rounded-full border-2 border-[#25D366] px-4 py-1.5 text-[#128C7E]"
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
