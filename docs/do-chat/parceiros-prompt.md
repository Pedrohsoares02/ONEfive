# Prompt — feature de Parceiros

Abra uma conversa nova, anexe `briefing.md` e cole tudo abaixo da linha.

---

Voltando ao painel da ONEfive. Desta vez não é uma tela que já existe: é uma
funcionalidade nova, e quero ver a maquete antes de o Claude construir.

Da última vez você disse que o `briefing.md` não chegou e usou uma paleta
inventada. Para não acontecer de novo, o essencial da identidade vai também
aqui embaixo. Se o anexo chegar, ele vale; se não chegar, isto basta.

## O problema

Parte dos nossos negócios chega por indicação. Uma pessoa ou empresa nos
apresenta a uma prefeitura, ajuda a abrir a porta, e nós a remuneramos com um
percentual do contrato. Hoje isso vive na cabeça de quem fechou o negócio. Não
sabemos quanto devemos, a quem, de qual projeto, nem se já pagamos.

E a comissão do parceiro é custo do projeto. Se ela não aparece no
financeiro, a margem que o painel mostra está errada.

## O que a funcionalidade precisa fazer

**1. Um cadastro de parceiros.** Uma página própria no painel, ao lado de
Leads e Projetos. Para cada parceiro:

- nome, e se é pessoa ou empresa
- contato: e-mail e telefone
- organização ou vínculo (exemplo: "consultor independente", "ex-secretário de
  Itajaí", "empresa de software parceira")
- percentual padrão de remuneração
- dados para pagamento (chave PIX ou conta) — ver o cuidado abaixo
- observações livres

**2. A ficha do parceiro.** Os negócios em que ele apareceu, com o valor de
cada um, o percentual combinado naquele negócio, a comissão que isso gera e se
já foi paga. No topo, o que importa num relance: quanto ele já gerou de
negócio para nós, quanto já recebeu, quanto falta pagar.

**3. O parceiro dentro do negócio.** Quando a gente cria um lead ou projeto, e
depois na ficha dele, precisa haver um campo para escolher o parceiro numa
lista. Regras:

- A lista mostra os parceiros já cadastrados e permite buscar digitando.
- Se ele ainda não existe, dá para criar ali mesmo, só com nome e percentual,
  sem sair do formulário. O resto se completa depois.
- Ao escolher, o percentual padrão dele aparece preenchido, mas pode ser
  alterado só para aquele negócio. Às vezes combinamos 10% com alguém que
  normalmente leva 5%.
- Assim que houver parceiro e valor, o campo mostra quanto isso dá em reais,
  na hora: "10% de R$ 180.000 = R$ 18.000".
- Um negócio pode ter mais de um parceiro. É raro, mas acontece.
- Negócio sem parceiro é o caso normal, e a tela não pode tratar isso como
  pendência.

**4. A comissão vira custo.** No financeiro do negócio, a comissão aparece
como um custo, identificada como comissão de parceiro, e entra na conta da
margem. Se o valor do negócio mudar, ela acompanha. Quando pagarmos, marcamos
como paga, do mesmo jeito que os outros lançamentos.

## Um cuidado que eu quero ver resolvido no desenho

Chave PIX e conta bancária são dados pessoais de quem não é da empresa. Os
três sócios veem tudo no painel, mas isso não precisa ficar exposto toda vez
que alguém abre a ficha. Mostre o dado de pagamento escondido por padrão, com
um gesto deliberado para revelar. Não peça CPF nem documento: não precisamos
deles para nada que a tela faz.

## Uma decisão em aberto, e quero sua opinião

A comissão é calculada sobre o valor contratado ou sobre o que o cliente de
fato pagou? No setor público, contrato assinado não é dinheiro na conta:
empenho atrasa, parcela é cortada, aditivo muda o valor. Pagar o parceiro
sobre o contratado pode nos fazer pagar por dinheiro que nunca entrou. Pagar
sobre o recebido é mais seguro para nós e pior para ele.

Me diga o que você faria e por quê, e desenhe com a sua escolha. Se a sua
escolha for "sobre o recebido", a ficha do parceiro precisa separar o que ele
tem a receber agora do que só vai receber quando o cliente pagar.

## O que já existe, para você não contradizer

- **Leads:** quadro de cinco etapas (Contato, Diagnóstico, Proposta enviada,
  Negociação, Perdido). Valor em jogo, previsão ponderada, cartões que abrem
  um painel lateral ao clicar.
- **Projetos:** virou uma fila de ação, a partir da sua maquete da última
  rodada. As etapas reais de projeto são Em andamento, Em risco, Concluído e
  Encerrado — não Validação ou Desenho, que vieram inventadas da outra vez.
- **Ficha do negócio:** duas colunas. À esquerda, fixa, o que se consulta:
  etapa, dono, valor, datas, "quem decide lá dentro" e notas. À direita, o que
  se opera: tarefas, financeiro, linha do tempo. **O parceiro entra na coluna
  da esquerda**, abaixo de "quem decide lá dentro".
- **Formulário de novo negócio:** uma janela com cliente, o que foi pedido,
  etapa, dono, valor e data do primeiro contato. O parceiro entra aqui.

## Identidade, se o anexo não chegar

Fundo claro, superfícies brancas, traço fino, bastante respiro. O roxo escuro
`#2A1545` é a nossa tinta: texto, títulos, e superfície escura quando um bloco
precisa se destacar. O rosa é acento: ação principal e risco, com parcimônia.

```
--ink     #2A1545   texto, títulos, superfície escura
--paper   #F8F7FB   fundo da página
--card    #FFFFFF   superfície
--muted   #6B6280   texto secundário
--line    #E7E3EE   bordas
--vivo    #E6186F   ação principal
--risk    #C9145E   vencido, em risco
--warn    #A8780C   atenção
--cool    #1F6FB2   informação
--dados   #8E5BB5   roxo médio, categoria
```

Tipografia do Google Fonts: **Poppins 600** nos títulos e números grandes
(`letter-spacing: -.035em`), **Inter 400/500** no resto (15px de base),
**JetBrains Mono** em dinheiro, percentual, datas e códigos. Cantos de 10 a
12px em cartão, 999px em botão e etiqueta. Português do Brasil, caixa baixa de
frase.

**Um pedido específico:** nada de `<select>` nativo. O menu que abre ao clicar
num campo de escolha tem que ser desenhado por você, na nossa identidade, com
a seta afastada da borda direita do campo — a mesma distância do texto à
esquerda. O menu cinza do sistema operacional foi uma reclamação nossa, e a
lista de parceiros é exatamente o lugar onde ele apareceria.

## O que entregar

Um único arquivo HTML autônomo, CSS numa tag `<style>`, JavaScript simples,
sem framework. Navegável entre:

1. a página de parceiros (a lista)
2. a ficha de um parceiro
3. o formulário de novo negócio, com o campo de parceiro aberto
4. o bloco do parceiro na ficha do negócio, e a comissão aparecendo no
   financeiro como custo

Dados fictícios realistas: quatro ou cinco parceiros, uns com vários negócios,
um sem nenhum ainda, um com comissão paga e outra pendente. Valores de
contrato entre R$ 80 mil e R$ 500 mil, percentuais entre 3% e 15%.

Antes de desenhar, me diga em poucas linhas o que você entendeu e qual a sua
resposta para a decisão em aberto. Se eu concordar, você desenha.
