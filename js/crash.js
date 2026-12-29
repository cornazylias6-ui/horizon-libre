// Mouvement de caisse sur les suspensions.
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// caisse sur ressorts : roulis en virage, plongée au freinage, cabrage à l'accélération, avec un léger rebond
const SOFT={'Formule 1':.12,Hypercar:.55,Supercar:.6,'Muscle car':1.5,Compacte:1.35,'Tout-terrain':1.9,Classique:1.45,Rallye:1.25};
export class Lean{constructor(o,cat,gd=.15){this.o=o;this.k=(SOFT[cat]||1)*Math.min(1,.35+gd*4.5);this.r=this.p=this.h=this.vr=this.vp=0}
 up(car,dt){/* pilote : regard vers le virage, tête chargée par les accélérations */const t=this.pil;if(t){const k=Math.min(1,dt*6);t.y+=(cl((car.steer||0)*1.5,-.5,.5)-t.y)*k;t.z+=(cl((car.ay||0)*.011,-.16,.16)-t.z)*k;t.x+=(cl(-(car.ax||0)*.009,-.08,.13)-t.x)*k}const n=Math.max(1,Math.ceil(dt*120)),h=dt/n,on=car.air?0:1,tr=cl(car.ay,-18,18)*.0023*this.k*on,tp=-cl(car.ax,-14,11)*.0019*this.k*on,vy=car.vy||0,dv=cl(vy-(this.oy??vy),-1.5,1.5);this.oy=vy;this.vh=(this.vh||0)-dv*.55;for(let i=0;i<n;i++){this.vr+=((tr-this.r)*115-this.vr*9.5)*h;this.vp+=((tp-this.p)*130-this.vp*10.5)*h;this.r+=this.vr*h;this.p+=this.vp*h;this.vh+=(-this.h*170-this.vh*11)*h;this.h+=this.vh*h}this.r=cl(this.r,-.055,.055);this.p=cl(this.p,-.034,.034);this.h=cl(this.h,-.035,.06);this.o.rotation.set(this.p,0,this.r);this.o.position.set(this.r*.35,(this.y0||0)+this.h,-this.p*.35)}
 kick(f){this.vr+=(Math.random()-.5)*f*.9;this.vp+=(Math.random()-.5)*f*.6}}
