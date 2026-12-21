import { config } from "@/data/cardapio";
import { linkWhatsApp } from "@/lib/utils";

export default function Footer() {
  return (
    <footer className="bg-cafe text-creme mt-16">
      <div className="mx-auto max-w-5xl px-4 py-10 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="font-titulo text-2xl font-extrabold">🍲 {config.nome}</p>
          <p className="opacity-80 mt-1">{config.slogan}</p>
          <p className="opacity-80 text-sm mt-3">⏰ {config.horarioPedidos}</p>
        </div>
        <div className="sm:text-right space-y-2">
          <a
            href={linkWhatsApp("Olá! Vim pelo site da Marmitaria Betina 😊")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] text-white font-bold px-5 py-2.5 hover:brightness-95"
          >
            💬 WhatsApp {config.whatsappExibicao}
          </a>
          {config.instagram && (
            <p>
              <a
                href={`https://instagram.com/${config.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline opacity-80"
              >
                📸 @{config.instagram}
              </a>
            </p>
          )}
        </div>
      </div>
      <p className="text-center text-xs opacity-60 pb-6">
        © {new Date().getFullYear()} {config.nome}
        <span className="mx-2">•</span>
        <a href="/admin" className="rounded-full border border-creme/40 px-3 py-1 hover:bg-white/10">
          🔒 Painel
        </a>
      </p>
    </footer>
  );
}
