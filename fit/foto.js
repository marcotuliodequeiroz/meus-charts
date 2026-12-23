/* Fit Marco · Foto: reconhece a comida no próprio aparelho. A imagem não sai do telefone. Não mexe na tela.
   Modelo: TinyCLIP ViT-40M/32 (Microsoft, licença MIT), em int8, rodando no motor.wasm. */
(root=>{
'use strict';
const PASTA='ia/',CACHE='fit-foto-1',PESOS=8,TAM=40241152,PARTE=TAM/PESOS,N=512,LADO=224;
const V=typeof document!=='undefined'&&document.currentScript?'?'+(document.currentScript.src.split('?')[1]||''):'';   // mesma versão do index.html

/* ---------- rótulos: o que ele sabe ver ---------- */
let R=null;                       // {n,k[],g[],b,T,nada,misto,ng}
function rotulos(j){
  const n=j.r.length,bin=typeof atob==='function'?atob(j.e):Buffer.from(j.e,'base64').toString('binary'),T=new Float32Array(n*N);
  for(let i=0;i<n;i++){const s=j.r[i][3];for(let d=0;d<N;d++){const v=bin.charCodeAt(i*N+d);T[i*N+d]=(v>127?v-256:v)*s}}
  R={n,k:j.r.map(r=>r[0]),g:j.r.map(r=>r[1]),b:Float32Array.from(j.r,r=>r[2]),T,ng:j.g.length,nada:j.r.map(r=>j.g[r[1]]==='nada'||j.g[r[1]]==='misto'),misto:j.r.map(r=>j.g[r[1]]==='misto'),q:Object.fromEntries(j.r.filter(r=>r[4]).map(r=>[r[0],r[4]])),z:j.z||{}};
  return R;
}

/* ---------- recortes ---------- */
const PESO={1:.5,.6:1,.42:1.5,.31:1.5};
function recortes(w,h,esc){
  const m=Math.min(w,h),o=[];
  for(const[e,n]of esc){
    const k=m*e;let nx=n,ny=n;if(n>1){if(w>h)nx=Math.round(n*w/h);else ny=Math.round(n*h/w)}
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)o.push({x:(w-k)*(nx>1?x/(nx-1):.5),y:(h-k)*(ny>1?y/(ny-1):.5),k,e});
  }
  return o;
}
const F1=[[1,1],[.6,3]],F2=[[.42,3],[.31,5]];

/* ---------- da imagem para as probabilidades ---------- */
/* mem: exemplos corrigidos pela pessoa [{k,e:Float32Array}] */
function notas(E,mem){
  const n=E.length/N,ex=[];                                  // ex: comidas aprendidas que não estão nos rótulos
  const alvo=(mem||[]).map(m=>{let i=R.k.indexOf(m.k);if(i<0){i=ex.indexOf(m.k);if(i<0)i=ex.push(m.k)-1;i+=R.n}return i});
  const t=R.n+ex.length,L=new Float32Array(n*t);
  for(let c=0;c<n;c++){
    const o=c*t;let mx=-1e9;
    for(let l=0;l<R.n;l++){let s=0;const a=c*N,b=l*N;for(let d=0;d<N;d++)s+=E[a+d]*R.T[b+d];s=100*s+R.b[l];L[o+l]=s;if(s>mx)mx=s}
    for(let l=R.n;l<t;l++)L[o+l]=-1e9;
    if(mem&&mem.length){
      const b={};mem.forEach((m,q)=>{let s=0;const a=c*N;for(let d=0;d<N;d++)s+=E[a+d]*m.e[d];const v=APR.a*Math.max(0,s-APR.s);if(v>0&&v>(b[alvo[q]]||0))b[alvo[q]]=v});
      for(const i in b)L[o+ +i]=+i<R.n?L[o+ +i]+b[i]:mx-APR.f+b[i];
    }
  }
  return{L,t,n,ex};
}
const APR={a:80,s:.8,f:3};     // ganho, semelhança mínima e desvantagem de comida que não está nos rótulos
const softmax=(L,o,t)=>{let m=-1e9,s=0;for(let i=0;i<t;i++)if(L[o+i]>m)m=L[o+i];const p=new Float32Array(t);for(let i=0;i<t;i++)s+=p[i]=Math.exp(L[o+i]-m);for(let i=0;i<t;i++)p[i]/=s;return p};

/* 0 = uma comida só; 1 = prato montado */
function montado(E,cs){
  const{L,t}=notas(E.subarray(0,cs.length*N)),v=[];
  cs.forEach((c,i)=>{if(c.e===1){const p=softmax(L,i*t,t);let s=0;for(let l=0;l<R.n;l++)if(R.misto[l])s+=p[l];v.push(s)}});
  const g=v.reduce((a,b)=>a+b,0)/Math.max(1,v.length);return 1/(1+Math.exp(-(g-.05)*25));
}

/* ---------- soma por região ---------- */
const G=24,SG=.42,MINT=.15;
function junta(E,cs,w,h,mem,k){
  const{L,t,ex}=notas(E,mem),m=Math.min(w,h),nx=Math.max(4,Math.round(G*w/m)),ny=Math.max(4,Math.round(G*h/m)),q=nx*ny;
  const we={1:PESO[1]*((1-k)*4+k),.6:PESO[.6]*((1-k)*2+k),.42:PESO[.42]*(k+(1-k)*.3),.31:PESO[.31]*k};
  const H=new Float32Array(q*t),S=new Float32Array(q);
  cs.forEach((c,i)=>{
    const p=softmax(L,i*t,t);let u=0;for(let l=0;l<R.n;l++)if(R.misto[l])p[l]=0;for(let l=0;l<t;l++)u+=p[l];
    if(!(we[c.e]>0)||!u)return;
    for(let y=0;y<ny;y++){
      const dy=((y+.5)*h/ny-c.y-c.k/2)/c.k;if(Math.abs(dy)>.5)continue;
      for(let x=0;x<nx;x++){
        const dx=((x+.5)*w/nx-c.x-c.k/2)/c.k;if(Math.abs(dx)>.5)continue;
        const z=we[c.e]*Math.exp(-(dx*dx+dy*dy)/(2*SG*SG)),o=y*nx+x;S[o]+=z;for(let l=0;l<t;l++)H[o*t+l]+=z*p[l]/u;
      }
    }
  });
  for(let o=0;o<q;o++)if(S[o]>0)for(let l=0;l<t;l++)H[o*t+l]/=S[o];
  return{H,t,nx,ny,q,ex,k};
}
const nome=(M,l)=>l<R.n?R.k[l]:M.ex[l-R.n];
const grupo=(M,l)=>l<R.n?R.g[l]:R.ng+l;
const vazio=l=>l<R.n&&R.nada[l];
/* lista de comidas por nota, sem repetir */
function ordem(M,v,fora,n,min){
  const o=[];for(let l=0;l<M.t;l++)if(!vazio(l)&&v[l]>min)o.push(l);o.sort((a,b)=>v[b]-v[a]);
  const r=[];for(const l of o){const k=nome(M,l);if(k!==fora&&!r.includes(k)){r.push(k);if(r.length>=n)break}}return r;
}
/* {itens:[{k,alts,x,y,nota,area}],talvez:[k]} — x,y de 0 a 1 */
function acha(M,cor){
  const{H,t,nx,ny,q}=M,win=new Int32Array(q),NG=R.ng+t,ds={};
  for(let o=0;o<q;o++){
    const g=new Float32Array(NG);for(let l=0;l<t;l++)g[grupo(M,l)]+=H[o*t+l];
    let b=0;for(let i=1;i<NG;i++)if(g[i]>g[b])b=i;
    let w=-1;for(let l=0;l<t;l++)if(grupo(M,l)===b&&(w<0||H[o*t+l]>H[o*t+w]))w=l;
    win[o]=w;if(vazio(w))continue;const d=ds[w]=ds[w]||{l:w,a:0,pk:0,v:new Float32Array(t),c:[]};
    d.a++;d.c.push(o);if(H[o*t+w]>d.pk)d.pk=H[o*t+w];for(let l=0;l<t;l++)d.v[l]+=H[o*t+l];
  }
  const L=Object.values(ds);for(const d of L){d.ar=d.a/q;d.nota=d.pk*Math.min(1,Math.sqrt(d.ar/.03))}
  L.sort((a,b)=>b.nota-a.nota);
  let mx0=0,my0=0,ms=0;for(const d of L)for(const o of d.c){const z=H[o*t+d.l]*(cor?cor[o]:1);mx0+=z*(o%nx+.5);my0+=z*((o/nx|0)+.5);ms+=z}
  mx0/=ms||1;my0/=ms||1;
  const corte=Math.max(.22,(L.length?L[0].nota:0)*(.5*(1-M.k)+.3*M.k)),itens=[],vistos=new Set();
  for(const d of L){
    const k=nome(M,d.l);if(d.nota<corte&&itens.length||vistos.has(k)||itens.length>=9)continue;vistos.add(k);
    /* o ponto fica onde a certeza é maior e há textura; os recortes puxam para fora do prato, então volta um pouco para o meio */
    let sx=0,sy=0,s=0;for(const o of d.c){const z=Math.pow(H[o*t+d.l]/d.pk,3)*(cor?cor[o]*cor[o]:1)+1e-9;sx+=z*(o%nx+.5);sy+=z*((o/nx|0)+.5);s+=z}
    sx/=s;sy/=s;sx+=(mx0-sx)*.14;sy+=(my0-sy)*.14;
    for(let l=0;l<t;l++)d.v[l]/=d.a;
    /* mesma família, no mesmo lugar e confundida uma com a outra: é uma comida só */
    const j=itens.find(i=>i.gr===grupo(M,d.l)&&Math.hypot((i.x-sx/nx)*nx,(i.y-sy/ny)*ny)<G*.34&&(i.v[d.l]>.3*i.v[i.l]||d.v[i.l]>.3*d.v[d.l]));
    if(j){if(!j.alts.includes(k))j.alts.splice(1,0,k);continue}
    itens.push({k,alts:[...new Set([...(R.z[k]||[]).slice(0,1),...ordem(M,d.v,k,6,.004)])].slice(0,7),x:sx/nx,y:sy/ny,nota:d.nota,area:d.ar,l:d.l,v:d.v,gr:grupo(M,d.l)});
  }
  const mx=new Float32Array(t),on={};for(let o=0;o<q;o++)for(let l=0;l<t;l++)if(H[o*t+l]>mx[l]){mx[l]=H[o*t+l];on[nome(M,l)]=o}
  const perto=new Set(itens.flatMap(i=>[i.k,...i.alts.slice(0,3)]));
  for(const i of itens){delete i.v;delete i.gr;delete i.l}
  return{itens,talvez:ordem(M,mx,null,30,M.k<.5?MINT:.05).filter(k=>!perto.has(k)).slice(0,6).map(k=>({k,x:(on[k]%nx+.5)/nx,y:((on[k]/nx|0)+.5)/ny}))};
}
/* o que pode ser a comida no ponto tocado */
function no(M,x,y){
  const cx=Math.min(M.nx-1,Math.max(0,x*M.nx|0)),cy=Math.min(M.ny-1,Math.max(0,y*M.ny|0)),v=new Float32Array(M.t);let s=0;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const i=cx+a,j=cy+b;if(i<0||j<0||i>=M.nx||j>=M.ny)continue;const z=a||b?.5:1,o=(j*M.nx+i)*M.t;s+=z;for(let l=0;l<M.t;l++)v[l]+=z*M.H[o+l]}
  return ordem(M,v,null,6,0);
}
/* chance de não haver comida no ponto (mesa, talher, prato vazio) */
function vazioEm(M,x,y){const o=(Math.min(M.ny-1,y*M.ny|0)*M.nx+Math.min(M.nx-1,x*M.nx|0))*M.t;let s=0;for(let l=0;l<R.n;l++)if(R.nada[l])s+=M.H[o+l];return s}
/* recorte que melhor representa o ponto: é ele que vira exemplo quando a pessoa corrige */
function melhor(cs,x,y,w,h,k){
  let b=-1,m=1e9;cs.forEach((c,i)=>{const e=k>.5?.31:.6;const d=Math.hypot(c.x+c.k/2-x*w,c.y+c.k/2-y*h)/c.k+Math.abs(c.e-e)*2.5;if(d<m){m=d;b=i}});return b;
}

/* ---------- baixar uma vez e guardar ---------- */
const guarda=async()=>{try{return typeof caches!=='undefined'?await caches.open(CACHE):null}catch(e){return null}};
const memo=[];                     // sem lugar para guardar: vale só enquanto o app está aberto
const peso=i=>PASTA+`olho-${i+1}.bin`;
async function falta(){
  const c=await guarda(),o=[];
  for(let i=0;i<PESOS;i++){if(memo[i])continue;try{if(c&&await c.match(peso(i)))continue}catch(e){}o.push(i)}
  return o;
}
let baixando=null;
/* chama prog(bytes já baixados); se cair no meio, o que já veio fica guardado */
function baixa(prog){
  if(baixando){baixando.prog=prog;return baixando.p}
  const b=baixando={prog};
  b.p=(async()=>{
    const c=await guarda(),f=await falta();let feito=(PESOS-f.length)*PARTE;b.prog(feito);
    for(const i of f)for(let vez=1;;vez++){
      let lido=0;
      try{
        const r=await fetch(peso(i),{cache:'no-store'});if(!r.ok)throw Error('http '+r.status);
        const buf=new Uint8Array(PARTE);
        if(r.body&&r.body.getReader){
          const l=r.body.getReader();
          for(;;){let t;const x=await Promise.race([l.read(),new Promise((_,er)=>{t=setTimeout(()=>er(Error('parou')),25000)})]);clearTimeout(t);if(x.done)break;if(lido+x.value.length>PARTE)throw Error('tamanho');buf.set(x.value,lido);lido+=x.value.length;b.prog(feito+lido)}
        }else{const a=new Uint8Array(await r.arrayBuffer());if(a.length!==PARTE)throw Error('tamanho');buf.set(a);lido=a.length}
        if(lido!==PARTE)throw Error('incompleto');
        try{if(!c)throw 0;await c.put(peso(i),new Response(buf,{headers:{'content-type':'application/octet-stream'}}))}catch(e){memo[i]=buf.buffer}
        feito+=PARTE;b.prog(feito);break;
      }catch(e){b.prog(feito);if(vez>=3)throw e;await new Promise(ok=>setTimeout(ok,800*vez))}
    }
    try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  })().finally(()=>{baixando=null});
  return b.p;
}

/* ---------- motor: um ou dois trabalhadores ---------- */
let W=null;
function motor(){
  if(W)return W;
  const p=W=(async()=>{
    const c=await guarda(),[bin,j]=await Promise.all([fetch(PASTA+'motor.wasm'+V).then(r=>{if(!r.ok)throw Error('motor');return r.arrayBuffer()}),R?null:fetch(PASTA+'rotulos.json'+V).then(r=>{if(!r.ok)throw Error('rótulos');return r.json()})]);
    if(j)rotulos(j);
    const n=(navigator.hardwareConcurrency||2)>3?2:1;
    const ws=await Promise.all(Array.from({length:n},async()=>{
      const ps=[];for(let i=0;i<PESOS;i++){if(memo[i]){ps.push(memo[i].slice(0));continue}const r=c&&await c.match(peso(i));if(!r)throw Error('falta baixar');ps.push(await r.arrayBuffer())}
      const w=new Worker('olho.js'+V);await pede(w,{c:'abre',bin,ps},ps);return w;
    }));
    if(W!==p){ws.forEach(w=>w.terminate());throw Error('fechado')}
    return ws;
  })();
  p.catch(()=>{if(W===p)W=null});return p;
}
/* um pedido por vez em cada trabalhador: a resposta de um toque não se mistura com a do outro */
const pede=(w,o,tr)=>{
  const p=(w.fila||Promise.resolve()).then(()=>new Promise((ok,er)=>{w.onmessage=({data:d})=>d.erro?er(Error(d.erro)):ok(d);w.onerror=e=>{e.preventDefault&&e.preventDefault();er(Error(e.message||'worker'))};w.postMessage(o,tr||[])}));
  w.fila=p.catch(()=>{});return p;
};
let quer=false,presos=0;                       // tela com foto aberta; estudo em andamento
function mata(){const p=W;W=null;if(p)p.then(ws=>ws.forEach(w=>w.terminate())).catch(()=>{})}
function fecha(){quer=false;if(!presos)mata()}

/* ---------- foto ---------- */
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const pinta=(c,f,...a)=>{const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(f,...a);return x};
/* abre a foto (o navegador já respeita a orientação) e deixa pronta: níveis para os recortes e um JPEG para mostrar ou enviar */
async function abre(file){
  const u=URL.createObjectURL(file),im=new Image();
  try{
    await new Promise((ok,er)=>{im.onload=ok;im.onerror=()=>er(Error('imagem'));im.src=u});
    const W0=im.naturalWidth,H0=im.naturalHeight;if(!W0||!H0)throw Error('imagem');
    const cabe=(m)=>{const z=Math.min(1,m/Math.max(W0,H0)),c=tela(Math.max(1,Math.round(W0*z)),Math.max(1,Math.round(H0*z))),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);pinta(c,im,0,0,c.width,c.height);return c};
    const g=cabe(1600),jpg=await new Promise(ok=>g.toBlob(ok,'image/jpeg',.86));
    const z=Math.min(1,1024/Math.max(g.width,g.height)),n=[tela(Math.max(1,Math.round(g.width*z)),Math.max(1,Math.round(g.height*z)))];pinta(n[0],g,0,0,n[0].width,n[0].height);
    while(Math.min(n[n.length-1].width,n[n.length-1].height)>=2*LADO&&n.length<3){const a=n[n.length-1],b=tela(a.width>>1,a.height>>1);pinta(b,a,0,0,b.width,b.height);n.push(b)}
    g.width=g.height=0;
    return{w:n[0].width,h:n[0].height,n,jpg};
  }finally{URL.revokeObjectURL(u)}
}
let borr=null;
function pixels(im,c){
  borr=borr||tela(LADO,LADO);let i=0;while(i+1<im.n.length&&c.k*im.n[i+1].width/im.w>=LADO)i++;
  const z=im.n[i].width/im.w,x=borr.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,LADO,LADO);
  pinta(borr,im.n[i],c.x*z,c.y*z,c.k*z,c.k*z,0,0,LADO,LADO);return x.getImageData(0,0,LADO,LADO).data.buffer;
}
async function ve(im,cs,prog,vivo){
  const ws=await motor(),E=new Float32Array(cs.length*N);let p=0,f=0;
  await Promise.all(ws.map(async w=>{while(p<cs.length){if(vivo&&!vivo())throw Error('cancelado');const i=p++,px=pixels(im,cs[i]),r=await pede(w,{c:'ve',i,px},[px]);E.set(r.e,i*N);f++;if(prog)prog(f/cs.length)}}));
  return E;
}
const cola=(...a)=>{const o=new Float32Array(a.reduce((s,x)=>s+x.length,0));let p=0;for(const x of a){o.set(x,p);p+=x.length}return o};
/* olha a foto: primeiro por cima; se for prato montado, chega mais perto onde tem comida */
async function olha(im,prog,vivo,tem){
  quer=true;  const mem=aprendidos().filter(m=>!tem||tem(m.k));let cs=recortes(im.w,im.h,F1),E=await ve(im,cs,p=>prog(p*.25),vivo);const k=montado(E,cs);
  if(k>.23){
    const c2=recortes(im.w,im.h,[F2[0]]),E2=await ve(im,c2,p=>prog(.25+p*.25),vivo);cs=cs.concat(c2);E=cola(E,E2);
    const M=junta(E,cs,im.w,im.h,mem,k),c3=recortes(im.w,im.h,[F2[1]]).filter(c=>vazioEm(M,(c.x+c.k/2)/im.w,(c.y+c.k/2)/im.h)<.45);
    if(c3.length){const E3=await ve(im,c3,p=>prog(.5+p*.5),vivo);cs=cs.concat(c3);E=cola(E,E3)}
  }
  prog(1);const M=junta(E,cs,im.w,im.h,mem,k);return{...acha(M,relevo(im,M.nx,M.ny)),M,cs,E,k};
}
/* textura e cor por célula: comida tem, prato branco não. Usa o 2º menor dos quatro quartos, para a beirada do prato não contar */
function relevo(im,nx,ny){
  const q=8,c=tela(nx*q,ny*q),d=pinta(c,im.n[0],0,0,c.width,c.height).getImageData(0,0,c.width,c.height).data,o=new Float32Array(nx*ny);
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const v=[];let sa=0;
    for(let k=0;k<4;k++){let s=0,s2=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const p=((y*q+(k>>1)*4+j)*c.width+x*q+(k&1)*4+i)*4,r=d[p],g=d[p+1],b=d[p+2],l=.3*r+.59*g+.11*b,mx=Math.max(r,g,b);s+=l;s2+=l*l;sa+=mx?(mx-Math.min(r,g,b))/mx:0}v.push(Math.sqrt(Math.max(0,s2/16-(s/16)*(s/16))))}
    v.sort((a,b)=>a-b);o[y*nx+x]=.02+Math.min(1,v[1]/9)*.6+Math.min(1,Math.max(0,sa/64-.15)/.35)*.4;
  }
  return o;
}
const centro=(im,x,y,e)=>{const k=Math.min(im.w,im.h)*e;return{k,e,x:Math.min(im.w-k,Math.max(0,x*im.w-k/2)),y:Math.min(im.h-k,Math.max(0,y*im.h-k/2))}};
/* a pessoa tocou num ponto: olha de perto só ali */
async function toca(im,x,y,fora,tem){
  quer=true;const cs=[.42,.31,.2].map(e=>centro(im,x,y,e));
  const E=await ve(im,cs),{L,t,ex}=notas(E,aprendidos().filter(m=>!tem||tem(m.k))),v=new Float32Array(t);cs.forEach((c,i)=>{const p=softmax(L,i*t,t);for(let l=0;l<t;l++)v[l]+=p[l]});
  return{lista:ordem({t,ex},v,null,12,0).filter(k=>!fora.includes(k)).slice(0,6),e:E.slice(N,2*N)};
}
/* depois de salvar: recorta bem em cima de cada comida confirmada e guarda como exemplo. v: [{k,x,y,e?}] */
async function estuda(im,v,k){
  presos++;
  try{const f=v.filter(n=>!n.e);if(f.length){const E=await ve(im,f.map(n=>centro(im,n.x,n.y,k>.23?.31:.6)));f.forEach((n,i)=>{n.e=E.slice(i*N,i*N+N)})}aprende(v)}
  finally{presos--;if(!quer&&!presos)mata()}
}

/* ---------- aprende com as correções ---------- */
/* guarda só 512 números por comida confirmada, nunca a foto. Separado dos registros. */
const CHAVE='fit-marco-foto',MAX=200;let ap=null;
const de64=s=>{const b=atob(s),e=new Float32Array(N);let q=0;for(let i=0;i<N;i++){let v=b.charCodeAt(i);if(v>127)v-=256;e[i]=v;q+=v*v}q=1/Math.sqrt(q||1);for(let i=0;i<N;i++)e[i]*=q;return e};
const em64=e=>{let m=1e-9;for(const v of e)m=Math.max(m,Math.abs(v));let s='';for(const v of e)s+=String.fromCharCode(Math.round(v/m*127)&255);return btoa(s)};
function aprendidos(){
  if(ap)return ap;
  try{const a=JSON.parse(localStorage.getItem(CHAVE)||'[]');ap=Array.isArray(a)?a.filter(x=>x&&x.k&&typeof x.e==='string').map(x=>({k:String(x.k),s:x.e,e:de64(x.e)})):[]}catch(e){ap=[]}
  return ap;
}
const dot=(a,b)=>{let s=0;for(let i=0;i<N;i++)s+=a[i]*b[i];return s};
function aprende(novos){
  const v=novos.map(n=>{const s=em64(n.e);return{k:n.k,s,e:de64(s)}});
  /* sai o exemplo antigo quase igual: ou é repetido, ou era outra coisa e a pessoa corrigiu */
  const a=aprendidos().filter(m=>v.every(n=>dot(m.e,n.e)<(m.k===n.k?.97:.93))).concat(v);
  ap=a.slice(-MAX);try{localStorage.setItem(CHAVE,JSON.stringify(ap.map(m=>({k:m.k,e:m.s}))))}catch(e){}
}
const esquece=()=>{ap=[];try{localStorage.removeItem(CHAVE)}catch(e){}};
const porcao=k=>{const m=String(R&&R.q[k]||'').match(/^(\d+)(\w+)$/);return m?m[2]==='g'?{g:+m[1]}:{n:+m[1],c:m[2]}:null};
root.Foto={baixando:()=>!!baixando,PASTA,CACHE,PESOS,TAM,PARTE,N,LADO,F1,F2,APR,rotulos,recortes,notas,montado,junta,acha,no,vazioEm,melhor,falta,baixa,abre,relevo,olha,toca,estuda,aprendidos,aprende,esquece,porcao,fecha};
})(typeof window!=='undefined'?window:globalThis);
