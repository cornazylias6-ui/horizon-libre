// Conduite « simcade » : on pilote la trajectoire et l'angle de la voiture, pas chaque pneu.
// 1. le volant demande un virage, dans la limite d'adhérence ; 2. la caisse vise un angle de glisse ; 3. elle y revient toujours d'elle-même.
// Freiner en tournant serre le virage. Un tête-à-queue ne peut pas s'installer. Le style « Simulation » : même base, moins d'adhérence, arrière qui se place aux gaz, aucune aide.
import {Car as Sim,bump as simBump} from './physics.js';
const G=9.81,cl=(x,a,b)=>x<a?a:x>b?b:x,wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),DROOP=.062,ROAD=1.1,RMIN=4.6;
export class Car extends Sim{
 get sim(){return false}
 reset(i,lat=0){super.reset(i,lat);this.yy=this.y;this.vy=0;this.gp=null;this.dr=this.hb0=this.kn=this.dsg=this.aq=0;this.rd=1}
 rewind(){const o=super.rewind();if(o){this.yy=this.y;this.vy=0;this.gp=null;this.dr=this.kn=0;this.aq=this.u*this.W[1]}return o}
 step(dt,inp){if(this.sim){super.step(dt,inp);this.yy=this.y;this.gp=null;return}
  if(this.gear>this.s.gears)this.gear=this.s.gears;if(!isFinite(this.P[0]+this.V[0]+this.V[2]+this.W[1]))this.reset(this.li||0);
  const s=this.s,m=s.kg,w=this.w,hu=!!this.human,drift=hu&&this.style==='drift',simu=hu&&this.style==='simu',Wh=this.wh;this.pose();let yaw=this.yaw;const fx=Math.sin(yaw),fz=Math.cos(yaw),lx=fz,lz=-fx;let vx=this.V[0],vz=this.V[2],u=vx*fx+vz*fz,v=vx*lx+vz*lz,sp=Math.hypot(vx,vz);
  // sol
  const g=w.ground(this.P[0],this.P[2]);if(g.f!==undefined)this.li=Math.floor(g.f);this.surf=g.road?1:0;this.rd+=cl((g.road?1:0)-this.rd,-dt*4,dt*4);const rd=this.rd,nl=Math.hypot(g.gx,1,g.gz);this.n=[-g.gx/nl,1/nl,-g.gz/nl];
  const h=[0,0,0,0];for(let i=0;i<4;i++){const q=Wh[i],a=(q.f?.5:-.5)*s.wb,b=q.s*s.tr/2,x=this.x+fx*a+lx*b,z=this.z+fz*a+lz*b;let y=w.height(x,z);q.kb=0;if(g.kerb){const la=Math.abs(g.lat+(x-this.P[0])*g.tz-(z-this.P[2])*g.tx)-g.kerb;if(la>-.2&&la<1.2){y+=.028+.012*Math.sin((x*g.tx+z*g.tz)*5.2);q.kb=1}}if(!g.road&&sp>2)y+=(Math.sin(x*1.3+z*.8)+Math.sin(x*.55-z*1.6))*.011*(1-rd);h[i]=q.gy=y;q.gx=x;q.gz=z;q.road=g.road}
  const hm=(h[0]+h[1]+h[2]+h[3])/4,gp=Math.atan((h[0]+h[1]-h[2]-h[3])/2/s.wb),gr=Math.atan(((Wh[0].s>0?1:-1)*(h[0]-h[1])+(Wh[2].s>0?1:-1)*(h[2]-h[3]))/2/s.tr);if(this.gp==null){this.gp=gp;this.gr=gr}
  // hauteur : la voiture colle à la route, et ne décolle que sur une vraie bosse
  const vy=this.vy-20*dt,yf=this.yy+vy*dt;this.air=yf>hm+.13;if(yf<=hm){const ng=cl(u*(h[0]+h[1]-h[2]-h[3])/2/s.wb,-14,14);if(this.vy<-4)this.kick=Math.min(1,-this.vy/12);this.vy+=(ng-this.vy)*Math.min(1,dt*20);this.yy=hm}else{this.vy=vy;this.yy=yf}
  const kp=Math.min(1,dt*(this.air?1.5:16));this.gp+=(gp-this.gp)*kp;this.gr+=(gr-this.gr)*kp;
  // pédales et marche arrière
  let thr=inp.thr,brk=inp.brk;if(this.gear===-1||u<.6&&brk>.1&&thr<.1){if(u<.6&&brk>.05){thr=brk;brk=0;this.gear=-1}else if(thr>.05||u>.6){if(u<-.5&&sp<14){brk=Math.max(thr,brk);thr=0}else this.gear=1}}
  this.thr=thr;this.braking=brk>.05;const rev=this.gear===-1,park=thr<.03&&brk<.05&&sp<.6,st=cl(inp.steer,-1,1),as=Math.abs(st),sg=Math.sign(st);
  // adhérence : latérale en m/s²
  const mud=this.mud=g.road?g.mud||0:0,wet=1-(s.dirt?.12:.18)*(w.wk??(w.wet?1:0)),mu=s.mu*ROAD*(rd+(1-rd)*Math.min(1,.8*(s.dirt||1)))*wet*(1-(s.dirt?.12:.2)*mud)*(g.road?w.map?.grip||1:1);this.mu0=mu;
  const gl0=cl(G*(this.n[0]*lx+this.n[2]*lz),-6,6);this.gl=(this.gl||0)+(gl0-(this.gl||0))*Math.min(1,dt*6);const bk=Math.abs(this.gl)<.35?0:this.gl*Math.sign(st||this.aq||1);
  /* mêmes pneus, mêmes freins, même moteur pour le joueur et les rivaux : gk est repris de la voiture du joueur */const gk=hu?this.gk=drift?1.7:simu?1.58:this.assist?2.02:1.8:this.gk||2.02,trail=Math.min(1,Math.max(brk,inp.hb?.8:0)*as*1.5),A=mu*G*gk*(1+.16*trail)+u*u*(s.aero||.32)*mu/m*.95+Math.max(-1.5,bk*1.35),AB=mu*G*1.42+Math.min(9,u*u*(s.aero||.32)*mu/m*.8);
  const km=this.km=Math.min(1/RMIN,A/Math.max(1,sp*sp));this.lim=Math.atan(s.wb*km);
  // moteur et boîte
  this.shiftT-=dt;const R=rev?-this.ratio[0]*.95:this.ratio[this.gear-1],bs=Math.abs(u)/s.r*30/Math.PI,cb=bs*Math.abs(R),low=(this.gear<2)&&cb<2600,rt=this.shiftT>0?Math.max(1000,this.rpm-dt*9000):Math.max(cb,900+thr*(low?2900:0));this.rpm+=(cl(rt,850,s.red*1.03)-this.rpm)*Math.min(1,dt*22);
  if(this.auto&&this.gear>0&&this.shiftT<=-.15&&!inp.hb){// boîte sport : garde le rapport en virage, rétrograde au freinage, et retrouve d'un coup le bon rapport à la relance
   const g=this.gear,ap=Math.abs(u*this.W[1])>3.5,fr=brk>.1;this.cal=thr<.6&&!ap&&!fr?(this.cal||0)+dt:0;if(cb>s.red*(this.cal>1.2?.6:.955)&&g<s.gears)this.shift(1);else if(g>1){const lim=s.red*(thr>.6?.8:fr?.74:ap?.66:.42);let d=0;while(g-d>1&&bs*this.ratio[g-d-2]<lim)d++;if(d)this.shift(thr>.6?-d:-1)}}
  if(s.turbo){const lag=s.year<1992?.55:s.year<2006?.32:.18,bt=cl((this.rpm-1700)/2100,0,1)*thr;this.bo+=(bt-this.bo)*Math.min(1,dt/(bt>this.bo?lag:.25))}
  const dem=Math.min(1,Math.abs(this.aq)/A),fr=s.front||0,sh=fr>0&&fr<1?1:fr?.62:.7;let dr=this.shiftT>0?0:this.torque(this.rpm)*thr*Math.abs(R)*1.08/s.r/m*(rev&&u<-11?0:1);const tl=(mu*G*1.15+u*u*(s.aero||.32)*mu/m)*sh*Math.sqrt(1-.5*dem*dem);this.spin=cl((dr-tl)/6,0,1)*(sp<18?1:0);dr=Math.min(dr,tl);if(this.air)dr=0;if(thr<.05&&sp>2)dr=-(.35+this.rpm/s.red*.5);if(rev)dr=-dr;
  const slope=-G*Math.sin(this.gp),drag=this.drag*sp*sp/m*(1-this.draft),soft=(1-rd)*(1+sp*.045+Math.max(0,sp-24)*.16)/(s.dirt?1.8:1)+mud*(.5+sp*.028)/(s.dirt||1),bd=this.air?0:brk*Math.min(AB,s.brake*AB)*Math.sqrt(1-.22*dem*dem)+(inp.hb&&u>1?(drift?1.6:3.4):0);
  this.steerIn=st;let r=this.W[1],ax;const d0=u<0&&!rev;
  if(sp<3.2||u<1){// à l'arrêt, en marche arrière, ou renvoyé par un mur : la voiture garde son cap, elle ne pivote jamais vers son rebond// pas d'homme et marche arrière
   u+=(dr+slope*(park?0:1))*dt;const b=(bd+.12+soft*.3)*dt;u=Math.abs(u)<=b?0:u-Math.sign(u)*b;v*=Math.exp(-9*dt);if(park){u*=.9}const kT=st*Math.min(1/RMIN,A/Math.max(1,u*u));r+=cl(kT*u-r,-9*dt,9*dt);yaw+=r*dt;const a=Math.sin(yaw),c=Math.cos(yaw);vx=a*u+c*v;vz=c*u-a*v;this.aq=r*u;this.beta=0;this.dr=0;ax=dr-bd;sp=Math.abs(u)}
  else{let chi=Math.atan2(vx,vz),be=wr(chi-yaw);
   // glisse voulue : frein + volant (léger), frein à main (franc), gaz + volant en style drift (grand angle)
   const ws=cl((sp-7)/6,0,1),ok=hu&&(g.road||drift)&&!this.air;const go=!ok?0:Math.max(cl(((inp.sl??brk*as)-.2)/.5,0,1)*(drift?1:.75),inp.hb?cl((as-.1)/.3,0,1):0,drift?cl((as-.3)/.35,0,1)*cl((Math.max(thr,brk)-.15)/.4,0,1):0)*ws;
   if(go>.05&&sg&&(this.dr<.15||!this.dsg))this.dsg=sg;const same=sg===this.dsg,hold=drift&&sp>8&&this.dr>.2&&thr>.35&&same&&as>.15,t=same?go:0;this.dr+=cl(Math.max(t,hold?this.dr:0)-this.dr,-(same?2.6:3.6)*dt,3.6*dt);this.hb0+=((inp.hb?1:hold?this.hb0:0)-this.hb0)*Math.min(1,dt*3.5);
   const fast=1-.6*cl((sp-24)/30,0,1),po=simu?cl(thr-.35,0,1)*cl((sp-6)/8,0,1)*cl((s.ch/m-.12)/.45,0,1)*(fr>=1?0:fr?.45:1)*fast*.17:0,D=this.dr,bT=-this.aq/A*po-(this.dsg||0)*D*(drift?(.15+.47*as)*fast:.05+.12*as+.3*this.hb0)-(1-D)*(hu?.06:.05)*this.aq/A;
   // trajectoire
   const kT=st*Math.min(sp*sp/RMIN,A),da=kT-this.aq,sl=A*(hu?da*this.aq<0?9:6:9)*dt;this.aq+=cl(da*Math.min(1,dt*(hu?(da*this.aq<0?15:cl(15-sp*.11,8.5,14)):16)),-sl,sl);this.aq=cl(this.aq,-A,A);let cd=this.air?0:this.aq/sp;
   // après un choc, les pneus ramènent la voiture dans son axe au lieu de la laisser pivoter
   this.kn=Math.max(0,this.kn-dt);let kb=hu?8:5.5,cf=0;const er=wr(be-bT);if(this.kn>0&&Math.abs(er)<.5){cf=-er*8;kb=.8}
   const rT=cd+(this.air?0:cl(er,-.62,.62)*kb+(Math.abs(er)>.9?Math.sign(er)*1.2:0));{const ya=hu&&!D&&Math.abs(er)<.3?14:24;r+=cl(rT-r,-ya*dt,ya*dt)};if(this.air)r*=.995;
   const ab=Math.abs(be),ov=Math.max(0,ab-Math.abs(bT)-.15),scr=Math.min(A*.75,ov*A*1.1+ab*A*(drift?.16+.3*(1-fast):.3)*D);
   const f=(d0?0:dr*Math.cos(Math.min(ab,1.2)))+slope-bd-drag-soft-.12-scr;sp=Math.max(0,sp+f*dt);ax=(d0?0:dr)-bd;chi+=(cd+cf)*dt;yaw+=r*dt;vx=Math.sin(chi)*sp;vz=Math.cos(chi)*sp;be=wr(chi-yaw);this.beta=sp>4&&Math.abs(be)<1.6?be:0;this.scr=ab}
  if(this.wt>0){this.wt-=dt;if(sp>=7&&!rev&&g.tx!==undefined&&!(this.dr>.2)){const e=wr(Math.atan2(g.tx,g.tz)-yaw);if(Math.abs(e)>.03&&Math.abs(e)<1.2)yaw+=cl(e*3,-1.1,1.1)*dt}if(sp<7&&thr>.25&&!rev&&g.tx!==undefined){const e=wr(Math.atan2(g.tx,g.tz)-yaw);if(Math.abs(e)>.15&&Math.abs(e)<2.3)yaw+=cl(e*3,-1.5,1.5)*dt}}this.V[0]=vx;this.V[2]=vz;this.V[1]=this.vy;this.W[0]=this.W[2]=0;this.W[1]=r;this.dem=dem;this.esp=0;
  // roues avant : angle visible, elles pointent là où la voiture va
  const sv=cl(Math.atan(s.wb*r/Math.max(sp,2.5))*(rev?-1:1)*(sp<3.2?1:.9)+this.beta*(this.dr>.05?.95:.6)+(sp<3.2?st*.35:st*(hu?.12:.05)),-.62,.62);this.steer+=(sv-this.steer)*Math.min(1,dt*14);
  const kf=Math.min(1,dt*10);this.ax+=(cl(ax,-22,16)-this.ax)*kf;this.ay+=((this.air?0:this.aq)-this.ay)*kf;
  this.P[0]+=vx*dt;this.P[2]+=vz*dt;/* la pente parcourue pendant ce pas : sans elle, la voiture s'enfonce en montée */if(!this.air)this.yy+=(vx*fx+vz*fz)*dt*(h[0]+h[1]-h[2]-h[3])/2/s.wb;this.put(yaw);this.collide(dt);
  // roues : rotation, traces, bruit
  const sb=Math.max(0,Math.abs(this.beta)-.07)*13,lk=brk>.95&&sp>9?.25:0;for(let i=0;i<4;i++){const q=Wh[i],pl=(q.f?1:-1)*s.wb/2*Math.sin(this.gp)+q.s*s.tr/2*Math.sin(this.gr);q.c=DROOP+(this.air?-.05:cl(h[i]-hm-pl,-.05,.07));q.N=this.air?0:q.N0||m*G/4;const om=(inp.hb&&!q.f&&sp>2)?0:u/s.r+(!q.f||fr?this.spin*18*(rev?-1:1):0);q.om=om;q.ang=(q.ang+om*dt)%6283.185;q.sl=this.air?0:Math.max(sb*(q.f?.72:1),dem*1.15+trail*.3+lk,(q.f?0:this.spin*2.6),inp.hb&&!q.f&&sp>3?2.8:0);q.a=q.sl*.09;q.k=0;q.T=80}
  this.slipF=Wh[0].a;this.slipR=Wh[2].a;this.over=0}
 // pose la voiture sur la route
 put(yaw){const a=Math.sin(yaw/2),b=Math.cos(yaw/2),t=-this.gp/2,c=Math.sin(t),d=Math.cos(t),f=Math.sin(this.gr/2),e=Math.cos(this.gr/2);const x=b*c,y=a*d,z=-a*c,w=b*d;this.Q=[x*e+y*f,y*e-x*f,z*e+w*f,w*e-z*f];this.pose();this.P[1]+=this.yy-this.y;this.pose()}
 collide(dt){if(this.sim)return super.collide(dt);this.coll();this.pose()}
 // mur, arbre : on glisse le long, sans rebond ni toupie
 imp(rx,rz,nx,nz,pen){if(this.sim)return super.imp(rx,rz,nx,nz,pen);pen=Math.min(pen,.6);this.P[0]+=nx*pen;this.P[2]+=nz*pen;const V=this.V,vn=V[0]*nx+V[2]*nz;if(vn>=0)return;const e=this.human?.03:vn<-7?.16:.05;let tx=V[0]-nx*vn,tz=V[2]-nz*vn;/* choc de face : une partie de l'élan repart le long de l'obstacle, du côté où la voiture regarde */if(this.human){const tl=Math.hypot(tx,tz),want=-vn*.3;if(tl<want){let a=-nz,b=nx,q=(tl>.6?tx:this.F[0])*a+(tl>.6?tz:this.F[2])*b;if(q<0){a=-a;b=-b}tx=a*want;tz=b*want}}const k=1-Math.min(.3,.012+Math.max(0,-vn-1.5)*.02);V[0]=tx*k-nx*vn*e;V[2]=tz*k-nz*vn*e;this.wt=.25;if(-vn>.9){this.hit=Math.max(this.hit,Math.min(1,-vn/13));this.hp=[this.P[0]+rx,this.yy+.5,this.P[2]+rz]}if(Math.hypot(tx,tz)>3)this.scrape=1}
}
// contact entre voitures : elles se poussent, gardent leur cap, perdent un peu de vitesse
export function bump(a,b){if(a.sim||b.sim)return simBump(a,b);const cx=k=>k.P[0]-k.F[0]*k.zo,cz=k=>k.P[2]-k.F[2]*k.zo,ax=cx(a),az=cz(a),dx=cx(b)-ax,dz=cz(b)-az;if(dx*dx+dz*dz>36||Math.abs(a.P[1]-b.P[1])>1.5)return 0;const ha=(a.s.len||4.5)/2-.05,hb=(b.s.len||4.5)/2-.05,E=(k,h,nx,nz)=>h*Math.abs(k.F[0]*nx+k.F[2]*nz)+k.hw*Math.abs(k.L[0]*nx+k.L[2]*nz);let o=1e9,nx=0,nz=0;
 for(const v of[a.F,a.L,b.F,b.L]){const l=Math.hypot(v[0],v[2])||1,x=v[0]/l,z=v[2]/l,d=dx*x+dz*z,q=E(a,ha,x,z)+E(b,hb,x,z)-Math.abs(d);if(q<=0)return 0;if(q<o){o=q;const s=d<0?-1:1;nx=x*s;nz=z*s}}
 const ma=a.s.kg,mb=b.s.kg,sh=mb/(ma+mb),p=Math.min(o,.14);a.P[0]-=nx*p*sh;a.P[2]-=nz*p*sh;b.P[0]+=nx*p*(1-sh);b.P[2]+=nz*p*(1-sh);
 const vn=(b.V[0]-a.V[0])*nx+(b.V[2]-a.V[2])*nz;a.kn=b.kn=.55;if(vn>=0)return 0;const j=-1.12*vn;a.V[0]-=nx*j*sh;a.V[2]-=nz*j*sh;b.V[0]+=nx*j*(1-sh);b.V[2]+=nz*j*(1-sh);
 const px=ax+dx/2,pz=az+dz/2,y=(a.yy+b.yy)/2+.5;if(-vn>1){a.hp=b.hp=[px,y,pz];const q=Math.min(.8,-vn/13);a.hit=Math.max(a.hit,q);b.hit=Math.max(b.hit,q)}const vt=Math.abs((b.V[0]-a.V[0])*nz-(b.V[2]-a.V[2])*nx);if(vt>2.5)a.scrape=b.scrape=1;return-vn}
