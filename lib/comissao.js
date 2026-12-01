/* Comissão de parceiro. Puro: lido pela tela e pelo servidor.

   Decisão do Ricardo (01/12/2026): a comissão nasce do RECEBIDO, não do
   contratado. No setor público contrato assinado não é dinheiro na conta.
   O que saiu para o parceiro é lançamento de custo com parceiro_id; o resto
   é calculado aqui, nunca gravado. */

import { ehLead } from './funil.js';
import { somarPorTipo } from './financeiro.js';

function numero(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

const centavos = (v) => Math.round(v * 100) / 100;
const fatia = (base, pct) => centavos((numero(base) * numero(pct)) / 100);

/** Receita com pago_em: o que de fato entrou. */
export function recebido(lancamentos) {
  return lancamentos.reduce(
    (t, l) => (l.tipo === 'receita' && l.pago_em ? t + numero(l.valor) : t),
    0
  );
}

/** Custos daquele parceiro já pagos. */
function pagoAo(lancamentos, parceiroId) {
  return lancamentos.reduce(
    (t, l) => (l.tipo === 'custo' && l.pago_em && l.parceiro_id === parceiroId ? t + numero(l.valor) : t),
    0
  );
}

/**
 * Os seis números de um vínculo negócio × parceiro.
 * `percentual` vem como no banco: 10 quer dizer 10%.
 */
export function comissaoDoVinculo(negocio, lancamentos, vinculo) {
  const rec = recebido(lancamentos);
  const prevista = negocio?.etapa === 'Perdido' ? 0 : fatia(negocio?.valor_previsto, vinculo.percentual);
  const devida = fatia(rec, vinculo.percentual);
  const paga = centavos(pagoAo(lancamentos, vinculo.parceiro_id));
  return {
    recebido: rec,
    prevista,
    devida,
    paga,
    aPagar: centavos(Math.max(0, devida - paga)),
    condicionada: centavos(Math.max(0, prevista - devida)),
  };
}

export function situacaoDaComissao(negocio, c) {
  if (ehLead(negocio) && c.condicionada > 0) return 'Estimativa de lead';
  if (c.aPagar > 0) return c.paga > 0 ? 'Parcialmente paga' : 'A pagar';
  if (c.condicionada > 0) return 'Aguardando recebimento';
  if (c.paga > 0) return 'Paga';
  return 'Sem comissão';
}

export function somarComissoes(lista) {
  const s = (k) => centavos(lista.reduce((t, c) => t + numero(c[k]), 0));
  return { prevista: s('prevista'), paga: s('paga'), aPagar: s('aPagar'), condicionada: s('condicionada') };
}

/**
 * Margem em %, como lib/financeiro.js#margem, com a comissão dentro.
 *
 * A base é a receita LANÇADA, a mesma da margem de sempre. A comissão entra
 * sobre essa mesma base — se entrasse sobre valor_previsto, um projeto com só
 * a primeira parcela lançada mostraria margem negativa. Por parceiro conta o
 * maior entre o previsto e o já pago; o custo lançado com parceiro_id fica
 * fora dos "outros custos" para não somar duas vezes.
 */
export function margemComComissao(lancamentos, vinculos) {
  const receita = somarPorTipo(lancamentos, 'receita');
  if (receita === 0) return null;
  const outros = somarPorTipo(lancamentos.filter((l) => !l.parceiro_id), 'custo');
  const comissao = vinculos.reduce(
    (t, v) => t + Math.max(fatia(receita, v.percentual), pagoAo(lancamentos, v.parceiro_id)),
    0
  );
  return Math.round(((receita - outros - comissao) / receita) * 100);
}

/** Trava: baixar o percentual não pode deixar a devida menor que a paga. */
export function percentualPermitido(c, novoPercentual) {
  return fatia(c.recebido, novoPercentual) >= c.paga;
}

/** Trava: vínculo com pagamento registrado não sai. */
export function vinculoRemovivel(c) {
  return !(c.paga > 0);
}

/** Percentual digitado ("10", "7,5") → número de 0 a 100, ou null. */
export function percentualDeTexto(bruto) {
  const s = String(bruto ?? '').replace('%', '').replace(',', '.').trim();
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return n >= 0 && n <= 100 ? n : null;
}
