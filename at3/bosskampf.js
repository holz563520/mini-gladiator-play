// WAS DIE DATEI TUT: Die Kampfformen der Boss-Geschichte für Menschen (AT3 Schritt BO4a, BOSSE_FAHRPLAN.md; self.AT3BOSSKAMPF): Duell, Gruppe, zwei Wellen, Faustkampf in der Gruppe, eigener Mann auf der Gegenseite,
// Gefesselte, Karawane auf der Straße, Überfall auf einen Betrieb, dazu rasend, giftig, angebissen und der Schutz der Unantastbaren über g.lebt3. Tiere und Wetten kommen mit BO4b, das Turnier hat arenaturnier.js.
// Auf der Spielseite (lädt fehlende Dateien selbst):
//   vonQuest(K, {kader:[{pid,g,her,geb}], per(pid) → {g,her,geb}, platz, welt}) → Promise<Auftrag> aus daten(z).kampf (bossquest.js), erst NACH dem Befehl bqKampf bauen, dort entsteht die Liste der Geschützten neu
//   auftrag({id, seed, form, kader, per, platz, worte}) → dasselbe mit eigener Form · platz(ort, {seed, uhr, bytes}) → Beschreibung des Schauplatzes aus bossquest.ort() · pruefe(form, kader) → '' oder Grund
//   oeffne(auftrag, {v, pause, weiter}) → ansehen · nur(auftrag, v) → „nur Ergebnis“ · befehl(auftrag, erg, {q, k, tag}) → Daten für kern.befehl('bqErgebnis', …)
// Kampfform (Schnittstelle im Fahrplan): {wir:{min,max,muss,ohne}, sie:[{boss:id}|{bande:n,…}|{eigen:pid}], art:'duell'|'gruppe'|'wellen'|'faust', welle:[…], schutz:[pid], schonen:[pid], zustand:{rasend,gift,angebissen,gefesselt:[pid]}}
//   sie: {boss:id, basis} mit freiwillig eigenem Grundwert (daten/bossquest.json, sonst der seiner Stufe) · bande:n mit freiwillig {stufe 0–5 (Kampfkraft wie Berüchtigte mit so vielen Totenköpfen), namen:[…], waffen:[def], schild:0|1, schwer:0|1, figuren:[je Mann null oder {g:{height, weight, sex …}, mal:{Wert: Faktor}, koerper: Faktor, waffe:'Name'}] (BO12)}. Dazu {gast:{name,g}} für fertige Kämpfer (z. B. aus betriebe.gegner). · welle = Kopfzahl je Welle in der Reihenfolge von sie, z. B. [3,2]
//   zustand.rasend, .gift, .angebissen: 1 = der Boss (gift:'alle' = alle Gegner), sonst Kennung aus sie wie 'boss:wirtin' · gefesselt = eigene Leute, zusätzlich zum Trupp, mitten unter den Gegnern · karawane:{wagen, ochsen:[{sorte,name}]} = Kampf auf der Straße
//   art faust: Alle kämpfen mit leeren Händen und ohne Rüstung, niemand stirbt daran. Kommt danach eine Welle mit Boss, hebt jeder seine Waffe wieder auf; ab da gelten die gewöhnlichen Regeln (nur Rüstung zieht keiner mehr an).
// Regeln: eine Schlacht, kein Neubeginn zwischen den Wellen: Wunden, Puste und Tote bleiben. Kein Urteil der Menge, wer liegt, lebt. schutz und schonen setzen g.lebt3 nur auf der Kopie im Kampf und nehmen es im Ergebnis IMMER wieder weg;
//   wer es schon vorher trug (Bosse, BG1), behält es. Ansehen und „nur Ergebnis“ gehen gleich aus (dieselbe Rechnung und Mitschrift wie RZ5).
// Aufbau: Der Kampf ist ein Auftrag von raubkampf.js (Kampfkern KK.raub, Kampffenster Modus „raub“) mit dem Feld boss; dort ruft je eine Zeile vor(), start(), schritt() und nach() hier auf. Auf Geländekarten führt wegkampf.js die Leute
//   zustand.mitten:[pid] (BO17, der Lockvogel) = eigene Leute zusätzlich zum Trupp, bewaffnet, beginnen aber mitten zwischen den Gegnern.
//   um Bäume, Wagen und Wasser herum. 1.0 bleibt unverändert, Kämpfe ohne Feld boss laufen durch keine Zeile dieser Datei.
//   mit:[bande …] (BO19) = Fremde auf unserer Seite, gebaut wie bande, zusätzlich zum Trupp. Sie sterben nicht (lebt3 nur im Kampf) und werden nirgends gebucht.
// bande nimmt seit BO13 auch basis (genauer Grundwert statt stufe), seit BO15 figuren:[{sex, age, height, weight, hair, style, cloth, …}] je Nummer (Nellas Schwestern). Z.gift und Z.giftMax sind seit BO15 gemessen (tools/bo15-messen.cjs).
// Kosten: ohne Bosskampf nichts geladen; im Kampf je Rechenschritt ein Blick auf höchstens 20 Kämpfer. Zahlen in Z sind Vorschläge (Regel 11). Notausschalter ?bo4a=0, ?bo=0 (an = false, alles lehnt mit „off“ ab).
(function(G){
'use strict';
var D=G.document,Q=G.location&&G.location.search||'',NODE=typeof module!=='undefined'&&!!module.exports&&!D;
var A={VERSION:1,an:!/[?&]bo(4a)?=0(?![0-9])/.test(Q)};
var Z={haerter:1.15,decke:.75,gift:4,giftMax:14,biss:{lsh:30,rsh:30,lfa:25,rfa:20},bissBlut:88,bissBlutet:1.2,frei:95,block:[150,105],pause:.9};
var SRC=D&&D.currentScript&&D.currentScript.src||'',BASIS=SRC.replace(/[^/]*$/,''),V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'1cd22104',LADT={},DATEN={},TX=null;
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function liste(x){return Array.isArray(x)?x:[]}

// ══════ Spielseite: Auftrag ══════
function hol(f,name){if(NODE&&!G[name])G[name]=require('./'+f);if(G[name])return Promise.resolve();return LADT[f]||(LADT[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=BASIS+f+'?v='+V;s.onload=ja;s.onerror=function(){delete LADT[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function json(f){if(DATEN[f])return Promise.resolve(DATEN[f]);if(NODE)return Promise.resolve(DATEN[f]=require('./'+f));return G.fetch(BASIS+f+'?v='+V).then(function(r){if(!r.ok)throw new Error(f+' fehlt');return r.json()}).then(function(j){return DATEN[f]=j})}
function lade(){return Promise.all([hol('kampfanschluss.js','AT3Kampf'),hol('fangplatz.js','AT3FANGPLATZ'),hol('stadtfigur.js','AT3STADTFIGUR'),hol('beruechtigte.js','AT3BERUECHTIGT'),hol('wegkampf.js','AT3WEGKAMPF'),hol('raubkampf.js','AT3RAUBKAMPF'),
  json('daten/beruechtigte.json'),json('sprache/bosskampf-en.json').then(function(x){TX=x})]).then(function(){return hol('kampfkarte.js','AT3KAMPFKARTE')}).then(function(){return hol('betriebplatz.js','AT3BETRIEBPLATZ')})}
A.lade=lade;
var STADT={gasse:1,markt:1,dorf:1,hof:1,friedhof:1};
// Schauplatz zu einem Ort aus bossquest.ort(): {id, von, x, y, bio}. bytes = Kartenstück um x, y (dann echtes Wasser, Wald, Weg), sonst nur das Biom. Arena, Pit und Amphitheater haben kein Kampffeld ohne Ränge: dort steht der Markt
A.platz=function(ort,o){o=o||{};var F=G.AT3FANGPLATZ,id=String(ort.id).replace(/\d+$/,''),seed=(o.seed==null?hash(id+':'+ort.x+':'+ort.y):o.seed)>>>0,uhr=o.uhr==null?6000:o.uhr,b;
 if(ort.von==='platz')return F.ort('markt',uhr,seed,ort.bio);if(ort.von==='karte'&&STADT[id])return F.ort(id,uhr,seed,ort.bio);
 if(o.bytes)b=o.strasse?F.ueberfall(o.bytes,ort.x,ort.y,uhr):F.lesen(o.bytes,ort.x,ort.y,uhr);
 else{b={biom:F.BIOME.indexOf(ort.bio)>=0?ort.bio:13,wasser:0,strasse:0,wald:ort.bio===5||ort.bio===16?2:1,fels:ort.bio===8?2:1,schnee:ort.bio===9?1:0,zeit:F.zeit(uhr),seed:seed,neben:0,g:F.GROSS};if(o.strasse)b=F.mitWeg(b,{b:2})}
 if(ort.von==='betrieb')b.betrieb=String(ort.id),b.stufe=0,b.fuell=b.fuell||{};return b};
function stueck(id,kind,def,q,n,stoff){var i={id:id+':'+n,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}};if(stoff)i.material=stoff;return i}
// Ein Berüchtigter nach seiner Kennung, gleich gebaut wie auf einem Außenposten (beruechtigte.js kaempfer), Waffenname fest je Welt
function boss(id,welt,basis){var d=DATEN['daten/beruechtigte.json'],e=d.liste.filter(function(x){return x.id===id})[0],K,B;if(!e)throw new Error('bosskampf: unknown boss '+id);K=d.kills[e.stufe-1];
 B={id:e.id,stufe:e.stufe,name:e.name,bande:e.bande,satz:e.satz,def:e.waffe,waffe:e.waffen[hash(welt+':'+id+':w')%e.waffen.length],vor:K[0]+hash(welt+':'+id+':k')%(K[1]-K[0]+1),fq:hash(welt+':'+id+':q')%11/100,figur:kopie(e.figur),T:kopie(d.stufen[e.stufe])};if(basis>0)B.T.basis=+basis;      // BO10: eigener Grundwert in der Geschichte
 if(d.zug[e.waffe])B.lb=d.zug[e.waffe][e.stufe-1];['staerken','koerper','fehlt','ohneHelm','einhand'].forEach(function(f){if(e[f])B[f]=kopie(e[f])});
 var k=G.AT3BERUECHTIGT.kaempfer(B,{id:'bq'},{id:0,name:'?'},G.AT3STADTFIGUR);k.id='boss:'+id;return k}
A.boss=function(id,welt,basis){return lade().then(function(){return boss(id,welt||0,basis)})};
var GELAEUFIG=['club','short','spear','mace'];
function bandit(w,nr,key,seed){var s=w.stufe==null?1:kl(w.stufe,0,5),T=DATEN['daten/beruechtigte.json'].stufen[Math.max(1,s)],h=hash(seed+':'+key),basis=w.basis>0?+w.basis:T.basis-(s?8:16),name=liste(w.namen)[nr]||'Hired Hand '+(nr+1),g=G.AT3STADTFIGUR.gladiator({k:0,nr:h%1000000,alter:22+h%25,stand:2,kultur:1},name),W=liste(w.waffen),def=W.length?W[nr%W.length]:GELAEUFIG[h%4],q=Math.max(0,T.guete-1),k;
 var fi=liste(w.figuren)[nr];if(fi)for(k in fi){if(/^(age|height|weight|muscle|fat|arm|leg|sex)$/.test(k))g[k]=fi[k];else if(k==='appearance')g.appearance=Object.assign({},g.appearance,kopie(fi.appearance))}
 g.id=key;g.role=/^(bow|crossbow)$/.test(def)?'Fernkämpfer':'Soldat';for(k in g.stats)g.stats[k]=kl(Math.round(basis+hash(key+':'+seed+':'+k)%11-5),5,95);for(k in g.body){var b=g.body[k];b.strength=b.agility=b.robust=T.koerper-8}for(k in g.moves)g.moves[k]=Math.max(0,T.zuege-8);
 if(def)g.mastery[def]=T.kunst-8;
 g.enemyGear={weapon:def?stueck(key,'weapon',def,q,'w'):null,secondary:null,shield:w.schild&&!/^(spear|trident|long|greatsword|hammer|bow|crossbow)$/.test(def)?stueck(key,'shield','smallshield',q,'s'):null,armor:{}};if(w.schwer)['chestplate','helm'].forEach(function(n){g.enemyGear.armor[n]=stueck(key,'armor',n,q,n,'leather')});
 var F=liste(w.figuren)[nr];if(F){for(k in F.g||{})g[k]=k==='appearance'?Object.assign(g[k]||{},kopie(F.g[k])):kopie(F.g[k]);for(k in F.mal||{})if(g.stats[k]!=null)g.stats[k]=kl(Math.round(g.stats[k]*F.mal[k]),5,95);if(F.koerper)for(k in g.body)g.body[k].strength=kl(Math.round(g.body[k].strength*F.koerper),5,95);
  if(F.waffe&&g.enemyGear.weapon)g.enemyGear.weapon.story={acquired:0,owners:[],owner:null,fights:0,wins:0,kills:0,stage:0,name:F.waffe,events:[],vor:0}}
 return{id:key,name:name,art:'human',herkunft:{art:'stadt',ortId:0,name:'?'},geburtsort:{ortId:0,name:'?'},g:g}}
function eigener(e){var h=e.her&&e.her.name&&e.her.ortId!=null?e.her:{art:'schule',ortId:0,name:'The Ludus'},b=e.geb&&e.geb.name&&e.geb.ortId!=null?e.geb:{ortId:h.ortId,name:h.name};return{id:String(e.g.id),name:e.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:kopie(e.g)}}
// '' = passt, sonst Grund in einem Wort (englisch, für die Oberfläche): art, animals, few, many, must, not, own, wave, tied
A.pruefe=function(f,kader){var w=f&&f.wir||{},P=liste(kader).map(function(e){return e.pid}),z=f&&f.zustand||{},n=0,eig=[],wel=liste(f&&f.welle);if(f&&f.zustand&&liste(f.zustand.mitten).length)z=Object.assign({},z,{gefesselt:liste(z.gefesselt).concat(z.mitten)});if(!f||['duell','gruppe','wellen','faust'].indexOf(f.art)<0)return'art';
 var gf=liste(z.gefesselt),T=P.filter(function(p){return gf.indexOf(p)<0});
 for(var i=0;i<liste(f.sie).length;i++){var s=f.sie[i];if(s.tier)return'animals';n+=s.bande!=null?s.bande|0:1;if(s.eigen!=null)eig.push(s.eigen)}
 if(!T.length||T.length<(w.min||1))return'few';if(P.length>10||T.length>(w.max||10)||f.art==='duell'&&(T.length>1||n>1))return'many';if(!n||n>10)return n?'many':'few';
 if(liste(w.muss).some(function(p){return P.indexOf(p)<0&&gf.indexOf(p)<0}))return'must';if(liste(w.ohne).some(function(p){return P.indexOf(p)>=0}))return'not';
 if(P.some(function(p,i){return P.indexOf(p)!==i})||eig.some(function(p,i){return P.indexOf(p)>=0||gf.indexOf(p)>=0||eig.indexOf(p)!==i}))return'own';if(P.length+gf.filter(function(p){return P.indexOf(p)<0}).length+liste(f.mit).reduce(function(n,s){return n+(s.bande|0)},0)>10)return'tied';
 if(f.art==='wellen'&&wel.length<2||wel.length&&(wel.some(function(x){return!(x>0)})||wel.reduce(function(a,b){return a+b},0)!==n))return'wave';return''};
A.auftrag=function(o){if(!A.an)return Promise.reject(new Error('off'));var f=o.form,g=A.pruefe(f,o.kader);if(g)return Promise.reject(new Error(g));if(!o.platz)return Promise.reject(new Error('no place'));
 return lade().then(function(){var F=G.AT3FANGPLATZ,B=G.AT3BETRIEBPLATZ,b=o.platz.betrieb?B.mach(o.platz,{typ:o.platz.betrieb,stufe:o.platz.stufe|0,nacht:o.platz.zeit==='nacht'?1:0,waren:[],tiere:null}):F.fest(o.platz);if(o.platz.betrieb&&!b.betrieb)b.betrieb=o.platz.betrieb;
  return(NODE?Promise.resolve():(b.betrieb?B:F).lade(b)).then(function(){return baue(o,f,b)})})};
function baue(o,f,b){var F=G.AT3FANGPLATZ,B=G.AT3BETRIEBPLATZ,P=b.betrieb&&B.gilt(b)?B:F,m=F.groesse(b),id=String(o.id),seed=(o.seed==null?hash(id):o.seed)>>>0||1,z=f.zustand||{},per=o.per||function(){return null},K={},mi=liste(z.mitten),gf=liste(z.gefesselt).concat(mi);
 o.kader.forEach(function(e){K[e.pid]=e});function mann(p){var e=K[p]||per(p);if(!e||!e.g)throw new Error('bosskampf: nobody '+p);return e}
 gf.forEach(function(p){K[p]=mann(p)});var frei=o.kader.filter(function(e){return gf.indexOf(e.pid)<0}),fremde=[].concat.apply([],liste(f.mit).map(function(s,n){return Array.from({length:s.bande|0},function(_,i){return bandit(s,i,'mit'+n+i,seed)})})),blau=frei.map(eigener).concat(fremde,gf.map(mann).map(eigener)),rot=[],nr=0,ersterBoss='',eig=[];
 f.sie.forEach(function(s){if(s.boss){var k=boss(s.boss,o.welt||0,s.basis);if(!ersterBoss)ersterBoss=k.id;rot.push(k)}else if(s.eigen!=null){var e=eigener(mann(s.eigen));eig.push(e.id);rot.push(e)}else if(s.gast)rot.push(Object.assign(kopie(s.gast),{id:String(s.gast.id||'g'+rot.length)}));else for(var i=0;i<s.bande;i++)rot.push(bandit(s,i,'b'+(nr++),seed))});
 var kenn=function(L){return liste(L).map(function(p){var e=K[p]||per(p);return e&&e.g?String(e.g.id):null}).filter(function(x){return x!=null})},wen=function(x){return x===1||x===true?[ersterBoss||rot[0].id]:x==='alle'?rot.map(function(k){return k.id}):liste(x&&!Array.isArray(x)?[x]:x).map(String)},chef=rot.filter(function(k){return k.id===ersterBoss})[0]||rot[0];
 var W=liste(f.welle).length?f.welle:[rot.length],wel=[],i=0;W.forEach(function(n){wel.push(rot.slice(i,i+n).map(function(k){return k.id}));i+=n});
 var worte=Object.assign({},kopie(TX),o.worte||{});delete worte.hinweis;var titel=worte.titel.replace('{boss}',chef.name);
 var S=B.start(b),h=P.hindernisse(b),tr=S.trupp,ge=S.gegner||tr.map(function(p){return{x:2*m.cx-p.x,y:p.y}});
 if(f.art==='duell'){tr=[{x:m.cx-230,y:m.cy}];ge=[{x:m.cx+230,y:m.cy}]}
 var a=G.AT3Kampf.auftrag(id,seed,{blau:blau.map(function(k){return{kaempfer:k,reihe:'front'}}),rot:rot.map(function(k){return{kaempfer:k,reihe:k.g.role==='Fernkämpfer'?'back':'front'}})},titel);
 a.modus='raub';a.spec.raub=1;a.platz=b;
 // Plätze: Schützen hinten wie in raubkampf.js, spätere Wellen kommen vom rechten Rand, Gefesselte stehen mitten unter den Gegnern
 var platzR=ge.map(function(p){return{x:p.x,y:p.y}});
 a.raub={name:chef.name,leer:0,W:m.W,H:m.H,g:m.g,h:h,trupp:tr,gegner:platzR,gegnerName:worte.gegner.wachen.replace('{boss}',chef.name),boss:ersterBoss,nr:{},leute:[]};
 a.boss={art:f.art,name:chef.name,wellen:wel,schutz:kenn(f.schutz),schonen:kenn(f.schonen).concat(fremde.map(function(k){return k.id})),mit:fremde.map(function(k){return k.id}),rasend:wen(z.rasend),gift:wen(z.gift),angebissen:wen(z.angebissen),gefesselt:kenn(z.gefesselt),mitten:kenn(mi),eigen:eig,faust:f.art==='faust'?1:0,worte:worte};
 if(!b.betrieb||!B.gilt(b)){var X=G.AT3WEGKAMPF;
  if(f.karawane){a.spec.blue.forEach(function(u){u.g.enemy=false});a.spec.red.forEach(function(u){u.g.enemy=true});a.wl=Object.assign({platz:b,g:m.g,W:m.W,H:m.H,feld:m.feld.slice(),ochsen:liste(f.karawane.ochsen),klasse:''},X.aufstellung(b,h,{bande:blau.length,gegner:rot.length,wagen:f.karawane.wagen|0,richtung:1}))}
  else a.wl={platz:b,g:m.g,W:m.W,H:m.H,feld:m.feld.slice(),ochsen:[],klasse:'',sperre:0,gespanne:[],wasser:X.ufer(b),bande:tr.map(function(p){return[p.x,p.y,0]}),gegner:platzR.map(function(p){return[p.x,p.y,Math.PI]})};
  a.boss.weg=1;a.spec.platz={hindernisse:h,g:m.g}}
 return kopie(a)}
A.vonQuest=function(K,o){if(!K||!K.k)return Promise.reject(new Error('no fight'));return A.auftrag(Object.assign({},o,{id:o.id||'bq:'+K.k,seed:K.seed,form:K,platz:o.platz||null}))};
A.oeffne=function(a,o){if(!A.an)return Promise.reject(new Error('off'));return G.AT3Kampf.fenster(a,{basis:o&&o.basis||'',v:o&&o.v||V,pause:o&&o.pause,weiter:o&&o.weiter})};
A.nur=function(a,v,basis){if(!A.an)return Promise.reject(new Error('off'));return G.AT3Kampf.rechne(a,basis||'',v||V)};
// Eigene Leute beider Seiten, jeder einmal; der eigene Mann von drüben kommt als eigener Mann heim
A.befehl=function(a,e,o){var KA=G.AT3Kampf,B=G.AT3BEUTE,bo=B&&B.bossAus?B.bossAus(e,a.spec.red.map(function(u){return{id:u.key,g:u.g}})):null,E=a.boss.eigen;return{q:o.q,k:o.k,sieger:e.sieger,wk:{kills:KA.kills(e)},boss:bo||undefined,
 einheiten:e.einheiten.filter(function(u){return(u.team===0||E.indexOf(u.key)>=0)&&liste(a.boss.mit).indexOf(u.key)<0}).map(function(u){return{key:String(u.key),g:u.g||null,tot:u.tot,unten:u.unten,leben:u.leben,verletzt:u.verletzt,schwer:u.schwer,verletzungen:u.verletzungen,ursache:u.ursache,toeter:String(u.toeter||'').slice(0,80),waffe:KA.tod(e,u).waffe,taten:u.taten}})}};

// ══════ Kampf (Kampfkern und Kampffenster gleich, gerufen von raubkampf.js) ══════
var HAND=['weapon','secondary','shield'];
function steht(x){return!x.g.dead&&!x.down&&!x.surrendered}
function leer(g,p,alles){var e=g.enemyGear;if(!e)return;HAND.forEach(function(k){p[k]=e[k];e[k]=null});if(alles){p.armor=e.armor;e.armor={}}}
function voll(x,p,M){var e=x.g.enemyGear,w;if(!p||!e)return;HAND.forEach(function(k){if(p[k])e[k]=p[k]});x.disarmed=false;w=M.gear(x.g,'weapon');x.ammo=w&&M.definition(w).ammo||0;x.closeCombat=false}
// Vor AN.build: Merkmal und leere Hände auf den Kopien des Laufs. X.bk = was nach() zurückstellen muss
A.vor=function(X){var a=X.a,C=a.boss,U={},n=X.bk={lebt3:[],faust:{},fessel:{},werte:{},spaeter:[],hits:{},welle:0};X.blau.concat(X.rot).forEach(function(u){U[u.key]=u.g});
 function schon(k){var g=U[k];if(g&&!g.lebt3){g.lebt3=1;n.lebt3.push(k)}}C.schutz.concat(C.schonen,C.gefesselt).forEach(schon);
 if(C.faust){X.blau.concat(X.rot).forEach(function(u){if(C.wellen[0].indexOf(u.key)<0&&X.rot.indexOf(u)>=0)return;n.faust[u.key]={};leer(u.g,n.faust[u.key],true)});n.nurFaust=[];Object.keys(n.faust).forEach(function(k){if(!U[k].lebt3){U[k].lebt3=1;n.nurFaust.push(k)}})}
 C.gefesselt.forEach(function(k){if(!U[k]||n.faust[k])return;n.fessel[k]={};leer(U[k],n.fessel[k])});
 C.angebissen.forEach(function(k){var g=U[k],t;if(!g)return;for(t in Z.biss){var p=g.body[t];if(p&&!p.missing){p.hp=Math.max(10,p.hp-Z.biss[t]);p.bleed=Math.max(p.bleed||0,Z.bissBlutet)}}g.blood=Math.min(g.blood,Z.bissBlut)})};
// Karte mit Wegfindung (wegkampf.js) um AN.build legen; gibt die Funktion zum Abbauen zurück
A.karte=function(X){var a=X.a,M=G.MG,W=G.AT3WEGKAMPF;if(!a.boss.weg)return null;if(!W)throw new Error('wegkampf.js fehlt');return W.an(M,a.wl,{platz:a.spec.platz,red:[]},typeof M.missionBackdrop==='function'?M.missionBackdrop:null)};
function loese(f,ziel,lo,hi){for(var i=0;i<24;i++){var m=(lo+hi)/2;if(f(m)<ziel)lo=m;else hi=m}return(lo+hi)/2}
// Rasend: genau 15 % mehr Schaden, 25 % schlechtere Deckung; n.werte = was danach zurückkommt. Auch für bosstier.js (BO10: rasend mit Hund)
function wild(M,b,x,n,k){var g=x&&x.g,f=x&&b.actors.filter(function(y){return y.team!==x.team&&!y.dog})[0];if(!x||!f)return;var s=g.stats.strength,d=g.stats.block,sch=M.effective(x).damage*Z.haerter,wf=M.weapon(f),dk;n.werte[k]={strength:s,block:d};
   g.stats.strength=loese(function(v){g.stats.strength=v;return M.effective(x).damage},sch,s,s+300);var fx=f.x,fy=f.y;f.x=x.x+Math.cos(x.a)*60;f.y=x.y+Math.sin(x.a)*60;dk=M.blockChanceNow(f,x,wf)*Z.decke;g.stats.block=loese(function(v){g.stats.block=v;return M.blockChanceNow(f,x,wf)},dk,d-400,d);f.x=fx;f.y=fy}
A._wild=wild;A._bandit=bandit;A._eigener=eigener;
// BO13: Kampf in einer Arena mit Rängen (gewöhnlicher Auftrag mit dem Feld arenaboss = {rasend:[Kennung]}), gerufen von kampfkern.js und kampffenster.js gleich nach dem Aufbau. Die Werte stellt turnierbaum.js im Ergebnis zurück
A.arena=function(M,b,o){var W={},alt=M.s.battle;b.actors.forEach(function(x){W[x.unitKey]=x});M.s.battle=b;try{liste(o&&o.rasend).forEach(function(k){wild(M,b,W[k],{werte:{}},k)})}finally{M.s.battle=alt}};
// Nach dem Aufbau (Plätze stehen, Mitschrift hat ihre Kennungen)
A.start=function(X){var M=G.MG,b=X.b,C=X.a.boss,n=X.bk,m=X.a.raub,W={},cx=m.W/2,cy=X.a.wl?X.a.wl.feld[1]+(X.a.wl.feld[3]-X.a.wl.feld[1])/2:m.H*.55;b.boss={X:X};b.actors.forEach(function(x){W[x.unitKey]=x});
 C.gefesselt.forEach(function(k,i){var x=W[k];if(!x)return;x.x=cx+Z.block[0]+(i>>1)*70;x.y=cy+(i%2?1:-1)*Z.block[1];x.a=Math.PI;x._px=x.x;x._py=x.y;x.surrendered=true;x.bkFest=1});
 liste(C.mitten).forEach(function(k,i){var x=W[k];if(!x)return;x.x=cx+Z.block[0]+(i>>1)*70;x.y=cy+(i%2?60:0);x.a=0;x._px=x.x;x._py=x.y});
 var alt=M.s.battle;M.s.battle=b;try{
  C.rasend.forEach(function(k){wild(M,b,W[k],n,k)});
 }finally{M.s.battle=alt}
 for(var i=1;i<C.wellen.length;i++)n.spaeter.push(C.wellen[i].map(function(k){return W[k]}));if(n.spaeter.length){var weg=[].concat.apply([],n.spaeter);b.actors=b.actors.filter(function(x){return weg.indexOf(x)<0})}};
function naechsteWelle(b,X){var M=G.MG,C=X.a.boss,n=X.bk,L=n.spaeter.shift(),m=X.a.raub,F=X.a.wl?X.a.wl.feld:[2*110,2*190,2*930,2*605],mit=b.actors.filter(function(x){return x.team===0&&steht(x)}),y=0;n.welle++;b.endAt=null;
 if(C.faust){b.actors.forEach(function(x){if(x.team===0&&steht(x)&&!x.bkFest)voll(x,n.faust[x.unitKey],M)});(n.nurFaust||[]).forEach(function(k){b.actors.forEach(function(x){if(x.unitKey===k&&steht(x))delete x.g.lebt3})});n.scharf=1}
 mit.forEach(function(x){y+=x.y/mit.length});y=kl(y,F[1]+130,F[3]-130);var rechts=mit.reduce(function(s,x){return s+x.x},0)/mit.length<m.W*.62;
 L.forEach(function(x,i){x.x=rechts?F[2]-50-(i>>2)*55:F[0]+50+(i>>2)*55;x.y=kl(y+((i%4)-(Math.min(4,L.length)-1)/2)*62,F[1]+20,F[3]-20);x.a=rechts?Math.PI:0;x._px=x.x;x._py=x.y;x.bkDa=b.time;b.actors.push(x)});
 // Nur ein Atemzug: Wer lag und liegen blieb, bleibt liegen; niemand heilt
 b.actors.forEach(function(x){if(x.team===0)x.target=null});b.log&&b.log.unshift({time:b.time,text:C.worte.welle})}
function gift(b,C,n){b.actors.forEach(function(x){var h=x.hitParts||{},k,alt=n.hits[x.unitKey],v=x.lastAttackerId,w,p;if(!alt)alt=n.hits[x.unitKey]={};for(k in h){if(h[k]>(alt[k]||0)&&x.g.body[k]&&!x.g.body[k].missing&&!(x.down&&x.g.lebt3)){w=b.actors.filter(function(y){return y.id===v})[0];if(w&&C.gift.indexOf(w.unitKey)>=0){p=x.g.body[k];p.bleed=Math.max(p.bleed||0,Math.min(Z.giftMax,(p.bleed||0)+Z.gift))}}alt[k]=h[k]}})}
// Je Rechenschritt, nach 1.0 und vor der Frage, ob der Kampf aus ist
A.schritt=function(b){var X=b.boss.X,C=X.a.boss,n=X.bk,M=G.MG;if(C.gift.length)gift(b,C,n);
 C.gefesselt.forEach(function(k){var x=b.actors.filter(function(y){return y.unitKey===k})[0];if(!x||!x.bkFest)return;if(b.actors.some(function(y){return y!==x&&y.team===0&&steht(y)&&!(y.fallTimer>0)&&Math.hypot(y.x-x.x,y.y-x.y)<Z.frei})){x.bkFest=0;x.surrendered=false;if(!C.faust||n.scharf)voll(x,n.fessel[k]||n.faust[k],M);if(n.lebt3.indexOf(k)>=0&&C.schutz.indexOf(k)<0&&C.schonen.indexOf(k)<0){delete x.g.lebt3}n.befreit=(n.befreit||[]).concat(k);b.endAt=null}});
 if(n.spaeter.length&&b.actors.some(function(x){return x.team===0&&steht(x)})&&!b.actors.some(function(x){return x.team===1&&steht(x)})){if(n.warte==null)n.warte=b.time;b.endAt=null;if(b.time-n.warte>=Z.pause){n.warte=null;naechsteWelle(b,X)}}};
// Vor der Abrechnung: Wer noch nicht dran war, steht unversehrt da; alle bekommen ihre Sachen und Werte zurück, das Merkmal geht weg
A.ende=function(X){var b=X.b,n=X.bk,M=G.MG,C=X.a.boss;while(n.spaeter.length)b.actors=b.actors.concat(n.spaeter.shift());
 b.actors.forEach(function(x){var k=x.unitKey,g=x.g,p=n.faust[k]||n.fessel[k],w=n.werte[k];if(p&&g.enemyGear){HAND.forEach(function(s){if(p[s])g.enemyGear[s]=p[s]});if(p.armor)g.enemyGear.armor=p.armor}if(w){g.stats.strength=w.strength;g.stats.block=w.block}
  if(n.lebt3.indexOf(k)>=0||(n.nurFaust||[]).indexOf(k)>=0)delete g.lebt3})};
A.nach=function(X,e){var M=G.MG,C=X.a.boss,n=X.bk;e.boss=1;e.wellen=n.welle+1;e.befreit=n.befreit||[];
 // Der eigene Mann von drüben: Blutungen gestillt und wieder einer von uns. Kein Sieg, keine Niederlage, nichts gelernt
 e.einheiten.forEach(function(u){if(C.eigen.indexOf(u.key)<0||!u.g)return;u.eigen=1;u.g.enemy=false;if(u.tot)return;for(var k in u.g.body){var p=u.g.body[k];p.bleed=0;p.grade=M.injuryGrade(p)}u.g.fatigue=kl((+u.g.fatigue||0)+18,0,100)});return e};
A.Z=Z;G.AT3BOSSKAMPF=A;if(NODE)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
