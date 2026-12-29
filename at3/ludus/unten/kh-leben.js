// WAS DIE DATEI TUT: Leben im Krankenhaus unter dem Medicus (MEDICUS_FAHRPLAN.md, Schritt KH9b): self.L4KHLEBEN. Doktor bei der Visite, jammernde Patienten, Ratten, Fliegen, Tropfen, der wandernde Eimer.
// · Visite (nur Bettenetagen): Der Doktor (Originalfigur aus medicus-leute.png) kommt die Treppe herab, geht zu höchstens VISITE Patienten und berät sich mit seinem Hammer, nie mit dem Patienten.
//   Er ist nur hier, wenn ihn kh-valeria.js (KH9a) nicht führt: kommt Grom mit dem Horcher-Besuch, geht er vorher (dokFrei).
// · Jammern: Der Satz kommt aus dem echten Körper des Patienten (befund: fehlt, Bruch, Schädel, innen, blutet, tiefe Wunde unter TIEF, Dauerschaden, sonst schwach). Volle Daten werden nur für die nächsten
//   Sprecher geholt (daten, höchstens vier auf einmal), behalten wird nur die kurze Liste. Zahlen kommen aus werte(): fehlt eine, fällt der Satz weg.
// · Kein Satz und keine Rattenszene zweimal in PAUSE Sekunden; ist nichts mehr frei, ist es still. Höchstens zwei Sprechblasen zugleich im ganzen Haus: fremde Blasen (KH4 bis KH10) haben Vorrang, eigene weichen.
// · Ratten: elf Szenen (SZENEN), höchstens drei Ratten zugleich, von einem Mauerloch oder unter einem Bett zum nächsten. Der Eimer hat Füße, wandert von Tropfen zu Tropfen, weicht im letzten Augenblick aus
//   und steht still, sobald jemand vorbeikommt. Fliegen: eine Wolke zieht zum schmutzigsten Bett, zwei Fliegen wohnen beim Eimer.
// · Kosten: alles aus wenigen fillRect, keine eigenen Bilder außer zwei Sprechblasen (nur Bettenetagen, 0,22 MB) und den winzigen Mauerlöchern. Ruht von weitem (Zoom unter 0,5) und während der Vorstellung (KH10).
// · Schnittstelle: visite(), ratte(id), pause(an), stand(), log, probe({per, g}), _vor(s) und _alles() für Werkzeuge. Nichts im Spielstand, eigener Zufall (rnd).
// Texte sprache/kh-leben-en.json. Notausschalter ?kh9b=0, ?kh=0, ?kh1=0. Werkzeug tools/kh-leben.cjs, Test tests/at3-kh9b.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var L4=root.L4,U=root.L4U,X=root.L4KRANKENHAUS,B=root.L4UBAU,H=root.L4MEDHAUS,D=root.document;if(!L4||!U||!X||!B||!H||!D)return;
if(/[?&]kh9b=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V0=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var PAUSE=300,VISITE=5,TIEF=60,DTEMPO=32,ETEMPO=20,WEG=-9999,hs=B.hs,O='#1a110b',HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EISEN=['#3a3a3e','#6a6b71','#a3a5ac'];
var TX=null,K=null,ETAGE='',N=0,A='',uhr=0,ZZ=0,PROBE=null,PAUS=false,FILM=false,LAUF=0,M={takt:0,saetze:0,ratten:0,visiten:0,fehler:''};
var LOG=[],SATZ={},WANN={};
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function K2(g,x,y,w,h,c){R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,c)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function rnd(){ZZ++;return hs(ZZ,uhr*10|0,1409)}
function wahl(a){return a[Math.min(a.length-1,rnd()*a.length|0)]}
function fern(){return !K||K.kamera().z<.5}
function betten(){return A==='wards'}
function sicht(x,y,r){var c=K.kamera();return Math.abs(x-c.x)<c.cw/2/c.z+(r||0)&&Math.abs(y-c.y)<c.ch/2/c.z+(r||0)}

// ══════ Wer liegt wo und was fehlt ihm ══════
var PL=[],KURZ={},HOLT=false;
function per(){var G=PROBE&&PROBE.per?PROBE:root.AT3SPIEL&&root.AT3SPIEL.glad;return G&&G.per||{}}
function bett(i){return X.PLAETZE.wards.betten[i]}
function plaetzeNeu(){var Q=root.L4KHBETTEN;PL=Q&&betten()?Q.plaetze().filter(function(s){return s.pid&&s.liegt&&!s.umzug}):[]}
function daten(ids){if(PROBE)return Promise.resolve(ids.map(function(id){return{pid:id,g:PROBE.g&&PROBE.g[id]}}));var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.glaDaten?k.glaDaten({figur:ids}).then(function(L){return L||[]}):Promise.resolve([])}
var ZWEIG={lua:['lfa','lh'],rua:['rfa','rh'],lfa:['lh'],rfa:['rh'],lt:['lsh','lf'],rt:['rsh','rf'],lsh:['lf'],rsh:['rf']};
function gruppe(id){return id==='head'?'kopf':id==='neck'?'hals':id==='chest'?'brust':id==='belly'?'bauch':/^.(s|ua|fa|h)$/.test(id)?'arm':'bein'}
// Körper → {L: [[Art, Körperteil]], m: fehlende Stücke, f: Finger (nur mit genau einer Hand)}
function befund(g){var q=g&&g.body||{},L=[],m=0,id,p,o,t;for(id in TX.teil){p=q[id];if(!p)continue;t=gruppe(id);
  if(p.missing){for(o in ZWEIG)if(ZWEIG[o].indexOf(id)>=0&&q[o]&&q[o].missing)break;else o='';if(o)continue;m++;L.push(['fehlt.'+(/h$/.test(id)&&id.length===2?'hand':/^.f$/.test(id)?'fuss':t),id]);continue}
  if(p.fracture)L.push([p.fracture.skull?'schaedel':'bruch.'+(t==='arm'||t==='bein'?t:'rumpf'),id]);if(p.internal)L.push(['innen',id]);if(p.bleed>0)L.push(['blutet',id]);if(p.hp<TIEF)L.push(['wunde.'+t,id]);if(p.chronic>0)L.push(['dauer',id])}
 if(!L.length)L.push(['schwach','']);var l=q.lh&&!q.lh.missing,r=q.rh&&!q.rh.missing;return{L:L,m:m,f:l!==r?5:0}}
function gemerkt(s){var p=per()[s.pid],e=KURZ[s.pid];return p&&e&&e.gv===(p.gv|0)?e:null}
function holen(L){if(HOLT||!L.length)return;var P=per(),lauf=LAUF,gv={};L=L.slice(0,4).map(function(s){return s.pid});L.forEach(function(id){gv[id]=P[id]?P[id].gv|0:-1});HOLT=true;
 daten(L).then(function(r){HOLT=false;if(lauf!==LAUF||!K)return;r.forEach(function(e){if(e&&e.g){var b=befund(e.g);b.gv=gv[e.pid];KURZ[e.pid]=b}})},function(){HOLT=false})}
// Zahlen für einen Satz, alle in diesem Augenblick echt; null = diesen Satz nicht sagen
function werte(s,teil,stueck){var p=s&&per()[s.pid],b=p&&p.bett,e=s&&gemerkt(s),n=PL.length;
 return{t:teil?(stueck?TX.stueck:TX.teil)[teil]:null,h:p&&p.hp!=null?Math.round(p.hp):null,d:b&&b.tage>1?b.tage:null,n:s?s.i+1:null,k:n>1?n:null,a:n>2?n-1:null,m:e&&e.m>1?e.m:null,f:e&&e.f||null,r:RZAHL>1?RZAHL:null,s:E&&E.zuege>1?E.zuege:null}}
function fuell(z,w){var ok=true,t=z.replace(/\{(\w)\}/g,function(a,k){if(w[k]==null)ok=false;return w[k]});return ok?t:''}
// Ein Satz aus der Liste, der fünf Minuten nicht gefallen ist und dessen Zahlen stimmen
function frisch(L,w){var f=[];(L||[]).forEach(function(z){if(SATZ[z]!=null&&uhr-SATZ[z]<PAUSE)return;var t=fuell(z,w||{});if(t)f.push([z,t])});return f.length?wahl(f):null}

// ══════ Sprechblasen ══════ zwei feste Leinwände, zusammen mit den fremden nie mehr als zwei zugleich
var BL=[],REDE=X.rede;
function blasenAn(){if(REDE.an()){BL=[0,1].map(function(){return{r:{x:WEG,y:WEG,w:0,h:0},bis:-1,wer:'',h:null}});return}BL=[0,1].map(function(i){var b={c:U.leinwand(300,96),r:{x:WEG,y:WEG,w:0,h:0},bis:-1,wer:''};K.leben({id:'khl-blase-'+i,rect:b.r,fps:.2,ebene:'oben',male:function(g){if(b.r.w)g.drawImage(b.c,0,0,b.r.w*2,b.r.h*2,b.r.x,b.r.y,b.r.w,b.r.h)}});return b})}
function blasenWeg(){if(BL.length&&!BL[0].c){BL.forEach(stumm);BL=[];return}BL.forEach(function(b,i){b.c.width=b.c.height=0;if(K)K.entferne('khl-blase-'+i)});BL=[]}
function fremde(){return K.lebendes().filter(function(l){return l.rect.w>0&&/blase/i.test(l.id)&&!/^khl-/.test(l.id)}).map(function(l){return l.rect})}
function kreuzt(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h}
function stumm(b){if(b.h){b.h.zu();b.h=null}b.r.x=b.r.y=WEG;b.r.w=b.r.h=0;b.wer=''}
function offene(){return BL.filter(function(b){return b.r.w})}
function redet(w){return BL.some(function(b){return b.r.w&&b.wer===w})}
// Linke Kante der Blase: auf der Karte und, wenn der Sprecher zu sehen ist, ganz im Bild (Handy)
function links(x,w){var c=K.kamera(),h=c.cw/2/c.z,a=4,b=K.W-w-4;if(Math.abs(x-c.x)<h&&w<2*h-8){a=Math.max(a,c.x-h+4);b=Math.min(b,c.x+h-w-4)}return Math.round(Math.max(a,Math.min(b,x-w/2)))}
function sag(wer,x,y,z,s){if(!z||!BL.length||fern())return false;var F=fremde(),m=offene(),b=BL.filter(function(q){return !q.r.w})[0],mx=0,zl=[''];if(!b||F.length+m.length+(b.c?0:REDE.fremde('khl'))>1)return false;if(!b.c)return neuSag(b,wer,x,y,z,s);
 var g=b.c.getContext('2d'),t=z[1];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,300,96);g.font='18px "AT3 Text",monospace';
 t.split(' ').forEach(function(w){var v=zl[zl.length-1]?zl[zl.length-1]+' '+w:w;if(g.measureText(v).width>250&&zl[zl.length-1])zl.push(w);else zl[zl.length-1]=v});if(zl.length>3)M.fehler='zu lang: '+t;zl.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});
 var w=Math.ceil(mx/2)+12,h=zl.length*11+8,bx=links(x,w),p=Math.max(6,Math.min(w-6,Math.round(x-bx))),r={x:bx,y:Math.max(2,y-h-5),w:w,h:h+5};
 F.concat(m.map(function(q){return q.r})).forEach(function(q){if(kreuzt(r,q))r.y=q.y-r.h-2});if(r.y<2||F.concat(m.map(function(q){return q.r})).some(function(q){return kreuzt(r,q)}))return false;
 g.scale(2,2);R(g,1,0,w-2,h,'#3a2616');R(g,0,1,w,h-2,'#3a2616');R(g,2,1,w-4,h-2,'#f3e2b8');R(g,1,2,w-2,h-4,'#f3e2b8');R(g,p-3,h-1,6,2,'#3a2616');R(g,p-1,h+1,2,3,'#3a2616');R(g,p-2,h-2,4,2,'#f3e2b8');
 g.setTransform(1,0,0,1,0,0);g.textBaseline='top';g.fillStyle='#2a1a10';zl.forEach(function(q,i){g.fillText(q,12,8+i*22)});
 b.r.x=r.x;b.r.y=r.y;b.r.w=r.w;b.r.h=r.h;b.wer=wer;b.bis=uhr+(s||2.2+t.length*.05);gesagt(wer,z,t);K.neuZeichnen();return true}
// SPR4b: Wer redet, bestimmt nur noch, wann. Aussehen, Platz und Zipfel macht L4BLASE; die Stelle b.r ist nur zum Nachsehen
function kopfVon(wer){if(wer==='d')return DOK.fig?{x:DOK.x,y:DOK.y-REDE.STEHT}:null;var i=+wer.slice(1),s=PL.filter(function(q){return q.i===i})[0];return s?REDE.bett(i,s.guete):null}
function neuSag(b,wer,x,y,z,s){if(redet(wer))return false;var t=z[1],d=s||2.2+t.length*.05,h=REDE.sag('khl',function(){return kopfVon(wer)},t,{ms:d*1000});if(!h)return false;b.h=h;b.r.x=x;b.r.y=y;b.r.w=b.r.h=1;b.wer=wer;b.bis=uhr+Math.max(d,h.dauer/1000);gesagt(wer,z,t);return true}
function gesagt(wer,z,t){SATZ[z[0]]=uhr;M.saetze++;LOG.push({t:uhr,satz:z[0],text:t,wer:wer,etage:ETAGE,i:/^p/.test(wer)?+wer.slice(1):null})}
function blasenTakt(){var m=offene(),F;if(!m.length)return;m.forEach(function(b){var w=b.h&&b.h.welt();if(w){b.r.x=w.x;b.r.y=w.y;b.r.w=w.w;b.r.h=w.h}});m.forEach(function(b){if(uhr>b.bis||fern())stumm(b)});m=offene();if(!m.length)return;F=fremde();var fr=F.length+(m[0].c?0:REDE.fremde('khl'));if(!fr)return;
 m.forEach(function(b){if(F.some(function(q){return kreuzt(b.r,q)}))stumm(b)});m=offene().sort(function(a,b){return a.bis-b.bis});while(m.length&&m.length+fr>2)stumm(m.shift())}
function sagP(s,z){var b=bett(s.i);return sag('p'+s.i,b.x+12,b.y-40,z)}

// ══════ Die Patienten jammern ══════
var KT=4,ZULETZT={};
function klagen(s){var p=per()[s.pid],e=gemerkt(s),b=p&&p.bett,L=[],z,T=TX.klage;if(!e||!b)return null;if(p.hp<20)return frisch(T.sterbend);
 if(rnd()<.68){L=e.L.slice();if(b.grund==='op')L.push(['op','']);while(L.length){var q=L.splice(rnd()*L.length|0,1)[0];z=frisch(T[q[0]],werte(s,q[1],/^fehlt/.test(q[0])));if(z){z.art=q[0];return z}}}
 L=['zahlen','bett.'+s.guete,b.tage>1?'tage':b.tage===1?'morgen':'nie','allgemein'];if(e.m>1)L.push('mehr','mehr');while(L.length){z=frisch(T[L.splice(rnd()*L.length|0,1)[0]],werte(s));if(z)return z}return null}
function klageTakt(dt){KT-=dt;if(KT>0||!PL.length)return;KT=.8;if(fern()||offene().length||DOK.modus==='bett'||fremde().length>1)return;
 var L=PL.slice().sort(function(a,b){return(sicht(bett(b.i).x+30,bett(b.i).y,-20)-sicht(bett(a.i).x+30,bett(a.i).y,-20))||(ZULETZT[a.pid]||0)-(ZULETZT[b.pid]||0)||hs(a.pid,uhr|0,5)-hs(b.pid,uhr|0,5)}).slice(0,6),f=L.filter(function(s){return !gemerkt(s)}),i,z;holen(f);
 for(i=0;i<L.length;i++){if(!gemerkt(L[i]))continue;z=klagen(L[i]);ZULETZT[L[i].pid]=uhr+rnd();if(z&&sagP(L[i],z)){KT=6+rnd()*6;return}}}
// Der nächste Patient sagt etwas zu Ratte, Fliege, Tropfen oder Eimer
var RT=0;
function reaktion(L,x,y,r){if(uhr<RT||!PL.length||DOK.modus==='bett'||offene().length)return;var b=null,d=r||170;PL.forEach(function(s){var p=per()[s.pid],q=Math.hypot(bett(s.i).x+28-x,bett(s.i).y-10-y);if(p&&p.hp>=20&&q<d){d=q;b=s}});if(b&&sagP(b,frisch(L,werte(b)))){RT=uhr+12;KT=Math.max(KT,5)}}

// ══════ Wege ══════ Netz der Etage (KH1), dazu Plätze neben den Betten, Tropfstellen, Mauerlöcher und die Stellen unter den Betten
var HY=H.MASSE.fy-532,ORTE={      // t Tropfstellen, r Ruheplätze des Eimers, l Mauerlöcher [x, Wandfuß]
 shop:{t:[],r:[[252,HY+16],[300,HY+18],[440,HY+18]],l:[]},
 assess:{t:[[372,310],[900,646]],r:[[1197,420],[560,310]],l:[[546,144],[718,144],[306,480]]},
 hall:{t:[[412,356],[884,356]],r:[[700,350],[128,356]],l:[[530,150],[696,150]]},
 wards:{t:[[258,284],[1012,284],[384,404],[884,404],[262,530]],r:[[560,214],[720,226],[60,404]],l:[[158,144],[868,144]]}};
var NETZ=null;
function netzAn(){var Q=K.netz(),P=ORTE[A];NETZ={};Q.knoten.forEach(function(k){NETZ[k.id]={x:k.x,y:k.y,n:(Q.nach[k.id]||[]).map(function(e){return e[0]})}});
 function dazu(k,x,y,L){NETZ[k]={x:x,y:y,n:[]};L.forEach(function(q){NETZ[k].n.push(q);NETZ[q].n.push(k)})}function nah(x,y){var b='',d=1e9,k,q;for(k in NETZ){if(/^(tropf|ruhe|unter|loch)-|^treppauf|^kammer/.test(k))continue;q=Math.hypot(NETZ[k].x-x,(NETZ[k].y-y)*1.6);if(q<d){d=q;b=k}}return b}
 if(betten())X.PLAETZE.wards.betten.forEach(function(b,i){var q=NETZ['bett-'+i],l=['bett-'+i];if(i%4<3)l.push('bett-'+(i+1));dazu('neben-'+i,b.x+97,q.y-4,l)});
 P.t.slice(0,betten()?3+Math.min(2,N):9).forEach(function(q,i){dazu('tropf-'+i,q[0],q[1],[nah(q[0],q[1])])});P.r.forEach(function(q,i){dazu('ruhe-'+i,q[0],q[1],[nah(q[0],q[1])])});P.l.forEach(function(q,i){dazu('loch-'+i,q[0],q[1]+3,[nah(q[0],q[1]+110)])});
 if(betten())X.PLAETZE.wards.betten.forEach(function(b,i){dazu('unter-'+i,b.x+24,b.y-7,['bett-'+i])})}
function weg(a,b){var W={},vor={},zu={},k,c,P;W[a]=0;for(;;){c=null;for(k in W)if(!zu[k]&&(c===null||W[k]<W[c]))c=k;if(c===null)return null;if(c===b)break;zu[c]=1;if(c!==a&&/^(unter|loch)-/.test(c))continue;NETZ[c].n.forEach(function(n){var d=W[c]+Math.hypot(NETZ[n].x-NETZ[c].x,NETZ[n].y-NETZ[c].y);if(W[n]==null||d<W[n]){W[n]=d;vor[n]=c}})}
 P=[b];while(P[0]!==a)P.unshift(vor[P[0]]);P.lang=W[b];return P}
// Ein Stück gehen; wahr, wenn er da ist
function gehen(p,v,dt){var r=v*dt,z,d,dx;while(p.W.length&&r>0){z=NETZ[p.W[0]];dx=z.x-p.x;d=Math.hypot(dx,z.y-p.y);if(Math.abs(dx)>1.5)p.dir=dx<0?-1:1;if(d<=r){p.x=z.x;p.y=z.y;p.kn=p.W.shift();r-=d;p.ph+=d}else{p.x+=dx/d*r;p.y+=(z.y-p.y)/d*r;p.ph+=r;r=0}}return !p.W.length}

// ══════ Der Doktor bei der Visite ══════
var PNG=null,DOK={modus:'weg',t:9,x:0,y:0,dir:1,ph:0,kn:'',W:[],pose:'stehen',fig:null,s:null,da:{},n:0,u:0,st:0};
function blatt(){var Q=root.L4NPC,p=Q&&Q.personen?Q.personen().filter(function(x){return x.bild&&x.spec.blatt&&(x.id==='medicus'||x.id==='valeria')})[0]:null;if(p)return p.bild.img;
 if(!PNG){PNG=new root.Image();PNG.onload=function(){PNG.da=1;if(K)K.neuZeichnen()};PNG.src=pk7(BASIS+'../medicus-leute.png'+(V0?'?v='+V0:''))}return PNG.da?PNG:null}
function dokMalen(g,t){var b=blatt(),p=DOK,c;if(!b)return;c=p.pose==='gehen'?(p.ph/4.2|0)%8:p.pose==='reden'?14+((uhr*3.4|0)%5===4?1:(uhr*3.4|0)&1):p.pose==='schauen'?12+((uhr*.8|0)&1):8+(uhr*2|0)%4;g.drawImage(b,c*48,p.dir<0?94:0,48,94,Math.round(p.x)-24,Math.round(p.y)-86,48,94)}      // reden: der Hammer auf Augenhöhe
function dokFrei(){var Q=root.L4KHVALERIA,s=Q&&Q.stand();return !s||!s.d.da&&!(s.g&&s.g.art==='lauscher'&&s.g.i<7)}
function dokSetzen(){var f=DOK.fig;if(f){f.x=Math.round(DOK.x);f.y=f.fy=Math.round(DOK.y)}}
function dokWeg(t){if(DOK.fig&&K)K.entferne('khl-doktor');DOK.fig=null;DOK.modus='weg';DOK.t=t;DOK.W=[];DOK.s=null}
function dokKommt(){var q=NETZ.treppauf;DOK.modus='ab';DOK.kn='treppauf';DOK.x=q.x;DOK.y=q.y;DOK.dir=-1;DOK.ph=0;DOK.n=0;DOK.u=0;DOK.ruft=false;DOK.fig=K.figur({id:'khl-doktor',x:q.x,y:q.y,fy:q.y,bw:26,bh:92,tw:16,th:78,male:dokMalen,tippen:function(){karte('khl-doktor',TX.doktor,wahl(TX.doktor.zeilen))}});M.visiten++;LOG.push({t:uhr,visite:M.visiten,etage:ETAGE});DOK.modus='kommt'}
function sagD(L,w){return sag('d',DOK.x,DOK.y-88,frisch(L,w))}
function losZu(k){DOK.W=weg(DOK.kn,k)||[];if(DOK.W.length)DOK.W.shift();DOK.pose='gehen'}
function valNah(x,y,r){var Q=root.L4KHVALERIA,s=Q&&Q.stand().v;return !!(s&&s.da&&Math.abs(s.x-x)<r&&Math.abs(s.y-y)<44)}
function naechster(){var V=TX.visite,L=PL.filter(function(s){return(DOK.da[s.pid]==null||uhr-DOK.da[s.pid]>=PAUSE)&&!valNah(NETZ['neben-'+s.i].x,NETZ['neben-'+s.i].y,60)}),b=null,d=1e9;
 if(DOK.n<VISITE)L.forEach(function(s){var q=NETZ['neben-'+s.i],w=Math.abs(q.x-DOK.x)+Math.abs(q.y-DOK.y)*1.5+(sicht(q.x,q.y,-30)?0:600);if(w<d){d=w;b=s}});
 DOK.n++;if(b){DOK.s=b;DOK.modus='geht';holen([b]);losZu('neben-'+b.i);return}
 if(!PL.length&&DOK.n===1){DOK.s=null;DOK.modus='geht';losZu('neben-'+wahl([2,12,13]));return}
 DOK.modus='ab';DOK.ruft=false;losZu('treppauf')}
// Was der Doktor zu diesem Mann sagt: Fast tot, Zahl oder eine seiner echten Verletzungen
function diagnose(s){var V=TX.visite,p=per()[s.pid],e=gemerkt(s),L,q,z;if(!p)return null;if(p.hp<20&&(z=frisch(V.sterbend)))return z;if(rnd()<.2&&(z=frisch(V.zahlen,werte(s))))return z;
 L=e?e.L.slice():[];if(p.bett&&p.bett.grund==='op')L.push(['op','']);while(L.length){q=L.splice(rnd()*L.length|0,1)[0];z=frisch(V[q[0].split('.')[0]],werte(s,q[1],/^fehlt/.test(q[0])));if(z){z.art=q[0];return z}}return frisch(V.zahlen,werte(s))}
// Schritt für Schritt am Bett: ansehen, dem Hammer sagen, der Patient ruft dazwischen, wegdrehen, dem Hammer recht geben
function amBett(dt){var s=DOK.s,V=TX.visite,p=s&&per()[s.pid],ok=false,q;DOK.u+=dt;function weiter(){DOK.st++;DOK.u=0}
 if(s&&!PL.some(function(x){return x.pid===s.pid&&x.i===s.i})){naechster();return}
 if(DOK.st===0){DOK.pose='schauen';if(DOK.u>1.1)weiter()}
 else if(DOK.st===1){if(valNah(DOK.x,DOK.y,26)){naechster();return}DOK.pose='reden';if(DOK.u>.3)ok=s?sag('d',DOK.x,DOK.y-88,diagnose(s)):sagD(V.leer);if(ok||DOK.u>5)weiter()}
 else if(DOK.st===2){if(!redet('d')){DOK.pose='stehen';if(s)DOK.da[s.pid]=uhr;if(DOK.u>.4)weiter()}}
 else if(DOK.st===3){ok=!s||!p||p.hp<20;if(!ok){q=frisch(V.antwort);ok=!q||sagP(s,q)}if(ok||DOK.u>4)weiter()}
 else if(DOK.st===4){if(!s||!redet('p'+s.i)){if(DOK.u>.5){DOK.dir=-DOK.dir;weiter()}}}
 else if(DOK.st===5){DOK.pose='reden';if(DOK.u>.4)ok=sagD(V.schluss);if(ok||DOK.u>4)weiter()}
 else if(!redet('d')){DOK.pose='stehen';if(DOK.u>.6)naechster()}}
function dokTakt(dt){var m=DOK.modus;if(m==='weg'){DOK.t-=dt;if(DOK.t<=0){if(dokFrei()&&!fern())dokKommt();else DOK.t=3}return}
 if(m!=='ab'&&!dokFrei()){DOK.modus='ab';DOK.eilt=true;losZu('treppauf');return}
 if(m==='kommt'){DOK.pose='reden';DOK.u+=dt;if(!DOK.ruft)DOK.ruft=sagD(TX.visite.ankunft);if(DOK.ruft&&!redet('d')||DOK.u>7)naechster();return}
 if(m==='geht'){if(E&&E.modus!=='weg'&&Math.hypot(E.x-DOK.x,E.y-DOK.y)<64&&!redet('d'))sagD(TX.visite.eimer);if(gehen(DOK,DTEMPO,dt)){DOK.modus='bett';DOK.dir=-1;DOK.u=0;DOK.st=0}dokSetzen();blaseMit();return}
 if(m==='ab'){if(!DOK.ruft&&!DOK.eilt&&DOK.W.length<4)DOK.ruft=sagD(TX.visite.gehen)||DOK.W.length<2;if(gehen(DOK,DOK.eilt?DTEMPO*2.2:DTEMPO*1.2,dt)){DOK.eilt=false;dokWeg(45+rnd()*30);return}dokSetzen();blaseMit();return}
 amBett(dt)}
// Wer im Gehen redet, nimmt die Blase mit
function blaseMit(){BL.forEach(function(b){if(!b.r.w||b.wer!=='d'||b.h)return;var x=links(DOK.x,b.r.w),y=Math.max(2,Math.round(DOK.y-88-b.r.h));b.r.x=x;b.r.y=y;var o=offene().filter(function(q){return q!==b&&kreuzt(q.r,b.r)})[0];if(o)stumm(o)})}

// ══════ Tropfen ══════
var TR=[],FARBE=[['#9a2a1e','#c04a38'],['#7f8f4a','#b8c860'],['#5d8791','#a9d0d8']];
function tropfenAn(){TR=ORTE[A].t.slice(0,betten()?3+Math.min(2,N):9).map(function(q,i){var f=A==='hall'?FARBE[2]:betten()&&!N?FARBE[i===1?0:1]:FARBE[i%2+1],r={x:WEG,y:WEG,w:0,h:0},d={x:q[0],y:q[1],t:1+hs(i,N,33)*3,per:3.1+hs(i,N,34)*2.6,r:r,rot:f===FARBE[0],n:0,fang:false};
  K.bild({id:'khl-pfuetze-'+i,x:q[0]-15,y:q[1]-5,w:30,h:11,ebene:'hinten',flach:true,male:function(g){for(var j=-5;j<=5;j++){var w=Math.round(14*Math.sqrt(1-j*j/27)+hs(j,i,35)*2);R(g,15-w,5+j,2*w,1,j<-3?'rgba(14,16,14,.7)':d.rot?'rgba(74,18,14,.75)':'rgba(38,48,42,.8)')}R(g,8,3,6,1,f[1]);R(g,17,6,4,1,f[0])}});
  d.l=K.leben({id:'khl-tropf-'+i,rect:r,fps:.2,ebene:'sortiert',fy:q[1]+2,male:function(g){if(!r.w)return;if(d.t<.5){R(g,r.x+1,r.y,1,1,f[1]);R(g,r.x+1,r.y+1,2,4,f[0])}else{var u=(d.t-.5)/.26,b=2+u*5,y=r.y+6;R(g,Math.round(d.x-b),Math.round(y-Math.sin(u*3)*5),2,1,f[1]);R(g,Math.round(d.x+b),Math.round(y-Math.sin(u*3)*4),2,1,f[1]);R(g,Math.round(d.x-1),Math.round(y-Math.sin(u*3)*6),1,2,f[1])}}});return d})}
function tropfenTakt(dt){var ruh=fern();TR.forEach(function(d){d.t+=dt;if(d.t>=d.per&&!ruh&&sicht(d.x,d.y,60)){d.t=0;d.n++;d.fang=false}      // unsichtbar fällt nichts
  var u=d.t;if(u<.5&&!ruh){var tief=d.y-Math.max(0,E&&E.kn&&Math.abs(E.x-d.x)<8&&Math.abs(E.y-d.y)<8?13:0),y=d.y-112+u*u*4*112;if(y>=tief-4){d.t=.5;d.fang=tief<d.y;d.boden=tief}else{d.r.x=d.x-1;d.r.y=Math.round(y);d.r.w=3;d.r.h=6;d.l.fps=30;return}}
  if(d.t<.76&&!ruh){if(d.t===.5&&betten()&&hs(d.n,d.x,36)<.2)reaktion(d.rot?TX['tropfen.rot'].concat(TX.tropfen):TX.tropfen,d.x,d.y,120);d.r.x=d.x-9;d.r.y=d.boden-6;d.r.w=19;d.r.h=9;return}
  if(d.r.w){d.r.x=d.r.y=WEG;d.r.w=d.r.h=0;d.l.fps=.2}})}

// ══════ Der wandernde Eimer ══════ Er steht am Tropfen, nur nie im richtigen Augenblick
var E=null,EMERK={},PERS=[],PT=0;
function eimerAn(){var L=Object.keys(NETZ).filter(function(k){return/^(tropf|ruhe)-/.test(k)}),k=EMERK[ETAGE];if(!k||!NETZ[k])k=wahl(L);else k=wahl(L.filter(function(q){return q!==k}));      // war man fort, steht er woanders
 var q=NETZ[k],r={x:0,y:0,w:36,h:36};E={x:q.x+(/^tropf/.test(k)?15:0),y:q.y,kn:k,ph:0,dir:1,W:[],modus:'steht',t:4+rnd()*5,zuege:0,r:r,hub:0,starr:0,alt:''};EMERK[ETAGE]=k;
 E.l=K.leben({id:'khl-eimer',rect:r,fps:6,ebene:'sortiert',fy:q.y,male:function(g,t){eimerMalen(g,t)}});K.ort({id:'khl-eimer',name:TX.eimerkarte.name,sub:TX.eimerkarte.sub,rect:{x:q.x-12,y:q.y-22,w:24,h:26},platzhalter:false,tuer:{x:q.x,y:q.y+8},anker:{x:q.x,y:q.y-26}});eimerSetzen()}
function eimerSetzen(){var x=Math.round(E.x),y=Math.round(E.y),o;E.r.x=x-18;E.r.y=y-32;E.l.fy=y;o=K.ortVon('khl-eimer');if(o){o.rect=o.box={x:x-12,y:y-22,w:24,h:26};o.poly=[x-12,y-22,x+12,y-22,x+12,y+4,x-12,y+4];o.tuer={x:x,y:y+8};o.anker={x:x,y:y-26}}}
function eimerMalen(g,t){var x=Math.round(E.x),y=Math.round(E.y),d=E.dir,h=E.hub?3:0,w=E.hub&&E.modus==='geht'?((E.ph/4|0)&1?1:-1):0,i,p;R(g,x-9,y-1,19,3,'rgba(0,0,0,.42)');
 if(h){for(i=0;i<4;i++){p=((E.ph/3|0)+i)&1;R(g,x-6+i*4,y-3+(p?0:-1),2,3,'#c79a8a');R(g,x-6+i*4+(d>0?1:-1),y-1+(p?0:-1),2,1,'#e0b8a6')}for(i=0;i<8;i++)R(g,d>0?x-9-i:x+9+i,y-3-Math.round(Math.sin(i*.8+E.ph*.2)*1.6),1,1,'#8a6a60')}      // Füße und ein Schwanz
 else if(E.starr>0)for(i=0;i<4;i++)R(g,d>0?x-9-i:x+9+i,y-1,1,1,'#8a6a60');
 y-=h;for(i=0;i<13;i++){p=7-(i*.17|0);R(g,x-p-1+w*(i>8?1:0),y-1-(12-i),2*p+2,1,O)}for(i=0;i<12;i++){p=7-(i*.17|0);var a=x-p+w*(i>8?1:0),yy=y-13+i;R(g,a,yy,2*p,1,HOLZ[0]);R(g,a,yy,2,1,HOLZ[3]);R(g,a+2*p-3,yy,3,1,HOLZ[1]);if(i===3||i===8)R(g,a,yy,2*p,1,EISEN[1])}
 R(g,x-8+w,y-15,16,3,O);R(g,x-7+w,y-15,14,2,'#4f5a22');R(g,x-4+w,y-15,4,1,'#8a9a3a');R(g,x-8+w,y-17,1,3,EISEN[1]);R(g,x+7+w,y-17,1,3,EISEN[1]);for(i=0;i<5;i++)R(g,x-7+w+i*3,y-19+(i%4?-1:1),3,1,EISEN[2]);
 if(h){R(g,x-3,y+0,2,1,'#f0c050');R(g,x+2,y+0,2,1,'#f0c050')}      // da schaut jemand heraus
 for(i=0;i<2;i++){p=t*(2.1+i*.9)+i*3;R(g,Math.round(x+Math.sin(p)*9),Math.round(y-20+Math.cos(p*1.6)*5),1,1,'#0d0906')}}
function jemandNah(r){return PERS.some(function(f){return Math.abs(f.x-E.x)<r&&Math.abs(f.fy-E.y)<r*.8})}
function eimerTakt(dt){PT-=dt;if(PT<=0){PT=.25;PERS=K.figuren().filter(function(f){return(f.bh||0)>40&&!f.aus})}var m=E.modus,d,z;E.t-=dt;if(E.starr>0)E.starr-=dt;
 if(m==='steht'){E.hub=0;if(E.t<=0&&!fern()&&(E.t<-14||!jemandNah(70))){z=Object.keys(NETZ).filter(function(k){return/^(tropf|ruhe)-/.test(k)&&k!==E.kn&&k!==E.alt});if(!z.length){E.t=5;return}E.alt=E.kn;E.W=weg(E.kn,wahl(z));E.modus='geht';E.hub=1;E.l.fps=12;E.von=uhr;E.frei=0}}
 else if(m==='geht'){if(E.halt>0){E.halt-=dt;if(E.halt<=0||!jemandNah(80)&&E.halt<8){E.halt=0;E.hub=1;E.frei=uhr+6}return}
  if(uhr>E.frei&&jemandNah(58)){E.halt=10;E.hub=0;E.starr=.7;E.l.fps=6;return}E.hub=1;E.l.fps=12;
  if(gehen(E,ETEMPO,dt)){E.zuege++;EMERK[ETAGE]=E.kn;E.hub=0;E.l.fps=6;LOG.push({t:uhr,eimer:E.kn,etage:ETAGE,n:E.zuege});if(betten()&&rnd()<.6)reaktion(TX.eimer,E.x,E.y,190);if(/^tropf/.test(E.kn)){E.modus='lauert';E.i=+E.kn.slice(6);E.w=0;E.t=30;E.dreh=wahl([-1,1])}else{E.modus='steht';E.t=9+rnd()*8}}eimerSetzen()}
 else if(m==='lauert'){d=TR[E.i];if(!d||E.t<=0){E.modus='steht';E.t=6+rnd()*6;return}      // springt zur Seite, sobald der Tropfen fällt; beim dritten Mal ist er zu langsam
  if(d.t<.5&&d.t>.12&&E.w<2&&Math.abs(E.x-d.x)<3&&!fern()){E.w++;E.hub=1;E.ziel=d.x+15*E.dreh;E.modus='weicht';E.l.fps=20}else if(d.n!==E.dn&&d.t>=.5&&d.fang&&E.w>=2){E.modus='steht';E.t=8+rnd()*8}E.dn=d.n}
 else if(m==='weicht'||m==='zurueck'){z=E.ziel-E.x;d=(m==='weicht'?90:14)*dt;E.ph+=d;E.dir=z<0?-1:1;if(Math.abs(z)<=d){E.x=E.ziel;if(m==='weicht'){E.modus='spaeht';E.t=1.1;E.hub=0}else{E.modus='lauert';E.hub=0;E.t=30}E.l.fps=6}else E.x+=z<0?-d:d;eimerSetzen()}
 else if(m==='spaeht'){if(E.t<=0){E.modus='zurueck';E.ziel=TR[E.i].x;E.hub=1;E.l.fps=12}}}

// ══════ Ratten ══════
var RA=[],RZAHL=0,SZ=null,ST=5;
var SZENEN={knochen:{v:66,trag:['knochen']},verband:{v:52,trag:['verband']},parade:{v:46,trag:['loeffel','','fahne'],ab:21},muenze:{v:74,trag:['muenze']},zahn:{v:70,trag:['zahn']},brief:{v:60,trag:['brief']},kaese:{v:64,trag:['kaese'],sitz:3.6},hinkt:{v:24,trag:['kruecke']},starrt:{v:78,trag:[''],sitz:4.2},jagd:{v:104,trag:['wurst',''],ab:34},bett:{v:82,trag:[''],bett:1}};
function rattenAn(){RA=[0,1,2].map(function(i){var r={x:WEG,y:WEG,w:0,h:0},q={an:false,r:r,x:0,y:0,dir:1,ph:0,W:[],kn:'',trag:'',sitzt:0};q.l=K.leben({id:'khl-ratte-'+i,rect:r,fps:.2,ebene:'sortiert',fy:0,male:function(g){if(q.an)ratteMalen(g,q)}});return q});SZ=null;ST=5+rnd()*5;
 ORTE[A].l.forEach(function(q,j){K.bild({id:'khl-loch-'+j,x:q[0]-11,y:q[1]-22,w:22,h:23,fy:q[1]+.6,flach:true,male:function(g){var Z=root.L4MARKT&&root.L4MARKT.werk,i,h;for(i=0;i<13;i++){h=Math.round(Math.sqrt(1-Math.pow((i-6)/6.6,2))*11)+(hs(i,j,37)>.6?1:0);R(g,5+i,22-h,1,h,'#060403');if(hs(i,j,38)>.4)R(g,5+i,21-h,1,1,'rgba(220,200,160,.4)')}R(g,3,21,3,1,'#8a7a62');R(g,17,21,2,1,'#8a7a62');if(Z&&Z.klein&&!j){R(g,1,1,20,8,O);R(g,2,2,18,6,'#cbb583');Z.klein(g,TX.loch,11,2,'#4a2a18')}}})})}
function ratteMalen(g,o){var x=Math.round(o.x),y=Math.round(o.y),d=o.dir,s=betten()?Math.min(3,N):0,L=5+s,h=5+(s>>1),l=(o.ph/6|0)&1,F=['#3b3330','#4a403b','#6e5a52','#241e1c','#c79a8a'],i;function q(a,b,w,z,c){R(g,d>0?x+a:x-a-w,y+b,w,z,c)}
 R(g,x-L-1,y-1,2*L+3,2,'rgba(0,0,0,.35)');
 if(o.sitzt>0){q(-3,-h-5,6,h+4,F[0]);q(-2,-h-4,2,h+2,F[1]);q(-1,-h-9,6,5,F[0]);q(-1,-h-11,2,3,F[2]);q(5,-h-7,2,2,F[2]);q(2,-h-8,1,1,o.trag?'#f4e6b0':'#ff5a3a');q(2,-h-3,4,1,F[4]);q(-3,-1,7,1,F[4]);for(i=0;i<8;i++)q(-4-i,-1-(i>5?1:0),1,1,F[2])}
 else{for(i=0;i<8+s;i++)q(-L-1-i,-3-Math.round(Math.sin(i*.7+o.ph*.12)*1.4),1,1,F[2]);q(-L,-h,2*L,h-1,F[0]);q(-L+1,-h-1,2*L-4,1,F[0]);q(-L+2,-h,2*L-6,1,F[1]);q(L-1,-h+1,3,3,F[0]);q(L+2,-h+2,1,2,F[4]);q(L-2,-h-2,2,2,F[2]);q(L,-h+1,1,1,'#ff9a5a');q(-L+1+l,-1,2,1,F[4]);q(-L+4-l,-1,1,1,F[3]);q(L-4+l,-1,1,1,F[3]);q(L-2-l,-1,2,1,F[4])}
 var m=o.sitzt>0?6:L+3,b=o.sitzt>0?-h-4:-h+3;switch(o.trag){
  case'knochen':q(m-2,b-1,10,2,'#e8dfc6');q(m-3,b-2,2,2,'#fff8e2');q(m-3,b,2,2,'#fff8e2');q(m+7,b-2,2,2,'#fff8e2');q(m+7,b,2,2,'#d0c4a4');break;
  case'loeffel':q(m-1,b-9,1,10,EISEN[2]);q(m-2,b-13,3,4,'#d5d9de');break;
  case'fahne':q(-1,-h-14,1,14,HOLZ[3]);for(i=0;i<9;i++)q(-2-i,-h-14+Math.round(Math.sin(o.ph*.15+i*.8)),1,6,i%4<2?'#b8322a':'#e9dcb6');break;
  case'muenze':q(m-1,b-2,4,4,O);q(m,b-1,2,2,'#ffe08a');break;
  case'zahn':q(m-1,b-2,3,3,'#fff8e2');q(m-1,b+1,1,2,'#e2d6b4');q(m+1,b+1,1,2,'#e2d6b4');break;
  case'brief':q(m-2,b-3,9,6,O);q(m-1,b-2,7,4,'#f3e6c2');q(m+2,b-1,2,2,'#c0263a');break;
  case'kaese':q(m-2,b-3,6,5,O);q(m-1,b-2,4,3,'#f0c040');q(m,b-1,1,1,'#b88a1c');break;
  case'wurst':for(i=0;i<4;i++){var a=-2-i*7,z=-h-2+Math.round(Math.sin(o.ph*.2+i)*1.5);q(a-L,z+h-1,6,3,'#a84a30');q(a-L,z+h-1,6,1,'#cf6e4c')}q(m-1,b-1,4,3,'#a84a30');break;
  case'kruecke':q(L-1,-h-5,1,h+5,HOLZ[3]);q(L-2,-h-6,4,1,HOLZ[3]);q(-1,-h-1,4,h,'#e2d8b8');q(0,-h+1,2,2,'#8e2a20');break;
  case'verband':for(i=0;i<34;i++)q(-L-2-i,-1-Math.round(Math.abs(Math.sin(i*.35+o.ph*.08))*2),1,2,i%7<2?'#8e2a20':'#e2d8b8');q(-L-2,-h+1,L*2+3,1,'#e2d8b8')}}
function enden(){return Object.keys(NETZ).filter(function(k){return/^loch/.test(k)||A==='shop'&&/^(treppab|tuer)$/.test(k)})}
function ratteLos(id){var S=SZENEN[id],L=enden(),c=K.kamera(),best=null,bd=1e9,i,a,z,W,m,s;if(!S||SZ||S.bett&&!PL.length)return false;if(betten())for(i=0;i<24;i++)L.push('unter-'+i);if(L.length<2)return false;
 for(i=0;i<9;i++){a=wahl(L);z=S.bett?'unter-'+(s=wahl(PL)).i:wahl(L);if(a===z)continue;W=weg(a,z);if(!W||W.lang<150||W.lang>1100)continue;m=NETZ[W[W.length>>1]];var d=Math.hypot(m.x-c.x,m.y-c.y);if(d<bd){bd=d;best=[a,W]}}if(!best)return false;
 WANN[id]=uhr;SZ={id:id,S:S,n:0,m:NETZ[best[1][best[1].length>>1]],ruf:false,t:0};LOG.push({t:uhr,ratte:id,etage:ETAGE});RA.forEach(function(q,j){if(j>=S.trag.length)return;q.an=true;q.wartet=j*(S.ab||0)/S.v;q.W=best[1].slice(1);q.kn=best[0];q.x=NETZ[best[0]].x;q.y=NETZ[best[0]].y;q.ph=j*3;q.trag=S.trag[j];q.sitzt=0;q.sass=false;RZAHL++;M.ratten++});return true}
function ratteSetzen(q){var x=Math.round(q.x),y=Math.round(q.y);q.r.x=x-56;q.r.y=y-24;q.r.w=112;q.r.h=26;q.l.fy=y;q.l.fps=15}
function rattenTakt(dt){var n=0;if(!SZ){ST-=dt;if(ST>0||fern())return;var L=Object.keys(SZENEN).filter(function(k){return(WANN[k]==null||uhr-WANN[k]>=PAUSE)&&(!SZENEN[k].bett||PL.length)});ST=2;if(L.length&&ratteLos(wahl(L)))ST=24+rnd()*8;return}SZ.t+=dt;
 RA.forEach(function(q,j){if(!q.an)return;n++;if(q.wartet>0){q.wartet-=dt;return}if(q.sitzt>0){q.sitzt-=dt;q.ph+=dt*4;return}var S=SZ.S;if(S.sitz&&!q.sass&&NETZ[q.W[0]]===SZ.m&&Math.hypot(SZ.m.x-q.x,SZ.m.y-q.y)<26){q.sass=true;q.sitzt=S.sitz;return}
  if(gehen(q,S.v,dt)){q.an=false;q.r.x=q.r.y=WEG;q.r.w=q.r.h=0;q.l.fps=.2;return}ratteSetzen(q)});
 if(!SZ.ruf&&RA[0].an&&!(RA[0].wartet>0)&&Math.hypot(RA[0].x-SZ.m.x,RA[0].y-SZ.m.y)<40){SZ.ruf=true;var T=TX.ratte;reaktion(rnd()<.75?T[SZ.id].concat(T.alle.slice(0,1)):T.alle,RA[0].x,RA[0].y,200)}if(!n)SZ=null}

// ══════ Fliegen ══════ eine Wolke, sie zieht zum schmutzigsten Bett weiter
var FL=null;
function fliegenAn(){if(!betten()){FL=null;return}var r={x:WEG,y:WEG,w:34,h:28};FL={x:0,y:0,zx:0,zy:0,i:-1,t:3,r:r,da:false};FL.l=K.leben({id:'khl-fliegen',rect:r,fps:.2,ebene:'sortiert',fy:0,male:function(g,t){if(!FL||!FL.da)return;for(var i=0;i<6;i++){var p=t*(3.1+i*.6)+i*1.7,x=Math.round(FL.x+Math.sin(p)*(8+i)),y=Math.round(FL.y+Math.cos(p*1.35)*(5+i%4*1.6));R(g,x,y,2,1,'#0d0906');if((t*15+i|0)&1)R(g,x,y-1,1,1,'rgba(220,220,210,.55)')}}})}
function fliegenTakt(dt){if(!FL)return;var Q=root.L4KHBETTEN,L,d,v=46*dt;FL.t-=dt;if(FL.t<=0){FL.t=26+rnd()*16;if(!PL.length){if(FL.da){FL.da=false;FL.r.x=FL.r.y=WEG;FL.l.fps=.2}FL.t=6;return}
  L=PL.filter(function(s){return s.i!==FL.i}).sort(function(a,b){return Q.schmutz(b.nr)-Q.schmutz(a.nr)||hs(a.pid,uhr|0,39)-hs(b.pid,uhr|0,39)}).slice(0,5);if(!L.length)return;var s=wahl(L),b=bett(s.i);FL.i=s.i;FL.zx=b.x+10;FL.zy=b.y-34;FL.sagt=false;if(!FL.da){FL.x=FL.zx;FL.y=FL.zy;FL.da=true}}
 if(!FL.da)return;d=Math.hypot(FL.zx-FL.x,FL.zy-FL.y);if(d>v){FL.x+=(FL.zx-FL.x)/d*v;FL.y+=(FL.zy-FL.y)/d*v}else{FL.x=FL.zx;FL.y=FL.zy;if(!FL.sagt&&FL.t<20){FL.sagt=true;reaktion(TX.fliege,FL.x+18,FL.y+24,40)}}
 var x=Math.round(FL.x)-17,y=Math.round(FL.y)-13;if(FL.r.x!==x||FL.r.y!==y){FL.r.x=x;FL.r.y=y;FL.l.fy=y+60}FL.l.fps=fern()?.5:12}

// ══════ Karten zum Antippen ══════
function karte(id,T,z,mehr){X.karte(id,'<b>'+esc(T.name)+'</b><br><span class="leise">'+esc(T.sub)+'</span><p class="l4schild">'+(id==='khl-doktor'?'“'+esc(z)+'”':esc(z))+'</p>'+(mehr?'<p>'+esc(mehr)+'</p>':''))}
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='krankenhaus'||d.id!=='khl-eimer'||!K||!E||!TX)return;if(e.preventDefault)e.preventDefault();var T=TX.eimerkarte;karte('khl-eimer',T,wahl(T.zeilen),E.zuege?fuell(T.zuege,{s:E.zuege}):T.still)});

// ══════ Takt, Etage auf und zu ══════
var LT=0;
function filmAn(){var F=root.L4KHINTRO;return!!(F&&F.laeuft&&F.laeuft())}
function dingeAn(){netzAn();plaetzeNeu();if(betten())blasenAn();tropfenAn();eimerAn();rattenAn();fliegenAn();DOK.fig=null;DOK.modus='weg';DOK.t=betten()?7+rnd()*4:1e9;DOK.W=[]}
function dingeWeg(){if(!K)return;blasenWeg();dokWeg(8);K.lebendes().concat(K.bilder(),K.figuren()).map(function(q){return q.id}).filter(function(i){return/^khl-/.test(i)}).forEach(function(i){K.entferne(i)});TR=[];RA=[];SZ=null;E=null;FL=null}
function pause(an,film){an=!!an;if(an===PAUS)return;PAUS=an;FILM=an&&!!film;if(!K)return;if(an)dingeWeg();else dingeAn()}
function takt(dt){if(!K)return;var f=filmAn();if(f&&!PAUS)pause(true,true);else if(!f&&PAUS&&FILM)pause(false);if(PAUS)return;var t0=performance.now();uhr+=dt;LT-=dt;if(LT<=0){LT=.5;plaetzeNeu();if(LOG.length>4000)LOG.splice(0,2000)}
 tropfenTakt(dt);eimerTakt(dt);rattenTakt(dt);if(betten()){fliegenTakt(dt);dokTakt(dt);klageTakt(dt);blasenTakt()}M.takt+=(performance.now()-t0-M.takt)*.02}
function auf(k,n){zu();K=k;N=n;ETAGE=X.etage();A=/^wards/.test(ETAGE)?'wards':ETAGE;var lauf=++LAUF;KT=4;RT=0;RZAHL=0;if(filmAn()&&!PAUS)PAUS=FILM=true;if(!PAUS)dingeAn();
 Promise.resolve().then(function(){if(lauf===LAUF&&K===k)U.takt(function(dt){if(K===k)takt(dt)})})}      // als Letzter im Takt: sieht die Blasen aller anderen
function zu(){LAUF++;BL.forEach(stumm);K=null;DOK.fig=null;DOK.modus='weg';DOK.t=9;DOK.eilt=false;BL=[];TR=[];RA=[];SZ=null;E=null;FL=null;PL=[];KURZ={};PERS=[];HOLT=false;NETZ=null}
root.addEventListener('ludus4u:zu',function(e){if(!e.detail||e.detail.id!=='krankenhaus')return;zu();ETAGE=A='';if(PAUS&&FILM)PAUS=FILM=false});

root.L4KHLEBEN={PAUSE:PAUSE,SZENEN:SZENEN,ORTE:ORTE,log:LOG,mess:M,pause:function(an){pause(an)},texte:function(){return TX},befund:befund,netz:function(){return NETZ},
 visite:function(){if(!K||PAUS||!betten()||DOK.fig||!dokFrei())return false;dokKommt();return true},ratte:function(id){return !!K&&!PAUS&&!SZ&&ratteLos(id)},
 probe:function(o){PROBE=o||null;KURZ={}},_vor:function(s,dt){dt=dt||1/30;for(var i=0;i<s/dt;i++)takt(dt)},_sag:function(i,t){return sagP({i:i},[t,t])},_alles:function(){SATZ={};WANN={};DOK.da={}},
 stand:function(){return{uhr:uhr,etage:ETAGE,pause:PAUS,d:{modus:DOK.modus,da:!!DOK.fig,x:DOK.x,y:DOK.y,st:DOK.st,pose:DOK.pose,i:DOK.s?DOK.s.i:-1},blasen:offene().map(function(b){return{wer:b.wer,x:b.r.x,y:b.r.y,w:b.r.w,h:b.r.h}}),eimer:E&&{modus:E.modus,x:E.x,y:E.y,kn:E.kn,zuege:E.zuege,hub:E.hub,halt:E.halt||0},ratten:RA.filter(function(q){return q.an&&!(q.wartet>0)}).map(function(q){return{x:q.x,y:q.y,trag:q.trag,sitzt:q.sitzt>0}}),szene:SZ?SZ.id:'',rzahl:RZAHL,tropfen:TR.map(function(d){return{x:d.x,y:d.y,t:d.t,n:d.n,fang:d.fang,rot:d.rot}}),fliegen:FL&&{da:FL.da,i:FL.i,x:FL.x,y:FL.y}}},
 bereit:Promise.all([root.fetch(BASIS+'../../sprache/kh-leben-en.json'+(V0?'?v='+V0:'')).then(function(r){if(!r.ok)throw new Error('kh-leben-en.json '+r.status);return r.json()}),X.bereit]).then(function(j){TX=j[0];['shop','assess','hall','wards'].forEach(function(id){X.anmelden(id,auf)})}).catch(function(e){if(root.console)console.warn('KH9b:',e)})};
})(typeof self!=='undefined'?self:this);
