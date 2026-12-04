'use server';

import { revalidatePath } from 'next/cache';

import { criarClienteServidor } from '@/lib/supabase/servidor.js';
import { moverEtapa, criarNegocio, salvarCampo, apagarNegocio, moverColina, definirStandby } from '@/lib/negocios.js';
import {
  criarTarefa, moverTarefa, renomearTarefa, apagarTarefa,
  ligarTarefa, moverBalao, arrumarFluxo, definirEspera, salvarTarefa,
} from '@/lib/tarefas.js';
import { criarLancamento, apagarLancamento, receberLancamento } from '@/lib/lancamentos.js';
import { criarContato, salvarCampoContato, apagarContato } from '@/lib/contatos.js';
import {
  criarParceiro, salvarParceiro, revelarPagamento, vincularParceiro,
  mudarPercentual, desvincularParceiro, pagarComissao, apagarParceiro,
} from '@/lib/parceiros.js';
import { percentualDeTexto } from '@/lib/comissao.js';
import { enviarContrato, pdfDoContrato } from '@/lib/contratos.js';
import { ehRedirecionamento } from '@/lib/erros.js';

/* Toda ação volta { ok } ou { erro: <frase> }: a tela mostra a frase e
   desfaz o que tinha pintado na hora. Um redirecionamento (sessão vencida)
   não é erro de negócio e precisa subir, senão o Next não leva ao login. */
async function executar(tarefa) {
  try {
    const resultado = await tarefa(await criarClienteServidor());
    revalidatePath('/painel', 'layout');
    return { ok: true, ...(resultado ?? {}) };
  } catch (erro) {
    if (ehRedirecionamento(erro)) throw erro;
    return { erro: erro.message };
  }
}

export async function moverEtapaAcao(negocioId, novaEtapa) {
  const cliente = await criarClienteServidor();
  await moverEtapa(cliente, negocioId, novaEtapa);
  revalidatePath('/painel', 'layout');
  return { ok: true };
}

/* dados = { motivo, ate } para pausar; null para tirar do standby. */
export async function definirStandbyAcao(negocioId, dados) {
  return executar((c) => definirStandby(c, negocioId, dados));
}

/* Os parceiros escolhidos no formulário entram junto. O percentual é
   conferido antes de criar o negócio, para um erro não deixá-lo pela metade. */
export async function criarNegocioAcao(dados) {
  const parceiros = Array.isArray(dados?.parceiros) ? dados.parceiros : [];
  if (parceiros.some((p) => percentualDeTexto(p?.percentual) === null)) {
    return { erro: 'Percentual de parceiro inválido: use um número de 0 a 100.' };
  }
  return executar(async (c) => {
    const negocio = await criarNegocio(c, dados);
    for (const p of parceiros) await vincularParceiro(c, negocio.id, p.id, p.percentual);
    return negocio;
  });
}

export async function salvarCampoAcao(negocioId, campo, valor) {
  return executar((c) => salvarCampo(c, negocioId, campo, valor));
}

export async function apagarNegocioAcao(negocioId) {
  return executar((c) => apagarNegocio(c, negocioId));
}

export async function criarTarefaAcao(negocioId, dados) {
  return executar((c) => criarTarefa(c, negocioId, dados));
}

export async function moverTarefaAcao(tarefaId, coluna) {
  return executar((c) => moverTarefa(c, tarefaId, coluna));
}

export async function renomearTarefaAcao(tarefaId, titulo) {
  return executar((c) => renomearTarefa(c, tarefaId, titulo));
}

export async function apagarTarefaAcao(tarefaId) {
  return executar((c) => apagarTarefa(c, tarefaId));
}

export async function moverColinaAcao(negocioId, posicao) {
  return executar((c) => moverColina(c, negocioId, posicao));
}

export async function criarContatoAcao(clienteId, dados) {
  return executar((c) => criarContato(c, clienteId, dados));
}

export async function salvarCampoContatoAcao(contatoId, campo, valor) {
  return executar((c) => salvarCampoContato(c, contatoId, campo, valor));
}

export async function apagarContatoAcao(contatoId) {
  return executar((c) => apagarContato(c, contatoId));
}

export async function salvarTarefaAcao(dados) {
  return executar((c) => salvarTarefa(c, dados));
}

export async function definirEsperaAcao(tarefaId, quem) {
  return executar((c) => definirEspera(c, tarefaId, quem));
}

export async function ligarTarefaAcao(tarefaId, anteriorId) {
  return executar((c) => ligarTarefa(c, tarefaId, anteriorId));
}

export async function moverBalaoAcao(tarefaId, x, y) {
  return executar((c) => moverBalao(c, tarefaId, x, y));
}

export async function arrumarFluxoAcao(ids) {
  return executar((c) => arrumarFluxo(c, ids));
}

export async function criarLancamentoAcao(negocioId, dados) {
  return executar((c) => criarLancamento(c, negocioId, dados));
}

export async function apagarLancamentoAcao(lancamentoId) {
  return executar((c) => apagarLancamento(c, lancamentoId));
}

export async function receberLancamentoAcao(lancamentoId) {
  return executar((c) => receberLancamento(c, lancamentoId));
}

export async function criarParceiroAcao(dados) {
  return executar((c) => criarParceiro(c, dados));
}

export async function salvarParceiroAcao(parceiroId, dados) {
  return executar((c) => salvarParceiro(c, parceiroId, dados));
}

/* Não revalida a página: só devolve o dado para quem clicou em "Revelar". */
export async function revelarPagamentoAcao(parceiroId) {
  try {
    return { ok: true, ...(await revelarPagamento(await criarClienteServidor(), parceiroId)) };
  } catch (erro) {
    if (ehRedirecionamento(erro)) throw erro;
    return { erro: erro.message };
  }
}

export async function vincularParceiroAcao(negocioId, parceiroId, percentual) {
  return executar((c) => vincularParceiro(c, negocioId, parceiroId, percentual));
}

export async function mudarPercentualAcao(negocioId, parceiroId, percentual) {
  return executar((c) => mudarPercentual(c, negocioId, parceiroId, percentual));
}

export async function desvincularParceiroAcao(negocioId, parceiroId) {
  return executar((c) => desvincularParceiro(c, negocioId, parceiroId));
}

export async function pagarComissaoAcao(negocioId, parceiroId) {
  return executar((c) => pagarComissao(c, negocioId, parceiroId));
}

/* Prévia: o PDF volta em base64 para a tela abrir. Não envia nem grava. */
export async function previaContratoAcao(parceiroId) {
  try {
    const { pdf } = await pdfDoContrato(await criarClienteServidor(), parceiroId);
    return { ok: true, pdf: Buffer.from(pdf).toString('base64') };
  } catch (erro) {
    if (ehRedirecionamento(erro)) throw erro;
    return { erro: erro.message };
  }
}

export async function enviarContratoAcao(parceiroId) {
  return executar((c) => enviarContrato(c, parceiroId));
}

export async function apagarParceiroAcao(parceiroId) {
  return executar((c) => apagarParceiro(c, parceiroId));
}
