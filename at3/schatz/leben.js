// WAS DIE DATEI TUT: Aurelias Tag in der Schatzkammer (AT3 Schritt SC7, SCHATZKAMMER_FAHRPLAN.md). self.AT3SCHATZLEBEN, nur Hauptkern (die Rechnung läuft auch in Node). Wird von ludus/unten/schatzkammer.js geladen, sobald jemand hinuntergeht, und meldet sich an der Stelle „leben“ von L4SCHATZ an.
// Aurelia, Bob und die Maus: Gold wecken, polieren, zählen, an der Tür horchen, Sack annehmen, ausschütten, baden, zudecken, schlafen, dazu drei Grade des Weinens. 38 kleine Szenen, keine zweimal in einer Minute.
// · REINE RECHNUNG aus Weltuhr und kern.schatz(): plan(t, o) sagt zu jedem Tick des Tages, wer wo was tut. Kein Zufall, nichts im Spielstand. Wer mitten hineinkommt, sieht genau das Richtige. HIER WIRD NICHTS GEBUCHT.
// · Die Uhrzeit des Ausschüttens ist AT3KASSENBUCH.ABGABE (kassenbuch.js wird dafür mitgeladen, nur gelesen), alle anderen Zeiten des Abends sind Abstände dazu. Sobald die Weltuhr darüber geht, fragt L4SCHATZ.neu() neu: Der Haufen wächst um die Summe im Sack,
//   die große Zahl an der Wand bleibt, denn der Sack war schon in der Kasse. Was der Sack brachte, ist min(Summe, Haufen danach): Wer am selben Tag mehr ausgibt, als im Haufen liegt, bekommt auch das richtig gesagt.
// · Silvius ist hier nur zu hören (FI13 zeigt ihn draußen vor der Tür), der Sack rutscht durch die Klappe. So steht er nie an zwei Orten. Die Übergabe Hand in Hand baut SC11.
// · WEINEN (traene 1–3 aus dem Weltkern): einmal je Tag und Grad, nur wenn jemand hinsieht, nie während des Ausschüttens. Gemerkt nur bis zum Neuladen (GESEHEN). Danach immer ein Satz, der entlastet. Sie macht dem Spieler nie Vorwürfe.
// · TODESTAG (trauertag): nur Sätze aus „still“, keine Marotten mit Männern, kein schwarzes Tuch, der Deckel auf The Sand ist zu.
// · Über Tempo 4 entfallen Sack, Schütten und Bad (das Spiel selbst kann höchstens Tempo 3), bei „Bewegung reduzieren“ stehen alle still an ihrem Platz.
// · Bildbögen (komitee/overdraft.png, schatz/bob.png) nur, solange die Kammer offen ist. Ein Figurenpunkt ist dort 2 × 2 Bildpunkte groß, hier wird je Bild ohne Verlust auf die Hälfte gelegt: ein Viertel des Speichers.
// · Schnittstelle für SC8 und SC11: AT3SCHATZLEBEN.stand() → {ph, id, aurelia:{x, y, folge}, bob, maus, weint}; an der Stelle „leben“ gibt wo('aurelia'|'bob'|'maus'|'silvius') den Punkt über dem Kopf.
// Notausschalter: ?sc7=0 (Kammer ohne Leute wie bisher), ?sc=0. Texte sprache/schatz-leben-en.json. Test tests/at3-sc7.cjs, Bilder, Videos und Messung tools/sc7-bilder.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;
// ══════ Rechnung (auch Node) ══════ Zeiten in Ticks des Tages: 500 je Stunde, 20 je Sekunde bei Tempo 1
var TAG=12000,FRUEH=3000,VORMITTAG=5000,NACHMITTAG=8000,BADENDE=10250,STUECK=160,WEG=36;
var V0=-150,KLOPF=-112,KLAPPE=-98,ZIEH=-84,NIMM=-40,HEB=-11,LEER=60,FROH=85,HIN=112,SPRUNG=134,NASS=156;      // Abend, Abstand zu ABGABE: Gang zur Tür · Klopfen · Sack rutscht herein · ziehen · aufnehmen · heben · 0 = ausschütten · leer schütteln · freuen · zum Bad · springen · baden
// Szenen: o Platz · a [[Sekunden, Folge], …] die letzte läuft weiter · l schaut nach links · b Folge von Bob · m was die Maus tut · x loses Ding · s [[wer, Satz, Sekunde], …]
var SZENEN={
 wecken:{o:'a0',a:[[1.9,'<zudecken'],[9,'stehen']],s:[['aurelia','wecken',1]]},
 polieren:{o:'a1',a:[[9,'polieren']],s:[['aurelia','polieren',.6]]},
 kuss:{o:'a0',a:[[9,'kuss']],b:'gruss',s:[['aurelia','kuss',.8]]},
 fluestern:{o:'a1',a:[[9,'fluestern']],m:'horcht',s:[['aurelia','fluestern',.6]]},
 schnuppern:{o:'a0',a:[[9,'schnuppern']],s:[['aurelia','schnuppern',1.6]]},
 ringe:{o:'a1',a:[[9,'ringe']],b:'nicken',s:[['aurelia','ringe',.6]]},
 umsehen:{o:'a0',a:[[1.6,'umsehen'],[9,'zeigHoch']],m:'lauf',s:[['aurelia','umsehen',1.4]]},
 bobfrueh:{o:'bob',a:[[2.6,'zeigMitte'],[9,'stehen']],b:'gruss',m:'putzt',s:[['bob','bob',.8]]},
 rolle:{o:'a1',a:[[1.4,'stehen'],[2.6,'zeigTief'],[9,'drama']],l:1,x:'rolle',m:'fang',s:[['aurelia','rolle',1.4]]},
 koepfe:{o:'a0',a:[[9,'koepfe']],s:[['aurelia','koepfe',.6]]},
 zaehlen:{o:'a1',a:[[9,'zaehlen']],b:'nicken',s:[['aurelia','zaehlen',.8]]},
 mausstreit:{o:'maus',a:[[1.2,'zeigTief'],[2.6,'reden'],[9,'zeigTief']],m:'gegen',s:[['aurelia','mausstreit',.6]]},
 mausklau:{o:'a0',a:[[1.4,'koepfe'],[9,'zeigMitte']],m:'klau',s:[['aurelia','mausklau',1.6]]},
 bobruege:{o:'bob',a:[[2.4,'zeigHoch'],[9,'reden']],b:'reden',s:[['aurelia','bobruege',.4],['bob','bobruege',3.7]]},
 augenzu:{o:'paar',a:[[9,'augenzu']],b:'blind',s:[['aurelia','augenzu',.5],['bob','augenzu',3.8]]},
 wiegen:{o:'a1',a:[[9,'wiegen']],m:'putzt',s:[['aurelia','wiegen',.6]]},
 bobzaehlt:{o:'bob',a:[[9,'umsehen']],b:'zaehlen',s:[['bob','bobzaehlt',.5],['aurelia','bobzaehlt',3.8]]},
 horchen:{o:'tuer',a:[[9,'horchen']],s:[['aurelia','horchen',.8]]},
 trommeln:{o:'tuer',a:[[9,'ringe']],b:'nicken',s:[['aurelia','trommeln',.6]]},
 falsch:{o:'tuer',a:[[1.2,'horchen'],[2.8,'drama'],[9,'stehen']],b:'gruss',s:[['aurelia','falsch',1.2],['bob','falsch',4]]},
 warten:{o:'a0',a:[[9,'umsehen']],m:'putzt',s:[['aurelia','umsehen',.8]]},
 ueben:{o:'tuer',a:[[9,'ueben']],s:[['aurelia','ueben',.5]]},
 tuernase:{o:'tuer',a:[[9,'schnuppern']],m:'lauf',s:[['aurelia','tuernase',1.4]]},
 wette:{o:'bob',a:[[9,'reden']],b:'reden',s:[['aurelia','wette',.5],['bob','wette',3.8]]},
 mausbote:{o:'maus',a:[[2.6,'zeigMitte'],[9,'horchen']],m:'bote',s:[['aurelia','mausbote',.5]]},
 bad:{o:'bad',a:[[9,'baden']],b:'nicken',s:[['aurelia','bad',1.8]]},
 ente:{o:'bad',a:[[2,'baden'],[9,'schrubben']],b:'helm',s:[['aurelia','ente',1.8]]},
 schrubben:{o:'bad',a:[[9,'schrubben']],b:'zaehlen',m:'lauf',s:[['aurelia','schrubben',1.8]]},
 badaugen:{o:'bad',a:[[9,'baden']],b:'trauer',s:[['aurelia','badaugen',1.6],['bob','badaugen',4.6]]},
 zudecken:{o:'a0',a:[[1.9,'!zudecken'],[9,'zudeckenHalt']],s:[['aurelia','zudecken',.8]]},
 atem:{o:'bett',a:[[9,'schlafen']],b:'nicken',s:[['aurelia','schlafen',1]]},
 bobwer:{o:'bett',a:[[9,'schlafen']],b:'reden',s:[['bob','bobwer',.6]]},
 mausnacht:{o:'bett',a:[[9,'schlafen']],b:'nicken',m:'klau',s:[['aurelia','mausnacht',2.4]]},
 bobpoliert:{o:'bett',a:[[9,'schlafen']],b:'helm',s:[['bob','bobpoliert',.6]]},
 traum:{o:'bett',a:[[9,'schlafen']],b:'stehen',m:'horcht',s:[['aurelia','traum',.8]]},
 bobschicht:{o:'bett',a:[[9,'schlafen']],b:'zaehlen',m:'putzt',s:[['bob','bobschicht',.6]]},
 nachtrolle:{o:'bett',a:[[9,'schlafen']],b:'helm',x:'rolle',m:'fang'},
 bobnachts:{o:'bett',a:[[9,'schlafen']],b:'gruss',m:'lauf',s:[['bob','bob',.8]]}};
var FOLGE={frueh:['polieren','fluestern','kuss','ringe','schnuppern','rolle','bobfrueh','umsehen'],tag:['koepfe','mausstreit','zaehlen','bobruege','mausklau','augenzu','wiegen','bobzaehlt'],tuer:['horchen','wette','trommeln','mausbote','falsch','warten','ueben','tuernase'],bad:['bad','ente','badaugen','schrubben'],nacht:['atem','bobwer','mausnacht','bobpoliert','traum','nachtrolle','bobschicht','bobnachts']};
var ERSTE={frueh:'wecken',nacht:'zudecken'};
function klemm(v){return v<0?0:v>1?1:v}
function weich(u){u=klemm(u);return u*u*(3-2*u)}
function badEnde(A){return Math.max(BADENDE,A+400)}
// Was der Sack brachte (nachher) oder bringen wird (vorher), aus kern.schatz()
function bringt(b,nachher){var s=b&&b.buch&&b.sack&&b.sack.fest?b.sack.summe:0;return Math.max(0,Math.min(s,nachher?b.haufen:b.gold))}
function groesse(n){return n<=0?0:n<100?1:n<500?2:n<1500?3:4}
function phase(t,A){var B=badEnde(A);return t<FRUEH?['nacht',B-TAG,FRUEH]:t<VORMITTAG?['frueh',FRUEH,VORMITTAG]:t<NACHMITTAG?['tag',VORMITTAG,NACHMITTAG]:t<A+V0?['tuer',NACHMITTAG,A+V0]:t<A+NASS?['abend',A+V0,A+NASS]:t<B?['bad',A+NASS,B]:['nacht',B,FRUEH+TAG]}
// o = {A, tempo, tag, buch} → {ph, id, nr, q (Sekunden in der Szene), von, nach, u (Weg 0–1), dt}. Eine Szene dauert bei jedem Tempo acht echte Sekunden.
function plan(t,o){var A=o.A,k=Math.max(1,o.tempo||0),tag=o.tag||0,P=phase(t,A),B=badEnde(A),n=P[0],i,L,id,g,vor;
 if((k>4||!o.buch)&&t>=A+V0&&t<B){if(k>4)return{ph:'warte',id:t<A?'horchen':'wiegen',nr:'w'+(t<A?0:1)+tag,q:5+(t-A-V0)/20/k%3,von:t<A?'tuer':'a1',nach:t<A?'tuer':'a1',u:1,dt:t-A};P=t<A?['tuer',NACHMITTAG,A]:t<A+NASS?null:P;if(!P){g=(t-A)/20;return{ph:'abend',id:'ohne',nr:'o'+tag,q:g,von:'tuer',nach:'bad',u:klemm((t-A)/SPRUNG),dt:t-A}}n=P[0]}
 if(n==='abend')return{ph:n,id:'abend',nr:'a'+tag,q:(t-A-V0)/20,dt:t-A,von:'tuer',nach:'tuer',u:1};
 if(t<FRUEH)tag--;var F=FOLGE[n],S=STUECK*k,e=ERSTE[n]?1:0;i=Math.floor((t-P[1])/S);if(i>0&&P[2]-P[1]-i*S<S*.5)i--;      // ein kurzer Rest gehört noch zur Szene davor
 id=e&&i===0?ERSTE[n]:F[((i-e)+tag*3)%F.length];
 if(i>0)vor=SZENEN[e&&i===1?ERSTE[n]:F[((i-e-1)+tag*3)%F.length]].o;else vor=n==='frueh'?'bett':n==='bad'||n==='nacht'?(k>4&&n==='nacht'?'a1':'bad'):n==='tag'?ortAm(VORMITTAG-1,o):ortAm(NACHMITTAG-1,o);
 var q=(t-P[1]-i*S)/20/k,z=SZENEN[id],weg=vor===z.o?0:WEG/20;return{ph:n,id:id,nr:n+tag+'.'+i,q:Math.max(0,q-weg),von:vor,nach:z.o,u:weg?klemm(q/weg):1,dt:t-A}}
function ortAm(t,o){return plan(t,o).nach}
// Der Abend als Bild: Haltung, Platz und Sack. dt = Ticks seit ABGABE, leer = nichts im Sack
function abend(dt,leer,vor){var r={von:'tuer',nach:'tuer',u:1,a:'stehen',q:0,sack:null,li:0};function f(a,ab,voll){r.a=a;r.q=(dt-ab)/20;if(voll)r.nr=voll}
 if(dt<KLOPF){r.von=vor;r.u=klemm((dt-V0)/(KLOPF-V0));f(r.u<1&&vor!=='tuer'?'gehen':'horchen',V0)}
 else if(dt<KLAPPE)f('horchen',KLOPF);
 else if(dt<ZIEH){f('zeigTief',KLAPPE);r.sack=['klappe',weich((dt-KLAPPE)/9)]}
 else if(dt<NIMM){r.nach='kippen';r.u=(dt-ZIEH)/(NIMM-ZIEH);f('gehen',ZIEH);r.sack=['hinterher',1]}
 else if(dt<HEB){r.von=r.nach='kippen';f('nehmen',NIMM);r.fr=Math.min(leer?2:6,Math.floor((dt-NIMM)/(HEB-NIMM)*7));if(r.fr<3)r.sack=['hinterher',1]}
 else if(dt<0){r.von=r.nach='kippen';f(leer?'leer':'heben',HEB);if(!leer)r.fr=Math.min(3,Math.floor((dt-HEB)/-HEB*4))}
 else if(dt<LEER){r.von=r.nach='kippen';f(leer?'leer':'kippen',0)}
 else if(dt<FROH){r.von=r.nach='kippen';f('leer',LEER)}
 else if(dt<HIN){r.von=r.nach='kippen';f(leer?'wiegen':'kuss',FROH)}
 else if(dt<SPRUNG){r.von='kippen';r.nach='bad';r.u=(dt-HIN)/(SPRUNG-HIN);f('gehen',HIN)}
 else{r.von=r.nach='bad';f('springen',SPRUNG);r.fr=Math.min(6,Math.floor((dt-SPRUNG)/(NASS-SPRUNG)*7));r.nass=klemm((dt-SPRUNG-13)/8)}
 return r}
// Weinen: q = echte Sekunden seit Beginn. Grad 1 bis 3, still = Todestag
var DAUER=[0,9.5,18,27],GANG=1.8;
function weinen(g,q,still){var r={a:'gehen',q:q,u:klemm(q/GANG),amph:-1,tuch:0,bob:null,traenen:0,sagt:null},t=q-GANG;if(t<0){if(g>1&&!still)r.amph=0;return r}r.u=1;
 if(still){r.a=t<4.5?'schniefen':'stehen';r.q=t;r.bob='trauer';r.sagt=t>.4?['aurelia','still']:null;return r}
 if(g===1){r.a=t<4.2?'schniefen':'wiegen';r.q=t;r.sagt=t<.3?null:t<4.2?['aurelia','schniefen']:['aurelia','trost'];return r}
 if(g===2){r.amph=Math.min(3,Math.floor(klemm(t/9)*3.99));r.a=t<1.4?'schniefen':t<7.6?'weinen':t<9.6?'drama':t<11.4?'schniefen':'wiegen';r.q=t;r.traenen=t>1&&t<9.4?1:0;r.bob=t<12?'trauer':null;r.sagt=t<.3?null:t<5?['aurelia','weinen']:t<11.4?['aurelia','weinen2']:['aurelia','trost'];return r}
 r.amph=Math.min(3,Math.floor(klemm((t-2)/12)*3.99));r.tuch=t<1.2?0:t<3.6?(t-1.2)/2.4:t<20?1:klemm(1-(t-20)/2.2);r.bob=t<21?'trauer':null;r.traenen=t>2.6&&t<19?1:0;
 if(t<20){r.a='zusammenbruch';r.q=t;var i=Math.floor(t*4);r.fr=i<9?i:6+(i-9)%3}else{r.a='wiegen';r.q=t-20}
 r.sagt=t<1?null:t<6.4?['aurelia','zusammen']:t<10?['bob','zusammen']:t<15?['aurelia','zusammen2']:t<20.4?null:['aurelia','trost'];return r}
var R={SZENEN:SZENEN,FOLGE:FOLGE,plan:plan,abend:abend,weinen:weinen,bringt:bringt,groesse:groesse,badEnde:badEnde,DAUER:DAUER,V0:V0,NASS:NASS};
if(NODE){module.exports=R;if(!root.document)return}

// ══════ Anzeige ══════
var SKRIPT=root.document.currentScript&&root.document.currentScript.src||'',HIER=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'',SUCHE=root.location&&root.location.search||'';
if(/[?&]sc7=0(?![0-9])/.test(SUCHE)||!root.L4SCHATZ||!root.L4U)return;
var U=root.L4U,S4=root.L4SCHATZ,RUHE=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches),TX=null,K=null,B=null,FIG={},LADT=null,SEIT=0,M={n:0,takt:0,max:0,bogenMb:0,ladeMs:0,fehler:null};
var T=0,UHR=0,PAUSE=0,JETZT=null,AKT={},GESPROCHEN='',LETZT='',WE=null,HEIM=null,GESEHEN={tag:-1,grad:0},VORHER=null,DB={},TUCH=null,TEILE={},DECKEL=0,POS={x:390,v:1300},ABG=0,LEIH=0;
function ev(n){return Math.round(n/2)*2}
function kern(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.zustand?k:null}
function abgabe(){return root.AT3KASSENBUCH&&root.AT3KASSENBUCH.ABGABE}

// ── Bildbögen: je Bild verlustfrei auf die Hälfte, dicht gepackt, in Häppchen ──
function hole(p){return root.fetch(HIER+p+VQ).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r})}
function* packe(n,j,bi){var W=384,b=j.b,x=0,y=0,h=0,P=[],i,o=b.map(function(e,i){return i}).sort(function(a,c){return b[c][3]-b[a][3]});o.forEach(function(i){var w=b[i][2]/2,hh=b[i][3]/2;if(x+w>W){x=0;y+=h;h=0}P[i]=[x,y,w,hh,b[i][4]/2,b[i][5]/2];x+=w;h=Math.max(h,hh)});
 var c=root.AT3HAUFEN.leinwand(W,y+h),g=c.getContext('2d');g.imageSmoothingEnabled=false;yield;for(i=0;i<b.length;i++){var e=b[i],p=P[i];g.drawImage(bi,e[0],e[1],e[2],e[3],p[0],p[1],p[2],p[3]);if(i%6===5)yield}if(bi.close)bi.close();FIG[n]={f:j.folgen,b:P,p:b,c:c,kopf:j.b};M.bogenMb=0;for(var k in FIG)M.bogenMb+=FIG[k].c.width*FIG[k].c.height*4/1048576}
function bogen(n,p,nr){return Promise.all([hole(p+'.json').then(function(r){return r.json()}),hole(p+'.png').then(function(r){return r.blob()}).then(function(b){return root.createImageBitmap(b)})]).then(function(r){if(!K||nr!==SEIT){if(r[1].close)r[1].close();return}S4.arbeit(packe(n,r[0],r[1]))})}
function skriptBuch(){return new Promise(function(ok){if(root.AT3KASSENBUCH)return ok();var s=root.document.createElement('script');s.src=HIER+'../kassenbuch.js'+VQ;s.onload=s.onerror=function(){ok()};root.document.head.appendChild(s)})}
function texte(){return TX?Promise.resolve():hole('../sprache/schatz-leben-en.json').then(function(r){return r.json()}).then(function(j){TX=j;S4.woerter(j)})}

// ── Kleine Dinge im Raster der Kammer ──
var MALE={
 sack:function(g){var P=root.AT3HAUFEN.Pinsel,q=new P(76,64),J=['#4c321a','#6b4826','#8a6036','#a87a4a','#c4985f','#dcb880'],r=[17,17,21,25,29][g],h=[7,17,21,26,30][g],y=56;
  if(!g){q.viel([[14,48],[26,42],[48,44],[60,50],[56,56],[16,56]],J,function(x,y){return .8-(y-42)/22});q.r(54,42,10,6,J[1]);q.r(56,40,6,4,J[4]);q.r(30,46,8,6,'#6b717c')}
  else{q.dreh(36,y-h*1.5,h*1.5,function(u){return u<.18?r*.42:r*Math.min(1,.5+Math.sin((u-.18)*1.9)*.55)},J,{unten:.3});q.r(36-r*.5,y-h*1.5+4,r,4,'#701621');q.viel([[36-r*.45,y-h*1.5+2],[36-r*.62,y-h*1.5-6],[36,y-h*1.5-2],[36+r*.6,y-h*1.5-8],[36+r*.45,y-h*1.5+2]],J,function(){return .9});q.r(36-r*.5,y-h*.7,10,8,'#6b717c');q.r(36-r*.5,y-h*.7,2,2,'#d8dadb');q.r(36+r*.2,y-h*.45,8,6,'#b93a40');if(g>2){q.r(36-4,y-h,6,4,'#f8da76');q.r(36+r*.7,y-6,8,4,'#e6b642')}}
  return{c:q.rand().klein(),ax:36,ay:58}},
 kleider:function(){var P=root.AT3HAUFEN.Pinsel,q=new P(72,42),G=['#0f3a30','#17543f','#1f6f52','#2f8a68','#54ab84'];q.viel([[2,32],[8,24],[18,26],[22,16],[32,20],[40,12],[52,16],[54,26],[62,24],[70,30],[68,36],[4,36]],G,function(x,y){return .75-(y-12)/34+Math.sin(x*.42)*.16});q.li(24,20,20,34,G[0],2);q.li(40,16,44,34,G[0],2);q.li(54,26,50,34,G[0],2);q.li(30,22,32,32,G[4],2);q.li(47,17,50,24,G[4],2);
  [[12,30],[20,30],[28,28],[36,30],[44,28],[52,30],[58,32]].forEach(function(e){q.r(e[0],e[1],8,2,'#e6b642');q.r(e[0],e[1]+2,8,2,'#8f5a14')});q.r(62,28,6,6,'#e6b642');q.r(64,30,2,2,'#b93a40');q.r(4,34,10,4,'#5a2050');q.r(4,34,8,2,'#7e3a70');q.r(16,36,10,4,'#5a2050');q.r(16,36,8,2,'#7e3a70');return{c:q.rand().klein(),ax:34,ay:36}},
 deckel:function(){var P=root.AT3HAUFEN.Pinsel,T=root.AT3TRUHEN.bild('sand',0),ST=['#5a5143','#7a6f5d','#998d77','#b5a98f','#cec3a8','#e6dcc2'],q=new P(T.c.width,62),c=root.AT3HAUFEN.leinwand(T.c.width,T.c.height),g=c.getContext('2d');      // die Platte liegt, wie sie soll
  g.imageSmoothingEnabled=false;g.drawImage(T.c,0,56,T.c.width,T.c.height-56,0,56,T.c.width,T.c.height-56);q.viel([[14,34],[124,34],[134,46],[2,46]],ST,function(x,y){return .95-(y-34)/60});q.stoff(2,46,134,14,ST,'stein',5);q.r(30,38,18,2,'#998d77');q.r(76,40,26,2,'#998d77');q.r(62,34,14,6,'#e8dfc2');q.r(66,24,4,12,'#e8dfc2');q.r(66,18,4,6,'#fbb038');q.r(66,20,2,4,'#fff0a0');var k=q.rand().bild();g.drawImage(k,0,0);return{c:c,ax:T.ax,ay:T.ay}}};
function mal(n,p){var k=n+(p==null?'':p);return DB[k]||(DB[k]=MALE[n](p))}
function klein(n,p){var k='T'+n+JSON.stringify(p==null?0:p);if(DB[k])return DB[k];var d=root.AT3TRUHEN.ding(n,p);return DB[k]={c:d.c,ax:d.ax,ay:d.ay,z:2}}

// ── Schwarzes Tuch über dem Haufen (Zusammenbruch): folgt der Oberfläche des Goldes, eigener Umriss je Stufe, wird nur gemalt, wenn es gebraucht wird ──
function* tuchMalen(s){var HF=root.AT3HAUFEN,hs=HF.hs,X0=1e9,X1=0,Y0=1e9,Y1=0,x,v,Z=[],FA=['#07060a','#100e15','#191620','#24202e','#332d40','#473f58'].map(function(c){var n=parseInt(c.slice(1),16);return(255<<24|(n&255)<<16|n&0xff00|n>>16)>>>0}),lauf=0;
 function h(x,v){if(s>1)return HF.hoehe(s,x,v);var a=(x-195)/52,b=(v-556)/24,d=a*a+b*b;return d<1?1.2+Math.sqrt(1-d)*9:0}
 var L0=s>5?86:8,R0=s>5?304:382;      // ab Stufe 6 bleibt das Tuch zwischen den Behältern, sonst läge deren Gold darüber
 for(x=L0;x<R0;x++){var o=null,u=0,q=0;for(v=300;v<732;v+=3){var z=h(x,v);if(z>(s>1?3:1)){if(o===null)o=v;u=v}if(++lauf%700===0)yield}if(o===null)continue;var saum=o+(u-o)*(s>1?.8:1)+Math.sin(x*.11)*5+Math.sin(x*.043+2)*7+(hs(x>>3)>.6?3:0);if(s>=8)saum=Math.min(saum,646+Math.sin(x*.09)*6);if(s>5){q=Math.max(0,1-Math.min(x-L0,R0-1-x)/20);saum-=q*q*46;o+=Math.round(q*q*22)}if(saum<o+4)continue;Z[x]=[o,Math.min(u,saum)];X0=Math.min(X0,x);X1=Math.max(X1,x);for(v=o;v<=Z[x][1];v+=6)Y0=Math.min(Y0,v-h(x,v));Y1=Math.max(Y1,Z[x][1])}
 X0-=2;X1+=3;Y0=Math.floor(Y0)-3;Y1=Math.ceil(Y1)+4;var W=X1-X0,H=Y1-Y0,I=new ImageData(W,H),d=new Uint32Array(I.data.buffer),tief=new Int16Array(W);yield;
 for(x=X0;x<X1;x++){if(!Z[x])continue;var a=Z[x][0],e=Z[x][1],lz=null;for(v=a;v<=e;v+=1){if(s>5&&Math.min(x-L0,R0-1-x)<2+2*Math.sin(v*.13)){lz=null;continue}var zz=h(x,v),y=Math.round(v-zz)-Y0-1,fa=Math.sin(x*.21+Math.sin(v*.03+x*.01)*1.6)*1.1+Math.sin(x*.083-v*.017)*.9,hang=(h(x-3,v)-h(x+3,v))/6,t=2.1+fa+hang*(x<195?-1.1:1.1)-(v>e-3?1.4:0)+(e-v<9&&e-v>=6?1.2:0);t=t<0?0:t>5?5:Math.round(t);
   var b0=lz===null?y:Math.min(y,lz+1);for(var j=Math.max(0,b0);j<=y&&j<H;j++)d[j*W+x-X0]=FA[t];lz=y;if(++lauf%900===0)yield}}
 yield;var M2=new Uint32Array(d);for(var yy=0;yy<H;yy++)for(x=0;x<W;x++){var i=yy*W+x;if(!d[i]&&(x&&d[i-1]||x<W-1&&d[i+1]||yy&&d[i-W]||yy<H-1&&d[i+W]))M2[i]=0xff050305}d.set(M2);yield;
 var c=HF.leinwand(W,H),g=c.getContext('2d');g.putImageData(I,0,0);
 if(s>1){var Wt=root.AT3ZAHLEN.punkte('SPENT'),kx=195-X0-Wt.w,ky=0;for(v=Z[195]?Z[195][0]:480;v<(Z[195]?Z[195][1]:560);v++)ky=Math.max(ky,v-h(195,v));var wy=Math.round((Y0+ky)/2+(s<5?4:20))-Y0;[['#07060a',1],['#c9c0d6',0]].forEach(function(f){g.fillStyle=f[0];for(var i=0;i<Wt.d.length;i+=2)g.fillRect(kx+Wt.d[i]*2+f[1],wy+Wt.d[i+1]*2+f[1],2,2)})}      // aufgestickt
 TUCH={s:s,c:c,x:X0,y:Y0}}
function tuchWeg(){if(TUCH&&TUCH.c)TUCH.c.width=TUCH.c.height=0;TUCH=null}

// ── Teile der Karte: eigene Bilder, neu gemalt nur bei neuem Bild oder neuer Lage ──
function teil(id,male){return TEILE[id]=K.leben({id:'sc-'+id,rect:{x:-300,y:-300,w:10,h:10},ebene:'sortiert',fy:1,fps:.0001,male:function(g){if(this.an)male.call(this,g)}})}
function weg(id){var l=TEILE[id];if(l&&l.an){l.an=0;l.k='';l.rect.x=l.rect.y=-300}}
function zeig(id,k,x,y,w,h,fy){var l=TEILE[id],r=l.rect;l.fy=fy;if(!l.an||l.k!==k||r.x!==x||r.y!==y){r.x=x;r.y=y;r.w=w;r.h=h;l.an=1;if(l.k!==k){l.k=k;K.neuStelle('sc-'+id)}}return l}
function boden(x,v){return v-S4.hoehe(x/2,v/2)*2}
function gold(l,v,x,y,w,h){var k=[v,x,y,w,h,S4.stand().stufe,S4.wechselt()?UHR:0].join();if(l.gk!==k){l.gk=k;l.vor=S4.schnitt(v,x*2,y*2,w*2,h*2)}return l.vor}
// Figur an Bodenstelle p (Bildpunkte): o = {tief, wanne, li, hoch, dv}
function figur(id,n,k,nr,p,o){var F=FIG[n],s=F&&F.f[k];if(!s){weg(id);return}var bi=s.b[((nr%s.b.length)+s.b.length)%s.b.length],b=F.b[bi],x=ev(p[0]),v=ev(p[1]),grund=o.wanne?v:boden(x,v),tief=o.tief||0,y=ev(grund+tief-(o.hoch||0))/2,X=x/2,li=!!o.li,rx=Math.min(X-(li?b[2]-b[4]:b[4]),X-24),rw=Math.max(X+(li?b[4]:b[2]-b[4]),X+24)-rx,ry=Math.floor(y-b[5]),rh=Math.max(b[3],b[5]+12)+4;
 var l=zeig(id,[k,bi,li,tief,o.schatten,y].join(),rx,ry,rw,rh,(v+(o.dv||0))/2);l.d={F:F,b:b,x:X,y:y,li:li,tief:tief,wanne:o.wanne,br:o.breit||18,gr:ev(grund)/2,hoch:o.hoch||0};l.kopf={x:X+(li?-1:1)*(F.p[bi][7]?F.p[bi][7][0]/2:0),y:y+(F.p[bi][7]?F.p[bi][7][1]/2:-60)};l.auge=[X+(li?-1:1)*(F.p[bi][10]?F.p[bi][10][0]/2:0),y+(F.p[bi][10]?F.p[bi][10][1]/2:-38)];l.spitze=F.p[bi][9]?[X+(li?-1:1)*F.p[bi][9][0]/2,y+F.p[bi][9][1]/2]:null;
 var alt=l.vor;l.vor=o.wanne?null:gold(l,v,rx,ry,rw,rh);if(alt!==l.vor)K.neuStelle('sc-'+id);return l}
function maleFigur(g){var d=this.d,r=this.rect,b=d.b,j,w;if(!d.wanne){if(d.tief<20){g.fillStyle='rgba(8,4,2,.4)';for(j=-3;j<=3;j++){w=ev(d.br*Math.sqrt(1-j*j/14));g.fillRect(d.x-w,d.gr+j,w*2,1)}}else{g.fillStyle='rgba(40,18,4,.62)';for(j=-9;j<=7;j++){w=ev((d.br>17?29:17)*Math.sqrt(Math.max(0,1-Math.pow((j+1)/9,2))));g.fillRect(d.x-w,d.gr+j,w*2,1)}}}
 g.imageSmoothingEnabled=false;if(d.li){g.save();g.translate(d.x,0);g.scale(-1,1);g.drawImage(d.F.c,b[0],b[1],b[2],b[3],-b[4],d.y-b[5],b[2],b[3]);g.restore()}else g.drawImage(d.F.c,b[0],b[1],b[2],b[3],d.x-b[4],d.y-b[5],b[2],b[3]);
 if(this.vor)g.drawImage(this.vor,r.x,r.y,r.w,r.h)}
// Loses Ding: d = {c, ax, ay, z}; z 2 = in Bildpunkten gemalt, sonst je Punkt ein Weltpunkt
function ding(id,d,k,x,v,o){o=o||{};var z=d.z||1,w=d.c.width/z,h=d.c.height/z,y=ev((o.y!=null?o.y:boden(x,v))+(o.tief||0))/2,X=ev(x)/2,rx=Math.round(X-(o.li?w-d.ax/2:d.ax/2)),ry=Math.round(y-d.ay/2),l=zeig(id,k,rx,ry,Math.ceil(w),Math.ceil(h),(v+(o.dv||0))/2);l.c=d.c;l.li=o.li;l.last=o.last;var alt=l.vor;l.vor=o.frei?null:gold(l,v,rx,ry,l.rect.w,l.rect.h);if(alt!==l.vor)K.neuStelle('sc-'+id);return l}
function maleDing(g){var r=this.rect;g.imageSmoothingEnabled=false;if(this.li){g.save();g.translate(r.x*2+r.w,0);g.scale(-1,1);g.drawImage(this.c,r.x,r.y,r.w,r.h);g.restore()}else g.drawImage(this.c,r.x,r.y,r.w,r.h);if(this.last)g.drawImage(root.AT3LICHT.muenze(1),r.x+r.w/2-5,r.y-1,8,8);if(this.vor)g.drawImage(this.vor,r.x,r.y,r.w,r.h)}

// ── Plätze: Namen aus der Rechnung → Bodenstelle der sichtbaren Stufe ──
function platz(n){return S4.platzVon(function(O,s){switch(n){
 case'a0':return s===7?[346,1384]:s===8?[352,1404]:O.alltag[0];case'a1':return s===7?[470,1384]:O.alltag[1];case'kippen':return O.kippen;case'bad':return O.bad;case'wein':return platzWein(O,s);case'amph':var w=platzWein(O,s);return[w[0]+76,w[1]+6];
 case'tuer':return[372,1442];case'bob':return[O.bob[0]-108,O.bob[1]+2];case'paar':return[O.bob[0]-58,O.bob[1]+2];case'bobSteht':return O.bob;case'mausSitzt':return[O.maus[0],O.maus[1]];
 case'maus':return[O.maus[0]+(s>8?84:s===8?-64:-84),O.maus[1]+4];case'bett':return s>=5?O.bad:[388,1100];case'kleider':return s>=5?[O.bad[0]-104,O.bad[1]+30]:[O.bad[0]-124,O.bad[1]+16];case'ente':return[O.bad[0]+84,O.bad[1]+16]}return[390,1300]})}
function platzWein(O,s){return s===7?[384,1388]:s===8?[352,1408]:O.wein}      // in 7 und 8 steht seit SC6 die Tafel der Ausgaben vor dem Platz aus SC3
function zahl(f){return S4.platzVon(f)}
function zwischen(a,b,u){u=u<=0?0:u>=1?1:u*u*(3-2*u)*.4+u*.6;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
function nrVon(F,k,q){var s=F&&F.f[k];return s?Math.floor(Math.max(0,q)*s.fps+.001):0}
function einsinken(p){return S4.hoehe(p[0]/2,p[1]/2)>3?8:0}

// ── Maus: sitzt, putzt sich, rennt, stiehlt, trägt Botschaften ──
function maus(was,q,u){var p=platz('mausSitzt'),x=p[0],v=p[1],f=[0,2,0,3,3,0][Math.floor(UHR*1.6)%6],li=0,last=0,D0=zahl(function(O){return O.maus[2]}),g;q=u<1?0:q;
 function lauf(a,b,k){x=a[0]+(b[0]-a[0])*k;v=a[1]+(b[1]-a[1])*k;f=Math.floor(UHR*9)%2;li=b[0]<a[0]?1:0}
 if(was==='putzt')f=[3,3,2,3][Math.floor(UHR*3)%4];else if(was==='horcht')f=[0,3][Math.floor(UHR*1.2)%2];else if(was==='gegen'){li=S4.stand().stufe>8?0:1;f=[3,0,2,3,0][Math.floor(UHR*2)%5]}
 else if(was==='lauf'||RUHE&&0){g=q%5.4;var z=[p[0]>420?p[0]-130:p[0]+120,p[1]+16];if(g>1&&g<2.2)lauf(p,z,(g-1)/1.2);else if(g>=2.2&&g<3.6){x=z[0];v=z[1];li=z[0]>p[0]?1:0}else if(g>=3.6&&g<4.8)lauf(z,p,(g-3.6)/1.2)}
 else if(was==='klau'){var h=[p[0]-64,p[1]-70];if(q<.8);else if(q<2)lauf(p,h,(q-.8)/1.2);else if(q<2.8){x=h[0];v=h[1];li=1;f=3}else if(q<4.4){lauf(h,p,(q-2.8)/1.6);last=1}else last=q<6?1:0}
 else if(was==='bote'){var t=[430,1452];if(q<1);else if(q<2.6)lauf(p,t,(q-1)/1.6);else if(q<3.4){x=t[0];v=t[1];f=3}else if(q<5)lauf(t,p,(q-3.4)/1.6)}
 else if(was==='fang'){if(q>3.2&&q<5.4){last=1;f=[3,2][Math.floor(UHR*2)%2]}}
 var d=klein('maus',[Math.round(D0),f]);ding('maus',d,[f,li,last,Math.round(D0)].join(),x,v,{li:li,last:last,dv:1})}

// ── Bob steht auf seinem Posten ──
function bob(k,q){var p=platz('bobSteht');if(k==='blind'){figur('bob','bob',k,nrVon(FIG.bob,k,q),p,{breit:17,tief:zahl(function(O){return O.sinkBob})});return}
 if(!k||k==='wechselnd'){var i=Math.floor(UHR/5)%4,a=['helm','stehen','nicken','stehen'][i];k=a}
 figur('bob','bob',k,nrVon(FIG.bob,k,UHR),p,{li:1,breit:17,tief:zahl(function(O){return O.sinkBob})})}

// ── Ausschütten: Münzstrom und Kegel. Bei wenig Gold genau so viele Münzen, wie im Sack waren ──
function strom(dt,n){var k=groesse(n),anz=[0,Math.min(n,14),24,34,46][k],l=TEILE.strom,A=[],p,gx,zx,zv,zy,i;if(dt<0||dt>=LEER+34||!anz||!TEILE.aurelia.d){weg('strom');return}
 p=platz('kippen');gx=ev(p[0]);zx=gx+112;zv=p[1]+(S4.stand().stufe===1?10:26);zy=boden(zx,zv);var s0=TEILE.aurelia.spitze||STROM0||[p[0]/2+27,p[1]/2-20];if(TEILE.aurelia.spitze)STROM0=s0;var sx=s0[0]*2,sy=s0[1]*2,gl=Math.min(2.7,anz*.07+.1);
 for(i=0;i<anz;i++){var t=dt/20-.1-i*gl/anz,h1=root.AT3HAUFEN.hs(i*7+3),h2=root.AT3HAUFEN.hs(i*3+1),h3=root.AT3HAUFEN.hs(i*5+2),vx,Y,X,bo;if(t<0||t>1.4)continue;vx=(zx-sx)/.62+(h1-.5)*70;var vy=-40-h2*70;bo=zy-6-h3*14;Y=sy+vy*t+520*t*t;X=sx+vx*t;if(Y>bo){var ta=(-vy+Math.sqrt(Math.max(0,vy*vy+2080*(bo-sy))))/1040,tb=t-ta;if(tb>.24)continue;X=sx+vx*ta;Y=bo-Math.sin(tb/.24*Math.PI)*9}A.push([ev(X)/2-4,ev(Y)/2-4,(i+Math.floor(t*14))&3])}
 l.A=A;zeig('strom','s'+UHR,gx/2,Math.min(sy,zy)/2-40,100,Math.abs(zy-sy)/2+70,(zv+4)/2)}
var STROM0=null;function maleStrom(g){for(var i=0;i<this.A.length;i++)g.drawImage(root.AT3LICHT.muenze(this.A[i][2]),this.A[i][0],this.A[i][1],8,8)}
function kegel(dt,n){var k=groesse(n);if(dt<14||dt>NASS||n<14){if(dt>=16&&dt<=NASS&&n>0&&n<14){var q=platz('kippen');ding('kegel',{c:root.AT3LICHT.muenze(1),ax:8,ay:10,z:2},'eine',q[0]+112,q[1]+26)}else weg('kegel');return}var p=platz('kippen'),s=Math.max(1,Math.min(k,1+Math.floor((dt-14)/14))),d=klein('kegel',s),w=Math.max(0,dt-FROH)/(NASS-FROH);
 ding('kegel',d,'k'+s,p[0]+112,p[1]+26,{tief:4+ev(w*w*44)})}

// ── Weinen: Tränen im Bogen in die Amphore ──
function traenen(an){if(!an||!TEILE.aurelia.auge){weg('traenen');return}var a=TEILE.aurelia.auge,p=platz('amph'),am=TEILE.amph.rect,zx=am.x+am.w/2,zy=am.y+5,sx=a[0]+6,sy=a[1]+4,L=[],i;for(i=0;i<5;i++){var u=(UHR*1.25+i/5)%1;L.push([Math.round(sx+(zx-sx)*u),Math.round(sy+(zy-sy)*u-Math.sin(u*Math.PI)*13)])}TEILE.traenen.A=L;var x0=Math.min(sx,zx)-4;zeig('traenen','t'+UHR,x0,Math.min(sy,zy)-18,Math.abs(zx-sx)+10,Math.abs(zy-sy)+30,(p[1]+4)/2)}
function maleTraenen(g){this.A.forEach(function(q){g.fillStyle='#4b9cac';g.fillRect(q[0],q[1],2,3);g.fillStyle='#c8f0f6';g.fillRect(q[0],q[1]+1,1,1)})}
function tuch(u){if(u<=0||!TUCH||!TUCH.c||TUCH.s!==S4.stand().stufe){weg('tuch');glanzAus(false);return}glanzAus(true);var h=Math.max(6,Math.round(TUCH.c.height*Math.ceil(u*14)/14));zeig('tuch','h'+h,TUCH.x,TUCH.y,TUCH.c.width,TUCH.c.height,330).h=h}      // vor dem Schild oben links (328), hinter den Behältern (ab 376)
function glanzAus(an){if(GL!==an){GL=an;S4.glanz(!an)}}var GL=false;
function maleTuch(g){if(TUCH&&TUCH.c)g.drawImage(TUCH.c,0,0,TUCH.c.width,this.h,this.rect.x,this.rect.y,TUCH.c.width,this.h)}

// ── Reden: je Szene ein Satz (oder Frage und Antwort). Für arme und volle Kammern gibt es eigene Sätze ──
function schluessel(w,k){var s=S4.stand().stufe,a=s===1?'1':s>=9?'10':'';return a&&TX[w][k+a]?k+a:k}
function sage(w,k,daten){if(!TX||!TX[w]||!U.offen())return;var c=K&&K.kamera?K.kamera():null;if(c&&!c.cw)return;S4.sag(w,schluessel(w,k),daten)}
function reden(p,z){if(!K||B.trauertag){if(!p||p.nr===GESPROCHEN||p.q<.8||!B)return;GESPROCHEN=p.nr;var i=Math.floor(T/STUECK);if(i%3===0)sage(i%2?'bob':'aurelia','still');return}
 (z.s||[]).forEach(function(s,i){var id=p.nr+'|'+i;if(p.u>=1&&p.q>=s[2]&&p.q<s[2]+1.6&&!AKT[id]){AKT[id]=1;sage(s[0],s[1])}})}
function redeAbend(dt,n){[[V0+2,'silvius',n?'klopfen':'klopfen0'],[KLAPPE,'aurelia','klopfen'],[ZIEH+10,'aurelia',n?'ziehen':'ziehen0'],[8,'aurelia',n?'schuetten':'leersack'],[FROH+2,'aurelia','nachher'],[SPRUNG+1,'aurelia','springen']].forEach(function(e,i){var id='ab'+Math.floor(T/TAG)+'|'+i;if(dt<e[0]||dt>e[0]+14||AKT[id])return;AKT[id]=1;if(B.trauertag){if(i===0)sage('silvius','still');else if(i===3)sage('aurelia','still');return}if(i===4&&!n)return;var gerade=n>0&&Math.floor(T/TAG)%2===0;if(i===1&&!gerade||i===2&&gerade)return;      // an einem Abend antwortet sie Silvius, am nächsten redet sie mit dem Sack: Beides hintereinander kann niemand lesen
  sage(e[1],e[2],{n:n})})}

// ══════ Ein Schritt (zehnmal je Sekunde) ══════
function schritt(dt){var k=kern(),st=S4.stand();if(!k||!B||!st.stufe||!FIG.aurelia||!FIG.bob||!ABG)return;var Z=k.zustand,tempo=Z.tempo||0,tick=Z.tick|0,r=20*tempo;UHR+=dt;PAUSE=tempo?0:PAUSE+dt;
 if(!r)T=tick;else{T+=dt*r;if(!(Math.abs(T-tick)<=r*.7+10))T=tick}
 var tag=Math.floor(T/TAG),t=T-tag*TAG,A=ABG,o={A:A,tempo:tempo,tag:tag,buch:B.buch},nach=tick%TAG>=A;
 var lage=Math.floor(tick/TAG)+'|'+nach;if(LETZT!==lage){if(LETZT)S4.neu();LETZT=lage;for(var i in AKT)if(Object.keys(AKT).length>60){AKT={};break}}      // Abgabe oder Tageswechsel: der Weltkern weiß es, die Kammer fragt sofort nach
 var p=plan(t,o),z=SZENEN[p.id],n=bringt(B,nach),au={p:null,k:'stehen',nr:0,o:{}},bo=null,ma=null,PO,ex=null,wanne=zahl(function(O){return O.wanne!=null?1:0})>.5,PF=function(k,q){return nrVon(FIG.aurelia,k,q+PAUSE)};
 // Wetter im Gesicht: Weinen geht vor, aber nie während des Ausschüttens
 var darf=st.steht&&!(p.ph==='abend'),g=B.tag===tag?B.traene:0;if(GESEHEN.tag!==tag)GESEHEN={tag:tag,grad:0};
 if(!WE&&g>GESEHEN.grad&&darf&&UHR>.8&&!RUHE&&!(tempo<=4&&t>A+V0-20*Math.max(1,tempo)*DAUER[g]&&t<A)){GESEHEN.grad=g;WE={g:g,t:0,von:[POS.x,POS.v],n:B.heute.aus,sagt:''};HEIM=null;if(g===3&&!B.trauertag&&!TUCH){TUCH={s:st.stufe};S4.arbeit(tuchMalen(st.stufe))}}
 if(WE){WE.t+=dt;if(WE.t>=DAUER[B.trauertag?1:WE.g]){HEIM={t:0,von:[POS.x,POS.v]};WE=null;tuchWeg()}}
 if(WE){var w=weinen(WE.g,WE.t,B.trauertag);au.p=zwischen(WE.von,platz('wein'),w.u);au.k=w.a;au.nr=w.fr!=null?w.fr:PF(w.a,w.q);au.o.li=w.u<1&&platz('wein')[0]<WE.von[0];bo=w.bob;var am=w.amph;if(am>=0){var ap=platz('amph');ding('amph',klein('amphore',am),'a'+am,ap[0],ap[1],{dv:3,tief:einsinken(ap)?10:0})}else weg('amph');traenen(w.traenen);tuch(w.tuch);
  var sk=w.sagt?w.sagt.join():'';if(sk&&sk!==WE.sagt){WE.sagt=sk;sage(w.sagt[0],w.sagt[1],{n:WE.n})}weg('sack');weg('strom');weg('kegel');weg('ente');weg('kleider');weg('rolle');weg('motte2')}
 else{weg('amph');weg('traenen');tuch(0);
  if(p.ph==='abend'&&p.id==='abend'){var vor=plan(A+V0-1,o).nach,a=abend(p.dt,n<=0,vor),kp;PO=zwischen(platz(a.von),platz(a.nach),a.u);au.p=PO;au.k=a.a;au.nr=a.fr!=null?a.fr:PF(a.a,a.q);if(a.u<1)au.o.li=platz(a.nach)[0]<platz(a.von)[0];if(a.a==='springen'){au.nass=a.nass}
   if(a.sack){var sg=mal('sack',groesse(n));if(a.sack[0]==='klappe'){var yk=1578-a.sack[1]*116;ding('sack',sg,'z'+groesse(n),428,yk,{frei:yk>1470,dv:8})}else ding('sack',sg,'z'+groesse(n),PO[0]+48,PO[1]+10,{tief:a.u>=1?2:ev(Math.abs(Math.sin(UHR*9))*-4)})}else weg('sack');
   strom(p.dt,n);kegel(p.dt,n);if(n<=0&&p.dt>12&&p.dt<100){var fm=(p.dt-12)/20,mm=klein('motte',Math.floor(UHR*10)%2);ding('motte2',mm,'m'+Math.floor(UHR*10)%2,PO[0]+44+fm*34+Math.sin(fm*7)*12,PO[1]+200,{y:boden(PO[0],PO[1])-118-fm*46,frei:1})}else weg('motte2');
   bo=p.dt<KLAPPE?'gruss':p.dt>-4&&p.dt<LEER?'stehen':null;ma=p.dt>0&&p.dt<LEER?'horcht':null;redeAbend(p.dt,n);weg('ente');weg('kleider');weg('rolle')}
  else{weg('sack');weg('strom');weg('motte2');weg('kegel');
   if(p.id==='ohne'){au.p=zwischen(platz('tuer'),platz('bad'),p.u);au.k=p.u<1?'gehen':'springen';au.nr=PF(au.k,p.u<1?p.q:(p.dt-SPRUNG)/20);if(p.u>=1)au.nass=klemm((p.dt-SPRUNG-13)/8);else au.o.li=0}
   else{var pv=platz(p.von),pn=platz(p.nach),lauf=p.u<1;au.p=zwischen(pv,pn,p.u);
    if(lauf){au.k='gehen';au.nr=PF('gehen',p.u*WEG/20);au.o.li=pn[0]<pv[0]}
    else{var q=p.q,j=0;while(j<z.a.length-1&&q>=z.a[j][0]){q=p.q-z.a[j][0];j++}var f=z.a[j][1];if(B.trauertag&&/polieren|ringe|kuss/.test(f))f='wiegen';
     if(f[0]==='<'){au.k=f.slice(1);au.nr=Math.max(0,7-Math.floor(q*4))}else if(f[0]==='!'){au.k=f.slice(1);au.nr=Math.min(7,Math.floor(q*4))}else if(f==='zudeckenHalt'){au.k='zudecken';au.nr=7+Math.floor(UHR*2)%3}else if(f==='ueben'){au.k='nehmen';au.nr=[0,1,2,1][Math.floor(UHR*2.4)%4]}
     else{au.k=f;au.nr=PF(f,q)}au.o.li=!!z.l||z.o==='maus'&&st.stufe>8}
    if(p.ph==='bad'){au.nass=1;au.o.li=0;if(wanne&&!lauf)au.k='wanne',au.nr=PF('wanne',p.q);kp=platz('kleider');ding('kleider',mal('kleider'),'k',kp[0],kp[1],{tief:einsinken(kp)?4:0});if(!wanne){var en=platz('ente');ding('ente',klein('ente'),'e',en[0],en[1],{tief:4+Math.round(Math.sin(UHR*2.4))*2})}else weg('ente')}else{weg('ente');weg('kleider')}
    bo=lauf&&z.b==='blind'?null:z.b;ma=z.m;if(z.x==='rolle'&&!lauf&&p.q<5.4)rolle(p.q);else weg('rolle');if(!(tempo>4))reden(p,z)}}
  if(HEIM){HEIM.t+=dt;if(HEIM.t>=GANG)HEIM=null;else if(!au.nass){var hp=au.p;au.p=zwischen(HEIM.von,hp,HEIM.t/GANG);au.k='gehen';au.nr=PF('gehen',HEIM.t);au.o.li=hp[0]<HEIM.von[0]}}}
 POS={x:au.p[0],v:au.p[1]};var h=S4.hoehe(au.p[0]/2,au.p[1]/2);
 if(au.nass!=null){var sb=zahl(function(O){return O.sinkBad});if(wanne){au.o.wanne=1;au.o.tief=-44*au.nass}else au.o.tief=ev(sb*au.nass)}else au.o.tief=au.k==='schlafen'&&h>3?14:h>3?8:0;
 if(RUHE){au.nr=0}
 if(LEIH)weg('aurelia');else figur('aurelia','aurelia',au.k,au.nr,au.p,au.o);bob(bo,p.q+PAUSE);maus(ma,p.q,p.u);
 JETZT={ph:WE?'weinen':p.ph,id:WE?'grad'+WE.g:p.id,t:t,dt:p.dt,q:p.q,n:n,weint:WE?WE.g:0,k:au.k,nr:au.nr}}
function rolle(q){var a=zahl(function(O){return O.kippen[0]})+96,m=platz('mausSitzt'),u=klemm(q/3.2),v0=1150,x=a+(m[0]-24-a)*u,v=v0+(m[1]-6-v0)*u,y=boden(x,v)-Math.abs(Math.sin(u*14))*7*(1-u);if(u>=1){weg('rolle');return}ding('rolle',{c:root.AT3LICHT.muenze(Math.floor(q*9)&3),ax:8,ay:12,z:2},'r'+(Math.floor(q*9)&3),x,v,{y:y,dv:2})}
// Todestag: der Deckel auf The Sand ist zu. SC6 stellt die Behälter bei neuen Zahlen selbst neu hin, darum hier nachsehen
function deckel(){if(!B||!B.trauertag){DECKEL=0;return}var s=S4.stand(),q=K.bilder().filter(function(b){return b.id==='sc-sand'})[0],d=mal('deckel');if(!s.steht||!q||q.img===d.c)return;DECKEL=1;S4.hin('truhen',[S4.ding('sand',d,90,752,{ort:'sand'})])}

// ══════ Anmelden an der Stelle „leben“ ══════
function an(k,b){K=k;B=b;TEILE={};DB={};FIG={};AKT={};UHR=0;LETZT='';WE=HEIM=JETZT=null;STROM0=null;var nr=++SEIT,t0=performance.now(),rest=0;ABG=0;
 ['aurelia','bob'].forEach(function(n){teil(n,maleFigur)});['maus','sack','kegel','amph','ente','kleider','rolle','motte2'].forEach(function(n){teil(n,maleDing)});teil('strom',maleStrom);teil('traenen',maleTraenen);teil('tuch',maleTuch);
 Promise.all([texte(),skriptBuch(),bogen('aurelia','../komitee/overdraft',nr),bogen('bob','bob',nr)]).then(function(){if(nr!==SEIT||!K)return;ABG=abgabe()||9750;M.ladeMs=performance.now()-t0},function(e){M.fehler=String(e&&e.message||e);if(root.console)console.warn('SC7:',e)});
 S4.arbeit((function*(){for(var i=0;i<4;i++){klein('maus',[Math.round(zahl(function(O){return O.maus[2]})),i]);yield}mal('kleider');yield;klein('ente');yield})());
 U.takt(function(dt){if(nr!==SEIT||!K)return;rest+=dt;if(rest<.1)return;var d=Math.min(rest,.5),t1=performance.now();rest=0;try{schritt(d);deckel()}catch(e){if(!M.fehler){M.fehler=String(e&&e.stack||e);if(root.console)console.warn('SC7:',e)}}var e2=performance.now()-t1;M.n++;M.takt+=e2;if(e2>M.max)M.max=e2});
 LEIH=0;return{neu:function(b){B=b},ende:ab,
  // SC8: Aurelia ausleihen (sie legt sich vor den Haufen). leihen(1) → [x, v] ihrer Füße in Weltpunkten, null = gerade nicht zu haben; leihen(0, x, v): Sie steht dort und geht heim
  leihen:function(a,x,v){if(a){if(LEIH||WE||!JETZT||!/^(frueh|tag|tuer|warte)$/.test(JETZT.ph)||!TEILE.aurelia.an)return null;LEIH=1;weg('aurelia');return[POS.x/2,POS.v/2]}LEIH=0;if(x!=null)HEIM={t:0,von:[x*2,v*2]};return null},
  wo:function(w){if(w==='silvius')return{x:214,y:778};var l=TEILE[w];if(!l||!l.an)return null;return w==='maus'?{x:l.rect.x+l.rect.w/2,y:l.rect.y}:{x:l.kopf.x,y:l.kopf.y-6}}}}
function ab(){SEIT++;glanzAus(false);for(var id in TEILE)if(K)K.entferne('sc-'+id);TEILE={};for(var n in FIG)FIG[n].c.width=FIG[n].c.height=0;FIG={};DB={};tuchWeg();K=B=null;WE=HEIM=null;M.bogenMb=0}
S4.platz('leben',an);
root.AT3SCHATZLEBEN=Object.assign({mess:M,stand:function(){var o=Object.assign({},JETZT);['aurelia','bob','maus'].forEach(function(n){var l=TEILE[n];o[n]=l&&l.an?{x:l.rect.x,y:l.rect.y,w:l.rect.w,h:l.rect.h,fy:l.fy}:null});return o},teile:function(){return Object.keys(TEILE).filter(function(n){return TEILE[n].an})},vergiss:function(){GESEHEN={tag:-1,grad:0};WE=HEIM=null}},R);
})(typeof self!=='undefined'?self:globalThis);
