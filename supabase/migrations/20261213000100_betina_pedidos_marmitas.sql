-- Quantidade de marmitas por tamanho, ex: {"p": 2, "m": 1}
alter table public.betina_pedidos add column if not exists marmitas jsonb not null default '{}'::jsonb;
