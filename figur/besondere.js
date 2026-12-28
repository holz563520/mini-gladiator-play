// WAS DIE DATEI TUT: PK5 (KOERPER_FAHRPLAN.md): besondere Figuren auf dem neuen Körper, nur mit ?pk=1: Robe des Sklavenhändlers, Toga des Lanista, Schürze und Handschuhe der Schmiede, Riemen der Boxer, Groms Stiernacken, Körperform der Frauen. MG.figurBesondere.
// Die Kleider sind Muster auf dem Rumpf, keine Bilder darüber: teile.js (rumpf) fragt für jeden Punkt des Körpers nach seiner Farbe, darum drehen sie mit, stehen nie über, und von hinten sieht man ihre Rückseite.
//   KLEID[art] = {T Töne, bis letzte Zeile des Saums, breit(y) Punkte breiter als der Körper, oben(P) Rumpf bis zum Gürtel, unten(P) Rock}. Antwort: Farbe, Farbnummer (Tuch des Manns), null = Körper oder Rock wie sonst, false = nichts
//   P = {dx Punkte ab der Mitte von Brust oder Rücken (+ im Bild rechts), w halbe Breite, vorn, eng am Rand gestaucht, y Zeile, z Zeile ab Schulter, br Brustunterkante, links, rechts Abstand zum Rand}
// Laden: nach teile.js, vor maler.js. Ohne die Datei malt maler.js diese Leute im alten Körper.
(()=>{'use strict';const M=window.MG,T=M&&M.figurTeile;if(!T)return;const{misch,dunkel,TUCH,SCHATTEN}=T,HALB=T.TON.HALB,satz=(g,l,f=.3)=>{const d=dunkel(g,f);return{g,d,h:misch(g,d,.5),l}},GU=-31,GB=-28/* Zeilen des Gürtels */;
// ── Sklavenhändler ── lange purpurne Robe über dem Bauch, goldene Schärpe, Kette mit Stein, breiter Gürtel mit Goldschnalle und praller Beutel
const RO={...satz('#6d3f80','#8a59a0',.32),e:satz('#d9b14a','#f3d46c',.32),b:satz('#3a2a22','#59402f',.3)};
const schaerpe=(P,m)=>{const d=(P.vorn?1:-1)*P.dx-m;return d>-2.2&&d<2.2?d<-1.2?RO.e.d:d>.4&&d<1.4&&P.vorn?RO.e.l:RO.e.g:0};
const haendler={T:RO,tuch:'#6d3f80',bis:-13,breit:y=>y>-17?3:y>-23?2:1,
 oben(P){const{y,z,dx,vorn}=P,a=Math.abs(dx),sch=P.links<2;if(y>=GU){if(vorn&&!P.eng&&a<2.6)return y===GB||dx<-1.6?RO.e.d:y===GU?RO.e.l:RO.e.g;return y===GB||sch?RO.b.d:y===GU?RO.b.l:RO.b.g}
  if(vorn&&!P.eng){if(z===0&&a<2.6||z===1&&a<1.6)return null;if(z>=6&&z<=9&&a<1.6)return z===6||z===9||a>1?RO.e.g:'#b23a48';if(a<7&&a>=1.6&&Math.abs(z-5.4+(a-2)*.62)<1)return RO.e.l}
  const s=!P.eng&&z>1&&schaerpe(P,-P.w*.72+(z-2)*.68);if(s)return s;if(sch)return RO.d;if(P.links<4)return RO.h;
  if(!vorn)return a<1&&z>4?RO.d:Math.abs(a-P.w*.52)<.7&&z>7?RO.h:RO.g;const bo=GU-2.4-3*Math.pow(a/P.w,2),v=y+.5-bo;if(v>=0&&v<1.2)return RO.d;/* der Bauch hängt über den Gürtel */if(((dx-P.w*.36)/(P.w*.3))**2+((y+38)/2.4)**2<1)return RO.l;return RO.g},
 unten(P){const{y,dx,vorn}=P,a=Math.abs(dx),sch=P.links<3;if(y>-13)return false;if(y>=-14)return sch||y===-13?RO.e.d:RO.e.g;
  /* Beutel an seiner linken Hüfte */if(vorn&&!P.eng){const b=dx-P.w*.52,h=y+27;if(h>=0&&h<8&&Math.abs(b)<(h<2?1.6:h===7?2.4:3.4))return h===1?RO.e.l:b<-1.8||h>5?'#6e5325':h===3&&b>0?'#d0a553':'#a8823a'}
  const f=P.eng?5:((Math.round(dx)%6)+6)%6;return sch?RO.d:f===0?RO.d:f===1&&y>-24?RO.h:RO.g}};
// ── Lanista ── helle Toga über der Tunika, breiter Streifen in seiner Farbe von der Schulter zur Hüfte, schräger Saum
const TO={...satz('#ded2ae','#f3ead0',.28),b:satz('#c1b08b','#d6c7a2',.26)};
const lanista={T:TO,bis:-13,breit:y=>y>-20?2:y>-40?1:0,
 oben(P){const{z,dx,vorn}=P,q=vorn?dx:-dx;/* q: von seiner rechten zur linken Schulter, vorn und hinten derselbe Streifen */if(!P.eng){const m=P.w*.6-(z-1)*.52,d=q-m;if(z>=0&&Math.abs(d)<=2.6)return Math.abs(d)>1.9?TUCH+SCHATTEN:TUCH;if(d>2.6&&z<8)return null;/* über der freien Schulter liegt die Tunika offen */
   if(vorn&&z<2&&Math.abs(dx)<3.6-z)return null;if(P.links>1){const f=((d+70)%5);if(d<0&&f<1)return TO.d;if(d<0&&f<2)return TO.h;if(d>2.6){if(d<3.8)return TO.d;const k=(d+70)%4.6;return k<1?TO.h:TO.g}}}
  return P.links<2?TO.d:P.links<3?TO.h:!P.eng&&vorn&&P.y<-38&&dx<0?TO.l:TO.g},
 unten(P){const{y,dx,vorn}=P,q=vorn?dx:-dx,saum=-17+Math.round(cl((q+P.w)/(2*P.w),0,1)*3);if(y>saum)return false;if(y===saum)return TO.d;if(!P.eng&&vorn&&y<-24){const d=q-(P.w*.6-(y+54)*.52);if(Math.abs(d)<=2.6)return Math.abs(d)>1.9?TUCH+SCHATTEN:TUCH}
  if(P.links<2)return TO.d;if(y>=-23&&y<=-21)return y===-21?TO.b.d:TO.b.g;const f=P.eng?5:((q-y*.5+60)%6);return f<1?TO.d:f<2?TO.h:TO.g}};
// ── Schmiede ── Lederschürze vom Brustbein bis unters Knie, Brandflecken, Tasche; hinten nur die gekreuzten Träger und der Knoten
const LE={...satz('#51483d','#827259',.32),e:satz('#6c5437','#8d6d47',.3)};
const latz=P=>P.vorn&&!P.eng?Math.abs(P.dx)/(P.w*.74):9;
const schmied={T:LE,bis:-13,breit:()=>0,
 oben(P){const{y,z,dx,vorn}=P,a=Math.abs(dx),n=latz(P);if(vorn){if(z<3)return!P.eng&&a>3.2&&a<5.4&&z>0?LE.d:null;if(n<1){if(z===3||n>1-1.1/(P.w*.74))return LE.d;if(dx<-P.w*.36&&dx>-P.w*.36-2)return LE.l;const t=z-P.br;if(t>=1&&t<2&&a<P.w*.5)return LE.d;if(((dx-3)/1.7)**2+((z-7)/1.7)**2<1)return'#34332f';return P.links<4?LE.h:LE.g}}
  else if(!P.eng&&z>0&&y<GU){if(Math.abs(a-(P.w*.62-z*.42))<1.1&&z*.42<P.w*.62+1)return dx<0?LE.d:LE.g;if(z*.42>=P.w*.62&&a<1)return LE.d}
  if(y>=GU){if(!vorn&&a<2.2&&!P.eng)return y===GB?LE.d:LE.l;return P.links<2||y===GB?LE.e.d:LE.e.g}return null},
 unten(P){const{y,dx,vorn}=P,a=Math.abs(dx),n=latz(P)*(.92-(y+28)*.004);if(!vorn&&a<2&&!P.eng&&y<-22)return dx<0?LE.d:LE.g;if(n<1){if(y===-13&&((Math.round(dx)%5)+5)%5<2)return false;if(y>=-14||n>.88)return LE.d;if(dx<-P.w*.36&&dx>-P.w*.36-2)return LE.l;if(((dx-2)/2.2)**2+((y+20)/1.5)**2<1)return'#34332f';return dx<-P.w*.36?LE.h:LE.g}return y>-18?false:null}};
const cl=(v,a,b)=>v<a?a:v>b?b:v,KLEID={H:haendler,L:lanista,S:schmied};

// ── Frauen ── schmalere Schultern, Taille, Hüfte, eigene Brust. Aus derselben Statur gerechnet, also stark, schwach und dick wie bei den Männern
const FR=new Map();
function frauStatur(S){let F=FR.get(S.nr);if(F)return F;const w=S.w,f=S.fat,mk=S.mk*.62,hip=w[8]+1+f*.4,ta=w[6]-(1.1-.5*f),br=w[4]*.9;
 F={...S,mk,frau:true,sh:S.sh*.87,waist:ta,hip,w:[w[0]*.86,w[1]*.84,w[2]*.87,w[3]*.88,br,Math.min(br-.9,w[5]*.86+f*.6),ta,hip-.7,hip]};
 const t=T.FORM.tiefe({...S,mk}),d=S.duenn;F.tiefe={V:t.V.map((v,i)=>v+[0,-.3,.1,1.5-.7*d+f,1.9-.9*d+f,.1,-.3,0,.2][i]),H:t.H.map((v,i)=>v+[0,-.6,-.8,-.9,-.7,-.4,0,.9,1.3][i])};
 // Ton je Punkt wie MUSKEL.muskelVorn: zwei weiche Bögen, Licht oben auf der Wölbung, Bauch glatt mit Nabel, nur Starke zeigen Bauchmuskeln
 F.muskelVorn=(s,w,y,br,un,m,fat,duenn,heb=0)=>{const a=Math.abs(s),wp=Math.max(4,w-.8),q=a/wp,u=br+.2+.4*fat-1.1*heb*q,k=u-Math.pow(Math.abs(q-.5)/.5,2)*2.9,d=y+.5-k;if(q>.07&&q<1){if(d>=0&&d<1)return q>.2&&q<.84?2:1;if(d>=1&&d<2&&q>.3&&q<.72)return 1}
  if(a<.7&&y>u-5&&y<u-.5)return 1;if(((s-wp*.5)/(wp*.27))**2+((y-(u-4.4))/1.9)**2<1||((s+wp*.46)/(wp*.2))**2+((y-(u-4.4))/1.5)**2<1)return-1;
  const z=y-br;if(m>.34&&fat<.4&&z>2&&y<un-1){if(a<.7)return 1;if((z===4||z===7)&&a>.7&&a<w*.4)return 1}if(fat>.4){const b=un-.4-2.4*Math.pow(a/(w*.95),2.2),e=y+.5-b;if(e>=0&&e<1&&q<1)return q<.6?2:1}if(a<.7&&Math.abs(y-(un-(fat>.4?4:2)))<.6)return 2;return 0};
 FR.set(S.nr,F);return F}
// so weit rückt ihre Schulter im Bild nach innen, die Hand bleibt, wo die Bewegung sie hat
const SCHULTER=1.4;

// ── Hände ── Handschuhe der Schmiede, Riemen der Boxer: das Stück Unterarm mit Hand wird umgefärbt, darum sitzt beides genau auf der Haut. L = Lage aus teile.js, len = Länge des Unterarms, v = seine Richtung
const LEDER=['#8a5a34','#b5814f','#4a2c18'],FERN=['#6a4427','#7f5937','#38210f'],HS=['#494640','#6a665c','#2f2d29'];
function hand(L,art,far,v){const F=L.farben,l=Math.hypot(v.x,v.y)||1,H=L.teile.find(t=>t.name==='hand'),neu=(k,c)=>{let n=F.indexOf(c,T.BILD);if(n<0){n=Math.max(T.BILD,F.length);F[n]=c}L.nr[k]=n},ton=k=>L.nr[k]%16===SCHATTEN?2:L.nr[k]%16===HALB?0:0;
 const D=art==='S'?HS:far?FERN:LEDER;for(let k=0;k<L.punkte.length;k++){const i=L.punkte[k],x=i%T.B-T.OX+.5,y=(i/T.B|0)-T.OY+.5,da=H&&k>=H.von&&k<H.bis,u=(x*v.x+(y+50)*v.y)/l;
  if(art==='S'){if(da||u>l-5&&u<=l+4){const o=u<l-3.6;neu(k,far?dunkel(D[o?2:ton(k)],.12):D[o?2:ton(k)])}continue}
  if(da){const r=y+50-v.y;if(r<-1||r>=1)neu(k,D[ton(k)===2?2:r<-2?1:0]);continue}
  const q=l-u;if(q>3&&q<12){const w=Math.floor(q)%3;neu(k,w===2?D[2]:ton(k)===2?D[2]:D[w===1&&!far?1:0])}}}
// ── Wer ist es? ── '' = keine eigene Kleidung
const art=a=>a.trader?'H':a.lanista?'L':a.forgeWorker?'S':'',haende=a=>a.forgeWorker?'S':a.riemen?'R':'';
M.figurBesondere={art,haende,KLEID,frauStatur,SCHULTER,hand,nacken:g=>M.grom?.is(g)?1:0};
})();
