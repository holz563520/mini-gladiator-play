// WAS DIE DATEI TUT: Heilen im Krankenhaus (AT3 Schritt KH0, MEDICUS_FAHRPLAN.md): wer beim Medicus liegt, in welchem Bett, wie lange noch und warum (self.AT3KH, Weltkern).
// Geheilt wird hier nichts: die tägliche Heilung bleibt genau die aus 1.0 (KK.heile, glaHeil), kostenlos. Hier stehen nur Betten, Bettruhe und Auskunft.
// Ins Bett kommt, wer schwer verletzt ist (ruht), unter REIN Gesundheit hat oder nach einem Eingriff ruhen muss. Auf steht, wer nichts davon mehr hat und mindestens RAUS
// Gesundheit. Wer unterwegs ist (Überfall, fremde Arena, Turnier, Karren), gibt sein Bett frei.
// · patienten(z) → [{pid, hp, ruht, guete 0–3, tage, grund, bett, ruhe}], Schwerste zuerst. bett = fester Platz ab 0 (Etage −3 − (bett ÷ 24), Platz bett mod 24), bleibt bis
//   zum Aufstehen; frei wird zuerst das oberste vergeben, an die Schwersten zuerst. guete = Bettqualität (reine Grafik) nach Gesundheit: 0 Floor, 1 Plank, 2 Mattress, 3 Clean One.
//   tage = Tageswechsel bis zum Aufstehen (Vorausrechnung mit den Regeln aus data.js advanceDay), −1 = nicht absehbar (Glied verloren, zu viel Dauerschaden).
//   grund: op, beaten (Bettruhe nach einer Tracht Prügel, TD1), limb, skull, fracture, internal, bleed, wound, weak.
// · etagen(z) → offene Bettenetagen (mindestens 1, wird nie kleiner). imBett(z, pid) → Bett oder −1. bettruhe(z, pid[, am]) → Resttage nach einem Eingriff (KH3), am = anderer Spieltag statt heute.
// · buche(z, {art, pids, tage}) trägt einen Eingriff ein: e = [{a, p:[pid], t:Spieltag, d:Tage}], höchstens 60, laufende fallen nie heraus. bettruhe() liest außerdem die Marke
//   dokUntil aus 1.0 an den Körperteilen (doktor.js, annaehen.js), sofern dort der AT3-Spieltag steht.
// Spielstand z.kh (optional) = {b:[pid je Bett, 0 = frei], n, e, u, k}. u gehört assessment.js (KH2) und wird nur aufbewahrt; k = Zähler der Gladiatoren bei der letzten Prüfung.
// Kosten: je Tick ein Vergleich. Gerechnet wird nur, wenn sich an den Gladiatoren etwas geändert hat, und einmal je Spielstunde; die Resttage einmal je Datenstand eines
// Patienten. Nichts je Bild, kein Zufall. Zahlen sind Vorschläge (Regel 11). Notausschalter ?kh=0, ?kh0=0: Medicus wie vorher, der Spielstand bleibt liegen.
(function(root){
'use strict';
var AUS=/[?&]kh0?=0\b/.test(root.location&&root.location.search||'');
var REIN=50,RAUS=70,JE=24,TAG=12000,STUNDE=500,MAXE=60,WEIT=60,MAXB=4096,MAXRUHE=60;
function node(n){return typeof module!=='undefined'&&module.exports?require(n):null}
function ANG(){var a=root.AT3ANGRIFFZUG||node('./angriffzug.js');return a&&!a.AUS?a:null}
function FA(){var a=root.AT3FREMDARENA||node('./fremdarena.js');return a&&!a.AUS?a:null}
function FUH(){return root.AT3FUHREN||node('./fuhren.js')}
function TU(){return root.AT3PARKTURNIER||node('./parkturnier.js')}
function LB(){return root.AT3LUDUSB||node('./ludusbauten.js')}
function tag(z){return Math.floor(z.tick/TAG)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function neu(){return{b:[],n:1,e:[],u:{},k:-1}}
// Felder ergänzen, falls ein anderer Schritt (KH2, KH3) z.kh zuerst angelegt hat
function kh(z){var H=z.kh||(z.kh=neu());if(!H.b)H.b=[];if(!H.n)H.n=1;if(!H.e)H.e=[];if(!H.u)H.u={};if(H.k==null)H.k=-1;return H}
function weg(z,id){var a=z.gla;return !!(ANG()&&ANG().weg(z,id))||!!(a.fa&&FA()&&FA().weg(z,id))||!!(z.fu&&FUH()&&FUH().weg(z,id))||!!(z.prk&&z.prk.tu&&TU()&&TU().weg(z,id))}      // WL3: angriffzug.js weg() kennt auch Suchtrupp und Bande, darum auch ohne Angriff fragen

// ── Bettruhe nach Eingriffen ──
function bettruhe(z,pid,am){var r=z.gla&&z.gla.per[pid],d=am==null?tag(z):am,n=0,i,k,e,E=z.kh&&z.kh.e||[],B=r&&r.g&&r.g.body;pid=+pid;if(AUS||!r)return 0;
 for(i=0;i<E.length;i++){e=E[i];if(e&&e.p&&e.p.indexOf(pid)>=0)n=Math.max(n,e.t+e.d-d)}
 for(k in B)if(B[k]&&B[k].dokUntil>d)n=Math.max(n,B[k].dokUntil-d);
 return Math.min(MAXRUHE,n)}
// Kommt die laufende Bettruhe von einer Tracht Prügel (diebe.js) und nicht von einem Eingriff?
function verpruegelt(z,pid,ru){var E=z.kh&&z.kh.e||[],d=tag(z);pid=+pid;return E.some(function(e){return e&&e.a==='beating'&&e.p&&e.p.indexOf(pid)>=0&&e.t+e.d-d>=ru})}
function buche(z,w){if(AUS||!z.gla||!w||!Array.isArray(w.pids)||!w.pids.length||!ganz(w.tage,0,MAXRUHE))return false;var H=kh(z),d=tag(z);
 H.e.push({a:String(w.art||''),p:w.pids.map(Number),t:d,d:w.tage});for(var i=0;H.e.length>MAXE&&i<H.e.length;)if(H.e[i].t+H.e[i].d<=d)H.e.splice(i,1);else i++;
 z.gla.zaehler++;return true}

// ── Resttage: Tageswechsel aus data.js advanceDay, nur die Teile, die über Gesundheit und „schwer verletzt“ (school.js eligibility) entscheiden ──
var SPEED=3,STUFE=[0,7,16,26],DREI={head:1,neck:1,chest:1,belly:1};
function heiltage(g,spital){var B=g.body,T=[],id,p,w=0,basis=0,b=g.healing?{t:g.healing.tier|0,d:g.healing.days|0}:null,d,i,q,h,s,schlecht;
 for(id in B){p=B[id];var k=DREI[id]?3:1;w+=k;if(p.missing)return -1;
  if(p.hp>=100&&!p.fracture&&!p.internal&&!(p.bleed>0)&&!p.chronic){basis+=p.hp*k;continue}
  T.push({k:k,brust:id==='chest',hp:+p.hp||0,f:p.fracture?+p.fracture.days||0:-1,n:p.internal?p.internal===true?35:+p.internal.days||0:-1,c:+p.chronic||0,b:+p.bleed||0})}
 for(d=1;d<=WEIT;d++){s=basis;schlecht=false;
  for(i=0;i<T.length;i++){q=T[i];h=(3+(spital?1:0)+(b?STUFE[b.t]||0:0))*SPEED;
   if(q.f>=0){q.f=Math.max(0,Math.min(q.f,20*SPEED)-(b?1+b.t*.2:1)*SPEED);h=Math.min(h,2.5*SPEED);if(q.f>0)q.hp=Math.min(q.hp,64);else q.f=-1}
   if(q.n>=0){q.n=Math.max(0,q.n-SPEED);h=Math.min(h,2*SPEED);if(!q.n)q.n=-1}
   q.hp=Math.min(q.f>=0?64:q.n>=0?60:100-q.c,q.hp+h);q.b=Math.max(0,q.b-4*SPEED);
   s+=q.hp*q.k;if(q.f>=0||q.n>=0||q.b>0||q.hp<40||(q.brust&&q.hp<5))schlecht=true}
  if(b&&--b.d<=0)b=null;
  if(!schlecht&&s/w>=75&&Math.round(s/w)>=RAUS)return d}
 return -1}
function grund(g){var B=g.body,s={},id,p;for(id in B){p=B[id];if(p.missing)s.limb=1;else{if(p.fracture)s[p.fracture.skull?'skull':'fracture']=1;if(p.internal)s.internal=1;if(p.bleed>0)s.bleed=1;if(p.hp<40)s.wound=1}}
 return s.limb?'limb':s.skull?'skull':s.fracture?'fracture':s.internal?'internal':s.bleed?'bleed':s.wound?'wound':'weak'}
var MERK=new Map();      // pid → {g, gv, sp, t, gr}: gilt, solange derselbe Datenstand am Gladiator hängt (nur Auskunft, nie im Spielstand)
function vorschau(pid,r,sp){var m=MERK.get(pid),gv=r.gv|0;if(m&&m.g===r.g&&m.gv===gv&&m.hp===r.hp&&m.sp===sp)return m;m={g:r.g,gv:gv,hp:r.hp,sp:sp,t:heiltage(r.g,sp),gr:grund(r.g)};MERK.set(pid,m);A.mess.voraus++;return m}

// ── Betten vergeben ──
function hpVon(r){return r.hp==null?100:r.hp}
function schritt(z){var a=z.gla;if(AUS||!a||!a.platz)return;var H=z.kh;if(H&&H.k===a.zaehler&&z.tick%STUNDE)return;pruefe(z,a)}
function pruefe(z,a){A.mess.pruefungen++;var H=z.kh,b=H&&H.b||[],drin={},neue=[],anders=false,i,id,r,ru;
 function braucht(id,r,liegt){if(!r||!r.g||r.g.dead||(r.zustand&&r.zustand.tot))return false;var h=hpVon(r);return !!(r.ruht||h<(liegt?RAUS:REIN)||bettruhe(z,id)>0)&&!weg(z,+id)}
 for(i=0;i<b.length;i++){id=b[i];if(!id)continue;if(drin[id]||!braucht(id,a.per[id],true)){b[i]=0;MERK.delete(id);anders=true}else drin[id]=1}
 for(id in a.per)if(!drin[id]&&braucht(id,a.per[id],false))neue.push(+id);
 if(neue.length){H=kh(z);b=H.b;neue.sort(function(x,y){return hpVon(a.per[x])-hpVon(a.per[y])||x-y});
  for(i=0,ru=0;i<neue.length;i++){while(ru<b.length&&b[ru])ru++;b[ru]=neue[i]}anders=true}
 if(!H)H=kh(z);while(b.length&&!b[b.length-1])b.pop();
 H.n=Math.max(H.n,Math.ceil(b.length/JE)||1);if(anders)a.zaehler++;H.k=a.zaehler}

// ── Auskunft ──
function eintrag(z,pid,bett,sp){var r=z.gla.per[pid],hp=hpVon(r),v=vorschau(pid,r,sp),ru=bettruhe(z,pid);
 return{pid:pid,hp:hp,ruht:r.ruht|0,guete:ru>0||hp>=55?3:hp>=40?2:hp>=20?1:0,tage:!r.ruht&&hp>=RAUS&&ru>0?ru:v.t<0?-1:Math.max(v.t,ru),grund:ru>0?verpruegelt(z,pid,ru)?'beaten':'op':v.gr,bett:bett,ruhe:ru}}
function spital(z){var L=(z.kb||z.prk)&&LB();return !!(L&&L.heilung(z))}
function patienten(z){var H=z.kh,L=[],i,sp;if(AUS||!H||!H.b||!z.gla)return L;sp=spital(z);for(i=0;i<H.b.length;i++)if(H.b[i]&&z.gla.per[H.b[i]])L.push(eintrag(z,H.b[i],i,sp));
 return L.sort(function(x,y){return x.hp-y.hp||x.pid-y.pid})}
function etagen(z){return Math.max(1,z.kh&&z.kh.n|0)}
function imBett(z,pid){return AUS||!z.kh||!z.kh.b?-1:z.kh.b.indexOf(+pid)}
// Für das Spiel: hängt an die Übersicht aus gladiatoren.js (nur bei einer Änderung) je Patient bett = {nr, guete, tage, grund, ruhe} und oben kh = {n, da}
function meld(z,m){if(AUS||!m)return m;var L=patienten(z);L.forEach(function(p){var e=m.per[p.pid];if(e)e.bett={nr:p.bett,guete:p.guete,tage:p.tage,grund:p.grund,ruhe:p.ruhe}});m.kh={n:etagen(z),da:L.length};return m}

// ── Fingerabdruck und Spielstand ──
function leer(H){return !(H.b&&H.b.length)&&!(H.n>1)&&!(H.e&&H.e.length)&&!Object.keys(H.u||{}).length&&!(H.g&&H.g.length)}      // g: geprüft, für den Tagesbericht (assessment.js)
function abdruck(H,f){if(leer(H))return;f(-7710);f(H.n|0);(H.b||[]).forEach(f);(H.e||[]).forEach(function(e){f(-7711);f(e.t|0);f(e.d|0);(e.p||[]).forEach(function(p){f(p|0)})});
 Object.keys(H.u||{}).sort(function(x,y){return x-y}).forEach(function(id){f(-7712);f(id|0);f(Array.isArray(H.u[id])?H.u[id].length+1:1)})}
function stand(H){return leer(H)?undefined:JSON.parse(JSON.stringify(H))}
// Unlesbares fällt einzeln weg (dann werden die Betten neu vergeben), der Spielstand lädt immer
function ausStand(d){if(!d||typeof d!=='object')return null;var H=JSON.parse(JSON.stringify(d)),da={};
 H.b=Array.isArray(d.b)?d.b.slice(0,MAXB).map(function(p){if(!ganz(p,1,2147483647)||da[p])return 0;da[p]=1;return p}):[];
 H.n=ganz(d.n,1,Math.ceil(MAXB/JE))?d.n:1;H.e=Array.isArray(d.e)?H.e.filter(function(e){return e&&Array.isArray(e.p)&&ganz(e.t,0,2147483647)&&ganz(e.d,0,MAXRUHE)}):[];
 H.u=d.u&&typeof d.u==='object'&&!Array.isArray(d.u)?H.u:{};H.k=ganz(d.k,-1,Number.MAX_SAFE_INTEGER)?d.k:-1;return H}

var A={REIN:REIN,RAUS:RAUS,JE:JE,kh:kh,schritt:schritt,patienten:patienten,etagen:etagen,imBett:imBett,bettruhe:bettruhe,buche:buche,heiltage:heiltage,grund:grund,meld:meld,
 abdruck:abdruck,stand:stand,ausStand:ausStand,mess:{pruefungen:0,voraus:0},get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;root.AT3KH=A;
})(typeof self!=='undefined'?self:this);
