import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

import { INTER_400, INTER_600, POPPINS_600, LOGO_PNG } from './marca/ativos.js';

/* Desenha o contrato montado por lib/minutaParceiro.js num PDF A4 com a
   identidade da ONE FIVE: logo, Poppins nos títulos, Inter no texto,
   cores do painel. O TEXTO não muda aqui — só a forma.
   Só servidor: é o arquivo enviado à plataforma de assinatura. */

const A4 = [595.28, 841.89];
const M = { x: 62, topo: 112, base: 70 }; // margens; o topo deixa lugar ao cabeçalho
const LARGURA = A4[0] - M.x * 2;

const cor = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const TINTA = cor('#2A1545');
const SUAVE = cor('#6B6280');
const LINHA = cor('#E7E3EE');
const FUNDO = cor('#F8F7FB');
const VIVO = cor('#E6186F');

const CORPO = 9.6;
const ENTRELINHA = CORPO * 1.62;
const PARAGRAFO = 6.5;

const bytes = (b64) => Uint8Array.from(Buffer.from(b64, 'base64'));

function palavras(texto) {
  return texto.split(/\s+/).filter(Boolean);
}

/* Quebra em linhas que cabem na largura. Devolve [{ palavras, ultima }]. */
function linhas(texto, fonte, tamanho, largura) {
  const saida = [];
  let atual = [];
  for (const p of palavras(texto)) {
    const tentativa = [...atual, p].join(' ');
    if (atual.length && fonte.widthOfTextAtSize(tentativa, tamanho) > largura) {
      saida.push({ palavras: atual, ultima: false });
      atual = [p];
    } else atual.push(p);
  }
  if (atual.length) saida.push({ palavras: atual, ultima: true });
  return saida;
}

export async function contratoEmPdf({ titulo, blocos }, { rodape = '' } = {}) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(titulo);
  pdf.setAuthor('ONE FIVE INOVAÇÃO E NEGÓCIOS LTDA');

  const texto = await pdf.embedFont(bytes(INTER_400), { subset: true });
  const forte = await pdf.embedFont(bytes(INTER_600), { subset: true });
  const display = await pdf.embedFont(bytes(POPPINS_600), { subset: true });
  const logo = await pdf.embedPng(bytes(LOGO_PNG));

  let pagina;
  let y;

  function novaPagina() {
    pagina = pdf.addPage(A4);
    y = A4[1] - M.topo;
  }
  function caber(altura) {
    if (y - altura < M.base) novaPagina();
  }

  /* Parágrafo justificado; a última linha fica alinhada à esquerda. */
  function paragrafo(t, { fonte = texto, tamanho = CORPO, recuo = 0, direita = 0, corTexto = TINTA, depois = PARAGRAFO } = {}) {
    const largura = LARGURA - recuo - direita;
    const espaco = fonte.widthOfTextAtSize(' ', tamanho);
    for (const l of linhas(t, fonte, tamanho, largura)) {
      caber(ENTRELINHA);
      const larguras = l.palavras.map((p) => fonte.widthOfTextAtSize(p, tamanho));
      const sobra = largura - larguras.reduce((a, b) => a + b, 0);
      const vao = l.ultima || l.palavras.length === 1 ? espaco : sobra / (l.palavras.length - 1);
      let x = M.x + recuo;
      l.palavras.forEach((p, i) => {
        pagina.drawText(p, { x, y: y - tamanho, size: tamanho, font: fonte, color: corTexto });
        x += larguras[i] + vao;
      });
      y -= ENTRELINHA;
    }
    y -= depois;
  }

  // ---------- capa: título ----------
  novaPagina();
  y += 8;
  pagina.drawText('CONTRATO', { x: M.x, y: y - 9, size: 8, font: forte, color: VIVO });
  y -= 22;
  for (const l of linhas(titulo, display, 19, LARGURA)) {
    pagina.drawText(l.palavras.join(' '), { x: M.x, y: y - 19, size: 19, font: display, color: TINTA });
    y -= 25;
  }
  pagina.drawRectangle({ x: M.x, y: y - 6, width: 46, height: 2, color: VIVO });
  y -= 30;

  // ---------- partes: os parágrafos antes da primeira cláusula ----------
  const primeiraClausula = blocos.findIndex((b) => b.tipo === 'titulo');
  const partes = blocos.slice(0, primeiraClausula);
  const resto = blocos.slice(primeiraClausula);
  const qualificacoes = partes.slice(0, 2);
  const abertura = partes.slice(2);

  // caixa clara com as duas qualificações; altura medida antes de desenhar
  const pad = 14;
  const medir = (t) => linhas(t, texto, CORPO, LARGURA - pad * 2).length * ENTRELINHA;
  const alturaCaixa = pad * 2 + qualificacoes.reduce((t, b) => t + medir(b.texto), 0) + PARAGRAFO * (qualificacoes.length - 1) + 14;
  caber(alturaCaixa);
  pagina.drawRectangle({ x: M.x, y: y - alturaCaixa, width: LARGURA, height: alturaCaixa, color: FUNDO, borderColor: LINHA, borderWidth: 0.6 });
  y -= pad;
  pagina.drawText('PARTES', { x: M.x + pad, y: y - 7, size: 7, font: forte, color: SUAVE });
  y -= 14;
  qualificacoes.forEach((b, i) => {
    paragrafo(b.texto, { recuo: pad, direita: pad, depois: i < qualificacoes.length - 1 ? PARAGRAFO : 0 });
  });
  y -= pad + 12;
  abertura.forEach((b) => paragrafo(b.texto));

  // ---------- cláusulas ----------
  const assinaturas = [];
  let fecho = [];
  for (const b of resto) {
    if (b.tipo === 'assinatura') { assinaturas.push(b); continue; }
    if (b.tipo === 'titulo') {
      caber(ENTRELINHA * 4 + 26); // título nunca fica sozinho no pé da página
      y -= 10;
      const [rotulo, ...nome] = b.texto.split('. ');
      pagina.drawRectangle({ x: M.x, y: y - 7.5, width: 3, height: 9, color: VIVO });
      pagina.drawText(rotulo.toUpperCase(), { x: M.x + 10, y: y - 7, size: 7.5, font: forte, color: VIVO });
      y -= 15;
      if (nome.length) {
        for (const l of linhas(nome.join('. '), display, 10.5, LARGURA)) {
          pagina.drawText(l.palavras.join(' '), { x: M.x, y: y - 10.5, size: 10.5, font: display, color: TINTA });
          y -= 15;
        }
      }
      y -= 5;
      continue;
    }
    // local e data, e a frase de fecho, ficam junto das assinaturas
    if (/^E, por estarem de acordo/.test(b.texto) || /, \d{2}\/\d{2}\/\d{4}\.$|\[a definir\]\.$/.test(b.texto)) {
      fecho.push(b.texto);
      continue;
    }
    const item = /^[a-e]\) /.test(b.texto);
    paragrafo(b.texto, { recuo: item ? 16 : 0, depois: item ? 3.5 : PARAGRAFO });
  }

  // ---------- fecho + assinaturas, sempre na mesma página ----------
  caber(ENTRELINHA * (fecho.length + 1) + 120);
  y -= 6;
  fecho.forEach((t) => paragrafo(t));
  y -= 46;
  const coluna = (LARGURA - 36) / 2;
  assinaturas.slice(0, 2).forEach((a, i) => {
    const x = M.x + i * (coluna + 36);
    pagina.drawLine({ start: { x, y }, end: { x: x + coluna, y }, thickness: 0.7, color: TINTA });
    let yy = y - 13;
    for (const l of linhas(a.texto, forte, 8.6, coluna)) {
      pagina.drawText(l.palavras.join(' '), { x, y: yy, size: 8.6, font: forte, color: TINTA });
      yy -= 12;
    }
    if (a.papel) pagina.drawText(a.papel, { x, y: yy, size: 8, font: texto, color: SUAVE });
  });

  // ---------- cabeçalho e rodapé em todas as páginas ----------
  const paginas = pdf.getPages();
  const alturaLogo = 30;
  const larguraLogo = (logo.width / logo.height) * alturaLogo;
  paginas.forEach((p, i) => {
    p.drawImage(logo, { x: M.x, y: A4[1] - 52 - alturaLogo, width: larguraLogo, height: alturaLogo });
    const sobre = titulo.toUpperCase();
    const ts = 6.8;
    p.drawText(sobre, {
      x: A4[0] - M.x - forte.widthOfTextAtSize(sobre, ts), y: A4[1] - 52 - alturaLogo + 4, size: ts, font: forte, color: SUAVE,
    });
    p.drawLine({ start: { x: M.x, y: A4[1] - 92 }, end: { x: A4[0] - M.x, y: A4[1] - 92 }, thickness: 0.6, color: LINHA });

    p.drawLine({ start: { x: M.x, y: 48 }, end: { x: A4[0] - M.x, y: 48 }, thickness: 0.6, color: LINHA });
    if (rodape) p.drawText(rodape, { x: M.x, y: 34, size: 7, font: texto, color: SUAVE });
    const num = `${i + 1} / ${paginas.length}`;
    p.drawText(num, { x: A4[0] - M.x - texto.widthOfTextAtSize(num, 7), y: 34, size: 7, font: texto, color: SUAVE });
  });

  return pdf.save();
}
