import { cardapioSemana, config } from "@/data/cardapio";

/* Regra de horário das marmitas: cada dia do cardápio aceita pedidos até a
   hora limite (config.horaLimitePedidos) do próprio dia, no horário de Brasília. */

export type Agora = { data: string; minutos: number }; // data AAAA-MM-DD, minutos desde 0h

export function agoraBrasilia(base = new Date()): Agora {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(base)
      .map((x) => [x.type, x.value])
  );
  return { data: `${p.year}-${p.month}-${p.day}`, minutos: Number(p.hour) * 60 + Number(p.minute) };
}

/** "14/12" → "2026-12-14" (cuida da virada de ano entre dezembro e janeiro) */
export function dataCompleta(ddmm: string, hoje: string) {
  const [dia, mes] = ddmm.split("/").map(Number);
  const mesHoje = Number(hoje.slice(5, 7));
  let ano = Number(hoje.slice(0, 4));
  if (mes === 1 && mesHoje === 12) ano++;
  if (mes === 12 && mesHoje === 1) ano--;
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/** Motivo de não aceitar pedidos para esse dia, ou null se ainda dá para pedir */
export function motivoEncerrado(ddmm: string, agora: Agora): string | null {
  const data = dataCompleta(ddmm, agora.data);
  if (data < agora.data) return "Esse dia já passou";
  if (data === agora.data && agora.minutos >= config.horaLimitePedidos * 60) {
    return `Pedidos para hoje encerrados às ${config.horaLimitePedidos}h`;
  }
  return null;
}

/** Dia do cardápio a partir da chave do carrinho ("marmita-Segunda-0-m") */
export function diaDaChave(chave: string) {
  return cardapioSemana.find((d) => chave.startsWith(`marmita-${d.dia}-`));
}
