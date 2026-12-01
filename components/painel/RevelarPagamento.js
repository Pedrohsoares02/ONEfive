'use client';

import { useState } from 'react';

import { revelarPagamentoAcao } from '@/app/(painel)/painel/acoes.js';
import { documentoFormatado } from '@/lib/minutaParceiro.js';

/* Dado de pagamento, CPF/CNPJ e endereço só chegam ao navegador neste
   clique. Protege contra print e contra quem olha por cima do ombro; não
   contra um sócio, que lê tudo pelo RLS — e isso é aceito. */
export default function RevelarPagamento({ parceiroId, tipo, temAlgo }) {
  const [dado, definirDado] = useState(null);
  const [erro, definirErro] = useState(null);

  if (!temAlgo) return <p className="pa-nota">Dado de pagamento, CPF/CNPJ e endereço a cadastrar.</p>;

  async function alternar() {
    if (dado) { definirDado(null); return; }
    const r = await revelarPagamentoAcao(parceiroId);
    if (r?.erro) { definirErro(r.erro); return; }
    definirErro(null);
    definirDado(r);
  }

  return (
    <>
      <div id="pa-pagamento" aria-live="polite">
        {dado ? (
          <>
            <p className="pa-revelado">{dado.tipo === 'pix' ? 'Pix' : dado.tipo ? 'Conta' : 'Pagamento'}: {dado.dado || '—'}</p>
            <p className="pa-revelado num">CPF/CNPJ: {dado.documento ? documentoFormatado(dado.documento) : '—'}</p>
            <p className="pa-revelado">Endereço: {dado.endereco || '—'}</p>
            {dado.qualificacao && <p className="pa-revelado">Qualificação: {dado.qualificacao}</p>}
            {dado.representante && <p className="pa-revelado">Representante: {dado.representante}</p>}
          </>
        ) : (
          <p className="pa-pagamento num">•••• ••••</p>
        )}
      </div>
      <button
        type="button" className="pn-acao pn-acao--leve" onClick={alternar}
        aria-controls="pa-pagamento" aria-expanded={Boolean(dado)}
      >
        {dado ? 'Esconder' : 'Revelar'}
      </button>
      {erro && <p className="pn-recusa" role="alert">{erro}</p>}
    </>
  );
}
