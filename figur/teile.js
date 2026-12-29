// WAS DIE DATEI TUT: PK2a (KOERPER_FAHRPLAN.md): Teilekern des neuen Körpers. Aus Gelenken und Aussehen werden benannte Teile (Brust, Bauch, Hüfte, Rock, Hals, Schulter, Oberarm, Unterarm, Hand, Schenkel, Wade, Fuß, Umhang) mit Ansicht, Farbnummern und Tiefe. Nur Rechnung, ohne Browser und ohne Zeichenfläche, vom Spiel noch nicht geladen (das tut PK2b). MG.figurTeile, in Node module.exports.
// Punkt für Punkt wie die Skizze prototypes/koerper-skizze/ (koerper.js + richtung.js, Fassung B, Lösung A). Der Test tests/pk2a.cjs lässt beide nebeneinander laufen.
//
// Stand der Skizze: PK1a und PK1b. ÄNDERUNGEN AN DEN MUSTERN ÜBERTRAGEN: meist nur die drei Tabellen anfassen, sie heißen wie in der Skizze:
//   FORM   Maße und Lage: Breiten von Bein und Arm, Fuß, Hand, Rumpf von der Seite, Umhang · MUSKEL  muskelVorn, muskelHinten, muskelArm … Wort für Wort aus koerper.js
//   KLEID  Rock, Gurt, Schuh ohne Rüstung und die Bilder der Arsenal-Sätze, die noch kein eigenes Muster haben. Die Muster der Rüstungen stehen in ruestung.js (zuerst laden).
//
// SO WIRD SIE BENUTZT (gleiche Angaben wie an den Tauschstellen in einsatz.cjs):
//   const F=figurTeile.figur(a[,quelle]);            quelle: {itemLook, modellRuestung, mantle, grom, beltArt, armorItems, pixel}, sonst MG
//   F.schulter(seite,alt,brust) · F.haende(o) → {main,off,winkel} · F.bein(o) · F.umhang(o) · F.arm(o) · F.rumpf(o) · F.faust(t) · F.fertig()
//   F.waffeHinten()   beim Umdrehen (a.umdrehen): Waffe und Schild liegen hinter dem Rumpf · figurTeile.wenden(0..1[,nachLinks]) → {umdrehen, koerperDreh, a}
//   F.lagen   in Malreihenfolge: {name, seite, ebene, z, ansicht, links, winkel, punkte, nr, farben, rand, teile:[{name, seite, ansicht, von, bis, randVon, randBis}]}
//             punkte und rand sind Stellen im Feld B × H (Stelle = (y+OY)*B+x+OX), nr die Farbnummer je Punkt, farben[nr] die Farbe. Jedes Teil ist ein zusammenhängendes Stück von punkte.
//   F.gelenke {brust, becken, kopf, schulterL, ellbogenL, handL, huefteL, knieL, fussL, … R}: {x, y, z}. z = Tiefe in Figurenpunkten, + zum Betrachter, 0 = Rumpfmitte. In 2D ordnet sie nur, in 3D ist sie der Ort.
//   figurTeile.zusammensetzen(F) → {px, wer}         Umriss: außen dunkel, innen nur ein dunklerer Ton des Teils darunter
//   figurTeile.ellbogen({root,target,seite,winkel[,elbow,umdrehen]})   DIE EINE STELLE FÜR DEN ELLBOGEN: immer hinten, Armbeuge vorn. Wunden, Gelenkpunkte und Trefferstellen lesen F.gelenke.ellbogenL/R oder rufen sie auf.
(function(W){'use strict';
const B=170,H=200,OX=85,OY=145,N=B*H,UMRISS='#33372b',RAD=Math.PI/180;
const cl=(v,a,b)=>v<a?a:v>b?b:v,nz=t=>((t%360)+360)%360,sinG=t=>Math.sin(t*RAD),cosG=t=>Math.cos(t*RAD),voll=v=>cl(v*1.4143,-1,1)/* bei 45 und 135 Grad schon ganz */,glatt=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
// ── Farben ──
const FC=new Map();function rgb(c){let v=FC.get(c);if(!v){const n=parseInt(c.slice(1,7),16);v=[n>>16,n>>8&255,n&255];if(FC.size>4000)FC.clear();FC.set(c,v)}return v}
const zahl=c=>{const v=rgb(c);return(255<<24|v[2]<<16|v[1]<<8|v[0])>>>0},misch=(c,z,f)=>{const a=rgb(c),b=rgb(z);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*f).toString(16).padStart(2,'0')).join('')},dunkel=(c,f=.26)=>misch(c,'#1a1a1c',f),hell=(c,f=.3)=>{const v=rgb(c),l=Math.min(1,(v[0]*.3+v[1]*.59+v[2]*.11)/170);return misch(misch(c,'#'+v.map(q=>Math.min(255,Math.round(q*1.45)).toString(16).padStart(2,'0')).join(''),(1-l)*f*2.2),'#fff0d0',f*(.25+.75*l))};/* dunkle Haut glänzt in ihrer eigenen Farbe, nicht grau */
// Kante innerhalb der Figur: der Ton darunter, dunkler
const kante=n=>{const r=n&255,g=n>>8&255,b=n>>16&255;return r>b*1.2?(255<<24|Math.round(b*.56)<<16|Math.round(g*.6)<<8|Math.round(r*.64))>>>0:(255<<24|Math.round(b*.56)<<16|Math.round(g*.56)<<8|Math.round(r*.56))>>>0};
// Farbnummer = Stoff * 16 + Ton. Ab 256: Farben aus den Bildern der Arsenal-Sätze, je Lage durchgezählt
const STOFF={HAUT:1,TUCH:2,ROCK:3,PANZER:4,PANZER2:5/* Unterarm, Schienbein */,SCHULTER:6,SCHUH:7,GURT:8,UMHANG:9,BAND:10},TON={GRUND:0,HALB:1,SCHATTEN:2,LICHT:3,SAUM:4,ZIER:6,FALTE:10,TIEF:11};
const ROLLE=['grund','halbschatten','schatten','licht','saum','schatten','zier','grund','schatten','licht','halbschatten','schatten'],BILD=256;
const{GRUND,HALB,SCHATTEN,LICHT,SAUM,ZIER,FALTE,TIEF}=TON,nrV=s=>s*16,HAUT=nrV(1),TUCH=nrV(2),ROCK=nrV(3),PANZER=nrV(4),PANZER2=nrV(5),SCHULTER=nrV(6),SCHUH=nrV(7),GURT=nrV(8),UMHANG=nrV(9),BAND=nrV(10);
const TEIL=['','hals','brust','bauch','huefte','rock','schulter','oberarm','unterarm','hand','schenkel','wade','fuss','umhang','anbau'/* was absteht: Sackzipfel, Muschel, Riemen am Gurt */],tn=Object.fromEntries(TEIL.map((n,i)=>[n,i]));

// ═════ TABELLE 1: FORM ═════ halbe Breiten je Stützstelle 0, ¼, ½, ¾, 1 (V vorn, R hinten am oberen Glied, v und r am unteren), d = Dicke, mk = Muskeln 0..1
const FORM={
 bein:(d,mk)=>({V:[3.6*d,(4.1+.7*mk)*d,(3.9+.6*mk)*d,3.2*d,Math.max(2.5,2.8*d)],R:[3.6*d,(3.6+.5*mk)*d,(3.5+.4*mk)*d,3*d,Math.max(2.4,2.7*d)],v:[2.8*d,2.8*d,2.6*d,2.3*d,Math.max(1.9,2*d)],r:[2.8*d,(3.4+.9*mk)*d,(3.1+.6*mk)*d,2.4*d,Math.max(1.8,1.9*d)],k0:3.4*d,k1:Math.max(2.4,2.8*d)}),
 arm:(d,mk,flex)=>({V:[3.2*d,(2.9+.3*mk)*d,(3.2+(1.12*mk+1.75*flex*(mk+.12)))*d,(2.9+.5*mk)*d,Math.max(2.1,2.4*d)],R:[3.2*d,(3.3+(.8+.12*(1-flex)-.25*flex)*mk)*d,(3.2+(.85-.4*flex)*mk)*d,2.7*d,Math.max(2.1,2.4*d)],v:[Math.max(2.1,2.5*d),(2.8+(.7+.45*flex)*mk)*d,(2.6+.4*mk)*d,2.1*d,Math.max(1.6,1.9*d)],r:[Math.max(2.1,2.5*d),(2.8+.5*mk)*d,2.4*d,2*d,Math.max(1.6,1.8*d)],k0:(3.1+.7*mk)*d,k1:Math.max(2.2,2.4*d)}),
 fuss:[[-3.2,-2.6],[1,-2.4],[4,-1],[7,.2],[8.2,1.4],[8,3],[-3.6,3],[-4,1]],
 schulterBis:7.2/* so weit reicht die Schulterkappe am Oberarm */,aermel:{fern:.8,nah:.6},knochen:14/* Oberarm und Unterarm */,reich:27.6,
 // Rumpf von der Seite, halbe Maße je Stützzeile: V Brust und Bauch, H Schulterblatt, hohles Kreuz, Gesäß. Die Breite von vorn ist S.w (torsoStatur)
 tiefe:S=>{const m=S.mk,f=S.fat,d=S.duenn;return{V:[2.6,4.8+m,6.4+m-d,7.5+1.5*m-1.2*d+f*.6,7.5+1.6*m-1.2*d+f*1.4,6.2+.3*m-.8*d+f*3.6,5-.4*d+f*6.6,5+f*5,5.4+f*2.4],H:[3.2,5.8+m,7.2+m-.6*d,7.8+.9*m-.6*d,7.1+.7*m-.6*d,5+.3*m-.3*d+f*.8,3.7+f*1.4,5.7-.4*d+f*.8,7.4-.6*d+f*.6]}},
 stuetzen:cy=>[-5.5,-2.8,-.4,2.5,6.5,11].map(v=>cy+v).concat([-34.5,-30,-24]),
 brustUnten:(cy,mk,fat)=>Math.round(cy+8+mk*1.2+fat),gurtO:-31,gurtU:-28,schnitt:-34/* PK2b: hier teilt der Teilespeicher den Rumpf, oben Brust und Bauch, unten Hüfte und Rock */,rockBis:-18,lendeBis:-22,
 // Wie weit die Brustmitte (erst) und die Wirbelsäule (dann) bei einem Winkel zur Seite rückt: 0 Mitte, 1 Rand. Halb vorn liegt sie in der Mitte der Brust, die man zwischen den Armen sieht. Dicke Arme verdecken mehr Brust, dünne weniger
 quer:[[[0,0],[20,.155],[45,.157],[60,.242],[75,.74],[90,1]],[[0,0],[20,.16],[45,.25],[60,.32],[75,.74],[90,1]]],
 querStatur:(S,y,hinten)=>hinten?-.12*S.duenn*sinG(2*y)**2:.06*(S.mk-.45)*(S.mk>.45?1:cl((y-40)/15,0,1))*sinG(2*y)**2-.06*S.duenn*cl((y-40)/15,0,1)*cl((85-y)/15,0,1),
 // Hinterer Arm im Stehen: hängt fast gestreckt unter der Schulter. vor = so weit steht die Hand vor ihr, tief = so weit darunter
 haengt:{vor:1.6,tief:26.7},
 // Umhang, Zeile i von oben, u = 0..1: halbe Breite über die Schultern und Abstand vom Rücken
 umhang:(i,u,W,H)=>[i<3?W[0]+[1.5,3.5,5][i]:Math.min(W[3]-2+i*.4,W[3]-.5+u*1.5),i<3?H[0]+[1,2.4,4][i]:Math.min(H[3]+1.2,H[3]-1+i*.6)+u*2.6]};

// ═════ TABELLE 2: MUSKEL ═════ Wort für Wort aus koerper.js. Ton eines Punkts: 0 Grund, 1 Halbschatten, 2 Schatten, -1 Licht
// s Abstand zur Brustmitte (+ vorn), w halbe Brustbreite, y Zeile ab Schulter, br Zeile der Brustunterkante, un letzte Zeile vor dem Gurt · Arm und Bein: u Weg 0..1, s quer -1..1 (+ vorn)
const MUSKEL={
 // heb 0..1 = wie hoch der Arm auf dieser Seite gehoben ist: die Brust streckt sich zur Achsel, ihre Falte wird flacher und weicher
 muskelVorn(s,w,y,br,un,mk,fat,duenn,heb=0){const a=Math.abs(s),wp=Math.max(4,w-1.2),q=a/wp,oval=(mx,my,rx,ry)=>((s-mx)/rx)**2+((y-my)/ry)**2;let t=0;const dick=fat>.4;
  if(mk>.12||dick){/* Brust: unten gerundet, zur Achsel und zum Brustbein ansteigend */const hb=heb*cl(q*1.6,0,1),tief=(dick?2.2:1.4+mk*1.4)*(1-.3*hb),k=br-1.9*hb*q-tief*Math.pow(Math.abs(q-.46)/.54,2),d=y+.5-k;
   if(q<1&&q>.06){if(d>=0&&d<1)t=q>.16&&q<.82-.45*hb&&(mk>.35||dick)?2:1;else if(d>=1&&d<2&&q>.28&&q<.7&&(mk>.5||dick))t=1;else if(d>=-1&&d<0&&q>.78)t=1}
   if(a<.7&&y>(dick?br-4:br-6.5)&&y<br-1&&mk>.25)t=y>br-3.6&&!dick?2:1;/* Brustbein, wo die Hälften sich treffen, tiefer */
   if(t===0&&mk>.2){const o1=oval(wp*(.48+.05*hb),br-4.9-1.5*hb,wp*.3,2.1+.4*hb),o2=oval(-wp*(.42+.05*hb),br-5.1-1.5*hb,wp*.27,1.9+.4*hb);if(o1<1||mk>.45&&o2<1)t=-1}
   if(mk>.45&&!dick&&y>=1&&y<2&&q>.3&&q<.75)t=1/* Schlüsselbein */}
  if(mk<=.12&&!dick&&duenn<=.2){const d=y+.5-(br-1.2+Math.pow(Math.abs(q-.46)/.54,2)*-1.2);if(q>.26&&q<.68&&d>=0&&d<1)t=1}/* Kraft um 30: eine leise Brustfalte, kein Loch zwischen Rippen und Brust */
  if(!dick&&mk>.3){/* Bauch: Polster mit weicher Unterkante, außen einen Punkt höher, nach unten schmaler; Mittellinie nur Halbschatten, oben auf den Polstern der Starken Licht */const z=y-br,h=un-br,rb=Math.min(5,w*.45)-z*.12;if(z>1&&z<=h){
    if(a<.7&&z>2&&z<h-1)t=1;else if(mk>.5&&a>.7)for(const L of[3,6]){if(L<h-1&&(z===L&&a<rb-.9||z===L-1&&a>=rb-.9&&a<rb+.2))t=1;else if(mk>.8&&t===0&&z===L-1&&a>1.2&&a<rb-1.4)t=-1}
    if(mk>.55&&z>h*.6&&Math.abs(a-(rb+2.6-(z-h*.6)*.5))<.5)t=1}/* Leiste */
   if(mk>.6-.25*heb&&(s<0||heb>.5)&&a>wp-3.4&&a<wp-.4){const z=y-br+(wp-a)*.95;if(z>=2&&z<3||z>=5&&z<6||heb>.5&&z>=-1&&z<0)t=1}/* Sägemuskel an der Flanke: schräge Zacken nach vorn unten, keine Striche */}
  if(duenn>.2){/* Rippen: drei flache Bögen, außen einen Punkt tiefer, unten kürzer */const k=y-br+3-(q>.62?1:0);if((k===0||k===2||k===4)&&q>.24&&q<.95-k*.06)t=1;if(y===1&&q>.25&&q<.85)t=1/* Schlüsselbein */}
  if(dick){/* Bauch als Kugel: unten Bogen, vorn Licht */const bo=un-.4-2.6*Math.pow(Math.abs(s)/(w*.95),2.2),d=y+.5-bo;if(d>=0&&d<1&&q<1)t=q<.6?2:1;else if(d>=-1&&d<0&&s<-w*.25)t=1;else if(oval(w*.3,br+3.6,w*.3,1.7)<1&&t===0&&y>br+1)t=-1}
  if(a<.7&&Math.abs(y-(un-(dick?4:2)))<.6&&(dick||mk<=.45))t=2;/* Nabel */return t},
 muskelHinten(s,w,y,br,un,mk,fat,duenn,heb=0){const a=Math.abs(s),q=a/w;let t=0;
  if(a<.7&&y>2&&y<un-1)t=mk>.4&&y>br&&y<un-2?2:1;/* Wirbelsäule läuft oben und unten aus */
  if(mk>.15){/* Schulterblatt: Bogen, innen tief, außen hoch */const k=br-2-1.6*heb*q-Math.pow(Math.max(0,q-.3),1.25)*(7+2*heb),d=y+.5-k;/* PK1a: das Schulterblatt dreht mit dem gehobenen Arm nach außen oben */if(q>.3&&q<.84&&d>=0&&d<1)t=mk>.4&&q<.56?2:1;if(mk>.45&&q>.22&&q<=.32&&y>br-6&&y<br-2)t=1;
   if(mk>.35&&y>br+1&&Math.abs(q-(.82-(y-br)*.055))<.09)t=1;/* breiter Rückenmuskel läuft zur Mitte */
   if(mk>.3&&((s-w*.5)/(w*.24))**2+((y-(br-5.6))/1.6)**2<1)t=-1}
  if(duenn>.2){const k=y-br+2-(q>.55?1:0);if((k===0||k===2||k===4)&&q>.22&&q<.78)t=1}
  if(fat>.4){const e=(q/.95)**2+((y-(un-4))/4)**2;if(y>un-4&&e>.8&&e<1.15&&q>.15)t=1}
  return t},
 // Ton am Arm und Bein: u Weg 0..1, s quer -1..1 (+ vorn), l Länge
 // PK1a: b = Beugung 0..1 (Bizeps gestreckt lang und flach, gebeugt kurz und rund), g = Armbeuge 1 rechts im Glied, -1 links, dazwischen von vorn oder hinten gesehen: das Licht wandert mit
 muskelArm(u,s,mk,b=.2,g=1){if(mk<.15)return 0;const sp=.5-.34*s*s,m=.27*g,z=s*g;/* Schulterkappe: Bogen, unten in der Mitte am tiefsten, läuft zu den Rändern hoch und aus */
  if(Math.abs(u-sp)<.045&&Math.abs(s)<.93)return mk>.6&&Math.abs(s+.1)<.4?2:1;if(mk>.3&&((s-m)/.42)**2+((u-.16)/.13)**2<1)return-1;
  const uB=.76-.07*b;if(mk>.25&&((s-m*(1+.3*b))/(.34+.16*b))**2+((u-uB)/(.14+.03*b))**2<1)return-1;/* Bizeps */
  if(b>.45&&mk>.3&&u>.9&&u<1&&z>.05&&z<.8)return 1;/* Falle unter dem gewölbten Bizeps */
  if(mk>.4&&u>.52&&u<.92&&Math.abs(s+.32*g-(u-.52)*.3*g)<.13)return 1;/* Rinne zum Trizeps */
  if(mk>.6&&b<.3&&u>.62&&u<.72&&z<-.5&&z>-.85)return 1;/* gestreckt: Hufeisen des Trizeps */return 0},
 muskelUnterarm(u,s,mk){return mk>.3&&u>.12&&u<.62&&Math.abs(s-.05-u*.5)<.14?1:0},
 muskelSchenkel(u,s,mk){return mk<.3?0:u>.45&&u<.9&&Math.abs(s-.45+(u-.45)*.9)<.13?1:u>.9&&s>0&&s<.6?1:0},
 muskelWade(u,s,mk){if(u<.12&&s>-.1&&s<.65)return-1;if(mk<.2)return 0;const b=-.05-Math.abs(u-.34)*1.5;return u>.14&&u<.56&&Math.abs(s-b)<.15?1:0}};

// ═════ TABELLE 3: KLEID ═════ P = erste Farbnummer des Stoffs, m = stoffe(Stück), L = Lage (für Farben aus Arsenal-Bildern). Rüstungen: ruestung.js
const KLEID={
 // Arsenal-Sätze ohne eigenes Muster: ihr Bild, auf den Körper gelegt. Punkt am Glied; f = Verdunklung am hinteren Glied, haut = Farbnummer der Haut darunter
 glied(m,it,p,q,o,teil,breite,f,haut,P,L){const sch=imSchatten(p,q,o,1.5),b=m.NR.bild(it,teil,{len:Math.max(5,Math.round(o.len)),breite}),c=L.punkt(b,cl(o.u,0,o.len-.01),cl(-o.s/(o.h||1),-1,.99)*breite/2);if(c){const e=sch?dunkel(c,.2):c;return L.bildNr(f?dunkel(e,f):e,sch?SCHATTEN:GRUND)}if(m.haut)return haut;return P+(sch?SCHATTEN:GRUND)},
 // Schulterstück: Punkt x,y in der Kappe K={x0,x1,y0,y1}
 schulter(m,bild,x,y,K,f,P,L){const{x0,x1,y0,y1}=K,sch=x<=x0+1+(y-y0>3?1:0),b=L.punkt(bild,-6+(x-x0+.5)/(x1-x0+1)*12,-4+(y-y0+.5)/(y1-y0+1)*10);return b?L.bildNr(f?dunkel(b,f):b,GRUND):m.haut?HAUT+(f?TIEF:GRUND):P+(sch?SCHATTEN:GRUND)},
 // Brust- und Rückenplatte. R = Maße des Rumpfs, P = Lage des Punkts auf dem Körper
 brust(m,x,p,q,P,R,L){const links=x-p.l,z=q.y-R.vz,c=L.punkt(R.bild[P.vorn?0:1],cl(P.s,-1,.99)*9.5,-10+(z+.5)/(R.gurtO-R.vz+1)*20);if(c)return links<2?L.bildNr(dunkel(c,.22),SCHATTEN):L.bildNr(c,GRUND);if(m.haut)return R.koerper(x,q,P);return PANZER+(links<3?SCHATTEN:GRUND)},
 // Lendentuch, Gurt, Schnalle und Rock der Tunika (unter der Rüstung: ruestung.js)
 lende:['#665748','#4c4136'],gurt:['#6c5437','#4f3c27'],schnalle:['#dcbd72','#a98a4c'],
 rockWeg:(X,x,y,l,r,bis)=>y===bis+1&&((Math.floor(X/4)&1)||x<l+1||x>r-3)/* unten ausgefranst */,rockPunkt:(X,x,y,l)=>x-l<2||(X%4+4)%4===0&&y>-26?ROCK+SCHATTEN:ROCK,
 riemen:'#786344',sohle:'#4a3a28',armband:'#6c5437',stein:'#c16d49',schuh:m=>m.form&&m.NR&&RU.SAETZE[m.NR.nr]?.farben.schuh/* PK3b */||(m.mat==='metal'&&!m.NR?m.grund:m.haut?'#786344':m.mat==='medium'?m.L.leather:m.grund)};

// ── Material eines Stücks ──
function stoffe(it,Q){const L=Q.itemLook(it),NR=it.modell&&Q.modellRuestung?.(it)||null,mat=it.material||'metal',grund=NR?NR.grund(it,'#haut'):mat==='medium'?L.leather:L.metal,h=grund==='#haut';return{NR,L,mat,q:it.q||0,haut:h,grund,dk:h?0:mat==='leather'&&L.dark&&!NR?misch(grund,L.dark,.75):dunkel(grund,.3),licht:h?0:misch(grund,L.edge||'#ffffff',.7),trim:L.trim,metall:L.metal,mdk:dunkel(L.metal,.3),dick:mat==='leather'?0:1,form:!!Q.form/* PK3a: Güte an der Form, nur aus maler.js */,kaputt:!!(Q.form&&it.kaputt)}}
// nur für Arsenal-Sätze ohne eigenes Muster, wo ihr Bild leer ist
function panzerFarben(F,P,m,f){if(m.haut)return;const z=c=>f?dunkel(c,f):c;F[P]=z(m.grund);F[P+SCHATTEN]=z(m.dk)}
const hautFarben=(F,h,hd,l)=>{F[HAUT]=h;F[HAUT+HALB]=misch(h,hd,.5);F[HAUT+SCHATTEN]=hd;F[HAUT+LICHT]=hell(h,l)},tuchFarben=(F,c)=>{F[TUCH]=c;const s=F[TUCH+SCHATTEN]=dunkel(c,.27);F[TUCH+HALB]=misch(c,s,.5);F[TUCH+FALTE]=misch(c,s,.6);F[TUCH+LICHT]=hell(c,.13)};

// ── Punktfeld einer Lage ── m gesetzt, f Farbnummer, t Teil
// Der Teilespeicher (maler.js, PK2b) malt viele Stücke hintereinander: frei() gibt ein Feld zurück, danach darf es niemand mehr benutzen
const FREI=[];
class Feld{constructor(){const v=FREI.pop();if(v)return v;this.m=new Uint8Array(N);this.f=new Uint16Array(N);this.t=new Uint8Array(N);this.als=0;this.y0=H;this.y1=-1}
 frei(){const a=Math.max(0,this.y0-2)*B,b=Math.min(N,(this.y1+3)*B);this.m.fill(0,a,b);this.f.fill(0,a,b);this.t.fill(0,a,b);this.als=0;this.y0=H;this.y1=-1;FREI.push(this)}
 set(x,y,f){if(x<-OX+1||x>=B-OX-1||y<-OY+1||y>=H-OY-1)return;const r=y+OY,i=r*B+x+OX;this.m[i]=1;this.f[i]=f;this.t[i]=this.als;if(r<this.y0)this.y0=r;if(r>this.y1)this.y1=r}
 hat(x,y){return this.m[(y+OY)*B+x+OX]===1}
 von(){return Math.max(B,(this.y0-1)*B)}bis(){return Math.min(N-B,(this.y1+2)*B)}
 // einzelne Zacken weg, einzelne Kerben zu: ruhige Treppenstufen wie am Kopf
 glatt(){const m=this.m,z=[];for(let i=this.von(),e=this.bis();i<e;i++){const n=m[i-1]+m[i+1]+m[i-B]+m[i+B];if(m[i]&&n<=1)z.push(i,0);else if(!m[i]&&n>=3)z.push(i,1)}for(let k=0;k<z.length;k+=2){const i=z[k];m[i]=z[k+1];if(z[k+1]){const j=this.f[i-1]?i-1:this.f[i+1]?i+1:this.f[i-B]?i-B:i+B;this.f[i]=this.f[j];this.t[i]=this.t[j]}}return this}
 dicker(fn){const m=this.m,z=[];for(let i=this.von(),e=this.bis();i<e;i++)if(!m[i]&&(m[i-1]||m[i+1]||m[i-B]||m[i+B]))z.push(i);for(const i of z){const f=fn(i%B-OX,(i/B|0)-OY);if(f){m[i]=1;this.f[i]=f;this.t[i]=this.als;const r=i/B|0;if(r<this.y0)this.y0=r;if(r>this.y1)this.y1=r}}return this}}

// ── Formen rastern ──
const weich=(A,i,f)=>{const a=A[Math.max(0,i-1)],b=A[i],c=A[i+1],d=A[Math.min(A.length-1,i+2)];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))};
function vieleck(P,fn){let y0=1e9,y1=-1e9;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const c=y+.5,X=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>c)!==(b[1]>c))X.push((b[0]-a[0])*(c-a[1])/(b[1]-a[1])+a[0])}X.sort((a,b)=>a-b);for(let k=0;k+1<X.length;k+=2)for(let x=Math.ceil(X[k]-.5);x+.5<X[k+1];x++)fn(x,y)}}
// Glied: ruft fn(x,y,{u Weg ab Anfang, len, s quer (+ vorn), h halbe Breite an der Stelle}), gibt die Ortsfunktion zurück
function glied(p,q,vorn,hint,k0,k1,fn){const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,ex=dx/l,ey=dy/l,nx=ey,ny=-ex,c0=k0||vorn[0],c1=k1||Math.max(vorn[4],hint[4]),P=[],pt=(u,s)=>P.push([p.x+ex*u+nx*s,p.y+ey*u+ny*s]);
 for(let i=0;i<5;i++){pt(l*(i/4),i?vorn[i]:Math.max(vorn[0],c0*.75));if(i<4)for(let k=1;k<4;k++)pt(l*(i+k/4)/4,weich(vorn,i,k/4))}pt(l+c1*.72,c1*.72);pt(l+c1,0);pt(l+c1*.72,-c1*.72);for(let i=4;i>=0;i--){if(i<4)for(let k=3;k>0;k--)pt(l*(i+k/4)/4,-weich(hint,i,k/4));pt(l*(i/4),-(i?hint[i]:Math.max(hint[0],c0*.75)))}pt(-c0*.72,-c0*.72);pt(-c0*.9,0);pt(-c0*.72,c0*.72);
 vieleck(P,(x,y)=>fn(x,y,ort(x,y)));function ort(x,y){const a=x+.5-p.x,b=y+.5-p.y,u=a*ex+b*ey,s=a*nx+b*ny,t=cl(u/l,0,1)*4,i=Math.min(3,t|0),f=t-i;return{u,len:l,s,h:weich(s>=0?vorn:hint,i,f)}}return ort}
// Schatten liegt wie am Kopf links (hinten): am senkrechten Glied auf der linken Seite, am waagrechten unten
const imSchatten=(p,q,o,b=1.7)=>{const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l,v=nx*-.8+ny*.6,s=v>=0?o.s:-o.s;return s>o.h-b};
const imLicht=(p,q,o,b=1.9)=>{const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,v=dy/l*-.8-dx/l*.6,s=v>=0?-o.s:o.s;return s>o.h-b-1&&s<=o.h-b+.4};
// Wo auf dem Körper liegt der Punkt? s quer (-1..1, vorn 0 = Brustbein, hinten 0 = Wirbelsäule), st = wie stark gestaucht
const brustQuer=(t,S)=>{const x=Math.min(nz(t),360-nz(t)),y=x>90?180-x:x,Q=FORM.quer[x>90?1:0];let i=0;while(i<4&&Q[i+1][0]<y)i++;const[a,p]=Q[i],[b,q]=Q[i+1],st=S?FORM.querStatur(S,y,x>90):0;return(p+(q-p)*(y-a)/(b-a)+st)*(sinG(t)<0?-1:1)};
const winkelTex=(t,S)=>{const v=Math.asin(cl(brustQuer(t,S),-1,1));return cosG(t)<0?Math.PI-v:v},lage=(x,l,r,psi)=>{const u=cl((x+.5-(l+r+1)/2)/((r-l+1)/2),-.999,.999),t=psi+Math.acos(u),v=Math.sin(t)>0,s=v?Math.cos(t):-Math.cos(t);return{u,vorn:v,s,st:Math.abs(Math.sin(t))/Math.sqrt(1-u*u)}};

// ── Richtung ── Winkel in Grad: 0 vorn, 45 halb vorn, 90 Seite (Blick nach rechts), 135 halb hinten, 180 hinten; 180 bis 360 dasselbe nach links
const vonHinten=a=>{const t=a.koerperDreh;return t!=null?Math.abs(nz(t)-180)<25:Math.sin(a.a||0)<-.42},basis=a=>a.koerperDreh!=null?nz(a.koerperDreh):Math.sin(a.a||0)<-.42?180:Math.sin(a.a||0)>.8?0:45;
const ansicht=t=>{const c=cosG(t);return c>.39?'vorn':c<-.39?'hinten':'seite'};
// Der Hals dreht höchstens 75 Grad gegen den Rumpf
const HALS=75,KS=[[0,0],[45,0],[90,64],[135,64],[180,180]],kopfWinkel=(t0,t)=>{const links=t0>180,x=links?360-t0:t0;let v=0;for(let i=1;i<5;i++)if(x<=KS[i][0]){const[p,a]=KS[i-1],[q,b]=KS[i];v=a+(b-a)*(x-p)/(q-p);break}const y=links?360-t:t;if(y<=180)v=cl(v,y-HALS,y+HALS);return links?-v:v};

// ── Ellbogen: die eine Stelle ── (Thomas, 28.12.2026, „ganz wichtig“) Er zeigt immer nach hinten, die Armbeuge nach vorn. beuge: 1 = nach rechts gewandt, -1 = nach links; von vorn und hinten ist der Arm fast gerade, der Ellbogen steht leicht nach außen
const beuge=(seite,t,umdrehen)=>{const v=voll(sinG(t));if(umdrehen&&cosG(t)<0)return v*(1+.55*cosG(t));/* die Hände liegen vor dem Bauch */const aussen=-cosG(t)*(seite==='r'?1:-1);return v+(1-Math.abs(v))*.35*(aussen<0?1:-1)};
// Knick wie limbJoint in arena.js, für einen Mann, der nach rechts schaut
function knick(p,q,l){const dx=q.x-p.x,dy=q.y-p.y,w=Math.hypot(dx,dy);if(w>=l*2-.2)return{x:(p.x+q.x)/2,y:(p.y+q.y)/2};const d=cl(w,.01,l*2-.05),a=Math.atan2(dy,dx)+Math.acos(cl(d/(2*l),-1,1));return{x:p.x+Math.cos(a)*l,y:p.y+Math.sin(a)*l}}
// elbow: Ellbogen einer Haltung, die ihn selbst bestimmt (Bogenarm, FS), gerechnet für Blick nach rechts; sonst der Knick
function ellbogen({root,target,seite,winkel,elbow,umdrehen}){const c=beuge(seite,winkel,umdrehen),e=elbow||knick(root,target,FORM.knochen),mx=(root.x+target.x)/2,my=(root.y+target.y)/2;return{x:mx+(e.x-mx)*c,y:my+(e.y-my)*c}}

// ── Umdrehen ── Regel für die Waffenhand: Der Mann dreht sich über die Seite, bis man den Rücken sieht. Dabei führt er beide Hände vor dem Bauch zusammen, vom Rücken verdeckt, und nimmt Waffe und Schild in die andere Hand. Danach ist er das genaue Spiegelbild. wenden(0..1) gibt Blick und Winkel
const wenden=(u,nachLinks=true)=>{const t=glatt(u)*270,h=t<135;return{umdrehen:true,koerperDreh:h?45+t:315-t,a:h===nachLinks?0:Math.PI}};
const RU=(typeof module==='object'&&module.exports?require('./ruestung.js'):W.MG.figurRuestung)({misch,dunkel,hell,cl,B,N});

const PIX=new WeakMap(),pixel=b=>b.c.getContext('2d').getImageData(0,0,b.w,b.h).data;
// ════════ Eine Figur ════════
const BREITKOPF=/^(axe|mace|club|hammer)$/;
class Figur{
 constructor(a,Q){this.a=a;this.Q=Q;this.th=this.th0=basis(a);this.spin=null;this.lang=1/* Waffe zeigt auf den Betrachter zu: im Bild kürzer */;this.lagen=[];this.gelenke={};this.beine={};this.beinM={};this.radius={l:10,r:10.5};this.zeichen=null;this.zl=null;this.um=null;this.wartet=true;this.einmal=false/* true: Felder gleich zurückgeben, rumpfM gilt dann nicht */}
 stoffe(it){return stoffe(it,this.Q)}waffeHinten(){return!!this.a.umdrehen&&!vonHinten(this.a)&&cosG(this.th)<-.09}
 get winkel(){return this.th}get kopf(){return this.spin!=null?kopfWinkel(this.th,this.th):kopfWinkel(this.th0,this.th)}
 fern(s){const v=sinG(this.th);return s==='r'?v<-.02:v>=-.02}rFern(){return sinG(this.th)<-.02}zeigtRuecken(){return cosG(this.th)<-.09}
 // ── Lage ablegen ── o: {fern: gehört zum hinteren Arm, dunkel: Umriss auch innen dunkel, fernBis: bis zu dieser Zeile dunkle Kante}
 lege(name,seite,T,farben,z,o={}){const m=T.m,A=T.von(),E=T.bis(),zahlT=new Uint32Array(TEIL.length+1),zahlR=new Uint32Array(TEIL.length+1),R=[];let n=0;for(let i=A;i<E;i++){if(m[i]){n++;zahlT[T.t[i]+1]++}else{const j=m[i-1]?i-1:m[i+1]?i+1:m[i-B]?i-B:m[i+B]?i+B:0;if(j){R.push(i,T.t[j]);zahlR[T.t[j]+1]++}}}
  for(let k=1;k<=TEIL.length;k++){zahlT[k]+=zahlT[k-1];zahlR[k]+=zahlR[k-1]}const an=ansicht(this.th),links=this.rFern(),L={name,seite,ebene:this.lagen.length,z,winkel:this.th,ansicht:an,links,punkte:new Uint16Array(n),nr:new Uint16Array(n),rand:new Uint16Array(R.length/2),farben,teile:[],...o};
  for(let k=1;k<TEIL.length;k++)if(zahlT[k+1]>zahlT[k])L.teile.push({name:TEIL[k],seite,ansicht:an,von:zahlT[k],bis:zahlT[k+1],randVon:zahlR[k],randBis:zahlR[k+1]});
  for(let i=A;i<E;i++)if(m[i]){const k=zahlT[T.t[i]]++;L.punkte[k]=i;L.nr[k]=T.f[i]}for(let k=0;k<R.length;k+=2)L.rand[zahlR[R[k+1]]++]=R[k];this.lagen.push(L);if(this.einmal)T.frei();return L}
 // Farben einer Lage, mit Platz für die Bilder der Arsenal-Sätze
 palette(){const Q=this.Q,F=[],K=new Map(),K2=new Map();let n0=BILD;F.rollen=[];return{F,
  /* Farbe aus ruestung.js, T = ihre Töne, f = Verdunklung am hinteren Glied */ton(T,c,f){let n=K2.get(c);if(n==null){n=n0++;K2.set(c,n);F[n]=f?dunkel(c,f):c;F.rollen[n]=RU.rolle(T,c)}return n},
  punkt(b,u,v){if(!b||b.leer)return null;let d=PIX.get(b);if(!d)PIX.set(b,d=(Q.pixel||pixel)(b));const x=Math.floor(u)+Math.round(b.ox),y=Math.floor(v)+Math.round(b.oy);if(x<0||y<0||x>=b.w||y>=b.h)return null;const o=(y*b.w+x)*4;return d[o+3]<128?null:'#'+((1<<24)|(d[o]<<16)|(d[o+1]<<8)|d[o+2]).toString(16).slice(1)},
  bildNr(c,t){const k=c+t;let n=K.get(k);if(n==null){n=n0++;K.set(k,n);F[n]=c;F.rollen[n]=ROLLE[t]}return n}}}
 // Je näher am Betrachter, desto heller: von vorn und hinten sind beide Seiten gleich, sonst ist die hintere dunkler
 ton(o,nah,far){const f=.5-.5*nah;return far?{skin:o.skin,skinShade:misch(o.skin,o.skinShade,f)}:{skin:misch(o.skin,o.skinShade,f),skinShade:o.skinShade}}
 nah(s){return voll(sinG(this.th))*(s==='r'?1:-1)}
 // ── Schultern ── wandern auf einem Kreis um die Rumpfmitte
 schulter(side,alt,chest){const t=this.th,c=-voll(cosG(t)),w=alt.x-chest.x+(side==='r'?1.5:-1),x=w*c;this.radius[side]=Math.abs(w);return{x:chest.x+x-(c<0&&this.fern(side)?Math.sign(x)*2.2*-c*Math.abs(voll(sinG(t))):0),y:alt.y}}
 // ── Hände ── hängende Arme wandern mit ihrer Schulter; schlägt, sticht oder blockt er, bleibt die Hand genau, wo der Kampf sie hat, und die Schulter dreht sich mit vor (höchstens bis zur Seitenansicht)
 haende(o){const{a,w,chest,s0,gait0,beide,schild}=o,R0=FORM.reich;let{main,off,winkel}=o;main={...main};off={...off};const frei=a.koerperDreh!=null,spin=a.swingKind==='spin'&&a.swing>0;
  if(spin){const u=cl(o.swing/.611,0,1),n=cl((o.swing-.611)/.389,0,1);this.spin=u*360;this.th=nz(!frei?45+43*(o.swing<.611?u:1-n)-u*360:this.th0-u*360)}
  const wo=()=>['r','l'].map(s=>this.schulter(s,s0(s),chest)),aktiv=a.wind>0||a.swing>0||a.block||a.guardTime>0||a.shieldBashTimer>0||a.practiceResponse||o.fest/* PK5: Hand am Amboss, am Beutel, an der Peitsche */;let[R,L]=wo();const S=frei?voll(sinG(this.th0)):1;
  if(!spin){const r0=s0('r'),l0=s0('l'),k=(h,g)=>aktiv&&!frei?glatt(Math.hypot(h.x-g.x,h.y-g.y)/14):0,km=1-k(main,gait0.m),ko=1-k(off,gait0.o),dr=R.x-r0.x-1.5*(R.x>chest.x?1:-1),dl=L.x-l0.x-(L.x>chest.x?1:-1);
   if(beide){const d=(dr+dl)/2;main.x+=d;off.x+=d;if(Math.abs(S)<1||S<0)for(const h of[main,off])h.x=chest.x+(h.x-chest.x)*S}
   else{const zu=(h,r,d,m)=>{h.x+=d*m;const v=h.x-r.x;h.x+=v*(S-1)*(aktiv&&!frei?0:1)};zu(main,R,dr*(schild&&dr<0&&BREITKOPF.test(w.id)?.35:1)/* PK7a: sonst liegt der breite Waffenkopf im Stehen und Gehen genau auf dem Schild */,km);zu(off,L,dl*(schild&&dl>0?.45:1),ko);const c=voll(cosG(this.th0)),v=(a.state==='move'?1.6:3.6)*Math.max(0,c)*S;/* halb vorn hängt der hintere Arm etwas weiter vor */if(S>0&&!schild)off.x+=v*ko;else if(S<0)main.x+=v*km}
   if(S<1&&w.id!=='fist'){const x=Math.cos(winkel)*S,y=Math.sin(winkel);this.lang=Math.max(.3,Math.hypot(x,y));winkel=Math.atan2(y,x)}
   if(!frei&&this.th0===45&&aktiv){let t=45;const weit=()=>Math.hypot(main.x-R.x,main.y-R.y)>R0;while(t<88&&weit()){this.th=++t;[R,L]=wo()}}}
  if(!spin)this.haengen(o,main,off,R,L,aktiv);
  for(const[h,r]of[[main,R],[off,L]]){const dx=h.x-r.x,dy=h.y-r.y,d=Math.hypot(dx,dy);if(d>R0+.4&&!beide){h.x=r.x+dx/d*R0;h.y=r.y+dy/d*R0}}
  this.hand={main:{...main},off:{...off}};this.wurzel={r:R,l:L};this.spuelen();return{main,off,winkel}}
 // Im Stehen hängt der hintere Arm unter seiner Schulter, die Hand am Oberschenkel. Gehen, Kampf, Schild und beide Hände am Schaft bleiben. Beim Umdrehen kommen beide Hände vor den Bauch
 haengen({a,chest,beide,schild},main,off,R,L,aktiv){const t=this.th,Sv=voll(sinG(t)),geht=cl((a.moveSpeed||0)/14,0,1),H=[[main,R,'r'],[off,L,'l']],{vor,tief}=FORM.haengt;
  if(!beide&&!aktiv&&!a.koerperHand)for(const[h,r,s]of H){if(!this.fern(s)||s==='l'&&schild)continue;const w=cl((h.y-r.y-19)/4,0,1)*(1-geht)*Math.abs(Sv);h.x+=(r.x+vor*Sv-h.x)*w;h.y+=(r.y+tief-h.y)*w}
  if(a.koerperHand)for(const[h,r,s]of H){const q=a.koerperHand[s];if(q){h.x=r.x+q[0];h.y=r.y+q[1]}}/* Hand von Hand gestellt, gegen die Schulter: nur Prüfbögen */
  if(a.umdrehen){const n=glatt((105-Math.abs(180-t))/60);if(n>0){const x=chest.x*(1-n)+12*Math.abs(sinG(t)),y=chest.y+22;for(const h of[main,off]){h.x+=(x-h.x)*n;h.y+=(y-h.y)*n}if(schild&&vonHinten(a))off.x-=8*n/* arena.js rückt den Schild von hinten 8 Punkte zur Seite */}}}
 // Wie hoch ist der Oberarm gehoben? 0 hängt, 1 über der Schulter
 gehoben(s){const r=this.wurzel?.[s],h=this.hand?.[s==='r'?'main':'off'];if(!r||!h)return 0;const dx=h.x-r.x,dy=h.y-r.y,d=cl(Math.hypot(dx,dy),.01,27.9),q=Math.sqrt(196-d*d/4)/d,e=dy/2+dx*q*beuge(s,this.th,this.a.umdrehen);return glatt((.45-e/14)/1.05)}
 // Teil, das absteht: eigene Lage mit eigenem dunklem Umriss
 anbau(V,fn,far,seite,z,T0){const T=new Feld(),P=this.palette(),f=far?.16:0;let n=0;T.als=tn.anbau;vieleck(V,(x,y)=>{const c=fn(x,y);if(c){T.set(x,y,P.ton(T0,c,f));n++}});if(n)this.lege('anbau',seite,RU.ruhig(T,P.F),P.F,z,{dunkel:true,fern:!!far})}
 // Beine und Umhang warten, bis die Drehung feststeht
 spuelen(){if(!this.wartet)return;this.wartet=false;if(this.um)this.umhangLage(false);const L=this.beine;for(const s of sinG(this.th)>=-.02?['l','r']:['r','l'])if(L[s])this.beinRichten(L[s],L[s==='l'?'r':'l'])}
 fertig(){this.spuelen();return this}
 // ── Bein mit Fuß ──
 bein(o){this.beine[o.side]={...o,hip:{...o.hip},knee:{...o.knee},foot:{...o.foot}}}
 beinRichten(o,p){const t0=this.th0,S=o.a.koerperDreh!=null?voll(sinG(t0)):1,C=-voll(cosG(t0)),a=o.a,geht=a.state==='move'&&a.moveSpeed>1.5,sp=this.spin!=null?cosG(this.spin):1,ex=q=>cl(q.foot.x-q.hip.x,-3,3)*(geht?0:1),stand=q=>Math.abs(q.foot.x-q.hip.x)<=4,vor={},quer={};
  const q=!p||geht||stand(o)&&stand(p)?0:glatt(-C)/* Kampfstand: der vordere Fuß bleibt vorn */,um=k=>{const e=ex(o)*(k==='hip'?0:k==='knee'?.5:1),lat=o.hip.x+e,fwd=o[k].x-lat,f2=p?p[k].x-p.hip.x-ex(p)*(k==='hip'?0:k==='knee'?.5:1):fwd,F=fwd+(f2-fwd)*q;vor[k]=F;quer[k]=lat;return{x:(lat*C+F*S)*sp,y:o[k].y+(p?(p[k].y-o[k].y)*q:0)}};
  const v=S*sp,g=Math.abs(v),kk=.5+.5*g,sg=v<0?-1:1,F={hip:um('hip'),knee:um('knee'),foot:um('foot')},s=o.side,far=this.fern(s),G=s.toUpperCase(),sv=voll(sinG(this.th)),cv=voll(cosG(this.th)),rechts=s==='r'?1:-1;
  for(const[k,n]of[['hip','huefte'],['knee','knie'],['foot','fuss']])this.gelenke[n+G]={...F[k],z:rechts*Math.max(1.5,Math.abs(quer[k]))*sv+vor[k]*cv};
  this.beinMalen({...o,...this.ton(o,this.nah(s),far),...F,tilt:(q>.5&&p?p.tilt:o.tilt)*v,pivot:(o.pivot||0)*sg,far,links:v<0,fx:x=>sg*((x-2.1)*kk+2.1*g),fi:x=>(sg*x-2.1*g)/kk+2.1})}
 beinMalen(o){const{hip,knee,foot,mk,thin:d,skin,skinShade,far}=o,T=new Feld(),Q=this.Q,P=this.palette(),F=P.F,f=far?.16:0,s=o.seite||(far?'l':'r')/* PK3b: Arsenal-Sätze sind links und rechts verschieden */,vz=o.links?-1:1;this.beinM[o.side]={hip,knee,d};
  const h=far?skinShade:skin,hd=far?dunkel(skinShade,.2):skinShade,mt=o.rt&&stoffe(o.rt,Q),ms=o.rsh&&stoffe(o.rsh,Q);hautFarben(F,h,hd,.2);if(mt)panzerFarben(F,PANZER,mt,f);if(ms)panzerFarben(F,PANZER2,ms,f);
  let{V,R,v,r,k0,k1}=FORM.bein(d,mk);if(o.links){[V,R]=[R,V];[v,r]=[r,v]}
  const fo=(x,y,e)=>{let c=imSchatten(hip,knee,e)?HAUT+SCHATTEN:HAUT;if(mt){const r=this.stahl(mt,o.rt,hip,knee,e,s+'t',7,f,mt.kaputt||mt.form&&mt.NR?0:c,PANZER,P);if(r)return r}if(c===HAUT&&(MUSKEL.muskelSchenkel(cl(e.u/e.len,0,1),cl(e.s/(e.h||1),-1,1)*vz,mk)||imSchatten(hip,knee,e,2.7)))c=HAUT+HALB;return c};
  const fu=(x,y,e)=>{let c=imSchatten(knee,foot,e)?HAUT+SCHATTEN:HAUT;if(ms){const r=this.stahl(ms,o.rsh,knee,foot,e,s+'sh',6,f,ms.kaputt||ms.form&&ms.NR?0:c,PANZER2,P);if(r)return r}if(c===HAUT){const l=MUSKEL.muskelWade(cl(e.u/e.len,0,1),cl(e.s/(e.h||1),-1,1)*vz,mk);c=l===-1&&!far?HAUT+LICHT:l===1||imSchatten(knee,foot,e,2.6)?HAUT+HALB:HAUT}return c};
  let ortU=null;T.als=tn.schenkel;const ortO=glied(hip,knee,V,R,k0,k1,o.oben===false?()=>{}:(x,y,e)=>T.set(x,y,fo(x,y,e)));T.als=tn.wade;if(o.unten)ortU=glied(knee,foot,v,r,0,0,(x,y,e)=>T.set(x,y,fu(x,y,e)));T.glatt();
  if(mt?.dick||ms?.dick)T.dicker((x,y)=>{const a=ortO(x,y),b=ortU&&ortU(x,y),unten=b&&b.u>-1&&(a.u>a.len-1||Math.abs(b.s)-b.h<Math.abs(a.s)-a.h),e=unten?b:a,m=unten?ms:mt;if(!m?.dick||e.u<-1||unten&&e.u>e.len-1)return 0;T.als=unten?tn.wade:tn.schenkel;const c=unten?fu(x,y,e):fo(x,y,e);return(m.kaputt||m.form&&m.NR)&&c<BILD?0:c});
  if(o.fuss){const c=Math.cos(o.tilt||0),s=Math.sin(o.tilt||0),pv=o.pivot||0,E=FORM.fuss.map(([x,y])=>{x=o.fx(x)-pv;return[foot.x+pv+x*c-y*s,foot.y+x*s+y*c]}),zu=!!o.rf,led=zu&&stoffe(o.rf,Q);if(zu){const lc=KLEID.schuh(led),z=c=>far?dunkel(c,.16):c;F[SCHUH]=z(lc);F[SCHUH+SCHATTEN]=z(dunkel(lc,.3))}F[SCHUH+TIEF]=KLEID.sohle;F[BAND]=KLEID.riemen;T.als=tn.fuss;
   vieleck(E,(x,y)=>{const a=x+.5-foot.x-pv,b=y+.5-foot.y,ly=-a*s+b*c,lx=o.fi(a*c+b*s+pv);let f=ly>1.9?SCHUH+TIEF:zu?(ly>.9||lx<-1.6?SCHUH+SCHATTEN:SCHUH):lx<-1.8?HAUT+SCHATTEN:HAUT;if(!zu&&!o.a.unarmored&&lx>=1&&lx<2.6)f=BAND;T.set(x,y,f)})}
  if(o.rt||o.rsh||o.rf)RU.ruhig(T,F,[h,hd,F[HAUT+HALB],F[HAUT+LICHT],KLEID.riemen]);
  this.lege('bein',o.side,T,F,this.gelenke['huefte'+o.side.toUpperCase()].z);RU.abBein(this,o)}
 // Punkt der Rüstung am Glied
 stahl(m,it,p,q,e,teil,breite,f,haut,P0,P){if(m.kaputt&&RU.loch(e,teil))return haut;const c=RU.glied(m,p,q,e,teil);return c===undefined?KLEID.glied(m,it,p,q,e,teil,breite,f,haut,P0,P):c===null?haut:P.ton(RU.toene(m),c,f)}
 // ── Arm mit Schulterstück und Hand ──
 arm(o){const side=o.side,sn=o.seite||side/* PK3b */,t=this.th,root={...o.root},target={...o.target},elbow=o.stueck?{...o.elbow}/* Stück für den Teilespeicher: Gelenke und Lage stehen schon fest */:ellbogen({root,target,seite:side,winkel:t,elbow:o.elbow,umdrehen:this.a.umdrehen}),nah=this.nah(side),far=o.stueck?!!o.far:this.fern(side)||!this.zeichen/* liegt hinter dem Rumpf */,back=Math.abs(t-180)<60,verdeckt=this.zeichen&&this.waffeHinten()?this.rumpfM:null/* greift er vor den Bauch, liegen Unterarm und Hand hinter dem Rücken */;this.armGelenke(side,root,elbow,target);
  const{skin,skinShade}=this.ton(o,nah,far),{thin:d,mk,flex}=o,T=new Feld(),Q=this.Q,P=this.palette(),F=P.F,f=far?.16:0,h=far?skinShade:skin,hd=far?dunkel(skinShade,.2):skinShade,mo=o.rua&&stoffe(o.rua,Q),mu=o.rfa&&stoffe(o.rfa,Q);let ortO=null,ortU=null;
  hautFarben(F,h,hd,.28);F[BAND]=KLEID.armband;if(mo)panzerFarben(F,PANZER,mo,f);if(mu)panzerFarben(F,PANZER2,mu,f);
  // kurzer Ärmel, der hintere dunkler: Schatten links, Saum unten, eine Falte
  const tuch=!!o.tuch&&(!mo||mo.kaputt)/* PK3a: unter dem Loch der Ärmel */,bisU=verdeckt?1:far?FORM.aermel.fern:FORM.aermel.nah;if(tuch)tuchFarben(F,dunkel(o.tuch,(.5-.5*nah)*.36));if(o.tuch)F[TUCH+TIEF]=dunkel(dunkel(o.tuch,.36),.27);
  const aermel=(x,y,e)=>{if(!tuch||e.u>e.len*bisU)return 0;if(e.u>e.len*bisU-1.3||imSchatten(root,elbow,e))return TUCH+SCHATTEN;const q=e.s/(e.h||1),u=e.u/e.len;return imSchatten(root,elbow,e,2.7)||u>.2&&Math.abs(q-.1+u*.5)<.13?TUCH+HALB:!far&&mk>.4&&((q-.3)/.4)**2+((u-.12)/.12)**2<1?TUCH+LICHT:TUCH};
  const{V,R,v,r,k0,k1}=FORM.arm(d,mk,flex),bg=beuge(side,t,this.a.umdrehen);for(const[A,Z]of[[V,R],[v,r]])A.forEach((x,i)=>{const m=(x+Z[i])/2,h=(x-Z[i])/2*bg;A[i]=m+h;Z[i]=m-h});/* Bizeps auf der Seite der Armbeuge */
  const fo=(x,y,e)=>{if(mo?.kaputt){const r=this.stahl(mo,o.rua,root,elbow,e,sn+'ua',6,f,0,PANZER,P);if(r)return r}const st=aermel(x,y,e);if(st)return st;const sch=imSchatten(root,elbow,e);if(mo&&!mo.kaputt){const r=this.stahl(mo,o.rua,root,elbow,e,sn+'ua',6,f,sch?HAUT+SCHATTEN:HAUT,PANZER,P);if(!mo.form||r>=BILD)return r}/* PK3b: blanker Arm im Satz behält seine Muskeln */if(sch)return HAUT+SCHATTEN;const l=MUSKEL.muskelArm(cl(e.u/e.len,0,1),cl(e.s/(e.h||1),-1,1),far?mk*.6:mk,flex,bg);return l===2?HAUT+SCHATTEN:l===1||imSchatten(root,elbow,e,2.7)?HAUT+HALB:l===-1&&!far?HAUT+LICHT:HAUT};
  const fu=(x,y,e)=>{let c=imSchatten(elbow,target,e,1.4)?HAUT+SCHATTEN:HAUT;if(mu){const r=this.stahl(mu,o.rfa,elbow,target,e,sn+'fa',5,f,mu.kaputt||mu.form&&mu.NR?0:c,PANZER2,P);if(r)return r}if(e.u>e.len-4.6&&e.u<e.len-2.4&&!o.a.unarmored)return BAND;if(ortO&&flex>.3&&e.u>1.5&&Math.abs(e.s)>e.h-1.05){const q=ortO(x,y);if(q.u>0&&q.u<q.len&&Math.abs(q.s)<q.h-.6)return HAUT+SCHATTEN}/* liegt der Unterarm vor dem Oberarm, trennt sie eine Falte */if(c===HAUT&&(MUSKEL.muskelUnterarm(cl(e.u/e.len,0,1),cl(e.s/(e.h||1),-1,1)*(bg<0?-1:1),mk)||imSchatten(elbow,target,e,2.3)))c=HAUT+HALB;return c};
  const obenAls=e=>T.als=e.u<FORM.schulterBis?tn.schulter:tn.oberarm;
  if(o.oben)ortO=glied(root,elbow,V,R,k0,k1,(x,y,e)=>{obenAls(e);T.set(x,y,fo(x,y,e))});T.als=tn.unterarm;if(o.unten)ortU=glied(elbow,target,v,r,0,0,(x,y,e)=>T.set(x,y,fu(x,y,e)));T.glatt();
  const kappe=o.oben&&o.rs&&ortO?new Feld():null,ms=kappe&&stoffe(o.rs,Q),kL=ms&&RU.kappe(ms);if(kappe)for(let i=T.von(),E=T.bis();i<E;i++)if(T.m[i]){const x=i%B-OX,y=(i/B|0)-OY;if(ortO(x,y).u<kL)kappe.set(x,y,1)}
  if(tuch&&!mo&&ortO)T.dicker((x,y)=>{const e=ortO(x,y);obenAls(e);return e.u<-2||e.u>e.len*bisU||Math.abs(e.s)<e.h||Math.abs(e.s)>e.h+1.7?0:e.u>e.len*bisU-1.3||e.s<0===elbow.y>root.y?TUCH+SCHATTEN:TUCH});
  if(mo?.dick||mu?.dick)T.dicker((x,y)=>{const a=ortO&&ortO(x,y),b=ortU&&ortU(x,y),unten=b&&(!a||b.u>-1&&(a.u>a.len-1||Math.abs(b.s)-b.h<Math.abs(a.s)-a.h)),e=unten?b:a,m=unten?mu:mo;if(!m?.dick||unten&&e.u>e.len-1||!unten&&e.u<-3.4)return 0;if(unten)T.als=tn.unterarm;else obenAls(e);const c=unten?fu(x,y,e):fo(x,y,e);return(m.kaputt||m.form&&m.NR)&&c<BILD?0:c});
  // Schulterstück: die Kappe des Oberarms selbst, einen Punkt dicker, mit Lippe am unteren Rand
  if(kappe){const m=ms,G=kappe,bild=m.NR&&!m.form&&m.NR.bild(o.rs,side+'s',{hinten:back});panzerFarben(F,SCHULTER,m,f);if(f)F[HAUT+TIEF]=dunkel(h,f);G.dicker((x,y)=>ortO(x,y).u<kL?1:0);const K={L:kL,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9},alle=[];for(let i=G.von(),E=G.bis();i<E;i++)if(G.m[i]){const x=i%B-OX,y=(i/B|0)-OY;alle.push(x,y);K.x0=Math.min(K.x0,x);K.x1=Math.max(K.x1,x);K.y0=Math.min(K.y0,y);K.y1=Math.max(K.y1,y)}
   T.als=tn.schulter;for(let j=0;j<alle.length;j+=2){const x=alle[j],y=alle[j+1];if(m.kaputt&&RU.lochSchulter(x,y,K))continue;const c=RU.schulter(m,x,y,ortO(x,y),K,sn,back);if(c===null&&m.form)continue;/* PK3b: nur ein Riemen, darunter der Arm */T.set(x,y,c===undefined?KLEID.schulter(m,bild,x,y,K,f,SCHULTER,P):c===null?HAUT+(f?TIEF:GRUND):P.ton(RU.toene(m),c,f))}}
  if(o.hand)this.haendeMalen(T,target);if(verdeckt)for(let i=T.von(),E=T.bis();i<E;i++)if(T.m[i]&&verdeckt[i]){const e=ortO?ortO(i%B-OX,(i/B|0)-OY):null;if(!e||e.u>e.len-1||Math.abs(e.s)>e.h+.6)T.m[i]=0}
  if(o.tuch&&far&&!o.stueck)this.streifen(o,T);if(o.rs||o.rua||o.rfa)RU.ruhig(T,F,[h,hd,F[HAUT+HALB],F[HAUT+LICHT]]);
  this.lege('arm',side,T,F,this.gelenke[(o.oben?'schulter':'hand')+side.toUpperCase()].z,{fern:far,oben:!!o.oben,unten:!!o.unten,nachRumpf:!!this.zeichen});RU.abArm(this,{...o,root,elbow,target,far})}
 // Tiefe am Arm: die Schulter liegt auf dem Kreis um die Rumpfmitte. Was einem Knochen im Bild an Länge fehlt, geht in die Tiefe: der Ellbogen vom Betrachter weg, die Hand zu ihm hin (von hinten umgekehrt, von der Seite gar nicht)
 armGelenke(s,r,e,h){const c=voll(cosG(this.th)),L=FORM.knochen,G=s.toUpperCase(),t=(p,q)=>Math.sqrt(Math.max(0,L*L-(q.x-p.x)**2-(q.y-p.y)**2)),z=this.radius[s]*this.nah(s),ze=z-c*t(r,e);this.gelenke['schulter'+G]={...r,z};this.gelenke['ellbogen'+G]={...e,z:ze};this.gelenke['hand'+G]={...h,z:ze+c*t(e,h)}}
 haendeMalen(T,t){T.als=tn.hand;const x=Math.round(t.x),y=Math.round(t.y);for(let b=-2;b<=2;b++)for(let a=-3;a<=2;a++){if((a===-3||a===2)&&(b===-2||b===2))continue;T.set(x+a,y+b,b===2||a===-3?HAUT+SCHATTEN:HAUT)}}
 // Faust über dem Griff. Die hintere Hand liegt hinter dem Rücken und fällt dann weg
 faust(t,ap=this.a.g.appearance){const ha=this.hand,s=ha&&Math.hypot(t.x-ha.off.x,t.y-ha.off.y)<Math.hypot(t.x-ha.main.x,t.y-ha.main.y)?'l':'r',far=this.fern(s),M=this.rumpfM;if(far&&this.zeigtRuecken()&&M&&[-3,0,3].some(d=>[-2,0,2].some(e=>M[(Math.round(t.y)+e+OY)*B+Math.round(t.x)+d+OX])))return;
  const T=new Feld(),F=this.palette().F;hautFarben(F,misch(ap.skin,ap.shade,.5-.5*this.nah(s)),far?dunkel(ap.shade,.2):ap.shade,.28);this.haendeMalen(T,t);this.lege('faust',s,T,F,this.gelenke['hand'+s.toUpperCase()]?.z??0,{fern:far})}
 // Schaut vom Arm hinter dem Rumpf nur ein schmaler Streifen Haut hervor, wird er Tuch: erst je Zeile gezählt, dann als Stück (drei Zeilen oder Spalten hintereinander je drei Punkte bleiben Arm)
 streifen(o,T){const m=o.panzer&&stoffe(o.panzer,this.Q),D=m&&m.dick&&!m.haut?2:1/* wie dick der Panzer aufträgt */,Q=this.zeilen(o),c=TUCH+TIEF,haut=i=>{const f=T.f[i];return f===HAUT||f===HAUT+HALB||f===HAUT+SCHATTEN};
  for(const s of[-1,1]){let G=[],max=0;const zu=()=>{for(const[x,y,n]of G)if(max<3||n<2)T.f[(y+OY)*B+x+OX]=c;G=[];max=0};for(const q of Q){if(q.y>-28)break;let n=0;const g0=G.length;for(let x=s<0?q.l-D-1:q.r+D+1;Math.abs(x)<60;x+=s)if(T.hat(x,q.y)&&haut((q.y+OY)*B+x+OX)){n++;G.push([x,q.y])}for(let i=g0;i<G.length;i++)G[i][2]=n;if(n>2)max++;if(!n)zu()}zu()}
  const offen=new Set();for(const q of Q){if(q.y>-28)break;for(let x=-60;x<60;x++)if((x<q.l-D||x>q.r+D)&&T.hat(x,q.y)&&haut((q.y+OY)*B+x+OX))offen.add((q.y+OY)*B+x+OX)}
  while(offen.size){const S=new Set(),L=[offen.values().next().value];offen.delete(L[0]);while(L.length){const i=L.pop();S.add(i);for(const d of[-1,1,-B,B,-B-1,-B+1,B-1,B+1])if(offen.delete(i+d))L.push(i+d)}let gut=false;for(const d of[1,B]){const R=new Set();for(const i of S)if(S.has(i+d)&&S.has(i+2*d))R.add(d===1?i/B|0:i%B);for(const k of R)if(R.has(k+1)&&R.has(k+2))gut=true}if(!gut)for(const i of S)T.f[i]=c}}
 // ── Umriss des Rumpfs ── Zeile für Zeile {y, l, r, m Mitte, a halbe Breite von vorn, fl, fr genauer Rand}, Breite aus torsoStatur, Tiefe aus FORM.tiefe
 zeilen(o){if(this.zl)return this.zl;const{S,chest,pelvis}=o,t=this.th,cy=chest.y,Y=FORM.stuetzen(cy),T=S.tiefe/* PK5: Frauen */||FORM.tiefe(S),sk=(chest.x-pelvis.x)/(cy+30),C=voll(cosG(t)),Sv=voll(sinG(t)),D=Math.sqrt(1-C*C),nachR=Sv>=0,out=[];
  for(let y=Math.round(cy-5.5);y<=-25;y++){const c=y+.5;let i=0;while(i<7&&Y[i+1]<c)i++;const f=cl((c-Y[i])/(Y[i+1]-Y[i]),0,1),w=weich(S.w,i,f),v=weich(T.V,i,f),h=weich(T.H,i,f),m=pelvis.x+(c>-30?0:Math.max(c+30,(cy+30)*1.3)*sk),bauch=y>-43&&y<-27?S.bel*1.7*Math.sin((y+43)/16*Math.PI):0,schraeg=Math.abs(C*Sv);
   /* schräg: auf der Rückenseite hohles Kreuz und Gesäß, auf der Bauchseite Brust und Bauch */const vorn=Math.hypot(w*C,v*D)+bauch*Math.abs(Sv)*Math.abs(C)*(C>0?1:.55)+bauch*.4*(1-Math.abs(Sv))+(y>cy+1&&y<cy+8?.6*S.mk*schraeg:0),hinten=Math.hypot(w*C,h*D)+bauch*.4*(1-Math.abs(Sv))-(y>=-38&&y<=-32?1.1*schraeg:0)+(y>=-28?.9*schraeg:0);
   const li=nachR?hinten:vorn,re=nachR?vorn:hinten;out.push({y,l:Math.ceil(m-li-.5),r:Math.ceil(m+re-.5)-1,m,a:w,fl:m-li,fr:m+re})}return this.zl=out}
 // ── Rumpf mit Hals, Gürtel, Rock ──
 rumpf(o){this.spuelen();const{a,g,S,chest,pelvis,head,skin,skinShade:hd,cloth}=o,Qe=this.Q,T=new Feld(),PA=this.palette(),F=PA.F,t=this.th,psi=winkelTex(t,S),Q=this.zeilen(o),cy=chest.y,mk=S.mk,fat=S.fat,nackt=!!a.unarmored,it=o.it,m=it&&stoffe(it,Qe),haut=nackt||!!m?.haut,X0=haut?HAUT:TUCH,{gurtO,gurtU}=FORM,D=m&&m.dick&&!m.haut?1:0,ZE=this.zeichen={th:t,brust:0,ruecken:0,schnalle:[],ausschnitt:0,l:0,r:0};
  this.gelenke.brust={...chest,z:0};this.gelenke.becken={...pelvis,z:0};this.gelenke.kopf={...head,z:0};hautFarben(F,skin,hd,.28);tuchFarben(F,cloth);if(m)panzerFarben(F,PANZER,m,0);
  if(o.hals){T.als=tn.hals;const gr=Qe.grom?.is(g)?6:3,ob=Math.round(head.y+7),un=Math.round(cy-3);for(let y=ob;y<=un;y++){const f=(y-ob)/Math.max(1,un-ob),x=Math.round(head.x+(chest.x-head.x)*f);for(let i=-gr;i<gr;i++)T.set(x+i,y,i<-gr+2||y<ob+5?HAUT+SCHATTEN:HAUT)}}
  const br=FORM.brustUnten(cy,mk,fat),vz=Q[0].y,un=gurtO-2-vz,mR=Math.max(mk,.42)/* Rücken auch bei Normalen lesbar */;
  const heb=o.heb||{r:this.gehoben('r'),l:this.gehoben('l')},muskel=(P,y,w,k,f,d)=>{const s=P.s*w,v=P.vorn;let q=(v&&S.muskelVorn/* PK5 */||MUSKEL[v?'muskelVorn':'muskelHinten'])(s-(v?.5:0),w,y-vz,br-vz,un,k,f,d,heb[s<0===v?'r':'l']);if(P.st>2.4)q=q>0?1:0;if(P.st>4)q=0;/* am Rand gestaucht: nur weich */if(q>0&&P.st<2.4&&Math.abs(s)<2)ZE[v?'brust':'ruecken']++;return q};
  const koerper=(x,q,P)=>{const y=q.y,w=q.a,links=x-q.l,rand=links-(1.6+(y>cy+1&&y<cy+9?1:0));let c=X0;if(rand<0)c=X0+SCHATTEN;else{let k=0;
    if(haut||mk>.12||fat>.4||!P.vorn||S.frau){k=muskel(P,y,w,haut?mk:P.vorn?S.frau?0:Math.max(.22,mk*.7):mR,fat,haut?S.duenn:0);if(!haut){if(P.vorn&&y>br+1&&fat<=.4)k=0;const wirbel=!P.vorn&&Math.abs(P.s*w)<.7;k=k===2&&!wirbel&&!S.frau?1:k===-1&&mk<.6?0:k}}
    if(!P.vorn&&k===0&&y>=-37&&y<gurtO-1&&P.st<2.2){const s=Math.abs(P.s*w),e=(y+37)*.34;if(s>1.1+e&&s<2.2+e&&mk>.1)k=1}/* hohles Kreuz: zwei weiche Falten zum Gurt */
    if(k===0&&rand<1)k=1;c=X0+(k===2?SCHATTEN:k===1?HALB:k===-1?LICHT:GRUND);if(!haut&&P.vorn&&P.st<2){const s=P.s*w,d=P.st*w/(q.fr-q.fl);/* halbe Punktbreite: jede Falte trifft in jeder Zeile genau einen Punkt */if(Math.abs(s+4.5)<=d&&y>cy+12||Math.abs(s-3.5)<=d&&y>cy+13||mk<=.8&&fat<=.4&&Math.abs(s-6.2+(y-cy-9)*.8)<=d&&y>cy+9&&y<cy+13/* schräge Falte von der Achsel zum Gurt */)c=TUCH+FALTE}}
   if(P.vorn&&!haut&&P.st<2.6){/* Halsausschnitt */const v=y-vz,s=Math.abs(P.s*w);if(v<2&&s<3.6-v||v===2&&s<1.6){c=v===0?HAUT+SCHATTEN:HAUT;ZE.ausschnitt++}}
   if(haut&&y>=vz&&y<cy-2&&Math.abs(x+.5-q.m)<3)c=links<2?HAUT+SCHATTEN:HAUT;return c};
  const TO=m&&RU.toene(m),GU=nackt?null:RU.gurt(g,Qe),RC={vz,gurt:gurtO,br,fat,zaehl:ZE},R={vz,gurtO,koerper,bild:m?.NR&&!m.form?[0,1].map(h=>m.NR.bild(it,'brust',{hinten:!!h})):null};
  const panzer=(x,p,q,P)=>{const lo=m.kaputt?RU.lochBrust(P,q,RC):0;if(lo===1)return koerper(x,q,P);if(lo)return PA.ton(TO,dunkel(TO.d,.45),0);const c=RU.brust(m,x,p,q,P,RC);return c===undefined?KLEID.brust(m,x,p,q,P,R,PA):c===null?koerper(x,q,P):PA.ton(TO,c,0)};
  /* PK5: Robe, Toga, Schürze (besondere.js) liegen als Muster auf dem Körper */const KL=o.kleid||null,kleid=(f,P,x,y,l,r,w)=>{const c=f({dx:P.s*w,w,vorn:P.vorn,eng:P.st>2.4,y,z:y-vz,br:br-vz,links:x-l,rechts:r-x});return typeof c==='string'?PA.ton(KL.T,c,0):c};
  for(const q of Q){if(q.y>gurtU)break;T.als=q.y>=gurtO?tn.huefte:q.y>br+1?tn.bauch:tn.brust;const e=(D&&q.y>cy-4?1:0)+(KL?KL.breit(q.y):0),p={l:q.l-e,r:q.r+e};if(KL&&q.y>FORM.schnitt)for(const b of Object.values(this.beinM)){/* dreht er sich weit, deckt die Kleidung auch den Ansatz der Beine */p.l=Math.max(p.l-4,Math.min(p.l,Math.ceil(b.hip.x-3.5*b.d-.5)));p.r=Math.min(p.r+4,Math.max(p.r,Math.floor(b.hip.x+3.5*b.d-.5)))}for(let x=p.l;x<=p.r;x++){const P=m||KL?lage(x,p.l,p.r,psi):lage(x,q.fl,q.fr-1,psi)/* nach dem genauen Maß, sonst flackern die Muskeln beim Drehen */;const kl=KL?kleid(KL.oben,P,x,q.y,p.l,p.r,q.a+e):null;T.set(x,q.y,kl!==null?kl:m?panzer(x,p,q,P):koerper(x,q,P))}}
  T.als=tn.brust;if(m&&!m.haut&&(o.hals||o.kragen/* PK3a: der Hals ist ein eigenes Stück */)){const q=Q[0];for(let x=q.l;x<=q.r;x++){const P=lage(x,q.l,q.r,psi);if(P.vorn&&P.st<2.6&&Math.abs(P.s*q.a)<2){T.set(x,vz,HAUT+SCHATTEN);ZE.ausschnitt++}}}
  if(g.sex==='female'&&nackt)for(const q of Q)if(q.y>=Math.round(cy+3)&&q.y<=Math.round(cy+7))for(let x=q.l;x<=q.r;x++)T.set(x,q.y,x-q.l<2||S.frau&&q.y===Math.round(cy+7)?TUCH+SCHATTEN:S.frau&&q.y===Math.round(cy+4)&&Math.abs(Math.abs((x+.5-(q.l+q.r+1)/2)/q.a-.12)-.42)<.16&&cosG(t)>.2?TUCH+LICHT:TUCH);
  // Rock: beide Oberschenkel bleiben darunter, die Streifen drehen mit
  T.als=tn.rock;const U=Q.find(q=>q.y===-28)||Q[Q.length-1],beine=Object.values(this.beinM),rl=nackt?KLEID.lende[0]:cloth,bis0=nackt?FORM.lendeBis:FORM.rockBis+(m?.form?RU.rockLang(m):0),bis=KL?KL.bis:bis0,schub=Math.round((U.r-U.l)/2*Math.sin(psi));F[ROCK]=rl;F[ROCK+SCHATTEN]=nackt?KLEID.lende[1]:dunkel(rl,.28);
  for(let y=gurtU+1;y<=bis+1;y++){const c=y+.5;let l=U.l-D-(y>-23?1:0),r=U.r+D-Math.round(S.bel*.8*Math.max(0,sinG(t)));if(!nackt)for(const b of beine){const f=(c-b.hip.y)/((b.knee.y-b.hip.y)||1);if(f>=0&&f<=1){const x=b.hip.x+(b.knee.x-b.hip.x)*f;l=Math.max(l-3,Math.min(l,Math.ceil(x-4.1*b.d-.5)));r=Math.max(r,Math.min(r+2,Math.floor(x+4.1*b.d-.5)))}}
   if(KL){const e=KL.breit(y);l-=e;r+=e}
   for(let x=l;x<=r;x++){if(KL){const P=lage(x,l,r,psi),k=kleid(KL.unten,P,x,y,l,r,(r-l+1)/2);if(k===false)continue;if(k!==null){T.set(x,y,k);continue}if(y>bis0+1)continue}if(nackt){if(y<=bis0)T.set(x,y,x-l<3||y===bis0?ROCK+SCHATTEN:ROCK);continue}const X=x-Math.round(pelvis.x)-schub;if(!(m?.form?RU.rockWeg(m,X,x,y,l,r,bis0):KLEID.rockWeg(X,x,y,l,r,bis0)))T.set(x,y,m?PA.ton(TO,RU.rock(m,X,x,y,l,r,bis0,cloth),0):KLEID.rockPunkt(X,x,y,l))}}
  // Gürtel und Schnalle: vier Punkte breit auf dem Bauch, beim Drehen schmaler, von der Seite nur die Kante, von hinten keine
  T.als=tn.huefte;[F[GURT],F[GURT+SCHATTEN]]=nackt?KLEID.lende:KLEID.gurt;[F[GURT+ZIER],F[GURT+SAUM]]=KLEID.schnalle;
  const bauch=Math.round(S.bel*.8*Math.max(0,sinG(t)));
  if(KL);else if(GU){for(const q of Q)if(q.y>=GU.oben&&q.y<=GU.unten){const v=q.y>gurtU,l=Math.max(q.l,v?U.l:-99)-1,r=Math.min(q.r,v?U.r-bauch:99)+1;for(let x=l;x<=r;x++)T.set(x,q.y,PA.ton(GU.T,RU.gurtFarbe(GU,x,q,l,r,psi),0))}ZE.schnalle.push(...RU.schnalle(GU,{l:U.l-1,r:U.r+1},psi,t,(x,y,c)=>T.hat(x,y)&&T.set(x,y,PA.ton(GU.T,c,0))))}
  else if(!nackt&&!this.ohneGurt/* PK3c: der Gürtel kommt aus zierrat.js */){const mitte=(U.l+U.r+1)/2+Math.sin(psi)*(U.r-U.l+1+2*D)/2,c=cosG(t),b2=c>-.09?Math.max(1,Math.round(4*Math.min(1,Math.max(0,c)*1.15))):0,sx=Math.round(cl(mitte-b2/2,U.l-D,U.r+D+1-b2));
   for(const q of Q)if(q.y>=gurtO&&q.y<=gurtU)for(let x=q.l-D;x<=q.r+D;x++)T.set(x,q.y,x-q.l<2||q.y===gurtU?GURT+SCHATTEN:GURT);for(let b=0;b<4&&b2;b++)for(let i=0;i<b2;i++){T.set(sx+i,gurtO+b,b===3||i===0&&b2>1?GURT+SAUM:GURT+ZIER);ZE.schnalle.push([sx+i,gurtO+b])}}
  else if(nackt)for(const q of Q)if(q.y>=-30&&q.y<=gurtU)for(let x=q.l;x<=q.r;x++)T.set(x,q.y,x-q.l<3?GURT+SCHATTEN:GURT);
  // Schließen des Umhangs an beiden Schultern, von vorn zu sehen
  const mt=!nackt&&Qe.mantle(g);if(mt&&cosG(t)>.2){T.als=tn.brust;F[UMHANG+SAUM]=mt.trim;for(const s of[-1,1]){const q=Q[2],P=cl(Math.cos((s>0?48:132)*RAD-psi),-1,1),x=Math.round((q.l+q.r)/2+P*(q.r-q.l)/2);for(let b=0;b<2;b++)for(let c=0;c<2;c++)T.set(cl(x+c-1,q.l,q.r),q.y+b,UMHANG+SAUM)}}
  ZE.l=U.l;ZE.r=U.r;if(o.nur)/* oben: Hals, Brust, Bauch · unten: Hüfte, Gurt, Rock; dazwischen liegt im Kampf das vordere Bein */for(let i=0,g=(FORM.schnitt+OY)*B;i<N;i++)if(o.nur==='oben'?i>=g+B:i<g)T.m[i]=0;this.rumpfM=T.m;if(m||GU||KL)RU.ruhig(T,F,[skin,hd,F[HAUT+HALB],F[HAUT+LICHT]]);if(m&&!KL&&o.nur!=='unten'){T.als=tn.brust;RU.zier(m,RC,Q,psi,(x,y,c)=>T.set(x,y,PA.ton(TO,c,0)))}this.lege('rumpf',null,T,F,0,{fernBis:gurtU});if(!nackt)RU.abRumpf(this,o,{l:U.l-1,r:U.r+1-bauch},psi,t,GU);if(this.um)this.umhangLage(true)}
 // ── Umhang ── ein Bogen um den Rücken, von Schulter zu Schulter. über = nur der Teil, der dem Betrachter zugewandt ist und vor dem Rumpf liegt
 umhang(o){if(!this.Q.mantle(o.g)||this.um)return;this.um={...o,chest:{...o.chest}};if(this.zeichen)this.umhangLage(true)}
 umhangLage(ueber){const{g,a,chest,time,S}=this.um,mt=this.Q.mantle(g),t=this.th,C=voll(cosG(t)),Sv=voll(sinG(t)),s=sinG(t),c=cosG(t),T=new Feld(),F=this.palette().F,sp=Math.max(0,a.gaitSpeed??a.moveSpeed??0)/Math.max(.3,a.renderScale||1),run=cl(sp/150,0,1.1),trail=-Math.min(1.2,run)*9*Sv,ph=time*(2.1+run*6.5)+(a.seed||0),amp=.9+run*1.6,ob=Math.round(chest.y-4),n=mt.length+2,W=S.w,H=(S.tiefe||FORM.tiefe(S)).H,ps=-Math.sin(winkelTex(t,S));let was=false;T.als=tn.umhang;F[UMHANG]=mt.color;F[UMHANG+SCHATTEN]=dunkel(mt.color,.27);F[UMHANG+SAUM]=mt.trim;
  for(let i=0;i<=n;i++){const u=i/n,y=ob+i,[A,Bt]=FORM.umhang(i,u,W,H),well=Math.sin(ph-u*3.2)*amp*u*u,m=chest.x*(1-u)+trail*Math.pow(u,1.6)+well;let l=1e9,r=-1e9;
   /* vor dem Rumpf liegt nur, was über Schulterblatt und Rücken hängt; dahinter schaut der Rest hervor */const von=ueber?204:186,bis=ueber?336:354;for(let w=von;w<=bis;w+=6){let X=A*cosG(w)*C+Bt*sinG(w)*(Math.abs(Sv)*s/(Math.abs(s)||1))*Math.sqrt(1-C*C*.55),z=-Math.cos(w*RAD)*s/A+Math.sin(w*RAD)*c/Bt;if(ueber&&z<=0)continue;if(!ueber&&c>0&&X*s>0)X*=1-.45*Math.abs(Sv)*C;if(X<l)l=X;if(X>r)r=X}
   if(r-l<1)continue;l=Math.round(m+l);r=Math.round(m+r)-1;const mm=(l+r+1)/2,w=(r-l+1)/2;
   for(let x=l;x<=r;x++){const f=(x+.5-mm)/w,k=x-l;if(i===n&&Math.floor(k/3)&1)continue;was=true;T.set(x,y,UMHANG+(i===0&&c<0||i>=n-1||(k===0||x===r)&&i>2?SAUM:k<3||Math.abs(f-ps*.4+.25-u*.1)*w<.7||Math.abs(f-ps*.4-.4)*w<.7||c<0&&Math.abs(f-ps*.4-.1+u*.05)*w<.6&&u>.35?SCHATTEN:GRUND))}}
  if(was)this.lege('umhang',null,T,F,(ueber?1:-1)*Math.max(1,Math.abs(C)*H[3]),{dunkel:ueber,ueber})}
}
// ── Zusammensetzen ── Ein Punkt Umriss um die ganze Figur; innen nur ein dunklerer Ton des Teils darunter, dunkel nur am hinteren Arm und am Umhang. je(Lage, Bild) wird nach jeder Lage gerufen
function zusammensetzen(F,je){const px=new Uint32Array(N),farbe=new Uint32Array(N),wer=new Uint8Array(N),fern=new Uint8Array(N),u=zahl(UMRISS),E={px,wer,farbe};
 for(const L of F.lagen){const Z=[],P=L.punkte,bis=L.fernBis!=null?(L.fernBis+OY)*B:0,f=L.fernBis!=null;for(let k=0;k<P.length;k++){const i=P[k],n=L.nr[k];wer[i]=1;farbe[i]=px[i]=Z[n]??=zahl(L.farben[n])}
  for(const i of L.rand)if(wer[i]===1)px[i]=L.dunkel||f&&(i<bis||fern[i])?u:kante(farbe[i]);else{wer[i]=2;px[i]=u}
  if(L.fern)for(const i of P)fern[i]=1;je?.(L,E)}return E}
const rolle=(L,nr)=>nr>=BILD?L.farben.rollen[nr]:ROLLE[nr&15];
const API={B,H,OX,OY,misch,dunkel,hautFarben,tuchFarben,HAUT,TUCH,SCHATTEN,TIEF,imSchatten,kante,zahl,voll,TEIL:TEIL.slice(1),STOFF,TON,BILD,FORM,MUSKEL,KLEID,RUESTUNG:RU,stoffe,figur:(a,quelle)=>new Figur(a,quelle||W.MG),zusammensetzen,rolle,ellbogen,beuge,knick,vonHinten,ansicht,kopfWinkel,wenden,brustQuer};
if(typeof module==='object'&&module.exports)module.exports=API;else(W.MG??={}).figurTeile=API;
})(typeof self!=='undefined'?self:globalThis);
