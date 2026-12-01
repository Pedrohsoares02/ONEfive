# Parceiros — plano de implementação

Decidido em 01/12/2026. Maquete aprovada: `docs/do-chat/parceiros-maquete.html`
(feita pelo ChatGPT a partir de `docs/do-chat/parceiros-prompt.md`).

## O problema

Parte dos negócios chega por indicação, e o parceiro recebe um percentual.
Hoje isso vive na cabeça de quem fechou: ninguém sabe quanto deve, a quem, de
qual projeto, nem se já pagou. E a comissão é custo — sem ela, a margem que o
painel mostra está errada.

## Decisão de negócio

**A comissão é calculada sobre o recebido, não sobre o contratado.** O
parceiro só tem a receber quando a prefeitura paga a ONEfive. No setor público,
contrato assinado não é dinheiro na conta: empenho atrasa, parcela é cortada,
aditivo muda o valor. Decisão do Ricardo.

## Cálculo — `lib/comissao.js`, puro e testado

Por vínculo negócio × parceiro:

- **recebido** = soma das receitas do negócio com `pago_em` preenchido
- **prevista** = `valor_previsto × %` (zero se a etapa for Perdido)
- **devida** = `recebido × %`
- **paga** = soma dos custos daquele parceiro naquele negócio, com `pago_em`
- **a pagar agora** = `max(0, devida − paga)`
- **condicionada** = `max(0, prevista − devida)` — o que ele ainda vai
  receber quando o cliente pagar

**Margem do negócio** = valor − custos que não são comissão − comissão
prevista total. A comissão já paga está dentro da prevista: não somar duas
vezes. Conferir como `Financeiro.js` calcula a margem hoje antes de mexer.

*Como ficou (`margemComComissao`):* a margem de sempre usa a receita
**lançada** como base, então a comissão entra sobre essa mesma base
(receita lançada × %), e por parceiro conta o maior entre isso e o já pago.
Sobre `valor_previsto`, um projeto com só a primeira parcela lançada
mostraria margem negativa. Custo com `parceiro_id` fica fora dos "outros
custos".

Travas (vieram da maquete, mantém):

- o percentual de um vínculo não pode cair a ponto de a devida ficar menor que
  a já paga
- vínculo com pagamento registrado não pode ser removido

## Banco

- **`parceiro`** — nome, tipo (`pessoa` | `empresa`), organização ou vínculo,
  e-mail, telefone, percentual padrão (`numeric(5,2)`, 0 a 100), tipo de dado
  de pagamento (`pix` | `conta`), dado de pagamento, observações.
- **`negocio_parceiro`** — `negocio_id` (cascade), `parceiro_id` (restrict),
  percentual combinado naquele negócio. Chave primária nos dois ids. Um
  negócio pode ter mais de um parceiro.
- **`financeiro.parceiro_id`** — coluna nova, opcional. Marcar comissão como
  paga cria um lançamento real: tipo custo, rubrica "Comissão de parceiro",
  `pago_em` = hoje. O dinheiro que saiu é lançamento; a previsão é calculada.
- RLS no padrão do resto: ler e escrever com `e_do_time()`, apagar com
  `sou_admin()`. Gatilho de evento na linha do tempo para vínculo criado,
  percentual alterado e comissão paga.

**Não pedir CPF nem documento.** Nada na tela precisa deles.

## Dado de pagamento

Só vai ao navegador quando alguém clica em "Revelar": ação de servidor, nunca
no HTML inicial da ficha. Protege contra print e contra quem olha por cima do
ombro. Não protege contra um sócio — os três leem tudo pelo RLS, e isso é
aceito.

## Telas

1. **`/painel/parceiros`** — link novo na navegação. Lista com busca; no topo,
   parceiros cadastrados, comissão a pagar agora (bloco escuro, `--ink`),
   comissão paga.
2. **`/painel/parceiro/[id]`** — ficha. Quatro números: valor contratado dos
   projetos indicados, comissão paga, a pagar agora, condicionada. À esquerda,
   o cadastro e o dado de pagamento escondido. À direita, os negócios
   indicados com status (estimativa de lead, a pagar, parcialmente paga, paga,
   aguardando recebimento).
3. **Novo negócio** — campo "Parceiros (opcional)" com busca. Ao escolher, o
   percentual padrão vem preenchido e pode ser trocado; a conta aparece na
   hora ("10% de R$ 180.000 = R$ 18.000"). "+ Cadastrar novo parceiro" pede só
   nome e percentual, sem sair do formulário.
4. **Ficha do negócio** — bloco "Parceiros" na coluna da esquerda, abaixo de
   "Quem decide lá dentro". No financeiro, uma linha por comissão com *a pagar
   agora* e *condicionada*, e o botão "Marcar como paga".

## Componente de escolha

A lista de escolha da maquete (botão + menu desenhado, teclado e ARIA) vira um
componente do painel e substitui os `<select>` nativos nos formulários. Isso
fecha o pedido de 19/11 sobre o menu cinza do sistema e a seta colada na borda.

## O que não vem da maquete

- os nomes do time (Marina, Daniel são fictícios: o time é Ricardo, Leo, Lucas)
- as telas de Leads e Projetos que ela redesenhou só como cenário
- o campo "já recebido do cliente" digitado: o recebido sai do financeiro
- o seletor "Tipo de negócio" no formulário: lead ou projeto se deduz da etapa
- o cabeçalho próprio: usar `NavPainel`
