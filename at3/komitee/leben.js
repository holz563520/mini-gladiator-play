// WAS DIE DATEI TUT: Leben im Saal des Komitees (Schritt KO8, KOMITEE_FAHRPLAN.md): self.L4KOLEBEN. Abends kommen die fünf einzeln die Treppe herunter, hängen den Mantel auf, setzen sich, streiten und gehen wieder.
// · Alles ist reine Rechnung aus der Weltuhr (wie ludus/unten/placida.js): plan(tag, seed) legt den Tag fest, szene(o) sagt, wer wo steht. Wer mitten am Abend kommt, sieht genau diesen Stand. Nichts im Spielstand, kein Spielzufall.
// · Zeiten in Ticks des Tages (500 je Stunde): ab AB (18:00) kommt alle DT Ticks einer, um ENDE (23:54) ist der letzte die Treppe hinauf. Gesprochen wird in Fächern: am Abend zu 220, nach der Glocke auch am Tag zu 360 Ticks.
//   Jedes Fach hat seinen festen Wortwechsel, keiner kommt am selben Tag zweimal. Bei Tempo 2 und 3 ist nur jedes zweite oder dritte Fach besetzt, dafür doppelt oder dreifach so lang, damit man mitlesen kann.
// · Glocke: Meldung `glocke` aus dem Weltkern (KO2) = heute geläutet. Dann kommen sie sofort und bleiben bis zum Abend. Den genauen Tick kennt nur diese Sitzung (RING); wer das Spiel neu lädt, findet sie schon am Tisch.
// · Wer dem Spieler etwas vorträgt, steht schon auf dem Podest (Stelle TISCH, KO6): Er fehlt am Tisch und redet von dort mit.
// · Reihenfolge des Zeichnens: Treppennische fy 172 · Mäntel 172.05 · hinter den Stühlen y 270 · Stühle 292 · Sitzende 300 · Tisch 352. Aufstehen und Hinsetzen = hinter der Tischkante auf und ab gleiten.
// · Speicher: je Figur nur, was gerade gebraucht wird (Gehen oder Sitzen), dazu eine einzige Marotte. Die Bildbögen liegen gepackt (PNG) im Speicher, nicht ausgemalt. Am Tag ohne Glocke wird nichts geladen.
// · licht(h): brennt unten Licht? Für das Kellerfenster oben (ludus/geb-ludus.js, ludus/nacht.js).
// Bilder komitee/<figur>.png und .json (KO1, KO4). Texte sprache/komitee-leben-en.json. Notausschalter ?ko8=0 (Saal leer, Fenster dunkel), ?ko=0, ?ko3=0. Werkzeug tools/ko8-leben.cjs, Tests tests/at3-ko8.cjs.
(function(root){
'use strict';
var D=root.document,LOC=root.location&&root.location.search||'';if(/[?&]ko[38]?=0(?![0-9])/.test(LOC))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../',VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=VS?'?v='+VS:'';
var F=['voss','greasepalm','synergus','keeneye','bliss'],TAG=12000,AB=9000,ENDE=11950,V=2.2,HALT=46,SETZ=10,DT=130,DTR=80,DTW=110,FACH=220,TFACH=360,ZEILE=66,HEB=6;      // V = Weltpunkte je Tick, HALT = Stehen am Haken, ZEILE = Ticks je Satz bei Tempo 1
var SITZX=[424,482,540,598,656],SY=300,HAKEN=[167,180,193,206,219],HY=134,PODEST={x:462,y:194},SCHRITT=3.6;
var MAR=[['glas',8,5],['brief',7,4],['handschuh',6,5],['staub',6,6],['lavendel',6,4],['kondolieren',6,4],['feder',7,5],['umhang',7,5]],MAROTTEN=[MAR,      // [Folge, Bilder, Bilder je Sekunde] wie in den Bögen (Test vergleicht)
 [['kaemmen',8,6],['daumen',5,5],['riechen',6,4],['zwinkern',5,5],['mantel',7,5],['stirn',6,5],['finger',8,4],['lauschen',5,4]],
 [['zaehne',6,6],['kranz',6,5],['klopfen',4,7],['anfuehrung',5,6],['orden',6,5],['applaus',4,8],['faltenwurf',6,6]],
 [['schultern',7,5],['klappe',6,5],['kerben',6,6],['rahmen',6,4],['niesen',7,7],['daumen',6,4],['hut',7,5],['spaehen',6,4]],
 [['draht',8,5],['segen',6,4],['schale',6,6],['sand',6,6],['glanz',6,7],['umarmen',6,5],['laecheln',7,4],['schweben',8,6]]];

// ══════ Rechnen ══════
function hz(a,b,c){var h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x7f4a7c15,0xc2b2ae35)^Math.imul((c|0)+0x165667b1,0x27d4eb2f);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296}
function mischen(n,a,b){var L=[],i,j,x;for(i=0;i<n;i++)L.push(i);for(i=n-1;i>0;i--){j=hz(a,b,i)*(i+1)|0;x=L[i];L[i]=L[j];L[j]=x}return L}
function klemm(v){return v<0?0:v>1?1:v}
function laenge(w){var s=0;for(var i=1;i<w.length;i++)s+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);return s}
// Punkt nach s Weltpunkten; l = Blick nach links (auf senkrechten Stücken zählt das nächste waagrechte)
function auf(w,s){for(var i=1;i<w.length;i++){var a=w[i-1],b=w[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=d||i===w.length-1){var u=d?klemm(s/d):1,j=i;while(j<w.length-1&&Math.abs(w[j][0]-w[j-1][0])<5)j++;var dx=w[j][0]-w[j-1][0];for(;j>0&&Math.abs(dx)<5;j--)dx=w[j][0]-w[j-1][0];return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,l:dx<0}}s-=d}}
function hakenOrt(i){return[HAKEN[i]-20,186]}
function treppe(i){return[[116,98],[116,174],hakenOrt(i)]}
function zumPlatz(i,seite){var x=SITZX[i],g=x+29*seite;return[hakenOrt(i),[176,236],[196,300],[340,300],[386,270],[g,270],[g,294],[x,SY]]}
// Durch welche Lücke zwischen den Stühlen? Dort, wo der Nachbar noch nicht (oder nicht mehr) sitzt; −1 links, 1 rechts
function luecke(i,rang,besetztFrueher){function voll(j){return j>=0&&j<5&&(besetztFrueher?rang[j]<rang[i]:rang[j]>rang[i])}return !voll(i-1)?-1:!voll(i+1)?1:-1}
function zeiten(i,rang,start,abstand){var P=treppe(i),Q=zumPlatz(i,luecke(i,rang,true)),a=start+rang[i]*abstand,h=a+laenge(P)/V,o={an:a,P:P,Q:Q,haken:h,los:h+HALT};o.platz=o.los+laenge(Q)/V;o.sitz=o.platz+SETZ;return o}
function heimweg(i,rang){var P=treppe(i).reverse(),Q=zumPlatz(i,luecke(i,rang,false)).reverse(),f=ENDE-(4-rang[i])*DTW,o={P:P,Q:Q,fort:f};o.los=f-laenge(P)/V;o.haken=o.los-HALT;o.steh=o.haken-laenge(Q)/V;o.auf=o.steh-SETZ;return o}
var MERK={};
// Der feste Plan eines Tages: Reihenfolge, Wege, je Fach ein Wortwechsel und eine Marotte. Hängt nicht an Glocke, Tempo oder Redner, darum bleibt er beim Laden derselbe
function plan(tag,seed){var k=tag+':'+seed;if(MERK.k===k&&MERK.w===WECHSEL)return MERK.p;
 var R=[],B=[],kommt=mischen(5,seed+11,tag),geht=mischen(5,seed+23,tag),p={tag:tag,seed:seed,kommt:kommt,geht:geht,rang:R,rangW:B,rein:[],raus:[],faecher:[]},i,n=WECHSEL.length,N=0;
 kommt.forEach(function(f,r){R[f]=r});geht.forEach(function(f,r){B[f]=r});for(i=0;i<5;i++){p.rein.push(zeiten(i,R,AB,DT));p.raus.push(heimweg(i,B))}
 for(i=0;i*TFACH+TFACH<=AB;i++)p.faecher.push({t:i*TFACH,tags:1,w:-1});for(i=0;AB+i*FACH+FACH<=ENDE;i++){p.faecher.push({t:AB+i*FACH,tags:0,w:-1});N++}
 // drei Abende hintereinander nehmen verschiedene Stücke derselben Mischung; am Abend zuerst, was zu den schon Sitzenden passt
 var e=Math.floor(tag/3),L=mischen(n,seed+37,e),ab=(tag-e*3)*N%Math.max(1,n),da={};L=L.slice(ab).concat(L.slice(0,ab));
 p.faecher.forEach(function(f){if(f.tags)return;for(var j=0;j<n;j++){if(!da[L[j]]&&anwesend(p,WECHSEL[L[j]].wer,f.t,f.t+ZEILE*3)){f.w=L[j];da[f.w]=1;return}}});
 p.faecher.forEach(function(f){if(f.tags)for(var j=0;j<n;j++)if(!da[L[j]]){f.w=L[j];da[f.w]=1;return}});
 // Marotten: einer, der gerade nicht mitredet, steht auf; je Figur reihum, abends zuerst gezählt
 var z=[0,0,0,0,0];function marotte(f,nr){var W=f.w<0?[]:WECHSEL[f.w].wer,K=[0,1,2,3,4].filter(function(j){return W.indexOf(j)<0&&(f.tags||anwesend(p,[j],f.t+20,f.t+150))});if(!K.length||f.w>=0&&WECHSEL[f.w].alle)return;
  var w=K[hz(seed+41,tag,nr)*K.length|0],M=MAROTTEN[w],m=M[((hz(seed+43,e,w)*M.length|0)+tag*3+z[w]++)%M.length],d=m[1]/m[2]*20;while(d<44)d+=m[1]/m[2]*20;f.m={wer:w,name:m[0],n:m[1],fps:m[2],von:26,dauer:Math.round(d)}}
 p.faecher.forEach(function(f,i){if(!f.tags)marotte(f,i)});p.faecher.forEach(function(f,i){if(f.tags)marotte(f,i)});
 MERK={k:k,w:WECHSEL,p:p};return p}
function anwesend(p,wer,a,b){return wer.every(function(i){return p.rein[i].sitz<=a&&p.raus[i].auf>=b})}
var WECHSEL=[];
function setze(j){WECHSEL=(j&&j.wechsel||[]).map(function(w){var o={z:w.z.map(function(z){return{wer:F.indexOf(z[0]),text:z[1],ton:z[2]||''}}),alle:!!w.alle,wer:[]};o.z.forEach(function(z){if(o.wer.indexOf(z.wer)<0)o.wer.push(z.wer)});if(o.alle)o.wer=[0,1,2,3,4];return o})}

// Wo steht wer? o = {tag, tick (des Tages), seed, tempo, ring: null = nicht geläutet, −1 = geläutet, Zeit unbekannt, sonst Tick, red: Nummer auf dem Podest oder −1}
// → {f:[null | {x, y, l, h, i | mt, senk, blass, traegt, hebt}], maentel:[5 × 0|1], satz:{k, wer, text, ton, bis}|null, fach, p}
function gehen(w,s){var q=auf(w,s);q.h='gehen';q.i=Math.floor(s/SCHRITT);return q}
function szene(o){var p=plan(o.tag,o.seed),t=o.tick,m=Math.max(1,Math.min(3,Math.ceil(o.tempo||1))),L=[],M=[0,0,0,0,0],S={f:L,maentel:M,satz:null,fach:-1,p:p,tempo:m},i,ring=o.ring!=null&&o.ring<AB,frei=[];
 for(i=0;i<5;i++){var r=ring?o.ring<0?null:zeiten(i,p.rang,o.ring+30,DTR):p.rein[i],h=p.raus[i],q=null,k,hx=hakenOrt(i);frei[i]=false;
  if(r&&t<r.an||t>=h.fort)q=null;
  else if(r&&t<r.sitz){M[i]=t>=r.haken+20?1:0;
   if(t<r.haken){q=gehen(r.P,(t-r.an)*V);q.traegt=1;q.blass=klemm((t-r.an)/6)}
   else if(t<r.los){k=t-r.haken;q={x:hx[0],y:hx[1],l:false,h:'stehen',i:0,traegt:k<20?1:0,hebt:klemm((k-8)/12)}}
   else if(t<r.platz)q=gehen(r.Q,(t-r.los)*V);
   else q={x:SITZX[i],y:SY,l:i>2,h:'stehen',i:0,senk:klemm((t-r.platz)/SETZ)}}
  else if(t<h.auf){M[i]=1;frei[i]=true;q={x:SITZX[i],y:SY,l:i>2,h:'sitzen'}}
  else{M[i]=t<h.haken+20?1:0;
   if(t<h.steh)q={x:SITZX[i],y:SY,l:i>2,h:'stehen',i:0,senk:1-klemm((t-h.auf)/SETZ)};
   else if(t<h.haken)q=gehen(h.Q,(t-h.steh)*V);
   else if(t<h.los){k=t-h.haken;q={x:hx[0],y:hx[1],l:false,h:'stehen',i:0,traegt:k>=20?1:0,hebt:1-klemm((k-20)/12)}}
   else{q=gehen(h.P,(t-h.los)*V);q.traegt=1;q.blass=klemm((h.fort-t)/6)}}
  L.push(q)}
 var bereit=function(j,a,b){return j===o.red||frei[j]&&(ring?o.ring<0||zeiten(j,p.rang,o.ring+30,DTR).sitz<=a:p.rein[j].sitz<=a)&&p.raus[j].auf>=b};
 for(i=p.faecher.length-1;i>=0;i--)if(t>=p.faecher[i].t)break;
 // Fach suchen, das bei diesem Tempo spricht: jedes m-te, dafür m-mal so lang
 var g=i-(i%m);if(g>=0&&p.faecher[g].tags!==p.faecher[i].tags)g=-1;
 if(g>=0&&(ring||!p.faecher[g].tags)){var f=p.faecher[g],w=WECHSEL[f.w],e=t-f.t,n=w?w.z.length:0,zl=ZEILE*m,z=Math.floor(e/zl);S.fach=g;
  if(w&&w.wer.every(function(j){return bereit(j,f.t,f.t+n*zl)})&&z<n){var q0=w.z[z],u=e-z*zl,wild=q0.ton||w.alle&&z===n-1;S.satz={k:g+':'+z,wer:q0.wer,text:q0.text,ton:q0.ton,bis:f.t+(z+1)*zl};
   for(var j=0;j<5;j++){if(!L[j]||!frei[j])continue;if(wild&&(j===q0.wer||w.alle&&z===n-1)){var v=j===q0.wer?0:4+hz(j,g,z)*10*m,s=stand(u-v,zl-6-v*1.5);if(s<1)L[j]=Object.assign(L[j],{h:'ruf',senk:s})}else if(j===q0.wer&&u<zl*.62)L[j].h='sitzReden'}}
  var a=f.m;if(a&&frei[a.wer]&&a.wer!==o.red&&bereit(a.wer,f.t,f.t+a.von+a.dauer)&&L[a.wer].h==='sitzen'){s=stand(e-a.von,a.dauer);if(s<1){L[a.wer]=Object.assign(L[a.wer],{h:'marotte',name:a.name,senk:s,i:Math.min(1e6,Math.floor((e-a.von)/20*a.fps))%a.n})}}}
 if(o.red>=0){L[o.red]=null;M[o.red]=1}
 return S}
// 1 = sitzt, 0 = steht ganz; HEB Ticks auf, HEB Ticks ab
function stand(u,dauer){return u<0||u>dauer?1:Math.max(1-klemm(u/HEB),1-klemm((dauer-u)/HEB))}

// ══════ Stand des Spiels ══════
var PROBE=null,RING=null,G_ALT=null;
function kern(){var S=root.AT3SPIEL;return S&&S.kern&&S.kern()||null}
function seed(){var U=root.L4U,G=root.AT3SPIEL&&root.AT3SPIEL.glad;return U&&U.seed!=null?U.seed|0:G?G.wseed|0:0}
function zustand(){if(PROBE)return PROBE;var k=kern(),Z=k&&k.zustand||{},m=Z.komitee,S=m&&m.stapel||[],s=S.filter(function(x){return x.art==='wahl'})[0]||S[0];
 return{tick:Z.tick|0,tempo:Z.tempo!=null?+Z.tempo:1,glocke:m&&m.glocke?1:0,red:s?F.indexOf(s.figur):-1,seed:seed()}}
// Geläutet: nur wer dabei war, kennt den Tick (RING); sonst sitzen sie schon
function ringVon(Z,T){var tag=Math.floor(T/TAG);if(!Z.glocke){G_ALT=tag;return null}if(RING&&RING.tag===tag)return RING.t;RING={tag:tag,t:G_ALT===tag&&K?T-tag*TAG:-1};return RING.t}
function licht(h){var Z=zustand();if(h==null)h=(Z.tick%TAG)/500;return h*500<ENDE&&(h*500>=AB||!!Z.glocke)}

// ══════ Bilder: nur, was gerade gebraucht wird ══════
var U=null,K=null,TX=null,T=0,ZEIT=0,TZ=0,S=null,Z0=null,FIG=[],BOGEN=[],SATZ=[],MB=null,MANTEL=null,NR=0,RUHE=false,MESS={schnitte:0,fehler:''};
try{RUHE=!!root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
function holen(p,art){return root.fetch(BASIS+p+VQ).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r[art]()})}
function bogen(i){return BOGEN[i]||(BOGEN[i]=Promise.all([holen('komitee/'+F[i]+'.json','json'),holen('komitee/'+F[i]+'.png','blob')]).then(function(a){return BOGEN[i].d={j:a[0],png:a[1]}}).catch(function(e){MESS.fehler=e.message;BOGEN[i]=null;throw e}))}
function entpacken(b){if(root.createImageBitmap)return root.createImageBitmap(b);return new Promise(function(ja,nein){var u=root.URL.createObjectURL(b),i=new root.Image();i.onload=function(){root.URL.revokeObjectURL(u);ja(i)};i.onerror=nein;i.src=u})}
// Folgen aus dem Bogen in eine kleine Leinwand packen (Regalböden). knapp: Bilder am Tisch enden so viele Punkte über der Fußlinie, der Rest läge ohnehin unter der Tischplatte. Der ausgepackte Bogen wird gleich wieder losgelassen
function schneiden(i,namen,ziel,knapp){var nr=++NR;ziel.nr=nr;return bogen(i).then(function(B){return entpacken(B.png).then(function(im){
  if(ziel.nr!==nr||!K){if(im.close)im.close();return null}var L=[],da={},x=0,y=0,h=0,c=ziel.c,ort={};namen.forEach(function(n){B.j.folgen[n].b.forEach(function(b,k){if(!da[b]&&!(n==='stehen'&&k)){da[b]=1;L.push(b)}})});
  function hoch(q){return knapp?Math.min(q[3],q[5]-knapp):q[3]}L.sort(function(a,b){return hoch(B.j.b[b])-hoch(B.j.b[a])});
  // die sparsamste Breite suchen
  function packen(W){x=y=h=0;ort={};L.forEach(function(b){var q=B.j.b[b];if(x+q[2]>W){y+=h+1;x=h=0}ort[b]=[x,y];x+=q[2]+1;h=Math.max(h,hoch(q))});return W*(y+h)}
  var W=0,best=1e9,w;for(w=120;w<=1024;w+=8){var f=packen(w);if(f<best&&y+h<=1024){best=f;W=w}}packen(W);c.width=W;c.height=y+h;var g=c.getContext('2d');L.forEach(function(b){var q=B.j.b[b],o=ort[b];g.drawImage(im,q[0],q[1],q[2],hoch(q),o[0],o[1],q[2],hoch(q))});ziel.knapp=knapp||0;if(im.close)im.close();MESS.schnitte++;ziel.ort=ort;ziel.fertig=true;K.neuZeichnen();return ziel})}).catch(function(e){MESS.fehler=e&&e.message||'Bild';ziel.nr=0})}
function satz(i,art,an){var s=SATZ[i][art];if(!an){if(s){s.nr=-1;s.c.width=s.c.height=0;frei(s.c);SATZ[i][art]=null}return}
 if(!s||!s.nr&&!s.fertig){s=SATZ[i][art]=s||{c:leer()};schneiden(i,art==='geh'?['gehen','stehen']:['sitzen','sitzReden','ruf'],s,KNAPP)}}
var KNAPP=8,LEER=[];function leer(){return LEER.pop()||U.leinwand(1,1)}function frei(c){LEER.push(c)}
function besorgen(){var Z=Z0,tag=Math.floor(T/TAG),t=T-tag*TAG,p=S.p,v=70*Math.max(1,Z.tempo||1),ring=S.ring,i;
 for(i=0;i<5;i++){var r=ring!=null&&ring<AB?ring<0?{an:-1e9,sitz:-1e9}:zeiten(i,p.rang,ring+30,DTR):p.rein[i],h=p.raus[i],da=i!==Z.red&&t>r.an-v&&t<h.fort;
  satz(i,'geh',da&&(t<r.sitz||t>h.auf-v));satz(i,'sitz',da&&t>r.sitz-v&&t<h.auf+4)}
 // die nächste Marotte (nur eine im Speicher)
 var a=null;for(i=0;i<p.faecher.length;i++){var f=p.faecher[i],m=f.m;if(!m||i%S.tempo||f.tags&&ring==null||m.wer===Z.red||f.t+m.von+m.dauer<t)continue;if(f.t+m.von-t<v*2)a=m;break}
 if(a&&!RUHE&&S.f[a.wer]){var k=a.wer+a.name;if(!MB||MB.k!==k){var c=MB?MB.c:leer();if(MB)MB.nr=-1;MB={k:k,c:c,wer:a.wer};schneiden(a.wer,[a.name],MB,KNAPP)}}else if(!a&&MB){MB.nr=-1;MB.c.width=MB.c.height=0;frei(MB.c);MB=null}}
function folge(i,n){var B=BOGEN[i]&&BOGEN[i].d;return B?B.j.folgen[n]:null}
// Nummer des Bilds einer Figur im Bogen. Alle wechseln im selben Sechstel einer Sekunde wie Kerzen und Fackeln: so wird die Karte sechsmal statt rund fünfundzwanzigmal je Sekunde neu gemalt
function nummer(i){var q=S.f[i],n=q&&(q.h==='marotte'?q.name:q.h),f=q&&folge(i,n);if(!f)return-1;var k=q.h==='sitzen'||q.h==='sitzReden'||q.h==='ruf'?RUHE?0:Math.floor(Math.floor(ZEIT*6+1e-6)/6*Math.min(6,f.fps)+1e-6)+i*2:q.i|0;return f.b[k%f.b.length]}

// ══════ Mäntel ══════ hängend (36 × 66) und über dem Arm (30 × 32), im Punktraster der Figuren (2 Bildpunkte je Weltpunkt)
var MF=[['#17141d','#242030','#332d44','#463d5c','#6a4fa0'],['#3a2415','#5a3a20','#7a5430','#9a7040','#c89a5c'],['#8a8270','#b4ab94','#d2c9b2','#ebe4d0','#7e1f28'],['#26301c','#38472a','#4c5f38','#63784a','#a8823c'],['#7a4214','#a05c1c','#c47a28','#dd9a44','#f2e2b4']];
function maentelMalen(){MANTEL=U.leinwand(5*68,66);var g=MANTEL.getContext('2d'),i;function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 for(i=0;i<5;i++){var P=MF[i],X=i*68,y,x,O='#1b201c';
  for(y=4;y<64;y++){var b=Math.round(y<10?4+(y-4)*1.3:11+(y-10)*.085+Math.sin(y*.21+i)*.6),u=y>58?Math.round(hz(i,y,3)*3):0;R(X+18-b-1,y,2*b+2,1,O);
   for(x=-b;x<b;x++){var f=Math.sin(x*.62+i*1.3+y*.012*x*.25),c=f>.55?P[3]:f>-.05?P[2]:f>-.6?P[1]:P[0];if(x<-b+2)c=P[3];if(x>b-3)c=P[0];if(y>63-u&&(x+i)%3===0)continue;R(X+18+x,y,1,1,c)}}
  R(X+15,1,6,4,O);R(X+16,2,4,3,P[1]);R(X+17,0,2,3,'#85878f');R(X+18,10,1,52,O);
  if(i===0){for(y=6;y<63;y++)R(X+16-(y>>4),y,2,1,P[4]);R(X+8,5,6,8,O);R(X+9,6,4,6,'#7e1f28');R(X+22,5,6,8,O);R(X+23,6,4,6,'#7e1f28');R(X+16,13,5,5,O);R(X+17,14,3,3,'#d2ae4c');R(X+23,34,8,6,O);R(X+24,35,6,4,'#efe0b6');R(X+26,36,2,2,'#a3323c')}
  if(i===1){for(y=0;y<70;y++)R(X+7+(hz(1,y,1)*22|0),8+(hz(1,y,2)*52|0),1+(y&1),2,y%3?P[4]:P[0]);for(y=0;y<7;y++)R(X+8+y*3,7+(y&1),4,5,y&1?P[3]:P[4]);[[10,24],[23,31],[12,44]].forEach(function(q,n){R(X+q[0],q[1]-4,1,4,'#efe0b6');R(X+q[0]-3,q[1],8,6,O);R(X+q[0]-2,q[1]+1,6,4,'#efe0b6');R(X+q[0]-1,q[1]+2,4,1,n?'#5a4026':'#a3323c')})}
  if(i===2){for(y=10;y<62;y++){var d=Math.round((y-10)*.32);R(X+9+d,y,4,1,P[4]);R(X+9+d,y,1,1,'#b83a44')}R(X+24,18,6,6,O);R(X+25,19,4,4,'#d2ae4c');R(X+26,20,1,1,'#fff6d0');R(X+22,40,8,9,P[1]);R(X+22,40,8,1,O);R(X+24,35,4,6,O);R(X+25,34,2,6,'#efe0b6');for(y=0;y<9;y++)R(X+8+y*2+(y&1),61,2,2,P[4])}
  if(i===3){R(X+9,28,8,8,O);R(X+10,29,6,6,'#7a5a34');[[9,30],[17,30],[11,27],[11,36]].forEach(function(q){R(X+q[0],q[1],2,1,'#d8c49a')});R(X+22,38,9,9,O);R(X+23,39,7,7,P[3]);R(X+23,41,7,1,P[0]);for(y=0;y<8;y++)R(X+27-(y>>1),6+y*2,3,2,y>5?'#a3323c':'#f0ead8');for(y=0;y<3;y++)R(X+17,20+y*12,4,2,'#d8c49a');R(X+7,8,22,2,'#8e1f2a')}
  if(i===4){R(X+11,4,14,9,O);R(X+12,5,12,7,P[1]);R(X+14,6,8,5,P[0]);for(y=0;y<8;y++)R(X+Math.round(25+Math.cos(y*.785)*6)-1,Math.round(26+Math.sin(y*.785)*6)-1,2,2,'#e0602a');R(X+23,24,5,5,'#e0602a');R(X+24,25,2,2,'#f6c24a');R(X+8,42,10,11,O);R(X+9,43,8,9,'#8a5f34');R(X+11,45,4,1,'#080604');R(X+9,43,8,1,'#b98a52');for(y=0;y<14;y++)R(X+7+y*2,59+(y&1),2,2,P[4])}
  // über dem Arm: dasselbe Tuch, einmal gefaltet
  var Y=X+38;for(y=0;y<30;y++){b=y<3?9+y:12-(y>20?(y-20)>>2:0);R(Y+14-b-1,y,2*b+2,1,O);for(x=-b;x<b;x++){f=Math.sin(x*.7+i+(y>15?1.4:0));R(Y+14+x,y,1,1,y===0?O:x<-b+2?P[3]:x>b-3?P[0]:f>.4?P[3]:f>-.3?P[2]:P[1])}}
  R(Y+2,14,24,1,O);R(Y+3,15,22,1,P[3]);R(Y+4,29,20,1,O);if(i===0)R(Y+3,24,22,3,P[4]);if(i===1){for(y=0;y<20;y++)R(Y+4+(hz(2,y,1)*20|0),2+(hz(2,y,2)*24|0),1,2,P[4]);R(Y+16,18,7,6,O);R(Y+17,19,5,4,'#efe0b6')}if(i===2)R(Y+6,1,4,28,P[4]);if(i===3){R(Y+15,18,7,7,O);R(Y+16,19,5,5,'#7a5a34')}if(i===4){R(Y+11,5,6,6,'#e0602a');R(Y+13,7,2,2,'#f6c24a')}}}

// ══════ Malen ══════
function bildMalen(g,i,nr,x,y,l){var B=BOGEN[i]&&BOGEN[i].d,s=SATZ[i],q,o,c,z=0,h;if(nr>=0&&B){[MB&&MB.wer===i?MB:null,s.sitz,s.geh].some(function(a){if(a&&a.fertig&&a.ort[nr]){o=a.ort[nr];c=a.c;z=a.knapp;return true}});q=B.j.b[nr]}
 if(!o)return false;g.save();if(l)g.transform(-1,0,0,1,2*x,0);h=z?Math.min(q[3],q[5]-z):q[3];g.drawImage(c,o[0],o[1],q[2],h,x-q[4]/2,y-q[5]/2,q[2]/2,h/2);g.restore();return true}
function ersatz(g,x,y,sitzt){g.fillStyle='#1b1712';g.fillRect(x-9,y-(sitzt?34:46),18,sitzt?34:44);g.fillRect(x-6,y-(sitzt?46:58),12,13)}
// Senken: Die stehende Figur gleitet hinter die Tischkante, bis ihr Kopf so hoch ist wie im Sitzen
function senkung(i){var a=folge(i,'stehen'),b=folge(i,'sitzen'),J=BOGEN[i]&&BOGEN[i].d;return a&&J?(J.j.b[b.b[0]][7][1]-J.j.b[a.b[0]][7][1])/2:14}
function figurMalen(g,i){var q=S&&S.f[i];if(!q||q.weg)return;var f=FIG[i],x=f.x,y=f.y,nr=nummer(i),e=q.h==='sitzen'||q.h==='sitzReden';if(q.blass<1)g.globalAlpha=Math.max(0,q.blass);
 var d=q.senk?Math.round(senkung(i)*q.senk*2)/2:0;if(!bildMalen(g,i,nr,x,y+d,q.l)){var r=folge(i,'sitzen'),zu=q.h==='marotte'||q.h==='ruf';if(!(zu&&r&&bildMalen(g,i,r.b[0],x,y,q.l)))ersatz(g,x,y,e)}
 if(q.traegt&&MANTEL){var J=BOGEN[i]&&BOGEN[i].d,h=J&&nr>=0?J.j.b[nr][6]:[20,-46],k=q.l?-1:1,u=q.hebt||0,mx=x+k*(h[0]/2-4),my=y+h[1]/2;mx+=(HAKEN[i]-mx)*u;my+=(HY-my)*u;g.drawImage(MANTEL,i*68+38,0,30,30,Math.round(mx-7),Math.round(my-3),15,15)}
 g.globalAlpha=1}
function kopf(i){var q=S&&S.f[i],J=BOGEN[i]&&BOGEN[i].d;if(Z0&&Z0.red===i){var a=folge(i,'stehen');return{x:PODEST.x,y:PODEST.y+(a?J.j.b[a.b[0]][7][1]/2:-56)}}if(!q||!K)return null;var nr=nummer(i),b=J&&nr>=0?J.j.b[nr]:null,d=q.senk?senkung(i)*q.senk:0;return{x:FIG[i].x+(b?b[7][0]/2*(q.l?-1:1):0),y:FIG[i].y+d+(b?b[7][1]/2:-50)}}

// ══════ Takt ══════
function takt(dt,ts){if(!K||!TX)return;ZEIT=ts!=null?ts:ZEIT+dt;var Z=Z0=zustand(),r=20*(Z.tempo||0);if(PROBE||!r)T=Z.tick;else{T+=dt*r;if(!(Math.abs(T-Z.tick)<=r*.7+10))T=Z.tick}
 var tag=Math.floor(T/TAG),ring=ringVon(Z,T);S=szene({tag:tag,tick:T-tag*TAG,seed:Z.seed|0,tempo:Z.tempo,ring:ring,red:Z.red==null?-1:Z.red});S.ring=ring;
 if((TZ-=dt)<=0||PROBE){TZ=.2;besorgen()}
 for(var i=0;i<5;i++){var q=S.f[i],f=FIG[i];if(q&&RUHE&&(q.h==='gehen'||q.traegt))q.weg=1;if(!q||q.weg){f.x=f.y=f.fy=-500;continue}f.x=Math.round(q.x*2)/2;f.y=Math.round(q.y*2)/2;var e=q.h==='sitzen'||q.h==='sitzReden';f.bw=e?34:54;f.bh=e?60:84;f.unten=q.y===SY?2:12;f.fy=f.y+(q.h==='marotte'||q.h==='ruf'?.4:0)+i*.01}
 reden(tag)}
function schluessel(i){var q=S&&S.f[i],s=SATZ[i];if(!q)return'-';return nummer(i)+':'+(q.senk||0).toFixed(2)+':'+(q.traegt?1:0)+(q.hebt||0).toFixed(2)+':'+(q.blass==null?1:q.blass.toFixed(1))+(s.sitz&&s.sitz.fertig?'s':'')+(s.geh&&s.geh.fertig?'g':'')+(MB&&MB.fertig?MB.k:'')+(q.l?'l':'r')}

// ══════ Reden ══════ immer über L4BLASE (U.ruf). Je Sprecher eine Blase, sie endet mit ihrem Satz in der Weltuhr
var BLASEN=[],GESAGT='';
function blase(i,text,ms,ton,bis,k){var b=BLASEN[i];if(b)weg(i);if(ms<900)return;var h=U.blaseNeu&&U.blaseNeu('ko8')?U.ruf(function(){return kopf(i)},text,{ms:ms,ton:ton||undefined}):null;if(!h&&K.zeige){var p=kopf(i);if(p)K.zeige(p,text,{ms:ms})}BLASEN[i]={h:h,bis:bis,k:k,text:text}}
function weg(i){var b=BLASEN[i];BLASEN[i]=null;if(b&&b.h&&b.h.zu)b.h.zu()}
function auswahl(L,i,tag,n){return L[hz(Z0.seed+n,tag,i)*L.length|0]}
function reden(tag){var t=T-tag*TAG,m=S.tempo,i,s=S.satz,k=s?tag+':'+s.k:'';for(i=0;i<5;i++)if(BLASEN[i]&&(T>BLASEN[i].bis||T<BLASEN[i].bis-700))weg(i);
 if(k!==GESAGT){GESAGT=k;if(s)blase(s.wer,s.text,(tag*TAG+s.bis-T-3)/(20*m)*1000,s.ton,tag*TAG+s.bis-3,k)}
 // Begrüßung am Haken, Abschied beim Griff zum Mantel
 for(i=0;i<5;i++){var q=S.f[i];if(!q||q.weg||q.h!=='stehen'||q.senk!=null||BLASEN[i])continue;var fort=t>ENDE-2000&&S.p.raus[i].auf<t,g=tag+(fort?':ab':':an')+i;if(GRUSS[i]===g)continue;GRUSS[i]=g;blase(i,auswahl(TX[fort?'abschied':'ankunft'][F[i]],i,tag,fort?61:59),2900,'',T+58*m,g)}}
var GRUSS=[],TIPP=[0,0,0,0,0,0];
function tippen(i){return function(){var L=TX.tipp[F[i]],s=L[TIPP[i]++%L.length];if(K.karteZu)K.karteZu();blase(i,s,3000,'',T+60*Math.max(1,Z0.tempo||1),'tipp')}}
// Antwortet die Karte (KO3) auf Glocke, Tisch oder einen besetzten Stuhl, passt „niemand da“ nicht mehr: Dann antwortet, wer dort sitzt. Geht ein Vortrag auf (Stelle TISCH), bleibt es dabei
function lautet(e){var d=e.detail||{};if(d.karte!=='komitee'||!K||!S||!TX)return;var st=/^ko-stuhl(\d)$/.exec(d.id),da2=[0,1,2,3,4].filter(function(i){return S.f[i]&&S.f[i].y===SY});
 if((st&&da2.indexOf(+st[1])>=0||d.id==='ko-tisch'&&da2.length)&&!D.getElementById('koDeck')){tippen(st?+st[1]:da2[TIPP[5]++%da2.length])();return}if(d.id!=='ko-glocke')return;var t=T%TAG,A=root.L4KOMITEE,B=D.getElementById('koDeck');if(B||!A)return;
 var da=S.f.filter(Boolean).length;A.antwort(TX.glocke.name,TX.glocke[t>=ENDE-1000?'spaet':da>=3||t>=AB?'da':'kommt'])}

// ══════ An und ab ══════ (Stelle LEBEN in ludus/unten/komitee.js)
function an(Kk){if(K)ab();K=Kk;U=root.L4U;S=null;FIG=[];SATZ=[{},{},{},{},{}];BLASEN=[];GRUSS=[];GESAGT='';MB=null;LEER=[];ZEIT=0;TZ=0;T=zustand().tick;
 (TX?Promise.resolve(TX):holen('sprache/komitee-leben-en.json','json')).then(function(j){if(K!==Kk)return;if(!TX){TX=j;setze(j)}maentelMalen();
  F.forEach(function(n,i){FIG.push(K.figur({id:'ko8-'+n,x:-500,y:-500,fy:-500,bw:54,bh:84,unten:12,tw:20,th:46,name:n,male:function(g){figurMalen(g,i)},gleich:function(){return schluessel(i)},tippen:tippen(i)}))});
  K.figur({id:'ko8-maentel',x:193,y:172,fy:172.05,bw:40,bh:44,male:function(g){if(S&&MANTEL)S.maentel.forEach(function(m,i){if(m)g.drawImage(MANTEL,i*68,0,36,66,HAKEN[i]-9,HY-2,18,33)})},gleich:function(){return S?S.maentel.join(''):''}});
  // Die Tippfläche des Tisches liegt über der Glocke (KO3), nur ihr oberer Rand war zu treffen: unsichtbare Tippfläche davor, sie meldet dasselbe wie die Glocke
  K.figur({id:'ko8-glocke',x:565,y:316,fy:316,bw:14,bh:20,unten:1,tw:14,th:20,male:function(){},gleich:function(){return'g'},tippen:function(){root.dispatchEvent(new root.CustomEvent('ludus4u:tap',{detail:{id:'ko-glocke',karte:'komitee'},cancelable:true}))}});
  U.takt(takt);takt(0)}).catch(function(e){if(root.console)console.warn('KO8:',e)})}
function ab(){for(var i=0;i<5;i++)weg(i);K=null;S=null;FIG=[];SATZ=[];MB=null;MANTEL=null;LEER=[];BOGEN=[]}
root.L4KOLEBEN={an:an,ab:ab,licht:licht,plan:plan,szene:szene,setze:setze,F:F,MAROTTEN:MAROTTEN,ZEITEN:{TAG:TAG,AB:AB,ENDE:ENDE,FACH:FACH,TFACH:TFACH,ZEILE:ZEILE},mess:MESS,wechsel:function(){return WECHSEL},
 stand:function(){return S&&{t:T,s:S,blasen:BLASEN.map(function(b){return b&&b.text}),fertig:S.f.every(function(q,i){var n=q&&!q.weg?nummer(i):-2,s=SATZ[i];return n===-2||[s.sitz,s.geh,MB&&MB.wer===i?MB:null].some(function(a){return a&&a.fertig&&a.ort[n]})})}},
 probe:function(o){PROBE=o?Object.assign({tick:0,tempo:1,glocke:0,red:-1,seed:7},o):null;RING=null;G_ALT=null;return PROBE},zeit:function(t,z){if(PROBE)PROBE.tick=t;if(z!=null)ZEIT=z;takt(0)}};
if(root.addEventListener)root.addEventListener('ludus4u:tap',lautet);
})(typeof self!=='undefined'?self:this);
