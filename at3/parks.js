// WAS DIE DATEI TUT: Mehrere Arena-Parks im Weltkern von Arena Theory 3.0 (Schritt N18a „Zweiter Park“, AT3_NEUAUSRICHTUNG.md 3.1). z.prk = Liste der Parks
// ({akt, n:[…]}), entsteht erst mit dem ersten Befehl parkGruenden; vorher ist alles wie bisher (Spielstand, Fingerabdruck, Kosten). Park 0 ist der erste Park.
// Jeder Park hat eigene Kasse, Pacht an den Herrscher des nächsten Orts, Verwalter mit Lohn, Startbudget beim Gründen. Der angesehene (aktive) Park liegt wie bisher
// in z.kb (Komplettbau), z.pbt (Parkbetrieb), z.pb (Parkbericht) und z.bau.gold (Kasse); alle anderen ruhen in ihrem Eintrag. Umschalten (parkWechsel) tauscht nur
// diese vier Werte aus (feste Kosten, unabhängig von der Zahl der Parks); bauen, Gäste, Einnahmen und Ausgaben laufen damit ohne Änderung im aktiven Park weiter.
// Ruhende Parks rechnen bis N18b nichts (dann Besucher als Zahl); ihre Pacht und der Lohn laufen trotzdem weiter und werden faul beim Aufwachen abgerechnet
// (Spieltage seit dem letzten Abrechnen), der aktive Park einmal je Spieltag. Was die Kasse nicht deckt, steht als Rückstand beim Park.
// Freigabe (erster Park voll ausgebaut, Ruhm, Kontrollstufe 2) prüft der Hauptkern (parks-ui.js), hier nur Platz, Abstand, Gold und Höchstzahl.
// Kerne: nur Weltkern (Regel 13). Kosten: Befehle und Fragen höchstens MAX Einträge, je Tick eine Abfrage (nur am Tagesanfang Rechnung für einen Park).
// Zahlen sind Vorschläge (Regel 11): HANDGELD, PACHT_BILLIG/PACHT_TEUER, LOHN, ABSTAND, MAX, BUDGETS. Notausschalter ?n18a=0 (Befehle abgelehnt, Frage meldet aus).
// N18b Parks im Hintergrund: ruhende Parks laufen weiter, reihum genau einer je Sekunde (z.prk.rr), so bleiben die Kosten je Tick gleich, egal ob 2 oder 8 Parks.
// Beim Besuch: Pacht und Lohn abrechnen, Komplettbau voll (komplettbau.js schritt, der Park wird dafür wie beim Umschalten kurz in z getauscht), Besucher als
// Zahl (zahl(): Gäste je Spieltag wie parkbetrieb.js ziel() × vergangene Ticks, Eintritt, Plätze der Attraktionen, Buden mit Tagesgrenze, Apotheke über die Theke),
// Gold in die eigene Kasse, Zähler in den Parkbericht des Parks (pbt.heute/ges). Wer beim Wegschalten im Park war, geht still nach Hause (bezahlt hat er schon).
// Kämpfe der Kampfgrube in ruhenden Parks: N18b2 (parkkampf.js, z.prk.hk). Notausschalter ?n18b=0 (ruhende Parks wie N18a: nur Pacht und Lohn beim Aufwachen).
// N18c1 Gold zwischen den Parks: Befehl parkGold {von, nach, gold} bucht sofort von Kasse zu Kasse (angesehen: z.bau.gold, ruhend: Eintrag), vorher Pacht und Lohn beider Parks;
// nie mehr als da ist, keine Gebühr. Feste Kosten (zwei Einträge), nichts je Tick, kein neues Feld im Spielstand. Notausschalter ?n18c1=0.
// N18c2a Gladiatoren reisen zwischen den Parks: parkreise.js (Befehl parkReise, Zustand z.prk.gr, je Sekunde ein Blick auf die Züge). Notausschalter ?n18c2=0.
// N18c3 Tiere und Waren reisen zwischen den Parks: parkfracht.js (Befehl parkFracht, Zustand z.prk.fr, je Sekunde ein Blick auf die Frachtzüge). Notausschalter ?n18c3=0.
// N18c4 Turniere und Gastspiele zwischen den Parks: parkturnier.js (Befehle parkTurnier, parkTurnierKampf, parkGast, Zustand z.prk.tu; kasse bucht in die Kasse eines Parks). Notausschalter ?n18c4=0.
(function(root){
'use strict';
var ST=64, WX=ST*9600, WY=ST*4800, TAG=12000, STAND=1, MAX=8, MAX_GOLD=1e9, M31=2147483647;
var HANDGELD=20000, PACHT_BILLIG=50, PACHT_TEUER=200, LOHN=20, ABSTAND=320, VERWALTER=24, BUDGETS=[0,1000,5000,20000];
var AUS=!!(root.location&&/[?&]n18a=0/.test(root.location.search||''));
var HAUS=!(root.location&&/[?&]n18b=0/.test(root.location.search||'')), SEK=20, P_HUNGER=35, P_DURST=45, P_LATRINE=30;      // N18b (Anteile wie parkbetrieb.js)
var KLON=!!(root.location&&/[?&]nosave/.test(root.location.search||'')&&/[?&]n18klon=1/.test(root.location.search||''));      // N18b, nur Messung ohne Spielstand: neuer Park bekommt eine Kopie des aktiven Komplettbaus
var TESTGOLD=!!(root.location&&/[?&]nosave/.test(root.location.search||'')&&/[?&]n18gold=1/.test(root.location.search||''));      // nur Tests ohne Spielstand: einmal 1.000.000 Gold in die Kasse
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]}return null}
function BAU(){return lade('AT3BAU','bau.js')}
function KB(){return lade('AT3KOMPLETT','komplettbau.js')}
function PBT(){return lade('AT3PARKBETRIEB','parkbetrieb.js')}
function PBR(){return lade('AT3PARKBERICHT','parkbericht.js')}
function APO(){if(root.location&&/[?&]n15e3b?=0/.test(root.location.search||''))return null;return lade('AT3APOTHEKE','apotheke.js')}      // N18b
function PK(){return lade('AT3PARKKAMPF','parkkampf.js')}      // N18b2
function PR(){return lade('AT3PARKREISE','parkreise.js')}      // N18c2a
function FR(){return lade('AT3PARKFRACHT','parkfracht.js')}      // N18c3
function TU(){return lade('AT3PARKTURNIER','parkturnier.js')}      // N18c4
var GAUS=!!(root.location&&/[?&]n18c1=0/.test(root.location.search||''));      // N18c1
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function um(X){X%=WX;return X<0?X+WX:X}
function dxW(a,b){var d=Math.abs(um(a)-um(b));return Math.min(d,WX-d)}
function h32(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return h>>>0}
function tag(z){return Math.floor(z.tick/TAG)}
function name(s){return String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').slice(0,40)}
// Handgeld an den Herrscher: jeder weitere Park mehr (Plan 3.1 „Jeder weitere Park verlangt noch mehr Gold“)
function handgeld(z){var n=z.prk?z.prk.n.length:1;return HANDGELD*n}
function pacht(kon){return kon?PACHT_BILLIG:PACHT_TEUER}

// ── Park 0 aus dem bestehenden Spiel (erster Park), erst beim ersten Gründen ──
function erster(z,w){var m=z.kb&&KB()?KB().mitte(z.kb):null,x=m?m[0]:w.x0,y=m?m[1]:w.y0;
 return{id:0,name:'',x:um(x|0),y:y|0,ort:'',kon:1,pacht:0,lohn:0,vn:-1,tag:tag(z),gold:0,rueck:0,gegr:0,kb:null,pbt:null,pb:null,hz:-1,acc:0,af:[0,0,0,0,0,0]}}

// ── Abrechnen: Pacht und Lohn für volle Spieltage seit rec.tag, aus der Kasse (aktiv: z.bau.gold) ──
function abrechnen(z,rec,aktiv){var t=tag(z),d=t-rec.tag;if(d<=0)return;rec.tag=t;var f=(rec.pacht+rec.lohn)*d;if(!f)return;
 var g=aktiv?z.bau.gold:rec.gold,b=Math.min(g,f);g-=b;rec.rueck=Math.min(MAX_GOLD,rec.rueck+f-b);
 if(rec.rueck&&g>0){var r=Math.min(g,rec.rueck);g-=r;rec.rueck-=r}      // Rückstand zuerst begleichen, sobald wieder Gold da ist
 if(aktiv)z.bau.gold=g;else rec.gold=g}
// Vorschau ohne Änderung (für die Liste)
function vorschau(z,rec,aktiv){var d=Math.max(0,tag(z)-rec.tag),f=(rec.pacht+rec.lohn)*d,g=aktiv?z.bau.gold:rec.gold,b=Math.min(g,f);return{gold:g-b,rueck:rec.rueck+f-b}}

// ── Prüfen eines Bauplatzes (auch für die Frage, ändert nichts) ──
function pruefen(z,x,y){if(AUS)return{ok:false,grund:'aus'};if(!z.bau)return{ok:false,grund:'no_world'};
 if(!G(x,0,WX-1)||!G(y,0,WY-1))return{ok:false,grund:'invalid'};
 var n=z.prk?z.prk.n.length:1;if(n>=MAX)return{ok:false,grund:'max'};
 var B=BAU(),r=B.anlageBoden(z,x,y,new Map(),0,true,true);      // N17b: ohne Einflussprüfung, die Pacht bringt den Einfluss
 if(typeof r==='string')return{ok:false,grund:r==='too_far'?'too_far':'water'};
 var L=z.prk?z.prk.n:[{x:z.kb&&KB()?KB().mitte(z.kb)[0]:-1e9,y:z.kb&&KB()?KB().mitte(z.kb)[1]:-1e9}];
 for(var i=0;i<L.length;i++)if(dxW(L[i].x,x)<ABSTAND&&Math.abs(L[i].y-y)<ABSTAND)return{ok:false,grund:'near'};
 return{ok:true,handgeld:handgeld(z)}}

// ── Befehle ──
var ARTEN={
 parkGruenden:function(w){return!!w&&typeof w==='object'&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)&&G(w.budget,0,MAX_GOLD)&&BUDGETS.indexOf(w.budget)>=0&&(w.kon===0||w.kon===1)&&
  typeof w.ort==='string'&&w.ort.length<=60&&(w.name==null||typeof w.name==='string'&&w.name.length<=60)&&(w.x0==null||G(w.x0,0,WX-1))&&(w.y0==null||G(w.y0,0,WY-1))},
 parkGold:function(w){return!!w&&typeof w==='object'&&G(w.von,0,MAX-1)&&G(w.nach,0,MAX-1)&&w.von!==w.nach&&G(w.gold,1,MAX_GOLD)},      // N18c1
 parkWechsel:function(w){return!!w&&typeof w==='object'&&G(w.id,0,MAX-1)},
 parkReise:function(w){var R=PR();return!!R&&R.ARTEN.parkReise(w)},      // N18c2a
 parkFracht:function(w){var R=FR();return!!R&&R.ARTEN.parkFracht(w)},      // N18c3
 parkTurnier:function(w){var T=TU();return!!T&&T.ARTEN.parkTurnier(w)},parkTurnierKampf:function(w){var T=TU();return!!T&&T.ARTEN.parkTurnierKampf(w)},parkGast:function(w){var T=TU();return!!T&&T.ARTEN.parkGast(w)}};      // N18c4
function melden(z,text){(z.prk||{}).meld=text}
function goldSchieben(z,w){var P=z.prk;if(GAUS||!P||w.von>=P.n.length||w.nach>=P.n.length)return;var a=P.n[w.von],b=P.n[w.nach],aa=w.von===P.akt,ba=w.nach===P.akt;
 abrechnen(z,a,aa);abrechnen(z,b,ba);var ga=aa?z.bau.gold:a.gold,gb=ba?z.bau.gold:b.gold;if(ga<w.gold||gb+w.gold>MAX_GOLD){melden(z,'no_gold');return}
 if(aa)z.bau.gold-=w.gold;else a.gold-=w.gold;if(ba)z.bau.gold+=w.gold;else b.gold+=w.gold;z.bau.zaehler++;melden(z,'moved')}
function befehl(z,art,w){if(AUS)return;if(art==='parkGold'){goldSchieben(z,w);return}      // N18c1
 if(art==='parkReise'){if(PR())PR().befehl(z,art,w);return}      // N18c2a
 if(art==='parkFracht'){if(FR())FR().befehl(z,art,w);return}      // N18c3
 if(art==='parkTurnier'||art==='parkTurnierKampf'||art==='parkGast'){if(TU())TU().befehl(z,art,w);return}      // N18c4

 if(art==='parkGruenden'){var p=pruefen(z,w.x,w.y);if(!p.ok){if(z.prk)melden(z,p.grund);return}
  var kosten=p.handgeld+w.budget;if(z.bau.gold<kosten){if(z.prk)melden(z,'no_gold');return}
  if(!z.prk)z.prk={akt:0,rr:0,n:[erster(z,w)],meld:''};
  var P=z.prk,akt=P.n[P.akt];abrechnen(z,akt,true);z.bau.gold-=kosten;
  var id=P.n.length,rec={id:id,name:name(w.name),x:w.x,y:w.y,ort:name(w.ort),kon:w.kon,pacht:pacht(w.kon),lohn:LOHN,vn:h32(z.seed+':'+id+':'+w.x+':'+w.y)%VERWALTER,
   tag:tag(z),gold:w.budget,rueck:0,gegr:z.tick,kb:null,pbt:null,pb:null,hz:-1,acc:0,af:[0,0,0,0,0,0]};
  if(KLON&&z.kb){var ks=KB()?KB().stand(z.kb):null;rec.kb=(ks&&KB().ausStand(JSON.parse(JSON.stringify(ks))))||(typeof structuredClone==='function'?structuredClone(z.kb):null)}
  P.n.push(rec);P.meld='founded';wechseln(z,id);return}
 if(art==='parkWechsel'){if(!z.prk||w.id>=z.prk.n.length||w.id===z.prk.akt)return;wechseln(z,w.id);z.prk.meld='switched'}}
// Tauschen: aktiver Park in seinen Eintrag, Ziel nach z (vier Werte, feste Kosten)
function wechseln(z,id){var P=z.prk,a=P.n[P.akt],b=P.n[id];abrechnen(z,a,true);
 a.kb=z.kb;a.pbt=z.pbt;a.pb=z.pb;a.gold=z.bau.gold;
 if(HAUS){a.hz=z.tick;a.acc=0;a.af=[0,0,0,0,0,0];if(a.pbt){a.pbt.v=[];a.pbt.q={}}}      // N18b: ab jetzt im Hintergrund, Gäste gehen still
 z.kb=b.kb;z.pbt=b.pbt;z.pb=b.pb;z.bau.gold=b.gold;b.kb=b.pbt=b.pb=null;b.gold=0;P.akt=id;abrechnen(z,b,true)}
// Je Tick: am Anfang jedes Spieltags den aktiven Park abrechnen (ein Park, nie alle)
function schritt(z){if(AUS||!z.prk||!z.bau)return;if(z.tick%TAG===0)abrechnen(z,z.prk.n[z.prk.akt],true);if(HAUS&&z.tick%SEK===0){hinten(z);if(PK())PK().schritt(z)}if(z.prk.gr&&PR())PR().schritt(z);if(z.prk.fr&&FR())FR().schritt(z);if(z.prk.tu&&TU())TU().schritt(z)}      // N18c4: Turnier und Gastspiele      // N18c3: Frachtzüge      // N18c2a: Züge der Gladiatoren      // N18b2: Kämpfe ruhender Gruben

// ── N18b: ein ruhender Park je Sekunde, reihum ──
function hinten(z){var P=z.prk,N=P.n.length;if(N<2)return;var i=((P.rr|0)+1)%N;if(i===P.akt)i=(i+1)%N;P.rr=i;
 var rec=P.n[i];if(rec.hz<0)rec.hz=z.tick;var dt=z.tick-rec.hz;rec.hz=z.tick;abrechnen(z,rec,false);if(!rec.kb)return;
 var a0=z.kb,a1=z.pbt,a2=z.pb,a3=z.bau.gold;z.kb=rec.kb;z.pbt=rec.pbt;z.pb=rec.pb;z.bau.gold=rec.gold;
 try{var K=KB();if(K)K.schritt(z);if(dt>0)zahl(z,rec,dt)}
 finally{rec.kb=z.kb;rec.pbt=z.pbt;rec.pb=z.pb;rec.gold=z.bau.gold;z.kb=a0;z.pbt=a1;z.pb=a2;z.bau.gold=a3}}
// Besucher als Zahl für dt Ticks (Kosten fest je Gebäude des Parks, nie je Gast)
function zahl(z,rec,dt){var PB=PBT();if(!PB||!z.kb||!z.kb.stufe)return;var P=PB.park(z),zl=PB.ziel(z,P);if(!zl){rec.acc=0;return}
 var t=z.pbt||(z.pbt=PB.neu()),d=tag(z);if(d!==t.tag){if(t.tag>=0)t.gestern={tag:t.tag,z:t.heute};t.tag=d;t.heute={gaeste:0,eintritt:0,attr:0,essen:0,trinken:0,latrine:0,gold:0};t.kd={};t.zaehler++}
 rec.acc=Math.min(M31,rec.acc+zl*Math.min(dt,TAG));var g=Math.floor(rec.acc/TAG);rec.acc-=g*TAG;if(!g)return;
 var gold=0,F=rec.af||(rec.af=[0,0,0,0,0,0]),nA=P.attr.length;function zaehle(f,n,preis){if(!n)return;t.heute[f]+=n;t.ges[f]+=n;gold+=n*preis}
 function theke(L,n){var s=0;for(var j=0;j<L.length&&n>0;j++){var k=L[j],frei=Math.max(0,PB.KUNDEN_TAG-(t.kd[k]|0)),m=Math.min(frei,n);if(m){t.kd[k]=(t.kd[k]|0)+m;s+=m;n-=m}}return s}
 function anteil(i,p){F[i]=Math.min(M31,F[i]+g*p);var m=Math.floor(F[i]/100);F[i]-=m*100;return m}      // Bruchteile laufen weiter (F[i] in 1/100 Gast)
 zaehle('gaeste',g,0);zaehle('eintritt',g,PB.EINTRITT);
 // Attraktionen: jeder Gast will einmal (F[0], höchstens volle Schlangen), Plätze wachsen mit der Zeit (F[1] in Plätzen × SHOW, höchstens eine Vorstellung vorrätig)
 if(nA){F[0]=Math.min(F[0]+g,nA*PB.FASST);F[1]=Math.min(F[1]+nA*PB.PLAETZE*dt,nA*PB.PLAETZE*PB.SHOW);var fa=Math.min(F[0],Math.floor(F[1]/PB.SHOW));F[0]-=fa;F[1]-=fa*PB.SHOW;if(fa&&PK())PK().gaeste(z,P,fa,t.ges.attr);zaehle('attr',fa,PB.ATTR_PREIS)}else F[0]=F[1]=0;
 var nE=theke(P.bud.essen,anteil(2,P_HUNGER)),nT=theke(P.bud.trinken,anteil(3,P_DURST));zaehle('essen',nE,PB.ESSEN_PREIS);zaehle('trinken',nT,PB.TRINKEN_PREIS);
 if(nE+nT&&z.ek&&!/[?&]b8=0/.test(root.location&&root.location.search||'')){var sV=t.ges.essen+t.ges.trinken;gold-=Math.floor(sV/4)-Math.floor((sV-nE-nT)/4)}      // B8: Ware der Buden pauschal, ein Viertel des Erlöses (budenbetrieb.js)
 zaehle('latrine',theke(P.bud.latrine,anteil(4,P_LATRINE)),0);
 var id0=t.n;t.n+=g;
 if(P.apo.length&&z.apo){var AP=APO();if(AP){var m=theke(P.apo,anteil(5,AP.THEKE_P));for(var j=0;j<m;j++){var pa=AP.theke(z,id0+j);if(pa>0)gold+=pa}}}      // Medizin wie im aktiven Park
 t.heute.gold+=gold;t.ges.gold+=gold;z.bau.gold=Math.min(MAX_GOLD,z.bau.gold+gold);t.zaehler++}

// N18c4: Gold in die Kasse eines Parks (angesehen: z.bau.gold, ruhend: Eintrag), gedeckelt; liefert das gebuchte Gold
function kasse(z,i,gold){var P=z.prk,p=P&&P.n[i];if(!p||!z.bau||!(gold>0))return 0;var g=i===P.akt?z.bau.gold:p.gold,neu=Math.min(MAX_GOLD,g+Math.floor(gold)),d=neu-g;
 if(i===P.akt)z.bau.gold=neu;else p.gold=neu;z.bau.zaehler=(z.bau.zaehler|0)+1;return d}

// ── Frage aus dem Hauptkern: Liste (und Prüfung eines Platzes) ──
function kurz(z,d){if(AUS)return{aus:true};if(TESTGOLD&&z.bau&&!z.prkTest){z.prkTest=1;z.bau.gold+=1e6}var R={akt:0,max:MAX,handgeld:handgeld(z),budgets:BUDGETS.slice(),pacht:[PACHT_TEUER,PACHT_BILLIG],lohn:LOHN,tag:tag(z),tick:z.tick,n:[],meld:z.prk?z.prk.meld||'':'',gold:z.bau?z.bau.gold:0};
 if(z.prk){R.akt=z.prk.akt;z.prk.n.forEach(function(p){var a=p.id===z.prk.akt,v=vorschau(z,p,a),k=a?z.kb:p.kb;
  R.n.push({id:p.id,name:p.name,x:p.x,y:p.y,ort:p.ort,kon:p.kon,pacht:p.pacht,lohn:p.lohn,vn:p.vn,gold:v.gold,rueck:v.rueck,stufe:k?k.stufe|0:0,akt:a})})}
 if(d&&d.x!=null)R.pruef=pruefen(z,d.x|0,d.y|0);if(z.prk&&PR())R.gr=PR().kurz(z);if(z.prk&&FR())R.fr=FR().kurz(z);if(z.prk&&TU())R.tu=TU().kurz(z);return R}      // N18c4      // N18c3: Frachtzüge, Fracht der Parks, freie Tiere, Hunde, Waren      // N18c2a: Züge, Bewohner, freie Gladiatoren

// ── Fingerabdruck (nur wenn es mehrere Parks gibt; sonst wie bisher) ──
function abdruck(z,f){var P=z.prk;f(P.akt);f(P.n.length);f(P.rr|0);if(P.hk&&PK())PK().abdruck(P.hk,f);if(P.gr&&PR())PR().abdruck(P.gr,f);if(P.fr&&FR())FR().abdruck(P.fr,f);if(P.tu&&TU())TU().abdruck(P.tu,f);P.n.forEach(function(p){f(p.id);f(p.x);f(p.y);f(p.pacht);f(p.lohn);f(p.tag);f(p.gold|0);f(p.rueck|0);f(p.hz|0);f(p.acc|0);if(p.af)p.af.forEach(f);
 if(p.kb&&KB())KB().abdruck(p.kb,f);if(p.pbt&&PBT())PBT().abdruck(p.pbt,f)})}

// ── Spielstand ──
function stand(z){var P=z.prk;return{format:STAND,akt:P.akt,rr:P.rr|0,hk:P.hk&&PK()?PK().stand(P.hk):undefined,gr:P.gr&&PR()?PR().stand(P.gr):undefined,fr:P.fr&&FR()?FR().stand(P.fr):undefined,tu:P.tu&&TU()?TU().stand(P.tu):undefined,n:P.n.map(function(p){return{id:p.id,name:p.name,x:p.x,y:p.y,ort:p.ort,kon:p.kon,pacht:p.pacht,lohn:p.lohn,vn:p.vn,
 tag:p.tag,gold:p.gold,rueck:p.rueck,gegr:p.gegr,hz:p.hz,acc:p.acc,af:p.af,kb:p.kb&&KB()?KB().stand(p.kb):null,pbt:p.pbt&&PBT()?PBT().stand(p.pbt):null,pb:p.pb&&PBR()?PBR().stand(p.pb):null}})}}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.n)||d.n.length<2||d.n.length>MAX||!G(d.akt,0,d.n.length-1))return null;
 var n=[];for(var i=0;i<d.n.length;i++){var p=d.n[i];
  if(!p||p.id!==i||!G(p.x,0,WX-1)||!G(p.y,0,WY-1)||!G(p.pacht,0,1e6)||!G(p.lohn,0,1e6)||!G(p.vn,-1,VERWALTER-1)||!G(p.tag,0,M31)||!G(p.gold,0,MAX_GOLD)||!G(p.rueck,0,MAX_GOLD)||
   !G(p.gegr,0,M31)||(p.hz!=null&&!G(p.hz,-1,M31))||(p.acc!=null&&!G(p.acc,0,M31))||(p.af!=null&&!(Array.isArray(p.af)&&p.af.length===6&&p.af.every(function(v){return G(v,0,M31)})))||(p.kon!==0&&p.kon!==1)||typeof p.name!=='string'||typeof p.ort!=='string')return null;
  var r={id:i,name:name(p.name),x:p.x,y:p.y,ort:name(p.ort),kon:p.kon,pacht:p.pacht,lohn:p.lohn,vn:p.vn,tag:p.tag,gold:p.gold,rueck:p.rueck,gegr:p.gegr,kb:null,pbt:null,pb:null,hz:p.hz==null?-1:p.hz,acc:p.acc==null?0:p.acc,af:p.af?p.af.slice():[0,0,0,0,0,0]};      // N18b: Stände aus N18a ohne hz/acc laden
  if(i!==d.akt){if(p.kb){r.kb=KB()?KB().ausStand(p.kb):null;if(!r.kb)return null}
   if(p.pbt&&PBT())r.pbt=PBT().ausStand(p.pbt)||null;if(p.pb&&PBR())r.pb=PBR().ausStand(p.pb)||null}      // wie der Kern: kaputter Betrieb/Bericht beginnt neu
  else if(p.kb||p.pbt||p.pb||p.gold)return null;      // der aktive Park liegt in z, sein Eintrag ist leer
  n.push(r)}
 if(d.rr!=null&&!G(d.rr,0,MAX-1))return null;var hk=PK()?PK().ausStand(d.hk,n.length):undefined;if(hk===null)return null;
 var gr=PR()?PR().ausStand(d.gr,n.length):undefined;if(gr===null)return null;      // N18c2a: gr fehlt in älteren Ständen
 var fr=FR()?FR().ausStand(d.fr,n.length):undefined;if(fr===null)return null;      // N18c3: fr fehlt in älteren Ständen
 var tu=TU()?TU().ausStand(d.tu,n.length):undefined;if(tu===null)return null;      // N18c4: tu fehlt in älteren Ständen
 var R={akt:d.akt,rr:d.rr|0,n:n,meld:''};if(hk)R.hk=hk;if(gr)R.gr=gr;if(fr)R.fr=fr;if(tu)R.tu=tu;return R}      // N18b2: hk fehlt in älteren Ständen

var PRK={ARTEN:ARTEN,befehl:befehl,schritt:schritt,kurz:kurz,pruefen:pruefen,abdruck:abdruck,stand:stand,ausStand:ausStand,
 MAX:MAX,TAG:TAG,HANDGELD:HANDGELD,PACHT_BILLIG:PACHT_BILLIG,PACHT_TEUER:PACHT_TEUER,LOHN:LOHN,ABSTAND:ABSTAND,BUDGETS:BUDGETS,VERWALTER:VERWALTER,
 kasse:kasse,      // N18c4
 aus:function(v){if(v!=null)AUS=!!v;return AUS},hinter:function(v){if(v!=null)HAUS=!!v;return HAUS},hinten:hinten,SEK:SEK};
if(typeof module!=='undefined'&&module.exports)module.exports=PRK;else root.AT3PARKS=PRK;
})(typeof self!=='undefined'?self:this);
