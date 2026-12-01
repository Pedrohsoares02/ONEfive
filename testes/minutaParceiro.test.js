import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarContrato, faltasParaContrato, documentoValido, documentoFormatado } from '../lib/minutaParceiro.js';
import { contratoEmPdf } from '../lib/contratoPdf.js';

const P = { nome: 'Ana Lima', tipo: 'pessoa', documento: '529.982.247-25', endereco: 'Rua X, 10, Joinville/SC', email: 'ana@ex.com', percentual_padrao: '7.50', pagamento_tipo: 'pix' };
const O = { razao_social: null, cnpj: null, endereco: null, representante: 'Ricardo Soares' };

test('contrato preenche as partes e o percentual', () => {
  const c = montarContrato({ parceiro: P, onefive: O, cidade: 'Joinville/SC', data: '2026-12-01' });
  const texto = c.blocos.map((b) => b.texto).join('\n');
  assert.match(texto, /PARCEIRO: Ana Lima, pessoa física inscrita no CPF sob o nº 529\.982\.247-25/);
  assert.match(texto, /pagará ao PARCEIRO 7,5% sobre os valores efetivamente recebidos/);
  assert.match(texto, /por Pix/);
  assert.match(texto, /Joinville\/SC, 01\/12\/2026\./);
});

test('o que a minuta deixou em aberto sai como [a definir], nunca inventado', () => {
  const c = montarContrato({ parceiro: P, onefive: O, data: '2026-12-01' });
  const texto = c.blocos.map((b) => b.texto).join('\n');
  assert.match(texto, /ONEFIVE: \[a definir\], inscrita no CNPJ sob o nº \[a definir\]/);
  assert.match(texto, /foro da comarca de \[a definir\]/);
  assert.doesNotMatch(texto, /\{|\}|undefined|null/);
});

test('empresa vira CNPJ', () => {
  const c = montarContrato({ parceiro: { ...P, tipo: 'empresa', documento: '11.222.333/0001-81' }, onefive: O, data: '2026-12-01' });
  assert.match(c.blocos[2].texto, /pessoa jurídica inscrita no CNPJ sob o nº 11\.222\.333\/0001-81/);
});

test('faltas para enviar', () => {
  assert.deepEqual(faltasParaContrato({ email: 'a@b.c', tem_documento: true, tem_endereco: true, tipo: 'pessoa' }), []);
  assert.deepEqual(faltasParaContrato({ tipo: null }), ['e-mail', 'CPF/CNPJ', 'endereço', 'tipo (pessoa ou empresa)']);
});

test('documentoValido confere os dígitos de CPF e CNPJ', () => {
  assert.equal(documentoValido('529.982.247-25'), '52998224725');
  assert.equal(documentoValido('529.982.247-26'), null);
  assert.equal(documentoValido('111.111.111-11'), null);
  assert.equal(documentoValido('11.222.333/0001-81'), '11222333000181');
  assert.equal(documentoValido('11.222.333/0001-82'), null);
  assert.equal(documentoValido('123'), null);
  assert.equal(documentoFormatado('52998224725'), '529.982.247-25');
  assert.equal(documentoFormatado('11222333000181'), '11.222.333/0001-81');
});

test('o PDF sai com acentos e mais de uma página', async () => {
  const bytes = await contratoEmPdf(montarContrato({ parceiro: P, onefive: O, data: '2026-12-01' }));
  const cabeca = Buffer.from(bytes.slice(0, 5)).toString();
  assert.equal(cabeca, '%PDF-');
  const { PDFDocument } = await import('pdf-lib');
  assert.ok((await PDFDocument.load(bytes)).getPageCount() >= 2);
});
