-- Pedidos da Marmitaria Betina (site, WhatsApp, conhecidos...) para controle de caixa.
-- Acesso só pelo servidor do site (chave secreta). RLS ligado e sem políticas = nada público.

create table if not exists public.betina_pedidos (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  data date not null default (now() at time zone 'America/Sao_Paulo')::date,
  origem text not null default 'whatsapp'
    check (origem in ('site', 'whatsapp', 'conhecido', 'balcao', 'outro')),
  cliente text not null check (length(trim(cliente)) between 1 and 120),
  telefone text check (length(telefone) <= 40),
  itens text not null default '' check (length(itens) <= 4000),
  qtd_marmitas integer not null default 0 check (qtd_marmitas >= 0),
  entrega text not null default 'retirada' check (entrega in ('entrega', 'retirada')),
  endereco text check (length(endereco) <= 300),
  bairro text check (length(bairro) <= 120),
  taxa_entrega numeric(10, 2) not null default 0 check (taxa_entrega >= 0),
  valor_total numeric(10, 2) not null default 0 check (valor_total >= 0),
  forma_pagamento text not null default 'pix'
    check (forma_pagamento in ('pix', 'dinheiro', 'cartao', 'outro')),
  pago boolean not null default false,
  pago_em timestamptz,
  situacao text not null default 'confirmado'
    check (situacao in ('novo', 'confirmado', 'entregue', 'cancelado')),
  observacoes text check (length(observacoes) <= 2000)
);

create index if not exists betina_pedidos_data_idx on public.betina_pedidos (data desc, criado_em desc);
create index if not exists betina_pedidos_a_receber_idx on public.betina_pedidos (data) where not pago and situacao <> 'cancelado';

alter table public.betina_pedidos enable row level security;
revoke all on public.betina_pedidos from anon, authenticated;

create or replace function public.betina_pedidos_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em = now();
  -- registra quando foi pago (e limpa se desmarcar)
  if new.pago and (tg_op = 'INSERT' or not old.pago) then
    new.pago_em = coalesce(new.pago_em, now());
  elsif not new.pago then
    new.pago_em = null;
  end if;
  return new;
end;
$$;

drop trigger if exists betina_pedidos_atualizado_em on public.betina_pedidos;
create trigger betina_pedidos_atualizado_em
  before insert or update on public.betina_pedidos
  for each row execute function public.betina_pedidos_atualizado_em();
