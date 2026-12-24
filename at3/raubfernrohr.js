// WAS DIE DATEI TUT: Fernrohr am Betrieb (RAUBZUG_FAHRPLAN.md RZ3, window.AT3RAUBFERNROHR): Der Trupp liegt im Gebüsch, das Glas wandert über das echte Kampfbild und zählt jeden, der kämpfen würde,
// dann die Haufen mit ihrer Menge. Darunter Zahlen, Ware, Gesichter, Totenköpfe, ein trockener Satz des Anführers und Attack · Wait for night · Go home.
// AT3RAUBFERNROHR.zeige({platz, ziel, trupp, auffall}) → Versprechen 'angriff'|'nacht'|'heim', erfüllt sich genau einmal; null = Back, Escape oder schliessen(): nichts entschieden, der Trupp wartet.
//   platz    Beschreibung b des Orts (fangplatz.js lesen). Bewachung, Haufen und Nacht setzt diese Datei selbst aus dem Ziel darauf (betriebplatz.js mach), das Bild kann also nie etwas anderes zeigen als das Ziel.
//   ziel     das volle Ziel aus betriebe.js ziel(), nicht sicht(): Wer hier schaut, sieht die Wahrheit.
//   trupp    1–10 Leute [{g, hp}] oder die Gladiatoren selbst; der Erste führt an und schaut.
//   auffall  true: Der Trupp ist aufgefallen. Das Ziel muss dann schon mit auffall gerechnet sein, hier steht nur der Satz dazu.
//   gegner   Wer kämpft: fertige Liste aus betriebe.js gegner(). RZ5/RZ8: einmal rechnen und dieselbe Liste hier und dem Kampf geben. Fehlt sie, rechnet gegner(o) sie aus ziel und seed (freiwillig H, C, tot).
//   freiwillig: seed (Weltseed), bisNacht (Ticks bis 22 Uhr, steht am Knopf), hof (Element, sonst body).
// auffallen({seed, q, ziel, trupp}) → true|false: Hat man den Trupp bemerkt? Fest je Raubzug q, Neuladen würfelt nicht neu. Soft Feet (NA5) hilft, viele Leute schaden, nachts halb so oft.
// Gezeigt wird genau die Gegnerliste: ein Mann je Eintrag, dieselben Daten und dieselbe Ausrüstung, mit Nummer über dem Kopf und an seinem Bild unten. Arbeiter tragen keine Nummer und keine Waffe.
// Bedienung: antippen = überspringen, danach nah oder alles; wischen, zwei Finger, Mausrad; Gesicht oder Ware antippen = dorthin. Fehlt etwas, bleibt die Frage mit den Zahlen aus dem Ziel stehen.
// Wiederverwendet: Doppelmaske und Ablauf aus 1.0 über fernrohr.js (TF4a), Kampfbild aus betriebplatz.js (RZ2), Gegner aus betriebe.js (RZ0), Arbeiter aus angriffziel.js und stadtfigur.js, Figuren aus 1.0.
// Einschätzung: M0, eingemessen mit tools/rz9-messen.cjs an echten Kämpfen (RZ9, RZ40). Der Kampf rechnet ohne sie. Zahlen sind Vorschläge (Regel 11).
// Kosten: jede Figur ein kleines Bild, je Bild höchstens BUDGET ms Neuzeichnen, Sichtbares zuerst (Regel 20). Nichts im Spielstand. Notausschalter ?rz3=0 oder ?rz=0: nur Zahlen und Frage, ohne Bild.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]rz3?=0(?![0-9])/.test(root.location.search||'')),D=root.document,TAU=Math.PI*2,NODE=typeof module!=='undefined'&&!!module.exports;
var WAHL=['angriff','nacht','heim'],BUDGET=4,GEHT=34;                              // GEHT: Schritt der Leute dort, Punkte je Sekunde
var ZEIT={busch:2.6,mann:.8,hoechst:5.2,haufen:1.1,ganz:.8};                       // Sekunden je Abschnitt; hoechst: so lange dauert das Zählen höchstens
var M0={hoch:2.2,zahl:1.9,steil:3.7,mal:.34};                                    // RZ40, vorher 1.4, 2.3, 3.7, .74; gilt noch mit ?wachen=0 und wenn kampfchance.js fehlt
// Bessere Wachen (Rückmeldung zu NG9): M0 zählt nur den Kampfwert aus 1.0. Bei frischen Leuten stimmt das, bei müden, wenig geübten mit guter Beute versprach „Good odds“ 88 % und hielt 43 %. Jetzt zählt je Mann die Stärke aus
// kampfchance.js (Übung, Körper, Waffenart, Rüstung, Müdigkeit, Wunden), eingemessen an 2.573 echten Kämpfen, davon 353 aus ganzen Spieltagen.
var MS={h:.2,kraft:4.35,zahl:2.9,mehr:.84},AUSW=!!(root.location&&/[?&]wachen=0(?![0-9])/.test(root.location.search||''));
var LANG=/^(spear|trident|halberd|greatsword|hammer|doubleaxe)$/;      // Bessere Wachen: lange Waffen brauchen ein größeres Bild, sonst ist die Spitze ab
function kl(x,a,b){return x<a?a:x>b?b:x}
function glatt(x){x=kl(x,0,1);return x*x*(3-2*x)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);return(a^a>>>16)>>>0}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return mix(h)}
function u01(s){return hash(s)/4294967296}
function kopie(o){return JSON.parse(JSON.stringify(o))}
function mod(n,f){return root[n]||(NODE?require('./'+f):null)}

// ══════ Rechnung (auch in Node) ══════
function mannschaft(o){return(o.trupp||[]).slice(0,10).map(function(e){return e.g?e:{g:e}})}
// Kampfkraft: Kampfwert 61 (Stufe 2) = 1 je Mann, viele zählen mehr als ihre Summe
function kraft(L,m){var s=0;L.forEach(function(k){s+=Math.pow(Math.max(5,k)/61,m.hoch)});return s*Math.pow(Math.max(1,L.length),m.zahl-1)}
function chance(blau,rot,m){m=m||M0;if(!rot.length)return 1;if(!blau.length)return 0;return 1/(1+Math.pow(kraft(rot,m)*m.mal/kraft(blau,m),m.steil))}
function chanceS(blau,rot){if(!rot.length)return 1;if(!blau.length)return 0;function k(L){return L.reduce(function(a,s){return a+Math.exp(MS.h*s)},0)}return 1/(1+Math.exp(MS.kraft*Math.log(k(rot)/k(blau))+MS.zahl*Math.log(rot.length/blau.length)+MS.mehr))}
function stufe(c){return c>=.99?4:c>=.65?3:c>=.4?2:c>=.15?1:0}                     // 0 aussichtslos … 4 leicht (RZ40: erst ab 99 %, vorher 90 %)
// staerke = AT3CHANCE.staerke; ohne sie gilt M0 mit macht = MG.power
function urteil(trupp,G,macht,staerke){if(!G.length)return{c:1,stufe:5,skulls:0};
 var c=staerke&&!AUSW?chanceS(trupp.map(function(e){return staerke(e.g)}),G.map(function(e){return staerke(e.kaempfer.g)})):chance(trupp.map(function(e){var hp=e.hp==null?100:e.hp;return(macht(e.g)||40)*(.4+.6*kl(hp,0,100)/100)}),G.map(function(e){return macht(e.kaempfer.g)||50})),s=stufe(c);return{c:c,stufe:s,skulls:5-s}}
function auffallen(o){var z=o.ziel,T=mannschaft(o),R=mod('AT3NACHTREGELN','nachtregeln.js'),n=T.length,s=0;if(AUS||!z||!z.n||!n)return false;
 T.forEach(function(e){var l=e.leise;if(l==null)try{l=R.werte(e.g).l}catch(x){}s+=l>0?+l:25});
 return u01((o.seed>>>0)+':'+(o.q|0)+':'+z.schl+':rz3')<kl(.33-s/n*.0045+(n-1)*.02,.03,.5)*(z.nacht?.5:1)}
// Wer kämpft, mit Rolle: boss, helfer (Vorarbeiter) oder wache
function rolle(e){var k=e.kaempfer;return/:boss$/.test(k.id)?'boss':k.wache||!k.person?'wache':'helfer'}
function gegner(o){if(o.gegner)return o.gegner;var B=mod('AT3BETRIEBE','betriebe.js');if(o.ziel.stufe&&o.seed==null)throw new Error('RZ3: ohne gegner braucht es den Weltseed');return B.gegner(o.ziel,o.seed,{H:o.H,C:o.C,tot:o.tot})}
// Arbeiter, die nur rennen: die festen Leute des Postens, ohne den Vorarbeiter, wenn er mitkämpft oder schon tot ist
function arbeiter(o,G){var z=o.ziel,A=mod('AT3ANGRIFFZIEL','angriffziel.js'),S=mod('AT3STADTFIGUR','stadtfigur.js'),C=o.C||A._ui.C,da={},n=(z.arbeiter|0)-G.filter(function(e){return rolle(e)==='helfer'}).length;if(n<=0||!z.posten)return[];
 G.forEach(function(e){da[e.kaempfer.person]=1});(Array.isArray(o.tot)?o.tot:Object.keys(o.tot||{})).forEach(function(x){da['p'+x]=1});
 var L=A.leutePosten(Object.assign({},C,{posten:Object.assign({},C.posten,{arbeiter:99})}),(o.seed||0)>>>0,Object.assign({},z.posten,{arb:99}));
 return L.filter(function(p){return!da['p'+p.nr]}).slice(0,n).map(function(p){var g=S.gladiator(p,p.name);g.id='rz3:'+g.id;return{name:p.name,g:g}})}

// Wer wo steht. Niemand steht in einem Hindernis, hinter etwas Hohem, vor einem Haufen oder vor einem anderen: Was man nicht sieht, wäre gelogen. Reine Rechnung, gleicher Ort = gleiche Plätze.
// → {wer:[{x, y, zx (zweites Ende seines Wegs, sonst x), blick}], arbeiter:[…], trupp:[…], haufen:[{w, x, y}], eng (so oft musste eine Regel nachgeben)}
function aufstellung(b,z,nG,nA,nT,boss){var F=mod('AT3FANGPLATZ','fangplatz.js'),B=mod('AT3BETRIEBPLATZ','betriebplatz.js'),da=B&&B.gilt(b),P=da?B:F,m=F.groesse(b),H=P.hindernisse(b),HA=da?B.beute(b).filter(function(e){return e.w!=='weapons'}):[],PO=da?B.posten(b):[],
  voll=HA.filter(function(e){return e.fuell>0}),L=[],eng=0,mx=m.cx+120,my=m.cy+190,s0=(b.seed>>>0)+':'+(z.schl||'');
 if(voll.length){mx=0;my=0;voll.forEach(function(e){mx+=e.x/voll.length;my+=e.y/voll.length})}
 function hoehe(o){if(o.haufen)return 70;for(var i=0;i<PO.length;i++)if(PO[i].x===o.x&&PO[i].y===o.y)return PO[i].art==='turm'?320:130;return 200}
 H=H.map(function(o){return{x:o.x,y:o.y,r:o.r,h:hoehe(o)}});
 function frei(x,y,lax,feind){if(x<m.feld[0]+30||x>m.feld[2]-30||y<m.feld[1]+30||y>m.feld[3]-14)return false;
  if(b.wasser&&F.nass(b,x,y)>-22)return false;
  if(H.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+16||o.y>y&&o.y-y<o.h&&Math.abs(o.x-x)<o.r+(o.h>150?34:22)}))return false;
  if(voll.some(function(e){return y>e.y&&y-e.y<(feind&&!lax?voll.length>3?240:172:112)&&Math.abs(x-e.x)<(feind&&!lax&&voll.length>3?96:72)}))return false;
  return!L.some(function(p){return Math.abs(p[0]-x)<(lax?26:feind&&p[2]?74:46)&&Math.abs(p[1]-y)<(lax?18:feind&&p[2]?112:70)})}
 function suche(ax,ay,s,zugx,zugy,feind){for(var lax=0;lax<2;lax++){var best=null,bw=1e9;for(var d=54;d<620;d+=14){if(best&&d>bw)break;if(d>330&&best)break;for(var i=0;i<22;i++){var a=(i+u01(s+d))/22*TAU,x=Math.round(ax+Math.cos(a)*d),y=Math.round(ay+Math.sin(a)*d*.8);if(!frei(x,y,lax,feind))continue;
    var w=d+Math.hypot(x-zugx,(y-zugy)*1.5)*.7+u01(s+x+','+y)*30;if(w<bw){bw=w;best=[x,y]}}}if(best){eng+=lax;return best}}eng+=9;return[Math.round(ax),Math.round(ay)]}
 function stelle(ax,ay,s,geht,zugx,zugy,feind){var p=suche(ax,ay,s,zugx,zugy,feind),e={x:p[0],y:p[1],zx:p[0],blick:u01(s+'b')<.5?-1:1};
  if(geht)[84,-84,64,-64].some(function(d){for(var i=1;i<=4;i++)if(!frei(p[0]+d*i/4,p[1],0,feind))return false;e.zx=p[0]+d;return true});
  for(var i=0;i<=4;i++)L.push([e.x+(e.zx-e.x)*i/4,e.y,feind]);return e}
 // Wachen reihum an den Posten, die der Ware am nächsten sind (so passen alle groß ins Glas); der Anführer am nächsten, der Vorarbeiter bei der Ware
 function fern(p){return Math.hypot(p.x-mx,(p.y-my)*1.5)}var A=PO.slice().sort(function(p,q){return fern(p)-fern(q)}),nah=A.filter(function(p){return fern(p)<fern(A[0])+105});A=nah;if(!A.length)A=[{x:m.cx+290,y:m.cy},{x:m.cx+350,y:m.cy-70},{x:m.cx+350,y:m.cy+70}];
 var X=voll.length?voll:[{x:mx,y:my}],wer=[],arb=[],trupp=[],i,k=0;
 nG.forEach(function(r,i){var a=r==='helfer'?X[0]:r==='boss'?A[0]:A[k++%A.length];wer.push(stelle(a.x,a.y,s0+':w'+i,r==='wache'&&i%3===1,mx,my,1))});
 for(i=0;i<nA;i++){var a=X[i%X.length];arb.push(stelle(a.x,a.y,s0+':a'+i,i%2===0,mx,my))}
 for(i=0;i<nT;i++){var q=stelle(m.feld[0]+190,m.cy+170,s0+':t'+i,false,m.feld[0]+190,m.cy+170);q.blick=1;trupp.push(q)}
 return{wer:wer,arbeiter:arb,trupp:trupp,haufen:HA.map(function(e){return{w:e.w,x:e.x,y:e.y}}),eng:eng}}

// ══════ Glas ══════
function linse(hoch){return hoch?{w:720,h:476,r:220}:{w:1000,h:620,r:300}}         // Maße wie fernrohr.js
function inLinse(L,dx,dy){var a=L.r*.62,r=L.r*.945;return Math.hypot(dx-a,dy)<=r||Math.hypot(dx+a,dy)<=r}
function kamera(L,W,H){var zmin=Math.max(L.r*1.62/(W/2),L.r/(H/2))*1.002;
 function klemme(c){var z=Math.max(zmin,c.z),a=L.r*1.62/z,b=L.r/z;return{x:kl(c.x,a,W-a),y:kl(c.y,b,H-b),z:z}}
 // größte Ansicht, in der alle Rechtecke [x0, y0, x1, y1] ganz in den Linsen liegen; KZ(z) → Rechtecke, weil Schilder in jeder Größe gleich groß sind
 function rahmen(KZ,zmax){for(var z=zmax;;z*=.97){var K=KZ(Math.max(z,zmin)),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;K.forEach(function(k){x0=Math.min(x0,k[0]);y0=Math.min(y0,k[1]);x1=Math.max(x1,k[2]);y1=Math.max(y1,k[3])});
   var c=klemme({x:(x0+x1)/2,y:(y0+y1)/2,z:z});if(z<=zmin||K.every(function(k){return[[0,1],[2,1],[0,3],[2,3]].every(function(e){return inLinse(L,(k[e[0]]-c.x)*c.z,(k[e[1]]-c.y)*c.z)})}))return c}}
 return{klemme:klemme,rahmen:rahmen,zmin:zmin}}
function leinwand(w,h){var c=D.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function maske(L){var c=leinwand(L.w,L.h),g=c.getContext('2d'),cx=L.w/2,cy=L.h/2,r=L.r;g.fillStyle='#040302';g.fillRect(0,0,L.w,L.h);g.globalCompositeOperation='destination-out';      // wie hundefang.js binoMask (1.0)
 [-r*.62,r*.62].forEach(function(dx){var q=g.createRadialGradient(cx+dx,cy,r*.9,cx+dx,cy,r);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.beginPath();g.arc(cx+dx,cy,r,0,TAU);g.fill()});
 g.globalCompositeOperation='source-over';g.globalAlpha=.08;g.fillStyle='#bfe0ff';g.beginPath();g.ellipse(cx-r*.9,cy-r*.45,r*.25,r*.1,0,0,TAU);g.fill();return c}
// Gebüsch aus Kugeln von Laub, in halben Punkten gerechnet; Farbe nach der Fassung des Geländes
var LAUB={gruen:['#16301a','#24502a','#3c7434','#64984a'],trocken:['#3a3418','#5e5426','#86783a','#aa9c56'],kalt:['#1a3026','#2a4c3a','#4a6e4c','#6f8f62'],schnee:['#1a3026','#2a4c3a','#4a6e58','#dfe9ec']};
function busch(art,s){var w=46,h=30,c=leinwand(w,h),g=c.getContext('2d'),F=LAUB[art]||LAUB.gruen,K=[],i,x,y;for(i=0;i<7;i++)K.push([7+i*5.4+u01(s+'x'+i)*3,17-Math.sin((i+.5)/7*Math.PI)*7+u01(s+'y'+i)*4,7+u01(s+'r'+i)*2.6]);
 for(y=0;y<h;y++)for(x=0;x<w;x++){var t=-1;K.forEach(function(k){var dx=x-k[0],dy=y-k[1],q=dx*dx+dy*dy;if(q<k[2]*k[2]){var l=(-dx*.45-dy)/k[2]+u01(s+(x>>1)+'/'+(y>>1))*.9-.2;t=Math.max(t,l>.85?3:l>.3?2:l>-.35?1:0)}});if(y>24&&t>=0)t=Math.min(t,y>26?0:1);if(t<0||y>28)continue;g.fillStyle=F[t];g.fillRect(x,y,1,1)}return c}

// ══════ Szene ══════
function szene(o,L,G,ARB,TR,ruf,css){var M=root.MG,F0=root.AT3FANGPLATZ,B=root.AT3BETRIEBPLATZ,b=o.b,P=B&&B.gilt(b)?B:F0,GR=F0.groesse(b),boden=P.maler(b),hind=P.hindernisse(b),zeichner=P.zeichner(b),K=kamera(L,GR.W,GR.H),
  A=aufstellung(b,o.ziel,G.map(rolle),ARB.length,TR.length),t=0,ZN=L.r/300*3.1,MA=maske(L),F=[],cam={},ziel=null,phase='busch',pause=0,kosten=1.5,st={bilder:0,ms:0,max:0,alle:[]},gezaehlt=0,nacht=b.zeit==='nacht';
 function mann(art,i,g,p,team){g=kopie(g);if(M.ensureIdentity)M.ensureIdentity(g);if(art==='arb'&&g.tuch&&g.appearance)g.appearance.cloth=g.tuch;
  F.push({art:art,i:i,x:p.x,y:p.y,x0:p.x,zx:p.zx,blick:p.blick,g:g,h:g.height||180,alt:-9,res:0,c:null,sicht:false,takt:u01(art+i+g.id)*6,lang:LANG.test((g.enemyGear&&g.enemyGear.weapon||{}).def||''),a:{g:g,x:0,y:0,a:p.blick<0?Math.PI:0,state:'idle',phase:i*2.4,energy:100,ammo:0,moveSpeed:0,team:team,bloodMarks:{}}})}
 G.forEach(function(e,i){mann('feind',i,e.kaempfer.g,A.wer[i],1)});ARB.forEach(function(e,i){mann('arb',i,e.g,A.arbeiter[i],1)});TR.forEach(function(e,i){mann('wir',i,e.g,A.trupp[i],0)});
 var WIR=F.filter(function(f){return f.art==='wir'}),FE=F.filter(function(f){return f.art==='feind'}),DORT=F.filter(function(f){return f.art!=='wir'}),sort=F.slice().sort(function(p,q){return p.y-q.y}),
  W=(o.ziel.waren||[]).concat(o.ziel.tiere||[]),HA=A.haufen.map(function(h){var e=W.filter(function(x){return x.w===h.w})[0]||{};return{w:h.w,x:h.x,y:h.y,name:e.name||h.w,n:e.jetzt}});
 function recht(f,z){var s=css()/z;return[Math.min(f.x0,f.zx)-Math.max(20,11*s),f.y-f.h*.545-(f.art==='feind'?26*s:4),Math.max(f.x0,f.zx)+Math.max(20,11*s),f.y+8]}
 function hrecht(h,z){var s=css()/z;return[h.x-Math.max(50,(HA.length<3?h.name.length*4:16)*s),h.y-60,h.x+Math.max(50,(HA.length<3?h.name.length*4:16)*s),h.y+8+(HA.length<3?38:22)*s]}
 function alleR(F,H,x){return function(z){return F.map(function(f){return recht(f,z)}).concat(H.map(function(h){return hrecht(h,z)}),x||[])}}
 var ganz=K.rahmen(alleR(DORT,HA,DORT.length||HA.length?[]:[[GR.cx-200,GR.cy-150,GR.cx+200,GR.cy+150]]),ZN*.8),BU=WIR.map(function(f,i){return{x:f.x,y:f.y+16,c:busch(b.schnee?'schnee':b.fassung,'rz3'+b.seed+i)}});
 // Rundgang: zuerst jeder, der kämpft, immer der Nächste, dann die Haufen
 var R=[],rest=FE.slice(),q=HA[0]||ganz;while(rest.length){rest.sort(function(p,s){return Math.hypot(p.x-q.x,p.y-q.y)-Math.hypot(s.x-q.x,s.y-q.y)});q=rest.shift();R.push(q)}
 var je=R.length?Math.min(ZEIT.mann,ZEIT.hoechst/R.length):0,HV=HA.filter(function(h){return h.n>0}),t1=ZEIT.busch,t2=t1+(R.length?R.length*je+.5:DORT.length?1.6:.6),t3=t2+(HA.length?ZEIT.haufen:0),ENDE=t3+ZEIT.ganz,
  haufenBlick=HA.length?K.rahmen(alleR([],HV.length?HV:HA),ZN):ganz,arbBlick=K.rahmen(alleR(F.filter(function(f){return f.art==='arb'}),[],[[ganz.x-60,ganz.y-60,ganz.x+60,ganz.y+60]]),ZN);R.forEach(function(f,i){f.nr=i+1});
 function nahe(x,y){return K.klemme({x:x,y:y,z:ZN})}
 function mitte(f){return nahe(f.x,f.y-f.h*.27)}
 var wart=0;
 function schritt(dt){if(phase==='busch'&&t+dt>=t1&&boden.zeichne&&!boden.karte&&wart<3){wart+=dt;dt=0}t+=dt;      // erst durchs Glas, wenn Haufen und Posten gemalt sind, höchstens 3 s später
  F.forEach(function(f){if(f.x0===f.zx)return;var weg=Math.abs(f.zx-f.x0),d=weg/GEHT,T=2*(d+2.6),u=(t+f.takt)%T,s=u<d?u/d:u<d+2.6?1:u<2*d+2.6?1-(u-d-2.6)/d:0,geht=s>0&&s<1,x=f.x,a=f.a,ax=a.x,ph=a.phase;f.x=f.x0+(f.zx-f.x0)*s;
   if(geht){a.a=f.x<x?Math.PI:0;a.state='move';if(dt>0&&dt<=.1){a.x+=(f.x-x)*.6;if(M.updateLocomotion)M.updateLocomotion(a,ax,a.y,ph,dt,.6)}}else{a.state='idle';a.moveSpeed=0}f.geht=geht});
  if(phase==='busch'&&t>=t1){phase='glas';ruf(R.length?'zaehlen':'keiner');WIR.forEach(function(f){f.c=null})}
  if(phase==='glas'){var n=t>=t2?R.length:Math.max(0,Math.min(R.length,Math.floor((t-t1)/je+.35)));if(n!==gezaehlt){gezaehlt=n;ruf('zahl',n)}if(!szn.ware&&t>=t2&&HA.length){szn.ware=1;ruf('ware')}}}
 function blick(dt){var c;if(phase==='busch'){var q=WIR[0]||{x:ganz.x,y:ganz.y,h:180},u=glatt((t-.9)/1.5),zz=L.w/GR.W*(1.9+1.5*u),hw=L.w/2/zz,hh=L.h/2/zz;cam={x:kl(q.x+70*(1-u)+22*u,hw,GR.W-hw),y:kl(q.y-46,hh,GR.H-hh),z:zz};return}
  if(t<t2)c=R.length?mitte(R[Math.min(R.length-1,Math.floor((t-t1)/je))]):arbBlick;else if(t<t3)c=haufenBlick;else c=ziel&&t>=ENDE?ziel:ganz;
  var sofort=dt>.3||t-dt<t1,k=sofort?1:1-Math.exp(-dt*(t<t2?Math.max(8,5/je):7));cam.x+=(c.x-cam.x)*k;cam.y+=(c.y-cam.y)*k;cam.z*=Math.pow(c.z/cam.z,k);cam=K.klemme(cam)}
 function male(f,res){var l=(f.lang?124:88)*res,ob=(f.lang?178:142)*res,w=Math.ceil(2*l),h=Math.ceil(ob+32*res);if(!f.c||f.c.width!==w||f.c.height!==h)f.c=leinwand(w,h);var c=f.c.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);f.ax=l;f.ay=ob;f.res=res;figur(c,f,l,ob,res,f.art==='wir'&&!f.i&&t>1);
  if(nacht&&f.art!=='wir'){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(14,22,52,.2)';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'}}
 function figur(c,f,x,y,res,rohr){c.save();c.translate(x,y);c.scale(res/.6,res/.6);M.renderLudusActors(c,[Object.assign({},f.a,{x:0,y:0})]);c.restore();if(!rohr)return;var hy=y-(f.h/180*75)*res,e=function(dx,dy,w,h,q){c.fillStyle=q;c.fillRect(Math.round(x+dx*res),Math.round(hy+dy*res),Math.ceil(w*res),Math.ceil(h*res))};      // Fernrohr am Auge wie in 1.0
  e(5,-1,23,6,'#2a1a0c');e(24,-2.5,6,9,'#2a1a0c');e(6,0,11,4,'#d8a94a');e(6,2.6,11,1.4,'#96702a');e(17,-.4,7,4.8,'#b8862f');e(17,2.8,7,1.6,'#7a581e');e(25,-1.5,4,7,'#e6bf66');e(25,3,4,2.5,'#96702a');e(28,-.8,1,5.4,'#bfe0ff')}
 function sichtbar(f){if((phase==='busch')!==(f.art==='wir'))return false;var a=(phase==='glas'?L.r*1.62:L.w/2)/cam.z,h=(phase==='glas'?L.r:L.h/2)/cam.z;var r=f.lang?96:60;return f.x+r>cam.x-a&&f.x-r<cam.x+a&&f.y+20>cam.y-h&&f.y-(f.lang?166:130)<cam.y+h}
 function schild(c,zeilen,x,y,rot,unten){var g=15*css(),p=4*css();c.font=Math.round(g*1.25)+"px 'AT3 Text',ui-monospace,monospace";var w=0;zeilen.forEach(function(z){w=Math.max(w,c.measureText(z[0]).width)});w=Math.max(w+2*p,rot?g*1.15:0);var h=zeilen.length*g+p,y0=unten?y:y-h,xl=Math.round(x-w/2),yo=Math.round(y0);
  c.fillStyle=rot?'#5d0b07':'#24140ae0';c.fillRect(xl,yo,Math.round(w),Math.round(h));if(rot){c.strokeStyle='#f6ecd0';c.lineWidth=Math.max(1,css()*.8);c.strokeRect(xl,yo,Math.round(w),Math.round(h))}c.textAlign='center';c.textBaseline='middle';zeilen.forEach(function(z,i){c.fillStyle=z[1];c.fillText(z[0],x,yo+p/2+g*(i+.52))})}
 function bild(c,dt){var t0=performance.now();schritt(dt);blick(dt);if(!boden.fertig)boden.schritt(3);var j=performance.now()/1000,soll=kl(Math.ceil(cam.z*2-.2)/2,1,3);
  var Q=F.filter(function(f){f.sicht=sichtbar(f);if(!f.sicht&&f.res>1.5){f.c=null;f.res=0}return f.sicht&&(!f.c||f.res!==soll||j-f.alt>(f.geht?.06:.17))});Q.sort(function(p,q){return(p.c?1:0)-(q.c?1:0)||p.alt-q.alt});
  var t4=performance.now();if(pause&&dt<=.3){pause--;Q=Q.filter(function(f){return!f.c}).slice(0,1)}
  for(var i=0;i<Q.length;i++){var u=performance.now();if(dt<=.3&&i&&u-t4+kosten>BUDGET)break;male(Q[i],soll);var e=performance.now();kosten=kosten*.7+(e-u)*.3;Q[i].alt=e/1000}
  if(performance.now()-t4>BUDGET*1.5)pause=1;
  var wx=phase==='glas'&&!ziel?Math.sin(t*1.3)*2.5:0,wy=phase==='glas'&&!ziel?Math.sin(t*1.9)*2:0,X=function(x){return L.w/2+(x-cam.x)*cam.z+wx},Y=function(y){return L.h/2+(y-cam.y)*cam.z+wy};
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#040302';c.fillRect(0,0,L.w,L.h);c.save();c.translate(X(0),Y(0));c.scale(cam.z,cam.z);c.imageSmoothingEnabled=false;P.grund(c,boden,b);
  sort.forEach(function(f){if(f.sicht&&f.c){var q=1/f.res;c.imageSmoothingEnabled=true;c.drawImage(f.c,f.x-f.ax*q,f.y-f.ay*q,f.c.width*q,f.c.height*q)}if(f.art==='wir'&&phase==='busch'){c.imageSmoothingEnabled=false;var u=BU[f.i];c.drawImage(u.c,u.x-58,u.y-66,116,76)}});c.imageSmoothingEnabled=false;
  if(boden.fertig){var PU=F.filter(function(f){return f.sicht});hind.forEach(function(h){zeichner(c,h,PU)});if(boden.davor)boden.davor(PU).forEach(function(h){h.male(c)})}if(boden.vorn)boden.vorn(c);c.restore();
  if(phase==='glas'){var nah=cam.z>ganz.z*1.15||t<ENDE&&t>=t2;HA.forEach(function(h){if(t<t2)return;var n=h.n==null?'?':String(h.n);schild(c,nah||HA.length<3?[[h.name,'#f6ecd0'],[n,h.n?'#ffd98a':'#a99878']]:[[n,h.n?'#ffd98a':'#a99878']],X(h.x),Y(h.y+8),false,true)});
   FE.forEach(function(f){if(t<t2&&f.nr>gezaehlt)return;schild(c,[[(rolle(G[f.i])==='boss'?'☠ ':'')+f.nr,'#f6ecd0']],X(f.x),Y(f.y-f.h*.545)-3*css(),true)});c.drawImage(MA,0,0)}
  var zu=phase==='glas'?1-(t-t1)/.3:(t-t1+.12)/.12;if(zu>0){c.globalAlpha=Math.min(1,zu);c.fillStyle='#040302';c.fillRect(0,0,L.w,L.h);c.globalAlpha=1}
  var ms=performance.now()-t0;if(dt<=.3){st.bilder++;st.ms+=ms;if(ms>st.max)st.max=ms;st.alle.push(ms);if(st.alle.length>900)st.alle.shift()}return t}
 function vor(){boden.schritt(boden.zeichne?3:1e9);if(t>=ENDE)return;phase='glas';gezaehlt=R.length;szn.ware=1;t=ENDE;cam={x:ganz.x,y:ganz.y,z:ganz.z};WIR.forEach(function(f){f.c=null})}
 var szn={bild:bild,vor:vor,ENDE:ENDE,F:F,FE:FE,R:R,HA:HA,A:A,L:L,b:b,boden:boden,ganz:ganz,ZN:ZN,st:st,ware:0,recht:recht,hrecht:hrecht,zeit:function(){return t},phase:function(){return phase},cam:function(){return cam},gezaehlt:function(){return gezaehlt},
  ziel:function(z){ziel=z?K.klemme(z):null},gezielt:function(){return ziel||ganz},sofort:function(z){cam=K.klemme(z);ziel=cam;cam=Object.assign({},cam)},nah:function(){return!!ziel},zmin:K.zmin,
  aufMann:function(i){ziel=mitte(R[i])},aufWare:function(w){var h=HA.filter(function(h){return h.w===w})[0];if(h)ziel=nahe(h.x,h.y-16);return!!h},aufPunkt:function(x,y){ziel=nahe(x,y)},
  portrait:function(f,w,h){var c=leinwand(w,h),g=c.getContext('2d'),s=h/118;figur(g,{h:f.h,a:Object.assign({},f.a,{a:0,state:'idle',moveSpeed:0,phase:0})},w*.46,h*.93,s);return c},
  frei:function(behalten){F.concat().forEach(function(f){if(f.c)f.c.width=f.c.height=0;f.c=null});if(!behalten&&boden.frei)boden.frei()}};
 return szn}

// ══════ Laden ══════
var basis=(D&&D.currentScript&&D.currentScript.src||'').replace(/[^/]*$/,''),V='b5d571da',geholt={},merk={},TX=null;
function hol(f){return geholt[f]||(geholt[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=basis+f+'?v='+V;s.onload=ja;s.onerror=function(){delete geholt[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function wenn(n,f){return root[n]?Promise.resolve():hol(f)}
function json(f){return merk[f]||(merk[f]=root.fetch(basis+f+'?v='+V).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()}).catch(function(e){delete merk[f];throw e}))}
function lade(o){return wenn('AT3FANGPLATZ','fangplatz.js').then(function(){return wenn('AT3BETRIEBPLATZ','betriebplatz.js')}).then(function(){var B=root.AT3BETRIEBPLATZ;o.b=B.mach(o.platz,o.ziel);
 return Promise.all([B.lade(o.b),wenn('AT3STADTFIGUR','stadtfigur.js'),wenn('AT3ANGRIFFZIEL','angriffziel.js'),wenn('AT3ANGRIFF','angriff.js'),wenn('AT3BETRIEBE','betriebe.js'),AUSW?0:wenn('AT3CHANCE','kampfchance.js').catch(function(e){console.warn('RZ3 Stärke',e)}),o.ziel.boss&&!o.gegner?wenn('AT3BERUECHTIGT','beruechtigte.js'):0,
  o.C?0:json('daten/angriffziel.json').then(function(j){o.C=j}),o.H||o.gegner?0:json('daten/handlungen.json').then(function(j){o.H=j})])}).then(function(){return Promise.all([root.AT3BETRIEBE.bereit,o.ziel.boss&&!o.gegner?root.AT3BERUECHTIGT.bereit:0])})}
var NOT={'knopf.angriff':'Attack','knopf.nacht':'Wait for night','knopf.heim':'Go home',zurueck:'Back',fehler:'The glass is fogged. You will have to decide without it.'};
function t(k,w,nr){var s=TX&&TX[k]!=null?TX[k]:NOT[k]||'';if(Array.isArray(s))s=s[(nr>>>0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function zahl(k,n,w){return t(n===1?k+'.1':k+'.n',Object.assign({n:n},w))}
function vorname(g){return String(g&&g.name||'Somebody').split(' ')[0]}
function waffe(g){var e=g.enemyGear||{},w=e.weapon||e.secondary,k=w&&w.def;return(k?t('waffe.'+k)||String(k):t('waffe.faust'))+(e.shield?t('waffe.schild'):'')}
function dauer(tk){var h=Math.max(1,Math.round(tk/500));return h}

// ══════ Fenster ══════
var CSS="@font-face{font-family:'AT3 Text';src:url("+basis+"fonts/at3-text-vt323.woff) format('woff');font-display:swap}"+
 "#rfF{--p:#d8c499;--p2:#b49c6c;--i:#24140a;--i2:#5f3d23;--b:#5d0b07;--r:#412614;--k:#c09a6c;position:fixed;inset:0;z-index:9700;display:flex;flex-direction:column;background:#040302;color:var(--i);font:20px/1.1 'AT3 Text',ui-monospace,monospace;overflow:hidden;font-variant-ligatures:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}"+
 "#rfF *{box-sizing:border-box}#rfF:focus{outline:0}#rfF button{font:inherit;color:inherit;border-radius:0;cursor:pointer;touch-action:manipulation;margin:0}#rfF button:focus-visible{outline:3px solid #f6ecd0;outline-offset:-3px}"+
 "#rfF .glas{position:relative;flex:0 0 auto;background:#040302;touch-action:none;cursor:pointer;overflow:hidden;padding-top:env(safe-area-inset-top)}#rfF canvas.b{display:block;width:100%;height:auto}#rfF .zur,#rfF .alle{position:absolute;min-width:64px;min-height:44px;background:#24140ae6;color:#f6ecd0;border:2px solid #b49c6c;padding:4px 12px}#rfF .zur{left:8px;top:max(8px,env(safe-area-inset-top))}#rfF .alle{right:8px;bottom:8px}"+
 "#rfF .tafel{flex:1 1 0;min-height:0;display:flex;flex-direction:column;background:var(--p);border-top:4px solid var(--r);box-shadow:inset 0 3px 0 var(--p2);padding:9px 12px max(10px,env(safe-area-inset-bottom))}#rfF .kopf{display:flex;justify-content:space-between;gap:10px;align-items:baseline}#rfF .kopf b{font-weight:normal;color:var(--b);font-size:25px;line-height:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#rfF .sk{color:var(--b);white-space:nowrap;font-size:19px}#rfF .sk i{font-style:normal;opacity:.25}"+
 "#rfF .ruf{margin:26px 0 0;text-align:center;font-size:24px;padding:10px 4px}#rfF .ruf strong{display:block;font-weight:normal;font-size:64px;line-height:.9;color:var(--b);min-height:58px}#rfF .ruf small{display:block;color:var(--i2);font-size:19px;margin-top:10px}"+
 "#rfF .roll{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;margin-top:5px}#rfF .fakt{display:flex;gap:9px;align-items:baseline;padding:2px 0}#rfF .fakt i{font-style:normal;width:21px;text-align:center;color:var(--b);flex:0 0 auto}#rfF .fakt b{font-weight:normal;font-size:24px;line-height:1;white-space:nowrap}#rfF .fakt span{color:var(--i2)}#rfF .warn{margin:4px 0;padding:4px 9px;border-left:4px solid var(--b);background:#c9ad78}"+
 "#rfF .ware{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:5px 0}#rfF .ware button{display:grid;grid-template-columns:1fr auto;gap:0 6px;align-items:center;text-align:left;min-height:46px;padding:3px 9px;background:#cbb380;border:2px solid var(--p2)}#rfF .ware button:only-child{grid-column:1/3}#rfF .ware b{font-weight:normal;font-size:25px;color:var(--b);line-height:1}#rfF .ware em{font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#rfF .ware small{font-size:17px;color:var(--i2);white-space:nowrap}#rfF .ware u{text-decoration:none;font-size:16px;letter-spacing:1px;color:var(--b);text-align:right}#rfF .ware .leer{opacity:.6}#rfF .ware.viele{grid-template-columns:1fr 1fr 1fr}#rfF .ware.viele button{padding:3px 6px}#rfF .ware.viele em{grid-column:1/3;font-size:18px}#rfF .ware.viele small{display:none}#rfF .ruf+.reihe{flex-wrap:wrap;justify-content:center;overflow:hidden;margin-top:14px}"+
 "#rfF .reihe{display:flex;gap:6px;overflow-x:auto;padding:3px 0 5px;scrollbar-width:thin}#rfF .reihe button{position:relative;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;flex:0 0 auto;width:78px;padding:2px 2px 4px;background:#cbb380;border:2px solid var(--p2);font-size:17px;line-height:.95;text-align:center}#rfF .reihe canvas{display:block;width:70px;height:66px;margin:0 0 2px;background:#a98f5c}#rfF .reihe b{position:absolute;left:0;top:0;min-width:20px;padding:1px 4px;font-weight:normal;background:var(--b);color:#f6ecd0;font-size:19px;line-height:1}#rfF .reihe [aria-pressed=true]{border-color:var(--b);background:#e6d5ab}#rfF .reihe span{display:block;color:var(--i2)}"+
 "#rfF .rede{flex:0 0 auto;display:flex;gap:9px;align-items:center;border-top:2px dotted var(--p2);padding-top:6px;margin-top:4px;min-height:58px}#rfF .rede canvas{flex:0 0 auto;width:74px;height:48px;border:2px solid var(--r)}#rfF .rede b{font-weight:normal;color:var(--b);font-size:22px}#rfF .rede span{display:block}"+
 "#rfF .wahl{flex:0 0 auto;display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#rfF .kn{min-height:50px;padding:4px 8px;background:var(--k);border:0;box-shadow:inset -3px -3px 0 #41261480,inset 3px 3px 0 #f6ecd090;font-size:22px;line-height:1.02}#rfF .kn small{display:block;font-size:17px;color:var(--i2);line-height:1}#rfF .kn.haupt{grid-column:1/3;background:var(--b);color:#f6ecd0;box-shadow:inset -3px -3px 0 #0007,inset 3px 3px 0 #ff8c7840}#rfF .kn.haupt small{color:#e6cfa2}#rfF .kn[aria-disabled=true]{background:#b7a27a;color:#5f4a34;box-shadow:inset 0 0 0 2px #8a744e;cursor:default}#rfF .kn.nein{animation:rfnein .3s}@keyframes rfnein{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}"+
 "#rfF.quer{flex-direction:row}#rfF.quer .glas{flex:1 1 0;min-width:0;display:flex;align-items:center;padding:0 0 0 env(safe-area-inset-left)}#rfF.quer .tafel{flex:0 0 auto;width:min(46%,400px);border-top:0;border-left:4px solid var(--r);box-shadow:inset 3px 0 0 var(--p2);padding-right:max(12px,env(safe-area-inset-right))}"+
 "@media (max-height:620px){#rfF .tafel{padding-top:6px;padding-bottom:max(6px,env(safe-area-inset-bottom))}#rfF .kopf b{font-size:22px}#rfF .roll{margin-top:2px}#rfF .rede{min-height:0;padding-top:3px;margin-top:2px;font-size:18px;line-height:1}#rfF .rede canvas{display:none}#rfF .rede b{font-size:19px}#rfF .wahl{margin-top:4px;gap:5px}#rfF .kn{min-height:44px;font-size:19px;padding:2px 6px}#rfF .kn small{font-size:15px;line-height:.95}#rfF .ruf{font-size:20px;padding:4px}#rfF .ruf strong{font-size:46px;min-height:42px}#rfF .ruf small{margin-top:4px}#rfF .ruf+.reihe{display:none}}@media (prefers-reduced-motion:reduce){#rfF *{animation:none!important}}";
var offen=null;
function zeige(o0){if(offen)offen.schluss(null);if(!D)return Promise.resolve(null);
 return new Promise(function(ja){var o=Object.assign({},o0),z=o.ziel,h=D.createElement('div'),fertig=false,sz=null,L=null,raf=0,letzt=0,frage=false,arbeit=[],G=null,ARB=[],TR=mannschaft(o),vorher=D.activeElement,saat=hash(z.schl+'/'+(z.nacht?1:0)+'/'+z.tag);
  if(!D.getElementById('rfFStil')){var s=D.createElement('style');s.id='rfFStil';s.textContent=CSS;D.head.appendChild(s)}
  h.id='rfF';h.tabIndex=-1;h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.setAttribute('aria-label',z.name);h.innerHTML='<div class="glas"><canvas class="b" width="720" height="476"></canvas><button type="button" class="alle" hidden></button><button type="button" class="zur"></button></div><div class="tafel"><div class="kopf"><b></b><span class="sk"></span></div></div>';
  (o.hof||D.body).appendChild(h);h.focus({preventScroll:true});
  var karten=el('div','reihe'),glas=h.querySelector('.glas'),tafel=h.querySelector('.tafel'),alle=h.querySelector('.alle'),zur=h.querySelector('.zur'),cv=h.querySelector('canvas'),rufe=el('div','ruf');h.querySelector('.kopf b').textContent=z.name;tafel.appendChild(rufe);tafel.appendChild(karten);rufe.setAttribute('aria-live','polite');
  function schluss(w){if(fertig)return;fertig=true;cancelAnimationFrame(raf);root.removeEventListener('resize',format);D.removeEventListener('keydown',taste,true);if(sz)sz.frei(w==='angriff');cv.width=cv.height=0;h.remove();offen=null;if(F.szene===sz)F.szene=null;try{vorher&&vorher.focus&&vorher.focus({preventScroll:true})}catch(e){}ja(w)}
  offen={schluss:schluss};
  function el(n,k,x){var e=D.createElement(n);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
  function knopf(k,x,f){var b=el('button',k,x);b.type='button';b.onclick=f;return b}
  function quer(){return root.innerWidth>root.innerHeight*1.05}
  function format(){h.classList.toggle('quer',quer())}
  function taste(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!frage&&sz)sz.vor();else schluss(null)}else if(!frage&&sz&&(e.key==='Enter'||e.key===' ')&&D.activeElement!==zur){e.preventDefault();sz.vor()}
   else if(e.key==='Tab'){var B=[].filter.call(h.querySelectorAll('button'),function(b){return b.offsetParent}),i=B.indexOf(D.activeElement);if(B.length&&(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===B.length-1)){e.preventDefault();B[e.shiftKey?B.length-1:0].focus()}}}
  D.addEventListener('keydown',taste,true);root.addEventListener('resize',format);format();zur.onclick=function(){schluss(null)};
  function karte(i){var f=sz&&sz.R[i],e=f?G[f.i]:G[i],b=knopf('',null,function(){if(!frage){sz.vor();return}if(sz)sz.aufMann(i);drueck(b)}),r=rolle(e);b.setAttribute('aria-pressed','false');
   if(f){var pl=leinwand(140,132);b.appendChild(pl);arbeit.push(function(){pl.replaceWith(sz.portrait(f,140,132))})}b.appendChild(el('b','',(r==='boss'?'☠ ':'')+(i+1)));b.appendChild(D.createTextNode(r==='wache'?t('rolle.wache'):r==='helfer'?t('rolle.helfer'):vorname(e.kaempfer)));b.appendChild(el('span','',waffe(e.kaempfer.g)));b.setAttribute('aria-label',(i+1)+': '+wer(e));karten.appendChild(b)}
  function bis(n){while(karten.children.length<n)karte(karten.children.length)}
  function ruf(was,n){rufe.textContent='';var chef=TR[0]&&vorname(TR[0].g),w={name:chef,n:TR.length-1};if(was==='zahl'){var e=n&&G[sz.R[n-1].i];bis(n);rufe.appendChild(el('strong','',String(n)));if(e)rufe.appendChild(el('div','',wer(e)))}
   else{if(was==='zaehlen')rufe.appendChild(el('strong','','0'));rufe.appendChild(el('div','',was==='busch'?t(TR.length<2?'busch.allein':'busch',w,saat):was==='ware'?t(summe()>0?'ware':'ware.leer',{g:wert()},saat):t(was,w,saat)))}rufe.appendChild(el('small','',t('tippen')))}
  function wer(e){var r=rolle(e);return(r==='wache'?t('rolle.wache'):e.kaempfer.name)+', '+waffe(e.kaempfer.g)}
  function W(){return(z.waren||[]).concat(z.tiere||[])}
  function summe(){return W().reduce(function(a,e){return a+(e.jetzt||0)},0)}
  function wert(){return Math.round(W().reduce(function(a,e){return a+(e.jetzt||0)*(e.preis||0)},0))}
  function drueck(b){var R=h.querySelectorAll('.reihe button');[].forEach.call(R,function(x){x.setAttribute('aria-pressed',String(x===b))})}
  function fakt(zeichen,b,s){var e=el('div','fakt'),i=el('i','',zeichen);i.setAttribute('aria-hidden','true');e.appendChild(i);e.appendChild(el('b','',b));if(s)e.appendChild(el('span','',s));return e}
  function frageZeigen(){if(frage||fertig)return;frage=true;rufe.remove();var r=el('div','roll'),nG=G?G.length:null,n=G?G.filter(function(e){return rolle(e)==='wache'}).length:z.n,helfer=G?G.filter(function(e){return rolle(e)==='helfer'})[0]:null,boss=z.boss&&z.boss.name?z.boss:null,U=null,A=G?(z.arbeiter|0)-(helfer?1:0):z.arbeiter;
   if(!sz)r.appendChild(el('p','warn',t('fehler')));
   var dazu=[];if(boss)dazu.push(t('dazu.boss',{name:boss.name}));if(helfer||!G&&z.helfer)dazu.push(t('dazu.helfer'));
   var f=fakt('⛨',n==null?t('wachen.fremd'):n?zahl('wachen',n):t('wachen.0'),dazu.join(' '));f.dataset.z='wachen';r.appendChild(f);
   f=fakt('⚒',A==null?t('arbeiter.fremd'):A>0?zahl('arbeiter',A):t('arbeiter.0'),A>0?t('rennen'):z.nacht?t('arbeiter.nacht'):'');f.dataset.z='arbeiter';r.appendChild(f);
   var Wn=[];if(o.auffall)Wn.push(t('warn.auffall',null,saat));if(z.hut&&n)Wn.push(t('warn.hut'));if(z.schlaf!=null?z.schlaf:z.nacht&&n>1)Wn.push(t('warn.schlaf'));Wn.forEach(function(x){r.appendChild(el('p','warn',x))});
   var g=wert();f=fakt('◈',summe()>0?t('beute',{g:g}):t('beute.leer'),'');f.dataset.z='ware';r.appendChild(f);
   var R=el('div','ware'+(W().length>2?' viele':''));W().forEach(function(e){var da=e.jetzt,b=knopf(da===0?'leer':'',null,function(){if(sz&&sz.aufWare(e.w))drueck(null)}),p=e.voll>0&&da!=null?Math.ceil(kl(da/e.voll,0,1)*4):0;b.dataset.w=e.w;b.appendChild(el('em','',e.name));b.appendChild(el('b','',da==null?'?':String(da)));b.appendChild(el('small','',t('voll',{v:e.voll})));b.appendChild(el('u','','●●●●'.slice(0,p)+'○○○○'.slice(p)));b.setAttribute('aria-label',t('griff.ware',{w:e.name,n:da==null?'?':da,v:e.voll}));R.appendChild(b)});r.appendChild(R);
   if(nG){bis(nG);r.appendChild(karten)}else karten.remove();
   tafel.appendChild(r);
   if(G&&TR.length&&root.MG&&root.MG.power)try{U=urteil(TR,G,root.MG.power,root.AT3CHANCE&&root.AT3CHANCE.staerke)}catch(e){console.warn('RZ3 Urteil',e)}
   if(U){var sk=h.querySelector('.sk');sk.appendChild(D.createTextNode('☠'.repeat(U.skulls)));sk.appendChild(el('i','','☠'.repeat(5-U.skulls)));sk.setAttribute('role','img');sk.setAttribute('aria-label',t('skulls',{n:U.skulls}));
    var m=el('div','rede'),q=el('div');m.dataset.u=U.stufe;if(root.MG.faceShot){var c=leinwand(148,96);m.appendChild(c);arbeit.push(function(){try{root.MG.faceShot.paint(c.getContext('2d'),148,96,{g:TR[0].g,team:0,mood:['fear','fear','confident','confident','grin','grin'][U.stufe],yaw:.4,zoom:1.08},2)}catch(e){console.warn('RZ3 Gesicht',e);c.remove()}})}
    q.appendChild(el('b','',t('urteil.'+U.stufe)));q.appendChild(el('span','','“'+t('satz.'+U.stufe,null,saat>>>4)+'” '+vorname(TR[0].g)));m.appendChild(q);tafel.appendChild(m)}
   var WL=el('div','wahl'),KN=[['angriff',nG===0||nG==null&&n===0?t('knopf.angriff.frei'):t('knopf.angriff.s',{a:TR.length,b:nG==null?n==null?'?':n:nG})],['nacht',z.nacht?t('knopf.nacht.nein'):(o.bisNacht>0?t('knopf.nacht.zeit',{h:dauer(o.bisNacht)})+', ':'')+t(n>Math.max(1,z.mind|0)?'knopf.nacht.schlaf':'knopf.nacht.leer')],['heim',t('knopf.heim.s')]];
   KN.forEach(function(k,i){var zu=k[0]==='nacht'&&z.nacht,b=knopf('kn'+(i?'':' haupt'),t('knopf.'+k[0]),function(){if(zu){b.classList.remove('nein');void b.offsetWidth;b.classList.add('nein');return}schluss(k[0])});b.dataset.wahl=k[0];if(zu)b.setAttribute('aria-disabled','true');b.appendChild(el('small','',k[1]));WL.appendChild(b)});tafel.appendChild(WL);h.focus({preventScroll:true})}
  // Glas: im Film antippen = überspringen; danach antippen = nah oder alles, wischen = schwenken, zwei Finger oder Mausrad = Größe
  var P={},zug=null;function ort(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*L.w,(e.clientY-r.top)/r.height*L.h]}
  function finger(){return Object.keys(P).map(function(k){return P[k]})}
  function setz(){var Q=finger(),c=sz.cam();zug=Q.length?{x:c.x,y:c.y,z:c.z,p:Q.map(function(p){return p.slice()}),weit:zug&&zug.weit||Q.length>1}:null}
  glas.onpointerdown=function(e){if(!sz||e.target===alle||e.target===zur)return;P[e.pointerId]=ort(e);try{glas.setPointerCapture(e.pointerId)}catch(x){}setz()};
  glas.onpointermove=function(e){if(!zug||!frage||!P[e.pointerId])return;P[e.pointerId]=ort(e);var Q=finger(),A=zug.p,m=function(S,i){return S.reduce(function(a,p){return a+p[i]},0)/S.length},dx=m(Q,0)-m(A,0),dy=m(Q,1)-m(A,1),z=zug.z;if(!zug.weit&&Math.hypot(dx,dy)<14)return;zug.weit=true;
   if(Q.length>1)z=kl(zug.z*Math.hypot(Q[0][0]-Q[1][0],Q[0][1]-Q[1][1])/Math.max(20,Math.hypot(A[0][0]-A[1][0],A[0][1]-A[1][1])),sz.zmin,sz.ZN*1.4);sz.sofort({x:zug.x+(m(A,0)-L.w/2)/zug.z-(m(Q,0)-L.w/2)/z,y:zug.y+(m(A,1)-L.h/2)/zug.z-(m(Q,1)-L.h/2)/z,z:z})};
  function hoch(e,tipp){var p=P[e.pointerId],alt=zug;if(!p)return;delete P[e.pointerId];if(finger().length){setz();return}zug=null;if(!tipp||!alt||alt.weit)return;if(!frage){sz.vor();return}drueck(null);if(sz.nah()){sz.ziel(null);return}var c=sz.cam();sz.aufPunkt(c.x+(p[0]-L.w/2)/c.z,c.y+(p[1]-L.h/2)/c.z)}
  glas.onpointerup=function(e){hoch(e,true)};glas.onpointercancel=function(e){hoch(e,false)};
  glas.addEventListener('wheel',function(e){if(!sz||!frage)return;e.preventDefault();var p=ort(e),c=sz.cam(),z=kl(c.z*Math.exp(-e.deltaY*.0015),sz.zmin,sz.ZN*1.4);sz.sofort({x:c.x+(p[0]-L.w/2)*(1/c.z-1/z),y:c.y+(p[1]-L.h/2)*(1/c.z-1/z),z:z})},{passive:false});
  tafel.onclick=function(){if(!frage&&sz)sz.vor()};alle.onclick=function(){sz.ziel(null);drueck(null)};
  function css(){return L.w/Math.max(200,cv.clientWidth||360)}
  function ohneBild(e){if(e)console.warn('RZ3',e);if(sz)sz.frei();sz=null;F.szene=null;arbeit=[];cancelAnimationFrame(raf);cv.style.display='none';alle.hidden=true;glas.style.minHeight='60px';if(!fertig)frageZeigen()}
  (TX?Promise.resolve():json('sprache/raubfernrohr-en.json').then(function(j){TX=j}).catch(function(e){console.warn('RZ3 texts',e)})).then(function(){if(fertig)return;zur.textContent='‹ '+t('zurueck');alle.textContent=t('alle');return lade(o)}).then(function(){if(fertig)return;G=gegner(o);
   if(AUS)return ohneBild();if(!root.MG||!root.MG.renderLudusActors)throw new Error('Figuren aus 1.0 fehlen');
   ARB=arbeiter(o,G);L=linse(!quer());cv.width=L.w;cv.height=L.h;sz=szene(o,L,G,ARB,TR,ruf,css);F.szene=sz;ruf('busch');var c=cv.getContext('2d',{alpha:false});if(root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches)sz.vor();
   (function takt(j){if(fertig)return;try{var dt=letzt&&j?Math.min(.05,Math.max(0,(j-letzt)/1000)):0;letzt=j||0;sz.bild(c,dt);if(sz.zeit()>=sz.ENDE)frageZeigen();if(arbeit.length)arbeit.shift()();alle.hidden=!frage||!sz.nah()}catch(e){return ohneBild(e)}raf=requestAnimationFrame(takt)})()}).catch(ohneBild)})}
var F={ausW:function(v){if(v!=null)AUSW=!!v;return AUSW},MS:MS,chanceS:chanceS,AUS:AUS,WAHL:WAHL,M0:M0,ZEIT:ZEIT,kraft:kraft,chance:chance,stufe:stufe,urteil:urteil,auffallen:auffallen,rolle:rolle,gegner:gegner,arbeiter:arbeiter,aufstellung:aufstellung,linse:linse,inLinse:inLinse,kamera:kamera,zeige:zeige,schliessen:function(){if(offen)offen.schluss(null)},szene:null};
if(NODE)module.exports=F;else root.AT3RAUBFERNROHR=F;
})(typeof self!=='undefined'?self:globalThis);
