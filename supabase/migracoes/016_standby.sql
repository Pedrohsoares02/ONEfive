-- Standby: o lead fica na etapa dele, mas sai do funil até a data de retomada.
-- Motivo e data andam juntos: ninguém pausa um lead sem dizer por quê e até quando.

alter table public.negocio
  add column standby_ate date,
  add column standby_motivo text,
  add constraint negocio_standby_par check ((standby_ate is null) = (standby_motivo is null)),
  add constraint negocio_standby_motivo_tam check (char_length(standby_motivo) between 1 and 200);

-- Linha do tempo: pôr e tirar de standby viram evento. Isso também zera o
-- relógio de "parado" a partir do momento da pausa. Mesma função de antes,
-- com um ramo novo logo depois da etapa.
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
    elsif (old.standby_ate, old.standby_motivo) is distinct from (new.standby_ate, new.standby_motivo) then
      if new.standby_ate is null then
        v_acao := 'Saiu do standby'; v_detalhe := null;
      else
        v_acao := 'Em standby';
        v_detalhe := 'até ' || to_char(new.standby_ate, 'DD/MM/YYYY') || ': ' || new.standby_motivo;
      end if;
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
