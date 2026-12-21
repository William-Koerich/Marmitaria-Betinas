/* =====================================================================
   🍲  CARDÁPIO DA MARMITARIA BETINA
   ---------------------------------------------------------------------
   Preços, salgados, doces e configurações do site.
   O cardápio da semana das marmitas é cadastrado no painel (/admin/cardapio).

   ✏️  Como alterar:
   - Troque os textos entre aspas "assim".
   - Preços são números com PONTO no lugar da vírgula: 22.90 (e não 22,90).
   - Para REMOVER um item, apague o bloco { ... } dele (inclusive a vírgula).
   - Para ADICIONAR, copie um bloco { ... } existente e cole logo abaixo.
   - Para ESCONDER um item sem apagar, coloque  disponivel: false
   ===================================================================== */

// ---------------------------------------------------------------------
// ⚙️ CONFIGURAÇÕES GERAIS
// ---------------------------------------------------------------------
export const config = {
  nome: "Marmitaria Betina",
  slogan: "Comida caseira feita com carinho",
  // WhatsApp que recebe os pedidos (somente números, com 55 + DDD)
  whatsapp: "5547992482927",
  whatsappExibicao: "(47) 99248-2927",
  cidade: "Santa Catarina",
  horarioPedidos: "Pedidos até as 10h do dia da entrega",
  horaLimitePedidos: 10, // depois dessa hora (de Brasília) não aceita marmita para o mesmo dia
  taxaEntrega: 5.0, // coloque 0 para entrega grátis
  bairrosFreteGratis: ["Itoupavazinha"], // bairros que não pagam taxa de entrega
  freteGratisAPartirDe: 5, // pedidos com essa quantidade de marmitas ou mais não pagam entrega
  pix: {
    chave: "5ccc032a-94a6-4570-97ab-f8f34e8ead21",
    nomeRecebedor: "Marmitaria Betina", // até 25 letras, sem acento
    cidade: "Blumenau", // até 15 letras, sem acento
  },
  instagram: "", // ex: "marmitariabetina" (deixe vazio para esconder)
};

// ---------------------------------------------------------------------
// 🍱 MARMITAS
// ---------------------------------------------------------------------
// O CARDÁPIO DA SEMANA agora é cadastrado no painel: /admin/cardapio
export const observacaoMarmitas = "Todas as marmitas acompanham arroz, feijão e salada.";

// Tamanhos e preços das marmitas
export const tamanhos = [
  { id: "p", nome: "Pequena (P)", descricao: "aprox. 550g + salada", preco: 18.0 },
  { id: "m", nome: "Média (M)", descricao: "aprox. 850g + salada", preco: 22.0 },
];

// ---------------------------------------------------------------------
// 🥟 PRATOS SALGADOS E 🍰 DOCES (encomendas para festas)
// ---------------------------------------------------------------------
// "unidade" é como o preço é cobrado: "cento", "unidade", "kg", "bandeja"...
// "minimo" é a quantidade mínima por pedido (opcional).
export const categoriasPratos = [
  {
    nome: "Salgados",
    emoji: "🥟",
    itens: [
      { id: "coxinha", nome: "Coxinha de frango", descricao: "Massa de batata, recheio cremoso.", preco: 90.0, unidade: "cento" },
      { id: "risoles", nome: "Risoles de carne", descricao: "", preco: 90.0, unidade: "cento" },
      { id: "kibe", nome: "Kibe", descricao: "", preco: 90.0, unidade: "cento" },
      { id: "empadinha", nome: "Empadinha de palmito", descricao: "", preco: 110.0, unidade: "cento" },
      { id: "torta-salgada", nome: "Torta salgada de frango", descricao: "Serve 12 pessoas.", preco: 85.0, unidade: "unidade" },
    ],
  },
  {
    nome: "Doces",
    emoji: "🍬",
    itens: [
      { id: "brigadeiro", nome: "Brigadeiro tradicional", descricao: "", preco: 100.0, unidade: "cento" },
      { id: "beijinho", nome: "Beijinho", descricao: "", preco: 100.0, unidade: "cento" },
      { id: "bicho-de-pe", nome: "Bicho de pé", descricao: "", preco: 100.0, unidade: "cento" },
      { id: "bolo-pote", nome: "Bolo de pote", descricao: "Sabores: ninho com morango, chocolate, prestígio.", preco: 12.0, unidade: "unidade", minimo: 5 },
    ],
  },
  {
    nome: "Bolos e Tortas",
    emoji: "🎂",
    itens: [
      { id: "bolo-festa", nome: "Bolo de festa", descricao: "Recheio e decoração a combinar.", preco: 75.0, unidade: "kg", minimo: 2 },
      { id: "torta-limao", nome: "Torta de limão", descricao: "", preco: 70.0, unidade: "unidade" },
      { id: "pave", nome: "Pavê de chocolate", descricao: "Travessa para 10 pessoas.", preco: 65.0, unidade: "unidade" },
    ],
  },
];

// ---------------------------------------------------------------------
// 🎉 EVENTOS E BUFFET
// ---------------------------------------------------------------------
export const servicosEventos = [
  {
    nome: "Buffet de Salgados e Doces",
    descricao: "Salgados fritos e assados, doces finos, bolo e bebidas. Ideal para aniversários e chás.",
    aPartirDe: 35.0, // preço por pessoa (coloque 0 para mostrar "Sob consulta")
  },
  {
    nome: "Almoço / Jantar Completo",
    descricao: "Entrada, 2 pratos principais, acompanhamentos e sobremesa. Perfeito para casamentos e confraternizações.",
    aPartirDe: 65.0,
  },
  {
    nome: "Coffee Break Empresarial",
    descricao: "Mini sanduíches, salgados, bolos, frutas, café e sucos para reuniões e eventos corporativos.",
    aPartirDe: 28.0,
  },
  {
    nome: "Festa sob medida",
    descricao: "Monte o cardápio do seu jeito. A gente conversa e prepara uma proposta personalizada.",
    aPartirDe: 0,
  },
];

export const tiposEvento = [
  "Aniversário",
  "Casamento",
  "Chá de bebê / revelação",
  "Confraternização",
  "Evento corporativo",
  "Batizado / Comunhão",
  "Outro",
];
