/* Fit Marco · Dieta: lê o que foi escrito ou falado, procura o alimento e calcula. Não mexe na tela. */
(root=>{
'use strict';
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{const m=String(v??'').replace(/\s/g,'').match(/-?\d+(?:[.,]\d+)?/);if(!m)return null;const n=parseFloat(m[0].replace(',','.'));return isFinite(n)?n:null};

/* ---------- palavras ---------- */
const LIGA=new Set('de do da dos das d ao aos a o os as em no na nos nas'.split(' '));
const GENERICO=new Set('cozido grelhado assado frito refogado cru natural integral light zero fresco caseiro temperado simples puro branco normal comum tradicional quente gelado inteiro medio pequeno grande desnatado sem com gordura pele sal file pedaco'.split(' '));
function stem(w){
  if(w.length<4||/ss$/.test(w)||w==='tres'||w==='mais')return w;
  if(/(oes|aes|aos)$/.test(w))return w.slice(0,-3)+'ao';
  if(/ais$/.test(w))return w.slice(0,-3)+'al';
  if(/eis$/.test(w)&&w.length>5)return w.slice(0,-3)+'el';
  if(/ns$/.test(w))return w.slice(0,-2)+'m';
  if(/[rz]es$/.test(w))return w.slice(0,-2);
  return /s$/.test(w)?w.slice(0,-1):w;
}
const genero=w=>w.length>4?w.replace(/a$/,'o'):w;           // assada = assado
const YOPRO=s=>s.replace(/\byopro\b([a-z \-]*?)\b(15|25) ?g(?:r|rs|rama|ramas)?\b(?: de proteinas?)?/g,'yopro$1 p$2');
const words=s=>YOPRO(fold(s)).replace(/[^a-z0-9%]+/g,' ').trim().split(' ').filter(Boolean);
const toks=s=>words(s).filter(w=>!LIGA.has(w)&&!w.includes('%')).map(w=>genero(stem(w)));
const key=s=>toks(s).join(' ');

/* ---------- base ---------- */
const F=[],BY={},AL={};
const nn=v=>v===''||v==null?null:+v;
function food(k,n,al,b,s,me,fl){
  const f={k,n,b,s,me:{},c:/c/.test(fl||''),l:/l/.test(fl||''),df:null};
  for(const x of String(me||'').split(' ')){const m=x.match(/^(!?)([a-z]{2})([\d.]+)$/);if(m){f.me[m[2]]=+m[3];if(m[1])f.df=m[2]}}
  const nome=n.replace(/[(),]/g,' '),a=String(al||'').split(',').filter(Boolean);
  f.t=[...new Set(toks(nome))];f.L=[f.t,...a.map(toks)];f.keys=[...new Set([key(nome),...a.map(key)])];
  return f;
}
function load(txt){
  F.length=0;MEMO.clear();for(const o of [BY,AL])for(const k in o)delete o[k];
  for(const l of String(txt||'').split('\n')){
    const c=l.split('|');if(c.length<13)continue;
    const f=food(c[0],c[1],c[2],c.slice(3,10).map(nn),c[10],c[11],c[12]);
    F.push(f);BY[f.k]=f;for(const k of f.keys)if(!AL[k])AL[k]=f;
  }
  return F.length;
}

/* ---------- busca ---------- */
function lev(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  let p=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){const q=[i];let lo=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));lo=Math.min(lo,q[j])}if(lo>max)return max+1;p=q}
  return p[b.length];
}
function like(q,t){
  if(q===t)return 1;
  if(q.length>=4&&t.startsWith(q)||t.length>=5&&q.startsWith(t))return .9;
  if(q.length>=5&&t.length>=4){const m=q.length>=8?2:1;if(lev(q,t,m)<=m)return .8}
  return 0;
}
function score(q,f){
  let best=0;
  f.L.forEach((L,n)=>{                       // o nome e cada apelido, um por vez
    let s=0,w=0,head=0,pos=0;const used=new Set();
    q.forEach((x,i)=>{
      const p=GENERICO.has(x)?(i?.4:1):(i?1:1.5);let b=0,at=-1;
      L.forEach((t,j)=>{const m=like(x,t);if(m>b){b=m;at=j}});
      if(at>=0)used.add(at);if(!i){head=b;pos=at}s+=p*b;w+=p;
    });
    if(!w||!s)return;
    let r=s/w;if(head<.75)r*=.6;else if(pos>0)r*=q.length>1?.8:.7;
    const sobra=L.length-used.size;r-=n?Math.min(.3,.1*sobra):Math.min(.12,.02*sobra);
    if(r>best)best=r;
  });
  if(!best)return 0;
  if(f.t.some(t=>t==='cru'||t==='seco')&&!q.some(t=>t==='cru'||t==='seco'))best-=.12;
  return best+(f.c?.04:0)+(f.meu?.06:0);
}
/* meus: alimentos que a pessoa já usou (colados, rótulos, marcas da internet) */
function search(txt,meus=[],n=6){
  const k=key(txt),q=toks(txt);if(!q.length)return[];
  const out=[],has=new Set(),add=(f,s)=>{if(!has.has(f.k)){has.add(f.k);out.push({f,s})}};
  for(const f of meus)if(f.keys.includes(k))add(f,1.2);
  if(AL[k])add(AL[k],1.1);
  const j=q.join(' ');if(!MEMO.has(j)){if(MEMO.size>300)MEMO.clear();MEMO.set(j,F.map(f=>({f,s:score(q,f)})).filter(x=>x.s>.3))}
  const r=[...meus.map(f=>({f,s:score(q,f)})).filter(x=>x.s>.3),...MEMO.get(j)];
  r.sort((a,b)=>b.s-a.s||a.f.n.length-b.f.n.length);for(const x of r){if(out.length>=n)break;add(x.f,x.s)}
  return out;
}
const OK=.74,MEMO=new Map();

/* ---------- números e medidas ---------- */
const NU={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,duzentas:200,trezentos:300,trezentas:300,quatrocentos:400,quatrocentas:400,quinhentos:500,quinhentas:500,seiscentos:600,seiscentas:600,setecentos:700,oitocentos:800,novecentos:900,mil:1000};
/* código: [expressão, singular, plural, gramas quando o alimento não tem a medida] */
const ME=[
 ['cs',/^(?:colher(?:es)?|col) (?:de |da )?sopa\b/,'colher de sopa','colheres de sopa',15],
 ['cb',/^(?:colher(?:es)?|col) (?:de |da )?sobremesa\b/,'colher de sobremesa','colheres de sobremesa',10],
 ['cc',/^(?:colher(?:es)?|col) (?:de |da )?cha\b/,'colher de chá','colheres de chá',5,'cha'],
 ['cc',/^colherzinhas?\b/,'colher de chá','colheres de chá',5],
 ['cf',/^(?:colher(?:es)?|col) (?:de |da )?cafe\b/,'colher de café','colheres de café',2,'cafe'],
 ['sv',/^(?:colher(?:es)?|col) (?:de |da )?(?:servir|arroz)\b/,'colher de servir','colheres de servir',45,'arroz'],
 ['cs',/^(?:colher(?:es)?|colheradas?)\b/,'colher de sopa','colheres de sopa',15],
 ['co',/^conchas?\b/,'concha','conchas',120],
 ['es',/^escumadeiras?\b/,'escumadeira','escumadeiras',80],
 ['pg',/^pegador(?:es)?\b/,'pegador','pegadores',110],
 ['cm',/^copos? americanos?\b/,'copo americano','copos americanos',150],
 ['cg',/^(?:copos? grandes?|copao)\b/,'copo grande','copos grandes',300],
 ['cr',/^copos? de requeijao\b/,'copo de requeijão','copos de requeijão',250,'requeijao'],
 ['pt',/^(?:copinhos?|potinhos?|potes?)\b/,'pote','potes',170],
 ['cp',/^copos?\b/,'copo','copos',240],
 ['xc',/^(?:xicaras?|xic) (?:de )?cafe\b/,'xícara de café','xícaras de café',50,'cafe'],
 ['xi',/^(?:xicaras?|xic) (?:de )?cha\b/,'xícara','xícaras',200,'cha'],
 ['xc',/^xicrinhas?\b|^xicarazinhas?\b/,'xícara de café','xícaras de café',50],
 ['xi',/^(?:xicaras?|xic)\b/,'xícara','xícaras',200],
 ['ca',/^canecas?\b/,'caneca','canecas',300],
 ['ta',/^tacas?\b/,'taça','taças',150],
 ['fa',/^fatias?\b|^fatiazinhas?\b/,'fatia','fatias',30],
 ['ro',/^rodelas?\b/,'rodela','rodelas',10],
 ['pe',/^(?:pedacos?|pedacinhos?|postas?|quadradinhos?|quadrados?|cubos?)\b/,'pedaço','pedaços',50],
 ['fi',/^files?\b/,'filé','filés',100],
 ['bi',/^bifes?\b/,'bife','bifes',100],
 ['un',/^(?:unidades?|unid|und|un)\b/,'unidade','unidades',50],
 ['la',/^(?:latas?|latinhas?)\b/,'lata','latas',350],
 ['ln',/^long ?necks?\b/,'long neck','long necks',355],
 ['gf',/^(?:garrafas?|garrafinhas?)\b/,'garrafa','garrafas',500],
 ['cx',/^(?:caixas?|caixinhas?)\b/,'caixinha','caixinhas',200],
 ['do',/^(?:scoops?|scoop|escupes?|doses?|dosador(?:es)?|medidor(?:es)?|medidas?|shots?)\b/,'dose','doses',30],
 ['pf',/^pratos? fundos?\b/,'prato fundo','pratos fundos',300],
 ['ps',/^pratos? (?:de )?sobremesa\b|^pires\b/,'prato de sobremesa','pratos de sobremesa',100],
 ['pr',/^(?:pratos? rasos?|pratos?)\b/,'prato','pratos',200],
 ['ti',/^(?:tigelas?|bowls?|cumbucas?)\b/,'tigela','tigelas',300],
 ['bo',/^bolas?\b/,'bola','bolas',60],
 ['po',/^(?:porcao|porcoes)\b/,'porção','porções',100],
 ['pu',/^(?:punhados?|mao cheia)\b/,'punhado','punhados',30],
 ['ba',/^(?:barras?|barrinhas?)\b/,'barra','barras',30],
 ['pc',/^(?:pacotes?|pacotinhos?)\b/,'pacote','pacotes',50],
 ['sa',/^saches?\b/,'sachê','sachês',5],
 ['go',/^gomos?\b/,'gomo','gomos',15],
 ['et',/^(?:espetos?|espetinhos?)\b/,'espeto','espetos',90],
 ['de',/^dentes?\b/,'dente','dentes',4],
 ['fo',/^folhas?\b/,'folha','folhas',10],
 ['ra',/^ramos?\b/,'ramo','ramos',5],
 ['ch',/^cachos?\b/,'cacho','cachos',100],
 ['gt',/^gotas?\b/,'gota','gotas',.05]
];
const MI={me:['me',null,'metade','metades',50]};for(const m of ME)if(!MI[m[0]])MI[m[0]]=m;   // metade: medida padrão de abacate e mamão
const PESO=/^(kg|quilos?|kilos?|gramas?|grs?|g|ml|mililitros?|litros?|l)\b/;
const pesoF=w=>/^(kg|quil|kil)/.test(w)?['g',1000]:/^(ml|mili)/.test(w)?['ml',1]:/^l/.test(w)?['ml',1000]:['g',1];
/* gramas de 1 medida de um alimento */
function grams(f,c,size){
  const m=f.me,h=(...a)=>{for(const x of a)if(m[x])return m[x];return null};let g;
  if(c==='un'){if(size==='p'&&m.up)return m.up;if(size==='g'&&m.ug)return m.ug;g=h('un','fi','bi','ba','po','fa','pe')??50}
  else if(c==='fa')g=h('fa','pe')??30;
  else if(c==='pe')g=h('pe','fa','un')??50;
  else if(c==='fi')g=h('fi','bi','po','un')??100;
  else if(c==='bi')g=h('bi','fi','po','un')??100;
  else if(c==='cc')g=h('cc')??(m.cs?m.cs/4:5);
  else if(c==='cb')g=h('cb')??(m.cs?m.cs/2:10);
  else if(c==='cf')g=h('cf')??(m.cs?m.cs/8:2);
  else if(c==='sv')g=h('sv')??(m.cs?m.cs*1.8:45);
  else if(c==='pt')g=h('pt','un','po')??170;
  else if(c==='la')g=h('la')??(f.l?350:h('un','po')??170);
  else if(c==='cx')g=h('cx')??(f.l?200:h('un','po')??200);
  else if(c==='ba'||c==='pc'||c==='do'||c==='po'||c==='sa')g=h(c,'un','po')??MI[c][4];
  else g=h(c)??MI[c][4]*(!f.l&&/^(cp|cm|cg|cr|xi|ca)$/.test(c)?.65:1);   // sólido ocupa menos que líquido
  return g*(size==='p'?.7:size==='g'?1.35:size==='r'?.6:1);
}
const defaultM=f=>f.df||(f.l?'cp':f.me.un?'un':Object.keys(f.me)[0]||null);

/* ---------- leitura do texto ---------- */
const PERIODO=[[0,/^(?:n?o? ?cafe da manha|de manha|pela manha|na manha|manha)\b/],[1,/^(?:n?o? ?almoco|a tarde|de tarde|na tarde|lanche da tarde|cafe da tarde|tarde)\b/],[2,/^(?:n?o? ?jantar|n?a? ?janta|a noite|de noite|na noite|ceia|noite)\b/]];
const FALA=/\b(?:eu|comi|comer|tomei|bebi|almocei|jantei|lanchei|usei|coloquei|botei|hoje|ontem|agora|foi|foram|tambem|depois|entao|acho que|mais ou menos|cerca de|aproximadamente|uns|umas|so|apenas|meu|minha|meus|minhas|um pouco de|pouco de|bastante|bem)\b/g;
/* cada letra vira uma só, para as posições baterem com o texto original */
const plano=s=>[...String(s).normalize('NFC')].map(c=>{const f=fold(c);return f.length===1?f:c.length===1?(/\s/.test(c)?' ':f[0]||' '):' '}).join('');

function lerNumero(s){            // lê um número no começo de s: {v,len}
  let m=s.match(/^(\d+) ?(?:e )?(\d)\/(\d)(?![\d])/);if(m&&+m[3])return{v:+m[1]+ +m[2]/+m[3],len:m[0].length};
  m=s.match(/^(\d)\/(\d)(?!\d)/);if(m&&+m[2])return{v:+m[1]/+m[2],len:m[0].length};
  m=s.match(/^(\d+(?:[.,]\d+)?)(?![\d%])(?: ?x\b)?/);
  if(m){let v=+m[1].replace(',','.'),len=m[0].length;const e=s.slice(len).match(/^ e mei[ao]\b/);if(e){v+=.5;len+=e[0].length}return{v,len}}
  m=s.match(/^(meia duzia|uma duzia|duzia)\b/);if(m)return{v:m[1]==='meia duzia'?6:12,len:m[0].length};
  m=s.match(/^mei[ao]\b/);if(m)return{v:.5,len:m[0].length};
  m=s.match(/^metade(?: d[eoa](?: (?:um[a]?|1))?)?\b/);if(m)return{v:.5,len:m[0].length};
  let v=0,len=0,ok=false;
  for(;;){const r=s.slice(len).match(ok?/^ (?:e )?([a-z]+)\b/:/^([a-z]+)\b/);if(!r)break;
    if(ok&&/^mei[ao]$/.test(r[1])&&/ e /.test(r[0])){v+=.5;len+=r[0].length;break}
    const n=NU[r[1]];if(n==null)break;
    if(ok&&!(n<v&&v%100===0&&n<100||v>=20&&v%10===0&&n<10&&v<100||v>100&&v%10===0&&v%100>=20&&n<10||n===1000&&v<10))break;
    v=n===1000&&ok?v*1000:v+n;len+=r[0].length;ok=true}
  return ok?{v,len}:null;
}
function lerMedida(s){
  const p=s.match(PESO);if(p){const[u,f]=pesoF(p[1]);return{peso:u,f,len:p[0].length}}
  for(const m of ME){const r=s.match(m[1]);if(r){
    let len=r[0].length,size=null;
    const t=s.slice(len).match(/^ \(?(cheias?|rasas?|nivelad[ao]s?|pequen[ao]s?|medi[ao]s?|grandes?)\)?\b/);
    if(t){len+=t[0].length;size=/^(rasa|nivelad)/.test(t[1])?'r':/^peq/.test(t[1])?'p':/^gra/.test(t[1])?'g':null}
    return{c:m[0],q:m[5],len,size,ini:r[0].split(' ')[0]}}}
  return null;
}
/* divide em pedaços: [{m,t}] com t = trecho original */
function pedacos(txt,m0){
  let o=String(txt).normalize('NFC').replace(/½/g,' 1/2').replace(/¼/g,' 1/4').replace(/¾/g,' 3/4').replace(/(\d)\s*[-–]\s*(?=[a-zA-Z])/g,'$1 ').replace(/[–—]/g,', ').replace(/\s*[-•*]\s+/g,'\n');
  let s=plano(o),m=m0,out=[],ini=0;
  const corta=(i,j)=>{const a=o.slice(ini,i).trim();if(a)out.push({m,t:a});ini=j};
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(/[;\n+:]/.test(ch)||ch===','&&!(/\d/.test(s[i-1]||'')&&/\d/.test(s[i+1]||''))||ch==='.'&&!/\d/.test(s[i+1]||'')){corta(i,i+1);continue}
    if(i===0||/[^a-z0-9]/.test(s[i-1])){
      for(const[p,r]of PERIODO){const x=s.slice(i).match(r);if(x&&x[0].trim()){
        if(/^(manha|tarde|noite)$/.test(x[0])&&i-ini>0&&/[a-z0-9]/.test(s.slice(ini,i).replace(/\b(?:de|da|a|na|no|o|e)\b/g,'').trim()))break;
        corta(i,i+x[0].length);m=p;i+=x[0].length-1;break}}
    }
  }
  corta(s.length,s.length);return out;
}
const limpa=s=>s.replace(FALA,' ').replace(/[()"']/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:(?:de|do|da|dos|das|d|o|a|os|as|e|com|mais|no|na|ao) )+/,'').replace(/(?: (?:de|do|da|e|com|mais|no|na|o|a|um|uma))+$/,'').replace(/^(?:de|do|da|e|com|o|a|mais)$/,'').trim();

/* um trecho sem separador forte vira um ou mais itens crus: {n,c,g,u,size,food} */
function itens(t,exato){
  let s=plano(t).replace(/\b(?:de |com )?\d+ ?(?:g|gramas) de proteinas?\b(?! (?:em po|isolad|concentrad|de soja))/g,m=>' '.repeat(m.length));
  s=YOPRO(s).replace(/([0-9])(kg|g|gr|grs|ml|l|x)\b/g,'$1 $2').replace(/[^a-z0-9.,/%]+/g,' ').replace(/\s+/g,' ').trim();
  if(!s)return[];
  const vazio=()=>({n:null,c:null,g:null,u:null,size:null,food:'',q:null,fim:false});
  const out=[];let it=vazio();
  const fecha=()=>{it.food=limpa(it.food);if(!it.food&&it.q)it.food=it.q;if(it.food||it.n!=null)out.push(it);it=vazio()};
  let i=0;
  while(i<s.length){
    const r=s.slice(i);if(r[0]===' '){i++;continue}
    const sep=r.match(/^(?:e|com|mais|junto com|junto|acompanhad[oa] de)\b/);
    if(sep&&(it.food.trim()||it.n!=null)){
      const mais=r.match(/^e mei[ao]\b(?= *(?:$|e |com |mais |\d))/);if(mais&&it.n!=null&&it.food.trim()){it.n+=.5;i+=mais[0].length;fecha();continue}
      /* "café com leite", "bolacha de água e sal": nomes que têm a ligação dentro */
      const resto=r.slice(sep[0].length).trim();let casou=false;
      if(it.food.trim()){
        const ws=resto.split(' ');for(let n=Math.min(6,ws.length);n>=1;n--){const c=limpa(it.food)+' '+sep[0]+' '+ws.slice(0,n).join(' ');if(exato(c)){it.food=c;i=s.length-resto.length+ws.slice(0,n).join(' ').length;casou=true;break}}
      }
      if(!casou){fecha();i+=sep[0].length}
      continue;
    }
    const N=/^p(15|25)\b/.test(r)?null:lerNumero(r);
    if(N&&!(it.food.trim()&&/^um[a]?\b/.test(r)&&!/^um[a]? [a-z]{2,}/.test(r))){
      let j=i+N.len;while(s[j]===' ')j++;
      const M=lerMedida(s.slice(j)),temFood=!!limpa(it.food),deAntes=/\bde ?$/.test(it.food);
      if(M&&M.peso){
        const g=N.v*M.f;j+=M.len;
        const segue=/^ de\b/.test(s.slice(j));
        if(temFood&&it.n!=null&&!deAntes){fecha()}
        else if(temFood&&it.n==null&&segue){fecha()}
        const mult=it.n!=null&&it.g==null?it.n:1;
        it.g=g*mult;it.u=M.peso;if(it.n==null)it.n=N.v;if(temFood&&!segue&&it.food)it.fim=true;
        i=j;if(it.fim){it.food=it.food.replace(/\bde ?$/,'');fecha()}
        continue;
      }
      if(temFood){
        /* "arroz 2 colheres" (a quantidade vem depois) x "arroz 2 ovos" (começa outro item) */
        const dep=s.slice(j+(M?M.len:0)).trim();
        if(it.n==null&&(M?!/^de\b/.test(dep):!dep)){it.n=N.v;if(M){it.c=M.c;it.size=M.size;j+=M.len}i=j;fecha();continue}
        fecha();
      }
      it.n=N.v;i=j;
      if(M){
        const dep=limpa(s.slice(j+M.len));const seguinte=s.slice(j+M.len).match(/^ ?(?:e|com|mais|\d)\b/);
        if(M.q&&(!dep||seguinte)){it.c=M.c==='xc'?'xc':/^(?:xic)/.test(M.ini)?'xi':/^copo/.test(M.ini)?'cp':'cs';it.food=M.q+' ';i=j+M.len}
        else if((M.c==='bi'||M.c==='ba')&&(!dep||seguinte)){it.c='un';it.food=M.ini+' ';i=j+M.len}
        else if(M.c==='ba'&&/^ ?de (cereal|cereais|proteina)/.test(s.slice(j+M.len))){it.c='un'}
        else{it.c=M.c;it.size=M.size;it.ini=M.ini;i=j+M.len}
      }
      continue;
    }
    if(!it.food&&it.n==null){const M=lerMedida(r);if(M&&!M.peso&&/^(cp|xi|ca|fa|co|pt|la|do|pr|ti|pu)$/.test(M.c)&&/^ de\b/.test(r.slice(M.len))){it.n=1;it.c=M.c;it.size=M.size;i+=M.len;continue}}
    const tam=r.match(/^(pequen[ao]s?|grandes?|medi[ao]s?)\b/);
    if(tam&&(it.n!=null||it.food.trim())&&!it.c&&it.g==null){it.size=/^p/.test(tam[0])?'p':/^g/.test(tam[0])?'g':null;i+=tam[0].length;continue}
    const w=r.match(/^[^ ]+/)[0];it.food+=w+' ';i+=w.length;
  }
  fecha();return out;
}
const nf=(n,d=1)=>n==null?'–':n.toLocaleString('pt-BR',{maximumFractionDigits:d});
const FR={.5:'½',.25:'¼',.75:'¾'};
const qt=n=>FR[n]||(n%1===.5&&n<10?Math.floor(n)+'½':nf(n,2));
/* volta a escrever o trecho, para o que ficou sem alimento */
const frase=(r,raw)=>(r.g!=null?nf(r.g,0)+' '+(r.u||'g')+' de ':r.c?rotulo(r)+' de ':r.n!=null&&r.n!==1?qt(r.n)+' ':'')+raw;
function rotulo(r){
  if(r.g!=null)return nf(r.g,0)+' '+(r.u||'g');
  const M=MI[r.c];const n=r.n??1;return qt(n)+' '+(n>1?M[3]:M[2])+(r.size==='r'?(n>1?' rasas':' rasa'):r.size==='p'?(n>1?' pequenas':' pequena').replace(/a/g,/^(cop|ped|pra|pot|fil|bif|pac)/.test(fold(M[2]))?'o':'a'):r.size==='g'?(n>1?' grandes':' grande'):'');
}
/* resultado final: [{m,raw,food|null,alts,g,u,q,certo}] */
function parse(txt,m0=1,meus=[]){
  const ex=c=>{const k=key(c);return !!AL[k]||meus.some(f=>f.keys.includes(k))};
  const out=[];
  for(const p of pedacos(txt,m0))for(const r of itens(p.t,ex)){
    if(!r.food||/^(?:nao|nada|nao nada|sem|ok|sim|sobremesa|lanche|lanchinho|refeicao|prato|kcal|calorias?)$/.test(r.food))continue;
    if(r.ini&&/^(?:bife|file|barr|espet)/.test(r.ini)&&ex(r.ini+' '+r.food))r.food=r.ini+' '+r.food;      // "1 bife à milanesa"
    let alts=search(r.food,meus),best=alts[0];
    const tira=re=>{if(best&&best.s>=OK)return;const t=r.food.replace(re,'').trim();if(!t||t===r.food)return;const a=search(t,meus);if(a[0]&&a[0].s>=OK){alts=a;best=a[0]}};
    tira(/\bsem\b.*$/);if(!/frut/.test(r.food))tira(/^salada (?:de |com )?/);tira(/^(?:carne|peixe|file|posta|refrigerante|suplemento|bebida) (?:de |do )?/);
    const ok=best&&best.s>=OK;
    out.push(montar({m:p.m,raw:r.food,r,alts:alts.map(a=>a.f)},ok?best.f:null));
  }
  return out;
}
/* aplica um alimento a um item lido, calculando os gramas */
function montar(x,f){
  const r=x.r,o={m:x.m,raw:x.raw,r,alts:x.alts,food:f,g:null,u:'g',q:''};
  if(r.g!=null){o.g=r.g;o.u=r.u==='ml'?'ml':f&&f.l?'ml':'g';o.q=nf(r.g,0)+' '+o.u;o.exato=true;return o}
  if(!f)return o;
  if(f.pp){o.u='p';o.g=r.n??1;o.q=qt(o.g)+(o.g>1?' porções':' porção');return o}
  /* "frango 100", "200 de arroz": número grande sem medida é peso */
  if(!r.c&&r.n>=20&&!(f.me.un&&f.me.un<20)){o.g=r.n;o.u=f.l?'ml':'g';o.q=nf(r.n,0)+' '+o.u;o.exato=true;return o}
  let c=r.c||(r.n!=null?(f.me.un||!f.l&&!f.df?'un':['fa','bi','fi','ba','do','cp','xc','xi','la','pt','ta','cs','cc','pe'].includes(f.df)?f.df:f.l?'cp':'un'):defaultM(f));
  const rr={...r,c};if(!c){o.g=100;o.q='100 '+(f.l?'ml':'g')}
  else{o.g=Math.round(grams(f,c,r.size)*(r.n??1)*10)/10;o.q=rotulo(rr)}
  o.u=f.l?'ml':'g';o.palpite=r.n==null;return o;
}
/* valores do item: base por 100 g/ml ou por porção */
const calc=(b,g,u)=>b.map(v=>v==null?null:v*(u==='p'?g:g/100));

/* ---------- refeição pronta (vinda do Claude) ---------- */
const cel=(v,mil)=>{let s=String(v??'').trim();if(!/\d/.test(s))return null;if(mil&&/^\D*\d{1,3}(\.\d{3})+(?!\d)/.test(s))s=s.replace(/\.(?=\d{3})/g,'');return num(s)};
function parseCode(txt,hoje){
  const L=String(txt||'').split(/\r?\n/);if(L.filter(l=>(l.match(/\|/g)||[]).length>=4).length<1)return null;
  let d=null,m=null;const it=[];
  const p2=n=>String(n).padStart(2,'0');
  for(let l of L){
    l=l.replace(/[`*_#]/g,'').trim();if(!l)continue;const f=fold(l);
    if(!l.includes('|')){
      const iso=f.match(/(20\d{2})-(\d{2})-(\d{2})/),br=f.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
      if(iso)d=iso[0];else if(br&&+br[2]<=12&&+br[1]<=31){let y=br[3]?+br[3]:+hoje.slice(0,4);if(y<100)y+=2000;d=y+'-'+p2(br[2])+'-'+p2(br[1])}
      const p=f.match(/\b(manha|tarde|noite|almoco|jantar)\b/);if(p)m={manha:0,tarde:1,almoco:1,noite:2,jantar:2}[p[1]];
      continue;
    }
    const c=l.replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
    if(c.length<5||/^[-: ]+$/.test(c[0])||/kcal|caloria/.test(fold(c[2]))&&!/\d/.test(c[2])||!c[0])continue;
    const v=[cel(c[2],1),cel(c[3]),cel(c[4]),cel(c[5]),cel(c[6]),cel(c[7]),cel(c[8],1)];
    if(v[0]==null)continue;
    const g=[...fold(c[1]).matchAll(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/g)].pop();
    let q=c[1],G=1,u='p';if(g){const[a,b]=pesoF(g[2]);G=+g[1].replace(',','.')*b;u=a}
    if(!(G>0)){G=1;u='p'}
    it.push({m,n:c[0].slice(0,80),q:q.slice(0,60),g:G,u,b:v.map(x=>x==null?null:u==='p'?x:x/G*100),s:'C',f:c[9]?c[9].slice(0,80):''});
  }
  return it.length?{d,it}:null;
}
/* alimento próprio, para reconhecer da próxima vez */
function meuAlimento(o){const f=food(o.k,o.n,o.al,o.b,o.s,'',o.u==='ml'?'l':'');f.meu=true;f.f=o.f||'';if(o.u==='p')f.pp=true;if(o.po&&o.u!=='p'){f.me.po=o.po;f.me.un=o.po;f.df='un'}return f}

/* ---------- marcas: Open Food Facts ---------- */
const CAMPOS='code,product_name,product_name_pt,brands,quantity,serving_quantity,nutriments';
async function pega(url,ms=9000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal,headers:{Accept:'application/json'}});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
const marca=b=>(Array.isArray(b)?b:String(b||'').split(',')).map(x=>String(x).replace(/^[a-z]{2}:/,'').replace(/-/g,' ').trim()).filter(Boolean)[0]||'';
function produto(p){
  const n=p.nutriments||{},v=k=>{const x=parseFloat(n[k+'_100g']);return isFinite(x)&&x>=0?x:null};
  let kc=v('energy-kcal');if(kc==null){const kj=v('energy-kj')??v('energy');if(kj!=null)kc=kj/4.184}
  const b=[kc,v('proteins'),v('carbohydrates'),v('sugars'),v('fat'),v('fiber'),null];
  const na=v('sodium')??(v('salt')!=null?v('salt')/2.5:null);if(na!=null)b[6]=na*1000;
  const nome=String(p.product_name_pt||p.product_name||'').trim();
  if(!nome||kc==null||b[1]==null||b[2]==null||b[4]==null)return null;
  const e=4*b[1]+4*b[2]+9*b[4];
  if(kc>950||b[1]+b[2]+b[4]>108||Math.abs(e-kc)>Math.max(45,.45*kc)||b[3]!=null&&b[3]>b[2]+1)return null;
  const mc=marca(p.brands),mm=mc&&!fold(nome).includes(fold(mc))?mc.replace(/(^| )([a-zà-ú])/g,(a,x,y)=>x+y.toUpperCase()):'';
  const l=/\d ?(ml|l)\b/i.test(p.quantity||'')&&!/\d ?k?g\b/i.test(p.quantity||''),po=parseFloat(p.serving_quantity);
  const f=food('o'+p.code,(nome+(mm?' · '+mm:'')).slice(0,80),'',b.map(x=>x==null?null:Math.round(x*100)/100),'O','',l?'l':'');
  if(po>0&&po<1000){f.me.po=po;f.me.un=po;f.df='un'}
  return f;
}
async function web(q){
  const t=words(q).filter(w=>!LIGA.has(w)).join(' ');if(!t)return[];
  let hits=null,err=null;
  if(/^\d{8,14}$/.test(t.replace(/ /g,''))){const j=await pega('https://world.openfoodfacts.org/api/v2/product/'+t.replace(/ /g,'')+'.json?fields='+CAMPOS);hits=j.product?[j.product]:[]}
  else for(const u of [
    'https://search.openfoodfacts.org/search?page_size=30&langs=pt&fields='+CAMPOS+'&q='+encodeURIComponent(t+' countries_tags:"en:brazil"'),
    'https://world.openfoodfacts.org/cgi/search.pl?action=process&json=1&page_size=30&search_simple=1&tagtype_0=countries&tag_contains_0=contains&tag_0=brazil&fields='+CAMPOS+'&search_terms='+encodeURIComponent(t)]){
    try{const j=await pega(u);const h=j.hits||j.products;if(Array.isArray(h)){hits=h;if(h.length)break}}catch(e){err=e}
  }
  if(!hits)throw err||Error('sem resposta');
  const seen=new Set(),out=[],tq=toks(q);
  for(const p of hits){const f=produto(p);if(!f)continue;const k=key(f.n)+Math.round(f.b[0]);if(seen.has(k))continue;seen.add(k);
    const c=tq.filter(x=>f.t.some(y=>like(x,y)>=.8)).length/tq.length;if(c>=.5||hits.length===1)out.push([c,f])}
  /* cadastro com valor da porção no lugar dos 100 g destoa dos outros: vai para o fim */
  if(out.length>3){const ks=out.map(x=>x[1].b[0]).sort((a,b)=>a-b),md=ks[ks.length>>1];for(const x of out)if(x[1].b[0]<.5*md||x[1].b[0]>2*md)x[0]-=1}
  return out.sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1]);
}
root.Dieta={load,parse,montar,medida:defaultM,frase,search,calc,parseCode,meuAlimento,web,fold,key,nf,F,BY,_:{lerNumero,itens,pedacos,produto}};
})(typeof window!=='undefined'?window:globalThis);
