"use client";

import { useState } from "react";
import { servicosEventos, tiposEvento, config } from "@/data/cardapio";
import { linkWhatsApp } from "@/lib/utils";

const campo = "mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5";

export default function FormEvento() {
  const [f, setF] = useState({
    nome: "",
    tipo: tiposEvento[0],
    servico: servicosEventos[0]?.nome ?? "",
    data: "",
    convidados: "",
    local: "",
    detalhes: "",
  });
  const [erro, setErro] = useState("");

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!f.nome.trim() || !f.data || !f.convidados) {
      return setErro("Preencha nome, data e número de convidados.");
    }
    setErro("");
    const dataBR = f.data.split("-").reverse().join("/");
    const msg = [
      `*🎉 ORÇAMENTO DE EVENTO — ${config.nome}*`,
      "",
      `*Nome:* ${f.nome}`,
      `*Tipo de evento:* ${f.tipo}`,
      `*Serviço de interesse:* ${f.servico}`,
      `*Data:* ${dataBR}`,
      `*Convidados:* ${f.convidados}`,
      f.local && `*Local:* ${f.local}`,
      f.detalhes && `*Detalhes:* ${f.detalhes}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(linkWhatsApp(msg), "_blank");
  }

  return (
    <form onSubmit={enviar} className="mt-12 rounded-3xl bg-cafe text-creme p-6 sm:p-8">
      <h2 className="text-3xl font-extrabold">Solicite um orçamento</h2>
      <p className="opacity-80 mt-1">Preencha e envie pelo WhatsApp. Respondemos rapidinho!</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 text-cafe">
        <label className="block">
          <span className="text-sm font-bold text-creme">Seu nome *</span>
          <input value={f.nome} onChange={set("nome")} className={campo} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-creme">Tipo de evento</span>
          <select value={f.tipo} onChange={set("tipo")} className={campo}>
            {tiposEvento.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-creme">Serviço de interesse</span>
          <select value={f.servico} onChange={set("servico")} className={campo}>
            {servicosEventos.map((s) => (
              <option key={s.nome}>{s.nome}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-creme">Data do evento *</span>
          <input type="date" value={f.data} onChange={set("data")} className={campo} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-creme">Nº de convidados *</span>
          <input type="number" min={1} value={f.convidados} onChange={set("convidados")} className={campo} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-creme">Local / cidade</span>
          <input value={f.local} onChange={set("local")} className={campo} />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-bold text-creme">Conte mais sobre o evento</span>
          <textarea
            value={f.detalhes}
            onChange={set("detalhes")}
            rows={3}
            className={campo}
            placeholder="Horário, preferências, restrições alimentares..."
          />
        </label>
      </div>

      {erro && <p className="mt-3 font-bold text-orange-300">{erro}</p>}

      <button
        type="submit"
        className="mt-6 w-full sm:w-auto rounded-full bg-[#25D366] text-white font-extrabold px-8 py-3.5 text-lg hover:brightness-95"
      >
        💬 Enviar pedido de orçamento
      </button>
    </form>
  );
}
