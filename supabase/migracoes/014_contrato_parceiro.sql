-- Contrato-quadro do parceiro, assinado pela Autentique.
--
-- documento (CPF/CNPJ, só dígitos) e endereço entram no cadastro só porque o
-- contrato precisa identificar as partes. Seguem a regra do dado de
-- pagamento: nenhuma lista ou ficha pede essas colunas; elas saem pelo
-- "Revelar" e pelo PDF, ambos no servidor.

alter table public.parceiro
  add column documento text check (documento ~ '^(\d{11}|\d{14})$'),
  add column endereco text;

create table public.contrato_parceiro (
  id uuid primary key default gen_random_uuid(),
  parceiro_id uuid not null references public.parceiro (id) on delete restrict,
  autentique_id text not null,
  sandbox boolean not null default false,
  situacao text not null default 'enviado' check (situacao in ('enviado', 'assinado', 'recusado')),
  enviado_por uuid references public.pessoa (id),
  enviado_em timestamptz not null default now(),
  concluido_em timestamptz
);
create index contrato_parceiro_parceiro on public.contrato_parceiro (parceiro_id);

alter table public.contrato_parceiro enable row level security;
create policy cp_ler on public.contrato_parceiro for select to authenticated using (public.e_do_time());
create policy cp_criar on public.contrato_parceiro for insert to authenticated with check (public.e_do_time());
create policy cp_mudar on public.contrato_parceiro for update to authenticated
  using (public.e_do_time()) with check (public.e_do_time());
create policy cp_apagar on public.contrato_parceiro for delete to authenticated using (public.sou_admin());

revoke all on public.contrato_parceiro from anon;
grant select, insert, update, delete on public.contrato_parceiro to authenticated;
