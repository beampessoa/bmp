/* Kit pet: regras da peça, ajuste das letras, malha e arquivos.
   Não toca na tela. Roda igual no navegador e no Node (teste/). */

import LOGO from './logo.js';

export const REGRAS = {
  esp: 3,           // espessura sem NFC
  furo: 5,          // furo da argola
  furoBorda: 3,     // material em volta do furo
  prof: 0.6,        // profundidade da segunda cor
  tracoMin: 0.8,    // traço mínimo da letra
  vaoMin: 0.3,      // menor vão dentro da letra que o bico de 0,4 ainda deixa aberto
  margem: 2,        // distância da letra até a borda da peça
  chaveiro: 40,
  espaco: 5,        // entre as peças na mesa
  mesa: 256,
};
export const TAMANHOS = { P: 28, M: 34, G: 40 };
const NOME_MIN = 3, FONE_MIN = 2.6;   // altura mínima da maiúscula, em mm

/* ---------- Dados ---------- */
const DDDS = new Set(('11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 '
  + '61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99').split(' '));

export const limpaNome = (t) => t.normalize('NFC').replace(/\s+/g, ' ').trim();

export function lerFone(t) {
  let d = t.replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);      // +55 colado do WhatsApp
  if ((d.length === 11 || d.length === 12) && d[0] === '0') d = d.slice(1);
  const meio = d.length > 10 ? 7 : 6;
  const texto = d.length < 3 ? d : `(${d.slice(0, 2)}) ${d.slice(2, meio)}${d.length > meio ? '-' + d.slice(meio) : ''}`;
  let erro = '';
  if (!d) erro = 'Digite o telefone com DDD.';
  else if (d.length < 10) erro = 'Faltam números. São 2 do DDD e mais 8 ou 9.';
  else if (d.length > 11) erro = 'Tem número demais. São 2 do DDD e mais 8 ou 9.';
  else if (!DDDS.has(d.slice(0, 2))) erro = `Não existe DDD ${d.slice(0, 2)}.`;
  else if (d.length === 11 && d[2] !== '9') erro = 'Celular com 9 números começa com 9.';
  return { digitos: d, texto, erro, linhas: [`(${d.slice(0, 2)})`, `${d.slice(2, meio)}-${d.slice(meio)}`] };
}

export function lerNome(t, fonte) {
  const nome = limpaNome(t);
  if (!nome) return { nome, erro: 'Digite o nome do pet.' };
  if ([...nome].length > 12) return { nome, erro: 'O nome cabe até 12 letras.' };
  const falta = [...nome].find((c) => !fonte.g[c]);
  if (falta) return { nome, erro: `Não consigo gravar "${falta}". Use letras, números, ponto, hífen ou &.` };
  return { nome, erro: '' };
}

export function nomeArquivo(nome, formato, tam) {
  const n = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  return `kit-pet_${n || 'sem-nome'}_${formato}_${tam}`;
}

/* ---------- Letras ---------- */
// Quanto engrossar cada lado do traço para chegar a 0,8 mm sem fechar os vãos.
function reforco(g, em) {
  const quer = Math.max(0, (REGRAS.tracoMin - g.t * em) / 2);
  const pode = Math.max(0, (g.v * em - REGRAS.vaoMin) / 2);
  return Math.min(quer, pode);
}

export function compor(fonte, linhas, em) {
  const letras = [];
  const alt = fonte.H * em;
  const passo = alt * 1.42;
  const y0 = (linhas.length - 1) * passo / 2 - alt / 2;
  linhas.forEach((linha, i) => {
    const cs = [...linha];
    const itens = [];
    let x = 0, antes = null;
    for (const c of cs) {
      const g = fonte.g[c];
      const r = g.c ? reforco(g, em) : 0;
      if (antes) x += (fonte.k[antes.c + c] || 0) * em + antes.r + r;
      itens.push({ c, g, r, x });
      x += g.a * em;
      antes = { c, r };
    }
    for (const it of itens) if (it.g.c) {
      letras.push({ ...it, em, aneis: it.g.c.map((a) => a.map(([px, py]) => [it.x + px * em, y0 - i * passo + py * em])) });
    }
  });
  // centraliza cada bloco pela tinta, não pelo avanço
  let porLinha = 0;
  for (const linha of linhas) {
    const n = [...linha].filter((c) => fonte.g[c].c).length;
    const ls = letras.slice(porLinha, porLinha + n);
    porLinha += n;
    let a = Infinity, b = -Infinity;
    for (const l of ls) for (const p of l.aneis[0]) { a = Math.min(a, p[0] - l.r); b = Math.max(b, p[0] + l.r); }
    for (const l of ls) for (const anel of l.aneis) for (const p of anel) p[0] -= (a + b) / 2;
  }
  return letras;
}

// Maior sobra negativa = cabe. Testa todos os pontos contra o círculo e contra o furo.
function cabe(letras, d, cy) {
  const R = d / 2 - REGRAS.margem;
  const furoY = d / 2 - REGRAS.furoBorda - REGRAS.furo / 2;
  const livre = REGRAS.furo / 2 + REGRAS.furoBorda;
  for (const l of letras) for (const anel of l.aneis) for (const [x, y] of anel) {
    if (Math.hypot(x, y + cy) + l.r > R) return false;
    if (Math.hypot(x, y + cy - furoY) - l.r < livre) return false;
  }
  return true;
}

function maior(fonte, linhas, d, altMax) {
  const acha = (em) => {
    const ls = compor(fonte, linhas, em);
    // prefere o meio da peça; desce só o necessário por causa do furo
    for (let cy = 0; cy >= -d * 0.3; cy -= 0.25) if (cabe(ls, d, cy)) return { ls, cy, em };
    return null;
  };
  let lo = 0.5, hi = altMax / fonte.H, bom = null;
  const teto = acha(hi);
  if (teto) return teto;
  for (let i = 0; i < 14; i++) {
    const m = (lo + hi) / 2, r = acha(m);
    if (r) { bom = r; lo = m; } else hi = m;
  }
  return bom;
}

/* Encaixa o texto no redondo e diz se dá para ler.
   Devolve { letras, em, altura, traco, vao, ok, motivo }. */
export function encaixar(fonte, opcoes, d, altMax, altMin) {
  let r = null;
  for (const linhas of opcoes) {
    const t = maior(fonte, linhas, d, altMax);
    if (t && (!r || t.em > r.em * 1.08)) r = t;
  }
  for (const l of r.ls) for (const anel of l.aneis) for (const p of anel) p[1] += r.cy;
  let traco = Infinity, vao = Infinity;
  for (const l of r.ls) {
    traco = Math.min(traco, l.g.t * r.em + 2 * l.r);
    vao = Math.min(vao, l.g.v * r.em - 2 * l.r);
  }
  const altura = fonte.H * r.em;
  const motivo = altura < altMin ? 'letra' : traco < REGRAS.tracoMin - 0.005 ? 'traco' : vao < REGRAS.vaoMin - 0.005 ? 'vao' : '';
  return { letras: r.ls, em: r.em, altura, traco, vao, ok: !motivo, motivo };
}

const quebras = (nome) => {
  const o = [[nome]];
  [...nome].forEach((c, i, a) => { if (c === ' ') o.push([a.slice(0, i).join(''), a.slice(i + 1).join('')]); });
  return o;
};
export const encaixarNome = (fonte, nome, d) => encaixar(fonte, quebras(nome), d, d * 0.24, NOME_MIN);
export const encaixarFone = (fonte, fone, d) => encaixar(fonte, [fone.linhas], d, d * 0.17, FONE_MIN);

/* Logo no verso do chaveiro. Nesta escala o traço mais fino fica com 0,82 mm e o menor vão com 0,32 mm.
   Na plaquinha não cabe: abaixo do telefone sobram uns 20 mm e o traço cairia para menos de 0,6 mm. */
const LOGO_ESCALA = 0.72;
export const letrasLogo = () => LOGO.map((g) => ({ r: 0, aneis: g.map((a) => a.map(([x, y]) => [x * LOGO_ESCALA, y * LOGO_ESCALA])) }));

/* ---------- OpenSCAD ---------- */
const n4 = (v) => Math.round(v * 1e4) / 1e4;
function paraScad(letras) {
  return '[' + letras.map((l) => {
    const pts = [], cams = [];
    for (const anel of l.aneis) { cams.push(anel.map((_, i) => pts.length + i)); pts.push(...anel.map((p) => p.map(n4))); }
    return JSON.stringify([pts, cams, n4(l.r)]);
  }).join(',\n') + ']';
}
export function pedido(kit) {
  return {
    parametros: { placa_d: kit.d, chav_d: REGRAS.chaveiro, esp: REGRAS.esp, furo_d: REGRAS.furo, furo_borda: REGRAS.furoBorda, prof: REGRAS.prof },
    arquivos: {
      'dados.scad': `placa_frente=${paraScad(kit.nomePlaca.letras)};\nplaca_verso=${paraScad(kit.fonePlaca.letras)};\nchav_frente=${paraScad(kit.nomeChaveiro.letras)};\nchav_verso=${paraScad(kit.logo ? letrasLogo() : [])};\n`,
    },
  };
}

/* ---------- Malha ---------- */
const PARTES = ['placa_base', 'placa_texto', 'chaveiro_base', 'chaveiro_texto'];

export function lerOFF(txt) {
  const v = txt.replace(/^OFF/, '').trim().split(/\s+/).map(Number);
  const nv = v[0], nf = v[1];
  let p = 3;
  const verts = [];
  for (let i = 0; i < nv; i++, p += 3) verts.push([v[p], v[p + 1], v[p + 2]]);
  const saida = Object.fromEntries(PARTES.map((n) => [n, { verts: [], tris: [], mapa: new Map() }]));
  // Relê por linha: cada face pode trazer cor no fim.
  const linhas = txt.trim().split('\n');
  for (let i = linhas.length - nf; i < linhas.length; i++) {
    const f = linhas[i].trim().split(/\s+/).map(Number);
    const andar = Math.round((verts[f[1]][2] - 1.5) / 100);
    const m = saida[PARTES[andar]];
    const ids = f.slice(1, 1 + f[0]).map((k) => {
      if (!m.mapa.has(k)) { m.mapa.set(k, m.verts.length); m.verts.push([verts[k][0], verts[k][1], Math.round((verts[k][2] - andar * 100) * 1e4) / 1e4]); }
      return m.mapa.get(k);
    });
    for (let j = 2; j < ids.length; j++) m.tris.push([ids[0], ids[j - 1], ids[j]]);
  }
  for (const m of Object.values(saida)) delete m.mapa;
  return saida;
}

export function conferirMalha(m) {
  const arestas = new Map();
  let vol = 0;
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const p of m.verts) for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], p[i]); max[i] = Math.max(max[i], p[i]); }
  for (const [a, b, c] of m.tris) {
    for (const [i, j] of [[a, b], [b, c], [c, a]]) { const k = i * 1e6 + j; arestas.set(k, (arestas.get(k) || 0) + 1); }
    const [A, B, C] = [m.verts[a], m.verts[b], m.verts[c]];
    vol += (A[0] * (B[1] * C[2] - B[2] * C[1]) - A[1] * (B[0] * C[2] - B[2] * C[0]) + A[2] * (B[0] * C[1] - B[1] * C[0])) / 6;
  }
  let abertas = 0;
  for (const [k, q] of arestas) { const i = Math.floor(k / 1e6), j = k % 1e6; if (q !== 1 || arestas.get(j * 1e6 + i) !== 1) abertas++; }
  return { fechada: m.tris.length > 0 && abertas === 0 && vol > 0, abertas, vol, min, max };
}

// Confere o que o arquivo precisa ter antes de liberar o download.
export function conferirKit(partes, d, logo) {
  const erros = [];
  const c = Object.fromEntries(PARTES.map((n) => [n, conferirMalha(partes[n])]));
  for (const n of PARTES) if (!c[n].fechada) erros.push(`malha aberta em ${n} (${c[n].abertas} arestas)`);
  const perto = (a, b) => Math.abs(a - b) < 0.02;
  for (const [n, dd] of [['placa', d], ['chaveiro', REGRAS.chaveiro]]) {
    const b = c[n + '_base'], t = c[n + '_texto'];
    if (!perto(b.max[0] - b.min[0], dd) || !perto(b.max[2] - b.min[2], REGRAS.esp)) erros.push(`medida errada em ${n}`);
    if (!perto(t.max[2], REGRAS.esp) || !perto(t.min[2], n === 'placa' || logo ? 0 : REGRAS.esp - REGRAS.prof)) erros.push(`texto fora da superfície em ${n}`);
  }
  return { erros, medidas: c };
}

/* ---------- Arquivos ---------- */
const TABELA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TABELA_CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

// O mesmo ZIP sem compressão da caneca, agora aceitando bytes além de texto.
export function zip(entradas) {
  const cod = new TextEncoder(), locais = [], centrais = [];
  let pos = 0;
  for (const [nome, conteudo] of entradas) {
    const dados = typeof conteudo === 'string' ? cod.encode(conteudo) : conteudo, nb = cod.encode(nome), soma = crc32(dados);
    const cab = new DataView(new ArrayBuffer(30));
    cab.setUint32(0, 0x04034B50, true); cab.setUint16(4, 20, true); cab.setUint16(12, 0x21, true); cab.setUint32(14, soma, true);
    cab.setUint32(18, dados.length, true); cab.setUint32(22, dados.length, true); cab.setUint16(26, nb.length, true);
    locais.push(new Uint8Array(cab.buffer), nb, dados);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014B50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(14, 0x21, true); cen.setUint32(16, soma, true);
    cen.setUint32(20, dados.length, true); cen.setUint32(24, dados.length, true); cen.setUint16(28, nb.length, true); cen.setUint32(42, pos, true);
    centrais.push(new Uint8Array(cen.buffer), nb);
    pos += 30 + nb.length + dados.length;
  }
  const tam = centrais.reduce((n, b) => n + b.length, 0), fim = new DataView(new ArrayBuffer(22));
  fim.setUint32(0, 0x06054B50, true); fim.setUint16(8, entradas.length, true); fim.setUint16(10, entradas.length, true);
  fim.setUint32(12, tam, true); fim.setUint32(16, pos, true);
  const partes = [...locais, ...centrais, new Uint8Array(fim.buffer)], saida = new Uint8Array(pos + tam + 22);
  let i = 0;
  for (const b of partes) { saida.set(b, i); i += b.length; }
  return saida;
}

export function stl(m) {
  const dv = new DataView(new ArrayBuffer(84 + m.tris.length * 50));
  [...'Printilda Lab, medidas em mm'].forEach((c, i) => dv.setUint8(i, c.charCodeAt(0)));
  dv.setUint32(80, m.tris.length, true);
  m.tris.forEach((t, i) => {
    const [a, b, c] = t.map((k) => m.verts[k]);
    const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
    const nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], q = Math.hypot(...nn) || 1;
    [...nn.map((v) => v / q), ...a, ...b, ...c].forEach((v, k) => dv.setFloat32(84 + i * 50 + k * 4, v, true));
  });
  return new Uint8Array(dv.buffer);
}

export function zipSTL(partes) {
  return zip([
    ['1-plaquinha-cor-da-base.stl', stl(partes.placa_base)],
    ['1-plaquinha-cor-do-texto.stl', stl(partes.placa_texto)],
    ['2-chaveiro-cor-da-base.stl', stl(partes.chaveiro_base)],
    ['2-chaveiro-cor-do-texto.stl', stl(partes.chaveiro_texto)],
    ['LEIA-ME.txt', 'Kit pet da Printilda Lab\r\n\r\nMedidas em milímetros. No Bambu Studio, abra juntos os dois arquivos que começam com o mesmo número\r\ne responda Sim quando ele perguntar se são um objeto só com várias partes. Assim as cores ficam alinhadas.\r\nDepois escolha um filamento para cada parte.\r\n'],
  ]);
}

const uuid = (n) => `${n.toString(16).padStart(8, '0')}-7072-4c61-9b70-6b6974706574`;
const luz = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
// Purga: do escuro para o claro precisa de mais. É ponto de partida, o Bambu Studio recalcula em "Volumes de purga".
const purga = (de, para) => String(Math.round(200 + 440 * Math.max(0, luz(para) - luz(de))));

/* 3MF no formato de projeto do Bambu Studio: cada peça é um objeto com duas
   partes, base no filamento 1 e texto no filamento 2. */
export function tresMF(partes, d, corBase, corTexto, config) {
  const cab = '<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="pt-BR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p">\n';
  const malha = (id, m) => `  <object id="${id}" p:UUID="${uuid(0x10000 + id)}" type="model">\n   <mesh>\n    <vertices>\n`
    + m.verts.map((v) => `     <vertex x="${v[0]}" y="${v[1]}" z="${v[2]}"/>`).join('\n') + '\n    </vertices>\n    <triangles>\n'
    + m.tris.map((t) => `     <triangle v1="${t[0]}" v2="${t[1]}" v3="${t[2]}"/>`).join('\n') + '\n    </triangles>\n   </mesh>\n  </object>\n';
  const total = d + REGRAS.espaco + REGRAS.chaveiro, x0 = (REGRAS.mesa - total) / 2, y = REGRAS.mesa / 2;
  const objs = [
    { id: 3, a: 1, b: 2, nome: 'Plaquinha', base: partes.placa_base, texto: partes.placa_texto, x: x0 + d / 2 },
    { id: 6, a: 4, b: 5, nome: 'Chaveiro do tutor', base: partes.chaveiro_base, texto: partes.chaveiro_texto, x: x0 + d + REGRAS.espaco + REGRAS.chaveiro / 2 },
  ];
  const um = '1 0 0 0 1 0 0 0 1 ', arq = (o) => `/3D/Objects/object_${o.id}.model`;
  const modelo = cab + ' <metadata name="Application">BambuStudio-02.09.01.70</metadata>\n <metadata name="BambuStudio:3mfVersion">1</metadata>\n <metadata name="Title">Kit pet Printilda Lab</metadata>\n <resources>\n'
    + objs.map((o) => `  <object id="${o.id}" p:UUID="${uuid(o.id)}" type="model">\n   <components>\n`
      + [o.a, o.b].map((k) => `    <component p:path="${arq(o)}" objectid="${k}" p:UUID="${uuid(0x20000 + k)}" transform="${um}0 0 0"/>\n`).join('') + '   </components>\n  </object>\n').join('')
    + ` </resources>\n <build p:UUID="${uuid(0x30000)}">\n` + objs.map((o) => `  <item objectid="${o.id}" p:UUID="${uuid(0x40000 + o.id)}" transform="${um}${o.x} ${y} 0" printable="1"/>\n`).join('') + ' </build>\n</model>\n';
  const meta = (k, v) => `<metadata key="${k}" value="${v}"/>`;
  const parte = (id, nome, f) => `    <part id="${id}" subtype="normal_part">${meta('name', nome)}${meta('matrix', '1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1')}${meta('extruder', f)}</part>\n`;
  const ajustes = '<?xml version="1.0" encoding="UTF-8"?>\n<config>\n'
    + objs.map((o) => `  <object id="${o.id}">${meta('name', o.nome)}${meta('extruder', 1)}\n${parte(o.a, 'Base', 1)}${parte(o.b, 'Texto', 2)}  </object>\n`).join('')
    + `  <plate>${meta('plater_id', 1)}${meta('plater_name', '')}${meta('locked', false)}\n`
    + objs.map((o) => `    <model_instance>${meta('object_id', o.id)}${meta('instance_id', 0)}${meta('identify_id', 100 + o.id)}</model_instance>\n`).join('') + '  </plate>\n  <assemble>\n'
    + objs.map((o) => `   <assemble_item object_id="${o.id}" instance_id="0" transform="${um}${o.x} ${y} 0" offset="0 0 0"/>\n`).join('') + '  </assemble>\n</config>\n';
  const cores = [corBase, corTexto].map((c) => c.toUpperCase());
  const projeto = { ...config, filament_colour: cores, filament_multi_colour: cores, flush_volumes_matrix: ['0', purga(...cores), purga(cores[1], cores[0]), '0'] };
  const rel = (alvos) => '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
    + alvos.map((a, i) => ` <Relationship Target="${a}" Id="rel-${i + 1}" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n`).join('') + '</Relationships>';
  return zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n <Default Extension="config" ContentType="text/xml"/>\n</Types>'],
    ['_rels/.rels', rel(['/3D/3dmodel.model'])],
    ['3D/3dmodel.model', modelo],
    ['3D/_rels/3dmodel.model.rels', rel(objs.map(arq))],
    ...objs.map((o) => [arq(o).slice(1), cab + ' <metadata name="BambuStudio:3mfVersion">1</metadata>\n <resources>\n' + malha(o.a, o.base) + malha(o.b, o.texto) + ' </resources>\n <build/>\n</model>\n']),
    ['Metadata/model_settings.config', ajustes],
    ['Metadata/project_settings.config', JSON.stringify(projeto, null, 1)],
  ]);
}

export function montarKit({ fonte, nome, fone, tam, logo }) {
  const d = TAMANHOS[tam];
  return { d, tam, nome, fone, logo, nomePlaca: encaixarNome(fonte, nome, d), fonePlaca: encaixarFone(fonte, fone, d), nomeChaveiro: encaixarNome(fonte, nome, REGRAS.chaveiro) };
}
