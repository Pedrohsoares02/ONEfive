/* Texto do contrato-quadro de parceria por indicação, preenchido com o
   cadastro. Puro: o PDF (servidor) e qualquer prévia leem daqui.

   Fonte: a minuta "Contrato de parceria por indicação" (Docs, 01/12/2026),
   EM REVISÃO pelo advogado. O que a minuta deixou para decidir sai como
   [a definir] — não inventar prazo, base nem foro aqui. Quando a versão
   revisada chegar, é este arquivo que muda. */

const ABERTO = '[a definir]';

const pct = (v) =>
  v === null || v === undefined || v === '' ? ABERTO : Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';

function documentoDoParceiro(p) {
  const doc = p.documento || ABERTO;
  if (p.tipo === 'empresa') return `pessoa jurídica inscrita no CNPJ sob o nº ${doc}`;
  if (p.tipo === 'pessoa') return `pessoa física inscrita no CPF sob o nº ${doc}`;
  return `inscrito(a) no CPF/CNPJ sob o nº ${doc}`;
}

/**
 * @param {{ parceiro: object, onefive: object, cidade?: string, data: string }} d
 *   data em AAAA-MM-DD
 * @returns {{ titulo: string, blocos: { tipo: 'titulo'|'texto'|'assinatura', texto: string }[] }}
 */
export function montarContrato({ parceiro: p, onefive: o, cidade, data }) {
  const v = (x) => (x === null || x === undefined || String(x).trim() === '' ? ABERTO : String(x).trim());
  const dataBr = data ? data.split('-').reverse().join('/') : ABERTO;
  const pagamento = p.pagamento_tipo === 'pix' ? 'Pix' : p.pagamento_tipo === 'conta' ? 'transferência bancária' : ABERTO;

  const t = (texto) => ({ tipo: 'texto', texto });
  const h = (texto) => ({ tipo: 'titulo', texto });

  return {
    titulo: 'Contrato de Parceria por Indicação',
    blocos: [
      h('Partes'),
      t(`ONEFIVE: ${v(o.razao_social)}, inscrita no CNPJ sob o nº ${v(o.cnpj)}, com sede em ${v(o.endereco)}, neste ato representada por ${v(o.representante)}.`),
      t(`PARCEIRO: ${v(p.nome)}, ${documentoDoParceiro(p)}, com endereço em ${v(p.endereco)}, e-mail ${v(p.email)}.`),
      t('As partes, chamadas em conjunto de Partes, celebram este Contrato de Parceria por Indicação pelas cláusulas a seguir.'),

      h('Cláusula 1 — Objeto'),
      t('1.1. O PARCEIRO poderá indicar à ONEFIVE oportunidades de contratação dos serviços de consultoria da ONEFIVE por órgãos públicos, empresas e outras organizações (Indicação).'),
      t('1.2. A parceria não tem exclusividade para nenhuma das Partes.'),
      t('1.3. Este Contrato não cria vínculo empregatício, societário, de representação comercial ou de mandato. O PARCEIRO não fala em nome da ONEFIVE, não negocia preço nem assume obrigação por ela.'),
      t('1.4. O PARCEIRO não tem metas, horário ou subordinação, e arca com os próprios custos para fazer as Indicações.'),

      h('Cláusula 2 — Indicação válida'),
      t(`2.1. Uma Indicação é válida quando: (a) o PARCEIRO a comunica à ONEFIVE por escrito (e-mail ou mensagem), com o nome da organização e da pessoa de contato; (b) a ONEFIVE confirma o registro por escrito em até ${ABERTO} dias úteis; e (c) a organização indicada não estava em negociação ativa com a ONEFIVE nos ${ABERTO} meses anteriores.`),
      t(`2.2. A Indicação confirmada vale por ${ABERTO} meses. Se a contratação ocorrer nesse prazo, ela gera comissão pela Cláusula 3.`),
      t('2.3. Se duas pessoas indicarem a mesma oportunidade, vale a Indicação confirmada primeiro.'),
      t('2.4. O registro da Indicação no painel da ONEFIVE, com data e percentual, serve de prova entre as Partes.'),

      h('Cláusula 3 — Comissão'),
      t(`3.1. Pela Indicação válida que resultar em contrato, a ONEFIVE pagará ao PARCEIRO ${pct(p.percentual_padrao)} sobre os valores efetivamente recebidos do cliente indicado, salvo percentual diferente registrado por escrito para aquele negócio.`),
      t('3.2. A comissão nasce só quando o cliente paga a ONEFIVE. Contrato assinado, empenho ou nota emitida não geram comissão enquanto o dinheiro não entrar. Parcela cortada, glosada ou não paga pelo cliente não gera comissão.'),
      t(`3.3. A base de cálculo é o valor recebido ${ABERTO} (bruto ou líquido de tributos retidos na fonte).`),
      t(`3.4. A ONEFIVE paga a comissão em até ${ABERTO} dias após cada recebimento, por ${pagamento}, conforme os dados de pagamento cadastrados pelo PARCEIRO, mediante ${ABERTO} (nota fiscal ou RPA) emitido pelo PARCEIRO.`),
      t(`3.5. Aditivos, prorrogações e renovações do mesmo contrato ${ABERTO} (geram ou não geram) comissão.`),
      t('3.6. Cada Parte paga os tributos que a lei põe a seu cargo. A ONEFIVE retém na fonte o que a lei mandar reter.'),
      t('3.7. A ONEFIVE mostra ao PARCEIRO, quando pedido, os recebimentos que serviram de base a cada pagamento.'),

      h('Cláusula 4 — Conduta com o setor público'),
      t('4.1. Quando a Indicação envolver órgão ou entidade pública, o PARCEIRO se limita a apresentar a ONEFIVE e a abrir o contato. A contratação segue o rito legal aplicável (Lei nº 14.133/2021 ou outro), sem nenhuma interferência do PARCEIRO no processo.'),
      t('4.2. O PARCEIRO declara que não é agente público com competência sobre a contratação indicada, nem cônjuge ou parente até o terceiro grau de quem a tenha. Se isso mudar, avisa a ONEFIVE por escrito em até 5 dias, e a comissão daquela Indicação deixa de ser devida.'),
      t('4.3. O PARCEIRO não oferece, promete ou dá vantagem a agente público ou a terceiro ligado a ele, direta ou indiretamente, e cumpre a Lei nº 12.846/2013 (Lei Anticorrupção).'),
      t('4.4. Violação desta cláusula permite à ONEFIVE rescindir o Contrato na hora, sem pagar comissões ainda não pagas da Indicação afetada, sem prejuízo de perdas e danos.'),

      h('Cláusula 5 — Confidencialidade e dados pessoais'),
      t(`5.1. Cada Parte guarda sigilo sobre propostas, preços, clientes e informações da outra a que tiver acesso por este Contrato, durante a vigência e por ${ABERTO} anos depois.`),
      t('5.2. As Partes tratam dados pessoais (de contatos indicados e dos próprios signatários) só para executar este Contrato, conforme a Lei nº 13.709/2018 (LGPD).'),
      t('5.3. A ONEFIVE guarda os dados cadastrais e de pagamento do PARCEIRO para pagar as comissões e cumprir obrigações fiscais, pelo tempo que a lei exigir.'),

      h('Cláusula 6 — Vigência e rescisão'),
      t(`6.1. Este Contrato vale por ${ABERTO} meses a partir da assinatura e se renova automaticamente por iguais períodos, salvo aviso em contrário.`),
      t(`6.2. Qualquer Parte pode encerrá-lo sem motivo, com aviso por escrito de ${ABERTO} dias, sem multa.`),
      t('6.3. Encerrado o Contrato, as Indicações já confirmadas continuam gerando comissão pelos recebimentos dos contratos delas, nas mesmas condições, até o fim desses contratos.'),
      t('6.4. Indicação confirmada que ainda não virou contrato na data do encerramento segue valendo pelo prazo da Cláusula 2.2.'),

      h('Cláusula 7 — Disposições gerais'),
      t('7.1. Alterações deste Contrato, inclusive de percentual, valem só por escrito. Mensagem por e-mail confirmada pelas duas Partes vale como escrito.'),
      t('7.2. As Partes aceitam a assinatura eletrônica deste Contrato por plataforma que registre identidade, data, hora e IP dos signatários, nos termos do art. 10, § 2º, da Medida Provisória nº 2.200-2/2001, e reconhecem sua validade e força probatória.'),
      t('7.3. Nenhuma Parte cede este Contrato sem concordância escrita da outra.'),
      t(`7.4. Fica eleito o foro da comarca de ${ABERTO}, com renúncia a qualquer outro.`),

      t(`${v(cidade)}, ${dataBr}.`),
      { tipo: 'assinatura', texto: `ONEFIVE — ${v(o.representante)}` },
      { tipo: 'assinatura', texto: `PARCEIRO — ${v(p.nome)}` },
    ],
  };
}

/** O que falta no cadastro para o contrato sair sem lacuna nas partes. */
export function faltasParaContrato(p) {
  const faltas = [];
  if (!p?.email) faltas.push('e-mail');
  if (!p?.tem_documento) faltas.push('CPF/CNPJ');
  if (!p?.tem_endereco) faltas.push('endereço');
  if (!p?.tipo) faltas.push('tipo (pessoa ou empresa)');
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
