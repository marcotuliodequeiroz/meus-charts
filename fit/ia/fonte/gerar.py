#!/usr/bin/env python3
"""Gera ../rotulos.json (texto já convertido em números) a partir de rotulos.txt; com --pesos, gera também ../olho-1..8.bin.

pip install numpy onnx onnxruntime ftfy regex
Baixa o TinyCLIP ViT-40M/32 (Microsoft, MIT) e o vocabulário do open_clip para a pasta de cache. Não usa PyTorch
e não executa código do arquivo baixado. Se mudar os pesos, troque os nomes dos arquivos e o CACHE no foto.js."""
import base64,collections,gzip,html,io,json,math,os,pickle,sys,urllib.request,zipfile
import numpy as np
AQUI=os.path.dirname(os.path.abspath(__file__));SAIDA=os.path.join(AQUI,'..');CACHE=os.environ.get('FIT_CACHE',os.path.expanduser('~/.cache/fit-marco'))
MODELO='https://github.com/wkcn/TinyCLIP-model-zoo/releases/download/checkpoints/TinyCLIP-ViT-40M-32-Text-19M-LAION400M.pt'
VOCAB='https://raw.githubusercontent.com/mlfoundations/open_clip/main/src/open_clip/bpe_simple_vocab_16e6.txt.gz'
def pega(u):
    os.makedirs(CACHE,exist_ok=True);p=os.path.join(CACHE,u.split('/')[-1])
    if not os.path.exists(p):urllib.request.urlretrieve(u,p+'.tmp');os.replace(p+'.tmp',p)
    return p
# ---------- checkpoint: só tensores, nada é executado ----------
TIPO={'FloatStorage':np.float32,'HalfStorage':np.float16,'LongStorage':np.int64}
class Tipo:
    def __init__(s,n):s.n=n
class Leitor(pickle.Unpickler):
    def __init__(s,f,z,r):super().__init__(f);s.z,s.r,s.c=z,r,{}
    def find_class(s,m,n):
        if (m,n)==('collections','OrderedDict'):return collections.OrderedDict
        if m=='torch._utils' and n=='_rebuild_tensor_v2':return lambda st,o,t,p,*a:np.lib.stride_tricks.as_strided(st[o:],t,[x*st.itemsize for x in p]).copy() if t else st[o]
        if m=='torch._utils' and n=='_rebuild_parameter':return lambda d,*a:d
        if m=='torch' and n.endswith('Storage'):return Tipo(n)
        return type('Vazio',(),{'__init__':lambda s,*a,**k:None,'__setstate__':lambda s,x:None})
    def persistent_load(s,p):
        if p[2] not in s.c:s.c[p[2]]=np.frombuffer(s.z.read(f'{s.r}/data/{p[2]}'),TIPO[p[1].n])
        return s.c[p[2]]
def modelo():
    z=zipfile.ZipFile(pega(MODELO));r=[n for n in z.namelist() if n.endswith('/data.pkl')][0];o=Leitor(z.open(r),z,r[:-9]).load();o=o.get('state_dict',o)
    return {k.removeprefix('module.'):np.asarray(v,np.float32) for k,v in o.items() if isinstance(v,(np.ndarray,np.generic))}
# ---------- pesos da imagem em int8, na ordem que o motor.c lê ----------
def pesos(d,n=8):
    o=[]
    def fl(*a):o.extend(x.astype(np.float32).tobytes() for x in a)
    def lin(w,b=None):
        e=np.abs(w).max(1,keepdims=True)/127;e[e==0]=1e-9;o.append(np.clip(np.round(w/e),-127,127).astype(np.int8).tobytes());fl(e[:,0])
        if b is not None:fl(b)
    v=lambda k:d['visual.'+k]
    lin(v('conv1.weight').reshape(512,-1));fl(v('class_embedding'),v('positional_embedding'),v('ln_pre.weight'),v('ln_pre.bias'))
    for i in range(12):
        g=lambda k:v(f'transformer.resblocks.{i}.{k}')
        fl(g('ln_1.weight'),g('ln_1.bias'));lin(g('attn.in_proj_weight'),g('attn.in_proj_bias'));lin(g('attn.out_proj.weight'),g('attn.out_proj.bias'))
        fl(g('ln_2.weight'),g('ln_2.bias'));lin(g('mlp.c_fc.weight'),g('mlp.c_fc.bias'));lin(g('mlp.c_proj.weight'),g('mlp.c_proj.bias'))
    fl(v('ln_post.weight'),v('ln_post.bias'));lin(v('proj').T);b=b''.join(o);t=len(b)//n
    for i in range(n):open(os.path.join(SAIDA,f'olho-{i+1}.bin'),'wb').write(b[i*t:(i+1)*t])
    print('pesos:',len(b),'bytes em',n,'partes')
# ---------- texto ----------
class Palavras:
    def __init__(s):
        import regex
        m=[tuple(x.split()) for x in gzip.open(pega(VOCAB)).read().decode().split('\n')[1:49152-256-2+1]]
        bs=list(range(33,127))+list(range(161,173))+list(range(174,256));cs=bs[:]
        for b in range(256):
            if b not in bs:bs.append(b);cs.append(256+len(cs)-188)
        s.b=dict(zip(bs,map(chr,cs)));v=list(s.b.values());v+=[x+'</w>' for x in v]+[''.join(x) for x in m]+['<s>','<e>'];s.v={x:i for i,x in enumerate(v)};s.r={x:i for i,x in enumerate(m)}
        s.p=regex.compile(r"'s|'t|'re|'ve|'m|'ll|'d|[\p{L}]+|[\p{N}]|[^\s\p{L}\p{N}]+",regex.I)
    def junta(s,t):
        w=list(t[:-1])+[t[-1]+'</w>']
        while len(w)>1:
            b=min(zip(w,w[1:]),key=lambda p:s.r.get(p,1e9))
            if b not in s.r:break
            n=[];i=0
            while i<len(w):
                if i<len(w)-1 and (w[i],w[i+1])==b:n.append(w[i]+w[i+1]);i+=2
                else:n.append(w[i]);i+=1
            w=n
        return w
    def __call__(s,txt,L=32):
        o=np.zeros((len(txt),L),np.int64)
        for i,t in enumerate(txt):
            k=[49406]+[s.v[x] for w in s.p.findall(' '.join(html.unescape(t).lower().split())) for x in s.junta(''.join(s.b[b] for b in w.encode()))]+[49407];assert len(k)<=L,('descrição longa demais',t);o[i,:len(k)]=k
        return o
def rede(d,L=32):
    """codificador de texto como grafo ONNX"""
    from onnx import helper as H,TensorProto as T,numpy_helper as NH
    N=[];I=[]
    def ini(n,a):I.append(NH.from_array(np.array(a,order='C'),n));return n
    def op(t,i,**k):o=f'n{len(N)}';N.append(H.make_node(t,i,[o],**k));return o
    W=d['positional_embedding'].shape[1];h=W//64;ini('q',np.array([0,0,3,h,64],np.int64));ini('o',np.array([0,0,W],np.int64));ini('e',np.array(.125,np.float32));ini('m',np.triu(np.full((L,L),-1e9,np.float32),1))
    for j in range(3):ini(f'i{j}',np.array(j,np.int64))
    LN=lambda x,k:op('LayerNormalization',[x,ini(k+'.w',d[k+'.weight']),ini(k+'.b',d[k+'.bias'])],axis=-1,epsilon=1e-5)
    FC=lambda x,n,w,b:op('Add',[op('MatMul',[x,ini(n+'.w',w.T)]),ini(n+'.b',b)])
    x=op('Add',[op('Gather',[ini('tok',d['token_embedding.weight']),'ids']),ini('pos',d['positional_embedding'][:L])])
    for i in range(1+max(int(k.split('.')[2]) for k in d if k.startswith('transformer.resblocks.'))):
        p=f'transformer.resblocks.{i}.';q=op('Transpose',[op('Reshape',[FC(LN(x,p+'ln_1'),p+'q',d[p+'attn.in_proj_weight'],d[p+'attn.in_proj_bias']),'q'])],perm=[2,0,3,1,4]);Q,K,V=[op('Gather',[q,f'i{j}'],axis=0) for j in range(3)]
        a=op('Softmax',[op('Add',[op('Mul',[op('MatMul',[Q,op('Transpose',[K],perm=[0,1,3,2])]),'e']),'m'])],axis=-1)
        x=op('Add',[x,FC(op('Reshape',[op('Transpose',[op('MatMul',[a,V])],perm=[0,2,1,3]),'o']),p+'o',d[p+'attn.out_proj.weight'],d[p+'attn.out_proj.bias'])])
        x=op('Add',[x,FC(op('Gelu',[FC(LN(x,p+'ln_2'),p+'f',d[p+'mlp.c_fc.weight'],d[p+'mlp.c_fc.bias'])]),p+'p',d[p+'mlp.c_proj.weight'],d[p+'mlp.c_proj.bias'])])
    x=op('MatMul',[LN(x,'ln_final'),ini('proj',d['text_projection'])]);N.append(H.make_node('Identity',[x],['y']))
    m=H.make_model(H.make_graph(N,'t',[H.make_tensor_value_info('ids',T.INT64,['n',L])],[H.make_tensor_value_info('y',T.FLOAT,['n',L,512])],I),opset_imports=[H.make_opsetid('',20)]);m.ir_version=9;return m.SerializeToString()
FRASES=['a photo of {}.','a close-up photo of {}.','a photo of {}, a type of food.','{} on a plate.']
def rotulos(d):
    import onnxruntime as ort
    R=[];z={}
    for l in open(os.path.join(AQUI,'rotulos.txt'),encoding='utf-8').read().split('\n'):
        if l[:1]=='~':a=l[1:].split();z[a[0]]=a[1:]
        elif l and l[0]!='#':i,g,p,b,q=l.split('|');R.append((i,g,p.split(';'),float(b),q))
    ids={l.split('|')[0].split('`')[-1] for l in open(os.path.join(SAIDA,'..','alimentos.js'),encoding='utf-8') if l.count('|')>=12}
    falta=[i for i in {r[0] for r in R}|set(z)|{x for v in z.values() for x in v} if i!='-' and i not in ids];assert not falta,('sem alimento na tabela',falta)
    fr=[];ix=[]
    for n,(i,g,ps,b,q) in enumerate(R):
        for p in ps:
            for x in (FRASES if g not in('nada','misto') else FRASES[:2]):fr.append(x.format(p));ix.append(n)
    s=ort.InferenceSession(rede(d),providers=['CPUExecutionProvider']);t=Palavras()(fr);e=np.concatenate([s.run(None,{'ids':t[a:a+64]})[0][np.arange(len(t[a:a+64])),t[a:a+64].argmax(1)] for a in range(0,len(t),64)])
    e/=np.linalg.norm(e,axis=1,keepdims=True);ix=np.array(ix);E=np.array([e[ix==n].mean(0) for n in range(len(R))]);E/=np.linalg.norm(E,axis=1,keepdims=True)
    k=np.abs(E).max(1)/127;Q=np.clip(np.round(E/k[:,None]),-127,127).astype(np.int8);G=list(dict.fromkeys(r[1] for r in R))
    j=dict(z=z,g=G,r=[[r[0],G.index(r[1]),r[3],round(float(y),7)]+([r[4]] if r[4] else []) for r,y in zip(R,k)],e=base64.b64encode(Q.tobytes()).decode())
    s=json.dumps(j,separators=(',',':'));open(os.path.join(SAIDA,'rotulos.json'),'w').write(s);print(len(R),'rótulos,',len(s),'bytes')
if __name__=='__main__':
    d=modelo()
    if '--pesos' in sys.argv:pesos(d)
    rotulos(d)
