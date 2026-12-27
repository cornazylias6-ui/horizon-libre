// Convertit un GLB Sketchfab en voiture de jeu : body + 4 roues centrées, avant = +Z, mètres réels.
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,quantize,textureCompress,simplifyPrimitive,prune,dedup} from '@gltf-transform/functions';import {MeshoptSimplifier as S} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await S.ready;const U='/root/.claude/uploads/2e695de5-cff2-58ff-a1a4-51b16538a0ec/',OUT=process.argv[2];
const C={
 porsche:{f:'866d84f3-free_1975_porsche_911_930_turbo_1.glb',wb:2.272,drop:/^(material_0|coat|930_wunderbaum)$/,paint:/^paint$/,glass:/^glass$/,tire:/^930_tire$/,rim:/^930_rim$/,copyRear:1,keep:30000},
 skyline:{f:'27b47561-nissan_skyline_r34_gt-r.glb',wb:2.665,paint:/^Material\.001$/,glass:/^Material\.006$/,tire:/^Material\.010$/,rim:/^Material\.012$/},
 subaru:{f:'f76e93a2-subaru_impreza_wrx_sti_2004_custom.glb',wb:2.54,paint:/^Car_Paint$/,glass:/^Window$/,tire:/^Tire$/,rim:/^material_20$/,wheelNode:/^(Tire|Rim)/},
 supra:{f:'b66130a0-toyota_supra_mk_iv_1994.glb',wb:2.55,paint:/CAR_PAINT/,glass:/WINDOWS/,tire:/_TIRE/,rim:/_RIM/},
 challenger:{f:'29cd8405-free__dodge_challenger_srt.glb',wb:2.946,paint:/^Carosserie$/,glass:/^Material\.001$/,tire:/^Tire$/,rim:/^RIMS_BLACK$/,wheelMat:/^(Material\.012|visse\.001|Material)$/},
 rx7:{f:'6b302d6a-mazda_rx-7_fd.glb',wb:2.425,paint:/^Material\.007$/,glass:/^Material\.001$/,tire:/^Material\.011$/,rim:/^Material\.014$/,wheelMat:/^Material\.015$/},
 ccx:{f:'e73e6979-2007_koenigsegg_ccx_no_roof.glb',wb:2.66,front:[-2.45,-.31],drop:/^Material\.00[123]$/,paint:/^body_color$/,glass:/^glass$/,tire:/^tyre$/,rim:/^rims$/},
 mustang:{f:'492c8f38-1965_ford_mustang_convertible.glb',wb:2.743,atlas:1,paint:/^PAINT$/,glass:/^surfaceShader11SG$/,tire:/^WHEEL$/,rim:/^RIM$/,tex:2048},
 aston:{f:'8d63ecdd-aston_martin_bulldog.glb',wb:2.77,drop:/^Scene/,paint:/^CarPaint1$/,glass:/^Windows$/,tire:/^TIRE$/,rim:/^material$/}};
const id=process.argv[3],c=C[id];const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(U+c.f);
const B={};const mul=(m,x,y,z,w)=>[m[0]*x+m[4]*y+m[8]*z+m[12]*w,m[1]*x+m[5]*y+m[9]*z+m[13]*w,m[2]*x+m[6]*y+m[10]*z+m[14]*w];
const tris=[];
for(const n of doc.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;let M=n.getWorldMatrix();if(c.front){const l=Math.hypot(...c.front),z=c.front[1]/l,x=c.front[0]/l;const R=(a,b,d)=>[z*a-x*d,b,x*a+z*d];const o=[];for(let i=0;i<4;i++){const v=R(M[i*4],M[i*4+1],M[i*4+2]);o.push(...v,M[i*4+3])}M=o}let pn='';let q=n;while(q){pn=q.getName()+'/'+pn;q=q.getParentNode?.()}
 const det=M[0]*(M[5]*M[10]-M[9]*M[6])-M[4]*(M[1]*M[10]-M[9]*M[2])+M[8]*(M[1]*M[6]-M[5]*M[2]);
 for(const p of me.listPrimitives()){const mt=p.getMaterial(),mn=mt.getName();if(c.drop?.test(mn))continue;const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),T=p.getAttribute('TEXCOORD_0'),I=p.getIndices();
  const wheel=c.tire.test(mn)||c.rim.test(mn)||c.wheelMat?.test(mn)||(c.wheelNode&&pn.split('/').some(s=>c.wheelNode.test(s)));
  tris.push({mt,mn,P,N,T,I,M,wheel,flip:det<0})}}
if(c.atlas){const im=await sharp(Buffer.from(doc.getRoot().listMaterials().find(m=>m.getName()==='surfaceShader9SG').getBaseColorTexture().getImage())).resize(1024,1024).removeAlpha().raw().toBuffer();const px=(u,v)=>{const x=Math.min(1023,Math.max(0,(u%1+1)%1*1024|0)),y=Math.min(1023,Math.max(0,(v%1+1)%1*1024|0)),k=(y*1024+x)*3;return[im[k],im[k+1],im[k+2]]};
 const mw=doc.getRoot().listMaterials().find(m=>m.getName()==='surfaceShader9SG');const pm=mw.clone().setName('PAINT').setBaseColorTexture(null).setBaseColorFactor([.012,.025,.11,1]).setMetallicRoughnessTexture(null).setOcclusionTexture(null),wm=mw.clone().setName('WHEEL');
 const V=new Map(),par=[];const fd=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a};const all=[];for(const t of tris.splice(0)){const n=t.I.getCount();for(let i=0;i<n;i+=3){const ids=[],ps=[];for(let j=0;j<3;j++){const a=t.I.getScalar(i+j),p=mul(t.M,...t.P.getElement(a,[]),1),k=p.map(q=>q.toFixed(2)).join();let id=V.get(k);if(id===undefined){id=par.length;par.push(id);V.set(k,id)}ids.push(id);ps.push(p)}par[fd(ids[0])]=fd(ids[1]);par[fd(ids[1])]=fd(ids[2]);all.push({t,i,id:ids[0],ps})}}
 const bb=new Map();for(const q of all){const r=fd(q.id);let b=bb.get(r);if(!b)bb.set(r,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9,0]);b[6]++;for(const p of q.ps)for(let j=0;j<3;j++){b[j]=Math.min(b[j],p[j]);b[j+3]=Math.max(b[j+3],p[j])}}
 const ty=[...bb.values()].filter(b=>{const h=b[4]-b[1],l=b[5]-b[2],w=b[3]-b[0];return h>9&&h<15&&Math.abs(h-l)<.6&&w<6&&b[1]<1.5});console.log('pneus',ty.map(b=>b.map(x=>+x.toFixed(1)).join()).join(' | '));const inW=b=>ty.find(w=>b[0]>w[0]-1&&b[3]<w[3]+1&&b[1]>w[1]-.3&&b[4]<w[4]+.3&&b[2]>w[2]-.3&&b[5]<w[5]+.3);
 for(const q of all){const b=bb.get(fd(q.id)),w=inW(b),t=q.t;let mt=t.mt,wheel=false;if(t.mn==='surfaceShader9SG'){if(w){mt=wm;wheel=true}else{const uv=[0,0];for(let j=0;j<3;j++){const e=t.T.getElement(t.I.getScalar(q.i+j),[]);uv[0]+=e[0]/3;uv[1]+=e[1]/3}const[R,G,B2]=px(...uv);if(B2>R*1.9&&B2>G*1.35&&B2>28)mt=pm}}const ix=[0,1,2].map(j=>t.I.getScalar(q.i+j));tris.push({...t,mt,mn:mt.getName(),I:{getCount:()=>3,getScalar:k=>ix[k]},wheel})}}
// moyeux depuis les pneus
const box={};const key=(x,z)=>(z>cz?'F':'R')+(x>cx?'L':'R');let cx=0,cz=0,cnt=0;const all=[1e9,-1e9,1e9,-1e9];
for(const t of tris)if(c.tire.test(t.mn))for(let i=0;i<(t.I?t.I.getCount():t.P.getCount());i++){const e=t.P.getElement(t.I?t.I.getScalar(i):i,[]);const p=mul(t.M,...e,1);all[0]=Math.min(all[0],p[0]);all[1]=Math.max(all[1],p[0]);all[2]=Math.min(all[2],p[2]);all[3]=Math.max(all[3],p[2])}
cx=(all[0]+all[1])/2;cz=(all[2]+all[3])/2;
for(const t of tris)if(c.tire.test(t.mn))for(let i=0;i<(t.I?t.I.getCount():t.P.getCount());i++){const p=mul(t.M,...t.P.getElement(t.I?t.I.getScalar(i):i,[]),1),k=key(p[0],p[2]);const b=box[k]??=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let j=0;j<3;j++){b[j]=Math.min(b[j],p[j]);b[j+3]=Math.max(b[j+3],p[j])}}
const hub={};for(const k in box){const b=box[k];hub[k]=[0,1,2].map(j=>(b[j]+b[j+3])/2)}
const wb=((hub.FL[2]+hub.FR[2])-(hub.RL[2]+hub.RR[2]))/2,s=c.wb/wb,r=(box.RL[4]-box.RL[1])/2*s,ox=(hub.RL[0]+hub.RR[0])/2,oz=(hub.FL[2]+hub.FR[2]+hub.RL[2]+hub.RR[2])/4,oy=Math.min(...Object.values(box).map(b=>b[1]));
for(const k in hub)hub[k]=[(hub[k][0]-ox)*s,(hub[k][1]-oy)*s,(hub[k][2]-oz)*s];
const push=(part,mt,v)=>{const b=(B[part]??=new Map());let g=b.get(mt);if(!g)b.set(mt,g={p:[],n:[],t:[]});g.p.push(...v[0]);g.n.push(...v[1]);g.t.push(...v[2])};
for(const t of tris){const n=t.I?t.I.getCount():t.P.getCount();for(let i=0;i<n;i+=3){const vs=[];let mx=0,mz=0;for(let j of t.flip?[0,2,1]:[0,1,2]){const a=t.I?t.I.getScalar(i+j):i+j;const p=mul(t.M,...t.P.getElement(a,[]),1);p[0]=(p[0]-ox)*s;p[1]=(p[1]-oy)*s;p[2]=(p[2]-oz)*s;const q=mul(t.M,...(t.N?t.N.getElement(a,[]):[0,1,0]),0),l=Math.hypot(...q)||1;mx+=p[0]/3;mz+=p[2]/3;vs.push([p,q.map(x=>x/l),t.T?t.T.getElement(a,[]):[0,0]])}
  let part='body';if(t.wheel){part='wheel_'+(mz>0?'F':'R')+(mx>0?'L':'R');const h=hub[part.slice(6)];for(const v of vs)v[0]=[v[0][0]-h[0],v[0][1]-h[1],v[0][2]-h[2]]}
  for(const v of vs)push(part,t.mt,v)}}
if(c.copyRear){B.wheel_FL=B.wheel_RL;B.wheel_FR=B.wheel_RR}
const buf=doc.createBuffer(),root=doc.createNode('car'),scene=doc.createScene('car').addChild(root);
for(const part in B){const me=doc.createMesh(part);for(const [mt,g] of B[part]){const mk=(a,ty)=>doc.createAccessor().setArray(new Float32Array(a)).setType(ty).setBuffer(buf);const p=doc.createPrimitive().setMaterial(mt).setAttribute('POSITION',mk(g.p,'VEC3')).setAttribute('NORMAL',mk(g.n,'VEC3'));
  if([mt.getBaseColorTexture(),mt.getNormalTexture(),mt.getMetallicRoughnessTexture(),mt.getEmissiveTexture(),mt.getOcclusionTexture()].some(Boolean))p.setAttribute('TEXCOORD_0',mk(g.t,'VEC2'));me.addPrimitive(p)}
 root.addChild(doc.createNode(part).setMesh(me).setTranslation(part=='body'?[0,0,0]:hub[part.slice(6)]))}
for(const sc of doc.getRoot().listScenes())if(sc!==scene)sc.dispose();for(const n of doc.getRoot().listNodes())if(n!==root&&n.getParentNode?.()!==root)n.dispose();doc.getRoot().setDefaultScene(scene);
for(const m of doc.getRoot().listMaterials()){const n=m.getName();m.setExtras({src:n});m.setExtension('KHR_materials_transmission',null);if(c.paint.test(n))m.setName('PAINT');else if(c.glass.test(n))m.setName('GLASS');else if(c.rim.test(n))m.setName('RIM');else if(c.tire.test(n))m.setName('TIRE');m.setNormalTexture(c.tire.test(n)?m.getNormalTexture():m.getNormalTexture())}
await doc.transform(prune(),dedup(),weld());
const count=()=>doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((a,p)=>a+p.getIndices().getCount()/3,0);const t0=count();
for(const me of doc.getRoot().listMeshes())for(const p of me.listPrimitives()){const n=p.getIndices().getCount()/3,w=me.getName()!='body';const max=w?5000:p.getMaterial().getName()=='PAINT'?80000:(c.keep||(c.atlas?90000:22000));if(n>max)simplifyPrimitive(p,{simplifier:S,ratio:max/n,error:w?.008:.0004,lockBorder:false})}
await doc.transform(prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[c.tex||1024,c.tex||1024],quality:86}),quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12}));
const o=`${OUT}/${id}.glb`;await io.write(o,doc);console.log(id,'tris',t0,'->',count(),(fs.statSync(o).size/1e6).toFixed(2)+'MB','r',r.toFixed(3),'hubs',JSON.stringify(hub,(k,v)=>typeof v=='number'?+v.toFixed(3):v));
