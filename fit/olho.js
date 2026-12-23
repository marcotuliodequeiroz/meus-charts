/* Fit Marco · Olho: roda o modelo da foto fora da tela, para o app não travar.
   recebe {c:'abre',bin,ps:[pesos]} e depois {c:'ve',i,px} (224x224 RGBA); devolve {i,e} com 512 números. */
let m=null;
const M=[.48145466,.4578275,.40821073],S=[.26862954,.26130258,.27577711];
onmessage=async({data:d})=>{
  try{
    if(d.c==='abre'){
      const{instance}=await WebAssembly.instantiate(d.bin,{}),x=instance.exports;let n=0;for(const p of d.ps)n+=p.byteLength;
      const b=x.base(),f=b+n-x.memory.buffer.byteLength;if(f>0)x.memory.grow(Math.ceil(f/65536));
      let o=b;for(const p of d.ps){new Uint8Array(x.memory.buffer,o,p.byteLength).set(new Uint8Array(p));o+=p.byteLength}
      if(x.init()!==n)throw Error('arquivo do modelo incompleto');
      m=x;postMessage({ok:1});
    }else if(d.c==='ve'){
      const p=new Uint8Array(d.px),I=new Float32Array(m.memory.buffer,m.img(),49*3072);
      for(let by=0;by<7;by++)for(let bx=0;bx<7;bx++)for(let c=0;c<3;c++){
        const o=(by*7+bx)*3072+c*1024;
        for(let y=0;y<32;y++){let s=((by*32+y)*224+bx*32)*4+c;for(let x=0;x<32;x++,s+=4)I[o+y*32+x]=(p[s]/255-M[c])/S[c]}
      }
      const e=new Float32Array(m.memory.buffer,m.ver(),512).slice();postMessage({i:d.i,e},[e.buffer]);
    }
  }catch(e){postMessage({erro:String(e&&e.message||e)})}
};
