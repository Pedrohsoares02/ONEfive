'use client';

import { useId, useState } from 'react';
import Link from 'next/link';

import { percentualDeTexto, percentualPermitido, vinculoRemovivel } from '@/lib/comissao.js';

const real = (v) => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 });
const pct = (v) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';

/* Os parceiros de um negócio: buscar e adicionar, trocar o percentual,
   remover. Controlado — quem usa decide se grava na hora (ficha) ou junto
   com o negócio (formulário de novo negócio).

   vinculos: [{ parceiro_id, nome, percentual, comissao? }]. Com `comissao`
   (lib/comissao.js), valem as travas: percentual que deixaria a devida abaixo
   da paga é recusado, e vínculo com pagamento não sai. */
export default function EditorParceiros({
  cadastro, vinculos, base, aoAdicionar, aoMudar, aoRemover, aoCadastrar, podeRemover = true,
}) {
  const [busca, definirBusca] = useState('');
  const [aberto, definirAberto] = useState(false);
  const [ativo, definirAtivo] = useState(0);
  const [rapido, definirRapido] = useState(null); // { nome, percentual } quando o cadastro rápido está aberto
  const [erro, definirErro] = useState(null);
  const listaId = useId();

  const usados = new Set(vinculos.map((v) => v.parceiro_id));
  const termo = busca.trim().toLowerCase();
  const achados = cadastro.filter((p) => !usados.has(p.id) && p.nome.toLowerCase().includes(termo));
  const total = achados.length + 1; // + "Cadastrar novo"

  function escolher(i) {
    definirAberto(false);
    definirErro(null);
    if (i === achados.length) {
      definirRapido({ nome: busca.trim(), percentual: '' });
    } else {
      aoAdicionar(achados[i], Number(achados[i].percentual_padrao));
    }
    definirBusca('');
  }

  function tecla(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!aberto) { definirAberto(true); definirAtivo(0); return; }
      definirAtivo((ativo + (e.key === 'ArrowDown' ? 1 : -1) + total) % total);
    } else if (e.key === 'Enter' && aberto) {
      e.preventDefault();
      escolher(ativo);
    } else if (e.key === 'Escape' && aberto) {
      e.preventDefault();
      e.stopPropagation();
      definirAberto(false);
    }
  }

  async function cadastrar() {
    const p = percentualDeTexto(rapido.percentual);
    if (!rapido.nome.trim()) { definirErro('Diga o nome do parceiro.'); return; }
    if (p === null) { definirErro('Percentual inválido: use um número de 0 a 100.'); return; }
    const r = await aoCadastrar(rapido.nome.trim(), p);
    if (r?.erro) { definirErro(r.erro); return; }
    definirErro(null);
    definirRapido(null);
  }

  function mudar(v, bruto) {
    const p = percentualDeTexto(bruto);
    if (p === null) { definirErro('Percentual inválido: use um número de 0 a 100.'); return false; }
    if (v.comissao && !percentualPermitido(v.comissao, p)) {
      definirErro('Esse percentual deixaria a comissão devida menor que o valor já pago.');
      return false;
    }
    definirErro(null);
    if (p !== v.percentual) aoMudar(v.parceiro_id, p);
    return true;
  }

  return (
    <div className="pa-editor">
      {vinculos.map((v) => (
        <div className="pa-vinculo" key={v.parceiro_id}>
          <div className="pa-vinculo__topo">
            <Link href={'/painel/parceiro/' + v.parceiro_id}>{v.nome}</Link>
            <label className="pa-vinculo__pct">
              <input
                key={v.percentual} className="num" inputMode="decimal" defaultValue={String(v.percentual).replace('.', ',')}
                aria-label={'Percentual de ' + v.nome + ' neste negócio'}
                onBlur={(e) => { if (!mudar(v, e.target.value)) e.target.value = String(v.percentual).replace('.', ','); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }}
              />
              %
            </label>
          </div>
          {base > 0 && (
            <p className="pa-vinculo__conta num">
              {pct(v.percentual)} de {real(base)} = {real((base * v.percentual) / 100)}
            </p>
          )}
          {v.comissao && !vinculoRemovivel(v.comissao) ? (
            <p className="pa-nota">Vínculo com pagamento registrado</p>
          ) : podeRemover ? (
            <button type="button" className="pa-texto" onClick={() => aoRemover(v.parceiro_id)}>
              Remover vínculo
            </button>
          ) : null}
        </div>
      ))}

      {rapido ? (
        <div
          className="pa-rapido"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); cadastrar(); } }}
        >
          <label>
            <span className="pn-rotulo">Nome do parceiro</span>
            <input
              className="pn-entrada" maxLength={120} autoFocus value={rapido.nome}
              onChange={(e) => definirRapido({ ...rapido, nome: e.target.value })}
            />
          </label>
          <label>
            <span className="pn-rotulo">Percentual (%)</span>
            <input
              className="pn-entrada num" inputMode="decimal" value={rapido.percentual}
              onChange={(e) => definirRapido({ ...rapido, percentual: e.target.value })}
            />
          </label>
          <div className="pa-rapido__acoes">
            <button type="button" className="pn-acao pn-acao--leve" onClick={() => { definirRapido(null); definirErro(null); }}>
              Cancelar
            </button>
            <button type="button" className="pn-acao pn-acao--forte" onClick={cadastrar}>
              Cadastrar e vincular
            </button>
          </div>
        </div>
      ) : (
        <div
          className="pa-combo"
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) definirAberto(false); }}
        >
          <input
            className="pn-entrada" type="search" role="combobox" autoComplete="off"
            aria-label="Buscar parceiro" aria-expanded={aberto} aria-controls={listaId}
            aria-autocomplete="list"
            aria-activedescendant={aberto ? listaId + '-' + ativo : undefined}
            placeholder="Buscar e adicionar parceiro"
            value={busca}
            onChange={(e) => { definirBusca(e.target.value); definirAberto(true); definirAtivo(0); }}
            onFocus={() => definirAberto(true)}
            onClick={() => definirAberto(true)}
            onKeyDown={tecla}
          />
          {aberto && (
            <div className="pn-escolha__menu" role="listbox" id={listaId} aria-label="Parceiros disponíveis">
              {achados.map((p, i) => (
                <button
                  key={p.id} id={listaId + '-' + i} type="button" role="option" tabIndex={-1}
                  aria-selected={i === ativo}
                  onMouseDown={(e) => e.preventDefault()} onClick={() => escolher(i)}
                >
                  <span>{p.nome}</span>
                  <span className="num pa-nota">{pct(p.percentual_padrao)}</span>
                </button>
              ))}
              <button
                id={listaId + '-' + achados.length} type="button" role="option" tabIndex={-1}
                className="pa-criar" aria-selected={ativo === achados.length}
                onMouseDown={(e) => e.preventDefault()} onClick={() => escolher(achados.length)}
              >
                + Cadastrar novo parceiro
              </button>
            </div>
          )}
        </div>
      )}

      {erro && <p className="pn-recusa pn-recusa--bloco" role="alert">{erro}</p>}
    </div>
  );
}
