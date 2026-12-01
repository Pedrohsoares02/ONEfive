'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation.js';

import EditorParceiros from '@/components/painel/EditorParceiros.js';
import {
  vincularParceiroAcao, mudarPercentualAcao, desvincularParceiroAcao, criarParceiroAcao,
} from '@/app/(painel)/painel/acoes.js';

/* Bloco "Parceiros" da ficha do negócio: cada mudança grava na hora. */
export default function ParceirosDoNegocio({ negocioId, cadastro, vinculos, base, podeRemover }) {
  const [erro, definirErro] = useState(null);
  const router = useRouter();

  async function gravar(acao) {
    const r = await acao();
    definirErro(r?.erro ?? null);
    if (!r?.erro) router.refresh();
    return r;
  }

  return (
    <>
      <EditorParceiros
        cadastro={cadastro} vinculos={vinculos} base={base} podeRemover={podeRemover}
        aoAdicionar={(p, pct) => gravar(() => vincularParceiroAcao(negocioId, p.id, pct))}
        aoMudar={(id, pct) => gravar(() => mudarPercentualAcao(negocioId, id, pct))}
        aoRemover={(id) => gravar(() => desvincularParceiroAcao(negocioId, id))}
        aoCadastrar={async (nome, pct) => {
          const r = await criarParceiroAcao({ nome, percentual: pct });
          if (r?.erro) return r;
          return gravar(() => vincularParceiroAcao(negocioId, r.parceiro.id, pct));
        }}
      />
      {erro && <p className="pn-recusa pn-recusa--bloco" role="alert">{erro}</p>}
    </>
  );
}
