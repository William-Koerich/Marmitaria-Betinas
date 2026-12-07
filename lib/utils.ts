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

/** Mostra só o que não estiver marcado com disponivel: false */
export function disponiveis<T extends { disponivel?: boolean }>(lista: T[]) {
  return lista.filter((item) => item.disponivel !== false);
}
