// WAS DIE DATEI TUT: Brücken und Furten der Weltstraßen im Bodenbild von Arena Theory 3.0 (Schritt N7d2a). Reine Rechnung ohne Bildschirm, nur ganze Zahlen.
// Wo eine Straße einen Fluss quert, legt der Weltgenerator Brücke (Wegschicht 3) oder Furt (4) fest (weltgen.js wegFertig, nach Flussklasse); daran hängt die
// Begehbarkeit (begehbar.js WELT). Dieses Modul malt genau diese Felder, Bildpunkt für Bildpunkt in 1× und ½: Holzbrücke auf Trail und Country Road (Rang 1–2:
// Bohlen quer, Enden ungleich lang, Geländer mit Pfosten), Steinbrücke auf Highway und Imperial Road (Rang 3–4: Pflaster im Verband, Brüstung mit Fugen, Schatten
// im Wasser), Furt (Kies unter flachem Wasser, Trittsteine in einer Reihe, auf breiten Straßen zwei). Bild und Begehbarkeit kommen so aus derselben Wegschicht.
// Lage (Richtung, Mittellinie, Breite) wie die Beläge aus strassenbelag.js lage(), Muster aus Weltkoordinaten, ohne Naht zwischen Bildern. Weit draußen (¼, ⅛)
// nur die Grundfarbe. Nur Palettenfarben (AT3-64), Rollen 0–7 je Art. Licht von oben links: Schatten fällt nach rechts unten.
// Kerne: Bildkern (Hintergrundkern) mit dem Bodenbild. Kosten je Querungsfeld fest, unabhängig von der Weltgröße. Begehbarkeit, Breite und Lauf unverändert.
// Wiederverwendet: Wegschicht und Querungsregel aus weltgen.js (W1b), Rang aus strassen.js (N5d) über die Karte aus strassenbelag.js (N7d1), lage() und Bohlenmuster
// aus N7d1. Zahlen (Abstände, Größen, Farben) sind Vorschläge (Regel 11). Notausschalter ?n7d2=0: Brücken und Furten wie vorher in flacher Farbe.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n7d2=0/.test(root.location.search||''));
var HOLZ=1, STEIN=2, FURT=3, FAEHRE=4;   // N7d2b: Fähre 4 (See), 5 (Meer tief), 6 (Meer)
var AUS_F=!!(root.location&&/[?&]n7d2b=0/.test(root.location.search||''));
// Rollen (Palettennummern) je Art:
// Holz:  0 Bohle, 1 Bohle hell, 2 Fuge/Pfosten, 3 Geländer, 4 Geländer oben (Licht), 5 Wasser, 6 Wasser im Schatten, 7 Bohle dunkel
// Stein: 0 Pflaster, 1 hell, 2 Fuge, 3 Brüstung innen (Schatten), 4 Brüstung oben (Licht), 5 Wasser, 6 Wasser im Schatten, 7 Pflaster dunkel
// Furt:  0 Fluss, 1 flaches Wasser, 2 Schatten am Stein, 3 Stein, 4 Stein hell, 5 Kies, 6 tiefes Wasser, 7 Stein nass
// Fähre (N7d2b): 0 Wasser, 1 Welle hell, 2 Seil, 3 Seil oben (Licht), 4 Korkschwimmer, 5 roter Lappen, 6 Wasser im Schatten, 7 Schwimmer/Fass dunkel
var ROLLEN=[null,[24,25,21,23,26,42,40,23],[4,5,2,3,6,42,40,3],[42,43,40,4,5,45,41,3],[41,42,22,24,25,36,40,21],[39,40,22,24,25,36,38,21],[40,41,22,24,25,36,39,21]];
var GRUND=[0,23,4,43,41,39,40];
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
// Art eines Felds aus Wegschicht (3 Brücke, 4 Furt) und Code der Erdzelle (strassenbelag.js karte: Bit 0–2 Rang). 0 = nicht hier.
function art(wv,code){if(wv===4)return FURT;if(wv!==3)return 0;return (code&7)>=3?STEIN:HOLZ}
function grund(t){return GRUND[t]||0}
// N7d2b: Art eines Fährfelds (Wegschicht 7) nach dem Wasser darunter (Biom: 11 See, 0 und 1 Meer); 0 = aus (?n7d2b=0)
function faehre(b){return AUS_F?0:b===0?FAEHRE+1:b===1?FAEHRE+2:FAEHRE}
function rollen(t,OUT){var R=ROLLEN[t];for(var k=0;k<8;k++)OUT[k]=R[k];return OUT}
// Wegschicht für die Lage: Brücke und Furt zählen wie Pfad, damit Richtung und Breite über den Fluss weiterlaufen
function wegQ(weg){return function(X,Y){var w=weg(X,Y);return w===3||w===4||w===5||w===7?1:w}}   // N7d2b: Steg und Fähre auch (Seil folgt dem Lauf)

// Offene Kanten eines Felds (nb): Bit 0 West (x−1), 1 Ost (x+1), 2 Nord (y−1), 3 Süd (y+1) = dort geht es nicht auf Straße, Brücke oder Furt weiter.
// Geländer, Brüstung und Ränder folgen diesen Feldkanten: das Bild deckt genau die begehbaren Felder. Ost- und Südkante liegen im Bild rechts unten (Schattenseite).
function offen(weg,X,Y){var m=0;if(!durch(weg(X-1,Y)))m|=1;if(!durch(weg(X+1,Y)))m|=2;if(!durch(weg(X,Y-1)))m|=4;if(!durch(weg(X,Y+1)))m|=8;return m}
function durch(w){return w===1||w===2||w===3||w===4||w===6}
// Rolle eines Bildpunkts. t = Art, X,Y = Feld, u,v = Lage im Feld (0…256), g = Lage (strassenbelag.js lage: GEO), r = Zufall des Felds, z = Zufall des Bildpunkts (0…255),
// nb = offene Kanten (offen()).
function rolle(t,X,Y,u,v,g,r,z,nb){var L,c,a;
 if(g[6]){L=256;c=v;a=X*256+u}   // je Feld (Kreuzung)
 else{var gx=g[0],gy=g[1],f=g[2];L=g[5]|0;a=Math.floor(Math.floor((X*256+u)*gx+(Y*256+v)*gy)*f/1024)+1073741824;
  c=Math.floor(((u-128-g[3]*256)*-gy+(v-128-g[4]*256)*gx)*f/1024+L/2)}
 // Abstand zur nächsten offenen Kante, Lage entlang dieser Kante (Weltkoordinate) und ob sie auf der Schattenseite liegt
 var d=256,lg=0,sch=0,q;
 if(nb&1&&u<d){d=u;lg=Y*256+v;sch=0}if(nb&2&&(q=256-u)<d){d=q;lg=Y*256+v;sch=1}
 if(nb&4&&v<d){d=v;lg=X*256+u;sch=0}if(nb&8&&(q=256-v)<d){d=q;lg=X*256+u;sch=1}
 if(t===HOLZ){var ix=(a/40)|0,p=a-ix*40,hb=mix(Math.imul(ix,0x632be5ab)^0x2b7e1516);
  if(d<12){var ov=(hb>>>4)%13;if(d>=12-ov)return p<4?2:7;return sch?6:5}         // Bohlenenden ungleich lang über die Kante, dazwischen Wasser (rechts unten im Schatten)
  if(d<24){var pf=lg%96;if(pf<10)return d<16?4:2;return d<15?4:d<20?3:2}            // Geländer: Holm oben hell, Seite dunkel, Pfosten alle 96
  if(p<4)return 2;                                                               // Fuge zwischen den Bohlen
  if(hb%31===0&&d>72)return 6;                                                   // eine Bohle fehlt: unten glänzt der Fluss
  if(d<34&&p>=17&&p<21)return 2;                                                 // Nagelköpfe am Rand
  var kb=hb&3;if(kb===0)return z<20?2:7;if(kb===1)return z<20?0:1;return z<12?7:z<24?1:0}
 if(t===STEIN){
  if(d<26){if(d<3||lg%56<4)return 2;return d<14?4:3}                             // Brüstung: Fugen, Deckstein hell, Innenseite dunkel
  var row=(c/48)|0,rq=c-row*48;if(rq<0)rq+=48;var sa=a+row*30,st=(sa/64)|0;if(rq<4||sa-st*64<4)return 7;   // Steine im Verband, Fugen weich
  var hs=mix(Math.imul(st,0x27d4eb2d)^Math.imul(row+4096,0x165667b1)^0x3c6ef372);
  return (hs&7)===0?1:(hs&7)===1?7:z<10?1:0}
 if(t>=FAEHRE){var m=c-(L>>1),am=m<0?-m:m;                                       // Seil in der Mitte des Laufs, Licht von oben links
  var si=(a/224)|0,ps=a-si*224,hs3=mix(Math.imul(si,0x2c1b3c6d)^0x297a2d39),k3=hs3%23;   // alle 224 ein Schwimmer, mal ein Fass, mal ein roter Lappen
  if(k3===0){var fa=ps-100,fd=fa*fa+m*m*2;if(fd<26*26)return fa<-8?4:(fa&15)<3?7:fa>12?7:4;if(fd<32*32&&m>0)return 6}   // Fass, quer gestreift
  else if(ps<22){var dm=(ps-11)*(ps-11)+m*m;if(dm<11*11)return k3===1?5:dm>7*7&&m>0?7:4;if(dm<15*15&&m>0)return 6}   // Korkschwimmer (selten roter Lappen)
  if(k3===2&&ps>40&&ps<64&&m>4&&m<10+((ps-40)>>1))return 5;                           // Lappen hängt im Wind
  if(am<4)return 2;if(m>=-7&&m<-3)return 3;if(m>=4&&m<9)return 6;                        // Seil dunkel, oben hell, Schatten im Wasser
  if(am<34&&z<5)return 1;if(z<2)return 1;return 0}
 if(t===FURT){
  if(d<24&&z<(24-d)*10)return 0;                                                 // Rand zum Fluss franst aus
  var R=L>=384?2:1;
  for(var k=0;k<R;k++){var cc=R===1?L>>1:k?(L*7/10)|0:(L*3/10)|0,off=k*29,si=((a+off)/64)|0,hs2=mix(Math.imul(si,0x5bd1e995)^Math.imul(k+1,0x1b873593)^0x7f4a7c15);
   var ac=si*64+20+(hs2&15)-off,cs=cc+((hs2>>>4)%17)-8,rr=16+((hs2>>>8)&7),da=a-ac,dc=c-cs,d2=da*da+dc*dc,dl=da+dc;
   if(d2<rr*rr){if(dl<-(rr>>1)&&d2<(rr-4)*(rr-4))return 4;return dl>(rr>>1)?7:3}  // Trittstein: eine Seite hell, die andere nass
   if(d2<(rr+6)*(rr+6))return dl>0?2:1}                                          // Schatten auf der einen, Schaum auf der anderen Seite
  var hp=mix(Math.imul(a>>5,0x2c9277b5)^Math.imul((c>>5)+(Y&1)*7,0x5bd1e995)^0x41c64e6d);   // Kiesbank unter Wasser in Flecken
  if((hp&255)<110)return z<12?5:z<40?0:1;                                        // flach über Kies (hell, Kieselpunkte)
  return z<6?1:z<9?5:0}
 return 0}

var QU={AUS:AUS,AUS_F:AUS_F,HOLZ:HOLZ,STEIN:STEIN,FURT:FURT,FAEHRE:FAEHRE,faehre:faehre,ROLLEN:ROLLEN,art:art,grund:grund,rollen:rollen,rolle:rolle,wegQ:wegQ,offen:offen};
if(typeof module!=='undefined'&&module.exports)module.exports=QU;else root.AT3QUERUNG=QU;
})(typeof self!=='undefined'?self:this);
