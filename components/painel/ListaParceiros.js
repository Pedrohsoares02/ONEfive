'use client';

import { useState } from 'react';
import Link from 'next/link';

const real = (v) => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 });
const pct = (v) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
const iniciais = (nome) => nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

/* linhas: [{ id, nome, tipo, vinculo, percentual_padrao, negocios, aPagar }] */
export default function ListaParceiros({ linhas }) {
  const [busca, definirBusca] = useState('');
  const termo = busca.trim().toLowerCase();
  const achadas = linhas.filter(
    (l) => !termo || l.nome.toLowerCase().includes(termo) || (l.vinculo ?? '').toLowerCase().includes(termo)
  );

  return (
    <section className="pa-painel">
      <div className="pa-painel__cab">
        <h2>Cadastro de parceiros</h2>
        <input
          className="pn-entrada pa-busca" type="search" aria-label="Buscar no cadastro"
          placeholder="Buscar por nome ou vínculo" value={busca}
          onChange={(e) => definirBusca(e.target.value)}
        />
      </div>
      <div className="pa-rolar">
        <table className="pa-tabela">
          <thead>
            <tr>
              <th>Parceiro</th><th>Tipo</th><th className="num">Percentual padrão</th>
              <th className="num">Negócios</th><th className="num">A pagar agora</th>
            </tr>
          </thead>
          <tbody>
            {achadas.map((l) => (
              <tr key={l.id}>
                <td>
                  <div className="pa-quem">
                    <span className={'pa-av' + (l.tipo === 'empresa' ? ' empresa' : '')} aria-hidden="true">
                      {iniciais(l.nome)}
                    </span>
                    <div>
                      <Link className="pa-nome" href={'/painel/parceiro/' + l.id}>{l.nome}</Link>
                      <div className="pa-nota">{l.vinculo || 'Vínculo a completar'}</div>
                    </div>
                  </div>
                </td>
                <td><span className="pa-selo">{l.tipo === 'empresa' ? 'Empresa' : l.tipo === 'pessoa' ? 'Pessoa' : 'A definir'}</span></td>
                <td className="num">{pct(l.percentual_padrao)}</td>
                <td className="num">{l.negocios}</td>
                <td className="num">{real(l.aPagar)}</td>
              </tr>
            ))}
            {achadas.length === 0 && (
              <tr><td colSpan={5} className="pa-vazio">Nenhum parceiro encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
