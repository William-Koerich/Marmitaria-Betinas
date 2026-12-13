import { config } from "@/data/cardapio";

export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function linkWhatsApp(mensagem: string) {
  return `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

const simplificar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[^\p{L}\d]/gu, "")
    .toLowerCase();

/** Compara ignorando maiúsculas, acentos e espaços */
export function temFreteGratis(bairro: string) {
  return config.bairrosFreteGratis.some((b) => simplificar(bairro).includes(simplificar(b)));
}

/** Taxa de entrega do pedido (mesma regra no site e no painel) */
export function calcularTaxa({ entrega, bairro, qtdMarmitas }: { entrega: string; bairro: string; qtdMarmitas: number }) {
  if (entrega !== "entrega") return { taxa: 0, gratis: false };
  const gratis = temFreteGratis(bairro) || qtdMarmitas >= config.freteGratisAPartirDe;
  return { taxa: gratis ? 0 : config.taxaEntrega, gratis };
}

/** Data de hoje no horário de Brasília, no formato AAAA-MM-DD */
export function hojeISO(base = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(base);
}

/** "2026-12-14" → "14/12/2026" */
export function dataBR(iso: string) {
  return iso.split("-").reverse().join("/");
}

/** Mostra só o que não estiver marcado com disponivel: false */
export function disponiveis<T extends { disponivel?: boolean }>(lista: T[]) {
  return lista.filter((item) => item.disponivel !== false);
}
