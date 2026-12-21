-- Cardápio das marmitas, um registro por dia. Editado pelo painel (/admin/cardapio).
-- pratos: [{"nome": "...", "descricao": "..."}]
create table if not exists public.betina_cardapio_dias (
  data date primary key,
  pratos jsonb not null default '[]'::jsonb check (jsonb_typeof(pratos) = 'array'),
  atualizado_em timestamptz not null default now()
);

alter table public.betina_cardapio_dias enable row level security;
revoke all on public.betina_cardapio_dias from anon, authenticated;

-- Cardápio que já estava no site (semana de 21/12)
insert into public.betina_cardapio_dias (data, pratos) values
  ('2026-12-21', '[{"nome": "Sobrecoxa desossada de forno + Bife acebolado", "descricao": "Arroz, feijão, macarrão, farofa, pão de alho assado de forno, sobrecoxa desossada de forno, bife acebolado e salada."}]'),
  ('2026-12-22', '[{"nome": "Carne de panela + Linguicinha", "descricao": "Arroz, feijão, polenta, farofa, batata doce, carne de panela, linguicinha e salada."}]'),
  ('2026-12-23', '[{"nome": "Strogonoff de frango + Bisteca suína empanada", "descricao": "Arroz, feijão, macarrão, farofa, purê de batata, strogonoff de frango, bisteca suína empanada e salada."}]')
on conflict (data) do nothing;
