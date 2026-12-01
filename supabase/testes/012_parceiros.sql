-- Asserções da migração 012. Roda inteiro; qualquer falha lança exceção.
do $$
declare nid uuid; pid uuid; n int;
begin
  assert not has_table_privilege('anon', 'public.parceiro', 'select'), 'anon lê parceiro';
  assert not has_table_privilege('anon', 'public.negocio_parceiro', 'select'), 'anon lê vínculo';
  assert has_table_privilege('authenticated', 'public.parceiro', 'insert'), 'time sem insert em parceiro';
  assert has_table_privilege('authenticated', 'public.negocio_parceiro', 'insert'), 'time sem insert em vínculo';

  begin
    insert into public.parceiro (nome, percentual_padrao) values ('x', 101);
    assert false, 'CHECK de percentual nao barrou 101';
  exception when check_violation then null;
  end;

  insert into public.negocio (titulo, etapa) values ('teste parceiro', 'Contato') returning id into nid;
  insert into public.parceiro (nome, percentual_padrao) values ('Parceiro teste', 10) returning id into pid;
  insert into public.negocio_parceiro (negocio_id, parceiro_id, percentual) values (nid, pid, 10);
  update public.negocio_parceiro set percentual = 8 where negocio_id = nid;
  insert into public.financeiro (negocio_id, tipo, rubrica, valor, pago_em, parceiro_id)
    values (nid, 'custo', 'Comissão de parceiro', 100, current_date, pid);

  select count(*) into n from public.evento
   where negocio_id = nid and acao in ('Parceiro vinculado', 'Percentual do parceiro alterado', 'Comissão paga');
  assert n = 3, n || ' eventos de parceiro, esperava 3';
  select count(*) into n from public.evento where negocio_id = nid and acao = 'Custo lançado';
  assert n = 0, 'pagamento de comissão gerou também "Custo lançado"';

  begin
    delete from public.parceiro where id = pid;
    assert false, 'parceiro com vínculo foi apagado';
  exception when foreign_key_violation then null;
  end;

  delete from public.negocio where id = nid;  -- cascata leva vínculo e lançamento
  delete from public.parceiro where id = pid;
end $$;
select 'asserções 012 ok' as resultado;
