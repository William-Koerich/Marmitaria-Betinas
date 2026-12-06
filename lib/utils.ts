import { config } from "@/data/cardapio";

export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function linkWhatsApp(mensagem: string) {
  return `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

/** Mostra só o que não estiver marcado com disponivel: false */
export function disponiveis<T extends { disponivel?: boolean }>(lista: T[]) {
  return lista.filter((item) => item.disponivel !== false);
}
