"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCarrinho } from "./CarrinhoContext";
import { config } from "@/data/cardapio";

const links = [
  { href: "/marmitas", label: "Marmitas", emoji: "🍱" },
  { href: "/pratos-doces", label: "Pratos & Doces", emoji: "🍰" },
  { href: "/eventos", label: "Eventos", emoji: "🎉" },
];

export default function Header() {
  const pathname = usePathname();
  const { totalItens, setAberto } = useCarrinho();

  return (
    <header className="sticky top-0 z-30 bg-creme/95 backdrop-blur border-b border-creme-escuro">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🍲</span>
            <span className="font-titulo text-lg sm:text-xl font-extrabold text-tomate leading-none">
              {config.nome}
            </span>
          </Link>

          <nav className="hidden md:flex gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-4 py-2 rounded-full font-bold transition ${
                  pathname === l.href ? "bg-tomate text-white" : "hover:bg-creme-escuro"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/admin"
              className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-cafe px-3 py-1.5 font-bold text-cafe hover:bg-cafe hover:text-creme transition"
            >
              🔒 Painel
            </Link>
            <button
              onClick={() => setAberto(true)}
              className="relative flex items-center gap-2 rounded-full bg-cafe text-creme px-4 py-2 font-bold hover:bg-cafe-claro transition"
              aria-label="Abrir pedido"
            >
              🛒 <span className="hidden sm:inline">Meu pedido</span>
              {totalItens > 0 && (
                <span className="absolute -top-2 -right-2 min-w-6 h-6 px-1 grid place-items-center rounded-full bg-tomate text-white text-xs">
                  {totalItens}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Navegação no celular */}
        <nav className="md:hidden flex gap-2 pb-3 overflow-x-auto">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-bold border transition ${
                pathname === l.href
                  ? "bg-tomate text-white border-tomate"
                  : "border-creme-escuro bg-white"
              }`}
            >
              {l.emoji} {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
