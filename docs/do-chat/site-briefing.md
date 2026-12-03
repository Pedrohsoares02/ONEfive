# Site da ONEfive — o que você precisa saber para propor uma página

Anexe este arquivo antes de pedir qualquer coisa do site. Ele existe porque
você não enxerga o repositório. O `briefing.md` desta pasta é do **painel
interno**, outro público e outro tom: não use ele para o site.

O site no ar: https://onefive-br.vercel.app. Abra e role a página inteira
antes de propor. A página nova tem de parecer feita pelas mesmas mãos.

## O que é

A ONEfive é uma consultoria de inovação no setor público, de Santa Catarina.
O site é a vitrine para quem decide em órgão público: secretários, diretores,
coordenadores de inovação, equipes de gestão de pessoas. Gente ocupada, que
chega com um problema concreto e quer saber, rápido, se a ONEfive resolve.

Tom: direto, concreto, sem jargão de startup e sem promessa vaga. Fala de
servidor, de serviço, de cidadão, de fluxo, de teste. Nunca "transforme sua
gestão", nunca "soluções disruptivas".

## O que entregar

Um arquivo HTML sozinho, que abra com dois cliques: CSS numa tag `<style>` no
topo, JavaScript simples no fim se precisar de interação. Sem framework, sem
build, sem dependência além das fontes do Google.

Não entregue componente React nem nomes de classe pensando no código do
projeto. O que sai daqui é maquete para o Ricardo aprovar; quem transforma em
código é o Claude, depois.

## A identidade

Fundo branco, superfícies quase brancas, traço fino, muito respiro. Sensação de
leveza e segurança. As cinco cores da marca são acento, nunca fundo de seção
inteira.

```
--text-main:     #2A1545   texto e títulos (roxo quase preto)
--text-muted:    #6B6280   texto secundário
--text-light:    #A9A2B8   rótulos discretos
--bg-body:       #FFFFFF   fundo
--bg-canvas:     #FAFAFC   fundo alternado de seção
--bg-surface:    #F4F2F7   cartões, caixas
--border-light:  #E7E3EE   bordas
--border-hover:  #CFC7DC   borda ao passar o mouse

as cinco cores da marca:
--of-pessoas:    #E6186F   rosa
--of-processos:  #1F6FB2   azul
--of-tecnologia: #35A8DF   azul claro
--of-dados:      #8E5BB5   roxo
--of-metodo:     #F0B429   amarelo

gradiente da marca (só em detalhe fino: régua, fio, borda de destaque):
linear-gradient(90deg, #E6186F 0%, #8E5BB5 28%, #1F6FB2 55%, #35A8DF 78%, #F0B429 100%)
```

Cada um dos três caminhos já tem cor no site, e a página nova mantém:

- **Cultura de inovação** → rosa `#E6186F`
- **Inovação fechada** → roxo `#8E5BB5`
- **Inovação aberta** → azul `#1F6FB2`

O logo é a palavra **ONEfive** ("ONE" pesado, "five" leve, roxo `#2A1545`)
com cinco traços arredondados nas cinco cores acima dela.

## Tipografia (Google Fonts)

- **Poppins 600** nos títulos, com `letter-spacing` negativo (de -.035em a
  -.05em) e entrelinha curta (~1.0). Títulos de seção grandes:
  `clamp(2rem, 5vw, 4rem)`.
- **Inter 400/500** no texto, 1.0625 a 1.125rem, entrelinha 1.7.
- **JetBrains Mono 500** só em rótulos pequenos ("eyebrow" acima do título,
  numeração 01/02/03): `.6875rem` a `.75rem`, CAIXA ALTA, `letter-spacing`
  de .18em a .3em. É o único lugar com caixa alta.

## Padrões que o site já usa

- **Cabeçalho fixo** branco, com o logo à esquerda, links de âncora no meio,
  "Fale com a gente" em destaque e "Entrar" (para o painel) à direita. No
  celular vira um menu numerado (01, 02, 03…), em JetBrains Mono.
- **Seção** = eyebrow em mono, título grande em Poppins, um parágrafo de
  abertura em Inter, e o conteúdo. Numeração 01/02/03 quando há sequência.
- **Os três caminhos** aparecem hoje na seção "Três caminhos para inovar":
  uma linha por caminho, com número, título, uma frase e, ao abrir, o
  conceito, três ofertas e "O resultado esperado". A página de portfólio
  aprofunda isso; não pode contradizer.
- **Botões**: cápsula (`border-radius: 999px`), o principal em `#2A1545` ou
  rosa, o secundário só com borda. Seta "→" no fim do texto.
- **Animação**: entrada suave ao rolar (subir 12–20px e aparecer), curva
  `cubic-bezier(0.16, 1, 0.3, 1)`. Nada que pisque ou gire.

## O que evitar

Gradiente de fundo em seção inteira, sombra colorida, emoji, ícone dentro de
caixinha colorida, foto de banco de imagem, número grande sem rótulo, três
cartões idênticos repetidos só para preencher, texto motivacional. Se uma frase
não ajuda o visitante a decidir se a ONEfive resolve o problema dele, corte.
