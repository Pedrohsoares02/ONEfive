import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

/* Desenha o contrato montado por lib/minutaParceiro.js num PDF A4.
   Helvetica padrão: cobre acentos do português (WinAnsi), sem embutir fonte.
   Só servidor — é o arquivo enviado à plataforma de assinatura. */

const A4 = [595.28, 841.89];
const MARGEM = 64;
const TINTA = rgb(0.165, 0.082, 0.271); // --ink do painel

function quebrar(texto, fonte, tamanho, largura) {
  const linhas = [];
  let atual = '';
  for (const palavra of texto.split(/\s+/)) {
    const tentativa = atual ? atual + ' ' + palavra : palavra;
    if (fonte.widthOfTextAtSize(tentativa, tamanho) <= largura) atual = tentativa;
    else { if (atual) linhas.push(atual); atual = palavra; }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

export async function contratoEmPdf({ titulo, blocos }) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(titulo);
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const largura = A4[0] - MARGEM * 2;

  let pagina = pdf.addPage(A4);
  let y = A4[1] - MARGEM;

  function escrever(linhas, fonte, tamanho, depois) {
    const altura = tamanho * 1.45;
    for (const linha of linhas) {
      if (y - altura < MARGEM) { pagina = pdf.addPage(A4); y = A4[1] - MARGEM; }
      pagina.drawText(linha, { x: MARGEM, y: y - tamanho, size: tamanho, font: fonte, color: TINTA });
      y -= altura;
    }
    y -= depois;
  }

  escrever(quebrar(titulo, negrito, 16, largura), negrito, 16, 14);
  for (const b of blocos) {
    if (b.tipo === 'titulo') { y -= 6; escrever(quebrar(b.texto, negrito, 11.5, largura), negrito, 11.5, 4); }
    else if (b.tipo === 'assinatura') { y -= 28; escrever(['_'.repeat(48), ...quebrar(b.texto, normal, 10.5, largura)], normal, 10.5, 0); }
    else escrever(quebrar(b.texto, normal, 10.5, largura), normal, 10.5, 6);
  }
  return pdf.save();
}
