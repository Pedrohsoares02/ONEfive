'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation.js';

import { criarNegocioAcao, criarParceiroAcao } from '@/app/(painel)/painel/acoes.js';
import { numeroDeTexto } from '@/lib/valores.js';
import Escolha from '@/components/painel/Escolha.js';
import EditorParceiros from '@/components/painel/EditorParceiros.js';

const HOJE = () => new Date().toISOString().slice(0, 10);

/* Janela de cadastro. O cliente é digitado aqui mesmo: se já existir com
   esse nome, o negócio entra nele; se não, o cliente é criado junto. */
export default function NovoNegocio({ etapas, pessoas, clientes, parceiros = [], rotulo = 'Novo lead' }) {
  const janelaRef = useRef(null);
  const formaRef = useRef(null);
  const [erro, definirErro] = useState(null);
  const [gravando, definirGravando] = useState(false);
  const [cadastro, definirCadastro] = useState(parceiros);
  const [vinculos, definirVinculos] = useState([]);
  const [valor, definirValor] = useState('');
  const router = useRouter();

  function abrir() {
    definirErro(null);
    janelaRef.current?.showModal();
  }

  async function enviar(e) {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(e.currentTarget));
    definirGravando(true);
    definirErro(null);

    const resposta = await criarNegocioAcao({
      cliente: dados.cliente,
      titulo: dados.titulo,
      etapa: dados.etapa,
      donoId: dados.dono || null,
      valor: dados.valor,
      dataContato: dados.contato,
      parceiros: vinculos.map((v) => ({ id: v.parceiro_id, percentual: v.percentual })),
    });

    definirGravando(false);
    if (resposta?.erro) { definirErro(resposta.erro); return; }

    formaRef.current?.reset();
    definirVinculos([]);
    definirValor('');
    janelaRef.current?.close();
    router.refresh();
  }

  /* O cadastro rápido grava o parceiro na hora; o vínculo só nasce junto
     com o negócio. */
  async function cadastrarParceiro(nome, percentual) {
    const r = await criarParceiroAcao({ nome, percentual });
    if (r?.erro) return r;
    definirCadastro([...cadastro, r.parceiro]);
    adicionar(r.parceiro, percentual);
    return r;
  }

  function adicionar(p, percentual) {
    definirVinculos((vs) => [...vs, { parceiro_id: p.id, nome: p.nome, percentual }]);
  }

  return (
    <>
      <button className="pn-acao pn-acao--forte" type="button" onClick={abrir}>
        {rotulo}
      </button>

      <dialog className="pn-janela" ref={janelaRef}>
        <form ref={formaRef} onSubmit={enviar}>
          <div className="pn-janela__cab">
            <p className="pn-sub">Novo negócio</p>
            <h2>Quem procurou a gente?</h2>
          </div>

          <div className="pn-janela__corpo">
            <div>
              <label className="pn-rotulo" htmlFor="nn-cliente">Cliente</label>
              <input
                className="pn-entrada" id="nn-cliente" name="cliente" list="nn-clientes"
                autoComplete="off" required placeholder="Prefeitura de Joinville"
              />
              <datalist id="nn-clientes">
                {clientes.map((c) => <option key={c.id} value={c.nome} />)}
              </datalist>
              <p className="pn-ajuda">
                Se o nome não estiver na lista, pode digitar: o cliente é criado junto.
              </p>
            </div>

            <div>
              <label className="pn-rotulo" htmlFor="nn-titulo">O que foi pedido</label>
              <input
                className="pn-entrada" id="nn-titulo" name="titulo" required
                placeholder="Trilha de cultura de inovação"
              />
            </div>

            <div className="pn-dupla">
              <div>
                <label className="pn-rotulo" htmlFor="nn-etapa">Etapa</label>
                <Escolha id="nn-etapa" name="etapa" opcoes={etapas} valorInicial={etapas[0]} />
              </div>
              <div>
                <label className="pn-rotulo" htmlFor="nn-dono">Dono</label>
                <Escolha
                  id="nn-dono" name="dono"
                  opcoes={pessoas.map((p) => ({ valor: p.id, nome: p.nome }))}
                />
              </div>
            </div>

            <div className="pn-dupla">
              <div>
                <label className="pn-rotulo" htmlFor="nn-valor">Valor previsto</label>
                <input
                  className="pn-entrada" id="nn-valor" name="valor" inputMode="decimal" placeholder="38.000"
                  value={valor} onChange={(e) => definirValor(e.target.value)}
                />
                <p className="pn-ajuda">Pode deixar em branco e preencher depois.</p>
              </div>
              <div>
                <label className="pn-rotulo" htmlFor="nn-contato">Primeiro contato</label>
                <input className="pn-entrada" id="nn-contato" name="contato" type="date" defaultValue={HOJE()} />
              </div>
            </div>

            <div>
              <p className="pn-rotulo">Parceiros <span className="pa-nota">(opcional)</span></p>
              <EditorParceiros
                cadastro={cadastro} vinculos={vinculos} base={numeroDeTexto(valor) ?? 0}
                aoAdicionar={adicionar}
                aoMudar={(id, p) => definirVinculos((vs) => vs.map((v) => (v.parceiro_id === id ? { ...v, percentual: p } : v)))}
                aoRemover={(id) => definirVinculos((vs) => vs.filter((v) => v.parceiro_id !== id))}
                aoCadastrar={cadastrarParceiro}
              />
            </div>

            {erro && <p className="pn-recusa pn-recusa--bloco" role="alert">{erro}</p>}
          </div>

          <div className="pn-janela__pe">
            <button
              className="pn-acao pn-acao--leve" type="button"
              onClick={() => janelaRef.current?.close()}
            >
              Cancelar
            </button>
            <button className="pn-acao pn-acao--forte" type="submit" disabled={gravando}>
              {gravando ? 'Criando…' : 'Criar negócio'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
