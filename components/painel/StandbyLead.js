'use client';

import { useState } from 'react';

import { definirStandbyAcao } from '@/app/(painel)/painel/acoes.js';
import { emStandby } from '@/lib/standby.js';

const HOJE = () => new Date().toISOString().slice(0, 10);
const dataBr = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR');

/* Pausar ou retomar o lead, no painel lateral do cartão. Motivo e data são
   obrigatórios: é o que impede o standby de virar gaveta de esquecidos. */
export default function StandbyLead({ negocio, aoMudar }) {
  const [aberto, definirAberto] = useState(false);
  const [motivo, definirMotivo] = useState('');
  const [ate, definirAte] = useState('');
  const [enviando, definirEnviando] = useState(false);
  const [erro, definirErro] = useState(null);

  async function gravar(dados) {
    definirEnviando(true);
    definirErro(null);
    const r = await definirStandbyAcao(negocio.id, dados);
    definirEnviando(false);
    if (r?.erro) return definirErro(r.erro);
    aoMudar();
  }

  if (emStandby(negocio, HOJE())) {
    return (
      <div className="pl-standby">
        <p className="pl-rot">Em standby até {dataBr(negocio.standby_ate)}</p>
        <p className="pl-nota">{negocio.standby_motivo}</p>
        <button type="button" className="pn-acao pn-acao--leve" onClick={() => gravar(null)} disabled={enviando}>
          {enviando ? 'Retomando…' : 'Retomar agora'}
        </button>
        {erro && <p className="pn-recusa" role="alert">{erro}</p>}
      </div>
    );
  }

  if (!aberto) {
    return (
      <button type="button" className="pn-acao pn-acao--leve pl-standby-abrir" onClick={() => definirAberto(true)}>
        Pôr em standby
      </button>
    );
  }

  const amanha = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return (
    <form
      className="pl-standby"
      onSubmit={(e) => { e.preventDefault(); gravar({ motivo, ate }); }}
    >
      <p className="pl-rot">Pôr em standby</p>
      <label className="pl-campo">
        <span>Aguardando o quê?</span>
        <input
          value={motivo} onChange={(e) => definirMotivo(e.target.value)}
          maxLength={200} required placeholder="ex.: aprovação da LOA 2027" autoFocus
        />
      </label>
      <label className="pl-campo">
        <span>Retomar em</span>
        <input type="date" value={ate} min={amanha} onChange={(e) => definirAte(e.target.value)} required />
      </label>
      <div className="pl-standby-acoes">
        <button type="button" className="pn-acao pn-acao--leve" onClick={() => definirAberto(false)}>Cancelar</button>
        <button type="submit" className="pn-acao pn-acao--forte" disabled={enviando}>
          {enviando ? 'Gravando…' : 'Pausar lead'}
        </button>
      </div>
      {erro && <p className="pn-recusa" role="alert">{erro}</p>}
    </form>
  );
}
