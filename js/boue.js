// Pistes de rallye : bosses, ornières, boue, flaques et projections. Tout ce qui se voit se sent aussi : la même fonction sert au dessin et aux roues.
import * as T from 'three';
const cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hs=(x,z)=>{const n=Math.sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n)};
const vn=(x,z)=>{const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hs(a,b)*(1-u)+hs(a+1,b)*u)*(1-v)+(hs(a,b+1)*(1-u)+hs(a+1,b+1)*u)*v};
// grandes bosses et tremplins, posés dans le tracé lui-même (seulement en ligne droite) ; zones de boue entre les sauts
export function tracer(P,m){const M=P.length,k=m.bosses,sauts=[],boue=new Float32Array(M),fd=i=>ss(10,24,Math.min(i,M-i));
 const droit=(a,b)=>{for(let j=a;j<=b;j++)if(Math.abs(P[((j%M)+M)%M].k)>.0085)return 0;return 1};
 const dy=new Float32Array(M);for(let i=0;i<M;i++){const s=i*4;dy[i]=fd(i)*k*(.3*Math.sin(s/6.3+1.7*Math.sin(s/90))+.2*Math.sin(s/3.9+2*Math.sin(s/61)))*ss(.03,.012,Math.abs(P[i].k))}
 for(let i=30;i<M-26;i++){if(!droit(i-7,i+13))continue;const h=k*(1.05+.45*hs(i,3));for(let j=-6;j<=4;j++)dy[i+j]=dy[i+j]*.3+h*(j<=0?ss(-6.5,0,j):ss(4.6,0,j));sauts.push(i);i+=34+(hs(i,9)*22|0)}
 for(let i=0;i<M;i++)P[i].y+=dy[i];
 if(m.th?.boue)for(let i=0;i<M;i++){let q=ss(.36,.52,vn(i*.042+5,2.5))*fd(i);for(const s of sauts){const d=i-s;if(d>-9&&d<7)q=0}boue[i]=q}
 return{sauts,boue}}
export const errer=s=>1.0*Math.sin(s*.021)+.55*Math.sin(s*.047+1);
// relief fin : deux ornières qui serpentent, bourrelets, trous et tôle ondulée
export function fin(w,f,lat){const e=Math.abs(lat);if(e>8.4)return 0;const M=w.M;f=((f%M)+M)%M;const i=f|0,B=w.boue,mu=B[i]+(B[(i+1)%M]-B[i])*(f-i),k=w.map.bosses,s=f*w.ds,g=ss(4,12,Math.min(f,M-f))*(1-ss(6.1,8.4,e))*Math.min(1,k*1.15);if(g<=0)return 0;const u=Math.abs(lat-errer(s))-.8,r=Math.exp(-u*u/.075),b=Math.exp(-u*u/.5);
 return g*(-r*(.085+.16*mu)+b*(.04+.07*mu)+(vn(s*.2,lat*.42+40)-.5)*(.17+.1*mu)+.028*Math.sin(s*1.2)*(1-mu)*ss(.45,.65,vn(s*.03,11)))}
// ruban de piste assez fin pour voir les ornières, avec la boue et le creux dans chaque sommet
export function ruban(w,mat){const M=w.M,sub=w.mobile?2:3,N=M*sub,by=[],ps=[],uv=[],bo=[];const rep=Math.round(w.len/24.4),n=15;
 for(let a=0;a<=N;a++){const f=(a%N)/sub,s=f*w.ds,c=errer(s),i=f|0,mu=w.boue[i]+(w.boue[(i+1)%M]-w.boue[i])*(f-i);const L=[-6.12,-4.7,-3.2,c-1.45,c-1.1,c-.8,c-.5,c,c+.5,c+.8,c+1.1,c+1.45,3.2,4.7,6.12];
  for(const l of L){const q=w.at(f,l),d=fin(w,f,l);ps.push(q.x,q.y+d,q.z);uv.push(l/12.2+.5,a/N*rep);bo.push(mu,cl(.5-d*3.4,0,1),Math.abs(l-c)-.8,s)}
  if(a<N){const x=by[a/(40*sub)|0]??=[];for(let j=0;j<n-1;j++){const e=a*n+j;x.push(e,e+1,e+n,e+1,e+n+1,e+n)}}}
 const P=new T.Float32BufferAttribute(ps,3),U=new T.Float32BufferAttribute(uv,2),B=new T.Float32BufferAttribute(bo,4),f=new T.BufferGeometry();f.setAttribute('position',P);f.setIndex(by.flat());f.computeVertexNormals();const no=f.attributes.normal;for(let a=0;a<n;a++)no.setXYZ(N*n+a,no.getX(a),no.getY(a),no.getZ(a));
 const t=new T.Vector3();for(const x of by){const g=new T.BufferGeometry();g.setAttribute('position',P);g.setAttribute('uv',U);g.setAttribute('normal',no);g.setAttribute('bo',B);g.setIndex(x);const b=new T.Box3();for(const i of x)b.expandByPoint(t.fromBufferAttribute(P,i));g.boundingBox=b;g.boundingSphere=b.getBoundingSphere(new T.Sphere());const m=new T.Mesh(g,mat);m.receiveShadow=true;w.sc.add(m)}}
// matière : terre battue, boue luisante et grasse, flaques qui reflètent le ciel dans les creux, traces de pneus dans les ornières
export function matiere(q){q.vertexShader='attribute vec4 bo;varying vec4 vB;\n'+q.vertexShader.replace('void main() {','void main() {vB=bo;');
 q.fragmentShader='varying vec4 vB;float mB,mF,mT;\n'+q.fragmentShader.replace('float gR;void main() {',`float gR;
float gl(vec2 p){p=mat2(.8,.6,-.6,.8)*p;return n2(p*1.7)*.55+n2(mat2(.6,.8,-.8,.6)*p*4.1+7.)*.3+n2(p*9.7+3.)*.15;}
float hB(vec2 p,float u,float s,float t){return gl(p)*.05+t*.012*smoothstep(-.2,.5,sin(s*31.+abs(u)*42.));}
void main() {`).replace('#include <roughnessmap_fragment>',`{float a=n2(vP.xz*.9+4.),b=n2(vP.xz*.23+2.),c=gl(vP.xz);
 mB=smoothstep(.28,.66,vB.x+(a-.5)*.45+(vB.y-.5)*.4);mF=mB*smoothstep(.62,.68,vB.y*.62+b*.42+(a-.5)*.12);
 mT=smoothstep(.2,.12,abs(vB.z))*(1.-smoothstep(12.,34.,length(vViewPosition)));
 diffuseColor.rgb*=.6+.7*c;diffuseColor.rgb*=.86+.3*step(.62,n2(vP.xz*13.));diffuseColor.rgb*=mix(1.16,.6,smoothstep(.42,.86,vB.y));

 {float bd=smoothstep(4.7,6.1,abs(vMapUv.x/3.-.5)*12.2+(c-.5)*2.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.066,.026)*(.5+c*1.3),bd*.85*(1.-mB*.5));}
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.069,.038)*(.5+.95*c)*mix(1.2,.62,smoothstep(.45,.95,vB.y)),mB*.95);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.04,.028,.018),mF);}
#include <roughnessmap_fragment>`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 e=vec2(.05,0.),p=vP.xz;float k=mT*(1.-mF),h=hB(p,vB.z,vB.w,k),fd=1.-smoothstep(14.,60.,length(vViewPosition));
 vec3 g=vec3(hB(p+e,vB.z,vB.w,0.)-h,0.,hB(p+e.yx,vB.z,vB.w,0.)-h);g.xz+=vec2(h-hB(p,vB.z,vB.w,0.));
 float ds=k*.4*cos(vB.w*31.+abs(vB.z)*42.);vec3 dr=normalize(dFdx(vP)*dFdy(vB.w)-dFdy(vP)*dFdx(vB.w)+1e-6);
 vec3 lisse=normalize(mix(normal,nonPerturbedNormal,mB*.7));
 normal=normalize(lisse-(viewMatrix*vec4((g/.05)*(.55+mB*.7)*fd+dr.zyx*vec3(1.,0.,-1.)*ds*fd,0.)).xyz);
 normal=normalize(mix(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),mF));
 roughnessFactor=mix(roughnessFactor,.64,mB);roughnessFactor=mix(roughnessFactor,.04,mF);}`)}
// saleté : un même réglage pour toutes les voitures, elle monte des bas de caisse vers le toit au fil de la piste
export const SALE={value:0},AMB={value:0};// AMB : lumière minimale d'une carrosserie, si celle du ciel manque
export function salir(o,g){const G=o.geometry,p=G.attributes.position;if(!p||G.attributes._sa)return;const M=new T.Matrix4();o.updateMatrix();M.copy(o.matrix);let q=o.parent,w=0;if(/^wheel/.test(o.name))w=1;while(q&&q!==g){if(/^wheel/.test(q.name))w=1;q.updateMatrix();M.premultiply(q.matrix);q=q.parent}
 const n=p.count,A=new Uint8Array(n*4),v=new T.Vector3();for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);A[i*4]=cl(v.x/2.6*255+127,0,255);A[i*4+1]=cl(v.y/2.2*255,0,255);A[i*4+2]=cl(v.z/6.4*255+127,0,255);A[i*4+3]=w*255}G.setAttribute('_sa',new T.BufferAttribute(A,4,true))}
export const saleGL=['varying vec4 vSa;uniform float sale;float sB;float hS(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float nS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hS(i),hS(i+vec2(1,0)),f.x),mix(hS(i+vec2(0,1)),hS(i+1.),f.x),f.y);}\n',
`{sB=0.;if(sale>.01){vec3 p=vec3(vSa.x*2.6,vSa.y*2.2,vSa.z*6.4);vec2 a=vec2(p.z+p.x*.7,p.y+p.x*.4);float n=nS(a*3.1)*.5+nS(a*8.3)*.3+nS(a*21.)*.2,h=vSa.w>.5?.12:p.y/1.5,ar=vSa.w>.5?0.:smoothstep(.32,.05,vSa.z)*.22;sB=smoothstep(.0,.3,sale*1.05+ar*sale-h*1.05+(n-.5)*.85-.1);sB=max(sB,sale*.8*step(.71,nS(a*15.))*smoothstep(1.5,.3,p.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.095,.058)*(.65+.7*n),sB*.93);}}
`];
