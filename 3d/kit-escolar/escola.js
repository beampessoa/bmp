/* Kit volta às aulas: regras, ajuste das letras, malha e arquivos.
   Não toca na tela. Reaproveita zip, STL e conferência do kit pet. */
import { zip, stl, conferirMalha, lerFone, limpaNome } from '../kit-pet/kit.js';
export { lerFone };

/* Cada tema: as cores que cada peça usa (0 principal, 1 nome, 2 detalhe), as cores
   sugeridas, onde o desenho encaixa no porta-lápis e onde cada texto entra:
   [altura, largura, x, y, altura máxima com acento]. */
const LETRAS_COMUNS = { lapis: [10, 74, 0, 0], chaveiro: [10, 70, 0, 0] };
const PASSA = [11, 54, 6.5, 0, 14];  // plaquinha de passar: o desenho do tema fica à esquerda
const COLA = [9.5, 53, 0, 0, 11];     // plaquinha do nome, igual em todos. No lápis, só no estojo
const FAIXA = (turma) => ({ etiqueta: turma ? [9.5, 52, 0, -23.6, 11.5] : [9.5, 52, 0, -24, 12.5], turma: [5.5, 48, 0, -34.4, 7.5] });
const VERSO_CARINHA = [[5, 42, 0, 6], [7, 47, 0, -5]];
export const TEMAS = {
  lapis: {
    n: 0, nome: 'Lápis', sugestao: ['#a97bc0', '#ffffff', '#f0a3b8'], detalhe: 'Cor da borracha do porta-lápis', pingente: 'Maçã com a inicial', curto: 'Maçã', frente: 'Plaquinha do porta-lápis',
    cores: { porta: [0, 1, 2], placa: [0, 1], etiqueta: [0, 1], maca: [0, 1] },
    textos: { placa: [13, 66, 0, 0, 14.4], maca: [17, 22, 0, -1.5, 19] },
    etiqueta: (turma) => ({ etiqueta: turma ? [12, 48, 4, 5.4, 15] : [12, 48, 4, 0, 24], turma: [6, 46, 4, -12.6, 9] }), verso: [[5, 50, 0, 8], [7, 56, 0, -5]],
  },
  gato: {
    n: 1, nome: 'Gatinho', sugestao: ['#f3a63b', '#4a2a18', '#ef7f8e'], detalhe: 'Cor do focinho e das orelhas', pingente: 'Patinha com a inicial', curto: 'Patinha', frente: 'Gatinho do porta-lápis', altura: 47, colaY: -25,
    cores: { porta: [0], placa: [0, 1, 2], etiqueta: [0, 1, 2], maca: [0, 1, 2] },
    textos: { maca: [14, 20, 0, -7, 16] },
    etiqueta: FAIXA, verso: VERSO_CARINHA,
  },
  dino: {
    n: 4, nome: 'Dinossauro', sugestao: ['#58a65c', '#ffffff', '#f3a63b'], detalhe: 'Cor dos espinhos', pingente: 'Pegada com a inicial', curto: 'Pegada', frente: 'Dinossauro do porta-lápis', altura: 47, colaY: -25,
    cores: { porta: [0], placa: [0, 1, 2], etiqueta: [0, 1, 2], maca: [0, 1] },
    textos: { maca: [13, 18, 0, -8, 15] }, etiqueta: FAIXA, verso: VERSO_CARINHA,
  },
  estrela: {
    n: 5, nome: 'Estrela', sugestao: ['#f6cf4a', '#5d2e86', '#f0a3b8'], detalhe: 'Cor do pé, das bochechas e da lua', pingente: 'Lua com a inicial', curto: 'Lua', frente: 'Estrela do porta-lápis', altura: 47, colaY: -22,
    cores: { porta: [0, 2], placa: [0, 1, 2], etiqueta: [0, 1, 2], maca: [0, 1, 2] },
    textos: { maca: [13, 16, 4, 0, 15] }, etiqueta: FAIXA, verso: [[5, 34, 0, 4], [6, 40, 0, -5]],
  },
  bailarina: {
    n: 7, nome: 'Bailarina', sugestao: ['#f0a3b8', '#5d2e86', '#ffffff'], detalhe: 'Cor da saia e da caixa do estojo', pingente: 'Laço com a inicial', curto: 'Laço', frente: 'Bailarina do porta-lápis', altura: 47, colaY: -25,
    cores: { porta: [0], placa: [0, 1, 2], etiqueta: [0, 1, 2], maca: [0, 1] },
    textos: { maca: [12, 15, 0, 0, 14] }, etiqueta: FAIXA, verso: [[4.4, 46, 0, -19.6], [6, 49, 0, -28.4]],
  },
  vagalume: {
    n: 6, nome: 'Vaga-lume', sugestao: ['#33457f', '#f8e45c', '#8fdcc6'], detalhe: 'Cor do pé, das asas e do raio', pingente: 'Lâmpada com a inicial', curto: 'Lâmpada', frente: 'Vaga-lume do porta-lápis', altura: 47, colaY: -25,
    cores: { porta: [0, 2], placa: [0, 1, 2], etiqueta: [0, 1, 2], maca: [0, 1] },
    textos: { maca: [13, 19, 0, -3.5, 15] }, etiqueta: FAIXA, verso: [[5, 36, 0, 5], [6, 40, 0, -5]],
  },
  foguete: {
    n: 2, nome: 'Foguete', sugestao: ['#2f6fc4', '#ffffff', '#f0563b'], detalhe: 'Cor do fogo e da ponta', pingente: 'Estrela com a inicial', curto: 'Estrela', frente: 'Foguete do porta-lápis', altura: 42, colaY: -13,
    cores: { porta: [0, 1, 2], placa: [0, 1, 2], etiqueta: [0, 1, 2], maca: [0, 1] },
    textos: { maca: [12, 15, 0, 0, 13.5] },
    etiqueta: (turma) => ({ etiqueta: turma ? [10, 45, 2.5, 4.5, 12.5] : [11, 45, 2.5, 0, 15], turma: [5.5, 40, 1, -9.4, 8] }), verso: [[5, 40, -2, 7], [7, 45, -2, -5]],
  },
  flor: {
    n: 3, nome: 'Flor', sugestao: ['#f29bb8', '#ffffff', '#5cae72'], detalhe: 'Cor do pé e das florzinhas', pingente: 'Florzinha com a inicial', curto: 'Florzinha', frente: 'Flor do porta-lápis', altura: 47, colaY: 0,
    cores: { porta: [0, 2], placa: [0, 1, 2], etiqueta: [0, 1, 2], maca: [0, 1] },
    textos: { maca: [15, 19, 0, 0, 17] },
    etiqueta: (turma) => ({ etiqueta: turma ? [11, 43, 0, 1, 13] : [11, 43, 0, 0, 14], turma: [5.5, 32, 0, -13, 7.5] }), verso: [[5, 40, 0, 7], [7, 46, 0, -5]],
  },
};
const IDS = ['porta', 'placa', 'etiqueta', 'lapis', 'chaveiro', 'maca', 'cola', 'estojo', 'tampa', 'facetado', 'estencil', 'clipflor', 'cliptulipa', 'clipborboleta', 'clipgato', 'passa', 'coelhoc', 'coelhot', 'nuvemc', 'nuvemt'];
export const PECAS = (tema) => {
  const T = TEMAS[tema], nomes = { porta: 'Porta-lápis', placa: T.frente, etiqueta: 'Etiqueta de mochila', lapis: 'Nome no lápis', chaveiro: 'Chaveiro do estojo', maca: T.pingente, cola: 'Plaquinha do nome', estojo: 'Caixa do estojo', tampa: 'Tampa do estojo', facetado: 'Porta-lápis facetado', estencil: 'Estêncil de caderno', clipflor: 'Clipe flor', cliptulipa: 'Clipe tulipa', clipborboleta: 'Clipe borboleta', clipgato: 'Clipe gatinho', passa: 'Plaquinha de passar', coelhoc: 'Caixa do estojo coelhinho', coelhot: 'Tampa do estojo coelhinho', nuvemc: 'Caixa do estojo nuvem', nuvemt: 'Tampa do estojo nuvem' };
  return IDS.map((id) => ({ id, nome: nomes[id], cores: T.cores[id] || (id === 'estojo' ? [2] : /^(tampa|coelhot|nuvemt)$/.test(id) ? [0, 1, 2] : /^(facetado|estencil|clip|coelhoc|nuvemc)/.test(id) ? [0] : [0, 1]) }));
};
export const NOME_COR = ['principal', 'nome', 'detalhe'];
const ANDAR = 300, MESA = 256, TRACO = 0.8, VAO = 0.3, MAX_NOME = 12, MAX_TURMA = 14;

export function ler(t, fonte, { max = MAX_NOME, vazio = 'Digite o nome da criança.' } = {}) {
  const nome = limpaNome(t);
  if (!nome) return { nome, erro: vazio };
  if ([...nome].length > max) return { nome, erro: `Cabe até ${max} letras.` };
  const falta = [...nome].find((c) => !fonte.g[c]);
  if (falta) return { nome, erro: `Não consigo escrever "${falta}". Use letras, números, ponto, hífen ou &.` };
  return { nome, erro: '' };
}
export const lerTurma = (t, fonte) => ler(t.replace(/[ºª°]/g, ''), fonte, { max: MAX_TURMA, vazio: '' });
export const nomeEstoque = (tema, mesa) => `kit-escolar_${/^(facetado|clipes|coelho|nuvem)/.test(mesa) ? '' : tema + '_'}estoque_${MESAS[mesa].rotulo}`;
export const nomeArquivo = (nome, tema) => `kit-escolar_${tema}_` + (nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'sem-nome');

/* ---------- Letras ---------- */
// Monta uma linha com a altura pedida, encolhe se passar da largura e engrossa o traço fino.
export function linha(fonte, texto, altura, largura, cx = 0, cy = 0, alturaTotal = Infinity) {
  let em = altura / fonte.H, r;
  for (let i = 0; i < 30; i++) {
    r = monta(fonte, texto, em);
    const f = Math.min(largura / (r.x1 - r.x0), alturaTotal / (r.y1 - r.y0));
    if (f >= 0.999) break;
    em *= Math.min(0.999, f);
  }
  const dx = cx - (r.x0 + r.x1) / 2, dy = cy - (alturaTotal < Infinity ? (r.y0 + r.y1) / 2 : fonte.H * em / 2);
  for (const l of r.letras) for (const a of l.aneis) for (const p of a) { p[0] += dx; p[1] += dy; }
  let traco = Infinity, vao = Infinity;
  for (const l of r.letras) { traco = Math.min(traco, l.t * em + 2 * l.r); vao = Math.min(vao, l.v * em - 2 * l.r); }
  return { letras: r.letras, x0: r.x0 + dx, x1: r.x1 + dx, altura: fonte.H * em, traco, vao, ok: fonte.H * em >= 2.6 && traco >= TRACO - 0.005 && vao >= VAO - 0.005 };
}
function monta(fonte, texto, em) {
  const letras = [];
  let x = 0, antes = null, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const c of texto) {
    const g = fonte.g[c];
    const r = g.c ? Math.min(Math.max(0, (TRACO - g.t * em) / 2), Math.max(0, (g.v * em - VAO) / 2)) : 0;
    if (antes) x += (fonte.k[antes.c + c] || 0) * em + antes.r + r;
    if (g.c) {
      const aneis = g.c.map((a) => a.map(([px, py]) => [x + px * em, py * em]));
      for (const a of aneis) for (const p of a) { x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); y1 = Math.max(y1, p[1] + r); }
      letras.push({ r, t: g.t, v: g.v, aneis });
    }
    x += g.a * em; antes = { c, r };
  }
  return { letras, x0, x1, y0, y1 };
}

export function montarKit({ fonte, nome, turma, fone, tema }) {
  const T = TEMAS[tema];
  const inicial = [...nome.toUpperCase()].find((c) => fonte.g[c]?.c && /[\p{L}\p{N}]/u.test(c)) || [...nome][0];
  const etq = T.etiqueta(turma), t = {};
  for (const [k, v] of Object.entries({ ...T.textos, cola: COLA, passa: PASSA, estencil: [13, 56, -2, 12.5, 15], ...LETRAS_COMUNS, etiqueta: etq.etiqueta })) t[k] = linha(fonte, k === 'maca' ? inicial : nome, ...v);
  t.numeros = { ok: true, letras: ['5', '10', '15'].flatMap((n, i) => linha(fonte, n, 4.2, 6, 26.2, 70.4 + 50 * i, 5).letras) };
  if (turma) t.turma = linha(fonte, turma, ...etq.turma);
  if (fone) { t.verso1 = linha(fonte, 'Se achar ligue', ...T.verso[0]); t.verso2 = linha(fonte, fone.linhas.join(' '), ...T.verso[1]); }
  return { nome, turma, fone, inicial, tema, t };
}

/* ---------- OpenSCAD ---------- */
const n4 = (v) => Math.round(v * 1e4) / 1e4;
const paraScad = (ls = []) => '[' + ls.map((l) => {
  const pts = [], cams = [];
  for (const a of l.aneis) { cams.push(a.map((_, i) => pts.length + i)); pts.push(...a.map((p) => p.map(n4))); }
  return JSON.stringify([pts, cams, n4(l.r)]);
}).join(',\n') + ']';
export function pedido({ t, tema }) {
  const n = TEMAS[tema].n;
  const v = { nome_placa: t.placa, nome_cola: t.cola, nome_etq: t.etiqueta, turma_etq: t.turma, nome_lapis: t.lapis, nome_chav: t.chaveiro, inicial: t.maca, nome_est: t.estencil, nome_passa: t.passa, num_est: t.numeros };
  return { arquivos: { 'dados.scad': `tema=${n};\n` + Object.entries(v).map(([k, l]) => `${k}=${paraScad(l?.letras)};\n`).join('')
    + `verso_etq=${paraScad(t.verso1 ? [...t.verso1.letras, ...t.verso2.letras] : [])};\n`
    + `lapis_x=[${n4(t.lapis.x0)},${n4(t.lapis.x1)}];\nchav_x=[${n4(t.chaveiro.x0)},${n4(t.chaveiro.x1)}];\n` } };
}

/* ---------- Malha ---------- */
export function lerOFF(txt) {
  const linhas = txt.trim().split('\n');
  const [nv, nf] = (linhas[0].trim() === 'OFF' ? linhas[1] : linhas[0].replace('OFF', '')).trim().split(/\s+/).map(Number);
  const ini = linhas.length - nf - nv, verts = [];
  for (let i = 0; i < nv; i++) verts.push(linhas[ini + i].trim().split(/\s+/).map(Number));
  const kit = IDS.map(() => ({}));
  for (let i = linhas.length - nf; i < linhas.length; i++) {
    const f = linhas[i].trim().split(/\s+/).map(Number), ids = f.slice(1, 1 + f[0]);
    const a = Math.floor((verts[ids[0]][2] + 1) / ANDAR), p = Math.floor(a / 3), c = a % 3;
    const m = kit[p][c] ??= { verts: [], tris: [], mapa: new Map() };
    const q = ids.map((k) => {
      if (!m.mapa.has(k)) { m.mapa.set(k, m.verts.length); m.verts.push([verts[k][0], verts[k][1], n4(verts[k][2] - a * ANDAR)]); }
      return m.mapa.get(k);
    });
    for (let j = 2; j < q.length; j++) m.tris.push([q[0], q[j - 1], q[j]]);
  }
  for (const p of kit) for (const m of Object.values(p)) delete m.mapa;
  return kit;
}
// Quantos pedaços soltos tem a malha.
function pedacos(m) {
  const pai = m.verts.map((_, i) => i), raiz = (i) => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  for (const t of m.tris) { pai[raiz(t[0])] = raiz(t[1]); pai[raiz(t[1])] = raiz(t[2]); }
  return new Set(m.verts.map((_, i) => raiz(i))).size;
}
export function conferirKit(kit, tema) {
  const erros = [], medidas = {};
  PECAS(tema).forEach((p, i) => {
    for (const c of p.cores) {
      const m = kit[i][c];
      if (!m) { erros.push(`falta a cor ${NOME_COR[c]} em ${p.nome}`); continue; }
      const r = conferirMalha(m); medidas[p.id + c] = r;
      if (!r.fechada) erros.push(`malha aberta em ${p.nome}, cor ${NOME_COR[c]}`);
    }
    if (kit[i][p.cores[0]] && pedacos(kit[i][p.cores[0]]) !== 1) erros.push(`${p.nome} saiu com pedaço solto`);
  });
  return { erros, medidas };
}

/* ---------- Arquivos ---------- */
const uuid = (n) => `${n.toString(16).padStart(8, '0')}-7072-4c61-9b70-6b6974657363`;
const luz = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const purga = (de, para) => (de === para ? '0' : String(Math.round(200 + 440 * Math.max(0, luz(para) - luz(de)))));

/* O que vai para estoque não leva nome: porta-lápis e, fora do tema lápis, o desenho da frente.
   Cada um tem a sua mesa, porque junto com as pecinhas trocaria de cor em muito mais camadas. */
export const MESAS = {
  porta: { rotulo: 'porta-lapis', estoque: true, pecas: () => [['porta', 0, 0]] },
  frente: { rotulo: 'desenho', estoque: true, pecas: (tema) => (tema === 'lapis' ? [] : [['placa', 0, 0]]) },
  caixa: { rotulo: 'estojo-caixa', estoque: true, pecas: () => [['estojo', 0, 0]] },
  tampa: { rotulo: 'estojo-tampa', estoque: true, pecas: () => [['tampa', 0, 0]] },
  nome: { rotulo: 'plaquinha', pecas: () => [['cola', 0, 0]] },
  facetado: { rotulo: 'porta-lapis-facetado', estoque: true, pecas: () => [['facetado', 0, 0]] },
  estencil: { rotulo: 'estencil', pecas: () => [['estencil', 0, 0]] },
  clipes: { rotulo: 'clipes', estoque: true, pecas: () => [['clipflor', -48, 10], ['cliptulipa', -16, 10], ['clipborboleta', 18, 10], ['clipgato', 54, 10]] },
  coelhoc: { rotulo: 'estojo-coelhinho-caixa', estoque: true, pecas: () => [['coelhoc', 0, 0]] },
  coelhot: { rotulo: 'estojo-coelhinho-tampa', estoque: true, pecas: () => [['coelhot', 0, 0]] },
  nuvemc: { rotulo: 'estojo-nuvem-caixa', estoque: true, pecas: () => [['nuvemc', 0, 0]] },
  nuvemt: { rotulo: 'estojo-nuvem-tampa', estoque: true, pecas: () => [['nuvemt', 0, 0]] },
  passa: { rotulo: 'plaquinha-de-passar', pecas: () => [['passa', 0, 0]] },
  pecinhas: { rotulo: 'pecinhas', pecas: (tema) => (tema === 'lapis'
    ? [['etiqueta', -40, 34], ['maca', 32, 32], ['placa', -40, -14], ['lapis', 0, -42], ['chaveiro', 0, -70]]
    : [['etiqueta', -52, 40], ['maca', 30, 52], ['cola', 44, 4], ['lapis', -43, -48], ['chaveiro', 46, -48]]) },
};
// liso: o porta-lápis sai todo na cor principal, sem troca de filamento
export function tresMF(kit, mesa, cores, config, tema, liso) {
  const cor = (pid, c) => (liso && pid === 'porta' ? 0 : c);
  const pecas = PECAS(tema);
  return monta3MF(MESAS[mesa].pecas(tema).map(([pid, x, y]) => {
    const i = IDS.indexOf(pid);
    return { nome: pecas[i].nome, x, y, partes: pecas[i].cores.map((c) => ({ c, cor: cor(pid, c), m: kit[i][c] })) };
  }), cores, config);
}
// lista: [{ nome, x, y, partes: [{ c: parte, cor: qual das cores, m: malha }] }]
export function monta3MF(lista, cores, config) {
  // os filamentos são só as cores que esta mesa usa, na ordem
  const usa = [0, 1, 2].filter((c) => lista.some((o) => o.partes.some((q) => q.cor === c)));
  const cab = '<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="pt-BR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p">\n';
  const malha = (id, m) => `  <object id="${id}" p:UUID="${uuid(0x10000 + id)}" type="model">\n   <mesh>\n    <vertices>\n`
    + m.verts.map((v) => `     <vertex x="${v[0]}" y="${v[1]}" z="${v[2]}"/>`).join('\n') + '\n    </vertices>\n    <triangles>\n'
    + m.tris.map((t) => `     <triangle v1="${t[0]}" v2="${t[1]}" v3="${t[2]}"/>`).join('\n') + '\n    </triangles>\n   </mesh>\n  </object>\n';
  let id = 0;
  const objs = lista.map((o) => {
    const partes = o.partes.map((k) => ({ ...k, id: ++id }));
    return { partes, id: ++id, nome: o.nome, x: MESA / 2 + o.x, y: MESA / 2 + o.y };
  });
  const um = '1 0 0 0 1 0 0 0 1 ', arq = (o) => `/3D/Objects/object_${o.id}.model`;
  const modelo = cab + ' <metadata name="Application">BambuStudio-02.09.01.70</metadata>\n <metadata name="BambuStudio:3mfVersion">1</metadata>\n <metadata name="Title">Kit volta às aulas Printilda Lab</metadata>\n <resources>\n'
    + objs.map((o) => `  <object id="${o.id}" p:UUID="${uuid(o.id)}" type="model">\n   <components>\n`
      + o.partes.map((k) => `    <component p:path="${arq(o)}" objectid="${k.id}" p:UUID="${uuid(0x20000 + k.id)}" transform="${um}0 0 0"/>\n`).join('') + '   </components>\n  </object>\n').join('')
    + ` </resources>\n <build p:UUID="${uuid(0x30000)}">\n` + objs.map((o) => `  <item objectid="${o.id}" p:UUID="${uuid(0x40000 + o.id)}" transform="${um}${o.x} ${o.y} 0" printable="1"/>\n`).join('') + ' </build>\n</model>\n';
  const meta = (k, v) => `<metadata key="${k}" value="${v}"/>`;
  const ajustes = '<?xml version="1.0" encoding="UTF-8"?>\n<config>\n'
    + objs.map((o) => `  <object id="${o.id}">${meta('name', o.nome)}${meta('extruder', 1)}\n`
      + o.partes.map((k) => `    <part id="${k.id}" subtype="normal_part">${meta('name', 'Cor ' + NOME_COR[k.c])}${meta('matrix', '1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1')}${meta('extruder', usa.indexOf(k.cor) + 1)}</part>\n`).join('') + '  </object>\n').join('')
    + `  <plate>${meta('plater_id', 1)}${meta('plater_name', '')}${meta('locked', false)}\n`
    + objs.map((o) => `    <model_instance>${meta('object_id', o.id)}${meta('instance_id', 0)}${meta('identify_id', 100 + o.id)}</model_instance>\n`).join('') + '  </plate>\n  <assemble>\n'
    + objs.map((o) => `   <assemble_item object_id="${o.id}" instance_id="0" transform="${um}${o.x} ${o.y} 0" offset="0 0 0"/>\n`).join('') + '  </assemble>\n</config>\n';
  const cs = usa.map((c) => cores[c].toUpperCase());
  const projeto = { ...filamentos(config, usa.length), filament_colour: cs, filament_multi_colour: cs, flush_volumes_matrix: cs.flatMap((a, i) => cs.map((b, j) => (i === j ? '0' : purga(a, b)))) };
  const rel = (alvos) => '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'
    + alvos.map((a, i) => ` <Relationship Target="${a}" Id="rel-${i + 1}" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n`).join('') + '</Relationships>';
  return zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n <Default Extension="config" ContentType="text/xml"/>\n</Types>'],
    ['_rels/.rels', rel(['/3D/3dmodel.model'])],
    ['3D/3dmodel.model', modelo],
    ['3D/_rels/3dmodel.model.rels', rel(objs.map(arq))],
    ...objs.map((o) => [arq(o).slice(1), cab + ' <metadata name="BambuStudio:3mfVersion">1</metadata>\n <resources>\n' + o.partes.map((k) => malha(k.id, k.m)).join('') + ' </resources>\n <build/>\n</model>\n']),
    ['Metadata/model_settings.config', ajustes],
    ['Metadata/project_settings.config', JSON.stringify(projeto, null, 1)],
  ]);
}
// A configuração guardada é de dois filamentos. Para outra quantidade, estica ou corta toda lista por filamento.
const DA_MAQUINA = /^(machine_|extruder_|printable_area|head_wrap|start_end_points|flush_volumes_matrix)/;
function filamentos(config, n) {
  const f = config.filament_colour.length, d = { ...config };
  if (n === f) return d;
  for (const [k, v] of Object.entries(config)) {
    if (!Array.isArray(v) || DA_MAQUINA.test(k) || !(v.length === f || (/^(filament_|flush_volumes_vector)/.test(k) && v.length % f === 0))) continue;
    const um = v.length / f;
    d[k] = Array.from({ length: n * um }, (_, i) => v[Math.min(f - 1, Math.floor(i / um)) * um + (i % um)]);
  }
  if (d.filament_self_index) d.filament_self_index = d.filament_self_index.map((_, i) => String(Math.floor(i / (d.filament_self_index.length / n)) + 1));
  return d;
}

export function zipSTL(kit, tema) {
  const es = [];
  PECAS(tema).forEach((p, i) => p.cores.forEach((c) => es.push([`${i + 1}-${p.id}-cor-${NOME_COR[c]}.stl`, stl(kit[i][c])])));
  es.push(['LEIA-ME.txt', 'Kit volta às aulas da Printilda Lab\r\n\r\nMedidas em milímetros. No Bambu Studio, abra juntos os arquivos que começam com o mesmo número\r\ne responda Sim quando ele perguntar se são um objeto só com várias partes. Assim as cores ficam alinhadas.\r\nO porta-lápis (1) e o desenho (2) não levam nome, fora no tema lápis, em que o 2 é a plaquinha do nome.\r\nA plaquinha do nome (7) é colada no rebaixo do desenho e também serve na tampa do estojo (9). No tema lápis ela só serve no estojo.\r\nImprima o porta-lápis e a caixa do estojo (8) sozinhos na mesa. O porta-lápis facetado (10) também usa a plaquinha do nome. O estêncil (11) já sai com o nome gravado.\r\nOs clipes (12 a 15) são de uma cor e não levam nome. A plaquinha de passar (16) leva o nome em relevo.\r\nEstojo coelhinho: caixa (17) e tampa (18). Estojo nuvem: caixa (19) e tampa (20). A tampa sai com o desenho virado para a mesa.\r\n']);
  return zip(es);
}
