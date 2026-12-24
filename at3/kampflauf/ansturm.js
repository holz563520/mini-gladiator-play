// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „ansturm“ (RN10, RENNEN_FAHRPLAN.md): Ansturm, Flucht, Verfolgung, Rückwärtslauf für alle, Schlag aus dem Lauf mit Wucht. Nur Bild, Notausschalter ?rn10=0. Trägt sich bei AT3LAUF (../kampflauf.js) ein.
// · Im Lauf (vor, form): Ansturm tief, mit hohem Knie und längerem Schritt, der letzte ist der längste. Verfolger liegen vorn, der freie Arm greift nach dem Gegner. Flüchtende beugen sich weg und blicken sich um (K.kopf).
//   Wer rückwärts läuft (außer Schützen, die hat schuetzen.js), macht kurze flache Schritte auf dem Ballen, aufrecht, Waffe und Schild oben. K.rueckwaerts(a) sagt kampflauf.js, wie sehr jemand rückwärts läuft, K.sturmform(L) legt die Haltung auch beim Ausklingen auf.
// · Schlag aus dem Lauf (kampfankunft.js): Vor dem Treffer holt der ganze Körper aus und wirft sich hinein, der vordere Fuß greift weiter vor. Danach läuft die Wucht nach: Rumpf und Waffe gehen durch, der Mann geht in die Knie, erst der hintere, dann der vordere Fuß kommt nach.
// · Regel 5: Rumpf, Hände und Waffe sind im Treffer genau wie ohne diesen Teil. Das Ausholen kommt in arena.js (stellen) erst nach der Glättung dazu und ist RUHE Sekunden vorher zu Ende, das Nachlaufen beginnt erst mit dem ersten gemalten Bild danach und ist weg, bevor ein anderer trifft oder der nächste Schlag kommt.
// Zustand nur in einer WeakMap, kein Zufall, kein Feld am Kämpfer. Bei sehr vielen Läufern (menge.viele, RN7) fällt der Schlag weg, der Lauf bleibt. Alle Zahlen sind Vorschläge (Regel 11).
(function(K){'use strict';
var W={KURZ:.34,SCHRITT:[.03,.07],TIEF:2.2,VOR:3.4,KNIE:.08,JAGD:3,FLUCHT:3.5,RUHE:.045,HOLEN:{lean:11,tief:2.4,x:-3,y:-3,an:-.2},ZWEI:[-8,0]/* Zweihänder ziehen die Hände beim Ausholen weiter zurück, sonst ginge die lange Klinge vor dem eigenen Gesicht vorbei (RN12) */,NACH:{lean:9,tief:3.4,nick:1.4,x:2.5,y:4,an:.22,auf:.07,halt:.12,ab:.32},FUSS:[7,.17],fehler:null};
var MG=null,merk=new WeakMap(),lauf=new WeakMap();
function klemm(x,u,o){return x<u?u:x>o?o:x}
function sanft(x){x=klemm(x,0,1);return x*x*(3-2*x)}
function mix(a,b,k){return a+(b-a)*k}
function kampf(){return MG&&MG.s&&MG.s.battle||null}
function wer(b,id){if(id==null)return null;for(var i=0;i<b.actors.length;i++)if(b.actors[i].id===id)return b.actors[i];return null}

// ── Im Lauf ──
// Läuft er dem Blick entgegen? 0 = vorwärts oder seitlich, 1 = rückwärts
function rueck(a){var w=a.a||0,d=(a.gaitForward==null?1:a.gaitForward)*Math.abs(Math.cos(w))+(a.gaitDepth||0)*Math.sin(w);return sanft((.05-d)/.4)}
function sturm(a){return a.state==='charge'?1:a.state==='move'||a.state==='flank'?klemm(K.sturmlauf(a),0,1):0}
// Wen jagt er, wer jagt ihn? Aus Ziel, Laufrichtung und Tempo beider. {jagd, flucht}
function lage(a){var b=kampf(),R={jagd:0,flucht:0,nah:0},t,i,x,d,ri=K.richt(a);if(!b||ri==null)return R;t=wer(b,a.target);
 function hin(p,q){return Math.cos((K.richt(p)||0)-Math.atan2(q.y-p.y,q.x-p.x))}
 if(t&&!t.down){d=Math.hypot(t.x-a.x,t.y-a.y);R.nah=1-sanft((d-70)/70);if(d<260&&(t.gaitSpeed||0)>35&&hin(a,t)>.6&&hin(t,a)<-.4)R.jagd=1}
 if((a.gaitForward==null?1:a.gaitForward)>.3)for(i=0;i<b.actors.length;i++){x=b.actors[i];if(x===a||x.team===a.team||x.target!==a.id||x.down||x.g&&x.g.dead)continue;d=Math.hypot(x.x-a.x,x.y-a.y);if(d<240&&(x.gaitSpeed||0)>35&&hin(x,a)>.6&&hin(a,x)<-.5){R.flucht=1;break}}return R}
var FELD=['r','s','j','f','n'];
function vor(L){if(L.w&&L.w.ammo)return;var a=L.a,S=lauf.get(a),t=L.seit,Z=lage(a),z={r:rueck(a),s:sturm(a)*sanft(t/.3),/* die ersten Schritte gehören RN4 */j:Z.jagd,f:Z.flucht,n:Z.nah},g,i;
 if(!S||t<S.t||t-S.t>.5){S={t:t,r:z.r,s:z.s,j:z.j,f:z.f,n:z.n,m:1};lauf.set(a,S)}else{g=1-Math.exp(-13*(t-S.t));for(i=0;i<5;i++)S[FELD[i]]+=(z[FELD[i]]-S[FELD[i]])*g;S.t=t}
 S.m=(1-W.KURZ*S.r)*(1+(1-S.r)*S.s*(W.SCHRITT[0]+W.SCHRITT[1]*S.n));L.bein*=S.m}
function form(L){var S=lauf.get(L.a),H=L.H;if(!S||!H||L.w&&L.w.ammo)return;var r=S.r,v=1-r,s=S.s*v,f=1-W.KURZ*r,q=(2-H.m.x)/19,R=K.richtung&&!K.aus.richtung&&K.richtung.lage(L.a),quer=R?Math.min(1,Math.abs(R.vor)):1,mt,ot;      // quer: läuft er in die Tiefe (RN8), beugt er sich nicht zur Seite
 fuss(H.r,1);fuss(H.l,-1);
 function fuss(F,seite){var m=-1+K.SEITE*seite;F[0]=m+(F[0]-m)*S.m;F[1]*=(1-.55*r)*(1+W.KNIE*s);if(F[2]>0)F[2]*=1-.75*r}
 H.t=H.t*f+1.5*r+W.TIEF*s;H.lean=mix(H.lean,2.5*quer,r)+Math.max(0,19-H.lean)/8*v*quer*Math.min(W.VOR+W.JAGD,W.VOR*s+W.JAGD*S.j*v+W.FLUCHT*S.f*v);H.tilt*=v;H.kopf*=v;H.brust*=f;H.nick=H.nick*f-1.2*S.j*v;
 // Rückwärts schwingen die Arme nur halb, Waffe und Schild bleiben oben und bereit; wer flieht, rudert stärker
 mt=H.m.y-4-9*q;ot=H.o.y-4+9*q;q*=(1-.5*r)*(1+.18*S.f*v);H.m.x=2-19*q;H.m.y=4+9*q+mt-5*r;H.o.x=17*q;H.o.y=4-9*q+ot-5*r}

// Flüchtende sehen sich um: alle gut anderthalb Sekunden ein kurzer Blick, jeder zu seiner Zeit
function eigen(a){var s=String(a.g.id||a.id),h=11,i;for(i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%997;return h/997}
function umblick(a){var S=a&&a.g&&lauf.get(a),q;if(!S||!(S.f>.6))return false;q=K.bild.hol&&K.bild.hol(a,MG.weapon(a));return !!q&&q.o>.8&&(S.t/1.7+eigen(a))%1<.32}

// ── Schlag aus dem Lauf, Griff des Verfolgers: äußerste Schicht um alles andere ──
// Sekunden bis zum Treffer eines Schlags, 0 auch im ersten Bild danach, 9 = keiner
function rest(x){var p=x.pendingStrike;return x.pierceContact?0:x.wind>0?x.wind+.08:p?Math.max(0,p.left||0):x.swing>(x.swingMax||.3)*.2?0:9}
// Trifft ihn gleich ein anderer? 1 = nein, 0 = gleich oder jetzt
function sicher(b,a){var k=1,i,x,T;for(i=0;i<b.actors.length;i++){x=b.actors[i];if(x===a||x.g&&x.g.dead)continue;T=rest(x);if(T>.3)continue;
  if(x.target===a.id||x.pendingStrike&&x.pendingStrike.target===a.id||x.pierceContact&&x.pierceContact.target===a.id||x.team!==a.team&&(x.swing>0?x.swingKind:x.technique)==='spin'&&Math.hypot(x.x-a.x,x.y-a.y)<150)k=Math.min(k,sanft((T-.065)/.15))}return k}
var STOER=['fallTimer','kneeTimer','netTimer','jumpTimer','dodgeTimer','kickTimer','shieldBashTimer','stagger','stun','guardTime','wipeTimer','mercyTimer'],FEST=['down','grabbedBy','rearFinish','finishPush','finisher','pierceContact','draggedBy','pinnedBy','lift','block'],NIE={kick:1,shieldBash:1,groundFinish:1,shoot:1};
function frei(a){var i;for(i=0;i<FEST.length;i++)if(a[FEST[i]])return false;for(i=0;i<STOER.length;i++)if(a[STOER[i]]>0)return false;return !a.g.dead}
// Nur für Waffen, mit denen auch gerannt wird, und nur mit Könnensstufen: sonst steht jeder wie heute (die Stellen in arena.js fragen auch ohne sie)
function darf(a,w){var KS=MG.skillMoves,T=K.teile.waffen;return !!KS.applies(a,w,'step')&&(!K.aus.waffen&&!!T&&!!T.gilt&&T.gilt(a,w)||!w.twoHand&&w.id!=='fist'&&w.hand!=='l'&&w.sprite!==1&&w.sprite!==5&&!!MG.usableShield(a))}
// Zustand dieses Bilds: h = Ausholen 0…1, n = Nachlaufen 0…1, vf und hf = vorderer und hinterer Fuß, g = Griff nach vorn; null = nichts zu tun
function stand(a,w){var b=kampf();if(!b||!a||!a.g||!w||w.ammo||!K.bild.an||W.fehler)return null;var t=K.bild.uhr(b),S=merk.get(a);if(S&&S.t===t&&S.b===b&&S.wind===a.wind&&S.swing===a.swing)return S.aktiv?S:null;
 var A=(typeof self!=='undefined'?self:{}).AT3ANKUNFT,z=A&&A.lage?A.lage(a):null,Q=lauf.get(a),griff=Q&&Q.j>.02;
 if(!z&&!griff&&!(S&&S.aktiv)||!darf(a,w))return null;
 if(S&&(S.b!==b||t<S.t||t-S.t>.3))S=null;var alt=S,dt=alt?t-alt.t:0;S=alt||{b:b,z:null,h:0,n:0,g:0,seit:-1,von:0,s:0,vf:0,hf:0,hy:0,vy:0};S.t=t;S.b=b;S.wind=a.wind;S.swing=a.swing;merk.set(a,S);
 var ok=frei(a)&&!(K.menge&&K.menge.viele()),art=a.wind>0?a.technique:a.swingKind,R=9;
 if(z&&S.z!==z&&z.phase==='aus'&&!NIE[art]){S.z=z;S.seit=-1;S.neu=false;S.von=t;S.h=0;S.dauer=(a.wind||0)+(z.sw||.1);S.rund=art==='spin';/* Der Rundschlag dreht den ganzen Mann: dort bekommen nur Rumpf und Knie die Wucht */S.s=klemm((z.v||90)/110,.55,1.15)*(.85+.3*Math.min(1,(w.weight||3)/6))}
 if(S.z&&z!==S.z&&S.seit<0)S.z=null;      // unterbrochen
 if(S.z&&S.seit<0&&z===S.z){if(z.phase==='aus')R=a.wind>0?a.wind+(z.sw||0):a.pendingStrike?a.pendingStrike.left:0;else{S.seit=t;S.sw0=a.swing||0;S.leer=!!z.leer}}      // dieses Bild ist noch der Treffer selbst: n = 0
 // Ausholen: hinauf ab dem Beginn, RUHE Sekunden vor dem Treffer wieder ganz weg
 var h=S.z&&S.seit<0&&ok?sanft((t-S.von)/Math.max(.05,S.dauer*.4))*sanft((R-W.RUHE)/.11):0,c=S.seit>=0?t-S.seit:-1,N=W.NACH,n=0,k,ende=N.auf+N.halt+N.ab,vf=0,hf=0,hy=0,vy=0;
 k=ok?sicher(b,a):0;if(S.seit>=0&&(S.neu=S.neu||a.wind>0||!!a.pendingStrike&&c>0||a.swing>S.sw0))k*=sanft((rest(a)-.065)/.15);S.sw0=a.swing||0;      // schon der nächste eigene Schlag
 if(c>=0){n=sanft(c/N.auf)*(1-sanft((c-N.auf-N.halt)/N.ab))*(S.leer?1.2:1);if(c>ende+.1)S.z=null}
 // Vorderer Fuß (rechts): greift in der Luft weiter vor, steht im Treffer dort und wird zum Schluss mit einem kleinen Schritt zurückgeholt. Hinterer Fuß: steht auf dem Ballen und zieht nach dem Treffer nach
 if(S.z&&ok&&!S.rund){if(S.seit<0)vf=sanft(1-(R-.02)/W.FUSS[1])*S.s;else{var q=klemm((c-.2)/.18,0,1);vf=(1-sanft(q))*S.s;vy=q>0&&q<1?Math.sin(Math.PI*q)*2.6*S.s:0;q=klemm((c-.05)/.2,0,1);hf=Math.sin(Math.PI*q)*S.s;hy=hf*2.4}}
 function ziehe(alt,neu,schnell){var m=dt/schnell;return neu>=alt?Math.min(neu,alt+m*2):Math.max(neu,alt-m)}
 S.h=S.seit<0?(h>=S.h?Math.min(h,S.h+dt/.05):h)*1:0;S.n=ziehe(S.n,S.n>0||c<.1?n*k:0,.09);if(!ok)S.n=Math.max(0,S.n-dt/.05);S.h=Math.min(S.h,k);S.n=Math.min(S.n,k*1.2);S.vf=ok?vf*k:Math.max(0,S.vf-dt/.1)*k;S.vy=vy;S.hf=ok?hf*k:0;S.hy=ok?hy*k:0;
 // Griff des Verfolgers: nur im vollen Lauf und lange genug vor jedem Schlag
 var G=0;if(griff&&ok&&!z){var l=K.bild.hol(a,w);if(l&&l.o>.05)G=Q.j*(1-Q.r)*l.o*sanft((K.bild.bald(b,t,a)-.3)/.25)}S.g+=klemm(G-S.g,-dt/.12,dt/.2);if(S.g<.004&&G<=0)S.g=0;
 S.aktiv=S.h>0||S.n>0||S.vf>0||S.hf>0||S.g>0||!!S.z;return S.aktiv?S:null}

function haenge(M){MG=M;var KS=M.skillMoves,evade=KS.evade,pose=KS.pose,kopf=K.kopf;K.kopf=function(a){return !!kopf&&kopf(a)||umblick(a)};
 function holen(a,w){try{return stand(a,w)}catch(e){aus(e);return null}}
 function aus(e){W.fehler=e;K.bild.fehler=K.bild.fehler||e;if(typeof console!=='undefined')console.error('Schlag aus dem Lauf abgeschaltet:',e)}
 KS.evade=function(a,w){var r=evade.apply(this,arguments),S=holen(a,w);if(!S||!S.vf&&!S.hf&&!S.vy)return r;var f=r&&r.feet||{r:{x:0,y:0,toe:0},l:{x:0,y:0,toe:0}},vor=a.moveSpeed>1.5&&a.gaitForward<0?-1:1;
  return Object.assign({},r,{lift:r&&r.lift||0,feet:{r:Object.assign({},f.r,{x:f.r.x+W.FUSS[0]*S.vf*vor,y:f.r.y-S.vy}),l:Object.assign({},f.l,{x:f.l.x+3*S.hf*vor,y:f.l.y-S.hy,toe:(f.l.toe||0)+.35*S.hf})}})};
 KS.pose=function(a,w,o,mh,oh,an){var r=pose.apply(this,arguments),S=holen(a,w);if(!S||!S.g||w.twoHand)return r;var f=r?r.off:oh,c=o.chest||{x:0,y:-50},g=S.g*(o.shield?.7:1);
  return Object.assign({},r,{main:r?r.main:mh,off:Object.assign({},f,{x:mix(f.x,c.x+(o.shield?17:17.5),g),y:mix(f.y,c.y+(o.shield?4:-6),g)}),angle:r?r.angle:an})};
 // Rumpf, Hände und Waffe des Schlags für die Stellen in arena.js. Sie kommen erst nach der Glättung dazu: Was sie sich merkt, bleibt wie ohne diesen Teil, sonst hinge das Ausholen bis in den Treffer nach
 K.schlag=function(a,w){var S=holen(a,w);if(!S||!S.h&&!S.n)return null;var h=S.h*S.s,n=S.n*S.s,x=(W.HOLEN.lean*h+W.NACH.lean*n)*(.4+.6*Math.abs(Math.cos(a.a||0))),y=W.NACH.nick*n,stich=(a.wind>0?a.technique:a.swingKind)==='thrust';
  function um(c,k,s,v){c.x+=v*x;k.x+=v*x;k.y+=v*y;s.l.x+=v*x;s.r.x+=v*x}
  return{lift:W.HOLEN.tief*h+W.NACH.tief*n,tilt:.03*h+.05*n,hin:function(c,k,s){um(c,k,s,1)},weg:function(c,k,s){um(c,k,s,-1)},
   hand:function(m,o,wi){var zw=!!w.twoHand&&!stich,dx=S.rund?0:(zw?W.ZWEI[0]:W.HOLEN.x)*h+W.NACH.x*n*(stich?1.6:1),dy=S.rund||stich?0:(zw?W.ZWEI[1]:W.HOLEN.y)*h+W.NACH.y*n;m.x+=x+dx;m.y+=dy;o.x+=x+(w.twoHand?dx:0);if(w.twoHand)o.y+=dy;return S.rund||stich?wi:wi+W.HOLEN.an*h+(wi<1?W.NACH.an*n:0)}}}}

K.rueckwaerts=rueck;K.sturmform=form;K.ansturm=W;W.zustand=function(a){return merk.get(a)};W.lauf=function(a){return lauf.get(a)};
K.teil('ansturm',{vor:vor,nach:form,stellen:[
 ["bodyTilt=sm1(SMS,'tilt',bodyTilt,.09,true,0);}","bodyTilt=sm1(SMS,'tilt',bodyTilt,.09,true,0);}const RNS=SMS&&self.AT3LAUF?.schlag?.(a,w)||null;if(RNS){bodyLift+=RNS.lift;bodyTilt+=RNS.tilt;}"],
 ["r:{x:chest.x+9,y:chest.y+1}};\n","r:{x:chest.x+9,y:chest.y+1}};if(RNS)RNS.hin(chest,head,shoulders);\n"],
 ["const carriesShield=!a.bodyView&&","if(RNS)RNS.weg(chest,head,shoulders);const carriesShield=!a.bodyView&&"],
 ["limitArm(shoulders.r,mainHand);limitArm(shoulders.l,offHand);}\nif(FX)","limitArm(shoulders.r,mainHand);limitArm(shoulders.l,offHand);}if(RNS){RNS.hin(chest,head,shoulders);weaponAngle=RNS.hand(mainHand,offHand,weaponAngle);limitArm(shoulders.r,mainHand);limitArm(shoulders.l,offHand);}\nif(FX)"]]});
// Die Teile laden in beliebiger Reihenfolge: erst einhängen, wenn alle anderen hängen (auch wechsel.js), damit diese Schicht immer außen liegt
var anschluss=K.anschluss;K.anschluss=function(M){var r=anschluss.apply(this,arguments);if(r)Promise.resolve().then(function(){haenge(M)});return r};
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
