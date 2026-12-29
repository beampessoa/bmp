/* Tela do kit volta às aulas. As regras das peças moram em escola.js e o modelo em kit.scad.txt. */
import * as THREE from '../comum/three.module.min.js';
import * as K from './escola.js';

const $ = (i) => document.getElementById(i);
/* Só na memória: é nome e telefone de família. Não usar localStorage, URL nem envio. */
const st = { nome: '', turma: '', fone: '', tema: 'lapis', fonte: 'divertida', cores: [...K.TEMAS.lapis.sugestao], vista: 'kit', liso: false };
const CORES = { Lilás: '#a97bc0', Roxo: '#5d2e86', Rosa: '#f0a3b8', Branco: '#ffffff', Preto: '#1f1c22', Amarelo: '#f6cf4a', Vermelho: '#cf2f3b', Azul: '#2f6fc4', Verde: '#3f9b5a', Cinza: '#8d9096', Laranja: '#f3a63b', Marrom: '#4a2a18' };
const [FONTES, scad, config] = await Promise.all([
  fetch('../kit-pet/fontes.json').then((r) => r.json()), fetch('kit.scad.txt').then((r) => r.text()), fetch('../kit-pet/bambu-a1-pla.json').then((r) => r.json()),
]);

/* ---------- Cena ---------- */
const tela = $('cena');
const ren = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
ren.setPixelRatio(Math.min(devicePixelRatio, 2));
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(16, 1, 10, 6000);
cena.add(new THREE.HemisphereLight(0xffffff, 0xcbb8d8, 2.4));
const sol = new THREE.DirectionalLight(0xffffff, 1.8); sol.position.set(-120, 160, 220); cena.add(sol);
const mats = st.cores.map(() => new THREE.MeshStandardMaterial({ roughness: 0.6 }));
const mundo = new THREE.Group(); cena.add(mundo);
const grupos = {};
for (const p of K.PECAS('lapis')) {
  const g = grupos[p.id] = new THREE.Group();
  for (const c of [0, 1, 2]) g.add(new THREE.Mesh(new THREE.BufferGeometry(), mats[c]));
  g.matrixAutoUpdate = false; mundo.add(g);
}
// fundo do que é gravado no estêncil: na peça é a mesma cor, aqui escurece para dar para ler
const gravado = new THREE.MeshStandardMaterial({ roughness: 0.8 }); grupos.estencil.children[1].material = gravado;
const M = (...v) => new THREE.Matrix4().set(...v);
// Em pé, de frente: z da peça vira altura. A plaquinha entra montada no trilho.
const EM_PE = M(1, 0, 0, 0, 0, 0, 1, -50, 0, -1, 0, 0, 0, 0, 0, 1);
const PLACA = EM_PE.clone().multiply(M(0, -1, 0, 0, 0, 0, -1, -35.7, 1, 0, 0, 62, 0, 0, 0, 1));
const leva = (x, y) => M(1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, 0, 0, 0, 0, 1);
// Nos outros temas o desenho encosta na face plana, a 36 mm do centro.
const frente = () => { const h = K.TEMAS[st.tema].altura; return h ? EM_PE.clone().multiply(M(1, 0, 0, 0, 0, 0, -1, -36.2, 0, 1, 0, h, 0, 0, 0, 1)) : PLACA; };
const cola = () => { const f = K.TEMAS[st.tema]; return f.altura ? frente().multiply(leva(0, f.colaY)).multiply(M(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 4, 0, 0, 0, 1)) : leva(0, 0); };
// Deitado, com a tampa no lugar (x = 0) ou puxada. A plaquinha fica 34 mm à direita do meio.
const sobe = (x, z) => M(1, 0, 0, x, 0, 1, 0, 0, 0, 0, 1, z, 0, 0, 0, 1);
const estojo = (x) => ({ estojo: sobe(0, 0), tampa: sobe(x, 28.25), cola: sobe(x + 34, 30.65) });
// Estojos arredondados: a tampa vem de cabeça para baixo, aqui volta para cima e aparece meio aberta.
const fofo = (id, x, abre) => ({ [id + 'c']: leva(x, -abre / 2), [id + 't']: M(-1, 0, 0, x, 0, 1, 0, abre / 2, 0, 0, -1, 33.8, 0, 0, 0, 1) });
const VISTAS = {
  kit: ['Kit', () => ({ porta: leva(-66, 0).multiply(EM_PE), placa: leva(-66, 0).multiply(frente()), ...(K.TEMAS[st.tema].altura && { cola: leva(-66, 0).multiply(cola()) }), etiqueta: leva(32, 24), maca: leva(96, 22), lapis: leva(20, -34), chaveiro: leva(86, -34) }), 0.3, 0.14],
  porta: ['Porta-lápis', () => ({ porta: EM_PE, placa: frente(), ...(K.TEMAS[st.tema].altura && { cola: cola() }) }), 0.3, 0.35],
  estoque: ['Sem nome', () => (K.TEMAS[st.tema].altura ? { porta: EM_PE, placa: frente() } : { porta: EM_PE }), 0.3, 0.35],
  estojo: ['Estojo', () => estojo(0), 0.1, -0.6],
  aberto: ['Estojo aberto', () => estojo(-112), 0.1, -0.6],
  coelhinho: ['Coelhinho', () => ({ ...fofo('coelho', 0, 44), cola: M(1, 0, 0, 0, 0, 1, 0, 72, 0, 0, 1, 33, 0, 0, 0, 1) }), 0.1, -0.5],
  nuvem: ['Nuvem', () => ({ ...fofo('nuvem', 0, 46), cola: M(1, 0, 0, 2.5, 0, 1, 0, 59.5, 0, 0, 1, 33, 0, 0, 0, 1) }), 0.1, -0.5],
  facetado: ['Facetado', () => ({ facetado: EM_PE, cola: EM_PE.clone().multiply(M(1, 0, 0, 0, 0, 0, -1, -35.2, 0, 1, 0, 38, 0, 0, 0, 1)) }), 0.35, 0.35],
  estencil: ['Estêncil', () => ({ estencil: M(0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1) }), 0.1, -0.5],
  clipes: ['Clipes', () => ({ clipflor: leva(-54, 0), cliptulipa: leva(-20, 0), clipborboleta: leva(17, 0), clipgato: leva(54, 0) }), 0.1, 0.1],
  passa: ['Passar', () => ({ passa: leva(0, 0) }), 0.24, 0.18],
  etiqueta: ['Etiqueta', () => ({ etiqueta: leva(0, 0) }), 0.24, 0.18],
  verso: ['Verso', () => ({ etiqueta: leva(0, 0) }), Math.PI + 0.24, 0.18],
  lapis: ['Lápis', () => ({ lapis: leva(0, 0) }), 0.3, 0.7],
  chaveiro: ['Chaveiro', () => ({ chaveiro: leva(0, 0) }), 0.24, 0.18],
  maca: ['Maçã', () => ({ maca: leva(0, 0) }), 0.24, 0.18],
};
let giroX = 0.14, giroY = 0.3, pede = 0;
function desenha() {
  pede ||= requestAnimationFrame(() => { pede = 0; mundo.rotation.set(giroX, giroY, 0); ren.render(cena, cam); });
}
function enquadra() {
  const w = tela.clientWidth, h = tela.clientHeight;
  if (!w || !h) return;
  ren.setSize(w, h, false); cam.aspect = w / h;
  mundo.rotation.set(0, 0, 0); mundo.position.set(0, 0, 0); mundo.updateMatrixWorld(true);
  const cx = new THREE.Box3();
  for (const g of Object.values(grupos)) if (g.visible) cx.expandByObject(g);
  if (cx.isEmpty()) return;
  const t = cx.getSize(new THREE.Vector3()), c = cx.getCenter(new THREE.Vector3());
  for (const g of Object.values(grupos)) if (g.visible) g.matrix.premultiply(M(1, 0, 0, -c.x, 0, 1, 0, -c.y, 0, 0, 1, -c.z, 0, 0, 0, 1));
  const meia = Math.tan(8 * Math.PI / 180), largo = t.x + t.z * 0.15, altoTela = Math.max(0.55, (h - (innerWidth > 899 ? 190 : 130)) / h);
  cam.position.set(0, 0, Math.max(largo * 1.12 / 2 / meia / cam.aspect, (t.y + t.z * 0.4) * 1.05 / 2 / meia / altoTela) + t.z / 2);
  cam.updateProjectionMatrix(); desenha();
}
function mostra(v) {
  st.vista = v;
  const [, faz, y, x] = VISTAS[v], onde = faz();
  for (const [id, g] of Object.entries(grupos)) { g.visible = !!onde[id]; if (onde[id]) g.matrix.copy(onde[id]); }
  giroY = y; giroX = x;
  document.querySelectorAll('#vistas button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
  enquadra();
}
$('vistas').innerHTML = Object.entries(VISTAS).map(([k, v]) => `<button type="button" data-v="${k}">${v[0]}</button>`).join('');
$('vistas').onclick = (e) => { const b = e.target.closest('button'); if (b) mostra(b.dataset.v); };
new ResizeObserver(() => mostra(st.vista)).observe(tela);
let dedo = null;
tela.addEventListener('pointerdown', (e) => { dedo = [e.clientX, e.clientY]; tela.setPointerCapture(e.pointerId); });
tela.addEventListener('pointermove', (e) => {
  if (!dedo) return;
  giroY += (e.clientX - dedo[0]) * 0.011; giroX = Math.max(-1.4, Math.min(1.4, giroX + (e.clientY - dedo[1]) * 0.008));
  dedo = [e.clientX, e.clientY]; desenha();
});
for (const t of ['pointerup', 'pointercancel']) tela.addEventListener(t, () => { dedo = null; });
function geometria(m) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(m.tris.length * 9);
  let i = 0;
  for (const t of m.tris) for (const k of t) for (const v of m.verts[k]) p[i++] = v;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}

/* ---------- Motor ---------- */
const worker = new Worker('../motor/worker.js', { type: 'module' });
let resolver = null;
worker.onmessage = ({ data }) => {
  if (data.progresso !== undefined) { $('barra').style.width = Math.round(data.progresso * 100) + '%'; if (data.progresso >= 0.99) $('esperaTxt').textContent = 'Montando o kit…'; return; }
  resolver?.(data);
};
worker.onerror = (e) => resolver?.({ ok: false, erro: e.message || 'O motor 3D não abriu neste navegador.' });
const render = (p) => new Promise((r) => { resolver = r; worker.postMessage({ id: 1, scad, ...p }); });

let pronto = null, ocupado = false, tempo = 0, falha = '';
function dados() {
  const F = FONTES[st.fonte], n = K.ler(st.nome, F), t = K.lerTurma(st.turma, F), f = K.lerFone(st.fone);
  const eT = t.nome ? t.erro : '', eF = f.digitos ? f.erro : '';
  // enquanto digita, a prévia mostra o que dá; sem nome, mostra um exemplo que não pode ser baixado
  const nome = n.erro ? ([...n.nome].filter((c) => F.g[c]).slice(0, 12).join('').trim() || 'Helena') : n.nome;
  return { F, n, t, f, eT, eF, valido: !n.erro && !eT && !eF, nome, turma: eT ? '' : t.nome, fone: f.digitos && !eF ? f : null };
}
const chaveDe = (d) => JSON.stringify([st.tema, d.nome, d.turma, d.fone?.digitos, st.fonte]);
const pedeRender = () => { clearTimeout(tempo); tempo = setTimeout(gerar, 300); };
async function gerar() {
  if (ocupado) return;                  // ao terminar, ele mesmo confere se os dados mudaram
  const d = dados(), chave = chaveDe(d), tema = st.tema;
  if (pronto?.chave === chave) return atualizaBaixar();
  ocupado = true; atualizaBaixar();
  let r;
  try {
    r = await render(K.pedido(K.montarKit({ fonte: d.F, nome: d.nome, turma: d.turma, fone: d.fone, tema })));
    if (!r.ok) throw new Error(r.erro);
    const kit = K.lerOFF(r.off), c = K.conferirKit(kit, tema);
    falha = c.erros.length ? 'O kit saiu com defeito: ' + c.erros.join(', ') + '.' : '';
    pronto = { chave, kit, nome: d.nome, tema };
    K.PECAS(tema).forEach((p, i) => [0, 1, 2].forEach((q) => { const m = grupos[p.id].children[q]; m.geometry.dispose(); m.geometry = kit[i][q] ? geometria(kit[i][q]) : new THREE.BufferGeometry(); }));
    const est = kit[K.PECAS(tema).findIndex((p) => p.id === 'estencil')][0], fundo = (t) => t.every((k) => Math.abs(est.verts[k][2] - 0.6) < 0.01);
    [0, 1].forEach((q) => { grupos.estencil.children[q].geometry = geometria({ verts: est.verts, tris: est.tris.filter((t) => fundo(t) === !!q) }); });
    $('espera').hidden = true; if (tema === st.tema) mostra(st.vista);
  } catch (e) {
    console.error(e, r?.log); falha = 'Não consegui montar o kit: ' + e.message; $('esperaTxt').textContent = falha;
    if (!pronto) $('espera').hidden = false;
    pronto = null;
  }
  ocupado = false;
  if (chaveDe(dados()) !== chave) pedeRender();
  atualizaBaixar();
}

/* ---------- Controles ---------- */
[0, 1, 2].forEach((i) => {
  const el = $('cor' + i);
  el.innerHTML = Object.entries(CORES).map(([n, c]) => `<button type="button" data-c="${c}" style="--c:${c}" aria-label="${n}" title="${n}"></button>`).join('')
    + '<label title="Outra cor"><input type="color" aria-label="Outra cor" value="#33bbaa"></label>';
  el.onclick = (e) => { const b = e.target.closest('button'); if (b) { st.cores[i] = b.dataset.c; pinta(); } };
  el.querySelector('input').oninput = (e) => { st.cores[i] = e.target.value; pinta(); };
});
const tocou = {};
const quantas = (n) => (n === 1 ? 'uma cor' : n === 2 ? 'duas cores' : 'três cores');
function usaTema() {
  const T = K.TEMAS[st.tema], ps = K.PECAS(st.tema);
  $('tema').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === st.tema));
  $('rot2').textContent = T.detalhe;
  document.querySelector('#vistas [data-v=maca]').textContent = T.curto;
  const naMesa = (m) => new Set(K.MESAS[m].pecas(st.tema).flatMap(([id]) => ps.find((p) => p.id === id).cores)).size;
  $('rotLiso').hidden = naMesa('porta') === 1;
  $('q1').textContent = quantas(st.liso ? 1 : naMesa('porta'));
  grupos.porta.children.forEach((m, i) => { m.material = mats[st.liso ? 0 : i]; }); $('q3').textContent = quantas(naMesa('pecinhas')); $('q5').textContent = quantas(naMesa('tampa'));
  $('bfrente').hidden = !K.MESAS.frente.pecas(st.tema).length;
  if (!$('bfrente').hidden) $('q2').textContent = quantas(naMesa('frente'));
  $('comoCola').textContent = $('bfrente').hidden
    ? 'No tema lápis, a plaquinha com o nome desliza no trilho do porta-lápis. Não precisa de cola. No estojo, cole a plaquinha do nome no rebaixo da tampa.'
    : 'A plaquinha do nome é igual em todos os temas, menos no lápis. Cole no rebaixo do desenho ou da tampa do estojo, com cola instantânea.';
}
$('tema').innerHTML = Object.entries(K.TEMAS).map(([k, T]) => `<button type="button" data-v="${k}">${T.nome}</button>`).join('');
$('tema').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.v === st.tema) return;
  // cor que a pessoa escolheu fica; cor sugerida acompanha o tema
  const antes = K.TEMAS[st.tema].sugestao, nova = K.TEMAS[b.dataset.v].sugestao;
  if (st.cores.every((c, i) => c === antes[i])) st.cores = [...nova];
  st.tema = b.dataset.v; usaTema(); pinta(); mudou();
};
$('fonte').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.fonte = b.dataset.v; mudou(); } };
$('nome').oninput = (e) => {
  const cs = [...e.target.value.normalize('NFC')];
  if (cs.length > 12) e.target.value = cs.slice(0, 12).join('');
  st.nome = e.target.value; mudou();
};
$('turma').oninput = (e) => { st.turma = e.target.value; if (st.vista !== 'etiqueta') mostra('etiqueta'); mudou(); };
$('fone').oninput = (e) => {
  const i = e.target, fim = i.selectionStart === i.value.length;
  st.fone = i.value; if (fim && e.inputType !== 'deleteContentBackward') i.value = K.lerFone(i.value).texto;
  if (st.vista !== 'verso') mostra('verso'); mudou();
};
$('nome').onblur = () => { tocou.nome = !!st.nome; mudou(true); };
$('fone').onblur = (e) => { tocou.fone = !!st.fone; e.target.value = K.lerFone(st.fone).texto; mudou(true); };
$('f').onsubmit = (e) => e.preventDefault();
['nome', 'turma', 'fone'].forEach((id, i, a) => { $(id).onkeydown = (e) => { if (e.key === 'Enter') a[i + 1] ? $(a[i + 1]).focus() : e.target.blur(); }; });
$('ok').onchange = atualizaBaixar;
$('liso').onchange = (e) => { st.liso = e.target.checked; usaTema(); desenha(); };

const iguais = () => st.cores[0] === st.cores[1];
function contraste(a, b) {
  const L = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05);
}
function pinta() {
  st.cores.forEach((c, i) => {
    mats[i].color.set(c); if (!i) gravado.color.set(c).multiplyScalar(0.45);
    let achou = false;
    $('cor' + i).querySelectorAll('button').forEach((b) => { const s = b.dataset.c === c; achou ||= s; b.setAttribute('aria-pressed', s); });
    const l = $('cor' + i).querySelector('label'); l.setAttribute('aria-pressed', !achou); achou ? l.style.removeProperty('--c') : l.style.setProperty('--c', c);
  });
  $('erroCor').textContent = iguais() ? 'A cor do nome é igual à principal. O nome vai sumir.' : contraste(st.cores[0], st.cores[1]) < 2.2 ? 'Cores parecidas demais. De longe não dá para ler o nome.' : '';
  desenha(); atualizaBaixar();
}
const svgNome = (F, nome) => {
  const r = K.linha(F, nome, 20, 200), ys = [];
  const d = r.letras.map((l) => l.aneis.map((a) => 'M' + a.map(([x, y]) => { ys.push(-y); return x.toFixed(2) + ' ' + (-y).toFixed(2); }).join('L') + 'Z').join('')).join('');
  const y = Math.min(...ys);
  return `<svg viewBox="${r.x0} ${y} ${r.x1 - r.x0} ${Math.max(...ys) - y}" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
};
const ROTULO = { placa: 'a plaquinha do porta-lápis', cola: 'a plaquinha do nome', passa: 'a plaquinha de passar', estencil: 'o estêncil', etiqueta: 'a etiqueta', lapis: 'o nome no lápis', chaveiro: 'o chaveiro', maca: 'o pingente', turma: 'a turma', verso1: 'o verso', verso2: 'o telefone' };
const finas = (F, d) => Object.entries(K.montarKit({ fonte: F, nome: d.nome, turma: d.turma, fone: d.fone, tema: st.tema }).t).filter(([, l]) => !l.ok).map(([k]) => ROTULO[k]);
// Sair do campo sem mudar nada não desmarca a conferência.
function mudou(soSaiu) {
  const d = dados(), nC = [...st.nome].length;
  if (soSaiu !== true) $('ok').checked = false;
  $('conta').textContent = `${nC} de 12`;
  const eN = tocou.nome || !/^Digite/.test(d.n.erro) ? d.n.erro : '', eF = tocou.fone ? d.eF : '';
  for (const [id, e] of [['Nome', eN], ['Turma', d.eT], ['Fone', eF]]) { $('erro' + id).textContent = e; $(id.toLowerCase()).setAttribute('aria-invalid', !!e); }
  const ruins = Object.fromEntries(Object.entries(FONTES).map(([k, F]) => [k, finas(F, d)]));
  $('fonte').innerHTML = Object.entries(FONTES).map(([k, F]) => `<button type="button" data-v="${k}" aria-pressed="${k === st.fonte}">${svgNome(F, d.nome)}<span>${F.nome}</span>${ruins[k].length ? '<small>fina demais</small>' : ''}</button>`).join('');
  $('avisos').textContent = '';
  if (ruins[st.fonte].length) { const div = document.createElement('div'); div.textContent = `A letra ficou fina demais para o bico de 0,4 mm em: ${ruins[st.fonte].join(', ')}. Troque a letra ou use um nome mais curto.`; $('avisos').append(div); }
  $('gNome').textContent = d.n.nome || '…'; $('gTurma').textContent = d.t.nome || 'sem turma'; $('gFone').textContent = d.f.digitos ? d.f.texto : 'sem telefone';
  $('ok').disabled = !d.valido;
  pedeRender(); atualizaBaixar();
}
function atualizaBaixar() {
  const d = dados(), atual = pronto?.chave === chaveDe(d), pode = d.valido && $('ok').checked && atual && !ocupado && !falha && !iguais();
  for (const b of ['bpecinhas', 'bnome', 'bestencil', 'bpassa', 'bstl']) $(b).disabled = !pode;
  // o estoque não leva nome: basta a peça do tema estar montada
  for (const b of ['bporta', 'bfrente', 'bcaixa', 'btampa', 'bfacetado', 'bclipes', 'bcoelhoc', 'bcoelhot', 'bnuvemc', 'bnuvemt']) $(b).disabled = !(pronto?.tema === st.tema && !falha);
  $('dica').textContent = !d.valido ? [d.n.erro, d.eT, d.eF].filter(Boolean).join(' ') : $('ok').checked ? '' : 'Leia letra por letra com o cliente. Depois de impresso, não dá para apagar.';
  $('estado').textContent = falha || (d.valido && $('ok').checked && iguais() ? 'Escolha outra cor para o nome.' : d.valido && $('ok').checked && !atual ? 'Montando o kit…' : '');
}

/* ---------- Baixar ---------- */
async function baixar(tipo) {
  const base = K.nomeArquivo(pronto.nome, pronto.tema), estoque = K.MESAS[tipo]?.estoque;
  try {
    const nome = tipo === 'stl' ? base + '_stl.zip' : `${estoque ? K.nomeEstoque(pronto.tema, tipo) : `${base}_${K.MESAS[tipo].rotulo}`}.3mf`;
    if (tipo === 'stl') await salvarArquivo(nome, K.zipSTL(pronto.kit, pronto.tema), 'application/zip');
    else await salvarArquivo(nome, K.tresMF(pronto.kit, tipo, st.cores, config, pronto.tema, st.liso), 'model/3mf');
    $('estado').textContent = `${nome} pronto. Boa impressão!`;
  } catch (e) { $('estado').textContent = e.message; }
}
$('bporta').onclick = () => baixar('porta');
$('bfrente').onclick = () => baixar('frente');
$('bcaixa').onclick = () => baixar('caixa');
$('btampa').onclick = () => baixar('tampa');
$('bfacetado').onclick = () => baixar('facetado');
$('bestencil').onclick = () => baixar('estencil');
for (const m of ['coelhoc', 'coelhot', 'nuvemc', 'nuvemt']) $('b' + m).onclick = () => baixar(m);
// Os estojos estampados não mudam com o pedido: os arquivos já vêm prontos.
document.querySelectorAll('[data-pronto]').forEach((b) => { b.onclick = async () => {
  const nome = `estojo-${b.dataset.pronto}.3mf`;
  try {
    const r = await fetch(`estojos/${nome}`);
    if (!r.ok) throw new Error('O arquivo não abriu. Tente de novo.');
    await salvarArquivo(nome, await r.blob(), 'model/3mf');
    $('estado').textContent = `${nome} pronto. Boa impressão!`;
  } catch (e) { $('estado').textContent = e.message; }
}; });
$('bclipes').onclick = () => baixar('clipes');
$('bpassa').onclick = () => baixar('passa');
$('bnome').onclick = () => baixar('nome');
$('bpecinhas').onclick = () => baixar('pecinhas');
$('bstl').onclick = () => baixar('stl');

// O que foi digitado antes de a página terminar de carregar também vale.
st.nome = [...$('nome').value.normalize('NFC')].slice(0, 12).join(''); st.turma = $('turma').value; st.fone = $('fone').value;
usaTema(); pinta(); mudou(); mostra('kit');
