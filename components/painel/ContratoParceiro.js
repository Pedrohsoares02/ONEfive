'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation.js';

import { enviarContratoAcao, previaContratoAcao } from '@/app/(painel)/painel/acoes.js';

const quando = (iso) =>
  new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

const SELO = { enviado: ['Aguardando assinatura', 'aberto'], assinado: ['Assinado', 'pago'], recusado: ['Recusado', ''] };

/* Bloco "Contrato" da ficha do parceiro: prévia em PDF, envio para assinatura
   e a situação de cada envio. faltas = o que o cadastro ainda não tem. */
export default function ContratoParceiro({ parceiroId, contratos, faltas, configurado }) {
  const [enviando, definirEnviando] = useState(false);
  const [erro, definirErro] = useState(null);
  const router = useRouter();
  const vigente = contratos.find((c) => c.situacao !== 'recusado');

  async function previa() {
    // a aba abre já no clique: aberta depois do await, o navegador bloqueia
    const aba = window.open('', '_blank');
    const r = await previaContratoAcao(parceiroId);
    if (r?.erro) { aba?.close(); definirErro(r.erro); return; }
    definirErro(null);
    const bytes = Uint8Array.from(atob(r.pdf), (c) => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    if (aba) aba.location.href = url; else window.location.href = url;
  }

  async function enviar() {
    definirEnviando(true);
    const r = await enviarContratoAcao(parceiroId);
    definirEnviando(false);
    definirErro(r?.erro ?? null);
    if (!r?.erro) router.refresh();
  }

  return (
    <>
      {contratos.length === 0 && <p className="pa-nota">Nenhum contrato enviado.</p>}
      {contratos.map((c) => {
        const [rotulo, cor] = SELO[c.situacao];
        return (
          <div className="pa-contrato" key={c.id}>
            <span className={'pa-selo ' + cor}>{rotulo}</span>
            {c.sandbox && <span className="pa-selo">teste</span>}
            <p className="pa-nota">
              Enviado em {quando(c.enviado_em)}
              {c.concluido_em && ' · concluído em ' + quando(c.concluido_em)}
            </p>
            {c.pendentes?.length > 0 && <p className="pa-nota">Falta assinar: {c.pendentes.join(', ')}</p>}
            {c.semSinal && <p className="pa-nota">Sem resposta da plataforma de assinatura agora.</p>}
            {/* a Autentique devolve o link "signed" desde o envio, com as
                assinaturas que houver; só oferecer quando todos assinaram */}
            {c.situacao === 'assinado' && c.arquivo && <a className="pa-nome" href={c.arquivo} target="_blank" rel="noopener noreferrer">Baixar assinado</a>}
          </div>
        );
      })}

      <div className="pa-contrato__acoes">
        <button type="button" className="pn-acao pn-acao--leve" onClick={previa}>
          Ver prévia (PDF)
        </button>
        {!vigente && (
          <button
            type="button" className="pn-acao pn-acao--forte" onClick={enviar}
            disabled={enviando || faltas.length > 0 || !configurado}
          >
            {enviando ? 'Enviando…' : 'Enviar para assinatura'}
          </button>
        )}
      </div>
      {!vigente && faltas.length > 0 && <p className="pa-nota">Para enviar, complete: {faltas.join(', ')}.</p>}
      {!vigente && !configurado && <p className="pa-nota">Assinatura eletrônica ainda não configurada.</p>}
      {erro && <p className="pn-recusa pn-recusa--bloco" role="alert">{erro}</p>}
    </>
  );
}
