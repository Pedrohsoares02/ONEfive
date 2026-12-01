-- Parceiros: quem indica negócio e recebe um percentual.
-- Plano: docs/crm-onefive-parceiros.md.
--
-- O que é gravado: o cadastro, o vínculo negócio × parceiro com o percentual
-- combinado, e o dinheiro que de fato saiu (lançamento de custo com
-- parceiro_id). Previsto, devido, a pagar e condicionado são calculados em
-- lib/comissao.js — nada disso vira coluna, senão desatualiza.
--
-- Sem CPF nem documento: nenhuma tela precisa deles.

create table public.parceiro (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(trim(nome)) between 1 and 120),
  tipo text check (tipo in ('pessoa', 'empresa')),
  vinculo text,
  email text,
  telefone text,
  percentual_padrao numeric(5,2) not null default 0
    check (percentual_padrao between 0 and 100),
  pagamento_tipo text check (pagamento_tipo in ('pix', 'conta')),
  -- Pix ou conta. Só vai ao navegador pela ação "Revelar" (lib/parceiros.js):
  -- as listas e a ficha nunca pedem esta coluna.
  pagamento_dado text,
  observacoes text,
  criado_em timestamptz not null default now()
);

create table public.negocio_parceiro (
  negocio_id uuid not null references public.negocio (id) on delete cascade,
  parceiro_id uuid not null references public.parceiro (id) on delete restrict,
  percentual numeric(5,2) not null check (percentual between 0 and 100),
  criado_em timestamptz not null default now(),
  primary key (negocio_id, parceiro_id)
);
create index negocio_parceiro_parceiro on public.negocio_parceiro (parceiro_id);

alter table public.financeiro
  add column parceiro_id uuid references public.parceiro (id) on delete restrict;
create index financeiro_parceiro on public.financeiro (parceiro_id) where parceiro_id is not null;

-- RLS no padrão das outras tabelas: o time lê e escreve, só admin apaga.
alter table public.parceiro enable row level security;
alter table public.negocio_parceiro enable row level security;

create policy parceiro_ler on public.parceiro for select to authenticated using (public.e_do_time());
create policy parceiro_criar on public.parceiro for insert to authenticated with check (public.e_do_time());
create policy parceiro_mudar on public.parceiro for update to authenticated
  using (public.e_do_time()) with check (public.e_do_time());
create policy parceiro_apagar on public.parceiro for delete to authenticated using (public.sou_admin());

create policy np_ler on public.negocio_parceiro for select to authenticated using (public.e_do_time());
create policy np_criar on public.negocio_parceiro for insert to authenticated with check (public.e_do_time());
create policy np_mudar on public.negocio_parceiro for update to authenticated
  using (public.e_do_time()) with check (public.e_do_time());
create policy np_apagar on public.negocio_parceiro for delete to authenticated using (public.sou_admin());

revoke all on public.parceiro, public.negocio_parceiro from anon;

-- Linha do tempo do negócio: vínculo criado, percentual alterado, comissão paga.
create function public.registrar_evento_parceiro() returns trigger
language plpgsql security definer set search_path = '' as $$
declare nome_parceiro text;
begin
  select p.nome into nome_parceiro from public.parceiro p where p.id = new.parceiro_id;

  if tg_table_name = 'negocio_parceiro' then
    if tg_op = 'INSERT' then
      insert into public.evento (negocio_id, acao, detalhe, autor_id)
      values (new.negocio_id, 'Parceiro vinculado', nome_parceiro || ', ' || new.percentual || '%', auth.uid());
    elsif old.percentual is distinct from new.percentual then
      insert into public.evento (negocio_id, acao, detalhe, autor_id)
      values (new.negocio_id, 'Percentual do parceiro alterado',
              nome_parceiro || ': ' || old.percentual || '% para ' || new.percentual || '%', auth.uid());
    end if;
  elsif new.parceiro_id is not null and new.pago_em is not null then
    insert into public.evento (negocio_id, acao, detalhe, autor_id)
    values (new.negocio_id, 'Comissão paga', nome_parceiro || ', R$ ' || new.valor, auth.uid());
  end if;
  return new;
end $$;

revoke all on function public.registrar_evento_parceiro() from public, anon, authenticated;

create trigger evento_negocio_parceiro
  after insert or update on public.negocio_parceiro
  for each row execute function public.registrar_evento_parceiro();

create trigger evento_comissao_paga
  after insert on public.financeiro
  for each row when (new.parceiro_id is not null)
  execute function public.registrar_evento_parceiro();
