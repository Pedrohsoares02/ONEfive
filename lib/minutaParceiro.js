/* Texto do contrato-quadro do parceiro, preenchido com o cadastro. Puro: o
   PDF (servidor) lê daqui.

   Fonte: "ONE FIVE - Contrato de Parceria Comercial com Remuneração por
   Êxito", modelo do advogado recebido em 01/12/2026. O texto das cláusulas é
   o dele, palavra por palavra; só os campos [●] são preenchidos. O que o
   cadastro não tem sai como [a definir]. Mudou o modelo, muda este arquivo. */

const ABERTO = '[a definir]';

const pct = (v) =>
  v === null || v === undefined || v === '' ? ABERTO : Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';

/**
 * @param {{ parceiro: object, onefive: object, data: string }} d   data em AAAA-MM-DD
 * @returns {{ titulo: string, blocos: { tipo: 'titulo'|'texto'|'assinatura', texto: string, papel?: string }[] }}
 */
export function montarContrato({ parceiro: p, onefive: o, data }) {
  const v = (x) => (x === null || x === undefined || String(x).trim() === '' ? ABERTO : String(x).trim());
  const dataBr = data ? data.split('-').reverse().join('/') : ABERTO;
  const n = Number(p.percentual_padrao);
  const percentual = p.percentual_padrao === null || p.percentual_padrao === undefined || p.percentual_padrao === '' || !Number.isFinite(n)
    ? ABERTO
    : `${pct(n)} (${porExtenso(n)} por cento)`;

  const qualificacaoParceiro = p.tipo === 'empresa'
    ? `pessoa jurídica de direito privado, inscrita no CNPJ sob o nº ${v(p.documento)}, com sede em ${v(p.endereco)}, neste ato representada por ${v(p.representante)}`
    : `${v(p.qualificacao)}, inscrito(a) no CPF sob o nº ${v(p.documento)}, residente e domiciliado(a) em ${v(p.endereco)}`;

  const t = (texto) => ({ tipo: 'texto', texto });
  const h = (texto) => ({ tipo: 'titulo', texto });

  return {
    titulo: 'Contrato de Parceria Comercial com Remuneração por Êxito',
    blocos: [
      t(`${o.razao_social}, pessoa jurídica de direito privado, inscrita no CNPJ sob o nº ${o.cnpj}, com sede em ${o.cidade}, na ${v(o.endereco)}, endereço eletrônico ${v(o.email)}, neste ato representada por ${v(o.representante)}, ${v(o.representante_qualificacao)}, inscrito(a) no CPF sob o nº ${v(o.representante_cpf)}, doravante denominada ONE FIVE.`),
      t(`${v(p.nome)}, ${qualificacaoParceiro}, endereço eletrônico ${v(p.email)}, doravante denominado(a) PARCEIRO.`),
      t('As partes celebram este Contrato de Parceria Comercial com Remuneração por Êxito, que se rege pelas cláusulas a seguir e, no que couber, pelos arts. 421 a 425 do Código Civil.'),

      h('CLÁUSULA PRIMEIRA. OBJETO, DEFINIÇÕES E NATUREZA DA PARCERIA'),
      t('1.1. Este contrato regula a indicação, pelo PARCEIRO, de oportunidades de negócio para as soluções da ONE FIVE, remunerada exclusivamente pelo êxito dessas indicações.'),
      t('1.2. Para os fins deste contrato, considera-se:'),
      t('a) SOLUÇÕES: capacitações, workshops, programas e serviços de consultoria do portfólio vigente da ONE FIVE, que poderá ser alterado mediante comunicação ao PARCEIRO;'),
      t('b) CLIENTE: pessoa jurídica de direito público ou privado indicada pelo PARCEIRO;'),
      t('c) OPORTUNIDADE REGISTRADA: indicação de CLIENTE aceita por escrito pela ONE FIVE, na forma da Cláusula Segunda;'),
      t('d) NEGÓCIO FECHADO: contrato firmado entre a ONE FIVE e o CLIENTE em decorrência de OPORTUNIDADE REGISTRADA, durante a validade do registro; e'),
      t('e) RECEITA LÍQUIDA: valores efetivamente creditados à ONE FIVE em razão do NEGÓCIO FECHADO, deduzidos os tributos incidentes sobre o faturamento ou retidos na fonte e as despesas reembolsáveis repassadas ao CLIENTE, como deslocamento, hospedagem e materiais.'),
      t('1.3. A parceria não tem exclusividade nem território. A ONE FIVE pode comercializar as SOLUÇÕES diretamente ou por meio de outros parceiros, e o PARCEIRO pode exercer outras atividades, observada a Cláusula Quinta. Ficam afastadas, por ajuste expresso, as regras dos arts. 711 e 714 do Código Civil.'),
      t('1.4. O PARCEIRO atua com autonomia, por sua conta e risco, sem subordinação, sem metas obrigatórias e sem poderes para representar a ONE FIVE, negociar preços ou assinar documentos em seu nome. Este contrato tem natureza civil e não cria vínculo empregatício, societário ou de representação comercial nos termos da Lei nº 4.886/1965.'),

      h('CLÁUSULA SEGUNDA. REGISTRO DE OPORTUNIDADES E OBRIGAÇÕES DAS PARTES'),
      t('2.1. O PARCEIRO registrará cada oportunidade por e-mail enviado à ONE FIVE, informando o CLIENTE, o contato responsável, a SOLUÇÃO de interesse e o estágio da negociação.'),
      t('2.2. A ONE FIVE responderá em até 5 (cinco) dias úteis, e a ausência de resposta não importa aceitação. O registro poderá ser recusado, de forma justificada, quando: a) o CLIENTE já estiver em negociação com a ONE FIVE ou dela tiver recebido proposta nos 6 (seis) meses anteriores; b) outro parceiro tiver registrado antes a mesma oportunidade; c) houver conflito de interesses ou risco à integridade da contratação.'),
      t('2.3. O registro vale por 6 (seis) meses contados da aceitação e se prorroga automaticamente enquanto houver proposta em análise ou processo de contratação em curso no CLIENTE.'),
      t('2.4. Cabe ao PARCEIRO: a) apresentar as SOLUÇÕES de forma inicial para viabilizar as interações, sem detalhamentos quanto à metodologia e/ou entregáveis; b) não prometer preço, escopo, prazo, desconto ou resultado sem aprovação prévia e por escrito da ONE FIVE; c) identificar-se perante o CLIENTE como parceiro independente; d) arcar com as próprias despesas, salvo ajuste prévio por escrito; e) comunicar à ONE FIVE qualquer situação de conflito de interesses.'),
      t('2.5. Cabe à ONE FIVE: a) fornecer materiais de apresentação, preços de referência e informações iniciais sobre as SOLUÇÕES; b) conduzir a proposta, a negociação final, a contratação e a execução das SOLUÇÕES, sob sua exclusiva responsabilidade; c) informar ao PARCEIRO, quando solicitado, a situação das OPORTUNIDADES REGISTRADAS; d) apresentar demonstrativo da RECEITA LÍQUIDA com cada pagamento.'),
      t('2.6. A ONE FIVE decide livremente sobre preços, condições comerciais e a celebração de cada contrato. A decisão de não contratar não gera ao PARCEIRO direito a remuneração ou indenização.'),

      h('CLÁUSULA TERCEIRA. REMUNERAÇÃO POR ÊXITO'),
      t(`3.1. Por NEGÓCIO FECHADO, o PARCEIRO receberá ${percentual} da RECEITA LÍQUIDA, salvo percentual diverso ajustado por escrito no aceite do registro da oportunidade.`),
      t('3.2. A remuneração incide sobre o contrato original e sobre os aditivos e prorrogações firmados em até 24 (vinte e quatro) meses de sua assinatura. Nova contratação do mesmo CLIENTE depende de novo registro.'),
      t('3.3. A remuneração é devida somente após o crédito de cada parcela na conta da ONE FIVE e na proporção do valor recebido. Não há remuneração sobre valores não pagos, glosados, devolvidos ou compensados pelo CLIENTE; se já paga, será compensada nos pagamentos seguintes ou restituída em até 30 (trinta) dias.'),
      t('3.4. O pagamento será feito até o 10º (décimo) dia útil do mês seguinte ao recebimento, mediante nota fiscal ou recibo emitido pelo PARCEIRO, com as retenções legais, por transferência à conta bancária de sua titularidade por ele indicada.'),
      t('3.5. A remuneração desta cláusula é a única devida ao PARCEIRO e abrange todas as despesas, tributos e encargos de sua responsabilidade.'),

      h('CLÁUSULA QUARTA. VIGÊNCIA E RESCISÃO'),
      t('4.1. Este contrato vigora por 12 (doze) meses a partir da assinatura e se prorroga automaticamente por iguais períodos, salvo manifestação contrária de qualquer das partes com 30 (trinta) dias de antecedência.'),
      t('4.2. Qualquer das partes pode rescindi-lo a qualquer tempo, sem justo motivo e sem ônus, mediante aviso por escrito com 30 (trinta) dias de antecedência.'),
      t('4.3. A rescisão será imediata, mediante notificação, em caso de descumprimento da Cláusula Quinta ou de outra obrigação não sanada em até 10 (dez) dias após notificação.'),
      t('4.4. Encerrado o contrato, permanece devida, na forma da Cláusula Terceira, a remuneração dos NEGÓCIOS FECHADOS até o término e dos que decorrerem de OPORTUNIDADES REGISTRADAS e forem fechados em até 90 (noventa) dias após essa data. Nenhuma remuneração é devida sobre negócio obtido com violação da Cláusula Quinta.'),

      h('CLÁUSULA QUINTA. CONFIDENCIALIDADE, MARCA, DADOS PESSOAIS E INTEGRIDADE'),
      t('5.1. As partes manterão sigilo sobre as informações não públicas a que tiverem acesso em razão deste contrato, como preços, propostas, metodologias, dados de clientes e os termos aqui ajustados, durante a vigência e por 5 (cinco) anos após o término.'),
      t('5.2. A marca, os materiais, as metodologias e os demais ativos de propriedade intelectual da ONE FIVE permanecem de sua titularidade. O PARCEIRO pode utilizá-los apenas para ofertar as SOLUÇÕES durante a vigência, sem alterá-los, e cessará o uso no término do contrato.'),
      t('5.3. Cada parte responde, como controladora, pelos dados pessoais que tratar, nos termos da Lei nº 13.709/2018. O PARCEIRO somente compartilhará com a ONE FIVE dados de contatos obtidos de forma lícita e para a finalidade deste contrato.'),
      t('5.4. O PARCEIRO declara que não é dirigente do CLIENTE nem agente público que atue na contratação, na fiscalização ou na gestão do respectivo contrato, nem cônjuge, companheiro ou parente até o terceiro grau dessas pessoas, de modo a não gerar à ONE FIVE o impedimento do art. 14, IV, da Lei nº 14.133/2021. Qualquer situação superveniente será comunicada de imediato e afasta o registro da oportunidade.'),
      t('5.5. O PARCEIRO não oferecerá, prometerá ou dará vantagem indevida a agente público ou a terceiro, nem praticará ato lesivo previsto na Lei nº 12.846/2013 ou crime em licitações e contratos administrativos (arts. 337-E a 337-P do Código Penal), e responderá pelos danos que causar à ONE FIVE.'),

      h('CLÁUSULA SEXTA. DISPOSIÇÕES GERAIS E FORO'),
      t('6.1. As comunicações entre as partes serão feitas por escrito, aos endereços eletrônicos indicados no preâmbulo.'),
      t('6.2. Este contrato substitui entendimentos anteriores sobre o mesmo objeto e somente pode ser alterado por escrito. Ajustes sobre percentual ou condições de uma oportunidade específica podem ser feitos por e-mail, desde que identifiquem a oportunidade e contenham a concordância de ambas as partes.'),
      t('6.3. É vedada a cessão deste contrato ou dos créditos dele decorrentes sem consentimento prévio e por escrito da outra parte.'),
      t('6.4. A tolerância quanto ao descumprimento de qualquer obrigação não implica renúncia ou novação.'),
      t('6.5. As partes admitem a assinatura eletrônica deste instrumento, nos termos do art. 10, § 2º, da Medida Provisória nº 2.200-2/2001.'),
      t('6.6. Fica eleito o foro da Comarca de Florianópolis/SC para dirimir as controvérsias decorrentes deste contrato.'),
      t('E, por estarem de acordo, as partes assinam este instrumento, juntamente com as testemunhas abaixo.'),

      t(`${o.cidade}, ${dataBr}.`),
      { tipo: 'assinatura', texto: o.razao_social, papel: `Representante legal: ${v(o.representante)}` },
      p.tipo === 'empresa'
        ? { tipo: 'assinatura', texto: v(p.nome), papel: `Representante legal: ${v(p.representante)}` }
        : { tipo: 'assinatura', texto: v(p.nome), papel: 'PARCEIRO' },
    ],
  };
}

/* 7,5 → "sete vírgula cinco". Cobre de 0 a 100 com até duas casas, que é o
   que o percentual aceita. */
const UNIDADES = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
function inteiroPorExtenso(n) {
  if (n === 100) return 'cem';
  if (n < 20) return UNIDADES[n];
  const d = Math.floor(n / 10), u = n % 10;
  return DEZENAS[d] + (u ? ' e ' + UNIDADES[u] : '');
}
export function porExtenso(valor) {
  const [i, f] = Number(valor).toFixed(2).split('.');
  const frac = f.replace(/0+$/, '');
  return inteiroPorExtenso(Number(i)) + (frac ? ' vírgula ' + (frac.length === 1 ? UNIDADES[Number(frac)] : inteiroPorExtenso(Number(f))) : '');
}

/** O que falta no cadastro para o contrato sair sem lacuna nas partes. */
export function faltasParaContrato(p) {
  const faltas = [];
  if (!p?.email) faltas.push('e-mail');
  if (!p?.tem_documento) faltas.push('CPF/CNPJ');
  if (!p?.tem_endereco) faltas.push('endereço');
  if (!p?.tipo) faltas.push('tipo (pessoa ou empresa)');
  if (p?.tipo === 'pessoa' && !p?.tem_qualificacao) faltas.push('nacionalidade, estado civil e profissão');
  if (p?.tipo === 'empresa' && !p?.tem_representante) faltas.push('representante legal');
  return faltas;
}

/** CPF ou CNPJ com dígitos verificadores válidos. Devolve só os dígitos, ou null. */
export function documentoValido(bruto) {
  const d = String(bruto ?? '').replace(/\D/g, '');
  const tudoIgual = /^(\d)\1+$/.test(d);
  if (d.length === 11 && !tudoIgual) {
    const dv = (n) => {
      const s = [...d.slice(0, n)].reduce((t, c, i) => t + Number(c) * (n + 1 - i), 0);
      const r = (s * 10) % 11;
      return r === 10 ? 0 : r;
    };
    return dv(9) === Number(d[9]) && dv(10) === Number(d[10]) ? d : null;
  }
  if (d.length === 14 && !tudoIgual) {
    const dv = (n) => {
      const pesos = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
      const r = [...d.slice(0, n)].reduce((t, c, i) => t + Number(c) * pesos[i], 0) % 11;
      return r < 2 ? 0 : 11 - r;
    };
    return dv(12) === Number(d[12]) && dv(13) === Number(d[13]) ? d : null;
  }
  return null;
}

/** 12345678909 → 123.456.789-09; 14 dígitos → 12.345.678/0001-95. */
export function documentoFormatado(d) {
  if (d?.length === 11) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  if (d?.length === 14) return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  return d ?? '';
}
