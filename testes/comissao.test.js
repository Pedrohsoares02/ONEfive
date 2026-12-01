import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  comissaoDoVinculo, situacaoDaComissao, margemComComissao,
  percentualPermitido, vinculoRemovivel, somarComissoes,
} from '../lib/comissao.js';

const P = 'p1';
const NEGOCIO = { valor_previsto: '180000.00', etapa: 'Em andamento' };
const LANC = [
  { tipo: 'receita', valor: '60000.00', pago_em: '2026-10-01' },
  { tipo: 'receita', valor: '60000.00', pago_em: null },
  { tipo: 'custo', valor: '4000.00', pago_em: '2026-10-02', parceiro_id: P },
  { tipo: 'custo', valor: '9000.00', pago_em: null },
  { tipo: 'custo', valor: '500.00', pago_em: null, parceiro_id: P }, // ainda não saiu: não conta como paga
];

test('vínculo: recebido, prevista, devida, paga, a pagar e condicionada', () => {
  const c = comissaoDoVinculo(NEGOCIO, LANC, { parceiro_id: P, percentual: '10.00' });
  assert.deepEqual(c, {
    recebido: 60000, prevista: 18000, devida: 6000, paga: 4000, aPagar: 2000, condicionada: 12000,
  });
});

test('Perdido não tem comissão prevista, mas o que já foi recebido continua devido', () => {
  const c = comissaoDoVinculo({ ...NEGOCIO, etapa: 'Perdido' }, LANC, { parceiro_id: P, percentual: 10 });
  assert.equal(c.prevista, 0);
  assert.equal(c.condicionada, 0);
  assert.equal(c.aPagar, 2000);
});

test('pagamento de outro parceiro não abate', () => {
  const c = comissaoDoVinculo(NEGOCIO, LANC, { parceiro_id: 'p2', percentual: 5 });
  assert.equal(c.paga, 0);
  assert.equal(c.aPagar, 3000);
});

test('pagou mais do que o devido: a pagar é zero, nunca negativo', () => {
  const c = comissaoDoVinculo(NEGOCIO, LANC, { parceiro_id: P, percentual: 5 });
  assert.equal(c.devida, 3000);
  assert.equal(c.aPagar, 0);
});

test('valor sem previsão e sem receita: tudo zero', () => {
  const c = comissaoDoVinculo({ valor_previsto: null, etapa: 'Contato' }, [], { parceiro_id: P, percentual: 10 });
  assert.deepEqual(c, { recebido: 0, prevista: 0, devida: 0, paga: 0, aPagar: 0, condicionada: 0 });
});

test('centavos arredondados: 7,5% de 33.333,33', () => {
  const c = comissaoDoVinculo(
    { valor_previsto: '33333.33', etapa: 'Em andamento' },
    [{ tipo: 'receita', valor: '33333.33', pago_em: '2026-11-01' }],
    { parceiro_id: P, percentual: '7.50' }
  );
  assert.equal(c.prevista, 2500);
  assert.equal(c.devida, 2500);
});

test('situação', () => {
  const lead = { etapa: 'Proposta enviada' };
  const proj = { etapa: 'Em andamento' };
  assert.equal(situacaoDaComissao(lead, { aPagar: 0, paga: 0, condicionada: 900 }), 'Estimativa de lead');
  assert.equal(situacaoDaComissao(proj, { aPagar: 10, paga: 5, condicionada: 0 }), 'Parcialmente paga');
  assert.equal(situacaoDaComissao(proj, { aPagar: 10, paga: 0, condicionada: 50 }), 'A pagar');
  assert.equal(situacaoDaComissao(proj, { aPagar: 0, paga: 5, condicionada: 50 }), 'Aguardando recebimento');
  assert.equal(situacaoDaComissao(proj, { aPagar: 0, paga: 0, condicionada: 50 }), 'Aguardando recebimento');
  assert.equal(situacaoDaComissao(proj, { aPagar: 0, paga: 5, condicionada: 0 }), 'Paga');
  assert.equal(situacaoDaComissao(proj, { aPagar: 0, paga: 0, condicionada: 0 }), 'Sem comissão');
});

test('margem: custo de comissão lançado não entra duas vezes', () => {
  // receita 120.000; outros custos 9.000; comissão 10% de 120.000 = 12.000
  // (os 4.500 lançados com parceiro_id estão dentro dos 12.000)
  const vinculos = [{ parceiro_id: P, percentual: 10 }];
  assert.equal(margemComComissao(LANC, vinculos), Math.round(((120000 - 9000 - 12000) / 120000) * 100));
});

test('margem: se já pagou mais que o previsto, conta o pago', () => {
  const lanc = [
    { tipo: 'receita', valor: 1000, pago_em: '2026-01-01' },
    { tipo: 'custo', valor: 300, pago_em: '2026-01-02', parceiro_id: P },
  ];
  assert.equal(margemComComissao(lanc, [{ parceiro_id: P, percentual: 10 }]), 70);
});

test('margem sem vínculo é a margem de sempre; sem receita é null', () => {
  assert.equal(margemComComissao([{ tipo: 'receita', valor: 100 }, { tipo: 'custo', valor: 14 }], []), 86);
  assert.equal(margemComComissao([{ tipo: 'custo', valor: 14 }], []), null);
});

test('trava: percentual não pode deixar a devida abaixo da paga', () => {
  assert.equal(percentualPermitido({ recebido: 60000, paga: 4000 }, 10), true);
  assert.equal(percentualPermitido({ recebido: 60000, paga: 4000 }, 6), false);
  assert.equal(percentualPermitido({ recebido: 60000, paga: 3600 }, 6), true);
  assert.equal(percentualPermitido({ recebido: 0, paga: 0 }, 0), true);
});

test('trava: vínculo com pagamento não sai', () => {
  assert.equal(vinculoRemovivel({ paga: 0 }), true);
  assert.equal(vinculoRemovivel({ paga: 1 }), false);
});

test('somarComissoes junta os números de vários vínculos', () => {
  const s = somarComissoes([
    { prevista: 10, devida: 5, paga: 2, aPagar: 3, condicionada: 5 },
    { prevista: 1, devida: 1, paga: 1, aPagar: 0, condicionada: 0 },
  ]);
  assert.deepEqual(s, { prevista: 11, paga: 3, aPagar: 3, condicionada: 5 });
});

test('percentualDeTexto aceita 10, 7,5 e 12.25%; recusa fora de 0–100 e lixo', async () => {
  const { percentualDeTexto } = await import('../lib/comissao.js');
  assert.equal(percentualDeTexto('10'), 10);
  assert.equal(percentualDeTexto('7,5'), 7.5);
  assert.equal(percentualDeTexto('12.25%'), 12.25);
  assert.equal(percentualDeTexto('101'), null);
  assert.equal(percentualDeTexto('-1'), null);
  assert.equal(percentualDeTexto('dez'), null);
  assert.equal(percentualDeTexto(''), null);
});
