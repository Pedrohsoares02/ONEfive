'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation.js';

import { criarParceiroAcao, salvarParceiroAcao } from '@/app/(painel)/painel/acoes.js';
import Escolha from '@/components/painel/Escolha.js';

/* Cadastro completo do parceiro, novo ou editando. Sem CPF nem documento:
   nenhuma tela precisa deles. O dado de pagamento nunca vem preenchido —
   a tela não o recebe — então em branco quer dizer "manter o atual". */
export default function FormParceiro({ parceiro = null }) {
  const janelaRef = useRef(null);
  const [erro, definirErro] = useState(null);
  const [gravando, definirGravando] = useState(false);
  const router = useRouter();
  const editando = Boolean(parceiro);
  const p = parceiro ?? {};

  async function enviar(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    definirGravando(true);
    const r = editando ? await salvarParceiroAcao(p.id, d) : await criarParceiroAcao(d);
    definirGravando(false);
    if (r?.erro) { definirErro(r.erro); return; }
    definirErro(null);
    janelaRef.current?.close();
    if (editando) router.refresh();
    else router.push('/painel/parceiro/' + r.parceiro.id);
  }

  return (
    <>
      <button
        className={'pn-acao ' + (editando ? 'pn-acao--leve' : 'pn-acao--forte')} type="button"
        onClick={() => { definirErro(null); janelaRef.current?.showModal(); }}
      >
        {editando ? 'Editar cadastro' : '+ Novo parceiro'}
      </button>

      <dialog className="pn-janela" ref={janelaRef}>
        <form onSubmit={enviar}>
          <div className="pn-janela__cab">
            <p className="pn-sub">Parceiro</p>
            <h2>{editando ? 'Editar cadastro' : 'Quem indica negócio para a gente?'}</h2>
          </div>

          <div className="pn-janela__corpo">
            <div className="pn-dupla">
              <div>
                <label className="pn-rotulo" htmlFor="fp-nome">Nome</label>
                <input className="pn-entrada" id="fp-nome" name="nome" required maxLength={120} defaultValue={p.nome ?? ''} />
              </div>
              <div>
                <label className="pn-rotulo" htmlFor="fp-tipo">Tipo</label>
                <Escolha
                  id="fp-tipo" name="tipo" valorInicial={p.tipo ?? ''}
                  opcoes={[{ valor: '', nome: 'A definir' }, { valor: 'pessoa', nome: 'Pessoa' }, { valor: 'empresa', nome: 'Empresa' }]}
                />
              </div>
            </div>

            <div className="pn-dupla">
              <div>
                <label className="pn-rotulo" htmlFor="fp-vinculo">Organização ou vínculo</label>
                <input className="pn-entrada" id="fp-vinculo" name="vinculo" defaultValue={p.vinculo ?? ''} placeholder="Ex-secretário de Inovação" />
              </div>
              <div>
                <label className="pn-rotulo" htmlFor="fp-pct">Percentual padrão (%)</label>
                <input
                  className="pn-entrada num" id="fp-pct" name="percentual" inputMode="decimal" required
                  defaultValue={p.percentual_padrao != null ? String(Number(p.percentual_padrao)).replace('.', ',') : ''}
                  placeholder="10"
                />
              </div>
            </div>

            <div className="pn-dupla">
              <div>
                <label className="pn-rotulo" htmlFor="fp-email">E-mail</label>
                <input className="pn-entrada" id="fp-email" name="email" type="email" defaultValue={p.email ?? ''} />
              </div>
              <div>
                <label className="pn-rotulo" htmlFor="fp-fone">Telefone</label>
                <input className="pn-entrada" id="fp-fone" name="telefone" inputMode="tel" defaultValue={p.telefone ?? ''} />
              </div>
            </div>

            <div className="pn-dupla">
              <div>
                <label className="pn-rotulo" htmlFor="fp-ptipo">Dado de pagamento</label>
                <Escolha
                  id="fp-ptipo" name="pagamentoTipo" valorInicial={p.pagamento_tipo ?? 'pix'}
                  opcoes={[{ valor: 'pix', nome: 'Pix' }, { valor: 'conta', nome: 'Conta bancária' }]}
                />
              </div>
              <div>
                <label className="pn-rotulo" htmlFor="fp-pdado">Chave ou conta</label>
                <input
                  className="pn-entrada" id="fp-pdado" name="pagamentoDado" autoComplete="off"
                  placeholder={p.pagamento_tipo ? 'Em branco mantém o atual' : ''}
                />
              </div>
            </div>

            <div className="pn-dupla">
              <div>
                <label className="pn-rotulo" htmlFor="fp-doc">CPF ou CNPJ</label>
                <input
                  className="pn-entrada num" id="fp-doc" name="documento" inputMode="numeric" autoComplete="off"
                  placeholder={p.tem_documento ? 'Em branco mantém o atual' : 'Só para o contrato'}
                />
              </div>
              <div>
                <label className="pn-rotulo" htmlFor="fp-end">Endereço</label>
                <input
                  className="pn-entrada" id="fp-end" name="endereco" autoComplete="off"
                  placeholder={p.tem_endereco ? 'Em branco mantém o atual' : 'Rua, nº, cidade/UF'}
                />
              </div>
            </div>

            <div className="pn-dupla">
              <div>
                <label className="pn-rotulo" htmlFor="fp-qual">Se pessoa: nacionalidade, estado civil, profissão</label>
                <input
                  className="pn-entrada" id="fp-qual" name="qualificacao" autoComplete="off"
                  placeholder={p.tem_qualificacao ? 'Em branco mantém o atual' : 'brasileira, casada, administradora'}
                />
              </div>
              <div>
                <label className="pn-rotulo" htmlFor="fp-rep">Se empresa: representante legal</label>
                <input
                  className="pn-entrada" id="fp-rep" name="representante" autoComplete="off"
                  placeholder={p.tem_representante ? 'Em branco mantém o atual' : 'Nome, inscrito(a) no CPF sob o nº 000.000.000-00'}
                />
              </div>
            </div>

            <div>
              <label className="pn-rotulo" htmlFor="fp-obs">Observações</label>
              <textarea className="pn-entrada" id="fp-obs" name="observacoes" rows={3} maxLength={500} defaultValue={p.observacoes ?? ''} />
            </div>

            {erro && <p className="pn-recusa pn-recusa--bloco" role="alert">{erro}</p>}
          </div>

          <div className="pn-janela__pe">
            <button className="pn-acao pn-acao--leve" type="button" onClick={() => janelaRef.current?.close()}>
              Cancelar
            </button>
            <button className="pn-acao pn-acao--forte" type="submit" disabled={gravando}>
              {gravando ? 'Gravando…' : editando ? 'Salvar' : 'Cadastrar parceiro'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
