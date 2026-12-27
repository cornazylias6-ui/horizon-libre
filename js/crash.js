// Mouvement de caisse sur les suspensions.
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// caisse sur ressorts : roulis en virage, plongée au freinage, cabrage à l'accélération, avec un léger rebond
const SOFT={'Formule 1':.12,Hypercar:.55,Supercar:.6,'Muscle car':1.5,Compacte:1.35,'Tout-terrain':1.9,Classique:1.45,Rallye:1.25};
export class Lean{constructor(o,cat){this.o=o;this.k=SOFT[cat]||1;this.r=this.p=this.h=this.vr=this.vp=0}
 up(car,dt){const n=Math.max(1,Math.ceil(dt*120)),h=dt/n,on=car.air?0:1,tr=cl(car.ay,-13,13)*.0009*this.k*on,tp=-cl(car.ax,-13,11)*.0011*this.k*on;for(let i=0;i<n;i++){this.vr+=((tr-this.r)*115-this.vr*9.5)*h;this.vp+=((tp-this.p)*130-this.vp*10.5)*h;this.r+=this.vr*h;this.p+=this.vp*h}this.r=cl(this.r,-.022,.022);this.p=cl(this.p,-.03,.03);this.o.rotation.set(this.p,0,this.r);this.o.position.set(this.r*.35,this.y0||0,-this.p*.35)}
 kick(f){this.vr+=(Math.random()-.5)*f*.9;this.vp+=(Math.random()-.5)*f*.6}}
