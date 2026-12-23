/* Motor do reconhecimento de fotos do Fit Marco: um ViT-B/32 estreito (512) em int8, com SIMD do WebAssembly.
   Modelo: TinyCLIP ViT-40M/32 (Microsoft, licença MIT). A memória é organizada pelo olho.js.
   Compilar: clang --target=wasm32 -O3 -msimd128 -ffast-math -fno-finite-math-only -nostdlib -mbulk-memory -Wl,--no-entry -Wl,--strip-all \
     -Wl,--export-memory -Wl,--initial-memory=50331648 -Wl,-z,stack-size=65536 -o ../motor.wasm motor.c */
#include <stdint.h>
#include <wasm_simd128.h>
#define W 512
#define H 8
#define D 64
#define L 50
#define F 2048
#define NL 12
#define P 3072            /* 32 x 32 x 3 */
typedef struct{int8_t*w;float*s,*b;}Lin;
typedef struct{float*w,*b;}Ln;
static Lin conv,proj,qkv[NL],out[NL],f1[NL],f2[NL];static Ln pre,l1[NL],l2[NL],post;static float*cls,*pos;
static float X[L*W],Y[L*W],Q3[L*W*3],M[L*F],A[L*L],GT[4098],PT[49*P];static int8_t qx[L*P];static float sx[L];
extern uint8_t __heap_base;
static float expf_(float x){ /* erro ~1e-7 relativo */
  if(x<-87.f)return 0;if(x>88.f)x=88.f;
  float n=__builtin_floorf(x*1.44269504088896341f+.5f);x-=n*.693359375f;x-=n*-2.12194440e-4f;float z=x*x;
  float y=((((1.9875691500E-4f*x+1.3981999507E-3f)*x+8.3334519073E-3f)*x+4.1665795894E-2f)*x+1.6666665459E-1f)*x+5.0000001201E-1f;y=y*z+x+1.f;
  union{float f;int32_t i;}u;u.i=((int32_t)n+127)<<23;return y*u.f;}
static float gelu_(float x){float a=x<0?-x:x;a*=.70710678118f;float t=1.f/(1.f+.3275911f*a);
  float y=1.f-(((((1.061405429f*t-1.453152027f)*t)+1.421413741f)*t-.284496736f)*t+.254829592f)*t*expf_(-a*a);return x*.5f*(1.f+(x<0?-y:y));}
static inline float hs(v128_t v){return wasm_f32x4_extract_lane(v,0)+wasm_f32x4_extract_lane(v,1)+wasm_f32x4_extract_lane(v,2)+wasm_f32x4_extract_lane(v,3);}
static inline int32_t hi(v128_t v){return wasm_i32x4_extract_lane(v,0)+wasm_i32x4_extract_lane(v,1)+wasm_i32x4_extract_lane(v,2)+wasm_i32x4_extract_lane(v,3);}
/* y[n][o] = x[n][in] * w' + b ; x vira int8 por linha, w já é int8 por saída */
static void lin(const Lin*k,int in,int o,const float*x,float*y,int n){
  for(int r=0;r<n;r++){
    const float*a=x+r*in;v128_t m=wasm_f32x4_splat(0);for(int i=0;i<in;i+=4)m=wasm_f32x4_pmax(m,wasm_f32x4_abs(wasm_v128_load(a+i)));
    float mx=wasm_f32x4_extract_lane(m,0);for(int i=1;i<4;i++){float v=((float*)&m)[i];if(v>mx)mx=v;}
    if(mx<1e-9f)mx=1e-9f;sx[r]=mx/127.f;v128_t q=wasm_f32x4_splat(127.f/mx);int8_t*d=qx+r*in;
    for(int i=0;i<in;i+=16){
      v128_t c0=wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_nearest(wasm_f32x4_mul(wasm_v128_load(a+i),q))),c1=wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_nearest(wasm_f32x4_mul(wasm_v128_load(a+i+4),q)));
      v128_t c2=wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_nearest(wasm_f32x4_mul(wasm_v128_load(a+i+8),q))),c3=wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_nearest(wasm_f32x4_mul(wasm_v128_load(a+i+12),q)));
      wasm_v128_store(d+i,wasm_i8x16_narrow_i16x8(wasm_i16x8_narrow_i32x4(c0,c1),wasm_i16x8_narrow_i32x4(c2,c3)));}
  }
  for(int c=0;c<o;c+=4){
    const int8_t*w0=k->w+(long)c*in,*w1=w0+in,*w2=w1+in,*w3=w2+in;
    for(int r=0;r<n;r++){
      const int8_t*a=qx+r*in;v128_t s0=wasm_i32x4_splat(0),s1=s0,s2=s0,s3=s0;
      for(int i=0;i<in;i+=32){
        v128_t xa=wasm_v128_load(a+i),xb=wasm_v128_load(a+i+16);
        /* |x|,|w| <= 127: dois produtos cabem em 16 bits */
#define K(s,w){v128_t wa=wasm_v128_load(w+i),wb=wasm_v128_load(w+i+16);\
  s=wasm_i32x4_add(s,wasm_i32x4_extadd_pairwise_i16x8(wasm_i16x8_add(wasm_i16x8_extmul_low_i8x16(xa,wa),wasm_i16x8_extmul_low_i8x16(xb,wb))));\
  s=wasm_i32x4_add(s,wasm_i32x4_extadd_pairwise_i16x8(wasm_i16x8_add(wasm_i16x8_extmul_high_i8x16(xa,wa),wasm_i16x8_extmul_high_i8x16(xb,wb))));}
        K(s0,w0)K(s1,w1)K(s2,w2)K(s3,w3)
      }
      v128_t t0=wasm_i32x4_add(wasm_i32x4_shuffle(s0,s1,0,4,1,5),wasm_i32x4_shuffle(s0,s1,2,6,3,7)),t1=wasm_i32x4_add(wasm_i32x4_shuffle(s2,s3,0,4,1,5),wasm_i32x4_shuffle(s2,s3,2,6,3,7));
      v128_t z=wasm_i32x4_add(wasm_i32x4_shuffle(t0,t1,0,1,4,5),wasm_i32x4_shuffle(t0,t1,2,3,6,7));
      v128_t v=wasm_f32x4_mul(wasm_f32x4_convert_i32x4(z),wasm_f32x4_mul(wasm_v128_load(k->s+c),wasm_f32x4_splat(sx[r])));
      if(k->b)v=wasm_f32x4_add(v,wasm_v128_load(k->b+c));wasm_v128_store(y+r*o+c,v);}
  }
}
static void ln(const Ln*k,const float*x,float*y,int n){
  for(int r=0;r<n;r++,x+=W,y+=W){v128_t s=wasm_f32x4_splat(0);for(int i=0;i<W;i+=4)s=wasm_f32x4_add(s,wasm_v128_load(x+i));float m=hs(s)/W;v128_t mm=wasm_f32x4_splat(m);
    s=wasm_f32x4_splat(0);for(int i=0;i<W;i+=4){v128_t d=wasm_f32x4_sub(wasm_v128_load(x+i),mm);s=wasm_f32x4_add(s,wasm_f32x4_mul(d,d));}
    v128_t q=wasm_f32x4_splat(1.f/__builtin_sqrtf(hs(s)/W+1e-5f));
    for(int i=0;i<W;i+=4)wasm_v128_store(y+i,wasm_f32x4_add(wasm_f32x4_mul(wasm_f32x4_mul(wasm_f32x4_sub(wasm_v128_load(x+i),mm),q),wasm_v128_load(k->w+i)),wasm_v128_load(k->b+i)));}
}
static uint8_t*cur;
static float*fl(int n){float*p=(float*)cur;cur+=n*4;return p;}
static Lin li(int in,int o,int b){Lin k;k.w=(int8_t*)cur;cur+=(long)in*o;k.s=fl(o);k.b=b?fl(o):0;return k;}
static Ln lno(void){Ln k;k.w=fl(W);k.b=fl(W);return k;}
__attribute__((export_name("base")))uint8_t*base(void){return (uint8_t*)(((uintptr_t)&__heap_base+63)&~63u);}
/* aponta para os pesos já copiados; devolve o tamanho esperado do arquivo */
__attribute__((export_name("init")))int init(void){
  uint8_t*b=cur=base();conv=li(P,W,0);cls=fl(W);pos=fl(L*W);pre=lno();
  for(int i=0;i<NL;i++){l1[i]=lno();qkv[i]=li(W,3*W,1);out[i]=li(W,W,1);l2[i]=lno();f1[i]=li(W,F,1);f2[i]=li(F,W,1);}
  post=lno();proj=li(W,W,0);for(int i=0;i<4098;i++)GT[i]=gelu_((i-2048)/256.f);return cur-b;}
__attribute__((export_name("img")))float*img(void){return PT;}
/* a imagem entra já em pedaços: 49 blocos de 32x32, canal por canal */
__attribute__((export_name("ver")))float*ver(void){
  lin(&conv,P,W,PT,X+W,49);for(int i=0;i<W;i++)X[i]=cls[i];for(int i=0;i<L*W;i++)X[i]+=pos[i];ln(&pre,X,X,L);
  for(int l=0;l<NL;l++){
    ln(&l1[l],X,Y,L);lin(&qkv[l],W,3*W,Y,Q3,L);
    for(int h=0;h<H;h++){
      const float*q=Q3+h*D,*k=q+W,*v=k+W;
      for(int i=0;i<L;i++){const float*a=q+i*3*W;float mx=-1e30f,*z=A+i*L;
        for(int j=0;j<L;j++){const float*b=k+j*3*W;v128_t s=wasm_f32x4_splat(0);for(int t=0;t<D;t+=4)s=wasm_f32x4_add(s,wasm_f32x4_mul(wasm_v128_load(a+t),wasm_v128_load(b+t)));float e=hs(s)*.125f;z[j]=e;if(e>mx)mx=e;}
        float t=0;for(int j=0;j<L;j++)t+=z[j]=expf_(z[j]-mx);t=1.f/t;for(int j=0;j<L;j++)z[j]*=t;
        float*y=Y+i*W+h*D;v128_t o[16];for(int c=0;c<16;c++)o[c]=wasm_f32x4_splat(0);
        for(int j=0;j<L;j++){v128_t p=wasm_f32x4_splat(z[j]);const float*b=v+j*3*W;for(int c=0;c<16;c++)o[c]=wasm_f32x4_add(o[c],wasm_f32x4_mul(p,wasm_v128_load(b+c*4)));}
        for(int c=0;c<16;c++)wasm_v128_store(y+c*4,o[c]);}
    }
    lin(&out[l],W,W,Y,Q3,L);for(int i=0;i<L*W;i+=4)wasm_v128_store(X+i,wasm_f32x4_add(wasm_v128_load(X+i),wasm_v128_load(Q3+i)));
    ln(&l2[l],X,Y,L);lin(&f1[l],W,F,Y,M,L);
    for(int i=0;i<L*F;i++){float x=M[i];if(x<=-7.99f)M[i]=0;else if(x<7.99f){float t=(x+8.f)*256.f;int j=(int)t;t-=j;M[i]=GT[j]+(GT[j+1]-GT[j])*t;}}
    lin(&f2[l],F,W,M,Y,L);for(int i=0;i<L*W;i+=4)wasm_v128_store(X+i,wasm_f32x4_add(wasm_v128_load(X+i),wasm_v128_load(Y+i)));
  }
  ln(&post,X,Y,1);lin(&proj,W,W,Y,X,1);float s=0;for(int i=0;i<W;i++)s+=X[i]*X[i];s=1.f/__builtin_sqrtf(s);for(int i=0;i<W;i++)X[i]*=s;return X;}
