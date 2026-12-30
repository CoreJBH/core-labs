// Gemma 3 (270M) forward pass for one short sentence. No libc, no threads, no network: plain WebAssembly SIMD.
#include <wasm_simd128.h>
#include <stdint.h>
#define X __attribute__((visibility("default")))
#define L 18
#define D 640
#define FF 2048
#define NMAX 224
extern unsigned char __heap_base;
static uint32_t top=0;
X uint32_t grab(uint32_t n){if(!top)top=((uint32_t)&__heap_base+63)&~63u;uint32_t p=top;top=(top+n+63)&~63u;uint32_t have=__builtin_wasm_memory_size(0)*65536u;if(top>have&&__builtin_wasm_memory_grow(0,(top-have+65535)/65536)==(unsigned long)-1)return 0;return p;}
void*memset(void*p,int c,__SIZE_TYPE__ n){unsigned char*q=p;while(n--)*q++=c;return p;}
void*memcpy(void*d,const void*s,__SIZE_TYPE__ n){unsigned char*a=d;const unsigned char*b=s;while(n--)*a++=*b++;return d;}
typedef struct{int8_t*w;float*s;int r,c;}M; // rows, cols, one scale per row
static M mq[L],mk[L],mv[L],mo[L],mg[L],mu[L],md[L];
static float *n1[L],*n2[L],*n3[L],*n4[L],*nq[L],*nk[L],*on;
static float *cs[2],*sn[2],*x,*h,*a1,*a2,*bq,*bk,*bv,*bo;static int16_t*q16;
X void setm(int kind,int l,int8_t*w,float*s,int r,int c){M m={w,s,r,c};M*t[7]={mq,mk,mv,mo,mg,mu,md};t[kind][l]=m;}
X void setn(int kind,int l,float*p){float**t[6]={n1,n2,n3,n4,nq,nk};if(kind==6)on=p;else t[kind][l]=p;}
X float* buf(void){return x;}
X float* rp(int g,int s){return s?sn[g]:cs[g];}
X int init(void){
 x=(float*)grab(NMAX*D*4);h=(float*)grab(NMAX*FF*4);a1=(float*)grab(NMAX*FF*4);a2=(float*)grab(NMAX*FF*4);
 bq=(float*)grab(NMAX*1024*4);bk=(float*)grab(NMAX*256*4);bv=(float*)grab(NMAX*256*4);bo=(float*)grab(NMAX*1024*4);q16=(int16_t*)grab(NMAX*FF*2);
 for(int i=0;i<2;i++){cs[i]=(float*)grab(NMAX*128*4);sn[i]=(float*)grab(NMAX*128*4);}
 return sn[1]!=0;
}
static inline float hs(v128_t v){return wasm_f32x4_extract_lane(v,0)+wasm_f32x4_extract_lane(v,1)+wasm_f32x4_extract_lane(v,2)+wasm_f32x4_extract_lane(v,3);}
static inline int hi(v128_t v){return wasm_i32x4_extract_lane(v,0)+wasm_i32x4_extract_lane(v,1)+wasm_i32x4_extract_lane(v,2)+wasm_i32x4_extract_lane(v,3);}
static v128_t vexp(v128_t v){
 v=wasm_f32x4_pmin(wasm_f32x4_pmax(v,wasm_f32x4_splat(-87.f)),wasm_f32x4_splat(87.f));
 v128_t n=wasm_f32x4_nearest(wasm_f32x4_mul(v,wasm_f32x4_splat(1.44269504f)));
 v128_t r=wasm_f32x4_sub(wasm_f32x4_sub(v,wasm_f32x4_mul(n,wasm_f32x4_splat(.693359375f))),wasm_f32x4_mul(n,wasm_f32x4_splat(-2.12194440e-4f)));
 static const float c[]={1.9875691500e-4f,1.3981999507e-3f,8.3334519073e-3f,4.1665795894e-2f,1.6666665459e-1f,5.0000001201e-1f};
 v128_t p=wasm_f32x4_splat(c[0]);for(int i=1;i<6;i++)p=wasm_f32x4_add(wasm_f32x4_mul(p,r),wasm_f32x4_splat(c[i]));
 p=wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(wasm_f32x4_mul(p,r),r),r),wasm_f32x4_splat(1.f));
 return wasm_f32x4_mul(p,wasm_i32x4_shl(wasm_i32x4_add(wasm_i32x4_trunc_sat_f32x4(n),wasm_i32x4_splat(127)),23));
}
static void rms(float*o,const float*i,const float*w,int d){
 v128_t s=wasm_f32x4_splat(0);for(int j=0;j<d;j+=4){v128_t v=wasm_v128_load(i+j);s=wasm_f32x4_add(s,wasm_f32x4_mul(v,v));}
 v128_t k=wasm_f32x4_splat(1.f/__builtin_sqrtf(hs(s)/d+1e-6f));
 for(int j=0;j<d;j+=4)wasm_v128_store(o+j,wasm_f32x4_mul(wasm_f32x4_mul(wasm_v128_load(i+j),k),wasm_v128_load(w+j)));
}
static void mul(const M*m,const float*in,float*out,int n){ // out[t][r] = W[r] . in[t]; activations as 12-bit integers
 float sa[NMAX];int c=m->c;
 for(int t=0;t<n;t++){
  const float*p=in+t*c;v128_t mx=wasm_f32x4_splat(0);for(int j=0;j<c;j+=4)mx=wasm_f32x4_pmax(mx,wasm_f32x4_abs(wasm_v128_load(p+j)));
  float a=0;for(int j=0;j<4;j++){float z=((float*)&mx)[j];if(z>a)a=z;}
  sa[t]=a/2047.f;v128_t k=wasm_f32x4_splat(a>0?2047.f/a:0);int16_t*q=q16+t*c;
  for(int j=0;j<c;j+=8)wasm_v128_store(q+j,wasm_i16x8_narrow_i32x4(wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_nearest(wasm_f32x4_mul(wasm_v128_load(p+j),k))),wasm_i32x4_trunc_sat_f32x4(wasm_f32x4_nearest(wasm_f32x4_mul(wasm_v128_load(p+j+4),k)))));
 }
 int R=m->r,G=c/64; // each run of 64 weights has its own scale
 for(int r=0;r<R;r+=4)for(int t=0;t<n;t++){
  const int16_t*q=q16+t*c;const int8_t*w=m->w+(uint32_t)r*c;v128_t f0=wasm_f32x4_splat(0),f1=f0,f2=f0,f3=f0;const float*s=m->s+(uint32_t)r*G;
  for(int g=0;g<G;g++){v128_t s0=wasm_i32x4_splat(0),s1=s0,s2=s0,s3=s0;const int8_t*w0=w+g*64,*w1=w0+c,*w2=w1+c,*w3=w2+c;const int16_t*z=q+g*64;
   for(int j=0;j<64;j+=8){v128_t a=wasm_v128_load(z+j);
    s0=wasm_i32x4_add(s0,wasm_i32x4_dot_i16x8(wasm_i16x8_load8x8(w0+j),a));s1=wasm_i32x4_add(s1,wasm_i32x4_dot_i16x8(wasm_i16x8_load8x8(w1+j),a));
    s2=wasm_i32x4_add(s2,wasm_i32x4_dot_i16x8(wasm_i16x8_load8x8(w2+j),a));s3=wasm_i32x4_add(s3,wasm_i32x4_dot_i16x8(wasm_i16x8_load8x8(w3+j),a));}
   f0=wasm_f32x4_add(f0,wasm_f32x4_mul(wasm_f32x4_convert_i32x4(s0),wasm_f32x4_splat(s[g])));f1=wasm_f32x4_add(f1,wasm_f32x4_mul(wasm_f32x4_convert_i32x4(s1),wasm_f32x4_splat(s[G+g])));
   f2=wasm_f32x4_add(f2,wasm_f32x4_mul(wasm_f32x4_convert_i32x4(s2),wasm_f32x4_splat(s[2*G+g])));f3=wasm_f32x4_add(f3,wasm_f32x4_mul(wasm_f32x4_convert_i32x4(s3),wasm_f32x4_splat(s[3*G+g])));}
  float*o=out+(uint32_t)t*R+r;o[0]=hs(f0)*sa[t];o[1]=hs(f1)*sa[t];o[2]=hs(f2)*sa[t];o[3]=hs(f3)*sa[t];
 }
}
static void rope(float*v,const float*c,const float*s){for(int j=0;j<128;j+=4){v128_t a=wasm_v128_load(v+j),b=wasm_v128_load(v+128+j),C=wasm_v128_load(c+j),S=wasm_v128_load(s+j);wasm_v128_store(v+j,wasm_f32x4_sub(wasm_f32x4_mul(a,C),wasm_f32x4_mul(b,S)));wasm_v128_store(v+128+j,wasm_f32x4_add(wasm_f32x4_mul(b,C),wasm_f32x4_mul(a,S)));}}
X float* layer(int l,int n){ // x holds n token vectors; runs block l in place
 int g=l%6==5;
 for(int t=0;t<n;t++)rms(h+t*D,x+t*D,n1[l],D);
 mul(&mq[l],h,bq,n);mul(&mk[l],h,bk,n);mul(&mv[l],h,bv,n);
 for(int t=0;t<n;t++){for(int k=0;k<4;k++){float*q=bq+t*1024+k*256;rms(q,q,nq[l],256);rope(q,cs[g]+t*128,sn[g]+t*128);}float*q=bk+t*256;rms(q,q,nk[l],256);rope(q,cs[g]+t*128,sn[g]+t*128);}
 for(int t=0;t<n;t++)for(int k=0;k<4;k++){
  const float*q=bq+t*1024+k*256;_Alignas(16) float w[NMAX+4];float mx=-1e30f;
  for(int u=0;u<=t;u++){const float*p=bk+u*256;v128_t s=wasm_f32x4_splat(0);for(int j=0;j<256;j+=4)s=wasm_f32x4_add(s,wasm_f32x4_mul(wasm_v128_load(q+j),wasm_v128_load(p+j)));w[u]=hs(s)/16.f;if(w[u]>mx)mx=w[u];}
  for(int u=t+1;u<=t+4;u++)w[u]=-1e30f;
  float z=0;for(int u=0;u<=t;u+=4)wasm_v128_store(w+u,vexp(wasm_f32x4_sub(wasm_v128_load(w+u),wasm_f32x4_splat(mx))));for(int u=0;u<=t;u++)z+=w[u];
  float*o=bo+t*1024+k*256;for(int j=0;j<256;j+=4)wasm_v128_store(o+j,wasm_f32x4_splat(0));
  for(int u=0;u<=t;u++){v128_t f=wasm_f32x4_splat(w[u]/z);const float*p=bv+u*256;for(int j=0;j<256;j+=4)wasm_v128_store(o+j,wasm_f32x4_add(wasm_v128_load(o+j),wasm_f32x4_mul(f,wasm_v128_load(p+j))));}
 }
 mul(&mo[l],bo,h,n);
 for(int t=0;t<n;t++){float*p=h+t*D;rms(p,p,n2[l],D);for(int j=0;j<D;j+=4)wasm_v128_store(x+t*D+j,wasm_f32x4_add(wasm_v128_load(x+t*D+j),wasm_v128_load(p+j)));rms(p,x+t*D,n3[l],D);}
 mul(&mg[l],h,a1,n);mul(&mu[l],h,a2,n);
 v128_t half=wasm_f32x4_splat(.5f),one=wasm_f32x4_splat(1),c1=wasm_f32x4_splat(.7978845608f),c2=wasm_f32x4_splat(.044715f),two=wasm_f32x4_splat(2);
 for(int j=0;j<n*FF;j+=4){v128_t v=wasm_v128_load(a1+j),y=wasm_f32x4_mul(c1,wasm_f32x4_add(v,wasm_f32x4_mul(c2,wasm_f32x4_mul(v,wasm_f32x4_mul(v,v)))));
  v128_t e=vexp(wasm_f32x4_neg(wasm_f32x4_mul(two,y)));v128_t th1=wasm_f32x4_div(two,wasm_f32x4_add(one,e)); // 1+tanh(y)
  wasm_v128_store(a1+j,wasm_f32x4_mul(wasm_f32x4_mul(wasm_f32x4_mul(half,v),th1),wasm_v128_load(a2+j)));}
 mul(&md[l],a1,h,n);
 for(int t=0;t<n;t++){float*p=h+t*D;rms(p,p,n4[l],D);for(int j=0;j<D;j+=4)wasm_v128_store(x+t*D+j,wasm_f32x4_add(wasm_v128_load(x+t*D+j),wasm_v128_load(p+j)));}
 return x;
}
X void final(int n){for(int t=0;t<n;t++)rms(x+t*D,x+t*D,on,D);}
