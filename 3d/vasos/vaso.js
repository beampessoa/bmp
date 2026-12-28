// Geometria do vaso e do prato. Tudo em mm. Cada peça sai como uma malha fechada, pronta para fatiar.
// Ângulo t: 0 é a frente (-Y) e cresce para a direita (+X).
(function(root){
const PI=Math.PI, TAU=2*PI, FLOOR=3, WALL=2.4;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, fr=x=>x-Math.floor(x), zz=x=>Math.abs(x-Math.round(x));
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const hash=(i,j,k)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(k,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};

// Formatos: perfil (altura Z, raio R) suavizado por spline cúbica natural.
// barriga: altura até onde o prato acompanha o vaso
const SHAPES={
 redondo:{nome:'Redondo',Z:[0,14,33,49,70,88,97],R:[35,45.5,53,55,52.3,45.8,43.5],barriga:49,furos:1,nameZ:.63},
 conico:{nome:'Cônico',Z:[0,30,65,100],R:[36,43.5,49.5,53],barriga:100,furos:1,nameZ:.6},
 reto:{nome:'Reto',Z:[0,17,38,70,100],R:[37,50,52,50,49],barriga:38,furos:1,nameZ:.6},
 oval:{nome:'Oval',L:32,Z:[0,14,34,58,82],R:[36,46.5,51,49,44],barriga:34,furos:1,nameZ:.6},
 gota:{nome:'Gota',Z:[0,22,52,95,135,165,190],R:[36,48.5,54,44,29.5,25.5,29],barriga:0,furos:0,nameZ:.27}};
// Borda do prato: altura conforme a volta t (0 é a frente)
const RIMS={abraca:{nome:'Abraça na diagonal',f:t=>17+42*Math.pow((1-Math.cos(t))/2,1.25)},baixo:{nome:'Baixo',f:()=>17},onda:{nome:'Borda ondulada',f:t=>19+3.5*Math.cos(8*t)}};
for(const k in SHAPES){const S=SHAPES[k],{Z,R}=S,n=Z.length,a=S.M=Array(n).fill(0),c=Array(n).fill(0),d=Array(n).fill(0);S.H=Z[n-1];S.L=S.L||0;S.r=Math.max(...R);S.D=2*S.r+2*S.L;S.C=TAU*S.r+4*S.L;
  for(let i=1;i<n-1;i++){const h=Z[i]-Z[i-1],g=Z[i+1]-Z[i],b=2*(h+g)-h*c[i-1];c[i]=g/b;d[i]=(6*((R[i+1]-R[i])/g-(R[i]-R[i-1])/h)-h*d[i-1])/b}
  for(let i=n-2;i>0;i--)a[i]=d[i]-c[i]*a[i+1]}
// devolve [raio, inclinação] na altura z
function prof(S,z){const{Z,R,M}=S;let i=0;z=clamp(z,0,S.H);while(i<Z.length-2&&z>Z[i+1])i++;
  const h=Z[i+1]-Z[i],a=(Z[i+1]-z)/h,b=(z-Z[i])/h;
  return[a*R[i]+b*R[i+1]+((a*a*a-a)*M[i]+(b*b*b-b)*M[i+1])*h*h/6,(R[i+1]-R[i])/h+((1-3*a*a)*M[i]+(3*b*b-1)*M[i+1])*h/6]}

// Ponto a uma distância a do eixo, na volta t. No oval, a volta tem dois lados retos de comprimento 2L. Devolve [x, y, direção para fora]
function pos(S,k,t,a){if(!S.L){const s=Math.sin(t),c=-Math.cos(t);return[a*s,a*c,s,c]}
  let u=(t/TAU-Math.floor(t/TAU))*S.C;const L=S.L,q=PI*S.r;if(u<=L)return[u*k,-a,0,-1];u-=L;
  if(u<q){const s=Math.sin(u/S.r),c=-Math.cos(u/S.r);return[L*k+a*s,a*c,s,c]}u-=q;if(u<=2*L)return[(L-u)*k,a,0,1];u-=2*L;
  if(u<q){const s=-Math.sin(u/S.r),c=Math.cos(u/S.r);return[-L*k+a*s,a*c,s,c]}return[(u-q-L)*k,-a,0,-1]}
// Fio de seção redonda: e é a distância na horizontal (em desenhos), w a meia largura, g a inclinação do fio (desenhos por mm)
const fio=(e,w,g,s)=>{e=e/(w*Math.sqrt(1+(g*s)**2));return e<1?Math.sqrt(1-e*e):0};
// Fios curvos que nascem deitados na linha m (0 a 1) e vão ficando em pé: [deslocamento, inclinação]
const curva=(q,m,n,H,a)=>{const u=Math.abs(q-m);return[a*n*(Math.sqrt(u+.003)-.0548),a*n*.5/Math.sqrt(u+.003)/H]};
// Texturas: f(p, z, s, n, q, H) devolve 0 (fundo) a 1 (topo). p anda de 0 a n numa volta; z e s em mm; q é a altura de 0 a 1 e H a altura total.
const heart=(a,b)=>1-Math.sqrt(a*a+(b-.75*Math.sqrt(a))**2);
const TEX={
 losango:{nome:'Losangos',s:11,d:1.8,f(p,z,s){const q=z/(s*1.7);return 1-clamp((Math.min(zz(p+q),zz(p-q))-.1)/.13)}},
 camurca:{nome:'Camurça',s:1.3,d:.5,fino:1,f(p,z,s,n){ // granulado fino e irregular, em duas escalas
   const g=(c,k)=>{const m=Math.round(n*s/c),x=p/n*m,y=z/(c*.75),i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),w=b*b*(3-2*b),H=(i,j)=>hash(((i%m)+m)%m,j,k);
     return(H(i,j)*(1-u)+H(i+1,j)*u)*(1-w)+(H(i,j+1)*(1-u)+H(i+1,j+1)*u)*w};
   return clamp(1.5*(.65*g(s,1)+.35*g(s*2.6,2))-.25)}},
 pelinho:{nome:'Pelinho',s:4,d:.7,fino:1,f(p,z,s,n){ // fiapinhos curtos, penteados em direções que mudam aos poucos
   const cw=s*.42,m=Math.round(n*s/cw),x=p/n*m,y=z/cw,ix=Math.floor(x),iy=Math.floor(y);let best=0;
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const cx=ix+i,cy=iy+j,k=((cx%m)+m)%m;
     const ox=cx+hash(k,cy,1),oy=cy+hash(k,cy,2),g=k/m*TAU;
     const an=1.1*Math.sin(3*g+cy*.09)*Math.cos(cy*.13+2*g)+(hash(k,cy,3)-.5)*1.1,sx=Math.sin(an),sy=Math.cos(an);
     const dx=x-ox,dy=y-oy,u=clamp(dx*sx+dy*sy,-1.15,1.15),ex=dx-u*sx,ey=dy-u*sy,w=.34*(1-.45*(u+1.15)/2.3),e=(ex*ex+ey*ey)/(w*w);
     if(e<1){const h=(.55+.45*hash(k,cy,4))*(1-e);if(h>best)best=h}}
   return best}},
 coracao:{nome:'Corações',s:17,d:1.6,f(p,z,s){let h=0;for(const o of[0,.5]){const v=z/(s*1.3)+o;h=Math.max(h,heart(zz(p+o)/.4,(fr(v)-.42)/.33))}return clamp(h*2.4)}},
 plissado:{nome:'Plissado',s:6,d:1.8,f:p=>Math.pow(1-2*zz(p),1.4)},
 duna:{nome:'Dunas',s:13,d:2.6,f(p,z,s,n){ // dobras deitadas e irregulares; a parte de baixo sobe devagar para não precisar de suporte
   const a=p/n*TAU,v=z/s,w=v+.55*Math.sin(2*a+.5)+.32*Math.sin(3*a+v*.9+2)+.16*Math.sin(5*a-v*1.3),q=fr(w),x=q<.68?q/.68:(1-q)/.32;
   return 1-(1-x*x*(3-2*x))*(.72+.28*Math.sin(2*a+v*.8))}},
 canelado:{nome:'Canelado',s:9,d:1.8,f:p=>1-(2*zz(p))**2},
 onda:{nome:'Ondas',s:11,d:1.8,f:(p,z,s)=>1-(2*zz(p+.42*Math.sin(TAU*z/(s*3))))**2},
 friso:{nome:'Friso torcido',s:13,d:2,f(p,z,s,n,q){const x=zz(p+n*.13*Math.sin(PI*(q-.5))+n*.05*q)*2;return Math.pow(1-clamp((x-.12)/.6),1.5)}},
 fios:{nome:'Fios cruzados',s:9,d:2,f(p,z,s){const a=zz(p+z/(s*2.6)),b=zz(p-z/(s*1.3)),c=(e,w)=>{e=1-(e/w)**2;return e>0?Math.sqrt(e):0};return Math.max(c(a,.24),.6*c(b,.2))}},
 mare:{nome:'Maré',s:9,d:2.2,amplo:1,f(p,z,s,n,q,H){ // fios curvos cruzados que se encontram numa linha ondulada
   const[g,i]=curva(q,.42+.05*Math.sin(3*TAU*p/n),n,H,.17);return Math.max(fio(zz(p+g),.21,i,s),.55*fio(zz(p-g),.17,i,s))}},
 leque:{nome:'Leque',s:14,d:2.2,amplo:1,f(p,z,s,n,q,H){ // fios largos que se abrem de baixo para cima, com raminhos atrás
   const[g,i]=curva(q,.24,n,H,.2),b=2*(p-g*.8);return Math.max(fio(zz(p+g),.15,i,s),.5*fio(zz(b)/2,.075,i*.8,s))}},
 faixa:{nome:'Faixas e espinha',s:15,d:2.2,amplo:1,f(p,z,s,n,q,H){ // faixas diagonais sobre uma espinha de peixe fina
   const e=zz(p-z/(s*1.5)),f=1-sm(.15,.21,e),x=zz(2*p),v=zz(z/(s*.42)+x*1.6);return Math.max(f,.5*(1-sm(.12,.3,v)),.5*(1-sm(.03,.1,Math.abs(x-.5))))}},
 trancado:{nome:'Corações trançados',s:13,d:2.2,amplo:1,f(p,z,s,n,q,H){ // uma fileira de corações no meio da trama
   const m=.5,x=zz(p),h=heart(x/.36,(z-m*H)/(s*.42)+.1);if(h>0)return clamp(h*4);
   const[g,i]=curva(q,m,n,H,.13),t=Math.max(fio(zz(p+g+.5),.17,i,s),.6*fio(zz(p-g+.5),.15,i,s));return t*sm(-.12,-.3,h)}},
 rachado:{nome:'Rachadinho',s:15,d:1.4,f(p,z,s,n){const y=z/s,i=Math.floor(p),j=Math.floor(y);let P=[];
   for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const k=((i+a)%n+n)%n,x=i+a+.15+.7*hash(k,j+b,7),w=j+b+.15+.7*hash(k,j+b,8);P.push([(x-p)**2+(w-y)**2,x,w])}
   P.sort((a,b)=>a[0]-b[0]);const o=P[0];let e=9;for(let k=1;k<9;k++){const q=P[k],l=Math.hypot(q[1]-o[1],q[2]-o[2]);e=Math.min(e,(q[0]-o[0])/(2*l))}
   return sm(.03,.16,e)}},
 espiral:{nome:'Espiral',s:12,d:2,f:(p,z,s)=>1-(2*zz(p+z/(s*3.2)))**2},
 trico:{nome:'Tricô',s:10,d:1.6,f(p,z,s){const x=Math.abs(fr(p)-.5),q=fr(z/(s*.72)-x*1.5);return Math.pow(Math.sin(PI*q),.6)*Math.pow(clamp(Math.sin(TAU*x)),.5)}},
 escama:{nome:'Escamas',s:13,d:1.6,f(p,z,s){const q=z/(s*.55),r0=Math.floor(q);for(let r=r0-1;r<=r0;r++){const x=zz(p+(r&1)/2)/.5,y=(q-r)/2;if(x*x+y*y<1)return .15+.85*Math.sqrt(x*x+y*y)}return .15}},
 colmeia:{nome:'Colmeia',s:12,d:1.6,f(p,z,s){const S=Math.sqrt(3),y=z/s,a=[fr(p)-.5,(fr(y/S)-.5)*S],b=[fr(p-.5)-.5,(fr((y-S/2)/S)-.5)*S],g=a[0]**2+a[1]**2<b[0]**2+b[1]**2?a:b,X=Math.abs(g[0]);
   return 1-clamp((.5-Math.max(X,X/2+Math.abs(g[1])*S/2)-.07)/.11)}},
 bolinha:{nome:'Bolinhas',s:11,d:1.7,f(p,z,s){let h=0;for(const o of[0,.5]){const v=z/(s*1.1)+o,d=((zz(p+o))**2+(zz(v)*1.1)**2)/.0961;if(d<1)h=Math.sqrt(1-d)}return h}},
 facetado:{nome:'Facetado',s:18,d:2.2,f(p,z,s){const q=z/(s*1.5);return zz(p+q)+zz(p-q)}},
 cesto:{nome:'Cesto',s:10,d:1.7,f(p,z,s){const q=z/(s*.8),a=Math.sin(PI*fr(p)),b=Math.sin(PI*fr(q)),o=(Math.floor(p)+Math.floor(q))&1;return o?Math.pow(b,.5)*(.35+.65*a):Math.pow(a,.5)*(.35+.65*b)}},
 liso:{nome:'Liso',s:10,d:0,f:()=>1}};
const count=(s,S)=>Math.max(6,2*Math.round(S.C/s/2)); // sempre par, para fechar a volta

// Malha com vértices compartilhados
// (c guarda um tom por vértice, só para a visualização: fundo do relevo mais escuro)
function Mesh(){const v=[],f=[],c=[];return{v,f,c,
  p(x,y,z,s=1){v.push(x,y,z);c.push(s,s,s);return v.length/3-1},
  q(a,b,c,d){f.push(a,b,c,a,c,d)},
  cap(rings,up){const xy=[],ids=[],hs=[];rings.forEach((r,i)=>{if(i)hs.push(ids.length);for(const a of r){ids.push(a);xy.push(v[3*a],v[3*a+1])}});
    const t=root.earcut(xy,hs);for(let i=0;i<t.length;i+=3){const[a,b,c]=[t[i],t[i+1],t[i+2]],ar=(xy[2*b]-xy[2*a])*(xy[2*c+1]-xy[2*a+1])-(xy[2*c]-xy[2*a])*(xy[2*b+1]-xy[2*a+1]);
      ar>0===up?f.push(ids[a],ids[b],ids[c]):f.push(ids[a],ids[c],ids[b])}},
  ring(pts,z,s){return pts.map(q=>this.p(q[0],q[1],z,s))},
  wall(a,b,out){const n=a.length;for(let i=0;i<n;i++){const j=(i+1)%n;out?this.q(a[i],a[j],b[j],b[i]):this.q(a[i],b[i],b[j],a[j])}}}}
const area=r=>r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-b[0]*a[1]},0);
const circle=(x,y,r,n=36)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*TAU),y+r*Math.sin(i/n*TAU)]);

// Fecha a base com a logo afundada (espelhada em x, para ler certo olhando por baixo) e devolve os anéis que sobram nela
function base(m,outer,extra,k,logo,depth){
  const holes=[...extra];
  if(logo)for(const L of root.LOGO){
    const rs=L.map((r,i)=>{let q=r.map(a=>[-a[0]*k,a[1]*k]);if(area(q)>0!==(i===0))q.reverse();return q});
    const lo=rs.map(r=>m.ring(r,0)),hi=rs.map(r=>m.ring(r,depth,.3));
    lo.forEach((a,i)=>m.wall(a,hi[i],false));m.cap(hi,false);holes.push(lo[0]);lo.slice(1).forEach(h=>m.cap([h],false))}
  m.cap([outer,...holes],false)}

// Fios redondos em duas camadas. FIOS diz, para cada textura, a posição do fio i na altura q: [frente, atrás], em desenhos.
const arco=(q,m,n,a)=>a*n*(Math.sqrt(Math.hypot(q-m,.014))-.1183);
const FIOS={losango:(i,q,z,s)=>[-z/(s*1.7),z/(s*1.7)],fios:(i,q,z,s)=>[-z/(s*2.6),z/(s*1.3)],
 mare:(i,q,z,s,n)=>{const g=arco(q,.42+.05*Math.sin(3*TAU*i/n),n,.14);return[-g,g]},
 leque:(i,q,z,s,n)=>{const g=arco(q,.24,n,.15);return[-g,g]}};
const fundo=fio=>1.625*fio-.3; // distância da superfície até a parede de trás; a camada de trás encosta nela
function trama(m,S,o){const k=o.k,H=S.H*k,s=o.s*k,n=count(o.s,S),r=o.fio/2,L=o.final?12:8,passo=o.final?1:1.8,z1=H-2.5-r;
  for(let c=0;c<2;c++){const rr=c?r*.8:r,dep=c?r*2.45:r*1.03;
    for(let i=0;i<n;i++){
      const pt=z=>{const[R,e]=prof(S,z/k),t=(i+FIOS[o.tex](i,z/H,z,s,n)[c])/n*TAU,a=R*k-dep*Math.sqrt(1+e*e);const P=pos(S,k,t,a);return[P[0],P[1],z,P[2],P[3]]};
      let ant=null;for(let z=2.6;;){const p=pt(z),h=.05,a=pt(Math.max(z-h,0)),b=pt(z+h);let T=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=Math.hypot(...T);T=T.map(x=>x/l);
        let N=[p[3],p[4],0];const d=N[0]*T[0]+N[1]*T[1];N=N.map((x,j)=>x-d*T[j]);const w=Math.hypot(...N);N=N.map(x=>x/w);
        const B=[T[1]*N[2]-T[2]*N[1],T[2]*N[0]-T[0]*N[2],T[0]*N[1]-T[1]*N[0]],an=[];
        for(let j=0;j<L;j++){const u=j/L*TAU,x=rr*Math.cos(u),y=rr*Math.sin(u);an.push(m.p(p[0]+x*N[0]+y*B[0],p[1]+x*N[1]+y*B[1],p[2]+x*N[2]+y*B[2],c?.72:.86+.14*Math.cos(u)))}
        const mei=(q,cima)=>{const o=m.p(p[0],p[1],p[2],.7);for(let j=0;j<L;j++){const e=(j+1)%L;cima?m.f.push(o,q[j],q[e]):m.f.push(o,q[e],q[j])}};
        if(ant)m.wall(ant,an,true);else mei(an,false);ant=an;if(z>=z1){mei(an,true);break}
        z=Math.min(z1,z+passo*T[2])}}}}

// o: {k, tex, s, d, logo, name(u,z)->[placa 0..1, letra 0..1] ou null, step}
function disp(o,S,yTop,yBase){if(o.fio){const A=fundo(o.fio);return{A,at:(t,z,top)=>-A*Math.min(clamp((z-3.5)/1.5),clamp((top-z-2)/(A*1.15)))}}
  const cam=q=>{const T=TEX[q.tex],n=count(q.s,S),fino=T.fino;return{d:q.d,b:fino?.6:yBase,c:fino?.5:yTop,f:(t,z)=>T.f(t/TAU*n,z,q.s*o.k,n,z/(S.H*o.k),S.H*o.k)}};
  const e=cam(o),u=o.topo?cam(o.topo):null,zc=o.corte*S.H*o.k,A=Math.max(e.d,u?u.d:0,o.name?1:0);
  return{A,at(t,z,top){let h;const y=top-z;
    if(u&&z>=zc)h=-u.d*(1-u.f(t,z))*sm(0,.8,z-zc)*sm(u.c,u.c+1.5,y);
    else h=-e.d*(1-e.f(t,z))*sm(e.b,e.b+1.5,z)*(u?clamp((zc-z)/(1.2*e.d+.01)):sm(e.c,e.c+1.5,y));
    if(o.name){const[pl,le]=o.name((t>PI?t-TAU:t)*S.C/TAU*o.k,z);h=h*(1-pl)-A*pl*(1-le)}return h}}}

// Aproxima do centro os furos (ou pinos) que passariam da parede de dentro, de raio ri no piso
const dentro=(l,k,rd,ri)=>{const f=Math.min(k,(ri-rd-1.2)/Math.max(...l.map(q=>Math.hypot(...q))));return l.map(q=>circle(q[0]*f,q[1]*f,rd))};
const FUROS=[[0,25],[-13,20.5],[13,20.5],[0,-25],[-13,-20.5],[13,-20.5]];
// Quatro pinos no fundo do cachepô, para o vaso interno não ficar na água
const pinos=(m,o,ri)=>!o.interno?[]:dentro([[17,17],[-17,17],[-17,-17],[17,-17]],o.k,3.5,ri).map(c=>{const a=m.ring(c,FLOOR),b=m.ring(c,FLOOR+3);m.wall(a,b,true);m.cap([b],true);return a});
function pote(o){const S=SHAPES[o.shape],m=Mesh(),k=o.k,H=S.H*k,D=disp(o,S,4,2.5);
  const N=o.N,W=WALL+D.A,rho=Math.min(W/2,2.4),J=Math.ceil((H-rho)/o.step),rows=[],rad=z=>prof(S,z/k)[0]*k;
  const add=g=>{const r=[];for(let i=0;i<N;i++){const t=i/N*TAU,[a,z,h=0]=g(t),P=pos(S,k,t,a);r.push(m.p(P[0],P[1],z,1+.55*h/(D.A||1)))}rows.push(r)};
  for(let j=0;j<=J;j++){const z=(H-rho)*j/J,r=rad(z);add(t=>{const h=j?D.at(t,z,H-rho):0;return[r+h,z,h]})}
  const r1=rad(H-rho);for(let j=1;j<8;j++){const a=PI*j/8,c=Math.cos(a);add(()=>[r1-W/2+(W/2-rho)*Math.sign(Math.round(c*9))+rho*c,H-rho+rho*Math.sin(a)])}
  for(let j=0;j<=32;j++){const z=H-rho+(FLOOR-H+rho)*j/32;add(()=>[rad(z)-W,z])}
  for(let j=1;j<rows.length;j++)m.wall(rows[j-1],rows[j],true);
  // seis furos de drenagem, em cima e embaixo da logo
  const rd=clamp(3*k,2.5,4),ri=rad(FLOOR)-W,c=S.furos&&!o.interno?dentro(FUROS,k,rd,ri):[];
  const lo=c.map(q=>m.ring(q,0)),hi=c.map(q=>m.ring(q,FLOOR));lo.forEach((a,i)=>m.wall(a,hi[i],false));
  const pe=pinos(m,o,ri);base(m,rows[0],lo,k,o.logo,.6);m.cap([rows[rows.length-1],...hi,...pe],true);if(o.fio)trama(m,S,o);return m}

// Cachepô vazado: fundo com aba baixa, anel na boca e só os fios no meio
function vazado(o){const S=SHAPES[o.shape],m=Mesh(),k=o.k,H=S.H*k,N=o.N,W=fundo(o.fio)+.8,rad=z=>prof(S,z/k)[0]*k;
  const roda=(perfil,fecha)=>{const rows=perfil.map(([a,z])=>{const r=[];for(let i=0;i<N;i++){const P=pos(S,k,i/N*TAU,a);r.push(m.p(P[0],P[1],z))}return r});
    for(let j=1;j<rows.length;j++)m.wall(rows[j-1],rows[j],true);if(fecha)m.wall(rows[rows.length-1],rows[0],true);return rows};
  const canto=(z,q)=>[[rad(z-q),z-q],[rad(z)-q*.3,z-q*.3],[rad(z)-q,z],[rad(z)-W+q,z],[rad(z)-W+q*.3,z-q*.3],[rad(z)-W,z-q]];
  const rows=roda([[rad(0),0],[rad(2),2],...canto(5,1),[rad(FLOOR)-W,FLOOR]]);
  const ri=rad(FLOOR)-W,c=S.furos&&!o.interno?dentro(FUROS,k,clamp(3*k,2.5,4),ri):[],lo=c.map(q=>m.ring(q,0)),hi=c.map(q=>m.ring(q,FLOOR));lo.forEach((a,i)=>m.wall(a,hi[i],false));
  const pe=pinos(m,o,ri);base(m,rows[0],lo,k,o.logo,.6);m.cap([rows[rows.length-1],...hi,...pe],true);
  roda([[rad(H-6),H-6],[rad(H-3),H-3],...canto(H,1.6),[rad(H-6)-W,H-6]],true);trama(m,S,o);return m}

// Vaso interno: copo liso que entra pela boca do cachepô, com uma canaleta atrás para regar por baixo
function copo(o){const S=SHAPES[o.shape],k=o.k,H=S.H*k,N=o.N,z0=FLOOR+3,W=o.vaz?fundo(o.fio)+.8:WALL+(o.fio?fundo(o.fio):o.dmax),h=H-z0-1.5;
  // onde a parede inclina, os fios vazados entram mais para dentro
  const cav=z=>{const[R,e]=prof(S,z/k);return R*k-W-1-(o.vaz?fundo(o.fio)*(Math.sqrt(1+e*e)-1):0)};let min=1e9;const raio=[];for(let j=60;j>=0;j--){min=Math.min(min,cav(z0+h*j/60));raio[j]=min}
  const rl=z=>{const q=clamp(z/h)*60,i=Math.min(59,Math.floor(q));return raio[i]+(raio[i+1]-raio[i])*(q-i)};
  return{h,rl}}
function litrosInterno(o){const{h,rl}=copo(o),L=SHAPES[o.shape].L*o.k;let s=0;for(let z=2.4;z<h-10*o.k;z++){const a=rl(z)-2;s+=PI*a*a+4*L*a}return s/1e6}
function interno(o){const S=SHAPES[o.shape],m=Mesh(),k=o.k,N=o.N,rows=[],{h,rl}=copo(o);
  const can=t=>{const u=Math.abs(t-PI)*S.C/TAU/22;return u<1?12*k*(.5+.5*Math.cos(PI*u)):0};
  const add=(f,z)=>{const r=[];for(let i=0;i<N;i++){const t=i/N*TAU,P=pos(S,k,t,f-can(t));r.push(m.p(P[0],P[1],z))}rows.push(r)};
  for(let j=0;j<=40;j++){const z=(h-1)*j/40;add(rl(z),z)}for(let j=1;j<8;j++){const a=PI*j/8;add(rl(h)-1+Math.cos(a),h-1+Math.sin(a))}
  for(let j=0;j<=40;j++){const z=h-1+(2.4-h+1)*j/40;add(rl(z)-2,z)}
  for(let j=1;j<rows.length;j++)m.wall(rows[j-1],rows[j],true);
  const c=dentro([[0,-19],[-12,-15],[12,-15],[-17,13],[17,13]],k,clamp(2.6*k,2.2,3.5),rl(2.4)-2),lo=c.map(q=>m.ring(q,0)),hi=c.map(q=>m.ring(q,2.4));lo.forEach((a,i)=>m.wall(a,hi[i],false));
  base(m,rows[0],lo,k*.86,o.logo,.6);m.cap([rows[rows.length-1],...hi],true);return m}

const PIN=3,PF=2.6,LIFT=PIN+PF,GAP=1;
function prato(o){const S=SHAPES[o.shape],B=S.barriga,m=Mesh(),k=o.k,D=disp(o,S,2.5,2),N=o.N,rows=[],rimZ=t=>k*RIMS[o.rim].f(t);
  // interior acompanha o vaso até a barriga e sobe reto, para o vaso entrar por cima
  const cav=z=>{const q=(z-LIFT)/k;if(q>=B)return prof(S,B)[0]*k+GAP;const[r,s]=prof(S,Math.max(q,0));return r*k+GAP*Math.sqrt(1+s*s)+(q<0?q*k*s:0)};
  const W=2.2,wl=z=>{const s=prof(S,clamp((z-LIFT)/k,0,B))[1];return W*Math.sqrt(1+s*s)+D.A},rho=(W+D.A)/2;
  const add=g=>{const r=[];for(let i=0;i<N;i++){const t=i/N*TAU,[a,z,h=0]=g(t,rimZ(t)-rho),P=pos(S,k,t,a);r.push(m.p(P[0],P[1],z,1+.55*h/(D.A||1)))}rows.push(r)};
  const J=Math.ceil((k*(o.rim==='abraca'?59:23)-rho)/o.step);
  for(let j=0;j<=J;j++)add((t,top)=>{const z=top*j/J,h=j?D.at(t,z,top):0;return[cav(z)+wl(z)+h,z,h]});
  for(let j=1;j<8;j++){const a=PI*j/8;add((t,top)=>{const w=wl(top)/2;return[cav(top)+w+w*Math.cos(a),top+rho*Math.sin(a)]})}
  for(let j=0;j<=20;j++)add((t,top)=>{const z=top+(PF-top)*j/20;return[cav(z),z]});
  for(let j=1;j<rows.length;j++)m.wall(rows[j-1],rows[j],true);
  const c=[[20,20],[-20,20],[-20,-20],[20,-20]].map(q=>circle(q[0]*k,q[1]*k,3.5)),lo=c.map(q=>m.ring(q,PF)),hi=c.map(q=>m.ring(q,LIFT));
  lo.forEach((a,i)=>{m.wall(a,hi[i],true);m.cap([hi[i]],true)});
  base(m,rows[0],[],k,o.logo,.6);m.cap([rows[rows.length-1],...lo],true);return m}

function stl(m,titulo){const n=m.f.length/3,b=new ArrayBuffer(84+50*n),d=new DataView(b),v=m.v;
  for(let i=0;i<Math.min(79,titulo.length);i++)d.setUint8(i,titulo.charCodeAt(i)&127);d.setUint32(80,n,true);
  for(let i=0,o=84;i<n;i++,o+=50){const a=3*m.f[3*i],b=3*m.f[3*i+1],c=3*m.f[3*i+2],ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],wx=v[c]-v[a],wy=v[c+1]-v[a+1],wz=v[c+2]-v[a+2];
    let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;const l=Math.hypot(x,y,z)||1;let q=o;for(const e of[x/l,y/l,z/l,v[a],v[a+1],v[a+2],v[b],v[b+1],v[b+2],v[c],v[c+1],v[c+2]]){d.setFloat32(q,e,true);q+=4}}
  return new Uint8Array(b)}
root.Vaso={TEX,FIOS,fundo,vazado,interno,litrosInterno,LIFTI:FLOOR+3,SHAPES,RIMS,pote,prato,stl,LIFT,litros(S,k,d){let s=0;for(let z=FLOOR;z<(S.H-10)*k;z++){const a=Math.max(0,prof(S,z/k)[0]*k-WALL-d);s+=PI*a*a+4*S.L*k*a};return s/1e6}};
})(globalThis);
