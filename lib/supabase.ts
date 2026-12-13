import { createClient } from "@supabase/supabase-js";

/** Cliente com a chave secreta. Use SOMENTE no servidor (rotas, server actions, páginas do servidor). */
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !chave) throw new Error("Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY no .env.local / Vercel.");
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const TABELA_PEDIDOS = "betina_pedidos";

export type Pedido = {
  id: string;
  criado_em: string;
  data: string;
  origem: "site" | "whatsapp" | "conhecido" | "balcao" | "outro";
  cliente: string;
  telefone: string | null;
  itens: string;
  marmitas: Record<string, number>;
  qtd_marmitas: number;
  entrega: "entrega" | "retirada";
  endereco: string | null;
  bairro: string | null;
  taxa_entrega: number;
  valor_total: number;
  forma_pagamento: "pix" | "dinheiro" | "cartao" | "outro";
  pago: boolean;
  pago_em: string | null;
  situacao: "novo" | "confirmado" | "entregue" | "cancelado";
  observacoes: string | null;
};

export const ORIGENS = { site: "Site", whatsapp: "WhatsApp", conhecido: "Conhecido", balcao: "Balcão", outro: "Outro" } as const;
export const FORMAS = { pix: "Pix", dinheiro: "Dinheiro", cartao: "Cartão", outro: "Outro" } as const;
export const SITUACOES = { novo: "Novo (do site)", confirmado: "Confirmado", entregue: "Entregue", cancelado: "Cancelado" } as const;
