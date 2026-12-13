import { CarrinhoProvider } from "@/components/CarrinhoContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Carrinho from "@/components/Carrinho";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CarrinhoProvider>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <Carrinho />
    </CarrinhoProvider>
  );
}
