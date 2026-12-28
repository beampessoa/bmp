/* Tela do kit pet. As regras da peça moram em kit.js e o modelo em kit.scad.txt (o .txt é porque o claude.ai não serve .scad). */
import * as THREE from '../comum/three.module.min.js';
import * as K from './kit.js';

const $ = (i) => document.getElementById(i);
const br = (n, c = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

/* ---------- Estado: só na memória. Não usar localStorage, URL nem envio. ---------- */
const st = { nome: '', fone: '', formato: 'redondo', tam: 'M', nfc: 'sem', fonte: 'divertida', corBase: '#a97bc0', corTexto: '#ffffff', logo: true, vista: 'frente' };
// O que já está liberado. Os outros entram depois do teste impresso.
const LIBERADO = { formato: ['redondo'], tam: ['M'], nfc: ['sem'] };
const CORES = { Lilás: '#a97bc0', Roxo: '#5d2e86', Rosa: '#f0a3b8', Branco: '#ffffff', Preto: '#1f1c22', Amarelo: '#f6cf4a', Vermelho: '#cf2f3b', Azul: '#2f6fc4', Verde: '#3f9b5a', Cinza: '#8d9096' };

const [FONTES, scad, config] = await Promise.all([
  fetch('fontes.json').then((r) => r.json()), fetch('kit.scad.txt').then((r) => r.text()), fetch('bambu-a1-pla.json').then((r) => r.json()),
]);

/* ---------- Cena ---------- */
const tela = $('cena');
const ren = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
ren.setPixelRatio(Math.min(devicePixelRatio, 2));
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(12, 1, 10, 4000);
cena.add(new THREE.HemisphereLight(0xffffff, 0xd9cce2, 3));
const sol = new THREE.DirectionalLight(0xffffff, 1.5); sol.position.set(-60, 110, 140); cena.add(sol);
const matBase = new THREE.MeshStandardMaterial({ roughness: 0.6 }), matTexto = new THREE.MeshStandardMaterial({ roughness: 0.6 });
const pecas = ['placa', 'chaveiro'].map((n) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BufferGeometry(), matBase), new THREE.Mesh(new THREE.BufferGeometry(), matTexto));
  g.userData.n = n; cena.add(g); return g;
});
let giroX = -0.18, giroY = 0.24, alvoY = 0.24, pede = 0;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
function quadro() {
  pede = 0;
  const falta = alvoY - giroY;
  giroY = calmo || Math.abs(falta) < 0.004 ? alvoY : giroY + falta * 0.2;
  for (const g of pecas) g.rotation.set(-giroX, giroY, 0);
  ren.render(cena, cam);
  if (giroY !== alvoY) desenha();
}
const desenha = () => { if (!pede) pede = requestAnimationFrame(quadro); };
new ResizeObserver(() => {
  const w = tela.clientWidth, h = tela.clientHeight;
  if (!w || !h) return;
  ren.setSize(w, h, false); cam.aspect = w / h;
  const t = Math.tan(6 * Math.PI / 180);
  const largo = Math.max(92, Math.min(130, 68 * cam.aspect));          // as duas peças, uma em cada metade
  cam.position.z = Math.max(largo / 2 / t / cam.aspect, 66 / 2 / t);
  const meia = Math.min(cam.position.z * t * cam.aspect / 2, 34);
  pecas[0].position.x = -meia; pecas[1].position.x = meia;
  $('legenda').style.width = Math.min(w, w * (meia * 4) / (cam.position.z * t * cam.aspect * 2)) + 'px'; $('legenda').style.margin = 'auto';
  cam.updateProjectionMatrix(); desenha();
}).observe(tela);
let dedo = null;
tela.addEventListener('pointerdown', (e) => { dedo = [e.clientX, e.clientY]; tela.setPointerCapture(e.pointerId); });
tela.addEventListener('pointermove', (e) => {
  if (!dedo) return;
  giroY = alvoY += (e.clientX - dedo[0]) * 0.011;
  giroX = Math.max(-1.2, Math.min(1.2, giroX - (e.clientY - dedo[1]) * 0.008));
  dedo = [e.clientX, e.clientY];
  marcaVista(Math.cos(alvoY) >= 0 ? 'frente' : 'verso'); desenha();
});
for (const t of ['pointerup', 'pointercancel']) tela.addEventListener(t, () => { dedo = null; });
function marcaVista(v) { st.vista = v; document.querySelectorAll('#vistas button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); }
function vira(v) {
  const volta = Math.round(alvoY / (2 * Math.PI)) * 2 * Math.PI;
  alvoY = volta + (v === 'verso' ? Math.PI + 0.24 : 0.24); marcaVista(v); desenha();
}
$('vistas').onclick = (e) => { const b = e.target.closest('button'); if (b) vira(b.dataset.v); };

function geometria(m) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(m.tris.length * 9);
  let i = 0;
  for (const t of m.tris) for (const k of t) { const v = m.verts[k]; p[i++] = v[0]; p[i++] = v[1]; p[i++] = v[2] - K.REGRAS.esp / 2; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}

/* ---------- Motor ---------- */
const worker = new Worker('../motor/worker.js', { type: 'module' });
let resolver = null;
worker.onmessage = ({ data }) => {
  if (data.progresso !== undefined) { $('barra').style.width = Math.round(data.progresso * 100) + '%'; if (data.progresso >= 0.99) $('esperaTxt').textContent = 'Montando a peça…'; return; }
  resolver?.(data);
};
worker.onerror = (e) => resolver?.({ ok: false, erro: e.message || 'O motor 3D não abriu neste navegador.' });
const render = (p) => new Promise((r) => { resolver = r; worker.postMessage({ id: 1, scad, ...p }); });

let pronto = null;          // { chave, partes, nome } da última malha conferida
let ocupado = false, tempo = 0;
const EXEMPLO = { nome: 'Nome', fone: K.lerFone('27999999999') };
function dados() {
  const F = FONTES[st.fonte], n = K.lerNome(st.nome, F), f = K.lerFone(st.fone);
  const valido = !n.erro && !f.erro;
  // enquanto digita, a prévia mostra o que dá; sem nada, mostra um exemplo que não pode ser baixado
  const nome = n.erro ? ([...n.nome].filter((c) => F.g[c]).slice(0, 12).join('').trim() || EXEMPLO.nome) : n.nome;
  return { F, n, f, valido, nome, fone: f.digitos.length > 2 && f.digitos.length <= 11 ? f : EXEMPLO.fone };
}
const chaveDe = (d) => JSON.stringify([d.nome, d.fone.digitos, st.tam, st.fonte, st.logo]);
function pedeRender() { clearTimeout(tempo); tempo = setTimeout(gerar, 250); }
async function gerar() {
  if (ocupado) return;                  // ao terminar, ele mesmo confere se os dados mudaram
  const d = dados(), chave = chaveDe(d);
  if (pronto?.chave === chave) return atualizaBaixar();
  ocupado = true; atualizaBaixar();
  const kit = K.montarKit({ fonte: d.F, nome: d.nome, fone: d.fone, tam: st.tam, logo: st.logo });
  const r = await render(K.pedido(kit));
  ocupado = false;
  if (!r.ok) { console.error(r.erro, r.log); pronto = null; $('esperaTxt').textContent = r.erro; $('espera').hidden = !!pecas[0].userData.ok; falha = r.erro; return atualizaBaixar(); }
  const partes = K.lerOFF(r.off), c = K.conferirKit(partes, kit.d, kit.logo);
  falha = c.erros.length ? 'A peça saiu com defeito: ' + c.erros.join(', ') + '.' : '';
  pronto = { chave, partes, d: kit.d, nome: d.nome };
  for (const g of pecas) ['base', 'texto'].forEach((q, i) => { g.children[i].geometry.dispose(); g.children[i].geometry = geometria(partes[`${g.userData.n}_${q}`]); g.userData.ok = true; });
  $('espera').hidden = true; desenha();
  if (chaveDe(dados()) !== chave) pedeRender();
  atualizaBaixar();
}
let falha = '';

/* ---------- Controles ---------- */
const escolha = (id, campo, ops) => {
  $(id).innerHTML = ops.map(([v, n]) => `<button type="button" data-v="${v}"${LIBERADO[campo].includes(v) ? '' : ' disabled title="Entra depois do teste impresso"'}>${n}</button>`).join('');
  $(id).onclick = (e) => { const b = e.target.closest('button'); if (b) { st[campo] = b.dataset.v; mudou(); } };
};
escolha('formato', 'formato', [['redondo', 'Redondo'], ['osso', 'Osso'], ['coracao', 'Coração'], ['patinha', 'Patinha']]);
escolha('tamanho', 'tam', Object.entries(K.TAMANHOS).map(([k, v]) => [k, `${k} · ${v} mm`]));
escolha('nfc', 'nfc', [['sem', 'Sem NFC'], ['com', 'Com NFC']]);
for (const id of ['corBase', 'corTexto']) {
  $(id).innerHTML = Object.entries(CORES).map(([n, c]) => `<button type="button" data-c="${c}" style="--c:${c}" aria-label="${n}" title="${n}"></button>`).join('')
    + `<label title="Outra cor"><input type="color" id="${id}X" aria-label="Outra cor" value="#33bbaa"></label>`;
  $(id).onclick = (e) => { const b = e.target.closest('button'); if (b) { st[id] = b.dataset.c; pinta(); } };
  $(id + 'X').oninput = (e) => { st[id] = e.target.value; pinta(); };
}
$('fonte').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.fonte = b.dataset.v; mudou(); } };
$('nome').oninput = (e) => {
  const cs = [...e.target.value.normalize('NFC')];
  if (cs.length > 12) e.target.value = cs.slice(0, 12).join('');
  st.nome = e.target.value; if (st.vista !== 'frente') vira('frente'); mudou();
};
$('fone').oninput = (e) => {
  const i = e.target, fim = i.selectionStart === i.value.length;
  st.fone = i.value; if (fim && e.inputType !== 'deleteContentBackward') i.value = K.lerFone(i.value).texto;
  if (st.vista !== 'verso') vira('verso'); mudou();
};
$('fone').onblur = (e) => { tocou.fone = !!st.fone; e.target.value = K.lerFone(st.fone).texto; mudou(); };
$('nome').onblur = () => { tocou.nome = !!st.nome; mudou(); };
$('f').onsubmit = (e) => e.preventDefault();
$('nome').onkeydown = (e) => { if (e.key === 'Enter') $('fone').focus(); };
$('fone').onkeydown = (e) => { if (e.key === 'Enter') e.target.blur(); };
$('logo').onchange = (e) => { st.logo = e.target.checked; vira('verso'); mudou(); };
$('ok').onchange = atualizaBaixar;
const tocou = {};

function contraste(a, b) {
  const L = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05);
}
function pinta() {
  matBase.color.set(st.corBase); matTexto.color.set(st.corTexto);
  for (const id of ['corBase', 'corTexto']) {
    let achou = false;
    $(id).querySelectorAll('button').forEach((b) => { const s = b.dataset.c === st[id]; achou ||= s; b.setAttribute('aria-pressed', s); });
    const l = $(id).querySelector('label'); l.setAttribute('aria-pressed', !achou); achou ? l.style.removeProperty('--c') : l.style.setProperty('--c', st[id]);
  }
  $('erroCor').textContent = st.corBase === st.corTexto ? 'As duas cores são iguais. O texto vai sumir.' : contraste(st.corBase, st.corTexto) < 2.2 ? 'Cores parecidas demais. De longe não dá para ler.' : '';
  desenha(); atualizaBaixar();
}

const svgNome = (F, nome) => {
  const ls = K.encaixarNome(F, nome, 60).letras, xs = [], ys = [];
  const d = ls.map((l) => l.aneis.map((a) => 'M' + a.map(([x, y]) => { xs.push(x); ys.push(-y); return x.toFixed(2) + ' ' + (-y).toFixed(2); }).join('L') + 'Z').join('')).join('');
  const x = Math.min(...xs), y = Math.min(...ys);
  return `<svg viewBox="${x} ${y} ${Math.max(...xs) - x} ${Math.max(...ys) - y}" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
};
const servir = (F, d, tam) => { const D = K.TAMANHOS[tam]; return { nome: K.encaixarNome(F, d.nome, D), fone: K.encaixarFone(F, d.fone, D) }; };

const TROCA_SEM = 'ficaria com letra fina demais para o bico de 0,4 mm';
function avisos(d) {
  const lista = [], a = servir(d.F, d, st.tam);
  for (const [q, rot] of [['nome', 'O nome'], ['fone', 'O telefone']]) {
    if (a[q].ok || (q === 'nome' ? d.n.erro : d.f.erro)) continue;
    const maior = Object.keys(K.TAMANHOS).slice(Object.keys(K.TAMANHOS).indexOf(st.tam) + 1).find((t) => servir(d.F, d, t)[q].ok);
    const outra = Object.keys(FONTES).find((k) => { if (k === st.fonte) return false; const s = servir(FONTES[k], d, st.tam); return s.nome.ok && s.fone.ok; });
    let t = `${rot} ${TROCA_SEM} (${a[q].motivo === 'letra' ? `letra de ${br(a[q].altura)} mm` : a[q].motivo === 'traco' ? `traço de ${br(a[q].traco, 2)} mm, o mínimo é 0,8` : `miolo da letra de ${br(a[q].vao, 2)} mm, o mínimo é 0,3`}).`;
    if (maior) t += ` No tamanho ${maior} (${K.TAMANHOS[maior]} mm) fica bom${LIBERADO.tam.includes(maior) ? '' : ', mas ele ainda não está liberado'}.`;
    else t += ' Um tamanho maior não resolve com esta letra.';
    lista.push({ t, outra });
  }
  return lista;
}

function mudou() {
  const d = dados(), nC = [...st.nome].length;
  $('ok').checked = false;                       // mudou o dado, precisa conferir de novo
  $('conta').textContent = `${nC} de 12`;
  const eN = tocou.nome || !/^Digite/.test(d.n.erro) ? d.n.erro : '', eF = tocou.fone ? d.f.erro : '';
  $('erroNome').textContent = eN; $('nome').setAttribute('aria-invalid', !!eN);
  $('erroFone').textContent = eF; $('fone').setAttribute('aria-invalid', !!eF);
  for (const [id, c] of [['formato', 'formato'], ['tamanho', 'tam'], ['nfc', 'nfc']]) $(id).querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === st[c]));
  $('fonte').innerHTML = Object.entries(FONTES).map(([k, F]) => {
    const s = servir(F, d, st.tam), ruim = !d.n.erro && !s.nome.ok || !d.f.erro && !s.fone.ok;
    return `<button type="button" data-v="${k}" aria-pressed="${k === st.fonte}">${svgNome(F, d.nome)}<span>${F.nome}</span>${ruim ? '<small>fina demais no ' + st.tam + '</small>' : ''}</button>`;
  }).join('');
  const av = $('avisos'); av.textContent = '';
  for (const a of avisos(d)) {
    const div = document.createElement('div'); div.textContent = a.t; av.append(div);
    if (a.outra) { const b = document.createElement('button'); b.type = 'button'; b.textContent = `Usar a letra ${FONTES[a.outra].nome}`; b.onclick = () => { st.fonte = a.outra; mudou(); }; div.append(document.createElement('br'), b); }
  }
  $('gNome').textContent = d.n.nome || '…'; $('gFone').textContent = d.f.digitos ? d.f.texto : '…';
  $('ok').disabled = !d.valido;
  pedeRender(); atualizaBaixar();
}

function atualizaBaixar() {
  const d = dados(), atual = pronto && pronto.chave === chaveDe(d), pode = d.valido && $('ok').checked && atual && !ocupado && !falha && st.corBase !== st.corTexto;
  $('b3mf').disabled = $('bstl').disabled = !pode;
  $('dica').textContent = !d.valido ? [d.n.erro, d.f.erro].filter(Boolean).join(' ') : $('ok').checked ? '' : 'Leia letra por letra e número por número com o cliente. Depois de impresso, não dá para apagar.';
  $('estado').textContent = falha || (d.valido && $('ok').checked && st.corBase === st.corTexto ? 'Escolha duas cores diferentes para baixar.' : d.valido && $('ok').checked && !atual ? 'Montando a peça…' : '');
}

/* ---------- Baixar ---------- */
// salvarArquivo vem de ../comum/baixar.js
async function baixar(tipo) {
  const base = K.nomeArquivo(pronto.nome, st.formato, st.tam);
  try {
    if (tipo === '3mf') await salvarArquivo(base + '.3mf', K.tresMF(pronto.partes, pronto.d, st.corBase, st.corTexto, config), 'model/3mf');
    else await salvarArquivo(base + '_stl.zip', K.zipSTL(pronto.partes), 'application/zip');
    $('estado').textContent = `${base}${tipo === '3mf' ? '.3mf' : '_stl.zip'} pronto. Boa impressão!`;
  } catch (e) { $('estado').textContent = e.message; }
}
$('b3mf').onclick = () => baixar('3mf');
$('bstl').onclick = () => baixar('stl');

// O que foi digitado antes de a página terminar de carregar também vale.
st.nome = [...$('nome').value.normalize('NFC')].slice(0, 12).join(''); st.fone = $('fone').value; st.logo = $('logo').checked;
pinta(); mudou();
