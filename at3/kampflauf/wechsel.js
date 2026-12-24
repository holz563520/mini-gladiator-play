// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „wechsel“ (RN4, RENNEN_FAHRPLAN.md): Anlaufen, Auslaufen, Bremsen, Ausfallschritt. Nur Bild, Schalter ?rn4=0. Trägt sich bei AT3LAUF (../kampflauf.js) ein.
// · Füße: Ein Fuß am Boden bleibt im Feld liegen, egal welcher Zeichner ihn gerade führt (Stehen, Gehen, Lauf). Weicht das Ziel ab, wird er in der Luft dorthin gebracht: im nächsten Schwung oder mit einem
//   eigenen kleinen Nachschritt, nie über den Boden gezogen. So rutscht beim Anlaufen und Bremsen nichts, und aus einem ganz kurzen Lauf wird von selbst ein Ausfallschritt.
// · Körper: Beim Anlaufen weit vor und tief, beim Bremsen Gewicht zurück und in die Knie. Hände springen nicht, sie ziehen nach.
// · Regel 5: Vor jedem Schwung (AT3LAUF.bild.bald) ist alles rechtzeitig wieder genau so, wie es ohne diesen Teil wäre. Zustand nur in einer WeakMap, kein Zufall, kein Feld am Kämpfer.
(function(K){'use strict';
// Zahlen (Vorschläge, Regel 11). VOR, ZURUECK: Vorlage beim Anlaufen und Rücklage beim Bremsen; TIEF: so weit geht der Körper dabei herunter. WEIT: ab diesem Abstand (Feldpunkte) wird ein stehender Fuß nachgesetzt.
// SCHWUNG: Sekunden, in denen ein Fuß im Schwung auf seine neue Bahn kommt. HAND, RUMPF, NEIGUNG: Hände, Vorlage und Neigung (Bogenmaß) rücken höchstens so viel je 1/60 s, kurz vor dem Schwung immer freier (LOS: [Sekunden davor ganz frei, so lange davor]). NACH: So lange nach dem letzten Schritt wirkt der Teil noch; wer länger steht, taumelt, blockt oder getroffen ist, wird genau wie sonst gezeichnet. AUS: Ausfallschritt aus dem Stand: so lange höchstens, der vordere Fuß greift Tempo × weit voraus (höchstens hoechst Punkte), der Körper geht tief herunter. FUSS: Sekunden vor dem Schwung, ab denen die Füße wie sonst stehen. LEIB: das Gleiche für Rumpf und Hände [ab, so lange davor].
var W={VOR:5.5,ZURUECK:6,TIEF:[1.2,2],WEIT:14,SCHWUNG:.13,HAND:3.3,RUMPF:2.6,NEIGUNG:.014,FUSS:.05,LEIB:[.3,.2],LOS:[.3,.1],KURZ:.3,NACH:.45,AUS:{zeit:.34,weit:.13,hoechst:13,tief:1.2},fehler:null};
function klemm(x,u,o){return x<u?u:x>o?o:x}
function sanft(x){x=klemm(x,0,1);return x*x*(3-2*x)}
// Gemalte Seite: beim Wenden (RN8) spiegelt die Figur erst später als a.a
function seiteVon(a){return K.richtung&&!K.aus.richtung&&K.richtung.seite(a)||(Math.cos(a.a||0)>=0?1:-1)}
var MG=null,merk=new WeakMap(),kurz=new WeakMap();

// ── Im Lauf selbst ──
// Ganz kurzer Lauf: Ist der Gegner schon in 0,3 s erreicht, wird gar nicht erst losgerannt, der Mann macht den Ausfallschritt
function reicht(a,w,v){var b=MG&&MG.s&&MG.s.battle,t=null,i;if(!b||a.target==null||a.state==='charge'||!w||w.ammo/* Schützen (RN9) machen keinen Ausfallschritt, ihr Ziel ist immer in Reichweite */)return 9;for(i=0;i<b.actors.length;i++)if(b.actors[i].id===a.target){t=b.actors[i];break}
 return t?(Math.hypot(t.x-a.x,t.y-a.y)-(w.range||30)-(t.r||0))/Math.max(20,v*1.15):9}
function vor(L){if(L.seit>0){if(L.seit>W.KURZ)kurz.delete(L.a)}else if(reicht(L.a,L.w,L.v)<W.KURZ)kurz.set(L.a,1);else kurz.delete(L.a);if(kurz.has(L.a))L.k=0}
// Erste Schritte kräftiger (Knie und Ferse höher), beim Bremsen setzt die Ferse zuerst auf
function nach(L){var H=L.H,an=klemm(L.acc/150,0,1)*(1-sanft((L.seit-.2)/.4)),br=klemm(-L.acc/250,0,1);
 ['r','l'].forEach(function(s){var F=H[s];F[1]*=1+.18*an;F[2]-=.22*br*klemm(F[0]/12,0,1)})}

// ── Füße ──
// Ziel beider Füße in Feldpunkten vom Mann aus, x und y (mx, my = wo ihn der Zeichner darunter hat), dazu: steht er dort? r = was die Schichten darunter verlangen. Gleiche Rechnung wie leg() in arena.js
function ziele(M,a,w,r,q){var g=a.g,rs=Math.max(.3,a.renderScale||1),geht=a.moveSpeed>1.5,G=geht&&K.stil(a)||{run:0,offset:Math.PI,stance:0},sc=g.height/180*1.14,breit=klemm(.85+g.weight/420,.98,1.18)*(g.statureWide||1),
  seite=seiteVon(a),tempo=geht?klemm((a.gaitSpeed!=null?a.gaitSpeed:a.moveSpeed||0)/80,.2,1.25):0,vor=a.gaitForward!=null?a.gaitForward:1,td=a.gaitDepth||0,ql=q.ql,qr=q.qr,run=G.run*(1-Math.max(0,1-Math.min(ql,qr))),ph=a.phase||0,weg=a.gaitStride||42*rs;
 // Aus dem Stand los (q.aus): nicht trippeln, sondern im Stand bleiben und den vorderen Fuß weit voraus setzen, der hintere kommt nach. Dauert der Lauf länger, übernimmt der Schritt des Laufs
 var aus=q.aus,dx=vor*seite,vorn=dx*seite>=0?1:-1,griff=aus?Math.min(W.AUS.hoechst,(a.gaitSpeed||0)*W.AUS.weit):0;
 function fuss(v,qu,la,H){var f=r&&r.feet&&r.feet[v>0?'r':'l'],x,y,st=null,zw=w.twoHand?1:0;
  if(geht){st=M.stepPose(ph+(v>0?0:G.offset),tempo/1.25,run);var ext=(.24+.76*qu)*(1-la*.3);x=6*v+st.x*weg*st.support/(2*sc*breit*rs)*ext*vor+G.stance*v;y=st.x*weg*st.support/(2*sc*rs)*ext*td-st.lift*(2.5+tempo*2.5+run*6)*ext*(1-la*.75)}
  else{x=v>0?14+zw:-13-zw;y=0}
  x=(x+(f?f.x:0))*sc*breit*rs*seite;y=(y+(f?f.y:0))*sc*rs;if(aus){var h=v===vorn?griff:0;return{x:(v>0?14:-13)*sc*breit*rs*seite+h*dx,y:h*td,mx:x,my:y,steht:true,vorn:v===vorn}}
  return{x:x,y:y,mx:x,my:y,steht:H?H[1]>-.01:st?st.planted:true}}
 var H=q.lauf&&q.lauf.k>.5?q.lauf.H:null;
 return{seite:seite,fx:sc*breit*rs*seite,fy:sc*rs,geht:geht,r:fuss(1,qr,q.ir,H&&H.r),l:fuss(-1,ql,q.il,H&&H.l)}}
// Ein Fuß: liegt er (halt), bleibt er an seiner Stelle im Feld; sonst klingt der Abstand ox, oy zum Ziel in der Luft ab. hoch = so hoch wird dabei gehoben
var ZEIT=1;/* FS16: beim Gehen setzt der Fuß ruhiger um */
function los(f,t,dauer,hoch){dauer*=ZEIT;f.halt=false;f.ax=f.ox;f.ay=f.oy;f.t0=t;f.t1=t+dauer;f.hoch=hoch}
function schritt(f,P,a,t,dt,rest,frei){
 var dx=P.x-f.px,dy=P.y-f.py,g=dt*60;
 if(f.halt){f.ox=f.qx-a.x-P.x;f.oy=f.qy-a.y-P.y;if(!P.steht){var o=Math.hypot(f.ox,f.oy);los(f,t,klemm(o/70,W.SCHWUNG,.2),o>3?klemm(1.5+o*.25,2,5)*(ZEIT>1?.3:1)/* FS16: Der Gehschritt hebt den Fuß schon selbst */:0);f.fest=o>3}}
 else if(Math.hypot(dx,dy)>5.2*Math.max(1,g)){var n=Math.hypot(f.dx-P.x,f.dy-P.y);f.ox=f.dx-P.x;f.oy=f.dy-P.y;los(f,t,klemm(n/190,.08,.2),f.hoehe>1.5?0:3);f.fest=true}      // anderer Zeichner, Ziel springt: von der jetzigen Stelle aus hin
 var weit=Math.hypot(f.ox,f.oy);
 if(f.halt&&frei&&(weit>(P.vorn&&!f.griff?3:W.WEIT)||weit>1.5&&!P.geht)){los(f,t,P.vorn?.18:klemm(weit/200,.1,.2),klemm(1.8+weit*.2,2.5,6));f.fest=true;if(P.vorn)f.griff=true}
 if(f.halt&&weit>.45&&rest<.17){los(f,t,Math.max(rest,.05),weit>2?klemm(1.5+weit*.2,2,5):0);f.fest=true}
 if(!f.halt){f.t1=Math.min(f.t1,t+Math.max(rest,.05));var u=f.t1>f.t0?klemm((t-f.t0)/(f.t1-f.t0),0,1):1,k=1-sanft(u);f.ox=f.ax*k;f.oy=f.ay*k-f.hoch*4*u*(1-u);
  if(u>=1){f.fest=false;f.hoch=0;f.ax=f.ay=0}
  if(P.steht&&(u>=1||!f.fest||!f.hoch&&rest>=.17/* setzt auf, bevor er ganz am Ziel ist: dort stehen bleiben statt hinrutschen (RN8) */)){f.halt=true;f.qx=a.x+P.x+f.ox;f.qy=a.y+P.y+f.oy}}
 f.px=P.x;f.py=P.y;f.dx=P.x+f.ox;f.dy=P.y+f.oy;f.vx=f.dx-P.mx;f.vy=f.dy-P.my;f.hoehe=f.halt?0:f.hoch>0?3:P.steht?0:3}
function neu(P,a){return{halt:P.steht,qx:a.x+P.x,qy:a.y+P.y,ox:0,oy:0,ax:0,ay:0,t0:0,t1:0,hoch:0,fest:false,px:P.x,py:P.y,dx:P.x,dy:P.y,vx:P.x-P.mx,vy:P.y-P.my,hoehe:0}}

// ── Anschluss: liegt als äußerste Schicht um den Lauf ──
function haenge(M){MG=M;var KS=M.skillMoves,B=K.bild,motion=KS.motion,evade=KS.evade,pose=KS.pose,an=true;
 function kaputt(e){W.fehler=B.fehler=B.fehler||e;an=false;if(typeof console!=='undefined')console.error('Übergänge abgeschaltet:',e)}
 // Zustand je Mann und Bild: v, Beschleunigung n (−1 bremst, +1 läuft an), leib = wie stark Rumpf und Hände mitmachen
 function stand(a,w){var b=M.s&&M.s.battle;if(!b||!a||!a.g||!B.an)return null;var t=B.uhr(b),S=merk.get(a);if(S&&S.t===t&&S.b===b&&S.x===a.x&&S.y===a.y&&S.wind===a.wind&&S.swing===a.swing&&S.state===a.state)return S.ok?S:null;
  var ok=B.darf(a,w),dt=S?t-S.t:0,seite=seiteVon(a);if(!ok){merk.set(a,{b:b,t:t,x:a.x,y:a.y,wind:a.wind,swing:a.swing,state:a.state,ok:null});return null}
  if(S&&(!S.ok||S.b!==b||!(dt>=0&&dt<.2)||S.seite!==seite&&!(K.richtung&&K.richtung.wende(a)/* mitten im Wenden: Füße bleiben liegen und steigen um */)||S.w!==w.id||Math.hypot(a.x-S.x,a.y-S.y)>40))S=null;
  if(!S){S={b:b,ok:null,v:null,acc:0,n:0,r:null,l:null,hand:null,lean:null,tilt:0,ft:-1,ht:-1,lt:-1,stand:-9,lief:-9,tief:0,frei:1e9};merk.set(a,S);dt=0}
  var v=(a.gaitSpeed||0)/Math.max(.3,a.renderScale||1);if(dt>0){S.acc+=((v-S.v)/dt-S.acc)*(1-Math.exp(-22*dt));var z=klemm(S.acc>0?S.acc/150:S.acc/260,-1,1);if(S.acc>0)z*=1-.85*sanft((v-70)/60);if(K.gehen&&a.gaitW)z*=1-.7*klemm((a.gaitW.walk||0)+(a.gaitW.guard||0),0,1);/* FS16: Wer nur gehen will, wirft sich nicht nach vorn */S.n+=(z-S.n)*(1-Math.exp(-13*dt))}
  S.lt=S.ht=-1;/* In der Zeitlupe steht die Kampfuhr, das Ausholen geht weiter: Hand und Rumpf dann neu */S.v=v;S.ok=ok;S.dt=dt;S.t=t;S.x=a.x;S.y=a.y;S.wind=a.wind;S.swing=a.swing;S.state=a.state;S.seite=seite;S.w=w.id;if(a.moveSpeed>20)S.lief=t;S.T=t-S.lief<W.NACH&&!(a.stagger>0||a.block||a.guardTime>0||a.hit>0)?B.bald(b,t,a):0;var L=sanft((S.T-W.LEIB[0])/W.LEIB[1]);S.leib=S.leib==null?L:L<S.leib?Math.max(L,Math.min(S.leib-dt/.1,klemm((S.T-W.LOS[0])/W.LOS[1],0,1))):L;S.frei=klemm((S.T-W.LOS[0])/W.LOS[1],0,1);S.frei=S.frei>.03?Math.max(dt,1/240)*60/S.frei:1e9;return S}
 function holen(a,w){if(!an)return null;try{return stand(a,w)}catch(e){kaputt(e);return null}}
 KS.motion=function(a,w,m){var S=m&&m.enabled?holen(a,w):null,r=motion.apply(this,arguments);if(!S||!r)return r;var n=S.n*S.leib,vor=a.gaitForward!=null?a.gaitForward:1,RI=K.richtung&&!K.aus.richtung?K.richtung.lage(a):null;if(RI)vor=RI.vor;
  if(n){r.lean+=vor*n*(n>0?W.VOR:W.ZURUECK);r.tilt+=vor*n*.045;r.head+=n>0?0:-n*1.2}
  try{var G=a.moveSpeed>1.5&&K.stil(a),fest=(G?G.lean:0)+(a.state==='charge'?6:0),z=r.lean+fest;if(S.frei>1e8){S.lean=z;S.tilt=r.tilt;S.lt=S.t;return r}if(S.lt!==S.t){if(S.lean==null){S.lean=z;S.tilt=r.tilt}S.lean+=klemm(z-S.lean,-W.RUMPF*S.frei,W.RUMPF*S.frei);S.tilt+=klemm(r.tilt-S.tilt,-W.NEIGUNG*S.frei,W.NEIGUNG*S.frei);S.lt=S.t}r.tilt=S.tilt;if(S.lean!==z)r.lean=S.lean-fest}catch(e){kaputt(e)}return r};
 KS.evade=function(a,w){var r=evade.apply(this,arguments),S=holen(a,w);if(!S)return r;try{
  if(S.ft!==S.t){var q=S.ok;q.lauf=B.hol(a,w);if(!(a.moveSpeed>1.5))S.stand=S.t;q.aus=a.moveSpeed>1.5&&S.t-S.stand<W.AUS.zeit&&!(q.lauf&&q.lauf.k>.5)&&S.T>.2&&a.state!=='retreat';S.tief+=((q.aus?1:0)-S.tief)*(1-Math.exp(-14*S.dt));var P=ziele(M,a,w,r,q),rest=S.T-W.FUSS;P.r.geht=P.l.geht=P.geht;if(!q.aus&&S.r)S.r.griff=S.l.griff=false;
   if(!S.r){S.r=neu(P.r,a);S.l=neu(P.l,a)}
   else{ZEIT=K.gehen&&S.T>.5?1+.9*klemm((75-S.v)/20,0,1):1;var ri=Math.hypot(S.r.ox,S.r.oy)>=Math.hypot(S.l.ox,S.l.oy),e=ri?'r':'l',z=ri?'l':'r';schritt(S[e],P[e],a,S.t,S.dt,rest,S[z].halt);schritt(S[z],P[z],a,S.t,S.dt,rest,S[e].halt)}
   S.ft=S.t;S.fx=P.fx;S.fy=P.fy}
  var n=S.n*S.leib,tief=n>0?n*W.TIEF[0]:-n*W.TIEF[1],tief=tief+S.tief*W.AUS.tief*S.leib*Math.max(0,n),f=r&&r.feet||{r:{x:0,y:0,toe:0},l:{x:0,y:0,toe:0}};
  if(!tief&&!S.r.vx&&!S.r.vy&&!S.l.vx&&!S.l.vy)return r;
  return Object.assign({},r,{lift:(r&&r.lift||0)+tief,feet:{r:Object.assign({},f.r,{x:f.r.x+S.r.vx/S.fx,y:f.r.y+S.r.vy/S.fy}),l:Object.assign({},f.l,{x:f.l.x+S.l.vx/S.fx,y:f.l.y+S.l.vy/S.fy})}})}catch(x){kaputt(x);return r}};
 KS.pose=function(a,w,o,mh,oh,wi){var r=pose.apply(this,arguments),S=holen(a,w);if(!S)return r;try{
  var m=r?r.main:mh,f=r?r.off:oh,h=S.hand,weite=W.HAND*S.frei;if(S.frei>1e8){S.hand={m:{x:m.x,y:m.y},f:{x:f.x,y:f.y}};S.ht=S.t;return r}
  if(S.ht!==S.t){h=S.hand={m:folge(h&&h.m,m,weite),f:folge(h&&h.f,f,weite)};if(w.twoHand)h.f={x:f.x+h.m.x-m.x,y:f.y+h.m.y-m.y};S.ht=S.t}h=S.hand;      // Zweihänder: die zweite Hand bleibt am Schaft
  
  if(h.m.x===m.x&&h.m.y===m.y&&h.f.x===f.x&&h.f.y===f.y)return r;
  return Object.assign({},r,{main:Object.assign({},m,h.m),off:Object.assign({},f,h.f),angle:r?r.angle:wi})}catch(x){kaputt(x);return r}};
 function folge(v,z,weite){if(!v)return{x:z.x,y:z.y};var x=z.x-v.x,y=z.y-v.y,d=Math.hypot(x,y);return d>weite?{x:v.x+x/d*weite,y:v.y+y/d*weite}:{x:z.x,y:z.y}}}

K.teil('wechsel',{vor:vor,nach:nach});
var anschluss=K.anschluss;K.anschluss=function(M){var r=anschluss(M);if(r)haenge(M);return r};K.wechsel=W;W.zustand=function(a){return merk.get(a)};
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
