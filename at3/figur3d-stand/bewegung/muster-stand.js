// WAS DIE DATEI TUT: BF4a (BEWEGUNG3D_FAHRPLAN.md): Stand und Lauern mit dem Gladius in 3D. Legt die GRUNDSTELLUNG fest, in der BF4a bis BF4d beginnen und enden, und lässt ihn darin atmen, in den Knien federn und lauern. Vorlage: Deckung aus FS20 (dist/natur/schwert.js), Stand nach Können aus KS12 (dist/koennen/kampfschritt.js).
// Für die anderen Teile: KD_STAND.grund(u, H) = die Grundstellung ohne Atem und Federn (u = 0 Tölpel bis 1 Legende, H = z.KA.H, die Wache aus FS20). Eigene Bewegungen brauchen nur in dieser Haltung anzufangen und aufzuhören, das Überblenden macht kern.js.
// AUFRUF: KA.musterStand=true, dann steht und lauert dieser Mann so, sooft er nichts anderes tut. Ohne Aufruf bleibt jeder Kampf Bild für Bild gleich (einschalten soll es BF4, zusammen mit den Hieben aus BF4d und BF15).
// Alle Zahlen stehen in Z, Paare gelten für [Stufe 1, Stufe 10]. Maße und Achsen: oben in kern.js.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,{T,G,lies,qd,qk,qa}=node?require('../physik.js'):W.KD3PHYSIK;
const Z={
 // Grundstellung: Das Becken dreht sich zum hinteren Fuß auf und sitzt zwischen beiden Füßen. So steht das hintere Bein unter ihm, statt nach hinten wegzuknien
 tief:[1.25,.2],zurueck:[.9,0],beckenAuf:[.11,.14],brustAuf:[-.11,-.02],beckenVor:[0,.05],brustVor:[-.01,.04],
 // Hinterer Fuß: so viel weiter auswärts (Grad) und so viel enger (Punkte vor und hinter dem Becken) stehen die Füße, solange er steht und lauert
 fussAus:[0,7],enger:[0,3.45],
 // Federn in den Knien (Punkte, Takt in Sekunden), Atem (Brust, Hände), Gewicht von Bein zu Bein, Klinge sucht (Bogenmaß)
 federt:[.8,.5],takt:[1.9,2.7],atem:[.03,.018],atemTakt:[2.2,3.6],wiegt:[1,.8],wiegtTakt:[4.1,5.6],sucht:[.075,.03],suchtTakt:[2.9,4.3],
 // Nach einem Schlag kommt er erst zur Ruhe, dann setzen Atem und Federn langsam ein (s)
 erwacht:2.4,
 // Schritt beim Lauern: so lange (s) verlagert er vorher das Gewicht, so weit (Punkte), so viel dreht die Hüfte mit
 vorher:[.24,.42],verlagert:[3.2,3.6],laengs:[.8,.3],verlagertWeich:[12,8],schonAb:[.5,.5],/* so lange stehen zwischen zwei Schritten beide Füße, damit das Gewicht hinüberkommt */beide:[.16,.1],/* Fuß heben und Aufkommen, niedriger als beim Gehen: Er tastet sich heran */hub:[3.4,2],stampft:[8,2],weit:[8.5,6],vorweit:[4.5,4.5],senkt:[0,.5],senktWeich:7,oeffnet:[.1,.46],fussHaelt:[100,60],dauer:[1.1,1.3],huefteMit:[.05,.045],
 tempo:[22,26],zieht:[120,140],
 // Eigene kleine Schritte zwischen denen aus kampf.js, damit er nicht festwächst: so lange steht er dazwischen (s, von bis), so weit (Punkte), so weit darf er sich dabei von seinem Platz entfernen
 rast:[[.45,.9],[.25,.55]],klein:[7.5,6],heim:5,
 // Die Arme halten dagegen: Der Arm hängt federnd an der Schulter und schwingt nach jedem Schritt rund viermal je Sekunde nach. So viele Sekunden seines Schwungs fängt er ab
 /* rechts, links */haelt:[.045,.035],/* Vorgriff der Waffenhand, höher schaukelt sich beim Anfänger auf */eilt:[1,1.7],handL:[[8,8.8],[6,8.2],[8,13]]};
const GE={knoechel:[G.knoechelR,G.knoechelL],knie:[G.knieR,G.knieL]},TAU=Math.PI*2,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)},SV=[-1,1];
const mal=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],um=(x,y,z,w)=>[x*Math.sin(w/2),y*Math.sin(w/2),z*Math.sin(w/2),Math.cos(w/2)];
// Klinge in den Achsen des Mannes, wie lageKlinge in kampf.js: w Winkel aus FS20, tau Neigung zur Seite
const klinge=(w,tau)=>mal(um(0,0,1,-tau),mal(um(1,0,0,Math.PI/2-w),um(0,1,0,Math.PI/2)));
const TAUW=.12;
function grund(u,H){const st=L=>zw(L[0],L[1],u),b=1-u,auf=st(Z.beckenAuf),ba=st(Z.brustAuf),bv=st(Z.beckenVor),vo=st(Z.brustVor)+(H[1]-3)/19.6*.55+H[2]*.8+zw(-.045,.03,u);
 return{tief:st(Z.tief),gewicht:.5,huefte:[0,-st(Z.zurueck)],/* er lehnt sich zum Gegner, nicht dorthin, wohin Becken und Brust aufgedreht sind */becken:[auf,bv*Math.cos(auf),-bv*Math.sin(auf)],brust:[ba,vo*Math.cos(auf+ba),-vo*Math.sin(auf+ba)],kopf:[-(auf+ba)*.96,-(bv+vo)*.75-H[14]*.6,(bv*Math.sin(auf)+vo*Math.sin(auf+ba))*.8],
  handR:[-7+(H[11]+50)*Math.sin(TAUW)*1.05,H[11]+49+3*b,H[10]-H[1]+3],handL:Z.handL.map(L=>st(L)),polR:[-.75,.45,-.6],polL:[.75,.25,-.6],klinge:klinge(H[17],TAUW)}}
// Gedächtnis je Mann: Gewicht verlagern und Mitgehen der Hüfte als ruhige, gedämpfte Feder. Beides folgt dem Schritt, statt bei jedem Aufsetzen umzuschlagen
const MERK=new WeakMap(),merk=(KA,neu)=>{let m=neu?null:MERK.get(KA);if(!m)MERK.set(KA,m={q:0,qv:0,z:0,zv:0,t:0,tv:0,o:0,ov:0,k:0,kv:0,d:0,dv:0,seit:0,s:-1,auf:0,zuletzt:1,los:false,von:null});return m};
const feder=(m,k,ziel,w,dt)=>{const v=k+'v';m[v]+=((ziel-m[k])*w*w-m[v]*2*w)*dt;m[k]+=m[v]*dt};
// kern.js schiebt das Becken in dem Augenblick zum Standbein, in dem der Fuß abhebt, und das mit einem Ruck, der bis in die Hände läuft. Hier wandert das Gewicht früher und weicher (m.q), darum wird die Bewegung des Kerns herausgerechnet
function kernFeder(m,z,F){const A=z.KA.werte.fuehrung,w=zw(A.wiegt[0],A.wiegt[1],z.u),hebt=k=>F.luft[k]?F.luft[k].t+z.dt<F.luft[k].d-1e-6:m.s===k&&(m.los?m.auf+z.dt>=zw(Z.beide[0],Z.beide[1],z.u):m.seit+z.dt>=zw(Z.vorher[0],Z.vorher[1],z.u)-1e-6),s=hebt(0)?1:hebt(1)?0:-1/* ein Bild voraus, denn der Schrittplan kommt nach der Haltung dran */,ziel=s>=0?SV[s]*w*(1-.4*F.geht):.55*Math.sin(z.M.zeit*zw(1.15,.8,z.u)+(z.KA.nr0||0))*w*.55;m.kv+=((ziel-m.k)*A.wiegtFeder[0]-m.kv*A.wiegtFeder[1])*z.dt;m.k+=m.kv*z.dt}
// Kommt nach dem Aufsetzen gleich der andere Fuß nach? Dann wandert das Gewicht schon jetzt. Gleiche Regel wie im Schrittplan (Ziel noch weit, oder der Fuß steht zu weit neben seinem Platz)
function folgt(z,F,k){const a=z.M.K.anker[k];if(!a||!F.platz)return false;const rest=Math.hypot(F.ziel[0]-F.r[0],F.ziel[1]-F.r[1]),p=F.platz(k,F.r),A=z.KA.werte.fuehrung;return rest>3||rest<2.5&&Math.hypot(a.ort[0]-p[0],a.ort[2]-p[2])>zw(A.duldet[0],A.duldet[1],z.u)}
// Der freie Fuß flattert sonst am losen Knöchel, wenn er sich vom Boden löst: Beim ruhigen Stehen und Schreiten hält er Knöchel und Knie an (dieselbe Gelenkbremse, mit der BF2 die Arme beruhigt)
function beine(M,an){const L=M.K.locker;if(L)for(const s of[0,1]){L[GE.knoechel[s]]=an?Z.fussHaelt[0]:1;L[GE.knie[s]]=an?Z.fussHaelt[1]:1}}
// Die Bremse gilt nur, solange diese Bewegung dran ist. kern.js kennt kein „zu Ende“, darum löst sie der Vorläufer unten in jedem Bild zuerst, und wer nicht mehr steht (fällt, taumelt, liegt), bekommt sie über kanal.leer gelöst, das kampf.js dann in jedem Bild ruft
function haengAn(z){const n=z.KA.kanal;if(n.bf4a)return;const leer=n.leer;n.bf4a=true;haengFuss(z);n.leer=()=>{beine(z.M,false);leer()}}
// Standbreite und Fußrichtung kennt kern.js nur für alle Männer gemeinsam. Hier bekommt er für den Augenblick, in dem der Schrittplan rechnet, eine eigene Fußrichtung (wie in muster-kreis.js) und eine eigene Standbreite. Danach stehen sofort wieder die gemeinsamen Werte da, also bleibt in keinem Schlag etwas verstellt
function haengFuss(z){const{KA,F}=z,plan=F.schritt;let von=null,eigen=null;F.schritt=(dt,I)=>{const u=z.u,WE=KA.werte;if(!KA.standFuss)return plan(dt,I);KA.standFuss=false;if(von!==WE){von=WE;const d=WE.stand.dreh;eigen={...WE,stand:{...WE.stand,dreh:[d[0],d[1]+zw(Z.fussAus[0],Z.fussAus[1],u)]}}}
 const A=WE.fuehrung,{breit,beide,hub,stampft}=A;A.breit=breit.map((b,i)=>b-Z.enger[i]*u*u/* erst der Könner steht enger */);if(lauert({KA})){A.beide=Z.beide;A.hub=Z.hub;A.stampft=Z.stampft}KA.werte=eigen;try{return plan(dt,I)}finally{KA.werte=WE;Object.assign(A,{breit,beide,hub,stampft})}}}
const lauert=z=>!z.KA.geht&&!z.KA.steh&&z.KA.hirn!==undefined;
function haltung(z,g){const{M,KA,F,u,dt}=z,I=KA.I,H=KA.H,st=L=>zw(L[0],L[1],u),h=grund(u,H),m=merk(KA,z.seit===0),e=sanft(z.seit/Z.erwacht),n=KA.nr0||0,L=M.leben,muede=L?Math.min(1,L.strain||0):0,welle=(T,p)=>Math.sin(M.zeit*TAU/T+p);
 const atem=welle(st(Z.atemTakt)*(1-.35*muede),n)*e*st(Z.atem)*(1+1.2*muede),knie=welle(st(Z.takt),n*1.7)*e*st(Z.federt),wiegt=welle(st(Z.wiegtTakt),n*.6)*e*st(Z.wiegt),such=welle(st(Z.suchtTakt),n*2.3)*e*st(Z.sucht),such2=welle(st(Z.suchtTakt)*1.37,n)*e*st(Z.sucht);
 // Gewicht und Hüfte im Schritt: weg vom Fuß, der gleich hebt oder in der Luft ist
 const luft=F.luft[0]?0:F.luft[1]?1:m.s,fl=F.luft[0]||F.luft[1],/* kommt der andere Fuß gleich nach, lässt er sich schon in den landenden fallen */schon=fl&&!fl.kreis&&fl.t/fl.d>st(Z.schonAb)&&folgt(z,F,1-luft);feder(m,'z',luft<0?wiegt:(schon?1:-1)*SV[luft]*st(Z.verlagert),st(Z.verlagertWeich),dt);feder(m,'t',luft<0?0:st(Z.senkt),Z.senktWeich,dt);feder(m,'o',luft<0?0:1,7,dt);const offen=m.o*st(Z.oeffnet);feder(m,'q',m.z,st(Z.verlagertWeich),dt);kernFeder(m,z,F);feder(m,'d',luft<0?0:luft?1:-1,11,dt);
 // was ihm fehlt: Wunden, Müdigkeit und Stolpern kommen aus kampf.js (Vorlage der Brust, Tiefe), gerechnet als Unterschied zum gesunden Mann
 const krumm=I.krumm||0,stolp=F.stolper>0?Math.sin(Math.PI*Math.min(1,F.stolper/.55)):0,arm=I.arm[0]<.75?8*(1-I.arm[0]):0;
 h.tief+=knie+m.t+krumm*2;h.huefte=[m.q-m.k,h.huefte[1]-krumm*3-m.q*st(Z.laengs)];/* die Füße stehen schräg hintereinander, also wandert das Gewicht auch vor und zurück */
 h.becken=[h.becken[0]+offen+m.d*st(Z.huefteMit),h.becken[1]+krumm*.25,h.becken[2]+m.q*.008];
 h.brust=[h.brust[0]-offen-m.d*st(Z.huefteMit)*1.6,h.brust[1]-atem+krumm+.24*stolp,h.brust[2]-m.q*.011];
 h.kopf=[-(h.becken[0]+h.brust[0])*.96,h.kopf[1]+atem*.8-(krumm+.24*stolp)*.6,-(h.becken[2]+h.brust[2])*.8];
 h.handR=[h.handR[0]+such*14,h.handR[1]-atem*22+knie*.25+arm-stolp*7,h.handR[2]+such2*12+stolp*8];h.handL=[h.handL[0]+stolp*9,h.handL[1]-atem*26+knie*.3-stolp*13,h.handL[2]+atem*8];
 h.klinge=klinge(H[17]+such2+atem*.6,TAUW+such*1.3);haelt(z,h,m,Z.haelt.map((k,i)=>k*sanft((z.seit-.1)/.4)*sanft(((I.arm[i]??1)-.6)/.35)/* ein verletzter Arm kann nicht gegenhalten, er schaukelt sich nur auf */));return h}
// Gegenhalten: Gemessen wird, wie schnell die Faust an ihrem Plan vorbeischwingt, die Hand zieht genau dagegen. Der Plan selbst bleibt unverändert. eilt: muskeln.js zieht die Hand mit 30 je Sekunde nach, das wird vorweggenommen
const eilt=1/(Math.exp(.5)-1);
function haelt(z,h,m,kk){const K=z.M.K,br=lies.bezug(K,T.brust),R=qk(qa(0,1,0,z.M.blick));['R','L'].forEach((s,i)=>{const p=lies.punkt(K,T['unterarm'+s],[0,14,0]),o=qd(R,p.map((v,c)=>v-br[c])),n=h['hand'+s],a=m['a'+s],r=[0,0,0];if(a&&z.seit>0)for(let c=0;c<3;c++)r[c]=-Math.max(-30,Math.min(30,((o[c]-a.o[c])-(n[c]-a.n[c]))/z.dt))*kk[i];m['a'+s]={o,n:n.slice(),r};if(a)h['hand'+s]=n.map((x,c)=>x+r[c]+(r[c]-a.r[c])*eilt*(i?1:zw(Z.eilt[0],Z.eilt[1],z.u)))})}
// Kleiner Schritt zur Seite, schräg vor oder zurück, und beim nächsten Mal wieder heim. Ohne KA.wurf, damit der Zufall der Kämpfe gleich bleibt
const zufall=(m,n)=>{const x=Math.sin((m.zahl=(m.zahl||0)+1)*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)};
function eigen(z,F,m){const n=z.KA.nr0||0,u=z.u,steht=!F.luft[0]&&!F.luft[1],will=Math.hypot(F.ziel[0]-F.r[0],F.ziel[1]-F.r[1])>1.3;
 if(m.ez){/* angefangen heißt zu Ende gebracht, erst dann gilt wieder, was kampf.js will */m.et+=z.dt;if(m.et>1.6||steht&&m.et>.3&&Math.hypot(m.ez[0]-F.r[0],m.ez[1]-F.r[1])<1.2){m.ez=null;m.rast=null}else{F.ziel=m.ez.slice();F.tempo=zw(...z.KA.werte.fuehrung.tempo.lauert,u);F.zieht=zw(...z.KA.werte.fuehrung.zieht.lauert,u);return}}
 if(will||!steht){m.heim=null;m.rast=null;return}
 if(!m.heim)m.heim=F.r.slice();if(m.rast==null){const a=zw(Z.rast[0][0],Z.rast[1][0],u),b=zw(Z.rast[0][1],Z.rast[1][1],u);m.rast=a+(b-a)*zufall(m,n)}if((m.rast-=z.dt)>0)return;
 const l=zw(Z.klein[0],Z.klein[1],u),b=z.M.blick,hx=m.heim[0]-F.r[0],hz=m.heim[1]-F.r[1],h=Math.hypot(hx,hz);let sn,cs;if(h>Z.heim){sn=hx/h;cs=hz/h}else{const w=b+(zufall(m,n)<.5?1:-1)*(Math.PI/2+(zufall(m,n)-.5)*.9);sn=Math.sin(w);cs=Math.cos(w)}
 m.ez=[F.r[0]+sn*l,F.r[1]+cs*l];m.et=0;F.ziel=m.ez.slice()}
// Erst das Gewicht, dann der Fuß (N4): Will er lauernd losgehen, verlagert er einen Augenblick lang nur das Gewicht
function weg(z,F){beine(z.M,true);z.KA.standFuss=true;const m=merk(z.KA),steht=!F.luft[0]&&!F.luft[1];if(!lauert(z)){m.s=-1;m.seit=0;m.von=null;return}
 eigen(z,F,m);const w0=Math.hypot(F.ziel[0]-F.r[0],F.ziel[1]-F.r[1]);if(w0<1.3&&steht&&!(m.los&&folgt(z,F,1-m.zuletzt))){m.s=-1;m.seit=0;m.los=false;m.von=null;return}
 // Lauern bleibt auf der Stelle: kleine Gleitschritte statt weiter Bögen. Abstand wiederherstellen und Hingehen (schneller) bleiben, wie sie sind
 if(!m.von)m.von=F.r.slice();const A=z.KA.werte.fuehrung.tempo.lauert;if(F.tempo<=zw(A[0],A[1],z.u)+.01){const x=F.ziel[0]-m.von[0],y=F.ziel[1]-m.von[1],n=Math.hypot(x,y),g=zw(Z.weit[0],Z.weit[1],z.u);if(n>.01){/* nach vorn nur kurz, sonst wird das hintere Bein lang und schnellt beim Nachziehen los: Was fehlt, geht er schräg zur Seite, so bleibt es ein ganzer Schritt */const sn=Math.sin(z.M.blick),cs=Math.cos(z.M.blick),w=Math.min(n,g),v=(x*sn+y*cs)/n*w,q=(x*cs-y*sn)/n*w,vh=zw(Z.vorweit[0],Z.vorweit[1],z.u),v1=Math.min(v,vh),q1=v>vh?(Math.abs(q)>.5?Math.sign(q):z.KA.kreis||1)*Math.sqrt(w*w-v1*v1):q;F.ziel=[m.von[0]+sn*v1+cs*q1,m.von[1]+cs*v1-sn*q1]}/* das Becken fährt weich an, sonst schwingt die Hand nach */F.tempo=Math.min(F.tempo,zw(Z.tempo[0],Z.tempo[1],z.u));F.zieht=Math.min(F.zieht,zw(Z.zieht[0],Z.zieht[1],z.u))}
 /* Beim Lauern hat er Zeit: Der Fuß gleitet ruhiger als im Angriff. Das Ziel des Fußes bleibt Sache des Schrittplans */for(const q of F.luft)if(q&&!q.lauert&&!q.kreis){q.lauert=true;if(q.t<.05)q.d*=zw(Z.dauer[0],Z.dauer[1],z.u)}
 if(!steht){m.los=true;m.zuletzt=F.luft[0]?0:1;m.auf=0;m.s=-1;return}if(m.los){m.auf+=z.dt;m.s=folgt(z,F,1-m.zuletzt)?1-m.zuletzt:-1;return}const dx=F.ziel[0]-F.r[0],dz=F.ziel[1]-F.r[1],w=Math.hypot(dx,dz)||1,b=z.M.blick,vorw=(dx*Math.sin(b)+dz*Math.cos(b))/w,seitw=(dx*Math.cos(b)-dz*Math.sin(b))/w;m.seit+=z.dt;m.s=vorw*1.1-seitw>0?0:1;if(m.seit<zw(Z.vorher[0],Z.vorher[1],z.u))F.ziel=F.r.slice();else m.los=true}
W.KD_BEWEGUNG=B;W.KD_BEWEGUNG.zug('muster-stand',{rang:5,weich:.42,gilt:z=>z.KA.musterStand===true&&!z.tat&&z.KA.klinge===z.KA.werte.klinge.gladius&&!!z.KA.gegner,haltung,weg});
B.zug('muster-stand-loest',{rang:1e6,gilt:z=>{if(!z.KA.musterStand)return false;haengAn(z);beine(z.M,false);z.KA.standFuss=false;return false},haltung:()=>null});/* gilt nie, wird aber in jedem Bild zuerst gefragt */
// Prüfstand: dieselben Abläufe wie bisher, nur mit der neuen Stellung bei beiden Männern
const an=q=>{for(const l of q.leute)l.KA.musterStand=true;return q},PRUEF={stand:{drei:(Q,o)=>{const q=an(Q.duell(o));for(const l of q.leute)l.KA.steh=1;return q}},lauern:{drei:(Q,o)=>{const q=an(Q.duell(o,{hirn:true})),s0=q.schritt;let i=-40;q.schritt=()=>{for(const l of q.leute){l.KA.pause=9999;l.KA.steh=i<0}i++;s0()};return q}}};
const API={Z,grund,klinge};W.KD_STAND=API;if(node){module.exports=API;module.exports.pruef=PRUEF}else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
