// WAS DIE DATEI TUT: Betten, Patienten und Visite im Krankenhaus unter dem Medicus (MEDICUS_FAHRPLAN.md, Schritt KH4): self.L4KHBETTEN, hängt sich mit L4KRANKENHAUS.anmelden('wards', …) an jede Bettenetage.
// · 24 Betten je Etage (Malerei: bettMalen aus krankenhaus.js). Wer wo liegt, sagt allein der Weltkern (krankenhaus.js KH0: AT3SPIEL.glad.per[pid].bett = {nr, guete, tage, grund, ruhe}).
// · Patient = die echte 1.0-Figur ohne Ausrüstung aus dem Kampfkern (Auftrag ludusbild, Spalte „stehen“), hier einmal hingelegt: fehlende Glieder und Wunden sind die der Figur, Verbände und Schienen kommen
//   dort auf den Körper, wo in g.body etwas ist. Drei gebackene Bilder (zu, eingeatmet, wach). Bis sie da sind, liegt ein Umriss unter der Decke.
// · Schmutz je Bett 0 frisch, 1 benutzt, 2 eklig, 3 unsagbar nach belegten Tagen (STUFEN), gewechselt wird jährlich (JAHR). Stirbt jemand, der zuletzt hier lag, bleibt an seinem letzten Bett der Umriss mit Schild,
//   bis der Nächste einzieht (in AT3 stirbt man nur im Kampf, nie im Bett; der Tod wird im Totenbuch nachgesehen).
// · Vor den Augen des Spielers: Neue kommen die Treppe herab, Gesunde gehen, bei Besserung steht er auf, das Bett wird in einer Staubwolke getauscht, er legt sich wieder hin (Platz bleibt, KH0).
//   Öffnet sich darunter eine Etage, reißen auf der Etage darüber die Bretter ab (einmal, gemerkt).
// · Bett antippen: Krankenakte. Tafel an der Wand: Liste aller Patienten mit Filter und Sortierung wie kader-filter.js und medic.js aus 1.0.
// · Schnittstelle: akte(pid), liste(), ziel(art, fn(pid)) mit art 'table' | 'other' (Knopf der Akte ruft fn, KH6b; ohne fn 'table' → L4KHTISCH.oeffne(pid) aus KH6a, 'other' → L4KHOP.oeffne(pid) aus KH6b), wunsch() = zuletzt geschickter {art, pid},
//   schmutz(nr), umriss(nr), probe(P) für Werkzeuge: P = {per, g:{pid: 1.0-Gladiator}, kh:{n}, heute}, plaetze(), mess.
// · Speicher: AT3SPIELSTAND.untenLage('kh-betten') = [['b', Bett, Tage, letzter pid] | ['t', Bett, Todestag, pid] | ['x', gesehene Etagen, Spieltag, 0]], optional, nur Anzeige. Filter im Browser ('at3-kh-filter').
// · Kosten: je Bild je Patient ein drawImage, 4 Bilder je Sekunde; geprüft wird nur, wenn der Weltkern neu gemeldet hat. Texte sprache/kh-betten-en.json. Notausschalter ?kh4=0. Werkzeug tools/kh-betten.cjs.
(function(root){
'use strict';
var L4=root.L4,U=root.L4U,B=root.L4UBAU,X=root.L4KRANKENHAUS,D=root.document;if(!L4||!U||!B||!X||!D)return;
if(/[?&]kh4=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var hs=B.hs,JE=X.JE_ETAGE,TX=null,O='#1a110b',HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],SCHR='"AT3 Text",monospace',KREIDE='#d8d2c4',SPUR='kh-betten';
var STUFEN=[1,4,10],JAHR=360;      // belegte Tage bis benutzt, eklig, unsagbar; Tage bis „Sheets Changed Yearly“ (Vorschläge, Regel 11)
var M={bilder:0,kernMs:0,fehler:'',abgleiche:0,backen:0};
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(k,o){var s=TX&&TX[k]!=null?TX[k]:k;return o?String(s).replace(/\{(\w+)\}/g,function(a,q){return o[q]!=null?o[q]:a}):s}
function wahl(k,s){var L=TX[k]||[''];return L[Math.abs(s|0)%L.length]}

// ══════ Quelle: Übersicht aus dem Weltkern, volle Daten nur für Patienten ══════
var PROBE=null;
function glad(){return PROBE||root.AT3SPIEL&&root.AT3SPIEL.glad||null}
function heute(G){return G?G.heute|0:0}
function alle(){var G=glad(),L=[],id,p;if(G&&G.per)for(id in G.per){p=G.per[id];if(p&&p.bett)L.push({pid:+id,p:p,b:p.bett})}return L}
function daten(ids){if(PROBE)return Promise.resolve(ids.map(function(id){return{pid:id,g:PROBE.g[id]}}));var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();if(!k||!k.glaDaten)return Promise.resolve([]);return k.glaDaten({figur:ids}).then(function(L){return L||[]})}
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}},function(e){KAp=null;throw e});
 if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:BASIS+'../../'});return Promise.reject(new Error('no game'))}
function frage(gs){return anschluss().then(function(a){var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:'ludusbild',nr:nr,wunsch:{gs:gs,schmal:1}})})})})}

// ══════ Gedächtnis der Betten (Schmutz, letzter Gast, Umriss, gesehene Etagen) ══════
var BUCH=null,VOR=null,VORG=null;
function buch(){if(BUCH)return BUCH;var S=root.AT3SPIELSTAND,l=!PROBE&&S&&S.untenLage?S.untenLage(SPUR):null;BUCH={b:{},t:{},n:0,tag:-1};
 (Array.isArray(l)?l:[]).forEach(function(e){if(!Array.isArray(e))return;if(e[0]==='b')BUCH.b[e[1]|0]=[e[2]|0,e[3]|0];else if(e[0]==='t')BUCH.t[e[1]|0]=[e[2]|0,e[3]|0];else if(e[0]==='x'){BUCH.n=e[1]|0;BUCH.tag=e[2]|0}});return BUCH}
function sichern(){if(PROBE)return;var S=root.AT3SPIELSTAND,l=[],k,H=BUCH;if(!S||!S.untenLage||!H)return;for(k in H.b)l.push(['b',+k,H.b[k][0],H.b[k][1]]);for(k in H.t)l.push(['t',+k,H.t[k][0],H.t[k][1]]);if(l.length||H.n)l.push(['x',H.n,H.tag,0]);S.untenLage(SPUR,l.length?l:null)}
function schmutz(nr){var e=buch().b[nr],n=e?e[0]:0,s=0;while(s<3&&n>=STUFEN[s])s++;return s}
// Läuft einmal je Sekunde, rechnet aber nur bei neuer Meldung des Weltkerns
function merke(){var G=glad();if(!G||!G.per||!G.kh||G===VORG)return;var H=buch(),h=heute(G),neu=false,L=alle(),da={},tage;VORG=G;
 if(H.tag<0||H.tag>h){H.tag=h;neu=L.length>0}
 tage=Math.min(60,h-H.tag);if(tage>0){if(Math.floor(h/JAHR)!==Math.floor(H.tag/JAHR))for(var k in H.b)H.b[k][0]=0;H.tag=h;neu=neu||L.length>0||Object.keys(H.b).length>0}
 L.forEach(function(x){var e=H.b[x.b.nr];da[x.pid]=1;if(!e){e=H.b[x.b.nr]=[0,0];neu=true}if(e[1]!==x.pid){e[1]=x.pid;neu=true}if(tage>0)e[0]+=tage;if(H.t[x.b.nr]){delete H.t[x.b.nr];neu=true}});
 // Wer fehlt ganz? Nur wer hier zuletzt lag, ist eine Frage an das Totenbuch wert
 if(VOR){var weg=[],nr;for(nr in H.b)if(H.b[nr][1]&&VOR[H.b[nr][1]]&&!G.per[H.b[nr][1]])weg.push(+nr);if(weg.length)tote(weg)}
 VOR={};for(var id in G.per)VOR[id]=1;if(neu)sichern()}
function tote(betten){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern(),H=buch();
 function setze(L){var neu=false;betten.forEach(function(nr){var e=H.b[nr];if(!e||BUCH!==H)return;L.forEach(function(t){if(t&&t.p===e[1]){H.t[nr]=[t.t|0,e[1]];neu=true}})});if(neu){sichern();FAELLIG=true}}
 if(PROBE){setze(PROBE.tote||[]);return}if(!k||!k.leute)return;
 k.leute({frage:'toten',ab:0,n:1}).then(function(r){var n=r&&r.toten&&r.toten.zahl|0;return n?k.leute({frage:'toten',ab:Math.max(0,n-60),n:60}):null}).then(function(r){if(r&&r.toten)setze(r.toten.L||[])},function(){})}
root.addEventListener('at3:l4u',function(){BUCH=null;VOR=VORG=null});
root.setInterval(function(){if(!D.hidden)merke()},1000);

// ══════ Der Patient: stehende 1.0-Figur verbinden, Augen schließen, hinlegen ══════
var FW=64,FH=36,MY=18;      // ein Bild: Kopf links, Körpermitte in Zeile MY
var LEINEN=['#e2d8b8','#c9bd97','#a89a74'],NASS=['#8e2a20','#6a1c14'];
var ZWEIG={lua:['lua','lfa','lh'],rua:['rua','rfa','rh'],lfa:['lfa','lh'],rfa:['rfa','rh'],lt:['lt','lsh','lf'],rt:['rt','rsh','rf'],lsh:['lsh','lf'],rsh:['rsh','rf']};
// Höhe über dem Fuß in Einheiten der 1.0-Figur (180 cm = 86), Seite −1 links im Bild, 1 rechts, 0 Mitte
var STELLE={head:[74,81,0],neck:[60,64,0],chest:[46,55,0],belly:[36,43,0],ls:[54,60,-1],rs:[54,60,1],lua:[46,54,-1],rua:[46,54,1],lfa:[36,44,-1],rfa:[36,44,1],lh:[29,35,-1],rh:[29,35,1],lt:[17,24,-1],rt:[17,24,1],lsh:[6,13,-1],rsh:[6,13,1],lf:[0,4,-1],rf:[0,4,1]};
var STUMPF={ls:[54,60],lua:[52,58],lfa:[45,50],lh:[35,39],lt:[23,28],lsh:[13,17],lf:[4,8]};
function wunden(g){var L=[],id,p,B0=g&&g.body||{};for(id in STELLE){p=B0[id];if(!p)continue;if(p.missing){var o=Object.keys(ZWEIG).some(function(w){return w!==id&&ZWEIG[w].indexOf(id)>0&&B0[w]&&B0[w].missing}),s=STUMPF['l'+id.slice(1)];if(!o&&s)L.push({id:id,w:999,stumpf:1,u:s,seite:STELLE[id][2],nass:p.hp!=null&&p.bleed>0||g.stump==='blood'});continue}
  if(p.fracture||p.bleed>0||p.internal||p.hp<45)L.push({id:id,w:(p.fracture?200:0)+(p.bleed>0?120:0)+(p.internal?100:0)+100-p.hp,u:STELLE[id],seite:STELLE[id][2],nass:p.bleed>0||p.hp<25,schiene:!!p.fracture&&id!=='head'})}return L.sort(function(a,b){return b.w-a.w}).slice(0,5)}      // höchstens fünf, sonst sieht man vor lauter Verband den Mann nicht
function bildAusStreifen(b,g){var c=L4._leinwand(b.cw,b.ch),k=c.getContext('2d',{willReadFrequently:true});k.drawImage(b.bild,8*b.cw,0,b.cw,b.ch,0,0,b.cw,b.ch);var q=k.getImageData(0,0,b.cw,b.ch),d=q.data,W=b.cw,H=b.ch,ax=b.ax,ay=b.ay,x,y,o,oben=H,E=.6*Math.max(140,Math.min(215,g&&g.height||180))/180;
 for(o=3;o<d.length;o+=4)d[o]=d[o]<150?0:255;      // Schatten am Boden weg
 for(y=0;y<H&&oben===H;y++)for(x=0;x<W;x++)if(d[(y*W+x)*4+3]){oben=y;break}
 function farbe(x,y,c){o=(y*W+x)*4;d[o]=parseInt(c.slice(1,3),16);d[o+1]=parseInt(c.slice(3,5),16);d[o+2]=parseInt(c.slice(5,7),16)}
 // Augen: heller Punkt neben einem dunklen in jeder Gesichtshälfte (Haare fallen heraus, weil dort nichts Dunkles danebenliegt)
 var augen=[],kopf=Math.round(ay-78*E),kinn=Math.round(ay-64*E);
 [[-6,0],[1,8]].forEach(function(h){var best=0,bx=0,by=0;for(y=Math.max(oben+2,kopf);y<=kinn-3;y++)for(x=ax+h[0];x<ax+h[1];x++){o=(y*W+x)*4;if(x<1||x>=W-1||!d[o+3])continue;var hell=Math.min(d[o],d[o+1],d[o+2])-.8*(Math.max(d[o],d[o+1],d[o+2])-Math.min(d[o],d[o+1],d[o+2])),l=d[o-4]+d[o-3]+d[o-2],r=d[o+4]+d[o+5]+d[o+6],w=hell-Math.min(l,r)*.45;if(hell>70&&Math.min(l,r)<330&&w>best){best=w;bx=x;by=y}}if(best>0)augen.push([bx,by])});
 if(augen.length===2&&Math.abs(augen[0][1]-augen[1][1])>2)augen.length=0;
 // Verbände: nur auf vorhandenen Körperpunkten, darum passen sie immer
 wunden(g).forEach(function(w){var y0=Math.round(ay-w.u[1]*E),y1=Math.round(ay-w.u[0]*E),bein=/^.(t|sh|f)$/.test(w.id),lr=w.seite,x0=lr<0?0:lr>0?ax+(bein?1:4):ax-(w.id==='head'||w.id==='neck'?12:6),x1=lr<0?ax-(bein?0:5):lr>0?W:ax+(w.id==='head'||w.id==='neck'?12:7);
  for(y=Math.max(0,y0);y<=Math.min(H-1,y1);y++){var links=-1,rechts=-1;for(x=Math.max(0,x0);x<Math.min(W,x1);x++){o=(y*W+x)*4;if(!d[o+3])continue;if(links<0)links=x;rechts=x;var rand=y===y0||y===y1;farbe(x,y,rand?LEINEN[2]:LEINEN[((y-y0+(x>>2))>>1)&1])}
   if(links<0)continue;if(w.schiene&&(rechts-links>1)){farbe(links,y,'#6b4a26');farbe(rechts,y,'#8a6236')}
   var m=(links+rechts)>>1,h=y1-y0;if(w.nass&&y>y0+(h>>2)&&y<y1-(h>>3))for(x=m-1;x<=m+1;x++)if(x>=links&&x<=rechts)farbe(x,y,NASS[(x+y)&1]);if(w.stumpf&&y>=y1-1)for(x=links;x<=rechts;x++)farbe(x,y,NASS[x&1])}});
 c.width=0;return{d:d,W:W,H:H,ax:ax,ay:ay,oben:oben,augen:augen}}
var DECKE=[['#6b4a3a','#85604a','#4d3428'],['#4f5a4a','#67745f','#394236'],['#4d5566','#667088','#373d4b'],['#7a6a44','#94835a','#574b30']];
function legen(g,F,o){   // o: {guete, seed, beinWeg}; drei Bilder nebeneinander: Augen zu, eingeatmet, wach
 var lang=F?F.ay-F.oben+1:52,q=F&&lang>57?57/lang:1,bein=o.beinWeg;
 for(var n=0;n<3;n++){g.save();g.beginPath();g.rect(n*FW,0,FW,FH);g.clip();g.translate(n*FW,0);
  if(F){var c=L4._leinwand(FW+8,FH),k=c.getContext('2d'),q2=k.createImageData(FW+8,FH),z=q2.data,x,y,s,t,zu={};
   if(n<2)F.augen.forEach(function(a){for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++)zu[(a[1]+j)*F.W+a[0]+i]=[a,j]});
   for(y=F.oben;y<=Math.min(F.H-1,F.ay+2);y++)for(x=0;x<F.W;x++){s=(y*F.W+x)*4;if(!F.d[s+3])continue;var X1=y-F.oben,Y1=MY-(x-F.ax),u=zu[y*F.W+x],r=F.d[s],gg=F.d[s+1],b=F.d[s+2];if(n===1&&X1>13&&X1<26)Y1--;      // Brust hebt sich
     if(u){var a=u[0],hz=((a[1]-3)*F.W+a[0])*4,f=u[1]===1?.5:.95;hz=((a[1]+2)*F.W+a[0])*4;r=F.d[hz]*f;gg=F.d[hz+1]*f;b=F.d[hz+2]*f}
     if(X1<0||X1>=FW+8||Y1<0||Y1>=FH)continue;t=(Y1*(FW+8)+X1)*4;z[t]=r;z[t+1]=gg;z[t+2]=b;z[t+3]=255}
   k.putImageData(q2,0,0);g.imageSmoothingEnabled=q<1;if(q<1)g.drawImage(c,2,MY-MY*q,(FW+8)*q,FH*q);else g.drawImage(c,2,0);c.width=0;g.imageSmoothingEnabled=false}
  else{R(g,4,10,13,15,O);R(g,5,11,11,13,'#b58a5e');R(g,5,11,4,13,'#4a3424');R(g,17,9,38,18,O);R(g,18,10,36,16,'#6f8a86')}
  decke(g,o,n===1?1:0,bein);g.restore()}}
// Decke je Bettstufe: keine, Lumpen über der Hüfte, Wolldecke, Laken. Fehlt ein Bein, liegt sie nur über der Hüfte, damit man den Stumpf sieht
function decke(g,o,hub,bein){var s=o.seed,q=o.guete,i,x;if(q===0){for(i=0;i<26;i++){x=18+hs(i,1,s)*40;R(g,Math.round(x),MY-7+Math.round(hs(i,2,s)*17),4+(i&3),1,['#a08c52','#8a7a4a','#b59f60','#6f6138'][i&3])}return}
 var x0=q===1?31:q===2?29:21,x1=q===1?43:q===2?52:58,f=q===3?['#f1ecdc','#fffdf2','#c9c1a8']:q===1?['#5d5a4c','#7d7966','#46443a']:DECKE[(hs(s,3,12)*4)|0];if(bein&&q>1){x0=q===3?21:27;x1=39}
 for(x=x0;x<x1;x++){var u=(x-x0)/(x1-x0),ob=MY-10-(hs(x>>2,s,13)>.6?1:0)-(q===3&&x<30?hub:0)+(x===x0||x===x1-1?1:0)+(u>.75&&x>46?-1:0),un=MY+9+(q===1?(hs(x,s,14)*3|0):hs(x>>1,s,15)>.7?1:0);R(g,x,ob-1,1,1,O);R(g,x,ob,1,un-ob,f[0]);R(g,x,ob,1,2,f[1]);R(g,x,un-2,1,2,f[2]);R(g,x,un,1,1,O);if((x+s)%7===0)R(g,x,ob+3,1,un-ob-5,f[2])}
 R(g,x0,MY-9-(q===3?hub:0),q===3?4:2,18,f[1]);R(g,x0+(q===3?4:2),MY-8,1,16,f[2]);
 if(q===1){R(g,x0+4,MY-3,5,4,'#5a1712');R(g,x0+5,MY+1,2,2,'#5a1712')}if(q===2&&hs(s,5,12)>.4){R(g,x0+7,MY-1,6,5,DECKE[(s+1)%4][1]);R(g,x0+6,MY-1,1,1,KREIDE);R(g,x0+13,MY+3,1,1,KREIDE)}if(q===3){R(g,x1-9,MY+3,5,4,'rgba(120,96,30,.7)');R(g,x1-13,MY+6,3,2,'rgba(122,32,24,.8)')}}

// ══════ Bett: Malerei aus KH1, darauf Schmutz und Umriss ══════
var BL=14,BO=66,BW=108,BH=74,LAGEY=[-14,-23,-24,-25];      // LAGEY: Körpermitte über der Fußlinie je Bettstufe
var FL=[[29,-12,30,9],[28,-22,27,7],[28,-21,27,8],[29,-19,27,8]];      // Liegefläche: Mitte, halbe Breite, halbe Höhe
function klecks(g,x,y,r,s,c){for(var d=-r;d<=r;d++){var w=Math.round(r*1.35*Math.sqrt(Math.max(0,1-d*d/(r*r)))-hs(d,s,3)*1.6);if(w>0)R(g,Math.round(x-w),Math.round(y+d*.6),2*w,1,c)}}
function schmutzMalen(g,q,n,s){var f=FL[q],i;if(!n)return;
 for(i=0;i<n*2;i++)klecks(g,f[0]+(hs(i,1,s)-.5)*1.7*f[2],f[1]+(hs(i,2,s)-.5)*1.5*f[3],3+(hs(i,3,s)*(1+n)|0),s+i,['rgba(120,96,30,.55)','rgba(90,23,18,.6)','rgba(74,60,20,.6)'][i%3]);
 if(n>1){for(i=0;i<10*n;i++)R(g,Math.round(f[0]+(hs(i,4,s)-.5)*2*f[2]),Math.round(f[1]+(hs(i,5,s)-.3)*2*f[3]),2,1,['#4a5a38','#5b6a26','#33402b'][i%3]);for(i=0;i<n*2;i++){var x=Math.round(f[0]+(hs(i,6,s)-.5)*1.7*f[2]);R(g,x,f[1]+f[3],1,3+(hs(i,7,s)*5|0),i&1?'#6a1c14':'#5b6a26')}}
 if(n>2){klecks(g,30,2,17,s,'#1c2412');klecks(g,30,2,14,s+1,'#39451e');R(g,20,1,7,1,'#7d8c42');R(g,36,3,4,1,'#7d8c42');      // etwas läuft darunter hervor
  [[2,-2],[7,0],[51,-1]].forEach(function(p,j){R(g,p[0]-1,p[1]-5,5,3,O);R(g,p[0],p[1]-5,3,2,j&1?'#a86a3a':'#c9a27a');R(g,p[0]+1,p[1]-3,1,3,'#d8cdaa')});      // Pilze am Bettfuß
  R(g,44,-3,8,2,'#d8d0b6');R(g,43,-4,2,2,'#d8d0b6');R(g,51,-2,2,2,'#d8d0b6')}}
function umrissMalen(g,q,s){var f=FL[q],y=f[1],P=[[0,-5,11,10],[11,-2,4,4],[14,-7,17,13],[15,-10,16,2],[15,7,15,2],[31,-6,25,4],[31,2,24,4]];P.forEach(function(p){R(g,1+p[0],y+p[1],p[2],p[3],'rgba(40,20,12,.62)')});
 function drin(a,b){return P.some(function(p){return a>=p[0]&&a<p[0]+p[2]&&b>=p[1]&&b<p[1]+p[3]})}      // Kreide nur am äußeren Rand der ganzen Gestalt
 for(var b=-12;b<13;b++)for(var a=-1;a<58;a++)if(!drin(a,b)&&(drin(a+1,b)||drin(a-1,b)||drin(a,b+1)||drin(a,b-1))&&hs(a>>1,b>>1,s)>.1)R(g,1+a,y+b,1,1,'rgba(240,235,222,.95)')}
function schildchen(g,x,y,zl){var Z=root.L4MARKT&&root.L4MARKT.werk;if(!Z||!Z.klein)return;var w=Math.max.apply(null,zl.map(function(z){return Z.kleinB(z)}))+6,h=zl.length*7+3;x=Math.round(x-w/2);R(g,x,y,w,h,O);R(g,x+1,y+1,w-2,h-2,'#cbb583');R(g,x+1,y+1,w-2,1,'#efe0b4');zl.forEach(function(z,i){Z.klein(g,z,x+(w>>1),y+2+i*7,'#7a2018')})}
function tief(g,w,h){if(!STAT)return;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';R(g,0,0,w,h,'rgba(70,58,20,.16)');R(g,0,0,w,h,'rgba(5,6,10,'+Math.min(.5,.05+STAT*.13).toFixed(2)+')');g.restore()}      // gleiches Dunkel wie krankenhaus.js ton()
function bettNeu(s){var st=schmutz(s.nr),u=!s.pid&&!!buch().t[s.nr],k=s.guete+'|'+st+'|'+u;if(k===s.bk)return;s.bk=k;var id='kh4-bett-'+s.i,alt=s.bild,x=s.b.x,y=s.b.y;if(alt){K.entferne(id);if(alt.img)alt.img.width=0}
 s.bild=K.bild({id:id,x:x-BL,y:y-BO,w:BW,h:BH,fy:y,fuss:{x:x-4,y:y-22,w:66,h:22},male:function(g){X.bettMalen(g,s.guete,BL,BO,s.i*13+5);g.translate(BL,BO);schmutzMalen(g,s.guete,st,s.nr*7+3);if(u){umrissMalen(g,s.guete,s.nr);schildchen(g,30,s.guete===3?-58:-52,['VACANT','(RECENTLY)'])}tief(g,BW,BH)}});
 K.ort({id:'kh-bett-'+s.i,name:'',sub:'',rect:{x:x-10,y:y-46,w:88,h:62},platzhalter:false,tuer:{x:x+28,y:y+20},anker:{x:x+28,y:y-50}})}
function kurzname(n){var t=String(n||'').split(' ');return t[0].slice(0,11)+(t[1]?' '+t[1][0]+'.':'')}
function nameNeu(s){var p=s.pid&&s.p,k=(s.i+1)+(p?' '+kurzname(p.name):'');if(k===s.nk)return;s.nk=k;var id='kh4-name-'+s.i,c=L4._leinwand(192,24),g=c.getContext('2d');g.font='18px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(10,8,6,.55)';g.fillText(k,97,14,186);g.fillStyle=p?'#e8e2d2':'rgba(216,210,196,.6)';g.fillText(k,96,12,186);
 if(s.name){var a=s.name;K.entferne(id);a.img.width=0}s.name=K.bild({id:id,x:s.b.x-20,y:s.b.y+2,w:96,h:12,ebene:'hinten',flach:true,img:c});s.name._eigen=1}

// ══════ Etage: Plätze, Abgleich mit dem Weltkern, Bewegung ══════
var K=null,STAT=0,S=[],LAUF=[],SCHLANGE=[],TAFEL=null,ALTG=null,FAELLIG=false,NUM=0,FERN=null,uhr=0,OFFEN='';
function belegung(){var o={};alle().forEach(function(x){if(Math.floor(x.b.nr/JE)===STAT)o[x.b.nr%JE]=x});return o}
function schluessel(s){return s.pid+'|'+(s.p.gv|0)+'|'+s.guete}
function patAn(s){var x=s.b.x,y=s.b.y,q=s.guete;if(!s.c)s.c=U.leinwand(FW*3,FH);s.k='';malen(s,s.F||null);
 var r=[{x:x-2,y:y-34,w:66,h:40},{x:x-2,y:y-44,w:78,h:40},{x:x-2,y:y-52,w:66,h:50},{x:x-2,y:y-46,w:82,h:42}][q];
 K.leben({id:'kh4-pat-'+s.i,rect:r,fps:FERN?.5:4,ebene:'sortiert',fy:y+.02,male:function(g,t){patMalen(g,s,t)}})}
function patWeg(s){K.entferne('kh4-pat-'+s.i)}
function malen(s,F){var g=s.c.getContext('2d'),B0=s.g&&s.g.body||{};g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,FW*3,FH);legen(g,F,{guete:s.guete,seed:s.pid*17+s.i,beinWeg:['lt','rt','lsh','rsh','lf','rf'].some(function(k){return B0[k]&&B0[k].missing})});tief(g,FW*3,FH);M.backen++}
function patMalen(g,s,t){var x=s.b.x,y=s.b.y,q=s.guete;if(s.liegt&&s.c){var hp=s.p.hp,ph=s.i*.73,per=hp<20?1.6:hp<55?2.6:3.4,a=(t+ph)%per<per*.42?1:0;
   if(hs(Math.floor((t+ph*3)/3.2),s.pid,41)<(hp<20?.12:hp<40?.35:.6)&&(t+ph)%2.9>.25)a=2;      // wach, mit Lidschlag; wer fast tot ist, selten
   g.drawImage(s.c,a*FW,0,FW,FH,x-2,y+LAGEY[q]-MY,FW,FH)}
 if(FERN)return;
 if(q===0){var u=(t%7)/7;if(u>.55&&u<.85){var px=Math.round(x+10+(u-.55)*110),d=Math.floor(t*4)&1;R(g,px,y-3-d,8,3,'#6f6138');R(g,px+1,y-4-d,6,2,'#b59f60')}}      // das Stroh bewegt sich
 else if(q===1){var v=(t+s.i)%2.5;if(v<.5)R(g,x+71,Math.round(y-28+v*v*60),1,3,'#8a9a3a')}
 else if(q===2)for(var i=0;i<3;i++){var p=t*(2.4+i*.7)+i*2+s.i;R(g,Math.round(x+28+Math.sin(p)*20),Math.round(y-41+Math.cos(p*1.4)*7),1,1,'#120d09')}
 else kerze(g,x+70,y-29,t,s.i)}
function kerze(g,x,y,t,s){var f=hs(Math.floor(t*4),s,71),h=4+(f*3|0);R(g,x-3,y-h-1,7,h+2,'rgba(255,190,90,.14)');R(g,x-1+(f>.75?1:0),y-h,2,h,'#f09a2c');R(g,x-(f>.5?1:0),y-h+2,1,h-2,'#fbe7a0')}
function leerLicht(s){var id='kh4-licht-'+s.i;K.entferne(id);if(!s.pid&&s.guete===3)K.leben({id:id,rect:{x:s.b.x+64,y:s.b.y-40,w:14,h:14},fps:FERN?.5:4,ebene:'sortiert',fy:s.b.y+.02,male:function(g,t){kerze(g,s.b.x+70,s.b.y-29,t,s.i)}})}
// Figuren in Vierergruppen aus dem Kampfkern, Schwerste zuerst; ein Bild entsteht nur bei neuem Datenstand
function bilderLaden(){var nr=NUM,off=S.filter(function(s){return s.pid&&s.fk!==s.pid+'|'+(s.p.gv|0)}).sort(function(a,b){return a.p.hp-b.p.hp});if(!off.length||bilderLaden.an)return;bilderLaden.an=nr;off=off.slice(0,4);
 var keys=off.map(function(s){return s.pid+'|'+(s.p.gv|0)});
 daten(off.map(function(s){return s.pid})).then(function(L){if(nr!==NUM)return null;var ix={};L.forEach(function(e){if(e&&e.g)ix[e.pid]=e.g});off.forEach(function(s,i){if(!ix[s.pid])s.fk=keys[i]});var w=off.filter(function(s){return ix[s.pid]});return w.length?frage(w.map(function(s){return{id:s.pid,g:ix[s.pid]}})).then(function(r){return{r:r,ix:ix}}):null})
 .then(function(a){bilderLaden.an=0;if(!a){if(nr!==NUM&&K)bilderLaden();return}M.kernMs=a.r.ms;var todo=(a.r.bilder||[]).slice();(function naechstes(){var b=todo.shift();if(!b){if(K)bilderLaden();return}if(nr!==NUM||!K){zu(b);naechstes();return}
    off.forEach(function(s,i){if(s.pid!==b.id||keys[i]!==s.pid+'|'+(s.p.gv|0)||s.fk===keys[i])return;s.g=a.ix[b.id];s.F=bildAusStreifen(b,s.g);s.fk=keys[i];if(s.c)malen(s,s.F);M.bilder++});zu(b);root.setTimeout(naechstes,0)})();
   off.forEach(function(s,i){if(!(a.r.bilder||[]).some(function(b){return b&&b.id===s.pid}))s.fk=keys[i]})},
  function(e){M.fehler=String(e&&e.message||e);root.setTimeout(function(){bilderLaden.an=0;if(K)bilderLaden()},4000)})}
function zu(b){if(b&&b.bild&&b.bild.close)try{b.bild.close()}catch(x){}}

function setze(s,x){s.pid=x?x.pid:0;s.p=x?x.p:null;if(x)s.guete=x.b.guete;s.liegt=!!x;s.fk='';s.F=null;s.g=null}
function abgleich(erst){var G=glad(),O2=belegung(),ruhig=erst||FERN;ALTG=G;FAELLIG=false;M.abgleiche++;
 S.forEach(function(s){var x=O2[s.i],alt=s.pid,altP=s.p;
  if((x?x.pid:0)!==alt){laufWeg(alt);laufWeg(x&&x.pid);if(alt){patWeg(s);if(!ruhig&&G.per[alt]&&!G.per[alt].bett)losgehen({pid:alt,p:altP,s:s,raus:true})}
   if(x&&alt===0||x&&alt){setze(s,x);if(!ruhig&&LAUF.length+SCHLANGE.length<4){s.liegt=false;losgehen({pid:x.pid,p:x.p,s:s})}patAn(s)}else setze(s,null)}
  else if(x){s.p=x.p;if(s.guete!==x.b.guete){if(ruhig||LAUF.some(function(f){return f.pid===s.pid})){s.guete=x.b.guete;patAn(s)}else umzug(s,x.b.guete)}}
  if(!s.umzug)bettNeu(s);nameNeu(s);leerLicht(s)});
 tafelNeu();bilderLaden();karteNeu()}
// Gehen: Treppe → Bett oder Bett → Treppe auf dem Wegnetz von KH1
function losgehen(o){o.seit=0;SCHLANGE.push(o)}
function streifen(pid){var LL=root.L4LEUTE,b=LL&&LL.bild&&LL.bild(pid);return b&&b.bild?b:null}      // Gehbild der Originalfigur aus SF5
// Los geht es erst mit dem echten Gehbild; kommt keines (Regel: keine Ersatzfiguren), liegt er nach WARTEN Sekunden einfach da
var WARTEN=6;
function warten(dt){var LL=root.L4LEUTE,o=SCHLANGE[0];o.seit+=dt;if(streifen(o.pid)){if(LAUF.length<3&&(!LAUF.length||LAUF[LAUF.length-1].s2>40))starte(SCHLANGE.shift())}else if(o.seit>WARTEN){SCHLANGE.shift();fertig(o)}else{if(o.frag==null||o.seit-o.frag>.5){o.frag=o.seit;if(LL&&LL.nahe)LL.nahe(SCHLANGE.map(function(q){return q.pid}))}}}
function laufWeg(pid){if(!pid)return;SCHLANGE=SCHLANGE.filter(function(o){return o.pid!==pid});LAUF=LAUF.filter(function(f){if(f.pid!==pid)return true;K.entferne(f.fig.id);return false})}
function starte(o){var w=X.weg('treppauf','bett-'+o.s.i);if(!w||w.length<2){fertig(o);return}w=w.map(function(p){return[p.x,p.y]});if(o.raus)w.reverse();o.w=w;o.k=0;o.d=0;o.s2=0;o.fig=U.figur({id:'kh4-lauf-'+o.pid,x:w[0][0],fy:w[0][1],name:o.p.name,tippen:function(){akte(o.pid)}});LAUF.push(o)}
function fertig(o){if(!o.raus&&o.s.pid===o.pid){o.s.liegt=true;K.neuZeichnen()}}
function laufen(dt){for(var i=LAUF.length-1;i>=0;i--){var o=LAUF[i],f=o.fig,a=o.w[o.k],z=o.w[o.k+1],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1,v=(o.p.hp<30&&!o.raus?24:36)*dt;f.b=streifen(o.pid)||f.b;f.aus=!f.b;o.d+=v;o.s2+=v;
   while(o.d>=l){o.d-=l;o.k++;if(o.k>=o.w.length-1)break;a=o.w[o.k];z=o.w[o.k+1];l=Math.hypot(z[0]-a[0],z[1]-a[1])||1}
   if(o.k>=o.w.length-1){K.entferne(f.id);LAUF.splice(i,1);fertig(o);continue}
   var u=o.d/l;f.x=Math.round(a[0]+(z[0]-a[0])*u);f.y=f.fy=Math.round(a[1]+(z[1]-a[1])*u);f.col=Math.floor(o.s2/4.5)%8;if(Math.abs(z[0]-a[0])>2)f.row=z[0]<a[0]?1:0}}
// Besserung: aufstehen, das Bett wird im Staub getauscht, wieder hinlegen
function umzug(s,q){var x=s.b.x,y=s.b.y,t0=0,nr=NUM,id='kh4-umzug-'+s.i,f=streifen(s.pid);s.umzug=true;s.liegt=false;if(f)U.figur({id:id+'-er',x:x+28,fy:y+26,name:s.p.name,bild:f});
 K.leben({id:id,rect:{x:x-26,y:y-70,w:118,h:84},fps:15,ebene:'sortiert',fy:y+.5,male:function(g,t){if(!t0)t0=t;var u=t-t0-.5,i;if(u<0||u>2)return;for(i=0;i<16;i++){var a=hs(i,1,s.i)*6.28,r=12+u*22*hs(i,2,s.i),w=Math.round((1-Math.abs(u-1))*17*(.5+hs(i,3,s.i)*.6));if(w>1){var px=Math.round(x+28+Math.cos(a)*r*1.7-w/2),py=Math.round(y-20+Math.sin(a)*r*.8-u*7-w/2);R(g,px,py,w,w,['#a89a80','#c0b398','#8d8069'][i%3]);R(g,px+1,py+1,w-2,2,'#d4c9ae')}}}});
 root.setTimeout(function(){if(nr!==NUM||!K)return;s.umzug=false;s.guete=q;if(s.pid){patAn(s);s.liegt=false}bettNeu(s);leerLicht(s)},1500);
 root.setTimeout(function(){if(nr!==NUM||!K)return;K.entferne(id);K.entferne(id+'-er');if(s.pid&&!LAUF.some(function(o){return o.pid===s.pid}))s.liegt=true;K.neuZeichnen()},2900)}

// ══════ Eine neue Etage öffnet sich: Bretter fliegen, Staub ══════ (Schacht wie LAGE.wards.loch in krankenhaus.js)
var LX=562,LY=474,LW=156,LH=58;
function aufreissen(){var N=9,id='kh4-bretter',t0=0,nr=NUM,P=[],i;for(i=0;i<N;i++)P.push({x:LX-4+i*18,ab:.7+i*.24+hs(i,1,95)*.16,vx:(i-4)*16+(hs(i,2,95)-.5)*40,vy:-150-hs(i,3,95)*70,dr:(hs(i,4,95)-.5)*9,f:['#5c4428','#664b2c','#523b22','#6e5232'][i&3]});
 K.fokus({x:LX+LW/2,y:LY},Math.max(.9,K.kamera().z));K.zeige({x:LX+LW/2,y:LY-50},T('auf.ruf'),{ms:5200});
 K.leben({id:id,rect:{x:LX-120,y:LY-190,w:LW+240,h:LH+240},fps:30,ebene:'oben',male:function(g,t){if(!t0)t0=t;var u=t-t0;P.forEach(function(p,j){var v=u-p.ab,z=v<0&&v>-.35?((Math.floor(t*30)&1)*2-1):0;if(v<0){R(g,p.x+z,LY-5,17,LH+12,'#150d07');R(g,p.x+1+z,LY-4,15,LH+10,p.f);R(g,p.x+1+z,LY-4,1,LH+10,'rgba(255,225,170,.16)');R(g,p.x+7+z,LY+2,2,2,'#6a6b71');return}
    if(v<1.5){g.save();g.translate(p.x+8+p.vx*v,LY+LH/2+p.vy*v+190*v*v);g.rotate(p.dr*v);R(g,-8,-34,17,68,'#150d07');R(g,-7,-33,15,66,p.f);g.restore()}
    for(var k=0;k<4;k++){var w=Math.round((1-v/1.1)*13*(.5+hs(j,k,97)*.6));if(w>1)R(g,Math.round(p.x+8+(hs(j,k,98)-.5)*60*v-w/2),Math.round(LY+LH-8-hs(k,j,99)*46*v-w/2),w,w,['#a89a80','#c0b398','#8d8069'][k%3])}})}});
 root.setTimeout(function(){if(nr===NUM&&K)K.entferne(id)},5000)}
function etagen(){var G=glad();return Math.max(1,G&&G.kh&&G.kh.n|0||1)}

// ══════ Wandtafel ══════
var TF={x:366,y:70,w:132,h:52};
function tafelNeu(){var n=0,frei=0,arg=null,i;S.forEach(function(s,j){if(s.pid){n++;if(!arg||s.p.hp<arg.p.hp)arg=s}else if(!frei)frei=j+1});
 var z=[T('tafel.z1',{n:n,m:JE}),arg?T('tafel.z2',{n:kurzname(arg.p.name)}):T('tafel.leer'),frei?T('tafel.z3',{n:frei}):T('tafel.voll')],k=z.join('|');if(TAFEL&&TAFEL.k===k)return;var alt=TAFEL&&TAFEL.b,c=L4._leinwand(TF.w*2,TF.h*2),g=c.getContext('2d');
 R(g,0,2,TF.w*2,TF.h*2-2,O);R(g,2,4,TF.w*2-4,TF.h*2-8,HOLZ[0]);R(g,2,4,TF.w*2-4,2,HOLZ[3]);R(g,8,10,TF.w*2-16,TF.h*2-20,'#27332d');for(i=0;i<40;i++)R(g,12+hs(i,1,7)*(TF.w*2-40),14+hs(i,2,7)*(TF.h*2-30),6+hs(i,3,7)*14,2,'rgba(216,210,196,.05)');
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e6c96a';g.font='18px '+SCHR;g.fillText(T('tafel.kopf'),TF.w,23,TF.w*2-24);g.fillStyle=KREIDE;g.font='17px '+SCHR;z.forEach(function(t,j){g.fillText(t,TF.w,44+j*20,TF.w*2-24)});R(g,TF.w*2-44,TF.h*2-9,16,4,'#e8e2d2');
 if(STAT)tief(g,TF.w*2,TF.h*2);if(alt){K.entferne('kh4-tafel');alt.img.width=0}TAFEL={k:k,b:K.bild({id:'kh4-tafel',x:TF.x,y:TF.y,w:TF.w,h:TF.h,fy:144.5,flach:true,img:c})};TAFEL.b._eigen=1}

// ══════ Anmelden ══════
var WARTET=null;      // Akte, die nach dem Etagenwechsel aufgehen soll
function an(k,n){ende();K=k;STAT=n;NUM++;FERN=k.kamera().z<.5;
 S=X.PLAETZE.wards.betten.map(function(b,i){var q=i%4,l=i>11&&!q?736:b.x-26,r=i<12&&q===3?534:i>11&&!q?830:b.x+104;K.gehkarte.setze({x:l,y:b.y-26,w:r-l,h:27},2);      // halbe Figur Abstand, am Mittelgang nur bis zum Weg
  return{i:i,nr:n*JE+i,b:b,guete:b.guete,pid:0,p:null,liegt:false,bk:'',nk:'',fk:''}});
 merke();K.ort({id:'kh4-tafel-ort',name:'',sub:'',rect:{x:TF.x-2,y:TF.y-2,w:TF.w+4,h:TF.h+4},platzhalter:false,tuer:{x:TF.x+TF.w/2,y:166}});abgleich(true);
 U.takt(function(dt){if(!K)return;uhr+=dt;if(LAUF.length)laufen(dt);if(SCHLANGE.length)warten(dt);if(uhr<.5)return;uhr=0;var f=K.kamera().z<.5;if(f!==FERN){FERN=f;K.lebendes().forEach(function(l){if(/^kh4-(pat|licht)/.test(l.id))l.fps=f?.5:4});K.neuZeichnen()}
  if(glad()!==ALTG||FAELLIG)abgleich(false);if(OFFEN&&!offeneKarte())OFFEN=''});
 var H=buch(),e=etagen();if(n+2<=e&&H.n<n+2&&n+2===e){H.n=e;sichern();var nr=NUM;root.setTimeout(function(){if(nr===NUM&&K)aufreissen()},700)}
 if(WARTET){var w=WARTET;WARTET=null;root.setTimeout(function(){if(K)akte(w,true)},60)}}
function ende(){K=null;NUM++;S=[];LAUF=[];SCHLANGE=[];TAFEL=null;ALTG=null;OFFEN='';uhr=0;bilderLaden.an=0}
root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='krankenhaus')ende()});
root.addEventListener('kh:etage',function(e){if(!/^wards/.test(e.detail&&e.detail.id||''))ende()});

// ══════ Krankenakte ══════
function stil(){if(D.getElementById('kh4Stil'))return;var s=D.createElement('style');s.id='kh4Stil';s.textContent='#ludus4 .kh4Bild{display:block;width:189px;height:105px;max-width:100%;margin:0 auto;image-rendering:pixelated}#ludus4 .kh4Akte ul{margin:6px 0;padding:0;list-style:none}#ludus4 .kh4Akte li{padding:4px 0;border-top:1px solid rgba(60,38,22,.3)}#ludus4 .kh4Akte p{margin:4px 0}#ludus4 .kh4Hp{height:10px;border:2px solid #3a2616;background:#d9c391;margin:4px 0}#ludus4 .kh4Hp i{display:block;height:100%;background:#8e2a1c}'+
 '#ludus4 .kh4Filter{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}#ludus4 .kh4Filter select{min-height:44px;width:100%;min-width:0;font:inherit;border:2px solid #3a2616;background:#f3e2b8;color:#2a1a10}#ludus4 .kh4Filter [data-f=sort]{grid-column:1/-1}#ludus4 .kh4Filter label{display:flex;align-items:center;gap:8px;min-height:44px;line-height:1.1}#ludus4 .kh4Filter input{width:22px;height:22px}'+
 '#ludus4 .kh4Zeile{display:block;width:100%;min-height:48px;margin:0 0 5px;padding:5px 8px;border:2px solid #3a2616;background:rgba(255,248,222,.5);color:inherit;font:inherit;text-align:left;cursor:pointer}';D.head.appendChild(s)}
function offeneKarte(){var k=D.querySelector('#ludus4 .l4u .l4karte');return k&&!k.hidden&&/^kh4-/.test(k.dataset.id||'')?k:null}
function eintrag(pid){var G=glad(),p=G&&G.per&&G.per[pid];return p?{pid:+pid,p:p,b:p.bett||null}:null}
function etageVon(nr){return X.idVon(3+Math.floor(nr/JE))}
function tageText(b){return b.tage<0?T(b.grund==='limb'?'nie.limb':'nie.rest'):b.tage===1?T('morgen'):T('tage',{d:b.tage})}
function bettText(b){return T('bett',{b:TX.guete[b.guete],n:b.nr%JE+1,e:3+Math.floor(b.nr/JE)})}
var GEW={head:3,neck:3,chest:3,belly:3};
function befund(g){var L=[],id,p;for(id in TX.koerper){p=g&&g.body&&g.body[id];if(!p)continue;var t=[],w=0;if(p.missing){if(Object.keys(ZWEIG).some(function(z){return z!==id&&ZWEIG[z].indexOf(id)>0&&g.body[z].missing}))continue;t.push(T('w.fehlt'));w=400}
  else{if(p.fracture){t.push(T(p.fracture.skull?'w.schaedel':'w.bruch'));w+=200}if(p.internal){t.push(T('w.innen'));w+=150}if(p.bleed>0){t.push(T('w.blutet'));w+=120}if(p.hp<100-(p.chronic||0))t.push(T(p.hp<25?'w.schwer':p.hp<60?'w.tief':'w.kratzer',{h:Math.round(p.hp)}));if(p.chronic>0){t.push(T('w.dauer',{d:Math.round(p.chronic)}));w+=40}w+=(100-p.hp)*(GEW[id]?1.5:1)}
  if(t.length)L.push({id:id,t:t,w:w,fehlt:!!p.missing,dauer:p.chronic>0&&!p.missing})}return L.sort(function(a,b){return b.w-a.w})}
function akte(pid,fokus,still){var e=eintrag(pid),k,s,g,lauf=++akte.nr;if(!e||!K)return false;stil();
 if(!e.b&&!still&&root.AT3GM8&&root.AT3MANNSEITEN&&root.AT3MANN.auf(+pid,{seite:'body'}))return true;      // GM8
 if(!e.b){X.karte('kh4-akte-'+pid,'<div class="kh4Akte"><b>'+ESC(e.p.name)+'</b><p>'+ESC(T('geht'))+'</p></div>',[[T('knopf.liste'),liste]]);OFFEN='';return true}
 if(Math.floor(e.b.nr/JE)!==STAT){WARTET=pid;return X.gehe(etageVon(e.b.nr))}
 s=S[e.b.nr%JE];if(fokus)K.fokus({x:s.b.x+30,y:s.b.y+40},Math.max(1.1,K.kamera().z));
 if(!still&&root.AT3MANNSEITEN&&root.AT3MANN.auf(+pid,{seite:'body'}))return true;      // GM5: im Spiel zeigt die Seite Body des Gladiatormenüs den Patienten, mit ?gm5=0 die Akte hier
 function zeig(g){if(lauf!==akte.nr||!K)return;var F=g?befund(g):null,kn=[],roll=still&&offeneKarte()?offeneKarte().scrollTop:0;
  if(F&&F.some(function(x){return x.fehlt}))kn.push([T('knopf.tisch'),function(){schicke('table',pid)}]);if(F&&F.some(function(x){return x.dauer}))kn.push([T('knopf.op'),function(){schicke('other',pid)}]);
  if(g&&root.L4KHOP)L4KHOP.angebote(g).forEach(function(a){kn.push([a.name,function(){L4KHOP.oeffne(+pid,a.art)}])});      // KH6b: spätere Operationen auf den freien Plätzen
  kn.push([T('knopf.weiter'),function(){naechster(pid)}],[T('knopf.liste'),liste]);
  k=X.karte('kh4-akte-'+pid,'<div class="kh4Akte"><b>'+ESC(e.p.name)+'</b><br><span class="leise">'+ESC(bettText(e.b))+' · '+ESC(TX.schmutz[schmutz(e.b.nr)])+'</span><canvas class="kh4Bild" width="108" height="60" aria-hidden="true"></canvas><p>'+ESC(T('hp',{h:e.p.hp}))+'</p><div class="kh4Hp"><i style="width:'+Math.max(2,Math.min(100,e.p.hp|0))+'%"></i></div><p>'+ESC(T('grund.'+e.b.grund))+' <b>'+ESC(tageText(e.b))+'</b></p>'+
   (F?'<ul>'+(F.map(function(x){return'<li><b>'+ESC(TX.koerper[x.id])+'</b>: '+ESC(x.t.join(' '))+'</li>'}).join('')||'<li>'+ESC(T('heil'))+'</li>')+'</ul>':'<p class="leise">'+ESC(T('laedt'))+'</p>')+'<p class="l4schild">'+ESC(wahl('doktor.'+(e.b.guete),pid+heute(glad())))+'</p></div>',kn);
  if(!k)return;OFFEN='akte';akte.key=akteKey(e);akte.pid=+pid;k.scrollTop=roll;var c=k.querySelector('.kh4Bild').getContext('2d');c.imageSmoothingEnabled=false;c.translate(0,-14);if(s.bild&&s.bild.img&&s.bild.img.width)c.drawImage(s.bild.img,0,0);if(s.c&&s.pid===+pid)c.drawImage(s.c,2*FW,0,FW,FH,BL-2,BO+LAGEY[s.guete]-MY,FW,FH)}
 g=s.pid===+pid&&s.fk===pid+'|'+(e.p.gv|0)?s.g:null;zeig(g);if(!g)daten([+pid]).then(function(L){if(L[0]&&L[0].g)zeig(L[0].g)},function(){});return true}
akte.nr=0;
function akteKey(e){return e?[e.p.gv,e.p.hp,e.b&&[e.b.nr,e.b.guete,e.b.tage,e.b.grund].join()].join('|'):''}
function karteNeu(){var k=offeneKarte();if(!k||!OFFEN)return;if(OFFEN==='akte'){var e=eintrag(akte.pid);if(e&&akteKey(e)!==akte.key)akte(akte.pid,false,true)}else if(OFFEN==='liste')zeilen()}
function sortiert(){return alle().sort(function(a,b){return a.b.nr-b.b.nr})}
function naechster(pid){var L=sortiert(),i;for(i=0;i<L.length;i++)if(L[i].pid===+pid)break;var x=L[(i+1)%L.length];if(x)akte(x.pid,true)}
var ZIEL={},WUNSCH=null;
function schicke(art,pid){WUNSCH={art:art,pid:+pid};if(!ZIEL[art]&&art==='table'&&root.L4KHTISCH&&L4KHTISCH.oeffne(+pid))return;if(!ZIEL[art]&&art==='other'&&root.L4KHOP&&L4KHOP.oeffne(+pid))return;X.gehe('hall');if(ZIEL[art])root.setTimeout(function(){ZIEL[art](+pid)},400)}
function bettKarte(s){var nr=s.nr,t=buch().t[nr],q=s.guete;X.karte('kh4-leer-'+nr,'<div class="kh4Akte"><b>'+ESC(T('bett',{b:TX.guete[q],n:s.i+1,e:3+STAT}))+'</b><br><span class="leise">'+ESC(TX.schmutz[schmutz(nr)])+'</span><p class="l4schild">'+ESC(t?T('umriss.schild'):wahl('leer.schild',nr))+'</p><p>'+ESC(t?T('umriss',{d:t[0]}):wahl('leer.'+q,nr))+'</p></div>',[[T('knopf.liste'),liste]]);OFFEN=''}

// ══════ Liste ══════ Filter und Sortierung wie 1.0 (kader-filter.js: Einordnung, Wuchs, Talent, Kampfwert; medic.js WARD_F: Tage im Bett, nur mit Dauerschaden)
var FI={sort:'tage',tag:'all',wuchs:'all',tmin:0,dauer:false},VOLL={g:null,kw:{},dauer:{},laeuft:false},TMIN=[0,50,57,63,69,75,81,88];
try{var ge=JSON.parse(root.localStorage.getItem('at3-kh-filter')||'null');if(ge)Object.keys(FI).forEach(function(k){if(typeof ge[k]===typeof FI[k])FI[k]=ge[k]})}catch(x){}
function skript(url,da){return new Promise(function(ok,no){if(da())return ok();var x=D.createElement('script');x.src=BASIS+'../../'+url+(V?'?v='+V:'');x.onload=ok;x.onerror=function(){no(new Error(url))};D.head.appendChild(x)})}
// Kampfwert und Dauerschaden brauchen die vollen Daten: nur geholt, wenn danach gefragt wird, einmal je Meldung
function voll(){var G=glad(),Q=root.AT3SPIEL,k=Q&&Q.kern&&Q.kern();if(VOLL.g===G||VOLL.laeuft)return;VOLL.laeuft=true;var p=PROBE?Promise.resolve({liste:Object.keys(PROBE.g).map(function(id){return{pid:+id,g:PROBE.g[id]}})}):k&&k.glaDaten?k.glaDaten({heil:1}):Promise.resolve(null);
 Promise.all([p,skript('waffen.js',function(){return root.AT3WAFFEN}).catch(function(){}),skript('totenbuch.js',function(){return root.AT3TOTENBUCH})]).then(function(r){VOLL.g=G;VOLL.kw={};VOLL.dauer={};(r[0]&&r[0].liste||[]).forEach(function(e){VOLL.kw[e.pid]=root.AT3TOTENBUCH.kampfwert(e.g);VOLL.dauer[e.pid]=Object.keys(e.g.body||{}).some(function(b){var q=e.g.body[b];return !q.missing&&q.chronic>0})});VOLL.laeuft=false;if(OFFEN==='liste')zeilen()},function(){VOLL.laeuft=false})}
function kwVon(x){var A=root.AT3ASSESS;return x.p.u||A&&A.bekannt&&!PROBE&&!A.bekannt(x.pid,'kampfwert')?null:VOLL.kw[x.pid]}
function gefiltert(){var L=alle();if(FI.dauer||/^kw/.test(FI.sort))voll();
 L=L.filter(function(x){var p=x.p,t=p.talent;if(FI.tag!=='all'&&(FI.tag==='none'?!!p.so:p.so!==FI.tag))return false;if(FI.wuchs!=='all'&&(p.wuchs||'normal')!==FI.wuchs)return false;if(FI.tmin&&!(t!=null&&t>=FI.tmin))return false;return !(FI.dauer&&!VOLL.dauer[x.pid])});
 function tg(x){return x.b.tage<0?1e6:x.b.tage}function z(v,ab){return v==null?(ab?-1:1e6):v}
 var s=FI.sort,f={tage:function(a,b){return tg(b)-tg(a)},bald:function(a,b){return tg(a)-tg(b)},hp:function(a,b){return a.p.hp-b.p.hp},bett:function(a,b){return a.b.nr-b.b.nr},'talent-':function(a,b){return z(b.p.talent,1)-z(a.p.talent,1)},'talent+':function(a,b){return z(a.p.talent)-z(b.p.talent)},'kw-':function(a,b){return z(kwVon(b),1)-z(kwVon(a),1)},'kw+':function(a,b){return z(kwVon(a))-z(kwVon(b))},name:function(a,b){return String(a.p.name).localeCompare(String(b.p.name),'en')}}[s];
 return L.sort(function(a,b){return(f?f(a,b):0)||a.p.hp-b.p.hp||a.pid-b.pid})}
function auswahl(k,L){return'<select data-f="'+k+'" aria-label="'+ESC(T('f.'+k))+'">'+L.map(function(o){return'<option value="'+o[0]+'"'+(String(FI[k])===String(o[0])?' selected':'')+'>'+ESC(o[1])+'</option>'}).join('')+'</select>'}
function liste(){stil();var paar=function(o){return Object.keys(o).map(function(k){return[k,o[k]]})},k=X.karte('kh4-liste','<div class="kh4Akte"><b>'+ESC(T('liste.titel'))+'</b><br><span class="leise" data-n></span><div class="kh4Filter">'+auswahl('sort',paar(TX.sort))+auswahl('tag',paar(TX.tag))+auswahl('wuchs',paar(TX.wuchs))+auswahl('tmin',TMIN.map(function(n){return[n,n?T('f.ab',{n:n}):T('f.alle')]}))+'<label><input type="checkbox" data-f="dauer"'+(FI.dauer?' checked':'')+'> '+ESC(T('f.dauer'))+'</label></div><div data-l></div></div>');if(!k)return false;OFFEN='liste';
 [].forEach.call(k.querySelectorAll('[data-f]'),function(e){e.onchange=function(){var f=e.dataset.f;FI[f]=f==='dauer'?e.checked:f==='tmin'?+e.value:e.value;try{root.localStorage.setItem('at3-kh-filter',JSON.stringify(FI))}catch(x){}zeilen()}});zeilen();return true}
function zeilen(){var k=offeneKarte(),l=k&&k.querySelector('[data-l]'),L,n;if(!l)return;L=gefiltert();n=alle().length;k.querySelector('[data-n]').textContent=n?T(L.length===n?n===1?'liste.kopf1':'liste.kopf':'liste.teil',{s:L.length,n:n}):T('liste.leer');
 var h=L.map(function(x){var w=/^kw/.test(FI.sort)?' · '+T('kw',{n:kwVon(x)==null?'?':kwVon(x)}):/^talent/.test(FI.sort)||FI.tmin?' · '+T('talent',{n:x.p.talent==null?'?':x.p.talent}):'';return'<button type="button" class="kh4Zeile" data-pid="'+x.pid+'"><b>'+ESC(x.p.name)+'</b> · '+ESC(T('hp',{h:x.p.hp}))+ESC(w)+'<br><span class="leise">'+ESC(bettText(x.b))+' · '+ESC(tageText(x.b))+'</span></button>'}).join('')||(n?'<p class="leise">'+ESC(T('liste.keiner'))+'</p>':'');
 if(l._h===h)return;l._h=h;l.innerHTML=h;[].forEach.call(l.querySelectorAll('button'),function(b){b.onclick=function(e){e.stopPropagation();akte(+b.dataset.pid,true)}})}
root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{},m;if(d.karte!=='krankenhaus'||!K||!TX)return;if(d.id==='kh4-tafel-ort'){ev.preventDefault();liste();return}m=/^kh-bett-(\d+)$/.exec(d.id||'');if(!m)return;ev.preventDefault();var s=S[+m[1]];if(!s)return;if(s.pid)akte(s.pid);else bettKarte(s)});

function probe(P){PROBE=P||null;BUCH=null;VOR=VORG=null;VOLL.g=null;X.probe(P?{patienten:alle().length,rekruten:3}:null);if(P&&P.buch){buch();['b','t'].forEach(function(k){if(P.buch[k])BUCH[k]=P.buch[k]});if(P.buch.n)BUCH.n=P.buch.n}}
root.L4KHBETTEN={akte:function(pid){return akte(pid,true)},liste:liste,ziel:function(art,fn){ZIEL[art]=fn},wunsch:function(){return WUNSCH},schmutz:schmutz,umriss:function(nr){return !!buch().t[nr]},probe:probe,mess:M,merke:merke,aufreissen:aufreissen,befund:befund,gefiltert:gefiltert,filter:FI,
 fertig:function(){return !!K&&S.every(function(s){return !s.pid||s.fk===s.pid+'|'+(s.p.gv|0)})},laeufer:function(){return LAUF.map(function(o){return{pid:o.pid,raus:!!o.raus}}).concat(SCHLANGE.map(function(o){return{pid:o.pid,raus:!!o.raus,wartet:true}}))},
 plaetze:function(){return S.map(function(s){return{i:s.i,nr:s.nr,pid:s.pid,guete:s.guete,liegt:s.liegt,echt:!!s.F,umzug:!!s.umzug,augen:s.F?s.F.augen.length:0}})},
 bereit:root.fetch(BASIS+'../../sprache/kh-betten-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('kh-betten-en.json '+r.status);return r.json()}).then(function(t){TX=t;X.betten=true;X.anmelden('wards',an)}).catch(function(e){if(root.console)console.warn('KH4:',e)})};
})(typeof self!=='undefined'?self:this);
