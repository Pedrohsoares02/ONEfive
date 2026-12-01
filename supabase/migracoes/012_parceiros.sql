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

-- Linha do tempo do negócio: vínculo criado e percentual alterado.
create function public.registrar_evento_parceiro() returns trigger
language plpgsql security definer set search_path = '' as $$
declare nome_parceiro text;
begin
  select p.nome into nome_parceiro from public.parceiro p where p.id = new.parceiro_id;
  if tg_op = 'INSERT' then
    insert into public.evento (negocio_id, acao, detalhe, autor_id)
    values (new.negocio_id, 'Parceiro vinculado', nome_parceiro || ', ' || new.percentual || '%', auth.uid());
  elsif old.percentual is distinct from new.percentual then
    insert into public.evento (negocio_id, acao, detalhe, autor_id)
    values (new.negocio_id, 'Percentual do parceiro alterado',
            nome_parceiro || ': ' || old.percentual || '% para ' || new.percentual || '%', auth.uid());
  end if;
  return new;
end $$;

revoke all on function public.registrar_evento_parceiro() from public, anon, authenticated;

create trigger evento_negocio_parceiro
  after insert or update on public.negocio_parceiro
  for each row execute function public.registrar_evento_parceiro();

-- Comissão paga: o gatilho financeiro_evento já registra todo lançamento
-- ("Custo lançado"). Um gatilho a mais duplicaria a linha; então o mesmo
-- registrar_evento() passa a reconhecer o custo com parceiro_id. Corpo
-- idêntico ao de 003_historico (lido do banco em 01/12/2026), exceto o ramo
-- marcado com "parceiro".
create or replace function public.registrar_evento()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_negocio uuid; v_tarefa uuid; v_acao text; v_detalhe text;
begin
  if TG_TABLE_NAME = 'negocio' then
    v_negocio := new.id;
    if TG_OP = 'INSERT' then
      v_acao := 'Negócio criado'; v_detalhe := new.titulo;
    elsif old.etapa is distinct from new.etapa then
      v_acao := 'Etapa alterada'; v_detalhe := old.etapa || ' para ' || new.etapa;
    elsif old.colina is distinct from new.colina then
      v_acao := 'Colina';
      v_detalhe := coalesce(old.colina::text || '%', 'posição sugerida') || ' → ' || new.colina::text || '%';
    elsif old.observacoes is distinct from new.observacoes then
      v_acao := 'Observações alteradas'; v_detalhe := null;
    elsif (old.titulo, old.valor_previsto, old.dono_id, old.prazo)
       is distinct from (new.titulo, new.valor_previsto, new.dono_id, new.prazo) then
      v_acao := 'Negócio atualizado';
      v_detalhe := concat_ws(', ',
        case when old.titulo        is distinct from new.titulo        then 'título' end,
        case when old.valor_previsto is distinct from new.valor_previsto then 'valor' end,
        case when old.dono_id       is distinct from new.dono_id       then 'dono' end,
        case when old.prazo         is distinct from new.prazo         then 'prazo' end);
    else
      return new;
    end if;

  elsif TG_TABLE_NAME = 'tarefa' then
    v_negocio := new.negocio_id; v_tarefa := new.id;
    if TG_OP = 'INSERT' then
      v_acao := 'Tarefa criada'; v_detalhe := new.titulo;
    elsif old.coluna is distinct from new.coluna then
      v_acao := case when new.coluna = 'Feito' then 'Tarefa concluída' else 'Tarefa movida' end;
      v_detalhe := new.titulo || ': ' || old.coluna || ' para ' || new.coluna;
    elsif old.depende_de is distinct from new.depende_de then
      v_acao := 'Dependência alterada'; v_detalhe := new.titulo;
    else
      return new;
    end if;

  elsif TG_TABLE_NAME = 'checkin' then
    v_negocio := new.negocio_id;
    v_acao := 'Check-in';
    v_detalhe := new.saude || coalesce(': ' || new.comentario, '');

  elsif TG_TABLE_NAME = 'financeiro' then
    v_negocio := new.negocio_id;
    if TG_OP = 'INSERT' and new.parceiro_id is not null and new.pago_em is not null then  -- parceiro
      v_acao := 'Comissão paga';
      v_detalhe := (select p.nome from public.parceiro p where p.id = new.parceiro_id)
                   || ' R$ ' || new.valor::text;
      insert into public.evento (negocio_id, tarefa_id, acao, detalhe, autor_id)
      values (v_negocio, null, v_acao, v_detalhe, auth.uid());
      return new;
    elsif TG_OP = 'UPDATE' and old.pago_em is null and new.pago_em is not null then
      v_acao := 'Parcela recebida';
    elsif TG_OP = 'INSERT' then
      v_acao := case when new.tipo = 'receita' then 'Receita lançada' else 'Custo lançado' end;
    else
      return new;
    end if;
    v_detalhe := coalesce(new.rubrica, new.descricao, '') || ' R$ ' || new.valor::text;
  end if;

  insert into public.evento (negocio_id, tarefa_id, acao, detalhe, autor_id)
  values (v_negocio, v_tarefa, v_acao, v_detalhe, auth.uid());
  return new;
end $function$;
