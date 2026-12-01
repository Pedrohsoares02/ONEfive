import Link from 'next/link';
import { notFound } from 'next/navigation.js';

import { criarClienteServidor } from '@/lib/supabase/servidor.js';
import { exigirUsuario, ehAdmin } from '@/lib/sessao.js';
import ApagarNegocio from '@/components/painel/ApagarNegocio.js';
import { apagarParceiroAcao } from '@/app/(painel)/painel/acoes.js';
import { lerParceiros } from '@/lib/parceiros.js';
import { somarComissoes, situacaoDaComissao } from '@/lib/comissao.js';
import { ehIdentificador } from '@/lib/valores.js';
import { ehLead } from '@/lib/funil.js';
import FormParceiro from '@/components/painel/FormParceiro.js';
import RevelarPagamento from '@/components/painel/RevelarPagamento.js';
import Numero from '@/components/painel/NumeroParceiro.js';
import ContratoParceiro from '@/components/painel/ContratoParceiro.js';
import { lerContratos } from '@/lib/contratos.js';
import { faltasParaContrato } from '@/lib/minutaParceiro.js';

// Página de usuário logado: lê cookie de sessão, nada aqui pode ser
// pré-renderizado. Rota bloqueante é o comportamento correto.
export const instant = false;

const real = (v) => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 });
const pct = (v) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';

const COR_SITUACAO = {
  'Estimativa de lead': 'futuro',
  'Aguardando recebimento': 'futuro',
  'A pagar': 'aberto',
  'Parcialmente paga': 'aberto',
  Paga: 'pago',
};

export default async function PaginaParceiro({ params }) {
  const { id } = await params;
  if (!ehIdentificador(id)) notFound();

  const cliente = await criarClienteServidor();
  const pessoa = await exigirUsuario(cliente);

  const [parceiro] = await lerParceiros(cliente, id);
  if (!parceiro) notFound();
  const contratos = await lerContratos(cliente, id);

  const v = parceiro.vinculos;
  const projetos = v.filter((x) => !ehLead(x.negocio));
  const soma = somarComissoes(v.map((x) => x.comissao));
  const contratado = projetos.reduce((t, x) => t + (Number(x.negocio.valor_previsto) || 0), 0);
  const condicionada = somarComissoes(projetos.map((x) => x.comissao)).condicionada;
  const tipo = parceiro.tipo === 'empresa' ? 'Empresa' : parceiro.tipo === 'pessoa' ? 'Pessoa' : null;

  return (
    <main className="pn-tela">
      <Link className="pa-migalha" href="/painel/parceiros">← Parceiros</Link>
      <div className="pn-barra">
        <div>
          <h1>{parceiro.nome}</h1>
          <p className="pa-nota">{[tipo, parceiro.vinculo].filter(Boolean).join(' · ') || 'Cadastro inicial'}</p>
        </div>
        <div className="pa-cab-acoes">
          <FormParceiro parceiro={parceiro} />
          {ehAdmin(pessoa) && (
            <ApagarNegocio
              titulo={parceiro.nome} voltarPara="/painel/parceiros"
              acao={apagarParceiroAcao.bind(null, parceiro.id)}
              pergunta={<>Apagar o parceiro <strong>{parceiro.nome}</strong>? Não tem volta.</>}
            />
          )}
        </div>
      </div>

      <div className="pa-numeros">
        <Numero rotulo="Valor contratado" valor={real(contratado)} nota="projetos indicados" />
        <Numero rotulo="Comissão paga" valor={real(soma.paga)} />
        <Numero rotulo="A pagar agora" valor={real(soma.aPagar)} escuro />
        <Numero rotulo="Condicionada" valor={real(condicionada)} nota="quando o cliente pagar" />
      </div>

      <div className="pa-ficha">
        <aside className="fc-bloco">
          <p className="fc-rot">Cadastro</p>
          <dl className="pa-linhas">
            <div><dt>E-mail</dt><dd>{parceiro.email || '—'}</dd></div>
            <div><dt>Telefone</dt><dd>{parceiro.telefone || '—'}</dd></div>
            <div><dt>Percentual padrão</dt><dd className="num">{pct(parceiro.percentual_padrao)}</dd></div>
          </dl>
          {parceiro.observacoes && <p className="pa-obs">{parceiro.observacoes}</p>}
          <div className="pa-dado">
            <p className="fc-rot">Dados protegidos</p>
            <RevelarPagamento
              parceiroId={parceiro.id} tipo={parceiro.pagamento_tipo}
              temAlgo={Boolean(parceiro.pagamento_tipo || parceiro.tem_documento || parceiro.tem_endereco || parceiro.tem_qualificacao || parceiro.tem_representante)}
            />
          </div>
          <div className="pa-dado">
            <p className="fc-rot">Contrato</p>
            <ContratoParceiro
              parceiroId={parceiro.id} contratos={contratos}
              faltas={faltasParaContrato(parceiro)} configurado={Boolean(process.env.AUTENTIQUE_TOKEN)}
            />
          </div>
        </aside>

        <section className="pa-painel">
          <div className="pa-painel__cab">
            <h2>Negócios indicados</h2>
            <span className="pa-nota">{v.length} {v.length === 1 ? 'negócio' : 'negócios'}</span>
          </div>
          {v.length === 0 ? (
            <p className="pa-vazio">Este parceiro ainda não está vinculado a nenhum negócio.</p>
          ) : (
            <div className="pa-rolar">
              <table className="pa-tabela">
                <thead>
                  <tr>
                    <th>Negócio</th><th className="num">Valor / taxa</th><th className="num">Prevista</th>
                    <th className="num">A pagar / condicionada</th><th>Pagamento</th>
                  </tr>
                </thead>
                <tbody>
                  {v.map(({ negocio, percentual, comissao: c }) => {
                    const situacao = situacaoDaComissao(negocio, c);
                    return (
                      <tr key={negocio.id}>
                        <td>
                          <Link className="pa-nome" href={'/painel/negocio/' + negocio.id}>{negocio.titulo}</Link>
                          <div className="pa-nota">
                            {negocio.cliente?.nome ?? 'Sem organização'} · {ehLead(negocio) ? 'Lead' : 'Projeto'}
                          </div>
                        </td>
                        <td className="num">{real(negocio.valor_previsto)}<div className="pa-nota">{pct(percentual)}</div></td>
                        <td className="num">{real(c.prevista)}</td>
                        <td className="num">{real(c.aPagar)}<div className="pa-nota">{real(c.condicionada)}</div></td>
                        <td>
                          <span className={'pa-selo ' + (COR_SITUACAO[situacao] ?? '')}>{situacao}</span>
                          {c.paga > 0 && <div className="pa-nota num">{real(c.paga)} pagos</div>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
