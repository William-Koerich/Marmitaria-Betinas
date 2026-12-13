"use client";

import { excluirPedido } from "@/app/admin/actions";

export default function BotaoExcluir({ id }: { id: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (confirm("Excluir este pedido de vez? Para pedidos que não aconteceram, prefira a situação Cancelado.")) {
          excluirPedido(id);
        }
      }}
      className="rounded-full border-2 border-tomate px-4 py-1.5 text-sm font-bold text-tomate hover:bg-tomate hover:text-white"
    >
      Excluir
    </button>
  );
}
