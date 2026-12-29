/* Nome colado: arruma o nome e o desenho na plaquinha e enrola a malha
   para mostrar no copo. Não toca na tela. Roda igual no navegador e no Node. */
import { compor, REGRAS } from '../kit-pet/kit.js';
import TEMAS from './temas.js';

// Mesmas medidas do caneca.scad. O encaixe é igual em todos os copos.
export const PLACA = { larg: 72, alt: 24, esp: 0.8, prof: 0.9, margem: 3, vao: 3, desenho: 17, letra: 12.5, letraMin: 4.5, max: 14 };

/* Devolve { letras, erro, altura }. Cada letra é [pontos, caminhos, reforço]. */
export function arrumar(texto, tema, fonte) {
  const nome = texto.normalize('NFC').replace(/\s+/g, ' ').trim(), P = PLACA;
  const falha = (erro) => ({ nome, letras: [], erro });
  if (!nome) return falha('Digite o nome para a plaquinha.');
  if ([...nome].length > P.max) return falha(`O nome da plaquinha cabe até ${P.max} letras.`);
  const falta = [...nome].find((c) => !fonte.g[c]);
  if (falta) return falha(`Não consigo gravar "${falta}". Use letras, números, ponto, hífen ou &.`);

  const des = TEMAS[tema];
  const lDes = des ? des.larg * P.desenho : 0;
  const livre = P.larg - 2 * P.margem - (des ? lDes + P.vao : 0);
  const caixa = (ls) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const l of ls) for (const a of l.aneis) for (const [x, y] of a) {
      x0 = Math.min(x0, x - l.r); x1 = Math.max(x1, x + l.r); y0 = Math.min(y0, y - l.r); y1 = Math.max(y1, y + l.r);
    }
    return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 };
  };
  let em = P.letra / fonte.H, ls, c;
  for (let i = 0; i < 40; i++, em *= 0.97) {
    ls = compor(fonte, [nome], em); c = caixa(ls);
    if (c.w <= livre && c.h <= P.alt - 2 * P.margem) break;
  }
  const altura = em * fonte.H;
  const traco = Math.min(...ls.map((l) => l.g.t * em + 2 * l.r));
  if (c.w > livre || altura < P.letraMin || traco < REGRAS.tracoMin - 0.02)
    return falha('O nome ficou pequeno demais para ler. ' + (des ? 'Tire o desenho ou encurte o nome.' : 'Encurte o nome.'));

  // Desenho e nome centralizados juntos.
  const total = (des ? lDes + P.vao : 0) + c.w;
  const dx = -total / 2 + (des ? lDes + P.vao : 0) - c.x0, dy = -(c.y0 + c.y1) / 2;
  const peca = (aneis, r) => {
    const pts = [], cam = [];
    for (const a of aneis) cam.push(a.map((p) => pts.push(p) - 1));
    return [pts, cam, r];
  };
  const letras = ls.map((l) => peca(l.aneis.map((a) => a.map(([x, y]) => [x + dx, y + dy])), l.r));
  if (des) for (const p of des.pecas)
    letras.push(peca(p.map((a) => a.map(([x, y]) => [x * P.desenho - total / 2 + lDes / 2, y * P.desenho])), 0));
  return { nome, letras, erro: '', altura };
}

const n = (v) => Math.round(v * 1e4) / 1e4;
export const paraScad = (letras) => `nome_letras = [${letras.map(([p, c, r]) =>
  `[[${p.map((q) => `[${n(q[0])},${n(q[1])}]`).join(',')}],[${c.map((k) => `[${k.join(',')}]`).join(',')}],${n(r)}]`).join(',')}];\n`;

/* Enrola a malha plana no copo, só para a prévia. As contas são as do
   encaixe_nome() no caneca.scad. `z` é a altura do meio do encaixe. */
export function enrolar(pos, { diam_interno, conicidade, altura, parede, letra_ang }, z) {
  const P = PLACA, re = (h) => diam_interno / 2 + conicidade / 2 * h / altura + parede;
  const sen = conicidade / 2 / Math.hypot(conicidade / 2, altura), cos = Math.sqrt(1 - sen * sen);
  const r0 = re(z) - (P.prof - P.esp / 2), dir = (letra_ang - 90) * Math.PI / 180, sai = [];
  const ponto = (u, v, w) => {
    let a = u / r0, h = z + v;
    if (sen > 0.001) { const g = r0 / sen, rho = Math.hypot(u, g + v); a = Math.atan2(u, g + v) / sen; h = z + (rho - g) * cos; }
    const r = re(h) - P.prof + 0.1 + w;
    sai.push(r * Math.cos(a + dir), r * Math.sin(a + dir), h);
  };
  // Triângulo comprido não dobra: corta ao meio pelo lado maior até ficar curto.
  const corta = (a, b, c) => {
    const d = [[a, b, c], [b, c, a], [c, a, b]].map(([p, q, s]) => [Math.abs(p[0] - q[0]), p, q, s]).sort((x, y) => y[0] - x[0])[0];
    if (d[0] <= 2) { ponto(...a); ponto(...b); ponto(...c); return; }
    const [, p, q, s] = d, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
    corta(p, m, s); corta(m, q, s);
  };
  for (let i = 0; i < pos.length; i += 9) corta([pos[i], pos[i + 1], pos[i + 2]], [pos[i + 3], pos[i + 4], pos[i + 5]], [pos[i + 6], pos[i + 7], pos[i + 8]]);
  return new Float32Array(sai);
}
