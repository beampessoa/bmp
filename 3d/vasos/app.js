{
const $=i=>document.getElementById(i),{TEX,SHAPES,RIMS,FIOS,LIFT,LIFTI}=Vaso;
const CORES={terracota:'#b4502f',preto:'#2b2a2d',lilas:'#a97bc0',branco:'#f1ece6',areia:'#cdb596',verde:'#5d7a58',azul:'#7fa6cf',vinho:'#6b2b3c',rosa:'#e6a3b5',cinza:'#8d9096'};
const nova=()=>({shape:'redondo',rim:'abraca',k:100,logo:true,nome:'',nt:16,parte:'pote',vista:'montado',trama:'solto',fio:3,conj:'prato',faixas:false,corte:55,
  topo:{tex:'plissado',s:100,d:TEX.plissado.d,cor:'areia'},  pote:{tex:'losango',s:100,d:TEX.losango.d,cor:'terracota'},prato:{tex:'camurca',s:100,d:TEX.camurca.d,cor:'preto'}});
const num=(v,a,b,x)=>typeof v==='number'&&v>=a&&v<=b?v:x;
// aceita só valores conhecidos do que estava guardado
function limpa(o){const n=nova();if(!o||typeof o!=='object')return n;
  if(Object.hasOwn(SHAPES,o.shape))n.shape=o.shape;if(Object.hasOwn(RIMS,o.rim))n.rim=o.rim;n.k=num(o.k,75,130,100);n.nt=num(o.nt,8,26,16);n.logo=o.logo!==false;n.nome=String(o.nome||'').slice(0,16);
  if(['prato','topo'].includes(o.parte))n.parte=o.parte;if(Object.hasOwn(TRAMAS,o.trama))n.trama=o.trama;if(o.conj==='interno')n.conj='interno';n.fio=num(o.fio,2,4,3);n.faixas=o.faixas===true;n.corte=num(o.corte,25,80,55);
  for(const p of['pote','topo','prato']){const q=o[p]||{};if(Object.hasOwn(TEX,q.tex))n[p]={tex:q.tex,s:num(q.s,50,200,100),d:num(q.d,0,2.6,TEX[q.tex].d),cor:Object.hasOwn(CORES,q.cor)?q.cor:n[p].cor}}
  return acerta(n)}
const TRAMAS={relevo:'Relevo na parede',solto:'Fio redondo, com parede',vazado:'Todo vazado'};
// Só as texturas de FIOS têm fio redondo, e só com o vaso numa textura única
const modo=()=>st.faixas||!FIOS[st.pote.tex]?'relevo':st.trama;
// Combinações que não funcionam na peça: a gota não recebe prato nem vaso interno; o vazado precisa do vaso interno para segurar a terra
function acerta(o){const gota=o.shape==='gota';if(gota){o.conj='prato';if(o.trama==='vazado')o.trama='solto'}
  if(o.trama==='vazado'&&!o.faixas&&FIOS[o.pote.tex])o.conj='interno';if((o.parte==='prato'&&gota)||(o.parte==='topo'&&!o.faixas))o.parte='pote';return o}
let st=nova();

// Logo no canto
$('marca').innerHTML=LOGO.map((l,i)=>`<path fill="${i===LOGO.length-1?'var(--roxo)':'currentColor'}" fill-rule="evenodd" d="${l.map(r=>'M'+r.map(p=>p[0]+' '+-p[1]).join('L')+'Z').join('')}"/>`).join('');

// Cena
const cena=$('cena'),ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));cena.append(ren.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,10,3000),ctl=new THREE.OrbitControls(cam,ren.domElement);
cam.up.set(0,0,1);ctl.enablePan=false;ctl.enableZoom=true;ctl.minDistance=120;ctl.maxDistance=1100;
sc.add(new THREE.HemisphereLight(0xffffff,0x8a7a92,.62));const sol=new THREE.DirectionalLight(0xffffff,.75);cam.add(sol);sol.position.set(-160,190,60);sc.add(cam);
const mat=()=>new THREE.MeshStandardMaterial({roughness:.82,flatShading:true,vertexColors:true});
const obj={pote:new THREE.Mesh(new THREE.BufferGeometry(),mat()),prato:new THREE.Mesh(new THREE.BufferGeometry(),mat())};sc.add(obj.pote,obj.prato);
let pede=0;const desenha=()=>{if(!pede)pede=requestAnimationFrame(()=>{pede=0;ren.render(sc,cam)})};ctl.addEventListener('change',desenha);
const temPrato=()=>st.shape!=='gota',ehInterno=()=>st.conj==='interno';
function camera(){const S=SHAPES[st.shape],k=st.k/100,H=S.H*k,D=S.D*k,sep=st.vista==='separado'&&temPrato(),baixo=st.vista==='logo',w=sep?D*2.25:D*(baixo?.95:1.12),h=baixo?D*.95:H*1.12;obj.prato.visible=temPrato()&&!baixo;
  obj.pote.position.set(sep?-D*.6:0,0,sep||!temPrato()||ehInterno()?0:LIFT);obj.prato.position.set(sep?D*.6:0,0,!sep&&ehInterno()?LIFTI:0);
  const T=Math.tan(15*Math.PI/180),livre=.74,dist=Math.max(h/2/T/livre,w/2/T/cam.aspect/.92)+D/2,al=baixo?-1.35:.36,az=baixo?Math.PI:st.vista==='montado'?(st.nome.trim()?.2:.55):0;
  const z=baixo?0:H*.5;ctl.target.set(0,0,z);cam.position.set(Math.sin(az)*Math.cos(al)*dist,-Math.cos(az)*Math.cos(al)*dist,z+Math.sin(al)*dist);ctl.update();desenha()}
const ro=new ResizeObserver(()=>{const w=cena.clientWidth,h=cena.clientHeight;if(!w||!h)return;cam.aspect=w/h;cam.updateProjectionMatrix();ren.setSize(w,h);camera()});ro.observe(cena);

// Nome: desenha o texto numa tela e devolve placa e letras em mm
function nome(){const t=st.nome.trim();if(!t)return null;const S=SHAPES[st.shape],k=st.k/100,q=8,c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  let a=st.nt*k;const fonte=()=>x.font=`600 ${a*q*1.42}px Fredoka, "Arial Rounded MT Bold", sans-serif`;fonte();let w=x.measureText(t).width/q;const max=S.D*k*1.05;if(w>max){a*=max/w;fonte();w=max}
  const m=5,W=w+2*m,Hh=a*1.75+2;c.width=Math.ceil(W*q);c.height=Math.ceil(Hh*q);fonte();x.textAlign='center';x.textBaseline='middle';x.fillText(t,c.width/2,c.height*.53);
  const im=x.getImageData(0,0,c.width,c.height).data,cz=S.H*k*S.nameZ,r=Math.min(6,Hh/2);
  return(u,z)=>{z-=cz;const dx=Math.max(Math.abs(u)-W/2+r,0),dy=Math.max(Math.abs(z)-Hh/2+r,0),e=Math.hypot(dx,dy)-r;if(e>1)return[0,0];
    const pl=e<0?1:1-e,i=Math.floor((u+W/2)*q),j=Math.floor((Hh/2-z)*q);return[pl,i>=0&&j>=0&&i<c.width&&j<c.height?im[4*(j*c.width+i)+3]/255:0]}}
const desenho=q=>({tex:q.tex,s:TEX[q.tex].s*q.s/100,d:TEX[q.tex].d?q.d:0});
const fundura=()=>Math.max(desenho(st.pote).d,st.faixas?desenho(st.topo).d:0,modo()==='relevo'&&st.nome.trim()?1:0);
const doInterno=()=>({shape:st.shape,k:st.k/100,fio:modo()==='relevo'?0:st.fio,vaz:modo()==='vazado',dmax:fundura()});
function malha(p,final){const k=st.k/100,mo=modo(),no=mo==='relevo'?nome():null,comum={shape:st.shape,rim:st.rim,k,logo:st.logo,final,interno:ehInterno(),fio:mo==='relevo'?0:st.fio};
  if(p==='prato'&&ehInterno())return Vaso.interno({...comum,...doInterno(),N:final?600:360});
  const q=st[p],topo=p==='pote'&&st.faixas?desenho(st.topo):null,f=TEX[q.tex].fino||topo&&TEX[topo.tex].fino;
  return Vaso[p==='pote'&&mo==='vazado'?'vazado':p]({...comum,...desenho(q),fio:p==='pote'?comum.fio:0,topo,corte:st.corte/100,name:p==='pote'?no:null,
    N:Math.round((final?(f?900:800):(f?640:480))*(final?Math.max(k,.85):1)),step:final?.45:(f?.6:.8)})}
let falta=new Set(),tempo=0;
function refaz(...ps){ps.forEach(p=>falta.add(p));clearTimeout(tempo);tempo=setTimeout(()=>{for(const p of falta){if(p==='prato'&&!temPrato())continue;const m=malha(p),g=new THREE.BufferGeometry();
    if(p==='pote'){const a=new THREE.Color(CORES[st.pote.cor]).convertSRGBToLinear(),b=new THREE.Color(CORES[st.topo.cor]).convertSRGBToLinear(),zc=st.corte/100*SHAPES[st.shape].H*st.k/100-.01;
      for(let i=0;i<m.v.length;i+=3){const x=st.faixas&&m.v[i+2]>=zc?b:a;m.c[i]*=x.r;m.c[i+1]*=x.g;m.c[i+2]*=x.b}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));g.setIndex(m.f);obj[p].geometry.dispose();obj[p].geometry=g}
  falta.clear();obj.prato.visible=temPrato()&&st.vista!=='logo';$('espera').hidden=true;desenha()},40)}

// Amostras das texturas, com a luz vindo do alto à esquerda
function amostra(c,id){const T=TEX[id],w=c.width=132,h=c.height=106,x=c.getContext('2d'),im=x.createImageData(w,h),n=24,vis=T.fino?(id==='camurca'?16:15):T.amplo?62:T.s*3.1,mm=vis/w,H=new Float32Array((w+1)*(h+1));
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const z=T.amplo?(h-j)*mm+44-h*mm/2:(h-j)*mm+2*T.s;H[j*(w+1)+i]=T.f(i*mm/T.s,z,T.s,n,T.amplo?z/100:.35+.3*(h-j)/h,100)*T.d}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=H[j*(w+1)+i],gx=(H[j*(w+1)+i+1]-a)/mm,gy=(H[(j+1)*(w+1)+i]-a)/mm,l=(.62+.42*gx*.9+.42*gy*.9)/Math.sqrt(1+gx*gx+gy*gy)+.18*(T.d?a/T.d:1),o=4*(j*w+i),b=Math.max(.16,Math.min(1.12,l));im.data[o]=183*b;im.data[o+1]=140*b;im.data[o+2]=205*b;im.data[o+3]=255}
  x.putImageData(im,0,0)}

// Controles
const peca=()=>{const c=st.conj;acerta(st);st.parte==='prato'?muda('prato'):muda('pote',...(ehInterno()||c!==st.conj?['prato']:[]));if(c!==st.conj)camera()};
const grupo=(id,o,f)=>{$(id).innerHTML=o.map(([v,n])=>`<button type="button" data-v="${v}">${n}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)}};
const marca=(id,v)=>$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
grupo('shape',Object.entries(SHAPES).map(([k,s])=>[k,s.nome]),v=>{st.shape=v;acerta(st);muda('pote','prato');camera()});
grupo('rim',Object.entries(RIMS).map(([k,s])=>[k,s.nome]),v=>{st.rim=v;muda('prato')});
grupo('conj',[['prato','Prato'],['interno','Vaso interno']],v=>{st.conj=v;if(v==='prato'&&modo()==='vazado')st.trama='solto';muda('pote','prato');camera()});
grupo('faixas',[['uma','Uma textura'],['duas','Duas faixas']],v=>{st.faixas=v==='duas';st.parte=st.faixas?'topo':'pote';acerta(st);muda('pote','prato');camera()});
grupo('trama',Object.entries(TRAMAS),v=>{st.trama=v;acerta(st);muda('pote','prato');camera()});
$('fio').oninput=e=>{st.fio=+e.target.value;peca()};$('corte').oninput=e=>{st.corte=+e.target.value;muda('pote')};
grupo('parte',[['pote','Vaso'],['topo','Faixa de cima'],['prato','Prato']],v=>{st.parte=v;muda()});
grupo('vistas',[['montado','Montado'],['separado','Separado'],['logo','Ver a logo']],v=>{st.vista=v;muda();camera()});
$('tex').innerHTML=Object.entries(TEX).map(([k,t])=>`<button type="button" data-v="${k}"><canvas></canvas>${t.nome}</button>`).join('');
$('tex').querySelectorAll('button').forEach(b=>amostra(b.firstChild,b.dataset.v));
$('tex').onclick=e=>{const b=e.target.closest('button');if(!b)return;const q=st[st.parte];q.tex=b.dataset.v;q.s=100;q.d=TEX[q.tex].d;peca()};
$('cor').innerHTML=Object.entries(CORES).map(([k,c])=>`<button type="button" data-v="${k}" aria-label="${k}" style="background:${c}"></button>`).join('');
$('cor').onclick=e=>{const b=e.target.closest('button');if(b){st[st.parte].cor=b.dataset.v;muda(...(st.parte==='prato'?[]:['pote']))}};
$('s').oninput=e=>{st[st.parte].s=+e.target.value;peca()};$('d').oninput=e=>{st[st.parte].d=+e.target.value;peca()};
$('k').oninput=e=>{st.k=+e.target.value;muda('pote','prato')};$('k').onchange=camera;
$('nome').oninput=e=>{st.nome=e.target.value;peca()};$('nome').onchange=()=>{st.vista='montado';muda();camera()};$('nt').oninput=e=>{st.nt=+e.target.value;muda('pote')};
$('logo').onchange=e=>{st.logo=e.target.checked;muda('pote','prato')};
// Combinações prontas. Nome, tamanho e logo ficam como estão.
const PRONTOS={losango:{nome:'Losangos',tex:'losango',cor:'terracota',prato:'preto'},
  mare:{nome:'Maré',tex:'mare',cor:'areia',prato:'vinho'},
  leque:{nome:'Leque vazado',tex:'leque',shape:'conico',trama:'vazado',cor:'verde',prato:'branco'},
  duna:{nome:'Dunas',tex:'duna',conj:'interno',cor:'cinza',prato:'areia'},
  dunaoval:{nome:'Dunas oval',tex:'duna',shape:'oval',conj:'interno',cor:'rosa',prato:'preto'},
  duas:{nome:'Duas faixas',tex:'camurca',shape:'reto',rim:'baixo',faixas:true,cor:'areia',topo:'terracota',prato:'areia'},
  trancado:{nome:'Corações trançados',tex:'trancado',rim:'onda',cor:'lilas',prato:'rosa'},
  faixa:{nome:'Faixas e espinha',tex:'faixa',shape:'reto',rim:'baixo',cor:'azul',prato:'azul'},
  friso:{nome:'Gota torcida',tex:'friso',shape:'gota',cor:'azul',prato:'azul'}};
grupo('pronto',Object.entries(PRONTOS).map(([k,v])=>[k,v.nome]),v=>{const p=PRONTOS[v],{k,logo,nome,nt}=st,q=(tex,cor)=>({tex,s:100,d:TEX[tex].d,cor});
  st=acerta({...nova(),k,logo,nome,nt,shape:p.shape||'redondo',rim:p.rim||'abraca',trama:p.trama||'solto',conj:p.conj||'prato',faixas:!!p.faixas,pote:q(p.tex,p.cor),topo:q('plissado',p.topo||'areia'),prato:q('camurca',p.prato)});muda('pote','prato');camera()});
$('f').onsubmit=e=>e.preventDefault();
const br=(n,c=0)=>n.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c});
function muda(...ps){const q=st[st.parte],S=SHAPES[st.shape],k=st.k/100,T=TEX[q.tex];
  for(const i of['shape','rim','parte','conj','trama'])marca(i,st[i]);marca('faixas',st.faixas?'duas':'uma');marca('vistas',st.vista);marca('tex',q.tex);marca('cor',q.cor);
  $('s').value=q.s;$('vs').textContent=q.s+'%';$('d').value=q.d;$('vd').textContent=br(q.d,1)+' mm';$('d').disabled=$('s').disabled=!T.d;
  $('k').value=st.k;$('vk').textContent=br(S.D*k/10,1)+' cm de largura';if($('nome').value!==st.nome)$('nome').value=st.nome;$('nt').value=st.nt;$('vnt').textContent=br(st.nt*k)+' mm';$('lnt').hidden=!st.nome.trim();$('logo').checked=st.logo;
  $('corDe').textContent=st.parte==='pote'?(st.faixas?'da faixa de baixo':'do vaso'):st.parte==='topo'?'da faixa de cima':ehInterno()?'do vaso interno':'do prato';
  const mo=modo(),it=ehInterno(),segundo=st.parte==='prato',fio=st.parte==='pote'&&mo!=='relevo',b=v=>$('parte').querySelector(`[data-v=${v}]`);
  $('conjunto').hidden=$('bp').hidden=b('prato').hidden=!temPrato();$('fr').hidden=it;$('notaInterno').hidden=!it;$('bp').textContent=it?'Baixar interno':'Baixar prato';
  b('pote').textContent=st.faixas?'Faixa de baixo':'Vaso';b('topo').hidden=!st.faixas;b('prato').textContent=it?'Vaso interno':'Prato';
  $('desenho').hidden=segundo&&it;$('liso').hidden=!(segundo&&it);$('blTrama').hidden=!(st.parte==='pote'&&!st.faixas&&FIOS[q.tex]);$('trama').querySelector('[data-v=vazado]').hidden=st.shape==='gota';
  $('lfio').hidden=!fio;$('ld').hidden=fio;$('fio').value=st.fio;$('vfio').textContent=br(st.fio,1)+' mm';$('notaVazado').hidden=mo!=='vazado';
  $('lcorte').hidden=$('notaFaixas').hidden=!st.faixas;$('corte').value=st.corte;$('vcorte').textContent=$('altura').textContent=br(st.corte/100*S.H*k,1)+' mm';
  $('lnome').hidden=mo!=='relevo';$('semNome').hidden=mo==='relevo';if(mo!=='relevo')$('lnt').hidden=true;
  $('medida').textContent='';for(const l of[`${br(S.D*k/10,1)} × ${S.L?br(2*S.r*k/10,1)+' × ':''}${br(S.H*k/10,1)} cm`,`cerca de ${br((it?Vaso.litrosInterno(doInterno()):Vaso.litros(S,k,mo!=='relevo'?Vaso.fundo(st.fio):fundura()))*1000/10)*10} ml`]){const d=document.createElement('div');d.textContent=l;$('medida').append(d)}
  obj.prato.material.color.set(CORES[st.prato.cor]).convertSRGBToLinear();
  try{localStorage.setItem('vaso',JSON.stringify(st))}catch{}
  if(ps.length)refaz(...ps);desenha()}
ren.outputEncoding=THREE.sRGBEncoding;

// Baixar
async function salvar(p,b){const dois=[$('bv'),$('bp')],txt=b.textContent;dois.forEach(x=>x.disabled=true);b.textContent='Gerando…';$('aviso').textContent='';await new Promise(r=>setTimeout(r,30));
  try{const it=p==='prato'&&ehInterno(),m=malha(p,true),dados=new Blob([Vaso.stl(m,'Printilda Lab')],{type:'model/stl'}),limpo=st.nome.trim().normalize('NFD').replace(/[^\w]+/g,'').toLowerCase();
    const filename=['printilda',p==='pote'?(ehInterno()?'cachepo':'vaso'):it?'interno':'prato',st.shape,!it&&st[p].tex,p==='pote'&&(st.faixas?st.topo.tex:modo()!=='relevo'&&modo()),p==='pote'&&modo()==='relevo'&&limpo].filter(Boolean).join('-')+'.stl';
    b.textContent='Salvando…';await salvarArquivo(filename,dados);$('aviso').textContent=`${filename} pronto (${br(dados.size/1e6)} MB).`}
  catch(e){$('aviso').textContent=e.message||'Não deu para baixar aqui. Tente de novo.'}
  b.textContent=txt;dois.forEach(x=>x.disabled=false)}
$('bv').onclick=e=>salvar('pote',e.currentTarget);$('bp').onclick=e=>salvar('prato',e.currentTarget);

const hot=self.claude?.hot;hot?.snapshot?.(()=>st);
const inicio=d=>{let g=d&&d.shape?d:null;if(!g)try{g=JSON.parse(localStorage.getItem('vaso'))}catch{}st=limpa(g);muda('pote','prato');camera();document.fonts?.load('600 40px Fredoka').then(()=>st.nome&&refaz('pote'))};
hot?.ready?hot.ready(inicio):inicio(hot?.data);
}
