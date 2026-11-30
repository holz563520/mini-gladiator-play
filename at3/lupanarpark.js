// WAS DIE DATEI TUT: Lupanar „The Velvet Lupanar“ im Spiel von Arena Theory 3.0, Teil N10e2b (baut auf N10e1 Bild und N10e2a Rechnung lupanar.js auf). Drei Teile:
// 1) Weltkern (kern.js, Befehle lupSetzen {x,y} = Mitte, lupAusbau {stufe 2|3}): ein Lupanar je Park, 8 × 8 Felder auf dem Arena-Gelände (Umkreis um den Startplatz),
//    gesperrt wie eine Anlage (bau.js anlageSchreiben), Gold je Stufe aus der Parkkasse, sofort fertig. Offen ist es, wenn ein Weg oder eine Straße an seiner Wand liegt
//    (nur ein Tor, Regel 20; die Gäste kommen aus der Rangordnung, nicht als Besucherfiguren). Spielstand z.lup (Besuche, Geheimnisse, Einfluss je Ort, letzter Tag).
// 2) Weltkern-Tagesrechnung (weltkern.js ruft weltkern() je Takt; Arbeit nur einmal je Spieltag): kleine Welt aus den Leuten der nächsten Orte (stadtleute.js, je Ort
//    Chef, Leiter und Vorarbeiter, höchstens JE_ORT), Rang aus der Rolle (Herrscher auf Besuch = Chef eines Herrschaftssitzes), dann lupanar.js tag(): Gold in die
//    Parkkasse (z.bau.gold), Haltung der Gäste in die Folgen von Deal with it (z.dwi, Profil der Stadtansicht), Geheimnisse und Einfluss in z.lup.
//    Ergebnis wird zwischen zwei Ticks eingetragen (Nachrichten und Ladeschritte laufen nie mitten im Tick).
// 3) Hauptkern: festes Bild je Stufe (lupanar-common / -private / -suite) und Karte beim Antippen (Stufe, offen/zu, gestern, Ausbau, Knopf zum Buch).
// N10e3b: Befehl lupBuch {q, a: inv|druck|erp, k, nr, …} nach dem Befehl dwi (gilt nur, wenn dwi mit derselben Kennung q bezahlt ist): Einladung (z.lup.inv),
// verbrauchte Seite, Verärgerte (z.lup.meid, meiden Lupanar und Arena), Steuern/Monopol in die Parkkasse (gedeckelt), Einfluss je Ort. Eingeladene aus fernen Orten
// kommen in die Tagesrechnung; Namen und letzte Gäste fürs Buch „The Discreet Ledger“ (z.lup.nam, onm, buch). Notausschalter ?n10e3=0 (oder ?n10e3b=0): lupBuch abgelehnt.
// Rahmen (AT3_NEUAUSRICHTUNG 3.2): nur angedeutet und satirisch, nur Erwachsene, keine Einzelheiten, der Spott gilt den feinen Herren. Spielerschutz wie lupanar.js.
// Kosten: Setzen 64 Felder einmal je Befehl, Tagesrechnung höchstens ORTE × JE_ORT Personen einmal je Spieltag im Weltkern, nie je Weltgröße (Regel 14).
// Zahlen sind Vorschläge (Regel 11): PREIS je Stufe, UMKREIS, ORTE, JE_ORT, Ränge. Notausschalter ?n10e2b=0 (oder ?n10e2=0): kein Werkzeug, Befehle abgelehnt, keine Gäste.
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&]n10e2b?=0/.test(Q), BUCH_AUS=AUS||/[?&]n10e3b?=0/.test(Q);
var S=8, PREIS=[64,128,256], UMKREIS=160, TAG=12000, ORTE=3, JE_ORT=40, MAXP=2000, MAXMELD=8, RAUM=0x3a10000, STAND=1;
var MAXINV=60, MAXBUCH=40, MAXQ=24, GOLD_MAX=150, EINFL_MAX=20, MELD_MAX=200;   // N10e3b: Deckel (Gold wie Hehlergold)
var WX=64*9600, WY=64*4800, BILD=['lupanar-common','lupanar-private','lupanar-suite'], NAME=['Common Rooms','Private Rooms',"Senators' Suite"];
var RANG_HERRSCHER=100, RANG_CHEF=70, RANG_LEITER=40;      // Vorschlag: Rang aus der Rolle (Rangordnung N9) für die Gäste
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function LUP(){return lade('lupanar.js','AT3LUPANAR')}
function lade(f,g){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(x){return null}}return root[g]||null}
function DW(){return lade('dealwithit.js','AT3DWI')}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function um(X){X%=WX;return X<0?X+WX:X}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function ganz(o){return JSON.parse(JSON.stringify(o))}

// ── 1) Weltkern: Befehle, Spielstand ──
var ARTEN={lupSetzen:function(w){return !!w&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)},lupAusbau:function(w){return !!w&&G(w.stufe,2,3)},
 lupBuch:function(w){return !!w&&typeof w.q==='string'&&w.q.length>0&&w.q.length<=40&&['inv','druck','erp'].indexOf(w.a)>=0&&G(w.k,0,1048575)&&G(w.nr,0,4194303)&&G(w.bis,0,2147483647)&&
  (w.w==null||G(w.w,1,3))&&(w.pm==null||G(w.pm,0,1000))&&(w.gold==null||G(w.gold,0,GOLD_MAX))&&(w.einfl==null||G(w.einfl,0,EINFL_MAX))}};   // N10e3b
function neu(){return{format:STAND,x:-1,y:-1,stufe:0,tag:-1,zaehler:0,gold:0,gaeste:0,besuche:{},geh:{},einfl:{},gestern:null,meld:[],inv:{},meid:{},nam:{},onm:{},buch:[],lohn:0,qs:[]}}   // N10e3b: inv, meid, nam, onm, buch, lohn, qs
function melde(z,nr,art,grund,mehr){if(!z.lup)z.lup=neu();var L=z.lup,m=mehr||{};m.nr=nr;m.art=art;m.ok=grund?0:1;m.grund=grund||'';m.tick=z.tick;L.meld.push(m);if(L.meld.length>MAXMELD)L.meld.shift();L.zaehler++;return grund||null}
function zellen(x0,y0){var L=[];for(var j=0;j<S;j++)for(var i=0;i<S;i++)L.push(um(x0+i),y0+j);return L}
// Lage prüfen (ändert nichts): Mitte x,y → Ecke x0,y0. Gründe: off, no_park, already, too_far, edge, water, road, occupied, nature, too_steep, people, no_gold
function pruefen(z,x,y){if(AUS)return{ok:false,grund:'off'};var B=BAU(),g=z.gla;if(!B||!g||!g.platz||!z.wg||!z.wg.ans)return{ok:false,grund:'no_park'};
 if(z.lup&&z.lup.stufe)return{ok:false,grund:'already'};
 var x0=um(x-(S>>1)),y0=y-(S>>1),dx=Math.abs(um(x-g.sx));if(dx>WX/2)dx=WX-dx;if(Math.max(dx,Math.abs(y-g.sy))>UMKREIS)return{ok:false,grund:'too_far',x:x,y:y};
 var C=new Map(),L=zellen(x0,y0),mn=1e9,mx=-1,P=z.per?z.per.p:[],leute=new Set(),i;for(i=0;i<P.length;i++)leute.add(P[i].y*WX+P[i].x);
 for(i=0;i<L.length;i+=2){var X=L[i],Y=L[i+1],r=B.anlageBoden(z,X,Y,C,0);if(typeof r==='string')return{ok:false,grund:r,x:X,y:Y};if(leute.has(Y*WX+X))return{ok:false,grund:'people',x:X,y:Y};
  if(r[0]<mn)mn=r[0];if(r[1]>mx)mx=r[1]}
 if(mx-mn>1)return{ok:false,grund:'too_steep',x:x0,y:y0};
 var gold=z.bau?z.bau.gold|0:B.START_GOLD;if(gold<PREIS[0])return{ok:false,grund:'no_gold',kosten:PREIS[0]};
 return{ok:true,grund:'',x0:x0,y0:y0,kosten:PREIS[0]}}
function setzen(z,w,nr){var p=pruefen(z,w.x,w.y);if(!p.ok)return melde(z,nr,'setzen',p.grund,{x:p.x,y:p.y});var B=BAU();if(!z.bau)z.bau=B.neu();
 if(!z.lup)z.lup=neu();var L=z.lup;B.anlageSchreiben(z,zellen(p.x0,p.y0),B.A_ANLAGE,(B.RAUM_ANL|RAUM)>>>0);z.bau.gold-=p.kosten;
 L.x=p.x0;L.y=p.y0;L.stufe=1;L.tag=tagVon(z);return melde(z,nr,'setzen',null,{kosten:p.kosten})}      // Eröffnungstag ohne Gäste: der Vorhang hängt noch schief
function ausbau(z,w,nr){if(AUS)return melde(z,nr,'ausbau','off');var L=z.lup;if(!L||!L.stufe)return melde(z,nr,'ausbau','no_lupanar');if(w.stufe!==L.stufe+1)return melde(z,nr,'ausbau','order');
 var k=PREIS[w.stufe-1];if(!z.bau||(z.bau.gold|0)<k)return melde(z,nr,'ausbau','no_gold',{kosten:k});z.bau.gold-=k;if(z.bau.zaehler!=null)z.bau.zaehler++;L.stufe=w.stufe;return melde(z,nr,'ausbau',null,{kosten:k,stufe:w.stufe})}
function befehl(z,art,w,nr){if(art==='lupSetzen')return setzen(z,w,nr);if(art==='lupAusbau')return ausbau(z,w,nr);if(art==='lupBuch')return buch(z,w,nr);return null}
// N10e3b: Folgen von Einladen / Druck aus dem Buch / Erpressen nach dem Befehl dwi (bezahlt = Protokoll von Deal with it mit derselben Kennung und ok)
function buch(z,w,nr){if(BUCH_AUS)return melde(z,nr,'buch','off');var L=z.lup;if(!L||!L.stufe)return melde(z,nr,'buch','no_lupanar');
 var lg=z.dwi&&z.dwi.log||[],ok=lg.some(function(e){return e.q===w.q&&e.ok===1});if(!ok)return melde(z,nr,'buch','not_paid');if(L.qs.indexOf(w.q)>=0)return melde(z,nr,'buch','twice');
 L.qs.push(w.q);if(L.qs.length>MAXQ)L.qs.shift();var key=w.k+':'+w.nr,tg=tagVon(z);
 if(w.a==='inv'){if(L.inv[key]||Object.keys(L.inv).length<MAXINV)L.inv[key]=[w.w|0||1,w.pm|0,w.bis]}
 else{if(L.meid[key]!=null||Object.keys(L.meid).length<MAXP)L.meid[key]=Math.max(L.meid[key]|0,w.bis);delete L.inv[key];
  if(w.a==='druck'){if(!L.geh[key])return melde(z,nr,'buch','no_page');delete L.geh[key];var g=w.gold|0;if(g){if(!z.bau)z.bau=BAU().neu();z.bau.gold+=g;if(z.bau.zaehler!=null)z.bau.zaehler++;L.lohn+=g}
   if(w.einfl)L.einfl[String(w.k)]=Math.min(100,(L.einfl[String(w.k)]|0)+(w.einfl|0))}}
 return melde(z,nr,'buch',null,{a:w.a,key:key,tag:tg})}
// offen: ein fertiger normaler Weg (1–4) oder eine Weltstraße an einer der 32 Seiten des Hauses (Queue Path zählt nicht)
function offen(z){var L=z.lup,B=BAU();if(!L||!L.stufe||!B||!z.bau)return false;var C=new Map(),i,t;
 function ok(X,Y){t=B.wegTyp(z,um(X),Y,C);return(t>=1&&t<=4)||t>10}
 for(i=0;i<S;i++)if(ok(L.x+i,L.y-1)||ok(L.x+i,L.y+S)||ok(L.x-1,L.y+i)||ok(L.x+S,L.y+i))return true;return false}
function abdruck(L,f){f(-5871);f(L.x);f(L.y);f(L.stufe);f(L.tag);f(L.gold);f(L.gaeste);f(Object.keys(L.geh).length);f(Object.keys(L.besuche).length);
 var n=Object.keys(L.inv||{}).length+Object.keys(L.meid||{}).length+(L.buch||[]).length+(L.lohn|0);if(n){f(-5872);f(Object.keys(L.inv).length);f(Object.keys(L.meid).length);f(L.buch.length);f(L.lohn|0)}}   // N10e3b: nur wenn benutzt
function stand(L){var r={format:STAND,x:L.x,y:L.y,stufe:L.stufe,tag:L.tag,zaehler:L.zaehler,gold:L.gold,gaeste:L.gaeste,besuche:ganz(L.besuche),geh:ganz(L.geh),einfl:ganz(L.einfl),gestern:L.gestern?ganz(L.gestern):null};
 if(Object.keys(L.inv).length||Object.keys(L.meid).length||L.buch.length||L.lohn||L.qs.length){r.inv=ganz(L.inv);r.meid=ganz(L.meid);r.nam=ganz(L.nam);r.onm=ganz(L.onm);r.buch=ganz(L.buch);r.lohn=L.lohn|0;r.qs=L.qs.slice()}return r}   // N10e3b
function ausStand(d){if(!d||d.format!==STAND||!G(d.x,-1,WX-1)||!G(d.y,-1,WY-1)||!G(d.stufe,0,3)||!G(d.tag,-1,2147483647)||!G(d.gold,0,2147483647)||!G(d.gaeste,0,2147483647))return null;
 function karte(o,f){if(!o||typeof o!=='object'||Array.isArray(o))return false;var k=Object.keys(o);if(k.length>MAXP)return false;for(var i=0;i<k.length;i++)if(!f(o[k[i]],k[i]))return false;return true}
 if(!karte(d.besuche,function(v,k){return /^\d+:\d+$/.test(k)&&G(v,0,1e6)})||!karte(d.geh,function(v,k){return /^\d+:\d+$/.test(k)&&Array.isArray(v)&&v.length===5&&v.every(function(x){return G(x,0,2147483647)})})||
  !karte(d.einfl,function(v,k){return /^\d+$/.test(k)&&G(v,0,100)}))return null;
 var S40=function(v){return typeof v==='string'&&v.length<=40};   // N10e3b: neue Felder fehlen in alten Ständen
 if(d.inv!=null&&!karte(d.inv,function(v,k){return /^\d+:\d+$/.test(k)&&Array.isArray(v)&&v.length===3&&G(v[0],1,3)&&G(v[1],0,1000)&&G(v[2],0,2147483647)}))return null;
 if(d.meid!=null&&!karte(d.meid,function(v,k){return /^\d+:\d+$/.test(k)&&G(v,0,2147483647)}))return null;
 if(d.nam!=null&&!karte(d.nam,function(v,k){return /^\d+:\d+$/.test(k)&&S40(v)}))return null;if(d.onm!=null&&!karte(d.onm,function(v,k){return /^\d+$/.test(k)&&S40(v)}))return null;
 if(d.buch!=null&&!(Array.isArray(d.buch)&&d.buch.length<=MAXBUCH&&d.buch.every(function(e){return Array.isArray(e)&&e.length===4&&G(e[0],0,2147483647)&&G(e[1],0,1048575)&&G(e[2],0,4194303)&&G(e[3],0,15)})))return null;
 if(d.lohn!=null&&!G(d.lohn,0,2147483647))return null;if(d.qs!=null&&!(Array.isArray(d.qs)&&d.qs.length<=MAXQ&&d.qs.every(S40)))return null;
 var L=neu();L.x=d.x;L.y=d.y;L.stufe=d.stufe;L.tag=d.tag;L.zaehler=d.zaehler|0;L.gold=d.gold;L.gaeste=d.gaeste;L.besuche=ganz(d.besuche);L.geh=ganz(d.geh);L.einfl=ganz(d.einfl);
 if(d.inv)L.inv=ganz(d.inv);if(d.meid)L.meid=ganz(d.meid);if(d.nam)L.nam=ganz(d.nam);if(d.onm)L.onm=ganz(d.onm);if(d.buch)L.buch=ganz(d.buch);L.lohn=d.lohn|0;if(d.qs)L.qs=d.qs.slice();
 if(d.gestern&&typeof d.gestern==='object')L.gestern={tag:d.gestern.tag|0,n:d.gestern.n|0,gold:d.gestern.gold|0,geh:d.gestern.geh|0,offen:d.gestern.offen?1:0,leute:d.gestern.leute|0,saetze:Array.isArray(d.gestern.saetze)?d.gestern.saetze.slice(0,4).map(String):[]};return L}
// kurze Meldung an den Hauptkern (nur bei Änderung)
function meld(z){var L=z.lup;if(!L)return null;var tg=tagVon(z),gh=0,e=0,k;for(k in L.geh)if(L.geh[k][2]>tg)gh++;for(k in L.einfl)e+=L.einfl[k];
 var m={x:L.x,y:L.y,stufe:L.stufe,offen:offen(z),tag:tg,gold:L.gold,gaeste:L.gaeste,geheimnisse:gh,einfluss:e,orte:Object.keys(L.einfl).length,gestern:L.gestern,
  preis:L.stufe&&L.stufe<3?PREIS[L.stufe]:0,naechste:L.stufe&&L.stufe<3?NAME[L.stufe]:'',name:L.stufe?NAME[L.stufe-1]:'',zaehler:L.zaehler,meld:L.meld.slice()};
 if(!BUCH_AUS)m.buch=buchMeld(z,L,tg);return m}
// N10e3b: kurz fürs Buch und für Deal with it (Hauptkern): Einladungen und Verärgerte (laufend, gedeckelt), letzte Gäste, stärkste Seiten mit Namen, Seed für die Gerüchte
function buchMeld(z,L,tg){var inv={},meid={},n=0,k;for(k in L.inv)if(L.inv[k][2]>tg&&n++<MELD_MAX)inv[k]=[L.inv[k][0],L.inv[k][2]];n=0;for(k in L.meid)if(L.meid[k]>tg&&n++<MELD_MAX)meid[k]=L.meid[k];
 var G=L.buch.map(function(e){var key=e[1]+':'+e[2];return{tag:e[0],name:L.nam[key]||key,ort:L.onm[e[1]]||'',eingeladen:e[3]&2?1:0}}),S=[];
 for(k in L.geh)if(L.geh[k][2]>tg)S.push({key:k,name:L.nam[k]||k,staerke:L.geh[k][0],tage:L.geh[k][2]-tg,m:merk(L.geh[k][4],MERK_EN)});
 S.sort(function(a,b){return (b.staerke-a.staerke)||(a.key<b.key?-1:1)});return{inv:inv,meid:meid,gaeste:G,seiten:S.slice(0,12),seed:z.wg?z.wg.seed>>>0:z.seed>>>0,tag:tg,lohn:L.lohn|0}}
function merk(b,N){var m=[];for(var i=0;i<N.length;i++)if(b&(1<<i))m.push(N[i]);return m}
// Geheimnis einer Person für das Profil der Stadtansicht (dealwithit.js an): {staerke, tage, m: Merkmale englisch} oder null
var MERK_EN=['married','pious','standing for office'];
function geheimnis(z,k,nr){var L=z&&z.lup,key=k+':'+nr,e=L&&L.geh[key];if(!L)return null;var tg=tagVon(z),iv=L.inv&&L.inv[key],md=L.meid&&L.meid[key];
 if(iv&&iv[2]<=tg)iv=null;if(!(md>tg))md=0;if(e&&e[2]<=tg)e=null;if(!e&&!iv&&!md)return null;   // N10e3b: auch eingeladen / meidet (staerke 0 ohne Seite)
 if(!e)return{staerke:0,wert:0,tage:0,m:[],ids:[],inv:iv?iv[2]-tg:0,meid:md?md-tg:0};
 return{inv:iv?iv[2]-tg:0,meid:md?md-tg:0,staerke:e[0],wert:e[1],tage:e[2]-tg,m:merk(e[4],MERK_EN),ids:merk(e[4],MERK_ID)}}
var MERK_ID=['verheiratet','fromm','kandidat'];   // N10e3b: Kennungen wie lupanar.json (Kandidat für „Votes“)

// ── 2) Tagesrechnung. leute = [{k, p (Person aus stadtleute.js), name, rang, herrscher}] ──
function welt(z,leute,tg){var W={seed:z.wg?z.wg.seed>>>0:z.seed>>>0,tag:tg,personen:[],beziehungen:[],spieler:{gold:0},lupEinfluss:ganz(z.lup&&z.lup.einfl||{}),lupEinladungen:[]},R=[],O=z.dwi&&z.dwi.o;
 leute.forEach(function(l){var p=l.p,id=l.k+':'+p.nr,a=O&&O[l.k]&&O[l.k].per[p.nr];
  W.personen.push({id:id,nr:p.nr,k:l.k,name:l.name||id,ort:String(l.k),alter:p.alter|0,vermoegen:p.gold|0,stand:p.stand|0,arena:p.arena|0,ruf:a?a[0]:Math.max(0,Math.min(100,20+10*(p.stand|0))),haltung:a?a[1]:((p.arena|0)-3)*10,meidetBis:z.lup&&z.lup.meid?z.lup.meid[id]|0:0});
  var iv=z.lup&&z.lup.inv&&z.lup.inv[id];if(iv&&iv[2]>tg)W.lupEinladungen.push({person:id,promille:iv[1],bis:iv[2]});   // N10e3b
  if(l.rang)R.push({id:id,rang:l.rang,amt:l.amt||''})});return{W:W,R:R}}
function tagRechnen(z,D,leute){var L=z.lup,LP=LUP();if(!L||!L.stufe||!LP||!D)return null;var tg=tagVon(z);L.tag=tg;var auf=offen(z),erg={tag:tg,n:0,gold:0,geh:0,offen:auf?1:0,leute:leute.length,saetze:[]};
 if(!auf){erg.saetze=['closed'];L.gestern=erg;L.zaehler++;return erg}
 var w=welt(z,leute,tg),r=LP.tag(D,w.W,{stufe:L.stufe,besuche:L.besuche},{rangliste:w.R,haus:'The Velvet Lupanar'}),P={},MK=((D.geheimnis||{}).merkmale||[]).map(function(m){return m.id});
 w.W.personen.forEach(function(p){P[p.id]=p});
 // Gold in die Parkkasse, Besuche (gedeckelt), Haltung in die Folgen von Deal with it, Einfluss je Ort, Geheimnisse
 if(!z.bau)z.bau=BAU().neu();z.bau.gold+=r.gold;if(z.bau.zaehler!=null&&r.gold)z.bau.zaehler++;L.gold+=r.gold;L.gaeste+=r.gaeste.length;
 Object.keys(r.besuche).forEach(function(id){if(L.besuche[id]!=null||Object.keys(L.besuche).length<MAXP)L.besuche[id]=r.besuche[id]});
 var DWM=r.gaeste.length?DW():null;
 r.welt.personen.forEach(function(q){var a=P[q.id];if(!a||a.haltung===q.haltung||!DWM)return;if(!z.dwi)z.dwi=DWM.neu();var o=z.dwi.o,ks=String(a.k);
  if(!o[ks]){if(Object.keys(o).length>=4000)return;o[ks]={per:{},gef:{},ein:[],ger:[],bez:{},pat:{},tot:{}}}if(o[ks].per[a.nr]||Object.keys(o[ks].per).length<MAXP)o[ks].per[a.nr]=[a.ruf|0,q.haltung|0]});
 Object.keys(r.welt.lupEinfluss||{}).forEach(function(k){if(/^\d+$/.test(k))L.einfl[k]=Math.min(100,r.welt.lupEinfluss[k]|0)});
 r.gaeste.forEach(function(g){var gh=g.geheimnis;if(!gh)return;var m=0;gh.merkmale.forEach(function(id){var i=MK.indexOf(id);if(i>=0)m|=1<<i});
  var alt=L.geh[g.id];if(alt||Object.keys(L.geh).length<MAXP)L.geh[g.id]=[Math.max(gh.staerke,alt?alt[0]:0),Math.max(gh.wert,alt?alt[1]:0),Math.max(gh.bis,alt?alt[2]:0),tg,m|(alt?alt[4]:0)];erg.geh++});
 if(!BUCH_AUS){var tot=Object.keys(L.nam).length,ON={};leute.forEach(function(l){if(l.on)ON[l.k]=l.on});   // N10e3b: Einladungen verbraucht oder abgelaufen, Namen und letzte Gäste fürs Buch
  (r.eingeladen||[]).forEach(function(id){delete L.inv[id]});Object.keys(L.inv).forEach(function(k){if(L.inv[k][2]<=tg)delete L.inv[k]});Object.keys(L.meid).forEach(function(k){if(L.meid[k]<=tg)delete L.meid[k]});
  r.gaeste.forEach(function(g){var p=P[g.id];if(!p)return;if(L.nam[g.id]==null&&tot<MAXP){tot++;L.nam[g.id]=String(g.name||g.id).slice(0,40)}if(ON[p.k]&&(L.onm[p.k]!=null||Object.keys(L.onm).length<MAXP))L.onm[p.k]=String(ON[p.k]).slice(0,40);
   L.buch.push([tg,p.k,p.nr,(g.wichtig?1:0)|(g.eingeladen?2:0)|(g.geheimnis?4:0)])});if(L.buch.length>MAXBUCH)L.buch.splice(0,L.buch.length-MAXBUCH)}
 erg.n=r.gaeste.length;erg.gold=r.gold;erg.saetze=r.saetze.slice(-1).concat(r.gaeste.filter(function(g){return g.geheimnis}).slice(0,2).map(function(g){return g.geheimnis.text}));
 L.gestern=erg;L.zaehler++;return erg}
// Leute der nächsten Orte (Weltkern). LEU = stadtleute.js mit geladenen Daten DL. Chef (Rang aus der Rolle), Leiter und Vorarbeiter, Tote nicht.
function kVon(A,zelle){if(!A||!A.orte)return -1;var M=A._hkNr;if(!M){M=new Map();var n=A.kopf?A.kopf[0]:A.orte.length;for(var k=0;k<n&&k<A.orte.length;k++){var c=A.orte[k]&0xffffff;if(!M.has(c))M.set(c,k)}A._hkNr=M}
 var r=M.get(zelle|0);return r==null?-1:r}      // wie herkunft.js kVon (gleicher Zwischenspeicher)
function leuteVon(z,LEU,DL){var w=z.wg,g=z.gla,L=[],DWM=z.dwi?DW():null;if(!w||!w.ans||!g)return L;
 (g.orte||[]).slice(0,ORTE).forEach(function(o){var k=kVon(w.ans,o[0]);if(k<0)return;var O=LEU.ortVon(w.seed>>>0,w.gen,w.ans,k,DL);if(!O)return;
  for(var nr=0;nr<Math.min(O.nf|0,JE_ORT);nr++){if(DWM&&DWM.istTot&&DWM.istTot(z,k,nr))continue;var p=LEU.person(O,nr,z.leu||null);if(!p||p.reise)continue;
   var rang=p.rolle==='chef'?(O.chef&&O.g>=5?RANG_HERRSCHER:RANG_CHEF):p.rolle==='kopf'?RANG_LEITER:0;L.push({k:k,p:p,name:LEU.name(p),rang:rang,amt:p.rolle,on:O.name})}});
 // N10e3b: Eingeladene, die nicht schon dabei sind (auch ferne Orte, auch Arbeiter), höchstens MAXINV
 var da={};L.forEach(function(l){da[l.k+':'+l.p.nr]=1});var tg=tagVon(z),inv=z.lup&&z.lup.inv||{};if(!BUCH_AUS)Object.keys(inv).forEach(function(key){if(da[key]||inv[key][2]<=tg)return;var x=key.split(':'),k=+x[0],nr=+x[1];
  if(DWM&&DWM.istTot&&DWM.istTot(z,k,nr))return;var O=LEU.ortVon(w.seed>>>0,w.gen,w.ans,k,DL);if(!O)return;var p=LEU.person(O,nr,z.leu||null);if(!p||p.reise)return;
  var rang=p.rolle==='chef'?(O.chef&&O.g>=5?RANG_HERRSCHER:RANG_CHEF):p.rolle==='kopf'?RANG_LEITER:0;L.push({k:k,p:p,name:LEU.name(p),rang:rang,amt:p.rolle,on:O.name})});return L}
// je Takt aus weltkern.js: einmal je Spieltag rechnen (nachladen asynchron, Eintrag zwischen zwei Ticks), Meldung nur bei Änderung. hol() = aktueller Zustand.
var WK={laeuft:false,D:null,letzt:'',fehler:0};
function weltkern(hol,post){var z=hol(),L=z&&z.lup;
 if(!L){if(WK.letzt){WK.letzt='';post({art:'lupanar',meld:null})}return}
 var tg=tagVon(z),key=L.zaehler+':'+tg+':'+(z.bau?z.bau.zaehler:0);if(key!==WK.letzt){WK.letzt=key;post({art:'lupanar',meld:meld(z)})}
 if(AUS||!L.stufe||WK.laeuft||tg<=L.tag||WK.fehler>3||!z.wg||!z.wg.ans||!z.gla||!z.gla.platz)return;
 WK.laeuft=true;var LEU=lade('stadtleute.js','AT3LEUTE');
 Promise.all([WK.D?WK.D:fetch('daten/lupanar.json'+Q).then(function(r){return r.json()}),LEU.bereit()]).then(function(x){WK.D=x[0];var z2=hol();
  if(z2===z&&z2.lup===L&&tagVon(z2)>L.tag)tagRechnen(z2,WK.D,leuteVon(z2,LEU,x[1]));WK.laeuft=false;WK.fehler=0})
  .catch(function(e){WK.laeuft=false;WK.fehler++;if(root.console)console.warn('Lupanar:',e)})}

// ── 3) Hauptkern: Bild und Karte ──
function fest(m){if(!m||!m.stufe||m.x<0)return[];return[{art:BILD[m.stufe-1],x:um(m.x+(S>>1)),y:m.y+(S>>1),anl:1,info:{lup:1}}]}
function karte(m,t,esc){if(!m||!m.stufe)return esc(t('lup.keins'));var g=m.gestern,h='<b>'+esc(t('lup.titel',{s:m.name}))+'</b><br><span class="leise">'+esc(t('lup.motto'))+'</span><br>';
 h+=m.offen?esc(t('lup.offen')):'<span class="schlecht">'+esc(t('lup.zu'))+'</span>';
 if(g&&g.offen)h+='<br>'+esc(t('lup.gestern',{n:g.n,g:g.gold}))+(g.saetze||[]).slice(1).map(function(s){return'<br><span class="leise">'+esc(s)+'</span>'}).join('');else if(g)h+='<br><span class="leise">'+esc(t('lup.gesternZu'))+'</span>';
 h+='<br>'+esc(t('lup.summe',{n:m.gaeste,g:m.gold,s:m.geheimnisse,e:m.einfluss,o:m.orte}));
 if(m.buch)h+='<br><button class="knopf klein" id="lupBuch">'+esc(t('lup.buch'))+'</button><div id="lupBuchInhalt" hidden></div>';   // N10e3b: Buch „The Discreet Ledger“
 if(m.preis)h+='<br><button class="knopf klein" id="lupAusbau" data-stufe="'+(m.stufe+1)+'">'+esc(t('lup.ausbau',{s:m.naechste,p:m.preis}))+'</button>';else h+='<br><span class="leise">'+esc(t('lup.oben'))+'</span>';
 return h}
function grund(m,t){if(!m)return '';var k='lup.grund.'+m.grund;var s=t(k);return s===k?t('lup.grund.sonst',{g:m.grund}):s}

var LPK={AUS:AUS,BUCH_AUS:BUCH_AUS,buchMeld:buchMeld,S:S,PREIS:PREIS,UMKREIS:UMKREIS,ORTE:ORTE,JE_ORT:JE_ORT,BILD:BILD,NAME:NAME,ARTEN:ARTEN,neu:neu,pruefen:pruefen,befehl:befehl,offen:offen,abdruck:abdruck,stand:stand,ausStand:ausStand,
 meld:meld,geheimnis:geheimnis,welt:welt,tagRechnen:tagRechnen,leuteVon:leuteVon,weltkern:weltkern,fest:fest,karte:karte,grund:grund,_wk:WK};
if(typeof module!=='undefined'&&module.exports)module.exports=LPK;else root.AT3LUPPARK=LPK;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
