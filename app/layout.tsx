import type { Metadata } from "next";
import "./globals.css";
import { CarrinhoProvider } from "@/components/CarrinhoContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Carrinho from "@/components/Carrinho";
import { config } from "@/data/cardapio";

export const metadata: Metadata = {
  title: `${config.nome} — Marmitas, Salgados, Doces e Eventos`,
  description: `${config.slogan}. Peça marmitas da semana, salgados e doces para festas e buffet para eventos.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800&family=Nunito:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <CarrinhoProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <Carrinho />
        </CarrinhoProvider>
      </body>
    </html>
  );
}
