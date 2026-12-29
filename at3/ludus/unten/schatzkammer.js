// WAS DIE DATEI TUT: Die Schatzkammer als Karte unter Tage (AT3 Schritt SC5, SCHATZKAMMER_FAHRPLAN.md). self.L4SCHATZ, nur Hauptkern, braucht L4U, L4UBAU und die Bausteine aus schatz/ (lädt sie erst, wenn jemand hinuntergeht).
// Raum, Tor, Läufer, Käfig, Abfluss, Nischen, Schilder, Attrappen, Fackelschein, Goldglanz, Kopfzeile, Wege hinein und hinaus. Alles auf L4U, kein zweiter Kern. NUR ANZEIGE: hier wird nichts gebucht, jede Zahl kommt aus kern.schatz().
// · KARTENSCHLÜSSEL: Karte 'schatzkammer' am Ort 'schatz', NIE am Ort des Komitees: L4U merkt sich je Ort eine Karte, sonst verdrängt eine die andere. L4U.oeffne räumt die alte Karte ab, bevor die neue entsteht.
// · Wege: Tür im Komitee (L4KOMITEE.tuer) oder ?schatz=1. Tor und ‹ Back führen dorthin zurück, woher man kam, ▲ Up ins Freie.
// · L4SCHATZ.auf({von:'komitee'|'buch'}) · platz(name, f) · hoehe(x, y) in Weltpunkten · sag(wer, key, daten) · dazu woerter(json) für die Sprüche späterer Schritte, probe(bild) und leute(an) nur für Werkzeuge
// · SECHS STELLEN: 'haufen','zahlen','truhen','leben','tippen','stuecke'. f(K, bild) läuft, sobald Raum und Gold stehen (dann stimmt hoehe), und liefert {neu(bild), ende()}; neu kommt bei jeder neuen Zahl und nach jedem Stufenwechsel.
//   Zahlen und Truhen melden sich selbst an, sobald ihre Datei geladen ist (SC6: schatz/zahlen.js, schatz/truhen.js). Hat ein Teil dinge(b, s), wird es zugleich mit dem Gold getauscht; f mit frueh: 1 läuft schon beim Öffnen.
//   Haufen, Zahlen und Truhen haben bis dahin eine Grundfassung aus SC1, eine Anmeldung ersetzt sie. Leben kommt aus schatz/leben.js (SC7), die Stücke aus schatz/stuecke.js (SC9), das Antippen aus schatz/tippen.js (SC8, eigener Anschluss). {wo(wer) → {x, y}} an 'leben' sagt, wo Aurelia und Bob den Kopf haben.
// · STUFENWECHSEL (SC3, angeschlossen mit SC7): Das neue Gold entsteht neben dem alten, dann rutschen die Münzen (wechsel, 1,4 bis 2,4 s). Solange steht die Schlange still, hoehe() und schnitt() antworten mit dem Stand dazwischen. Beim Öffnen und bei „Bewegung reduzieren“ sofort.
// · Für bewegte Teile: schnitt(v, x, y, w, h) = Gold davor (Bildpunkte, Leinwand oder null) · platzVon(f) = Wert aus AT3HAUFEN.ort der sichtbaren Stufe, im Wechsel dazwischen
// · Maße: ein Punkt der Zeichnung = ein Weltpunkt. Die Bausteine aus schatz/ rechnen in Bildpunkten (780 × 1580), die Karte in Weltpunkten (390 × 790): immer durch zwei.
// · Leistung: alles vorgezeichnet, gemalt in Häppchen (höchstens 4 ms je Bild), Gold nur beim Stufenwechsel; so lange bleibt das alte Bild stehen. Beim Verlassen wird der Haufen und alles Eigene freigegeben.
// Notausschalter: ?sc=0 (alles) und ?sc5=0: Tür im Komitee zu wie vorher. Texte sprache/schatz-en.json. Test tests/at3-sc5.cjs, Bilder und Messung tools/sc5-karte.cjs.
(function(root){
'use strict';
var U=root.L4U,D=root.document,SUCHE=root.location&&root.location.search||'';if(!U||!root.L4UBAU||/[?&](sc|sc2|sc5)=0(?![0-9])/.test(SUCHE))return;
var W=390,H=790,HAPPEN=4,SKRIPT=D.currentScript&&D.currentScript.src||'',AT3=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var RUHE=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches),jetzt=function(){return root.performance.now()};
var TX=null,K=null,BILD=null,PROBE=null,VON='',NR=0,REG={},DA={},STEHT=false,ARBEIT=[],GRUPPE={},STUFE=0,ZIEL=0,VORN=null,SCHEIN=null,GLANZ=[],LEB=null,UE=null,STEHTDA={},GLANZAUS=0,OHNE=false,BLASE=null,uhr=0,letzt=0,KOPF=null,GESAGT={},M={auf:0,fertigMs:0,haeppchen:0};
var LEER={gold:0,haufen:0,unterwegs:0,reserve:0,stufe:1,hoechste:1,tag:1,heute:{ein:0,aus:0,rest:0},verlauf:[],seit:1,truhen:['sand','raubgut','kunst','vieh','eisen','reste','plaene','sonst'].map(function(i){return{id:i,ein:0,voll:0}}),abfluss:0,traene:0,sack:{summe:0,fest:0},trauertag:0,stuecke:[null,null,null,null,null,null],buch:1};
function kern(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.schatz?k:null}
function ev(n){return Math.round(n/2)*2}
function warne(w,e){if(root.console)console.warn('SC5 '+w+':',e)}

// ── Bausteine aus schatz/ erst laden, wenn sie gebraucht werden ──
function skript(d,glob){return new Promise(function(ok,no){if(root[glob])return ok();var s=D.createElement('script');s.src=AT3+'schatz/'+d+'.js'+VQ;s.onload=function(){ok()};s.onerror=function(){no(new Error('Missing file '+d))};D.head.appendChild(s)})}
var LADEN=null;function laden(){return LADEN||(LADEN=skript('haufen','AT3HAUFEN').then(function(){return D.fonts?D.fonts.load('20px "AT3 Text"').catch(function(){}):0}).then(function(){return skript('zahlen','AT3ZAHLEN')}).then(function(){return skript('truhen','AT3TRUHEN')}).then(function(){return skript('licht','AT3LICHT')}).then(function(){return skript('leben','AT3SCHATZLEBEN').catch(function(e){warne('Leben',e)})}).then(function(){return skript('stuecke','AT3SCHATZSTUECKE').catch(function(e){warne('Stücke',e)})}).catch(function(e){LADEN=null;throw e}))}
// Ganz am Anfang gibt es noch keine Kasse (sie entsteht mit dem ersten Befehl, der Gold braucht): dann antwortet der Weltkern mit null, und die Kammer steht leer da wie überall sonst im Spiel (0 Gold)
function frage(){if(PROBE)return Promise.resolve(PROBE);var k=kern();return k?k.schatz().then(function(b){return b||Object.assign({},LEER,{tag:Math.floor(k.zustand.tick/12000)})}):Promise.resolve(null)}

// ── Arbeit in Häppchen: eine Schlange von Erzeugern, je Bild höchstens HAPPEN ms ──
function arbeit(g){ARBEIT.push(g)}
function schaffen(){if(UE||!ARBEIT.length)return;var t=jetzt(),d,r;do{try{r=ARBEIT[0].next()}catch(e){warne('Bauen',e);r={done:true}}if(r.done)ARBEIT.shift();d=jetzt()-t}while(ARBEIT.length&&!UE&&d<HAPPEN*.7);M.haeppchen=Math.max(M.haeppchen,d)}

// ══════ Dinge hinstellen ══════ x, v in Bildpunkten; v = Bodentiefe, tief = so weit steckt es im Gold
function hoeheB(s,x,v){return root.AT3HAUFEN.hoehe(s,x/2,v/2)*2}
function ding(id,b,x,v,o){o=o||{};return{id:'sc-'+id,b:b,x:x,v:v,o:o}}
// Lage und Goldschnitt für die Stufe s ausrechnen, noch nichts zeigen
function* richte(L,s,vo){for(var i=0;i<L.length;i++){var e=L[i],o=e.o,b=e.b,y=ev((o.y!=null?o.y:e.v-hoeheB(s,e.x,e.v))+(o.tief&&(o.y!=null||hoeheB(s,e.x,e.v)>3)?o.tief:0)-b.ay),x=ev(e.x-b.ax);e.r=[x,y,b.c.width,b.c.height];e.vor=vo&&!o.flach?vo.schnitt(e.v+(o.dv||0),x,y,b.c.width,b.c.height):null;yield}return L}
function stelle(gr,L){(GRUPPE[gr]||[]).forEach(function(id){K.entferne(id);delete STEHTDA[id]});var ids=GRUPPE[gr]=[];L.forEach(function(e){STEHTDA[e.id]=e;var o=e.o,r=e.r,fy=(e.v+(o.dv||0))/2,q={x:r[0]/2,y:r[1]/2,w:r[2]/2,h:r[3]/2};
  K.bild({id:e.id,img:e.b.c,x:q.x,y:q.y,w:q.w,h:q.h,fy:fy,flach:!!(o.flach||o.schild),ebene:o.flach?'hinten':'sortiert',fuss:{x:q.x+2,y:fy-10,w:q.w-4,h:10}});ids.push(e.id);
  if(e.vor){K.bild({id:e.id+'-gold',img:e.vor,x:q.x,y:q.y,w:q.w,h:q.h,fy:fy,flach:true});ids.push(e.id+'-gold')}
  if(o.ort)ort(o.ortId||e.id.slice(3),o.ort,q)})}
function ort(id,key,q){var t=BILD&&BILD.trauertag&&TX.trauer[key]||TX.ding[key],b=Math.max(q.w,44),h=Math.max(q.h,44),x=Math.max(0,Math.min(W-b,q.x-(b-q.w)/2)),y=Math.max(0,q.y-(h-q.h)/2);K.ort({id:'sc-'+id,name:t[0],sub:t[1],platzhalter:false,flach:!!q.flach,rect:{x:x,y:y,w:b,h:h},tuer:{x:x+b/2,y:Math.min(H-4,y+h+6)},anker:{x:q.x+q.w/2,y:q.y}})}
function ortWeg(id){if(K.ortVon('sc-'+id))K.ort({id:'sc-'+id,name:'',platzhalter:false,flach:true,rect:{x:-99,y:-99,w:1,h:1}})}
function fach(s){return s>=8?10:s>=2?5:1}      // Lage der Schilder und Attrappen: leerer Boden, Haufen, alles unter Gold

// Alles, was zum Raum gehört und auf dem Boden oder im Gold steht
var RAUM_KEY='';function raumKey(b,s){return s+'|'+(b.reserve>0?b.reserve:0)+'|'+(b.trauertag?1:0)+'|'+(s===1?Math.min(3,b.haufen):'')}
function* raumDinge(b,s,stufe){var T=root.AT3TRUHEN,L=root.AT3LICHT,O=root.AT3HAUFEN.ort(s),f=fach(s),voll=f===10,P=b.trauertag&&TX.trauer['pfahl'+stufe]||TX.pfahl[stufe-1],PO=O.pfahl[0],A=[],tr=[['ding','kaefig',b.reserve],['ding','pfahl',TX.tafel],['ding','pfahl',P],['ding','attrappe',0],['ding','attrappe',1],voll?(DA.truhen&&!DA.truhen.grund?['ding','hocker']:['ding','pfahl',TX.graben]):['ding','abfluss']];
 if(O.wanne!=null)tr.push(['ding','wanneHinten',O.wanne],['ding','wanneVorn']);if(f!==1)tr.push(['ding','hocker']);yield* T.bereite(tr);
 A.push(ding('tafel',T.ding('pfahl',TX.tafel),122,656,{y:656,ort:'tafel'}));
 if(!voll||!DA.truhen||DA.truhen.grund)A.push(voll?ding('abfluss',T.ding('pfahl',TX.graben),214,1440,{tief:14,ort:'abfluss'}):ding('abfluss',T.ding('abfluss'),250,1432,{y:1444,flach:1,ort:'abfluss'}));
 A.push(ding('kaefig',T.ding('kaefig',b.reserve),86,1436,{tief:voll?16:0,ort:'kaefig'}));
 O.at.forEach(function(p,k){A.push(ding('attrappe'+k,T.ding('attrappe',k),p[0],p[1],{tief:O.sinkAt,ort:'attrappe'}))});
 A.push(ding('pfahl',T.ding('pfahl',P),PO[0],PO[1],{tief:4,ort:'pfahl'}));
 if(O.wanne!=null)A.push(ding('wanneH',T.ding('wanneHinten',O.wanne),O.bad[0],O.bad[1],{y:O.bad[1],dv:-6}),ding('wanne',T.ding('wanneVorn'),O.bad[0],O.bad[1],{y:O.bad[1],dv:2,ort:'wanne'}));
 if(f===1){L.muenze(1);[[352,1108],[414,1132],[440,1086]].slice(0,Math.max(0,Math.min(3,b.haufen))).forEach(function(p,i){A.push(ding('muenze'+i,{c:L.muenze(1),ax:8,ay:10},p[0],p[1],{flach:1}))})}      // genau so viele Münzen, wie da sind
 else A.push(ding('hocker',T.ding('hocker'),voll?480:200,voll?1420:1226,{tief:voll?6:0,ort:'hocker'}));
 var S=yield* schadenVon(s);S.stuetzen.forEach(function(e,k){A.push(ding('stuetze'+k,e,e.x,e.v,{tief:e.tief,ort:'stuetze'}))});
 return A}
// Risse und Stützen (ab Stufe 7) gehören zur Stufe: einmal malen, dann behalten, bis die Stufe wechselt
var SCHADEN={};function* schadenVon(s){if(SCHADEN.s!==s||!SCHADEN.d){var d=yield* root.AT3LICHT.schaden(s);SCHADEN={s:s,d:d}}return SCHADEN.d}
function bodenBilder(s,S,hi){(GRUPPE.boden||[]).forEach(function(i){K.entferne(i)});var ids=GRUPPE.boden=[];S.boden.forEach(function(b,i){K.bild({id:'sc-riss'+i,img:b.c,x:b.x/2,y:b.y/2,w:b.w/2,h:b.h/2,fy:1.2,ebene:'hinten',flach:true});ids.push('sc-riss'+i)});
 if(S.boden.length){var r=S.boden[0];ort('riss','riss',{x:r.x/2,y:r.y/2,w:r.w/2,h:r.h/2,flach:1})}else ortWeg('riss');
 if(hi&&hi.boden){var q=hi.boden;K.bild({id:'sc-fund',img:q.bild,x:q.x/2,y:q.y/2,w:q.w/2,h:q.h/2,fy:1.5,ebene:'hinten',flach:true});ids.push('sc-fund');ort('schuldschein','schuldschein',{x:228,y:606,w:46,h:36,flach:1})}else ortWeg('schuldschein')}
function raumNeu(b){var k=raumKey(b,STUFE);if(k===RAUM_KEY)return;RAUM_KEY=k;var s=STUFE;arbeit((function*(){var A=yield* raumDinge(b,s,b.stufe);yield* richte(A,s,VORN);if(s!==STUFE)return;stelle('raum',A);wege()})())}

// ══════ STELLE HAUFEN (SC3) ══════ Grundfassung: die Stufen, die schatz/haufen.js kann (SC1: 1, 5 und 10); sobald dort alle zehn stehen, zeigt sie alle zehn
function zeigbar(s){var L=root.AT3HAUFEN.stufen();return L.indexOf(s)>=0?s:fach(s)}
function haufenGrund(K,b){var N={neu:function(b){var s=zeigbar(b.stufe);if(s===ZIEL)return;ZIEL=s;arbeit(bauen(s))},ende:function(){}};N.neu(b);return N}
function* bauen(s){var HF=root.AT3HAUFEN,hi=yield* HF.male(s,'hinten'),vo=yield* HF.male(s,'vorn'),sc=yield* HF.male(s,'schein'),b=BILD,A=yield* raumDinge(b,s,b.stufe),S=yield* schadenVon(s),T=null,alt=STUFE;yield* richte(A,s,vo);
 if(DA.truhen&&DA.truhen.dinge){T=yield* DA.truhen.dinge(b,s);sinken(T,s);yield* richte(T,s,vo)}
 var gl=HF.glanz(s);yield;
 if(alt&&alt!==s&&!RUHE&&HF.uebergang){var u=yield* HF.uebergang(alt,s);wechsel(u,alt,A.concat(T||[]),S);yield}      // ab hier ist das alte Bild abgegeben; die Schlange steht, bis die Münzen liegen (schaffen)
 // alles auf einmal tauschen: bis hierher stand das alte Bild oder der Übergang
 STUFE=s;VORN=vo;SCHEIN=sc;GLANZ=gl;RAUM_KEY=raumKey(b,s);K.entferne('sc-haufen');K.entferne('sc-umriss');
 if(hi.bild){K.bild({id:'sc-haufen',img:hi.bild,x:hi.x/2,y:hi.y/2,w:hi.w/2,h:hi.h/2,fy:1.5,ebene:'hinten',flach:true});var t=TX.ding.haufen;K.ort({id:'sc-haufen',name:t[0],sub:TX.stufe[b.stufe-1]+'. '+t[1],platzhalter:false,flach:true,poly:umriss(s,hi),tuer:{x:195,y:700},anker:{x:195,y:hi.y/2+40}});ortWeg('mosaik')}
 else{ortWeg('haufen');ort('mosaik','mosaik',{x:120,y:512,w:150,h:95,flach:1})}
 bodenBilder(s,S,hi);['pfahl','wanne','stuetze0','stuetze1','hocker'].forEach(ortWeg);stelle('raum',A);if(T){TRUHEN_KEY=truhenKey(b);stelle('truhen',T)}wege();if(alt&&alt!==s)HF.frei(alt);
 if(!STEHT)fertig();else for(var n in DA)if(n!=='haufen'&&DA[n]&&!DA[n].grund&&DA[n].neu)rufe(n,BILD);if(BILD!==b)raumNeu(BILD)}
// Behälter sinken so weit ein, wie SC3 es für die Stufe vorsieht, ihr Schild geht mit
function sinken(T,s){var O=root.AT3HAUFEN.ort(s);root.AT3TRUHEN.LISTE.forEach(function(e){var h=hoeheB(s,e.x,e.v),t=h>3?Math.max(0,O.kiste(h,e.id)):0;T.forEach(function(d){if(d.id==='sc-'+e.id)d.o.tief=t;else if(d.id==='sc-zettel-'+e.id)d.o.y=ev(e.v-h+t)-8})});return T}

// ══════ Stufenwechsel mit rutschenden Münzen (SC3) ══════ Vorlage tools/sc3-seite.cjs: gleiche Dinge gleiten, die Wanne geht im Gold unter, Schilder und Stützen wachsen aus dem Boden
var KLEIN=null;function wechsel(u,alt,L,S){var N={},E=[],W=[];KLEIN=KLEIN||U.leinwand(2,2);L.forEach(function(e){N[e.id]=e});
 K.entferne('sc-haufen');(GRUPPE.boden||[]).forEach(function(i){if(i==='sc-fund')K.entferne(i)});K.bild({id:'sc-haufen',img:u.bild,x:u.x/2,y:u.y/2,w:u.w/2,h:u.h/2,fy:1.5,ebene:'hinten',flach:true});ortWeg('haufen');
 if(SCHEIN)SCHEIN.bilder.forEach(function(c){c.width=c.height=0});SCHEIN=null;GLANZ=[];
 Object.keys(STEHTDA).forEach(function(id){var a=STEHTDA[id],n=N[id],k=n&&Math.abs(n.x-a.x)<13&&Math.abs(n.v-a.v)<13&&!!n.o.flach===!!a.o.flach&&n.b.c.height===a.b.c.height;if(!K.bilder().some(function(q){return q.id===id}))return;if(k){E.push(gleiter(a,n));N[id]=0}else W.push(steiger(a,-1,''))});
 for(var id in N)if(N[id])W.push(steiger(N[id],1,'-neu'));
 var MB=[[0,930],[930,1130],[1130,9999]].map(function(v,i){return K.leben({id:'sc-rutsch'+i,rect:{x:u.x/2,y:u.y/2,w:u.w/2,h:u.h/2},ebene:'sortiert',fy:Math.max(v[0],600)/2,fps:20,male:function(g){if(!UE)return;UE.m.forEach(function(q){if(q[2]>=v[0]&&q[2]<v[1])g.drawImage(root.AT3LICHT.muenze(q[3]),q[0]/2-4,q[1]/2-4,8,8)})}})});
 UE={u:u,t:0,k:0,m:[],E:E,W:W,S:S,riss:0,runde:0,dt:0,MB:MB};M.wechsel=(M.wechsel||0)+1;wechselBild(0)}
function goldBild(id,r,fy,c){return K.bild({id:id,img:c||KLEIN,x:r[0]/2,y:r[1]/2,w:r[2]/2,h:r[3]/2,fy:fy,flach:true})}
function hol(id){var L=K.bilder();for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i]}
function gleiter(a,n){var B=hol(a.id),G=hol(a.id+'-gold');if(!a.o.flach&&!a.o.schild&&!G){G=goldBild(a.id+'-gold',a.r,B.fy);GRUPPE.tausch=(GRUPPE.tausch||[]).concat(a.id+'-gold')}return{a:a,n:n,B:B,G:G}}
function steiger(e,ri,zu){var c=U.leinwand(e.b.c.width,e.b.c.height),r=e.r,fy=(e.v+(e.o.dv||0))/2,id=e.id+zu,B;
 if(ri>0){B=K.bild({id:id,img:c,x:r[0]/2,y:r[1]/2,w:r[2]/2,h:r[3]/2,fy:fy,flach:!!e.o.flach,ebene:e.o.flach?'hinten':'sortiert'});GRUPPE.tausch=(GRUPPE.tausch||[]).concat(id,id+'-gold')}else B=hol(id);
 var G=e.o.flach?null:hol(id+'-gold')||goldBild(id+'-gold',r,fy);if(ri<0&&G)GRUPPE.tausch=(GRUPPE.tausch||[]).concat(id+'-gold');return{e:e,ri:ri,B:B,G:G,c:c,w:/wanne/.test(e.id)}}
function wechselBild(u){var X=UE,q=X.u,S=[];q.vor(u);X.k=u;X.m=q.muenzen(u);
 X.E.forEach(function(e){var a=e.a,n=e.n,k=q.anteil(u,a.x/2,a.v/2),y=ev(a.r[1]+(n.r[1]-a.r[1])*k),o=u<.5?a:n,x=ev(a.r[0]+(n.r[0]-a.r[0])*(a.x===n.x?u<.5?0:1:k));e.B.img=o.b.c;e.B.x=x/2;e.B.w=o.r[2]/2;e.B.h=o.r[3]/2;e.B.y=y/2;if(e.G)S.push([e.G,a.v+(a.o.dv||0),x,y,o.r[2],o.r[3]])});
 X.W.forEach(function(w){var e=w.e,r=e.r,y=r[1],h=1,k;if(w.w){k=q.anteil(u,195,465);y+=ev((w.ri<0?k:1-k)*150);if(w.ri<0&&k>=1||w.ri>0&&k<=0)h=0}else h=w.ri<0?1-u/.4:(u-.55)/.4;h=Math.max(0,Math.min(1,h));
  if(h!==w.h){w.h=h;var g=w.c.getContext('2d');g.clearRect(0,0,w.c.width,w.c.height);if(h>0)g.drawImage(e.b.c,0,ev((1-h)*r[3]));w.B.img=w.c}w.B.y=y/2;if(w.G)S.push([w.G,e.v+(e.o.dv||0),r[0],y,r[2],h?r[3]:0])});
 // Goldschnitte reihum erneuern, höchstens drei je Bild; beim ersten Bild gelten noch die alten
 var n=Math.max(1,Math.ceil(S.length/3));S.forEach(function(e,i){var G=e[0];G.x=e[2]/2;G.y=e[3]/2;G.w=e[4]/2;if(!e[5]){G.img=KLEIN;return}G.h=e[5]/2;if(u>0&&(X.runde+i)%n===0)G.img=q.schnitt(e[1],e[2],e[3],e[4],e[5])||KLEIN});X.runde++;
 if(!X.riss&&u>.3){X.riss=1;bodenBilder(0,X.S,null)}K.neuZeichnen()}
function wechselTakt(dt){var X=UE;X.t+=Math.min(dt,.1);X.dt+=dt;if(X.dt<.048)return;X.dt=0;var t=jetzt(),u=X.t/X.u.dauer;if(u<1)wechselBild(u);else wechselEnde();M.wechselMs=Math.max(M.wechselMs||0,jetzt()-t)}
function wechselEnde(){var X=UE;if(!X)return;X.u.ende();X.MB.forEach(function(l){K.entferne(l.id)});(GRUPPE.tausch||[]).forEach(function(i){K.entferne(i)});GRUPPE.tausch=[];X.W.forEach(function(w){if(w.ri<0)K.entferne(w.e.id);w.c.width=w.c.height=0});UE=null;schaffen();X.u.frei()}
// Antippfläche des Goldes: seine Oberkante, nicht das ganze Rechteck
function umriss(s,hi){var o=[],u=[],x,v,y0,x1=hi.x+hi.w;for(x=hi.x+10;x<=x1-10;x+=24){y0=1e9;for(v=600;v<1470;v+=20){var z=hoeheB(s,x,v);if(z>1)y0=Math.min(y0,v-z)}if(y0<1e9){o.push([x/2,y0/2]);for(v=1460;v>600;v-=20)if(hoeheB(s,x,v)>1){u.unshift([x/2,v/2]);break}}}return o.concat(u)}
// Gehkarte und Wege: der Boden zwischen den Behältern, soweit kein Gold und kein Ding darauf steht
function wege(){var gk=K.gehkarte,Z=gk.zelle,x,y;gk.d.fill(2);for(y=304;y<734;y+=Z)for(x=96;x<296;x+=Z)if(hoeheB(STUFE,(x+Z/2)*2,(y+Z/2)*2)<3)gk.setze({x:x,y:y,w:Z,h:Z},0);
 gk.setze({x:152,y:730,w:86,h:56},1);K.bilder().forEach(function(b){if(/^sc-/.test(b.id)&&b.ebene==='sortiert'&&!b.flach)gk.setze({x:b.fuss.x-20,y:b.fuss.y-4,w:b.fuss.w+40,h:b.fuss.h+10},2)});
 var N=[['tor',195,752],['vorn',195,690],['links',104,676],['rechts',284,650],['links2',104,320],['rechts2',284,320],['oben',195,320]],KA=[['tor','vorn'],['vorn','links'],['vorn','rechts'],['links','links2'],['rechts','rechts2'],['links2','oben'],['rechts2','oben']],P={};N.forEach(function(n){P[n[0]]=n});
 K.wegnetz({knoten:N.filter(function(n){return gk.wert(n[1],n[2])!==2}).map(function(n){return{id:n[0],x:n[1],y:n[2]}}),kanten:KA.filter(function(k){for(var a=P[k[0]],b=P[k[1]],i=0,n=Math.ceil(Math.hypot(a[1]-b[1],a[2]-b[2])/4);i<=n;i++)if(gk.wert(a[1]+(b[1]-a[1])*i/n,a[2]+(b[2]-a[2])*i/n)===2)return false;return true})})}

// ══════ STELLE ZAHLEN (SC6) ══════ Grundfassung: Zahlenwand und Zählbrett aus SC1
function zahlenGrund(K,b){var Z=root.AT3ZAHLEN,alt='',wand=U.leinwand(Z.WAND.w,Z.WAND.h),brett=null,B=null;
 function* male(b,erst){yield* Z.bereite(b);var q=wand.getContext('2d');q.clearRect(0,0,wand.width,wand.height);q.save();q.translate(-Z.WAND.x,-Z.WAND.y);Z.wand(q,b);q.restore();if(erst){K.bild({id:'sc-wand',img:wand,x:Z.WAND.x/2,y:Z.WAND.y/2,w:Z.WAND.w/2,h:Z.WAND.h/2,ebene:'hinten',flach:true});ort('wand','wand',{x:Z.WAND.x/2,y:Z.WAND.y/2,w:Z.WAND.w/2,h:Z.WAND.h/2})}else K.neuStelle({x:Z.WAND.x/2,y:Z.WAND.y/2,w:Z.WAND.w/2,h:Z.WAND.h/2});yield;
  var w=Z.brettBreite(b);if(!brett)brett=U.leinwand(w,Z.BRETT.h+4);else{brett.width=w}q=brett.getContext('2d');q.save();q.translate(-ev(390-w/2),-Z.BRETT.y);Z.brett(q,b);q.restore();var x=ev(390-w/2)/2;
  if(!B){B=K.bild({id:'sc-brett',img:brett,x:x,y:Z.BRETT.y/2,w:w/2,h:brett.height/2,ebene:'hinten',flach:true});}else{B.x=x;B.w=w/2;K.neuStelle({x:60,y:Z.BRETT.y/2-2,w:270,h:brett.height/2+4})}ort('brett','brett',{x:x,y:Z.BRETT.y/2,w:w/2,h:brett.height/2})}
 var N={grund:1,neu:function(b){var k=JSON.stringify([b.gold,b.unterwegs,b.heute,b.tag,b.verlauf,b.seit]);if(k===alt)return;var erst=!alt;alt=k;arbeit(male(b,erst))},ende:function(){K.entferne('sc-wand');K.entferne('sc-brett')}};N.neu(b);return N}

// ══════ STELLE TRUHEN (SC6) ══════ Grundfassung: die acht Behälter aus SC1 mit ihren Schildern
var TRUHEN_KEY='';function truhenKey(b){return b.truhen.map(function(t){return t.ein+'/'+t.voll}).join()}
function* truhenDinge(b,s){var T=root.AT3TRUHEN,A=[],VO=[],i,voll=fach(s)===10,e,d,k;for(i=0;i<8;i++){e=T.LISTE[i];d=b.truhen.find(function(t){return t.id===e.id});VO.push(['kiste',e.id,d.voll],['schild',e.name,d.ein])}yield* T.bereite(VO);
 for(i=0;i<8;i++){e=T.LISTE[i];d=b.truhen.find(function(t){return t.id===e.id});A.push(ding(e.id,T.bild(e.id,d.voll),e.x,e.v,{tief:voll?12:0,ort:e.id}));k=T.schild(e.name,d.ein);A.push(ding('zettel-'+e.id,k,e.x,e.v,{y:ev(e.v-hoeheB(s,e.x,e.v)+(voll?12:0))-8,dv:165,schild:1}))}
 return A}
function truhenGrund(K,b){var N={grund:1,dinge:truhenDinge,neu:function(b){if(!STEHT||truhenKey(b)===TRUHEN_KEY)return;TRUHEN_KEY=truhenKey(b);var s=STUFE;arbeit((function*(){var A=yield* truhenDinge(b,s);yield* richte(A,s,VORN);if(s===STUFE)stelle('truhen',A)})())},ende:function(){(GRUPPE.truhen||[]).forEach(function(i){K.entferne(i)});GRUPPE.truhen=[]}};return N}

// Einzelne Dinge einer Gruppe auf dem jetzigen Gold neu hinstellen, die anderen bleiben stehen
function hin(gr,L){arbeit((function*(){if(gr==='truhen')sinken(L,STUFE);yield* richte(L,STUFE,VORN);var ids=GRUPPE[gr]||[];L.forEach(function(e){[e.id,e.id+'-gold'].forEach(function(i){K.entferne(i);delete STEHTDA[i];var n=ids.indexOf(i);if(n>=0)ids.splice(n,1)})});GRUPPE.einzeln=[];stelle('einzeln',L);GRUPPE[gr]=ids.concat(GRUPPE.einzeln);GRUPPE.einzeln=[]})())}

// ══════ STELLE LEBEN (SC7) ══════ schatz/leben.js meldet sich selbst an: Aurelia, Bob, Maus und ihre Szenen. Am Todestag (trauertag) gelten für Karten und Schild die Sätze aus TX.trauer
// ══════ STELLE TIPPEN (SC8) ══════ schatz/tippen.js (L4SCHATZTIPP), geholt beim Öffnen; mit ?sc8=0 zeigt jedes Ding seine kleine Karte (Name und ein Satz). Es fragt die Stellen Leben und Stücke nach wo, tipp und leihen (Kopf von tippen.js)
root.addEventListener('ludus4u:auf',function(e){if(!e.detail||e.detail.id!=='schatzkammer'||root.L4SCHATZTIPP||/[?&]sc8=0(?![0-9])/.test(SUCHE))return;
 skript('tippen','L4SCHATZTIPP').then(function(){return root.L4SCHATZTIPP.anschluss({stelle:function(n){return DA[n]},leben:function(){return DA.leben},texte:function(){return TX},blase:function(){return BLASE}})}).catch(function(x){warne('Tippen',x)})});
// ══════ STELLE STÜCKE (SC9) ══════ schatz/stuecke.js meldet sich selbst an: fünf Stücke, der Vorhang und ihre Karten. Ohne die Datei (?sc9=0) sind die sechs Nischen da und leer
var GRUND={haufen:haufenGrund,zahlen:zahlenGrund,truhen:truhenGrund},NAMEN=['zahlen','truhen','haufen','leben','tippen','stuecke'];
function anschliessen(n){var f=n==='leben'&&OHNE?null:REG[n]||GRUND[n];DA[n]=null;if(!f||!K)return;try{DA[n]=f(K,BILD)||{}}catch(e){warne('Stelle '+n,e)}}
function loesen(n){var d=DA[n];DA[n]=null;if(d&&d.ende)try{d.ende()}catch(e){warne('Stelle '+n,e)}}
function rufe(n,b){var d=DA[n];if(d&&d.neu)try{d.neu(b)}catch(e){warne('Stelle '+n,e)}}
function platz(n,f){if(NAMEN.indexOf(n)<0)return false;if(f)REG[n]=f;else delete REG[n];if(K&&STEHT){loesen(n);anschliessen(n);if(n==='haufen'&&!f)ZIEL=0}return true}
// Raum und Gold stehen: jetzt sind die angemeldeten Stellen dran
function fertig(){STEHT=true;M.fertigMs=jetzt()-M.auf;NAMEN.forEach(function(n){if(!DA[n])anschliessen(n)});rufe('truhen',BILD)}

// ══════ Der Raum ══════ zuerst ein flacher Grund mit goldenem Umriss (nie ein Loch), dann der fertige Raum aus SC1
function grundMaler(g,x,y,w,h){var i,R=function(a,b,c,d,f){g.fillStyle=f;g.fillRect(a,b,c,d)};R(x,y,w,h,'#0b0807');R(9,30,372,204,'#2f2822');for(i=36;i<232;i+=8)R(9,i,372,1,'#231c17');R(9,234,372,500,'#2a221c');for(i=258;i<734;i+=23)R(9,i,372,1,'#1a1410');R(152,734,86,56,'#5a1520');
 var s=fach((BILD||LEER).stufe);if(s>1){g.fillStyle='#c88e29';var a=s===10?[195,520,176,196]:[195,506,106,86];for(i=0;i<120;i++){var t=i/120*6.283;g.fillRect(Math.round(a[0]+Math.cos(t)*a[2]),Math.round(a[1]+Math.sin(t)*a[3]),3,2)}}}
function* raumBauen(){var L=root.AT3LICHT,Z=root.AT3ZAHLEN,i,c=yield* L.raum(),k=U.leinwand(W,H),g=k.getContext('2d');g.imageSmoothingEnabled=false;for(i=0;i<H;i+=79){g.drawImage(c,0,i*2,W*2,158,0,i,W,79);yield}c.width=c.height=0;      // das große Bild sofort wieder weg
 for(i=0;i<4;i++){L.fackel(i);L.funke(i);if(i<3)L.schein(i);yield}
 K.bild({id:'sc-raum',ebene:'boden',img:k,x:0,y:0,w:W,h:H});
 for(i=0;i<6;i++){var n=Z.nische(i,null),N=Z.NISCHEN[i];K.bild({id:'sc-nische'+i,img:n,x:N[0]/2-21,y:N[1]/2-26,w:n.width/2,h:n.height/2,ebene:'hinten',flach:true});ort('nische'+i,i===5?'vorhang':'nische',{x:N[0]/2-21,y:N[1]/2-26,w:42,h:52});yield}
 root.AT3TRUHEN.ding('motte',0);root.AT3TRUHEN.ding('motte',1);yield;lebenAn()}
// Was sich im Raum von selbst bewegt: Fackeln, ihr Schein auf Stein und Gold, Motte, Spinne, Tropfen, Augen im Abfluss, Goldglanz (höchstens zwölf Funken)
function lebenAn(){var L=root.AT3LICHT,T=root.AT3TRUHEN,FPS=RUHE?.0001:8,st={};LEB=st;
 function nr(i,t){return RUHE?0:L.TAKT[(Math.floor(t*8+.01)+i*3)&7]}
 L.FACKELN.forEach(function(F,i){var x=F[0]/2-13,y=F[1]/2-25,gx=F[0]/2-84,gy=F[1]/2-95,l=Math.max(0,gx),r={x:l,y:gy,w:Math.min(W,gx+168)-l,h:168};K.leben({id:'sc-fackel'+i,rect:{x:x,y:y,w:26,h:48},ebene:'sortiert',fy:F[2]/2-.5,fps:FPS,male:function(g,t){g.drawImage(L.fackel(nr(i,t)),x,y,26,48)}});ort('fackel'+i,'fackel',{x:x,y:y,w:26,h:48});
  K.leben({id:'sc-glut'+i,rect:r,ebene:'oben',fps:FPS,male:function(g,t){var n=nr(i,t)%3,S=SCHEIN;g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();g.globalCompositeOperation='lighter';g.drawImage(L.schein(n),gx,gy,168,168);if(S&&S.bilder.length)g.drawImage(S.bilder[n],S.x/2,S.y/2,S.bilder[n].width*2,S.bilder[n].height*2);g.restore()}})});
 if(RUHE)return;
 function lose(id,w,h,fps,ebene,male){var l=K.leben({id:'sc-'+id,rect:{x:-99,y:-99,w:w,h:h},ebene:ebene,fy:1,fps:fps,male:male});st[id]=l;return l}
 lose('motte',11,8,9,'oben',function(g){var r=this.rect;g.drawImage(T.ding('motte',(uhr*9|0)%2).c,r.x,r.y,11,8)});
 var sp=lose('spinne',9,100,5,'sortiert',function(g){var y=Math.round(75+Math.sin(uhr*.7)*23),q=(uhr*5|0)%2;g.fillStyle='rgba(200,194,180,.4)';g.fillRect(52,15,1,y-15);g.fillStyle='#120c08';g.fillRect(50,y,5,3);g.fillRect(51,y-1,3,2);g.fillRect(48,y+q,2,1);g.fillRect(55,y+1-q,2,1)});sp.fy=.7;sp.rect.x=48;sp.rect.y=15;sp.rect.h=88;
 lose('tropfen',1,3,10,'oben',function(g){var r=this.rect;g.fillStyle='#83cad2';g.fillRect(r.x,r.y,1,3)});
 lose('augen',22,7,5,'sortiert',function(g){var z=uhr%11>8.2&&uhr%11<8.4,p=Math.sin(uhr*2)>0?1:0;[119,128].forEach(function(x){g.fillStyle='#f0e0a0';g.fillRect(x,708,4,z?1:3);if(!z){g.fillStyle='#120a08';g.fillRect(x+1+p,709,1,2)}})}).fy=716.5;
 for(var i=0;i<12;i++)(function(i){var l=lose('funke'+i,14,14,10,'sortiert',function(g){var r=this.rect;g.drawImage(L.funke(l.bild||0),r.x,r.y,14,14)})})(i)}
function lebenTakt(){var st=LEB,hs=root.AT3HAUFEN.hs,i,r;if(!st||!st.motte)return;
 r=st.motte.rect;r.x=Math.round(357+Math.cos(uhr*2.3)*16);r.y=Math.round(210+Math.sin(uhr*3.9)*13);
 var tr=uhr%3.1;r=st.tropfen.rect;r.x=tr<.9?260:-99;r.y=tr<.9?Math.round(30+tr*tr*310):-99;
 var ag=uhr%11;r=st.augen.rect;i=ag>7&&ag<10&&fach(STUFE||1)<10;r.x=i?116:-99;r.y=i?705:-99;
 for(i=0;i<12;i++){var l=st['funke'+i],pe=1.7+hs(i)*1.3,ph=uhr+hs(i*3)*pe,w=(ph%pe)/pe,P=GLANZ.length&&w<.42&&!GLANZAUS?GLANZ[(Math.floor(ph/pe)*7+i*11)%GLANZ.length]:null;r=l.rect;if(!P){r.x=r.y=-99;continue}l.bild=[0,1,2,1,3,0][Math.min(5,Math.floor(w/.07))];r.x=P[0]/2-7;r.y=P[1]/2-7;l.fy=(P[2]+1)/2}}

// ══════ Kopfzeile und Ausschnitt ══════
function zahl(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,',')}
function kopfBauen(){var r=K._cv().closest('.l4u'),k=r&&r.querySelector('.l4u-kopf'),t=k&&k.querySelector('.l4u-titel');if(!k)return;
 if(VON){var b=D.createElement('button');b.className='knopf klein sc-back';b.textContent=TX.back;b.setAttribute('aria-label','Back');b.onclick=zurueck;k.insertBefore(b,k.firstChild)}
 var s=t.querySelector('.l4u-schild');if(s)s.remove();KOPF={titel:t.querySelector('b'),an:null}}
// Ist die große Zahl aus dem Bild gewischt, steht der Kassenstand klein in der Kopfzeile
function kopfNeu(){if(!KOPF||!BILD)return;var c=K.kamera(),weg=c.y-c.ch/2/c.z>98,s=weg?TX.own+' '+zahl(BILD.gold):TX.karte;if(s!==KOPF.an){KOPF.an=s;KOPF.titel.textContent=s}}
// Hochkant passt die ganze Breite auf den Schirm, quer so groß, dass Zahlenwand und Zählbrett noch zusammen zu sehen sind
var MASS_ALT='';function passen(erst){var c=K.kamera(),k=c.cw+'x'+c.ch,z,oben=c.y-c.ch/2/c.z;if(k===MASS_ALT||c.cw<2)return;MASS_ALT=k;
 if(c.cw<=c.ch)z=Math.min(c.cw/W,1.5);else{z=1;[1.25,1.5,2,2.5].forEach(function(q){if(W*q<=c.cw&&c.ch/q>=224)z=q})}
 K.kamera({x:W/2,y:(erst?0:oben)+c.ch/2/z,z:z})}

// ══════ Öffnen, neue Zahlen, Verlassen ══════
function anmelden(k){K=k;BILD=BILD||PROBE||LEER;STEHT=false;ARBEIT=[];GRUPPE={};DA={};STUFE=ZIEL=0;VORN=SCHEIN=null;GLANZ=[];LEB=null;RAUM_KEY=TRUHEN_KEY=MASS_ALT='';UE=null;STEHTDA={};SCHADEN={};uhr=0;letzt=0;KOPF=null;M.auf=jetzt();M.haeppchen=0;
 K.bodenMaler({id:'sc-grund',z:0,male:grundMaler});K.gehkarte.d.fill(2);kopfBauen();passen(true);
 ort('tuer','tuer',{x:128,y:722,w:134,h:66});
 anschliessen('zahlen');arbeit(raumBauen());if(!REG.truhen||REG.truhen.frueh)anschliessen('truhen');anschliessen('haufen');if(REG.haufen)arbeit((function*(){STUFE=zeigbar(BILD.stufe);var A=yield* raumDinge(BILD,STUFE,BILD.stufe);yield* richte(A,STUFE,null);stelle('raum',A);wege();fertig()})());
 U.takt(function(dt){if(!K)return;if(UE)wechselTakt(dt);else schaffen();if(!RUHE)uhr+=dt;letzt+=dt;if(letzt<.1)return;letzt=0;passen();kopfNeu();lebenTakt()})}
function weg(){if(!K)return;GLANZAUS=0;BLASE=null;NAMEN.forEach(loesen);ARBEIT=[];if(UE){UE.u.ende();UE.u.frei();UE=null}SCHADEN={};STEHTDA={};KLEIN=null;var HF=root.AT3HAUFEN;if(HF)HF.stufen().forEach(function(s){HF.frei(s)});if(root.AT3TRUHEN)root.AT3TRUHEN.frei();
 K=null;BILD=null;VORN=SCHEIN=null;GLANZ=[];LEB=null;KOPF=null;GRUPPE={};DA={};STEHT=false}
function neu(){if(!K)return;var n=++NR;frage().then(function(b){if(n!==NR||!K||!b)return;BILD=b;if(KOPF)KOPF.an=null;NAMEN.forEach(function(k){if(DA[k])rufe(k,b)});if(STEHT&&zeigbar(b.stufe)===STUFE)raumNeu(b)}).catch(function(e){warne('Zahlen',e)})}
function auf(o){VON=o&&(o.von==='komitee'||o.von==='buch')?o.von:'';var n=++NR;
 return Promise.all([laden(),frage()]).then(function(r){if(n!==NR)return false;if(!r[1]){if(U.instanz())U.hinweis(TX.zu);return false}BILD=r[1];return U.oeffne('schatzkammer')}).catch(function(e){warne('Öffnen',e);return false})}
function zurueck(){var v=VON;if(v==='komitee'&&U.karteVon('ludus')){root.addEventListener('ludus4u:auf',function f(e){root.removeEventListener('ludus4u:auf',f);var k=U.instanz(),p=root.L4KOMITEE&&root.L4KOMITEE.punkte.tueren.schatz;if(e.detail.id==='komitee'&&k&&p)k.fokus({x:p.x,y:p.y+40})});return U.oeffne('komitee')}
 U.zu();if(v==='buch'&&root.L4FINANZEN&&root.L4FINANZEN.auf)setTimeout(function(){root.L4FINANZEN.auf()},400);return true}

// ── Reden (die Blase geht mit, wenn jemand läuft, und eine neue löst die alte ab): ein Satz aus TX.sprueche[wer][key], keiner kommt wieder, bevor alle passenden dran waren ──
function sag(wer,key,daten){if(!K)return null;var L=((TX.sprueche[wer]||{})[key])||[];if(!L.length)return null;var id=wer+'|'+key,G=GESAGT[id]||(GESAGT[id]=[]),F=L.filter(function(s){return G.indexOf(s)<0});if(!F.length){GESAGT[id]=G=[G[G.length-1]];F=L.length>1?L.filter(function(s){return s!==G[0]}):L}
 var s=F[0],p=/^ding:/.test(wer)?K.anker('sc-'+wer.slice(5)):DA.leben&&DA.leben.wo?DA.leben.wo(wer):null;if(!p)return null;G.push(s);var t=s.replace(/\{(\w+)\}/g,function(m,k){return daten&&daten[k]!=null?(typeof daten[k]==='number'?zahl(daten[k]):daten[k]):m});
 if(U.blaseNeu('sc5')){if(BLASE&&BLASE.zu)try{BLASE.zu()}catch(e){}var lebt=!/^ding:/.test(wer);BLASE=U.ruf(lebt?function(){return DA.leben&&DA.leben.wo?DA.leben.wo(wer):null}:{x:p.x,y:p.y},t,{ms:3600})}else K.zeige(p,t,{ms:3600});return t}
function woerter(j){for(var w in j){var Z=TX.sprueche[w]||(TX.sprueche[w]={});for(var k in j[w])Z[k]=j[w][k]}}

root.addEventListener('at3:kassenbuch',neu);
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(K&&d.karte==='schatzkammer'&&d.id==='sc-tuer'){if(e.preventDefault)e.preventDefault();zurueck()}});
root.addEventListener('ludus4u:auf',function(e){var id=e.detail&&e.detail.id;if(id==='komitee'&&kern())setTimeout(function(){laden().catch(function(){})},1200)});      // wer im Komitee steht, geht vielleicht weiter: Bausteine schon holen
// Ohne Namen behält die Tür ihren eigenen aus dem Komitee
function tuerAn(){if(!root.L4KOMITEE||!root.L4KOMITEE.tuer)return;root.L4KOMITEE.tuer('schatz',{name:'',bereit:function(){return !!kern()},oeffne:function(){auf({von:'komitee'})}})}
root.L4SCHATZ={auf:auf,platz:platz,hoehe:function(x,y){return UE?UE.u.hoehe(UE.k,x,y):STUFE&&root.AT3HAUFEN?root.AT3HAUFEN.hoehe(STUFE,x,y):0},
 schnitt:function(v,x,y,w,h){return UE?UE.u.schnitt(v,x,y,w,h):VORN?VORN.schnitt(v,x,y,w,h):null},glanz:function(an){GLANZAUS=an?0:1},leute:function(an){OHNE=!an},wechselt:function(){return UE?{von:UE.u.von,nach:UE.u.nach,u:UE.k}:null},
 platzVon:function(f){var HF=root.AT3HAUFEN;if(!UE)return f(HF.ort(STUFE||1),STUFE||1);var a=f(HF.ort(UE.u.von),UE.u.von),n=f(HF.ort(UE.u.nach),UE.u.nach),k=UE.k;k=k*k*(3-2*k);return a.map?a.map(function(x,i){return x+(n[i]-x)*k}):a+(n-a)*k},sag:sag,woerter:woerter,zurueck:zurueck,laden:laden,arbeit:arbeit,ort:ort,ding:ding,hin:hin,neu:neu,mess:M,
 probe:function(b){PROBE=b||null;if(K)neu();return PROBE},stand:function(){return{offen:!!K,steht:STEHT&&!ARBEIT.length,stufe:STUFE,von:VON,bild:BILD,stellen:NAMEN.map(function(n){return[n,REG[n]?'angemeldet':GRUND[n]?'Grundfassung':'frei']})}},
 bereit:root.fetch(AT3+'sprache/schatz-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('schatz-en.json '+r.status);return r.json()}).then(function(j){TX=j;
  U.karte({id:'schatzkammer',ort:'schatz',name:TX.karte,sign:TX.schild,w:W,h:H,zoom:1,fokus:{x:W/2,y:0},farben:['#0b0807','#15100d'],bandAb:4,anmelden:function(k){var ende=k.ende;k.ende=function(){weg();return ende.call(k)};anmelden(k)}});tuerAn();
  if(/[?&]schatz=1(?![0-9])/.test(SUCHE))(function warte(n){if(kern()&&kern().zustand.tick>0&&root.L4.laeuft())auf({});else if(n)setTimeout(function(){warte(n-1)},700)})(90)}).catch(function(e){warne('Texte',e)})};
})(typeof self!=='undefined'?self:this);
