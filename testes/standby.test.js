import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emStandby, pedeRetomada, validarStandby } from '../lib/standby.js';
import { estaParado } from '../lib/parado.js';

const HOJE = '2026-12-04';

test('emStandby: só até a véspera da retomada', () => {
  assert.equal(emStandby({ standby_ate: '2026-12-05' }, HOJE), true);
  assert.equal(emStandby({ standby_ate: '2026-12-04' }, HOJE), false);
  assert.equal(emStandby({ standby_ate: null }, HOJE), false);
});

test('pedeRetomada: voltou e ninguém mexeu desde a data', () => {
  const n = { standby_ate: '2026-12-01', ultimoEm: '2026-10-20T10:00:00Z' };
  assert.equal(pedeRetomada(n, HOJE), true);
  assert.equal(pedeRetomada({ ...n, ultimoEm: '2026-12-02T09:00:00Z' }, HOJE), false);
  assert.equal(pedeRetomada({ ...n, standby_ate: '2026-12-10' }, HOJE), false);
  assert.equal(pedeRetomada({ standby_ate: null }, HOJE), false);
});

test('estaParado: lead em standby não dispara alerta', () => {
  const velho = { etapa: 'Contato', ultimoEm: '2026-09-01' };
  assert.equal(estaParado(velho, HOJE), true);
  assert.equal(estaParado({ ...velho, standby_ate: '2027-01-10' }, HOJE), false);
});

test('validarStandby: motivo e data obrigatórios, data futura até um ano', () => {
  assert.equal(validarStandby({ motivo: ' ', ate: '2027-01-10' }, HOJE).ok, false);
  assert.equal(validarStandby({ motivo: 'x'.repeat(201), ate: '2027-01-10' }, HOJE).ok, false);
  assert.equal(validarStandby({ motivo: 'LOA', ate: '' }, HOJE).ok, false);
  assert.equal(validarStandby({ motivo: 'LOA', ate: HOJE }, HOJE).ok, false);
  assert.equal(validarStandby({ motivo: 'LOA', ate: '2028-01-10' }, HOJE).ok, false);
  assert.deepEqual(validarStandby({ motivo: ' aguardando LOA ', ate: '2027-01-10' }, HOJE), {
    ok: true, valor: { standby_motivo: 'aguardando LOA', standby_ate: '2027-01-10' },
  });
});
