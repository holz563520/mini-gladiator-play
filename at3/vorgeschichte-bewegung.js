'use strict';
// WAS DIE DATEI TUT: Flüssige Bewegungen im Film (INTRO_FAHRPLAN.md, VB5-1), window.VGBEW: schließt Gangarten (gangarten.js), Hiebe nach Können (koennen-stufen.js) und Stürze (sturz-fx.js) aus 1.0 ohne echten Kampf an die Filmfiguren an.
// · VGBEW.neu(gladiator,{stufe:1–10,x,y,blick}) liefert eine Filmfigur f. f.gehe(x,'walk'|'guard'|'jog'|'sprint'|'back',{y}) läuft hin, läuft an und bremst rechtzeitig; f.schlag({art,ausholen,schwung,treffer(){}}) holt aus, trifft bei 55 % des Schwungs
//   und schwingt nach; f.getroffen({kraft,taumeln}), f.sturz({seite,liegen}), f.aufstehen(), f.knie(sek), f.block(sek), f.haltung({m:{x,y},o:{x,y},a}) = freie Armhaltung (Hände in Figurenmaß, a Waffenwinkel), f.haltung(null) löst sie. Je Filmschritt f.schritt(dt), malen mit f.malen(g).
// · Kein Ruck: jede Haltung läuft durch einen Glätter. Wechselt die Bewegung (Gehen → Schlagen, Treffer → Taumeln, Fallen → Liegen), bleibt der Abstand zur alten Haltung stehen und klingt weich ab. Er hängt sich an M.fallFx.pose, nur für Filmfiguren.
// · Füße: die Beine laufen nach dem wirklich zurückgelegten Weg (M.updateLocomotion), Schrittlänge passt also immer zum Tempo.
// 1.0-Dateien bleiben unverändert. Braucht sturz-fx, gangarten, koennen-stufen (TEILE).
(()=>{
const VG=window.VG,{cl,sm,mix}=VG,M=window.MG,TEILE=['sturz-fx','gangarten','koennen-stufen'];
const wd=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
let an=false;
// ---------- Glätter ----------
const lageVon=a=>[a.down?'d':'',a.g.dead?'t':'',a.fallTimer>0?(a.fallTimer<(a.riseDuration||1.25)?'r':'f'):'',a.kneeTimer>0?'k':'',a.wind>0?'w'+a.technique:'',a.swing>0?'s':'',a.stagger>0?'u':'',a.block?'b':'',a._film?.pose?'c'+a._film.pose.n:'',a.state].join('|');
const DAUER=(neu,alt)=>/\|s\|/.test(neu)&&/w/.test(alt)?.07:/f/.test(neu)?.16:/r/.test(neu)?.2:/w/.test(neu)?.22:/\|c\d/.test(neu)?.45:.24;// in den Schwung hinein kurz, sonst sitzt der Treffer nicht
// Je Kanal: rest = Abstand zur alten Haltung, ab wann er abklingt. Springt 1.0 selbst (Knien, erster Schritt), fängt derselbe Weg auch das auf
function glatt(F,n,v,winkel){const o=F.aus[n],r0=F.roh[n],dt=F.uhr-F.rohZ,sprung=r0!=null&&!F.schwung&&Math.abs(winkel?wd(v,r0):v-r0)>(winkel?.12+9*dt:n[1]==='f'||n[1]==='k'?1.1+420*dt:.8+190*dt);if(F.neu||sprung||F.rest[n]==null){F.rest[n]=o==null?0:winkel?wd(o,v):o-v;F.seit[n]=F.neu?F.t0:F.uhr;F.lang[n]=sprung&&!F.neu?.2:F.d;}
 const r=v+F.rest[n]*(1-sm((F.uhr-F.seit[n])/F.lang[n]));F.aus[n]=r;F.neuRoh[n]=v;return r;}
function haltung(a,zeit,fx){const F=a._film,l=lageVon(a);if(F.letzte&&F.letzte!==a)for(const k in F.letzte)if(k[0]==='_'&&k!=='_film')a[k]=F.letzte[k];/* 1.0 merkt sich am gezeichneten Abbild, welcher Hieb gerade läuft; ans nächste weiterreichen */F.letzte=a;
 if(F.lage!==l){F.d=DAUER(l,F.lage||'');F.lage=l;F.t0=F.uhr;F.neu=true;F.neuZ=zeit;}else if(F.wechsel){F.neu=true;F.neuZ=zeit;}else if(F.neuZ!==zeit)F.neu=false;F.wechsel=false;F.k=1-sm((F.uhr-F.t0)/F.d);F.schwung=a.swing>0;if(F.bildUhr!==F.uhr){Object.assign(F.roh,F.neuRoh);F.rohZ=F.bildUhr??F.uhr;F.bildUhr=F.uhr;}
 const s=(n,v,w)=>glatt(F,n,v,w),o=fx||{T:null,S:false,C:false,hold:true,sh:0,hx:0,hy:0,lift:v=>v,tilt:v=>v,tx:v=>v,lean:v=>v,leg:(q,h,f,k,ft)=>ft,hands:()=>null};
 return {T:o.T,S:o.S,C:o.C,hold:o.hold,sh:o.sh,hx:s('hx',o.hx||0),hy:s('hy',o.hy||0),lift:v=>s('lift',o.lift(v)),tilt:v=>F.neig=s('tilt',o.tilt(v),1),tx:v=>s('tx',o.tx(v)),lean:v=>s('lean',o.lean(v)),
  leg(q,h,f,k,ft){const t=o.leg(q,h,f,k,ft);f.x=s(q+'fx',f.x);f.y=s(q+'fy',f.y);k.x=s(q+'kx',k.x);k.y=s(q+'ky',k.y);const dx=k.x-h.x,dy=k.y-h.y,d=Math.hypot(dx,dy)||1;if(d>17.5){k.x=h.x+dx/d*17.5;k.y=h.y+dy/d*17.5;}F[q]={x:f.x,y:f.y};return s(q+'ft',t,1);},
  hands(m,of,w,sh){const p=F.pose&&!(a.wind>0||a.swing>0)?F.pose:null,r=p?{m:p.m||m,o:p.o||of,a:p.a??w,front:p.vorn}:o.hands(m,of,w,sh)||{m,o:of,a:w},R={m:{x:s('mx',r.m.x),y:s('my',r.m.y)},o:{x:s('ox',r.o.x),y:s('oy',r.o.y)},a:s('wa',r.a,1),front:r.front};return R;}};}
function anschliessen(){if(an)return;an=true;const alt=M.fallFx.pose;M.fallFx.pose=(a,z)=>{const fx=alt(a,z);return a._film?haltung(a,z,fx):fx;};M.skillMoves.active=true;M.gait.active=true;if(!M.practiceYard)M.practiceYard=null;}

// ---------- Filmfigur ----------
const MASS=.6;// Filmeinheiten → Einheiten des 1.0-Ludus, in denen die Beine rechnen
function neu(g,o={}){anschliessen();const a=VG.akteur(g,{x:o.x||0,y:o.y||0,a:o.blick<0?Math.PI:0,seed:o.saat??3,team:o.team||0,_ks:{prev:'',n:0,cur:null},_ksLevel:o.stufe,_ksDev:false,gaitW:{stand:1,walk:0,guard:0,jog:0,sprint:0,side:0,back:0},gaitC:o.kampf?1:0});
 const F=a._film={aus:{},rest:{},lage:null,t0:-9,d:.2,k:0,neu:false,roh:{},neuRoh:{},rohZ:0,seit:{},lang:{},uhr:0,wechsel:false},f={a,F,weg:null,takt:null,dreh:1,blick:o.blick<0?-1:1};
 const RUHE={walk:.42,guard:.58,jog:1,sprint:1.45,back:.62};
 f.gehe=(x,art='walk',q={})=>{f.weg={x,y:q.y??a.y,art,fertig:q.fertig,blick:q.blick};return f;};f.halt=()=>{f.weg=null;return f;};
 f.dreheZu=s=>{if(s!==f.blick){f.blick=s;f.dreh=-1;}return f;};// Umdrehen: schmal werden, spiegeln, breit werden (.18 s)
 f.schlag=(q={})=>{const w=q.ausholen??.36,s=q.schwung??.34;a.technique=a.swingKind=q.art||'slash';a.attackVariant=q.richtung||0;a.wind=a.windMax=w;a.swingMax=s;a.swing=0;a.state='attack';f.takt={art:'schlag',s,treffer:q.treffer,da:false,fertig:q.fertig};return f;};
 f.getroffen=(q={})=>{a.hit=.23;a.facePain=q.schmerz??1;if(q.taumeln){a.stagger=a.staggerMax=q.taumeln;a.staggerDir=q.richtung??(f.blick>0?Math.PI:0);}a.wind=a.swing=0;f.takt=null;if(q.stoss)f.stoss={v:q.stoss*(q.richtung??-f.blick)};return f;};
 f.sturz=(q={})=>{a.fallSide=q.seite??-1;a.riseDuration=q.hoch||1.3;a.fallDuration=a.fallTimer=a.riseDuration+(q.liegen??1.2)+.9;f.bleibt=q.liegen===Infinity;if(f.bleibt)a.fallDuration=a.fallTimer=a.riseDuration+2;a.state='falling';a.wind=a.swing=a.stagger=0;f.weg=f.takt=null;return f;};
 f.aufstehen=()=>{f.bleibt=false;if(a.fallTimer>a.riseDuration)a.fallTimer=a.riseDuration-.001;return f;};
 f.knie=(sek=1.5)=>{a.kneeRise=1.05;a.kneeDuration=a.kneeTimer=.4+sek+a.kneeRise;a.state='kneeling';f.weg=null;return f;};
 let pn=0;f.haltung=p=>{F.pose=p?{...p,n:++pn}:null;return f;};
 f.block=(sek=.4)=>{a.block=true;f.blockZeit=sek;return f;};
 f.schritt=dt=>{if(!(dt>0))return;for(const k of ['hit','stagger','facePain','kneeTimer'])if(a[k]>0)a[k]=Math.max(0,a[k]-dt);if(f.blockZeit>0&&(f.blockZeit-=dt)<=0)a.block=false;
  if(f.dreh<1){f.dreh=Math.min(1,f.dreh+dt/.09);if(f.dreh>=0){a.a=f.blick<0?Math.PI:0;}}
  if(a.fallTimer>0){const h=a.riseDuration;a.fallTimer=Math.max(0,a.fallTimer-dt);if(f.bleibt)a.fallTimer=Math.max(h+.02,a.fallTimer);a.state=a.fallTimer<=0?'idle':a.fallTimer<h?'rising':'falling';}
  if(a.state==='kneeling'&&!(a.kneeTimer>0))a.state='idle';
  const t=f.takt;if(t){if(a.wind>0){/* 1.0 reißt den Arm im ersten Bild hoch (1−(1−w)³); hier so verzerrt, dass er weich anzieht */t.u=(t.u||0)+dt/a.windMax;if(t.u>=1){a.wind=0;a.swing=a.swingMax;}else a.wind=Math.max(1e-4,a.windMax*Math.cbrt(1-sm(t.u)));}else if(a.swing>0){a.swing=Math.max(0,a.swing-dt);if(!t.da&&1-a.swing/a.swingMax>=.55){t.da=true;t.treffer?.();}if(a.swing<=0){f.takt=null;a.state='idle';t.fertig?.();}}}
  // Laufen: die Tempophysik von 1.0 (puppet), rechtzeitig bremsen, nie über das Ziel hinaus
  const ox=a.x,oy=a.y,frei=!(a.fallTimer>0)&&!(a.kneeTimer>0)&&!(a.wind>0)&&!(a.swing>0)&&!(a.stagger>0);let w=f.weg;
  const base=(o.tempo||150),soll=w&&frei?base*RUHE[w.art]:0;f.v=f.v||0;const acc=base*2.1,brems=base*3.2;let rest=0,ux=0,uy=0;if(w){const dx=w.x-a.x,dy=w.y-a.y;rest=Math.hypot(dx,dy);ux=dx/(rest||1);uy=dy/(rest||1);f.ux=ux;f.uy=uy;const s=w.art==='back'?-Math.sign(dx):Math.sign(dx);if(w.blick)f.dreheZu(w.blick);else if(s&&Math.abs(dx)>6)f.dreheZu(s);}
  const v0=f.v,zielV=w&&frei?Math.min(soll,Math.sqrt(2*brems*.75*Math.max(0,rest-.2))):0;f.v=zielV>f.v?Math.min(zielV,f.v+acc*dt):Math.max(zielV,f.v-brems*dt);const st=(v0+f.v)/2*dt;
  if(w&&frei&&(rest<=.6||rest<=st)){a.x=w.x;a.y=w.y;f.v=0;f.weg=null;w.fertig?.();}else if(st>0){a.x+=(f.ux||0)*st;a.y+=(f.uy||0)*st;}
  if(f.stoss){a.x+=f.stoss.v*dt;f.stoss.v*=Math.exp(-7*dt);if(Math.abs(f.stoss.v)<2)f.stoss=null;}
  const art=f.v>2?(w?.art||(f.art||'walk')):'stand';if(w)f.art=w.art;const W=a.gaitW,k=1-Math.exp(-8*dt);let su=0;for(const n in W){W[n]+=((n===art?1:0)-W[n])*k;su+=W[n];}for(const n in W)W[n]/=su;
  if(frei&&!f.takt&&a.state!=='kneeling')a.state=f.v>2?(art==='back'?'retreat':'move'):'idle';a.gaitBase=base*MASS/MASS;
  const X=a.x,Y=a.y;a.x*=MASS;a.y*=MASS;const s0=a.state;if(f.stoss&&!(f.v>2))a.state='idle';M.updateLocomotion(a,ox*MASS,oy*MASS,a.phase||0,dt,MASS);a.state=s0;a.x=X;a.y=Y;
  F.uhr+=dt;const l=lageVon(a);if(l!==F.lage){F.d=DAUER(l,F.lage||'');F.lage=l;F.t0=F.uhr-dt;F.wechsel=true;F.k=1;}else F.k=1-sm((F.uhr-F.t0)/F.d);};
 f.malen=(q,k=1)=>{const b=f.dreh<1?Math.max(.28,Math.abs(f.dreh)):1;if(b<1){q.save();q.translate(a.x,0);q.scale(b,1);q.translate(-a.x,0);}VG.figur(q,a,a.x,a.y,k);if(b<1)q.restore();};
 return f;}
window.VGBEW={TEILE,neu,anschliessen};
})();
