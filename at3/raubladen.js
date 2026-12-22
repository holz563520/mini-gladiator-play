// WAS DIE DATEI TUT: Aufladen nach dem Raub (RAUBZUG_FAHRPLAN.md RZ6, window.AT3RAUBLADEN): Haufen antippen = 10 laden, halten = alles, Karren antippen = wieder abladen, Fill with the best, Balken mit
// Platz und Wert. Der Karren füllt sich sichtbar in vier Lagen mit der echten Ware, die Haufen schrumpfen. Alles liegt unten, eine Hand genügt.
// AT3RAUBLADEN.zeige({platz, ziel, stuecke, karren, orte}) → Versprechen {l:[[Ware, Menge]], stuecke:[Kennung], tiere:[[Ware, Zahl]], nach:'heim'|Ort}, erfüllt sich genau einmal; null = zurück ohne
// Entscheidung (Knopf oben links, Escape oder schliessen()), dann wartet der Trupp weiter und der Karren steht beim nächsten Öffnen, wie er war (Entwurf im Browser, nichts im Spielstand).
//   platz    Beschreibung b des Kampfplatzes (fangplatz.js; ab RZ2 betriebplatz.js). Hat AT3BETRIEBPLATZ beute(b) → [{w, x, y, r, male(g, fuell)}] und karren(b) → [x, y], gelten dessen Haufen und Plätze.
//   ziel     aus betriebe.js: {schl, name, waren:[{w, name, voll, jetzt, preis}], tiere:[genauso]}. Es zählt nur jetzt.
//   stuecke  Waffen der Besiegten (beute.js aus()): jedes Stück 1 Platz, zurück kommen die Kennungen.
//   karren   1–2 Karren [{nr, zieher:[{id, name, hp, tot, g}], ochse:{name, last, sorte, seed}, platz}]. platz (vom Weltkern) geht vor, sonst rechnet platzVon: Gesunde × 15, höchstens 4, oder der Ochse.
//   orte     bis 3 Städte [{k, name, t (Ticks), preise:{Ware: Gold je Einheit}, grund (Satz, warum gesperrt)}] (RZ7); fehlt ein Preis, gilt der Grundpreis.
//   freiwillig: kennung (unterscheidet Raubzüge am selben Betrieb für den Entwurf), hof (Element, sonst body).
// Tiere: je 10 Platz, nur zum Verkauf; nach Hause kommen sie nie mit. Sie stehen im Pferch und werden nicht gemalt (Regel 22), am Karren sieht man den Strick mit Schild.
// Wiederverwendet: Boden aus fangplatz.js (TF1), Karren und Joch aus stier-zug.js, Zieher als 1.0-Figuren (MG im Fenster oder KK.ludusbild aus dem Kampfkern), Preise und Vorrat vom Aufrufer.
// Kosten: gezeichnet wird nur, wenn sich etwas bewegt; Haufen, Karren und Leute sind eigene Bilder, neu gemalt nur bei Änderung. Zahlen sind Vorschläge (Regel 11).
// Notausschalter ?rz6=0 oder ?rz=0: kein Fenster, der Karren fährt mit dem Besten heim.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]rz6?=0(?![0-9])/.test(root.location.search||'')),D=root.document,TAU=Math.PI*2;
var Z0={jeKopf:15,kopf:4,tier:10,schritt:10,gesund:50,halten:420};      // halten in ms; gesund = ab so viel hp zieht einer
var TEILE=15,LAGEN=[5,4,4,3];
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
function ergebnis(S,nach){function L(a,E){return E.map(function(e){return[e.w,geladen(S,a,e.w)]}).filter(function(e){return e[1]>0})}
 return{l:L('w',S.waren),stuecke:S.stuecke.filter(function(s){return geladen(S,'s',s.id)}).map(function(s){return s.id}),tiere:nach==='heim'?[]:L('t',S.tiere),nach:nach}}
function stufe(m,platz){return platz>0?Math.min(4,Math.ceil(m/platz*4)):0}
function viertel(m,platz){return platz>0?Math.floor(m/platz*4+1e-9):0}            // ganze Viertel, für die Sprüche
function haufen(r,voll){return r<=0?0:kl(Math.ceil(TEILE*r/Math.max(1,voll)),1,TEILE)}

// ══════ Bilder der Ware ══════
// Ware → [Form, Farbe, zweite Farbe …]
var BILD={'iron-ore':['brocken','#7c4a34','#c08a5c'],'copper-ore':['brocken','#4f8069','#c47a48'],'tin-ore':['brocken','#7f8280','#d4dad6'],'silver-ore':['brocken','#6f7580','#eef4f8'],sulphur:['brocken','#cdb52c','#f2e678'],'volcanic-ash':['sack','#6d6a68'],'gold-dust':['sack','#e0ac2c'],
 fieldstone:['brocken','#8d8878','#b4ae9c'],rubble:['brocken','#8a7d68','#a89a80'],limestone:['block','#cdc4a8'],chalk:['brocken','#e4e1d4','#ffffff'],ochre:['sack','#c07c2c'],marble:['block','#dcd9d2','#9aa0a8'],logs:['stamm','#6e4a2a'],bark:['buendel','#7c5634'],resin:['krug','#d08a24'],
 charcoal:['brocken','#38332f','#6a625c'],'wood-ash':['sack','#a09c94'],fish:['kiste','#8fa2a8'],mackerel:['kiste','#5f86a0'],reed:['buendel','#aaa050'],peat:['ziegel','#5a4028'],salt:['sack','#f0ece0'],natron:['sack','#d8d4b8'],meat:['fleisch','#a8503c'],hides:['ballen','#a06c40'],furs:['ballen','#6a4a30',1],
 'goat-hide':['ballen','#b8a07a',1],wheat:['garbe','#d8ac4c'],barley:['garbe','#c8a85c'],oats:['garbe','#ccbc80'],wool:['wolle','#e6dfcc'],milk:['krug','#f4f0e4'],'goat-milk':['krug','#e8e2cc'],olives:['korb','#66702e','#3e3a2a','#7e8a40'],grapes:['korb','#64386a','#7a4c80','#4c2c54'],fruit:['korb','#c04030','#8a5a7a','#d09a30']};
var O=[36,22,14],TON={};
function rgb(h){return TON[h]||(TON[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)])}
function leinwand(w,h){if(!D)return new OffscreenCanvas(Math.max(1,w),Math.max(1,h));var c=D.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c}
// Form aus einer Funktion f(x, y) → [Farbe, Helligkeit] in halben Einheiten, gerechnet in der Auflösung des Schirms, mit dunklem Umriss
function form(w,h,f,q){var b=Math.max(1,Math.round(q)),cw=Math.ceil(w*q)+2*b,ch=Math.ceil(h*q)+2*b,c=leinwand(cw,ch),g=c.getContext('2d'),I=g.createImageData(cw,ch),d=I.data,voll=new Uint8Array(cw*ch),x,y,i,e,r,u,v,rand;
 for(y=b;y<ch-b;y++)for(x=b;x<cw-b;x++){e=f((x-b+.5)/q,(y-b+.5)/q);if(!e)continue;i=y*cw+x;voll[i]=1;r=rgb(e[0]);d[i*4]=Math.min(255,r[0]*e[1]);d[i*4+1]=Math.min(255,r[1]*e[1]);d[i*4+2]=Math.min(255,r[2]*e[1]);d[i*4+3]=255}
 for(y=0;y<ch;y++)for(x=0;x<cw;x++){i=y*cw+x;if(voll[i])continue;rand=false;for(v=-b;v<=b&&!rand;v++)for(u=-b;u<=b;u++)if(Math.abs(u)+Math.abs(v)<=b&&x+u>=0&&x+u<cw&&y+v>=0&&y+v<ch&&voll[(y+v)*cw+x+u]){rand=true;break}if(rand){d[i*4]=O[0];d[i*4+1]=O[1];d[i*4+2]=O[2];d[i*4+3]=255}}
 g.putImageData(I,0,0);return{c:c,w:w,h:h,b:b}}
function korn(x,y,s,a){return 1+(hs(Math.floor(x),Math.floor(y),s)-.5)*a}
var FORM={
 brocken:[32,26,function(F,s){return function(x,y){var dx=(x-16)/16,dy=(y-13.5)/13,a=Math.atan2(dy,dx)+Math.PI,n=8,k=a/TAU*n,i=Math.floor(k),t=k-i,r=.8+.2*(hs(i%n,1,s)*(1-t)+hs((i+1)%n,1,s)*t);if(y>24.5||dx*dx+dy*dy>r*r)return null;
   var nx=dx-.25*(hs(3,0,s)-.5),ny=dy+.2,f=ny<-.1&&Math.abs(nx)<.55-ny*.1?1.34:nx<-.12?1.12:nx>.42?.62:.84;if(hs(Math.floor(x/2.4),Math.floor(y/2),s)>.87)return[F[1]||F[0],1.05];return[F[0],f*korn(x,y,s,.14)]}}],
 block:[34,26,function(F,s){return function(x,y){var o=7,v=s%2?1:0;if(y<o){var u=x-(o-y)*1.1;if(u<0||u>25)return null;return[F[0],1.16*korn(x/3,y,s,.05)]}if(x<=25.5&&y<26){if(F[1]&&Math.abs((x+v*6)*.6+Math.sin(y*.5+s)*2-y+4)<.9)return[F[1],.95];return[F[0],(y>24||x<1?.8:.95)*korn(x/2,y/2,s,.08)]}var r=x-25.5;return r<8&&y>o-r*.95&&y<26-r*.95&&y>0?[F[0],.66]:null}}],
 ziegel:[32,20,function(F,s){return function(x,y){var u=y<10,l=u?2+s%3:0,r=u?28+s%3:32;if(x<l||x>r)return null;var e=y%10;return[F[0],(e<2.5?1.4:e>9?.45:.95)*korn(x/2,y,s,.4)]}}],
 sack:[30,33,function(F,s){return function(x,y){var dx=x-15,m=9.5;if(y<m){var q=(dx*dx)/110+((y-7)*(y-7))/(y<7?36:9);if(q>1)return null;return[F[0],(q>.82?.72:1.18-.02*dx)*korn(x,y,s,.26)]}var v=(y-m)/(33-m),w=11.5+3.6*Math.sin(v*2.7+.1)-(v>.93?1.5:0);if(Math.abs(dx)>w)return null;
   if(y<m+2.6)return['#8a7044',dx<-3?1.25:.95];var f=1.18-.36*(dx+w)/(2*w)+.1*Math.sin(dx*.7+v*3+s);return[(s%3===1&&Math.abs(dx+3)<3.4&&Math.abs(y-23)<3.4)?'#8f7440':'#b99c62',f*(((x+y)|0)%3?1:.93)]}}],
 garbe:[30,40,function(F,s){return function(x,y){var dx=x-15,v=y/40,t=.6,w=v<t?7+6.4*Math.pow((t-v)/t,.7):7+5*Math.pow((v-t)/(1-t),.9),z=hs(Math.floor(x*.9),0,s)*3.4+dx*dx*.05;if(y<z||y>40-z*.5||Math.abs(dx)>w)return null;if(Math.abs(v-t)<.055)return['#7c5a2c',dx<0?1.25:.9];var hal=hs(Math.floor(dx/w*8+20),v<t?1:2,s);
   return[F[0],v<.34?(1.02+.42*(((x*.9|0)+(y/2.4|0))%2))*(dx<0?1.05:.86):(.72+.5*hal)*(dx<2?1.03:.8)]}}],
 stamm:[42,17,function(F,s){return function(x,y){var ex=34.5,dy=(y-8.5)/8.2,e=(x-ex)/6.4;if(Math.abs(dy)>1)return null;var q=e*e+dy*dy;if(q<=1){var r=Math.sqrt(q);return r>.84?[F[0],.8]:['#c89a5c',(Math.floor(r*7+s%2)%2?.86:1.1)]}var l=5*(1-Math.sqrt(1-dy*dy))+hs(Math.floor(y/3),0,s)*2;if(x>ex||x<l)return null;
   return[F[0],(1.42-.42*(dy+1))*(hs(Math.floor(x/5+Math.floor(y/2)*.7),Math.floor(y/2),s)>.72?.68:1)]}}],
 buendel:[42,18,function(F,s){return function(x,y){var dy=(y-9)/8.6,z=hs(0,Math.floor(y/1.6),s)*5,z2=hs(1,Math.floor(y/1.6),s)*5;if(Math.abs(dy)>1||x<z||x>42-z2)return null;if(Math.abs(x-12)<1.5||Math.abs(x-30)<1.5)return['#4e3a20',1.35-.4*dy];return[F[0],(1.22-.3*(dy+1)*.9)*(.78+.5*hs(Math.floor(x/11),Math.floor(y/1.6),s))]}}],
 krug:[22,34,function(F,s){return function(x,y){var dx=x-11;if(y<4)return Math.abs(dx)<4.6?[F[0],dx<0?1.05:.86]:null;var v=(y-4)/30,w=v<.14?3.2:3+7.4*Math.pow(Math.sin(kl((v-.1)*3.1,0,Math.PI)),.7)+(v>.85?1.4:0);if(v<.3&&v>.03&&Math.abs(Math.abs(dx)-6.3)<1.1)return['#93502c',.95];if(Math.abs(dx)>w)return null;if(Math.abs(v-.42)<.025)return['#ecd8ac',.9];
   if(v>.1&&v<.5&&Math.abs(dx+1+s%2*3)<.9)return[F[0],.95];return['#b4683a',1.24-.62*(dx+w)/(2*w)]}}],
 korb:[32,30,function(F,s){var B=[];for(var i=0;i<13;i++)B.push([4+(i%5)*6+(i/5|0)*2.4+hs(i,3,s)*2,14-(i/5|0)*4.4,F[Math.floor(hs(i,5,s)*F.length)]]);return function(x,y){if(y>14){var v=(y-14)/16,w=14.8-2.6*v;if(Math.abs(x-16)>w)return null;if(y<16.6)return['#cfa35a',x<14?1.12:.9];
   return[((x/3|0)+(y/2.6|0))%2?'#b4884a':'#87602e',1.15-.42*(x-2)/28]}for(var k=B.length-1;k>=0;k--){var b=B[k],dx=x-b[0],dy=y-b[1],q=dx*dx+dy*dy;if(q<13)return[b[2],dx+dy<-2.4?1.6:q>8.5?.68:1.02]}return null}}],
 ballen:[36,22,function(F,s){return function(x,y){var L=3,i=Math.min(L-1,Math.floor(y/7.2)),e=y-i*7.2,z=F[1]?hs(Math.floor(x),i,s)*2.4:hs(Math.floor(x/5),i,s)*1.4,l=1+hs(9,i,s)*4,r=35-hs(8,i,s)*4;if(i===0&&y<z||x<l+(e<1.5||e>6?1.4:0)||x>r)return null;var ku=x<l+4?.75:1;return[F[0],[1.14,.86,1.02][(i+s)%3]*ku*(e<2?1.22:e>5.8?.58:1)*(F[1]?korn(x,y/2,s,.42):korn(x/3,y/2,s,.1))]}}],
 wolle:[34,27,function(F,s){return function(x,y){var dx=(x-17)/16.4,dy=(y-14)/13,a=Math.atan2(dy,dx),r=.89+.09*Math.abs(Math.sin(a*4.5+s));if(dx*dx+dy*dy>r*r)return null;var u=Math.sin(x*.85+Math.sin(y*.7+s)*1.6)*Math.cos(y*.9+s);if(Math.abs(y-15+dx*2)<1)return['#8a6a3c',1];return[F[0],1.1-.24*(dx*.5+dy)+(u>.45?-.16:u<-.6?.08:0)]}}],
 kiste:[36,27,function(F,s){return function(x,y){if(y>12){if(x<1||x>35)return null;var e=(y-12)%5;if(x<4||x>32)return['#6a4626',x<2.4||x>32&&x<33.4?1.3:1];return['#a07444',(e<1?.55:1.16-.012*x)*korn(x/6,y/5,s,.2)]}for(var i=0;i<4;i++){var cx=6+i*8+hs(i,1,s)*2,cy=9.5-hs(i,2,s)*3,dx=(x-cx-(12-y)*.25*(i%2?1:-1))/3.7,dy=(y-cy)/8.4;
   if(y<4.2&&Math.abs(x-cx-(i%2?2.4:-2.4))<(4.4-y)*1.05+.4)return[F[0],.8];if(dx*dx+dy*dy<1)return[F[0],dx<-.25?1.34:dx>.45?.66:((x|0)+(y|0))%3?1:.86]}return null}}],
 fleisch:[34,22,function(F,s){return function(x,y){var dx=(x-13)/12.6,dy=(y-11)/10.4,q=dx*dx+dy*dy;if(q<1){if(q>.76)return['#e2c4a0',dy<0?1.1:.82];return Math.abs(dx+.2)<.18&&Math.abs(dy)<.2?['#efe4cc',1]:[F[0],(1.12-.24*dy)*(Math.sin(x*.7+y*.5+s)>.8?1.35:1)]}if(x>23&&x<31&&Math.abs(y-11)<2.1)return['#efe4cc',y<11?1.05:.86];var k=Math.min(Math.hypot(x-31,y-8.8),Math.hypot(x-31,y-13));return k<2.9?['#efe4cc',y<11?1.08:.86]:null}}],
 klinge:[15,46,function(F,s){return function(x,y){var dx=x-7.5;if(y<31){var w=Math.min(3.4,1+y*.55);return Math.abs(dx)<w?['#bcc6c6',Math.abs(dx)<.7?.74:dx<0?1.26:.95]:null}if(y<34)return Math.abs(dx)<7?['#b88f3c',dx<0?1.2:.85]:null;if(y<42)return Math.abs(dx)<2?['#6a4024',(y|0)%2?1.2:.8]:null;return Math.hypot(dx,y-43)<3?['#b88f3c',1]:null}}],
 speer:[12,58,function(){return function(x,y){var dx=x-6;if(y<15){var w=y<9?y*.5:(15-y)*.75;return Math.abs(dx)<w+.6?['#bcc6c6',dx<0?1.25:.85]:null}return Math.abs(dx)<1.4?['#8c6238',dx<0?1.2:.85]:null}}],
 axt:[24,46,function(){return function(x,y){if(Math.abs(x-9)<1.6)return['#8c6238',x<9?1.2:.82];var q=(y-10)/(4+(x-9)*.5);return x>9&&x<22-Math.abs(y-10)*.12&&Math.abs(q)<1?['#aab4b4',x>18?1.35:.9]:null}}],
 rund:[31,31,function(F,s){return function(x,y){var r=Math.hypot(x-15.5,y-15.5);if(r>15)return null;if(r<4)return['#c8a044',x+y<30?1.3:.9];if(r>12.8)return['#8c8478',x+y<30?1.25:.8];return[(Math.floor((Math.atan2(y-15.5,x-15.5)+Math.PI)/TAU*8)+s)%2?'#9c3426':'#d6bd88',1.12-.011*(x+y-31)]}}],
 scutum:[25,38,function(F,s){return function(x,y){if(y<1.4+Math.abs(x-12.5)*.1||y>37-Math.abs(x-12.5)*.1)return null;var f=1.24-.026*x;if(x<1.8||x>23.2||y<3.4||y>35)return['#c8a044',f];if(Math.hypot(x-12.5,y-19)<3.6)return['#d4b05a',x<12?1.2:.9];return[Math.abs(x-12.5)<1||Math.abs(y-19)<1?'#c8a044':'#96281e',f]}}],
 helm:[26,25,function(){return function(x,y){var dx=(x-13)/11.6,dy=(y-13.5)/12.5;if(y>13.5)return(y<16.5&&Math.abs(dx)<1.08)?['#7e8a8c',.72]:Math.abs(dx)>.5&&Math.abs(dx)<.95&&y<24?['#96a2a4',dx<0?1.1:.7]:null;if(Math.abs(x-13)<2.2&&y>1)return['#b03024',x<13?1.25:.9];return dx*dx+dy*dy<1?['#a2aeb0',1.3-.5*(dx+1)/2-.2*dy]:null}}]
};
var STUECKE={},stueckZahl=0;
function stueck(B,v,res){var k=B.join()+'|'+v+'|'+res.toFixed(2);if(!STUECKE[k]){var F=FORM[B[0]]||FORM.sack;STUECKE[k]=form(F[0],F[1],F[2](B.slice(1),v*37+hash(B[0]+B[1])%1000),res/2);stueckZahl++}return STUECKE[k]}
function bildVon(a,id,S){if(a==='w')return Object.prototype.hasOwnProperty.call(BILD,id)?BILD[id]:['sack','#b0a078'];var s=S.stuecke.filter(function(e){return e.id===id})[0]||{},d=s.def;
 if(s.kind==='shield')return[d==='scutum'||d==='tower'?'scutum':'rund','#96281e'];if(s.kind==='armor')return['helm','#a2aeb0'];return[/axe/i.test(d)?'axt':/spear|trident|halberd|javelin/.test(d)?'speer':'klinge','#bcc6c6']}
// Fuß in der Mitte unten bei x, y (Bildpunkte)
function setz(g,s,x,y,dreh){if(dreh){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(dreh);g.drawImage(s.c,-Math.round(s.c.width/2),s.b-s.c.height);g.restore();return}g.drawImage(s.c,Math.round(x-s.c.width/2),Math.round(y-s.c.height+s.b))}
function toenen(c,zeit){if(zeit!=='nacht'&&zeit!=='abend')return;var g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=zeit==='nacht'?'rgba(14,22,52,.42)':'rgba(120,44,20,.16)';g.fillRect(0,0,c.width,c.height);g.restore()}
var HB=112,HH=88;                                                             // Bild eines Haufens in Einheiten, Fuß bei (HB/2, HH-12)
function haufenBild(q,S,res,zeit){var c=q.c||(q.c=leinwand(Math.ceil(HB*res),Math.ceil(HH*res))),g=c.getContext('2d'),mx=HB/2*res,fy=(HH-12)*res,r=q.a==='s'?S.stuecke.filter(function(s){return!geladen(S,'s',s.id)}):null,R0=rest(S,q.a,q.id),n=haufen(R0,q.voll),i,z,s,B;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
 if(q.eigen){g.save();g.translate(mx,fy);g.scale(res,res);q.eigen(g,R0<=0?0:R0*2<=q.voll?1:2);g.restore();toenen(c,zeit);return}
 g.fillStyle='rgba(20,12,4,.28)';g.beginPath();g.ellipse(mx,fy-1*res,(n||q.a==='t'?40:26)*res,8*res,0,0,TAU);g.fill();
 if(q.a==='t'){pferch(g,mx,fy,res,R0,q);toenen(c,zeit);return}
 if(q.a==='s'){n=Math.min(9,R0);for(i=n-1;i>=0;i--){s=stueck(bildVon('s',r[i].id,S),i%3,res);z=i%2?-1:1;setz(g,s,mx+((i%5)-2)*14*res+(i>4?7*res:0),fy-(i>4?9:0)*res,z*(.1+.09*(i%3)))}
  if(!n)kruemel(g,mx,fy,res,'#6a4024',q);return toenen(c,zeit)}
 ware(g,mx,fy,res,bildVon('w',q.id,S),n,q);toenen(c,zeit)}
// Haufen einer Ware aus n von TEILE Stücken, Fuß bei mx, fy. Auch für die Kampfbilder der Betriebe (betriebzeichner.js im Hintergrundkern)
function ware(g,mx,fy,res,B,n,q){var i,z,F=FORM[B[0]],bw=F[0]/2,bh=F[1]/2,dx=Math.min(17,bw*.9),dy=Math.min(11.5,bh*(B[0]==='garbe'||B[0]==='krug'?.5:.66)),L=[],k=0;
 kruemel(g,mx,fy,res,B[1],q);
 for(z=0;z<5;z++)for(i=0;i<5-z;i++)if(k++<n)L.push([mx+((i-(4-z)/2)*dx+(hs(i,z,q.s)-.5)*3)*res,fy-(z*dy+(hs(i,z,q.s+1)-.5)*2.4-1)*res,(i*2+z+q.s)%3]);
 for(i=L.length-1;i>=0;i--)setz(g,stueck(B,L[i][2],res),L[i][0],L[i][1])}
// w = Ware, f = Füllstand 0 bis 2, tier: Pferch. Ohne eigenen Schatten
function malHaufen(g,w,f,tier,res){var q={s:hash((tier?'t':'w')+w)%997};if(tier)pferch(g,0,0,res,f,q);else ware(g,0,0,res,bildVon('w',w),[0,7,TEILE][f],q)}
function kruemel(g,x,y,res,f,q){for(var i=0;i<12;i++){g.fillStyle=i%3?f:'#3a2a18';var w=(1+hs(i,1,q.s)*2)*res;g.fillRect(Math.round(x+(hs(i,2,q.s)-.5)*88*res),Math.round(y+(hs(i,3,q.s)-.6)*11*res),Math.ceil(w),Math.ceil(w*.6))}}
// Pferch für lebende Tiere: Flechtzaun, Stroh, Trog. Die Tiere selbst werden nicht gemalt (Regel 22)
function pferch(g,x,y,res,n,q){function R(a,b,w,h,f){g.fillStyle=f;g.fillRect(Math.round(x+a*res),Math.round(y+b*res),Math.max(1,Math.round(w*res)),Math.max(1,Math.round(h*res)))}var i,j,h;
 for(i=0;i<9;i++)R(-40+i*9.6,-33+hs(i,1,q.s)*2,3.4,18,'#5a3c20');for(j=0;j<2;j++)R(-41,-29+j*7,84,3,'#7c5630');R(-38,-18,76,14,'#8a6c38');for(i=0;i<46;i++)R(-37+hs(i,4,q.s)*72,-18+hs(i,5,q.s)*13,3+hs(i,6,q.s)*4,.9,i%3?'#c9a650':'#e0c474');
 R(8,-19,25,9,'#241610');R(9,-18,23,7,'#7a5632');R(11,-17,19,3,'#3c2614');
 for(i=0;i<9;i++){h=20+hs(i,2,q.s)*3;R(-42+i*10,-h+2,4.6,h,'#241610');R(-41.4+i*10,-h+2.6,3.4,h-1.2,i%2?'#8c6238':'#7a5430');R(-41.4+i*10,-h+2.6,1.1,h-1.2,'#b08450')}
 if(n)for(j=0;j<3;j++)for(i=0;i<8;i++){R(-38+i*10,-15+j*5,7.4,3.4,'#241610');R(-38+i*10,-14.6+j*5,7.4,2.4,(i+j)%2?'#a57a44':'#8c6236')}else for(i=0;i<5;i++)for(j=0;j<3;j++){R(-38+i*10,-14.6+j*5,7.4,2.4,(i+j)%2?'#a57a44':'#8c6236')}}

// ══════ Karren mit Ladung und Ziehern ══════
var KB=300,KH=156,KX=190;                                                       // Bild eines Gespanns: Fußpunkt bei (KX, KH-20), das ist die Vorderkante des Kastens, mit Ochse der Ochse selbst
function ladeplaetze(S,i){var L=[],st=S.karren[i].st,n=genutzt(S,i),p=S.karren[i].platz,z=st.reduce(function(a,e){return a+(e[0]==='t'?0:e[2])},0);if(!n||!p||!z)return L;
 var m=Math.max(1,Math.round(16*z/p)),k=0,sum=0;if(stufe(n,p)<4)m=Math.min(m,[5,9,13][stufe(n,p)-1]);
 for(var j=0;j<m;j++){var ziel=(j+.5)*z/m,e=null;sum=0;for(k=0;k<st.length;k++){if(st[k][0]==='t')continue;sum+=st[k][2];if(sum>=ziel){e=st[k];break}}if(e)L.push([e[0],e[1]])}return L}
function platzAuf(j){var z=0;while(j>=LAGEN[z]){j-=LAGEN[z];z++}return[-(LAGEN[0]*15.4)/2-3+(j-(LAGEN[z]-1)/2)*15.4,-37-z*10.4]}       // zur Vorderkante des Kastens, y = Fuß des Stücks
function gespannBild(k,S,res,zeit){var c=k.c||(k.c=leinwand(Math.ceil(KB*res),Math.ceil(KH*res))),g=c.getContext('2d'),X=root.STIER,Z=X&&X.Z,px=Math.round(KX*res),py=Math.round((KH-20)*res),L=ladeplaetze(S,k.i),I,v,x0=0;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;if(!Z||!Z.drawCart){notkarren(g,px,py,res)}
 else{v=Z.view(px,py,res,.09,.27);var a=k.ox&&k.ox.acts[0],bD=0;x0=a?k.vorn:0;
  if(a){bD=Z.depth(v,X.rig(a,0).cx*a.sz,0);I=Z.drawCart(g,v,x0,{shaftEnd:Z.shaftEnd(a,0),bullD:bD,rot:0});I.push({d:bD,f:function(){X.draw(g,a,px,py,res,1,{time:0,dk:v.dk})}});Z.drawYoke(g,a,v,0,{items:true}).forEach(function(it){it.d=bD+1+it.d*1e-3;I.push(it)})}
  else I=Z.drawCart(g,v,x0,{shaftEnd:function(z){return[52,k.leute.length?-40:-3,z*17]},bullD:k.leute.length?0:null,rot:0});
  I.push({d:-1e4,f:function(){g.fillStyle='rgba(20,12,4,.3)';g.beginPath();var p=Z.P(v,x0-Z.CART.len/2,0,0);g.ellipse(p[0],p[1]+2*res,res*52,res*12,0,0,TAU);g.fill()}});
  L.forEach(function(e,j){var p=platzAuf(j);I.push({d:-2-p[1]*-.01+j*-.001,f:function(){var B=bildVon(e[0],e[1],S),q=Z.P(v,x0+p[0],p[1],0),auf=/klinge|speer|axt/.test(B[0]);setz(g,stueck(B,j%3,res),q[0],q[1]+(auf?6*res:0),auf?(j%2?.5:-.45):0)}})});
  // Leute an der Deichsel: der hintere Mann vor (hinter) dem Kasten gezeichnet, der vordere darüber
  k.leute.forEach(function(m,j){var hin=j%2===0;I.push({d:hin?-30+j*.1:60+j*.1,f:function(){mann(g,m,px+(34+(j>>1)*27+(hin?9:0))*res,py+(hin?-9:9)*res,res)}})});Z.paint(I)}
 toenen(c,zeit);k.x0=x0}
function notkarren(g,x,y,res){g.fillStyle='#6e4723';g.fillRect(x-80*res,y-48*res,80*res,20*res);g.fillStyle='#3a230f';g.beginPath();g.arc(x-40*res,y-22*res,22*res,0,TAU);g.fill()}
function mann(g,m,x,y,res){var M=root.MG;g.fillStyle='rgba(20,12,4,.3)';g.beginPath();g.ellipse(x,y,13*res,4*res,0,0,TAU);g.fill();
 if(m.bild){var b=m.bild,s=res/.6;g.save();g.imageSmoothingEnabled=false;g.drawImage(b.bild,8*b.cw,0,b.cw,b.ch,x-b.ax*s,y-b.ay*s,b.cw*s,b.ch*s);g.restore();return}
 if(!M||!M.renderLudusActors||!m.g)return;g.save();g.imageSmoothingEnabled=true;g.translate(x,y);g.scale(res/.6,res/.6);try{M.renderLudusActors(g,[{g:m.g,x:0,y:0,a:0,state:'idle',phase:m.id*2.4,energy:100,ammo:0,moveSpeed:0,team:0,bloodMarks:{}}])}catch(e){if(!mann.laut){mann.laut=1;console.warn('RZ6 Zieher',e)}}g.restore()}

// ══════ Laden der Bausteine ══════
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',basis=SKRIPT.replace(/[^/]*$/,''),V='8d39930c',geholt={},TX=null;
function hol(f){return geholt[f]||(geholt[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=basis+f+'?v='+V;s.onload=ja;s.onerror=function(){delete geholt[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function wenn(da,f){return da()?Promise.resolve():hol(f)}
var NOT={'best':'Fill with the best','heim':'Haul it home','stadt':'Sell it in …','zurueck':'Back','titel':'LOAD THE CART'};
function texte(){return TX?Promise.resolve():root.fetch(basis+'sprache/raubladen-en.json?v='+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){console.warn('RZ6 texts',e)})}
function t(k,w,nr){var s=TX&&TX[k]!=null?TX[k]:NOT[k]||'';if(Array.isArray(s))s=s[(nr|0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
// RZ2: trägt die Beschreibung einen Betrieb, kommt alles aus betriebplatz.js (große Karte), sonst wie bisher der kleine Ausschnitt aus fangplatz.js
function platzwerk(b){var B=root.AT3BETRIEBPLATZ;return B&&B.maler&&b&&B.gilt(b)?B:root.AT3FANGPLATZ}
function bausteine(b){return wenn(function(){return root.AT3FANGPLATZ},'fangplatz.js').then(function(){if(b&&b.betrieb)return wenn(function(){return root.AT3BETRIEBPLATZ},'betriebplatz.js').catch(function(e){console.warn('RZ6',e)})}).then(function(){var P=platzwerk(b);return P.lade&&P.lade(P===root.AT3BETRIEBPLATZ?b:undefined)})}
function karrenwerk(){return wenn(function(){return root.STIER&&root.STIER.draw},'../stier.js').then(function(){return wenn(function(){return Object.keys(root.STIER.HEADS||{}).length},'../stier-koepfe.js')}).then(function(){return wenn(function(){return root.STIER.Z&&root.STIER.Z.drawCart},'../stier-zug.js')})}
// Zieher als Originalfiguren: im Kampffenster zeichnet MG selbst, sonst der Kampfkern des Spiels (KK.ludusbild)
function figuren(L){if(root.MG&&root.MG.renderLudusActors||!L.length)return Promise.resolve();var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss),p=A?A().then(function(k){return[k,'']}):root.AT3Kampf?Promise.resolve([root.AT3Kampf,basis]):null;if(!p)return Promise.resolve();
 function frage(k,b,gs){var K=k.starteKern(b,V);return K.bereit.then(function(){return new Promise(function(ok,no){var nr=++k.nr;k.warte[nr]={ok:ok,nein:no};K.w.postMessage({art:'ludusbild',nr:nr,wunsch:{gs:gs}})})})}
 return p.then(function(a){var j=Promise.resolve();for(var i=0;i<L.length;i+=4)(function(T){j=j.then(function(){return frage(a[0],a[1],T.map(function(m){return{id:m.id,g:m.g}}))}).then(function(r){r.bilder.forEach(function(b,n){if(b)T[n].bild=b})})})(L.slice(i,i+4));return j})}

// ══════ Aufbau des Hofs: Haufen in Reihen, Karren am unteren Rand ══════
// z = CSS-Punkte je Einheit. Gesucht wird das größte z, bei dem alles samt Schildern in w × h passt
function aufbau(n,nk,w,h,eigen,wild){var A=suche(false),B=nk>1&&!eigen?suche(true):A;return B.z>A.z?B:A;
 function suche(neben){for(var z=1.9,U;z>.3;z-=.04){U=plan(z,neben);if((U.x1-U.x0)*z<=w-8&&(U.y1-U.y0)*z<=h-6)break}return U}
 function plan(z,neben){var sch=40/z,kap=26/z,li=wild?158:88,re=86,P=[],K=[],i,reihen=Math.ceil(n/3),ky=640-kap,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  if(eigen){P=eigen.P;K=eigen.K.map(function(k,i){return[k[0],k[1]+(i?96+kap:0)]})}
  else{for(i=nk-1;i>=0;i--){K[i]=[520+(li-re)/2+(neben?(i-.5)*(li+re+6):0),ky];if(!neben&&i)ky-=98+kap}
   var ab=Math.max(98,86/z);for(i=0;i<n;i++){var r=i/3|0,je=Math.min(3,n-r*3);P.push([520+(i%3-(je-1)/2)*ab,ky-98-sch-8-(reihen-1-r)*(66+sch)])}}
  P.forEach(function(p){x0=Math.min(x0,p[0]-50);x1=Math.max(x1,p[0]+50);y0=Math.min(y0,p[1]-64);y1=Math.max(y1,p[1]+sch)});K.forEach(function(k){x0=Math.min(x0,k[0]-li);x1=Math.max(x1,k[0]+re);y0=Math.min(y0,k[1]-92);y1=Math.max(y1,k[1]+kap)});return{z:z,P:P,K:K,x0:x0,x1:x1,y0:y0,y1:y1}}}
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
 "@media (max-height:620px){#rlF .kn{min-height:46px;font-size:20px}#rlF .kn small{font-size:16px}#rlF .tafel{padding-top:5px}#rlF p{margin-top:3px}#rlF .wahl{margin-top:5px;gap:6px}}@media (prefers-reduced-motion:reduce){#rlF *{transition-duration:.01s!important}}";
var SP='at3-rz6',offen=null;
function merkeLies(k){try{var j=JSON.parse(root.localStorage.getItem(SP)||'null');return j&&j.k===k?j.e:null}catch(e){return null}}
function merkeSchreib(k,S){try{if(!S||leer(S))root.localStorage.removeItem(SP);else root.localStorage.setItem(SP,JSON.stringify({k:k,e:entwurf(S)}))}catch(e){}}
function kennung(o){return[o.kennung==null?'':o.kennung,(o.ziel||{}).schl||'',(o.karren||[]).map(function(k){return k.nr}).join(','),(o.stuecke||[]).map(function(s){return s.id}).join(',')].join('|')}
function dauer(tk){var h=Math.max(0,tk)/500;return h>=24?t('tage',{d:Math.floor(h/24),h:Math.round(h%24)}):t('stunden',{h:Math.max(1,Math.round(h))})}

function zeige(o){if(offen)offen.schluss(null);if(AUS||!D)return Promise.resolve(ergebnis(beste(neu(o)),'heim'));
 return new Promise(function(antwort){
  var KEY=kennung(o),S=neu(o,merkeLies(KEY)),fertig=false,raf=0,b=o.platz,boden=null,P=null,hind=[],gewaechs=[],zeichner=null,U=null,Q=[],K=[],FL=[],cv,ctx,dpr=1,res=2,W=0,H=0,ansicht='laden',satzNr=0,letzteStufe=0,mess={bilder:0,ms:0,max:0,alle:[]},RO=null,vorher=D.activeElement,ruhe=root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches,DP=S.karren.reduce(function(a,k){return a+k.platz},0);
  if(!D.getElementById('rlCss')){var st=D.createElement('style');st.id='rlCss';st.textContent=CSS;D.head.appendChild(st)}
  var F=D.createElement('div');F.id='rlF';F.tabIndex=-1;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');(o.hof||D.body).appendChild(F);
  var hof=D.createElement('div'),taf=D.createElement('div');hof.className='hof';taf.className='tafel';F.appendChild(hof);F.appendChild(taf);cv=D.createElement('canvas');hof.appendChild(cv);ctx=cv.getContext('2d',{alpha:false});
  var zur=D.createElement('button');zur.type='button';zur.className='zur';hof.appendChild(zur);zur.onclick=function(){zurueck()};
  (o.karren||[]).slice(0,2).forEach(function(k,i){var L=k.ochse?[]:gesunde(k).map(function(m){var g=m.g?JSON.parse(JSON.stringify(m.g)):null;if(g&&root.MG&&root.MG.ensureIdentity)root.MG.ensureIdentity(g);return{id:m.id|0||i*4+1,name:m.name,g:g}});K.push({i:i,k:k,leute:L,neu:true})});
  S.waren.forEach(function(e){if(e.da)Q.push({a:'w',id:e.w,name:e.name,voll:e.voll})});if(S.stuecke.length)Q.push({a:'s',id:'',name:null,voll:Math.max(1,S.stuecke.length)});S.tiere.forEach(function(e){if(e.da)Q.push({a:'t',id:e.w,name:e.name,voll:e.voll})});
  Q.forEach(function(q){q.s=hash(q.a+q.id)%997;q.neu=true});
  offen={schluss:schluss};
  function schluss(w){if(fertig)return;fertig=true;offen=null;cancelAnimationFrame(raf);if(w)merkeSchreib(KEY,null);else merkeSchreib(KEY,S);root.removeEventListener('resize',masse);if(RO)RO.disconnect();D.removeEventListener('keydown',taste,true);
   Q.concat(K).forEach(function(q){if(q.c)q.c.width=q.c.height=0;q.c=null});K.forEach(function(k){k.leute.forEach(function(m){if(m.bild&&m.bild.bild&&m.bild.bild.close)m.bild.bild.close();m.bild=null})});if(boden&&boden.frei)boden.frei();else if(boden&&boden.bild)boden.bild.width=boden.bild.height=0;boden=null;cv.width=cv.height=0;STUECKE={};F.remove();L.zustand=null;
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
  function abladen(k,alles){if(fertig)return;var o0=S.karren[k.i].st.slice(-1)[0],n;if(!o0){sag(t('f.leer'));return}var q=Q.filter(function(q){return q.a===o0[0]&&(q.a==='s'||q.id===o0[1])})[0];n=ablade(S,k.i,alles?Infinity:null);Q.forEach(function(q){q.neu=true});if(q)flug(q,k,Math.min(alles?8:3,n),true);nach(t(alles?'abgeladen.alles':'abgeladen',{n:n}))}
  function nach(satz){K.forEach(function(k){k.neu=true});merkeSchreib(KEY,S);var n=0;S.karren.forEach(function(k,i){n+=genutzt(S,i)});var s=viertel(n,DP);if(s>letzteStufe&&s)satz=t('stufe.'+s);letzteStufe=s;sag(satz);stand();wach()}
  // Fliegende Stücke: Start am Haufen, Ziel obenauf (oder umgekehrt). Der Karren zeigt die neue Ladung, sobald das erste Stück landet
  function flug(q,k,n,um){if(ruhe||!U||!n)return;var B=q.a==='t'?null:q.a==='s'?['klinge','#bcc6c6']:bildVon('w',q.id,S);if(!B)return;var j=performance.now(),ziel=platzAuf(Math.min(15,Math.max(0,ladeplaetze(S,k.i).length-1)));
   for(var i=0;i<n&&FL.length<24;i++){var a=[q.x+(hs(i,1,satzNr)-.5)*30,q.y-22-hs(i,2,satzNr)*18],z=[k.x+(k.x0||0)+ziel[0]+(hs(i,3,satzNr)-.5)*34,k.y+ziel[1]-4];FL.push({B:B,v:i%3,a:um?z:a,z:um?a:z,t0:j+i*46,k:um?null:k})}if(!um)k.wart=j+300}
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
  function knoepfe(){var alt=D.activeElement&&el.wahl.contains(D.activeElement);el.wahl.innerHTML='';var L0=leer(S),orte=(o.orte||[]).slice(0,3),tn=S.tiere.reduce(function(a,e){return a+geladen(S,'t',e.w)},0);
   if(ansicht==='leer'){kn('breit haupt',t('leer.ja'),t('leer.frage'),0,function(){schluss(ergebnis(S,'heim'))});kn('breit',t('weiterladen'),'',0,zurueck)}
   else if(ansicht==='tiere'){kn('breit haupt',t('tiere.ja'),t('tiere.frage'),0,function(){schluss(ergebnis(S,'heim'))});kn('breit',t('weiterladen'),'',0,zurueck)}
   else if(ansicht==='stadt'){orte.forEach(function(e){var x=kn('breit stadt',e.name,e.grund||t('stadt.weg',{t:dauer(e.t)}),!!e.grund,function(){schluss(ergebnis(S,e.k))});if(!e.grund)x.insertAdjacentHTML('beforeend','<strong>'+esc(t('gold',{g:wert(S,e.preise)}))+'</strong>')});kn('breit',t('weiterladen'),'',0,zurueck)}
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
   if(Math.abs(rs-res)>.001){res=rs;STUECKE={};Q.concat(K).forEach(function(q){if(q.c)q.c.width=0;q.c=null;q.neu=true})}
   Q.forEach(function(q,i){q.x=U.P[i][0]+d;q.y=U.P[i][1];if(!q.el){q.el=D.createElement('button');q.el.type='button';q.el.className='griff';q.el.dataset.id=q.a+':'+q.id;hof.insertBefore(q.el,zur);griff(q.el,function(){laden(q)},function(){laden(q,true)})}
    var w=Math.max(80,Math.min(96*U.z,150)),x=kl((q.x-U.cx)*U.z+W/2-w/2,2,W-w-2),y1=kl((q.y-U.cy)*U.z+H/2+40,44,H-2),h=kl(62*U.z+40,48,y1);lege(q.el,x,y1-h,w,h)});
   K.forEach(function(k,i){k.x=U.K[i][0]+d;k.y=U.K[i][1];if(!k.el){k.el=D.createElement('button');k.el.type='button';k.el.className='griff karre';k.el.dataset.karre=k.k.nr;k.el.innerHTML='<i></i><span></span>';hof.insertBefore(k.el,zur);griff(k.el,function(){abladen(k)},function(){abladen(k,true)})}
    var x0=(k.x-(k.k.ochse?158:88)-U.cx)*U.z+W/2,x1=(k.x+86-U.cx)*U.z+W/2,y1=Math.min(H-1,(k.y-U.cy)*U.z+H/2+25),h=Math.max(48,82*U.z+25);lege(k.el,Math.max(1,x0),y1-h,Math.min(W-2,x1)-Math.max(1,x0),h)});
   wach()}
  function lege(e,x,y,w,h){e.style.cssText='left:'+Math.round(x)+'px;top:'+Math.round(y)+'px;width:'+Math.round(w)+'px;height:'+Math.round(h)+'px'}
  function takt(j){raf=0;if(fertig||!U)return;var t0=performance.now(),mehr=false,zeit=b&&b.zeit,s=U.z*dpr,ox,oy,arbeit=0;
   if(boden&&!boden.fertig){boden.schritt(4);if(boden.fertig){var pl=boden.plan&&boden.plan();gewaechs=(pl&&pl.hoch||[]).map(function(e){return{x:e.x*2,y:e.y*2,r:22,hoch:50}});masse()}mehr=true}
   // höchstens etwa ein Haufen oder Gespann je Bild neu malen, Karren zuerst wenn er dran ist
   K.forEach(function(k){if(k.wart&&t0<k.wart){mehr=true;return}k.wart=0;if(k.neu&&arbeit<6){var u=performance.now();gespannBild(k,S,res,zeit);k.neu=false;arbeit+=performance.now()-u}else if(k.neu)mehr=true});
   Q.forEach(function(q){if(!q.neu)return;if(arbeit>=6){mehr=true;return}var u=performance.now();haufenBild(q,S,res,zeit);q.neu=false;arbeit+=performance.now()-u});
   function X(x){return(x-U.cx)*s+cv.width/2}function Y(y){return(y-U.cy)*s+cv.height/2}
   ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#17110c';ctx.fillRect(0,0,cv.width,cv.height);ctx.imageSmoothingEnabled=false;if(boden&&boden.zeichne&&boden.fertig&&!boden.weg){var gm=P.groesse(b);ctx.save();ctx.translate(Math.round(X(0)),Math.round(Y(0)));ctx.scale(Math.round(gm.W*s)/gm.W,Math.round(gm.H*s)/gm.H);ctx.drawImage(boden.bild,0,0,gm.W,gm.H);boden.leer(ctx);ctx.restore()}
   else if(boden&&boden.bild&&boden.fertig)ctx.drawImage(boden.bild,Math.round(X(0)),Math.round(Y(0)),Math.round(boden.bild.width*s),Math.round(boden.bild.height*s));else{ctx.fillStyle='#4a3a24';ctx.fillRect(0,0,cv.width,cv.height)}
   var f=s/res;ctx.imageSmoothingEnabled=f!==1;
   Q.slice().sort(function(a,c){return a.y-c.y}).forEach(function(q){if(q.c)ctx.drawImage(q.c,Math.round(X(q.x)-HB/2*s),Math.round(Y(q.y)-(HH-12)*s),q.c.width*f,q.c.height*f)});
   K.forEach(function(k){if(!k.c)return;var d=0;if(k.stoss){var u=(t0-k.stoss)/260;if(u<1){d=Math.sin(u*9)*(1-u)*2*s;mehr=true}else k.stoss=0}var T=strick(k,X,Y,s);ctx.drawImage(k.c,Math.round(X(k.x)-KX*s),Math.round(Y(k.y)-(KH-20)*s+d),k.c.width*f,k.c.height*f);if(T)T()});
   if(zeichner&&boden&&boden.fertig){ctx.save();ctx.translate(X(0),Y(0));ctx.scale(s,s);var PU=[];Q.concat(K).forEach(function(q){[-34,0,34].forEach(function(d){PU.push({x:q.x+d,y:q.y})})});hind.forEach(function(h){zeichner(ctx,h,PU)});ctx.restore()}
   if(zeit==='nacht')K.forEach(function(k){var x=X(k.x-20),y=Y(k.y-50),r=130*s,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,170,70,.34)');g.addColorStop(1,'rgba(255,140,40,0)');ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()});
   FL=FL.filter(function(e){var u=(t0-e.t0)/330;if(u>=1){if(e.k&&!e.k.stoss)e.k.stoss=t0;return false}if(u<0)return true;var x=e.a[0]+(e.z[0]-e.a[0])*u,y=e.a[1]+(e.z[1]-e.a[1])*u-Math.sin(u*Math.PI)*46;setz(ctx,stueck(e.B,e.v,res),X(x),Y(y),(u-.5)*1.6*(e.v-1));return true});if(FL.length||K.some(function(k){return k.stoss}))mehr=true;
   var ms=performance.now()-t0;mess.bilder++;mess.ms+=ms;if(ms>mess.max)mess.max=ms;if(mess.alle.length<2000)mess.alle.push(ms);if(mehr)wach()}
  function strick(k,X,Y,s){var T=S.karren[k.i].st.filter(function(e){return e[0]==='t'});if(!T.length)return null;var n=0,na='';T.forEach(function(e){n+=e[2];var i=eintrag(S,'t',e[1]);na=T.length===1&&i?i.name:t('tiere')});var x1=X(k.x+(k.x0||0)-82),y1=Y(k.y-36),x0=0,y0=Y(k.y-20),mx=(x0+x1)/2;ctx.strokeStyle='#241610';ctx.lineWidth=3.4*s/1.6;ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(mx,Y(k.y-6),x0,y0);ctx.stroke();ctx.strokeStyle='#c0a468';ctx.lineWidth=1.8*s/1.6;ctx.stroke();
   var tx=n+' '+na;return function(){ctx.font=Math.round(17*dpr)+"px 'AT3 Text',monospace";var w=ctx.measureText(tx).width+12*dpr,h=22*dpr,x=Math.max(5*dpr,x1-w*.35),y=Y(k.y-46);ctx.fillStyle='#241610';ctx.fillRect(x-2*dpr,y-2*dpr,w+4*dpr,h+4*dpr);ctx.fillStyle='#c9a064';ctx.fillRect(x,y,w,h);ctx.fillStyle='#24140a';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText(tx,x+6*dpr,y+h/2)}}

  D.addEventListener('keydown',taste,true);
  L.zustand={S:S,Q:Q,K:K,mess:mess,masse:masse,bereit:false,ruhig:function(){return!raf},U:function(){return U},boden:function(){return boden}};var ZS=L.zustand;
  texte().then(function(){if(fertig)return;tafel();masse();root.addEventListener('resize',masse);if(root.ResizeObserver){RO=new ResizeObserver(function(){var r=hof.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H)masse()});RO.observe(hof)}stand();letzteStufe=viertel(S.karren.reduce(function(a,_,i){return a+genutzt(S,i)},0),DP);sag(leer(S)?t(Q.length?'anleitung':'f.nichts'):t('wieder'));F.focus({preventScroll:true});
   function warne(e){console.warn('RZ6',e)}
   var a=karrenwerk().then(function(){if(fertig)return;var X=root.STIER;K.forEach(function(k){var w=k.k.ochse;k.neu=true;if(!w)return;var s=X.BREEDS.some(function(e){return e.id===w.sorte})?w.sorte:'maremmana',g=X.Z.gespann([X.create(s,(w.seed>>>0)||hash(w.name||k.k.nr),'ox')],{seed:1});k.ox=g;k.vorn=g.cf-g.slack*.6});wach()}).catch(warne),
    c=figuren(K.reduce(function(l,k){return l.concat(k.leute.filter(function(m){return m.g}))},[])).then(function(){K.forEach(function(k){k.neu=true});wach()}).catch(warne),
    d=bausteine(b).then(function(){if(fertig)return;P=platzwerk(b);if(!b)b=P.lesen(null,0,0,0);if(P===root.AT3FANGPLATZ&&b.g){b=Object.assign({},b);delete b.g}boden=P.maler(b);      // KF0: geladen wird auf dem kleinen Ausschnitt (1040 × 720), darauf sind Haufen und Karren gerechnet
     hind=P.hindernisse(b).filter(function(h){return h.type==='sprite'&&!h.haufen});zeichner=P.zeichner(b);masse();if(boden.ganz&&P!==root.AT3FANGPLATZ)return boden.ganz().then(function(){if(fertig)return;Q.forEach(function(q){q.neu=true});masse()})}).catch(warne);
   Promise.all([a,c,d]).then(function(){ZS.bereit=true})})})}

var L={AUS:AUS,Z:Z0,BILD:BILD,FORM:FORM,gesunde:gesunde,platzVon:platzVon,neu:neu,entwurf:entwurf,lade:lade,ablade:ablade,beste:beste,rest:rest,genutzt:genutzt,geladen:geladen,wert:wert,leer:leer,ergebnis:ergebnis,stufe:stufe,viertel:viertel,haufen:haufen,ladeplaetze:ladeplaetze,stueck:stueck,malHaufen:malHaufen,zeige:zeige,schliessen:function(){if(offen)offen.schluss(null)},zustand:null};
if(typeof module!=='undefined'&&module.exports)module.exports=L;else root.AT3RAUBLADEN=L;
})(typeof self!=='undefined'?self:globalThis);
