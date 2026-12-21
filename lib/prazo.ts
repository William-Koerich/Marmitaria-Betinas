import { config } from "@/data/cardapio";

/* Datas e horário das marmitas. Cada dia do cardápio aceita pedidos até a
   hora limite (config.horaLimitePedidos) do próprio dia, no horário de Brasília.
   Este arquivo roda no navegador e no servidor. */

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

/** Motivo de não aceitar pedidos para esse dia (AAAA-MM-DD), ou null se ainda dá para pedir */
export function motivoEncerrado(data: string, agora: Agora): string | null {
  if (data < agora.data) return "Esse dia já passou";
  if (data === agora.data && agora.minutos >= config.horaLimitePedidos * 60) {
    return `Pedidos para hoje encerrados às ${config.horaLimitePedidos}h`;
  }
  return null;
}

/** Data da marmita a partir da chave do carrinho ("marmita-2026-12-21-0-m") */
export function dataDaChave(chave: string) {
  return /^marmita-(\d{4}-\d{2}-\d{2})-/.exec(chave)?.[1] ?? null;
}

const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const meioDia = (data: string) => new Date(`${data}T12:00:00Z`);

/** "2026-12-21" → "Segunda" */
export const nomeDoDia = (data: string) => DIAS[meioDia(data).getUTCDay()];
/** "2026-12-21" → "21/12" */
export const diaMes = (data: string) => `${data.slice(8, 10)}/${data.slice(5, 7)}`;

export function somarDias(data: string, dias: number) {
  const d = meioDia(data);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Segunda-feira da semana dessa data */
export const segundaDaSemana = (data: string) => somarDias(data, -((meioDia(data).getUTCDay() + 6) % 7));

/** "Cardápio de 21/12 a 23/12" */
export function tituloCardapio(datas: string[]) {
  if (datas.length === 0) return "Cardápio da semana";
  const [ini, fim] = [datas[0], datas[datas.length - 1]];
  return ini === fim ? `Cardápio de ${diaMes(ini)}` : `Cardápio de ${diaMes(ini)} a ${diaMes(fim)}`;
}
