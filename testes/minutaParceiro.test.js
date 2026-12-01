import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarContrato, faltasParaContrato, documentoValido, documentoFormatado } from '../lib/minutaParceiro.js';
import { contratoEmPdf } from '../lib/contratoPdf.js';

const P = { nome: 'Ana Lima', tipo: 'pessoa', documento: '529.982.247-25', endereco: 'Rua X, 10, Joinville/SC', email: 'ana@ex.com', percentual_padrao: '7.50', pagamento_tipo: 'pix' };
const O = { razao_social: 'ONE FIVE INOVAÇÃO E NEGÓCIOS LTDA', cnpj: '36.715.981/0001-09', cidade: 'Florianópolis/SC' };

test('contrato do advogado: partes preenchidas e percentual por extenso', () => {
  const c = montarContrato({ parceiro: { ...P, qualificacao: 'brasileira, casada, administradora' }, onefive: O, data: '2026-12-01' });
  const texto = c.blocos.map((b) => b.texto).join('\n');
  assert.equal(c.titulo, 'Contrato de Parceria Comercial com Remuneração por Êxito');
  assert.match(texto, /Ana Lima, brasileira, casada, administradora, inscrito\(a\) no CPF sob o nº 529\.982\.247-25, residente e domiciliado\(a\) em Rua X, 10, Joinville\/SC/);
  assert.match(texto, /receberá 7,5% \(sete vírgula cinco por cento\) da RECEITA LÍQUIDA/);
  assert.match(texto, /ONE FIVE INOVAÇÃO E NEGÓCIOS LTDA, pessoa jurídica de direito privado, inscrita no CNPJ sob o nº 36\.715\.981\/0001-09/);
  assert.match(texto, /Florianópolis\/SC, 01\/12\/2026\./);
});

test('o que falta sai como [a definir], nunca inventado', () => {
  const c = montarContrato({ parceiro: P, onefive: O, data: '2026-12-01' });
  const texto = c.blocos.map((b) => b.texto).join('\n');
  assert.match(texto, /na \[a definir\], endereço eletrônico \[a definir\], neste ato representada por \[a definir\]/);
  assert.doesNotMatch(texto, /\{|\}|undefined|null|xx|\[●\]/);
});

test('empresa: CNPJ, sede e representante', () => {
  const c = montarContrato({ parceiro: { ...P, tipo: 'empresa', documento: '11.222.333/0001-81', representante: 'João, CPF 1' }, onefive: O, data: '2026-12-01' });
  assert.match(c.blocos[1].texto, /pessoa jurídica de direito privado, inscrita no CNPJ sob o nº 11\.222\.333\/0001-81, com sede em Rua X, 10, Joinville\/SC, neste ato representada por João, CPF 1/);
});

test('porExtenso', async () => {
  const { porExtenso } = await import('../lib/minutaParceiro.js');
  assert.equal(porExtenso(10), 'dez');
  assert.equal(porExtenso(7.5), 'sete vírgula cinco');
  assert.equal(porExtenso(12.25), 'doze vírgula vinte e cinco');
  assert.equal(porExtenso(100), 'cem');
  assert.equal(porExtenso(21), 'vinte e um');
});

test('faltas para enviar', () => {
  assert.deepEqual(faltasParaContrato({ email: 'a@b.c', tem_documento: true, tem_endereco: true, tipo: 'pessoa', tem_qualificacao: true }), []);
  assert.deepEqual(faltasParaContrato({ tipo: null }), ['e-mail', 'CPF/CNPJ', 'endereço', 'tipo (pessoa ou empresa)']);
  assert.deepEqual(faltasParaContrato({ email: 'a', tem_documento: 1, tem_endereco: 1, tipo: 'empresa' }), ['representante legal']);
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
