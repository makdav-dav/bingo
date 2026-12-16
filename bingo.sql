-- Rodar no SQL Editor do Supabase
create table if not exists bingo_cartelas (
  id bigint generated always as identity primary key,
  nome text not null,
  numeros int[] not null,
  marcados int[] not null default '{}',
  bingo boolean not null default false,
  created_at timestamptz default now()
);
create table if not exists bingo_sorteio (
  numero int primary key,
  created_at timestamptz default now()
);
alter table bingo_cartelas enable row level security;
alter table bingo_sorteio enable row level security;
drop policy if exists bingo_cartelas_all on bingo_cartelas;
drop policy if exists bingo_sorteio_all on bingo_sorteio;
create policy bingo_cartelas_all on bingo_cartelas for all to anon, authenticated using (true) with check (true);
create policy bingo_sorteio_all on bingo_sorteio for all to anon, authenticated using (true) with check (true);
grant all on bingo_cartelas, bingo_sorteio to anon, authenticated;
