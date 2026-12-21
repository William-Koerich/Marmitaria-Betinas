"use client";

import { useState } from "react";
import { useCarrinho } from "./CarrinhoContext";
import Quantidade from "./Quantidade";
import PagamentoPix from "./PagamentoPix";
import { config } from "@/data/cardapio";
import { calcularTaxa, formatarPreco, linkWhatsApp } from "@/lib/utils";
import { dataDaChave, motivoEncerrado } from "@/lib/prazo";
import { useAgora } from "./useAgora";

const pagamentos = ["Pix", "Dinheiro", "Cartão (na entrega)"];

export default function Carrinho() {
  const { itens, alterarQuantidade, remover, limpar, total, aberto, setAberto } = useCarrinho();
  const [nome, setNome] = useState("");
  const [entrega, setEntrega] = useState<"entrega" | "retirada">("entrega");
  const [endereco, setEndereco] = useState("");
  const [bairro, setBairro] = useState("");
  const [pagamento, setPagamento] = useState(pagamentos[0]);
  const [troco, setTroco] = useState("");
  const [obs, setObs] = useState("");
  const [erro, setErro] = useState("");
  // Depois de enviar, o carrinho é limpo e mostramos a confirmação (com o Pix, se for o caso)
  const [enviado, setEnviado] = useState<{ link: string; total: number; pix: boolean } | null>(null);
  const agora = useAgora();

  /** Marmitas de dias que já não aceitam pedido (passou das 10h ou o dia já foi) */
  const encerrado = (chave: string) => {
    if (!chave.startsWith("marmita-")) return null;
    const data = dataDaChave(chave);
    if (!data) return "Item de um cardápio antigo";
    return agora ? motivoEncerrado(data, agora) : null;
  };

  const marmitas = itens.filter((i) => i.tipo === "marmita");
  const qtdMarmitas = marmitas.reduce((s, i) => s + i.quantidade, 0);
  const { taxa, gratis: freteGratis } = calcularTaxa({ entrega, bairro, qtdMarmitas });
  const totalFinal = total + taxa;

  const pratos = itens.filter((i) => i.tipo === "prato");

  function enviar() {
    if (!nome.trim()) return setErro("Por favor, informe seu nome.");
    if (entrega === "entrega" && !endereco.trim()) return setErro("Informe o endereço de entrega.");
    if (entrega === "entrega" && !bairro.trim()) return setErro("Informe o bairro de entrega.");
    if (marmitas.some((i) => encerrado(i.chave))) {
      return setErro("Seu pedido tem marmitas de um dia que não aceita mais pedidos. Remova-as para continuar.");
    }
    setErro("");

    const linhas: string[] = [];
    linhas.push(`*🍲 NOVO PEDIDO — ${config.nome}*`);
    linhas.push("");
    linhas.push(`*Nome:* ${nome}`);

    if (marmitas.length) {
      linhas.push("");
      linhas.push("*🍱 MARMITAS*");
      marmitas.forEach((i) =>
        linhas.push(`• ${i.quantidade}x ${i.nome}\n   _${i.detalhe}_ — ${formatarPreco(i.preco * i.quantidade)}`)
      );
    }
    if (pratos.length) {
      linhas.push("");
      linhas.push("*🍰 PRATOS / DOCES*");
      pratos.forEach((i) =>
        linhas.push(`• ${i.quantidade} ${i.detalhe} — ${i.nome} — ${formatarPreco(i.preco * i.quantidade)}`)
      );
    }

    linhas.push("");
    linhas.push(`Subtotal: ${formatarPreco(total)}`);
    if (taxa > 0) linhas.push(`Taxa de entrega: ${formatarPreco(taxa)}`);
    if (freteGratis) linhas.push("Taxa de entrega: Grátis");
    linhas.push(`*TOTAL: ${formatarPreco(totalFinal)}*`);
    linhas.push("");
    if (entrega === "entrega") {
      linhas.push(`*🛵 Entrega:* ${endereco}`);
      linhas.push(`*📍 Bairro:* ${bairro.trim()}`);
    } else {
      linhas.push("*🏠 Retirada no local*");
    }
    linhas.push(`*💳 Pagamento:* ${pagamento}${pagamento === "Dinheiro" && troco ? ` (troco para ${troco})` : ""}`);
    if (obs.trim()) linhas.push(`*📝 Observações:* ${obs}`);
    if (pagamento === "Pix") {
      linhas.push("");
      linhas.push("_📎 Segue o comprovante do Pix._");
    }

    const link = linkWhatsApp(linhas.join("\n"));
    window.open(link, "_blank");

    // Registra o pedido no painel (se falhar, o pedido pelo WhatsApp segue normal)
    fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        nome,
        entrega,
        endereco,
        bairro,
        pagamento,
        troco: pagamento === "Dinheiro" ? troco : "",
        obs,
        itens: itens.map(({ chave, tipo, nome, detalhe, quantidade }) => ({ chave, tipo, nome, detalhe, quantidade })),
      }),
    }).catch(() => {});

    setEnviado({ link, total: totalFinal, pix: pagamento === "Pix" });
    limpar();
    setObs("");
    setTroco("");
  }

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={() => setAberto(false)} />

      <aside className="relative w-full max-w-md h-full bg-creme shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 h-16 border-b border-creme-escuro">
          <h2 className="text-2xl font-extrabold">Meu pedido</h2>
          <button
            onClick={() => setAberto(false)}
            className="w-10 h-10 rounded-full hover:bg-creme-escuro text-xl"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {itens.length === 0 && enviado ? (
            <div className="space-y-4 py-6">
              <div className="text-center">
                <p className="text-5xl mb-3">✅</p>
                <p className="text-xl font-extrabold">Pedido enviado!</p>
                <p className="text-cafe-claro text-sm mt-1">Termine de enviar a mensagem na conversa do WhatsApp.</p>
                <a href={enviado.link} target="_blank" className="mt-2 inline-block text-sm font-bold text-tomate underline">
                  O WhatsApp não abriu? Toque aqui
                </a>
              </div>
              {enviado.pix && <PagamentoPix valor={enviado.total} />}
              <button
                onClick={() => {
                  setEnviado(null);
                  setAberto(false);
                }}
                className="w-full rounded-full border-2 border-cafe/20 py-2.5 font-bold"
              >
                Fazer um novo pedido
              </button>
            </div>
          ) : itens.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-3">🍽️</p>
              <p className="font-bold">Seu pedido está vazio</p>
              <p className="text-cafe-claro text-sm mt-1">Escolha suas marmitas, salgados ou doces.</p>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {itens.map((i) => (
                  <li key={i.chave} className="bg-white rounded-2xl p-3 shadow-sm">
                    <div className="flex justify-between gap-2">
                      <div>
                        <p className="font-bold leading-tight">{i.nome}</p>
                        <p className="text-xs text-cafe-claro">{i.detalhe}</p>
                        {encerrado(i.chave) && (
                          <p className="mt-1 text-xs font-bold text-tomate">⏰ {encerrado(i.chave)} — remova este item</p>
                        )}
                      </div>
                      <button
                        onClick={() => remover(i.chave)}
                        className="text-xs text-tomate font-bold h-fit"
                      >
                        remover
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <Quantidade pequeno valor={i.quantidade} onChange={(v) => alterarQuantidade(i.chave, v)} />
                      <span className="font-extrabold">{formatarPreco(i.preco * i.quantidade)}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <button onClick={limpar} className="text-sm text-cafe-claro underline">
                Limpar pedido
              </button>

              {/* Dados do cliente */}
              <div className="space-y-3 border-t border-creme-escuro pt-4">
                <label className="block">
                  <span className="text-sm font-bold">Seu nome *</span>
                  <input
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5 outline-tomate"
                    placeholder="Como podemos te chamar?"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  {(["entrega", "retirada"] as const).map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => setEntrega(op)}
                      className={`rounded-xl py-2.5 font-bold border-2 transition ${
                        entrega === op ? "border-tomate bg-tomate/10 text-tomate" : "border-creme-escuro bg-white"
                      }`}
                    >
                      {op === "entrega" ? "🛵 Entrega" : "🏠 Retirar"}
                    </button>
                  ))}
                </div>

                {entrega === "entrega" && (
                  <>
                    <label className="block">
                      <span className="text-sm font-bold">Endereço *</span>
                      <input
                        value={endereco}
                        onChange={(e) => setEndereco(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5 outline-tomate"
                        placeholder="Rua, número, complemento"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-bold">Bairro *</span>
                      <input
                        value={bairro}
                        onChange={(e) => setBairro(e.target.value)}
                        list="bairros-frete-gratis"
                        className="mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5 outline-tomate"
                        placeholder="Qual é o seu bairro?"
                      />
                      <datalist id="bairros-frete-gratis">
                        {config.bairrosFreteGratis.map((b) => (
                          <option key={b} value={b} />
                        ))}
                      </datalist>
                    </label>
                  </>
                )}

                <label className="block">
                  <span className="text-sm font-bold">Pagamento</span>
                  <select
                    value={pagamento}
                    onChange={(e) => setPagamento(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5"
                  >
                    {pagamentos.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>

                {pagamento === "Pix" && <PagamentoPix valor={totalFinal} />}

                {pagamento === "Dinheiro" && (
                  <input
                    value={troco}
                    onChange={(e) => setTroco(e.target.value)}
                    className="w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5"
                    placeholder="Troco para quanto? (opcional)"
                  />
                )}

                <label className="block">
                  <span className="text-sm font-bold">Observações</span>
                  <textarea
                    value={obs}
                    onChange={(e) => setObs(e.target.value)}
                    rows={2}
                    className="mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5"
                    placeholder="Ex: sem cebola, horário de entrega..."
                  />
                </label>
              </div>
            </>
          )}
        </div>

        {itens.length > 0 && (
          <div className="border-t border-creme-escuro p-5 bg-white space-y-2">
            {freteGratis && (
              <div className="flex justify-between text-sm font-bold text-oliva">
                <span>Taxa de entrega</span>
                <span>Grátis</span>
              </div>
            )}
            {taxa > 0 && (
              <div className="flex justify-between text-sm text-cafe-claro">
                <span>Taxa de entrega</span>
                <span>{formatarPreco(taxa)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-extrabold">
              <span>Total</span>
              <span>{formatarPreco(totalFinal)}</span>
            </div>
            {pagamento === "Pix" && (
              <p className="text-xs font-bold text-tomate">
                📎 Depois de pagar, envie o comprovante do Pix na conversa do WhatsApp.
              </p>
            )}
            {erro && <p className="text-sm text-tomate font-bold">{erro}</p>}
            <button
              onClick={enviar}
              className="w-full rounded-full bg-[#25D366] text-white font-extrabold py-3.5 text-lg hover:brightness-95 transition"
            >
              💬 Enviar pedido no WhatsApp
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
