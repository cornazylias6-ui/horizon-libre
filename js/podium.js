// Podium : les trois premières voitures rangées sur la ligne, une caméra qui tourne autour, le public et les confettis.
import * as T from 'three';
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Quaternion(),UP=new T.Vector3(0,1,0);
const PL=[[2.9,0,-.1],[-.9,1,-.3],[-1.9,-1,.34]];// avance (m), côté, angle
export class Podium{constructor(world,race,L){this.w=world;this.L=L;this.t=0;this.race=race;this.sv=race.all.map(o=>[o.car,o.car.x,o.car.y,o.car.z,o.car.Q,o.car.yaw,o.car.u,o.car.steer]);this.hid=[];
  const W=Math.min(3.9,world.W*.62);for(const v of[...race.riv,...race.gone||[]])if(!L.includes(v)&&v.g.visible){v.g.visible=false;this.hid.push(v)}
  L.forEach((o,i)=>{const[a,s,r]=PL[i],f=7+a/world.ds,p=world.at(f,s*W),n=world.at(f+1,s*W),l=world.at(f,s*W+1),k=o.car;Z.set(n.x-p.x,n.y-p.y,n.z-p.z).normalize();X.set(l.x-p.x,l.y-p.y,l.z-p.z).normalize();Y.crossVectors(Z,X).normalize();if(Y.y<0)Y.negate();X.crossVectors(Y,Z);M.makeBasis(X,Y,Z);q.setFromRotationMatrix(M).multiply(e.setFromAxisAngle(UP,r));k.x=p.x;k.y=p.y;k.z=p.z;k.Q=[q.x,q.y,q.z,q.w];k.yaw=Math.atan2(p.tx,p.tz)+r;k.u=0;k.V=[0,0,0];k.steer=i===2?-.3:.3;k.braking=false;k.thr=0;k.rpm=900;for(const h of k.wh)h.sl=0});
  const c=world.at(7,0);this.c=new T.Vector3(c.x,c.y,c.z);this.a=Math.atan2(c.tx,c.tz)}
 // caméra : plan rasant devant les trois voitures, puis montée lente
 cam(cam,dt,haut){this.t+=dt;const u=Math.min(1,this.t/7),s=u*u*(3-2*u),a=this.a-.5+s*.92,d=(haut?22:11.4)-s*1.2,h=.8+s*1.3;cam.position.set(this.c.x+Math.sin(a)*d,0,this.c.z+Math.cos(a)*d);cam.position.y=Math.max(this.c.y+h,this.w.height(cam.position.x,cam.position.z)+.4);cam.fov=haut?52:40;cam.near=.3;X.copy(this.c);X.y+=haut?.2:.45;cam.lookAt(X);cam.updateProjectionMatrix()}
 fin(){for(const[k,x,y,z,Q,yaw,u,st]of this.sv)Object.assign(k,{x,y,z,Q,yaw,u,steer:st});for(const v of this.hid)v.g.visible=true}}
