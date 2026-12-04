'use client';

import Link from 'next/link';

const dataBr = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

function dinheiro(valor) {
  const v = Number(valor);
  return valor != null && valor !== '' && Number.isFinite(v)
    ? 'R$ ' + v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })
    : null;
}

/* O repositório dos leads pausados: fechado por padrão, só o contador à
   vista. Ordem pela data de retomada — o que volta primeiro fica em cima.
   Na data, o lead sai daqui sozinho e reaparece na coluna de onde veio. */
export default function BlocoStandby({ negocios }) {
  if (negocios.length === 0) return null;
  const ordem = [...negocios].sort((a, b) => a.standby_ate.localeCompare(b.standby_ate));

  return (
    <details className="pn-standby">
      <summary>
        <span>Em standby</span>
        <span className="pn-col-n">{negocios.length}</span>
        <small>fora do funil e da previsão até a data de retomada</small>
      </summary>
      <ul>
        {ordem.map((n) => (
          <li key={n.id}>
            <Link href={'/painel/negocio/' + n.id}>
              <span className="pn-standby__quem">
                <b>{n.cliente?.nome || 'Sem cliente'}</b>
                <span>{n.titulo}</span>
              </span>
              <span className="pn-standby__motivo">{n.standby_motivo}</span>
              <span className="pn-standby__meta">
                <span className="pn-rel">{n.etapa}</span>
                <span className="pn-rel num">volta {dataBr(n.standby_ate)}</span>
                {dinheiro(n.valor_previsto) && <span className="num">{dinheiro(n.valor_previsto)}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
