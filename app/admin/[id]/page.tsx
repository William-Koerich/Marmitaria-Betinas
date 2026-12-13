import { notFound } from "next/navigation";
import { exigirLogin } from "@/lib/sessao";
import { hojeISO } from "@/lib/utils";
import { supabaseAdmin, TABELA_PEDIDOS, type Pedido } from "@/lib/supabase";
import FormPedido from "@/components/admin/FormPedido";
import BotaoExcluir from "@/components/admin/BotaoExcluir";

export default async function EditarPedidoPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirLogin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data } = await supabaseAdmin().from(TABELA_PEDIDOS).select("*").eq("id", id).maybeSingle<Pedido>();
  if (!data) notFound();
  const pedido = { ...data, taxa_entrega: Number(data.taxa_entrega), valor_total: Number(data.valor_total) };

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Editar pedido</h1>
        <BotaoExcluir id={pedido.id} />
      </div>
      <FormPedido pedido={pedido} hoje={hojeISO()} />
    </>
  );
}
