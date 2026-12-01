/* Um número do topo das telas de Parceiros. O escuro é o que pede ação. */
export default function Numero({ rotulo, valor, nota, escuro = false }) {
  return (
    <article className={'pa-numero' + (escuro ? ' escuro' : '')}>
      <span className="pa-numero__r">{rotulo}</span>
      <strong className="num">{valor}</strong>
      {nota && <span className="pa-numero__r">{nota}</span>}
    </article>
  );
}
