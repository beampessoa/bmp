/* Worker: roda o OpenSCAD (WebAssembly) fora da thread da interface, para o
   kit pet e para as canecas. Recebe { id, scad, parametros, arquivos, formato, letra }.

   É o OpenSCAD 2025 com Manifold, bem mais rápido que o de 2022. Ele só aceita
   um render por instância: o WASM é compilado uma vez e cada render começa com
   uma instância nova. Formato 'off' já vem com vértices compartilhados.
*/
import OpenSCAD from './openscad.mjs';

const TAMANHO = 8178497;
let compilado = null;

async function baixarMotor() {
  const r = await fetch(new URL('./openscad.wasm', import.meta.url));
  if (!r.ok) throw new Error('Não consegui carregar o motor 3D (' + r.status + ').');
  const partes = [];
  let lido = 0;
  const leitor = r.body.getReader();
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    partes.push(value);
    lido += value.length;
    self.postMessage({ progresso: Math.min(1, lido / TAMANHO) });
  }
  return WebAssembly.compile(await new Blob(partes).arrayBuffer());
}

// Só a caneca usa text(). A fonte entra uma vez e vale para todos os renders.
let fonte = null;
async function baixarFonte() {
  const r = await fetch(new URL('./LiberationSans-Regular.ttf', import.meta.url));
  if (!r.ok) throw new Error('Não consegui carregar a letra (' + r.status + ').');
  return new Uint8Array(await r.arrayBuffer());
}
const FONTES_CONF = '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>/fonts</dir></fontconfig>';
const literal = (v) => (typeof v === 'string' ? `"${v.replace(/[\\"]/g, '\\$&')}"` : v);

self.onmessage = async ({ data }) => {
  const { id, scad, parametros = {}, arquivos = {}, formato = 'off', letra = false } = data;
  const saida = [];
  try {
    compilado ??= baixarMotor().catch((e) => { compilado = null; throw e; });
    const modulo = await compilado;
    if (letra) fonte ??= baixarFonte().catch((e) => { fonte = null; throw e; });
    const ttf = letra && await fonte;
    const oscad = await OpenSCAD({
      noInitialRun: true,
      noExitRuntime: true,
      print: (t) => saida.push(t),
      printErr: (t) => saida.push(t),
      instantiateWasm(imports, pronto) {
        WebAssembly.instantiate(modulo, imports).then((inst) => pronto(inst, modulo));
        return {};
      },
    });
    if (ttf) {
      try { oscad.FS.mkdir('/fonts'); } catch { /* já existe */ }
      oscad.FS.writeFile('/fonts/LiberationSans-Regular.ttf', ttf);
      oscad.FS.writeFile('/fonts/fonts.conf', FONTES_CONF);
    }
    for (const [nome, dados] of Object.entries(arquivos)) oscad.FS.writeFile('/' + nome, dados);
    oscad.FS.writeFile('/modelo.scad', scad);
    const args = ['/modelo.scad', '-o', '/saida.' + formato, '--backend=manifold'];
    if (formato === 'stl') args.push('--export-format', 'binstl');
    for (const [n, v] of Object.entries(parametros)) args.push('-D', `${n}=${literal(v)}`);
    const codigo = oscad.callMain(args);
    if (codigo) throw new Error('O OpenSCAD terminou com código ' + codigo);
    // O motor às vezes erra um pedaço, segue e termina com código 0. Peça faltando pedaço não pode sair.
    const defeito = saida.find((l) => l.startsWith('ERROR'));
    if (defeito) throw new Error(defeito);
    const log = saida.join('\n');
    if (formato === 'stl') {
      const stl = oscad.FS.readFile('/saida.stl');
      self.postMessage({ id, ok: true, stl, log }, [stl.buffer]);
    } else self.postMessage({ id, ok: true, off: oscad.FS.readFile('/saida.off', { encoding: 'utf8' }), log });
  } catch (e) {
    self.postMessage({ id, ok: false, erro: (e && e.message) || String(e), log: saida.join('\n') });
  }
};
