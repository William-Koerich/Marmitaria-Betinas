import { exigirLogin } from "@/lib/sessao";
import { hojeISO } from "@/lib/utils";
import FormPedido from "@/components/admin/FormPedido";

export default async function NovoPedidoPage() {
  await exigirLogin();
  return (
    <>
      <h1 className="mb-5 text-3xl font-extrabold">Novo pedido</h1>
      <FormPedido hoje={hojeISO()} />
    </>
  );
}
