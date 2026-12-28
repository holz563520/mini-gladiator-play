// WAS DIE DATEI TUT: Die Glieder des Intrigenplaners Cassian Voss mit eigenen Männern (AT3 Schritt PM6, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMMAENNER): E1 Raub, E2 Späher, E3 Bande, E4 Umzug, E5 bis E7 Nachtarbeit, E29 Verkauf.
// Er schlägt Männer vor, bindet sie (AT3KOMITEE.binde), schickt sie los, wartet auf den Spieler und liest den Ausgang ab. Kampf, Beute, Alarm und Lernen bleiben ganz in raubzug.js, wegelager.js, nachtzug.js und fuhren.js.
// Den Angriff gibt immer der Spieler frei: rzWahl angriff, wlWahl und alle Kampfergebnisse schickt diese Datei nie. Die Nachtarbeit läuft mit der vorhandenen Automatik (wie 'ziel' oder 'gierig'), gekämpft wird im Fenster.
// Form wie im Kopf von kette.js, dazu min (so wenige gehen notfalls) und kern(z, c, s) → 1, sobald die Kernwirkung eingetreten ist. Angemeldet über AT3PMKETTE.glied. E2 und E29 sind Beifang (frei:1): ohne Späher geht es blind weiter, ohne Käufer kommt die Ware heim.
//  c = {ziel, k, w, zk, person (Nummer), betrieb ('a<Zelle>.<Nr>', {id} oder {typ}), ids (nur diese Männer), m (E29 höchstens so viel)}, am Kettenplatz ['E1', {verkauf:1}] endet E1 schon nach dem Sieg, dann lädt E29 auf und verkauft gleich in zk
//  s = {seit, tag0, n Tage, v Versuche, q Kennung des Trupps, da losgekommen, ids, grund, …}. Alles steht im Stand, nichts im Speicher: Laden mitten drin ändert nichts.
//  an gibt höchstens einen Auftrag {kern:'welt', art, d}, die Kennung kommt mit antwort. Geht es gerade nicht (Karren belegt, schon ein Trupp draußen), gibt an [] und tag versucht es bis zu D.geduld Tage weiter (eigene Aufträge ab Nummer 9001); null = Ziel weg oder zu wenige Männer übrig.
//  nach: Eine Bande, die ihren Wagen hat und mit der niemand umzieht, geht nach D.geduld Tagen heim, eine umgezogene am Tag danach.
//  tag: 'wartet' = der Spieler ist dran (Fernrohr, Kampf, Aufladen, jemand auf der Straße) · 'gescheitert' = die Kette nimmt ersatz. Der Ausgang wird an der Wirkung selbst gemessen: fehlt die Ware im Betrieb, ist die Person tot, ist die Truhe leer, liegt ein Wagen im Graben.
//  ersatz: der Reihe nach, was am Ort geht. 'ueberfall' (E1, E3; glied-wort.js) = bezahlte Räuber an einem Außenposten, braucht c.betrieb als Datensatz: betriebe(z, c)[0].
// Männer: nur Freie und Gesunde ab D.fit Leben, ohne Trainingsbefehl des Spielers (tb), ohne Termin (AT3TERMINE), in keinem anderen Ziel. Mindestens D.daheim Gesunde bleiben daheim, geprüft beim Vorschlag und beim Losschicken.
// trupp(z, c, id) → [pid] Vorschlag · frei(z, c) → alle, die gingen · heim(z, ziel) → so viele Trupps des Ziels sind noch draußen (ruft zurück, was sich rufen lässt) · nachsehen(z) → dasselbe für alle Ziele, die es nicht mehr gibt (täglich, PM7)
// Folgebefehle an einen Trupp, der schon draußen ist (Umzug, Heimweg, Aufladen), gehen direkt an sein System: Sie brauchen dessen Kennung, das Buch setzt aber immer eine neue ein. Doppelt wirken können sie nicht, jeder gilt nur in seinem Stand.
// Kosten: nur je Spieltag und beim Vortrag, nichts je Bild, nichts je Weltgröße. Zahlen: daten/komitee-intrigen.json (maenner). Notausschalter ?pm=0, ?pm6=0: niemand geht los, laufende Glieder ruhen.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm6?=0(?![0-9])/.test(Q),GEH={},DAT={};
var TAG=12000,A_FORT=14,WX=614400,KARREN=4;      // KARREN: BIT aus wegelager.js, Karren und Karawanen
function hol(g,f){if(root[g])return root[g];if(NODE)return require('../../'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function json(n){if(DAT[n])return DAT[n];if(NODE)return DAT[n]=require('../../daten/'+n+'.json');var x=new XMLHttpRequest();x.open('GET','daten/'+n+'.json'+Q,false);x.send();return DAT[n]=JSON.parse(x.responseText)}
function D(){return json('komitee-intrigen').maenner}
function KO(){return hol('AT3KOMITEE','komitee.js')}
function BU(){return hol('AT3PMBUCH','komitee/intrigen/buch.js')}
function RZ(){return hol('AT3RAUBZUG','raubzug.js')}
function WL(){return hol('AT3WEGELAGER','wegelager.js')}
function NA(){return hol('AT3NACHTZUG','nachtzug.js')}
function NZ(){return hol('AT3NACHTZIEL','nachtziel.js')}
function FU(){return hol('AT3FUHREN','fuhren.js')}
function AZ(){return hol('AT3ANGRIFFZUG','angriffzug.js')}
function GL(){return hol('AT3GLAD','gladiatoren.js')}
function LAG(){return hol('AT3LAGER','lagerhaus.js')}
function BE(){return hol('AT3BETRIEBE','betriebe.js')}
function RS(){return hol('AT3REISEN','reisen.js')}
function WPO(){return hol('AT3WEGPOSTEN','wegposten.js')}
function DW(){return hol('AT3DWI','dealwithit.js')}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function heute(z){return Math.floor(z.tick/TAG)}
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function ab(a,b){var d=Math.abs(a-b)%WX;return Math.min(d,WX-d)}
function gla(z,f){return z&&z.gla&&z.gla[f]||null}
function von(q,ziel){return typeof q==='string'&&q.indexOf('pm'+ziel+'.')===0}

// ── Männer ──
function lebt(p){return !!(p&&p.g&&!p.g.dead&&!(p.zustand&&p.zustand.tot))}
function daheim(z){var n=0,G=GL(),fort={},id;if(!z.per)return 0;z.per.p.forEach(function(c){if(c.auf===A_FORT)fort[c.id]=1});for(id in z.gla.per){var p=z.gla.per[id];if(lebt(p)&&!p.ruht&&!fort[id]&&!G.unterwegs(z,+id))n++}return n}
// Steht der Mann in einem anderen Plan (Saison)? Für schon Gebundene, denn der Kalender meldet sie nur als „busy“
function verplant(z,id){var w='m:'+id,t=heute(z);return (z.ma&&Array.isArray(z.ma.plaene)?z.ma.plaene:[]).some(function(p){return p&&Array.isArray(p.halt)&&p.halt.some(function(h){return h&&h.w===w&&h.von<=t+D().voraus&&h.bis>=t})})}
function darf(z,c,id){var p=z.gla.per[id],g=KO().gebunden(z,id),T=hol('AT3TERMINE','termine.js'),t=heute(z);if(!lebt(p)||p.ruht||p.tb||(p.hp==null?100:p.hp)<D().fit||g&&g!==c.ziel)return false;
 if(![RZ(),WL(),NA(),FU()].every(function(M){return !M||!M.frei||M.frei(z,id)}))return false;
 return g?!verplant(z,id):!T||!T.frei||T.frei(z,'m:'+id,t,t+D().voraus).ok===1}
// Wer ginge? Zuerst, wer schon zu diesem Ziel gehört, dann der Reihe nach wie im Raubzugfenster
function frei(z,c){if(AUS||!z||!z.gla||!z.gla.platz||!z.per)return[];var nur=Array.isArray(c.ids)&&c.ids.length?c.ids.map(Number):null,B={};
 return Object.keys(z.gla.per).map(Number).filter(function(id){return (!nur||nur.indexOf(id)>=0)&&darf(z,c,id)}).map(function(id){B[id]=KO().gebunden(z,id)?0:1;return id}).sort(function(a,b){return B[a]-B[b]||a-b})}
function auswahl(z,c,n,min){var L=frei(z,c).slice(0,Math.max(0,Math.min(n,daheim(z)-D().daheim)));return L.length>=min?L:[]}
function nimm(z,c,L,min){var B=KO().binde(z,c.ziel,L);return B.length>=min?B:[]}

// ── Orte und Betriebe (dieselbe Rechnung wie das Raubzugfenster: spiel.js raubOrt, raubwahl.js zieleVon) ──
function eigenerOrt(z,k){return (z.heb&&z.heb.betr||[]).some(function(b){return b.k===k})}
function start(z){return GL().ludTor(z)||[z.gla.sx,z.gla.sy]}
function tageHin(z,p){return AZ().ticks(AZ().weit(start(z),p))/TAG}
function ortPunkt(z,k){var N=RS().netzWeltkern(z)&&RS().netz(),P=N&&N.pkt;return P&&ganz(k,0,P.length/2-1)?[((P[k*2]%WX)+WX)%WX,P[k*2+1]]:null}
var OD=null,POS={key:'',m:{}};
function posten(z,k){var w=z.wg,A=w&&w.ans,seed=w?w.seed>>>0:0,key=seed+':'+(w&&w.gen|0)+':'+(A&&A.kopf?A.kopf[0]:0);if(!A||!A.orte||!ganz(k,0,A.orte.length-1))return null;if(POS.key!==key)POS={key:key,m:{}};if(POS.m[k])return POS.m[k];
 var O=hol('AT3ORTE','orte.js'),AP=hol('AT3POSTEN','aussenposten.js'),ON=hol('AT3ORTSNAMEN','ortsnamen.js'),G=hol('AT3WG','weltgen.js');if(!O||!AP||AP.AUS||!G)return null;if(!OD)OD=O.daten(json('gebaeude'),json('rezepte'),json('kulturen'));
 var r=O.roh(seed,A,k,ON),c=A.orte[k]&0xFFFFFF,L=AP.posten(seed,O.bilanz(seed,r,OD),AP.umgebung(seed,A,k),OD,G.ortPunkt(seed,A,c%G.GW,Math.floor(c/G.GW)),AP.fremde?AP.fremde(seed,A,k,G.ortPunkt,O):null);
 if(Object.keys(POS.m).length>=16)POS.m={};return POS.m[k]={name:String(r.name||'?'),L:L}}
// Ziele am Ort c.k, bestes zuerst. Nie eines, das ein Berüchtigter führt: das kündigt sich beim Spieler anders an
function betriebe(z,c){var B=BE(),P=B&&!B.AUS?posten(z,c.k):null,seed=z.wg?z.wg.seed>>>0:0,b=c.betrieb,id=typeof b==='string'?b:b&&b.id,typ=b&&typeof b==='object'?b.typ:null,X=DW(),o=X&&X.fuerOrt?X.fuerOrt(z,c.k):null;if(!P)return[];
 return P.L.filter(function(p){return !B.hatBoss(seed,p)&&(id?B.idVon(p)===id:!typ||p.id===typ)}).map(function(p){return B.ziel(seed,p,c.k,{name:P.name},{name:(P.name+' '+p.name).slice(0,60),tag:heute(z),bz:z.fu&&z.fu.bz,log:o&&o.log,raub:gla(z,'rz')&&gla(z,'rz').raub,gefallen:[]})}).filter(function(Z){return !!Z&&vorratWert(Z,c.w)>0})
  .sort(function(a,e){return vorratWert(e,c.w)-vorratWert(a,c.w)||(a.schl<e.schl?-1:1)})}
function vorratWert(Z,w){return Z.waren.concat(Z.tiere).reduce(function(n,e){return n+(w&&e.w!==w?0:e.jetzt*(e.preis||1))},0)}
function bericht(z,schl){var W=gla(z,'rz'),b=W&&W.ber[schl];return b&&heute(z)-b.tag<=RZ().D().bericht?b:null}
function wieViele(z,Z){var b=bericht(z,Z.schl),R=D().raub;return b&&b.n!=null?kl(b.n*2,R.wenig,R.mann):R.unbekannt}      // wie raubwahl.js
// Was seit dem Aufbruch in diesem Betrieb fehlt, weil jemand mit einem Karren da war (beutezug.js, dieselbe Zahl wie für den Markt)
function geholt(z,schl,tag){return !!(z.fu&&z.fu.bz&&z.fu.bz.t||[]).some(function(e){return e.z===schl&&e.tag>=tag})}

// ── Straßen am Ort k, belebteste zuerst: Wagen, die in den nächsten 24 Stunden Richtung k vorbeikommen, danach die Nähe ──
var STR={key:'',L:[]};
function strassen(z,k){var W=WPO(),R=RS(),key=k+':'+heute(z)+':'+(z.wg?z.wg.seed:0);if(STR.key===key)return STR.L;var L=[],da={};if(!W||!z.rei||!z.wg||!R.netzWeltkern(z))return L;var N=R.netz();if(!ganz(k,0,N.pkt.length/2-1))return L;
 for(var j=N.ab[k];j<N.ab[k+1];j++){var e=N.ka[j];if(N.kanten[e*4+3]&8||da[e])continue;da[e]=1;
  [500,350,650].some(function(f){var p=W.ort(z,e,f),u=p&&W.finde(z,Math.round(p.x),Math.round(p.y));if(!u||u.grund)return false;var hin=N.kanten[u.e*4+1]===k?1:-1,n=W.passanten(z,u.e,u.f,z.tick+1,z.tick+TAG).filter(function(r){return(r.klasse==='karren'||r.klasse==='karawane')&&(u.e!==e||r.ri===hin)}).length;
   L.push({e:u.e,x:Math.round(((u.x%WX)+WX)%WX),y:Math.round(u.y),n:n,tage:u.tage==null?99:u.tage});return true})}
 L.sort(function(a,b){return b.n-a.n||a.tage-b.tage||a.e-b.e});STR={key:key,L:L};return L}

// ── Losschicken: G.bau sagt, was; hier wird gezählt, gebunden und nummeriert ──
function neueNr(z,ziel,id){var Z=z.pm&&z.pm.z&&z.pm.z[ziel];return Math.max(9000,(Z&&Z.nr&&Z.nr[id])|0)+1}      // weit über den Nummern der Kette (Platz × 100)
function versuch(z,c,s,G){var r=G.bau(z,c,s),L;if(r.grund){s.grund=r.grund;return null}L=nimm(z,c,r.ids,G.min);if(!L.length){s.grund='men';return null}r.setze(L);s.ids=L;s.v++;s.grund='';s.q='';return{kern:'welt',art:r.art,d:r.d}}
function schicke(z,c,s,G){var a=versuch(z,c,s,G);if(!a)return;a.nr=neueNr(z,c.ziel,G.id);s.q=BU().auf(z,c.ziel,G.id,a)||'';if(!s.q)s.grund='book';G.merke(z,s)}
function beginne(z,s){s.seit=z.tick;s.tag0=heute(z);s.n=0;s.v=0;s.da=0;s.q='';s.ids=[];s.grund='';s.aus=''}
var WEG={own:1,no_site:1,no_road:1,no_town:1,nobody:1,child:1,street:1,empty:1};      // wird auch morgen nicht besser
function an(G){return function(z,c,s){beginne(z,s);if(AUS)return[];if(c.ids&&c.ids.length&&c.ids.length<G.min)return null;var a=versuch(z,c,s,G);return a?[a]:WEG[s.grund]?null:[]}}
// Sind sie wirklich los? Das System sagt es selbst (Trupp draußen, zuletzt heimgekehrt oder Absage in meld)
function merke(z,s,G){if(s.da||!s.q)return;var W=gla(z,G.feld);if(G.trupp(z,s)||W&&(W.letzt&&W.letzt.q===s.q||W.qs&&W.qs.indexOf(s.q)>=0&&!(W.meld&&W.meld.q===s.q&&!W.meld.ok)))s.da=1;else if(W&&W.meld&&W.meld.q===s.q&&!W.meld.ok)s.grund=String(W.meld.grund||'').slice(0,20)}
function antwort(G){return function(z,c,s,a){var x=a&&a.antwort||a;if(a&&a.kennung)s.q=a.kennung;if(x&&x.ok===0)s.grund=String(x.grund||'off').slice(0,20);G.merke(z,s)}}
function tag(G){return function(z,c,s){if(AUS)return'laeuft';s.n++;G.merke(z,s);if(s.da)return ende(s,G.stand(z,c,s));if(G.kern(z,c,s))return ende(s,'fertig');      // schon geschehen, ohne uns
 if(s.n>D().geduld)return ende(s,'gescheitert');schicke(z,c,s,G);return'laeuft'}}
function ende(s,r){if(r==='fertig'||r==='gescheitert')s.aus=r;return r}
var SCHLUSS={blind:'blind',unsold:'rest',nothing:'leer',gone:'leer'};      // fertig, aber anders als gedacht: ein ehrlicher Satz
function zeile(G){return function(z,c,s){var u=s.aus==='fertig'&&[E2,E4,E29].indexOf(G)>=0&&SCHLUSS[s.grund];if(s.aus)return{satz:['pm.maenner.'+G.wort+'.'+(s.aus!=='fertig'?'schlecht':u||'gut'),werte(c,s)],spieler:null};if(!s.da)return{satz:[s.q||s.grund?'pm.maenner.wartet':'pm.maenner.'+G.wort+'.vor',werte(c,s)],spieler:null};
 u=G.wo(z,c,s);return{satz:['pm.maenner.'+G.wort+'.'+u[0],werte(c,s)],spieler:u[1]?{k:'pm.maenner.dran.'+u[1],wohin:'city:'+(c.k|0)}:null}}}
function werte(c,s){return{n:(s.ids||[]).length,tage:s.n|0,gold:s.gold|0,m:s.m|0,ort:s.ort||''}}

// ── E1: Raubzug ──
function rzTrupp(z,s){var b=gla(z,'rz')&&gla(z,'rz').b;return b&&b.q===s.q?b:null}
function freieKarren(z){return FU().fuhren(z).filter(function(f){return f.stand===0}).map(function(f){return f.nr})}
function raubBau(z,c,s){var W=gla(z,'rz'),K,Z,L,d;if(!RZ()||RZ().AUS)return{grund:'off'};if(eigenerOrt(z,c.k))return{grund:'own'};Z=betriebe(z,c)[0];if(!Z)return{grund:'no_site'};if(W&&W.b)return{grund:'busy'};K=freieKarren(z);if(!K.length)return{grund:'no_cart'};
 L=auswahl(z,c,wieViele(z,Z),E1.min);if(!L.length)return{grund:'men'};d={art:'raub',ziel:Z,ids:L,karren:[]};
 return{art:'rzLos',ids:L,d:d,ziel:Z,setze:function(B){d.ids=B;d.karren=K.slice(0,1).map(function(nr){return{nr:nr,zieher:{art:'mensch'}}});s.schl=Z.schl;s.ort=Z.ort.name}}}
var E1={id:'E1',system:'raubzug',wort:'raub',feld:'rz',maenner:6,min:4,ersatz:['ueberfall','E28'],bau:raubBau,trupp:rzTrupp,
 tage:function(z,c){var Z=betriebe(z,c)[0];return Z?kl(Math.ceil(2*tageHin(z,[Z.x,Z.y])+1),2,5):5},
 kern:function(z,c,s){return s.schl&&geholt(z,s.schl,s.tag0)?1:0},
 stand:function(z,c,s){var b=rzTrupp(z,s);if(E1.kern(z,c,s))return'fertig';if(!b){s.grund=grundVon(z,'rz',s);return'gescheitert'}if(b.st===2||b.st===4)return'wartet';if(b.st===5)return c.verkauf?'fertig':'wartet';if(b.st>=6){s.grund=b.grund;return'gescheitert'}return'laeuft'},
 wo:function(z,c,s){var b=rzTrupp(z,s),st=b?b.st:7;return st===2?['da','raub']:st===4?['kampf','kampf']:st===5&&!c.verkauf?['laedt','laden']:[st===1?'hin':st===3?'nacht':'heim',null]},
 rufe:function(z,s){var b=rzTrupp(z,s);if(b&&b.st<=3)RZ().befehl(z,'rzWahl',{q:b.q,wahl:'heim'})}};
function grundVon(z,feld,s){var W=gla(z,feld);return W&&W.letzt&&W.letzt.q===s.q?String(W.letzt.grund||''):'gone'}

// ── E2: Späher zu bis zu drei Betrieben. Kommt keiner heim, geht es blind weiter: Wissen ist keine Beute ──
function spaeher(z,s){var b=gla(z,'rz')&&gla(z,'rz').s;return b&&b.q===s.q?b:null}
var E2={id:'E2',frei:1,system:'raubzug',wort:'schau',feld:'rz',maenner:1,min:1,ersatz:null,trupp:spaeher,
 bau:function(z,c,s){var W=gla(z,'rz'),Z,L,d;if(!RZ()||RZ().AUS)return{grund:'off'};Z=betriebe(z,c).slice(0,Math.min(D().spaeher,RZ().D().ziele));if(!Z.length)return{grund:'no_site'};if(W&&W.s)return{grund:'busy'};L=auswahl(z,c,1,1);if(!L.length)return{grund:'men'};
  d={art:'schau',ziel:Z,ids:L,karren:[]};return{art:'rzLos',ids:L,d:d,setze:function(B){d.ids=B.slice(0,1);s.schls=Z.map(function(e){return e.schl});s.ort=Z[0].ort.name}}},
 tage:function(z,c){var Z=betriebe(z,c)[0];return Z?kl(Math.ceil(2*tageHin(z,[Z.x,Z.y])),1,2):2},
 kern:function(z,c,s){var W=gla(z,'rz');return W&&(s.schls||[]).some(function(k){return W.ber[k]&&W.ber[k].tag>=s.tag0})?1:0},
 stand:function(z,c,s){if(spaeher(z,s))return'laeuft';if(!E2.kern(z,c,s))s.grund='blind';return'fertig'},
 wo:function(){return['hin',null]},rufe:function(z,s){var b=spaeher(z,s);if(b&&b.st===1)RZ().befehl(z,'rzWahl',{q:b.q,wahl:'heim'})}};

// ── E3: Bande an der Straße · E4: Umzug ──
function bande(z,s){var b=gla(z,'wl')&&gla(z,'wl').b;return b&&b.q===s.q?b:null}
// Wagen, die nicht ankamen: gewonnene Überfälle dieser Bande ohne die Kämpfe gegen Soldaten
function wagen(z,s){var W=gla(z,'wl'),b=bande(z,s),l=W&&W.letzt&&W.letzt.q===s.q?W.letzt:null,n=(b||l||{siege:0}).siege|0,sold=0,ich=0;(W&&W.log||[]).forEach(function(e){if(e.was!=='won'||e.tick<s.seit)return;if(e.sold)sold++;else ich++});return b||l?Math.max(ich,n-sold):ich}
function wlHeim(z,s){var b=bande(z,s);if(b&&b.st<6)WL().befehl(z,'wlHeim',{q:b.q})}
function amGraben(z,c,s){var b=bande(z,s),st=b?b.st:6;return st===3?['fund','weg']:st===4?['kampf','kampf']:[st===1?'hin':st===2?'lauert':st===5?'zieht':'heim',null]}
var E3={id:'E3',system:'wegelager',wort:'bande',feld:'wl',maenner:6,min:4,ersatz:['ueberfall','E23'],trupp:bande,
 bau:function(z,c,s){var W=gla(z,'wl'),P,p,L,d;if(!WL()||WL().AUS)return{grund:'off'};if(eigenerOrt(z,c.k))return{grund:'own'};P=strassen(z,c.k);if(!P.length)return{grund:'no_road'};if(W&&(W.b||W.tr.length))return{grund:'busy'};L=auswahl(z,c,D().strasse.mann,E3.min);if(!L.length)return{grund:'men'};
  p=P[Math.min(s.v|0,P.length-1)];d={x:p.x,y:p.y,ids:L,fuer:KARREN};return{art:'wlLos',ids:L,d:d,setze:function(B){d.ids=B;s.e=p.e}}},      // abgelehnt (Soldaten auf der Straße): beim nächsten Versuch die nächste
 tage:function(){return D().strasse.tage},
 kern:function(z,c,s){return wagen(z,s)>0?1:0},
 frist:function(z,s){return z.tick-s.seit>=D().strasse.tage*TAG},
 stand:function(z,c,s){var b=bande(z,s);if(E3.kern(z,c,s))return'fertig';if(!b||b.st===6){s.grund=b?b.grund:grundVon(z,'wl',s);return'gescheitert'}if(E3.frist(z,s)&&b.st!==4){wlHeim(z,s);s.grund='let_pass';return'gescheitert'}return b.st===3||b.st===4?'wartet':'laeuft'},
 wo:function(z,c,s){var u=amGraben(z,c,s);if(E3.frist(z,s))u[1]=null;return u},rufe:wlHeim};
// Der Umzug schickt niemanden neu los: Er führt die Bande aus E3 weiter, darum kein Auftrag und keine neue Kennung
var E4={id:'E4',system:'wegelager',wort:'umzug',feld:'wl',maenner:0,min:0,ersatz:['E17'],trupp:bande,
 tage:function(){return D().strasse.umzug},
 ziehe:function(z,c,s){var b=bande(z,s),P=b?strassen(z,c.k).filter(function(p){return p.e!==b.e}):[],p=P[Math.min(s.v,P.length-1)],W;if(!p){s.grund='no_road';return}s.v++;WL().befehl(z,'wlUmzug',{q:b.q,x:p.x,y:p.y});W=gla(z,'wl');if(W.meld&&W.meld.q===b.q&&W.meld.art==='wlUmzug'&&!W.meld.ok)s.grund=W.meld.grund;else{s.um=z.tick;s.grund=''}},
 an:function(z,c,s){beginne(z,s);s.um=0;var b=gla(z,'wl')&&gla(z,'wl').b;if(AUS||!b||!von(b.q,c.ziel)){s.grund='gone';return[]}s.q=b.q;s.da=1;s.ids=b.ids.slice();s.vor=b.siege|0;E4.ziehe(z,c,s);return[]},
 kern:function(z,c,s){var W=gla(z,'wl'),b=bande(z,s),l=W&&W.letzt&&von(W.letzt.q,c.ziel)?W.letzt:null;return b&&b.siege>0||l&&l.siege>0?1:0},      // eine Lieferung fehlt: dann muss niemand mehr umziehen
 stand:function(z,c,s){var b=bande(z,s);if(!b||b.st===6){s.grund=s.grund||(b?b.grund:grundVon(z,'wl',s));return E4.kern(z,c,s)?'fertig':'gescheitert'}if(!s.um&&s.n<=D().geduld){E4.ziehe(z,c,s);return'laeuft'}
  if(s.um&&b.st===5)return'laeuft';if(!s.um||s.n>=D().strasse.umzug)return s.um||E4.kern(z,c,s)?'fertig':'gescheitert';return b.st===3||b.st===4?'wartet':'laeuft'},
 wo:function(z,c,s){var u=amGraben(z,c,s);if(z.tick-s.seit>=D().strasse.umzug*TAG)u[1]=null;return u},rufe:wlHeim};
E4.merke=function(){};
E4.tag=function(z,c,s){if(AUS)return'laeuft';s.n++;return ende(s,s.da?E4.stand(z,c,s):'fertig')};      // keine Bande mehr da: entfällt
E4.geht=function(z,c){return AUS||!WL()||WL().AUS?'off':strassen(z,c.k).length<2?'no_road':''};

// ── E5 bis E7: Nachtarbeit mit der vorhandenen Automatik ──
function nachtTrupp(z,s){var b=gla(z,'na')&&gla(z,'na').b;return b&&b.q===s.q?b:null}
function person(c){return c.person&&typeof c.person==='object'?c.person.nr:c.person}
function haus(z,c){var p=ortPunkt(z,c.k),T=NZ();if(!T||!T.haus)return{grund:'not_ready'};if(!p||!ganz(person(c),0,4194303))return{grund:'nobody'};var h=T.haus(z,c.k,person(c),T.nacht?T.nacht(z):heute(z));if(h&&h.grund==='loading'&&T.bereit)T.bereit().then(null,function(){});return h&&h.raeume?h:{grund:h&&h.grund||'not_ready'}}
function fuerNacht(h){return (h.skulls|0)-(h.wachsam?1:0)<=2&&!h.wachen?1:(h.skulls|0)<=3?2:3}      // wie nachtbuch.js
function fortOderTot(z,c){var o=z.dwi&&z.dwi.o&&z.dwi.o[String(c.k)],nr=person(c);return !!(DW()&&DW().istTot(z,c.k,nr)||o&&o.weg&&o.weg[nr])}
function beraubt(z,c,s){var W=gla(z,'na'),r=W&&W.raub[c.k+'.'+person(c)],b=nachtTrupp(z,s),l=W&&W.letzt&&W.letzt.q===s.q?W.letzt:null;return !!(r&&r.t>=s.seit||b&&b.v||l&&l.beute)}
function nacht(id,wort,wie,ersatz){var G={id:id,system:'nachtzug',wort:wort,feld:'na',maenner:3,min:1,ersatz:ersatz,trupp:nachtTrupp,
 bau:function(z,c,s){var W=gla(z,'na'),h,L,R,d;if(!NA()||NA().AUS)return{grund:'off'};if(eigenerOrt(z,c.k))return{grund:'own'};h=haus(z,c);if(h.grund)return{grund:h.grund};if(wie==='gierig'&&!h.beute.some(function(e){return e.gold>0||e.stueck||e.waren&&e.waren.length}))return{grund:'empty'};if(W&&W.b)return{grund:'busy'};
  L=auswahl(z,c,999,1);if(!L.length)return{grund:'men'};R=hol('AT3NACHTREGELN','nachtregeln.js');var w={};L.forEach(function(i){var x=R.werte(z.gla.per[i].g);w[i]=x.s+x.l+x.k});L=L.sort(function(a,b){return w[b]-w[a]||a-b}).slice(0,fuerNacht(h));      // die Leisesten und Geschicktesten zuerst
  d={k:c.k,nr:person(c),ids:L,wie:wie};return{art:'naLos',ids:L,d:d,setze:function(B){d.ids=B;s.ort=String(h.ort||'').slice(0,40)}}},
 tage:function(z,c){var p=ortPunkt(z,c.k);return p?kl(Math.ceil(2*tageHin(z,p)+1),2,4):4},
 kern:function(z,c,s){return(wie==='gierig'?beraubt(z,c,s):fortOderTot(z,c))?1:0},
 stand:function(z,c,s){var b=nachtTrupp(z,s);if(G.kern(z,c,s))return'fertig';if(b&&b.st<7)return b.st===5||b.st===6?'wartet':'laeuft';s.grund=b?b.grund:grundVon(z,'na',s);
  if(!b&&s.v<D().versuche&&['away','loading','not_ready'].indexOf(s.grund)>=0){s.da=0;s.q='';s.n=0;return'laeuft'}return b&&['away','loading','not_ready'].indexOf(s.grund)>=0&&s.v<D().versuche?'laeuft':'gescheitert'},      // nie an der Tür gewesen: noch einmal
 wo:function(z,c,s){var b=nachtTrupp(z,s),st=b?b.st:7;return st===5||st===6?['kampf','kampf']:[st===1?'hin':st===7?'heim':'nacht',null]},
 rufe:function(z,s){var b=nachtTrupp(z,s);if(b&&b.st<=3)NA().befehl(z,'naHeim',{q:b.q})}};return G}
var E5=nacht('E5','besuch','ziel',['E28','E23']),E6=nacht('E6','truhe','gierig',['E25']),E7=nacht('E7','leiter','ziel',['E28','E23']);

// ── E29: Verkaufen, mit dem Raubzug (steht er noch beim Aufladen oder fährt schon zur Stadt) oder mit einem eigenen Karren aus dem Lagerhaus. Scheitert nie: Was niemand kauft, kommt wieder heim ──
function raubDesZiels(z,c){var b=gla(z,'rz')&&gla(z,'rz').b;return b&&von(b.q,c.ziel)?b:null}
function ladung(z,b,c,tiere){var R=RZ().kurz(z),frei=R.platz,d={q:b.q,l:[],stuecke:[],tiere:[],nach:c.zk},g=RZ().D().tier;(R.stuecke||[]).forEach(function(x){if(frei>0){d.stuecke.push(x.id);frei--}});
 var A=R.ziel.waren.map(function(e){return[e,1,d.l]}).concat(tiere?R.ziel.tiere.map(function(e){return[e,g,d.tiere]}):[]);A.sort(function(a,e){return(e[0].w===c.w)-(a[0].w===c.w)||(e[0].preis||1)/e[1]-(a[0].preis||1)/a[1]||(a[0].w<e[0].w?-1:1)});
 A.forEach(function(e){var m=Math.min(e[0].jetzt,Math.floor(frei/e[1]));if(m>0){e[2].push([e[0].w,m]);frei-=m*e[1]}});return d}
function aufladen(z,b,c){var d=ladung(z,b,c,true);RZ().befehl(z,'rzLaden',d);if(b.st!==5)return true;d=ladung(z,b,c,false);d.nach='heim';RZ().befehl(z,'rzLaden',d);return b.st!==5}
function fuhre(z,s){return (z.fu&&z.fu.f||[]).filter(function(f){return f.nr===s.karre&&(s.fq?f.q===s.fq:f.los>=s.seit&&f.ids.join()===s.ids.join())})[0]||null}
// Kurze Wege sind am selben Tag erledigt, dann steht die Fuhre nur noch im Protokoll
function heimgekehrt(z,s){return z.fu&&(z.fu.q|0)>s.uq?z.fu.log.filter(function(e){return e.karre===s.karre&&e.ort===s.zk&&e.art==='bringen'&&e.tag>=s.tag0})[0]||null:null}
var E29={id:'E29',frei:1,system:'fuhren',wort:'verkauf',feld:null,maenner:4,min:1,ersatz:null,trupp:fuhre,
 geht:function(z,c){var M=hol('AT3MARKTREISE','marktreise.js'),N;if(AUS||!FU()||!LAG())return'off';if(!ortPunkt(z,c.zk))return'no_town';N=FU().daten()&&M?M.nah(z):null;if(N&&N.k>=0&&M.haelt(z,N.k,c.zk,heute(z)))return'blocked';return auswahl(z,c,1,1).length?'':'men'},
 tage:function(z,c){var p=ortPunkt(z,c.zk);return p?kl(Math.ceil(tageHin(z,p)),1,3):3},
 bau:function(z,c,s){var m,K,L,d,kopf=FU().daten()&&FU().daten().jeKopf||15;if(!c.w||c.zk==null)return{grund:'nothing'};m=Math.min(LAG().frei(z,c.w),c.m>0?Math.floor(c.m):1e9,E29.maenner*kopf);if(!(m>0))return{grund:'nothing'};K=freieKarren(z);if(!K.length)return{grund:'no_cart'};
  L=auswahl(z,c,Math.min(E29.maenner,Math.ceil(m/kopf)),1);if(!L.length)return{grund:'men'};d={karre:K[0],zieher:{art:'mensch',ids:L},ladung:[],ort:c.zk,art:'bringen'};
  return{art:'fuhreLos',ids:L,d:d,setze:function(B){d.zieher.ids=B;s.karre=K[0];s.m=Math.min(m,B.length*kopf);d.ladung=[{id:c.w,m:s.m}];s.fq=0;s.uq=z.fu?z.fu.q|0:0;s.zk=c.zk}}},
 raub:function(z,c,s){var b=raubDesZiels(z,c);if(!b)return'';if(b.st===5&&!aufladen(z,b,c))return'laeuft';if(b.st===6){s.raub=b.q;s.da=1;s.ids=b.ids.slice();s.ort=b.ort||'';return'laeuft'}s.grund='coming';return'laeuft'},
 unterwegs:function(z,c){var b=gla(z,'wl')&&gla(z,'wl').b;return !!(b&&von(b.q,c.ziel)&&b.st===6)},
 an:function(z,c,s){beginne(z,s);if(AUS)return[];if(E29.raub(z,c,s))return[];if(E29.unterwegs(z,c)){s.grund='coming';return[]}var a=versuch(z,c,s,E29);return a?[a]:[]},
 kern:function(){return 1},      // die Kernwirkung der Kette hängt nie am Verkauf
 stand:function(z,c,s){var b,l,f;if(s.raub){b=raubDesZiels(z,c);if(b&&b.q===s.raub&&b.st===6)return'laeuft';l=b&&b.q===s.raub?b:gla(z,'rz')&&gla(z,'rz').letzt;if(l&&l.q===s.raub){s.gold=l.gold|0;s.m=(l.vk||l.verkauft||[]).reduce(function(n,e){return n+e[1]},0)}if(!s.gold)s.grund='unsold';return'fertig'}
  f=fuhre(z,s);if(f&&f.st<4){return'laeuft'}if(f)s.gold=f.gold|0;else{l=heimgekehrt(z,s);s.gold=l?l.gold|0:0}if(!s.gold)s.grund='unsold';return'fertig'},
 wo:function(){return['hin',null]},
 rufe:function(z,s){var f=fuhre(z,s);if(f&&f.st<3)FU().befehl(z,'fuhreZurueck',{karre:f.nr})}};
E29.merke=function(z,s){var f=!s.da&&s.q?fuhre(z,s):null;var h=!f&&!s.da&&s.q?heimgekehrt(z,s):null;if(f){s.fq=f.q;s.da=1;s.ort=f.ort}else if(h){s.da=1;s.ort=h.name}else if(!s.da&&s.q&&z.fu&&z.fu.meld&&!z.fu.meld.ok)s.grund=String(z.fu.meld.grund||'').slice(0,20)};
E29.tag=function(z,c,s){if(AUS)return'laeuft';s.n++;E29.merke(z,s);if(s.da)return ende(s,E29.stand(z,c,s));if(s.n>D().verkauf){s.grund='nothing';return ende(s,'fertig')}var r=E29.raub(z,c,s);if(r)return r;if(E29.unterwegs(z,c))return'laeuft';
 if(s.n>D().geduld&&s.grund!=='coming'){s.grund=s.grund||'nothing';return ende(s,'fertig')}schicke(z,c,s,E29);return'laeuft'};

// ── Gemeinsames ──
var GLIEDER=[E1,E2,E3,E4,E5,E6,E7,E29],NACH={};
GLIEDER.forEach(function(G){NACH[G.id]=G;G.preis=function(){return 0};      // die Männer kosten kein Gold; den Ersatzweg rechnet die Kette mit dem Preis seines Glieds dazu
 if(!G.geht)G.geht=function(z,c){if(AUS||!z||!z.gla||!z.gla.platz)return'off';var r=G.bau(z,c,{v:0}),frisch=!(c.ids&&c.ids.length);return r.grund||(frisch&&Math.min(frei(z,c).length,daheim(z)-D().daheim)<G.maenner?'men':'')};
 if(!G.merke)G.merke=function(z,s){merke(z,s,G)};if(!G.an)G.an=an(G);if(!G.antwort)G.antwort=antwort(G);if(!G.tag)G.tag=tag(G);G.zeile=zeile(G);
 G.ab=function(z,c,s,wie){if(!s||!z.gla||G===E29&&wie==='fertig')return;if(!s.q){var W=G.feld&&gla(z,G.feld),b=W&&W[G===E2?'s':'b'];if(!b||!von(b.q,c.ziel))return;s.q=b.q}G.rufe(z,s)}});      // auch ausgeschaltet: es holt nur heim. Ohne Kennung war die Antwort noch unterwegs
E3.nach=function(z,c,s){var b=bande(z,s);s.nach=(s.nach|0)+1;if(b&&b.e===s.e&&b.st!==5&&s.nach>D().geduld)wlHeim(z,s)};
E4.nach=function(z,c,s){wlHeim(z,s)};
function trupp(z,c,id){var G=NACH[id],r=G&&!AUS&&G.bau?G.bau(z,c,{v:0}):null;return r&&r.ids?r.ids.slice():[]}
// Rückruf: Gekämpft und aufgeladen wird zu Ende, das kann nur der Spieler. Darum so lange täglich rufen, bis 0 zurückkommt
function rufeAlle(z,passt){var n=0;[['rz','b',E1],['rz','s',E2],['wl','b',E3],['na','b',E5]].forEach(function(e){var W=gla(z,e[0]),b=W&&W[e[1]];if(!b||!passt(b.q))return;e[2].rufe(z,{q:b.q});if(W[e[1]])n++});return n}
function heim(z,ziel){return !z||!z.gla?0:rufeAlle(z,function(q){return von(q,ziel)})}
function nachsehen(z){if(AUS||!z||!z.gla)return 0;var da={};KO().offen(z).forEach(function(Z){da[Z.id]=1});return rufeAlle(z,function(q){var m=/^pm(ko\d+)\./.exec(q);return !!m&&!da[m[1]]})}

var API={AUS:AUS,GLIEDER:GLIEDER,glied:function(id){return NACH[id]||null},frei:frei,daheim:daheim,trupp:trupp,betriebe:betriebe,strassen:strassen,heim:heim,nachsehen:nachsehen};
if(NODE)module.exports=API;root.AT3PMMAENNER=API;
if(root.AT3PMKETTE&&root.AT3PMKETTE.glied)GLIEDER.forEach(function(G){root.AT3PMKETTE.glied(G)});
})(typeof self!=='undefined'?self:globalThis);
