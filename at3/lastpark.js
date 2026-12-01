// WAS DIE DATEI TUT: Probewelt für den Besucher-Lasttest mit Originalgrafik (Schritt N12e0a, Rückmeldung Thomas 30.11.2026: „der Lasttest hat nicht die
// Originalgrafik“). Setzt denselben Riesenpark wie der Pixeltest (K × K Grand-Circuit-Parks aus masterplan.js, Lage und Straßen aus besucherlast.js gelaende)
// in die echte Spielwelt: Wege fertig in die Wegschicht von bau.js (Ring = Steinstraße Hauptrundweg, Stichwege = Kiesweg Nebenweg, Schleifen = Queue Path,
// Dienstwege, Straßen zwischen den Parks), Gebäude als Anlagefelder (bau.js anlageSchreiben) und als Liste fester Bilder für die Karte (Bildtafel
// daten/lastpark.json: übernommene Ganzbilder, Buden als Marktstand mit Theke zum Weg, Ein- und Ausgangshäuschen, Arena in der Ringmitte). Dadurch zeichnet die
// echte Kartenansicht (weltkarte.js, Bodenbild, Bildkern, Zoomstufen) den Park wie jeden gebauten Park. Platz: die nächste flache, offene Erdzelle
// (1024 × 1024 Felder, ohne Ort, Straße, Fluss) vom Kartenort aus, sonst der Kartenort selbst.
// Nur Test: läuft nur im Spiel mit ?nosave&lasttest=K (kein Spielstand, nichts wird gespeichert), kein Gold, keine Baustelle, kein Gameplay. Die Besucher als
// echte Figuren kommen mit N12e0b (Antwort enthält dafür das Lauffeld lauf, gleiche Lage wie x0/y0; lastbesucher.js), Messen und Grenzen mit N12e0c. Notausschalter ?n12e0=0 (Weltkern antwortet „aus“, das Spiel startet normal).
// Kerne: nur Weltkern (einmal je Anfrage, Masterplan zwischengespeichert), Karte und Bildkern zeichnen nur, was gebaut ist (Regel 13). Kosten wachsen mit der
// Parkgröße, nie mit der Welt (Regel 14).
// Wiederverwendet: Masterplan Stufe 4 (N12d2a), Riesenpark-Lage des Pixeltests (besucherlast.js), Anlagefelder und Wegschicht (bau.js AR1b/G6a, N12c2b2 Klassen),
// feste Bilder der Karte (weltkarte.js festSetzen, AR1c1/AR4), Erdraster (weltgen.js ansicht).
(function(root){
'use strict';
var ZF=1024, GW=600, GH=300, WX=64*9600, WY=64*4800, Z_FERTIG=3;
var AUS=!!(root.location&&/[?&]n12e0=0/.test(root.location.search||''));
function um(X){X%=WX;return X<0?X+WX:X}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}

// ── Platz: nächste offene Erdzelle (Biom aus der Tafel, kein Ort, keine Straße, kein Fluss, Nachbarn an Land und ohne Ort), Suche im Quadrat ringsum ──
function platz(A,x,y,T){var cx=Math.floor(um(x)/ZF),cy=Math.max(0,Math.min(GH-1,Math.floor(y/ZF))),land={},R=T.suche||48;(T.land||[]).forEach(function(b){land[b]=1});
 function i(X,Y){return Y*GW+((X%GW)+GW)%GW}
 function gut(X,Y){if(Y<2||Y>=GH-2)return false;var k=i(X,Y);if(!land[A.bio[k]]||(A.flu&&A.flu[k]>1)||(A.ort&&(A.ort[k]&15))||(A.weg&&(A.weg[k]&15)))return false;
  for(var s=0;s<4;s++){var n=i(X+[1,0,-1,0][s],Y+[0,1,0,-1][s]);if(A.bio[n]<2||A.bio[n]===12||(A.ort&&(A.ort[n]&15)))return false;if(Math.abs(A.E[n]-A.E[k])>120)return false}return true}
 for(var r=0;r<=R;r++)for(var v=-r;v<=r;v++)for(var u=-r;u<=r;u++){if(Math.max(Math.abs(u),Math.abs(v))!==r)continue;if(gut(cx+u,cy+v))return{x:um((cx+u)*ZF+(ZF>>1)),y:(cy+v)*ZF+(ZF>>1),zelle:true}}
 return{x:um(x),y:y,zelle:false}}

// ── Park in die Welt schreiben. G = besucherlast.js gelaende(), T = daten/lastpark.json, W = daten/wegklassen.json, B = bau.js ──
function wegByte(W,kl,B){var k=W&&W.klassen&&W.klassen[kl],a=k?k.standard:2;if(a===5)return 5|(Z_FERTIG<<4);return a|(Z_FERTIG<<4)|((B.KLASSE[kl]||0)<<6)}
function bild(T,id,dreh){var e=T.bilder[id]||T.unbekannt;if(e.dreh)return{art:e.dreh[dreh&3],ersatz:!!e.ersatz};if(e.stand)return{art:'marktstand-'+e.stand+'-2x2-'+T.richtung[dreh&3],ersatz:!!e.ersatz};return{art:e.bild,ersatz:!!e.ersatz}}      // N12i1: „dreh“ = eigenes Bild je Drehung (Theater)
function setzen(z,G,mx,my,T,W,B){var t0=Date.now?Date.now():0,w=G.w,h=G.h,x0=um(mx-(w>>1)),y0=Math.max(1,Math.min(WY-h-2,my-(h>>1))),i,x,y;
 var V={1:wegByte(W,'hauptrundweg',B),2:wegByte(W,'nebenweg',B),3:5|(Z_FERTIG<<4),4:wegByte(W,'dienstweg',B),5:4|(Z_FERTIG<<4),6:wegByte(W,'hauptrundweg',B)};
 var belegt=new Uint8Array(w*h),fest=[],ersatz={},nr=0x4000000,zahl={wege:0,bauten:0,haeuschen:0,mitte:0,parks:G.K*G.K};
 function feld(r,art,raum){var L=[];for(var yy=r.y;yy<r.y+r.h;yy++)for(var xx=r.x;xx<r.x+r.w;xx++){if(xx<0||yy<0||xx>=w||yy>=h)continue;belegt[yy*w+xx]=1;L.push(um(x0+xx),y0+yy)}
  B.anlageSchreiben(z,L,art,raum)}
 // Gebäude zuerst (Anlagefelder sperren), dann Häuschen, dann Wege um sie herum
 G.bauten.forEach(function(g){var b=bild(T,g.id,g.dreh);feld(g,B.A_ANLAGE,(B.RAUM_ANL|nr++)>>>0);zahl.bauten++;if(b.ersatz)ersatz[g.id]=b.art;
  fest.push({art:b.art,x:um(x0+g.x+(g.w>>1)),y:y0+g.y+(g.h>>1),anl:1,info:{lp:1,id:g.id,ersatz:b.ersatz}});
  if(g.haus)['ein','aus'].forEach(function(k){var p=g.haus[k];if(p[0]<0||p[1]<0||p[0]>=w||p[1]>=h||belegt[p[1]*w+p[0]])return;feld({x:p[0],y:p[1],w:1,h:1},B.A_HAUS,(B.RAUM_ANL|nr++)>>>0);zahl.haeuschen++;
   fest.push({art:T.haeuschen[k],x:um(x0+p[0]),y:y0+p[1],r:g.dreh&1,info:{lp:1,id:g.id,haus:k}})})});
 // Arena in der Ringmitte, wenn dort alles frei ist (keine Querspange, kein Gebäude)
 if(T.mitte)(G.ringe||[]).forEach(function(r){var M=T.mitte,ax=r.x+((r.w-M.w)>>1),ay=r.y+((r.h-M.h)>>1);if(ax<=r.x||ay<=r.y||ax+M.w>=r.x+r.w||ay+M.h>=r.y+r.h)return;
  for(var yy=ay;yy<ay+M.h;yy++)for(var xx=ax;xx<ax+M.w;xx++)if(belegt[yy*w+xx]||G.art[yy*w+xx])return;
  feld({x:ax,y:ay,w:M.w,h:M.h},B.A_ANLAGE,(B.RAUM_ANL|nr++)>>>0);zahl.mitte++;fest.push({art:M.bild,x:um(x0+ax+(M.w>>1)),y:y0+ay+(M.h>>1),anl:1,info:{lp:1,id:'arena'}})});
 var L=[];for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;var a=G.art[i];if(!a||a===7||belegt[i])continue;L.push(um(x0+x),y0+y,V[a])}
 zahl.wege=B.probeWege(z,L);
 return{x0:x0,y0:y0,w:w,h:h,lauf:G.lauf,fest:fest,ersatz:ersatz,zahl:zahl,ms:(Date.now?Date.now():0)-t0}}

// ── Anfrage im Weltkern: {art:'lastpark',id,K,x,y}. Lädt alles erst jetzt, rechnet den Masterplan einmal und antwortet {art:'lastpark',id,erg|aus|fehler}. ──
var daten=null, vorschlag=null;
function anfrage(z,d,haken){function antwort(m){m.art='lastpark';m.id=d.id;self.postMessage(m)}
 if(AUS){antwort({aus:true});return}
 if(!G(d.K,1,8)||!G(d.x,0,WX-1)||!G(d.y,0,WY-1)){antwort({fehler:'invalid'});return}
 if(!z||!z.wg||!z.wg.ans){antwort({fehler:'no_world'});return}
 var q=self.location.search;haken.bauLaden();
 ['gebaeuderegeln.js','pfadsinn.js','parkgrundriss.js','masterplan.js','besucherlast.js'].forEach(function(f,n){var g=['AT3REGELN','AT3PFAD','AT3PARK','AT3MASTER','AT3LAST'][n];if(!self[g])importScripts(f+q)});
 function j(u){return fetch(u).then(function(r){return r.json()})}
 (daten?Promise.resolve(daten):Promise.all(['parkgrundriss','gebaeuderegeln','gebaeude','wegklassen','masterplan','lastpark'].map(function(n){return j('daten/'+n+'.json')}))
   .then(function(x){daten={P:x[0],R:x[1],KAT:x[2].gebaeude,W:x[3],M:x[4],T:x[5]};return daten}))
  .then(function(C){var t=performance.now();
   if(!vorschlag){var MP=self.AT3MASTER,e=MP.rechnen(MP.muster('weit'),{P:C.P,R:C.R,KAT:C.KAT,W:C.W,M:C.M});vorschlag=e&&e.stufen&&e.stufen[3]&&e.stufen[3].vorschlag;if(!vorschlag){antwort({fehler:'no_plan'});return}}
   var tp=performance.now(),Gl=self.AT3LAST.gelaende(vorschlag,d.K,self.AT3PARK),p=platz(z.wg.ans,d.x,d.y,C.T),erg=setzen(z,Gl,p.x,p.y,C.T,C.W,self.AT3BAU);
   erg.zelle=p.zelle;erg.K=d.K;erg.mx=p.x;erg.my=p.y;erg.planMs=tp-t;erg.ms=performance.now()-tp;
   if(haken.nachBau)haken.nachBau();antwort({erg:erg})})
  .catch(function(x){antwort({fehler:String(x&&x.message||x)})})}

var LP={platz:platz,setzen:setzen,bild:bild,wegByte:wegByte,anfrage:anfrage};
if(typeof module!=='undefined'&&module.exports)module.exports=LP;else root.AT3LASTPARK=LP;
})(typeof self!=='undefined'?self:this);
