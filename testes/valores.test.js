import test from 'node:test';
import assert from 'node:assert/strict';

import { numeroDeTexto, dataValida } from '../lib/valores.js';

test('numero aceita o jeito que a gente digita', () => {
  assert.equal(numeroDeTexto('38000'), 38000);
  assert.equal(numeroDeTexto('38.000'), 38000);
  assert.equal(numeroDeTexto('38.000,50'), 38000.5);
  assert.equal(numeroDeTexto('38000.50'), 38000.5);
  assert.equal(numeroDeTexto('R$ 1.200'), 1200);
  assert.equal(numeroDeTexto(1200), 1200);
});

test('numero recusa vazio, texto e negativo', () => {
  assert.equal(numeroDeTexto(''), null);
  assert.equal(numeroDeTexto('   '), null);
  assert.equal(numeroDeTexto(null), null);
  assert.equal(numeroDeTexto('abc'), null);
  assert.equal(numeroDeTexto('-5'), null);
});

test('data so passa no formato do banco e se existir no calendario', () => {
  assert.equal(dataValida('2026-11-14'), true);
  assert.equal(dataValida('2026-02-30'), false);
  assert.equal(dataValida('14/11/2026'), false);
  assert.equal(dataValida(''), false);
  assert.equal(dataValida(null), false);
});

import { quandoBr, detalheLegivel } from '../lib/valores.js';

test('quandoBr mostra no horário de Brasília, não em UTC', () => {
  assert.equal(quandoBr('2026-12-01T16:31:28.000Z'), '01/12/2026, 13:31');
});

test('detalheLegivel formata valor e percentual crus do banco', () => {
  assert.equal(detalheLegivel('Teste — apagar R$ 7200.00'), 'Teste — apagar R$ 7.200');
  assert.equal(detalheLegivel('Parcela 1 R$ 60000.50'), 'Parcela 1 R$ 60.000,5');
  assert.equal(detalheLegivel('Teste: 10.00% para 12.50%'), 'Teste: 10% para 12,5%');
  assert.equal(detalheLegivel('42% → 60%'), '42% → 60%');
  assert.equal(detalheLegivel(null), null);
});
