import { exigirUsuario, ehAdmin } from './sessao.js';
import { textoLimpo, ehIdentificador } from './valores.js';
import { listarLancamentosDe } from './consultas.js';
import {
  comissaoDoVinculo, percentualDeTexto, percentualPermitido, vinculoRemovivel,
} from './comissao.js';
import { documentoValido } from './minutaParceiro.js';

/* Leitura e gravação de parceiros. Só servidor: puxa a sessão.
   A conta da comissão mora em lib/comissao.js, que a tela também lê. */

export const RUBRICA_COMISSAO = 'Comissão de parceiro';

// Nunca inclui pagamento_dado: esse só sai por revelarPagamento. Documento e
// endereço são lidos para virar só "tem / não tem" antes de sair do servidor.
const CAMPOS = 'id, nome, tipo, vinculo, email, telefone, percentual_padrao, pagamento_tipo, observacoes';

function conferirId(id, oque) {
  if (!ehIdentificador(id)) throw new Error(oque + ' inválido.');
}

function exigirPercentual(bruto) {
  const p = percentualDeTexto(bruto);
  if (p === null) throw new Error('Percentual inválido: use um número de 0 a 100.');
  return p;
}

/* Converte o formulário do cadastro. `parcial` deixa de fora o que não veio
   (o cadastro rápido manda só nome e percentual). */
function cadastroDe(dados) {
  const nome = textoLimpo(dados?.nome);
  if (!nome) throw new Error('Diga o nome do parceiro.');
  if (nome.length > 120) throw new Error('Nome longo demais.');

  const tipo = textoLimpo(dados?.tipo);
  if (tipo !== null && !['pessoa', 'empresa'].includes(tipo)) throw new Error('Tipo inválido.');

  const email = textoLimpo(dados?.email);
  if (email !== null && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('E-mail inválido.');

  const pagamentoDado = textoLimpo(dados?.pagamentoDado);
  const pagamentoTipo = pagamentoDado ? textoLimpo(dados?.pagamentoTipo) : null;
  if (pagamentoDado && !['pix', 'conta'].includes(pagamentoTipo)) {
    throw new Error('Diga se o dado de pagamento é Pix ou conta.');
  }

  const documentoBruto = textoLimpo(dados?.documento);
  const documento = documentoBruto ? documentoValido(documentoBruto) : null;
  if (documentoBruto && !documento) throw new Error('CPF ou CNPJ inválido.');

  return {
    nome,
    tipo,
    documento,
    endereco: textoLimpo(dados?.endereco),
    qualificacao: textoLimpo(dados?.qualificacao),
    representante: textoLimpo(dados?.representante),
    vinculo: textoLimpo(dados?.vinculo),
    email,
    telefone: textoLimpo(dados?.telefone),
    percentual_padrao: exigirPercentual(dados?.percentual),
    pagamento_tipo: pagamentoTipo,
    pagamento_dado: pagamentoDado,
    observacoes: textoLimpo(dados?.observacoes),
  };
}

export async function criarParceiro(cliente, dados) {
  const registro = cadastroDe(dados);
  await exigirUsuario(cliente);
  const { data, error } = await cliente.from('parceiro').insert(registro).select('id, nome, percentual_padrao').single();
  if (error) throw new Error('Não foi possível cadastrar o parceiro.');
  return { parceiro: data };
}

/* Edição do cadastro. Dado de pagamento em branco quer dizer "não mexer":
   a tela não recebe o dado atual, então não tem como devolvê-lo. */
export async function salvarParceiro(cliente, parceiroId, dados) {
  conferirId(parceiroId, 'Parceiro');
  const registro = cadastroDe(dados);
  if (!registro.pagamento_dado) {
    delete registro.pagamento_dado;
    delete registro.pagamento_tipo;
  }
  // mesma regra: a tela não recebe documento nem endereço, em branco = manter
  if (!registro.documento) delete registro.documento;
  if (!registro.endereco) delete registro.endereco;
  if (!registro.qualificacao) delete registro.qualificacao;
  if (!registro.representante) delete registro.representante;
  await exigirUsuario(cliente);
  const { error } = await cliente.from('parceiro').update(registro).eq('id', parceiroId);
  if (error) throw new Error('Não foi possível salvar o cadastro.');
  return { ok: true };
}

export async function revelarPagamento(cliente, parceiroId) {
  conferirId(parceiroId, 'Parceiro');
  await exigirUsuario(cliente);
  const { data, error } = await cliente
    .from('parceiro').select('pagamento_tipo, pagamento_dado, documento, endereco, qualificacao, representante').eq('id', parceiroId).maybeSingle();
  if (error || !data) throw new Error('Não foi possível ler o dado de pagamento.');
  return {
    tipo: data.pagamento_tipo, dado: data.pagamento_dado, documento: data.documento, endereco: data.endereco,
    qualificacao: data.qualificacao, representante: data.representante,
  };
}

/** Cadastro para a lista de escolha do formulário. */
export async function listarParceirosParaEscolha(cliente) {
  const { data, error } = await cliente.from('parceiro').select('id, nome, percentual_padrao').order('nome');
  if (error) throw new Error('Não foi possível ler os parceiros.');
  return data ?? [];
}

/* Lista ou ficha: parceiros com os vínculos, cada vínculo já com o negócio e
   os lançamentos que a conta precisa. Duas idas ao banco, não uma por linha. */
export async function lerParceiros(cliente, parceiroId = null) {
  if (parceiroId) conferirId(parceiroId, 'Parceiro');
  let q = cliente
    .from('parceiro')
    .select(
      CAMPOS + ', documento, endereco, qualificacao, representante, negocio_parceiro (negocio_id, parceiro_id, percentual, negocio:negocio_id (id, codigo, titulo, etapa, valor_previsto, cliente:cliente_id (nome)))'
    )
    .order('nome');
  if (parceiroId) q = q.eq('id', parceiroId);
  const { data, error } = await q;
  if (error) throw new Error('Não foi possível ler os parceiros.');

  const parceiros = data ?? [];
  const ids = [...new Set(parceiros.flatMap((p) => p.negocio_parceiro.map((v) => v.negocio_id)))];
  const lancamentos = await listarLancamentosDe(cliente, ids);

  return parceiros.map(({ negocio_parceiro, documento, endereco, qualificacao, representante, ...p }) => ({
    ...p,
    tem_documento: Boolean(documento),
    tem_endereco: Boolean(endereco),
    tem_qualificacao: Boolean(qualificacao),
    tem_representante: Boolean(representante),
    vinculos: negocio_parceiro.map((v) => ({
      negocio: v.negocio,
      percentual: Number(v.percentual),
      comissao: comissaoDoVinculo(
        v.negocio, lancamentos.filter((l) => l.negocio_id === v.negocio_id), v
      ),
    })),
  }));
}

/** Vínculos de um negócio, com o nome do parceiro. */
export async function lerVinculos(cliente, negocioId) {
  const { data, error } = await cliente
    .from('negocio_parceiro')
    .select('parceiro_id, percentual, parceiro:parceiro_id (nome)')
    .eq('negocio_id', negocioId)
    .order('criado_em');
  if (error) throw new Error('Não foi possível ler os parceiros do negócio.');
  return (data ?? []).map((v) => ({ ...v, percentual: Number(v.percentual) }));
}

export async function vincularParceiro(cliente, negocioId, parceiroId, bruto) {
  conferirId(negocioId, 'Negócio');
  conferirId(parceiroId, 'Parceiro');
  const percentual = exigirPercentual(bruto);
  await exigirUsuario(cliente);
  const { error } = await cliente
    .from('negocio_parceiro').insert({ negocio_id: negocioId, parceiro_id: parceiroId, percentual });
  if (error?.code === '23505') throw new Error('Este parceiro já está no negócio.');
  if (error) throw new Error('Não foi possível vincular o parceiro.');
  return { ok: true };
}

/* A conta de um vínculo lida do banco, para as travas valerem no servidor
   e não só na tela. */
async function situacaoNoBanco(cliente, negocioId) {
  const [{ data: negocio }, { data: lancamentos, error }] = await Promise.all([
    cliente.from('negocio').select('etapa, valor_previsto').eq('id', negocioId).maybeSingle(),
    cliente.from('financeiro').select('tipo, valor, pago_em, parceiro_id').eq('negocio_id', negocioId),
  ]);
  if (error || !negocio) throw new Error('Não foi possível ler o financeiro do negócio.');
  return { negocio, lancamentos: lancamentos ?? [] };
}

export async function mudarPercentual(cliente, negocioId, parceiroId, bruto) {
  conferirId(negocioId, 'Negócio');
  conferirId(parceiroId, 'Parceiro');
  const percentual = exigirPercentual(bruto);
  await exigirUsuario(cliente);

  const { negocio, lancamentos } = await situacaoNoBanco(cliente, negocioId);
  const c = comissaoDoVinculo(negocio, lancamentos, { parceiro_id: parceiroId, percentual });
  if (!percentualPermitido(c, percentual)) {
    throw new Error('Esse percentual deixaria a comissão devida menor que o valor já pago.');
  }

  const { error } = await cliente
    .from('negocio_parceiro').update({ percentual })
    .eq('negocio_id', negocioId).eq('parceiro_id', parceiroId);
  if (error) throw new Error('Não foi possível mudar o percentual.');
  return { ok: true };
}

export async function desvincularParceiro(cliente, negocioId, parceiroId) {
  conferirId(negocioId, 'Negócio');
  conferirId(parceiroId, 'Parceiro');
  const pessoa = await exigirUsuario(cliente);
  // RLS só deixa admin apagar, e delete barrado volta sem erro: avisar aqui.
  if (!ehAdmin(pessoa)) throw new Error('Só quem é admin pode remover um parceiro do negócio.');

  const { negocio, lancamentos } = await situacaoNoBanco(cliente, negocioId);
  const c = comissaoDoVinculo(negocio, lancamentos, { parceiro_id: parceiroId, percentual: 0 });
  if (!vinculoRemovivel(c)) throw new Error('Este vínculo tem pagamento registrado e não pode sair.');

  const { error } = await cliente
    .from('negocio_parceiro').delete().eq('negocio_id', negocioId).eq('parceiro_id', parceiroId);
  if (error) throw new Error('Não foi possível remover o parceiro.');
  return { ok: true };
}

/* Apaga o parceiro. Só admin, e só sem histórico: vínculo com negócio,
   comissão lançada ou contrato real seguram o cadastro (o banco também
   segura, por restrict). Contratos de teste (sandbox) saem junto. */
export async function apagarParceiro(cliente, parceiroId) {
  conferirId(parceiroId, 'Parceiro');
  const pessoa = await exigirUsuario(cliente);
  if (!ehAdmin(pessoa)) throw new Error('Só quem é admin pode apagar um parceiro.');

  const conta = (tabela, filtro) =>
    filtro(cliente.from(tabela).select('*', { count: 'exact', head: true }).eq('parceiro_id', parceiroId))
      .then(({ count, error }) => { if (error) throw new Error('Não foi possível conferir o histórico do parceiro.'); return count ?? 0; });

  const [vinculos, lancamentos, contratos] = await Promise.all([
    conta('negocio_parceiro', (q) => q),
    conta('financeiro', (q) => q),
    conta('contrato_parceiro', (q) => q.eq('sandbox', false)),
  ]);
  if (vinculos) throw new Error('Este parceiro está em ' + vinculos + (vinculos === 1 ? ' negócio' : ' negócios') + '. Remova os vínculos antes.');
  if (lancamentos) throw new Error('Este parceiro tem comissão lançada no financeiro e não pode ser apagado.');
  if (contratos) throw new Error('Este parceiro tem contrato registrado e não pode ser apagado.');

  const { error: e1 } = await cliente.from('contrato_parceiro').delete().eq('parceiro_id', parceiroId).eq('sandbox', true);
  if (e1) throw new Error('Não foi possível apagar os contratos de teste.');
  const { data, error } = await cliente.from('parceiro').delete().eq('id', parceiroId).select('id');
  if (error || !data?.length) throw new Error('Não foi possível apagar o parceiro.');
  return { ok: true };
}

/* "Marcar como paga": lança o que está a pagar agora como custo pago hoje.
   O valor é recalculado aqui — o da tela pode estar velho.
   shortcut: ler e inserir não é atômico; dois cliques simultâneos de pessoas
   diferentes lançariam duas vezes. Com 3 pessoas e o botão travado enquanto
   grava, não compensa uma função no banco — evoluir se aparecer duplicado. */
export async function pagarComissao(cliente, negocioId, parceiroId) {
  conferirId(negocioId, 'Negócio');
  conferirId(parceiroId, 'Parceiro');
  await exigirUsuario(cliente);

  const { data: vinculo } = await cliente
    .from('negocio_parceiro').select('percentual')
    .eq('negocio_id', negocioId).eq('parceiro_id', parceiroId).maybeSingle();
  if (!vinculo) throw new Error('Este parceiro não está no negócio.');

  const { negocio, lancamentos } = await situacaoNoBanco(cliente, negocioId);
  const c = comissaoDoVinculo(negocio, lancamentos, { parceiro_id: parceiroId, percentual: vinculo.percentual });
  if (c.aPagar <= 0) throw new Error('Não há comissão a pagar agora.');

  const hoje = new Date().toISOString().slice(0, 10);
  const { error } = await cliente.from('financeiro').insert({
    negocio_id: negocioId,
    tipo: 'custo',
    rubrica: RUBRICA_COMISSAO,
    valor: c.aPagar,
    vencimento: hoje,
    pago_em: hoje,
    parceiro_id: parceiroId,
  });
  if (error) throw new Error('Não foi possível registrar o pagamento.');
  return { ok: true, valor: c.aPagar };
}
