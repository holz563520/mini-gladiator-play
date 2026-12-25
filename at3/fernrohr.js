// WAS DIE DATEI TUT: Fernrohr des Suchtrupps (TIERFANG_FAHRPLAN.md TF4a, window.AT3FERNROHR): Der Trupp schleicht sich an, Rabies bleibt mit seinem Rücken beim Ochsenkarren, dann Blick durchs
// Fernrohr mit Suchen und Heranzoomen wie in 1.0, danach das Tierbuch des Septimus Rabies (Art, ☠, Gewicht, Werte, Randnotiz), das Urteil des Anführers und drei Knöpfe.
// AT3FERNROHR.zeige({platz, tiere, trupp, rabies}) → Versprechen 'angriff'|'weiter'|'heim', erfüllt sich genau einmal. Wird es von außen geschlossen (schliessen()), kommt null: nichts entschieden.
//   platz    Beschreibung b aus fangplatz.js: lesen(…) in der Wildnis, ort(…) in der Stadt (TF9).
//   tiere    1–3 Tiere. Am besten der Kämpfer, der gleich kämpft: {kaempfer (aus AT3Kampf.fangtier bzw. fangtier.js erzeuge, sein g wird gezeichnet), kennung, name, skulls, w, hp, alter, weib}.
//            Ohne kaempfer rechnet daten(t) dasselbe Tier aus {klasse, kennung, sorte, seed, stufe} oder, ohne stufe, aus w über vonTier. Ein Eintrag aus kern.suche() fund.tiere passt so, wie er ist.
//            Achtung: fangtier.js mit sorte = Kennung der Art füttern (wie vonTier), nicht mit der Rasse: „jaguar“ ist beides, Kennung des Sumpfjaguars und Rasse des Urwaldjaguars.
//   trupp    1–10 Leute: [{g, pid, lock}] (kader aus kern.suche()). Lockvogel ist, wer lock hat, sonst bait (Kennung), sonst der Erste. Er wird ohne Waffen gezeichnet.
//   rabies   freiwillig: Figur von Septimus Rabies; sonst die Originalfigur aus 1.0 (MG.hundefang.rabies, im Kampffenster immer da). Fehlt beides, steht nur der Karren da.
//   freiwillig dazu: klasse (für alle Tiere), bait, ochse {sorte, seed} (sonst der Ochse von Rabies), hof (Element, sonst body).
// Bedienung: Antippen überspringt die Szene (Escape auch). Danach: Glas antippen = nah oder alles, wischen = schwenken, Tier oder Mann im Buch antippen = dorthin. Schließen ohne Wahl gibt es nicht,
// weil „weiter“ den Fund aufgibt. Fehlt etwas, bleibt die Frage ohne Bild stehen: Der Spieler verliert nie seine Wahl.
// Wiederverwendet: Ablauf und Doppelmaske aus 1.0 (hundefang.js sighting, binoMask), Aufbau des Fensters und Häppchen aus wegfernrohr.js (WL5), Tiere aus hund.js, baer.js, stier.js, katze.js,
// Karren aus stier-zug.js, Boden aus fangplatz.js, Gesichter aus face-shots.js, Beschreibungen aus dem Tierkatalog. Keine neuen Figuren.
// Für TF4b: Diese Datei lädt nur die Zeichner (baer, baer-koepfe …) in den Rahmen; geladen(name) sagt, was schon da ist, damit keine Datei zweimal läuft.
// Kosten: jede Figur hat ein eigenes kleines Bild; je Bild werden höchstens BUDGET ms davon neu gezeichnet, Sichtbares zuerst (Regel 20). Zahlen sind Vorschläge (Regel 11).
// Nichts im Spielstand. Notausschalter ?tf4a=0 oder ?tf=0: nur das Buch und die Frage, ohne Szene.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](tf|tf4a)=0(?![0-9])/.test(root.location.search||'')),D=root.document,TAU=Math.PI*2;
var WAHL=['angriff','weiter','heim'],WB=1040,HB=720,BUDGET=4,MERKT=4;                   // WB, HB: Größe der Karte, szene() stellt sie auf den Schauplatz ein; ab MERKT ☠ merkt das Tier etwas
var ZEIT={schleich:3.4,such:2.2,ruhig:2,wild:3.2,ganz:.7};                              // Sekunden je Abschnitt
var LIB={hund:'DOG',wolf:'DOG',baer:'BAER',rind:'STIER',katze:'KATZE'},DATEI={hund:'wolf',wolf:'wolf',baer:'baer',rind:'rind',katze:'katze'};
function kl(x,a,b){return x<a?a:x>b?b:x}
function glatt(x){x=kl(x,0,1);return x*x*(3-2*x)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);return(a^a>>>16)>>>0}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return mix(h)}
function kopie(o){return JSON.parse(JSON.stringify(o))}

// ── Auftrag: Klasse, Lockvogel zuerst, höchstens 10 Mann und 3 Tiere ──
function klasseVon(o,t){var N=root.AT3FANGTIER&&root.AT3FANGTIER.NAME||{streuner:'hund',wildhund:'hund',hund:'hund',wolf:'wolf',baer:'baer',rind:'rind',katze:'katze'},k=t.klasse||t.kaempfer&&t.kaempfer.klasse||o.klasse;return N[k]||null}
function mannschaft(o){var L=(o.trupp||[]).slice(0,10).map(function(e){return e.g?e:{g:e}}),i=L.findIndex(function(e){return e.lock});if(i<0&&o.bait!=null)i=L.findIndex(function(e){return String(e.pid!=null?e.pid:e.g.id)===String(o.bait)});
 if(i>0)L.unshift(L.splice(i,1)[0]);return L}
function anfuehrer(M){return M[1]||M[0]||null}
function vorname(g){return String(g&&g.name||'Somebody').split(' ')[0]}
function schaedel(t){return kl((t.skulls|0)||1,1,5)}
var RIND=/[?&]tf(13)?=0(?![0-9])/.test(root.location&&root.location.search||'')?0:1;      // TF13: Rinder stehen einen ☠ höher da, als ihre Gefahr sagt (suchtrupp.js). Das Urteil rechnet mit echt
function echtVon(t,a,k){if(k!=='rind')return schaedel(t);var F=root.AT3FANGTIER,v=t.w&&a&&F?F.vonTier(k,a,t,t.seed):null;return v?v.skulls:Math.max(1,schaedel(t)-RIND)}

// ── Urteil: Kampfkraft des Trupps gegen das, was die Art im Kampf wirklich braucht ──
// kraft: viele zählen mehr als ihre Summe (n^1,5), Kampfwert 61 (Stufe 2) = 1 je Mann. BEDARF = Kraft, bei der es gegen ein mittleres Tier der Art halbe-halbe steht, gemessen mit
// tools/tf4a-urteil.cjs (echte Kämpfe im Kampfkern). Nur eine Einschätzung in Worten: Der Kampf rechnet ohne sie.
var BEDARF={wolf:1.6,polarwolf:1.3,baer:6.1,grizzly:12,gobibaer:2.5,kragenbaer:2.9,malaienbaer:1.6,geisterbaer:2.5,maremmana:4.5,bison:5.3,camargue:2.9,kaffernbueffel:8.6,kampfstier:3.4,watussi:2.5,zwergzebu:1,hochlandrind:2.5,auerochse:7,pelorovis:12,weissloewe:3.4,rotluchs:0.2,serval:0.2,gepard:1,leopard:1.3,schneeleopard:0.2,jaguar:1.6,tiger:3.4,saebelzahn:3.9,apenninwolf:1,hochlandwolf:0.2,schwarzbaer:2.2,kuestenbaer:9.9,tundrabaer:12,eisbaer:12,lippenbaer:3.4,ungarnrind:3.9,wisent:5.3,wasserbueffel:5.3,yak:2.5,kangayam:3.4,chianina:5.3,langhorn:4.5,brahman:5.3,gaur:8.6,riesenbison:20.6,loewe:2.9,luchs:0.2,karakal:0.2,puma:1.6,koenigsgepard:1,schwarzpanther:1,nebelparder:0.2,urwaldjaguar:1.3,schneetiger:3.9},
 STEIL=3,JE_KLASSE={hund:2,wolf:2,baer:6,rind:6,katze:3},STADTHUND=[.29,.53,.78,.94,1.78];      // TF9: Hunde aus Rabies' Gerüchten (ohne Kennung) je ☠, gemessen mit tools/tf9-urteil.cjs
function kraft(kw){var s=0,n=0;kw.forEach(function(k){var x=Math.pow(Math.max(5,k)/61,2.5);s+=x;n+=Math.min(1,x*2)});return s*Math.sqrt(Math.max(1,n))}
function chance(k,b){return 1/(1+Math.pow(b/Math.max(.01,k),STEIL))}
function bedarf(o,tiere){var s=0;tiere.forEach(function(t){var b=Object.prototype.hasOwnProperty.call(BEDARF,t.kennung)?BEDARF[t.kennung]:!t.kennung&&klasseVon(o,t)==='hund'?STADTHUND[schaedel(t)-1]:(JE_KLASSE[klasseVon(o,t)]||4)*schaedel(t)/3;s+=b*Math.pow(kl(t.hp==null?100:t.hp,10,100)/100,1.2)*(1+.12*kl((t.echt||schaedel(t))-(t.gefahr||t.echt||schaedel(t)),-1,2))});return s*Math.sqrt(tiere.length)}
// 0 aussichtslos … 4 leicht. Der Lockvogel ist unbewaffnet und zählt nur ein Viertel
function urteil(o,macht){var M=mannschaft(o),kw=M.map(function(e,i){var k=macht(e.g)||40;return i===0&&M.length>1?k*.57:k}),c=M.length?chance(kraft(kw),bedarf(o,o.tiere)):0;return{c:c,stufe:c>=.93?4:c>=.7?3:c>=.4?2:c>=.12?1:0}}
// Zwei Linsen wie im Fernglas von 1.0; am Handy hochkant dieselbe Maske auf kleinerer Fläche (Maße wie wegfernrohr.js)
function linse(hoch){return hoch?{w:720,h:476,r:220}:{w:1000,h:620,r:300}}
function inLinse(L,dx,dy){var a=L.r*.62,r=L.r*.945;return Math.hypot(dx-a,dy)<=r||Math.hypot(dx+a,dy)<=r}
function klemme(c,L){var a=L.r*1.62/c.z,b=L.r/c.z;return{x:a>WB/2?WB/2:kl(c.x,a,WB-a),y:b>HB/2?HB/2:kl(c.y,b,HB-b),z:c.z}}
// Kamera, bei der alle Rechtecke K = [x0, y0, x1, y1] ganz in den Linsen liegen, ohne über den Rand des Bodenbilds zu schauen
function rahmen(K,L,zmax){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,zmin=Math.max(L.r*1.62/(WB/2),L.r/(HB/2))*1.002;K.forEach(function(k){x0=Math.min(x0,k[0]);y0=Math.min(y0,k[1]);x1=Math.max(x1,k[2]);y1=Math.max(y1,k[3])});
 for(var z=Math.max(zmin,zmax);;z=Math.max(zmin,z*.97)){var c=klemme({x:(x0+x1)/2,y:(y0+y1)/2,z:z},L);if(z<=zmin||K.every(function(k){return[[0,1],[2,1],[0,3],[2,3]].every(function(e){return inLinse(L,(k[e[0]]-c.x)*z,(k[e[1]]-c.y)*z)})}))return c}}

// ── Texte ──
var NOT={'knopf.angriff':'Attack','knopf.weiter':'Let it be, keep looking','knopf.heim':'Go home'};
function texter(TX){TX=TX||NOT;var t=function(k,w){return String(TX[k]!=null?TX[k]:NOT[k]||'').replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})};t.hat=function(k){return TX[k]!=null};
 t.notiz=function(x){return t(t.hat('notiz.'+x.kennung)?'notiz.'+x.kennung:'notiz.klasse.'+x.klasse)};return t}

// ── Laden: nur die Zeichner der Klasse, jede Datei einmal ──
var basis=(D&&D.currentScript&&D.currentScript.src||'').replace(/[^/]*$/,''),geholt={},merk={},V='5f6f2759';
function voll(o){return!!o&&Object.keys(o).length>0}
var DA={hund:function(){return root.DOG&&root.DOG.draw},'at3/hundenamen':function(){return root.AT3HUNDENAMEN},baer:function(){return root.BAER&&root.BAER.draw},'baer-koepfe':function(){return voll(root.BAER&&root.BAER.HEADS)},stier:function(){return root.STIER&&root.STIER.draw},'stier-koepfe':function(){return voll(root.STIER&&root.STIER.HEADS)},
 'stier-zug':function(){return root.STIER&&root.STIER.Z&&root.STIER.Z.drawCart},katze:function(){return root.KATZE&&root.KATZE.draw},'katze-koepfe':function(){return voll(root.KATZE&&root.KATZE.HEADS)},'baer-sound':function(){return root.BAER&&root.BAER.audio},'stier-sound':function(){return root.STIER&&root.STIER.audio},'katze-sound':function(){return root.KATZE&&root.KATZE.audio},'hund-sound':function(){return root.DOG&&root.DOG.audio}};
function geladen(n){return!!(DA[n]&&DA[n]())}
function hol(f){return geholt[f]||(geholt[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=basis+f+'?v='+V;s.onload=ja;s.onerror=function(){delete geholt[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function reihe(L){return L.reduce(function(p,n){return p.then(function(){if(!geladen(n))return hol('../'+n+'.js')})},Promise.resolve())}
function json(f){return merk[f]||(merk[f]=root.fetch(basis+f+'?v='+V).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()}).catch(function(e){delete merk[f];console.warn('TF4a',e);return null}))}
var KLASSENDATEI={hund:['hund','at3/hundenamen'],wolf:['hund','at3/hundenamen'],baer:['baer','baer-koepfe'],rind:['stier','stier-koepfe'],katze:['katze','katze-koepfe']};
function lade(o){var kls={},p=Promise.resolve();(o.tiere||[]).forEach(function(t){var k=klasseVon(o,t);if(!k)throw new Error('TF4a: Tierklasse fehlt');kls[k]=1});
 if(!root.AT3FANGTIER)p=p.then(function(){return hol('fangtier.js')});
 Object.keys(kls).forEach(function(k){p=p.then(function(){return(root.AT3FANGART||{})[k]?0:hol('fangtier/'+DATEI[k]+'.js')}).then(function(){return reihe(KLASSENDATEI[k])})});
 p=p.then(function(){return root.AT3FANGPLATZ||hol('fangplatz.js')}).then(function(){return root.AT3FANGPLATZ.lade(o.platz)});
 return p.then(function(){return reihe(['stier','stier-koepfe','stier-zug']).catch(function(e){console.warn('TF4a Karren',e)})})}
function ton(kl0,art,D0){var M=root.MG;if(!M||!M.s||!M.s.options||M.s.options.sound===false||D.hidden)return;var n={hund:'hund-sound',wolf:'hund-sound',baer:'baer-sound',rind:'stier-sound',katze:'katze-sound'}[kl0];
 reihe([n]).then(function(){var W=root[LIB[kl0]],k={hund:art?'growl':'bark',wolf:'growl',baer:art?'roar':'huff',rind:art?'bellow':'snort',katze:art?'roar':'growl'}[kl0];if(W.playSound)W.playSound(k,D0);else if(W.audio&&W.audio.playFor)W.audio.playFor(k,D0,.8)}).catch(function(e){console.warn('TF4a Ton',e)})}

// ── Tiere: dieselben Daten wie im Kampf. ARTEN = Beschreibungen aus dem Tierkatalog (Kennung → Art) ──
function daten(t,art,klasse){if(t.kaempfer&&(t.kaempfer.g||t.kaempfer.breed))return kopie(t.kaempfer.g||t.kaempfer);var FT=root.AT3FANGTIER,k=t.klasse||klasse,w=t.stufe==null&&t.w&&art?FT.vonTier(k,art,t,t.seed):null,S=((root.AT3FANGART||{})[FT.NAME[k]]||{}).sorten||{};
 return FT.erzeuge({klasse:k,sorte:Object.prototype.hasOwnProperty.call(S,t.kennung)?t.kennung:t.sorte||t.kennung,seed:t.seed,stufe:w?w.stufe:t.stufe}).g}
function steckbrief(o,ARTEN,ohneBild){return(o.tiere||[]).slice(0,3).map(function(t){var a=ARTEN[t.kennung]||null,x={kennung:t.kennung||'',klasse:klasseVon(o,t),name:t.name||a&&a.name||'',info:t.info||a&&a.info||'',gefahr:a&&a.gefahr||0,skulls:schaedel(t),echt:echtVon(t,a,klasseVon(o,t)),hp:t.hp==null?100:t.hp,alter:t.alter|0,w:t.w||null,D:null};
 try{x.D=daten(t,a,o.klasse)}catch(e){if(!ohneBild)throw e}if(!x.name)x.name=x.D&&x.D.breedName||'Something';return x})}
function werte(x){if(x.w)return['kraft','tempo','ausdauer','wild','gehorsam'].map(function(k,i){return[k,+x.w[i]||0]});var s=x.D&&x.D.stats;return s?['kraft','tempo','ausdauer','wild','mut'].filter(function(k){return s[k]!=null}).map(function(k){return[k,s[k]]}):[]}

// ── Ein Tier als Figur: ahnungslos (schaut vom Trupp weg), nach merke() dreht es sich zum Trupp und droht ──
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function tierfigur(x,nr){var W=root[LIB[x.klasse]],A,face=1,wach=false,D0=x.D,r=hash(nr+'/'+D0.seed+'/'+x.kennung),hund=W===root.DOG,naechste=1.2+r%7*.2;
 if(hund){A={dog:D0,P:W.params(D0),id:'fr'+nr,g:{dead:false,name:D0.name},team:1,mode:['scent','stand','sit'][(r+nr)%3],clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false}}
 else{A=W.actor(D0,x.klasse==='baer'?['stand','sit','stand'][r%3]:x.klasse==='katze'?['lie','sit','stand'][r%3]:'stand');if(x.klasse==='rind')W.head(A,'graze')}
 return{A:A,merke:function(t){if(wach)return;wach=true;if(hund){face=-1;A.mode='threat';A.growlT=1;return}W.turn(A);if(x.klasse==='baer'||x.klasse==='katze')W.pose(A,'stand')},wach:function(){return wach},
  schritt:function(dt,t){if(hund)return;W.step(A,Math.min(dt,.05),t);
   if(wach&&!A.turn&&!A.turnWant&&!A.gedreht){A.gedreht=1;if(x.klasse==='baer')W.pose(A,'rear');if(x.klasse==='rind'){W.head(A,'low');W.act(A,'paw')}naechste=t}
   if(t<naechste)return;naechste=t+2.6+(r%5)*.5;if(x.klasse==='rind')W.expr(A,wach?'snort':['ears','tail'][nr%2],t);else W.express(A,wach?(x.klasse==='katze'?'roar':'snarl'):x.klasse==='baer'?'sniff':'ears',t)},
  male:function(c,px,py,k,t,ohneSchatten){W.draw(c,A,px,py,k,face,{time:t,noShadow:!!ohneSchatten,pool:false})}}}
// Rechteck um die deckenden Punkte einer Zeichnung, in Einheiten um den Fuß; q = Zeichenmaß
function kasten(male,q){var w=520,h=420,c=leinwand(w,h),g=c.getContext('2d',{willReadFrequently:true}),x0=w,x1=-1,y0=h,y1=-1;male(g,w/2,h*.8,q);var d=g.getImageData(0,0,w,h).data;for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(d[(y*w+x)*4+3]>150){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 return x1<0?[-30,-60,30,5]:[(x0-w/2)/q-1,(y0-h*.8)/q-1,(x1+1-w/2)/q+1,(y1+1-h*.8)/q+1]}
// Platzbedarf eines Tiers in Ruhe und wach (beide zusammen), an einem Doppelgänger gemessen
function platzbedarf(x,nr){var f=tierfigur(x,nr),t=0,q=.8,m=function(){return kasten(function(c,px,py,k){f.male(c,px,py,k,t,true)},q)};function lauf(s){for(var i=0;i<s*20;i++){t+=.05;f.schritt(.05,t)}}lauf(.5);var a=m();if(x.skulls>=MERKT){f.merke(t);[1,1.5,2,2.5,3].forEach(function(d){lauf(d);var b=m();a=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]})}return a}

// ── Szene ──
var MASKE={};
function maske(L){var k=L.w+'x'+L.h;if(MASKE[k])return MASKE[k];var c=MASKE[k]=leinwand(L.w,L.h),g=c.getContext('2d'),cx=L.w/2,cy=L.h/2,r=L.r;g.fillStyle='#040302';g.fillRect(0,0,L.w,L.h);g.globalCompositeOperation='destination-out';   // wie hundefang.js binoMask (1.0)
 [-r*.62,r*.62].forEach(function(dx){var q=g.createRadialGradient(cx+dx,cy,r*.9,cx+dx,cy,r);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.beginPath();g.arc(cx+dx,cy,r,0,TAU);g.fill()});
 g.globalCompositeOperation='source-over';g.globalAlpha=.08;g.fillStyle='#bfe0ff';g.beginPath();g.ellipse(cx-r*.9,cy-r*.45,r*.25,r*.1,0,0,TAU);g.fill();g.globalAlpha=1;
 g.strokeStyle='#ffffff22';g.lineWidth=2;g.beginPath();g.moveTo(cx-r*.62-10,cy);g.lineTo(cx-r*.62+10,cy);g.moveTo(cx-r*.62,cy-10);g.lineTo(cx-r*.62,cy+10);g.stroke();return c}
function rabiesFigur(o){var H=root.MG.hundefang;return o.rabies&&(o.rabies.g||o.rabies.appearance&&o.rabies)||H&&H.rabies&&H.rabies()||null}
// Karren und Ochse: wie das Gespann in wegfernrohr.js, dazu der leere Käfig (nicht bei Rindern, die laufen später hinterher)
function gespann(o,mitKaefig){var S=root.STIER,Z=S&&S.Z;if(!Z||!Z.drawCart)return null;var w=o.ochse||{},s=S.BREEDS.some(function(b){return b.id===w.sorte})?w.sorte:'maremmana',D1=S.create(s,(w.seed>>>0)||4711,'ox'),g=Z.gespann([D1],{seed:1}),a=g.acts[0],x0=g.cf-g.slack*.6,C=Z.CART,B=Z.COL;
 return{x0:x0,hinten:x0-C.len-8,male:function(c,x,y,k){var J=Z.ST20C&&Z.jochOpt/* ST20c: Joch zwischen Hals und Kopf (stier-zug.js) */,v=Z.view(x,y,k,.12,.2),bD=Z.depth(v,S.rig(a,0).cx*a.sz,0),I=[{d:-1e4,f:function(){c.fillStyle='rgba(0,0,0,.24)';c.beginPath();var p=Z.P(v,x0-C.len/2,0,0);c.ellipse(p[0],p[1],k*C.len*.56,k*13,0,0,TAU);c.fill()}},{d:bD,f:function(){S.draw(c,a,x,y,k,1,{time:0,dk:v.dk,joch:J?Z.jochOpt(a,v,0):null})}}];
  c.imageSmoothingEnabled=false;I=I.concat(Z.drawCart(c,v,x0,{shaftEnd:Z.shaftEnd(a,0),bullD:bD,rot:0}));if(!J)Z.drawYoke(c,a,v,0,{items:true}).forEach(function(it){it.d=bD+1+it.d*1e-3;I.push(it)});
  if(mitKaefig){var W=C.wid/2-3,T=-C.floor-C.side-30,F=-C.floor-C.side+4,xa=x0-4,xb=x0-C.len+4,n=6,stab=function(X,z,b){I.push({d:Z.depth(v,X,z)+(z>0?.6:-.6),f:function(){Z.line(c,Z.P(v,X,F,z),Z.P(v,X,T,z),b?B.holzM:B.eisenL,Math.max(1,k*(b?4:1.8)))}})};
   [-W,W].forEach(function(z){for(var i=0;i<=n;i++)stab(xa+(xb-xa)*i/n,z,i===0||i===n);I.push({d:(z>0?1:-1)*40,f:function(){Z.line(c,Z.P(v,xa,T,z),Z.P(v,xb,T,z),B.holzL,Math.max(1,k*4))}})});
   [xa,xb].forEach(function(X){I.push({d:39,f:function(){Z.line(c,Z.P(v,X,T,-W),Z.P(v,X,T,W),B.holz,Math.max(1,k*4))}})})}
  Z.paint(I)}}}
function gross(c,txt,x,y,size,alpha){c.save();c.globalAlpha=alpha;c.font='900 '+size+'px "Courier Prime","Courier New",monospace';c.textAlign='center';c.textBaseline='middle';c.lineWidth=Math.max(4,size/7);c.strokeStyle='#120806';c.strokeText(txt,x,y);c.fillStyle='#ff6a4a';c.fillText(txt,x,y);c.restore()}
function szene(o,L,TIERE,t9,ruf){var M=root.MG,P=root.AT3FANGPLATZ,b=o.platz,boden=P.maler(b),hind=P.hindernisse(b),zeichner=P.zeichner(b),ST=P.start(b),MA=mannschaft(o),F=[],t=0,wild=Math.max.apply(null,TIERE.map(function(x){return x.skulls})),big=wild>=MERKT,GR=P.groesse(b),DX=GR.cx-520,DY=GR.cy-398;WB=GR.W;HB=GR.H;      // DX, DY: Trupp, Tiere und Karren stehen wie auf der kleinen Karte, in der Mitte der großen
 MA.forEach(function(e,i){var g=kopie(e.g),p=ST.trupp[i];if(i===0&&MA.length>1)g.enemyGear=Object.assign({armor:{}},g.enemyGear||{},{weapon:null,secondary:null,shield:null}),g.equipment=Object.assign({armor:{}},g.equipment||{},{weapon:null,secondary:null,shield:null});if(M.ensureIdentity)M.ensureIdentity(g);
  F.push({t:'mann',i:i,g:g,zx:p.x,x:p.x,y:p.y,rohr:MA.length>1?i===1:true,k:[-18,-94*(g.height||180)/180,18,6],a:{g:g,x:0,y:0,a:0,state:'idle',phase:i*2.4,energy:100,ammo:0,moveSpeed:0,team:0,bloodMarks:{}}})});
 TIERE.forEach(function(x,i){var p=ST.tiere[i];F.push({t:'tier',i:i,x:p.x,y:p.y,s:x,f:tierfigur(x,i),k:platzbedarf(x,i)})});
 var G=gespann(o,!TIERE.some(function(x){return x.klasse==='rind'})),R=rabiesFigur(o);if(G)F.push({t:'karren',x:262+DX,y:632+DY,k:[G.hinten-8,-100,100,40],G:G,fest:1});if(R)F.push({t:'rabies',x:(G?398:120)+DX,y:648+DY,k:[-32,-106,32,10],g:R});
 F.forEach(function(f){f.alt=-9;f.res=0;f.c=null;f.sicht=false});
 var T=F.filter(function(f){return f.t==='tier'}),ziel0=T.slice().sort(function(a,c){return c.s.skulls-a.s.skulls||a.i-c.i})[0],recht=function(f){return[f.x+f.k[0],f.y+f.k[1],f.x+f.k[2],f.y+f.k[3]]},ZN=4.4*L.r/300,ganz=rahmen(T.map(recht),L,ZN),nahe=rahmen([recht(ziel0)],L,ZN),weit={x:GR.cx,y:720+DY-L.h/(L.w/1040)/2,z:L.w/1040};
 var t1=ZEIT.schleich,t2=t1+ZEIT.such,ENDE=t2+(big?ZEIT.wild:ZEIT.ruhig)+(T.length>1?ZEIT.ganz:0),chef=F.find(function(f){return f.rohr}),cam={x:weit.x,y:weit.y,z:weit.z},ziel=null,phase='',ruck=0,blitz=0,gemerkt=0,pause=0,kosten={},st={bilder:0,ms:0,max:0},WEG=170,sort=F.slice().sort(function(a,c){return a.y-c.y});
 function merke(){if(gemerkt)return;gemerkt=t;T.forEach(function(f){if(f.s.skulls>=MERKT)f.f.merke(t)})}
 function schritt(dt){var da=glattlauf(t/(t1-.9));t+=dt;var u=glattlauf(t/(t1-.9)),v=dt>0&&t<t1?(u-da)*WEG/dt:0;
  F.forEach(function(f){if(f.t==='mann'){var a=f.a,x=a.x,ph=a.phase;f.x=f.zx-(1-u)*WEG;a.state=v>4?'move':'idle';if(v>4){a.x+=v*.6*dt;if(M.updateLocomotion)M.updateLocomotion(a,x,a.y,ph,dt,.6)}else a.moveSpeed=0}else if(f.t==='tier')f.f.schritt(dt,t)});
  if(phase!=='glas'&&t>=t1){phase='glas';ruf('suchen')}if(phase==='glas'&&!szene1.gefunden&&t>=t2){szene1.gefunden=t;ruf('fund');ton(ziel0.s.klasse,0,ziel0.s.D)}
  if(big&&szene1.gefunden&&!gemerkt&&t>=t2+.8){merke();ruck=.7;blitz=1;ruf('gemerkt');ton(ziel0.s.klasse,1,ziel0.s.D)}ruck=Math.max(0,ruck-dt);blitz=Math.max(0,blitz-dt*1.8)}
 function kamera(dt){var c,sofort=0;if(t<t1){var u=glatt((t-(t1-1))/1),q=chef||F[0];c={z:weit.z*Math.pow(1.9,u)};var hw=L.w/2/c.z,hh=L.h/2/c.z;c.x=kl(weit.x+(q.x-weit.x)*u,hw,WB-hw);c.y=kl(weit.y+(q.y-50-weit.y)*u,hh,HB-hh);cam.x=c.x;cam.y=c.y;cam.z=c.z;return}
  if(t<t2){var s=(t-t1)/ZEIT.such,e=glatt((s-.62)/.38);c={x:640+DX+Math.sin(s*7)*150,y:350+DY+Math.sin(s*10)*70,z:ZN*.72};c.x+=(ziel0.x-c.x)*e;c.y+=(nahe.y-c.y)*e;if(t-dt<t1)sofort=1}
  else if(t<ENDE-(T.length>1?ZEIT.ganz:0))c=nahe;else c=ziel?ziel.f?rahmen([recht(ziel.f)],L,ZN):ziel.alles?ganz:{x:ziel.x,y:ziel.y,z:ZN*.9}:ganz;
  c=klemme(c,L);var k=sofort||dt>.3?1:1-Math.exp(-dt*7);cam.x+=(c.x-cam.x)*k;cam.y+=(c.y-cam.y)*k;cam.z*=Math.pow(c.z/cam.z,k);var m=klemme(cam,L);cam.x=m.x;cam.y=m.y}
 // ein Bild je Figur, in Einheiten × Auflösung; Ränder aus dem gemessenen Platzbedarf, mit Luft für Bewegung (Wenden, Tatze, Schwanz)
 function male(f,res){var l=f.t==='mann'?85:f.t==='rabies'?70:f.t==='karren'?-f.k[0]+10:Math.max(-f.k[0],f.k[2])*1.15+14,re=f.t==='karren'?f.k[2]+40:l,o1=f.t==='tier'?-f.k[1]*1.1+16:f.t==='mann'?140:128,u=f.t==='karren'?50:30,w=Math.ceil((l+re)*res),h=Math.ceil((o1+u)*res);
  if(!f.c||f.c.width!==w||f.c.height!==h)f.c=leinwand(w,h);var c=f.c.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);f.ax=l*res;f.ay=o1*res;f.res=res;
  if(f.t==='mann')mann(c,f,f.ax,f.ay,res);else if(f.t==='tier')f.f.male(c,Math.round(f.ax),Math.round(f.ay),res,t);else if(f.t==='karren')f.G.male(c,Math.round(f.ax),Math.round(f.ay),res);
  else if(M.hundefang&&M.hundefang.drawRabies&&!(o.rabies&&(o.rabies.g||o.rabies.appearance)))M.hundefang.drawRabies(c,f.ax,f.ay,res/.6,1,t);else{c.translate(f.ax,f.ay);c.scale(res/.6,res/.6);M.renderLudusActors(c,[{g:f.g,x:0,y:0,a:0,state:'idle',phase:0,energy:100,ammo:0,moveSpeed:0,team:0,bloodMarks:{}}])}}
 function mann(c,f,x,y,res){c.save();c.translate(x,y);c.scale(res/.6,res/.6);M.renderLudusActors(c,[Object.assign({},f.a,{x:0,y:0})]);c.restore();if(!f.rohr||t<t1-1.5)return;var lift=glatt((t-t1+1.5)/.6),hy=y-((f.g.height||180)/180*73+2*lift)*res,e=function(dx,dy,w,h,q){c.fillStyle=q;c.fillRect(Math.round(x+dx*res),Math.round(hy+dy*res),Math.ceil(w*res),Math.ceil(h*res))};      // Fernrohr am Auge wie in 1.0
  c.globalAlpha=lift;e(5,-1,23,6,'#2a1a0c');e(24,-2.5,6,9,'#2a1a0c');e(6,0,11,4,'#d8a94a');e(6,2.6,11,1.4,'#96702a');e(17,-.4,7,4.8,'#b8862f');e(17,2.8,7,1.6,'#7a581e');e(25,-1.5,4,7,'#e6bf66');e(25,3,4,2.5,'#96702a');e(28,-.8,1,5.4,'#bfe0ff');c.globalAlpha=1}
 function sichtbar(f){var a=phase==='glas'?L.r*1.62:L.w/2,h=phase==='glas'?L.r:L.h/2;a/=cam.z;h/=cam.z;return f.x+f.k[2]>cam.x-a&&f.x+f.k[0]<cam.x+a&&f.y+f.k[3]>cam.y-h&&f.y+f.k[1]<cam.y+h}
 function soll(f){var z=cam.z;if(f.t==='karren')return 1.5;return Math.min(f.t==='tier'&&f.k[2]-f.k[0]>190?2:3,Math.max(1,Math.ceil(z*2-.2)/2))}
 function bild(c,dt){var t0=performance.now();schritt(dt);kamera(dt);if(!boden.fertig)boden.schritt(3);var j=performance.now()/1000,geht=t<t1;
  var Q=F.filter(function(f){f.sicht=sichtbar(f);return f.sicht&&(f.res!==soll(f)||!f.fest&&j-f.alt>(f.t==='tier'?.045:f.t==='mann'&&geht?.05:.16))});Q.sort(function(a,e){return(a.c?1:0)-(e.c?1:0)||a.alt-e.alt});
  var t3=performance.now();if(pause&&dt<=.3){pause--;Q=[]}      // war das letzte Häppchen teuer, setzt das nächste Bild aus
  for(var i=0;i<Q.length;i++){var f=Q[i],u=performance.now();if(dt<=.3&&i&&u-t3+(kosten[f.t]||2)>BUDGET)break;male(f,soll(f));var e=performance.now();kosten[f.t]=(kosten[f.t]||e-u)*.7+(e-u)*.3;f.alt=e/1000}
  if(performance.now()-t3>BUDGET*1.5)pause=1;
  var wx=Math.sin(t*1.3)*2.5,wy=Math.sin(t*1.9)*2;if(phase!=='glas')wx=wy=0;if(ruck>0){wx+=Math.sin(t*61)*ruck*22;wy+=Math.sin(t*47)*ruck*18}
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#040302';c.fillRect(0,0,L.w,L.h);c.save();c.translate(L.w/2,L.h/2);c.scale(cam.z,cam.z);c.translate(-cam.x+wx/cam.z,-cam.y+wy/cam.z);c.imageSmoothingEnabled=false;P.grund(c,boden,b);
  // von hinten nach vorn; Bäume und Felsen vor einer Figur liegen halb durchsichtig darüber (wie im Kampf)
  sort.forEach(function(f){if(!f.sicht||!f.c)return;var q=1/f.res;c.imageSmoothingEnabled=q*cam.z<1||f.t==='mann';c.drawImage(f.c,f.x-f.ax*q,f.y-f.ay*q,f.c.width*q,f.c.height*q)});c.imageSmoothingEnabled=false;
  if(boden.fertig){var PU=[];F.forEach(function(f){if(!f.sicht)return;if(f.t!=='tier'){PU.push({x:f.x,y:f.y});return}for(var x=f.k[0]+20;x<f.k[2];x+=24)PU.push({x:f.x+x,y:f.y})});hind.forEach(function(h){zeichner(c,h,PU)});if(boden.davor)boden.davor(PU).forEach(function(h){h.male(c)})}if(boden.vorn)boden.vorn(c);c.restore();
  if(phase==='glas')c.drawImage(maske(L),0,0);var zu=phase==='glas'?1-(t-t1)/.3:(t-t1+.12)/.12;if(zu>0){c.globalAlpha=Math.min(1,zu);c.fillStyle='#040302';c.fillRect(0,0,L.w,L.h);c.globalAlpha=1}
  if(blitz>0){c.globalAlpha=Math.min(.5,blitz*.5);c.fillStyle='#7a0a04';c.fillRect(0,0,L.w,L.h);c.globalAlpha=1}
  if(gemerkt&&t-gemerkt<2.3&&!szene1.uebersprungen){var g=t-gemerkt;gross(c,t9(wild>=5?'gemerkt.kurz.5':'gemerkt.kurz'),L.w/2,L.h*.84,Math.round((90-28*glatt(g*2))*L.r/300),kl((2.3-g)*1.5,0,1))}
  var ms=performance.now()-t0;if(dt<=.3){st.bilder++;st.ms+=ms;if(ms>st.max)st.max=ms;(st.alle=st.alle||[]).push(ms);if(st.alle.length>900)st.alle.shift()}return t}
 // Überspringen: Boden fertig malen, Tiere in ihre Endhaltung, dann steht alles still
 function vor(){boden.schritt(boden.zeichne?3:1e9);if(t>=ENDE)return;szene1.uebersprungen=true;szene1.gefunden=szene1.gefunden||t2;phase='glas';if(t<t2)t=t2;if(big)merke();while(t<ENDE+(big?3:0)){t+=.05;T.forEach(function(f){f.f.schritt(.05,t)})}F.forEach(function(f){if(f.t==='mann'){f.x=f.zx;f.a.state='idle';f.a.moveSpeed=0}});ruck=blitz=0}
 var szene1={bild:bild,vor:vor,ENDE:ENDE,st:st,cam:cam,F:F,T:T,boden:boden,ganz:ganz,big:big,recht:recht,L:L,zeit:function(){return t},phase:function(){return phase||'schleich'},gemerkt:function(){return!!gemerkt},ziel:function(z){ziel=z},nah:function(){return t>ENDE&&(Math.abs(cam.z/ganz.z-1)>.08||Math.hypot(cam.x-ganz.x,cam.y-ganz.y)>40)},ZN:ZN,
  zuWelt:function(px,py){return{x:cam.x+(px-L.w/2)/cam.z,y:cam.y+(py-L.h/2)/cam.z}},
  portrait:function(f,w,h){var c=leinwand(w,h),g=c.getContext('2d');if(f.t==='mann'){mann(g,{g:f.g,a:Object.assign({},f.a,{a:0,state:'idle',moveSpeed:0,phase:0})},w/2,h*.88,h/128);return c}
   var x=f.s,z=tierfigur(x,f.i),tt=0;for(var i=0;i<(x.skulls>=MERKT?230:10);i++){tt+=.05;if(i===10)z.merke(tt);z.schritt(.05,tt)}var m=kasten(function(c1,px,py,k){z.male(c1,px,py,k,tt,true)},.8),s=Math.min((w-12)/(m[2]-m[0]),(h-12)/(m[3]-m[1]),4);z.male(g,Math.round(w/2-(m[0]+m[2])/2*s),Math.round(h-7-m[3]*s),s,tt);return c}};
 return szene1}
function glattlauf(x){x=kl(x,0,1);return x<.8?x*1.111:1-(1-x)*(1-x)*2.78}      // gleichmäßig schleichen, am Ende auslaufen

// ── Fenster ──
var CSS='#frF{position:fixed;inset:0;z-index:9700;display:flex;flex-direction:column;background:#120c09;color:#e8d9b5;font:15px/1.35 "Courier Prime","Courier New",monospace;overflow:hidden}#frF *{box-sizing:border-box}#frF:focus{outline:0}'+
 '#frF .glas{position:relative;flex:0 0 auto;background:#040302;touch-action:none;cursor:pointer;overflow:hidden}#frF canvas.b{display:block;width:100%;height:auto;image-rendering:auto}#frF .ruf{padding:10px 14px;text-align:center;min-height:66px;font-size:16px;color:#f2e2bd}#frF .ruf small{display:block;color:#b59f76;font-size:13px;margin-top:2px}#frF:not(.film) .ruf{display:none}'+
 '#frF .alle{position:absolute;right:8px;bottom:6px;font-size:13px;min-height:44px;padding:6px 10px}#frF.film .glas{margin:auto 0 0}#frF.film .ruf{margin:0 0 auto}'+
 '#frF .tafel{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;border-top:3px solid #6b5537;background:#1d140e}#frF .tafel[hidden]{display:none}#frF .roll{flex:1 1 auto;min-height:0;overflow:auto;padding:10px 12px;overscroll-behavior:contain}'+
 '#frF .buch{position:relative;background:#dcc596;color:#2c1c10;border:3px solid #5a3c20;box-shadow:inset 0 0 0 2px #c4a870,inset 0 0 34px #a07c4488,0 3px 0 #0008;padding:12px 14px 14px}#frF .buch:after{content:"";position:absolute;right:-3px;bottom:-3px;width:22px;height:15px;background:#1d140e;clip-path:polygon(100% 0,78% 22%,70% 55%,38% 62%,20% 88%,0 100%,100% 100%)}'+
 '#frF .kopf{text-align:center;border-bottom:2px solid #8a6a3c;margin:0 0 8px;padding-bottom:5px}#frF .kopf b{display:block;letter-spacing:.14em;font-size:15px}#frF .kopf small{font-size:12px;color:#694a28}'+
 '#frF .idx{list-style:none;margin:0;padding:0;position:relative}#frF .idx li{display:flex;justify-content:space-between;gap:8px;padding:2px 6px 2px 34px;min-height:25px;font-size:14px}#frF .idx li i{color:#8d1c13;font-style:normal;letter-spacing:.04em;white-space:nowrap}#frF .idx li.hit{background:#c9a55e;font-weight:bold}#frF .finger{position:absolute;left:0;top:0;width:32px;height:18px;transition:transform .5s cubic-bezier(.3,.8,.4,1)}'+
 '#frF .blatt h2{margin:0;font-size:21px;line-height:1.15;color:#3a1a0c}#frF .sk{color:#8d1c13;letter-spacing:.08em;font-size:17px}#frF .sk i{color:#b59a68;font-style:normal}#frF .sk small{color:#694a28;letter-spacing:0;font-size:13px;margin-left:6px}#frF .bild{display:block;width:100%;height:auto;margin:6px 0;background:#cbb07a;border:2px solid #8a6a3c}#frF .blatt p{margin:6px 0}'+
 '#frF .blatt dl{display:grid;grid-template-columns:auto 1fr;gap:1px 12px;margin:6px 0}#frF .blatt dt{color:#694a28}#frF .blatt dd{margin:0;font-weight:bold}#frF .bars{display:grid;grid-template-columns:auto 1fr 28px;gap:4px 8px;align-items:center;font-size:13px;margin:8px 0}#frF .bars i{display:block;height:9px;background:#b59a68;border:1px solid #6b4a24}#frF .bars i u{display:block;height:100%;background:#7a2418}#frF .bars b{text-align:right}'+
 '#frF .tiere{display:flex;gap:6px;margin:6px 0}#frF .tiere button{flex:1;min-width:0;min-height:48px;padding:3px;font-size:13px;background:#cbb07a;color:#2c1c10;border-color:#8a6a3c}#frF .tiere button[aria-pressed=true]{background:#7a2418;color:#ffe9c8;border-color:#3a1a0c}'+
 '#frF .rede{display:flex;gap:10px;align-items:flex-start;margin:10px 0 0}#frF .rede canvas{flex:0 0 auto;width:80px;height:52px;background:#2a1d14;border:2px solid #6b5537}#frF .rede small{display:block;font-size:12px;letter-spacing:.05em}#frF .rand{border-top:1px dashed #8a6a3c;padding-top:9px}#frF .rand small{color:#694a28}#frF .rand span{font-style:italic}'+
 '#frF .meint{flex:0 0 auto;margin:0;padding:8px 12px;border-top:2px solid #3a2817;background:#17100b}#frF .meint span{font-size:14px}#frF .meint small{color:#b59f76}#frF .meint b{display:block;color:#dfb66d;font-size:17px}#frF .meint[data-u="0"] b,#frF .meint[data-u="1"] b{color:#ee7a5c}#frF .meint[data-u="4"] b,#frF .meint[data-u="3"] b{color:#a9c66d}#frF h3{margin:10px 2px 0;font-size:13px;color:#b59f76;font-weight:normal}#frF .fehler{margin:0 2px 10px;color:#cbb78f}'+
 '#frF .reihe{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:5px;padding:4px 0 2px}#frF .reihe button{min-width:0;min-height:0;padding:2px;font-size:12px;line-height:1.2;font-weight:normal;background:#2a1d14;color:#e8d9b5}#frF .reihe canvas{display:block;width:100%;max-width:64px;height:auto;margin:auto}#frF .reihe span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#frF .reihe em{color:#e0a040;font-style:normal}'+
 '#frF button{font:bold 16px "Courier Prime","Courier New",monospace;min-height:46px;border:2px solid #6b5537;background:#2a1d14;color:#f2e2bd;cursor:pointer}#frF button:focus-visible{outline:2px solid #f2e2bd;outline-offset:2px}#frF .wahl{flex:0 0 auto;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:9px 12px max(10px,env(safe-area-inset-bottom));background:#17100b}#frF .wahl button{min-height:48px;line-height:1.15;padding:4px 6px;font-size:15px}#frF .wahl .a{grid-column:1/3;background:#7a2418;border-color:#c25a3c;color:#ffe9c8;font-size:18px}'+
 '#frF.quer{flex-direction:row}#frF.quer .glas{flex:1 1 56%;min-width:0;display:flex;align-items:center;margin:0}#frF.quer .tafel{flex:0 0 44%;min-width:300px;max-width:640px;border-top:0;border-left:3px solid #6b5537}#frF.quer.film{flex-direction:column}#frF.quer.film .glas{flex:1 1 0;min-height:0;justify-content:center}#frF.quer.film canvas.b{width:100%;height:100%;object-fit:contain}#frF.quer.film .ruf{flex:0 0 auto;margin:0;min-height:56px;padding:6px 14px}'+
 '@media(max-height:480px){#frF .wahl{padding:6px 8px max(6px,env(safe-area-inset-bottom));gap:6px;grid-template-columns:1fr 1.5fr 1fr}#frF .wahl button,#frF .wahl .a{grid-column:auto;min-height:46px;font-size:13px}#frF .roll{padding:6px 8px}#frF .meint{padding:4px 10px}#frF .meint canvas,#frF .meint span{display:none}#frF .meint small,#frF .meint b{display:inline;margin-right:8px;font-size:13px}}@media(prefers-reduced-motion:reduce){#frF .finger{transition:none}}';
// Zeigefinger aus dem Hundebuch von 1.0
var FINGER='<svg class="finger" viewBox="0 0 22 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#2a1a10" d="M0 4h11v-1h3v1h5v1h2v4h-1v1h-9v-1h-2v-1h-8z"/><path fill="#e6b88a" d="M1 5h10v-1h2v1h5v1h2v2h-1v1h-7v-1h-2v-1h-9z"/><path fill="#c48a5e" d="M12 8h7v1h-7zM1 6h9v1h-9z"/><path fill="#8d1c13" d="M15 3h3v1h-3z"/></svg>';
// Seite im Verzeichnis: höchstens 9 Arten derselben Klasse, die gesuchte darin, nach Gefahr
function verzeichnis(x,ARTEN){var S=((root.AT3FANGART||{})[x.klasse]||{}).sorten||{},L=Object.keys(S).filter(function(k){return ARTEN[k]}).map(function(k){return ARTEN[k]}).sort(function(a,b){return b.gefahr-a.gefahr||(a.name<b.name?-1:1)}),i=L.findIndex(function(a){return a.id===x.kennung});
 if(i<0)return[];var ab=kl(i-5,0,Math.max(0,L.length-9));return L.slice(ab,ab+9)}
function gesicht(cv,g,mood){var M=root.MG;if(!M||!M.faceShot||!g)return false;try{M.faceShot.paint(cv.getContext('2d'),cv.width,cv.height,{g:g,team:0,mood:mood,yaw:.4,zoom:1.08},2);return true}catch(e){console.warn('TF4a Gesicht',e);return false}}
var offen=null;
function zeige(o){if(offen)offen.schluss(null);
 return new Promise(function(ja){var h=D.createElement('div'),fertig=false,sz=null,t=texter(null),L=null,raf=0,letzt=0,frage=false,arbeit=[],uhren=[],vorher=D.activeElement,ARTEN={},TIERE=[],MA=mannschaft(o),chef=anfuehrer(MA),saat=hash((o.platz&&o.platz.seed)+'/'+(o.tiere||[]).map(function(x){return x.seed||x.id}).join());
  h.id='frF';h.className='film';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.tabIndex=-1;
  if(!D.getElementById('frFStil')){var s=D.createElement('style');s.id='frFStil';s.textContent=CSS;D.head.appendChild(s)}
  h.innerHTML='<div class="glas"><canvas class="b"></canvas><button type="button" class="alle" hidden></button></div><div class="ruf" aria-live="polite"></div><div class="tafel" hidden></div>';(o.hof||D.body).appendChild(h);h.focus({preventScroll:true});
  var glas=h.querySelector('.glas'),rufe=h.querySelector('.ruf'),tafel=h.querySelector('.tafel'),alle=h.querySelector('.alle'),cv=h.querySelector('canvas');
  function schluss(w){if(fertig)return;fertig=true;cancelAnimationFrame(raf);uhren.forEach(clearTimeout);root.removeEventListener('resize',format);D.removeEventListener('keydown',taste,true);h.remove();offen=null;if(F.szene===sz)F.szene=null;try{vorher&&vorher.focus&&vorher.focus({preventScroll:true})}catch(e){}ja(w)}
  offen={schluss:schluss};
  function quer(){return root.innerWidth>root.innerHeight*1.05}
  function format(){h.classList.toggle('quer',quer())}
  function taste(e){if(e.key==='Escape'||!frage&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();if(!frage&&sz)sz.vor()}else if(e.key==='Tab'){var B=Array.prototype.filter.call(h.querySelectorAll('button'),function(b){return b.offsetParent}),i=B.indexOf(D.activeElement);if(!B.length)e.preventDefault();else if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===B.length-1){e.preventDefault();B[e.shiftKey?B.length-1:0].focus()}}}
  D.addEventListener('keydown',taste,true);root.addEventListener('resize',format);format();
  function el(n,k,x){var e=D.createElement(n);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
  function knopf(k,x,f){var b=el('button',k,x);b.type='button';b.onclick=f;return b}
  function ruf(was){var x=sz?sz.T.map(function(f){return f.s}).sort(function(a,b){return b.skulls-a.skulls})[0]:TIERE[0],W={name:vorname(chef&&chef.g),bait:vorname(MA[0]&&MA[0].g),n:was==='schleichen'?MA.length-2:TIERE.length,tier:x.name},A=[];
   if(was==='schleichen')A=[t('schleichen.'+(MA.length<2?'allein':MA.length===2?'zwei':'viele'),W),t('karren.'+saat%3)];if(was==='suchen')A=[t('suchen.'+saat%3)];if(was==='fund')A=[t(TIERE.length>1?'fund.viele':'fund.eins',W),sz.big?'':t('fund.ruhig.'+saat%3)];if(was==='gemerkt')A=[t('gemerkt.'+saat%3,W)];
   rufe.textContent=A.filter(Boolean).join(' ');rufe.appendChild(el('small','',t('tippen')))}
  function schaedelZeile(n){var e=el('div','sk');e.innerHTML='☠'.repeat(n)+'<i>'+'☠'.repeat(5-n)+'</i>';e.setAttribute('role','img');e.setAttribute('aria-label',t('skulls',{n:n}));e.appendChild(el('small','',t('gefahr',{n:n})));return e}
  // Eintrag eines Tiers: Bild und Werte aus genau den Daten, die im Glas stehen
  function eintrag(x){var B=el('div','blatt');B.dataset.kennung=x.kennung;B.appendChild(el('h2','',x.name));B.appendChild(schaedelZeile(x.skulls));
   if(sz){var pl=leinwand(480,260);pl.className='bild';B.appendChild(pl);var f=sz.T.find(function(f){return f.s===x});arbeit.unshift(function(){var c=sz.portrait(f,480,260);c.className='bild';c.setAttribute('role','img');c.setAttribute('aria-label',x.name);pl.replaceWith(c);c.onclick=function(){sz.ziel({f:f})}})}
   var dl=el('dl'),z=function(k,w){dl.appendChild(el('dt','',t('zeile.'+k)));var d=el('dd','',w);d.dataset.z=k;dl.appendChild(d)},A=(root.AT3FANGART||{})[x.klasse];
   if(x.D&&x.D.weight)z('gewicht',t('gewicht',{kg:Math.round(x.D.weight)}));if(x.D&&x.D.height)z('hoehe',t('hoehe',{cm:Math.round(x.D.height)}));if(x.alter)z('alter',t(x.alter===1?'alter1':'alter',{n:x.alter}));z('zustand',t(x.hp>=92?'zustand.gut':x.hp>=55?'zustand.wund':'zustand.schwer',{n:Math.round(x.hp)}));
   if(A)z('fang',t('fang',{netz:Math.round(A.fang.netz*100),ohne:Math.round(A.fang.ohne*100)}));B.appendChild(dl);if(x.info)B.appendChild(el('p','',x.info));
   var W=werte(x);if(W.length){var b=el('div','bars');W.forEach(function(w){b.appendChild(el('span','',t('wert.'+w[0])));var i=el('i'),u=el('u');u.style.width=kl(w[1],0,100)+'%';i.appendChild(u);b.appendChild(i);var n=el('b','',Math.round(w[1]));n.dataset.w=w[0];b.appendChild(n)});B.appendChild(b)}
   var r=el('div','rede rand'),g=root.MG&&root.MG.hundefang?rabiesFigur(o):o.rabies&&(o.rabies.g||o.rabies.appearance&&o.rabies);if(g&&root.MG.faceShot){var c=leinwand(160,104);r.appendChild(c);arbeit.push(function(){gesicht(c,g,'grin')})}var q=el('div');q.appendChild(el('small','',t('notiz.von')));q.appendChild(el('span','','“'+t.notiz(x)+'”'));r.appendChild(q);B.appendChild(r);return B}
  function frageZeigen(){if(frage||fertig)return;frage=true;h.classList.remove('film');rufe.textContent='';tafel.hidden=false;h.setAttribute('aria-label',t('buch.titel'));
   var r=el('div','roll'),buch=el('div','buch'),kopf=el('div','kopf'),seite=el('div','seite'),meint=null,haupt=TIERE.slice().sort(function(a,b){return b.skulls-a.skulls})[0];if(!sz)r.appendChild(el('p','fehler',t('fehler')));
   kopf.appendChild(el('b','',t('buch.titel')));kopf.appendChild(el('small','',t('buch.unter')));buch.appendChild(kopf);buch.appendChild(seite);r.appendChild(buch);
   function auf(x){seite.textContent='';if(TIERE.length>1){var R=el('div','tiere');TIERE.forEach(function(y){var b=knopf('',(y.name.length<13||TIERE.length<3?y.name+' ':'')+'☠'.repeat(y.skulls),function(){auf(y);if(sz)sz.ziel({f:sz.T.find(function(f){return f.s===y})})});b.setAttribute('aria-pressed',String(y===x));b.setAttribute('aria-label',y.name+', '+t('gefahr',{n:y.skulls}));R.appendChild(b)});seite.appendChild(R)}seite.appendChild(eintrag(x))}
   // Der Finger wandert im Verzeichnis zur richtigen Zeile, dann schlägt sich die Seite auf. Antippen blättert sofort weiter
   var I=haupt&&verzeichnis(haupt,ARTEN)||[],still=root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches;
   if(I.length>1&&!still&&sz){var ul=el('ul','idx');I.forEach(function(a){var li=el('li','',a.name),k=el('i','','☠'.repeat(kl((a.gefahr|0)+(haupt.klasse==='rind'?RIND:0),1,5)));li.appendChild(k);li.dataset.k=a.id;ul.appendChild(li)});ul.insertAdjacentHTML('beforeend',FINGER);seite.appendChild(el('p','',t('buch.blaettern',{name:vorname(chef&&chef.g)})));seite.appendChild(ul);
    var hit=Array.prototype.find.call(ul.children,function(e){return e.dataset&&e.dataset.k===haupt.kennung}),fg=ul.querySelector('.finger'),stelle=function(e){fg.style.transform='translate(0,'+(e.offsetTop+e.offsetHeight/2-9)+'px)'},weiter=function(){if(seite.contains(ul))auf(haupt)};stelle(ul.children[0]);
    uhren.push(setTimeout(function(){stelle(hit)},350),setTimeout(function(){hit.classList.add('hit')},950),setTimeout(weiter,1500));buch.onclick=function(){buch.onclick=null;weiter()}}
   else if(haupt)auf(haupt);
   if(chef){var U=null;try{U=urteil(Object.assign({},o,{tiere:TIERE}),root.MG.power)}catch(e){console.warn('TF4a Urteil',e)}
    if(U){var m=el('div','rede meint');m.dataset.u=U.stufe;if(root.MG.faceShot){var c=leinwand(160,104);m.appendChild(c);arbeit.push(function(){gesicht(c,chef.g,['fear','fear','confident','confident','grin'][U.stufe])})}var q=el('div');q.appendChild(el('small','',t('urteil.von',{name:vorname(chef.g).toUpperCase()})));q.appendChild(el('b','',t('urteil.'+U.stufe)));q.appendChild(el('span','','“'+t('urteil.'+U.stufe+'.'+(saat>>>4)%3)+'”'));m.appendChild(q);meint=m}}
   if(MA.length){r.appendChild(el('h3','',t('wir',{n:MA.length})));var R=el('div','reihe');MA.forEach(function(e,i){var b=knopf('',null,function(){if(sz)sz.ziel({f:sz.F.find(function(f){return f.t==='mann'&&f.i===i})})});if(sz){var pl=leinwand(128,160);b.appendChild(pl);arbeit.push(function(){var c=sz.portrait(sz.F.find(function(f){return f.t==='mann'&&f.i===i}),128,160);pl.replaceWith(c)})}b.appendChild(el('span','',vorname(e.g)));if(i===0&&MA.length>1){var k=el('span');k.appendChild(el('em','',t('lock')));b.appendChild(k)}R.appendChild(b)});r.appendChild(R)}
   tafel.appendChild(r);if(meint)tafel.appendChild(meint);var W=el('div','wahl');WAHL.forEach(function(w,i){var b=knopf(i?'':'a',t('knopf.'+w),function(){schluss(w)});b.dataset.wahl=w;W.appendChild(b)});tafel.appendChild(W);h.focus({preventScroll:true})}
  // Bedienung des Glases: in der Szene antippen = überspringen, danach antippen = nah oder alles, wischen = schwenken
  var zug=null;function ort(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*L.w,(e.clientY-r.top)/r.height*L.h]}
  h.onclick=function(e){if(!frage&&sz&&!glas.contains(e.target))sz.vor()};
  glas.onpointerdown=function(e){if(e.target===alle||!sz)return;zug={p:ort(e),c:{x:sz.cam.x,y:sz.cam.y},weit:false};try{glas.setPointerCapture(e.pointerId)}catch(x){}};
  glas.onpointermove=function(e){if(!zug||!frage)return;var p=ort(e),dx=p[0]-zug.p[0],dy=p[1]-zug.p[1];if(!zug.weit&&Math.hypot(dx,dy)<14)return;zug.weit=true;var q=sz.ZN*.9;sz.ziel({x:kl(zug.c.x-dx/q,0,WB),y:kl(zug.c.y-dy/q,0,HB)})};
  glas.onpointercancel=function(){zug=null};
  glas.onpointerup=function(e){var z=zug;zug=null;if(!z||z.weit)return;if(!frage){sz.vor();return}sz.ziel(sz.nah()?{alles:1}:sz.zuWelt(z.p[0],z.p[1]))};
  alle.onclick=function(){sz.ziel({alles:1})};
  function ohneBild(e){if(e)console.warn('TF4a',e);sz=null;F.szene=null;arbeit=[];cancelAnimationFrame(raf);glas.style.display='none';if(!fertig&&!frage){if(!TIERE.length)try{TIERE=steckbrief(o,ARTEN,true)}catch(x){}frageZeigen()}}
  Promise.all([json('sprache/fernrohr-en.json'),json('daten/tiere.json'),json('daten/tierkatalog.json')]).then(function(A){t=texter(A[0]);[A[1],A[2]].forEach(function(j){j&&j.arten&&j.arten.forEach(function(a){ARTEN[a.id]=a})});alle.textContent=t('alle');h.setAttribute('aria-label',t('zugang'));if(AUS)return null;return lade(o)}).then(function(){if(fertig)return;if(AUS)return ohneBild();
   TIERE=steckbrief(o,ARTEN);if(!TIERE.length)throw new Error('TF4a: kein Tier');L=linse(!quer());cv.width=L.w;cv.height=L.h;sz=szene(o,L,TIERE,t,ruf);F.szene=sz;ruf('schleichen');var c=cv.getContext('2d',{alpha:false});if(root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches)sz.vor();
   (function takt(j){if(fertig)return;try{var dt=letzt&&j?Math.min(.05,Math.max(0,(j-letzt)/1000)):0;letzt=j||0;if(sz.zeit()>=sz.ENDE&&!frage)dt=.4;sz.bild(c,dt);if(sz.zeit()>=sz.ENDE)frageZeigen();if(arbeit.length)arbeit.shift()();alle.hidden=!frage||!sz.nah()}catch(e){return ohneBild(e)}raf=requestAnimationFrame(takt)})()}).catch(ohneBild)})}
var F={AUS:AUS,WAHL:WAHL,MERKT:MERKT,BEDARF:BEDARF,STADTHUND:STADTHUND,ZEIT:ZEIT,kraft:kraft,chance:chance,bedarf:bedarf,urteil:urteil,mannschaft:mannschaft,klasseVon:klasseVon,linse:linse,inLinse:inLinse,rahmen:rahmen,texter:texter,geladen:geladen,daten:daten,steckbrief:steckbrief,zeige:zeige,schliessen:function(){if(offen)offen.schluss(null)},szene:null};
if(typeof module!=='undefined'&&module.exports)module.exports=F;else root.AT3FERNROHR=F;
})(typeof self!=='undefined'?self:globalThis);
