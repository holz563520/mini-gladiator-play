// WAS DIE DATEI TUT: Einzelbau aus dem Parkbericht (Schritt N12fb, Teil fba; AT3_NEUAUSRICHTUNG.md 3.4 „Parkbericht“, „Vorschläge“). Klagen die Besucher über Hunger,
// Durst oder die Latrine (parkbericht.js), schlägt der Baumeister am Plantisch ein einzelnes Gebäude vor. Hier die Rechnung im Weltkern:
// (1) Anfrage „einzel“ sucht den Standort am Park: Gelände um den Bedarfsort (Arena, sonst Mitte des Komplettbaus) wie der Komplettbau (komplettbau.js gelaende),
// für jedes vorhandene Wegfeld und jede Drehung wird das Gebäude so gelegt, dass seine Theke bzw. Tür an diesem Weg liegt, und mit den Gebäuderegeln
// (gebaeuderegeln.js plan/pruefen: Theke am normalen Weg, keine Warteschlange, Durchgang frei) und der Boden-/Leute-Prüfung (komplettbau.js pruefen) geprüft;
// der nächste gültige Platz gewinnt. „Find another location“ sperrt gezeigte Flächen (nicht), „Place manually“ legt das Gebäude um ein angetipptes Feld (hand).
// (2) Erst der Befehl ebBauen baut: prüft alles noch einmal gegen die dann aktuelle Welt, zieht den Preis ab (1 je Feld wie bau.js), sperrt die Fläche und hängt
// das Gebäude an den Komplettbau an (z.kb.bauten); bauen, Bauarbeiter, Material, Baustellenbild, Spielstand und Bild übernimmt dann komplettbau.js unverändert.
// Der Vorschlag im Parkbericht fällt dabei weg (AT3PARKBERICHT.weg). Befehl pbWeg: Vorschlag ablehnen (Pause über letzt wie bisher).
// Bedarf mit laufenden Aufträgen: laeuft(z) zählt Buden je Gruppe, die im Komplettbau noch im Bau sind (parkbericht.js schlägt dann nichts Zweites vor).
// Kerne: nur Weltkern, Anfrage einmal je Knopfdruck (Rahmen RAHMEN × RAHMEN Felder, je Wegfeld 4 Drehungen, Gebäude höchstens 6 × 6), Befehl prüft ein Gebäude.
// Nichts wächst mit der Welt (Regel 14). Voraussetzung: Komplettbau Stufe 1 ist bestätigt (sonst Antwort „no_park“, dann führt der Vorschlag zum First Loop).
// Notausschalter ?n12fb=0 (Anfrage „aus“, Befehle abgelehnt). Alle Zahlen sind Vorschläge (Regel 11). Wiederverwendet: Gelände, Prüfung, Baufolge und Bilder aus
// komplettbau.js (N12e1/N12e2a/N12e2c), Regeln aus gebaeuderegeln.js (N12ca), Vorschlagsliste aus parkbericht.js (N12g2).
(function(root){
'use strict';
var ST=64, WX=ST*9600, WY=ST*4800, FREI=0, WEG=1, SCHLANGE=2, BELEGT=3, AUSSEN=4;
var RAHMEN=72, MAX_REL=511, MAX_NICHT=6, MAX_BAUTEN=32, RAUM0=0x2000000, MAX_MELD=8;
var AUS=!!(root.location&&/[?&]n12fb=0/.test(root.location.search||''));
function req(f){return typeof module!=='undefined'&&module.exports?require(f):null}
function KB(){return root.AT3KOMPLETT||req('./komplettbau.js')}
function BAU(){return root.AT3BAU||req('./bau.js')}
function GR(){return root.AT3REGELN||req('./gebaeuderegeln.js')}
function PB(){return root.AT3PARKBERICHT||req('./parkbericht.js')}
function um(X){X%=WX;return X<0?X+WX:X}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function rel(X,x0){var d=X-x0;if(d>WX/2)d-=WX;else if(d<-WX/2)d+=WX;return d}
// Gruppen für den Bedarf (wie daten/einzelbau.json; hier fest, damit parkbericht.js ohne Daten zählen kann)
var GRUPPE={'stall-porridge':'essen','stall-fish':'essen','stall-sausage':'essen','stall-pie':'essen','stall-roast':'essen','stall-exotic':'essen',
 'stall-beer':'trinken','stall-wine':'trinken','stall-water':'trinken','public-latrine':'latrine'};
// Buden im Park (fertig) und im Bau, je Gruppe. Für parkbericht.js (Überlast je Bude, kein zweiter Vorschlag während des Baus)
function buden(z){var r={essen:0,trinken:0,latrine:0,bau:{essen:0,trinken:0,latrine:0}},k=z&&z.kb;if(AUS||!k)return r;
 k.bauten.forEach(function(b){var g=GRUPPE[b.id];if(!g)return;if(b.fertig)r[g]++;else r.bau[g]++});return r}

// ── Standortsuche (reine Rechnung, ändert nichts). d = {id, x, y, nicht:[[X,Y,w,h]…], sperr:[…], hand:[X,Y]|null}; D = {R (gebaeuderegeln.json), KAT (Katalog)} ──
function katalog(KAT,id){for(var i=0;i<KAT.length;i++)if(KAT[i].id===id)return KAT[i];return null}
function suchen(z,d,D){var k=z.kb;if(!k||!k.stufe)return{grund:'no_park'};var g=katalog(D.KAT,d.id);if(!g||!GRUPPE[d.id])return{grund:'unknown'};
 var r=GR().regel(D.R,d.id,g.zugang);if(!r)return{grund:'unknown'};
 var hand=Array.isArray(d.hand)&&d.hand.length===2&&G(d.hand[0],0,WX-1)&&G(d.hand[1],0,WY-1)?d.hand:null,mx=hand?hand[0]:d.x,my=hand?hand[1]:d.y;
 var gel=KB().gelaende(z,mx,my,RAHMEN,RAHMEN,(d.sperr||[]).concat(d.nicht||[]),null),W=gel.w,H=gel.h;
 function feld(x,y){if(x<0||y<0||x>=W||y>=H)return AUSSEN;var c=gel.g[y*W+x];return c>AUSSEN?BELEGT:c}
 function flach(p){var a=255,b=0,HO=gel.hoch||gel.erd;for(var i=0;i<p.felder.length;i++){var q=p.felder[i][1]*W+p.felder[i][0],e=gel.erd[q],f=HO[q];if(e<a)a=e;if(f>b)b=f}return b-a<=1}      // SB3: höchste Ecke aus hoch wie komplettbau.js pruefen
 var cx=rel(mx,gel.x0),cy=my-gel.y0,best=null,bd=1e9,fb=null,dreh,i;
 function nimm(p,e){var c=p.x+(p.w>>1),c2=p.y+(p.h>>1),dd=Math.abs(c-cx)+Math.abs(c2-cy)+(e.hinweise.length?6:0);if(dd<bd){bd=dd;best={p:p,e:e}}}
 if(hand){for(dreh=0;dreh<4;dreh++){var ph=GR().plan(r,cx-((dreh&1?r.h:r.w)>>1),cy-((dreh&1?r.w:r.h)>>1),dreh),eh=GR().pruefen(ph,feld);
   if(eh.ok&&flach(ph))nimm(ph,eh);else if(!fb)fb={p:ph,e:eh}}}
 else for(dreh=0;dreh<4;dreh++){var v=GR().plan(r,0,0,dreh).vor[0];
  for(i=0;i<W*H;i++){if(gel.g[i]!==WEG)continue;var p=GR().plan(r,(i%W)-v[0],((i/W)|0)-v[1],dreh);if(p.x<0||p.y<0||p.x+p.w>W||p.y+p.h>H)continue;
   var e=GR().pruefen(p,feld);if(e.ok&&flach(p))nimm(p,e)}}
 var nimmt=best||fb;if(!nimmt)return{grund:hand?'no_fit':'no_space'};
 var P=nimmt.p,X=um(gel.x0+P.x),Y=gel.y0+P.y,x=rel(X,k.x0),y=Y-k.y0,vor=P.vor.map(function(q){return[um(gel.x0+q[0]),gel.y0+q[1]]});
 var w={id:d.id,art:g.zugang,x:x,y:y,w:P.w,h:P.h,dreh:P.dreh,vor:vor,pb:G(d.pb,0,2147483647)?d.pb:0},pr=pruefen(z,w);
 if(pr.ok&&!best)pr={ok:false,grund:nimmt.e.fehler.length?nimmt.e.fehler[0].grund:'too_steep'};
 return{bau:w,pruef:pr,gold:z.bau?z.bau.gold:BAU().START_GOLD,X:X,Y:Y,name:g.name,hand:hand?1:0}}

// ── Gegen die aktuelle Welt prüfen (ändert nichts): Fläche (Boden, Hang, Geschütztes, Leute: komplettbau.js), Vorfelder auf normalem Weg, Rahmen des Komplettbaus ──
function pruefen(z,w){var k=z.kb;if(!k||!k.stufe)return{ok:false,grund:'no_park'};if(!G(w.x,0,MAX_REL)||!G(w.y,0,MAX_REL)||w.x+w.w>MAX_REL||w.y+w.h>MAX_REL)return{ok:false,grund:'too_far'};
 if(k.bauten.length>=MAX_BAUTEN)return{ok:false,grund:'park_full'};var B=BAU(),C=new Map(),i;
 for(i=0;i<w.vor.length;i++){var t=B.wegTyp(z,w.vor[i][0],w.vor[i][1],C);if(t===5)return{ok:false,grund:'stall_has_queue',x:w.vor[i][0],y:w.vor[i][1]};
  if(!t)return{ok:false,grund:w.art==='tuer'?'door_blocked':'counter_not_on_path',x:w.vor[i][0],y:w.vor[i][1]}}
 return KB().pruefen(z,{x0:k.x0,y0:k.y0,wege:[],bauten:[{id:w.id,art:w.art,x:w.x,y:w.y,w:w.w,h:w.h,dreh:w.dreh,ein:null,aus:null}]})}      // belegt, Hang, Geschütztes, Leute

// ── Befehle ──
function vorOk(v){return Array.isArray(v)&&v.length>=1&&v.length<=12&&v.every(function(q){return Array.isArray(q)&&q.length===2&&G(q[0],0,WX-1)&&G(q[1],0,WY-1)})}
var ARTEN={ebBauen:function(w){return !!w&&typeof w==='object'&&typeof w.id==='string'&&!!GRUPPE[w.id]&&(w.art==='bude'||w.art==='tuer')&&G(w.x,0,MAX_REL)&&G(w.y,0,MAX_REL)&&
  G(w.w,1,8)&&G(w.h,1,8)&&G(w.dreh,0,3)&&vorOk(w.vor)&&G(w.pb,0,2147483647)},
 pbWeg:function(w){return !!w&&typeof w==='object'&&G(w.pb,1,2147483647)}};
function melde(z,nr,grund,mehr){var k=z.kb,m=mehr||{};m.nr=nr;m.eb=1;m.ok=grund?0:1;m.grund=grund||'';m.tick=z.tick;if(!k)return grund;k.meld.push(m);if(k.meld.length>MAX_MELD)k.meld.shift();k.zaehler++;return grund||null}
function bauen(z,w,nr){if(AUS)return melde(z,nr,'off');var k=z.kb,B=BAU();if(!k||!k.stufe)return melde(z,nr,'no_park');
 var p=pruefen(z,w);if(!p.ok)return melde(z,nr,p.grund,{id:w.id,x:p.x,y:p.y});if(!z.bau)z.bau=B.neu();if(p.kosten>z.bau.gold)return melde(z,nr,'no_gold',{id:w.id,kosten:p.kosten});
 var L=[],i,j;for(j=0;j<w.h;j++)for(i=0;i<w.w;i++)L.push(um(k.x0+w.x+i),k.y0+w.y+j);
 var raum=(B.RAUM_ANL|(RAUM0+k.n++))>>>0;B.anlageSchreiben(z,L,B.A_ANLAGE,raum);var mat=B.kbMat&&B.kbMat()?1:0;if(mat)B.planAnlage(z,L,0);
 k.bauten.push({id:w.id,art:w.art,x:w.x,y:w.y,w:w.w,h:w.h,dreh:w.dreh,ein:null,aus:null,raum:raum,ab:0,fertig:0,mat:mat});z.bau.gold-=p.kosten;
 if(w.pb&&PB())PB().weg(z,w.pb);      // angenommen: Vorschlag aus dem Bericht erledigt
 return melde(z,nr,null,{id:w.id,kosten:p.kosten,felder:p.felder})}
function befehl(z,art,w,nr){if(art==='ebBauen')return bauen(z,w,nr);if(art==='pbWeg'){if(AUS)return'off';return PB()&&PB().weg(z,w.pb)?null:'gone'}return null}

// ── Weltkern-Anfrage {art:'einzel',id,…}: Antwort {bau,pruef,gold,X,Y,name,laeuft} oder {grund}/{aus}/{fehler} ──
var daten=null;
function anfrage(z,d,haken){function antwort(m){m.art='einzel';m.id=d.id;m.laeuft=buden(z).bau;self.postMessage(m)}
 if(AUS){antwort({aus:true});return}
 if(typeof d.bid!=='string'||!G(d.x,0,WX-1)||!G(d.y,0,WY-1)){antwort({fehler:'invalid'});return}
 if(!z||!z.wg||!z.wg.ans){antwort({fehler:'no_world'});return}
 var q=self.location.search;haken.bauLaden();if(!self.AT3KOMPLETT)importScripts('komplettbau.js'+q);if(!self.AT3REGELN)importScripts('gebaeuderegeln.js'+q);
 function j(u){return fetch(u).then(function(r){return r.json()})}
 (daten?Promise.resolve(daten):Promise.all([j('daten/gebaeuderegeln.json'),j('daten/gebaeude.json')]).then(function(x){daten={R:x[0],KAT:x[1].gebaeude};return daten}))
  .then(function(D){var t=performance.now(),r=suchen(z,{id:d.bid,x:d.x,y:d.y,nicht:(d.nicht||[]).slice(0,MAX_NICHT),sperr:d.sperr||[],hand:d.hand||null,pb:d.pb|0},D);r.ms=performance.now()-t;antwort(r)})
  .catch(function(x){antwort({fehler:String(x&&x.message||x)})})}

var EB={ARTEN:ARTEN,GRUPPE:GRUPPE,RAHMEN:RAHMEN,buden:buden,suchen:suchen,pruefen:pruefen,befehl:befehl,anfrage:anfrage,aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=EB;else root.AT3EINZELBAU=EB;
})(typeof self!=='undefined'?self:this);
