'use client';

import { useState } from 'react';

import { revelarPagamentoAcao } from '@/app/(painel)/painel/acoes.js';

/* O dado de pagamento só chega ao navegador neste clique. Protege contra
   print e contra quem olha por cima do ombro; não contra um sócio, que lê
   tudo pelo RLS — e isso é aceito. */
export default function RevelarPagamento({ parceiroId, tipo }) {
  const [dado, definirDado] = useState(null);
  const [erro, definirErro] = useState(null);

  if (!tipo) return <p className="pa-nota">Dado de pagamento a cadastrar.</p>;

  async function alternar() {
    if (dado) { definirDado(null); return; }
    const r = await revelarPagamentoAcao(parceiroId);
    if (r?.erro) { definirErro(r.erro); return; }
    definirErro(null);
    definirDado(r.dado);
  }

  return (
    <>
      <p className="pa-pagamento num" id="pa-pagamento" aria-live="polite">
        {tipo === 'pix' ? 'Pix' : 'Conta'}: {dado ?? '•••• ••••'}
      </p>
      <button
        type="button" className="pn-acao pn-acao--leve" onClick={alternar}
        aria-controls="pa-pagamento" aria-expanded={Boolean(dado)}
      >
        {dado ? 'Esconder' : 'Revelar dado de pagamento'}
      </button>
      {erro && <p className="pn-recusa" role="alert">{erro}</p>}
    </>
  );
}
