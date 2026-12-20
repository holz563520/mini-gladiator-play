// WAS DIE DATEI TUT: Der Karrenplatz vor dem Tor (MARKT_FAHRPLAN.md, Schritt MV5): self.L4KARREN. Zeigt und bedient die fünf Karren aus fuhren.js (MV2) und ändert an deren Rechnung nichts.
// · Fünf Bauarten (Old Faithful, Haustür, Ludus & Son, Rennwagen, Leichenkarren) aus Kästen in Feldkoordinaten: jede Fahrtrichtung (48) wird einmal vorgezeichnet, erst wenn sie gebraucht
//   wird, in zwei Lagen (hinten und vorn), dazwischen liegt die Ladung. Räder rechnen sich je Bild aus Weg und Richtung, der Karren läuft der Deichsel nach (bahn), er dreht sich also wirklich.
// · Ablauf je Fuhre: Die Zieher (echte Gladiatoren aus dem Kader, Kampfkern ludusbild und uebungsbild deichsel, tragen, werfen, schieben) kommen aus dem Tor, werfen sich die Ware zu oder tragen
//   sie auf dem Kopf zum Karren, fassen die Deichsel (dritter und vierter Mann schieben), rucken an und rollen auf die Straße. Zurück genauso: wenden, abladen, durchs Tor hinaus.
// · Der Weltkern führt: Stand, Zeiten und Ladung kommen aus KERN.zustand.fuhren (at3:fuhren). Die Szene holt auf, wenn sie hinterherhängt, und steigt mitten im Beladen oder Heimkommen ein.
// · Niemand läuft durch andere: Vor jedem Losgehen wird der ganze Weg vorausgerechnet (Kunden, Karren, Leute, Händlerzug); kunden.js fragt umgekehrt andere(). Wer zu sehen ist, fehlt im Hof (leute.js).
// · Dazu Laderampe, Paletten, Lückenschilder und der leere Stall (fünf Boxen, Tiere folgen mit MV7b). In der engen Karrengasse rollt immer nur eine Richtung; Kunden warten am Rand.
// · Bedienung: Karren antippen → Karte mit Vorschlag (Ziel, Ladung, Zieher) → los. Unterwegs: Ziel, Ladung, Zieher, Rückkehr, umkehren. Texte sprache/karrenplatz-en.json.
// · Leistung: vorzeichnen in Häppchen bis 2 ms, höchstens 30 lose Teile, außerhalb des Bildausschnitts steht die Zeichnung still. Streifen und Richtungen werden nach der Fuhre freigegeben.
// Nichts im Spielstand. Notausschalter ?mv5=0 (auch ?mv=0, ?mv0=0, ?mv2=0): Datei wird nicht geladen, Musterkarren wie MV0. Werkzeug tools/mv5-karren.cjs. Node: Wege und Ladung (Tests).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,M=root.L4MARKT||(NODE?require('./markt.js'):null);if(!M)return;
var TAU=Math.PI*2,K=.55,L=86,VR=62,VG=74,LADEN=600,GR=3;      // K: Tiefe im Bild, L: Achse bis Querholz, VR und VG: Feldpunkte je Sekunde (rollen, gehen), LADEN wie daten/fuhren.json, GR: Schritt der Bahn
// ══════ Plätze und Wege (auch Node) ══════
// Achse auf dem Boden: etwas über der Fußlinie des Platzes, damit das vordere Rad auf ihr steht
var PLATZ=M.karren.map(function(k){var o=k.y<1841;return{nr:k.nr,x:k.x,y:k.y-11,oben:o,heck:{x:k.x-62,y:k.y-7},stapel:o?{x:k.x-84,y:1722,h:17}:{x:k.x-104,y:k.y-4,h:4},klein:{x:k.x-(k.nr===1?62:o?98:66),y:k.y+(o?27:37)},ablage:o?{x:k.x-82,y:1741}:{x:k.x-96,y:k.y+14},seite:{x:k.x+30,y:k.y+(o?16:17)}}});
function kurve(P){var o=[];for(var i=0;i<P.length-1;i++){var a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/2);
  for(var j=0;j<n;j++){var t=j/n,t2=t*t,t3=t2*t,q=function(k){return .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-a[k]-3*c[k]+e[k])*t3)};o.push([q(0),q(1)])}}o.push(P[P.length-1]);return o}
// Schleppkurve: Das Querholz folgt den Punkten (Bildkoordinaten), die Achse zieht im Abstand L hinterher. ende = {x, y}: zum Schluss genau auf den Platz, Deichsel nach rechts
function bahn(P,hx,ende){var Q=kurve(P.map(function(p){return[p[0],p[1]/K]})),B={lx:[],ly:[],x:[],y:[],h:[],n:0,len:0},px=Q[0][0],py=Q[0][1],ax=px-Math.cos(hx)*L,ay=py-Math.sin(hx)*L,h=hx,rest=0,i;
 function ab(){B.lx.push(px);B.ly.push(py*K);B.x.push(ax);B.y.push(ay*K);B.h.push(h)}ab();
 for(i=1;i<Q.length;i++){var dx=Q[i][0]-Q[i-1][0],dy=Q[i][1]-Q[i-1][1],l=Math.hypot(dx,dy),s=GR-rest;while(s<=l){px=Q[i-1][0]+dx*s/l;py=Q[i-1][1]+dy*s/l;var w=Math.atan2(py-ay,px-ax),d=w-h;d-=Math.round(d/TAU)*TAU;h+=d;ax=px-Math.cos(h)*L;ay=py-Math.sin(h)*L;ab();s+=GR}rest=l-(s-GR)}
 B.n=B.x.length;B.len=(B.n-1)*GR;
 if(ende){var z=Math.round(B.h[B.n-1]/TAU)*TAU,n0=Math.min(B.n-1,Math.round(150/GR)),e=B.n-1,fx=ende.x-B.x[e],fy=ende.y-B.y[e],fh=z-B.h[e];for(i=0;i<=n0;i++){var u=i/n0,g=u*u*(3-2*u),j=e-n0+i;B.x[j]+=fx*g;B.y[j]+=fy*g;B.h[j]+=fh*g;B.lx[j]=B.x[j]+Math.cos(B.h[j])*L;B.ly[j]=B.y[j]+Math.sin(B.h[j])*L*K}}
 return B}
var HINB=[],HEIMB=[];
PLATZ.forEach(function(p){var x=p.x,y=p.y,o=p.oben,m=o?1:-1;
 HINB.push(bahn([[x+L,y],[x+L+22,y+m*8],[x+L+50,o?y+38:y-32],[Math.max(x+196,718),1842],[772,1858],[814,1904],[825,1980],[826,2200]],0));
 HEIMB.push(bahn([[826,2190],[826,2030],[820,1936],[792,1876],[736,1846],[Math.min(690,x+96),1842],[x+16,1841],[x-52,o?1832:1850],[x-84,o?1803:1868],[x-62,o?1772:1890],[x-6,y],[x+40,y],[x+L,y]],-Math.PI/2,p))});
function lage(B,d){var f=Math.max(0,Math.min(B.n-1.001,d/GR)),i=f|0,u=f-i,m=function(A){return A[i]+(A[i+1]-A[i])*u};return{x:m(B.x),y:m(B.y),h:m(B.h),lx:m(B.lx),ly:m(B.ly)}}
// Wege der Leute. Tor → Straße → zwischen Marktgasse und Karrenplatz hindurch → Karrengasse → Platz
function pfad(P){var l=[0],s=0;for(var i=1;i<P.length;i++){s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);l.push(s)}return{pt:P,l:l,len:s}}
function auf(p,d){var P=p.pt,n=P.length-1,i=1;if(d<=0)return{x:P[0][0],y:P[0][1],dx:P[1][0]-P[0][0],dy:P[1][1]-P[0][1]};if(d>=p.len)return{x:P[n][0],y:P[n][1],dx:0,dy:0};while(p.l[i]<d)i++;var u=(d-p.l[i-1])/(p.l[i]-p.l[i-1]||1);
 return{x:P[i-1][0]+(P[i][0]-P[i-1][0])*u,y:P[i-1][1]+(P[i][1]-P[i-1][1])*u,dx:P[i][0]-P[i-1][0],dy:P[i][1]-P[i-1][1]}}
// raus: eigene Spur für die, die gehen (wie auf der Straße üblich: man begegnet sich, ohne sich umzurennen)
function wegVomTor(k,ziel,raus){var p=PLATZ[k],r=raus?1:0,y=(p.oben?1813:1866)+r*9,P=[[r?794:807,1404],[r?798:812,1440],[r?798:812,1664-r*8],[r?722:708,1686-r*10],[r?710:694,1730],[r?708:694,y]];
 P.push([p.x+(ziel.x<p.x-30?-74:0),y]);if(p.oben&&ziel.y<1740)P.push([p.x-78,1800],[p.x-76,1740]);else if(!p.oben&&ziel.x<p.x-30)P.push([p.x-84,y+14]);P.push([ziel.x,ziel.y]);return pfad(P)}
function umgekehrt(p){return pfad(p.pt.slice().reverse())}

// ══════ Ladung: was auf dem Karren zu sehen ist (auch Node) ══════
// Aus der echten Ladung [{id, name, m, wunsch}|{stueck, def}] werden höchstens zwölf sichtbare Stücke, jede Ware mindestens eines, sonst nach Menge
var ARTEN=[['fass',/wine|beer|mead|posca|^must$|water|^lime$|tallow|garum|barrels|oil$|milk|lard|resin|honey$|dye/],['amphore',/amphorae|olives|pottery|perfume|incense|glass|saffron|salve/],['holz',/logs|planks|beams|firewood|reed|bark|furniture|training|coffins|carts/],
 ['stein',/stone|marble|rubble|brick|tiles|chalk|clay$|ore$|statue|bust|columns|gravestone/],['ballen',/cloth|linen|wool|silk|toga|tunic|cloak|leather|hide|fur|rope|yarn|awning|banner|robe|rag|cushion|mantle|papyrus|flax|hemp/],
 ['korb',/vegetable|grape|fruit|fish|mackerel|bread|egg|flower|mushroom|cheese|oyster|meat|pork|beef|mutton|sausage|pie|cake|offal|bone|horn|carcass|ham|steak|feather|lavender|herb|root|berries|leaves/],
 ['waffen',/gladius|spear|trident|nets|shields|helmets|greaves|bows|whips|iron-bars|copper|bronze|silver-bars|gold-bars|tools|nails/],['sack',/./]];
function artVon(id){for(var i=0;i<ARTEN.length;i++)if(ARTEN[i][1].test(id))return ARTEN[i][0];return'sack'}
function stuecke(lad){var G={},R=[],n=0;(lad||[]).forEach(function(e){if(e.wunsch)return;var a=e.stueck!=null?'waffen':artVon(e.id),m=e.stueck!=null?1:e.m;if(!(m>0))return;G[a]=(G[a]||0)+m;n+=m});if(!n)return R;
 var Z=Object.keys(G).sort(function(a,b){return G[b]-G[a]}).slice(0,12),N=Math.max(Z.length,Math.min(12,Math.max(1,Math.ceil(n/5)))),T=Z.map(function(a){return Math.max(1,Math.floor(N*G[a]/n))}),s=T.reduce(function(a,b){return a+b},0),i=0;
 while(s<N){T[i%T.length]++;s++;i++}while(s>N){var g=T.indexOf(Math.max.apply(null,T));T[g]--;s--}
 for(var r=0;R.length<N;r++)Z.forEach(function(a,j){if(T[j]>r)R.push(a)});return R}
// Vorschlag: den Karren mit der wertvollsten Ware füllen. waren [{id, m, stueck}], teile [{id, preis}] → [{id, m}|{stueck}]
function vorschlag(waren,teile,platz,jeWaffe){var V=[],r=platz;(waren||[]).filter(function(w){return w.m>0}).sort(function(a,b){return b.stueck-a.stueck||(a.id<b.id?-1:1)}).slice(0,20).forEach(function(w){var m=Math.min(w.m,r);if(m>0){V.push({id:w.id,m:m});r-=m}});
 (teile||[]).slice().sort(function(a,b){return b.preis-a.preis}).forEach(function(s){if(r>=jeWaffe){V.push({stueck:s.id});r-=jeWaffe}});return V}
function gewicht(lad,jeWaffe){return lad.reduce(function(s,e){return s+(e.stueck!=null?jeWaffe:e.m)},0)}
// Ladeplätze auf der Fläche: [längs, quer, Höhe], von hinten nach vorn, dann eine Lage obenauf
var LP=[[28,-5,25],[28,6,25],[8,-6,25],[9,5,25],[-11,-5,25],[-12,6,25],[-31,-6,25],[-31,5,25],[17,0,38],[-3,1,38],[-22,0,38],[6,0,50]];
var GEO={PLATZ:PLATZ,K:K,L:L,VR:VR,VG:VG,LADEN:LADEN,HIN:HINB,HEIM:HEIMB,bahn:bahn,lage:lage,pfad:pfad,auf:auf,wegVomTor:wegVomTor,artVon:artVon,stuecke:stuecke,vorschlag:vorschlag,gewicht:gewicht,LP:LP};
if(NODE){module.exports=GEO;return}

// ══════ Hauptkern ══════
var L4=root.L4,D=root.document,W=M.werk;if(!L4||!D||!W)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',TX=null,FONT='"AT3 Text",monospace';
var R=W.R,al=W.al,oval=W.oval,linie=W.linie,leinwand=W.leinwand,klein=W.klein,kleinB=W.kleinB,brett=W.brett,shade=W.shade,hs=W.hs,ih=W.ih,pend=W.pend,O=W.O;
var jetzt=function(){return root.performance.now()},ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var E={bytes:0,schrittMax:0,n:0,summe:0,fehler:'',richtungen:0,griffMax:0,griffN:0},ZN=51216;function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}      // nur Darstellung, kein Spielzufall
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
M.muster.weg=true;      // markt.js: kein Musterkarren mehr, die Knechte schieben am echten

// ── Schrift auf Brettern: Punktmaske je Text ──
var MASKE={};function maske(s){if(MASKE[s])return MASKE[s];var w=kleinB(s),c=leinwand(w,5),g=c.getContext('2d',{willReadFrequently:true});klein(g,s,0,0,'#fff','left');var d=g.getImageData(0,0,w,5).data,a=new Uint8Array(w*5);for(var i=0;i<w*5;i++)a[i]=d[i*4+3]>99?1:0;return MASKE[s]={w:w,a:a}}

// ── Karren aus Kästen: [längs0, längs1, quer0, quer1, hoch0, hoch1], rechts ist vorn, quer + ist beim Blick nach rechts dem Betrachter zugewandt ──
function ka(a0,a1,b0,b1,c0,c1,farbe,o){return Object.assign({a0:a0,a1:a1,b0:b0,b1:b1,c0:c0,c1:c1,f:rgb(farbe),s:a0*3+b0*7+c0},o||{})}
// Was jeder hat: Achse, Boden, Deichsel mit Querholz und Seilwicklung. seite: Lage 'h' hinten, 'v' vorn, sonst nach der Wand, in der es steckt
function gestell(h,o){o=o||{};return[ka(-3,3,-15,15,15,20,'#4d361f',{l:'h'}),ka(-46,46,-13,13,21,25,h,{l:'h',dielen:1}),ka(46,86,-2,2,20,24,h,{d:1}),ka(40,50,-5,5,19,23,'#5d4028',{d:1}),ka(L-2,L+2,-19,19,19,23,o.quer||'#6b4a2c',{d:1}),ka(L-3,L+3,-4,4,18,24,'#b99a5e',{d:1,seil:1}),
 ka(L-3,L+3,-19,-16,18,24,'#7a5a34',{d:1}),ka(L-3,L+3,16,19,18,24,'#7a5a34',{d:1})]}
function pf(a,b,c0,c1,f){return ka(a-2,a+2,b>0?13:-16,b>0?16:-13,c0,c1,f,{w:b>0?'b+':'b-',eisen:1})}
var HOLZB=['#6b4a2c','#7d5834','#8c6740','#5d4028'];
var BAU=[
 // 1 Old Faithful: grau, Leitersprossen, eine Latte fehlt, dafür Seil; links ein Scheibenrad
 {rad:[0,3],r:17,teile:gestell('#85755c').concat([ka(-46,46,12,14,26,30,'#8f7f64',{w:'b+'}),ka(-46,8,12,14,37,41,'#7d6e55',{w:'b+'}),ka(8,24,13,14,36,38,'#b99a5e',{w:'b+',seil:1}),ka(-46,46,-14,-12,26,30,'#8f7f64',{w:'b-'}),ka(-46,46,-14,-12,37,41,'#857558',{w:'b-'}),
   ka(-32,16,14,15.6,29,37,'#a89468',{w:'b+',t:'OLD FAITHFUL',tf:'#33261a'}),ka(-20,28,-15.6,-14,29,37,'#a89468',{w:'b-',t:'FIVE KINGS AGO',tf:'#33261a'}),ka(-46,-44,-12,12,25,37,'#7d6e55',{w:'a-'}),ka(44,46,-12,12,25,41,'#857558',{w:'a+'})],[-43,-15,12,42].map(function(a){return pf(a,1,22,45,'#6f614a')}),[-43,-15,12,42].map(function(a){return pf(a,-1,22,44,'#6f614a')}))},
 // 2 Die Haustür: rechts eine blaue Tür mit Klopfer und Beschlägen, links ein Fensterladen; ein Rad ist ein Schild
 {rad:[2,0],r:17,teile:gestell('#7d5834').concat([ka(-46,46,12,14,25,45,'#4c7284',{w:'b+',senk:1,t:'KNOCK FIRST',tf:'#e8dfc0'}),ka(-46,-26,14,15.4,28,31,'#34312d',{w:'b+',eisen:1}),ka(-46,-26,14,15.4,40,43,'#34312d',{w:'b+',eisen:1}),ka(33,37,14,17,32,38,'#c99a30',{w:'b+',eisen:1}),
   ka(-46,46,-14,-12,25,45,'#5e7a46',{w:'b-',lamelle:1,t:'SHUT',tf:'#efe6c8'}),ka(-46,-44,-12,12,25,40,'#8c6740',{w:'a-'}),ka(44,46,-12,12,25,43,'#7a5632',{w:'a+'}),ka(-48,-45,-14,14,44,47,'#5d4028',{w:'a-'})])},
 // 3 Ludus & Son: das Musterstück aus MV0, eine Speiche ist ein Schwert
 {rad:[1,0],r:17,teile:gestell('#7d5834').concat([ka(-46,46,12,14,25,43,'#8c6740',{w:'b+',t:'LUDUS & SON CARTS',tf:'#f6e6b6',strich:1}),ka(-46,46,-14,-12,25,43,'#7f5c38',{w:'b-',t:'PLEASE OVERTAKE',tf:'#f6e6b6'}),ka(-46,-44,-12,12,25,38,'#7a5632',{w:'a-'}),ka(44,46,-12,12,25,41,'#7a5632',{w:'a+'})],
   [-42,-15,13,41].map(function(a,i){return pf(a,1,21,46-(i&1),'#6b4a2c')}),[-42,-15,13,41].map(function(a){return pf(a,-1,21,45,'#6b4a2c')}))},
 // 4 Der Rennwagen: rot und gold, hohe Brüstung, große Vergangenheit
 {rad:[4,4],r:17,teile:gestell('#6b3a2a',{quer:'#8a6a2c'}).concat([ka(-46,46,12,14,25,40,'#9c3226',{w:'b+',t:'FORMER WINNER',tf:'#f4d66e'}),ka(-46,46,12,15,40,43,'#c99a30',{w:'b+',eisen:1}),ka(-46,46,-14,-12,25,40,'#8c2c22',{w:'b-',t:'SECOND IS FINE',tf:'#f4d66e'}),ka(-46,46,-15,-12,40,43,'#c99a30',{w:'b-',eisen:1}),
   ka(42,46,-14,14,25,55,'#9c3226',{w:'a+',stern:1}),ka(41,47,-15,15,54,58,'#c99a30',{w:'a+',eisen:1}),ka(30,42,12,14,43,50,'#9c3226',{w:'b+'}),ka(30,42,-14,-12,43,50,'#8c2c22',{w:'b-'}),ka(-46,-44,-12,12,25,32,'#7a2a20',{w:'a-'})])},
 // 5 Der Leichenkarren: schwarz, vier Pfosten mit Fransen. Früher nur Hinfahrten
 {rad:[0,0],r:17,dunkel:1,teile:gestell('#4a4346').concat([ka(-46,46,12,14,25,44,'#40383e',{w:'b+',t:'ONE WAY & RETURN',tf:'#d9cfae',strich2:1}),ka(-46,46,-14,-12,25,44,'#3a3338',{w:'b-',t:'REST IN TRANSIT',tf:'#d9cfae'}),ka(-46,-44,-12,12,25,38,'#40383e',{w:'a-'}),ka(44,46,-12,12,25,42,'#40383e',{w:'a+'}),
   ka(-46,46,12.5,14,62,66,'#5a4a5e',{w:'b+'}),ka(-46,46,12.5,13.5,55,62,'#7a3a5c',{w:'b+',franse:1}),ka(-46,46,-14,-12.5,62,66,'#5a4a5e',{w:'b-'}),ka(-46,46,-13.5,-12.5,56,62,'#6a3250',{w:'b-',franse:1})],[-44,44].map(function(a){return ka(a-2,a+2,12,16,22,70,'#57494f',{w:'b+',eisen:1})}),[-44,44].map(function(a){return ka(a-2,a+2,-16,-12,22,70,'#57494f',{w:'b-',eisen:1})}))}];
var STUETZE=ka(60,64,-2,2,0,20,'#6b4a2c',{d:1});
// Farbe eines Punkts auf einer Fläche: u längs, v von oben, w und h Maße der Fläche. null = Loch
function textur(T,fl,u,v,w,h,aus,aussen){var li=1,f=T.f,g=0,b=0,r=0,iu=u|0,iv=v|0,reihe,z;
 if(T.franse){if(v>h-3+hs(iu)*2.5||((iu>>1)%3===2&&v>2))return false;li=v<1?1.25:.85+.3*hs(iu*3)}
 else if(T.seil){li=((iu+iv)&3)<2?1.12:.7}
 else if(T.eisen){li=(u<1||v<1)?1.3:(v>h-1.2||u>w-1.2)?.65:.95+.15*hs(T.s+iu*5+iv)}
 else{var dick=T.senk?11:T.lamelle?3:6,q=T.senk&&fl!=='o',p=q?u:v,len=q?h:w;reihe=p/dick|0;z=p-reihe*dick;var zu=q?v:u;li=.94+.13*hs(T.s+reihe*7.3);
  if(z<1)li*=1.2;else if(z>dick-1.1)li*=.62;else{var m=hs(T.s+reihe*13+(z|0)*3.7);if(m>.42){var a0=hs(T.s+(z|0)+reihe*5)*len*.6;if(zu>a0&&zu<a0+len*(.2+.4*m))li*=m>.8?1.1:.87}if(len>24&&(z|0)===(dick>>1)&&((zu|0)===2||(zu|0)===(len|0)-3)){aus[0]=34;aus[1]=28;aus[2]=24;return true}}
  if(ih(iu+T.s,iv*3+reihe)>.94)li*=.86;if(T.b0!==T.b1&&fl==='s'&&v>h-5&&hs(iu*1.7+T.s)>.55)li*=.82}      // Spritzwasser am unteren Rand
 r=f[0]*li;g=f[1]*li;b=f[2]*li;
 if(T.t&&fl==='s'&&aussen){var K1=maske(T.t),tx=iu-Math.round((w-K1.w)/2),ty=iv-(h>14?3:Math.floor((h-5)/2));if(tx>=0&&tx<K1.w&&ty>=0&&ty<5&&K1.a[ty*K1.w+tx]){var c=T.tr||(T.tr=rgb(T.tf));r=c[0];g=c[1];b=c[2]}else if(tx>=0&&tx<K1.w&&ty>0&&ty<6&&tx>0&&K1.a[(ty-1)*K1.w+tx-1]){r*=.6;g*=.6;b*=.6}
  if(T.strich&&ty===2&&tx>28&&tx<46||T.strich2&&ty===2&&tx<28){r=200;g=64;b=46}}
 if(T.stern&&fl==='e'&&aussen){var sx=u-w/2+.5,sy=v-11;if(Math.abs(sx)+Math.abs(sy)<6){r=232;g=190;b=84}if(Math.abs(sx)<2&&Math.abs(sy)<2){r=140;g=60;b=30}}
 aus[0]=r;aus[1]=g;aus[2]=b;return true}
// Einen Karren in Richtung h (Bogen) malen → {h: hintere Lage, v: vordere Lage, ox, oy}: Nullpunkt = Achse auf dem Boden
function malKarren(nr,h,stuetze){var A=BAU[nr-1].teile.concat(stuetze?[STUETZE]:[]),co=Math.cos(h),si=Math.sin(h),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,i,j,aus=[0,0,0];
 A.forEach(function(T){for(j=0;j<8;j++){var a=j&1?T.a1:T.a0,b=j&2?T.b1:T.b0,c=j&4?T.c1:T.c0,X=a*co-b*si,Y=(a*si+b*co)*K-c;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}});
 x0=Math.floor(x0)-2;y0=Math.floor(y0)-2;var w=Math.ceil(x1)+2-x0,hh=Math.ceil(y1)+2-y0,LG=[0,1].map(function(){return{z:new Float32Array(w*hh).fill(-1e9),c:new Uint8Array(w*hh*3),t:new Uint8Array(w*hh)}});
 function flaeche(G,T,nr2,o,u,v,lu,lv,fl,li,sp,aussen){      // o Ecke, u und v Kanten (Feld: längs, quer, hoch), lu und lv Längen
  var P=function(q){return[q[0]*co-q[1]*si,(q[0]*si+q[1]*co)*K-q[2],q[0]*si+q[1]*co]},p=P(o),pu=P(u),pv=P(v),det=pu[0]*pv[1]-pu[1]*pv[0];if(Math.abs(det)<.35)return;
  var ax=[p[0],p[0]+pu[0],p[0]+pv[0],p[0]+pu[0]+pv[0]],ay=[p[1],p[1]+pu[1],p[1]+pv[1],p[1]+pu[1]+pv[1]],X0=Math.floor(Math.min.apply(null,ax)),X1=Math.ceil(Math.max.apply(null,ax)),Y0=Math.floor(Math.min.apply(null,ay)),Y1=Math.ceil(Math.max.apply(null,ay));
  for(var y=Y0;y<=Y1;y++)for(var x=X0;x<=X1;x++){var dx=x+.5-p[0],dy=y+.5-p[1],s=(dx*pv[1]-dy*pv[0])/det,t=(pu[0]*dy-pu[1]*dx)/det;if(s<0||s>=1||t<0||t>=1)continue;var Z=p[2]+pu[2]*s+pv[2]*t,k=(y-y0)*w+x-x0;if(Z<=G.z[k])continue;
   if(!textur(T,fl,(sp?1-s:s)*lu,t*lv,lu,lv,aus,aussen))continue;G.z[k]=Z;G.t[k]=nr2;G.c[k*3]=Math.min(255,aus[0]*li);G.c[k*3+1]=Math.min(255,aus[1]*li);G.c[k*3+2]=Math.min(255,aus[2]*li)}}
 A.forEach(function(T,n){var vorn=T.l==='h'?0:T.d?(si>-.08?1:0):T.w==='b+'?(co>.02?1:0):T.w==='b-'?(co<-.02?1:0):T.w==='a+'?(si>.02?1:0):T.w==='a-'?(si<-.02?1:0):0,G=LG[vorn],a=T.a1-T.a0,b=T.b1-T.b0,c=T.c1-T.c0,id=n+1;
  flaeche(G,T,id,[T.a0,T.b0,T.c1],[a,0,0],[0,b,0],a,b,'o',1.14,false);
  if(co>.02)flaeche(G,T,id,[T.a0,T.b1,T.c1],[a,0,0],[0,0,-c],a,c,'s',.98+.06*si,false,T.w!=='b-');if(co<-.02)flaeche(G,T,id,[T.a0,T.b0,T.c1],[a,0,0],[0,0,-c],a,c,'s',.98-.06*si,true,T.w!=='b+');
  if(si>.02)flaeche(G,T,id,[T.a1,T.b0,T.c1],[0,b,0],[0,0,-c],b,c,'e',.84-.08*co,co<0,T.w!=='a-');if(si<-.02)flaeche(G,T,id,[T.a0,T.b0,T.c1],[0,b,0],[0,0,-c],b,c,'e',.84+.08*co,co<0,T.w!=='a+')});
 return{v:bild(LG[1]),h:bild(LG[0]),ox:x0,oy:y0,w:w,hh:hh};
 function bild(G){var c2=leinwand(w,hh),g=c2.getContext('2d'),id=g.createImageData(w,hh),d=id.data;for(var y=0;y<hh;y++)for(var x=0;x<w;x++){var k=y*w+x,o=k*4;
   if(G.t[k]){var f=1,q;if(x&&G.t[k-1]&&G.t[k-1]!==G.t[k]&&G.z[k-1]>G.z[k]+3||y&&G.t[k-w]&&G.t[k-w]!==G.t[k]&&G.z[k-w]>G.z[k]+3)f=.55;else if(x<w-1&&G.t[k+1]&&G.t[k+1]!==G.t[k]&&G.z[k+1]>G.z[k]+3)f=.68;d[o]=G.c[k*3]*f;d[o+1]=G.c[k*3+1]*f;d[o+2]=G.c[k*3+2]*f;d[o+3]=255}
   else if(x&&G.t[k-1]||x<w-1&&G.t[k+1]||y&&G.t[k-w]||y<hh-1&&G.t[k+w]){d[o]=36;d[o+1]=23;d[o+2]=12;d[o+3]=255}}g.putImageData(id,0,0);return c2}}
// Vorrat an Richtungen: Schlüssel Karren·Richtung·Stütze. Die Ruhelage bleibt, der Rest geht nach der Fahrt
var HN=48,RICHT={};function hi(h){return((Math.round(h/TAU*HN)%HN)+HN)%HN}
function richt(nr,i,st){var k=nr+'.'+i+(st?'s':''),r=RICHT[k];if(!r){r=RICHT[k]=malKarren(nr,i/HN*TAU,st);E.bytes+=r.w*r.hh*8;E.richtungen++}return r}
function richtFrei(nr){for(var k in RICHT)if(k.indexOf(nr+'.')===0&&k!==nr+'.0s'){E.bytes-=RICHT[k].w*RICHT[k].hh*8;delete RICHT[k]}}
var bau=[];      // Häppchen fürs Vorzeichnen
function richtVor(nr,B){var da={};for(var i=0;i<B.n;i+=3){var h=hi(B.h[i]);if(!da[h]){da[h]=1;(function(h){bau.push(function(){if(ZUG[nr-1].an)richt(nr,h,false)})})(h)}}}

// ── Räder: je Bild aus Richtung und Drehung, Punkt für Punkt zurückgerechnet (44 × 44) ──
var RG=46,rohR=null;
function radMalen(c,h,dreh,art,fern,r){var g=c.getContext('2d');if(!rohR)rohR=g.createImageData(RG,RG);var d=rohR.data,co=Math.cos(h),si=Math.sin(h),m=RG/2,x,y,o;d.fill(0);
 var li0=fern?.62:1,flach=Math.abs(co)<.13;
 function P(x,y,r0,g0,b0){o=(y*RG+x)*4;d[o]=r0*li0;d[o+1]=g0*li0;d[o+2]=b0*li0;d[o+3]=255}
 if(flach){for(y=-r;y<=r;y++){var t=(Math.asin(y/r)+dreh*(si>0?1:-1))/TAU*40,k2=((t%5)+5)%5,w=Math.abs(y)>r-2?1:2;for(x=-w-1;x<=w+1;x++){var ra=Math.abs(x)>w;P(m+x|0,m+y|0,ra?36:k2<1?58:92-(y+r),ra?23:k2<1?50:84-(y+r),ra?12:k2<1?44:76-(y+r))}}}
 else for(var lg=3;lg>=0;lg--){var off=(si*(co>0?1:-1))*lg*-1.1*Math.sign(co||1);      // Dicke: versetzte Scheiben, vorn die Schauseite
  if(lg&&Math.abs(si)<.12)continue;
  for(y=0;y<RG;y++)for(x=0;x<RG;x++){var a=(x+.5-m-off)/co,cc=(y+.5-m)-a*si*K,q=Math.sqrt(a*a+cc*cc);if(q>r+1.2)continue;if(lg){if(q>r-4&&q<=r+.6)P(x,y,62,54,46);else if(q>r-5&&q<=r+1.2&&!d[(y*RG+x)*4+3])P(x,y,36,23,12);continue}
   var w2=Math.atan2(cc,a)-dreh,s8=((w2/TAU*8)%8+8)%8,n=Math.round(s8)%8,ab=Math.abs(s8-Math.round(s8))/8*TAU*q,l2=.82+.3*Math.max(0,(-a*.5-cc*.8)/(q||1));
   if(art===2){if(q>r){P(x,y,36,23,12);continue}if(q>r-3)P(x,y,150*l2,118*l2,58*l2);else if(q<5)P(x,y,q<4?206*l2:60,q<4?170*l2:44,q<4?84*l2:20);else{var st=((s8/2|0)+(q>10?1:0))&1;P(x,y,(st?158:214)*l2,(st?52:190)*l2,(st?42:142)*l2)}continue}      // Rundschild
   if(art===3){if(q>r){P(x,y,36,23,12);continue}if(q>r-2.2){P(x,y,92*l2,86*l2,78*l2);continue}var cu=Math.cos(w2)*q,fu=((cu+40)%8);if(q<4.2)P(x,y,q<3?150:40,q<3?112:28,q<3?70:16);else if(fu<1)P(x,y,70,56,40);else{var f3=(.85+.12*hs((cu+40)/8|0))*l2;P(x,y,150*f3,130*f3,98*f3)}continue}      // Scheibenrad
   var duenn=art===4,rf=duenn?2.4:4.4;if(q>r)P(x,y,36,23,12);else if(q>r-1.8){var na=((s8+.45)%1)<.12;if(duenn)P(x,y,214*l2,168*l2,70*l2);else P(x,y,(na?154:88)*l2,(na?106:83)*l2,(na?60:76)*l2)}else if(q>r-rf+.2)P(x,y,duenn?120:134*l2,duenn?52:96*l2,duenn?34:58*l2);else if(q>r-rf-.7)P(x,y,36,23,12);
   else if(q<4.4)P(x,y,q<1.4?63:q<3.3?146:36,q<1.4?59:q<3.3?108:23,q<1.4?54:q<3.3?68:12);
   else if(art===1&&n===2){if(ab<1.2)P(x,y,223,231,227);else if(ab<2.3)P(x,y,q<9?224:23,q<9?176:28,q<9?64:31)}      // die fremde Speiche: ein Gladius
   else if(ab<(duenn?.8:1.15))P(x,y,n===5?192:duenn?176:140,n===5?154:duenn?84:101,n===5?98:duenn?50:62);else if(ab<(duenn?1.5:2.1))P(x,y,36,23,12)}}
 g.putImageData(rohR,0,0)}

// Gemerkte Räder: Art, Richtung, Drehung. Gleiche Speichen wiederholen sich alle 45 Grad (5 Stufen), fremde Räder brauchen die ganze Runde (40). Höchstens 260 Bilder, die ältesten gehen
var RADM=new Map();function rad(art,i,dreh,fern,r){var st=art===0||art===4?5:40,ph=Math.round(dreh/TAU*40)%40;if(ph<0)ph+=40;ph%=st;if(Math.abs(Math.cos(i/HN*TAU))<.13)ph%=5;var k=art+'.'+i+'.'+ph+(fern?'f':''),c=RADM.get(k);if(c)return c;if(RADM.size>=260){var a=RADM.keys().next().value;c=RADM.get(a);RADM.delete(a)}else{c=leinwand(RG,RG);E.bytes+=RG*RG*4}radMalen(c,i/HN*TAU,ph/40*TAU,art,fern,r);RADM.set(k,c);return c}

// ── Ware: je Art zwei Bilder, 30 × 30, Fuß bei (15, 27) ──
var WARE={};function wareMalen(art,v){var c=leinwand(30,30),g=c.getContext('2d'),x=15,b=26,i,j;if(art==='joch'){for(i=0;i<27;i++){var yy=17-Math.round(Math.sin(i/26*Math.PI)*4);R(g,2+i,yy-1,1,5,O);R(g,2+i,yy,1,3,i%7===3?'#5d4028':'#8a5e30');R(g,2+i,yy,1,1,'#b0844a')}[8,21].forEach(function(q){for(j=0;j<7;j++){R(g,q-1+Math.round(Math.sin(j/6*Math.PI)*-2),17+j,2,1,'#3a230f')}});R(g,14,13,2,3,'#3d3934');return c}
 if(art==='sack'){W.sack(g,x,b,22+v,16,['#c4ab74','#a89468'][v],v+3,'');if(v)klein(g,'SALT',x-1,b-10,'#3a2818')}
 else if(art==='fass'){for(i=0;i<19;i++){var w=7+Math.sin(i/18*Math.PI)*2.2;R(g,x-w-1,b-18+i,2*w+2,1,O);for(j=-w;j<w;j++)R(g,x+j,b-18+i,1,1,shade(v?'#7a5230':'#8f6234',(1.22-.55*(j+w)/(2*w))*(((j+30)|0)%4===0?.78:1)))}[3,13].forEach(function(y){R(g,x-9,b-18+y,18,2,'#3f3b36');R(g,x-9,b-18+y,5,1,'#8a8478')});oval(g,x,b-18,6,2,'#6b4a2c');oval(g,x,b-18,5,1,'#a3763f');if(v){R(g,x-2,b-9,3,3,O);R(g,x-1,b-8,1,5,'#8a2a3a')}}
 else if(art==='stein'){oval(g,x,b-5,11,6,O);oval(g,x,b-5,10,5,'#8f8b80');oval(g,x-3,b-7,6,2.4,'#b7b3a6');oval(g,x+3,b-12,7,5,O);oval(g,x+3,b-12,6,4,'#a19c8f');oval(g,x+1,b-14,3,1.6,'#c8c4b6');R(g,x-6,b-4,4,1,'#6d695f');R(g,x+5,b-11,1,4,'#6d695f');if(v){R(g,x-1,b-14,2,1,'#5a564d');R(g,x+4,b-14,2,1,'#5a564d');R(g,x+1,b-12,3,1,'#5a564d')}}      // einer hat ein Gesicht
 else if(art==='holz'){[[-7,0],[0,0],[7,0],[-4,-6],[4,-6],[0,-12]].forEach(function(p,n){var f=['#a3763f','#8c6740','#b08a52'][(n+v)%3];oval(g,x+p[0],b-4+p[1],4,3.6,O);oval(g,x+p[0],b-4+p[1],3,2.7,f);oval(g,x+p[0],b-4+p[1],1.6,1.3,shade(f,1.3));R(g,x+p[0],b-4+p[1],1,1,shade(f,.6))});linie(g,x-11,b-5,x-1,b-17,'#cdb27a',1);linie(g,x+11,b-5,x+1,b-17,'#cdb27a',1)}
 else if(art==='ballen'){var f=v?'#6d7f8f':'#9c4a3a';R(g,x-12,b-12,24,13,O);for(i=0;i<22;i++)for(j=0;j<11;j++)R(g,x-11+i,b-11+j,1,1,shade(((j/3|0)&1)?f:shade(f,1.25),1.12-.02*i+(ih(i,j)-.5)*.12));R(g,x-6,b-12,2,13,'#d8c08a');R(g,x+5,b-12,2,13,'#d8c08a');oval(g,x-11,b-5,2,5,shade(f,.7));R(g,x-1,b-14,4,2,'#d8c08a')}
 else if(art==='amphore'){[[-6,0],[5,1]].forEach(function(p,n){var q=x+p[0],u=b+p[1];for(i=0;i<19;i++){var w=i<4?2:i<6?3:Math.max(1.4,6.2*Math.sin((i-4)/15*Math.PI*.86+.35));R(g,q-w-1,u-19+i,2*w+2,1,O);for(j=-w;j<w;j++)R(g,q+j,u-19+i,1,1,shade(['#b96d3d','#a85f35'][(n+v)&1],1.2-.5*(j+w)/(2*w)))}R(g,q-3,u-20,6,2,'#d9935c');R(g,q-5,u-16,2,4,'#83431f');R(g,q+4,u-16,2,4,'#83431f');R(g,q-5,u-10,10,1,'#e9d0a0')})}
 else if(art==='korb'){for(i=0;i<11;i++){var w=8+i*.1+(i<5?1:0);R(g,x-w-1,b-10+i,2*w+2,1,O);for(j=-w;j<w;j++)R(g,x+j,b-10+i,1,1,((j+40>>1)+(i>>1))&1?'#b98f4c':'#8f6a32')}if(v)for(i=0;i<4;i++){R(g,x-8+i*4,b-14-(i&1)*2,6,4,O);R(g,x-7+i*4,b-13-(i&1)*2,5,2,'#9fb0b4');R(g,x-7+i*4,b-13-(i&1)*2,1,1,'#22262a')}else[[-6,0],[0,0],[6,0],[-3,-4],[3,-4]].forEach(function(p){W.ruebe(g,x+p[0],b-9+p[1])})}
 else if(art==='waffen'){brett(g,x-12,b-9,24,9,'#7d5834',v+21);R(g,x-12,b-5,24,1,'#4d361f');for(i=0;i<5;i++){var q=x-9+i*4.5,l=8+hs(i+v*9)*6;R(g,q-1,b-9-l,3,l,O);if((i+v)%3===2){R(g,q,b-9-l,1,l,'#8c6740');R(g,q-2,b-11-l,5,3,'#8d989a')}else{R(g,q,b-9-l,1,4,'#6b3f22');R(g,q-2,b-5-l,5,1,'#b08a3c');R(g,q,b-4-l,1,l-5,'#c3cac6')}}klein(g,v?'SHARP':'HAND',x,b-4>>0,'#f0deb0')}
 else if(art==='leer'){for(i=0;i<9;i++){R(g,x-10,b-9+i,20,1,O);for(j=-9;j<9;j++)R(g,x+j,b-9+i,1,1,((j+40>>1)+(i>>1))&1?'#b98f4c':'#8f6a32')}oval(g,x,b-9,9,2.4,O);oval(g,x,b-9,8,1.6,'#4d361f')}
 return c}
function ware(art,i){var k=art+(i&1);return WARE[k]||(WARE[k]=(E.bytes+=3600,wareMalen(art,i&1)))}
// Was hinten baumelt: Laterne, Stiefel, Zettel, Siegerkranz, Glocke
var BAUMEL=[];function baumelMalen(n){var c=leinwand(16,20),g=c.getContext('2d');R(g,7,0,1,5,'#3a3026');if(n===1){R(g,4,5,8,10,'#221e19');R(g,5,7,6,6,'#f0bf52');R(g,7,8,2,4,'#fff3b8');R(g,5,4,6,2,'#4a443a')}else if(n===2){R(g,5,5,5,9,O);R(g,6,5,3,8,'#7a4a28');R(g,5,12,9,4,O);R(g,6,12,7,3,'#8f5a32');R(g,6,15,8,1,'#3a2412');R(g,6,7,3,1,'#c9a56e')}
 else if(n===3){R(g,1,5,14,9,'#3a2a18');R(g,2,6,12,7,'#e9dcb6');klein(g,'LATE',8,7,'#8a2418');R(g,7,4,2,2,'#8a2a1e')}else if(n===4){for(var a=0;a<14;a++){var w=a/14*TAU;R(g,7+Math.cos(w)*5,10+Math.sin(w)*5,3,2,a&1?'#5f7a3a':'#8fa85a')}R(g,6,15,4,3,'#9c3226')}else{R(g,4,6,8,8,O);R(g,5,6,6,7,'#b08a3c');R(g,5,6,2,7,'#e0c070');R(g,3,12,10,2,'#8a6a2c');R(g,7,14,2,3,'#4a443a')}return c}

// ══════ Boden und Feste Dinge ══════
// Laderampe hinter der oberen Reihe: Bohlen auf Pflöcken, Schräge rechts, darunter Dunkel, Spinnweben und ein Fuß
var RX0=50,RX1=516,RY=1722,RH=17;
L4.bild({id:'mv5-rampe',x:RX0-6,y:RY-RH-52,w:RX1-RX0+66,h:RH+62,fy:RY-1,fuss:{x:RX0,y:RY-12,w:RX1-RX0,h:12},male:function(g){g.translate(-(RX0-6),-(RY-RH-52));var x,i,o=RY-RH-12;
 W.schatten(g,(RX0+RX1)/2+14,RY,(RX1-RX0)/2+24,5,.36);R(g,RX0,RY-RH+3,RX1-RX0,RH-4,'#150e07');
 for(x=RX0+4;x<RX1;x+=30+hs(x)*13){R(g,x-1,RY-RH+2,7,RH-1,O);R(g,x,RY-RH+2,5,RH-2,['#6b4a2c','#5d4028','#7d5834'][(hs(x*3)*3)|0]);R(g,x,RY-RH+2,1,RH-2,'#a07a4c');if(hs(x)>.6)linie(g,x+6,RY-RH+4,x+26,RY-2,'#4d361f',2)}
 for(i=0;i<3;i++){x=RX0-2;while(x<RX1){var w=Math.min(RX1-x,38+hs(x+i*91)*44);brett(g,x,o+i*4.6,w-1,4,['#8c6740','#7a5632','#946d42','#a07a4c'][(hs(x*2+i)*4)|0],x+i*7);x+=w}}
 brett(g,RX0-3,RY-RH+1,RX1-RX0+4,4,'#6b4a2c',71);for(i=0;i<40;i++)R(g,RX0+hs(i)*(RX1-RX0),o+hs(i*3)*13,3+hs(i*5)*6,1,hs(i*7)>.5?'#5a3f24':'#b08a58');
 for(i=0;i<46;i++){var yy=o+i*.62;R(g,RX1+i,yy,1,14,O);R(g,RX1+i,yy+1,1,12,i%9===0?'#5a3f24':i&1?'#8c6740':'#946d42');R(g,RX1+i,yy+1,1,1,'#c09a62');if(yy+14<RY)R(g,RX1+i,yy+14,1,Math.max(1,RY-yy-14),'#1a1109')}
 // Witze: Schild, Fuß unter der Rampe, Spinnennetz über „Beschwerden“, Nagel mit einem Handschuh
 W.pfosten(g,384,o-30,o+6,4,3,1);W.schild(g,386,o-32,'LOADING DOCK',8,{s:5,w:62});W.schild(g,388,o-22,'You load it, you pull it.',5,{s:8,farbe:'#a3763f',schief:.015});
 R(g,253,RY-5,9,4,'#c08a5c');R(g,260,RY-9,4,6,'#c08a5c');R(g,252,RY-2,11,2,'#7a4a28');W.zettel(g,268,RY-10,['NOT OURS'],5);
 brett(g,300,o-7,26,15,'#6f5a3c',19);klein(g,'RAISES',313,o-2,'#e9dcb6');for(i=0;i<7;i++){linie(g,300,o-7,300+i*3,o+4-i*1.6,'rgba(232,230,220,.5)',1)}R(g,307,o-3,1,1,'#14100c');
 oval(g,350,o+3,6,3,'#b99a5e');oval(g,350,o+2,4,1.6,'#6b4a2c')}});
L4.gehkarte.setze({x:RX0-4,y:RY-20,w:RX1-RX0+10,h:16},2);
// Paletten der unteren Reihe: für die Rampe fehlte das Geld
[4,5].forEach(function(n){var s=PLATZ[n-1].stapel;L4.bild({id:'mv5-palette-'+n,x:s.x-58,y:s.y-30,w:66,h:38,fy:s.y-9,fuss:{x:s.x-56,y:s.y-10,w:50,h:8},male:function(g){W.schatten(g,29,30,28,4,.34);brett(g,6,22,46,4,'#7a5632',n*5);brett(g,4,25,50,5,'#946d42',n*9);R(g,8,30,5,2,O);R(g,44,30,5,2,O);if(n===4)W.schild(g,28,0,'RAMP, PHASE 2',5,{s:2,schief:-.03});if(n===4)W.pfosten(g,27,8,24,3,2,0)}})});
// Der leere Stall: Rückwand mit Raufen, Strohdach mit ausgefranster Kante, fünf offene Boxen nach Süden. Tiere kommen mit MV7b: ihr Platz ist die Boxmitte (L4MARKT.stall.boxen), Fußlinie
// zwischen Rückwand (fy 1723) und Trennwänden (fy 1788). Ersetzt Schild und Bretterstapel der Absteckung aus MV0
var SX0=1122,SX1=1550,SH=1723,SO=1642;L4.entferne('mv-schild-stall');L4.entferne('mv-bretter');
L4.bild({id:'mv5-stall',x:SX0-14,y:SO-16,w:SX1-SX0+60,h:SH-SO+20,fy:SH,fuss:{x:SX0,y:SH-10,w:SX1-SX0,h:10},male:function(g){g.translate(-(SX0-14),-(SO-16));var x,y,i,k,w=SX1-SX0;
 W.schatten(g,(SX0+SX1)/2,SH,w/2+8,4,.4);for(x=SX0;x<SX1;x+=9+(hs(x)*5|0)){var b=9+(hs(x)*5|0);brett(g,x,SO+30,Math.min(b,SX1-x)-1,SH-SO-31,['#5d4028','#6b4a2c','#4f3722','#64472b'][(hs(x*3)*4)|0],x)}
 al(g,.5,function(){for(y=0;y<26;y++){g.fillStyle='rgba(16,9,4,'+(.95-y*.035)+')';g.fillRect(SX0,SO+38+y,w,1)}});
 M.stall.boxen.forEach(function(q,n){var z=q.x;   // Raufe, jede anders: voll, halb, leer, schief, zugenagelt
  if(n===4){brett(g,z-24,SH-33,48,6,'#8c6740',n*3);linie(g,z-22,SH-40,z+20,SH-20,O,5);linie(g,z-21,SH-39,z+19,SH-20,'#946d42',3);W.zettel(g,z-20,SH-18,['RESERVED:','VERY BIG OX'],5);return}
  var sch=n===3?5:0;brett(g,z-22,SH-30+sch,44,4,'#7d5834',n*7);brett(g,z-20,SH-15+sch,40,4,'#6b4a2c',n*9);for(i=0;i<7;i++)linie(g,z-19+i*6.4,SH-28+sch,z-17+i*5.8,SH-13+sch,i===4&&n===1?'#3a2a1a':'#a07a4c',1);
  var voll=[26,12,0,5][n];for(i=0;i<voll*3;i++){x=z-19+hs(i+n*40)*38;y=SH-29+sch-hs(i*3+n)*voll*.3;for(k=0;k<6;k++)R(g,x+k*(hs(i)>.5?1:-1),y+k*.8,1,1,['#e6cd86','#c9a65a','#a98440'][i%3])}
  if(n===2){for(i=0;i<6;i++)linie(g,z-22,SH-40,z-22+i*6,SH-26+i*-2.2,'rgba(232,230,220,.45)',1);W.zettel(g,z+4,SH-11,['TO LET'],5)}});
 // Dach: Lagen Stroh, unten ungleich lang, ein Loch, ein Flicken, Schatten unter der Kante
 for(x=SX0-11;x<SX1+11;x++){var u=(x-SX0+11)/(w+22),first=SO+2+Math.sin(u*Math.PI)*-5+Math.sin(x*.07)*1.5,kante=SO+37+hs(x>>1)*7+(hs(x>>4)>.86?-5:0)+Math.sin(x*.11)*1.6;for(y=Math.round(first);y<kante;y++){var lage=(y-first)%11,f=.78+.3*hs((x>>1)*7+((y-first)/11|0)*31)+(lage<1.5?-.22:0)+(y<first+3?.2:0);if(Math.abs(x-1402)<11-Math.abs(y-SO-19)*1.1){if(Math.abs(x-1402)>8-Math.abs(y-SO-19)*1.1)R(g,x,y,1,1,'#6b4d22');else R(g,x,y,1,1,'#1c120a');continue}R(g,x,y,1,1,shade(hs(x*3+y)>.86?'#e2c878':'#bf9a50',f))}R(g,x,kante,1,1,'#5a4120');al(g,.4,function(){R(g,x,kante+1,1,4,'#120a04')})}
 brett(g,1196,SO+9,30,15,'#6d7f8f',5);for(i=0;i<6;i++)R(g,1198+i*5,SO+8,2,1,'#e9dcb6');brett(g,SX0-8,SO-4,w+16,5,'#7a5632',33);
 for(i=0;i<4;i++)R(g,1300+hs(i)*9,SO-8-hs(i*3)*3,1,5,'#6f8b44');
 W.schild(g,1318,SO-12,'STABLE',10,{s:4,w:66,schief:-.015});W.schild(g,1324,SO+6,'Oxen Wanted. No Complainers.',5,{s:6,farbe:'#a3763f',schief:.01});
 W.pfosten(g,SX0-5,SO+26,SH,6,3,1);W.pfosten(g,SX1-1,SO+26,SH,6,8,-1);W.pfosten(g,1333,SO+38,SH,4,5,0);
 // Übrig gebliebene Teile. Hält trotzdem. Bisher
 brett(g,SX1+10,SH-9,30,5,'#946d42',3);brett(g,SX1+14,SH-14,24,5,'#7a5632',9);W.zettel(g,SX1+10,SH-28,['LEFT OVER'],5)}});
L4.gehkarte.setze({x:SX0-8,y:SH-16,w:SX1-SX0+16,h:14},2);
[0,1,2,3,4,5].forEach(function(n){var x=1126+n*84;L4.bild({id:'mv5-box-'+n,x:x-12,y:SH-36,w:24,h:106,fy:1788,fuss:{x:x-3,y:SH,w:6,h:64},male:function(g){g.translate(-(x-12),-(SH-36));W.schatten(g,x+3,1788,8,3,.34);al(g,.22,function(){R(g,x+2,SH,5,62,'#1d160c')});
  for(var i=0;i<3;i++){if(n===3&&i===1)continue;brett(g,x-2,SH-24+i*9,4,62,HOLZB[(n+i)%4],n*5+i,{ohneNagel:1})}W.pfosten(g,x-3,1788-34,1788,6,n*3,n&1?1:-1);R(g,x-4,1788-35,8,2,'#a07a4c');if(n===2){R(g,x+3,1788-25,1,5,'#3a3026');oval(g,x+4,1788-18,3,3,'#22262a');oval(g,x+4,1788-18,1.6,1.6,'#b58f5a')}if(n===4){W.zettel(g,x-11,1788-27,['MIND'],5)}}});L4.gehkarte.setze({x:x-4,y:SH+6,w:8,h:56},2)});
// Lücke, wenn der Karren fort ist: frische Rinnen, Tropfen, platt gedrücktes Stroh (unter allem) und ein Schild im Boden
var LBODEN=[],LSCHILD=[],SCHILDT=[['BACK SOON','Define Soon.'],['GONE','So is the door.'],['STILL PUSHING','Send help.'],['OFF RACING','At walking pace.'],['BACK ALIVE','Usually.']];
function lueckeBoden(n){var c=leinwand(230,44),g=c.getContext('2d'),i,k;g.globalAlpha=.16;oval(g,84,22,66,13,'#3a2614');g.globalAlpha=1;for(k=0;k<2;k++)for(i=0;i<150;i++){var y=(k?29:14)+Math.sin(i*.05+n)*1.2+(i>96?(PLATZ[n-1].oben?1:-1)*Math.pow((i-96)/22,2):0),s=W.noise(i*.09+n*9,k*5);if(s<.2)continue;g.globalAlpha=.5+.4*s;R(g,70+i,y,1,4,'#5c4327');R(g,70+i,y+1,1,2,'#463119');g.globalAlpha=.6;R(g,70+i,y+4,1,1,'#dcc08a');if(i%7===k*3)R(g,70+i,y+1,1,2,'#7a5c38')}
 g.globalAlpha=1;for(i=0;i<26;i++){var x=24+hs(i+n*31)*120,q=8+hs(i*3+n)*28,r=hs(i*7)>.5?1:-1;for(k=0;k<6;k++)R(g,x+k,q+k*.3*r,1,1,['#e6cd86','#c9a65a'][i&1])}for(i=0;i<6;i++)oval(g,150+hs(i*5+n)*50,14+hs(i+n)*18,2.4,1.2,'#5d4527');return c}
function lueckeSchild(n){var c=leinwand(84,50),g=c.getContext('2d');W.schatten(g,46,46,11,3,.32);W.pfosten(g,40,10,46,4,n*3,n&1?2:-2);var T=SCHILDT[n-1];W.schild(g,42,4,T[0],5,{s:n*7,h:7,schief:[-.05,.04,-.02,.06,-.04][n-1]});W.schild(g,42,19,T[1],5,{s:n*9,farbe:'#a3763f',schief:[.03,-.03,.04,-.02,.02][n-1]});return c}

// ══════ Züge ══════
var ZUG=PLATZ.map(function(p,i){return{nr:p.nr,p:p,ph:'da',t:0,an:true,x:p.x,y:p.y,h:0,d:0,v:0,rot:hs(i*3)*6,b:0,vb:0,wa:0,wv:0,lad:[],leute:[],items:[],B:null,fig:null,soll:null,plane:1,haufen:[],fertigN:0,spt:0,hub:0}});
var VJ=VR;      // Rolltempo jetzt: Läuft die Spieluhr schneller, haben es alle eiliger
var UHR=0,STAND=null,FRISCH=true;
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}var PROBE=null;
function zeit(){var k=kern(),Z=k&&k.zustand;return{tick:Z?Z.tick|0:0,f:20*(Z&&Z.tempo||0)}}
function meldung(){var k=kern(),Z=k&&k.zustand;return Z&&Z.fuhren&&Z.fuhren.f||null}
function eintrag(nr){return STAND&&STAND[nr-1]||{nr:nr,stand:0,ladung:[],zieher:null,ab:0,zurueck:0,gold:0}}
function per(id){var S=root.AT3SPIEL,G=S&&S.glad;return G&&G.per&&G.per[id]||null}

// ── Leute: Streifen aus dem Kampfkern, ohne Waffen (die bleiben in der Kammer), Rüstung bleibt ──
var MANN={};      // Kennung → {grund, s:{deichsel, deichselR, …}, n: Züge, die ihn brauchen}
var FREMD=[{id:-1,name:'A passing stranger',o:{age:41,h:176,w:84,ap:{skin:'#b98056',shade:'#7d5237',hair:'#6d4930',style:3,beard:3,cloth:'#6a6a4a'}}},{id:-2,name:'His brother-in-law',o:{age:38,h:169,w:97,fat:30,ap:{skin:'#d9ac82',shade:'#9c7353',hair:'#2e2a33',style:2,beard:1,cloth:'#7a4a3a'}}}];
function fremd(id){var i=-id-1;if(FREMD[i])return FREMD[i];var s=-id*7919,H=['#6d4930','#2e2a33','#8a6a3a','#4a3a2a','#a08060'],S=['#b98056','#d9ac82','#8a5a3a','#c79570','#6f4a32'],C=['#7a6a4a','#5a6a3a','#6a4a3a','#4a5a6a','#7a5a3a'];return{name:'Stablehand',o:{age:19+s%40,h:164+s%22,w:62+s%30,ap:{skin:S[s%5],shade:'#7d5237',hair:H[(s>>3)%5],style:1+s%4,beard:s%4,cloth:C[(s>>5)%5]}}}}
function gladDaten(id){if(id<0){var f=fremd(id);return Promise.resolve(W.person('mv5'+id,Object.assign({name:f.name},f.o)))}var k=kern();return k&&k.glaDaten?k.glaDaten({person:id}).then(function(r){return r&&r.g||null}):Promise.resolve(null)}
function nackt(g){g=JSON.parse(JSON.stringify(g));[g.equipment,g.enemyGear].forEach(function(e){if(e){e.weapon=null;e.secondary=null;e.shield=null}});return g}
function mannHolen(id,wer){var m=MANN[id];if(!m)m=MANN[id]={id:id,n:0,grund:null,s:{},fehlt:false,g:null};if(wer)m.n++;if(m.grund||m.holt)return m;m.holt=true;
 gladDaten(id).then(function(g){if(!g)throw new Error('no data '+id);m.g=nackt(g);return W.frage('ludusbild',{gs:[{id:1,g:m.g}],schmal:1})}).then(function(r){m.grund=r.bilder[0];if(!m.grund)throw new Error('ludusbild '+id);E.bytes+=m.grund.bytes;m.holt=false;if(MANN[id]!==m)mannZu(m)},function(e){m.holt=false;m.fehlt=true;E.fehler=String(e&&e.message||e)});return m}
function streifen(m,u,rueck){var k=u+(rueck?'R':''),b=m.s[k];if(b&&b.bild)return b;if(b||!m.g)return null;m.s[k]={};W.frage('uebungsbild',{gs:[{id:1,g:m.g,uebung:u,dir:0,rueck:rueck?1:0}]}).then(function(r){var z=r.bilder[0];if(!z)throw new Error('uebungsbild '+u+' '+(r.fehler||''));m.s[k]=z;E.bytes+=z.bytes;if(MANN[m.id]!==m)mannZu(m)},function(e){E.fehler=String(e&&e.message||e)});return null}
function mannZu(m){[m.grund].concat(Object.keys(m.s).map(function(k){return m.s[k]})).forEach(function(b){if(b&&b.bild){E.bytes-=b.bytes;if(b.bild.close)b.bild.close();b.bild=null}});m.grund=null;m.s={}}
function mannFrei(id){var m=MANN[id];if(!m||--m.n>0)return;delete MANN[id];if(!m.holt)mannZu(m)}
function brauchtStreifen(m,paar,heim){var ok=!!m.grund;if(!ok)return m.fehlt;(heim?['deichsel','schieben']:['tragen','werfen','deichsel','schieben']).forEach(function(u){if(u==='schieben'&&!paar)return;if(u==='deichsel'&&paar)return;if(!streifen(m,u,false))ok=false});if(heim&&!streifen(m,paar?'schieben':'deichsel',true))ok=false;return ok||m.fehlt}

// Ein Mann im Feld: q {id, m, x, y, dir, rueck, pose, b (Bild), ph, halt (Ware in der Hand), auf (Höhe über dem Boden)}
function mann(Z,id,i){var m=mannHolen(id,true),q={id:id,m:m,nr:i,x:0,y:0,dir:0,rueck:false,pose:'stehen',b:0,weg:0,halt:null,auf:0,pf:null,d:0,fig:null,aus:true};
 q.fig=L4.figur({id:'mv5-'+Z.nr+'-'+i,art:'karren',x:-999,y:-999,fy:-999,bw:36,bh:100,tw:13,th:54,unten:6,male:function(g){mannMalen(g,q)},tippen:function(){oeffne(Z.nr,q.id)}});return q}
function setzeMann(q){var f=q.fig;if(q.aus){f.x=f.y=f.fy=-999;return}f.x=Math.round(q.x);f.y=Math.round(q.y);f.fy=Math.round(q.y)+(q.vor||0)+q.nr*.01;f.bw=q.pose==='werfen'||q.halt?36:27;f.bh=q.auf+(q.vor||0)+(q.halt?92:64)}
function weg(q){if(q.fig){L4.entferne(q.fig.id);q.fig=null;mannFrei(q.id)}}
var GRUND={gehen:1,stehen:1,umschauen:1,sitzen:1};
function mannMalen(g,q){var x=q.fig.x,y=Math.round(q.y)-q.auf,m=q.m,b,c,z=0,k,sp=q.dir;if(GRUND[q.pose]){b=m.grund;c=q.pose==='gehen'?q.b&7:q.pose==='sitzen'?9:q.pose==='umschauen'?10+(q.b&1):8;z=q.dir;sp=0}else{b=m.s[q.pose+(q.rueck?'R':'')];if(!b||!b.bild)b=m.s[q.pose];c=q.b%12}
 if(!b||!b.bild){b=m.grund;c=8;z=q.dir;sp=0}if(!b||!b.bild){g.fillStyle='rgba(20,16,10,.28)';g.fillRect(x-10,y-2,20,4);return}k=b.k||1;var h=q.halt&&hand(q);
 if(h&&q.rueck)wareAn(g,q.halt,x+h[0],y+h[1]);
 if(sp){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(b.bild,c*b.cw,z*b.ch,b.cw,b.ch,-b.ax*k,y-b.ay*k,b.cw*k,b.ch*k);g.restore()}else g.drawImage(b.bild,c*b.cw,z*b.ch,b.cw,b.ch,x-b.ax*k,y-b.ay*k,b.cw*k,b.ch*k);
 if(h&&!q.rueck)wareAn(g,q.halt,x+h[0],y+h[1])}
function hand(q){var b=q.m.s[q.pose+(q.rueck?'R':'')]||q.m.s[q.pose],h=b&&b.hand&&b.hand[q.b%12];return h?[q.dir?-h[0]:h[0],h[1]]:null}
function wareAn(g,a,x,y){g.drawImage(ware(a[0],a[1]),Math.round(x)-15,Math.round(y)-24)}

// ── Karren malen: Schatten, fernes Rad, hintere Lage, Ladung, vordere Lage, nahes Rad, Gebaumel ──
var SCHATT=null;function schattenBild(){var c=leinwand(160,80),g=c.getContext('2d');g.globalAlpha=.26;oval(g,80,40,38,17,'#1d160c');return c}
function punkt(Z,a,b,c){var co=Math.cos(Z.hq),si=Math.sin(Z.hq);return[a*co-b*si,(a*si+b*co)*K-c,a*si+b*co]}
function karrenMalen(g,Z){if(!Z.an)return;var i=hi(Z.h);Z.hq=i/HN*TAU;var ruht=Z.ph==='da'||Z.ph==='kommt'||Z.ph==='laedt'||Z.ph==='abladen'||Z.ph==='gehen',r=richt(Z.nr,i,ruht&&i===0),x=Math.round(Z.x+Z.ds),y=Math.round(Z.y),hub=Math.round(Z.b-Z.hub),B=BAU[Z.nr-1],co=Math.cos(Z.hq),si=Math.sin(Z.hq),na=co>=0?0:1,dr=co>=0?Z.rot:-Z.rot,vr=rad(B.rad[na],i,dr,false,B.r),fr=rad(B.rad[1-na],i,dr,true,B.r);
 var lx=-si*16*(co>=0?1:-1),ly=Math.abs(co)*16*K,s0=SCHATT;g.save();g.translate(x,y+2);g.scale(.75+.45*Math.abs(co),.8+.5*Math.abs(si));g.drawImage(s0,-80,-40);g.restore();
 g.drawImage(fr,Math.round(x-lx-RG/2),Math.round(y-ly-B.r-RG/2));if(Z.ph==='fort'||Z.ph==='heim'){g.drawImage(ganzerKarren(Z,r),x-118,y-118+hub);g.drawImage(vr,Math.round(x+lx-RG/2),Math.round(y+ly-B.r-RG/2));baumeln(g,Z,x,y+hub);return}
 g.drawImage(r.h,x+r.ox,y+r.oy+hub);ladungMalen(g,Z,x,y+hub);
 g.drawImage(r.v,x+r.ox,y+r.oy+hub);g.drawImage(vr,Math.round(x+lx-RG/2),Math.round(y+ly-B.r-RG/2));
 if(!Z.still)baumeln(g,Z,x,y+hub)}
// Rollend: Kasten und Ladung als ein Bild, neu zusammengesetzt nur, wenn sich Richtung oder Schwung ändern
function ganzerKarren(Z,r){var k=Z.hq.toFixed(3)+'|'+Math.round(Z.wa*1.5)+'|'+Z.lad.length+'|'+Z.heimQ;if(Z.komp&&Z.kompK===k)return Z.komp;if(!Z.komp){Z.komp=leinwand(236,190);E.bytes+=236*190*4}Z.kompK=k;var g=Z.komp.getContext('2d');g.clearRect(0,0,236,190);g.drawImage(r.h,118+r.ox,118+r.oy);ladungMalen(g,Z,118,118);g.drawImage(r.v,118+r.ox,118+r.oy);return Z.komp}
function ladungMalen(g,Z,x,y){
 var A=Z.sicht||(Z.sicht=[]);A.length=0;for(var n=0;n<Z.lad.length;n++){var q=Z.lad[n];if(!q)continue;var P=LP[n],o=punkt(Z,P[0],P[1],P[2]);q.sx=o[0];q.sy=o[1];q.sz=o[2]+P[2]*2;var j=A.length;A.push(q);while(j&&A[j-1].sz>q.sz){A[j]=A[j-1];j--}A[j]=q}
 for(n=0;n<A.length;n++){q=A[n];var sch=Math.round(Z.wa*(.6+(q.n%3)*.35)*(q.n>7?1.6:1));g.drawImage(ware(q.art,q.n),x+Math.round(q.sx)-15+sch,y+Math.round(q.sy)-26+(q.fall>0?-Math.round(q.fall*3):0))}}
function baumelOrt(Z){return punkt(Z,-48,Math.cos(Z.hq||0)>=0?9:-9,Z.nr===5?62:43)}
function baumeln(g,Z,x,y){var bz=BAUMEL[Z.nr-1];if(!bz)return;var o=baumelOrt(Z);g.save();g.translate(x+Math.round(o[0]),y+Math.round(o[1]));g.rotate(pend(UHR*(1.1+Z.nr*.17)+Z.nr)*.09+Z.wa*.12+(Z.v>4?pend(UHR*7+Z.nr)*.13:0));g.drawImage(bz,-8,0);g.restore()}
// Stapel am Ladeplatz: erst unter der Plane, dann Stück für Stück weniger (oder mehr)
var PLANEB=null;function planeMalen(){var c=leinwand(64,40),g=c.getContext('2d');for(var x=0;x<58;x++){var u=x/57,h=26*Math.pow(Math.sin(Math.min(1,u*1.04)*Math.PI),.55)+Math.sin(x*.5)*1.2+Math.sin(x*.19+1)*2;h=Math.max(2,h);R(g,3+x,38-h-1,1,h+2,O);for(var y=0;y<h;y++){var f=Math.sin(x*.42+y*.12)*.12,li=1.14-.45*(y/h)+f;R(g,3+x,38-h+y,1,1,shade(y<3?'#b3a27a':'#9a8a64',li))}}brett(g,20,18,15,9,'#6d7f8f',3,{ohneNagel:1});linie(g,4,30,60,22,'#cdb27a',1);linie(g,30,13,34,38,'#cdb27a',1);R(g,48,34,7,4,'#8f5a32');return c}
var HP=[[-13,0],[-34,1],[-50,0],[-24,-13],[-42,-12],[-33,-24]];
function haufenMalen(g,Z){var s=Z.p.stapel,x=s.x,y=s.y-s.h,h;if(Z.plane>.02){h=Math.round(40*Z.plane);g.drawImage(PLANEB,0,0,64,40,x-64,y-h,64,h)}if(Z.plane<.98)for(var i=0;i<Math.min(HP.length,Z.haufen.length);i++){var q=Z.haufen[i];g.drawImage(ware(q.art,q.n),x+HP[i][0]-15,y+HP[i][1]-26)}
 if(Z.plane>.02){h=Math.round(24*Z.plane);g.drawImage(PLANEB,0,0,64,40,Z.p.klein.x-62,Z.p.klein.y-h+1,42,h)}
 if(Z.plane<.98&&Z.klein)for(i=0;i<Math.min(3,Z.klein.length);i++){q=Z.klein[i];g.drawImage(ware(q.art,q.n),Z.p.klein.x-32-(i===1?20:0)+(i===2?-10:0),Z.p.klein.y-26-(i===2?12:0))}}

// ── Lose Teile: Staub, Halme, Münzen (höchstens 30, zusammen mit markt.js höchstens 60) ──
var TEIL=[],TN=0;for(var pi=0;pi<30;pi++)TEIL.push({an:false});
function wirf(x,y,n,art,ri){if(M.teile&&M.teile()>30)n=n>>1;for(var i=0;i<n;i++){var q=TEIL[TN=(TN+1)%30];q.an=true;q.x=x+(zf()-.5)*9;q.y=y+(zf()-.5)*3;q.b=y+zf()*4;q.t=0;q.art=art;if(art==='staub'){q.vx=(ri||0)*(8+zf()*16)+(zf()-.5)*8;q.vy=-5-zf()*10;q.l=.7+zf()*.8;q.c=zf()>.5?'#cdb182':'#b99a6a';q.r=2+(zf()*3|0)}else if(art==='gold'){q.vx=(zf()-.5)*46;q.vy=-46-zf()*40;q.l=1.1+zf()*.5;q.c=zf()>.4?'#f0c94a':'#c99a30';q.r=2}else{q.vx=(zf()-.5)*34;q.vy=-18-zf()*26;q.l=2.5+zf()*2;q.c=zf()>.4?'#d9bc72':'#b08c46';q.r=1}}}
function teileSchritt(dt){for(var i=0;i<30;i++){var q=TEIL[i];if(!q.an)continue;q.t+=dt;if(q.t>q.l){q.an=false;continue}q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.art==='staub'){q.vx*=1-2*dt;q.vy*=1-1.4*dt}else{q.vy+=(q.art==='gold'?210:90)*dt;if(q.y>q.b&&q.vy>0){q.y=q.b;q.vy=q.art==='gold'&&q.vy>40?-q.vy*.4:0;q.vx*=q.vy?.7:0}}}}
function teileMalen(g){for(var i=0;i<30;i++){var q=TEIL[i];if(!q.an)continue;g.globalAlpha=q.art==='staub'?.55*(1-q.t/q.l):1;g.fillStyle=q.c;g.fillRect(Math.round(q.x),Math.round(q.y),q.art==='halm'?3:q.r,q.art==='halm'?1:q.r)}g.globalAlpha=1;
 for(i=0;i<RUEB.length;i++){q=RUEB[i];if(!q.an)continue;g.fillStyle='rgba(30,20,8,.3)';g.fillRect(Math.round(q.x)-3,Math.round(q.b),7,1);W.ruebe(g,Math.round(q.x),Math.round(q.y))}}
var RUEB=[],RN=0;function ruebeAb(x,y,b,ri){if(RUEB.length>3){var w=RUEB.shift();if(w.id)L4.entferne(w.id)}RUEB.push({x:x,y:y,b:b,vx:ri*(20+zf()*22),vy:-34,an:true})}
function ruebenSchritt(dt){RUEB.forEach(function(r){if(!r.an)return;r.vy+=220*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;if(r.y>=r.b){r.y=r.b;r.vy=r.vy>30?-r.vy*.34:0;r.vx*=r.vy?.8:1-2.2*dt;if(Math.abs(r.vx)<1.5){r.an=false;r.id='mv5-ruebe-'+(RN++);var c=leinwand(16,16),g=c.getContext('2d');g.fillStyle='rgba(30,20,8,.3)';g.fillRect(5,13,7,1);W.ruebe(g,8,13);L4.bild({id:r.id,x:Math.round(r.x)-8,y:Math.round(r.y)-13,w:16,h:16,fy:r.b,img:c})}}})}

// ── Sprüche ──
var zuletzt={},REDE=0,BLASE=null;function spruch(k){var A=TX&&TX[k];if(!A||!A.length)return'';var i=Math.floor(zf()*A.length);if(i===zuletzt[k])i=(i+1)%A.length;zuletzt[k]=i;return A[i]}
function sage(q,k,ms,vor){var s=spruch(k);if(!s||!L4.zeige||!q||q.aus||UHR<REDE&&!vor)return false;if(BLASE)L4.zeige(BLASE,null);BLASE={x:Math.round(q.x),y:Math.round(q.y-q.auf-L4.MASS-(q.halt&&q.pose==='tragen'?30:9))};ms=ms||2400;L4.zeige(BLASE,s,{ms:ms});REDE=UHR+ms/1000+.4;return true}
function t(k,p){var s=TX&&TX[k];if(s==null)return k;return String(s).replace(/\{(\w+)\}/g,function(m,n){return p&&p[n]!=null?p[n]:m})}

// ── Vorausschau: Wo ist jeder in t Sekunden? (Feldpunkte, halbe Breiten beider zusammen) ──
function rollD(Z,s){return Z.ph==='heim'||Z.ph==='fort'?Z.d+(Z.vz||VJ)*s:Z.d}
function zugPunkte(Z,d,f){var q=lage(Z.B,d),co=Math.cos(q.h),si=Math.sin(q.h);f(q.x,q.y);f(q.lx+co*8,q.ly+si*8*K);f((q.x+q.lx)/2,(q.y+q.ly)/2);f(q.x-co*56,q.y-si*56*K);if(Z.ochs){f(q.lx+co*30,q.ly+si*30*K);f(q.lx+co*62,q.ly+si*62*K)}}
function andere(ohne){var A=[];if(root.L4OCHSEN&&L4OCHSEN.andere)try{L4OCHSEN.andere().forEach(function(o){A.push(o)})}catch(e){}M.leute().forEach(function(p,i){if(i&&p.fig&&(!ohne||ohne.nr!==3))A.push({rx:15,ry:7,wer:'knecht',pos:function(){return{x:p.fig.x,y:p.fig.fy}}})});ZUG.forEach(function(Z){if(Z===ohne)return;
  if(rollt(Z)&&Z.B)(Z.ochs?[0,1,2,3,4,5]:[0,1,2,3]).forEach(function(n){A.push({rx:36,ry:17,zug:1,wer:Z.ph+Z.nr,pos:function(s){var d=rollD(Z,s),o=null,i=0;if(d>=Z.B.len&&Z.ph==='fort')return null;zugPunkte(Z,Math.min(d,Z.B.len),function(x,y){if(i++===n)o={x:x,y:y}});return o}})});
  Z.leute.forEach(function(q){if(q.aus||Z.ph==='fort'||Z.ph==='heim')return;if(q.pf&&q.geht)A.push({rx:13,ry:7,wer:'L'+Z.ph+Z.nr,pos:function(s){var d=q.d+s*(q.halt2>0?0:q.tempo);if(d>q.pf.len)return q.verschwindet?null:{x:q.pf.pt[q.pf.pt.length-1][0],y:q.pf.pt[q.pf.pt.length-1][1]};return auf(q.pf,d)}});else A.push({rx:13,ry:7,wer:'S'+Z.ph+Z.nr,pos:function(){return{x:q.x,y:q.y}}})})});return A}
function zugKommt(s){var N=root.L4NPC,m=N&&N.modus?N.modus():'',z=zeit(),rest=z.f?(12000-z.tick%12000)/z.f:1e9;return m==='einzug'||m==='auszug'||m==='leer'||rest<s+3}      // Sklavenhändler: kommt zum Tageswechsel die Straße herauf
// Wer vom Zug gerade wo geht: Lage und Geschwindigkeit aus den letzten Bildern, gilt vier Sekunden voraus
var NPCL={};function npcMerken(dt){var N=root.L4NPC;if(!N||!N.personen||!(dt>0))return;N.personen().forEach(function(p){if(!p.an||!(p.fy>1230)){delete NPCL[p.id];return}var q=NPCL[p.id];if(!q)q=NPCL[p.id]={x:p.x,y:p.fy,vx:0,vy:0};var k=Math.min(1,dt*6);q.vx+=((p.x-q.x)/dt-q.vx)*k;q.vy+=((p.fy-q.y)/dt-q.vy)*k;q.x=p.x;q.y=p.fy})}
function npcs(){return Object.keys(NPCL).map(function(k){var q=NPCL[k];return{rx:13,ry:8,wer:'zug '+k,pos:function(s){return s>4?null:{x:q.x+q.vx*s,y:q.y+q.vy*s}}}})}
function mitKunden(Z){var A=andere(Z).concat(npcs()),C=root.AT3KUNDEN;if(C&&C.andere)try{C.andere(null).forEach(function(o){if(!o.zug&&!(o.mv5))A.push(o)})}catch(e){}return A}
function stoss(x,y,o,s,rx,ry){var p=o.pos(s);if(!p)return false;var a=(x-p.x)/(o.rx+rx),b=(y-p.y)/(o.ry+ry);return a*a+b*b<1}
// Die Gasse ist zu schmal für Gegenverkehr: Es rollt immer nur eine Richtung. Wartet die andere schon länger, startet hier keiner mehr
function rollt(Z){return Z.ph==='fort'||Z.ph==='heim'&&Z.faehrt}
function wartetZug(Z){return Z.ph==='heim'&&!Z.faehrt||Z.ph==='greift'&&Z.t>3.1}
function gasseFrei(Z,hin){return ZUG.every(function(o){if(o===Z)return true;var r=o.ph==='fort';if(rollt(o))return r===hin&&o.d>190;return !(wartetZug(o)&&(o.ph==='greift')!==hin&&o.t>Z.t+6&&!zugKommt(8))})}
function freiZug(Z,B,hin){if(!gasseFrei(Z,hin))return false;var T=B.len/VJ+2;if(zugKommt(T))return false;T=Math.min(T,11);var C=mitKunden(Z);for(var s=0;s<T;s+=.3){var d=Math.min(B.len,s*VJ),ok=true;zugPunkte({B:B,ochs:Z.ochs},d,function(x,y){for(var i=0;i<C.length&&ok;i++)if(stoss(x,y,C[i],s+(hin?1.5:0),14,6))ok=false});if(!ok)return false}return true}
// Beim Losgehen zählen die nächsten fünf Sekunden, unterwegs schaut jeder gut eine Sekunde voraus und lässt andere vorbei (höchstens zwölf Sekunden)
function freiMann(Z,pf,v,vers){var T=Math.min(5,pf.len/v+.3);var A=mitKunden(Z);for(var s=0;s<T;s+=.2){var q=auf(pf,s*v);for(var i=0;i<A.length;i++)if(stoss(q.x,q.y,A[i],s+(vers||0),0,0))return false}return true}

// ══════ Ablauf ══════
// da → kommt → laedt → greift → fort → weg → heim → abladen → gehen → da
function ph(Z,p){Z.ph=p;Z.t=0}
var STEMPEL=0;      // zählt jede Änderung, wer hier zu sehen ist (leute.js)
function leuteWeg(Z){if(Z.leute.length)STEMPEL++;Z.leute.forEach(weg);Z.leute=[];Z.items=[]}
function idsVon(e){if(ochsFuhre(e))return[-(9+2*e.nr),-(10+2*e.nr)];var L=e.zieher&&e.zieher.ids||[];return L.length?L.slice(0,4):[-1,-2]}
// MV7b1: Ochsenfuhre. Laden und schieben tun zwei Stallknechte, ziehen tun die Rinder (ludus/ochsen.js). Z.ochs {nrs, namen}, Z.ochsBereit setzt ochsen.js
function ochsFuhre(e){return !!(e&&e.zieher&&e.zieher.art==='ochse'&&(e.zieher.ids||[]).length&&root.L4OCHSEN)}
function ochsAn(Z,e){Z.ochs=ochsFuhre(e)?{nrs:e.zieher.ids.slice(0,2),namen:(e.zieher.namen||[]).slice(0,2),ab:e.ab}:null;Z.ochsBereit=false}
function rolle(Z,i){return Z.ochs?i+2:i}
function daheim(Z){leuteWeg(Z);Z.ochs=null;Z.ochsBereit=false;Z.an=true;Z.x=Z.p.x;Z.y=Z.p.y;Z.h=0;Z.v=0;Z.B=null;Z.lad=[];Z.haufen=[];Z.klein=[];Z.plane=1;Z.hub=0;ph(Z,'da');richtFrei(Z.nr);luecke(Z,false)}
function fortSein(Z){leuteWeg(Z);Z.an=false;Z.B=null;Z.lad=[];Z.haufen=[];Z.klein=[];Z.plane=1;ph(Z,'weg');richtFrei(Z.nr);luecke(Z,true)}
function luecke(Z,an){var id='mv5-luecke-'+Z.nr,k=Z.p;if(an===!!Z.lue)return;Z.lue=an;L4.entferne(id);L4.entferne(id+'s');L4.entferne(id+'t');if(!an)return;var n=Z.nr,b=LBODEN[n-1]||(LBODEN[n-1]=lueckeBoden(n)),s=LSCHILD[n-1]||(LSCHILD[n-1]=lueckeSchild(n));
 L4.bild({id:id,ebene:'hinten',x:k.x-84,y:k.y-16,w:230,h:44,img:b});L4.bild({id:id+'s',x:k.x-42,y:k.y-42,w:84,h:50,fy:k.y+4,img:s});L4.figur({id:id+'t',art:'karren',x:k.x,y:k.y+4,fy:k.y+4,bw:1,bh:1,unten:1,tw:62,th:48,male:function(){},tippen:function(){oeffne(n)}})}
// Beladen planen: Kette (Mann 1 wirft vom Stapel, Mann 2 fängt am Heck und wirft hinauf) und Träger (Mann 3 und 4, oder ein einzelner) mit der Ware auf dem Kopf
function planen(Z,arten,ab){var n=Z.leute.length,N=arten.length,kette=n>1,tr=Z.leute.slice(kette?2:0),kN=kette?Math.ceil(N*(tr.length?(tr.length>1?.5:.64):1)):0,P=[],i;
 for(i=0;i<N;i++)P.push({art:arten[i],n:i,wer:i<kN?'k':tr[(i-kN)%tr.length]});Z.plan=P;Z.kN=kN;Z.kn=0;Z.ab=!!ab;Z.offen=N;tr.forEach(function(q){q.liste=P.filter(function(p){return p.wer===q});q.ls='warten';q.lt=.2+q.nr*.35});Z.kt=0}
// Platz auf dem Karren für das i-te Stück, das ankommt
function slot(Z){for(var i=0;i<LP.length;i++)if(!Z.lad[i])return i;return LP.length-1}
function flug(Z,p,x0,y0,x1,y1,T,fertig){Z.items.push({p:p,x0:x0,y0:y0,x1:x1,y1:y1,t:0,T:T,h:14+Math.abs(x1-x0)*.14+Math.max(0,(y1-y0)*-.1),f:fertig})}
function landet(Z,p,i){Z.lad[i]={art:p.art,n:i,fall:1};Z.vb+=26;Z.wv+=(zf()-.5)*14;wirf(Z.x-10+zf()*30,Z.y-26,2,'halm');if(zf()<.4)wirf(Z.x-12,Z.y+6,2,'staub',zf()-.5)}
// Wie schnell müssen sie sein, damit der Karren zur Abfahrt voll ist? 1 = gemütlich, größer = hastig
function hast(Z){var e=eintrag(Z.nr),z=zeit();if(Z.ab)return e.stand===1&&e.ab!==Z.q?2.2:1.15;if(e.stand!==1)return 2.2;if(e.stand!==1||!z.f)return 1.5;var rest=(e.ab-z.tick)/z.f-2.5,n=Z.leute.length,soll=Z.offen*(n===1?3.3:n===2?1.25:n===3?1.15:.95);return Math.max(.8,Math.min(2,soll/Math.max(.5,rest)))}
var BT=[.10,.08,.08,.09,.1,.1,.09,.08,.07,.06,.09,.11];      // Dauer der Bilder beim Werfen
// Kette: zwei Männer, je Stück ein Durchgang. Mann A: Bild 2 fasst zu, Bild 9 lässt los. Mann B: fängt bei Bild 1, lässt bei Bild 9 los
function kette(Z,dt){var A=Z.leute[0],B=Z.leute[1],f=hast(Z),L2=Z.plan.filter(function(p){return p.wer==='k'}),ab=Z.ab,erst=ab?B:A,zweit=ab?A:B;
 [erst,zweit].forEach(function(q){if(q.kz==null){q.kz='ruht';q.b=0;q.bt=0}});
 function bild(q){q.pose='werfen';q.dir=ab?1:0;q.bt+=dt*f*(q.kz==='ruht'?0:1);while(q.kz!=='ruht'&&q.bt>BT[q.b]){q.bt-=BT[q.b];q.b++;if(q===erst&&q.b===3){q.halt=[q.p.art,q.p.n];nimm(Z,q.p,ab)}if(q.b===10&&q.halt){var h=handPunkt(q);q.halt=null;wurf(q,h)}if(q.b>11){q.b=0;q.bt=0;q.kz='ruht'}}}
 function wurf(q,h){var p=q.p;if(q===erst){var z2=zweit,x=z2.x+(ab?21:-21),y=z2.y-z2.auf-29;flug(Z,p,h[0],h[1],x,y,.42/Math.min(1.3,f),function(){z2.p=p;z2.halt=[p.art,p.n];z2.kz='wirft';z2.b=1;z2.bt=0})}
  else if(ab){var i=Z.haufen.length,s=Z.p.stapel,o=HP[Math.min(i,HP.length-1)];flug(Z,p,h[0],h[1],s.x+o[0],s.y-s.h+o[1],.36,function(){Z.haufen.push({art:p.art,n:p.n});Z.offen--;wirf(s.x-20,s.y-s.h,2,'staub')})}
  else{var j=slot(Z);Z.lad[j]=null;var P=LP[j],c=[P[0],P[1]*K-P[2]];flug(Z,p,h[0],h[1],Z.x+c[0],Z.y+c[1]-2,.4,function(){landet(Z,p,slot(Z));Z.offen--})}}
 if(erst.kz==='ruht'&&Z.kn<L2.length&&(zweit.kz==='ruht'||zweit.b>=8)&&!Z.items.some(function(i){return L2.indexOf(i.p)>=0&&i.zuB})){erst.p=L2[Z.kn++];erst.kz='wirft';erst.b=ab?1:0;erst.bt=0;if(!ab&&Z.kn>1&&zf()<.22)sage(zf()<.5?A:B,'laden',1900)}
 bild(erst);bild(zweit);if(erst.kz==='ruht'&&Z.kn>=L2.length){erst.pose='umschauen';erst.b=Math.floor(UHR*1.1)&1;erst.dir=0}if(zweit.kz==='ruht'&&zweit.b===0){zweit.pose='werfen'}
 return Z.kn>=L2.length&&erst.kz==='ruht'&&zweit.kz==='ruht'&&!Z.items.length}
function nimm(Z,p,ab){if(ab){for(var i=Z.lad.length-1;i>=0;i--)if(Z.lad[i]&&Z.lad[i].art===p.art){Z.lad[i]=null;Z.vb-=14;return}for(i=Z.lad.length-1;i>=0;i--)if(Z.lad[i]){Z.lad[i]=null;Z.vb-=14;return}}else{var j=-1;Z.haufen.forEach(function(q,i){if(q.n===p.n)j=i});if(j>=0)Z.haufen.splice(j,1)}}
function handPunkt(q){var h=hand(q)||[0,-40];return[q.x+h[0],q.y-q.auf+h[1]]}
// Träger: bücken, auf den Kopf, zum Karren, hinüberwerfen, leer zurück (beim Abladen umgekehrt)
function traeger(Z,q,dt){var ab=Z.ab,a=ab?Z.p.seite:Z.p.klein,b=ab?Z.p.ablage:Z.p.seite,v=q.nr===3?-13:0,f=Math.min(1.7,Math.max(.95,hast(Z))),S=62*f,P=q.liste&&q.liste[0],ax=a.x+v*(ab?3.6:1.6),ay=a.y+(q.nr===3?9:0),bx=b.x+v*(ab?1.6:3.6),by=b.y+(q.nr===3?3:0);q.lt-=dt*f;
 function geh(x,y,pose){var dx=x-q.x,dy=y-q.y,l=Math.hypot(dx,dy),s=S*dt*(pose==='tragen'?.86:1);q.pose=pose;if(Math.abs(dx)>1)q.dir=dx<0?1:0;q.weg+=Math.min(s,l);q.b=Math.floor(q.weg/4)&7;if(l<=s){q.x=x;q.y=y;return true}q.x+=dx/l*s;q.y+=dy/l*s;return false}
 if(q.ls==='warten'){q.halt=null;if(!P){if(geh(ax+(ab?-20:-4),ay,'gehen')){q.pose='umschauen';q.b=Math.floor(UHR*.9+q.nr)&1;q.dir=0}return !Z.items.some(function(i){return i.wer===q})}if(geh(ax,ay,'gehen')){q.ls='buecken';q.lt=.36;q.dir=ab?0:1}return false}
 if(q.ls==='buecken'){q.pose='werfen';q.b=q.lt>.18?3:2;if(q.lt<=.18&&!q.halt){q.halt=[P.art,P.n];if(ab)nimm(Z,P,true);else if(Z.klein)Z.klein=Z.klein.filter(function(k){return k.n!==P.n})}if(q.lt<=0)q.ls='traegt';return false}
 if(q.ls==='traegt'){if(geh(bx,by,'tragen')){q.ls='wirft';q.lt=.5;q.dir=ab?1:0}return false}
 if(q.ls==='wirft'){q.pose='tragen';q.b=q.lt>.36?8:q.lt>.26?9:q.lt>.1?10:11;if(q.b>=10&&q.halt){var h=handPunkt(q),p=P;q.halt=null;if(ab){var o2=HP[Math.min(Z.haufen.length,HP.length-1)];flug(Z,p,h[0],h[1],Z.p.stapel.x+o2[0],Z.p.stapel.y-Z.p.stapel.h+o2[1],.3,function(){Z.haufen.push({art:p.art,n:p.n});Z.offen--})}
    else{var j=slot(Z),o=LP[j];flug(Z,p,h[0],h[1],Z.x+o[0],Z.y+o[1]*K-o[2]-2,.36,function(){landet(Z,p,slot(Z));Z.offen--})}if(Z.items.length)Z.items[Z.items.length-1].wer=q}
  if(q.lt<=0){q.liste.shift();q.ls='warten';if(zf()<.16)sage(q,'traeger',2000)}return false}}
function platzVon(Z,i,ab){var n=Z.leute.length,p=Z.p;if(n>1&&i===0)return{x:p.stapel.x+(p.oben?0:2),y:p.stapel.y+(p.oben?-5:0),auf:p.stapel.h-(p.oben?5:4),vor:p.oben?6:0};if(n>1&&i===1)return{x:p.heck.x,y:p.heck.y,auf:0};var q=ab?p.seite:p.klein;return{x:q.x-(i===3?14:0)-(i===3&&!ab?7:0),y:q.y+(i===3?ab?3:9:0),auf:0}}
// Hände ans Holz: zwei an die Deichsel, der Rest schiebt am Heck. Der Fuß steht so, dass die Hand des Bilds genau auf dem Querholz liegt
function anKarren(Z,q,i,n){var zieht=i<2,co=Math.cos(Z.h),si=Math.sin(Z.h),seit=n===1?0:i%2?1:-1,quer=zieht?(n===1?9:12)*(seit||1):(n===3?0:9)*seit,a=zieht?L:-48,bx=Z.x+Z.ds+a*co-quer*si,by=Z.y+(a*si+quer*co)*K,flach=Math.abs(co)>.42;
 q.pose=zieht?'deichsel':'schieben';q.rueck=si<-.42;if(flach)q.dir=co<0?1:0;else{var re=-quer*si;q.dir=n===1&&zieht?(q.dir||0):(zieht?(re<0?1:0):(re>0?1:0))}
 var h=hand(q)||[zieht?(q.dir?8:-8):(q.dir?-22:22),zieht?-20:-22];
 q.x=!zieht&&!flach?Z.x+Z.ds+a*co-seit*12*si:bx-h[0];q.y=by+(zieht?si*9*K:-si*16*K)+(zieht&&flach?0:0);q.auf=0;
 // Höhe der Hand gegen die Höhe des Holzes (21 über dem Boden): den Rest gleicht der Fuß aus, höchstens drei Punkte
 var soll=by-(zieht?21:24)+Math.round(Z.b-Z.hub),ist=q.y+h[1],k=Math.max(-5,Math.min(5,soll-ist));if(zieht&&flach)q.y+=k;q.griff=zieht?Math.hypot(q.x+h[0]-bx,Math.max(0,Math.abs(q.y+h[1]-soll)-(flach?0:si*9*K>0?5:5))):0;if(zieht&&!q.aus){E.griffMax=Math.max(E.griffMax,q.griff);E.griffN++}}
function blockiert(Z,q){var A=mitKunden(Z);for(var s=.15;s<1.3;s+=.2){var d=q.d+s*q.tempo;if(d>q.pf.len)return false;var a=auf(q.pf,d);for(var i=0;i<A.length;i++)if(stoss(a.x,a.y,A[i],s,0,0)&&!stoss(q.x,q.y,A[i],0,0,0))return true}return false}
function laufen(Z,q,dt){if(!q.geht)return true;q.blick=(q.blick||0)-dt;if(q.blick<=0){q.blick=.2+zf()*.1;if(!(q.halt2>12)&&blockiert(Z,q))q.halt2=(q.halt2||0)+.01;else q.halt2=q.halt2>12&&q.frei2>0?q.halt2:0}if(q.halt2>0&&q.halt2<=12){q.halt2+=dt;q.frei2=2;q.pose='stehen';return false}if(q.halt2>12){q.frei2-=dt;if(q.frei2<=0)q.halt2=0}q.d+=q.tempo*dt;q.weg+=q.tempo*dt;var a=auf(q.pf,q.d);q.x=a.x;q.y=a.y;q.auf=0;q.vor=0;q.pose='gehen';if(Math.abs(a.dx)>6)q.dir=a.dx<0?1:0;q.b=Math.floor(q.weg/4.2)&7;if(q.d>=q.pf.len){q.geht=false;q.pose='stehen';if(q.verschwindet){q.aus=true}return true}return false}
function leuteAn(Z,ids){leuteWeg(Z);STEMPEL++;Z.leute=ids.map(function(id,i){return mann(Z,id,i)})}
function bereit(Z,heim){var n=Z.leute.length,ok=true;Z.leute.forEach(function(q,i){if(!brauchtStreifen(q.m,!!Z.ochs||i>1,heim))ok=false});return ok}
function plaeneLaden(Z,e){Z.arten=e.art==='holen'?['leer','leer']:stuecke(e.ladung);if(!Z.arten.length)Z.arten=['leer'];planen(Z,Z.arten,false);Z.lad=[];Z.haufen=Z.plan.filter(function(p){return p.wer==='k'});Z.klein=Z.plan.filter(function(p){return p.wer!=='k'});Z.leute.forEach(function(q){q.kz=null})}
function beginnLaden(Z){var e=eintrag(Z.nr);Z.q=e.ab;ochsAn(Z,e);var I=idsVon(e);ZUG.forEach(function(o){if(o!==Z)o.leute.forEach(function(q){if(I.indexOf(q.id)>=0)q.aus=q.raus=true})});leuteAn(Z,idsVon(e));Z.an=true;luecke(Z,false);plaeneLaden(Z,e);Z.hk=Z.haufen;Z.kk=Z.klein;Z.haufen=[];Z.klein=[];ph(Z,'kommt');Z.los=0;if(Z.nr===3||Z.nr===2&&Z.ochs)knechteFort()}
// Mitten hinein: Wer erst jetzt hinschaut, sieht die Leute schon am Werk
function einsteigen(Z,e,z){var rest=z.f?(e.ab-z.tick)/z.f:99;beginnLaden(Z);if(rest>24)return;Z.sofort=Z.ochsSofort=true}
// Passt die Szene zum Weltkern? Länger als LAGMAX Sekunden daneben (viele Karren zugleich, schnelle Uhr): abkürzen statt ewig hinterherhinken
var LAGMAX=25;function passt(Z,e){var p=Z.ph;if(e.stand===0)return p==='da'||p==='gehen'||p==='abladen'||p==='heim'&&Z.faehrt||p==='kommt'&&Z.t<2;if(e.voll)return true;if(Z.q!==e.ab)return false;
 return e.stand===1?p==='kommt'||p==='laedt'||p==='greift':e.stand===4?p==='weg'||p==='heim'||p==='fort':p==='fort'||p==='weg'}
function abkuerzen(Z,e){E.kurz=(E.kurz|0)+1;Z.lag=0;if(e.stand===0){daheim(Z);if(Z.nr===3&&KN.an&&!KNR)KNR=UHR;return}if(e.stand===1){daheim(Z);beginnLaden(Z);Z.sofort=Z.ochsSofort=true;return}fortSein(Z);Z.q=e.ab;Z.heimQ=0}
function schrittZug(Z,dt){var e=eintrag(Z.nr),z=zeit(),i,n;Z.lag=passt(Z,e)?0:(Z.lag||0)+dt;if(Z.lag>(rollt(Z)?45:LAGMAX))abkuerzen(Z,e);      // wer gerade rollt, darf erst zu Ende fahren
 n=Z.leute.length;Z.t+=dt;
 // Federn: Karren sackt und kommt wieder, die Ladung schwingt nach
 var av=(Z.v-(Z.va||0))/Math.max(dt,.001);Z.va=Z.v;Z.vb+=(-Z.b*160-Z.vb*11)*dt;Z.b+=Z.vb*dt;Z.b=Math.max(-3,Math.min(3,Z.b));Z.wv+=(-av*.12-Z.wa*70-Z.wv*4.4)*dt;Z.wa+=Z.wv*dt;Z.wa=Math.max(-3,Math.min(3,Z.wa));for(i=0;i<Z.lad.length;i++)if(Z.lad[i]&&Z.lad[i].fall>0)Z.lad[i].fall-=dt*5;
 for(i=Z.items.length-1;i>=0;i--){var f=Z.items[i];f.t+=dt;if(f.t>=f.T){Z.items.splice(i,1);f.f()}}
 Z.ds=0;if(Z.nr===3&&Z.ph==='da'&&!M.muster.still){Z.ds=M.muster.s;Z.rot=M.muster.rot;Z.wa=M.muster.v*-.08}
 if(e.stand===4)Z.letzt={nr:Z.nr,ladung:e.ladung,gold:e.gold,art:e.art,zieher:ochsFuhre(e)?{art:'ochse',ids:e.zieher.ids.slice(),namen:(e.zieher.namen||[]).slice()}:{ids:idsVon(e)},ab:e.ab,tot:e.tot,voll:e.voll};
 var spaet=e.stand>=3||e.stand===0||e.ab!==Z.q;      // der Karren ist im Weltkern längst woanders: Szene kurz machen
 switch(Z.ph){
 case'da':if(e.stand===1||e.stand===2&&Z.q!==e.ab&&z.tick<e.ab+12*(z.f||20)){beginnLaden(Z)}else if(e.stand>1&&!(e.voll)){fortSein(Z);Z.q=e.ab}else Z.lad=e.voll?ganz(stuecke(e.ladung)):[];break;
 case'kommt':if(e.stand===0){if(Z.leute.every(function(q){return q.aus}))daheim(Z);else abgang(Z);break}if(!bereit(Z,false)&&Z.t<14)break;
  if(Z.sofort){Z.sofort=false;Z.leute.forEach(function(q,i){var p=platzVon(Z,i);q.x=p.x;q.y=p.y;q.auf=p.auf;q.vor=p.vor||0;q.aus=false;q.geht=false});Z.plane=0;Z.haufen=Z.hk;Z.klein=Z.kk;var sch=Math.max(0,Math.min(Z.plan.length-1,Math.floor(Z.plan.length*(1-(e.ab-z.tick)/LADEN*1.15))));for(i=0;i<sch;i++){var p1=Z.plan[i];nimm(Z,p1,false);Z.klein=Z.klein.filter(function(k){return k.n!==p1.n});Z.lad[i]={art:p1.art,n:i,fall:0};Z.offen--;if(p1.wer==='k')Z.kn++;else p1.wer.liste.shift()}ph(Z,'laedt');break}
  for(i=0;i<n;i++){var q=Z.leute[i];if(q.aus&&!q.da&&Z.los===i&&(i===0||Z.leute[i-1].d>26||Z.leute[i-1].da)){var p2=platzVon(Z,i),pf=wegVomTor(Z.nr-1,p2),eile=z.f&&(e.ab-z.tick)/z.f<16?118:88;if(freiMann(Z,pf,eile)||Z.t>25){q.pf=pf;q.tempo=eile;q.d=0;q.geht=true;q.aus=false;Z.los++;if(i===0)sage(q,'kommen',2200)}}if(q.geht&&laufen(Z,q,dt)){q.da=true;var p3=platzVon(Z,i);q.x=p3.x;q.y=p3.y;q.auf=p3.auf;q.vor=p3.vor||0;q.dir=0}}
  if(Z.leute[0].da||n>1&&Z.leute[1].da){if(Z.plane>0){if(Z.plane===1)wirf(Z.p.stapel.x-30,Z.p.stapel.y-Z.p.stapel.h,6,'staub',-1);Z.haufen=Z.hk;Z.klein=Z.kk;Z.plane=Math.max(0,Z.plane-dt*2.6)}}
  if(Z.leute.every(function(q){return q.da})&&Z.plane===0)ph(Z,'laedt');break;
 case'laedt':if(e.stand===0){planen(Z,Z.lad.filter(Boolean).map(function(l){return l.art}),true);Z.leute.forEach(function(q){q.kz=null;q.halt=null});Z.items=[];ph(Z,'abladen');break}
  var ok=n>1?kette(Z,dt):true;for(i=n>1?2:0;i<n;i++)if(!traeger(Z,Z.leute[i],dt))ok=false;
  if(ok&&Z.offen<=0&&(e.stand!==1||z.tick>=e.ab-1.6*z.f)){ph(Z,'greift');richtVor(Z.nr,HINB[Z.nr-1]);Z.leute.forEach(function(q,i){q.halt=null;q.vx=q.x;q.vy=q.y-q.auf;q.auf=0;q.vor=0})}break;
 case'greift':if(Z.ochs&&!Z.ochsBereit)Z.t=Math.min(Z.t,1.45);var u=Math.min(1,Z.t/1.15);Z.leute.forEach(function(q,i){anKarren(Z,q,rolle(Z,i),Z.ochs?4:n);var x=q.x,y=q.y;if(u<1){q.x=q.vx+(x-q.vx)*u;q.y=q.vy+(y-q.vy)*u+(n>1&&i<2?Math.sin(u*Math.PI)*26:Math.sin(u*Math.PI)*9);q.pose='gehen';q.dir=x<q.vx?1:0;q.weg+=dt*90;q.b=Math.floor(q.weg/4.2)&7}else q.b=0});
  if(u>=1){if(Z.hub<2)Z.hub=Math.min(2,Z.hub+dt*9);if(!Z.gesagt){Z.gesagt=1;sage(Z.leute[0],'zieht',1700,true)}
   if(Z.t>1.5){var k=Z.t-1.5;Z.ds=pend(k*6.2)*1.7*Math.min(1,k*2);Z.rot+=Math.cos(k*6.2)*dt*.5;Z.leute.forEach(function(q){q.b=Math.floor(k*9+q.nr*3)%12;if(zf()<dt*5)wirf(q.x-6,q.y,1,'staub',-1)});if(zf()<dt*6)wirf(Z.x-8,Z.y+6,1,'staub',-1)}
   if(Z.t>3.1&&bau.length<6&&(freiZug(Z,HINB[Z.nr-1],true)||Z.t>(spaet?12:30)&&!zugKommt(14)&&gasseFrei(Z,true))){Z.gesagt=0;Z.B=HINB[Z.nr-1];Z.d=0;Z.v=0;ph(Z,'fort');Z.vb+=34;wirf(Z.x-10,Z.y+6,9,'staub',-1);if(Z.arten&&Z.lad.some(function(l){return l&&l.art==='korb'})||zf()<.5)ruebeAb(Z.x-30,Z.y-40,Z.y+16+zf()*8,-1)}}break;
 case'fort':rollen(Z,dt,n);if(Z.d>150)luecke(Z,true);if(Z.t>3&&Z.t-dt<=3)sage(Z.leute[Math.min(n-1,1)],'faehrt',2300);if(Z.d>=Z.B.len)fortSein(Z);break;
 case'weg':if(e.stand!==0)Z.fehlt=0;else if(!Z.fehlt)Z.fehlt=UHR;if(e.stand===0||e.stand===1){if(e.stand===0&&UHR-(Z.fehlt||UHR)<40&&Z.letzt&&Z.letzt.ab===Z.q&&Z.heimQ!==Z.q&&frei2(Z,Z.letzt))beginnHeim(Z,Z.letzt);else daheim(Z);break}
  if(e.stand===4){if(e.voll){daheim(Z);Z.lad=ganz(stuecke(e.ladung));Z.heimQ=e.ab;break}if(z.f&&(e.zurueck-z.tick)/z.f<HEIMB[Z.nr-1].len/VJ+3)beginnHeim(Z,Z.letzt)}break;
 case'heim':if(!Z.faehrt){if(bereit(Z,true)&&bau.length<6&&freiZug(Z,Z.B,false)||Z.t>25&&gasseFrei(Z,false)&&!zugKommt(16)){Z.faehrt=true;Z.t=0;luecke(Z,true);Z.an=true;Z.leute.forEach(function(q){q.aus=false})}else break}
  rollen(Z,dt,n);if(Z.t>2.5&&Z.t-dt<=2.5)sage(Z.leute[0],Z.ware.gold>0?'heimGold':'heim',2500);if(Z.lue&&Z.d>Z.B.len-190)luecke(Z,false);
  if(Z.d>=Z.B.len){Z.x=Z.p.x;Z.y=Z.p.y;Z.h=0;Z.v=0;Z.vb+=26;wirf(Z.x,Z.y+6,5,'staub',1);ankunft(Z)}break;
 case'abladen':Z.hub=Math.max(0,Z.hub-dt*9);if(Z.t<Z.warte){Z.leute.forEach(function(q,i){var p=platzVon(Z,i,true),u=Math.min(1,Z.t/Z.warte);q.x=q.vx+(p.x-q.vx)*u;q.y=q.vy+(p.y-q.vy)*u+(n>1&&i<2?Math.sin(u*Math.PI)*24:0);q.auf=p.auf*(u>.9?1:0);q.vor=u>.9?p.vor||0:0;q.pose='gehen';q.dir=p.x<q.vx?1:0;q.weg+=dt*90;q.b=Math.floor(q.weg/4.2)&7});break}
  if(Z.plane>0&&Z.offen>0)Z.plane=Math.max(0,Z.plane-dt*3);var ok2=n>1?kette(Z,dt):true;for(i=n>1?2:0;i<n;i++)if(!traeger(Z,Z.leute[i],dt))ok2=false;if(ok2&&Z.offen<=0)abgang(Z);break;
 case'gehen':Z.plane=Math.min(1,Z.plane+dt*2.4);var alle=true;for(i=0;i<n;i++){q=Z.leute[i];if(q.aus){if(Z.los===i)Z.los++;continue}if(!q.geht){if(Z.los===i&&Z.t>.3+i*.45){var pf3=umgekehrt(wegVomTor(Z.nr-1,{x:q.x,y:q.y},true));if(freiMann(Z,pf3,80)||Z.t>22){q.pf=pf3;q.tempo=z.f>50?112:84;q.d=0;q.geht=true;q.verschwindet=true;Z.los++;if(i===n-1)sage(q,'fertig',2200)}else{q.pose='umschauen';q.b=Math.floor(UHR+i)&1}}else if(!q.geht){q.pose='umschauen';q.b=Math.floor(UHR*1.2+i)&1}}else laufen(Z,q,dt);if(!q.aus)alle=false}
  if(alle)daheim(Z);else if(eintrag(Z.nr).stand===1&&eintrag(Z.nr).ab!==Z.q&&Z.leute.every(function(q){return q.aus||q.y<1700}))beginnLaden(Z);break}
 Z.leute.forEach(setzeMann);if(Z.leute.some(function(q){return q.raus})&&Z.ph==='gehen')Z.leute=Z.leute.filter(function(q){if(q.raus){weg(q);STEMPEL++}return !q.raus});var fx=Z.x+Z.ds;Z.fig.x=Math.round(fx);Z.fig.y=Math.round(Z.y);Z.fig.fy=Math.round(Z.y)+.5+(Math.abs(Math.cos(Z.h))>.42?1:0)}
function ganz(A){return A.map(function(a,i){return{art:a,n:i,fall:0}})}
// Niemand steht in zwei Szenen: Ist ein Heimkehrer schon mit einem anderen Karren unterwegs, ist dieser einfach wieder da
function frei2(Z,e){return idsVon(e).every(function(id){var p=per(id);return id<0||!(p&&p.fuhre&&p.fuhre!==Z.nr)&&!ZUG.some(function(o){return o!==Z&&o.leute.some(function(q){return q.id===id})})})}
function beginnHeim(Z,e){Z.heimQ=e.ab;ochsAn(Z,e);Z.ware=e;leuteAn(Z,idsVon(e));Z.B=HEIMB[Z.nr-1];Z.d=0;Z.v=VJ;Z.faehrt=false;Z.lad=ganz(stuecke(e.ladung));Z.arten=stuecke(e.ladung);Z.hub=2;var q=lage(Z.B,0);Z.x=q.x;Z.y=q.y;Z.h=q.h;Z.an=false;ph(Z,'heim');richtVor(Z.nr,Z.B)}
function ankunft(Z){var n=Z.leute.length,A=Z.arten||[];ph(Z,'abladen');Z.warte=1.2;planen(Z,A,true);Z.haufen=[];Z.klein=[];Z.leute.forEach(function(q){q.kz=null;q.halt=null;q.vx=q.x;q.vy=q.y});
 if(Z.ware&&Z.ware.gold>0){goldFlug(Z,Z.ware.gold);wirf(Z.x+20,Z.y-44,12,'gold')}richtFrei(Z.nr)}
function abgang(Z){ph(Z,'gehen');Z.los=0;Z.leute.forEach(function(q){q.y-=q.auf;q.auf=0;q.vor=0;q.halt=null;q.geht=false;q.pose='stehen'});if(Z.nr===3)KNR=UHR+3}
// Kunden haben keine Vorfahrt: Wo die Karrengasse ihre Spur kreuzt (y 1806 bis 1952), warten sie am Rand, solange dort gleich ein Karren durchkommt (kunden.js fragt). y = jetzt, dy = Richtung
var KREUZ=[1806,1952];function imWeg(y,dy){var rein=dy<0?y>=KREUZ[1]&&y<KREUZ[1]+10:y<=KREUZ[0]&&y>KREUZ[0]-10;return rein&&ZUG.some(function(Z){if(!Z.B||!rollt(Z)&&!(Z.ph==='greift'&&Z.t>2.2&&gasseFrei(Z,true)))return false;var da=false;for(var s=0;s<4.5&&!da;s+=.3)zugPunkte(Z,Math.min(Z.B.len,rollD(Z,s)),function(x,y2){if(x>725&&x<818&&y2<1960)da=true});return da})}
function vornFrei(Z){var A=mitKunden(Z),frei=true,J=[];zugPunkte(Z,Z.d,function(x,y){J.push([x,y])});for(var s=.3;s<2&&frei;s+=.4){var n=0;zugPunkte(Z,Math.min(Z.B.len,Z.d+VJ*s),function(x,y){var m=n++;for(var i=0;i<A.length&&frei;i++)if(A[i].wer&&(m===1||!A[i].zug)&&stoss(x,y,A[i],s,13,6)&&!stoss(J[m][0],J[m][1],A[i],0,13,6)){frei=false;Z.sperrt=A[i].wer||'kunde'}})}return frei}
function rollen(Z,dt,n){Z.blick=(Z.blick||0)-dt;if(Z.blick<=0){Z.blick=.25;Z.zu2=!(Z.warten>9)&&Z.t>1&&!vornFrei(Z)}if(Z.zu2)Z.warten=(Z.warten||0)+dt;else if(Z.warten>0)Z.warten=Math.max(0,Z.warten-dt*2);var rest=Z.B.len-Z.d,ziel=Z.zu2?0:Z.ph==='heim'&&rest<70?Math.max(13,VJ*rest/70):VJ,bes=Z.ph==='fort'&&Z.t<1.2?30:60;Z.v+=Math.max(-bes*(Z.zu2?3:1.6)*dt,Math.min(bes*dt,ziel-Z.v));Z.vz=Z.zu2?Z.v:Math.max(20,Z.v);Z.hub=2;var alt=Z.d;Z.d=Math.min(Z.B.len,Z.d+Z.v*dt);if(rest<1)Z.d=Z.B.len;var q=lage(Z.B,Z.d),dd=Z.d-alt;Z.x=q.x;Z.y=q.y;Z.h=q.h;Z.rot+=dd/BAU[Z.nr-1].r;
 if(((Z.d/47+Z.nr*.3)|0)!==((alt/47+Z.nr*.3)|0)){Z.vb+=(zf()<.3?-46:24);Z.wv+=(zf()-.5)*16}Z.spt-=dd;if(Z.spt<0){Z.spt=9+zf()*12;var co=Math.cos(Z.h),si=Math.sin(Z.h),s=zf()<.5?-1:1;wirf(Z.x-si*s*15-co*8,Z.y+co*s*15*K,1,'staub',-co)}
 Z.leute.forEach(function(q,i){q.weg+=dd;var f=Math.floor(q.weg/2.7+q.nr*4.3);q.b=f%12;anKarren(Z,q,rolle(Z,i),Z.ochs?4:n)})}
function goldFlug(Z,g){var s=t('gold',{g:g}),c=leinwand(160,24),k=c.getContext('2d');k.font='20px '+FONT;var w=Math.ceil(k.measureText(s).width)+6;k.textBaseline='top';k.fillStyle='#241608';[[0,2],[4,2],[2,0],[2,4]].forEach(function(o){k.fillText(s,o[0],o[1])});k.fillStyle='#f0c94a';k.fillText(s,2,2);
 var x=Math.round(Z.x-w/4),y=Z.y-78,t0=UHR,id='mv5-gold-'+Z.nr;L4.leben({id:id,ebene:'oben',fps:15,rect:{x:x,y:y-22,w:80,h:36},male:function(gg){var u=Math.min(1,(UHR-t0)/2.4);gg.globalAlpha=u>.75?(1-u)/.25:1;gg.drawImage(c,x,y-Math.round(u*16),80,12);gg.globalAlpha=1}});setTimeout(function(){L4.entferne(id)},4000)}

// ── Die zwei Knechte aus MV0: Ist Karren 3 im Dienst, treten sie zur Seite und beraten; danach schieben sie wieder ──
function ochs2(){var Z=ZUG[1];return !!(Z.ochs&&Z.ph!=='weg'&&Z.ph!=='fort'||root.L4OCHSEN&&L4OCHSEN.jobs()[2])}
var KNR=0,KN={an:false,t:0,ziel:0,gesagt:0},KPL=[[728,1742,0],[750,1751,1]];
function knechteFort(){M.muster.still=true;M.musterAnfang();KN.an=true;KN.t=0}
function knechteSchritt(dt){if(!KN.an)return;var L3=M.leute(),A=[L3[1],L3[2]],zurueck=(KNR&&UHR>KNR||!KNR&&ZUG[2].ph==='da'&&ZUG[2].an&&!ochs2())&&ZUG[2].ph==='da'&&!ochs2(),fertig=true;KN.t+=dt;
 A.forEach(function(p,i){if(!p.fig)return;var zx=zurueck?p.x0:KPL[i][0],zy=zurueck?KPL0[i]:KPL[i][1],dx=zx-p.x,dy=zy-p.fig.fy0,l;if(p.fig.fy0==null)p.fig.fy0=p.fig.fy;dy=zy-p.fig.fy0;l=Math.hypot(dx,dy);p.weg=(p.weg||0);
  if(l>1.2){var s=Math.min(l,56*dt);p.x+=dx/l*s;p.fig.fy0+=dy/l*s;p.weg+=s;p.pose='gehen';if(Math.abs(dx)>2)p.dir=dx<0?1:0;fertig=false}else{p.pose=(UHR*.4+i*.5)%2<.8?'umschauen':'stehen';p.t+=dt;p.dir=KPL[i][2]}p.fig.y=p.fig.fy=Math.round(p.fig.fy0)});
 if(zurueck&&fertig){KN.an=false;KNR=0;A.forEach(function(p){if(p.fig)p.fig.y=p.fig.fy=p.fy});M.muster.still=false;M.musterAnfang()}
 else if(!zurueck&&fertig&&KN.t>KN.gesagt&&UHR>REDE){KN.gesagt=KN.t+9+zf()*8;var w=zf()<.5?0:1;if(A[w].fig)sage({x:A[w].x,y:A[w].fig.fy,auf:0},'zuschauer',2400)}}
var KPL0=[M.karren[2].y+1,M.karren[2].y+1];

// ── Aufbau ──
bau.push(function(){SCHATT=schattenBild();PLANEB=planeMalen();E.bytes+=160*80*4+64*40*4});
[1,2,3,4,5].forEach(function(n){bau.push(function(){richt(n,0,true)});bau.push(function(){BAUMEL[n-1]=baumelMalen(n)})});
var STEHT=false;function aufbauen(){if(STEHT)return;STEHT=true;ZUG.forEach(function(Z){Z.ds=0;
  var k=Z.p,NIE=1e-6;
  // Stehendes: nur neu gemalt, wenn sich etwas ändert (L4.neuStelle). Die Figur ist dann leer und nur zum Antippen da
  Z.ruhe=L4.leben({id:'mv5-ruhe-'+Z.nr,ebene:'sortiert',fy:k.y+1.5,fps:NIE,rect:{x:k.x-54,y:k.y-84,w:150,h:110},male:function(g){if(Z.still)karrenMalen(g,Z)}});
  Z.wind=L4.leben({id:'mv5-wind-'+Z.nr,ebene:'sortiert',fy:k.y+1.6,fps:9,rect:{x:k.x-62,y:k.y-(Z.nr===5?62:43)-3,w:28,h:34},male:function(g){if(Z.still)baumeln(g,Z,Math.round(Z.x),Math.round(Z.y))}});
  Z.fig=L4.figur({id:'mv5-karren-'+Z.nr,art:'karren',x:Z.x,y:Z.y,fy:Z.y+1,bw:112,bh:112,unten:60,tw:58,th:60,male:function(g){if(!Z.still)karrenMalen(g,Z)},tippen:function(){oeffne(Z.nr)}});
  var hx=Math.min(k.stapel.x-68,k.klein.x-66),hy=k.stapel.y-k.stapel.h-54;Z.hr={x:hx,y:hy,w:Math.max(k.stapel.x+6,k.klein.x-12)-hx,h:Math.max(k.klein.y,k.stapel.y)+6-hy};
  L4.leben({id:'mv5-haufen-'+Z.nr,ebene:'sortiert',fy:k.stapel.y-.6,fps:NIE,rect:Z.hr,male:function(g){haufenMalen(g,Z)}});
  Z.ff=L4.figur({id:'mv5-flug-'+Z.nr,art:'flug',x:-999,y:-999,fy:-999,bw:1,bh:1,unten:1,male:function(g){for(var i=0;i<Z.items.length;i++){var f=Z.items[i],o=flugOrt(f);g.save();g.translate(Math.round(o[0]),Math.round(o[1])-9);g.rotate((o[2]-.5)*(Z.ab?-.5:.5)*Math.sin(o[2]*Math.PI));g.drawImage(ware(f.p.art,f.p.n),-15,-17);g.restore()}}});
  L4.gehkarte.setze({x:Z.p.x-58,y:Z.p.y-8,w:150,h:18},1)});
 L4.leben({id:'mv5-teile',ebene:'sortiert',fy:1990,fps:30,rect:TR,male:teileMalen})}
var TR={x:-99,y:-99,w:1,h:1};
function flugOrt(f){var u=Math.min(1,f.t/f.T);return[f.x0+(f.x1-f.x0)*u,f.y0+(f.y1-f.y0)*u-4*f.h*u*(1-u),u]}
// Kästen so klein wie möglich: Nur was darin liegt, wird neu gemalt
function kaesten(Z){var f=Z.fig,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;if(Z.items.length){Z.items.forEach(function(i){var o=flugOrt(i);x0=Math.min(x0,o[0]-21);x1=Math.max(x1,o[0]+21);y0=Math.min(y0,o[1]-30);y1=Math.max(y1,o[1]+16)});f=Z.ff;f.x=(x0+x1)/2;f.bw=(x1-x0)/2;f.fy=f.y=Math.max(Z.y+46,y1);f.bh=f.fy-y0;f.unten=1}else Z.ff.x=Z.ff.y=Z.ff.fy=-999;
 var st=Z.an&&Z.ph==='da'&&!(Z.nr===3&&!M.muster.still)&&Math.abs(Z.b)<.4&&Math.abs(Z.wa)<.4,key=st+'|'+Z.lad.length;f=Z.fig;if(key!==Z.rkey){Z.rkey=key;Z.still=st;L4.neuStelle(Z.ruhe.rect)}
 if(st||!Z.an){f.bw=f.bh=f.unten=1}else{var r=richt(Z.nr,hi(Z.h),false);f.bw=Math.max(-r.ox,r.ox+r.w)+9;f.bh=Math.max(-r.oy+4,84);f.unten=Math.max(r.oy+r.hh+4,26)}
 key=Math.round(Z.plane*20)+'|'+Z.haufen.map(function(q){return q.n}).join()+'|'+(Z.klein||[]).map(function(q){return q.n}).join();if(key!==Z.hkey){Z.hkey=key;L4.neuStelle(Z.hr)}}
function teileKasten(){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,i,q;for(i=0;i<30;i++){q=TEIL[i];if(!q.an)continue;x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x+5);y1=Math.max(y1,q.y+5)}RUEB.forEach(function(q){if(!q.an&&!q.neu)return;q.neu=q.an;x0=Math.min(x0,q.x-6);y0=Math.min(y0,q.y-11);x1=Math.max(x1,q.x+7);y1=Math.max(y1,q.b+3)});if(x1<x0){TR.x=TR.y=-99;TR.w=TR.h=1;return}TR.x=Math.floor(x0/16)*16;TR.y=Math.floor(y0/16)*16;TR.w=Math.ceil(x1/16)*16-TR.x;TR.h=Math.ceil(y1/16)*16-TR.y}
function imBild(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return c.y+h>1390&&c.x-w<(root.L4OCHSEN?1600:900)&&c.x+w>20&&c.z>.18}
function schritt(dt){UHR+=dt;if(!STEHT)return;var f3=zeit().f;VJ=VR*(f3>50?1.45:f3>30?1.2:1);STAND=meldung()||STAND;if(FRISCH){if(!STAND)return;FRISCH=false;neuAnfang()}npcMerken(dt);knechteSchritt(dt);ZUG.forEach(function(Z){schrittZug(Z,dt);kaesten(Z)});if(root.L4OCHSEN)try{L4OCHSEN.schritt(dt)}catch(e){E.fehler='ochsen '+e}teileSchritt(dt);ruebenSchritt(dt);teileKasten();if(OFFEN&&UHR>OFFEN.neu)karteNeu()}
function neuAnfang(){var z=zeit();ZUG.forEach(function(Z){var e=eintrag(Z.nr);Z.q=0;Z.letzt=null;if(Z.ph!=='da'||!Z.an)daheim(Z);if(e.stand===1)einsteigen(Z,e,z);else if(e.stand>1){Z.q=e.ab;if(e.voll){Z.lad=ganz(stuecke(e.ladung))}else fortSein(Z)}if(Z.nr===3&&e.stand>0&&!KN.an)knechteFort();else if(Z.nr===3&&e.stand===0&&KN.an&&!KNR)KNR=UHR})}
var RAF=0,LETZT=0,PAUSE=false,SEIT=0;function planenBild(ms){if(RAF||PAUSE)return;RAF=1;if(ms)setTimeout(function(){root.requestAnimationFrame(takt)},ms);else root.requestAnimationFrame(takt)}
function takt(ts){RAF=0;if(PAUSE)return;if(!L4.laeuft||!L4.laeuft()){LETZT=0;planenBild(500);return}var t0=jetzt();
 if(!STEHT){if(L4._offen()>0){planenBild();return}if(bau.length){while(bau.length&&jetzt()-t0<2)bau.shift()();planenBild();return}aufbauen()}
 else while(bau.length&&jetzt()-t0<1.5)bau.shift()();
 var sicht=imBild();if(LETZT&&ts-LETZT>2500){LETZT=0;FRISCH=true}      // Seite hing oder war verborgen: neu einsteigen
 var dt=LETZT?Math.min(sicht?.06:.5,(ts-LETZT)/1000):0;LETZT=ts;schritt(dt);var ms=jetzt()-t0;E.n++;E.summe+=ms;E.schrittMax=Math.max(E.schrittMax,ms);planenBild(sicht?0:180)}
planenBild(300);

// ══════ Bedienung ══════
// Karte des Karrens. daheim: alles ist schon vorgeschlagen, „los“ genügt. Unterwegs: Auskunft und umkehren
var OFFEN=null,WAHL={},ZIELE=null,GRENZ=null,KLICK=false;
function kartEl(){return D.querySelector('#ludus4 .l4rahmen > .l4karte')||D.querySelector('#ludus4 .l4karte')}
function dauer(tk){var h=Math.max(0,tk)/500;return h>=24?t('tage',{d:Math.floor(h/24),h:Math.round(h%24)}):h<1?t('minuten',{m:Math.max(5,Math.round(h*12)*5)}):t('stunden',{h:Math.round(h)})}
function freie(){var S=root.AT3SPIEL,G=S&&S.glad,L=[],id,fort={};if(!G||!G.per)return L;[G.ang,G.fa].forEach(function(A){(A&&A.zug||[]).forEach(function(z){(z.ids||[]).forEach(function(i){fort[i]=1})})});((G.ar&&G.ar.termin&&G.ar.termin.ids)||[]).forEach(function(i){fort[i]=1});
 for(id in G.per){var e=G.per[id];if(!e||e.ruht||e.fuhre||fort[id]||e.tot||HATK(+id))continue;L.push({id:+id,name:e.name||('#'+id),hp:e.hp==null?100:e.hp})}return L.sort(function(a,b){return b.hp-a.hp||a.id-b.id})}
function HATK(id){return ZUG.some(function(Z){return Z.ph!=='gehen'&&Z.leute.some(function(q){return q.id===id&&!q.aus})})}
function oeffne(nr,id){var e=kartEl();if(!e||!TX)return;klickAn(e);WAHL={nr:nr,art:WAHL.art||'bringen',ort:WAHL.ort,ids:null,za:null,ochsen:WAHL.ochsen,lad:null,hand:false,meld:'',wer:id};OFFEN={nr:nr,neu:UHR+1,st:-1};e.innerHTML='<button class="l4zu" aria-label="Close">×</button><p class="leise">'+ESC(t('laedt'))+'</p>';e.hidden=false;e.dataset.id='mv5-karren';holen()}
function offen(){var e=kartEl();return OFFEN&&e&&!e.hidden&&e.dataset.id==='mv5-karren'?e:null}
function karteNeu(){OFFEN.neu=UHR+1;if(!offen()){OFFEN=null;return}var s=eintrag(OFFEN.nr).stand;if(s>0||s!==OFFEN.st)malen()}
function holen(){var k=kern();if(!k||!k.fuhrZiele){malen();return}Promise.all([k.fuhrZiele(),k.lagerDaten(),k.waffenstandDaten({ab:0,n:60}),k.ochsen&&!/[?&]mv7b1?=0\b/.test(root.location&&root.location.search||'')?k.ochsen().catch(function(){return null}):Promise.resolve(null)]).then(function(a){ZIELE=a[0].ziele||[];GRENZ=a[0].grenzen||{zieher:4,jeKopf:15,waffe:1,nie:[]};WAHL.lager=a[1];WAHL.stand=a[2];WAHL.ochsen=(a[3]&&a[3].tiere||[]).filter(function(o){return o.zug&&(o.wohnt==='stall'||o.wohnt==='pen'||o.wohnt==='road')});
  var o=ZIELE.filter(function(z){return z.offen});if(!o.some(function(z){return z.ort===WAHL.ort}))WAHL.ort=o.length?o[0].ort:null;vorwahl();malen();markt()},function(x){E.fehler=String(x);malen()})}
function waren(){return WAHL.lager&&WAHL.lager.waren||[]}function teile(){return WAHL.stand&&WAHL.stand.ware||[]}
function ochsFrei(){return(WAHL.ochsen||[]).filter(function(o){return !o.frei})}
function vorwahl(){var F=freie(),da=waren().reduce(function(s,w){return s+w.m},0)+teile().length*GRENZ.waffe,OF=ochsFrei();if(!WAHL.ids&&OF.length){WAHL.za='ochse';WAHL.ids=[OF[0].nr]}if(!WAHL.ids)WAHL.za='mensch';if(!WAHL.ids)WAHL.ids=F.slice(0,Math.max(1,Math.min(GRENZ.zieher,F.length,WAHL.art==='holen'?2:Math.max(2,Math.ceil(da/GRENZ.jeKopf))))).map(function(f){return f.id});if(!WAHL.hand&&WAHL.art==='bringen')WAHL.lad=vorschlag(waren(),teile(),platz(),GRENZ.waffe);if(WAHL.art==='holen'&&!WAHL.hand)WAHL.lad=einkauf()}
function platz(){if(WAHL.za==='ochse'){var L=(WAHL.ids||[]).map(function(n){var o=(WAHL.ochsen||[]).filter(function(x){return x.nr===n})[0];return o?o.last:0});if(L.length<2)return L[0]||0;var lo=Math.min(L[0],L[1]),hi=Math.max(L[0],L[1]);return Math.round(2*lo*1.08+(hi-lo)*.35)}return(WAHL.ids||[]).length*GRENZ.jeKopf}
// Preise am Ziel: der Marktkern kennt sie (hebel info). Antwortet er nicht, geht es auch ohne
function markt(){var ort=WAHL.ort,S=root.AT3SPIEL,K2=S&&S.karte&&S.karte();if(ort==null||!K2||!K2.hebel)return;WAHL.preise=null;K2.hebel({op:'info',k:ort}).then(function(a){if(WAHL.ort!==ort||!a||!a.heb)return;WAHL.preise=a.heb.waren;if(WAHL.art==='holen'&&!WAHL.hand)WAHL.lad=einkauf();malen()},function(){})}
var GRUNDW=[['wheat','Wheat'],['logs','Logs'],['planks','Planks'],['wine','Wine'],['cheese','Cheese'],['cloth','Cloth'],['salt','Salt'],['leather','Leather']];
function angebot(){var nie=GRENZ&&GRENZ.nie||[];return(WAHL.preise?WAHL.preise.filter(function(w){return w.v>0&&nie.indexOf(w.id)<0}).map(function(w){return{id:w.id,name:w.name,p:w.b*w.p,da:w.v}}):GRUNDW.map(function(w){return{id:w[0],name:w[1],p:0,da:9999}})).slice(0,12)}
function einkauf(){var A=angebot(),k=WAHL.lager?WAHL.lager.gold:0,r=platz(),V=[];A.slice(0,2).forEach(function(w,i){var m=Math.min(Math.ceil(platz()/2),r,w.da,w.p>0?Math.floor(k/2/w.p):99);if(m>0){V.push({id:w.id,m:m});r-=m}});return V}
function menge(id,st){var n=0;(WAHL.lad||[]).forEach(function(e){if(st?e.stueck===id:e.id===id)n=st?1:e.m});return n}
function preis(id){var p=0;(WAHL.preise||[]).forEach(function(w){if(w.id===id)p=w.b*w.p});return p}
function knopf(a,txt,o){o=o||{};return'<button class="knopf klein'+(o.k?' '+o.k:'')+'" data-mv5="'+a+'"'+(o.v!=null?' data-v="'+ESC(o.v)+'"':'')+(o.aus?' disabled':'')+(o.an!=null?' aria-pressed="'+!!o.an+'"':'')+(o.l?' aria-label="'+ESC(o.l)+'"':'')+'>'+ESC(txt)+'</button>'}
function ladText(L2){return L2.map(function(w){return w.stueck!=null?(w.name||String(w.def||'').replace(/^\w/,function(c){return c.toUpperCase()})):w.m+' '+w.name}).join(', ')}
function malen(){var e=offen();if(!e)return;var nr=OFFEN.nr,f=eintrag(nr),z=zeit(),roll=e.scrollTop,ro=e.querySelector('.mv5orte'),rl=ro?ro.scrollLeft:0;OFFEN.st=f.stand;
 var h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(t('karre.'+nr))+'</b><br><span class="leise">'+ESC(t('sub.'+nr))+'</span>';if(WAHL.meld)h+='<p class="satz">'+ESC(WAHL.meld)+'</p>';
 if(f.stand>0)h+=unterwegs(f,z);else if(!ZIELE)h+='<p class="leise">'+ESC(t('laedt'))+'</p>';else h+=daheimKarte();
 e.innerHTML=h;e.scrollTop=roll;ro=e.querySelector('.mv5orte');if(ro)ro.scrollLeft=rl}
function unterwegs(f,z){var rest=f.stand===1?f.ab:f.stand===2?f.an:f.stand===4?f.zurueck:f.an,A=f.ladung.filter(function(w){return !w.wunsch}),Wu=f.ladung.filter(function(w){return w.wunsch}),n=f.zieher&&f.zieher.namen||[],s=f.stand===4&&f.voll?t('st.voll'):t('st.'+f.stand+(f.grund&&f.stand===4?'.'+f.grund:''),{ort:f.ortName,h:dauer(rest-z.tick)});
 if(f.stand===4&&f.grund&&TX['st.4.'+f.grund]==null)s=t('st.4',{ort:f.ortName,h:dauer(rest-z.tick)});
 var h='<p>'+ESC(s)+'</p><dl class="mv5dl"><dt>'+ESC(t('ziel'))+'</dt><dd>'+ESC(f.ortName)+'</dd><dt>'+ESC(t('ladung'))+'</dt><dd>'+ESC(A.length?ladText(A):t('leer'))+(Wu.length?'<br><span class="leise">'+ESC(t('wunsch',{was:ladText(Wu)}))+'</span>':'')+'</dd><dt>'+ESC(t('zieher'))+'</dt><dd>'+ESC(n.length?n.join(', '):t('fremde'))+(f.tot?'<br><span class="leise">'+ESC(t(f.tot>1?'totn':'tot1',{n:f.tot}))+'</span>':'')+'</dd><dt>'+ESC(t('zurueck'))+'</dt><dd>'+ESC(f.voll?t('da'):t('in',{h:dauer(f.zurueck-z.tick)}))+'</dd>';
 if(f.gold)h+='<dt>'+ESC(t(f.gold>0?'erloes':'kosten'))+'</dt><dd>'+ESC(t('g',{g:Math.abs(f.gold)}))+'</dd>';h+='</dl>';if(f.stand<3&&!f.grund)h+='<p>'+knopf('zurueck',t(f.stand===1?'absagen':'umkehren'),{aus:WAHL.wart})+'</p>';return h}
function daheimKarte(){var F=freie(),P=platz(),g=gewicht(WAHL.lad||[],GRENZ.waffe),zi=ZIELE.filter(function(z){return z.ort===WAHL.ort})[0],h='<div class="mv5art" role="group">'+knopf('art',t('bringen'),{v:'bringen',an:WAHL.art==='bringen'})+knopf('art',t('holen'),{v:'holen',an:WAHL.art==='holen'})+'</div>';
 if(!ZIELE.length)return h+'<p class="leise">'+ESC(t('keinZiel'))+'</p>';
 h+='<h4>'+ESC(t('wohin'))+'</h4><div class="mv5orte">'+ZIELE.map(function(z){return knopf('ort',z.name+' · '+(z.offen?dauer(z.t):t('zu')),{v:z.ort,an:z.ort===WAHL.ort,aus:!z.offen})}).join('')+'</div>';
 h+='<h4>'+ESC(t('was'))+' <span class="leise">'+ESC(t('voll',{n:g,p:P}))+'</span></h4><div class="mv5balken"><i style="width:'+Math.min(100,P?g/P*100:0)+'%"'+(g>P?' class="zuviel"':'')+'></i></div>';
 if(WAHL.art==='bringen'){var Wa=waren(),Te=teile();if(!Wa.length&&!Te.length)h+='<p class="leise">'+ESC(t('nichts'))+'</p>';h+='<div class="mv5liste">'+Wa.map(function(w){var m=menge(w.id),p=preis(w.id);return zeile(w.name,t('lager',{n:w.m})+(p?' · '+t('preis',{p:Math.round(p*10)/10}):''),w.id,m,w.m)}).join('');
  if(Te.length){var nS=(WAHL.lad||[]).filter(function(x){return x.stueck!=null}).length;h+=zeile(t('waffen'),t('waffenda',{n:Te.length}),'*',nS,Te.length)}h+='</div>'}
 else{h+='<div class="mv5liste">'+angebot().map(function(w){return zeile(w.name,w.p?t('preis',{p:Math.round(w.p*10)/10}):t('preis0'),w.id,menge(w.id),w.da)}).join('')+'</div>'}
 var ox=WAHL.za==='ochse',OL=WAHL.ochsen||[],MX=GRENZ.ochsen||2;h+='<h4>'+ESC(t('wer'))+' <span class="leise">'+ESC(ox?t('kopfOx',{n:WAHL.ids.length,m:MX,p:P}):t('kopf',{n:WAHL.ids.length,m:GRENZ.zieher,p:GRENZ.jeKopf}))+'</span></h4>';
 if(OL.length)h+='<div class="mv5leute mv7bochs">'+OL.slice(0,7).map(function(o){var an=ox&&WAHL.ids.indexOf(o.nr)>=0;return knopf('ochse',o.name+' · '+o.rasseName+(o.frei?' · '+t('ox.'+o.frei):''),{v:o.nr,an:an,aus:!!o.frei&&!an||!an&&ox&&WAHL.ids.length>=MX})}).join('')+'</div>';
 h+=F.length?'<div class="mv5leute">'+F.slice(0,24).map(function(f){var an=!ox&&WAHL.ids.indexOf(f.id)>=0;return knopf('mann',f.name,{v:f.id,an:an,aus:!an&&!ox&&WAHL.ids.length>=GRENZ.zieher})}).join('')+'</div>':'<p class="leise">'+ESC(t('keiner'))+'</p>';
 var warum=!WAHL.ids.length?t('f.nobody'):!g?t('f.empty'):g>P?t('f.heavy'):!zi?t('f.no_place'):'';h+='<div class="mv5los"><span class="leise">'+ESC(warum||t('heimin',{h:dauer(zi.t*2+1600)}))+'</span>'+knopf('los',t(WAHL.wart?'geht':'los'),{aus:!!warum||WAHL.wart,k:'mv5go'})+'</div>';return h}
function zeile(name,sub,id,m,max){return'<div class="mv5w"><span>'+ESC(name)+'<br><span class="leise">'+ESC(sub)+'</span></span><span class="mv5z">'+knopf('minus','−',{v:id,aus:!m,l:t('weniger',{w:name})})+'<b>'+m+'</b>'+knopf('plus','+',{v:id,aus:m>=max,l:t('mehr',{w:name})})+'</span></div>'}
function aendern(id,plus){WAHL.hand=true;var L2=WAHL.lad=(WAHL.lad||[]).slice(),r=platz()-gewicht(L2,GRENZ.waffe);
 if(id==='*'){var an={};L2.forEach(function(e){if(e.stueck!=null)an[e.stueck]=1});var T=teile().slice().sort(function(a,b){return b.preis-a.preis});if(plus){if(r>=GRENZ.waffe)T.some(function(s){if(an[s.id])return false;L2.push({stueck:s.id});return true})}else for(var j=L2.length-1;j>=0;j--)if(L2[j].stueck!=null){L2.splice(j,1);break}return}
 var i=-1,w=WAHL.art==='bringen'?waren().filter(function(x){return x.id===id})[0]:angebot().filter(function(x){return x.id===id})[0],max=w?(WAHL.art==='bringen'?w.m:w.da):0;L2.forEach(function(e,k){if(e.id===id)i=k});var m=i>=0?L2[i].m:0,n=plus?Math.min(max,m+Math.min(5,Math.max(0,r))):Math.max(0,m-5);if(i>=0){if(n)L2[i]={id:id,m:n};else L2.splice(i,1)}else if(n)L2.push({id:id,m:n})}
function klickAn(e){if(KLICK)return;KLICK=true;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-mv5]'):null;if(!b||b.disabled||!OFFEN)return;var a=b.dataset.mv5,v=b.dataset.v;WAHL.meld='';
  if(a==='art'){WAHL.art=v;WAHL.hand=false;WAHL.ids=null;vorwahl()}else if(a==='ort'){WAHL.ort=+v;malen();markt();return}else if(a==='plus'||a==='minus')aendern(v,a==='plus');
  else if(a==='mann'||a==='ochse'){v=+v;var za=a==='mann'?'mensch':'ochse';if(WAHL.za!==za){WAHL.za=za;WAHL.ids=[]}var i=WAHL.ids.indexOf(v);if(i>=0)WAHL.ids.splice(i,1);else WAHL.ids.push(v);vorwahl()}
  else if(a==='los'){senden('fuhreLos',{karre:OFFEN.nr,zieher:{art:WAHL.za==='ochse'?'ochse':'mensch',ids:WAHL.ids.slice()},ladung:WAHL.lad,ort:WAHL.ort,art:WAHL.art});return}else if(a==='zurueck'){senden('fuhreZurueck',{karre:OFFEN.nr});return}malen()})}
// Befehl an den Weltkern; seine Antwort (zustand.fuhren.q) entscheidet, was hier steht
function senden(art,w){var k=kern();if(!k||WAHL.wart)return;var q0=((k.zustand.fuhren||{}).q||{}).n|0,nr=w.karre,vers=0;WAHL.wart=true;k.befehl(art,w);malen();(function sieh(){var q=(k.zustand.fuhren||{}).q;if(q&&(q.n|0)>q0){WAHL.wart=false;STAND=meldung()||STAND;if(q.ok){if(art==='fuhreLos'){E.los=(E.los|0)+1;OFFEN=null;if(L4.karteZu)L4.karteZu();hinsehen(nr)}else{WAHL.meld=t('kehrt');malen()}}else{WAHL.meld=TX['f.'+q.grund]!=null?t('f.'+q.grund):t('f.sonst');if(q.grund==='missing')WAHL.hand=false;holen()}return}
  if(++vers>80){WAHL.wart=false;WAHL.meld=t('f.sonst');malen();return}setTimeout(sieh,60)})()}
function hinsehen(nr){var c=L4.kamera(),p=PLATZ[nr-1],w=c.cw/2/c.z,h=c.ch/2/c.z;if(Math.abs(c.x-p.x)>w*.7||Math.abs(c.y-p.y)>h*.7)L4.fokus({x:p.x+20,y:p.y-50},Math.max(c.z,.9))}
if(root.fetch)root.fetch(BASIS+'../sprache/karrenplatz-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j},function(e){E.fehler='texts '+e});
if(D.head&&!D.getElementById('mv5Css')){var cs=D.createElement('style');cs.id='mv5Css';cs.textContent='#ludus4 .l4karte h4{margin:8px 0 3px;font:inherit;color:var(--blut);border-bottom:1px dotted var(--rand)}#ludus4 .mv5art,#ludus4 .mv5leute{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#ludus4 .mv5art .knopf{flex:1}#ludus4 .mv5orte{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}#ludus4 .mv5orte .knopf{flex:none}'+
 '#ludus4 [data-mv5]{min-height:44px;min-width:44px}#ludus4 [data-mv5][aria-pressed="true"]{outline:2px solid var(--blut);outline-offset:-2px;font-weight:bold}#ludus4 .mv5leute{max-height:104px;overflow:auto}#ludus4 .mv5liste{max-height:168px;overflow:auto}#ludus4 .mv5w{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px dotted var(--rand);padding:3px 2px}#ludus4 .mv5z{display:flex;align-items:center;gap:6px;flex:none}#ludus4 .mv5z b{min-width:2ch;text-align:center}'+
 '#ludus4 .mv5balken{height:8px;border:1px solid var(--rand);margin:2px 0 4px}#ludus4 .mv5balken i{display:block;height:100%;background:#8a6236}#ludus4 .mv5balken i.zuviel{background:var(--blut)}#ludus4 .mv5los{position:sticky;bottom:-8px;display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--papier);padding:8px 0}#ludus4 .mv5dl{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;margin:6px 0}#ludus4 .mv5dl dt{color:var(--blut)}#ludus4 .mv5dl dd{margin:0}';D.head.appendChild(cs)}

function mannNeu(id,fid,tip){var m=mannHolen(id,true),q={id:id,m:m,nr:0,x:-999,y:-999,dir:0,rueck:false,pose:'stehen',b:0,weg:0,halt:null,auf:0,pf:null,d:0,fig:null,aus:false,vor:0};
 q.fig=L4.figur({id:fid,art:'karren',x:-999,y:-999,fy:-999,bw:36,bh:100,tw:13,th:54,unten:6,male:function(g){mannMalen(g,q)},tippen:tip||function(){}});return q}
root.L4KARREN=Object.assign(GEO,{wirf:function(x,y,n,a,d){wirf(x,y,n,a,d)},leutchen:{neu:mannNeu,setze:setzeMann,weg:weg,streifen:function(q,u,r){return streifen(q.m,u,r)},bereit:function(q){return !!q.m.grund||q.m.fehlt},sage:function(q,s,ms){if(!L4.zeige||!q||q.aus)return;L4.zeige({x:Math.round(q.x),y:Math.round(q.y-L4.MASS-9)},s,{ms:ms||2400})}},mitKunden:function(){return mitKunden(null)},stoss:stoss,gasseFrei:function(hin){return ZUG.every(function(o){return !rollt(o)||(o.ph==='fort')===hin})},rollt:function(nr){return rollt(ZUG[nr-1])},stempel:function(){return STEMPEL},imWeg:imWeg,mess:E,zug:function(){return ZUG},schritt:schritt,hat:function(id){return ZUG.some(function(Z){return Z.leute.some(function(q){return q.id===id})})},andere:function(){return andere(null).map(function(o){o.mv5=1;return o})},oeffne:oeffne,wahl:function(){return WAHL},texte:function(){return TX},
 pause:function(an){PAUSE=!!an;if(!an){LETZT=0;planenBild()}},probe:function(k){PROBE=k;FRISCH=true;STAND=null},frisch:function(){FRISCH=true},aufbauen:function(){while(bau.length)bau.shift()();aufbauen();while(bau.length)bau.shift()()},malKarren:malKarren,ware:ware,radMalen:radMalen,bau:bau,teile:function(){return TEIL.filter(function(q){return q.an}).length},leute:function(){var A=[];ZUG.forEach(function(Z){Z.leute.forEach(function(q){if(!q.aus)A.push(q)})});return A},uhr:function(){return UHR}});
})(typeof self!=='undefined'?self:this);
