import Link from "next/link";
import { exigirLogin } from "@/lib/sessao";
import { agoraBrasilia, diaMes, segundaDaSemana, somarDias } from "@/lib/prazo";
import { cardapioEntre } from "@/lib/cardapio-db";
import EditorCardapio, { type DiaEditor } from "@/components/admin/EditorCardapio";

export const dynamic = "force-dynamic";

export default async function CardapioAdminPage({ searchParams }: { searchParams: Promise<{ semana?: string }> }) {
  await exigirLogin();
  const { semana: pedida } = await searchParams;

  // Padrão: semana atual; no sábado e domingo já abre a próxima
  const hoje = agoraBrasilia().data;
  const padrao = segundaDaSemana(somarDias(hoje, 2));
  const semana = pedida && /^\d{4}-\d{2}-\d{2}$/.test(pedida) ? segundaDaSemana(pedida) : padrao;
  const sabado = somarDias(semana, 5);

  const salvos = await cardapioEntre(semana, sabado);
  const dias: DiaEditor[] = Array.from({ length: 6 }, (_, i) => {
    const data = somarDias(semana, i);
    const prato = salvos.find((d) => d.data === data)?.pratos[0];
    const itens =
      prato?.itens ??
      (prato?.descricao
        ? prato.descricao.replace(/\.$/, "").split(/, | e (?=[^,]*$)/).map((x, j) => (j === 0 ? x : x.charAt(0).toUpperCase() + x.slice(1)))
        : []);
    return { data, nome: prato?.nome ?? "", itens: itens.join("\n") };
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Cardápio da semana</h1>
        <div className="flex items-center gap-2 text-sm font-bold">
          <Link href={`/admin/cardapio?semana=${somarDias(semana, -7)}`} className="rounded-full border-2 border-creme-escuro bg-white px-3 py-1.5">
            ‹ Anterior
          </Link>
          <span className="rounded-full bg-cafe px-4 py-1.5 text-creme">
            {diaMes(semana)} a {diaMes(sabado)}
          </span>
          <Link href={`/admin/cardapio?semana=${somarDias(semana, 7)}`} className="rounded-full border-2 border-creme-escuro bg-white px-3 py-1.5">
            Próxima ›
          </Link>
        </div>
      </div>
      <p className="mt-2 text-sm text-cafe-claro">
        Preencha os dias que vai abrir. Dia em branco não aparece no site. Ao salvar, o site atualiza na hora.
      </p>
      <EditorCardapio key={semana} semana={semana} dias={dias} />
    </>
  );
}
