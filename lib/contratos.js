import { exigirUsuario } from './sessao.js';
import { ehIdentificador } from './valores.js';
import { montarContrato, faltasParaContrato, documentoFormatado } from './minutaParceiro.js';
import { contratoEmPdf } from './contratoPdf.js';
import { enviarParaAssinatura, lerDocumento, emSandbox } from './autentique.js';

/* Contrato-quadro do parceiro. Só servidor: lê documento e endereço, que
   nunca vão à tela, e fala com a Autentique. */

// shortcut: dados da ONE FIVE fixos no código (razão social, CNPJ e cidade
// vêm do modelo do advogado); null sai como [a definir] no PDF. Completar
// quando Ricardo passar endereço, e-mail e o representante legal.
export const ONEFIVE = {
  razao_social: 'ONE FIVE INOVAÇÃO E NEGÓCIOS LTDA',
  cnpj: '36.715.981/0001-09',
  cidade: 'Florianópolis/SC',
  endereco: null, // logradouro, número, complemento, bairro, CEP
  email: null,
  representante: null,
  representante_qualificacao: null, // nacionalidade, estado civil, profissão
  representante_cpf: null,
};

async function lerParceiroCompleto(cliente, parceiroId) {
  if (!ehIdentificador(parceiroId)) throw new Error('Parceiro inválido.');
  const { data, error } = await cliente
    .from('parceiro')
    .select('id, nome, tipo, email, percentual_padrao, documento, endereco, qualificacao, representante')
    .eq('id', parceiroId)
    .maybeSingle();
  if (error || !data) throw new Error('Não foi possível ler o parceiro.');
  return data;
}

/** O PDF do contrato com os dados de hoje, sem enviar a ninguém. */
export async function pdfDoContrato(cliente, parceiroId) {
  await exigirUsuario(cliente);
  const p = await lerParceiroCompleto(cliente, parceiroId);
  const contrato = montarContrato({
    parceiro: { ...p, documento: p.documento ? documentoFormatado(p.documento) : null },
    onefive: ONEFIVE,
    data: new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }),
  });
  return {
    pdf: await contratoEmPdf(contrato, { rodape: `${ONEFIVE.razao_social} · CNPJ ${ONEFIVE.cnpj}` }),
    parceiro: p,
  };
}

/* Gera e manda para assinatura: o parceiro e quem clicou assinam.
   Recusa se o cadastro deixaria lacuna nas Partes, ou se já há um contrato
   aberto ou assinado — um segundo envio seria um segundo contrato. */
export async function enviarContrato(cliente, parceiroId) {
  const pessoa = await exigirUsuario(cliente);
  const p = await lerParceiroCompleto(cliente, parceiroId);
  const faltas = faltasParaContrato({
    ...p, tem_documento: Boolean(p.documento), tem_endereco: Boolean(p.endereco),
    tem_qualificacao: Boolean(p.qualificacao), tem_representante: Boolean(p.representante),
  });
  if (faltas.length) throw new Error('Complete o cadastro antes: ' + faltas.join(', ') + '.');

  const { data: vigentes } = await cliente
    .from('contrato_parceiro').select('id').eq('parceiro_id', parceiroId).in('situacao', ['enviado', 'assinado']);
  if (vigentes?.length) throw new Error('Este parceiro já tem contrato enviado ou assinado.');

  const { pdf } = await pdfDoContrato(cliente, parceiroId);
  const autentiqueId = await enviarParaAssinatura({
    nome: 'Contrato de parceria — ' + p.nome,
    pdf,
    signatarios: [p.email, pessoa.email],
  });

  const { error } = await cliente.from('contrato_parceiro').insert({
    parceiro_id: parceiroId, autentique_id: autentiqueId, sandbox: emSandbox(), enviado_por: pessoa.id,
  });
  // O documento já existe na Autentique; sem a linha aqui ele some da tela.
  if (error) throw new Error('O contrato foi enviado, mas não foi registrado no painel. Avise antes de reenviar (id ' + autentiqueId + ').');
  return { ok: true };
}

/* Contratos do parceiro, com a situação atualizada na Autentique para os que
   ainda esperam assinatura.
   shortcut: consulta a Autentique a cada abertura da ficha (a documentação
   prefere webhook). Com poucos contratos e 3 usuários, cabe folgado no
   limite de 60 pedidos/min; evoluir para webhook se a lista crescer. */
export async function lerContratos(cliente, parceiroId) {
  const { data, error } = await cliente
    .from('contrato_parceiro')
    .select('id, autentique_id, sandbox, situacao, enviado_em, concluido_em')
    .eq('parceiro_id', parceiroId)
    .order('enviado_em', { ascending: false });
  if (error) throw new Error('Não foi possível ler os contratos.');

  return Promise.all((data ?? []).map(async (c) => {
    if (!process.env.AUTENTIQUE_TOKEN) return { ...c, pendentes: [], arquivo: null };
    try {
      const doc = await lerDocumento(c.autentique_id);
      const nova = doc.recusado ? 'recusado' : doc.assinado ? 'assinado' : 'enviado';
      if (nova !== c.situacao) {
        await cliente.from('contrato_parceiro')
          .update({ situacao: nova, concluido_em: nova === 'enviado' ? null : new Date().toISOString() })
          .eq('id', c.id);
      }
      return { ...c, situacao: nova, pendentes: doc.pendentes, arquivo: doc.arquivoAssinado };
    } catch {
      // Autentique fora do ar não derruba a ficha: mostra o que está gravado.
      return { ...c, pendentes: [], arquivo: null, semSinal: true };
    }
  }));
}
