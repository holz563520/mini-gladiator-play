// WAS DIE DATEI TUT: N12i1c1 gemeinsame Sitzregeln für alle Sitzanlagen (Sandgrube, Great Amphitheatre, Theater, künftige Tribünen), damit Sitzende überall gleich aussehen.
// Jede Anlage liefert nur ihre Platzliste im gemeinsamen Format [x, y, Blick, Reihe, Höhe, Treppe, Art] (x, y in 1/16 Feld, Blick in Zehntelgrad, Höhe = Oberkante der Bank in
// Kartenpunkten) plus Mitte, Blickziel, Stufenhöhe je Reihe und Hindernisse (echte Bildteile). Regeln (Fahrplan N12i1c1):
// (1) Sitzpunkt = Oberkante der Bank der eigenen Reihe, Fußpunkt = Sitzpunkt + Fußversatz des Sitzbilds (sitzbild.js), die Füße stehen auf der Stufe davor bzw. hängen frei;
// (2) Blick zur Mitte der Anlage (Arena: Sandmitte, Theater: Bühne), auf die vorhandene Bildrichtung gerundet (Karte rechts/links, First Person vorn/hinten/seitlich);
// (3) höchstens ein Gast je Platz, die Figur ragt nicht in den Nachbarplatz; (4) Zeichenfolge von hinten nach vorn (Tiefe x + y), vordere Reihen verdecken die Füße der hinteren;
// (5) nie abschneiden: verdeckt wird nur von echten Bildteilen per Sichtstrahl (wie N12i1b1), ein Sitzender ist ganz sichtbar oder ganz dahinter (einmal je Platz vorberechnet); im Theater seit der Rückmeldung zu N12i1c2 (07.12.2026) wie in RollerCoaster Tycoon nur der Teil über Mauer, Rang
//     oder Bühnenhaus (theatersicht.js, je Platz vorberechnet in theater-sitze.js geo.sicht), der Rest liegt hinter der Kante;
// (6) Sitzen, Aufstehen, Hinsetzen ohne Sprung: stehen → halb → sitzen, die Füße bleiben dabei auf demselben Punkt. Reine Rechnung, keine Zeichenarbeit; läuft auf jedem Kern.
'use strict';
(function(G){
var R={VERSION:1,UEBERGANG_S:.25};
var GRAD=180/Math.PI;
function zehntel(dx,dy){var a=Math.round(Math.atan2(dy,dx)*GRAD*10);return (a+3600)%3600}
// Theater-Bühnenhaus (tools/at3-theater.py SCAENA mit Dachüberstand, wie theatergaeste.js): Quader im Bauplan quer a, tief b (Felder), je Lage gedreht
var THEATER_HAUS={a0:.2,a1:11.8,b0:6.6,b1:8.85,z:112},THEATER_LAGE={'theater-vorn':0,'theater-vorn-i':1,'theater-hinten':2,'theater-hinten-i':3};
function feldLokal(d,a,b){return d===0?[a,b]:d===1?[b,a]:d===2?[a,9-b]:[9-b,a]}
// Anlagen ins gemeinsame Format bringen. art: 'sandgrube' | 'amphitheater' | 'theater' (lage = Ganzbild der Drehung)
R.anlage=function(art,S,lage){var A={art:art,plaetze:[],hindernisse:[]};
 if(art==='theater'){var L=S[lage||'theater-vorn'];if(!L)throw new Error('Theaterlage fehlt: '+lage);var d=THEATER_LAGE[lage||'theater-vorn']|0,H=THEATER_HAUS,a=feldLokal(d,H.a0,H.b0),b=feldLokal(d,H.a1,H.b1);
  A.id='theater:'+(lage||'theater-vorn');A.w=L.w;A.h=L.h;A.mitte=L.mitte.slice();A.ziel=L.buehne.slice();A.reihenHoehe=L.hoehe.slice();
  A.hindernisse.push({name:'Bühnenhaus',art:'kiste',x0:Math.min(a[0],b[0])*16,x1:Math.max(a[0],b[0])*16,y0:Math.min(a[1],b[1])*16,y1:Math.max(a[1],b[1])*16,z0:0,z1:H.z});
  L.plaetze.forEach(function(P){A.plaetze.push([P[0],P[1],zehntel(A.ziel[0]-P[0],A.ziel[1]-P[1]),P[3],P[4],P[5],P[6]])})}
 else{var n=S.plaetze.length,mx=0,my=0;S.plaetze.forEach(function(P){mx+=P[0];my+=P[1]});mx/=n;my/=n;
  A.id=S.id;A.w=S.w;A.h=S.h;A.mitte=[mx,my];A.ziel=[mx,my];A.reihenHoehe=S.hoehe.rang.slice();
  // Ring: die Brüstung am äußeren Rand des Umgangs (Vorschlag 10 Kartenpunkte hoch, 2/16 Feld dick) ist das einzige echte Bildteil über den Rängen; der Umgangsboden verdeckt nichts
  A.hindernisse.push({name:'Ring',art:'ring',cx:mx,cy:my,r0:S.raus-2,r1:S.raus,z0:S.hoehe.umgang,z1:S.hoehe.umgang+10});
  var T=S.treppen||[];S.plaetze.forEach(function(P){var w=P[2],best=-1,bd=1e9;T.forEach(function(t,i){var dd=Math.abs(((w-t)%3600+5400)%3600-1800);if(dd<bd){bd=dd;best=i}});
   A.plaetze.push([P[0],P[1],zehntel(mx-P[0],my-P[1]),P[3],P[4],best,P[5]])})}
 return A};
// Stufenhöhe vor einer Reihe (Kartenpunkte): Höhe der Reihe minus Höhe der Reihe davor (Reihe 0: über dem Boden davor)
R.stufe=function(A,reihe){var h=A.reihenHoehe;return reihe>0?h[reihe]-h[reihe-1]:h[0]};
// Kartenpunkte bei 1×: Feld 64 × 32, 1/16 Feld = 2 Punkte quer, 1 Punkt tief
R.bildschirm=function(x,y,h){return [(x-y)*2,(x+y)-(h||0)]};
// (1) Sitzpunkt und Fußpunkt eines Platzes auf der Karte (1×, relativ zur linken oberen Ecke der Anlage); fuss = Fußversatz des Sitzbilds [dx, dy]
R.punkte=function(P,fuss){var s=R.bildschirm(P[0],P[1],P[4]);return {sitz:s,fuss:[s[0]+(fuss?fuss[0]:0),s[1]+(fuss?fuss[1]:0)]}};
// (2) Bildrichtung. Karte: 0 = Blatt „rechts“, 1 = „links“ (wie weltkarte.js: Sandmitte bzw. Bühne rechts oder links auf dem Bildschirm)
R.karteRichtung=function(A,P){return ((A.ziel[0]-P[0])-(A.ziel[1]-P[1]))>=0?0:1};
// First Person: Kamera (x, y in 1/16 Feld) → 'vorn' (Gast schaut zur Kamera), 'hinten' oder Seite 'rechts'/'links' wie fpspiel.js (Grenze 45°)
R.fpRichtung=function(P,kx,ky){var b=P[2]/10/GRAD,hx=Math.cos(b),hy=Math.sin(b),dx=kx-P[0],dy=ky-P[1],d=Math.hypot(dx,dy)||1,zu=(hx*dx+hy*dy)/d,re=(-hx*dy+hy*dx)/d;
 if(Math.abs(zu)>.7071)return zu>0?'vorn':'hinten';return re>=0?'rechts':'links'};
// (3) Platzbreite: Abstand zum nächsten Platz derselben Reihe auf dem Bildschirm (1×); breite = Figurbreite in Punkten → Liste der zu engen Plätze
R.platzbreite=function(A){var nach={};A.plaetze.forEach(function(P,i){(nach[P[3]]=nach[P[3]]||[]).push(i)});var b=new Float32Array(A.plaetze.length).fill(1e9);
 Object.keys(nach).forEach(function(r){var L=nach[r];L.forEach(function(i){var P=A.plaetze[i],s=R.bildschirm(P[0],P[1],P[4]);L.forEach(function(j){if(i===j)return;var Q=A.plaetze[j],t=R.bildschirm(Q[0],Q[1],Q[4]);
  var d=Math.abs(s[0]-t[0]);if(Math.abs(s[1]-t[1])<4&&d<b[i])b[i]=d})})});return b};
R.zuEng=function(A,breite){var b=R.platzbreite(A),L=[];for(var i=0;i<b.length;i++)if(b[i]<breite)L.push(i);return L};
R.doppelt=function(A){var s={},L=[];A.plaetze.forEach(function(P,i){var k=P[0]+','+P[1];if(s[k]!=null)L.push([s[k],i]);else s[k]=i});return L};
// Belegung: höchstens ein Gast je Platz (Index → Gast), gibt false zurück, wenn der Platz schon besetzt ist
R.belegen=function(bel,platz,gast){if(bel[platz]!=null&&bel[platz]!==gast)return false;bel[platz]=gast;return true};
// (4) Zeichenfolge: von hinten nach vorn (kleine Tiefe x + y zuerst), bei gleicher Tiefe die tiefer sitzende zuerst
R.reihenfolge=function(A,liste){var P=A.plaetze;return (liste||P.map(function(_,i){return i})).slice().sort(function(a,b){var d=(P[a][0]+P[a][1])-(P[b][0]+P[b][1]);return d||P[a][4]-P[b][4]})};
// (5) Sichtstrahl zum Betrachter: Punkt (x, y in 1/16, Höhe h) wandert je Feld um +1/+1 und 32 Punkte hoch; trifft er ein Hindernis, ist der Punkt verdeckt
function drin(H,x,y,z){if(z<H.z0||z>H.z1)return false;if(H.art==='kiste')return x>=H.x0&&x<=H.x1&&y>=H.y0&&y<=H.y1;var r=Math.hypot(x-H.cx,y-H.cy);return r>=H.r0&&r<=H.r1}
R.verdeckt=function(A,x,y,h){for(var k=0;k<A.hindernisse.length;k++){var H=A.hindernisse[k];for(var t=1;t<=640;t++){var z=h+2*t;if(z>H.z1)break;if(drin(H,x+t,y+t,z))return true}}return false};
// Ganz oder gar nicht: neun Strahlen (Füße, Sitz, Kopf je links, Mitte, rechts); figur = {kopf, fuss, halb} in Kartenpunkten (1×). Ergebnis je Platz 1 = ganz sichtbar, 0 = ganz dahinter
R.sichtbarkeit=function(A,figur){var f=figur||{kopf:17,fuss:6,halb:4},q=f.halb/2,v=new Uint8Array(A.plaetze.length);
 A.plaetze.forEach(function(P,i){var ok=1;[-f.fuss,0,f.kopf].forEach(function(dh){[-q,0,q].forEach(function(dx){if(ok&&R.verdeckt(A,P[0]+dx,P[1]-dx,P[4]+dh))ok=0})});v[i]=ok});return v};
// (6) Übergang ohne Sprung: Bildfolge über die Zeit t (Sekunden seit Beginn); auf = Aufstehen. Anker: Sitzpunkt (sitzen, halb) bzw. Fußpunkt (stehen) – die Füße bleiben gleich.
R.uebergang=function(t,auf){var s=R.UEBERGANG_S,f=auf?['halb','stehen']:['halb','sitzen'];return t<s?f[0]:f[1]};
R.ankerStehen=function(P,fuss){return R.punkte(P,fuss).fuss};
// Prüfung „nicht abgeschnitten“ eines Sitzbilds (Paletten-Nummern, 255 = leer): kein Punkt am Bildrand, Beine und Füße unter dem Sitzpunkt (ausser Rückansicht),
// unterste Zeile kein gerader Schnitt (schmaler als 75 % der breitesten Zeile oder in zwei Füße geteilt). → {ok, gruende:[]}
R.pruefeBild=function(p64,W,sx,sy,w,h,ay,mitBeinen,fussDy){var g=[],rows=[],maxB=0,unten=-1;
 for(var y=0;y<h;y++){var n=0,teile=0,vor=false;for(var x=0;x<w;x++){var on=p64[(sy+y)*W+sx+x]!==255;if(on){n++;if(!vor)teile++}vor=on;
   if(on&&(x===0||x===w-1||y===0||y===h-1))g.push('Rand')}rows.push([n,teile]);if(n){unten=y;if(n>maxB)maxB=n}}
 if(unten<0)return {ok:false,gruende:['leer']};
 if(mitBeinen){var bein=0;for(y=ay+1;y<=unten;y++)if(rows[y][0])bein++;if(bein<Math.max(2,Math.floor((fussDy||4)*.6)))g.push('Beine fehlen ('+bein+' Zeilen)')}
 var u=rows[unten];if(u[0]>=maxB*.75&&u[1]<2)g.push('gerader Schnitt unten');
 g=g.filter(function(x,i){return g.indexOf(x)===i});return {ok:!g.length,gruende:g,beinZeilen:mitBeinen?bein:0,unten:unten}};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else G.AT3Sitzregeln=R;
})(typeof self!=='undefined'?self:globalThis);
