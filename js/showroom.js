// Garage : studio photo sombre, gris asphalte. Un fond courbe sans arête, un grand plafond lumineux, un sol poli qui reflète la voiture.
import * as T from 'three';import {canvas} from './world.js';
export function showroom(rd,mobile){
 const g=new T.Group(),H=6.4,R=11.4,basic=o=>new T.MeshBasicMaterial(o);
 // fond : ciel de studio, plus clair à l'horizon, raccordé au sol sans couture
 const FOND=[[0,'#2a2e35'],[.1,'#262a30'],[.3,'#22262c'],[.62,'#15181c'],[1,'#0c0e11']];
 const wt=canvas(16,512,(c,w,h)=>{const q=c.createLinearGradient(0,h,0,0);for(const[s,k]of FOND)q.addColorStop(s,k);c.fillStyle=q;c.fillRect(0,0,w,h)});
 const wall=new T.Mesh(new T.CylinderGeometry(R,R,H,72,1,true),basic({map:wt,side:T.BackSide}));wall.position.y=H/2;g.add(wall);
 const ceil=new T.Mesh(new T.CircleGeometry(R,72).rotateX(Math.PI/2),basic({color:'#0c0e11'}));ceil.position.y=H;g.add(ceil);
 // plafond lumineux : un caisson central et deux rampes, seules sources visibles dans les reflets
 const pan=(L)=>{const p=[],ix=[];for(const[x,w,z]of L){const i=p.length/3;p.push(x-w,0,-z,x+w,0,-z,x+w,0,z,x-w,0,z);ix.push(i,i+1,i+2,i,i+2,i+3)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);return q};
 const hexG=pan([[0,1.5,4.6],[-3.6,.22,5.4],[3.6,.22,5.4]]),hexM=basic({color:new T.Color(1.5,1.5,1.5),side:T.DoubleSide}),hex=new T.Mesh(hexG,hexM);hex.position.y=H-.3;g.add(hex);
 // sol : béton ciré clair ; il se fond dans la couleur du mur vers les bords
 const ft=canvas(1024,1024,(c,w)=>{c.fillStyle='#4c4c4c';c.fillRect(0,0,w,w);let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<2600;i++){c.fillStyle=r()<.5?'rgba(0,0,0,.03)':'rgba(255,255,255,.012)';c.beginPath();c.ellipse(r()*w,r()*w,8+r()*60,6+r()*30,r()*3,0,7);c.fill()}});ft.anisotropy=8;
 const fm=new T.MeshLambertMaterial({map:ft,color:new T.Color(.72,.82,1.05),transparent:true,opacity:.8}),floor=new T.Mesh(new T.CircleGeometry(R,72).rotateX(-Math.PI/2),fm);floor.receiveShadow=true;floor.renderOrder=-1;g.add(floor);
 const under=new T.Mesh(new T.CircleGeometry(60,24).rotateX(-Math.PI/2),basic({color:'#121418'}));under.position.y=-4.7;g.add(under);
 const at=canvas(512,512,(c,w)=>{const q=c.createRadialGradient(w/2,w/2,w*.2,w/2,w/2,w/2);q.addColorStop(.62,'rgba(42,46,53,0)');q.addColorStop(.98,'rgba(42,46,53,1)');c.fillStyle=q;c.fillRect(0,0,w,w)});
 const fade=new T.Mesh(new T.CircleGeometry(R,72).rotateX(-Math.PI/2),basic({map:at,transparent:true,depthWrite:false}));fade.position.y=.004;fade.renderOrder=0;g.add(fade);
 // lumière des reflets : caissons vifs, murs plus sombres que le décor visible pour bien dessiner les volumes
 const es=new T.Scene(),add=(geo,col,y,x=0,z=0)=>{const m=new T.Mesh(geo,basic({color:col,side:T.DoubleSide}));m.position.set(x,y,z);es.add(m);return m};
 add(new T.SphereGeometry(14,32,20),new T.Color(.16,.19,.18),0);add(hexG,new T.Color(9,9.2,9.6),3.3);
 const bande=(ry,w,k)=>{const m=add(new T.PlaneGeometry(w,1.5),new T.Color(k,k,k*1.03),1.7);m.position.set(Math.sin(ry)*9,1.7,Math.cos(ry)*9);m.lookAt(0,1.7,0)};bande(1.2,7,1.5);bande(-1.9,9,1.15);bande(.1,2.2,1.2);bande(3.3,5,.9);
 add(new T.CircleGeometry(14,40).rotateX(-Math.PI/2),new T.Color(.2,.22,.21),-.9);add(new T.RingGeometry(9,14,40).rotateX(-Math.PI/2),new T.Color(.12,.13,.15),-.6);
 const tmn=rd.toneMapping;rd.toneMapping=T.NoToneMapping;const pm=new T.PMREMGenerator(rd),env=pm.fromScene(es,.008,.1,60).texture;pm.dispose();rd.toneMapping=tmn;
 const key=new T.DirectionalLight('#fff4e0',2.3);key.position.set(1.6,8,1.4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=12;key.shadow.normalBias=.03;key.shadow.bias=-.0005;Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:14});g.add(key);
 const lm=[wall,ceil,under,fade].map(o=>[o.material,o.material.color.clone()]);
 let dq=1;const vus=[wall,ceil,under,fade,floor,hex],kc=key.color.clone();
 // le quai emprunte la lampe du garage : le nombre de lumières ne change pas, rien n'est recompilé
 return{g,env,hexM,hex,quai(on){for(const o of vus)o.visible=!on;const c=key.shadow.camera,r=on?8:4;c.left=c.bottom=-r;c.right=c.top=r;c.far=on?30:14;c.updateProjectionMatrix();key.color.copy(on?new T.Color('#e4edff'):kc);key.position.set(...(on?[5.5,11,5.5]:[1.6,8,1.4]));key.target.position.set(0,0,on?-3:0);key.target.updateMatrixWorld();dq=on?1.05:1;key.intensity=2.3*dq},dim(k){const q=k<1?k*k*.55+k*.45:k;hexM.color.setScalar(1.5*q);for(const[m,c]of lm)m.color.copy(c).multiplyScalar(q);key.intensity=2.3*q*dq}}}
