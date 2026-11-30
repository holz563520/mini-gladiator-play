// WAS DIE DATEI TUT: Lupanar „The Velvet Lupanar“ im Spiel von Arena Theory 3.0, Teil N10e2b (baut auf N10e1 Bild und N10e2a Rechnung lupanar.js auf). Drei Teile:
// 1) Weltkern (kern.js, Befehle lupSetzen {x,y} = Mitte, lupAusbau {stufe 2|3}): ein Lupanar je Park, 8 × 8 Felder auf dem Arena-Gelände (Umkreis um den Startplatz),
//    gesperrt wie eine Anlage (bau.js anlageSchreiben), Gold je Stufe aus der Parkkasse, sofort fertig. Offen ist es, wenn ein Weg oder eine Straße an seiner Wand liegt
//    (nur ein Tor, Regel 20; die Gäste kommen aus der Rangordnung, nicht als Besucherfiguren). Spielstand z.lup (Besuche, Geheimnisse, Einfluss je Ort, letzter Tag).
// 2) Weltkern-Tagesrechnung (weltkern.js ruft weltkern() je Takt; Arbeit nur einmal je Spieltag): kleine Welt aus den Leuten der nächsten Orte (stadtleute.js, je Ort
//    Chef, Leiter und Vorarbeiter, höchstens JE_ORT), Rang aus der Rolle (Herrscher auf Besuch = Chef eines Herrschaftssitzes), dann lupanar.js tag(): Gold in die
//    Parkkasse (z.bau.gold), Haltung der Gäste in die Folgen von Deal with it (z.dwi, Profil der Stadtansicht), Geheimnisse und Einfluss in z.lup.
//    Ergebnis wird zwischen zwei Ticks eingetragen (Nachrichten und Ladeschritte laufen nie mitten im Tick).
// 3) Hauptkern: festes Bild je Stufe (lupanar-common / -private / -suite) und Karte beim Antippen (Stufe, offen/zu, gestern, Ausbau).
// Rahmen (AT3_NEUAUSRICHTUNG 3.2): nur angedeutet und satirisch, nur Erwachsene, keine Einzelheiten, der Spott gilt den feinen Herren. Spielerschutz wie lupanar.js.
// Kosten: Setzen 64 Felder einmal je Befehl, Tagesrechnung höchstens ORTE × JE_ORT Personen einmal je Spieltag im Weltkern, nie je Weltgröße (Regel 14).
// Zahlen sind Vorschläge (Regel 11): PREIS je Stufe, UMKREIS, ORTE, JE_ORT, Ränge. Notausschalter ?n10e2b=0 (oder ?n10e2=0): kein Werkzeug, Befehle abgelehnt, keine Gäste.
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&]n10e2b?=0/.test(Q);
var S=8, PREIS=[64,128,256], UMKREIS=160, TAG=12000, ORTE=3, JE_ORT=40, MAXP=2000, MAXMELD=8, RAUM=0x3a10000, STAND=1;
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
var ARTEN={lupSetzen:function(w){return !!w&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)},lupAusbau:function(w){return !!w&&G(w.stufe,2,3)}};
function neu(){return{format:STAND,x:-1,y:-1,stufe:0,tag:-1,zaehler:0,gold:0,gaeste:0,besuche:{},geh:{},einfl:{},gestern:null,meld:[]}}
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
function befehl(z,art,w,nr){if(art==='lupSetzen')return setzen(z,w,nr);if(art==='lupAusbau')return ausbau(z,w,nr);return null}
// offen: ein fertiger normaler Weg (1–4) oder eine Weltstraße an einer der 32 Seiten des Hauses (Queue Path zählt nicht)
function offen(z){var L=z.lup,B=BAU();if(!L||!L.stufe||!B||!z.bau)return false;var C=new Map(),i,t;
 function ok(X,Y){t=B.wegTyp(z,um(X),Y,C);return(t>=1&&t<=4)||t>10}
 for(i=0;i<S;i++)if(ok(L.x+i,L.y-1)||ok(L.x+i,L.y+S)||ok(L.x-1,L.y+i)||ok(L.x+S,L.y+i))return true;return false}
function abdruck(L,f){f(-5871);f(L.x);f(L.y);f(L.stufe);f(L.tag);f(L.gold);f(L.gaeste);f(Object.keys(L.geh).length);f(Object.keys(L.besuche).length)}
function stand(L){return{format:STAND,x:L.x,y:L.y,stufe:L.stufe,tag:L.tag,zaehler:L.zaehler,gold:L.gold,gaeste:L.gaeste,besuche:ganz(L.besuche),geh:ganz(L.geh),einfl:ganz(L.einfl),gestern:L.gestern?ganz(L.gestern):null}}
function ausStand(d){if(!d||d.format!==STAND||!G(d.x,-1,WX-1)||!G(d.y,-1,WY-1)||!G(d.stufe,0,3)||!G(d.tag,-1,2147483647)||!G(d.gold,0,2147483647)||!G(d.gaeste,0,2147483647))return null;
 function karte(o,f){if(!o||typeof o!=='object'||Array.isArray(o))return false;var k=Object.keys(o);if(k.length>MAXP)return false;for(var i=0;i<k.length;i++)if(!f(o[k[i]],k[i]))return false;return true}
 if(!karte(d.besuche,function(v,k){return /^\d+:\d+$/.test(k)&&G(v,0,1e6)})||!karte(d.geh,function(v,k){return /^\d+:\d+$/.test(k)&&Array.isArray(v)&&v.length===5&&v.every(function(x){return G(x,0,2147483647)})})||
  !karte(d.einfl,function(v,k){return /^\d+$/.test(k)&&G(v,0,100)}))return null;
 var L=neu();L.x=d.x;L.y=d.y;L.stufe=d.stufe;L.tag=d.tag;L.zaehler=d.zaehler|0;L.gold=d.gold;L.gaeste=d.gaeste;L.besuche=ganz(d.besuche);L.geh=ganz(d.geh);L.einfl=ganz(d.einfl);
 if(d.gestern&&typeof d.gestern==='object')L.gestern={tag:d.gestern.tag|0,n:d.gestern.n|0,gold:d.gestern.gold|0,geh:d.gestern.geh|0,offen:d.gestern.offen?1:0,leute:d.gestern.leute|0,saetze:Array.isArray(d.gestern.saetze)?d.gestern.saetze.slice(0,4).map(String):[]};return L}
// kurze Meldung an den Hauptkern (nur bei Änderung)
function meld(z){var L=z.lup;if(!L)return null;var tg=tagVon(z),gh=0,e=0,k;for(k in L.geh)if(L.geh[k][2]>tg)gh++;for(k in L.einfl)e+=L.einfl[k];
 return{x:L.x,y:L.y,stufe:L.stufe,offen:offen(z),tag:tg,gold:L.gold,gaeste:L.gaeste,geheimnisse:gh,einfluss:e,orte:Object.keys(L.einfl).length,gestern:L.gestern,
  preis:L.stufe&&L.stufe<3?PREIS[L.stufe]:0,naechste:L.stufe&&L.stufe<3?NAME[L.stufe]:'',name:L.stufe?NAME[L.stufe-1]:'',zaehler:L.zaehler,meld:L.meld.slice()}}
// Geheimnis einer Person für das Profil der Stadtansicht (dealwithit.js an): {staerke, tage, m: Merkmale englisch} oder null
var MERK_EN=['married','pious','standing for office'];
function geheimnis(z,k,nr){var L=z&&z.lup,e=L&&L.geh[k+':'+nr];if(!e)return null;var tg=tagVon(z);if(e[2]<=tg)return null;
 var m=[];for(var i=0;i<MERK_EN.length;i++)if(e[4]&(1<<i))m.push(MERK_EN[i]);return{staerke:e[0],wert:e[1],tage:e[2]-tg,m:m}}

// ── 2) Tagesrechnung. leute = [{k, p (Person aus stadtleute.js), name, rang, herrscher}] ──
function welt(z,leute,tg){var W={seed:z.wg?z.wg.seed>>>0:z.seed>>>0,tag:tg,personen:[],beziehungen:[],spieler:{gold:0},lupEinfluss:ganz(z.lup&&z.lup.einfl||{})},R=[],O=z.dwi&&z.dwi.o;
 leute.forEach(function(l){var p=l.p,id=l.k+':'+p.nr,a=O&&O[l.k]&&O[l.k].per[p.nr];
  W.personen.push({id:id,nr:p.nr,k:l.k,name:l.name||id,ort:String(l.k),alter:p.alter|0,vermoegen:p.gold|0,stand:p.stand|0,arena:p.arena|0,ruf:a?a[0]:Math.max(0,Math.min(100,20+10*(p.stand|0))),haltung:a?a[1]:((p.arena|0)-3)*10});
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
 erg.n=r.gaeste.length;erg.gold=r.gold;erg.saetze=r.saetze.slice(-1).concat(r.gaeste.filter(function(g){return g.geheimnis}).slice(0,2).map(function(g){return g.geheimnis.text}));
 L.gestern=erg;L.zaehler++;return erg}
// Leute der nächsten Orte (Weltkern). LEU = stadtleute.js mit geladenen Daten DL. Chef (Rang aus der Rolle), Leiter und Vorarbeiter, Tote nicht.
function kVon(A,zelle){if(!A||!A.orte)return -1;var M=A._hkNr;if(!M){M=new Map();var n=A.kopf?A.kopf[0]:A.orte.length;for(var k=0;k<n&&k<A.orte.length;k++){var c=A.orte[k]&0xffffff;if(!M.has(c))M.set(c,k)}A._hkNr=M}
 var r=M.get(zelle|0);return r==null?-1:r}      // wie herkunft.js kVon (gleicher Zwischenspeicher)
function leuteVon(z,LEU,DL){var w=z.wg,g=z.gla,L=[],DWM=z.dwi?DW():null;if(!w||!w.ans||!g)return L;
 (g.orte||[]).slice(0,ORTE).forEach(function(o){var k=kVon(w.ans,o[0]);if(k<0)return;var O=LEU.ortVon(w.seed>>>0,w.gen,w.ans,k,DL);if(!O)return;
  for(var nr=0;nr<Math.min(O.nf|0,JE_ORT);nr++){if(DWM&&DWM.istTot&&DWM.istTot(z,k,nr))continue;var p=LEU.person(O,nr,z.leu||null);if(!p||p.reise)continue;
   var rang=p.rolle==='chef'?(O.chef&&O.g>=5?RANG_HERRSCHER:RANG_CHEF):p.rolle==='kopf'?RANG_LEITER:0;L.push({k:k,p:p,name:LEU.name(p),rang:rang,amt:p.rolle})}});return L}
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
 if(m.preis)h+='<br><button class="knopf klein" id="lupAusbau" data-stufe="'+(m.stufe+1)+'">'+esc(t('lup.ausbau',{s:m.naechste,p:m.preis}))+'</button>';else h+='<br><span class="leise">'+esc(t('lup.oben'))+'</span>';
 return h}
function grund(m,t){if(!m)return '';var k='lup.grund.'+m.grund;var s=t(k);return s===k?t('lup.grund.sonst',{g:m.grund}):s}

var LPK={AUS:AUS,S:S,PREIS:PREIS,UMKREIS:UMKREIS,ORTE:ORTE,JE_ORT:JE_ORT,BILD:BILD,NAME:NAME,ARTEN:ARTEN,neu:neu,pruefen:pruefen,befehl:befehl,offen:offen,abdruck:abdruck,stand:stand,ausStand:ausStand,
 meld:meld,geheimnis:geheimnis,welt:welt,tagRechnen:tagRechnen,leuteVon:leuteVon,weltkern:weltkern,fest:fest,karte:karte,grund:grund,_wk:WK};
if(typeof module!=='undefined'&&module.exports)module.exports=LPK;else root.AT3LUPPARK=LPK;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
