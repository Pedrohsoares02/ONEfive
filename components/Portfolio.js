'use client';

import { useEffect, useRef, useState } from 'react';
import { useSangria, useRevealOnView } from '@/hooks/useSangria';
import PalcoLampada from '@/components/PalcoLampada.js';

/* Página /portfolio. Conteúdo: docs/do-chat/portfolio-conteudo.md (Ricardo,
   01/12/2026); desenho: docs/do-chat/portfolio-maquete.html (ChatGPT). O
   movimento é o vocabulário da landing: manchas de cor à deriva, entrada
   com desfoque, beam cônico nos botões, trilho de progresso no topo. */

const SETA = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const CAMINHOS = [
  { id: 'cultura', n: '01', cor: '--of-pessoas', nome: 'Cultura de Inovação', frase: 'Quero preparar servidores e lideranças para inovar na rotina.' },
  { id: 'fechada', n: '02', cor: '--of-dados', nome: 'Inovação Fechada', sub: 'Melhoria de dentro para fora', frase: 'Tenho um serviço ou processo que nossas equipes precisam melhorar.' },
  { id: 'aberta', n: '03', cor: '--of-processos', nome: 'Inovação Aberta', frase: 'Tenho um desafio que exige tecnologia, pesquisa ou competências externas.' },
];

const FRENTES = [
  {
    id: 'cultura', n: '01', cor: '--of-pessoas', motes: ['--of-pessoas', '--of-metodo'],
    nome: 'Cultura de Inovação',
    lead: 'Desenvolva equipes que reconhecem problemas, questionam rotinas e testam melhorias com responsabilidade.',
    texto: 'O diagnóstico investiga o que acontece no trabalho. Um servidor consegue propor uma melhoria? A chefia abre espaço para um teste? As áreas compartilham aprendizados? Essas respostas mostram onde trabalhar competências, onde ajustar rotinas de gestão e onde criar conexões entre equipes.',
    ofertas: [
      ['Diagnóstico da Cultura de Inovação', 'Quando a gestão precisa entender o que facilita ou trava a inovação.', 'Escuta de servidores e lideranças, leitura de percepções, comportamentos, competências e barreiras e análise das práticas existentes. Entrega um mapa da cultura atual e prioridades de evolução.'],
      ['Letramento e onboarding', 'Quando servidores precisam de uma base comum para começar a inovar.', 'A jornada Expandir, Conectar e Realizar introduz inovação pública com situações do cotidiano do órgão. Os participantes saem com um vocabulário comum e aplicam o que aprenderam a um desafio real.'],
      ['Workshops e trilhas de competências', 'Quando equipes precisam praticar competências em situações de trabalho.', 'Oficinas sob medida para servidores, equipes técnicas ou lideranças. Cada encontro termina com algo que pode ser usado no trabalho, como um mapa de jornada, uma hipótese ou um plano de teste.', true],
      ['Lideranças para a inovação', 'Quando lideranças precisam criar espaço para testar melhorias.', 'Trabalha como priorizar desafios, delegar decisões, abrir espaço para experimentos e acompanhar o que a equipe aprendeu. Entrega acordos de atuação e uma rotina de acompanhamento.'],
      ['Redes e ambientes de inovação', 'Quando a área de inovação precisa articular pontos focais nas secretarias.', 'Estrutura como a área central de inovação e os pontos focais das secretarias trabalham juntos. Entrega papéis, critérios para encaminhar desafios, calendário de encontros e plano de ativação da rede.'],
    ],
  },
  {
    id: 'fechada', n: '02', cor: '--of-dados', motes: ['--of-dados', '--of-pessoas'], sub: 'Melhoria de dentro para fora', escuro: true,
    nome: 'Inovação Fechada',
    lead: 'Melhore serviços e processos com quem conhece o problema por dentro.',
    texto: 'Aqui entram os desafios que podem avançar com as equipes, os dados e a estrutura do próprio órgão. A oferta cobre desde repensar um fluxo simples até desenvolver e testar um produto digital.',
    ofertas: [
      ['Programa de Intraempreendedorismo', 'Quando servidores identificam desafios na própria rotina.', 'Seleção de desafios trazidos por servidores, formação aplicada, mentoria, protótipos, testes com usuários e plano de continuidade com as áreas responsáveis.'],
      ['Ambiente Integrado de Inovação Pública', 'Quando o mesmo problema envolve várias secretarias.', 'Secretarias que compartilham um problema desenham juntas o fluxo, definem responsabilidades e testam uma resposta comum. É o formato para desafios como eventos públicos, que envolvem vários órgãos e etapas.'],
      ['Serviços Públicos Centrados no Cidadão', 'Quando uma etapa, exigência ou canal dificulta o atendimento.', 'Redesenho de jornadas, formulários, exigências, canais e fluxos de atendimento. A melhoria pode ser medida por tempo de resposta, retrabalho, retornos do cidadão ou conclusão do atendimento.'],
      ['Experimentação e validação', 'Quando é preciso testar uma hipótese antes de incorporá-la à rotina.', 'Linha de base, hipóteses, protótipo ou MVP, teste em escala reduzida e decisão por evidência. A entrega indica o que vale incorporar à rotina e o que ainda precisa mudar.'],
      ['Projetos especiais de transformação digital', 'Quando uma decisão ou rotina depende de melhorar o uso de tecnologia e dados.', 'Prototipagem de sistemas, integração de bases, automação, painéis gerenciais e inteligência territorial. O escopo parte da decisão ou da rotina que a ferramenta precisa melhorar.'],
      ['Futuros e prospectiva estratégica', 'Quando decisões de hoje precisam considerar mudanças futuras em serviços ou políticas.', 'Análise de tendências, cenários e impactos sobre um serviço ou política pública. Entrega prioridades para preparar o órgão e hipóteses que podem ser testadas desde já.'],
    ],
  },
  {
    id: 'aberta', n: '03', cor: '--of-processos', motes: ['--of-processos', '--of-tecnologia'],
    nome: 'Inovação Aberta',
    lead: 'Conecte um desafio público a quem tem capacidade de desenvolver ou testar uma solução.',
    texto: 'O trabalho começa pela formulação do desafio e pelo resultado que o órgão precisa alcançar. A partir daí, a ONEfive pode apoiar o diálogo com o ecossistema, o desenho do programa e a estruturação de testes e contratações com as áreas técnicas, jurídicas e de compras do órgão.',
    ofertas: [
      ['Preparação institucional e normativa', 'Quando o órgão precisa se preparar para operar a inovação aberta.', 'Diagnóstico de maturidade, leitura das normas e dos fluxos internos, papéis das áreas envolvidas e plano de preparação para operar a inovação aberta.'],
      ['Estruturação de programas e desafios', 'Quando há problemas a priorizar ou um programa a estruturar.', 'Carteira priorizada de problemas, enunciados de desafios, regras de participação, critérios de seleção, etapas e governança do programa.'],
      ['Conexão com startups, empresas e ICTs', 'Quando é preciso entender o que o ecossistema pode oferecer.', 'Mapeamento de capacidades no ecossistema, diálogo com potenciais participantes e registro do que o mercado e as instituições de pesquisa podem oferecer para cada desafio.'],
      ['Compras públicas de soluções inovadoras', 'Quando a contratação exige critérios técnicos e um plano de testes.', 'Apoio à avaliação do instrumento, à definição dos critérios técnicos e à preparação dos documentos e do plano de testes. O CPSI é uma das ofertas a detalhar nessa página.'],
      ['Sandbox regulatório e ambientes experimentais', 'Quando a solução precisa ser testada em condições controladas.', 'Desenho do ambiente de teste, com critérios de entrada, limites, responsabilidades, indicadores e regras de acompanhamento e encerramento.'],
      ['Prova de conceito e continuidade', 'Quando o órgão precisa decidir se uma solução testada deve continuar ou ganhar escala.', 'Plano de teste em ambiente real, linha de base, metas, acompanhamento e relatório para fundamentar a decisão sobre continuidade ou escala.'],
      ['Governança de dados, software e propriedade intelectual', 'Quando parceiros precisam acordar como usar dados, software ou propriedade intelectual.', 'Organização dos pontos que precisam ser acordados em projetos colaborativos, como acesso a dados, titularidade, licenciamento, reutilização e continuidade da solução.'],
    ],
  },
];

const TEMAS = [
  ['Mentalidades e protagonismo', 'Curiosidade, mentalidade de crescimento, criatividade, pensamento crítico, adaptabilidade e coragem para propor mudanças', 'Formular perguntas melhores sobre um problema recorrente e identificar uma ação ao alcance da equipe.'],
  ['Colaboração e comunicação', 'Escuta ativa, facilitação, cocriação, feedback, negociação entre áreas e comunicação de propostas', 'Conduzir uma sessão de trabalho entre setores e sair com decisões registradas.'],
  ['Experiência do cidadão', 'Entrevistas, observação do atendimento, jornada do usuário, acessibilidade e linguagem simples', 'Identificar uma etapa que gera retorno ao balcão, abandono ou dúvidas e redesenhá-la.'],
  ['Processos e desburocratização', 'Mapeamento de fluxo, análise de causas, retrabalho, passagens entre setores e priorização', 'Localizar onde a demanda para e propor um novo fluxo com responsabilidades definidas.'],
  ['Experimentação e aprendizado', 'Design Thinking, Lean Startup, hipóteses, prototipagem, testes com usuários e critérios de sucesso', 'Planejar um teste curto com linha de base e critério para avançar, ajustar ou encerrar.'],
  ['Dados, tecnologia e IA', 'Letramento em dados, indicadores, automação, uso responsável de IA e avaliação de resultados', 'Identificar uma tarefa adequada para automação ou IA e definir como avaliar a qualidade da saída.'],
  ['Liderança e gestão da mudança', 'Patrocínio executivo, autonomia, segurança psicológica, adoção de novas rotinas e continuidade', 'Definir quem autoriza o teste, quem acompanha os resultados e quem assume a solução se ela funcionar.'],
];

// shortcut: o card de Saúde está com "A confirmar" como na maquete. Não
// publicar assim — Ricardo confirma conteúdo e créditos antes do merge.
const DESTAQUES = [
  {
    etiqueta: 'Produto idealizado por Ricardo', nome: 'GIO · Gestão Inteligente de Obras', cor: '--of-metodo',
    itens: [
      ['Desafio', 'Acompanhar o avanço físico e apoiar decisões sobre cronograma e produtividade.'],
      ['Quem conduziu', 'Ricardo, a partir da experiência com gestão de obras.'],
      ['O que foi desenvolvido', 'Relatórios e painéis alimentados pelos registros de campo do Relatório Diário de Obras.'],
      ['Resultado', 'Os painéis apoiam o acompanhamento físico. Indicadores de impacto a confirmar.'],
    ],
  },
  {
    etiqueta: 'Programa municipal', nome: 'Join.In', cor: '--of-dados', destaque: true,
    numeros: [[84, '', 'desafios inscritos'], [100, 'mais de ', 'servidores capacitados'], [23, '', 'desafios em andamento']],
    itens: [
      ['Desafio', 'Formar servidores e aplicar o método aos desafios reais do órgão.'],
      ['Quem conduziu', 'Prefeitura de Joinville.'],
      ['O que foi desenvolvido', 'Um programa municipal de intraempreendedorismo que conecta cultura, formação e execução.'],
    ],
    fonte: 'Fonte: balanço de 2026 informado por Ricardo.',
  },
  {
    etiqueta: 'Serviço ao cidadão · Saúde', nome: 'Conferência de sessões de fisioterapia', cor: '--of-pessoas',
    itens: [
      ['Desafio', 'Conferir as sessões de fisioterapia prestadas aos cidadãos.'],
      ['Quem conduziu', 'A confirmar.'],
      ['O que foi desenvolvido', 'Descrição da entrega a confirmar.'],
      ['Resultado', 'A confirmar.'],
    ],
  },
];

const OUTRAS = [
  ['JoinWay e Daily Pulse', 'Ferramentas de apoio à operação das jornadas. O Daily Pulse exemplifica como coletar avaliações dos participantes a cada encontro e dar à equipe uma visão rápida do que precisa ser ajustado.'],
  ['Ambiente Integrado de Inovação Pública', 'Articulação entre áreas em desafios transversais. Dois exemplos trabalhados foram o fluxo de autorização de eventos públicos e a leitura de ocupação e movimentação da hotelaria.'],
  ['Serviços em Saúde, Educação e Cultura', 'Em Saúde, fluxos de atendimento nas UBS e conferência de sessões de fisioterapia. Em Educação, substituição de professores. Em Cultura, acessibilidade para pessoas com deficiência visual.'],
  ['UDR Produtor Rural, Painel VISA e Vitrine da DIP', 'Exemplos de organização de cadastros e atendimentos, integração de bases, análise territorial e gestão de projetos.'],
  ['Join.View, SIG patrimonial e Observatório ITBI', 'Projetos que mostram diferentes usos de dados territoriais, da visualização de informações urbanas à gestão de imóveis públicos e à análise de referências para avaliação imobiliária.'],
  ['Invista em Joinville e PDTI', 'Experiências em outras escalas de transformação. O portal organiza informações para quem avalia investir na cidade. O PDTI traduz prioridades de tecnologia e transformação digital em um plano de execução.'],
  ['Sandbox municipal e minutas de CPSI', 'A estruturação de sandbox municipal e de minutas de CPSI ilustra o trabalho de quem organiza a demanda pública.'],
  ['InovaCAU · Protótipo ONEfive', 'Demonstração de triagem para fiscalização digital desenvolvida para a oportunidade do CAU/SP.'],
];

/* A lâmpada da landing, de outro jeito: menor, sobre o hero escuro,
   flutuando devagar e acesa (a aura brilha em vez de tingir). Segue o mouse
   de leve, como o palco da home. O wrapper leva .of-hero porque todo o CSS
   do palco mora sob essa classe. */
function Pendente() {
  const ref = useRef(null);
  const palcoRef = useRef(null);
  useEffect(() => {
    const el = ref.current?.closest('.of-sec');
    const palco = palcoRef.current;
    if (!el || !palco) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const mover = (e) => {
      const r = el.getBoundingClientRect();
      palco.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      palco.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    };
    const sair = () => { palco.style.setProperty('--mx', 0); palco.style.setProperty('--my', 0); };
    el.addEventListener('mousemove', mover);
    el.addEventListener('mouseleave', sair);
    return () => { el.removeEventListener('mousemove', mover); el.removeEventListener('mouseleave', sair); };
  }, []);
  return (
    <div className="of-hero of-pf-lamp" ref={ref} aria-hidden="true">
      {/* A arte da lâmpada tem fundo cinza-claro (#E5E5E5): na home ele some
          no hero claro, aqui virava uma mancha no roxo. O filtro troca o claro
          por transparência: alfa = 13,25·A − 5·(R+G+B). O fundo (soma ≈ 2,69)
          zera; a fumaça colorida (soma até ~2,45) fica inteira. */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="of-pf-sem-branco" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -5 -5 -5 13.25 0" />
        </filter>
      </svg>
      <span className="of-pf-lamp__luz" />
      <PalcoLampada ref={palcoRef} />
    </div>
  );
}

/* Seção da landing: sangria de janela inteira + entrada "is-in". */
function Secao({ className = '', id, children, motes = [], antes = null, topo = false }) {
  const ref = useRef(null);
  // topo: a primeira dobra cola no alto da janela, como o hero da home
  useSangria(ref, { comTopo: topo });
  useRevealOnView(ref);
  return (
    <section className={'of-sec of-sec--full ' + className} id={id} ref={ref}>
      {motes.length > 0 && (
        <div className="of-sec__motes" aria-hidden="true">
          {motes.map((cor, i) => (
            <span
              key={cor + i}
              style={{
                [i % 2 ? 'right' : 'left']: i % 2 ? '-8%' : '-10%',
                top: i % 2 ? '45%' : '4%',
                width: i % 2 ? '30vw' : '34vw', height: i % 2 ? '30vw' : '34vw',
                background: `var(${cor})`, '--d': `${27 + i * 6}s`, '--del': `${i * 5}s`,
              }}
            />
          ))}
        </div>
      )}
      {antes}
      <div className="of-sec__inner">{children}</div>
    </section>
  );
}

/* Cada item entra sozinho ao aparecer, em cascata — a lista de ofertas é
   longa demais para entrar inteira junto com o título. */
function useCascata(ref, seletor) {
  useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return undefined;
    const itens = [...raiz.querySelectorAll(seletor)];
    if (!('IntersectionObserver' in window)) {
      itens.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.style.transitionDelay = `${(itens.indexOf(e.target) % 3) * 90}ms`;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }),
      { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }
    );
    itens.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref, seletor]);
}

/* Fio na cor da frente que enche conforme a lista passa pela tela. */
function useFio(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let pendente = 0;
    function medir() {
      pendente = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.7 - r.top) / r.height));
      el.style.setProperty('--pf-fio', p.toFixed(3));
    }
    const pede = () => { if (!pendente) pendente = requestAnimationFrame(medir); };
    medir();
    window.addEventListener('scroll', pede, { passive: true });
    window.addEventListener('resize', pede, { passive: true });
    return () => {
      window.removeEventListener('scroll', pede);
      window.removeEventListener('resize', pede);
      if (pendente) cancelAnimationFrame(pendente);
    };
  }, [ref]);
}

function Contador({ ate, prefixo = '' }) {
  const ref = useRef(null);
  const [n, definirN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      definirN(ate);
      return undefined;
    }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const ini = performance.now();
      const passo = (t) => {
        const k = Math.min(1, (t - ini) / 1400);
        definirN(Math.round(ate * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(passo);
      };
      raf = requestAnimationFrame(passo);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [ate]);
  return (
    <b ref={ref} className="num">
      {prefixo && <small>{prefixo}</small>}
      {n}
    </b>
  );
}

function Frente({ f }) {
  const listaRef = useRef(null);
  useCascata(listaRef, '.of-pf-oferta');
  useFio(listaRef);
  return (
    <Secao className={'of-pf-frente of-pf-frente--' + f.id + (f.escuro ? ' of-pf-escuro' : '')} id={f.id} motes={f.motes}>
      <div className="of-pf-frente__grade" style={{ '--pf-cor': `var(${f.cor})` }}>
        <header className="of-pf-frente__cab">
          <span className="of-pf-frente__n" aria-hidden="true">{f.n}</span>
          <div className="of-sec__eyebrow of-reveal">
            <i aria-hidden="true" />
            <span>Caminho {f.n}</span>
            <em aria-hidden="true" />
          </div>
          <h2 className="of-sec__title of-reveal of-d1">{f.nome}</h2>
          {f.sub && <p className="of-pf-frente__sub of-reveal of-d2">{f.sub}</p>}
          <p className="of-pf-frente__lead of-reveal of-d2">{f.lead}</p>
          <p className="of-sec__lead of-reveal of-d3">{f.texto}</p>
        </header>

        <div className="of-pf-ofertas" ref={listaRef} aria-label={'Ofertas de ' + f.nome}>
          <span className="of-pf-ofertas__fio" aria-hidden="true" />
          {f.ofertas.map(([nome, quando, entrega, temas], i) => (
            <article className="of-pf-oferta" key={nome}>
              <span className="of-pf-oferta__n num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{nome}</h3>
                <p className="of-pf-oferta__quando">{quando}</p>
                <p className="of-pf-oferta__entrega">{entrega}</p>
                {temas && (
                  <details className="of-pf-temas">
                    <summary>Ver temas das oficinas</summary>
                    <div className="of-pf-temas__lista">
                      {TEMAS.map(([eixo, temasEixo, pratica], k) => (
                        <div key={eixo} style={{ animationDelay: `${k * 50}ms` }}>
                          <h4>{eixo}</h4>
                          <p>{temasEixo}</p>
                          <p><strong>Aplicação prática:</strong> {pratica}</p>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </Secao>
  );
}

export function Abertura() {
  return (
    <Secao className="of-pf-hero of-pf-escuro" id="inicio" topo motes={['--of-pessoas', '--of-dados', '--of-processos']} antes={<Pendente />}>
      <div className="of-pf-hero__grade">
        <div>
          <div className="of-sec__eyebrow of-reveal">
            <i aria-hidden="true" />
            <span>Portfólio</span>
            <em aria-hidden="true" />
          </div>
          <h1 className="of-pf-hero__titulo of-reveal of-d1">
            Inovação pública
            <b>aplicada a desafios reais</b>
          </h1>
          <span className="of-pf-hero__regua" aria-hidden="true" />
        </div>
        <div className="of-pf-hero__lado">
          <p className="of-sec__lead of-reveal of-d2">
            Ajudamos órgãos públicos a desenvolver equipes, melhorar serviços e testar soluções para problemas que afetam a rotina dos servidores e a vida dos cidadãos.
          </p>
          <div className="of-sec__ctas of-reveal of-d3">
            <a className="of-cta-ghost" href="#caminhos"><span>Explorar o portfólio{SETA}</span></a>
            <a className="of-cta-solid" href="#contato">
              <span className="of-cta-solid__points" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
              <span className="of-cta-solid__label">Conversar sobre um desafio{SETA}</span>
            </a>
          </div>
        </div>
      </div>

      <nav className="of-pf-caminhos" id="caminhos" aria-label="Três caminhos de inovação">
        {CAMINHOS.map((c, i) => (
          <a key={c.id} className={'of-pf-caminho of-reveal of-d' + (i + 3)} href={'#' + c.id} style={{ '--pf-cor': `var(${c.cor})` }}>
            <span className="of-pf-caminho__n num">{c.n}</span>
            <span className="of-pf-caminho__texto">
              <strong>{c.nome}</strong>
              {c.sub && <em>{c.sub}</em>}
              <span>{c.frase}</span>
            </span>
            <span className="of-pf-caminho__seta" aria-hidden="true">{SETA}</span>
          </a>
        ))}
      </nav>
    </Secao>
  );
}

export function Frentes() {
  return FRENTES.map((f) => <Frente key={f.id} f={f} />);
}

export function Experiencias() {
  const ref = useRef(null);
  useCascata(ref, '.of-pf-caso, .of-pf-outras li');
  return (
    <Secao className="of-pf-exp of-pf-escuro" id="experiencias" motes={['--of-tecnologia', '--of-metodo', '--of-pessoas']}>
      <div ref={ref}>
        <div className="of-sec__eyebrow of-reveal">
          <i aria-hidden="true" />
          <span>Experiências</span>
          <em aria-hidden="true" />
        </div>
        <h2 className="of-sec__title of-reveal of-d1">
          Experiências
          <b>em destaque</b>
        </h2>

        <div className="of-pf-casos">
          {DESTAQUES.map((c) => (
            <article key={c.nome} className={'of-pf-caso' + (c.destaque ? ' of-pf-caso--forte' : '')} style={{ '--pf-cor': `var(${c.cor})` }}>
              <p className="of-pf-caso__etiqueta">{c.etiqueta}</p>
              <h3>{c.nome}</h3>
              {c.numeros && (
                <div className="of-pf-caso__numeros">
                  {c.numeros.map(([ate, prefixo, rotulo]) => (
                    <div key={rotulo}>
                      <Contador ate={ate} prefixo={prefixo} />
                      <span>{rotulo}</span>
                    </div>
                  ))}
                </div>
              )}
              <dl>
                {c.itens.map(([t, d]) => (
                  <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
                ))}
              </dl>
              {c.fonte && <p className="of-pf-caso__fonte">{c.fonte}</p>}
            </article>
          ))}
        </div>

        <details className="of-pf-mais">
          <summary>Ver outras experiências</summary>
          <ul className="of-pf-outras">
            {OUTRAS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ul>
        </details>
      </div>
    </Secao>
  );
}

const POCKET_ETAPAS = [
  ['Dia 1', 'Entender o desafio', 'O problema é delimitado com quem convive com ele: o que acontece, quem é afetado, o que já foi tentado e quais áreas estão envolvidas.'],
  ['Dia 2', 'Desenhar o caminho', 'As hipóteses são priorizadas e viram um plano: o que testar primeiro, quem participa e quais decisões precisam ser tomadas.'],
  ['Entrega', 'Rota de trabalho', 'Um documento com o problema delimitado, as áreas envolvidas e os próximos passos, pronto para a equipe seguir.'],
];

const POCKET_LEVA = ['O problema delimitado', 'As áreas envolvidas e seus papéis', 'Os próximos passos, com responsáveis'];

const POCKET_ZAP = 'https://wa.me/554899533203?text=' + encodeURIComponent('Olá! Quero saber mais sobre a Imersão Pocket para o nosso órgão.');

export function Pocket() {
  const ref = useRef(null);
  useCascata(ref, '.of-pf-etapa');
  return (
    <Secao className="of-pf-pocket" id="imersao" motes={['--of-metodo', '--of-pessoas']}>
      <div className="of-pf-pocket__caixa of-reveal">
        <span className="of-pf-pocket__aro" aria-hidden="true" />
        <div className="of-pf-pocket__miolo" ref={ref}>
          <div className="of-pf-pocket__topo">
            <div>
              <div className="of-sec__eyebrow">
                <i aria-hidden="true" />
                <span>Imersão Pocket · a porta de entrada</span>
                <em aria-hidden="true" />
              </div>
              <h2 className="of-pf-pocket__titulo">Dois dias, 16 horas e um desafio real do órgão.</h2>
              <p className="of-pf-pocket__intro">
                Para quem tem um problema concreto e ainda não sabe por onde começar. Em dois dias, a equipe sai com uma rota de trabalho: o problema delimitado, as áreas envolvidas e os próximos passos.
              </p>
            </div>
            <div className="of-pf-pocket__fatos">
              <div><Contador ate={2} /><span>dias de imersão</span></div>
              <div><Contador ate={16} /><span>horas de trabalho</span></div>
              <div><Contador ate={1} /><span>desafio real do órgão</span></div>
            </div>
          </div>

          <ol className="of-pf-etapas">
            {POCKET_ETAPAS.map(([quando, titulo, texto], i) => (
              <li className={'of-pf-etapa' + (i === POCKET_ETAPAS.length - 1 ? ' of-pf-etapa--fim' : '')} key={quando}>
                <span className="of-pf-etapa__marco num">{quando}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>

          <div className="of-pf-pocket__base">
            <div>
              <p className="of-pf-pocket__rotulo">O órgão leva para casa</p>
              <ul className="of-pf-pocket__leva">
                {POCKET_LEVA.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
            <div className="of-pf-pocket__cta">
              <a className="of-cta-solid" href={POCKET_ZAP} target="_blank" rel="noopener">
                <span className="of-cta-solid__points" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
                <span className="of-cta-solid__label">Quero uma Imersão Pocket{SETA}</span>
              </a>
              <a className="of-cta-ghost" href="#caminhos"><span>Ver os três caminhos{SETA}</span></a>
            </div>
          </div>
        </div>
      </div>
    </Secao>
  );
}
