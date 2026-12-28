// Mode photo : tourner autour de la voiture au doigt, zoomer, choisir une ambiance, enregistrer l'image.
import * as T from 'three';
const LOOK=[['Naturel',[1,1,1]],['Chaud',[1.14,1.01,.84]],['Froid',[.9,1,1.15]],['Doré',[1.22,1.04,.74]]];
let p=null;const q=new T.Vector3();
export const on=()=>!!p;
export function open(cam,car,root,say,close){const el=document.createElement('div');el.id='pho';el.innerHTML='<div class="zn" aria-label="Glisse pour tourner, pince pour zoomer"></div><div class="pb"><button data-p="x">Retour</button><button data-p="l">Ambiance<small>Naturel</small></button><label>Zoom<input type="range" min="18" max="75" value="38" data-p="z"></label><button class="p" data-p="s">Enregistrer</button></div>';document.body.append(el);
 p={el,cam,car,root,az:car.yaw+2.5,h:.16,d:7,f:38,l:0,old:[cam.fov,cam.position.clone(),cam.quaternion.clone(),cam.layers.mask],say};
 const P=new Map(),zn=el.firstChild;let sp=0;const dist=()=>{const[a,b]=[...P.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
 zn.onpointerdown=e=>{zn.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2)sp=dist()};
 zn.onpointermove=e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const n=dist();p.d=Math.min(16,Math.max(3.2,p.d*sp/n));sp=n}else{p.az-=dx*.007;p.h=Math.min(1.35,Math.max(.03,p.h+dy*.005))}};
 zn.onpointerup=zn.onpointercancel=e=>P.delete(e.pointerId);zn.onwheel=e=>{p.d=Math.min(16,Math.max(3.2,p.d*(1+e.deltaY*.001)))};
 el.querySelector('input').oninput=e=>p.f=+e.target.value;
 el.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.p;if(a==='x'){shut();close()}else if(a==='l'){p.l=(p.l+1)%LOOK.length;e.target.closest('button').lastChild.textContent=LOOK[p.l][0]}else if(a==='s')p.snap=1})}
export function shut(){if(!p)return;const[f,a,b,l]=p.old;p.cam.fov=f;p.cam.position.copy(a);p.cam.quaternion.copy(b);p.cam.layers.mask=l;p.cam.updateProjectionMatrix();p.el.remove();p=null}
// draw : dessine l'image avec l'ambiance choisie ; ground : hauteur du sol
export function tick(draw,ground,cv){const{cam,car}=p,c=Math.cos(p.h);q.set(p.root.position.x,p.root.position.y+.55,p.root.position.z);cam.position.set(q.x+Math.sin(p.az)*c*p.d,q.y+Math.sin(p.h)*p.d,q.z+Math.cos(p.az)*c*p.d);cam.position.y=Math.max(cam.position.y,ground(cam.position.x,cam.position.z)+.22);cam.up.set(0,1,0);cam.lookAt(q);cam.fov=p.f;cam.updateProjectionMatrix();draw(LOOK[p.l][1]);if(p.snap){p.snap=0;const say=p.say;cv.toBlob(async b=>{if(!b)return say('La photo n’a pas pu être créée.');const f=new File([b],'horizon-libre.jpg',{type:'image/jpeg'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);say('Photo enregistrée')}catch(e){if(e.name!=='AbortError')say('Ton navigateur bloque l’enregistrement ici.',2600)}},'image/jpeg',.94)}}
