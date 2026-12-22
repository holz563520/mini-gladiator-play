// WAS DIE DATEI TUT: Schlag bei der Ankunft in Kämpfen von AT3 (Rückmeldung Thomas 22.12.2026, self.AT3ANKUNFT). Wer anstürmt oder aus dem Sprint schlägt, holt schon im Lauf aus, und die Klinge trifft in dem
// Augenblick, in dem er in Reichweite kommt. Vorher lief er hin, blieb stehen und fing dann erst an (rund 0,27 s Stillstand vor dem Treffer). Läuft im Kampfkern (kampfkern.js) und im Kampffenster gleich.
// Legt sich um M.updateActor, M.resolveStrike und M.updateLocomotion; sim.js und gangarten.js bleiben, wie sie sind, 1.0 und 2.0 laden die Datei nie.
// · Gilt nur in Kämpfen, deren Auftrag den Merker ankunft:1 trägt (P.soll beim Aufstellen, gesetzt aus dem Auftrag). Alte Aufzeichnungen haben ihn nicht und laufen wie damals. Notausschalter ?ankunft=0.
// · Zeit bis zum Treffer = Ausholen + 55 % des Schwungs. Ausgeholt wird, sobald Restweg / Tempo dieser Zeit entspricht: schwere Waffen früher. Danach passt der Lauf das Tempo an, so fällt beides zusammen.
// · Gegner weicht aus, stürzt oder läuft weg: Der Schlag geht ins Leere und schwingt aus. Schaden, Trefferwurf, Wucht, Umrennen und Abklingzeit rechnet weiter 1.0, hier wird nie gewürfelt.
// · Was der Schlag wird, würfelt 1.0 wie bisher in beginAttack, mit dem Abstand, den der Mann bei der Ankunft hätte (sonst fielen Tritt, Sand und Griff von hinten anders aus).
(function(root){
'use strict';
var PI=Math.PI,cl=function(x,a,b){return Math.max(a,Math.min(b,x))};
// wind: kürzestes Ausholen, warte: so lange höchstens länger ausholen, wenn der Gegner zurückweicht, weg: ist er weiter entfernt (Sekunden), geht der Schlag ins Leere, nah: so viel näher als die Schlagdistanz fällt der Treffer,
// nach, brems, weiter: Auslaufen danach (Sekunden, Abklingen, Punkte), tief und zug: Lauf geht weiter (zug = kleinstes Tempo), wenn 1.0 den Schlag erst in Schlagdistanz beginnt, rest: so viel Abklingzeit darf beim Ausholen noch laufen, der Treffer fällt trotzdem nie früher als bisher, ab: Tempo, ab dem es ein Schlag aus dem Lauf ist (Anteil vom Gehen),
// sicht und duck: wie lange vor dem Treffer der Gegner deckt und ausweicht (so eingestellt, dass die Trefferquote je Schlag gleich bleibt: tests/at3-ankunft-messen.cjs), schritt: Streckung des letzten Schritts
var P={soll:false,wind:.14,schwer:.3,warte:.5,weg:.6,nah:2,tief:14,zug:30,ab:.45,rest:.15,sicht:.75,duck:.45,nach:.16,brems:.05,weiter:7,schritt:[.72,1.5]};
var neu=new WeakSet(),Z=new WeakMap(),SP=new WeakMap(),M=null,AN=null;
function kampf(){var b=M.s.battle;return b&&neu.has(b)?b:null}
function mann(a){return !!a.g&&!!a.g.stats&&!a.lion&&!a.dog&&!a.hahn&&!a.rex&&!a.bear&&!a.puppet}
function wer(b,id){return b.actors.find(function(x){return x.id===id})}
function abstand(a,t){return Math.hypot(t.x-a.x,t.y-a.y)}
function liegt(t){return !!(!t||t.g.dead||t.down||t.fallTimer>0||t.surrendered)}
// Lag er schon, als der Lauf begann (z.lag), bleibt er ein Ziel; stürzt er erst danach, geht der Schlag ins Leere
function entgeht(t,z){return liegt(t)&&!(z.lag&&t&&!t.g.dead&&!t.down&&!t.surrendered)}
function gestoert(a){return a.g.dead||a.down||a.surrendered||a.stun>0||a.stagger>0||a.fallTimer>0||a.kneeTimer>0||a.netTimer>0||a.dodgeTimer>0||a.jumpTimer>0||a.grabbedBy||a.rearFinish||a.finishPush||a.missileGuard>0||a.wipeTimer>0||a.pierceContact||a.draggedBy||a.pinnedBy}
function gang(){var G=M.gait;return G&&G.active?G:null}
// Wie schnell der Gegner näher kommt oder zurückweicht (Punkte je Sekunde, > 0 = kommt), aus den letzten Schritten
function entgegen(a,t,dt){var s=SP.get(t);if(!s||!(dt>0))return 0;var d=abstand(a,t)||1;return -((t.x-a.x)*s.vx+(t.y-a.y)*s.vy)/d}
function spur(b,a,dt){var s=SP.get(a);if(!s||s.b!==b||b.time-s.t>.1){SP.set(a,{b:b,t:b.time,x:a.x,y:a.y,vx:0,vy:0});return}if(b.time<=s.t)return;var k=.35,vx=cl((a.x-s.x)/dt,-260,260),vy=cl((a.y-s.y)/dt,-260,260);s.vx+=(vx-s.vx)*k;s.vy+=(vy-s.vy)*k;s.x=a.x;s.y=a.y;s.t=b.time}
function schwung(a,w,art){return M.meleeTiming(a.g,w,art).swing*.55}
function holzeit(a,w){return cl(M.meleeTiming(a.g,w,'slash').wind,P.wind,P.schwer)}
function reichweite(a,t){return M.effective(a).range+t.r}

// Kommt der Gegner entgegen, bleibt er spätestens in seiner eigenen Schlagdistanz stehen: So weit trägt er zum Restweg bei, den Rest läuft der Mann allein
function halt(a,t){return mann(t)?M.effective(t).range+a.r-P.nah:t.r+a.r+7}
function dauer(a,t,d,rest,v,u){if(u<=0)return rest/Math.max(1,v+u);var frei=Math.max(0,d-halt(a,t)),t1=Math.min(rest,frei)/(v+u);return t1+Math.max(0,rest-Math.min(rest,frei))/Math.max(1,v)}
function beitrag(a,t,d,u,zeit){return u<=0?u*zeit:Math.min(u*zeit*.8,Math.max(0,d-halt(a,t)))}

// ---------- Beginn: im Lauf ausholen ----------
// art 'ansturm' (chargeTimer) oder 'sprint' (gangarten.js runAttack). Liefert true, wenn der Schlag jetzt begonnen hat
function beginne(b,a,dt){
 var sturm=a.chargeTimer>0&&a.state==='charge',G=gang(),w=M.weapon(a);if(w.ammo||!sturm&&!(G&&a.state==='move'))return false;
 var t=wer(b,a.target),lag=!!t&&t.fallTimer>0;if(entgeht(t,{lag:lag&&sturm})||gestoert(a))return false;
 var d=abstand(a,t),R=reichweite(a,t),v,basis=0;
 if(sturm)v=G&&a.gv>0?a.gv:a.moveSpeed||0;
 else{// dieselben Bedingungen wie runAttack in gangarten.js
  basis=a.gaitBase||0;v=a.gv||0;if(!G.P.runAttack||a.gaitOff||a.wind>0||a.swing>0||a.pendingStrike||a.block||a.retreat>0||a.cool>P.rest||a.energy<18||a.flankTimer>0||!basis||v<basis*P.ab)return false;
  if(Math.abs(Math.atan2(Math.sin(M.angle(a,t)-a.a),Math.cos(M.angle(a,t)-a.a)))>.6)return false}
 if(d<=R||v<20)return false;
 var u=cl(entgegen(a,t,dt),-v*.8,220),frei=t.dodgeTimer>0||t.jumpTimer>0,zeit=dauer(a,t,d,d-R+P.nah,v,u),laengst=Math.max(schwung(a,w,'overhead'),schwung(a,w,'slash'));
 // Zu kurzer Anlauf: wie bisher kein Ansturmschlag. 1.0 lässt den Mann dann ankommen und gewöhnlich zuschlagen; auch dieser Schlag beginnt im Lauf, mit der Wucht, die er dort hätte
 var kurz=sturm&&a.chargeTravel+zeit*v+v*dt<=M.T.chargeMinTravel;if(kurz){if(a.cool>P.rest||a.energy<18)return false;basis=G?a.gaitBase||0:0}
 if(frei||zeit>holzeit(a,w)+laengst)return false;
 // Abstand, bei dem 1.0 den Schlag gewürfelt hätte: im Ansturm der erste Schritt in Reichweite, im Sprint ein Stück davor
 var s=Math.max(.5,v*dt),wo=sturm?d-Math.ceil((d-R)/s)*s:Math.min(d,R+v*M.meleeTiming(a.g,w,'slash').wind*.935),x=a.x,y=a.y,k=(d-wo)/d,z={art:sturm&&!kurz?'ansturm':'sprint',t:t.id,v:v,basis:basis,zeit:0,state:a.state,phase:'aus',lag:lag};
 a.x+=(t.x-a.x)*k;a.y+=(t.y-a.y)*k;
 try{if(M.rearGripReady(a,t)||lag&&M.canGroundFinish(a,t))return false;      // Griff von hinten und Abstechen: wie bisher erst bei der Ankunft
  if(sturm&&!kurz)a.chargeBoost=M.T.chargeBoost+a.g.moves.charge*M.T.chargeBoostSkill;
  M.beginAttack(a,t)}finally{a.x=x;a.y=y}
 if(sturm)a.chargeTimer=0;
 if(sturm&&!kurz){if(G&&G.rush)G.rush(a,t);if(!(a.wind>0)){if(a.sandKick>0){z.sand=a.sandKick;a.sandKick=0;a.chargeTimer=.5;z.phase='sand';a.state='charge';Z.set(a,z);return true}a.wind=a.windMax=P.wind;return true}}
 else{if(!(a.wind>0)||['kick','shieldBash','groundFinish'].indexOf(a.technique)>=0)return true;
  if(G&&basis>0&&v>=basis*.6)a.chargeBoost=Math.max(a.chargeBoost||0,1+G.P.runHit*cl((v/basis-.6)/.85,0,1));if(G&&basis>0&&v>basis*1.15)a.rushHit={t:b.time,v:v,base:basis,kind:'run'};
  if(G&&G.onEvent)try{G.onEvent({kind:'runAttack',a:a,v:v,boost:a.chargeBoost,tech:a.technique})}catch(e){}}
 if(a.technique==='groundFinish')return true;
 z.sw=a.technique==='kick'?M.T.kickWind:a.technique==='shieldBash'?M.T.sbWind:schwung(a,w,a.technique);
 a.wind=a.windMax=Math.max(sturm?.06:.08,zeit-z.sw,sturm&&!kurz||!(a.cool>0)?0:a.cool+M.meleeTiming(a.g,w,a.technique).wind);a.jab=true;a.runAttack=null;z.frueh=sturm&&!kurz||!(a.cool>0)?0:a.wind;z.max=a.wind+P.warte;sicht(z,sturm&&!kurz?P.wind:M.meleeTiming(a.g,w,a.technique).wind);a.state=z.state;Z.set(a,z);takt(a,z,d-R+P.nah);return true}
// Übernehmen: 1.0 hat den Schlag aus dem Sprint selbst begonnen (die Abklingzeit lief erst kurz vor dem Gegner ab). Dann nur den Lauf bis zum Treffer strecken
function uebernimm(b,a){var r=a.runAttack,t=r&&wer(b,r.target);if(!r||!(a.wind>0)||liegt(t)||['kick','shieldBash','groundFinish'].indexOf(a.technique)>=0)return;var w=M.weapon(a),d=abstand(a,t),R=reichweite(a,t);var T=a.wind+schwung(a,w,a.technique),tief=cl(P.zug*T-(d-R),P.nah,Math.max(P.nah,Math.min(P.tief,d-a.r-t.r-10+R-d)));
 var z={nah:tief,art:'sprint',t:t.id,v:Math.max(r.v||0,40),basis:r.base,zeit:0,state:'move',phase:'aus',sw:schwung(a,w,a.technique)};z.max=a.wind+P.warte;sicht(z,M.meleeTiming(a.g,w,a.technique).wind);a.runAttack=null;a.jab=true;a.state='move';Z.set(a,z);takt(a,z,d-R+P.nah)}
function sicht(z,w){w*=P.sicht;z.sicht=w;z.duck=P.duck*Math.min(w,Math.max(0,M.T.dodgeTime-z.sw))}
// Schrittfolge so strecken oder raffen, dass beim Treffer der vordere Fuß aufsetzt: der letzte Schritt wird der Ausfallschritt. Die Schrittlänge geht mit, darum rutscht kein Fuß
function takt(a,z,weg){var L=a.gaitStride||44,n=weg/L*2*PI,p=((a.phase||0)%(2*PI)+2*PI)%(2*PI),ziel=Math.max(1,Math.round((p+n)/(2*PI)))*2*PI-p;if(ziel<n*.55)ziel+=2*PI;z.f=n>.3?cl(ziel/n,P.schritt[0],P.schritt[1]):1}

// ---------- Lauf bis zum Treffer ----------
// Vor dem Rechenschritt des Mannes: Tempo und Ausholen aneinander anpassen. Geschoben wird über den Stoß kx/ky von 1.0, so gelten Mauer und Hindernisse
function vor(b,a,z,dt){var t=wer(b,z.t),p=a.pendingStrike,weg=entgeht(t,z),d=t?abstand(a,t):0,R=t?reichweite(a,t):0,v=0;z.zeit+=dt;
 if(z.phase==='nach'){z.nach-=dt;z.v*=Math.exp(-dt/(z.leer?P.brems*2:P.brems));v=z.v;if(z.nach<=0||v<12){Z.delete(a);return null}
  if(t&&!t.g.dead){var grenze=Math.max(a.r+t.r+7,Math.min(R-(mann(t)?P.weiter:P.nah),z.d0));if(d-v*dt<grenze)v=Math.max(0,(d-grenze)/dt)}}
 else if(z.phase==='sand'){var G0=gang();v=z.v;a.chargeTimer=Math.max(a.chargeTimer,.2);if(weg){Z.delete(a);a.chargeTimer=0;return null}if(d-v*dt<R){Z.delete(a);a.chargeTimer=0;a.sandKick=z.sand;a.wind=a.windMax=P.wind;return null}return{an:a.a,v:0,lauf:true}}
 else{var G=gang(),aus=weg||t.dodgeTimer>0||t.jumpTimer>0,rest=d-R+(z.nah||P.nah),u=weg?0:cl(entgegen(a,t,dt),-z.v*.8,220);
  if(z.art==='ansturm'&&G&&!weg&&a.wind>0){var ef=M.effective(a),voll=ef.speed*(M.T.chargeSpeed+a.g.moves.charge*M.T.chargeSpeedSkill);a.gv=z.v;z.v=G.charge(a,voll,ef,dt)}
  if(a.rushHit&&!a.rushHit.weg&&z.v>a.rushHit.v)a.rushHit.v=z.v;
  if(!aus){a.a=M.angle(a,t);z.an=a.a}
  if(z.an==null)z.an=a.a;
  if(a.wind>0){// Ausholen folgt dem Restweg: nie rückwärts, höchstens halten (warte) oder gut doppelt so schnell
   if(!aus){var soll=dauer(a,t,d,rest,Math.max(20,z.v),u)-z.sw;if(a.wind-dt<soll&&z.zeit<z.max&&soll<P.weg)a.wind=Math.min(a.windMax,a.wind+Math.min(dt,soll-(a.wind-dt)));else if(a.wind-dt>soll&&!z.frueh)a.wind=Math.max(1e-6,a.wind-Math.min(dt*1.4,a.wind-dt-soll))}
   v=aus?z.v:Math.min(z.v*1.12,(rest-beitrag(a,t,d,u,a.wind+z.sw))/Math.max(dt,a.wind+z.sw))}
  else if(p){if(!aus&&rest<=1&&p.left>dt*3){var q=Math.min(p.left-dt*3,dt*.8);p.left-=q;if(a.swing>0)a.swing=Math.max(.01,a.swing-q)}      // Gegner kam entgegen: Schwung schneller durchziehen
   v=aus?z.v*.8:Math.min(z.v*1.3,(rest-beitrag(a,t,d,u,p.left))/Math.max(dt,p.left))}
  v=Math.max(P.zug*1.3,v);if(t&&!t.g.dead){var eng=Math.max(a.r+t.r+7,R-Math.max(mann(t)?P.weiter:P.nah,z.nah||0));if(d-v*dt<eng)v=Math.max(0,(d-eng)/dt)}
  z.vz=v}
 return{an:z.phase==='nach'?z.an:z.an==null?a.a:z.an,v:v,lauf:true}}
function ende(a,z,leer){z.phase='nach';if(a.gaitRush)a.gaitRush=0;/* der Ansturm ist vorbei: sonst springt die Waffe gleich nach dem Schlag wieder nach hinten */z.leer=leer;z.nach=leer?P.nach*1.6:P.nach;z.v=Math.max(z.vz||0,leer?z.v*.6:0);var b=M.s.battle,t=wer(b,z.t);z.d0=t?abstand(a,t):0}
// Unterbrochen (getroffen, gestolpert, ausgewichen): Die Wucht des Laufs ist weg und bleibt nicht am nächsten Schlag hängen
function vorbei(a,z){Z.delete(a);if(z.phase!=='nach'){a.chargeBoost=0;a.rushHit=null}}
// Schlag ohne Ziel: 1.0 bräche ab und der Mann stünde mit erhobener Waffe da. Hier schwingt er aus, ohne Treffer und ohne Kosten
function leerschlag(a){var k=a.technique,s=M.meleeTiming(a.g,M.weapon(a),k).swing;a.wind=0;a.chargeBoost=0;a.rushHit=null;a.pendingStrike=null;if(k==='kick'||k==='shieldBash')return;a.swingKind=k;a.swingMax=a.swing=s;a.contactPoint=null}

function schrittMann(ua,a,dt,args){var b=kampf();if(!b||!mann(a))return ua.apply(M,args);
 var z=Z.get(a),L=null,r;if(z&&z.b&&z.b!==b){Z.delete(a);z=null}
 // Wer angegriffen wird, reagiert wie bisher: Decken und Ausweichen hängen in 1.0 daran, wie lange er das Ausholen sieht (sicht) und ob das Ausweichen beim Treffer noch läuft (duck). Beides zählt jetzt vom Treffer zurück
 var hak=0;b.actors.forEach(function(x){if(x===a||x.team===a.team||x.target!==a.id)return;var q=Z.get(x);if(!q||q.phase!=='aus')return;var p=x.pendingStrike,rest=x.wind>0?x.wind+q.sw:p?p.left:9;
  (L=L||[]).push([x,x.wind]);x.wind=rest<=q.sicht?1e-5:0;if(rest>q.duck)hak=1;else if(rest<=q.sicht)hak=hak||-1});
 if(hak>0)a.dodgeCD=(a.dodgeCD||0)+100;else hak=0;
 var S=null;if(z){z.b=b;if(gestoert(a)||z.phase==='aus'&&!(a.wind>0)&&!a.pendingStrike){vorbei(a,z);z=null}else S=vor(b,a,z,dt)}
 if(z&&S&&z.phase==='aus'&&a.wind>0&&a.wind<=dt&&entgeht(wer(b,z.t),z)){leerschlag(a);ende(a,z,true)}
 var kx=a.kx||0,ky=a.ky||0;if(S&&S.v>0){a.kx=kx+Math.cos(S.an)*S.v;a.ky=ky+Math.sin(S.an)*S.v}
 try{r=ua.apply(M,args)}finally{if(L)L.forEach(function(x){if(x[0].wind===1e-5||x[0].wind===0&&Z.get(x[0])&&!gestoert(x[0]))x[0].wind=x[1]});if(hak)a.dodgeCD-=100}
 if(S&&S.v>0){var e=Math.exp(-8*dt);a.kx-=Math.cos(S.an)*S.v*e;a.ky-=Math.sin(S.an)*S.v*e}
 if(z&&S&&Z.get(a)===z&&!gestoert(a)){if(z.phase!=='nach'||a.swing>0)z.laeuft=true;if(z.phase==='aus'&&(a.wind>0||a.pendingStrike)&&a.state!=='kick'&&a.state!=='shieldbash')a.state=z.state;if(gang()&&z.phase==='aus'){a.gv=z.vz||0;a.gaitT=b.time}}
 else if(z&&gestoert(a))vorbei(a,z);
 if(!Z.get(a)&&!a.g.dead&&!a.down){if(a.runAttack&&a.wind>0)uebernimm(b,a);else beginne(b,a,dt)}
 return r}

function treffer(rs,a,args){var b=kampf(),z=b&&Z.get(a),p=a.pendingStrike;if(!z||!p||z.phase!=='aus')return rs.apply(M,args);var dt=args[1]||0,t=wer(b,p.target);if(p.left-dt>0)return rs.apply(M,args);
 var leer=entgeht(t,z)||abstand(a,t)>p.ef.range+t.r+12,cool=a.cool,r;
 if(entgeht(t,z)){a.pendingStrike=null;a.rushHit=null;a.comboReady=false;ende(a,z,true);return}
 r=rs.apply(M,args);if(leer){a.rushHit=null;a.comboReady=false;a.cool=Math.max(a.cool||0,cool||0)}      // ins Leere: kein Nachschlag aus dem Schwung
 if(Z.get(a)===z)ende(a,z,leer);return r}

// Beine und Schrittfolge laufen bis zum Treffer und beim Auslaufen weiter
function beine(ul,a,args){var b=kampf();if(!b||!mann(a)){if(b)spur(b,a,args[4]||1/60);return ul.apply(M,args)}
 var z=Z.get(a),dt=args[4]||1/60,st=a.state,p=args[3]||0,r;if(z&&z.phase!=='sand'&&(a.wind>0||a.pendingStrike||a.swing>0||a.kickTimer>0||a.shieldBashTimer>0)){a.state=z.state;try{r=ul.apply(M,args)}finally{a.state=st}
  if(z.f&&z.f!==1&&z.phase==='aus'&&a.gaitStride>0&&a.moveSpeed>1){var dp=((a.phase-p)%(2*PI)+2*PI)%(2*PI);a.phase=(p+dp*z.f)%(2*PI);a.gaitStride/=z.f}}
 else r=ul.apply(M,args);
 spur(b,a,dt);return r}

function start(m,an){if(M||!m||!an||!m.updateActor)return;M=m;AN=an;
 var bau=an.build;an.build=function(){var b=bau.apply(this,arguments);if(P.soll&&b)neu.add(b);return b};
 var ua=m.updateActor;m.updateActor=function(a,dt){return schrittMann(ua,a,dt,arguments)};
 var rs=m.resolveStrike;m.resolveStrike=function(a){return treffer(rs,a,arguments)};
 var ul=m.updateLocomotion;m.updateLocomotion=function(a){return beine(ul,a,arguments)}}
// Für das Bild (kampfansturm.js): phase 'aus' = holt aus oder schwingt im Lauf, 'nach' = läuft aus
P.lage=function(a){return M&&Z.get(a)||null};P.gilt=function(b){return neu.has(b)};P.start=start;
root.AT3ANKUNFT=P;start(root.MG,root.AN);
})(typeof self!=='undefined'?self:this);
