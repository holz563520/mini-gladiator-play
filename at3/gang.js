// WAS DIE DATEI TUT: Gangbaukasten (AT3 Schritt BW0, BEWEGUNG_FAHRPLAN.md): wie eine Figur geht, schaut und pausiert. Reine Rechnung, läuft auf jedem Kern (self.AT3GANG).
// · gangWahl, haltung, pauseWahl: nur ganze Zahlen, gleich auf jedem Gerät (für Weltkern-Dateien, BW2–BW5).
// · lage(e,id,t,geht): Darstellung im Hauptkern (weltkarte.js besucherMalen, personenMalen, verkehrMalen). Spur im Weg: jede Person hat ihren festen Platz im Feld (kein Sprung
//   an Ecken, weil der Versatz nicht an der Laufrichtung hängt). Schlingern: sanfte Welle aus Kennung und Weglänge. Weiche Kurven: die gezeigte Lage läuft dem Weg um höchstens
//   ECKE Felder nach, dadurch rundet sie Ecken ab. Spur + Schlingern + Ecke bleiben zusammen unter 0,5 Feld: niemand verlässt sein Wegfeld.
//   Gemerkt wird nur die zuletzt gezeigte Lage (feste Zahlenfelder, SLOTS Plätze, reine Darstellung: kein Spielstand, kein Fingerabdruck). Keine Objekte je Bild: das Ergebnis
//   ist immer dasselbe Objekt und gilt nur bis zum nächsten Aufruf.
// · wort/lies: Gemüt, Pause, Gangart und Tätigkeit in einer Zahl, so kommen sie in die Meldungen des Weltkerns (wohin, steht im Fahrplan unter „Schnittstelle“).
// Kosten (Regel 5 des Fahrplans): fest je gezeichneter Figur, weit unter 0,005 ms. Zahlen sind Vorschläge (Regel 11). Notausschalter ?bw0=0 (weltkarte.js lädt die Datei dann nicht).
(function(root){
'use strict';
// ── Gangarten: tempo % (echt nur für Gäste und Reisende, ab BW2), takt ms je Gehbild, wipp Bildpunkte hoch, schl Bildpunkte seitlich, welle Felder (Schlingern), blick % der Zeit zur Seite ──
var GANG=[
 {id:'gehen',      de:'gehen',      tempo:100,takt:110,wipp:0,schl:0, welle:.03,blick:6},
 {id:'schlendern', de:'schlendern', tempo:75, takt:140,wipp:0,schl:.5,welle:.08,blick:14},
 {id:'eilen',      de:'eilen',      tempo:135,takt:80, wipp:1,schl:0, welle:.02,blick:3},
 {id:'trotten',    de:'trotten',    tempo:70, takt:155,wipp:0,schl:.5,welle:.04,blick:2},
 {id:'stolzieren', de:'stolzieren', tempo:80, takt:145,wipp:1,schl:0, welle:.02,blick:8},
 {id:'schlurfen',  de:'schlurfen',  tempo:70, takt:160,wipp:0,schl:.6,welle:.06,blick:10},
 {id:'stapfen',    de:'stapfen',    tempo:115,takt:95, wipp:1,schl:.8,welle:.02,blick:1},
 {id:'humpeln',    de:'humpeln',    tempo:60, takt:150,wipp:2,schl:.8,welle:.03,blick:3},
 {id:'torkeln',    de:'torkeln',    tempo:65, takt:145,wipp:0,schl:1.5,welle:.13,blick:8},
 {id:'marschieren',de:'marschieren',tempo:100,takt:110,wipp:1,schl:0, welle:0,  blick:0},
 {id:'huepfen',    de:'hüpfen',     tempo:110,takt:100,wipp:3,schl:0, welle:.04,blick:10}];
var GEHEN=0,SCHLENDERN=1,EILEN=2,TROTTEN=3,STOLZIEREN=4,SCHLURFEN=5,STAPFEN=6,HUMPELN=7,TORKELN=8,MARSCHIEREN=9,HUEPFEN=10;
var GEMUET=['ruhig','froh','begeistert','ungeduldig','grantig','wuetend','muede','berauscht'];
var LAUNE={content:0,delighted:1,thrilled:2,impatient:3,grumbling:4,furious:5};      // Laune aus crowdledger.js → Gemüt
var PAUSE=['keine','stehen','umschauen','ausruhen','staunen','warten'];
var HALTUNG=['normal','aufrecht','gebeugt','trottelig'];
var TAT=['stehen','gehen','schlendern','umschauen','staunen','ausruhen','anstehen','essen','trinken','arbeiten','tragen','heimgehen','verirrt','flieht','marschiert','reist'];
var STAND_TYP=[0,0,0,0,0,1,1,1,2,2,3,3,3,4,4,5,5,6,6,6];      // wie figurbild.js STAND (Typ % 20 → Stand 0–6: Bauer, Bauerntölpel, Tagelöhner, Handwerker, Händler, Bürger, Edelmann)
var SPUR=.24, ECKE=.3, TAU=160, SLOTS=8192, PI2=Math.PI*2;

// Streuzahl 0 … 2^32−1 aus ganzen Zahlen, gleich auf jedem Gerät
function streu(a,b,c){var h=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B);h^=h>>>15;h=Math.imul(h^(b|0),0xC2B2AE35);h^=h>>>13;h=Math.imul(h^(c|0),0x27D4EB2F);h^=h>>>16;h=Math.imul(h,0x165667B1);return(h^(h>>>15))>>>0}

// ── Wahl der Gangart. stand 0–6 (wie oben), talent 1.0-Skala (fehlt = unbekannt), alter Jahre, hp 0–100, gm Gemüt 0–7, rolle '' | 'soldat' | 'bote' | 'pilger' | 'adel', rausch true/1 ──
function gangZahl(stand,talent,alter,hp,gm,rolle,rausch){
 if(rolle==='soldat')return hp<35?HUMPELN:MARSCHIEREN;
 if(hp<35)return HUMPELN;if(rausch||gm===7)return TORKELN;
 if(gm===5)return STAPFEN;if(gm===6)return TROTTEN;
 if(rolle==='bote'||gm===3)return alter>=62?GEHEN:EILEN;
 if(gm===2)return alter>=45||stand===6?STOLZIEREN:HUEPFEN;
 if(rolle==='adel'||stand===6)return STOLZIEREN;
 if(alter>=62)return TROTTEN;if(rolle==='pilger')return SCHLENDERN;
 if(gm===4)return stand<=2?SCHLURFEN:STAPFEN;
 if(stand===1)return talent>=70?SCHLENDERN:SCHLURFEN;
 if((stand===0||stand===2)&&talent<52)return SCHLURFEN;      // der kluge Bauer geht wie ein Mensch, zum Ärger aller Edelleute
 return gm===1?SCHLENDERN:GEHEN}
function zahl(v,ersatz){return typeof v==='number'&&v===v?v:ersatz}
function gangWahl(o){o=o||{};return gangZahl(zahl(o.stand,3),zahl(o.talent,60),zahl(o.alter,30),zahl(o.hp,100),o.gm|0,o.rolle||'',!!o.rausch)}
// Haltung fürs Figurenblatt (BW1, GS2). wuchs cm, sehr große Alte krümmen sich früher
function haltung(o){o=o||{};var s=zahl(o.stand,3),t=zahl(o.talent,60),a=zahl(o.alter,30),w=zahl(o.wuchs,175);
 if(a>=(w>=188?58:62)&&s!==6)return 2;if(a>=70)return 2;
 if(s===6)return t<58?3:1;if(t>=85)return 1;
 if(s===1)return t>=70?0:3;if(s===0||s===2)return t<56?3:0;
 return t<45?3:0}      // Schwellen passend zu den Talenten aus GS1 (Mittel 48 unten bis 76 oben, Streuung rund 10)

// ── Pausen: Wahrscheinlichkeit in % je Wegabschnitt und Anteile stehen/umschauen/ausruhen/staunen (zusammen 100), Dauer in Ticks (20 = 1 s) ──
var P_CHANCE=[14,20,24,4,10,3,30,22], P_TEIL=[[30,45,10,15],[20,45,5,30],[10,35,0,55],[40,60,0,0],[50,35,10,5],[70,30,0,0],[25,10,60,5],[35,35,25,5]], P_VON=[0,30,40,120,50], P_BIS=[0,80,110,280,140];
function pauseWahl(seed,id,abschnitt,gm,stand){gm&=7;stand=zahl(stand,3);var h=streu(seed,id,abschnitt),c=P_CHANCE[gm]+(stand===1?6:stand===6?-4:0);
 if(h%100>=c)return{pz:0,dauer:0};var T=P_TEIL[gm],fein=stand===6&&gm!==6,r=((h>>>8)&0xffff)%(fein?100-T[2]:100),p;      // Edelleute setzen sich nicht in den Dreck, außer sie können nicht mehr
 if(r<T[0])p=1;else if(r<T[0]+T[1])p=2;else if(!fein&&r<T[0]+T[1]+T[2])p=3;else p=4;
 return{pz:p,dauer:P_VON[p]+streu(h,id,p)%(P_BIS[p]-P_VON[p]+1)}}

// ── Gangwort: Bits 0–2 Gemüt, 3–5 Pause, 6–9 Gangart + 1 (0 = die Karte wählt), 10–13 Tätigkeit (0 = die Karte wählt) ──
function wort(gm,pz,ga,tat){return(gm&7)|((pz&7)<<3)|((ga==null||ga<0?0:(ga+1)&15)<<6)|((tat&15)<<10)}
function lies(e,w){e.gm=w&7;e.pz=(w>>3)&7;e.ga=((w>>6)&15)-1;e.tat=(w>>10)&15;return e}

// ── Darstellung ──
var S_ID=null,S_T,S_X,S_Y,S_PX,S_PY;
function felder(){S_ID=new Float64Array(SLOTS).fill(-1);S_T=new Float64Array(SLOTS);S_X=new Float64Array(SLOTS);S_Y=new Float64Array(SLOTS);S_PX=new Float64Array(SLOTS);S_PY=new Float64Array(SLOTS)}
// Gangart einer Figur ohne Angabe des Weltkerns: Gäste nach dem Stand ihres Figurentyps (Talent aus der Kennung, bis GS1 ein echtes liefert), alle anderen gehen normal
function gangVon(e,id){if(e.ga>=0&&e.ga<GANG.length)return e.ga;var gm=e.gm|0;if(e.typ==null)return gm?gangZahl(3,60,30,100,gm,'',false):GEHEN;
 var h=streu(id,77,0),s=STAND_TYP[e.typ%20],g=gangZahl(s,h%100,30,100,gm,'',false);return g===GEHEN&&!gm&&(h>>>10)%100<45?SCHLENDERN:g}
var R={ox:0,oy:0,takt:0,bob:0,blick:0,spalte:'gehen',tat:0,schl:0,gleitet:false,ga:0}, kDt=-1, kV=1;
// e: Figur (x, y Lage in Feldern; dazu, wenn bekannt: gm, pz, ga, tat, typ, st, eng = ohne Spur, z. B. auf der Treppe der Arena) · id: Kennung · t: Zeit in ms · geht: bewegt sich
// Ergebnis (immer dasselbe Objekt): ox, oy Versatz in Feldern · spalte Posenspalte, takt Bild darin · bob Bildpunkte hoch, schl Bildpunkte zur Seite (bei 1×) · blick −1/0/1 ·
// tat Tätigkeitscode · gleitet: noch in Bewegung, also weiter zeichnen · ga Gangart
function lage(e,id,t,geht){if(!S_ID)felder();var x=e.x,y=e.y,pz=e.pz|0,ga=gangVon(e,id),G=GANG[ga],h=streu(id,11,3),s=(id^(id>>>18))&(SLOTS-1),f=SPUR,zx=0,zy=0;
 if(!e.eng){if(ga===MARSCHIEREN)f=SPUR*.5;else if(e.st===2&&(pz===0||pz===5))f=SPUR*.5;      // in der Schlange enger
  zx=((h&255)/127.5-1)*f;zy=(((h>>>8)&255)/127.5-1)*f;
  if(G.welle){zx+=G.welle*Math.sin(y*1.7+((h>>>16)&255)*PI2/256);zy+=G.welle*Math.sin(x*1.7+(h>>>24)*PI2/256)}}
 var tx=x+zx,ty=y+zy,X=tx,Y=ty,gl=false;
 if(S_ID[s]===id){var dt=t-S_T[s];if(dt<0)dt=0;if(dt!==kDt){kDt=dt;kV=1-Math.exp(-dt/TAU)}
  var ax=S_X[s],ay=S_Y[s];
  if(dt<600){if(e.eng){ax+=x-S_PX[s];ay+=y-S_PY[s]}      // ohne Spur: nur den alten Versatz abbauen, dem Weg genau folgen
   var dx=tx-ax,dy=ty-ay,d2=dx*dx+dy*dy;
   if(d2<4&&(geht||d2>4e-4)){dx*=1-kV;dy*=1-kV;d2=dx*dx+dy*dy;if(d2>ECKE*ECKE){var q=ECKE/Math.sqrt(d2);dx*=q;dy*=q}X=tx-dx;Y=ty-dy;gl=d2>4e-4}}}
 S_ID[s]=id;S_T[s]=t;S_X[s]=X;S_Y[s]=Y;S_PX[s]=x;S_PY[s]=y;
 R.ox=X-x;R.oy=Y-y;R.ga=ga;R.bob=0;R.schl=0;R.blick=0;R.gleitet=gl;
 if(geht||gl){var gleich=ga===MARSCHIEREN,ms=gleich?G.takt:G.takt*(.94+((h>>>4)&15)*.008),b=(Math.floor(t/ms)+(gleich?0:id))&7;
  R.spalte='gehen';R.takt=b;if(G.wipp)R.bob=ga===HUMPELN?(b<3?0:G.wipp):ga===HUEPFEN?((b&3)===1||(b&3)===2?G.wipp:0):((b&3)<2?G.wipp:0);
  if(G.schl)R.schl=b<4?G.schl:-G.schl;
  R.tat=e.tat||(ga===MARSCHIEREN?14:ga===SCHLENDERN?2:1)}
 else if(pz===2){R.spalte='umschauen';R.takt=Math.floor((t+(h&1023))/900)&1;R.blick=R.takt?1:-1;R.tat=e.tat||3;return R}
 else{R.spalte=pz===3?'ausruhen':'stehen';R.takt=0;R.tat=e.tat||(pz===3?5:pz===4?4:pz===5?6:0)}
 if(G.blick&&pz!==3){var w=streu(id,Math.floor((t+(h&2047))/900),5);if(w%100<G.blick){R.blick=w&256?1:-1;if(R.spalte==='stehen'&&pz!==4){R.spalte='umschauen';R.takt=R.blick>0?1:0}}}
 return R}
function tat(code){return 'tat.'+(TAT[code|0]||TAT[0])}
function vergessen(){S_ID=null;kDt=-1}

var A={GANG:GANG,GEMUET:GEMUET,LAUNE:LAUNE,PAUSE:PAUSE,HALTUNG:HALTUNG,TAT:TAT,STAND_TYP:STAND_TYP,SPUR:SPUR,ECKE:ECKE,
 gangWahl:gangWahl,haltung:haltung,pauseWahl:pauseWahl,lage:lage,tat:tat,wort:wort,lies:lies,streu:streu,vergessen:vergessen};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else{if(root.document)felder();root.AT3GANG=A}      // Hauptkern: Zahlenfelder schon beim Laden, nicht im ersten Bild
})(typeof self!=='undefined'?self:this);
