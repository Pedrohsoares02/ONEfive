import '../portfolio.css';

import Topo from '@/components/Topo';
import { Abertura, Frentes, Experiencias, Pocket } from '@/components/Portfolio';
import Final from '@/components/Final';
import Rodape from '@/components/Rodape';

export const metadata = {
  title: 'Portfólio — ONEfive',
  description: 'Cultura de Inovação, Inovação Fechada e Inovação Aberta para órgãos públicos.',
};

// Na página inicial os links são âncoras; aqui voltam para a home.
const LINKS = [
  { txt: 'As cinco frentes', url: '/#frentes' },
  { txt: 'O programa', url: '/#caminhos' },
  { txt: 'Nosso legado', url: '/#legado' },
  { txt: 'Portfólio', url: '/portfolio' },
  { txt: 'Fale com a gente', url: '#contato' },
];

const MAPA = [
  ['.of-pf-hero', 'Portfólio', '01', '#E6186F'],
  ['#cultura', 'Cultura de Inovação', '02', '#E6186F'],
  ['#fechada', 'Inovação Fechada', '03', '#8E5BB5'],
  ['#aberta', 'Inovação Aberta', '04', '#1F6FB2'],
  ['#experiencias', 'Experiências', '05', '#35A8DF'],
  ['#imersao', 'Imersão Pocket', '06', '#F0B429'],
  ['#contato', 'Fale com a gente', '07', '#F0B429'],
];

export default function PaginaPortfolio() {
  return (
    <>
      <Topo links={LINKS} mapa={MAPA} inicio="/" atual="/portfolio" />
      <main>
        <Abertura />
        <Frentes />
        <Experiencias />
        <Pocket />
        <Final frase="Qual desafio público vocês precisam resolver?" cta="Conversar sobre o desafio" />
      </main>
      <Rodape />
    </>
  );
}
