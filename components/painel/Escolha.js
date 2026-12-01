'use client';

import { useId, useRef, useState } from 'react';

/* Lista de escolha do painel, no lugar do <select> nativo (pedido de 19/11:
   o menu cinza do sistema e a seta colada na borda). Veio da maquete de
   Parceiros: botão + menu desenhado.

   Funciona dentro de <form>: o valor vai num input escondido com `name`.
   Controlado (`valor` + `aoMudar`) ou solto (`valorInicial`).
   Teclado: ↓/↑ abrem e andam, Home/End, Enter/espaço escolhem, Esc fecha. */
export default function Escolha({
  name, id, opcoes, valor, valorInicial, aoMudar, rotulo, desabilitado = false, className = '',
}) {
  const lista = opcoes.map((o) => (typeof o === 'string' ? { valor: o, nome: o } : o));
  const [solto, definirSolto] = useState(valorInicial ?? lista[0]?.valor ?? '');
  const atual = valor !== undefined ? valor : solto;
  const [aberto, definirAberto] = useState(false);
  const menuId = useId();
  const gatilhoRef = useRef(null);
  const menuRef = useRef(null);

  const escolhida = lista.find((o) => o.valor === atual);

  function opcoesNoMenu() {
    return [...(menuRef.current?.querySelectorAll('[role="option"]') ?? [])];
  }

  function abrir(foco = 'atual') {
    definirAberto(true);
    // o menu só existe depois do próximo quadro
    requestAnimationFrame(() => {
      const todas = opcoesNoMenu();
      const i = foco === 'fim' ? todas.length - 1 : Math.max(0, lista.findIndex((o) => o.valor === atual));
      todas[i]?.focus();
    });
  }

  function fechar(devolverFoco = true) {
    definirAberto(false);
    if (devolverFoco) gatilhoRef.current?.focus();
  }

  function escolher(o) {
    if (valor === undefined) definirSolto(o.valor);
    aoMudar?.(o.valor);
    fechar();
  }

  function teclaNoGatilho(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      abrir(e.key === 'ArrowUp' ? 'fim' : 'atual');
    }
  }

  function teclaNoMenu(e) {
    const todas = opcoesNoMenu();
    const i = todas.indexOf(document.activeElement);
    const ir = (n) => { e.preventDefault(); todas[(n + todas.length) % todas.length]?.focus(); };
    if (e.key === 'ArrowDown') ir(i + 1);
    else if (e.key === 'ArrowUp') ir(i - 1);
    else if (e.key === 'Home') ir(0);
    else if (e.key === 'End') ir(todas.length - 1);
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); }
    else if (e.key === 'Tab') fechar(false);
  }

  return (
    <div
      className={'pn-escolha ' + className}
      onBlur={(e) => { if (aberto && !e.currentTarget.contains(e.relatedTarget)) fechar(false); }}
    >
      {name && <input type="hidden" name={name} value={atual ?? ''} />}
      <button
        ref={gatilhoRef} id={id} type="button" className="pn-escolha__gatilho"
        aria-haspopup="listbox" aria-expanded={aberto} aria-controls={menuId}
        aria-label={rotulo ? rotulo + ': ' + (escolhida?.nome ?? '—') : undefined}
        disabled={desabilitado}
        onClick={() => (aberto ? fechar() : abrir())}
        onKeyDown={teclaNoGatilho}
      >
        <span>{escolhida?.nome ?? '—'}</span>
        <span className="pn-escolha__seta" aria-hidden="true" />
      </button>
      {aberto && (
        <div ref={menuRef} id={menuId} className="pn-escolha__menu" role="listbox" onKeyDown={teclaNoMenu}>
          {lista.map((o) => (
            <button
              key={o.valor} type="button" role="option" tabIndex={-1}
              aria-selected={o.valor === atual}
              // Safari não dá foco a botão no clique: sem isto o gatilho perde
              // o foco para o nada, o menu fecha e o clique se perde.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => escolher(o)}
            >
              {o.nome}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
