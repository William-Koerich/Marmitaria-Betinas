# 🍲 Marmitaria Betina

Site de pedidos da Marmitaria Betina, feito com **Next.js 15 + React 19 + Tailwind CSS 4**.

- **🍱 Marmitas:** cardápio da semana, por dia, com tamanhos P/M
- **🍰 Pratos & Doces:** salgados, doces, bolos e tortas por encomenda
- **🎉 Eventos:** serviços de buffet e formulário de orçamento
- **🛒 Pedido:** o cliente monta o pedido, informa nome, entrega/retirada e pagamento, e tudo é enviado **formatado no WhatsApp (47) 99248-2927**

Não precisa de banco de dados nem de painel: o pedido fica salvo no navegador do cliente até ele enviar.

---

## ✏️ Como alterar o cardápio toda semana

Pelo **painel**: entre em `/admin` (botão **🔒 Painel** no rodapé do site) → **🍱 Cardápio**.

1. Escolha a semana (‹ Anterior / Próxima ›)
2. Em cada dia, preencha o **nome do prato** e **o que vem na marmita** (um item por linha).
   Dica: em **"Colar o cardápio inteiro"** você cola o texto do jeito que escreve no PDF e os dias são preenchidos sozinhos.
3. Dia em branco fica fechado. Clique em **Salvar** — o site atualiza na hora.

Pedidos de marmita para o mesmo dia são aceitos até as 10h (`horaLimitePedidos` em `data/cardapio.ts`).

Em **`data/cardapio.ts`** você também muda os **preços das marmitas** (`tamanhos`), os **salgados e doces** (`categoriasPratos`), os **serviços de eventos** (`servicosEventos`), a **taxa de entrega** e o **frete grátis**, a **chave Pix**, o **horário de pedidos** e o **número do WhatsApp** (`config`).

## 📸 Como adicionar fotos e vídeos de eventos

Coloque os arquivos na pasta **`public/eventos`** e publique. Eles aparecem sozinhos na página de Eventos.

- **Fotos:** JPG, PNG, WEBP, AVIF ou GIF. **Vídeos:** MP4 (recomendado), WEBM ou MOV
- Fotos **HEIC** do iPhone não aparecem: converta para JPG antes
- O **nome do arquivo vira a legenda**: `Casamento na praia.jpg`
- Para escolher a **ordem**, comece com um número: `01-Mesa de doces.jpg`, `02-Buffet.mp4`
- Prefira vídeos curtos: pelo site do GitHub o limite é de 25 MB por arquivo
- Para remover, apague o arquivo da pasta

As cores do site ficam em `app/globals.css`.

> 💡 **Dica:** dá para editar o arquivo direto pelo site do GitHub (ícone de lápis), sem instalar nada no computador.

---

## 🚀 Rodar no computador

Precisa do [Node.js](https://nodejs.org) 18.18 ou mais novo.

```bash
npm install
npm run dev
```

Abra http://localhost:3000

## 🌐 Publicar grátis (Vercel)

1. Suba esta pasta para um repositório no GitHub
2. Entre em https://vercel.com, clique em **Add New → Project** e escolha o repositório
3. Clique em **Deploy**. Pronto!

A partir daí, cada alteração salva no GitHub (como a troca do cardápio) atualiza o site sozinha.

---

## 📁 Estrutura

```
data/cardapio.ts        ← Preços, salgados, doces e configurações
app/
  page.tsx              Página inicial com as 3 opções
  marmitas/page.tsx     Cardápio da semana
  pratos-doces/page.tsx Salgados e doces
  eventos/page.tsx      Buffet e orçamento
  globals.css           Cores e fontes
components/
  Carrinho.tsx          Pedido + envio para o WhatsApp
  CardapioSemana.tsx    Cards dos dias da semana
  CartaoProduto.tsx     Card de salgado/doce
  GaleriaEventos.tsx    Galeria de fotos e vídeos
  FormEvento.tsx        Formulário de orçamento
  Header.tsx / Footer.tsx
public/eventos/         ← 📸 Fotos e vídeos dos eventos
lib/galeria.ts          Lê a pasta de fotos e vídeos
lib/utils.ts            Formatar preço e link do WhatsApp
```
