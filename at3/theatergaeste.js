// WAS DIE DATEI TUT: Parkgäste im Theater (Schritt N12i1b, Fahrplan N12i1): Statt zur Vorstellung im Gebäude zu verschwinden (parkgaeste.js IM_HAUS), gehen die
// Gäste eines Theaters sichtbar durchs Tor über Bühnenhaus, Bühne und Orchestra, die nächste Treppe hinauf (Ehrenstufen direkt von der Orchestra) und auf ihrer Reihe
// zu ihrem Platz (theater-sitze.js, derselbe Bauplan wie die 4 Ganzbilder, je Drehung eine Lage), sitzen dort wie die Arena-Zuschauer in RollerCoaster Tycoon
// (Kartenblätter der 60 Besuchertypen aus AR2b/AR2c, Oberkörper über der Bank, Höhe der Sitzreihe), schauen zur Bühne und gehen danach denselben Weg zurück
// zum Tor; dort übernimmt parkgaeste.js wieder (Ausgangshäuschen). Edelleute (Typ % 20 ≥ 17 wie besucher.js) nehmen zuerst die Ehrenstufen, alle anderen die
// Volksreihen; Platz fest aus Seed und Gast (FNV-1a wie parkgaeste.js), belegte Plätze werden übersprungen. Wird ein Gast vom Betrieb entlassen, steht er auf und geht.
// Unter dem Dach des Bühnenhauses (bis zur Orchestra) sieht man sie nicht (sicht). Meldung (parkgaeste.js lage/meld): Zustand 11 = geht drinnen, 12 = sitzt; Feld 6 der Meldung = Höhe in Kartenpunkten über dem Boden (weltkarte.js besLage).
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): Weg je Gast einmal beim Einlass (höchstens ~20 Punkte), je Takt fest je Gast im Theater; nichts wächst mit der Welt.
// Reine Darstellung: kein Spielstand, kein Fingerabdruck, kein Gameplay (Plätze je Vorstellung bleiben parkbetrieb.js). Vorschläge (Regel 11): SITZ, Bühnenhöhe.
// Notausschalter ?n12i1b=0 (Theatergäste verschwinden wie bisher im Gebäude). Wiederverwendet: Sitzplätze aus N12i1a, Laufen und Richtung wie parkgaeste.js.
// N12i2c1: Takt je Stück über theatershow.js jetzt(); wer in der langen Show vom Betrieb entlassen wird, bleibt bis zur Pointe sitzen (nur Darstellung).
// N12i2c2: Platz → Gast je Theater (gaeste), der von theatershow.js gewählte Freiwillige (v.th.fw = Tick, ab dem er auf der Bühne steht) ist auf seinem Platz nicht mehr zu sehen.
(function(root){
'use strict';
var ST=64, WX=ST*9600, SITZ=1200, BUEHNE_Z=4, S_GEHT=11, S_SITZT=12;
var BILD=['theater-vorn','theater-vorn-i','theater-hinten','theater-hinten-i'];
var AUS=!!(root.location&&/[?&]n12i1b=0/.test(root.location.search||''));
var BEL={};      // je Attraktion (Index in z.kb.bauten): Uint8Array der belegten Plätze
var SV={}, NOW=0;      // N12i2c2: je Attraktion Platz → Gast (für den Freiwilligen der Volunteer Execution, theatershow.js wahl), NOW = Weltuhr des letzten Takts
function SITZE(){if(root.AT3SITZE_THEATER)return root.AT3SITZE_THEATER;if(typeof module!=='undefined'&&module.exports)return require('./theater-sitze.js');
 if(typeof importScripts==='function'){importScripts('theater-sitze.js'+((root.location&&root.location.search)||''));return root.AT3SITZE_THEATER}return null}
// N12i2a: Shows (theatershow.js): sitzen bis zum Auslass der Vorstellung, beim Applaus aufstehen. Ohne Shows (?n12i2=0) wie bisher SITZ
function TS(){if(root.AT3THEATERSHOW)return root.AT3THEATERSHOW;if(typeof module!=='undefined'&&module.exports)return require('./theatershow.js');return null}
function um(X){X%=WX;return X<0?X+WX:X}
function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:3):(dy>0?1:2)}
function adel(typ){return typ%20>=17}
function ist(b){return !AUS&&!!b&&b.id==='park-theatre'}
// ── BW3 (07.12.2026, BEWEGUNG_FAHRPLAN.md): Gemüt und Pausen drinnen (gang.js, reine Darstellung wie diese Datei). Pause an Wegpunkten ab ERST (Orchestra, davor unter dem Dach), auf dem Hinweg nur, wenn bis
// zum Beginn genug Zeit bleibt (Restweg, Pause, BW3_PUFFER), dann ohne Hinsetzen; auf dem Rückweg nach der Vorstellung umschauen, staunen, auch kurz verschnaufen.
// Gemüt: unterwegs froh oder ruhig (oder das Gemüt des Parkgasts v.gm, falls parkgaeste.js eins führt), knapp dran ungeduldig, danach nach dem Erlebten. Meldung:
// Richtung | Gangwort << 4 (gang.js wort, weltkarte.js liest es wie bei den Zuschauern). Notausschalter ?bw3=0 (alles wie vorher).
var BW3=!(root.location&&/[?&]bw3=0/.test(root.location.search||'')), BW3_PUFFER=40;
function GANG(){if(!BW3)return null;if(root.AT3GANG)return root.AT3GANG;      // BW7: mit ?bw3=0 (oder ?bw0=0) kein gang.js
if(typeof module!=='undefined'&&module.exports)return require('./gang.js');
 if(typeof importScripts==='function'){try{importScripts('gang.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3GANG||null}return null}
function typ60(v){return(v.typ*3+v.id%3)%60}      // wie parkgaeste.js meld
function grund(z,v){return typeof v.gm==='number'?v.gm&7:h100(z.seed>>>0,v.id,'gm')%100<35?1:0}
// true = steht (Pause). rueck: Rückweg. beginn: Ticks bis zum Beginn (−1 = läuft schon, null = unbekannt, dann ohne Eile)
function warte(z,v,t,rueck,beginn){if(t.pb>z.tick)return true;var G=GANG();if(!G)return false;var L=t.len,n=L.length,j,gm;
 if(!rueck){j=Math.max(t.j|0,ERST);while(j<n-1&&L[j]<=t.q)j++;t.j=j;if(j>=n-1||t.q+t.sp<L[j])return false;t.j=j+1}
 else{j=t.j2==null?n-2:t.j2;while(j>=ERST&&L[j]>=t.q)j--;t.j2=j;if(j<ERST||t.q-t.sp>L[j])return false;t.j2=j-1}
 gm=gemuet(z,v,t);var P=G.pauseWahl(z.seed>>>0,v.id,((v.k|0)&1023)*128+j+(rueck?64:0),gm,G.STAND_TYP[typ60(v)%20]),pz=P.pz;if(!pz)return false;
 if(!rueck){if(pz===3)pz=2;if(beginn!=null&&(beginn<0||beginn<(L[n-1]-L[j])/t.sp+P.dauer+BW3_PUFFER))return false}
 t.q=L[j];t.pz=pz;t.pb=z.tick+P.dauer;return true}
function wort(z,v,t,pz){var G=GANG();return G?G.wort(gemuet(z,v,t),pz,-1,t.ph===1?0:pz?0:t.ph===2?11:1)<<4:0}
var ERST=3;
function beginn(z,t){var S=TS();if(!S||S.aus())return null;var L=S.jetzt?S.jetzt(z,t.a):S.lauf(z.tick,t.a);return L.ph<S.EINLASS?S.EINLASS-L.ph:-1}      // N12i2c1: Länge je Stück
function gemuet(z,v,t){var h=h100(z.seed>>>0,v.id,'gb')%100;
 if(t.ph===0){var b=beginn(z,t);return b!=null&&b>=0&&b<(t.len[t.len.length-1]-t.q)/t.sp+BW3_PUFFER?3:grund(z,v)}
 if(t.ph===1)return t.rk===1?2:t.rk===2?4:1;
 if(t.raus)return 4;if(t.rk===2)return h<40?5:4;      // faules Obst geworfen, und trotzdem schlechte Laune
 if(t.rk===1)return h<70?2:1;return grund(z,v)||1}

function lageVon(b){var S=SITZE();return S?S[BILD[b.dreh&3]]:null}
// Platz wählen: Adel zuerst Ehrenstufen, sonst Volksreihen; ab einer festen Stelle der Reihe nach den ersten freien
function platz(z,v,a,L){var P=L.plaetze,n=P.length,B=BEL[a]||(BEL[a]=new Uint8Array(n)),ad=adel(v.typ)?1:0,s0=h100(z.seed>>>0,v.id,'th'+v.k)%n,i,j;
 for(var runde=0;runde<2;runde++)for(i=0;i<n;i++){j=(s0+i)%n;if(!B[j]&&(runde||P[j][6]===ad)){B[j]=1;return j}}return -1}
// Weg vom Tor zum Platz in 1/16 Feld ab der linken oberen Ecke der Fläche, je Punkt [x, y, Höhe]
function weg(L,s){var P=L.plaetze[s],R=L.reihen,Hh=L.hoehe,re=P[3],W=[[L.tor[0],L.tor[1],0],[L.haus[0],L.haus[1],0],[L.buehne[0],L.buehne[1],BUEHNE_Z],[L.orchestra[0],L.orchestra[1],0]];
 if(re>=3){var T=L.treppen[P[5]],m=L.mitte,rf=Math.hypot(T.fuss[0]-m[0],T.fuss[1]-m[1]),ro=Math.hypot(T.oben[0]-m[0],T.oben[1]-m[1]),f=Math.max(0,Math.min(1,(R[re]-rf)/Math.max(1,ro-rf)));
  W.push([T.fuss[0],T.fuss[1],Hh[2]]);var sx=T.fuss[0]+(T.oben[0]-T.fuss[0])*f,sy=T.fuss[1]+(T.oben[1]-T.fuss[1])*f;W.push([sx,sy,Hh[re]]);
  var a0=Math.atan2(sy-m[1],sx-m[0]),a1=P[2]*Math.PI/1800,da=a1-a0;da-=Math.round(da/(2*Math.PI))*2*Math.PI;var k=Math.min(12,Math.ceil(Math.abs(da)*R[re]/8));
  for(var i=1;i<k;i++){var a=a0+da*i/k;W.push([m[0]+Math.cos(a)*R[re],m[1]+Math.sin(a)*R[re],Hh[re]])}}
 W.push([P[0],P[1],P[4]]);var len=[0];for(var j=1;j<W.length;j++)len.push(len[j-1]+Math.hypot(W[j][0]-W[j-1][0],W[j][1]-W[j-1][1]));return{W:W,len:len}}
// Einlass: true = Gast geht ins Theater (sonst wie bisher im Gebäude verschwinden)
function start(z,v,b,a){if(!ist(b))return false;var L=lageVon(b);if(!L)return false;var s=platz(z,v,a,L);if(s<0)return false;var w=weg(L,s),k=z.kb;
 v.th={a:a,s:s,d:b.dreh&3,x0:um(k.x0+b.x),y0:k.y0+b.y,W:w.W,len:w.len,q:0,ph:0,bis:0,sp:16/Math.max(8,v.tp||20),dir:2,buehne:[L.buehne[0],L.buehne[1]]};(SV[a]||(SV[a]=[]))[s]=v;return true}
function frei(v){var t=v.th;if(t&&BEL[t.a])BEL[t.a][t.s]=0;if(t&&SV[t.a]&&SV[t.a][t.s]===v)SV[t.a][t.s]=null}
// N12i2c2: Gäste einer Attraktion, die schon sitzen (ph 1), sonst alle drinnen auf dem Hinweg; je Eintrag [Platz, Gast]
function gaeste(a){var L=SV[a],S=[],H=[];if(L)for(var i=0;i<L.length;i++){var v=L[i];if(!v||!v.th||v.th.a!==a||v.th.ph===2)continue;(v.th.ph===1?S:H).push([i,v])}return S.length?S:H}
// Ein Takt. raus = vom Betrieb entlassen. Gibt true zurück, wenn der Gast wieder am Tor steht (parkgaeste.js setzt ihn ans Ausgangshäuschen).
function schritt(z,v,raus){NOW=z.tick;var t=v.th;if(!t)return true;var G=t.len[t.len.length-1];
 if(t.ph===0){if(BW3&&warte(z,v,t,0,beginn(z,t)))return false;t.q+=t.sp;if(t.q>=G){t.q=G;t.ph=1;var S=TS(),e=S?S.ende(z,t.a):null;t.bis=e!=null?e+h100(z.seed>>>0,v.id,'ts')%80:z.tick+SITZ+h100(z.seed>>>0,v.id,'ts')%200}}      // N12i2a
 else if(t.ph===1){if(BW3){var R=TS(),rk=R?R.reaktion(z,t.a):0;if(rk)t.rk=rk;if(raus&&!t.rk&&!(R&&R.lang&&R.lang(z,t.a)))t.raus=1}
  var bleibt=raus&&TS()&&TS().lang&&TS().lang(z,t.a);      // N12i2c1: im langen Stück bleibt sitzen, wer vom Betrieb entlassen wird, bis zur Pointe (nur Darstellung)
  if((raus&&!bleibt)||z.tick>=t.bis)t.ph=2}
 else{if(BW3&&!raus&&warte(z,v,t,1,null))return false;t.q-=t.sp;if(t.q<=0){frei(v);v.th=null;return true}}
 if(raus&&t.ph===0){t.ph=2;t.raus=1;t.pb=0}return false}
// Lage für die Meldung: [x, y in 1/256 Feld, Zustand, Richtung, Höhe in Kartenpunkten]
function lage(z,v){var t=v.th,P=punkt(t),a=P.a,b=P.b,x=P.x,y=P.y,h=P.h,st=S_GEHT,dir;
 if(t.ph===1){var S=TS();dir=richtung(t.buehne[0]-x,t.buehne[1]-y);if(S&&S.reaktion(z,t.a)===1&&(h100(z.seed>>>0,v.id,'ap')&3))st=S_GEHT;else{st=S_SITZT;h-=4}}      // N12i2a: Applaus = aufstehen (drei von vier)else{dir=t.ph===2?richtung(a[0]-b[0],a[1]-b[1]):richtung(b[0]-a[0],b[1]-a[1])}
 if(BW3)dir|=wort(z,v,t,t.ph!==1&&t.pb>z.tick?t.pz|0:0);
 var px=Math.round((t.x0*16+x)*16),py=Math.round((t.y0*16+y)*16);if(px>=WX*256)px-=WX*256;return[px,py,st,dir,Math.max(0,Math.round(h))]}
// Im Bühnenhaus (Tor → Bühnenhaus → Bühne → Orchestra) unter dem Dach: nicht zeigen, wie in RollerCoaster Tycoon drinnen. Dazu verdeckt das Bühnenhaus (Quader aus
// tools/at3-theater.py SCAENA: quer 0,5 … 11,5, tief 6,9 … 8,85 Felder, Dach bis 106 Kartenpunkte, mit Überstand etwas größer) auf der Karte die Plätze dahinter (Lagen vorn und vorn-i):
// wessen Sichtstrahl zum Betrachter den Quader trifft, wird nicht gezeigt (wie die Arena „hinter dem Ring“).
var HAUS={a0:.2,a1:11.8,b0:6.6,b1:8.85,z:112}, HUELLE=[];      // mit Dachüberstand
function feldLokal(d,a,b){return d===0?[a,b]:d===1?[b,a]:d===2?[a,9-b]:[9-b,a]}      // Bauplan (quer a, tief b, Tor bei b = 9) → Fläche der Lage (Felder)
function kiste(d){if(HUELLE[d])return HUELLE[d];var A=feldLokal(d,HAUS.a0,HAUS.b0),B=feldLokal(d,HAUS.a1,HAUS.b1);
 return HUELLE[d]={x0:Math.min(A[0],B[0]),x1:Math.max(A[0],B[0]),y0:Math.min(A[1],B[1]),y1:Math.max(A[1],B[1])}}
// Sichtstrahl zum Betrachter (x + t, y + t, Höhe + 32 t): trifft er den Quader, ist der Punkt verdeckt
function verdeckt(d,lx,ly,h){var X=lx/16,Y=ly/16,K=kiste(d),a=Math.max(0,K.x0-X,K.y0-Y,-h/32),b=Math.min(K.x1-X,K.y1-Y,(HAUS.z-h)/32);return a<=b}
function punkt(t){var W=t.W,len=t.len,i=1;while(i<len.length-1&&len[i]<t.q)i++;var a=W[i-1],b=W[i],f=len[i]>len[i-1]?(t.q-len[i-1])/(len[i]-len[i-1]):1;f=Math.max(0,Math.min(1,f));
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,h:a[2]+(b[2]-a[2])*f,a:a,b:b}}
function sicht(v){var t=v.th;if(!t||(t.ph!==1&&t.q<t.len[3]))return false;if(t.fw!=null&&NOW>=t.fw)return false;      // N12i2c2: der Freiwillige ist auf der Bühne (theaterbuehne.js zeigt ihn), bis er das Theater verlässt
var p=punkt(t);return !verdeckt(t.d,p.x,p.y,t.ph===1?p.h-4:p.h)}
function zaehlen(){var c={belegt:0};for(var a in BEL)for(var i=0;i<BEL[a].length;i++)c.belegt+=BEL[a][i];return c}
var TG={sicht:sicht,verdeckt:verdeckt,S_GEHT:S_GEHT,S_SITZT:S_SITZT,SITZ:SITZ,BILD:BILD,ist:ist,start:start,schritt:schritt,lage:lage,frei:frei,weg:weg,zaehlen:zaehlen,gemuet:gemuet,gaeste:gaeste,uhr:function(t){NOW=t},neu:function(){BEL={};SV={}},an:function(x){AUS=!x},bw3An:function(x){if(x!=null)BW3=!!x;return BW3}};
if(typeof module!=='undefined'&&module.exports)module.exports=TG;else root.AT3THEATERGAESTE=TG;
})(typeof self!=='undefined'?self:this);
