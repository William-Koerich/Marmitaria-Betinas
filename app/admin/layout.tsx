import type { Metadata } from "next";
import Link from "next/link";
import { config } from "@/data/cardapio";
import { logado } from "@/lib/sessao";
import { sair } from "./actions";

export const metadata: Metadata = {
  title: `Painel — ${config.nome}`,
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ok = await logado();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-cafe text-creme print:hidden">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between gap-3">
          <Link href="/admin" className="font-titulo text-lg font-extrabold">
            🍲 Painel<span className="hidden md:inline"> {config.nome}</span>
          </Link>
          {ok && (
            <nav className="flex items-center gap-1 text-sm font-bold">
              <Link href="/admin" className="rounded-full px-3 py-1.5 hover:bg-white/10">
                Pedidos
              </Link>
              <Link href="/admin/cardapio" className="rounded-full px-3 py-1.5 hover:bg-white/10">
                🍱 Cardápio
              </Link>
              <Link href="/admin/novo" className="rounded-full bg-tomate px-3 py-1.5 hover:bg-tomate-escuro">
                + Novo<span className="hidden sm:inline"> pedido</span>
              </Link>
              <form action={sair}>
                <button className="rounded-full px-3 py-1.5 hover:bg-white/10">Sair</button>
              </form>
            </nav>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
