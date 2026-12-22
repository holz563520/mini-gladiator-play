// WAS DIE DATEI TUT: Aufladen nach dem Raub (RAUBZUG_FAHRPLAN.md RZ6, window.AT3RAUBLADEN): Haufen antippen = 10 laden, halten = alles, Karren antippen = wieder abladen, Fill with the best, Balken mit
// Platz und Wert. Die Ware liegt, wie sie wirklich läge: geschüttet, gestapelt, hingeworfen; sie wandert Stück für Stück in den Kasten, der Haufen sackt zusammen. Alles liegt unten, eine Hand genügt.
// AT3RAUBLADEN.zeige({platz, ziel, stuecke, karren, orte}) → Versprechen {l:[[Ware, Menge]], stuecke:[Kennung], tiere:[[Ware, Zahl]], nach:'heim'|Ort}, erfüllt sich genau einmal; null = zurück ohne
// Entscheidung (Knopf oben links, Escape oder schliessen()), dann wartet der Trupp weiter und der Karren steht beim nächsten Öffnen, wie er war (Entwurf im Browser, nichts im Spielstand).
//   platz    Beschreibung b des Kampfplatzes (fangplatz.js; ab RZ2 betriebplatz.js). Hat AT3BETRIEBPLATZ beute(b) → [{w, x, y, r, male(g, fuell)}] und karren(b) → [x, y], gelten dessen Haufen und Plätze.
//   ziel     aus betriebe.js: {schl, name, waren:[{w, name, voll, jetzt, preis}], tiere:[genauso]}. Es zählt nur jetzt.
//   stuecke  Waffen der Besiegten (beute.js aus()): jedes Stück 1 Platz, zurück kommen die Kennungen.
//   karren   1–2 Karren [{nr, zieher:[{id, name, hp, tot, g}], ochse:{name, last, sorte, seed}, platz}]. platz (vom Weltkern) geht vor, sonst rechnet platzVon: Gesunde × 15, höchstens 4, oder der Ochse.
//   orte     bis 4 Orte [{k, name, t (Ticks), preise:{Ware: Gold je Einheit}, grund (Satz, warum gesperrt), erloes(l) → Gold}] (RZ7, raubmarkt.js orte). erloes rechnet die ganze Ladung zum heutigen Marktpreis
//            und geht vor; ohne erloes zählt preise, fehlt ein Preis, der Grundpreis.
//   freiwillig: kennung (unterscheidet Raubzüge am selben Betrieb für den Entwurf), hof (Element, sonst body).
// Tiere: je 10 Platz, nur zum Verkauf; nach Hause kommen sie nie mit. Sie stehen im Pferch und werden nicht gemalt (Regel 22), am Karren sieht man den Strick mit Schild.
// Wiederverwendet: Boden aus fangplatz.js (TF1), die fünf Karren vom Karrenplatz (ludus/karrenbau.js), Ochse aus stier.js, Zieher als 1.0-Figuren (MG im Fenster oder KK.uebungsbild aus dem Kampfkern), Preise und Vorrat vom Aufrufer.
// Kosten: gezeichnet wird nur, wenn sich etwas bewegt; Haufen, Karren, Ladung und Leute sind eigene Bilder, neu gemalt nur bei Änderung, neue Einzelstücke in Häppchen von gut 2 ms je Bild. Zahlen sind Vorschläge (Regel 11).
// Notausschalter ?rz6=0 oder ?rz=0: kein Fenster, der Karren fährt mit dem Besten heim.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]rz6?=0(?![0-9])/.test(root.location.search||'')),D=root.document,TAU=Math.PI*2;
var Z0={jeKopf:15,kopf:4,tier:10,schritt:10,gesund:50,halten:420};      // halten in ms; gesund = ab so viel hp zieht einer
var TEILE=15;
function kl(x,a,b){return x<a?a:x>b?b:x}
function ganz(v){return typeof v==='number'&&v===Math.floor(v)&&v>0}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);return(a^a>>>16)>>>0}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return mix(h)}
function hs(x,y,s){return mix(Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul((s|0)+1,0x9e3779b9))/4294967296}

// ══════ Rechnung (auch in Node) ══════
function gesunde(k){return(k.zieher||[]).filter(function(e){return e&&!e.tot&&(e.hp==null||e.hp>=Z0.gesund)}).slice(0,Z0.kopf)}
function platzVon(k){return k.platz!=null?Math.max(0,k.platz|0):k.ochse?Math.max(0,k.ochse.last|0):gesunde(k).length*Z0.jeKopf}
function posten(L){return(L||[]).map(function(e){return{w:e.w,name:e.name||e.w,da:Math.max(0,e.jetzt|0),voll:Math.max(1,e.voll|0,e.jetzt|0),preis:+e.preis||0}})}
// Stand: karren[i].st = Stapel [[Art, Kennung, Menge]], zuletzt Geladenes oben. Art w Ware, s Stück (Waffe), t Tier
function neu(o,entwurf){var z=o.ziel||{},S={waren:posten(z.waren),tiere:posten(z.tiere),stuecke:(o.stuecke||[]).slice(),karren:(o.karren||[]).slice(0,2).map(function(k){return{nr:k.nr,platz:platzVon(k),st:[]}})};
 if(Array.isArray(entwurf))entwurf.slice(0,S.karren.length).forEach(function(st,i){if(Array.isArray(st))st.forEach(function(e){if(Array.isArray(e)&&ganz(e[2]))rein(S,i,e[0],e[1],e[2])})});return S}
function entwurf(S){return S.karren.map(function(k){return k.st.map(function(e){return e.slice()})})}
function eintrag(S,a,id){return(a==='t'?S.tiere:S.waren).filter(function(e){return e.w===id})[0]||null}
function geladen(S,a,id){var n=0;S.karren.forEach(function(k){k.st.forEach(function(e){if(e[0]===a&&(a==='s'&&id===''||e[1]===id))n+=e[2]})});return n}
function rest(S,a,id){if(a==='s')return id===''?S.stuecke.length-geladen(S,'s',''):S.stuecke.some(function(s){return s.id===id})&&!geladen(S,'s',id)?1:0;var e=eintrag(S,a,id);return e?e.da-geladen(S,a,id):0}
function genutzt(S,i){return S.karren[i].st.reduce(function(n,e){return n+e[2]*(e[0]==='t'?Z0.tier:1)},0)}
function rein(S,i,a,id,m){var k=S.karren[i];if(a!=='w'&&a!=='s'&&a!=='t')return 0;var je=a==='t'?Z0.tier:1,n=Math.min(m,rest(S,a,id),Math.floor((k.platz-genutzt(S,i))/je)),o=k.st[k.st.length-1];if(!(n>0))return 0;
 if(o&&o[0]===a&&o[1]===id)o[2]+=n;else k.st.push([a,id,n]);return n}
// Laden: ohne Menge 10 Einheiten oder ein Tier. Der erste Karren mit Platz zuerst. → wie viel wirklich ging
function lade(S,a,id,m){if(m==null)m=a==='t'?1:Z0.schritt;var n=0,i;for(i=0;i<S.karren.length&&n<m;i++){if(a==='s'){S.stuecke.forEach(function(s){if(n<m)n+=rein(S,i,'s',s.id,1)})}else n+=rein(S,i,a,id,m-n)}return n}
// Abladen: zuletzt Geladenes zuerst; ein Tier zählt als 10. → frei gewordener Platz
function ablade(S,i,m){if(m==null)m=Z0.schritt;var st=S.karren[i].st,n=0,o,x;while(st.length&&n<m){o=st[st.length-1];if(o[0]==='t'){if(n&&n+Z0.tier>m)break;x=1}else x=Math.min(o[2],m-n);o[2]-=x;n+=x*(o[0]==='t'?Z0.tier:1);if(!o[2])st.pop()}return n}
// Das Beste: Waffen immer, dann genau die Mischung aus Tieren (je 10) und Ware (je 1) mit dem höchsten Wert
function beste(S){S.karren.forEach(function(k){k.st=[]});var P=S.karren.reduce(function(a,k){return a+k.platz},0),TM=S.karren.reduce(function(a,k){return a+Math.floor(k.platz/Z0.tier)},0),nS=Math.min(P,S.stuecke.length),
  T=[],W=S.waren.slice().sort(function(a,b){return b.preis-a.preis||(a.w<b.w?-1:1)}),gut=-1,wie=0,sum=0;
 S.tiere.forEach(function(e){for(var i=0;i<Math.min(e.da,TM);i++)T.push(e)});T.sort(function(a,b){return b.preis-a.preis||(a.w<b.w?-1:1)});
 for(var n=0;n<=Math.min(T.length,TM)&&n*Z0.tier+nS<=P;n++){if(n)sum+=T[n-1].preis;var p=P-nS-n*Z0.tier,g=sum;W.forEach(function(e){var m=Math.min(p,e.da);p-=m;g+=m*e.preis});if(g>gut+1e-9){gut=g;wie=n}}
 T.slice(0,wie).forEach(function(e){lade(S,'t',e.w,1)});if(nS)lade(S,'s','',nS);W.forEach(function(e){lade(S,'w',e.w,Infinity)});return S}
function wert(S,preise){var g=0;['w','t'].forEach(function(a){(a==='t'?S.tiere:S.waren).forEach(function(e){var n=geladen(S,a,e.w);if(n)g+=n*(preise&&preise[e.w]!=null?+preise[e.w]:e.preis)})});return Math.round(g)}
function leer(S){return S.karren.every(function(k){return!k.st.length})}
function erloes(S,e){if(!e.erloes)return wert(S,e.preise);var E=ergebnis(S,e.k);return e.erloes(E.l.concat(E.tiere))}      // RZ7
function ergebnis(S,nach){function L(a,E){return E.map(function(e){return[e.w,geladen(S,a,e.w)]}).filter(function(e){return e[1]>0})}
 return{l:L('w',S.waren),stuecke:S.stuecke.filter(function(s){return geladen(S,'s',s.id)}).map(function(s){return s.id}),tiere:nach==='heim'?[]:L('t',S.tiere),nach:nach}}
function stufe(m,platz){return platz>0?Math.min(4,Math.ceil(m/platz*4)):0}
function viertel(m,platz){return platz>0?Math.floor(m/platz*4+1e-9):0}            // ganze Viertel, für die Sprüche
function haufen(r,voll){return r<=0?0:kl(Math.ceil(TEILE*r/Math.max(1,voll)),1,TEILE)}

// ══════ Bilder der Ware ══════
// Ware → [Form, Farbe, zweite Farbe …]
var BILD={'iron-ore':['erz','#87482d','#d09a62','#6b625a'],'copper-ore':['erz','#4c8068','#cf8450','#6f695d'],'tin-ore':['erz','#80837f','#dfe5e0','#57595c'],'silver-ore':['erz','#6c7280','#f2f7fb','#55576a'],sulphur:['erz','#cfb42a','#f7ec86','#9c8f4c'],'volcanic-ash':['sack','#6d6a68','#8a8683'],'gold-dust':['beutel','#e4b02e','#ffe48a'],
 fieldstone:['stein','#918b7b','#b9b29d','#747568'],rubble:['stein','#8f8069','#b3a386','#6f6253'],limestone:['quader','#cfc5a6','#a79a78'],chalk:['stein','#dfdbc9','#ffffff','#bfb9a2'],ochre:['sack','#c67a26','#e0a04a'],marble:['marmor','#dedbd4','#8f96a2'],logs:['stamm','#6e4a2a','#c89a5c'],bark:['rinde','#7c5634','#b98a58'],resin:['krug','#d08a24','#f0b850'],
 charcoal:['kohle','#37332f','#80858c','#4a4038'],'wood-ash':['sack','#a09c94','#bdb9b0'],fish:['kiste','#93a6ab','#d5dedd'],mackerel:['kiste','#4f7a98','#cfdbe0'],reed:['schilf','#a8945a','#7a5a3c'],peat:['torf','#5a4028','#7c5c3a'],salt:['sack','#f0ece0','#ffffff'],natron:['sack','#d8d4b8','#f2eed8'],meat:['fleisch','#a8503c','#e8c8a4'],hides:['haut','#a06c40','#e6d8bc'],furs:['fell','#6a4a30','#b58a58'],
 'goat-hide':['ziege','#b8a07a','#4a3a2e'],wheat:['garbe','#dcb04e','#f3d584'],barley:['garbe','#ccae62','#ecdc9e',1],oats:['garbe','#cfbe80','#efe6b8',2],wool:['wolle','#e6dfcc','#fbf7ea'],milk:['krug','#f4f0e4','#ffffff'],'goat-milk':['krug','#e8e2cc','#fbf6e2'],olives:['korb','#66702e','#3e3a2a','#7e8a40'],grapes:['korb','#64386a','#7a4c80','#4c2c54'],fruit:['korb','#c04030','#8a5a7a','#d09a30']};
var O=[36,22,14],TON={};
function rgb(h){return TON[h]||(TON[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)])}
function mische(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function wurf(s){s=mix(s+77)||1;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return mix(s)/4294967296}}
function leinwand(w,h){if(!D)return new OffscreenCanvas(Math.max(1,w),Math.max(1,h));var c=D.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c}

// ── Malgrund für ein Stück: gerechnet in Bildpunkten, gedacht in Einheiten, Fuß bei 0,0 (y nach oben negativ). dreh kippt das ganze Stück um seinen Fuß. Licht von links oben, wie auf dem Karrenplatz ──
var F3=[0,0,0];
function fa(c,b){F3[0]=c[0]*b;F3[1]=c[1]*b;F3[2]=c[2]*b;return true}
function Grund(m,a,dreh,platt){this.p=platt=platt||1;var co=Math.cos(dreh||0),si=Math.sin(dreh||0),X=[],Y=[];[[m[0],m[1]],[m[2],m[1]],[m[0],m[3]],[m[2],m[3]]].forEach(function(p){X.push(p[0]*co-p[1]*si);Y.push((p[0]*si+p[1]*co)*platt)});
 this.a=a;this.co=co;this.si=si;this.gerade=!dreh&&platt===1;this.ox=Math.floor(Math.min.apply(null,X)*a)-2;this.oy=Math.floor(Math.min.apply(null,Y)*a)-2;this.w=Math.ceil(Math.max.apply(null,X)*a)+2-this.ox;this.h=Math.ceil(Math.max.apply(null,Y)*a)+2-this.oy;this.c=new Uint8ClampedArray(this.w*this.h*4);this.t=new Uint8Array(this.w*this.h)}
// f(x, y) färbt mit fa() und sagt true, sonst Loch. id trennt Teile: zwischen verschiedenen läuft eine dunkle Fuge
Grund.prototype.feld=function(x0,y0,x1,y1,id,f){var a=this.a,w=this.w,h=this.h,X0=0,Y0=0,X1=w,Y1=h,x,y,k;if(this.gerade){X0=Math.max(0,Math.floor(x0*a)-this.ox);Y0=Math.max(0,Math.floor(y0*a)-this.oy);X1=Math.min(w,Math.ceil(x1*a)-this.ox+1);Y1=Math.min(h,Math.ceil(y1*a)-this.oy+1)}
 for(y=Y0;y<Y1;y++)for(x=X0;x<X1;x++){var u=(x+.5+this.ox)/a,v=(y+.5+this.oy)/a/this.p,p=u,q=v;if(!this.gerade){p=u*this.co+v*this.si;q=v*this.co-u*this.si}if(p<x0||p>x1||q<y0||q>y1||!f(p,q))continue;k=y*w+x;this.t[k]=id;k*=4;this.c[k]=F3[0];this.c[k+1]=F3[1];this.c[k+2]=F3[2];this.c[k+3]=255}};
Grund.prototype.eck=function(P,id,f){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=P.length;P.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
 this.feld(x0,y0,x1,y1,id,function(x,y){for(var i=0,j=n-1,d=false;i<n;j=i++){var a=P[i],b=P[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])d=!d}return d&&f(x,y)})};
Grund.prototype.oval=function(cx,cy,rx,ry,w,id,f){var c=Math.cos(w),s=Math.sin(w),r=Math.max(rx,ry);this.feld(cx-r,cy-r,cx+r,cy+r,id,function(x,y){var dx=x-cx,dy=y-cy,u=(dx*c+dy*s)/rx,v=(dy*c-dx*s)/ry;return u*u+v*v<=1&&f(u,v,x,y)})};
// Stab von p nach q, Dicke d0 → d1; t längs 0 bis 1, v quer −1 (oben) bis 1
Grund.prototype.stab=function(x0,y0,x1,y1,d0,d1,id,f){var dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,r=Math.max(d0,d1)/2+.5;dx/=l;dy/=l;this.feld(Math.min(x0,x1)-r,Math.min(y0,y1)-r,Math.max(x0,x1)+r,Math.max(y0,y1)+r,id,function(x,y){var t=((x-x0)*dx+(y-y0)*dy)/l;if(t<0||t>1)return false;var v=((y-y0)*dx-(x-x0)*dy)/((d0+(d1-d0)*t)/2);if(dx<0)v=-v;return v>=-1&&v<=1&&f(t,v,x,y)})};
// Umriss außen, Fugen innen
Grund.prototype.fertig=function(){var w=this.w,h=this.h,t=this.t,c=this.c,o=c.slice(),x,y,k,i;for(y=0;y<h;y++)for(x=0;x<w;x++){k=y*w+x;i=k*4;if(t[k]){if(x&&t[k-1]&&t[k-1]!==t[k]&&t[k-1]>t[k]||y&&t[k-w]&&t[k-w]!==t[k]&&t[k-w]>t[k]||x<w-1&&t[k+1]>t[k]||y<h-1&&t[k+w]>t[k]){o[i]=c[i]*.5;o[i+1]=c[i+1]*.46;o[i+2]=c[i+2]*.44}}
  else if(x&&t[k-1]||x<w-1&&t[k+1]||y&&t[k-w]||y<h-1&&t[k+w]){o[i]=O[0];o[i+1]=O[1];o[i+2]=O[2];o[i+3]=255}}
 var b=leinwand(w,h),g=b.getContext('2d'),I=g.createImageData(w,h);I.data.set(o);g.putImageData(I,0,0);return{c:b,ox:this.ox,oy:this.oy,w:w,h:h}};
function korn(x,y,s,a){return 1+(hs(Math.floor(x*1.5),Math.floor(y*1.5),s)-.5)*a}

// ── Formen: n Einzelstücke, mass(v) → [links, oben, rechts, unten, Breite, Höhe im Stapel], male(G, v, z (Würfel), F (Farben), s) ──
var LEINEN=['#b99c62','#a5854f','#c9b07a','#97805a','#b48e58','#ad9a72'].map(rgb),HOLZ=['#7a5430','#8c6238','#6b4828','#96703f'].map(rgb),SEIL=rgb('#8f7440'),SEILH=rgb('#c0a468'),EISEN=rgb('#3f3b36'),STAHL=rgb('#bcc6c6'),MESSING=rgb('#c8a044');
// Brocken: 0–2 groß, 3–6 mittel, 7–11 klein. Kantig, flach aufliegend, Flächen nach dem Licht
var BR=[[11.5,8.6],[10,9],[12.5,7.6],[7.6,6],[7,6.4],[8.2,5.2],[6.4,5.6],[4.6,3.7],[4.2,4],[5.2,3.3],[3.8,3.2],[4.6,3.4]];
function brocken(art){return{n:12,mass:function(v){var r=BR[v];return[-r[0]-1,-r[1]*2-1,r[0]+1,1,r[0]*1.8,r[1]*1.35]},male:function(G,v,z,F,s){var rx=BR[v][0],ry=BR[v][1],lang=art==='kohle',n=v<3?9:v<7?8:7,P=[],K=[],i,a,r,cy=-ry*.95,m=v<3?8:v<7?6:4,w=(z()-.5)*.5;
  for(i=0;i<n;i++){a=(i+z()*.8-.4)/n*TAU;r=.8+z()*.26;var x=Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r;P.push([x,y>-ry*.22?-z()*ry*.16:y])}
  for(i=0;i<m;i++){a=(i+z()*.7)/m*TAU;r=.25+z()*.5;x=Math.cos(a)*r;y=Math.sin(a)*r;K.push([x*rx,cy+y*ry,1.02-.46*x-.5*y+(z()-.5)*.34])}K.push([(z()-.6)*rx*.4,cy-ry*.5,1.36]);
  var t=z(),c=mische(F[0],F[2]||F[0],v===2||v===5||v===9?.75:t*.35),h=.86+z()*.26,A=F[1],wi=z()*3,k1=.55+z()*.5,ph=z()*6,viel=art==='erz'?.2:0;
  G.eck(P,1,function(x,y){var d1=9,d2=9,b=1;for(var i=0;i<K.length;i++){var q=K[i],e=(x-q[0])*(x-q[0])/(rx*rx)+(y-q[1])*(y-q[1])/(ry*ry);if(e<d1){d2=d1;d1=e;b=q[2]}else if(e<d2)d2=e}
   b=kl(b,.5,1.5);if(d2-d1<.05)b*=b>1?1.16:.8;if(y>-ry*.3)b*=.8;b*=h*korn(x,y,s,.2);
   if(lang){if(((y*Math.cos(w)+x*Math.sin(w))*1.1+60)%2.2<.5)b*=.72;return b>1.1&&hs(Math.floor(x*1.2),Math.floor(y*1.2),s+3)>.62?fa(A,.9):fa(c,b*1.05)}
   if(viel){var u=Math.abs(Math.sin((x*Math.cos(wi)+y*Math.sin(wi))*k1+Math.sin(x*.5+ph)*1.2));if(u<viel&&hs(Math.floor(x*1.4),Math.floor(y*1.4),s+5)>.3)return fa(A,.62+.42*b)}
   else if(hs(Math.floor(x*.9),Math.floor(y*1.1),s+9)>.9)return fa(A,b*.95);return fa(c,b)})}}}
// Quader: Vorderseite, Oberseite, rechte Seite im Schatten. B[v] = [Breite, Höhe, Tiefe]
function quader(B,art){return{n:B.length,mass:function(v){var b=B[v];return[-b[0]/2-1,-b[1]-b[2]-1,b[0]/2+b[2]*.7+1,1,b[0]+b[2]*.5,b[1]+(art==='torf'?0:b[2]*.12)]},male:function(G,v,z,F,s){var b=B[v],w=b[0]/2,h=b[1],t=b[2],q=t*.7,e=function(n){return(z()-.5)*n},r=art==='torf'?2.4:1.5,c=mische(F[0],F[1],z()*(art==='marmor'?.12:.4)),l=.92+z()*.18,k=[[-w+e(r),e(r*.4)-.3],[-w+e(r),-h+e(r)],[w+e(r),-h+e(r)],[w+e(r*.6),e(r*.4)-.3]],o=[[-w+q+e(r),-h-t+e(r)],[w+q+e(r),-h-t+e(r)]],ru=[w+q+e(r*.6),-t+e(r)],ph=z()*9,ecke=z()>.4,A=F[1];
  function ader(x,y){return art==='marmor'&&(Math.abs(Math.sin((x*.5-y*.8)*.23+Math.sin(y*.33+ph)*1.1+ph))<.1||Math.abs(Math.sin((x*.3+y)*.17+Math.sin(x*.4)*.7+ph*2))<.05)}
  function gr(x,y,b){if(art==='torf'){if(hs(Math.floor(x*.55),Math.floor(y*2),s)>.8)return fa(F[1],b*1.15);return fa(c,b*l*korn(x,y*1.4,s,.42))}if(ader(x,y))return fa(mische(c,A,.6),b);if(art==='kalk'&&hs(Math.floor(x*.8),Math.floor(y*.8),s)>.86)b*=.84;return fa(c,b*l*korn(x,y,s,art==='marmor'?.07:.2))}
  G.eck([k[3],k[2],o[1],ru],1,function(x,y){return gr(x,y,.62)});G.eck([k[1],o[0],o[1],k[2]],2,function(x,y){return gr(x,y,art==='torf'?1.42:1.17)});
  G.eck(k,3,function(x,y){if(ecke&&x>w-4+(-y-h+4)*.6&&y<-h+4)return gr(x,y,.72);if(art==='kalk'&&(Math.floor(y*.9)+Math.floor(x*.5))%5===0&&hs(Math.floor(x),Math.floor(y),s+2)>.45)return gr(x,y,.78);
   if(art==='marmor'&&h>12&&y>-h+1.2&&y<-h+4.6&&((x+w)%7)<1.7&&x<w-3)return gr(x,y,.58);return gr(x,y,y>-2?.74:.95-.05*x/w)})}}}
// Sack: 0, 1 prall · 2, 3 eingesunken · 4 liegt · 5 offen · 6, 7 halb voll. k = Größe
function sack(k){var M=[[10,23],[10.5,21],[12,17],[11.5,18],[13,12],[11.5,17],[9.4,16],[9,18]];return{n:8,mass:function(v){var m=M[v];return[-(m[0]+(v===4?6:2))*k,-(m[1]+(v===5?5:2))*k,(m[0]+(v===4?9:3))*k,1,m[0]*1.75*k,m[1]*(v===4?.8:.66)*k]},male:function(G,v,z,F,s){var m=M[v],W=m[0]*k,H=m[1]*k,c=LEINEN[Math.floor(z()*6)],l=.9+z()*.2,bie=(z()-.5)*(v===2||v===3?9:4)*k,ph=z()*6,fl=z()>.6,fx=(z()-.5)*W,I=F[0],I2=F[1];
  function stoff(x,y,b){var g=(Math.floor(x*G.a)+Math.floor(y*G.a))&1;if(fl&&Math.abs(x-fx)<2.8*k&&Math.abs(y+H*.36)<2.6*k)return fa(LEINEN[(s+2)%6],b*(Math.abs(x-fx)>2.1*k||Math.abs(y+H*.36)>2*k?.62:1.1));return fa(c,b*l*(g?1:.93)*korn(x,y*.7,s,.12))}
  if(v===4){G.oval(0,-H*.5,W,H*.52,.05,2,function(u,w,x,y){if(y>-.4)return false;var b=1.12-.3*w-.16*u+.1*Math.sin(u*7+ph+w*2);if(u>.62)b*=.86+.2*Math.sin(w*9);return stoff(x,y,b)});G.stab(W*.86,-H*.44,W*1.1,-H*.36,3.4*k,3*k,3,function(t,w){return fa(t>.3&&t<.75?SEILH:SEIL,1.1-.3*w)});G.stab(W*1.06,-H*.38,W*1.42,-H*.2,3*k,7*k,1,function(t,w,x,y){return stoff(x,y,(1.05-.3*w)*(Math.sin(w*8)>.2?1:.7))});return}
  var offen=v===5,ho=offen?0:.2;
  G.feld(-W-3*k,-H-1,W+3*k,0,2,function(x,y){var v0=(y+H)/H,bx=bie*Math.pow(1-v0,1.5),dx=x-bx,w;if(v0<0)return false;
   if(v0<ho){if(v0>ho*.6){w=2.7*k;return Math.abs(dx)<w&&fa(dx<0?SEILH:SEIL,1.05)}w=(3+2.2*(1-v0/(ho*.6)))*k*(.86+.2*Math.sin(dx*2.1/k+ph));if(y<-H+hs(Math.floor(x*1.1),0,s)*2.4*k||Math.abs(dx)>w)return false;return stoff(x,y,(1.12-.05*dx/k)*(Math.sin(dx*2.6/k+ph)>0?1:.74))}
   var q=(v0-ho)/(1-ho),voll=v===2||v===3?.78:1;w=W*(offen?.86+.14*Math.sin(q*3):.3+.7*Math.pow(Math.sin(Math.min(1,q*(1.5*voll))*Math.PI/2),.72));if(q>.88)w*=1-(q-.88)*1.1;if(v===2||v===3)w*=1+.12*Math.sin(q*5+ph);if(Math.abs(dx)>w)return false;
   var e=dx/w,b=1.2-.34*(e+1)/1.4-.12*q;b+=.13*Math.sin(e*5.4+q*(v===2||v===3?6:2.4)+ph)*(1-q*.4);if(q<.3&&!offen)b*=.84+.22*Math.sin(e*11+ph);if(q>.84)b*=.8;if(q>.5&&hs(Math.floor(x/3),Math.floor(y/2),s+4)>.93)b*=.86;return stoff(x,y,b)});
  if(offen){G.oval(bie,-H+.5*k,W*.9,4.2*k,0,3,function(u,w,x,y){return stoff(x,y,w<0?.72:1.24-.2*u)});G.oval(bie,-H-.6*k,W*.72,3.4*k,0,4,function(u,w,x,y){return fa(hs(Math.floor(x*1.6),Math.floor(y*1.6),s)>.7?I2:I,1.05-.24*u-.2*w)});G.oval(bie-1*k,-H-2.2*k,W*.44,2.6*k,0,4,function(u,w,x,y){return fa(hs(Math.floor(x*1.6),Math.floor(y*1.6),s)>.6?I2:I,1.16-.24*u-.2*w)})}}}}
// Ausgeschüttetes: kleiner Kegel der losen Ware
var schutt={n:5,mass:function(v){return[-13,-8,13,2,20,3]},male:function(G,v,z,F,s){var W=8+v*.9,H=3.4+v*.5;G.feld(-13,-8,13,2,1,function(x,y){var u=x/W,o=-H*Math.pow(Math.max(0,1-u*u),.8)-.2,r=hs(Math.floor(x*1.4),Math.floor(y*1.4),s);if(Math.abs(u)>1.25||y>1.4-Math.abs(u)*.9||y<o)return false;if(Math.abs(u)>.9&&r>.45)return false;return fa(r>.68?F[1]:F[0],(1.1-.22*u)*(r<.16?.76:1)*(y>.2?.84:1))})}};
// Garbe: 0–3 stehen (verschieden geneigt), 4–6 liegen. a = Ähren: 0 Weizen, 1 Gerste mit Grannen, 2 Hafer hängt
var GN=[-5,4,1,-2];
var garbe={n:7,mass:function(v){return v<4?[-19,-41,19,1,17,24]:[-35,-19,35,2,42,10]},male:function(G,v,z,F,s){var steht=v<4,H=31+z()*6,art=F[2]?F[2][0]:0,i,L=[],n=34;
  function P(u,t,q){var w=t<.44?6.6-9.4*t*(1-t*.55)+.1:2.7+Math.pow((t-.44)/.56,.85)*9.4,x=u*w+GN[v&3]*t*t*1.6,y=-t*H*q;return steht?[x,y]:[(t-.46)*H*1.28*(v&1?1:-1),-6.6+u*w*.62+(v-5)*t*1.4]}
  for(i=0;i<n;i++)L.push([(((i*7)%n)/(n-1)*2-1)*(.94+z()*.1),.86+z()*.16,z(),z()]);
  L.forEach(function(e,i){var f=i<n*.4?.7:i<n*.7?.9:1.1,c=mische(F[0],F[1],e[2]*.7),a=P(e[0],0,1),m=P(e[0],.44,1),b=P(e[0],.93,e[1]),li=f*(1.1-.2*e[0])*(.86+e[3]*.3),id=1+(i*3/n|0);function hal(t,w,x,y){return fa(c,li*(w<0?1.1:.86))}
   G.stab(a[0],a[1],m[0],m[1],1.5,1.3,id,hal);G.stab(m[0],m[1],b[0],b[1],1.3,1.4,id,hal);var dx=b[0]-m[0],dy=b[1]-m[1],l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;if(art===2){dx=dx*.6+(e[0]<0?-.7:.7)*(steht?1:0);dy=dy*.2+.5*(steht?1:0)}
   var ex=b[0]+dx*3,ey=b[1]+dy*3;if(art===1)for(var g=-1;g<2;g++)G.stab(ex,ey,ex+dx*6+dy*g*1.8,ey+dy*6-dx*g*1.8,.7,.6,id,function(){return fa(F[1],f*1.05)});
   G.oval(ex,ey,3.5,art===2?1.2:1.55,Math.atan2(dy,dx),id,function(u,w,x,y){return fa(F[1],f*(1.12-.3*w)*((Math.floor(u*4+9))&1?1:.7))})});
  var q=P(-1.15,.43,1),r=P(1.15,.45,1);G.stab(q[0],q[1],r[0],r[1],3,3,5,function(t,w){return fa((Math.floor(t*7+w)&1)?SEIL:SEILH,1.05-.3*t-.2*w)})}};
// Stamm: 0–5 für den Haufen, 6–9 länger für den Wagen; liegt längs, Schnittfläche rechts
var ST=[[78,13],[70,11.4],[82,12],[66,14.6],[74,10],[80,11],[116,12.6],[106,11],[122,13.6],[98,10.4]];
var stamm={n:10,mass:function(v){var m=ST[v];return[-m[0]/2-3,-m[1]-6,m[0]/2+4,1,m[0]*.96,m[1]*.8]},male:function(G,v,z,F,s){var L=ST[v][0]/2,d=ST[v][1],r=d/2,birke=v===4||v===7,c=birke?rgb('#cfc8b8'):mische(F[0],rgb('#8a6a4a'),z()*.55),l=.88+z()*.22,ast=(z()-.6)*L,moos=z()>.5,mx=(z()-.5)*L,sch=(z()-.5)*2.4,ku=(z()-.5)*2;
  if(v!==2)G.stab(ast,-d*.8,ast+4,-d-3.4,3.6,2.8,1,function(t,w){return fa(t>.75?F[1]:c,1.1-.3*w)});
  G.feld(-L-2,-d-2,L,0,2,function(x,y){var m=-r+ku*(1-(x/L)*(x/L)),w=(y-m)/r;if(Math.abs(w)>1)return false;var li=-L+hs(Math.floor(y/2.2),0,s)*4.4+sch*w;if(x<li)return false;if(x<li+1.6)return fa(F[1],.9-.2*w);
   var b=1.18-.5*(w+1)/2-(w>.7?.12:0);if(moos&&w<-.25&&Math.abs(x-mx)<11&&hs(Math.floor(x/1.6),Math.floor(y/1.4),s+7)>.42)return fa([96,112,58],b);if(birke)return fa(hs(Math.floor(x/3.2),Math.floor(y/1.3),s)>.84?EISEN:c,b);
   var u=hs(Math.floor((x+(Math.floor(y/1.9)&1)*3)/6.5),Math.floor(y/1.9),s);if(u>.95)return fa(F[1],b*.86);return fa(c,b*l*(u>.72?.7:u<.2?1.16:1)*korn(x,y,s,.16))});
  G.oval(L,-r,r*.46,r*.97,0,3,function(u,w){var q=Math.sqrt(u*u+w*w);if(q>.84)return fa(c,.82);if(Math.abs(u*2-w*sch)<.16&&q<.6)return fa(F[1],.6);return fa(F[1],(Math.floor(q*6.5+(s&1)*.5)&1?.86:1.12)*(1.06-.12*u))})}};
// Schilfbündel: 0–4, lange Halme, ungleiche Enden, rechts die Kolben
var schilf={n:5,mass:function(v){return[-45,-17,49,1,76,10]},male:function(G,v,z,F,s){var i,n=26,d=6.2+v*.35,ku=(z()-.5)*5;for(i=0;i<n;i++){var u=((i*11)%n)/(n-1)*2-1,a=-35-z()*8,b=30+z()*9,f=(i<n*.45?.72:i<n*.75?.94:1.12)*(1.12-.16*u),c=mische(F[0],z()>.78?rgb('#7e8448'):rgb('#c4b078'),z()*.6),id=1+(i*3/n|0),y0=-d-.6+u*d*.82,q=ku*.5;
   (function(c,f){var h=function(t,w){return fa(c,f*(w<0?1.1:.82))};G.stab(a,y0+u*1.8+q,-14,y0-ku*.3,1.5,1.6,id,h);G.stab(-14,y0-ku*.3,14,y0-ku*.3,1.6,1.6,id,h);G.stab(14,y0-ku*.3,b,y0+u*2.4+q,1.6,1.2,id,h);if(i%3!==1)G.oval(b+3,y0+u*2.7+q,4.6,1.5,u*.12,id,function(e,w){return fa(F[1],f*(1.15-.25*w)*(Math.floor(e*5+9)&1?1:.78))})})(c,f)}
  [-15,13].forEach(function(x){G.stab(x-1.4,-2*d-1,x+1.4,-.4,3,3,5,function(t,w){return fa(Math.floor(t*8+w)&1?SEIL:SEILH,1.1-.45*t)})})}};
// Rinde: 0–2 eingerollte Rohre, 3–5 gewölbte Platten
var RI=[[50,11],[42,9.6],[56,10.4],[46,8],[38,9],[52,7.4]];
var rinde={n:6,mass:function(v){var m=RI[v];return[-m[0]/2-2,-m[1]-2,m[0]/2+4,1,m[0]*.95,m[1]*.72]},male:function(G,v,z,F,s){var L=RI[v][0]/2,d=RI[v][1],r=d/2,rohr=v<3,c=mische(F[0],rgb('#5d4a3a'),z()*.6),l=.9+z()*.22;
  G.feld(-L-2,-d-1,L,0,2,function(x,y){var w=(y+r)/r;if(!rohr&&w>.55+.3*Math.sin(x*.21+s))return false;if(Math.abs(w)>1)return false;var e=hs(Math.floor(y/1.5),1,s)*5;if(x<-L+e||!rohr&&x>L-hs(Math.floor(y/1.5),2,s)*5)return false;var b=1.2-.5*(w+1)/2,u=hs(Math.floor((x+(Math.floor(y/1.6)&1)*2.5)/5),Math.floor(y/1.6),s);
   if(rohr&&w>.2&&w<.42)return fa(F[1],b*.75);return fa(u>.94?F[1]:c,b*l*(u>.7?.66:u<.22?1.18:1)*korn(x,y,s,.22))});
  if(rohr)G.oval(L,-r,r*.5,r*.96,0,3,function(u,w){var q=Math.sqrt(u*u+w*w),a=Math.atan2(w,u)/TAU+.5;if(q>.8)return fa(F[1],1.02);if(Math.abs(q-.28-a*.4)<.09)return fa(F[1],.82);return fa([34,20,12],1)});
  else G.feld(-L+4,-d*.42,L-5,-.2,1,function(x,y){return y>-d*.2*(1+Math.sin(x*.21+s)*.6)-1&&fa(F[1],.66*korn(x/3,y,s,.3))})}};
// Krug: 0 Spitzamphore, 1 bauchig mit Henkel, 2 breiter Topf, 3 klein, 4 liegt, 5 zerbrochen
var KR=[[7.4,31],[8.6,24],[10.4,23],[5.8,17],[15,13],[9,11]],TONF=['#b4683a','#a85a30','#c27a48','#93502c','#b9764c'].map(rgb);
var krug={n:6,mass:function(v){var m=KR[v];return[-m[0]-4,-m[1]-3,m[0]+(v===4?7:4),2,m[0]*1.75,m[1]*(v===4?.8:.7)]},male:function(G,v,z,F,s){var c=TONF[Math.floor(z()*5)],l=.92+z()*.16,I=F[0],W=KR[v][0],H=KR[v][1],ln=z()*3,tropf=z()>.35,tx=(z()-.7)*W*.7;
  function ton(x,y,b){return fa(c,b*l*korn(x,y,s,.12))}
  if(v===5){G.eck([[-9,0],[-8.4,-6],[-5,-9.6],[-2.4,-7.4],[0,-10.4],[3,-6],[6,-7.6],[8,-3],[7,0]],1,function(x,y){return ton(x,y,1.12-.045*(x+9))});G.eck([[-6.6,-5.6],[-5,-8.4],[-2.4,-6],[0,-8.8],[2.6,-5],[5.4,-5.6],[3,-2.6],[-4,-2.6]],2,function(x,y){return ton(x,y,.5)});G.oval(3,.4,9,1.5,0,1,function(u,w){return fa(I,1.02-.1*u)});G.eck([[8,.8],[10.4,-3],[12.4,.8]],3,function(x,y){return ton(x,y,1.1)});return}
  if(v===4){G.oval(-2,-H*.48,W*.82,H*.5,.06,2,function(u,w,x,y){if(Math.abs(u-.1)<.05)return fa(I,.9);return ton(x,y,1.1-.4*w-.12*u)});G.stab(W*.6,-H*.44,W*1.05,-H*.36,7,4.6,2,function(t,w,x,y){return ton(x,y,1.08-.36*w)});G.oval(W*1.07,-H*.35,1.8,3.8,0,3,function(u,w,x,y){return u*u+w*w>.5?ton(x,y,1.2):fa([36,20,12],1)});G.stab(W*.5,-H*.8,W*.95,-H*.66,2,2,1,function(t,w,x,y){return ton(x,y,.95)});G.oval(W*1.1,.6,6,1.4,0,1,function(u){return fa(I,1.05-.15*u)});return}
  var P=[[[0,.3],[.1,.3],[.2,.42],[.34,.95],[.5,1],[.72,.66],[.9,.32],[1,.22]],[[0,.5],[.08,.46],[.2,.5],[.36,.9],[.58,1],[.82,.82],[1,.55]],[[0,.72],[.06,.8],[.12,.68],[.26,.92],[.5,1],[.78,.84],[1,.6]],[[0,.6],[.1,.5],[.24,.62],[.5,1],[.78,.9],[1,.62]]][v];
  function breit(q){for(var i=1;i<P.length;i++)if(q<=P[i][0]){var a=P[i-1],b=P[i];return W*(a[1]+(b[1]-a[1])*(q-a[0])/(b[0]-a[0]))}return W*.3}
  function henkel(e){var x=e*breit(.12);G.stab(x,-H*.93,e*W*.98,-H*.86,2.2,2.2,1,function(t,w,x,y){return ton(x,y,e<0?1.08:.8)});G.stab(e*W*.95,-H*.88,e*breit(.32)*.95,-H*.68,2.2,2.2,1,function(t,w,x,y){return ton(x,y,e<0?1.02:.76)})}
  if(v!==2)henkel(1);if(v===0||v===3&&s&1)henkel(-1);
  G.feld(-W-1,-H,W+1,0,2,function(x,y){var q=(y+H)/H,w=breit(q),e=x/w;if(Math.abs(e)>1)return false;var b=1.14-.5*(e+1)/2-(q>.86?.14:0)+(e>-.66&&e<-.4?.12:0);if(q<.07)return ton(x,y,b*1.06);if(tropf&&q<.62&&q>.03&&Math.abs(x-tx)<1.1&&q<.2+.4*hs(1,s,3))return fa(I,b);if(Math.abs(q-.43)<.026)return fa(rgb('#ecd8ac'),b*.86);if(v===2&&Math.abs(q-.52)<.03||v===1&&Math.abs(q-.5-Math.sin(x*1.4+ln)*.012)<.016)return ton(x,y,b*.62);if(Math.floor(y*1.2)%4===0)b*=.94;return ton(x,y,b)});
  G.oval(0,-H+.2,breit(0)*.94,1.7,0,3,function(u,w,x,y){return u*u+w*w>.52?ton(x,y,1.22-.2*u):fa(z.k||(z.k=s%3?I:LEINEN[2]),1.02-.12*u)})}};
// Körbe mit Früchten: 0 rund, 1 hoch, 2 flache Stiege, 3 umgekippt, 4 mit Bügel, 5 klein
var KO=[[13,13],[10,18],[15,8],[13,14],[11.4,12],[8.6,10]];
var korb={n:6,mass:function(v){var m=KO[v];return[-m[0]-3,-m[1]-(v===4?16:9),m[0]+(v===3?12:3),3,m[0]*1.9,m[1]*(v===2?1:.86)]},male:function(G,v,z,F,s){var W=KO[v][0],H=KO[v][1],i,c=mische(rgb('#b4884a'),rgb('#8a6a3a'),z()),wein=F[0][2]>F[0][1]*1.4,ol=F[0][1]>F[0][0],r=wein?1.75:ol?1.7:2.9;
  function flecht(x,y,b){var a=Math.floor(x/2.4),e=Math.floor(y/1.9);return fa(c,b*((a+e)&1?1.12:.68)*korn(x,y,s,.12))}
  function obst(x,y,id,f){var c=F[Math.floor(z()*F.length)],q=r*(.86+z()*.26);G.oval(x,y,q*(ol?1.25:1),q*(ol?.86:1),z()*3,id,function(u,w,X,Y){var d=(X-x+Y-y)/q;return fa(c,f*(d<-.75?1.65:d>.6?.66:1.04))});if(!wein&&!ol&&z()>.5)G.stab(x,y-q*.7,x+.8,y-q*1.4,.9,.8,id,function(){return fa([70,48,24],1)})}
  if(v===3){G.oval(-1,-H*.5,W,H*.5,-.1,1,function(u,w,x,y){return u<.72&&flecht(x,y,1.12-.36*w)});G.oval(W*.62,-H*.5,H*.3,H*.52,-.1,2,function(u,w,x,y){return u*u+w*w>.66?flecht(x,y,1.15):fa([44,28,16],1)});for(i=0;i<15;i++)obst(W*.6+z()*z()*13-1,-z()*(H*.55)*(1-i/18)+1,3+i%2,1);return}
  if(v===4){for(i=0;i<11;i++){var a=Math.PI*i/11,b=Math.PI*(i+1)/11;G.stab(-Math.cos(a)*W*.86,-H-Math.sin(a)*13,-Math.cos(b)*W*.86,-H-Math.sin(b)*13,2,2,1,function(t,w,x,y){return flecht(x,y,x<0?1.15:.85)})}}
  G.oval(0,-H+.4,W*.96,3,0,2,function(){return fa([44,28,16],1)});var n=wein||ol?30:15;for(i=0;i<n;i++){var u=(z()*2-1),h=i/n;obst(u*(W-r-.6)*(1-h*.45),-H+1.4-h*(5.6+(v===1?1:0))-(1-u*u)*1.6,3+(i&1),.76+h*.34)}if(!ol)for(i=0;i<2;i++)G.oval((z()-.5)*W,-H-4-z()*2,3,1.3,z()*3,5,function(u,w){return fa([92,118,50],w<0?1.2:.86)});
  G.feld(-W,-H,W,0,6,function(x,y){var q=(y+H)/H,w=W*(1-.2*q);if(Math.abs(x)>w)return false;var b=1.18-.4*(x+w)/(2*w)-(q>.88?.18:0);if(y<-H+2.4)return fa(rgb('#cfa35a'),b*(Math.floor(x/2.2+y)&1?1.05:.76));return flecht(x,y,b)})}};
// Fisch: 0 flache Kiste, 1 hohe Lattenkiste, 2 Fass, 3 schiefe Kiste, 4 Korb, 5 loser Fang
var KI=[[15,9],[11.5,17],[9.6,19],[14,11],[12.4,10],[14,5]];
var kiste={n:6,mass:function(v){var m=KI[v];return[-m[0]-6,-m[1]-10,m[0]+7,3,m[0]*1.95,m[1]*(v===5?.7:.92)]},male:function(G,v,z,F,s){var W=KI[v][0],H=KI[v][1],i;
  function fisch(x,y,w,l,id,f){var c=mische(F[0],F[1],z()*.3),dx=Math.cos(w),dy=Math.sin(w);G.eck([[x-dx*l*.42,y-dy*l*.42],[x-dx*l*.72-dy*l*.2,y-dy*l*.72+dx*l*.2],[x-dx*l*.6,y-dy*l*.6],[x-dx*l*.72+dy*l*.2,y-dy*l*.72-dx*l*.2]],id,function(){return fa(c,f*.82)});G.oval(x,y,l*.5,l*.17,w,id,function(u,q){if(u>.62&&Math.abs(u-.72)<.1&&Math.abs(q+.15)<.3)return fa([24,22,24],1);if(Math.abs(u-.45)<.05)return fa(c,f*.62);return q>.25?fa(F[1],f*1.02):fa(c,f*(q<-.45?.74:1.06)*(Math.floor(u*9+q*3+40)&1?1:.9))})}
  function brett(x0,y0,x1,y1,id,f,k){var c=HOLZ[(k+s)%4];G.feld(x0,y0,x1,y1,id,function(x,y){if(Math.abs(x-x0-1.6)<.6&&Math.abs(y-(y0+y1)/2)<.6)return fa(EISEN,1);return fa(c,f*(y<y0+.9?1.2:1)*(1.06-.22*(x-x0)/(x1-x0))*korn(x/5,y,s+k,.3))})}
  if(v===5){[[2,-1.4,.1,17],[-6,-2.4,2.9,16],[5,-3.6,-.35,15],[-2,-5,.2,16]].forEach(function(e,i){fisch(e[0],e[1],e[2],e[3],1+i,.92+i*.07)});return}
  if(v===2||v===4){for(i=0;i<7;i++)fisch((i/6*2-1)*W*.62,-H-1.6-(i%3)*1.1,-1.3+i*.42-(i%2)*.5,13,1+i%3,.84+.08*(i%4));
   if(v===2){G.feld(-W-1,-H,W+1,0,5,function(x,y){var q=(y+H)/H,w=W*(.84+.16*Math.sin(q*Math.PI));if(Math.abs(x)>w)return false;var b=1.2-.52*(x+w)/(2*w);if(q>.13&&q<.23||q>.74&&q<.84)return fa(EISEN,b*1.2);var a=Math.asin(kl(x/w,-1,1))*4.2;return fa(HOLZ[1],b*(Math.abs(a-Math.round(a))<.1?.6:1)*korn(x*.7,y/4,s,.2))})}
   else G.feld(-W,-H,W,0,5,function(x,y){var q=(y+H)/H,w=W*(1-.16*q);if(Math.abs(x)>w)return false;return fa(rgb('#a98048'),(1.18-.4*(x+w)/(2*w))*((Math.floor(x/2.4)+Math.floor(y/1.9))&1?1.1:.68))});return}
  for(i=0;i<(v===1?6:9);i++)fisch((z()*2-1)*(W-7),-H-.4-i*.42-(1-Math.abs(i-4)/5)*1.2,(z()-.5)*.7+(i&1?Math.PI:0),14+z()*3,1+i%4,.8+i*.045);if(v===3){fisch(W+1,-4,1.2,14,6,1.05);fisch(W-1,-H-1,.7,14,6,1)}
  G.feld(-W+1,-H+1,W-1,-1,5,function(x,y){return fa([40,24,14],1)});var lat=v===1?4:2,hh=H/lat;for(i=0;i<lat;i++)brett(-W,-H+i*hh+(i?.7:0),W,-H+(i+1)*hh-.3,6+(i&1),1,i);[-W,W-3].forEach(function(x,k){brett(x-.4,-H-1.4,x+3.4,0,8,k?.82:1.12,k+2)})}};
// Torf wie Ziegel gestochen; Marmor und Kalkstein als Blöcke
var holz=quader([[7,4,13],[6,4.4,12]],'torf'),torf=quader([[19,7,4],[17,8,3.4],[20,6.4,4],[15,7.4,4],[18,7,5],[13,7,3.6]],'torf'),marmor=quader([[40,20,10],[32,23,9],[27,15,8],[36,13,10],[14,9,5],[10,7,4]],'marmor'),kalk=quader([[24,14,7],[20,16,6],[27,12,7],[17,13,6],[13,9,5],[22,10,6]],'kalk');
// Fleisch: 0 Schinken, 1 Rippen, 2 Wurstkette, 3 Keule, 4 Speckseite, 5 Haxe
var FL=[[10,14],[12,13],[13,8],[13,9],[12,9],[8,9]];
var fleisch={n:6,mass:function(v){var m=FL[v];return[-m[0]-4,-m[1]-2,m[0]+7,2,m[0]*1.8,m[1]*.76]},male:function(G,v,z,F,s){var c=mische(F[0],rgb('#8a3a30'),z()*.6),fe=F[1],kn=rgb('#efe4cc'),W=FL[v][0],H=FL[v][1],i;
  function fl(x,y,b){return Math.sin(x*.8+y*.55+s)>.86?fa(fe,b):fa(c,b*korn(x,y,s,.16))}
  function knochen(x,y,w,l){G.stab(x,y,x+Math.cos(w)*l,y+Math.sin(w)*l,3,2.8,1,function(t,q){return fa(kn,1.05-.24*q)});[-1.3,1.3].forEach(function(e){G.oval(x+Math.cos(w)*l-Math.sin(w)*e,y+Math.sin(w)*l+Math.cos(w)*e,2,1.9,0,1,function(u,q){return fa(kn,1.08-.24*q)})})}
  if(v===0||v===3||v===5){var w=v===3?.12:v===5?-.5:-.9;knochen(W*.35,-H*.5,w,W*.95);G.oval(-1,-H*.5,W*.86,H*.5,w*.45,2,function(u,q,x,y){if(y>-.2)return false;var r=u*u+q*q;return r>.72&&q>-.2?fa(fe,1.1-.36*q):fl(x,y,1.2-.32*q-.14*u)});if(v===0)G.oval(-W*.42,-H*.44,3.4,4.6,.3,3,function(u,q){return u*u+q*q<.16?fa(kn,1):u*u+q*q>.74?fa(fe,1.05):fa(c,1.22)})}
  else if(v===1){G.eck([[-W,-1],[-W+1,-H],[W-2,-H+1],[W,-1.4],[W*.4,0]],2,function(x,y){var q=((x+W)%4.4)/4.4;return y<-H+2.4?fa(fe,1.12):q<.36?fa(kn,1.12-.02*(x+W)):fl(x,y,1.02-.014*(x+W))})}
  else if(v===2){for(i=0;i<7;i++){var x=-W+2+i*3.9,y=-2.6-Math.sin(i*1.25)*2.2-(i%2)*1.6;G.oval(x,y,3.6,2.3,i%2?.7:-.6,2+i%2,function(u,q){return fa(c,(q<-.35?1.5:1.08)-.26*q)})}}
  else{G.eck([[-W,-.6],[-W+1.6,-H],[W-1,-H+1.4],[W,-1]],2,function(x,y){var q=(y+H)/H;return q<.22?fa(fe,1.14):q>.42&&q<.52||q>.7&&q<.77?fa(fe,1):fl(x,y,1.1-.012*(x+W))});G.stab(-W+4,-H,-W+7,-H-1.6,1.4,1.4,3,function(){return fa(SEILH,1)})}}};
// Weiches: 0–4 übereinandergeworfen, Zipfel hängen; 5 gerollt; 6, 7 hängen über ein Brett. Haut glatt mit Flecken, Fell zottig, Ziege kurz und gescheckt
function weich(art){var M=[[27,14],[23,15],[29,12],[20,16],[25,13],[16,11],[13,22],[11,19]],FE=art==='fell'?['#6a4a30','#3c3029','#8f8478','#a5683a','#d9d2c4','#7a5a38']:art==='ziege'?['#c4ad86','#4c3c30','#e2d8c2','#94785a','#b8a07a','#6e5a48']:['#a06c40','#8a5230','#c0956a','#6a4630','#b07a4a','#d8c4a0'];return{n:8,mass:function(v){var m=M[v];return[-m[0]-2,-m[1]-2,m[0]+2,2,m[0]*1.8,v===5?9:5.2]},male:function(G,v,z,F,s){var W=M[v][0],H=M[v][1],c=rgb(FE[(v+Math.floor(z()*3)*2)%6]),l=.92+z()*.18,ph=z()*6,k=1+Math.floor(z()*2),fl=art!=='fell'&&z()>.35,f2=F[1],z1=-.92+z()*.7,z2=.25+z()*.68,zot=art==='fell'?2.6:art==='ziege'?1.5:.4;
  function haar(x,y,b){if(fl&&Math.sin(x*.23+ph)+Math.sin(y*.42+x*.11+ph*2)>.75)return fa(f2,b*l*korn(x,y,s,.1));if(art==='haut')return fa(c,b*l*korn(x*.6,y*.6,s,.12));var h=hs(Math.floor(x*1.5),Math.floor(y/3.2+hs(Math.floor(x*1.5),1,s)*3),s);return fa(c,b*l*(h>.72?1.24:h<.24?.74:1))}
  if(v===5){G.feld(-W,-H,W-2,0,2,function(x,y){var w=(y+H/2)/(H/2);if(Math.abs(w)>1||x<-W+hs(Math.floor(y*1.3),2,s)*zot*1.6)return false;if(Math.abs(Math.abs(x+1)-7)<1.1)return fa(SEILH,1.15-.4*w);return haar(x,y,1.2-.42*w)});G.oval(W-2.4,-H/2,H*.28,H*.49,0,3,function(u,w){var q=Math.sqrt(u*u+w*w),a=Math.atan2(w,u)/TAU+.5;return fa(((q*2.6+a)%1)<.34?mische(c,[0,0,0],.4):art==='haut'?f2:rgb('#c8a884'),1.02)});return}
  if(v>5){G.feld(-W,-H,W,1,2,function(x,y){var u=x/W,q=(y+H)/H,o=-H+Math.abs(u)*1.4,un=-H*(.2+.24*Math.sin(u*3.4+ph)+(Math.abs(u)>.7?.2:0))+hs(Math.floor(x*1.4),4,s)*zot;if(Math.abs(u)>.96||y<o||y>un)return false;return haar(x,y,(q<.12?1.3:1.08-.2*q)+.17*Math.sin(u*6+ph+q)-.1*u)});return}
  // Decke: oben gewölbt, unten Zipfel, Falten laufen zu den Zipfeln
  G.feld(-W-1,-H,W+1,2,2,function(x,y){var u=x/W;if(Math.abs(u)>1)return false;var o=-H+H*.5*Math.pow(Math.abs(u),2.4)+Math.sin(u*4+ph)*1,un=-H*.34+H*(.2*Math.sin(u*2.3+ph)+.13*Math.sin(u*5.1+ph*1.7)+.06*Math.sin(u*12+ph*3)+.5*Math.exp(-Math.pow((u-z1)/.13,2))+.42*Math.exp(-Math.pow((u-z2)/.1,2)))+hs(Math.floor(x*1.4),3,s)*zot;if(y<o-hs(Math.floor(x*1.4),6,s)*zot*.5||y>Math.min(1.4,un))return false;var q=(y-o)/(un-o||1);
   if(q>.86&&art!=='fell')return fa(art==='haut'?mische(f2,c,.35):rgb('#d8bf98'),.98);return haar(x,y,(q<.16?1.26:1.08-.26*q)+.17*Math.sin(u*(5+k*2)+ph*2+q*1.8)*(.3+q*.7)-.12*u)})}}}
// Wolle: 0–3 Vliese, 4 geschnürt, 5 Flocke
var WO=[[14,13],[12.6,14],[15,11],[11.6,12],[13,14],[6,5]];
var wolle={n:6,mass:function(v){var m=WO[v];return[-m[0]-2,-m[1]-2,m[0]+2,1,m[0]*1.7,m[1]*.68]},male:function(G,v,z,F,s){var W=WO[v][0],H=WO[v][1],c=[F[0],mische(F[0],[120,96,70],.42),F[1],mische(F[0],[96,88,84],.5)][Math.floor(z()*7)%4],i,L=[],n=v===5?4:12;for(i=0;i<n;i++){var a=i/n*TAU+z()*.5,r=i%3?.66:.25;L.push([Math.cos(a)*W*r,-H*.5+Math.sin(a)*H*.3*(i%3?1:.3),W*(.3+z()*.12),H*(.28+z()*.1)])}
  L.sort(function(a,b){return a[1]-b[1]});L.forEach(function(e,i){G.oval(e[0],e[1],e[2],e[3],0,2,function(u,w,x,y){if(y>-.2)return false;var q=Math.sqrt(u*u+w*w),lo=Math.sin(q*9+Math.atan2(w,u)*2+i),b=1.1-.2*(x/W)-.24*((y+H*.5)/(H*.5));if(q>.86&&w>0)b*=.78;return fa(c,b*(lo>.55?1.08:lo<-.5?.84:1)*korn(x,y,s,.09))})});
  if(v===4){G.stab(-W*.9,-H*.5,W*.92,-H*.42,1.8,1.8,3,function(t,w){return fa(Math.floor(t*14)&1?SEIL:SEILH,1)});G.stab(-2,-H*.94,0,-.6,1.8,1.8,3,function(t,w){return fa(Math.floor(t*9)&1?SEIL:SEILH,1)})}}};
// Waffen: Griff unten bei 0,0. liegt = flach auf dem Boden gesehen (gestaucht)
function waffe(H,W,f){return{n:4,waffe:H,mass:function(v,liegt){return[-W-1,-H*(1+(v-1.5)*.05)-1,W+1,2,W*2,4]},male:function(G,v,z,F,s){f(G,v,z,F,s,H*(1+(v-1.5)*.05))}}}
function klinge(G,sp,b,h0,h1,z){G.feld(-b-.5,-h1,b+.5,-h0,2,function(x,y){var w=Math.min(b,(y+h1)*sp+.35);if(Math.abs(x)>w)return false;return fa(STAHL,(Math.abs(x)<.55?.72:x<0?1.24:.9)*(z&&Math.sin(y*1.7)>.93&&x>0?.6:1))})}
function schaft(G,h0,h1,d,k){var c=HOLZ[k%4];G.stab(0,h0,0,-h1,d,d,1,function(t,w,x){return fa(c,(x<0?1.2:.82)*(Math.floor(t*17)%5?1:.86))})}
var FORM={erz:brocken('erz'),stein:brocken('stein'),kohle:brocken('kohle'),holz:holz,torf:torf,marmor:marmor,quader:kalk,sack:sack(1),beutel:sack(.74),schutt:schutt,garbe:garbe,stamm:stamm,schilf:schilf,rinde:rinde,krug:krug,korb:korb,kiste:kiste,fleisch:fleisch,haut:weich('haut'),fell:weich('fell'),ziege:weich('ziege'),wolle:wolle,
 klinge:waffe(31,5,function(G,v,z,F,s,H){klinge(G,.7,2.3+v*.2,9,H,v&1);G.feld(-5,-10,5,-8,3,function(x){return fa(MESSING,x<0?1.15:.82)});G.feld(-1.4,-8,1.4,-2.4,4,function(x,y){return fa(HOLZ[v],Math.floor(y*1.2)&1?1.2:.72)});G.oval(0,-1.2,2,1.9,0,3,function(u){return fa(MESSING,1.05-.3*u)})}),
 dolch:waffe(20,4,function(G,v,z,F,s,H){klinge(G,.4,1.9,7,H,v&1);G.feld(-3.6,-7.8,3.6,-6.2,3,function(x){return fa(EISEN,x<0?1.9:1.3)});G.feld(-1.2,-6.4,1.2,-1.6,4,function(x,y){return fa(HOLZ[(v+1)%4],Math.floor(y*1.3)&1?1.2:.72)});G.oval(0,-.9,1.7,1.5,0,3,function(){return fa(EISEN,1.7)})}),
 speer:waffe(52,4,function(G,v,z,F,s,H){schaft(G,v===2?-6:0,H-9,2.2,v);klinge(G,.5,2.7,H-11,H,v&1);G.feld(-1.7,-H+8,1.7,-H+13,3,function(x,y){return fa(v&1?MESSING:EISEN,Math.floor(y)&1?1.3:.9)})}),
 dreizack:waffe(48,6,function(G,v,z,F,s,H){schaft(G,0,H-10,2.2,v);[-4.4,0,4.4].forEach(function(x){G.stab(x,-H+9,x*1.05,-H+(x?1.5:0),1.9,.9,2,function(t,w){return fa(STAHL,w<0?1.2:.85)})});G.feld(-5.2,-H+8,5.2,-H+10.4,2,function(x){return fa(STAHL,x<0?1.1:.8)})}),
 axt:waffe(34,9,function(G,v,z,F,s,H){schaft(G,0,H,2.4,v);G.feld(0,-H-1,10,-H+13,2,function(x,y){var q=(y+H-6)/(2.4+x*.46);return Math.abs(q)<1&&x<8.6-q*q*1.6&&fa(STAHL,x>6.6-q*q*1.6?1.3:.74+.1*hs(Math.floor(x),Math.floor(y),s))});if(v>1)G.feld(-9,-H+2,0,-H+11,2,function(x,y){var q=(y+H-6)/(2+(-x)*.4);return Math.abs(q)<1&&x>-7.6&&fa(STAHL,x<-6?1.35:.86)})}),
 keule:waffe(32,6,function(G,v,z,F,s,H){schaft(G,0,H-6,2.4,v);if(v&1)G.feld(-5.4,-H,5.4,-H+7.6,2,function(x,y){return fa(EISEN,x<-4?2:x>4?1:1.5)});else{G.stab(0,-H*.42,0,-H,4,8.6,2,function(t,w,x,y){return fa(HOLZ[v],1.16-.3*w)});[[-2,.62],[1.8,.74],[-1.2,.88]].forEach(function(e){G.oval(e[0],-H*e[1],1,1,0,3,function(){return fa(STAHL,1)})})}}),
 bogen:waffe(42,7,function(G,v,z,F,s,H){G.stab(-3,-1,-3,-H+1,.8,.8,1,function(){return fa(rgb('#d8ceb0'),1)});for(var i=0;i<14;i++){var a=i/14*Math.PI,b=(i+1)/14*Math.PI;G.stab(-3+Math.sin(a)*8,-1-i/14*(H-2),-3+Math.sin(b)*8,-1-(i+1)/14*(H-2),2.3,2.3,2,function(t,w){return fa(i===6||i===7?LEINEN[1]:HOLZ[v],w<0?.84:1.18)})}}),
 rund:waffe(27,14,function(G,v,z,F,s,H){var r=H/2,A=[['#9c3426','#d6bd88'],['#3f6a70','#d6bd88'],['#8c6238','#a57a44'],['#4a4a42','#b5a67c']][v].map(rgb);G.oval(0,-r,r,r,0,1,function(u,w,x,y){var q=Math.sqrt(u*u+w*w),b=1.12-.2*(u+w);if(q<.24)return fa(MESSING,1.15-.3*(u+w)*2);if(q>.86)return fa(rgb('#8c8478'),b);if(hs(Math.floor(x/1.3),Math.floor((y+x)/4),s)>.93)return fa(A[0],.5);return fa(A[v===2?Math.floor((x+30)/4)&1:(Math.floor((Math.atan2(w,u)+Math.PI)/TAU*8)+v)%2],b*korn(x,y,s,.14))})}),
 scutum:waffe(35,12,function(G,v,z,F,s,H){var c=rgb(['#96281e','#7c2a34','#8a3a1c','#5c2a24'][v]);G.feld(-11.4,-H,11.4,0,1,function(x,y){if(y<-H+Math.abs(x)*.1||y>-Math.abs(x)*.1)return false;var f=1.2-.024*(x+11),m=y+H/2;if(Math.abs(x)>9.7||y<-H+2.4||y>-2.4)return fa(MESSING,f);if(x*x+m*m<11)return fa(MESSING,x+m<0?1.25:.86);if(hs(Math.floor(x/1.4),Math.floor((y-x)/5),s)>.94)return fa(c,.55);if(Math.abs(x)<.9||Math.abs(m)<.9||Math.abs(Math.abs(x)-Math.abs(m)*.55)<.7&&Math.abs(m)>4)return fa(MESSING,f*.95);return fa(c,f*korn(x,y,s,.12))})}),
 helm:waffe(22,11,function(G,v,z,F,s){var c=v===2?MESSING:rgb(['#a2aeb0','#8d989a','','#7d8280'][v]||'#a2aeb0');G.oval(0,-9,9.4,10,0,1,function(u,w,x,y){return y<-8&&fa(c,1.24-.34*u-.2*w-(hs(Math.floor(x/2),Math.floor(y/2),s)>.9?.24:0))});G.feld(-11,-9,11,-6.8,2,function(x){return fa(c,x<0?.95:.66)});[-1,1].forEach(function(e){G.eck([[e*8.8,-7],[e*4.4,-7],[e*4,-1],[e*7,.4]],1,function(x,y){return fa(c,e<0?1.05:.66)})});if(v!==3)G.feld(-1.8,-22,1.8,-9,3,function(x,y){return y>-21+hs(Math.floor(x*1.5),Math.floor(s),2)*2&&fa(rgb(['#b03024','#3a3f6a','#b03024'][v]),x<0?1.2:.82)})})
};

// ── Einzelstücke: gemalt beim ersten Gebrauch, danach gemerkt. a = Bildpunkte je Einheit, dr = Drehung in Stufen von 8 Grad, platt < 1: liegt flach am Boden ──
var STUECKE={},DREH=.14,NEU=0;                                             // NEU zählt, was frisch gemalt wurde
function stueck(B,v,a,dr,platt){var F=FORM[B[0]]||FORM.sack,k=B.join()+'|'+(v%F.n)+'|'+a.toFixed(2)+'|'+(dr|0)+'|'+(platt||1);if(!STUECKE[k]){v%=F.n;var s=v*37+hash(B[0]+B[1])%1000,G=new Grund(F.mass(v),a,(dr|0)*DREH,platt);F.male(G,v,wurf(s),B.slice(1).map(function(f){return typeof f==='string'?rgb(f):[f]}),s);STUECKE[k]=G.fertig();NEU++}return STUECKE[k]}
function bildVon(a,id,S){if(a==='w')return Object.prototype.hasOwnProperty.call(BILD,id)?BILD[id]:['sack','#b0a078','#cfc296'];var s=S.stuecke.filter(function(e){return e.id===id})[0]||{},d=String(s.def||'');
 if(s.kind==='shield')return[/scutum|tower/.test(d)?'scutum':'rund','#96281e'];if(s.kind==='armor')return['helm','#a2aeb0'];return[/axe|halberd/i.test(d)?'axt':/trident/.test(d)?'dreizack':/spear|javelin/.test(d)?'speer':/bow/.test(d)?'bogen':/club|mace|hammer/.test(d)?'keule':/dagger/.test(d)?'dolch':'klinge','#bcc6c6']}
// Fuß bei x, y (Bildpunkte)
function setz(g,s,x,y){g.drawImage(s.c,Math.round(x)+s.ox,Math.round(y)+s.oy)}
// Schatten, den ein Stück auf das wirft, was darunter liegt
var DUNKEL=null;
function fuge(g,s,x,y,a,erde){if(!DUNKEL||DUNKEL.a!==a){var w=Math.ceil(30*a),h=Math.ceil(9*a),c=leinwand(w,h),q=c.getContext('2d');q.fillStyle='rgba(18,10,4,.42)';for(var i=0;i<h;i++){var b=Math.round(w/2*Math.sqrt(Math.max(0,1-Math.pow((i+.5)/h*2-1,2))));q.fillRect((w>>1)-b,i,2*b,1)}DUNKEL={a:a,c:c}}
 var b2=s.w*.94,h2=Math.max(2,Math.min(7*a,s.h*.42));g.globalCompositeOperation=erde?'source-over':'source-atop';g.drawImage(DUNKEL.c,0,0,DUNKEL.c.width,DUNKEL.c.height,Math.round(x+s.ox+s.w*.06+a),Math.round(y-h2*(erde?.8:.62)),Math.round(b2),Math.round(h2));g.globalCompositeOperation='source-over'}
function toenen(c,zeit){if(zeit!=='nacht'&&zeit!=='abend')return;var g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=zeit==='nacht'?'rgba(14,22,52,.42)':'rgba(120,44,20,.16)';g.fillRect(0,0,c.width,c.height);g.restore()}

// ── Schütten: Jedes Stück sucht sich die tiefste Stelle und bleibt dort liegen. Eins nach dem anderen, darum liegt das Alte fest, wenn Neues kommt ──
// halb = halbe Breite, R = Reihen von hinten nach vorn, wand = Höhe der Bretter (0 am Boden)
function Schuettung(halb,R){this.b=halb;this.n=Math.ceil(halb);this.H=[];for(var i=0;i<R;i++)this.H.push(new Float32Array(this.n));this.k=0}
Schuettung.prototype.lege=function(w,h,kosten,s,rand,nur){var n=this.n,H=this.H,best=null,min=1e9,k=this.k++;for(var i=0;i<27;i++){var r=nur!=null?nur:i%H.length,l=this.b-w/2+(rand||0),u=((i*.618+hs(k,1,s))%1)*2-1,x=l>0?u*l:u*3,a=Math.max(0,Math.round((x-w*.42+this.b)/2)),b=Math.min(n-1,Math.round((x+w*.42+this.b)/2)),m=0,q=0,j;
  for(j=a;j<=b;j++){if(H[r][j]>m)m=H[r][j];q+=H[r][j]}q/=Math.max(1,b-a+1);var f=m*.6+q*.4,c=kosten(x,f,r,h)+hs(k,i+5,s)*2.4;if(c<min){min=c;best={x:x,r:r,z:f,a:a,b:b,neig:(H[r][b]-H[r][a])/Math.max(8,w)}}}
 var o=best;for(j=o.a;j<=o.b;j++){var d=((j*2-this.b)-o.x)/(w/2);for(i=0;i<H.length;i++)H[i][j]=Math.max(H[i][j],o.z+h*(1-.4*d*d)*(i===o.r?1:Math.abs(i-o.r)===1?this.q||.2:0))}o.kosten=min;return o};
function dreh(neig,z,m){return kl(Math.round((neig*.55+(z-.5)*.34)/DREH),-m,m)}

// ── Haufen am Boden: Liste [{B, v, dr, x, y, t (Tiefe)}] in der Reihenfolge, in der sie dazukamen. Weniger Ware = die ersten davon: oben fehlt es, der Fuß bleibt, der Haufen wird flach ──
var REIHE=[-9,-4,1,6],HOCH={erz:33,stein:32,kohle:31,quader:27,torf:27,rinde:27,fleisch:22,wolle:26,haut:25,fell:25,ziege:25},PLAN={};
// feste Lagen: [Einzelstück, x, y (Tiefe), Höhe über dem Boden, Drehung]
var LAGE={sack:[[5,-31,6,0,0],[4,33,7,0,0],[0,5,4,0,0],[2,-12,4,0,1],[1,21,-1,0,1],[3,-25,-4,0,-1],[0,-7,-8,0,0],[1,11,-9,0,0],[6,40,-5,0,2],[7,-41,-6,0,-1],[2,-16,-5,13,-1],[0,2,-4,13,0],[3,20,-6,13,1],[1,-7,-7,25,-1],[4,11,-7,25,0]],
 beutel:[[5,-22,7,0,0],[4,30,7,0,0],[0,2,5,0,0],[2,-9,6,0,1],[1,14,4,0,1],[3,-20,-2,0,-1],[0,-6,-3,0,0],[1,8,-4,0,0],[6,23,-3,0,2],[7,-33,-1,0,-1],[2,-13,-3,9,-1],[0,1,-2,9,0],[3,13,-4,9,1],[1,-6,-4,17,-1],[4,6,-4,17,0]],
 garbe:[[4,-21,5,0,1],[5,22,9,0,0],[2,-26,0,0,0],[3,16,1,0,0],[1,-37,-4,0,1],[0,-15,-5,0,-1],[1,5,-4,0,1],[0,28,-4,0,-1],[2,-3,-1,0,0],[3,-27,-10,0,0],[2,17,-11,0,0],[0,40,-7,0,-1],[1,-6,-12,0,0],[6,2,9,0,0],[5,-3,-6,16,1]],
 krug:[[5,-35,8,0,0],[4,33,8,0,0],[2,-9,5,0,0],[3,9,7,0,1],[1,-23,1,0,-1],[0,22,0,0,1],[2,5,-2,0,0],[0,-38,-4,0,-2],[1,38,-3,0,1],[0,-11,-6,0,0],[3,-23,-9,0,0],[0,14,-10,0,1],[1,29,-10,0,0],[0,0,-11,0,-1],[4,-1,-3,17,0]],
 korb:[[3,29,8,0,0],[5,-39,7,0,-1],[0,-14,5,0,0],[2,7,8,0,0],[4,-31,-2,0,0],[1,16,-3,0,0],[0,38,-4,0,1],[5,-2,-1,0,0],[2,-13,-9,0,0],[0,4,-9,0,0],[5,29,-10,0,0],[2,-25,-3,12,0],[5,-7,-4,12,1],[0,9,-6,15,0],[5,-14,-5,21,-1]],
 kiste:[[5,-31,8,0,0],[3,30,7,0,1],[0,-6,5,0,0],[2,-26,0,0,0],[4,15,1,0,0],[1,37,-5,0,0],[1,-8,-5,0,0],[0,15,-9,0,0],[2,-42,-6,0,0],[4,-27,-9,0,0],[0,-7,-5,16,1],[0,17,-5,11,0],[4,-27,-5,18,0],[5,33,-6,17,0],[0,2,-7,26,-1]],
 marmor:[[5,-2,9,0,0],[4,45,7,0,0],[0,-24,3,4,0],[1,20,1,4,0],[4,-46,7,0,0],[3,-24,2,24,0],[2,20,0,27,0],[5,30,9,0,0]]};
function plan(B,s){var key=B[0]+B[1]+s;if(PLAN[key])return PLAN[key];var f=B[0],L=[],F=[],z=wurf(s*13+5),i,o,q;
 function rein(e){var m=FORM[e.B[0]].mass(e.v),c=Math.cos(e.dr*DREH),d=Math.sin(e.dr*DREH),X=[],Y=[];[[m[0],m[1]],[m[2],m[1]],[m[0],m[3]],[m[2],m[3]]].forEach(function(p){X.push(p[0]*c-p[1]*d);Y.push(p[0]*d+p[1]*c)});e.x=kl(e.x,-53-Math.min.apply(null,X),53-Math.max.apply(null,X));e.y=kl(e.y,-72-Math.min.apply(null,Y),9-Math.max.apply(null,Y));return e}
 function dazu(v,x,y,h,dr,b){L.push(rein({B:b||B,v:v,x:x,y:y-h,t:y+h*.02,dr:dr|0,z:h}))}function fest(b,v,x,y,dr,t){F.push(rein({B:b,v:v,x:x,y:y,t:t==null?y:t,dr:dr|0,z:0}))}
 if(HOCH[f]){var hm=HOCH[f],W=50,S=new Schuettung(52,4),grob=f==='erz'||f==='stein'||f==='kohle',weich=f==='haut'||f==='fell'||f==='ziege';for(i=0;i<64;i++){var u=z(),v=grob?(i<9?Math.floor(z()*3):u<.2&&i<26?Math.floor(z()*3):u<.66?3+Math.floor(z()*4):7+Math.floor(z()*5)):weich?(i%6===3?5:(i*3+s)%5):i%6,m=FORM[f].mass(v);
   o=S.lege(m[4],m[5]*.82,function(x,h,r,d){var g=hm*[.96,1,.7,.34][r]*(1-Math.pow(Math.abs(x)/W,1.7))+3;return h+Math.max(0,h+d*.75-g)*4+Math.abs(x)*.05},s);if(o.kosten>hm*1.9&&i>12)break;dazu(v,o.x*.96,REIHE[o.r],o.z<5?0:o.z,grob?0:dreh(o.neig,z(),2));L[L.length-1].g=m[4]*m[5]}
  if(grob)for(i=0;i<9;i++){u=(i+z())/9*Math.PI;fest(B,7+i%5,-Math.cos(u)*(39+z()*8),3+Math.sin(u)*5+z()*2,0)}
  if(f==='wolle')for(i=0;i<3;i++)fest(B,5,-40+i*38+z()*8,8,0);if(f==='torf'||f==='quader')for(i=0;i<3;i++)fest(B,5,[-43,4,42][i]+z()*4,8+z(),i-1)}
 else if(f==='stamm'||f==='schilf'){var st=f==='stamm',R=st?[5,4,3,2]:[4,3,2,1],dy=st?5.6:6.6,dz=st?9.6:10.4;R.forEach(function(n,e){for(i=0;i<n;i++)dazu(st?(i*2+e*3+s)%6:(i+e*2+s)%5,(z()-.5)*(st?12:7),5-(i+e*.5)*dy,e*dz,0)});L.splice(st?3:2,0,rein({B:B,v:st?4:3,x:st?9:3,y:8,t:9,dr:st?-1:1,z:0}));
  if(st){fest(['holz','#7a5430','#a57a44'],1,-31,9,0,12);fest(['holz','#6b4828','#96703f'],1,-14,10,0,12);fest(['holz','#7a5430','#a57a44'],1,38,9,0,12)}}
 else{q=LAGE[f]||LAGE.sack;q.forEach(function(e){dazu(e[0],e[1]+(z()-.5)*4,e[2]+(z()-.5)*1.4,e[3],e[4])});if(f==='sack'||f==='beutel')fest(['schutt',B[1],B[2]||B[1]],2+s%3,f==='sack'?-36:-28,9,0,11);
  if(f==='marmor')[-40,-12,8,33].forEach(function(x,i){fest(['holz','#7a5430','#a57a44'],i&1,x,4,0,-20)})}
 return PLAN[key]={L:L,F:F}}
// Was am Boden bleibt: Abdruck, Staub und Krümel der Ware. voll 0 bis 1
function boden(g,mx,fy,a,B,s,voll){var i,x,y,b,lg,rx=(42+9*voll)*a,ry=(10+2*voll)*a,st=Math.max(1,Math.round(a*.9)),W=[[],[],[],[]];
 for(lg=0;lg<2;lg++){g.fillStyle=lg?'rgba(22,12,4,.2)':'rgba(24,14,6,.2)';g.beginPath();for(y=-Math.ceil(ry);y<=ry;y+=st){b=(lg?.8:1.02)*rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry)));b*=.93+.12*hs(Math.round(y/st),lg,s);if(b>=1)g.rect(Math.round(mx-b+2.4*a),Math.round(fy-1.4*a)+y,Math.round(2*b),st)}g.fill()}
 if(voll<=0){g.fillStyle='rgba(255,236,196,.2)';g.beginPath();for(i=0;i<26;i++){x=(i/25*2-1);g.rect(Math.round(mx+x*rx*.92),Math.round(fy+Math.sqrt(1-x*x*.9)*ry*.82),Math.ceil(3*a),st)}g.fill()}
 var F=REST[B[0]]||[B[1],B[2]||B[1]],lang=/garbe|schilf|stamm|rinde|fell|ziege/.test(B[0]);for(i=0;i<54;i++){var w=hs(i,1,s)*TAU,r=.98*Math.sqrt(hs(i,2,s));x=mx+Math.cos(w)*rx*r;y=fy+Math.sin(w)*ry*r;b=(1+hs(i,3,s)*1.6)*a;W[i%4===3?3:i%F.length].push([Math.round(kl(x,mx-52*a,mx+48*a)),Math.round(Math.min(y,fy+9*a)),Math.max(1,Math.round(lang?b*2.4:b)),Math.max(1,Math.round(b*(lang?.4:.6)))])}
 W.forEach(function(L,k){g.fillStyle=k===3?'#3a2a18':F[k]||F[0];g.beginPath();L.forEach(function(q){g.rect(q[0],q[1],q[2],q[3])});g.fill()})}
var REST={garbe:['#d8b458','#b98f3c','#ecd48a'],schilf:['#b0a65c','#8f8544','#8a6a48'],stamm:['#8c6238','#c89a5c','#5a3c22'],marmor:['#e6e3dc','#b8b4ac','#c9c5bc'],krug:['#a85a30','#7a4022'],kiste:['#b8c6c8','#8c6238','#7c98a4'],fleisch:['#8a3a2c','#d8c4a0']};
function male(g,mx,fy,a,L){L.sort(function(p,q){return p.t-q.t}).forEach(function(e){var s=stueck(e.B,e.v,a,e.dr,e.platt),x=mx+e.x*a,y=fy+e.y*a;fuge(g,s,x,y,a,e.z===0);setz(g,s,x,y)})}
// Fehlen noch Stücke? Dann bis zur Zeit bis welche malen → true, wenn alles da ist
function bereite(L,a,bis){for(var i=0;i<L.length;i++){stueck(L[i].B,L[i].v,a,L[i].dr,L[i].platt);if(performance.now()>=bis&&i<L.length-1)return false}return true}
// n von TEILE Stufen: so viele Stücke, wie der Menge entspricht. Was noch liegt, ist nachgerutscht, der Haufen wird also auch in sich niedriger
function teile(B,s,n){var P=plan(B,s),m=0,g=0,sum=0;P.L.forEach(function(e){sum+=e.g||1});while(m<P.L.length&&g<sum*n/TEILE-1e-9)g+=P.L[m++].g||1;var k=HOCH[B[0]]?.38*(1-n/TEILE):0;return P.F.concat(P.L.slice(0,m).map(function(e){return k&&e.z?{B:e.B,v:e.v,dr:e.dr,x:e.x,y:e.y+e.z*k,t:e.t}:e}))}
function waffenteile(q,S){return S.stuecke.slice(0,24).map(function(e,i){if(geladen(S,'s',e.id))return null;var B=bildVon('s',e.id,S),sch=B[0]==='rund'||B[0]==='scutum',h=B[0]==='helm',H=h?0:FORM[B[0]].waffe,w=h?dreh(0,hs(i,4,q.s),2):sch?Math.round((hs(i,4,q.s)-.5)*9):Math.round(((hs(i,4,q.s)>.5?1:-1)*(.8+hs(i,5,q.s)*1.1))/DREH),p=h?1:sch?.66:.6,x=((i*41+13)%84-42)*(S.stuecke.length<5?.5:.8),y=((i*5)%11)-5;
  return{B:B,v:i%4,dr:w,platt:p,x:kl(x-Math.sin(w*DREH)*H/2,-50+Math.max(0,-Math.sin(w*DREH)*H),50-Math.max(0,Math.sin(w*DREH)*H)),y:Math.min(8,y+Math.cos(w*DREH)*H*p/2)-(i>8?4:0)-(i>16?4:0),t:i+(sch?-30:0),z:0}}).filter(Boolean)}
var HB=112,HH=88;                                                             // Bild eines Haufens in Einheiten, Fuß bei (HB/2, HH-12)
function haufenTeile(q,S){if(q.eigen||q.a==='t')return[];if(q.a==='s')return waffenteile(q,S);return teile(bildVon('w',q.id,S),q.s,haufen(rest(S,q.a,q.id),q.voll))}
function haufenBild(q,S,a,zeit,L){var sig=q.a==='w'&&!q.eigen?'n'+haufen(rest(S,q.a,q.id),q.voll):'';if(q.c&&sig&&sig===q.sig)return;q.sig=sig;var c=q.c||(q.c=leinwand(Math.ceil(HB*a),Math.ceil(HH*a))),g=c.getContext('2d'),mx=Math.round(HB/2*a),fy=Math.round((HH-12)*a),R0=rest(S,q.a,q.id);
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
 if(q.eigen){g.save();g.translate(mx,fy);g.scale(a,a);q.eigen(g,R0<=0?0:R0*2<=q.voll?1:2);g.restore();toenen(c,zeit);return}
 if(q.a==='t'){g.fillStyle='rgba(20,12,4,.28)';g.beginPath();g.ellipse(mx,fy-a,40*a,8*a,0,0,TAU);g.fill();pferch(g,mx,fy,a,R0,q)}
 else{boden(g,mx,fy,a,q.a==='s'?['klinge','#6a4024','#8c8478']:bildVon('w',q.id,S),q.s,q.a==='s'?R0/Math.max(1,q.voll):haufen(R0,q.voll)/TEILE);male(g,mx,fy,a,L)}toenen(c,zeit)}
// Haufen einer Ware aus n von TEILE Stufen, Fuß bei mx, fy. Auch für die Kampfbilder der Betriebe (betriebzeichner.js im Hintergrundkern)
function ware(g,mx,fy,res,B,n,q){boden(g,mx,fy,res,B,q.s,n/TEILE);male(g,mx,fy,res,teile(B,q.s,n))}
// w = Ware, f = Füllstand 0 bis 2, tier: Pferch
function malHaufen(g,w,f,tier,res){var q={s:hash((tier?'t':'w')+w)%997};if(tier)pferch(g,0,0,res,f,q);else ware(g,0,0,res,bildVon('w',w),[0,7,TEILE][f],q)}
// Pferch für lebende Tiere: Flechtzaun, Stroh, Trog. Die Tiere selbst werden nicht gemalt (Regel 22)
function pferch(g,x,y,res,n,q){function R(a,b,w,h,f){g.fillStyle=f;g.fillRect(Math.round(x+a*res),Math.round(y+b*res),Math.max(1,Math.round(w*res)),Math.max(1,Math.round(h*res)))}var i,j,h;
 for(i=0;i<9;i++)R(-40+i*9.6,-33+hs(i,1,q.s)*2,3.4,18,'#5a3c20');for(j=0;j<2;j++)R(-41,-29+j*7,84,3,'#7c5630');R(-38,-18,76,14,'#8a6c38');for(i=0;i<46;i++)R(-37+hs(i,4,q.s)*72,-18+hs(i,5,q.s)*13,3+hs(i,6,q.s)*4,.9,i%3?'#c9a650':'#e0c474');
 R(8,-19,25,9,'#241610');R(9,-18,23,7,'#7a5632');R(11,-17,19,3,'#3c2614');
 for(i=0;i<9;i++){h=20+hs(i,2,q.s)*3;R(-42+i*10,-h+2,4.6,h,'#241610');R(-41.4+i*10,-h+2.6,3.4,h-1.2,i%2?'#8c6238':'#7a5430');R(-41.4+i*10,-h+2.6,1.1,h-1.2,'#b08450')}
 if(n)for(j=0;j<3;j++)for(i=0;i<8;i++){R(-38+i*10,-15+j*5,7.4,3.4,'#241610');R(-38+i*10,-14.6+j*5,7.4,2.4,(i+j)%2?'#a57a44':'#8c6236')}else for(i=0;i<5;i++)for(j=0;j<3;j++){R(-38+i*10,-14.6+j*5,7.4,2.4,(i+j)%2?'#a57a44':'#8c6236')}}

// ══════ Karren mit Ladung und Ziehern ══════
// Der Karren ist der vom Karrenplatz (ludus/karrenbau.js), hier KM Einheiten je Karrenpunkt groß, damit das Querholz der Deichsel dort sitzt, wo die Männer die Hände haben. Maße unten in Einheiten ab der Achse
var KM=1.45,KH=166,FUSS=26,BODENH=25*KM,TIEF=.55*KM,ECKE=46*KM,HOLZX=86*KM,WAND=[16,20,18,17,19].map(function(x){return x*KM}),WREIHE=[-8.5,-.5,7.5].map(function(x){return x*TIEF}),VOLL=3*126;
function nummer(k){return(((k.nr|0)||1)+4)%5}
// Lage eines Gespanns zu seinem Platz (Vorderkante des Kastens, mit Ochse weiter links): mx Achse, li und re Platz daneben, kx Fußpunkt im eigenen Bild, kb dessen Breite
function gestalt(ochse){var mx=ochse?-108:-67;return{mx:mx,li:-mx+78,re:ochse?158:106,kx:-mx+98,kb:-mx+98+(ochse?176:134)}}
// Welches Stück der Ware kommt als Nächstes auf den Wagen? h = Zufall aus Ware und Nummer
var WAHL={sack:[0,2,1,6,3,4,0,7],beutel:[0,2,1,6,3,4],garbe:[4,5,6],stamm:[6,7,8,9],schilf:[0,1,2,3,4],rinde:[0,1,2,3,4,5],krug:[0,1,2,3,0,1],korb:[0,1,4,5,2],kiste:[0,1,2,4],marmor:[2,3,4,5,2],haut:[0,1,2,3,4,5],fell:[0,1,2,3,4,5],ziege:[0,1,2,3,4,5],wolle:[0,1,2,3,4],quader:[0,1,2,3,4,5],torf:[0,1,2,3,4,5],fleisch:[0,1,2,3,4,5]};
function wahl(B,s,i){var h=hs(i,3,s),u=hs(i,4,s),W=WAHL[B[0]];return W?W[Math.floor(h*W.length)]:h<.42?Math.floor(u*3):h<.86?3+Math.floor(u*4):7+Math.floor(u*5)}
// Ladung eines Karrens, Stück für Stück in der Reihenfolge des Aufladens: Jede Ware nimmt den Raum, der ihrer Menge entspricht, jedes Stück fällt auf die tiefste Stelle, Waffen stecken schräg dazwischen.
// Kommt etwas dazu, bleibt alles liegen, was schon lag. → {L: im Kasten, vor: hängt vorn über das Brett, H: Schüttung}
var GELEGT=[];      // die letzten Ladungen, je Bild fragen mehrere danach
function ladung(S,i){var k=S.karren[i],p=k.platz,sig=JSON.stringify([k.nr,p,k.st]),n0;for(n0=0;n0<GELEGT.length;n0++)if(GELEGT[n0][0]===sig&&GELEGT[n0][1]===S.stuecke)return GELEGT[n0][2];
 var w=WAND[nummer(k)],T=new Schuettung(63,3),A={L:[],vor:[],T:T,w:w},V=VOLL*(w*.88+11),menge={},bis={},nr={},waffen=0,ware=0;T.q=.4;
 function kosten(breit){return function(x,h,r,d){var u=Math.abs(x)/63,c=h+Math.max(0,h+d*.6-w-19*(1-u*u)+(r===2?4:0))*4;if(h>3&&h<w*.7)c-=3.4*u;if(Math.abs(x)+breit/2>62&&h<w-5)c+=80;return c}}
 k.st.forEach(function(e){var a=e[0],id=e[1],j,o,m;if(a==='t'||!p)return;
  if(a==='s'){var B=bildVon('s',id,S),z=hash(id)%997,q=waffen++;if(B[0]==='helm'){o=T.lege(20,11,kosten(20),z);A.L.push({a:a,id:id,B:B,v:z%4,dr:dreh(o.neig,hs(z,1,3),2),x:o.x,y:WREIHE[o.r]-BODENH-o.z,t:o.r*1e3+T.k});return}
   var sch=B[0]==='rund'||B[0]==='scutum',H=FORM[B[0]].waffe,re=((q*.618+.31)%1)*2-1,dr=sch?Math.round(re*2.4):(q%2?1:-1)*(2+z%3),c=Math.cos(dr*DREH)*H,s=Math.sin(dr*DREH)*H,x=kl(re*50,-56+Math.max(0,-s),56-Math.max(0,s)),n=T.n,h=0,b;
   for(b=Math.max(0,Math.round((Math.min(x,x+s)-6+63)/2));b<=Math.min(n-1,Math.round((Math.max(x,x+s)+6+63)/2));b++)h=Math.max(h,(T.H[0][b]+T.H[1][b]+T.H[2][b])/3);
   A.L.push({a:a,id:id,B:B,v:z%4,dr:dr,x:x,y:WREIHE[0]-BODENH-Math.max(0,h-c*.42,w+9+z%5-c),t:500+q});return}
  var F=bildVon('w',id,S),sa=hash(id)%997;menge[id]=(menge[id]||0)+e[2];if(bis[id]==null){bis[id]=0;nr[id]=0}
  while(bis[id]<menge[id]-1e-9&&ware<150){j=nr[id]++;ware++;var v=wahl(F,sa,j);m=FORM[F[0]].mass(v);bis[id]+=m[4]*m[5]/V*p;o=T.lege(m[4],m[5]*.86,kosten(m[4]),sa,4);var weich=/haut|fell|ziege/.test(F[0]);
   if(weich&&o.r===2&&o.z>=w-9&&j%3===1){A.vor.push({a:a,id:id,B:F,v:6+(j>>1)%2,dr:0,x:kl(o.x,-48,48),y:14*TIEF-BODENH-w+15,t:j});continue}
   A.L.push({a:a,id:id,B:F,v:v,dr:/erz|stein|kohle/.test(F[0])?0:dreh(o.neig,hs(j,6,sa),m[4]>60?1:/krug|korb|kiste/.test(F[0])?1:2),x:o.x,y:WREIHE[o.r]-BODENH-o.z,t:o.r*1e3+T.k})}});
 GELEGT.unshift([sig,S.stuecke,A]);GELEGT.length=Math.min(4,GELEGT.length);return A}
function ladeplaetze(S,i){var A=ladung(S,i);return A.L.concat(A.vor).map(function(e){return[e.a,e.id]})}
var LB=184,LH=140,LX=92,LY=138;                                                 // eigene Bilder der Ladung: Achse bei (LX, LY)
function kordel(g,a,x0,y0,x1,y1,bauch){var n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)*a/1.5)),d=Math.max(1,Math.round(1.5*a)),i,u,x,y;for(var p=0;p<2;p++)for(i=0;i<=n;i++){u=i/n;x=Math.round((x0+(x1-x0)*u)*a);y=Math.round((y0+(y1-y0)*u-Math.sin(u*Math.PI)*bauch)*a);g.fillStyle=p?((i>>1)&1?'#c9ae72':'#8f7440'):'rgba(30,18,8,.75)';g.fillRect(x-(p?0:1),y-(p?0:1),d+(p?0:2),d+(p?0:2))}}
function ladungMalen(k,a,A,voll){['lad','vor'].forEach(function(n){var c=k[n]||(k[n]=leinwand(Math.ceil(LB*a),Math.ceil(LH*a))),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false});
 var g=k.lad.getContext('2d'),v=k.vor.getContext('2d'),mx=Math.round(LX*a),my=Math.round(LY*a);// unterhalb der Stirnbretter ragt nichts durch die Wand
 g.save();g.beginPath();var zw=Math.round((BODENH+13*KM)*a),bi=Math.round((ECKE-2.6)*a);g.rect(0,0,g.canvas.width,my-zw);g.rect(mx-bi,my-zw,2*bi,zw);g.clip();male(g,mx,my,a,A.L);g.restore();male(v,mx,my,a,A.vor);
 // Voll: ein Seil kreuzweise über den Berg, festgebunden am vorderen Brett
 if(voll&&A.L.length>7){var T=A.T,yb=14*TIEF-BODENH-A.w;function kamm(x){var b=kl(Math.round((x+63)/2),0,T.n-1),y=0;for(var r=0;r<3;r++)y=Math.min(y,WREIHE[r]-BODENH-T.H[r][b]*.96);return y}
  g.setTransform(1,0,0,1,mx,my);v.setTransform(1,0,0,1,mx,my);[[-50,-18],[-16,-46],[14,46],[50,20]].forEach(function(p,i){var ym=Math.min(kamm(p[1]),yb-5);kordel(g,a,p[0],yb+1,p[1],ym+1,2.4);v.fillStyle='#24160e';v.fillRect(Math.round((p[0]-2.4)*a),Math.round((yb-1.6)*a),Math.round(5.6*a),Math.round(5*a));v.fillStyle='#c9ae72';v.fillRect(Math.round((p[0]-1.7)*a),Math.round((yb-.9)*a),Math.round(4.2*a),Math.round(1.5*a));v.fillStyle='#8f7440';v.fillRect(Math.round((p[0]-1.7)*a),Math.round((yb+1.1)*a),Math.round(4.2*a),Math.round(1.5*a))});g.setTransform(1,0,0,1,0,0);v.setTransform(1,0,0,1,0,0)}}
// Bausteine des Gespanns, die sich beim Laden nicht ändern: Karren in zwei Lagen, Räder, Gebaumel, Ochse. In Häppchen bis zur Zeit bis; true = alles da
function bausatz(k,res,bis){var KB=root.AT3KARRENBAU,q=KM*res,nr=nummer(k.k)+1;if(!KB)return true;if(!k.bau)k.bau=KB.baue(nr,0,!k.leute.length&&!k.k.ochse,q);if(!k.bau.fertig){NEU++;if(!k.bau.schritt(Math.max(.2,bis-performance.now())))return false}
 if(!k.rad){var R=KB.BAU[nr-1];k.rad=[0,1].map(function(f){var c=leinwand(1,1);KB.radMalen(c,0,.35+nr*.9,R.rad[f],!!f,R.r,q);return c});k.zier=KB.baumel(nr,q);NEU++;return performance.now()<bis}
 if(k.ox&&!k.oxc){ochse(k,res);NEU++;return performance.now()<bis}
 for(var i=0;i<k.leute.length;i++)if(!k.leute[i].bild&&root.MG&&root.MG.renderLudusActors&&k.leute[i].g){amHolz(k.leute[i],(i>1?'schieben':'deichsel')+(i%2||k.leute.length<2?'':'2'),res);NEU++;if(performance.now()>=bis)return false}return true}
function ochse(k,res){var X=root.STIER,a=k.ox.acts[0],c=k.oxc=leinwand(Math.ceil(230*res),Math.ceil(150*res)),g=c.getContext('2d'),R=X.rig(a,0),SH=a.SH;g.imageSmoothingEnabled=false;X.draw(g,a,Math.round(100*res),Math.round(136*res),res,1,{time:0,dk:.27});R.SHneckW=SH.neckW*SH.bulk;k.joch=X.Z.yokePoints(a,R,a.sz);k.oxx=HOLZX+13-(R.hx-12*SH.rump)*a.sz}
// Der Mann am Querholz: vorn ziehen zwei (Hände hinter dem Leib), dahinter schieben zwei gegen das Holz. Haltungen wie „deichsel“ und „schieben“ in kampfkern.js, mit der Hand als Anker
var HALT={deichsel:[4.6,11.5,-25,-38,-24,-32,13,0,-12,0,.14],schieben:[3,8,23,-45,26,-40,8,0,-12,0,.08],deichsel2:[4.6,15,-30,-38,-29,-32,15,0,-10,0,.18],schieben2:[4.6,13,31,-42,34,-38,9,0,-15,0,.14]};
function amHolz(m,art,res){var M=root.MG,s=res/.6,c=leinwand(Math.ceil(100*res),Math.ceil(112*res)),g=c.getContext('2d',{willReadFrequently:false}),T=HALT[art],ax=Math.round(50*res),ay=Math.round(102*res),h=null,alt={sm:M.skillMoves,fd:M.figureDecor};
 M.skillMoves={active:true,motion:function(a,x,r){r.lean+=T[1];r.tilt+=T[10];return r},evade:function(){return{lift:T[0],feet:{r:{x:T[6]-9,y:T[7],toe:0},l:{x:T[8]+9,y:T[9],toe:0}}}},pose:function(){return{main:{x:T[2],y:T[3]},off:{x:T[4],y:T[5]},angle:0}}};
 M.figureDecor=function(a,p){if(p.layer==='front'&&p.mainHand&&p.offHand){var q=p.ctx.getTransform(),x=(p.mainHand.x+p.offHand.x)/2,y=(p.mainHand.y+p.offHand.y)/2;h=[q.a*x+q.c*y+q.e-ax,q.b*x+q.d*y+q.f-ay]}else if(alt.fd)alt.fd(a,p)};
 g.translate(ax,ay);g.scale(s,s);try{M.renderLudusActors(g,[{g:m.g,x:0,y:0,a:0,state:'guard',practice:true,armFront:/schieben/.test(art),phase:m.id*2.4,energy:100,ammo:0,moveSpeed:0,team:0,bloodMarks:{}}])}catch(e){if(!amHolz.laut){amHolz.laut=1;console.warn('RZ6 Zieher',e)}}finally{M.skillMoves=alt.sm;M.figureDecor=alt.fd}
 m.bild={bild:c,cw:c.width,ch:c.height,ax:ax,ay:ay,hand:h||[(/deichsel/.test(art)?-13:37)*res,-35*res],s:1}}
// Wo steht er? Seine Hand liegt genau auf dem Holz, der Fuß auf dem Boden (Rest gleicht der Stand aus, höchstens sechs Einheiten)
var STELLE=[[-11],[10],[-15],[16]];
function mann(g,k,m,j,x,y,res,nurHand){var b=m.bild;if(!b||!b.bild)return;var s=b.s||res/.6,n=k.leute.length,quer=n===1?5:STELLE[j][0],hy=b.hand[1]*s,soll=(quer*TIEF-(21+2)*KM)*res,fuss=quer*TIEF*res,dy=kl(soll-hy-fuss,-6*res,6*res),fx=x+(HOLZX-(n===1?1.5:j<2?4.5:0))*res-b.hand[0]*s,fy=y+fuss+dy;
 g.save();if(nurHand){g.beginPath();g.arc(fx+b.hand[0]*s,fy+hy,4.8*res,0,TAU);g.clip()}g.imageSmoothingEnabled=false;g.drawImage(b.bild,0,0,b.cw,b.ch,Math.round(fx-b.ax*s),Math.round(fy-b.ay*s),Math.round(b.cw*s),Math.round(b.ch*s));g.restore();m.griff=Math.abs(fy+hy-y-soll)/res}
function balken(g,P,d,F,res){for(var p=0;p<3;p++){g.strokeStyle=p?(p<2?F[0]:F[1]):'#24160e';g.lineWidth=(p?p<2?d:d*.34:d+1.7)*res;g.lineCap=p?'butt':'square';g.lineJoin='round';g.beginPath();P.forEach(function(q,i){g[i?'lineTo':'moveTo'](q[0]-(p===2?d*.2*res:0),q[1]-(p===2?d*.24*res:0))});g.stroke()}}
function gespannBild(k,S,res,n,zeit){var a=res/n,G=k.ge,c=k.c||(k.c=leinwand(Math.ceil(G.kb*res),Math.ceil(KH*res))),g=c.getContext('2d'),x=Math.round((G.kx+G.mx)*res),y=Math.round((KH-FUSS)*res),K=S.karren[k.i],voll=K.platz?genutzt(S,k.i)/K.platz:0,A=ladung(S,k.i),zug=k.leute.length||k.ox,q=KM*res,hub=Math.round((3*KM*Math.pow(voll,1.6)-(zug?2*KM:0))*res),B=k.bau&&k.bau.bild,i,hoch=Math.round(17*q);
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
 // Schatten: Licht von links oben
 for(i=0;i<2;i++){g.fillStyle='rgba(20,12,4,.2)';g.beginPath();g.ellipse(x+(i?3:9)*res,y+2*res,(i?48:72)*res,(i?10:15)*res,0,0,TAU);g.fill()}
 if(!B)notkarren(g,x+67*res,y,res);else{
  function rad(c,b){g.drawImage(c,Math.round(x-c.width/2),Math.round(y+b*TIEF*res-hoch-c.height/2))}
  function weit(z){return Math.round(y+z*TIEF*res)}
  rad(k.rad[1],-16);g.drawImage(B.h,x+B.ox,y+B.oy+hub);
  ladungMalen(k,a,A,voll>=1);var lx=x-Math.round(LX*a)*n,ly=y-Math.round(LY*a)*n+hub;g.drawImage(k.lad,lx,ly,k.lad.width*n,k.lad.height*n);
  if(k.ox){var X=root.STIER,Y=k.joch,ox=x+Math.round(k.oxx*res),v={px:ox,py:y,s:res,dk:.4},HF=['#8a5e30','#b98a50'],J=function(z){return[ox+(Y.x-z*.09)*res,y+(Y.y+z*.4-1.4*z*z/(Y.half*Y.half)*2)*res]},ho=function(b){return[x+HOLZX*res,y+(b*TIEF-21*KM)*res+hub]},zieh=function(p,q){kordelGross(g,p,q,res)};
   zieh(J(-Y.half*.92),ho(-17));balken(g,[J(-Y.half),J(-Y.half*.5),J(0)],4.6,HF,res);g.drawImage(k.oxc,ox-Math.round(100*res),y-Math.round(136*res));
   balken(g,[[J(-2)[0],J(-2)[1]],[ox+(Y.x+4.6)*res,y+(Y.neckY+Y.nw*.42)*res],[ox+(Y.x+2.6)*res,y+(Y.neckY+Y.nw*.86)*res]],2,['#6b4a2c','#a07a4c'],res);balken(g,[J(-8),J(Y.half*.5),J(Y.half)],4.6,HF,res);var e=J(Y.half*.8);balken(g,[[e[0]-2.4*res,e[1]],[e[0]+2.4*res,e[1]]],2.4,['#3f3b36','#8a8478'],res)}
  k.leute.forEach(function(m,j){if(STELLE[j][0]<0&&k.leute.length>1)mann(g,k,m,j,x,y,res)});
  g.drawImage(B.v,x+B.ox,y+B.oy+hub);if(voll>=1||A.vor.length)g.drawImage(k.vor,lx,ly,k.vor.width*n,k.vor.height*n);rad(k.rad[0],16);
  var zh=nummer(k.k)===4?62:43;g.drawImage(k.zier,Math.round(x-48*q-8*q),Math.round(y+9*TIEF*res-zh*q)+hub);
  if(k.ox)zieh(J(Y.half*.92),ho(17));
  k.leute.forEach(function(m,j){if(STELLE[j][0]<0&&k.leute.length>1)mann(g,k,m,j,x,y,res,true)});k.leute.forEach(function(m,j){if(STELLE[j][0]>0||k.leute.length===1)mann(g,k,m,j,x,y,res)})}
 toenen(c,zeit)}
function kordelGross(g,p,q,res){var l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(l/(2*res)),i;for(var s=0;s<2;s++)for(i=0;i<=n;i++){var u=i/n,x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u+Math.sin(u*Math.PI)*2.4*res,d=(s?2:3.6)*res;g.fillStyle=s?(i&1?'#c0a468':'#8f7440'):'#24160e';g.fillRect(Math.round(x-d/2),Math.round(y-d/2),Math.ceil(d),Math.ceil(d))}}
function notkarren(g,x,y,res){g.fillStyle='#6e4723';g.fillRect(x-80*res,y-48*res,80*res,20*res);g.fillStyle='#3a230f';g.beginPath();g.arc(x-40*res,y-22*res,22*res,0,TAU);g.fill()}
function wegDamit(k){k.sig='';['c','lad','vor','zier','oxc'].forEach(function(n){if(k[n])k[n].width=k[n].height=0;k[n]=null});(k.rad||[]).forEach(function(c){c.width=c.height=0});k.rad=null;if(k.bau){[k.bau.bild.h,k.bau.bild.v].forEach(function(c){c.width=c.height=0});k.bau=null}}

// ══════ Laden der Bausteine ══════
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',basis=SKRIPT.replace(/[^/]*$/,''),V='a09ca0c1',geholt={},TX=null;
function hol(f){return geholt[f]||(geholt[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=basis+f+'?v='+V;s.onload=ja;s.onerror=function(){delete geholt[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function wenn(da,f){return da()?Promise.resolve():hol(f)}
var NOT={'best':'Fill with the best','heim':'Haul it home','stadt':'Sell it in …','zurueck':'Back','titel':'LOAD THE CART'};
function texte(){return TX?Promise.resolve():root.fetch(basis+'sprache/raubladen-en.json?v='+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){console.warn('RZ6 texts',e)})}
function t(k,w,nr){var s=TX&&TX[k]!=null?TX[k]:NOT[k]||'';if(Array.isArray(s))s=s[(nr|0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
// RZ2: trägt die Beschreibung einen Betrieb, kommt alles aus betriebplatz.js (große Karte), sonst wie bisher der kleine Ausschnitt aus fangplatz.js
function platzwerk(b){var B=root.AT3BETRIEBPLATZ;return B&&B.maler&&b&&B.gilt(b)?B:root.AT3FANGPLATZ}
function bausteine(b){return wenn(function(){return root.AT3FANGPLATZ},'fangplatz.js').then(function(){if(b&&b.betrieb)return wenn(function(){return root.AT3BETRIEBPLATZ},'betriebplatz.js').catch(function(e){console.warn('RZ6',e)})}).then(function(){var P=platzwerk(b);return P.lade&&P.lade(P===root.AT3BETRIEBPLATZ?b:undefined)})}
function karrenwerk(){return wenn(function(){return root.AT3KARRENBAU},'ludus/karrenbau.js')}
function ochsenwerk(){return wenn(function(){return root.STIER&&root.STIER.draw},'../stier.js').then(function(){return wenn(function(){return Object.keys(root.STIER.HEADS||{}).length},'../stier-koepfe.js')}).then(function(){return wenn(function(){return root.STIER.Z&&root.STIER.Z.yokePoints},'../stier-zug.js')})}
// Zieher als Originalfiguren: im Kampffenster zeichnet MG selbst, sonst der Kampfkern des Spiels (KK.uebungsbild „deichsel“ und „schieben“, davon ein Bild mit Handpunkt)
function figuren(L){if(root.MG&&root.MG.renderLudusActors||!L.length)return Promise.resolve();var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss),p=A?A().then(function(k){return[k,'']}):root.AT3Kampf?Promise.resolve([root.AT3Kampf,basis]):null;if(!p)return Promise.resolve();
 function frage(k,b,gs){var K=k.starteKern(b,V);return K.bereit.then(function(){return new Promise(function(ok,no){var nr=++k.nr;k.warte[nr]={ok:ok,nein:no};K.w.postMessage({art:'uebungsbild',nr:nr,wunsch:{gs:gs}})})})}
 function eins(m,b){if(!b||!b.bild)return;var c=leinwand(b.cw,b.ch);c.getContext('2d').drawImage(b.bild,0,0,b.cw,b.ch,0,0,b.cw,b.ch);if(b.bild.close)b.bild.close();m.bild={bild:c,cw:b.cw,ch:b.ch,ax:b.ax,ay:b.ay,hand:b.hand&&b.hand[0]||(m.nr>1?[22,-22]:[-8,-20]),s:0}}
 return p.then(function(a){var j=Promise.resolve();for(var i=0;i<L.length;i+=4)(function(T){j=j.then(function(){return frage(a[0],a[1],T.map(function(m,n){return{id:n+1,g:m.g,uebung:m.nr>1?'schieben':'deichsel',dir:0,rueck:0}}))}).then(function(r){r.bilder.forEach(function(b,n){eins(T[n],b)})})})(L.slice(i,i+4));return j})}

// ══════ Aufbau des Hofs: Haufen in Reihen, Karren am unteren Rand ══════
// z = CSS-Punkte je Einheit. Gesucht wird das größte z, bei dem alles samt Schildern in w × h passt
function aufbau(n,nk,w,h,eigen,wild){var A=suche(false),B=nk>1&&!eigen?suche(true):A;return B.z>A.z?B:A;
 function suche(neben){for(var z=1.9,U;z>.3;z-=.04){U=plan(z,neben);if((U.x1-U.x0)*z<=w-8&&(U.y1-U.y0)*z<=h-6)break}return U}
 function plan(z,neben){var sch=40/z,kap=26/z,GE=gestalt(wild),li=GE.li,re=GE.re,P=[],K=[],i,reihen=Math.ceil(n/3),ky=640-kap,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  if(eigen){P=eigen.P;K=eigen.K.map(function(k,i){return[k[0],k[1]+(i?108+kap:0)]})}
  else{for(i=nk-1;i>=0;i--){K[i]=[520+(li-re)/2+(neben?(i-.5)*(li+re+6):0),ky];if(!neben&&i)ky-=110+kap}
   var ab=Math.max(98,86/z);for(i=0;i<n;i++){var r=i/3|0,je=Math.min(3,n-r*3);P.push([520+(i%3-(je-1)/2)*ab,ky-104-sch-8-(reihen-1-r)*(66+sch)])}}
  P.forEach(function(p){x0=Math.min(x0,p[0]-50);x1=Math.max(x1,p[0]+50);y0=Math.min(y0,p[1]-64);y1=Math.max(y1,p[1]+sch)});K.forEach(function(k){x0=Math.min(x0,k[0]-li);x1=Math.max(x1,k[0]+re);y0=Math.min(y0,k[1]-106);y1=Math.max(y1,k[1]+kap)});return{z:z,P:P,K:K,x0:x0,x1:x1,y0:y0,y1:y1}}}
// Seitlich dorthin, wo am wenigsten Bäume und Felsen im Weg stehen
function ruhig(U,H){var gut=0,wenig=1e9;for(var i=0;i<=40;i++){var d=(i%2?-1:1)*Math.ceil(i/2)*14,s=0;if(U.x0+d<20||U.x1+d>1020)continue;H.forEach(function(h){var r=h.r||24;if(h.x+r>U.x0+d&&h.x-r<U.x1+d&&h.y>U.y0&&h.y-(h.hoch||150)<U.y1)s++});if(s<wenig){wenig=s;gut=d}}return gut}

// ══════ Fenster ══════
var CSS="@font-face{font-family:'AT3 Text';src:url("+basis+"fonts/at3-text-vt323.woff) format('woff');font-display:swap}"+
 "#rlF{--p:#d8c499;--p2:#b49c6c;--i:#24140a;--i2:#5f3d23;--b:#5d0b07;--r:#412614;--k:#c09a6c;position:fixed;inset:0;z-index:9700;display:flex;flex-direction:column;background:#0e0c0b;color:var(--i);font:20px/1.12 'AT3 Text',ui-monospace,monospace;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}"+
 "#rlF *{box-sizing:border-box}#rlF:focus{outline:0}#rlF button{font:inherit;color:inherit;border-radius:0;cursor:pointer;touch-action:manipulation;margin:0}#rlF button:focus-visible{outline:3px solid #f6ecd0;outline-offset:-3px}"+
 "#rlF .hof{position:relative;flex:1 1 0;min-height:0;min-width:0;overflow:hidden;background:#17110c}#rlF canvas{position:absolute;left:0;top:0;display:block}#rlF .griff{position:absolute;background:none;border:0;padding:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}"+
 "#rlF .griff span{display:block;max-width:100%;background:#24140ae6;color:#f6ecd0;padding:1px 7px 2px;font-size:18px;line-height:18px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}#rlF .griff b{font-weight:normal;font-size:23px;line-height:19px;color:#ffd98a}#rlF .griff[aria-disabled=true] span{color:#a99878;background:#24140a99}#rlF .griff[aria-disabled=true] b{color:#a99878}"+
 "#rlF .griff i{position:absolute;left:10%;right:10%;bottom:0;height:5px;background:#ffd98a;transform:scaleX(0);transform-origin:left}#rlF .griff.haelt i{transform:scaleX(1);transition:transform "+Z0.halten+"ms linear}#rlF .griff.drin span{background:#5d0b07}"+
 "#rlF .zur{position:absolute;left:8px;top:max(8px,env(safe-area-inset-top));min-width:64px;min-height:44px;background:#24140ae6;color:#f6ecd0;border:2px solid #b49c6c;padding:4px 12px}"+
 "#rlF .tafel{flex:0 0 auto;background:var(--p);border-top:4px solid var(--r);box-shadow:inset 0 3px 0 var(--p2);padding:9px 12px max(10px,env(safe-area-inset-bottom))}#rlF .kopf{display:flex;justify-content:space-between;gap:10px;align-items:baseline}#rlF .kopf b{font-weight:normal;color:var(--b);font-size:25px;white-space:nowrap}#rlF .kopf span{color:var(--i2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
 "#rlF .kar{display:flex;align-items:center;gap:8px;margin:5px 0 0}#rlF .kar em{font-style:normal;white-space:nowrap}#rlF .kar u{flex:1 1 auto;display:block;position:relative;height:20px;background:#6b5230;border:2px solid var(--r);text-decoration:none;overflow:hidden}#rlF .kar u i{position:absolute;inset:0;background:#8e1a0e;transform:scaleX(0);transform-origin:left;transition:transform .25s}#rlF .kar.voll u i{background:#3b5517}"+
 "#rlF .kar u:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0000 calc(100% - 2px),#24140a99 0) 0 0/25% 100%}#rlF .kar strong{font-weight:normal;font-size:24px;min-width:74px;text-align:right;white-space:nowrap}"+
 "#rlF p{margin:6px 0 0}@media (max-width:360px){#rlF .wert,#rlF .satz{min-height:46px}}#rlF .wert b{font-weight:normal;color:var(--b);font-size:24px}#rlF .satz{color:var(--i2);min-height:23px;font-size:19px}#rlF .wahl{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#rlF .kn{min-height:50px;padding:4px 8px;background:var(--k);border:0;box-shadow:inset -3px -3px 0 #41261480,inset 3px 3px 0 #f6ecd090;font-size:22px;line-height:1.02}"+
 "#rlF .kn small{display:block;font-size:17px;color:var(--i2);line-height:1}#rlF .kn.breit{grid-column:1/3}#rlF .kn.haupt{background:var(--b);color:#f6ecd0;box-shadow:inset -3px -3px 0 #0007,inset 3px 3px 0 #ff8c7840}#rlF .kn.haupt small{color:#e6cfa2}#rlF .kn[aria-disabled=true]{background:#b7a27a;color:#5f4a34;box-shadow:inset 0 0 0 2px #8a744e;cursor:default}#rlF .kn[aria-disabled=true] small{color:#5f3d23}#rlF .kn.stadt{display:grid;grid-template-columns:1fr auto;text-align:left;align-items:center}#rlF .kn.stadt strong{font-weight:normal;font-size:24px}"+
 "#rlF.quer{flex-direction:row}#rlF.quer .tafel{width:min(46%,390px);border-top:0;border-left:4px solid var(--r);box-shadow:inset 3px 0 0 var(--p2);display:flex;flex-direction:column;overflow:auto;padding-right:max(12px,env(safe-area-inset-right))}#rlF.quer .wahl{margin-top:auto;padding-top:6px}#rlF.quer .kopf{flex-wrap:wrap;gap:0 10px}"+
 "@media (max-height:620px){#rlF .kn{min-height:46px;font-size:20px}#rlF .kn small{font-size:16px}#rlF .tafel{padding-top:5px}#rlF p{margin-top:3px}#rlF .wahl{margin-top:5px;gap:6px}}@media (max-height:620px){#rlF .viele .wert{display:none}#rlF .viele .kn{min-height:44px;padding:2px 8px}#rlF .viele .wahl{gap:4px}#rlF .viele .kar{margin-top:2px}}@media (prefers-reduced-motion:reduce){#rlF *{transition-duration:.01s!important}}";
var SP='at3-rz6',offen=null;
function merkeLies(k){try{var j=JSON.parse(root.localStorage.getItem(SP)||'null');return j&&j.k===k?j.e:null}catch(e){return null}}
function merkeSchreib(k,S){try{if(!S||leer(S))root.localStorage.removeItem(SP);else root.localStorage.setItem(SP,JSON.stringify({k:k,e:entwurf(S)}))}catch(e){}}
function kennung(o){return[o.kennung==null?'':o.kennung,(o.ziel||{}).schl||'',(o.karren||[]).map(function(k){return k.nr}).join(','),(o.stuecke||[]).map(function(s){return s.id}).join(',')].join('|')}
function dauer(tk){var h=Math.max(0,tk)/500;return h>=24?t('tage',{d:Math.floor(h/24),h:Math.round(h%24)}):t('stunden',{h:Math.max(1,Math.round(h))})}

function zeige(o){if(offen)offen.schluss(null);if(AUS||!D)return Promise.resolve(ergebnis(beste(neu(o)),'heim'));
 return new Promise(function(antwort){
  var KEY=kennung(o),S=neu(o,merkeLies(KEY)),fertig=false,raf=0,b=o.platz,boden=null,P=null,hind=[],gewaechs=[],zeichner=null,U=null,Q=[],K=[],FL=[],cv,ctx,dpr=1,res=2,nn=0,VORRAT=[],W=0,H=0,ansicht='laden',satzNr=0,letzteStufe=0,mess={bilder:0,ms:0,max:0,alle:[]},RO=null,vorher=D.activeElement,ruhe=root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches,DP=S.karren.reduce(function(a,k){return a+k.platz},0);
  if(!D.getElementById('rlCss')){var st=D.createElement('style');st.id='rlCss';st.textContent=CSS;D.head.appendChild(st)}
  var F=D.createElement('div');F.id='rlF';F.tabIndex=-1;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');(o.hof||D.body).appendChild(F);
  var hof=D.createElement('div'),taf=D.createElement('div');hof.className='hof';taf.className='tafel';F.appendChild(hof);F.appendChild(taf);cv=D.createElement('canvas');hof.appendChild(cv);ctx=cv.getContext('2d',{alpha:false});
  var zur=D.createElement('button');zur.type='button';zur.className='zur';hof.appendChild(zur);zur.onclick=function(){zurueck()};
  (o.karren||[]).slice(0,2).forEach(function(k,i){var L=k.ochse?[]:gesunde(k).map(function(m){var g=m.g?JSON.parse(JSON.stringify(m.g)):null;if(g&&root.MG&&root.MG.ensureIdentity)root.MG.ensureIdentity(g);return{id:m.id|0||i*4+1,name:m.name,g:g}});L.forEach(function(m,j){m.nr=j});K.push({i:i,k:k,leute:L,neu:true,ge:gestalt(!!k.ochse)})});
  S.waren.forEach(function(e){if(e.da)Q.push({a:'w',id:e.w,name:e.name,voll:e.voll})});if(S.stuecke.length)Q.push({a:'s',id:'',name:null,voll:Math.max(1,S.stuecke.length)});S.tiere.forEach(function(e){if(e.da)Q.push({a:'t',id:e.w,name:e.name,voll:e.voll})});
  Q.forEach(function(q){q.s=hash(q.a+q.id)%997;q.neu=true});
  offen={schluss:schluss};
  function schluss(w){if(fertig)return;fertig=true;offen=null;cancelAnimationFrame(raf);if(w)merkeSchreib(KEY,null);else merkeSchreib(KEY,S);root.removeEventListener('resize',masse);if(RO)RO.disconnect();D.removeEventListener('keydown',taste,true);
   Q.forEach(function(q){if(q.c)q.c.width=q.c.height=0;q.c=null});K.forEach(function(k){wegDamit(k);k.leute.forEach(function(m){if(m.bild&&m.bild.bild)m.bild.bild.width=m.bild.bild.height=0;m.bild=null})});DUNKEL=null;GELEGT=[];if(boden&&boden.frei)boden.frei();else if(boden&&boden.bild)boden.bild.width=boden.bild.height=0;boden=null;cv.width=cv.height=0;STUECKE={};F.remove();L.zustand=null;
   if(vorher&&vorher.focus)try{vorher.focus({preventScroll:true})}catch(e){}antwort(w)}
  function zurueck(){if(ansicht!=='laden'){ansicht='laden';knoepfe();return}schluss(null)}
  function taste(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zurueck()}else if(e.key==='Tab'){var B=[].slice.call(F.querySelectorAll('button')),i=B.indexOf(D.activeElement);if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}else if(e.shiftKey&&i<=0){e.preventDefault();B[B.length-1].focus()}}}
  function name(q){return q.a==='s'?t('waffen'):q.name}

  // ── Griffe: antippen und halten ──
  function griff(el,tipp,halt){var uhr=0,lang=false,x=0,y=0;function aus(){clearTimeout(uhr);uhr=0;el.classList.remove('haelt')}
   el.addEventListener('pointerdown',function(e){if(e.button)return;lang=false;x=e.clientX;y=e.clientY;aus();el.classList.add('haelt');uhr=setTimeout(function(){aus();lang=true;halt()},Z0.halten)});
   el.addEventListener('pointermove',function(e){if(uhr&&Math.hypot(e.clientX-x,e.clientY-y)>14)aus()});['pointerup','pointercancel','pointerleave'].forEach(function(n){el.addEventListener(n,aus)});
   el.addEventListener('contextmenu',function(e){e.preventDefault()});el.addEventListener('click',function(){if(lang){lang=false;return}tipp()})}
  function laden(q,alles){if(fertig)return;var vor=S.karren.map(function(k){return k.st.reduce(function(a,e){return a+e[2]},0)}),n=lade(S,q.a,q.id,alles?Infinity:null);
   if(!n){sag(rest(S,q.a,q.id)<=0?t('f.weg'):!DP?t('f.niemand'):q.a==='t'?t('f.tier'):t('f.voll'));return}
   q.neu=true;S.karren.forEach(function(k,i){var m=k.st.reduce(function(a,e){return a+e[2]},0)-vor[i];if(m>0)flug(q,K[i],q.a==='t'?0:alles?Math.min(8,Math.ceil(m/4)):Math.min(3,m),false)});nach(t(q.a==='t'?'geladen.tier':'geladen',{n:n,w:name(q)},satzNr++))}
  function abladen(k,alles){if(fertig)return;var o0=S.karren[k.i].st.slice(-1)[0],n;if(!o0){sag(t('f.leer'));return}var q=Q.filter(function(q){return q.a===o0[0]&&(q.a==='s'||q.id===o0[1])})[0];var vor=Q.map(function(q){return rest(S,q.a,q.id)});n=ablade(S,k.i,alles?Infinity:null);Q.forEach(function(q,i){if(rest(S,q.a,q.id)!==vor[i])q.neu=true});if(q)flug(q,k,Math.min(alles?8:3,n),true);nach(t(alles?'abgeladen.alles':'abgeladen',{n:n}))}
  function nach(satz){K.forEach(function(k){var s=JSON.stringify(S.karren[k.i].st);if(s!==k.sig){k.sig=s;k.neu=true}});merkeSchreib(KEY,S);var n=0;S.karren.forEach(function(k,i){n+=genutzt(S,i)});var s=viertel(n,DP);if(s>letzteStufe&&s)satz=t('stufe.'+s);letzteStufe=s;sag(satz);stand();wach()}
  // Fliegende Stücke: Start am Haufen, Ziel obenauf (oder umgekehrt). Der Karren zeigt die neue Ladung, sobald das erste Stück landet
  function flug(q,k,n,um){if(ruhe||!U||!n)return;var B=q.a==='t'?null:q.a==='s'?['klinge','#bcc6c6']:bildVon('w',q.id,S);if(!B)return;var j=performance.now(),LL=ladung(S,k.i).L,e=LL[LL.length-1],ziel=[k.ge.mx+(e?e.x:0),(e?e.y:-BODENH)-6];
   for(var i=0;i<n&&FL.length<24;i++){var a=[q.x+(hs(i,1,satzNr)-.5)*30,q.y-22-hs(i,2,satzNr)*18],z=[k.x+ziel[0]+(hs(i,3,satzNr)-.5)*30,k.y+ziel[1]-4];FL.push({B:B,v:wahl(B,7,i),w:i%3,a:um?z:a,z:um?a:z,t0:j+i*46,k:um?null:k})}if(!um)k.wart=j+300}
  function wach(){if(!raf&&!fertig)raf=requestAnimationFrame(takt)}

  // ── Tafel ──
  var el={};
  function sag(s){el.satz.textContent=s||''}
  function kn(cls,titel,klein,zu,fn){var x=D.createElement('button');x.type='button';x.className='kn '+cls;x.innerHTML='<span>'+esc(titel)+(klein?'<small>'+esc(klein)+'</small>':'')+'</span>';if(zu)x.setAttribute('aria-disabled','true');x.onclick=function(){if(zu){sag(klein);return}fn()};el.wahl.appendChild(x);return x}
  function tafel(){taf.innerHTML='<div class="kopf"><b>'+esc(t('titel'))+'</b><span>'+esc((o.ziel||{}).name||'')+'</span></div>'+K.map(function(k){return'<div class="kar"><em>'+esc(t(K.length>1?'karren.nr':'karren',{nr:k.k.nr}))+'</em><u><i></i></u><strong></strong></div>'}).join('')+'<p class="wert"></p><p class="satz" role="status"></p><div class="wahl"></div>';
   el={kar:[].slice.call(taf.querySelectorAll('.kar')),wert:taf.querySelector('.wert'),satz:taf.querySelector('.satz'),wahl:taf.querySelector('.wahl')};zur.textContent='‹ '+t('zurueck')}
  function zieher(){var n=0,x=0;K.forEach(function(k){if(k.k.ochse)x++;else n+=gesunde(k.k).length});return x?(n?t('zieht.beide',{n:n}):t(x>1?'zieht.ochsen':'zieht.ochse',{n:x})):t(n===1?'zieht.einer':n?'zieht':'zieht.keiner',{n:n})}
  function stand(){K.forEach(function(k,i){var n=genutzt(S,i),p=S.karren[i].platz,e=el.kar[i];e.querySelector('i').style.transform='scaleX('+(p?n/p:0)+')';e.querySelector('strong').textContent=n+' / '+p;e.classList.toggle('voll',p>0&&n>=p);if(k.el){k.el.querySelector('span').textContent=n?n+' / '+p:t('karren.leer');k.el.setAttribute('aria-label',t('griff.karren',{nr:k.k.nr,n:n,p:p}));k.el.setAttribute('aria-disabled',n?'false':'true')}});
   Q.forEach(function(q){if(!q.el)return;var r=rest(S,q.a,q.id);q.el.innerHTML='<i></i><span>'+esc(name(q))+'<br><b>'+(r||esc(t('weg')))+'</b></span>';q.el.setAttribute('aria-label',t('griff.haufen',{w:name(q),n:r}));q.el.setAttribute('aria-disabled',r?'false':'true');q.el.dataset.rest=r});
   var ns=geladen(S,'s','');el.wert.innerHTML=esc(zieher())+' '+t('wert',{g:'\u0001'}).split('\u0001').map(esc).join('<b>'+wert(S)+'</b>')+(ns?' '+esc(t(ns===1?'wert.waffe':'wert.waffen',{n:ns})):'');knoepfe()}
  function knoepfe(){taf.classList.toggle('viele',ansicht==='stadt'&&(o.orte||[]).length>3);var alt=D.activeElement&&el.wahl.contains(D.activeElement);el.wahl.innerHTML='';var L0=leer(S),orte=(o.orte||[]).slice(0,4),tn=S.tiere.reduce(function(a,e){return a+geladen(S,'t',e.w)},0);
   if(ansicht==='leer'){kn('breit haupt',t('leer.ja'),t('leer.frage'),0,function(){schluss(ergebnis(S,'heim'))});kn('breit',t('weiterladen'),'',0,zurueck)}
   else if(ansicht==='tiere'){kn('breit haupt',t('tiere.ja'),t('tiere.frage'),0,function(){schluss(ergebnis(S,'heim'))});kn('breit',t('weiterladen'),'',0,zurueck)}
   else if(ansicht==='stadt'){orte.forEach(function(e){var g=e.grund?0:erloes(S,e),zu=e.grund||(g>0?'':t('stadt.nichts')),x=kn('breit stadt',e.name,zu||t(e.erloes?'stadt.heute':'stadt.weg',{t:dauer(e.t)}),!!zu,function(){schluss(ergebnis(S,e.k))});if(!zu)x.insertAdjacentHTML('beforeend','<strong>'+esc(t('gold',{g:g}))+'</strong>')});kn('breit',t('weiterladen'),'',0,zurueck)}
   else{var da=Q.some(function(q){return rest(S,q.a,q.id)>0}),voll=S.karren.every(function(k,i){return genutzt(S,i)>=k.platz});
    kn('breit'+(L0&&DP&&da?' haupt':''),t('best'),!DP?t('f.niemand'):!Q.length?t('f.nichts'):'',!DP||!Q.length,function(){beste(S);Q.forEach(function(q){q.neu=true;K.forEach(function(k){var n=S.karren[k.i].st.some(function(e){return e[0]===q.a&&(q.a==='s'||e[1]===q.id)});if(n)flug(q,k,4,false)})});nach(t('bestes'))});
    kn(L0?'':'haupt',t('heim'),L0?t('heim.leer'):t('heim.klein'),0,function(){if(L0){ansicht='leer';knoepfe()}else if(tn){ansicht='tiere';knoepfe()}else schluss(ergebnis(S,'heim'))});
    var zu=L0?t('stadt.leer'):!orte.length?t('stadt.keine'):orte.every(function(e){return e.grund})?orte[0].grund:!wert(S)?t('stadt.waffen'):'';kn('',t('stadt'),zu||t('stadt.klein',{n:orte.filter(function(e){return!e.grund}).length}),!!zu,function(){ansicht='stadt';knoepfe()})}
   if(alt){var e=el.wahl.querySelector('button');if(e)e.focus({preventScroll:true})}}

  // ── Hof ──
  function masse(){if(fertig)return;F.classList.toggle('quer',root.innerWidth>root.innerHeight&&root.innerHeight<560);var r=hof.getBoundingClientRect();W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));dpr=Math.min(2.5,root.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';
   var E=null,B=root.AT3BETRIEBPLATZ;if(P&&P===B&&B.beute&&B.karren){try{var BL=B.beute(b)||[],kp=B.karren(b);if(kp&&BL.length)E={P:Q.map(function(q,i){var e=BL.filter(function(x){return x.w===(q.a==='s'?'weapons':q.id)})[0];q.eigen=e&&!e.geruest&&boden&&boden.karte&&e.male||null;return e?[e.x,e.y]:[kp[0]+(i-Q.length/2)*98,kp[1]-150]}),K:K.map(function(){return kp})}}catch(e){console.warn('RZ6 Betrieb',e)}}
   var wild=K.some(function(k){return k.k.ochse});U=aufbau(Q.length,K.length,W,H-50,E,wild);var d=E?0:ruhig(U,hind.concat(gewaechs)),BW=E?P.groesse(b).W:boden&&boden.bild?boden.bild.width:1040,BH=E?P.groesse(b).H:boden&&boden.bild?boden.bild.height:720,hw=W/2/U.z,hh=H/2/U.z;
   U.cx=(U.x0+U.x1)/2+d;U.cy=(U.y0+U.y1)/2-22/U.z;U.cx=hw*2>=BW?BW/2:kl(U.cx,hw,BW-hw);U.cy=hh*2>=BH?BH/2:kl(U.cy,hh,BH-hh);var rs=Math.min(3.2,U.z*dpr);
   if(Math.abs(rs-res)>.001||!nn){res=rs;nn=Math.max(1,Math.round(res/1.5));STUECKE={};Q.forEach(function(q){if(q.c)q.c.width=0;q.c=null;q.neu=true});K.forEach(function(k){wegDamit(k);k.neu=true;k.leute.forEach(function(m){if(m.bild&&m.bild.s)m.bild=null})})}
   Q.forEach(function(q,i){q.x=U.P[i][0]+d;q.y=U.P[i][1];if(!q.el){q.el=D.createElement('button');q.el.type='button';q.el.className='griff';q.el.dataset.id=q.a+':'+q.id;hof.insertBefore(q.el,zur);griff(q.el,function(){laden(q)},function(){laden(q,true)})}
    var w=Math.max(80,Math.min(96*U.z,150)),x=kl((q.x-U.cx)*U.z+W/2-w/2,2,W-w-2),y1=kl((q.y-U.cy)*U.z+H/2+40,44,H-2),h=kl(62*U.z+40,48,y1);lege(q.el,x,y1-h,w,h)});
   K.forEach(function(k,i){k.x=U.K[i][0]+d;k.y=U.K[i][1];if(!k.el){k.el=D.createElement('button');k.el.type='button';k.el.className='griff karre';k.el.dataset.karre=k.k.nr;k.el.innerHTML='<i></i><span></span>';hof.insertBefore(k.el,zur);griff(k.el,function(){abladen(k)},function(){abladen(k,true)})}
    var x0=(k.x-k.ge.li-U.cx)*U.z+W/2,x1=(k.x+k.ge.re-U.cx)*U.z+W/2,y1=Math.min(H-1,(k.y-U.cy)*U.z+H/2+25),h=Math.max(48,96*U.z+25);lege(k.el,Math.max(1,x0),y1-h,Math.min(W-2,x1)-Math.max(1,x0),h)});
   wach()}
  function lege(e,x,y,w,h){e.style.cssText='left:'+Math.round(x)+'px;top:'+Math.round(y)+'px;width:'+Math.round(w)+'px;height:'+Math.round(h)+'px'}
  function takt(j){raf=0;if(fertig||!U)return;var t0=performance.now(),mehr=false,zeit=b&&b.zeit,s=U.z*dpr,ox,oy,arbeit=0;
   if(boden&&!boden.fertig){boden.schritt(4);if(boden.fertig){var pl=boden.plan&&boden.plan();gewaechs=(pl&&pl.hoch||[]).map(function(e){return{x:e.x*2,y:e.y*2,r:22,hoch:50}});masse()}mehr=true}
   // Je Bild entweder gut 2 ms neue Einzelstücke und Bauteile oder ein fertiges Gespann, ein fertiger Haufen; bis dahin steht das alte Bild
   var a=res/nn,bis=t0+2.2;function dran(e,fertig,mal){if(!e.neu)return;if(arbeit){mehr=true;return}var alt=NEU;if(!fertig()){arbeit=1;mehr=true;return}if(NEU>alt&&performance.now()-t0>1.2){arbeit=1;mehr=true;return}mal();e.neu=false;arbeit=1}
   K.forEach(function(k){if(k.wart&&t0<k.wart){mehr=true;return}k.wart=0;if(!k.werk){return}dran(k,function(){if(!bausatz(k,res,bis))return false;var A=ladung(S,k.i);return bereite(A.L.concat(A.vor),a,bis)},function(){gespannBild(k,S,res,nn,zeit)})});
   Q.forEach(function(q){var L;dran(q,function(){L=haufenTeile(q,S);return bereite(L,a,bis)},function(){haufenBild(q,S,a,zeit,L)})});
   // Ist alles gemalt, entstehen gleich die Stücke, die beim Laden gebraucht werden: Dann ruckt auch das erste Antippen nicht
   if(VORRAT.length)mehr=true;if(!arbeit&&VORRAT.length&&!Q.concat(K).some(function(e){return e.neu})){if(bereite(VORRAT[0].L||(VORRAT[0].L=VORRAT[0]()),a,bis))VORRAT.shift()}
   function X(x){return(x-U.cx)*s+cv.width/2}function Y(y){return(y-U.cy)*s+cv.height/2}
   ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#17110c';ctx.fillRect(0,0,cv.width,cv.height);ctx.imageSmoothingEnabled=false;if(boden&&boden.zeichne&&boden.fertig&&!boden.weg){var gm=P.groesse(b);ctx.save();ctx.translate(Math.round(X(0)),Math.round(Y(0)));ctx.scale(Math.round(gm.W*s)/gm.W,Math.round(gm.H*s)/gm.H);ctx.drawImage(boden.bild,0,0,gm.W,gm.H);boden.leer(ctx);ctx.restore()}
   else if(boden&&boden.bild&&boden.fertig)ctx.drawImage(boden.bild,Math.round(X(0)),Math.round(Y(0)),Math.round(boden.bild.width*s),Math.round(boden.bild.height*s));else{ctx.fillStyle='#4a3a24';ctx.fillRect(0,0,cv.width,cv.height)}
   var f=s/res;ctx.imageSmoothingEnabled=false;
   Q.slice().sort(function(a,c){return a.y-c.y}).forEach(function(q){if(q.c)ctx.drawImage(q.c,Math.round(X(q.x)-Math.round(HB/2*a)*f*nn),Math.round(Y(q.y)-Math.round((HH-12)*a)*f*nn),q.c.width*f*nn,q.c.height*f*nn)});
   K.forEach(function(k){if(!k.c)return;var d=0;if(k.stoss){var u=(t0-k.stoss)/260;if(u<1){d=Math.sin(u*9)*(1-u)*2*s;mehr=true}else k.stoss=0}var T=strick(k,X,Y,s);ctx.drawImage(k.c,Math.round(X(k.x)-k.ge.kx*s),Math.round(Y(k.y)-(KH-FUSS)*s+d),k.c.width*f,k.c.height*f);if(T)T()});
   if(zeichner&&boden&&boden.fertig){ctx.save();ctx.translate(X(0),Y(0));ctx.scale(s,s);var PU=[];Q.concat(K).forEach(function(q){[-34,0,34].forEach(function(d){PU.push({x:q.x+d,y:q.y})})});hind.forEach(function(h){zeichner(ctx,h,PU)});ctx.restore()}
   if(zeit==='nacht')K.forEach(function(k){var x=X(k.x+k.ge.mx+20),y=Y(k.y-50),r=130*s,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,170,70,.34)');g.addColorStop(1,'rgba(255,140,40,0)');ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()});
   FL=FL.filter(function(e){var u=(t0-e.t0)/330;if(u>=1){if(e.k&&!e.k.stoss)e.k.stoss=t0;return false}if(u<0)return true;var x=e.a[0]+(e.z[0]-e.a[0])*u,y=e.a[1]+(e.z[1]-e.a[1])*u-Math.sin(u*Math.PI)*46;var st=stueck(e.B,e.v,a),fn=f*nn;ctx.save();ctx.translate(Math.round(X(x)),Math.round(Y(y)));ctx.rotate((u-.5)*1.6*(e.w-1));ctx.drawImage(st.c,st.ox*fn,st.oy*fn,st.w*fn,st.h*fn);ctx.restore();return true});if(FL.length||K.some(function(k){return k.stoss}))mehr=true;
   var ms=performance.now()-t0;mess.bilder++;mess.ms+=ms;if(ms>mess.max)mess.max=ms;if(mess.alle.length<2000)mess.alle.push(ms);if(mehr)wach()}
  function strick(k,X,Y,s){var T=S.karren[k.i].st.filter(function(e){return e[0]==='t'});if(!T.length)return null;var n=0,na='';T.forEach(function(e){n+=e[2];var i=eintrag(S,'t',e[1]);na=T.length===1&&i?i.name:t('tiere')});var x1=X(k.x+k.ge.mx-ECKE),y1=Y(k.y-36),x0=0,y0=Y(k.y-20),mx=(x0+x1)/2;ctx.strokeStyle='#241610';ctx.lineWidth=3.4*s/1.6;ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(mx,Y(k.y-6),x0,y0);ctx.stroke();ctx.strokeStyle='#c0a468';ctx.lineWidth=1.8*s/1.6;ctx.stroke();
   var tx=n+' '+na;return function(){ctx.font=Math.round(17*dpr)+"px 'AT3 Text',monospace";var w=ctx.measureText(tx).width+12*dpr,h=22*dpr,x=Math.max(5*dpr,x1-w*.35),y=Y(k.y-46);ctx.fillStyle='#241610';ctx.fillRect(x-2*dpr,y-2*dpr,w+4*dpr,h+4*dpr);ctx.fillStyle='#c9a064';ctx.fillRect(x,y,w,h);ctx.fillStyle='#24140a';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText(tx,x+6*dpr,y+h/2)}}

  D.addEventListener('keydown',taste,true);
  L.zustand={S:S,Q:Q,K:K,mess:mess,masse:masse,bereit:false,ruhig:function(){return!raf},U:function(){return U},boden:function(){return boden}};var ZS=L.zustand;
  texte().then(function(){if(fertig)return;tafel();masse();root.addEventListener('resize',masse);if(root.ResizeObserver){RO=new ResizeObserver(function(){var r=hof.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H)masse()});RO.observe(hof)}stand();letzteStufe=viertel(S.karren.reduce(function(a,_,i){return a+genutzt(S,i)},0),DP);sag(leer(S)?t(Q.length?'anleitung':'f.nichts'):t('wieder'));F.focus({preventScroll:true});
   function warne(e){console.warn('RZ6',e)}
   var a=karrenwerk().catch(warne).then(function(){return K.some(function(k){return k.k.ochse})?ochsenwerk():null}).then(function(){if(fertig)return;var X=root.STIER;K.forEach(function(k){var w=k.k.ochse;if(!w)return;var s=X.BREEDS.some(function(e){return e.id===w.sorte})?w.sorte:'maremmana',g=X.Z.gespann([X.create(s,(w.seed>>>0)||hash(w.name||k.k.nr),'ox')],{seed:1});k.ox=g})}).catch(warne),
    c=figuren(K.reduce(function(l,k){return l.concat(k.leute.filter(function(m){return m.g}))},[])).catch(warne),
    d=bausteine(b).then(function(){if(fertig)return;P=platzwerk(b);if(!b)b=P.lesen(null,0,0,0);if(P===root.AT3FANGPLATZ&&b.g){b=Object.assign({},b);delete b.g}boden=P.maler(b);      // KF0: geladen wird auf dem kleinen Ausschnitt (1040 × 720), darauf sind Haufen und Karren gerechnet
     hind=P.hindernisse(b).filter(function(h){return h.type==='sprite'&&!h.haufen});zeichner=P.zeichner(b);masse();if(boden.ganz&&P!==root.AT3FANGPLATZ)return boden.ganz().then(function(){if(fertig)return;Q.forEach(function(q){q.neu=true});masse()})}).catch(warne);
   Promise.all([a,c]).then(function(){if(fertig)return;K.forEach(function(k){k.werk=k.neu=true;Q.forEach(function(q){if(q.a!=='t')VORRAT.push(function(){var A=ladung({stuecke:S.stuecke,karren:[{nr:S.karren[k.i].nr,platz:S.karren[k.i].platz,st:q.a==='s'?S.stuecke.map(function(s){return['s',s.id,1]}):[['w',q.id,Math.min(rest(S,q.a,q.id),S.karren[k.i].platz)]]}]},0);return A.L.concat(A.vor)})})});wach()});Promise.all([a,c,d]).then(function(){ZS.bereit=true})})})}

var L={AUS:AUS,Z:Z0,BILD:BILD,FORM:FORM,gesunde:gesunde,platzVon:platzVon,neu:neu,entwurf:entwurf,lade:lade,ablade:ablade,beste:beste,rest:rest,genutzt:genutzt,geladen:geladen,wert:wert,erloes:erloes,leer:leer,ergebnis:ergebnis,stufe:stufe,viertel:viertel,haufen:haufen,ladeplaetze:ladeplaetze,ladung:ladung,stueck:function(B,v,res){return stueck(B,v,res)},plan:plan,ware:ware,malHaufen:malHaufen,zeige:zeige,schliessen:function(){if(offen)offen.schluss(null)},zustand:null};
if(typeof module!=='undefined'&&module.exports)module.exports=L;else root.AT3RAUBLADEN=L;
})(typeof self!=='undefined'?self:globalThis);
