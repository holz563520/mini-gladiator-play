// WAS DIE DATEI TUT: Kleinzeug am gebauten Weg von Arena Theory 3.0 (Schritt N12c2b1): Bank, Abfallgrube, Wegweiser und Schild mit Wartezeit nach
// daten/wegklassen.json (kleinzeug) einmal ins Bodenbild gebacken, aus vorgezeichneten Bildern der Kartei (weg-bench, weg-refuse-pit, weg-park-signpost,
// weg-queue-sign, dazu seltene Varianten -a). Kein eigenes Objekt in der Welt, keine zweite Wahrheit: wo was steht, folgt allein aus der Wegschicht von bau.js.
// Regeln (Vorschläge, Regel 11): nur fertige, gebaute Besucherwege (kein ausgetretener Pfad, kein Dienstweg). Wegklasse aus den Bits 6–7 der Wegschicht
// (kommt mit N12c2b2), bis dahin aus dem Belag: Queue Path = Warteschleife, Pflaster/Steinstraße = Hauptrundweg, sonst Nebenweg.
//  · Bank: Haupt- und Nebenweg, jedes 6. Feld längs des Wegs ((X+Y) mod 6), an einer freien Wegkante (Gras, kein Gebäude).
//  · Abfallgrube: nur Hauptrundweg, jedes 8. Feld, geht der Bank vor.
//  · Wegweiser: am Abzweig, auf dem ersten Feld des Nebenwegs am Hauptrundweg und an T-Kreuzungen schmaler Wege.
//  · Schild mit Wartezeit: auf dem Feld der Warteschleife, das an ein Häuschen stößt (dort beginnt sie, Regel 20).
// Je Kartenstück einmal ausgerechnet und am Puffer gemerkt (neuer Puffer = neue Rechnung), je Bild nur Kopieren der Bilder in 1× und ½.
// Kerne: läuft im Bildkern (Hintergrundkern) über baubild.js sammeln, nie auf dem Hauptkern (Regel 13). Kosten je Bild nur für die Felder im Bild,
// unabhängig von Ort und Weltgröße (Regel 14). Notausschalter ?n12c2b=0 (kein Kleinzeug, Bodenbild wie vorher).
// Wiederverwendet: Verkleinern und Spiegeln aus baubild.js, Reihenfolge und Malen der Bauteile (baubild.sammeln, bodenbild.bild), Wegschicht aus bau.js.
(function(root){
'use strict';
var AN=!(typeof self!=='undefined'&&self.location&&/[?&]n12c2b=0/.test(self.location.search||''));
var ST=64,F=ST*ST,GW=F*8,A_HAUS=7;
var ARTEN=['weg-bench','weg-bench-a','weg-refuse-pit','weg-refuse-pit-a','weg-park-signpost','weg-queue-sign'];
var BANK=0,GRUBE=2,WEISER=4,SCHILD=5;
// Nach daten/wegklassen.json „kleinzeug“ (Klassen als Nummern wie dort: 1 Hauptrundweg, 2 Nebenweg, 3 Warteschleife, 4 Dienstweg); Test at3-n12c2b prüft die Gleichheit.
var KLEIN={bank:{klassen:[1,2],abstand:6},abfallgrube:{klassen:[1],abstand:8},wegweiser:{klassen:[1]},wartezeitschild:{klassen:[3]}};
var VAR_BANK=4,VAR_GRUBE=3,RAND=.3;      // jede 4. Bank bzw. 3. Grube die Variante -a; Abstand Bildmitte → Feldmitte zur freien Kante (Anteil der Feldbreite)
var DX=[1,0,-1,0],DY=[0,1,0,-1];         // Seite 0 +x, 1 +y, 2 −x, 3 −y
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function BBm(){if(root.AT3BAUBILD)return root.AT3BAUBILD;try{if(typeof module!=='undefined'&&module.exports)return require('./baubild.js')}catch(e){}return null}

// Wegklasse eines Wegbytes (0 = kein Weg). Bits 6–7: 0 aus dem Belag, 1 Hauptrundweg, 2 Nebenweg, 3 Dienstweg.
function klasse(w){var a=w&7;if(!a)return 0;if(a===5)return 3;var b=(w>>6)&3;if(b)return b===3?4:b;return a>=3?1:2}

// Plätze eines Kartenstücks: [q, Bild, Seite, …]. a = gepackter Puffer (bau.js stueck), hole(cx,cy) für die Nachbarn hinter dem Rand.
var CACHE=typeof WeakMap!=='undefined'?new WeakMap():null;
function plaetze(a,cx,cy,hole){if(CACHE){var c=CACHE.get(a);if(c)return c}
 var L=[],nach={};
 function stk(dx,dy){var k=dx+','+dy;if(!(k in nach))nach[k]=hole?hole(cx+dx,cy+dy):null;return nach[k]}
 function at(x,y,o){var p=a,dx=x<0?-1:x>63?1:0,dy=y<0?-1:y>63?1:0;if(dx||dy){p=stk(dx,dy);if(!p)return 0}return p[o+(((y&63)<<6)|(x&63))]}
 function weg(x,y){return at(x,y,GW)}
 function fertig(w){return(w&7)&&((w>>4)&3)===3&&!(w&8)}
 for(var q=0;q<F;q++){var w=a[GW+q];if(!fertig(w))continue;var kl=klasse(w);if(kl===4||!kl)continue;
  var x=q&63,y=q>>6,X=cx*64+x,Y=cy*64+y,frei=[],nw=0,haus=0,neben1=0,s;
  for(s=0;s<4;s++){var wx=x+DX[s],wy=y+DY[s],nwv=weg(wx,wy),art=at(wx,wy,0);
   if(nwv&7){nw++;if(kl===2&&klasse(nwv)===1&&fertig(nwv))neben1=1}else if(!art)frei.push(s);if(art===A_HAUS)haus=1}
  if(!frei.length)continue;
  var h=mix(Math.imul(X,73856093)^Math.imul(Y,19349663)),seite=frei[h%frei.length],bild=-1;
  if(kl===3){if(haus)bild=SCHILD}
  else{var breit=0;for(var b=0;b<4&&!breit;b++){var ox=b&1?0:-1,oy=b&2?0:-1;breit=(weg(x+ox,y+oy)&7)&&(weg(x+ox+1,y+oy)&7)&&(weg(x+ox,y+oy+1)&7)&&(weg(x+ox+1,y+oy+1)&7)?1:0}
   if(neben1||(!breit&&nw>=3))bild=WEISER;
   else if(kl===1&&(X+Y+3)%KLEIN.abfallgrube.abstand===0)bild=GRUBE+(h%VAR_GRUBE===0?1:0);
   else if((X+Y)%KLEIN.bank.abstand===0)bild=BANK+((h>>>8)%VAR_BANK===0?1:0)}
  if(bild>=0)L.push(q,bild,seite)}
 var r=new Int32Array(L);if(CACHE)CACHE.set(a,r);return r}

// Bilder vorbereiten: liste in der Reihenfolge ARTEN (null = fehlt, dann ein kleines graues Ersatzbild). Je Bild L[lod] (wie gezeichnet, freie Kante ±y)
// und M[lod] (gespiegelt, freie Kante ±x).
function ersatz(grau,rand){var w=8,h=10,px=new Uint8Array(w*h).fill(grau);for(var x=0;x<w;x++){px[x]=rand;px[(h-1)*w+x]=rand}return{w:w,h:h,ax:4,ay:9,px:px}}
function vorbereiten(liste,grau,rand){var BB=BBm();if(!BB)return null;
 return ARTEN.map(function(id,i){var s=liste&&liste[i],ers=!s;if(ers)s=ersatz(grau,rand);var L=[],M=[];
  for(var lod=0;lod<2;lod++){var k=BB.klein(s,1<<lod);L.push(k);M.push(BB.spiegel(k))}return{id:id,ersatz:ers,L:L,M:M}})}

// Einträge für ein Bodenbild (wie baubild.sammeln: tief, i, o, sp, x, y, m). a = Puffer des Kartenstücks, B = vorbereitete Bilder. Gibt die Zahl.
function sammeln(a,hole,B,x0,y0,n,lod,ECK,aus){if(!AN||!B||!a||lod>1)return 0;
 var P=plaetze(a,x0>>6,y0>>6,hole),m=n+1,hw=32>>lod,hh=16>>lod,st=8>>lod,bx=x0&63,by=y0&63,z=0;
 for(var k=0;k<P.length;k+=3){var q=P[k],i=(q&63)-bx,j=(q>>6)-by;if(i<0||j<0||i>=n||j>=n)continue;
  var t=B[P[k+1]],s=P[k+2],u=.5+RAND*DX[s],v=.5+RAND*DY[s],e=j*m+i;
  var hg=ECK[e]*(1-u)*(1-v)+ECK[e+1]*u*(1-v)+ECK[e+m]*(1-u)*v+ECK[e+m+1]*u*v;
  aus.push({tief:i+j+(s<2?.3:-.3),i:i,o:1,sp:(s&1?t.L:t.M)[lod],x:Math.round((i+u-j-v)*hw),y:Math.round((i+u+j+v)*hh-hg*st),m:0,id:t.id,ersatz:t.ersatz,klein:1});z++}
 return z}

var WZ={ARTEN:ARTEN,KLEIN:KLEIN,BANK:BANK,GRUBE:GRUBE,WEISER:WEISER,SCHILD:SCHILD,klasse:klasse,plaetze:plaetze,vorbereiten:vorbereiten,sammeln:sammeln,
 an:function(v){if(v!=null)AN=!!v;return AN}};
if(typeof module!=='undefined'&&module.exports)module.exports=WZ;else root.AT3WEGZEUG=WZ;
})(typeof self!=='undefined'?self:this);
