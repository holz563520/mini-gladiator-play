// WAS DIE DATEI TUT: Schiffe auf den Seewegen (AT3 Schritt B12 „Hafen und See“, Neuausrichtung 7.3 „Seewege genauso: Schiffe“). Wer auf einer Seeweg-Verbindung
// unterwegs ist (verkehr.js setzt im Merkmal Bit 15), erscheint auf der Weltkarte in den Nahstufen als Handelsschiff statt als Fußgänger oder Karren auf dem Wasser.
// Das Bild wird je Blickrichtung (0 +x, 1 +y, 2 −y, 3 −x wie in weltkarte.js) einmal vorgezeichnet: Rumpf mit Bordwand und Deck, Achterkastell, ein Mast mit
// Rahsegel (zwei Bahnen, Flicken), Kielwasser; nur Palettenfarben (at3-64.js naechste), keine Menschen oder Tiere (Regel 22), keine Kantenglättung.
// Ersatzbild in Code wie die Punkte und Banner der Verkehrsschicht; ein Kartei-Bild nach AT3_GRAFIK_AUFTRAG.md bleibt offen (Grafik-Arbeitsliste).
// Kosten: vier kleine Bilder (48 × 40) einmal je Sitzung, je gezeichnetem Schiff ein drawImage wie bei einer Figur. Läuft nur auf dem Hauptkern (Zeichnen).
// Lädt weltkarte.js erst, wenn das erste Schiff im Bild ist. Notausschalter ?b12=0 (weltkarte.js lädt die Datei nicht, Reisende wie vorher).
(function(root){
'use strict';
var W=48,H=40,CX=24,CY=30,LH=17,BR=5,TIEF=5,MAST=23,C={};
// Richtung → Bugrichtung auf dem Bildschirm (Einheit) und Querachse am Boden
var BUG=[[2,1],[-2,1],[2,-1],[-2,-1]];
function norm(v){var l=Math.sqrt(v[0]*v[0]+v[1]*v[1]);return[v[0]/l,v[1]/l]}
function innen(P,x,y){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function fuell(q,P,f){var x0=W,x1=0,y0=H,y1=0;P.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
 q.fillStyle=f;for(var y=Math.max(0,Math.floor(y0));y<=Math.min(H-1,Math.ceil(y1));y++)for(var x=Math.max(0,Math.floor(x0));x<=Math.min(W-1,Math.ceil(x1));x++)if(innen(P,x+.5,y+.5))q.fillRect(x,y,1,1)}
function linie(q,a,b,f){var n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));q.fillStyle=f;for(var i=0;i<=n;i++)q.fillRect(Math.floor(a[0]+(b[0]-a[0])*i/n),Math.floor(a[1]+(b[1]-a[1])*i/n),1,1)}
function plus(p,v,s){return[p[0]+v[0]*s,p[1]+v[1]*s]}
function runter(P,d){return P.map(function(p){return[p[0],p[1]+d]})}
// farbe(r,g,b) → Füllfarbe aus der Palette (weltkarte.js gibt S.naechste der Spielpalette)
function zeichne(dir,farbe){var c=(typeof document!=='undefined'&&document.createElement)?document.createElement('canvas'):null;if(!c)return null;c.width=W;c.height=H;var q=c.getContext('2d');
 var F={rand:farbe(36,20,10),holzD:farbe(74,46,26),holz:farbe(112,72,40),holzH:farbe(150,104,58),deck:farbe(170,128,78),segel:farbe(222,206,166),segelS:farbe(184,164,122),
  streif:farbe(150,40,30),flick:farbe(196,170,110),gisch:farbe(232,236,230),wasserD:farbe(34,66,96)};
 var b=norm(BUG[dir]),p=norm([-BUG[dir][0],BUG[dir][1]]),m=[CX,CY-TIEF],vorn=b[1]>0;   // p: Querachse am Boden (iso), m: Deckmitte
 // Deckumriss: Heck breit und rund, Bug spitz
 var D=[plus(plus(m,b,-LH),p,BR*.7),plus(plus(m,b,-LH*.6),p,BR),plus(plus(m,b,LH*.45),p,BR*.9),plus(m,b,LH*1.12),plus(plus(m,b,LH*.45),p,-BR*.9),plus(plus(m,b,-LH*.6),p,-BR),plus(plus(m,b,-LH),p,-BR*.7)];
 // Kielwasser hinter dem Heck und Schatten im Wasser
 var heck=plus([CX,CY],b,-LH);for(var k=0;k<7;k++){var s=plus(heck,b,-k*2.2);q.fillStyle=k%2?F.gisch:F.segel;q.fillRect(Math.round(s[0]+p[0]*(2+k*.6)),Math.round(s[1]+p[1]*(2+k*.6)),1,1);q.fillRect(Math.round(s[0]-p[0]*(2+k*.6)),Math.round(s[1]-p[1]*(2+k*.6)),1,1)}
 fuell(q,runter(D,TIEF+1).map(function(x){return[x[0]+1,x[1]]}),F.wasserD);
 // Bordwand: Deckumriss nach unten gezogen, untere Hälfte dunkler
 for(var t=TIEF;t>=1;t--)fuell(q,runter(D,t),t>TIEF/2?F.holzD:F.holz);
 fuell(q,D,F.deck);
 for(var i=0;i<D.length;i++)linie(q,D[i],D[(i+1)%D.length],F.holzH);   // Reling
 // Bugwelle
 var bug=plus([CX,CY],b,LH*1.15);q.fillStyle=F.gisch;q.fillRect(Math.round(bug[0]),Math.round(bug[1]),1,1);q.fillRect(Math.round(bug[0]+p[0]*2),Math.round(bug[1]+p[1]*2),1,1);q.fillRect(Math.round(bug[0]-p[0]*2),Math.round(bug[1]-p[1]*2),1,1);
 // Achterkastell: kleiner Aufbau am Heck
 var h0=plus(m,b,-LH*.78),K=[plus(h0,p,BR*.75),plus(plus(h0,b,5),p,BR*.8),plus(plus(h0,b,5),p,-BR*.8),plus(h0,p,-BR*.75)];
 for(var u=3;u>=1;u--)fuell(q,runter(K,-u),u===3?F.holzH:F.holz);fuell(q,runter(K,-4),F.holzH);for(var j=0;j<K.length;j++)linie(q,runter(K,-4)[j],runter(K,-4)[(j+1)%4],F.rand);
 // Mast und Rahsegel (quer zur Fahrt, leicht gebläht in Fahrtrichtung)
 var fuss=plus(m,b,1),top=[fuss[0],fuss[1]-MAST],ra=[fuss[0],fuss[1]-MAST+4],sb=9,bauch=plus([0,0],b,1.6);
 var Sg=[plus(ra,p,sb),plus(ra,p,-sb),plus(plus([ra[0],ra[1]+14],p,-sb+1),bauch,1),plus(plus([ra[0],ra[1]+14],p,sb-1),bauch,1)];
 function segel(){fuell(q,Sg,F.segel);
  var mi=[plus(plus(ra,p,sb),[0,1],6),plus(plus(ra,p,-sb),[0,1],6)];linie(q,mi[0],mi[1],F.streif);linie(q,plus(mi[0],[0,1],1),plus(mi[1],[0,1],1),F.streif);
  var fl=plus(plus(ra,p,sb*.45),[0,1],10);q.fillStyle=F.flick;q.fillRect(Math.round(fl[0]),Math.round(fl[1]),2,2);
  linie(q,Sg[2],Sg[3],F.segelS);linie(q,Sg[0],Sg[1],F.holzD)}
 function mast(){linie(q,fuss,top,F.holzD);linie(q,[fuss[0]+1,fuss[1]],[top[0]+1,top[1]+2],F.holz)}
 if(vorn){mast();segel()}else{segel();mast()}   // fährt das Schiff zum Betrachter, steht das Segel vor dem Mast
 linie(q,top,plus(heck,[0,1],-TIEF-4),F.rand);   // Achterstag
 return{c:c,w:W,h:H,ax:CX,ay:CY}}   // Ankerpunkt: Wasserlinie in der Mitte (wie der Fußpunkt einer Figur)
function bild(dir,farbe){var k=dir&3;if(!C[k]){var b=zeichne(k,farbe);if(!b)return null;C[k]=b}return C[k]}
var SCH={bild:bild,W:W,H:H,BIT:1<<15,_zeichne:zeichne};
if(typeof module!=='undefined'&&module.exports)module.exports=SCH;else root.AT3SCHIFF=SCH;
})(typeof self!=='undefined'?self:this);
