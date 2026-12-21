import { agoraBrasilia } from "@/lib/prazo";
import { supabaseAdmin } from "@/lib/supabase";

/* Cardápio das marmitas guardado no Supabase (tabela betina_cardapio_dias).
   Só roda no servidor. Editado pelo painel em /admin/cardapio. */

export const TABELA_CARDAPIO = "betina_cardapio_dias";

export type PratoDia = { nome: string; descricao: string; itens?: string[] };
export type DiaCardapio = { data: string; pratos: PratoDia[] };

/** Dias de hoje em diante (o que aparece no site) */
export async function cardapioAtual(): Promise<DiaCardapio[]> {
  const { data, error } = await supabaseAdmin()
    .from(TABELA_CARDAPIO)
    .select("data, pratos")
    .gte("data", agoraBrasilia().data)
    .order("data")
    .limit(7);
  if (error) throw new Error(error.message);
  return (data ?? []).filter((d) => d.pratos.length > 0);
}

/** Dias entre duas datas (para o painel) */
export async function cardapioEntre(de: string, ate: string): Promise<DiaCardapio[]> {
  const { data, error } = await supabaseAdmin()
    .from(TABELA_CARDAPIO)
    .select("data, pratos")
    .gte("data", de)
    .lte("data", ate)
    .order("data");
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Lê o cardápio sem derrubar a página se o banco falhar */
export async function cardapioAtualSeguro() {
  try {
    return await cardapioAtual();
  } catch (e) {
    console.error("[cardapio] erro ao carregar", e);
    return [];
  }
}
