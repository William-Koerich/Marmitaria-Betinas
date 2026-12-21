import Link from "next/link";
import { config } from "@/data/cardapio";
import { tituloCardapio } from "@/lib/prazo";
import { cardapioAtualSeguro } from "@/lib/cardapio-db";

export const revalidate = 300;

const opcoesBase = [
  {
    href: "/marmitas",
    emoji: "🍱",
    titulo: "Marmitas",
    texto: "Almoço caseiro todo dia. Confira o cardápio da semana e monte seu pedido.",
    destaque: "",
    cor: "from-tomate to-tomate-escuro",
  },
  {
    href: "/pratos-doces",
    emoji: "🍰",
    titulo: "Pratos & Doces",
    texto: "Salgados, doces, bolos e tortas por encomenda para a sua festa.",
    destaque: "Encomendas",
    cor: "from-oliva to-[#3f6212]",
  },
  {
    href: "/eventos",
    emoji: "🎉",
    titulo: "Eventos",
    texto: "Buffet completo para aniversários, casamentos e eventos da empresa.",
    destaque: "Solicite orçamento",
    cor: "from-cafe-claro to-cafe",
  },
];

export default async function Home() {
  const dias = await cardapioAtualSeguro();
  const opcoes = opcoesBase.map((o) =>
    o.href === "/marmitas" ? { ...o, destaque: dias.length ? tituloCardapio(dias.map((d) => d.data)) : "Cardápio em breve" } : o
  );
  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="text-center py-14 sm:py-20">
        <p className="inline-block rounded-full bg-creme-escuro px-4 py-1 text-sm font-bold text-cafe-claro">
          👩‍🍳 Cozinha caseira
        </p>
        <h1 className="mt-4 text-4xl sm:text-6xl font-extrabold text-tomate leading-tight">
          {config.nome}
        </h1>
        <p className="mt-3 text-lg sm:text-xl text-cafe-claro">{config.slogan}</p>
        <Link
          href="/marmitas"
          className="mt-8 inline-block rounded-full bg-tomate text-white font-extrabold px-8 py-4 text-lg shadow-lg shadow-tomate/30 hover:bg-tomate-escuro transition"
        >
          Ver cardápio da semana →
        </Link>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {opcoes.map((o) => (
          <Link
            key={o.href}
            href={o.href}
            className={`group rounded-3xl bg-gradient-to-br ${o.cor} text-white p-7 shadow-lg hover:-translate-y-1 transition`}
          >
            <span className="text-5xl">{o.emoji}</span>
            <h2 className="mt-4 text-3xl font-extrabold">{o.titulo}</h2>
            <p className="mt-2 opacity-90">{o.texto}</p>
            <span className="mt-5 inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-bold">
              {o.destaque}
            </span>
            <p className="mt-4 font-bold group-hover:translate-x-1 transition">Acessar →</p>
          </Link>
        ))}
      </section>

      <section className="mt-14 grid gap-4 sm:grid-cols-3 text-center">
        {[
          ["1", "Escolha", "Navegue pelo cardápio e adicione o que quiser."],
          ["2", "Revise", "Confira o pedido, informe entrega e pagamento."],
          ["3", "Envie", "O pedido chega pronto no nosso WhatsApp. 💬"],
        ].map(([n, t, d]) => (
          <div key={n} className="rounded-2xl bg-white p-5 shadow-sm">
            <span className="mx-auto grid place-items-center w-10 h-10 rounded-full bg-tomate text-white font-extrabold">
              {n}
            </span>
            <p className="mt-2 font-extrabold text-lg">{t}</p>
            <p className="text-sm text-cafe-claro">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
