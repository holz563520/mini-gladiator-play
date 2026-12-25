// WAS DIE DATEI TUT: Die Kampfformen der Boss-Geschichte mit Tieren (AT3 Schritt BO4b, BOSSE_FAHRPLAN.md; self.AT3BOSSTIER): Hund gegen Hund (Molar, Harls Meute), Mann gegen Hund (auch Boss, Bande und Hunde zusammen),
// Mann gegen Keilerin und die Wette in drei Runden aus Hahn, Hund und Mann. Kämpfe nur unter Menschen hat bosskampf.js (BO4a).
// In keiner dieser Formen stirbt ein Tier, auf keiner Seite, damit auch nie eine geschützte Bestie: g.lebt3 wirkt bei Hund (hund.js) und Hahn (hahn-engine.js) nicht, darum gelten die Regeln aus tieruebung.js:
//   Wunden, Schmerz und Blut wie sonst, aber nie unter eine Untergrenze. Hund gegen Hund: unter 60 % ist er raus. Gegen Menschen: unter 35 % gibt er auf. Hahn: k. o. wie in 1.0, nie tot.
// Ein Wildschwein im Kampf gibt es nicht (nur als Jagdwild der Karte): Gegen {tier:'mother'} kämpft man gegen ihre zwei Hunde, Mother flieht (Ergebnis mother:'weg').
//
// Spielseite (lädt fehlende Dateien selbst):
//   gilt(form) → 1, wenn diese Datei zuständig ist, sonst bosskampf.js · pruefe(form, kader, tiere) → '' oder Grund (art few many must not own state dogs)
//   vonQuest(K, o) oder auftrag({id, seed, form, kader, tiere, per, platz, welt, worte}) → Promise<Auftrag>; o wie bei bosskampf.js, dazu tiere:{hunde:[…], hahn:…} aus tiere(z)
//   oeffne(auftrag, {v, pause, weiter}) → ansehen · nur(auftrag, v) → „nur Ergebnis“, auch für die Wette · befehl(auftrag, erg, {q, k, tag}) → Daten für bqErgebnis · tat(erg, ok) → daten für bqTat (Hundekampf als Vorbereitung)
// Kampfform: sie:[{boss}|{bande}|{tier:'molar'|'harl'|'mother'|'hund', n, name, sorte, seed, stufe}|{hahn:{name, rasse, seed, stufe}}], art:'hunde' (nur Hunde) | 'duell'|'gruppe' (mit Menschen) | 'wette'.
//   zustand:{rasend:1} geht auch mit Hunden (BO10): der Boss, gleich gerechnet wie in bosskampf.js; gift, angebissen und gefesselt nicht.
//   wette: sie = Hahn, Hund und Boss; geschenkt:['hahn'|'hund'|'mann'] = Runde geht kampflos an uns (Pickles). Zwei Siege reichen, dann fällt die dritte Runde weg. Fehlt Hahn oder Hund, ist die Runde kampflos verloren.
//   BO17, die einsame Jagd: helfer:[pid] = Männer, die erst nach der Hälfte (Z.hilfe Sekunden, oder sobald der Gejagte liegt oder viel Blut verloren hat) aus dem Wald kommen; rettung 'ja' | 'nein' | '' = noch nicht entschieden.
//    '' = beim Ansehen steht der Kampf und fragt (worte.rettung {titel, satz, ja, nein}); „nur Ergebnis“ hört dort auf (Ergebnis halt:1), die Seite fragt, setzt auftrag.bt.rettung.antwort und rechnet noch einmal von vorn, das geht gleich aus.
//    Bis zur Frage und nach einem Ja kann der Gejagte (der erste Mann) nicht sterben. Ergebnis rettung:'ja'|'nein'|''. Wer nicht kam, steht nicht im Ergebnis.
//   mother: stufe gilt auch für ihre Hunde · {tier:'harl', n:3} = ganze Meute.
//   Schummelt Corvo, gibt sein Schritt dem Tier eine Stufe mehr (stufe: Hund 0–6, Hahn 1–5 Totenköpfe).
// Ergebnis wie bosskampf.js, dazu tiere:[{art:'hund'|'hahn', id, s:1 Sieg, hp | hahn}] = eigene Tiere zum Buchen; bei der Wette runden:[{art, sieger, kampflos, erg}] und stand:[wir, sie].
//
// Weltkern (die Datei eines Bosses lädt sie dort):
//   tiere(z) → {hunde:[{id, name, hp, geht, grund, klasse, sorte, seed, stufe}], haehne:[{id, name, hahn, geht, grund}]} die eigenen, die antreten können
//   buche(z, L, k) bucht Tiere nach den vorhandenen Regeln: Hund wie ein Übungskampf (tiertraining.js: Gesundheit, Gelerntes, Bilanz, ein Kampf je Tag), Hahn über huErgebnis (hahnhof.js).
//     Läuft von selbst, genau einmal, sobald bqTat (daten.tiere) oder bqErgebnis (tiere) angenommen ist (welt() legt sich um AT3BOSSQUEST.befehl).
//   einziehen(z, 'molar', start) → '' oder Grund (kennels, full, start): gewonnener Hund zieht in den Zwinger, Haken im Tieralbum. Nie gekauft (Regel 24).
// Kampfkern: rechne(auftrag) (kampfkern.js KK.bosstier). Kampffenster: start(auftrag, K) (Modus „bosstier“), Hunde über fangkampf.js, Hahn über hahn/dorfplatz.js. Ansehen und „nur Ergebnis“ gehen gleich aus.
// Kosten: ohne Aufruf nichts; im Kampf je Schritt ein Blick auf höchstens 20 Kämpfer; nichts wächst mit der Welt. Zahlen in Z und TIER sind Vorschläge (Regel 11). Notausschalter ?bo4b=0, ?bo=0.
(function(G){
'use strict';
var D=G.document,Q=G.location&&G.location.search||'',NODE=typeof module!=='undefined'&&!!module.exports&&!D;
var A={VERSION:1,an:!/[?&]bo(4b)?=0(?![0-9])/.test(Q)};
var Z={raus:60,unten:50,gibtAuf:35,wund:20,blut:75,blutMensch:20,sek:90,abstand:170,reihe:75,bereit:90,hilfe:18,hilfeBlut:62};
// Molar: gleicher Seed im Kampf, im Zwinger und im Tieralbum. Welche Rasse aus einem Zwingerseed wird, hängt an der Rassenliste (tieralbum.js hund); darum sucht fest() ab zw den ersten, der eine Hündin ihrer Rasse ergibt (BO10)
var TIER={molar:{sorte:'boxer',seed:1147730146,zw:100,stufe:1,namen:['Molar'],max:1},harl:{sorte:'ridgeback',seed:8101,stufe:2,namen:['Sit','Stay','Fetch','Heel'],max:3},hund:{sorte:'lurcher',seed:7101,stufe:2,namen:['Receipt','Invoice','Reminder'],max:3}};
var SRC=D&&D.currentScript&&D.currentScript.src||'',BASIS=SRC.replace(/[^/]*$/,''),V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'d54c09fb',LADT={},TX=null,HTX=null;
function kopie(x){return x===undefined?x:JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function liste(x){return Array.isArray(x)?x:[]}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]==null?m:o[k]})}
function tief(x,o){return typeof x==='string'?fuell(x,o):Array.isArray(x)?x.map(function(y){return tief(y,o)}):x&&typeof x==='object'?Object.keys(x).reduce(function(r,k){r[k]=tief(x[k],o);return r},{}):x}

// ══════ Spielseite: Auftrag ══════
function hol(f,name){if(NODE&&!G[name])G[name]=require('./'+f);if(G[name])return Promise.resolve();return LADT[f]||(LADT[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=BASIS+f+'?v='+V;s.onload=ja;s.onerror=function(){delete LADT[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function json(f){return NODE?Promise.resolve(require('./'+f)):G.fetch(BASIS+f+'?v='+V).then(function(r){if(!r.ok)throw new Error(f+' fehlt');return r.json()})}
A.lade=function(){return hol('bosskampf.js','AT3BOSSKAMPF').then(function(){return G.AT3BOSSKAMPF.lade()}).then(function(){return TX||json('sprache/bosstier-en.json').then(function(j){TX=j})})};
function istTier(s){return !!s&&!!s.tier}
A.gilt=function(f){return !!f&&(f.art==='hunde'||f.art==='wette'||liste(f.sie).some(istTier))?1:0};
// Hunde eines Eintrags aus sie als Wünsche für fangtier.js
function meute(s,nr){var mutter=s.tier==='mother',T=TIER[mutter?'harl':s.tier],n=mutter?2:s.n||1,L=[];for(var i=0;i<n;i++)L.push({key:'t'+(nr+i),klasse:'hund',sorte:s.sorte||T.sorte,seed:((s.seed||T.seed)+i*37)>>>0,stufe:kl(s.stufe==null?T.stufe:+s.stufe,0,6),name:i?T.namen[i]:s.name||T.namen[0],hp:100});return L}
function hundeVon(f){return liste(f.sie).filter(istTier).reduce(function(L,s){return L.concat(meute(s,L.length))},[])}
A.pruefe=function(f,kader,tiere){var S=liste(f&&f.sie),H,m,art=f&&f.art,eigen=tiere&&tiere.hunde||[],k,o;if(!f||['hunde','duell','gruppe','wette'].indexOf(art)<0||S.some(function(s){return s.tier&&s.tier!=='mother'&&!TIER.hasOwnProperty(s.tier)}))return'art';
 if(S.some(function(s){return s.tier&&s.n!=null&&!(s.n>=1&&s.n<=(TIER[s.tier]||{max:2}).max)}))return'many';H=hundeVon(f);
 if(art==='wette'){m=S.filter(function(s){return s.boss});if(H.length!==1||m.length!==1||S.filter(function(s){return s.hahn}).length!==1||S.length!==3)return'art';return liste(kader).length===1?G.AT3BOSSKAMPF?G.AT3BOSSKAMPF.pruefe({art:'duell',sie:m,wir:f.wir,zustand:f.zustand},kader):'':liste(kader).length?'many':'few'}
 if(!H.length||S.some(function(s){return s.hahn}))return'art';if(H.length>3)return'many';
 if(art==='hunde')return S.length!==S.filter(istTier).length?'art':!eigen.length?'dogs':eigen.length>3?'many':'';
 if(f.zustand&&Object.keys(f.zustand).some(function(k){if(k==='rasend')return f.zustand[k]&&(f.zustand[k]!==1||!S.some(function(s){return s.boss}));return liste(f.zustand[k]).length||f.zustand[k]&&!Array.isArray(f.zustand[k])}))return'state';if(S.some(function(s){return s.eigen!=null}))return'own';
 o=G.AT3BOSSKAMPF;return o?o.pruefe({art:'gruppe',wir:f.wir,sie:S.filter(function(s){return !s.tier}).concat({bande:H.length})},kader):''};
A.auftrag=function(o){if(!A.an)return Promise.reject(new Error('off'));if(!o.platz)return Promise.reject(new Error('no place'));
 return A.lade().then(function(){var f=o.form,g=A.pruefe(f,o.kader,o.tiere);if(g)throw new Error(g);return f.art==='wette'?wette(o,f):f.art==='hunde'?hunde(o,f):jagd(o,f)})};
A.vonQuest=function(K,o){if(!K||!K.k)return Promise.reject(new Error('no fight'));return A.auftrag(Object.assign({},o,{id:o.id||'bq:'+K.k,seed:K.seed,form:K,platz:o.platz||null}))};
function samen(o){return(o.seed==null?hash(o.id):o.seed)>>>0||1}
function worte(art,o,w){return Object.assign(tief(Object.assign({},TX.alle,TX[art]),w),o.worte||{})}
function kern(o,art,titel,bt){return{id:String(o.id),seed:samen(o),titel:titel,modus:'bosstier',spec:{title:titel,wild:1,blue:[],red:[]},bt:Object.assign({art:art},bt)}}
function namen(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1]}
function hunde(o,f){var F=G.AT3FANGPLATZ,B=G.AT3BETRIEBPLATZ,p=o.platz,b=p.betrieb?B.mach(p,{typ:p.betrieb,stufe:p.stufe|0,nacht:p.zeit==='nacht'?1:0,waren:[],tiere:null}):F.fest(p),P=b.betrieb&&B.gilt(b)?B:F;
 return(NODE?Promise.resolve():(b.betrieb?B:F).lade(b)).then(function(){var m=F.groesse(b),sie=hundeVon(f),wir=o.tiere.hunde.map(function(t,i){return{key:'h'+i,id:String(t.id),klasse:t.klasse,sorte:t.sorte,seed:t.seed>>>0,stufe:+t.stufe||0,name:t.name,hp:t.hp==null?100:t.hp}}),
   w={wir:namen(wir.map(function(t){return t.name})),sie:namen(sie.map(function(t){return t.name}))},W=worte('hunde',o,w),a=kern(o,'hunde',W.titel,{wir:wir,sie:sie,worte:W,W:m.W,H:m.H,cx:m.cx,cy:m.cy});
  a.platz=b;a.spec.platz={hindernisse:P.hindernisse(b),g:m.g};return kopie(a)})}
// Mit Menschen: bosskampf.js baut Trupp, Boss, Bande und Plätze; für jeden Hund steht dort ein Platzhalter, der hier ersetzt wird
function jagd(o,f){var H=hundeVon(f),S=liste(f.sie),M=S.filter(function(s){return !s.tier}),mutter=S.some(function(s){return s.tier==='mother'}),nurP=function(L){return liste(L).filter(function(x){return typeof x==='number'})};
 var HP=liste(f.helfer).filter(function(p){return !o.kader.some(function(e){return e.pid===p})}).map(function(p){var e=o.per&&o.per(p);return e&&e.g?Object.assign({},e,{pid:p}):null}).filter(Boolean),wir=HP.length?{min:1,max:o.kader.length+HP.length}:f.wir;
 return G.AT3BOSSKAMPF.auftrag({id:o.id,seed:o.seed,kader:o.kader.concat(HP),per:o.per,platz:o.platz,welt:o.welt,form:{art:'gruppe',wir:wir,sie:M.concat({bande:H.length}),schutz:nurP(f.schutz),schonen:nurP(f.schonen)}}).then(function(b){
  var rot=b.spec.red.slice(0,b.spec.red.length-H.length),chef=rot.length?b.raub.name:namen(H.map(function(t){return t.name})),W=worte(mutter?'mutter':'jagd',o,{sie:chef,boss:chef}),a=kern(o,'jagd',W.titel,{wir:[],sie:H,worte:W,W:b.raub.W,H:b.raub.H,trupp:b.raub.trupp,gegner:b.raub.gegner,boss:rot.length?b.raub.boss:'',schutz:b.boss.schutz.concat(b.boss.schonen),mutter:mutter?1:0,rasend:f.zustand&&f.zustand.rasend===1&&rot.length?b.raub.boss:''});
  if(HP.length)a.bt.rettung={mann:String(o.kader[0].g.id),helfer:HP.map(function(e){return String(e.g.id)}),antwort:f.rettung||''};
  a.platz=b.platz;a.spec.blue=b.spec.blue;a.spec.red=rot;a.spec.platz={hindernisse:b.raub.h,g:b.raub.g};return kopie(a)})}
function hahn(o,s,eigen){var h=Object.assign({name:'Alibi',seed:7201,stufe:2},s.hahn),W=worte('hahn',o,{wir:eigen.name,sie:h.name});return kern(o,'hahn',W.titel,{worte:W,wir:{id:String(eigen.id),hahn:kopie(eigen.hahn),name:eigen.name},sie:{name:h.name,rasse:h.rasse||'',seed:h.seed>>>0,stufe:kl(h.stufe|0,1,5)},tag:o.tiere.tag|0})}
// Wette: drei eigene Aufträge, eigene Seeds; Runden ohne Kampf haben auftrag null und sieger 0 (geschenkt) oder 1 (kein Tier)
function wette(o,f){var S=f.sie,T=o.tiere||{},frei=liste(f.geschenkt),id=String(o.id),seed=samen(o),B=S.filter(function(s){return s.boss})[0],teil=function(n,x){return Object.assign({},o,{id:id+':'+n,seed:hash(seed+':'+n)||1,worte:n==='mann'?{weiter:{sieg:TX.wette.tisch,sonst:TX.wette.tisch}}:{weiter:TX.wette.tisch}},x)},R=[];
 function runde(art,wer,bau){if(frei.indexOf(art)>=0){R.push({art:art,auftrag:null,sieger:0,wir:wer||''});return Promise.resolve()}if(!wer){R.push({art:art,auftrag:null,sieger:1,wir:''});return Promise.resolve()}
  return Promise.resolve(bau()).then(function(a){R.push({art:art,auftrag:a,sieger:null,wir:wer})})}
 var hd=liste(T.hunde)[0],sh=S.filter(function(s){return s.hahn})[0],st=S.filter(istTier)[0];
 return runde('hahn',T.hahn&&T.hahn.name,function(){return hahn(teil('hahn'),sh,T.hahn)}).then(function(){return runde('hund',hd&&hd.name,function(){return hunde(teil('hund',{tiere:{hunde:[hd]}}),{sie:[st]})})})
 .then(function(){return runde('mann',o.kader[0].g.name,function(){return G.AT3BOSSKAMPF.auftrag(teil('mann',{form:{art:'duell',wir:f.wir,sie:[B],schutz:liste(f.schutz).filter(function(x){return typeof x==='number'}),schonen:f.schonen,zustand:f.zustand}}))})})
 .then(function(){return G.AT3BOSSKAMPF.boss(B.boss,o.welt||0)}).then(function(k){var gegner={hahn:sh.hahn.name||'Alibi',hund:hundeVon({sie:[st]})[0].name,mann:k.name};R.forEach(function(r){r.sie=gegner[r.art]});
  return{id:id,seed:seed,modus:'wette',boss:k.name,runden:R,worte:Object.assign(tief(TX.wette,{boss:k.name}),o.worte||{})}})}

function weg(e){return/^(closed|abgebrochen)$/.test(e&&e.message)}
A.oeffne=function(a,o){if(!A.an)return Promise.reject(new Error('off'));o=o||{};if(a.modus==='wette')return spiele(a,o,true);if(a.modus!=='bosstier')return G.AT3BOSSKAMPF.oeffne(a,o);return G.AT3Kampf.fenster(a,{basis:o.basis||'',v:o.v||V,pause:o.pause,weiter:o.weiter})};
A.nur=function(a,v,basis){if(!A.an)return Promise.reject(new Error('off'));return a.modus==='wette'?spiele(a,{v:v,basis:basis},false):G.AT3Kampf.rechne(a,basis||'',v||V)};
// Runde für Runde. Dazwischen liegt der Zettel mit dem Stand auf dem Tisch (nur beim Ansehen). Wer eine Runde zumacht, bevor sie läuft, bekommt ihr Ergebnis: Drücken gilt nicht
function spiele(w,o,sehen){var E={auftrag:w.id,seed:w.seed,wette:1,sieger:-1,ausgang:'verloren',stand:[0,0],zeit:0,haengt:false,runden:[],tiere:[],einheiten:[]},i=0;
 function fertig(){return E.stand[0]>1||E.stand[1]>1||i>=w.runden.length}
 function weiter(){if(fertig()){E.sieger=E.stand[0]>E.stand[1]?0:1;E.ausgang=E.sieger?'verloren':'sieg';return sehen?zettel(w,E,true).then(function(){return E}):Promise.resolve(E)}
  var r=w.runden[i++],p=r.auftrag?(sehen?zettel(w,E,false,r):Promise.resolve()).then(function(){return sehen?A.oeffne(r.auftrag,o).catch(function(e){if(weg(e))return A.nur(r.auftrag,o.v,o.basis);throw e}):A.nur(r.auftrag,o.v,o.basis)}):Promise.resolve(null);
  return p.then(function(e){var s=e?e.sieger===0?0:1:r.sieger;E.stand[s]++;E.runden.push({art:r.art,wir:r.wir,sie:r.sie,sieger:s,kampflos:e?0:1,erg:e});if(e){E.zeit=Math.round((E.zeit+e.zeit)*10)/10;E.haengt=E.haengt||!!e.haengt;if(e.tiere)E.tiere=E.tiere.concat(e.tiere);if(r.art==='mann'){E.einheiten=e.einheiten;E.mann=r.auftrag}}return weiter()})}
 if(sehen&&o.pause)o.pause();return weiter().then(function(e){if(sehen&&o.weiter)o.weiter();return e},function(x){if(sehen&&o.weiter)o.weiter();throw x})}
var CSS='@font-face{font-family:"AT3 Text";src:url('+BASIS+'fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'.bt{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;background:rgba(14,12,11,.7);padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));font:20px/1.15 "AT3 Text",ui-monospace,monospace;color:var(--tinte);font-variant-ligatures:none}'+
'.bt>div{box-sizing:border-box;width:min(460px,100%);max-height:100%;overflow-y:auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 8px 0 rgba(0,0,0,.4);padding:14px 16px}.bt h2{margin:0;font:normal 34px/1 "AT3 Text",ui-monospace,monospace;color:var(--blut)}.bt p{margin:6px 0 10px}'+
'.bt ol{list-style:none;margin:0;padding:0}.bt li{display:grid;grid-template-columns:1fr auto;gap:0 12px;padding:7px 0;border-top:2px dotted var(--papier2)}.bt li b{font-weight:normal;color:var(--blut)}.bt li small{grid-column:1/-1;font-size:18px;color:var(--tinte2);overflow-wrap:anywhere}.bt li.jetzt{background:var(--knopf-an);box-shadow:-8px 0 0 var(--knopf-an),8px 0 0 var(--knopf-an)}.bt li.weg{opacity:.75}.bt .st{font-size:44px;line-height:1;text-align:center;margin:8px 0 2px}'+
'.bt button{display:block;width:100%;min-height:50px;margin-top:12px;font:22px/1.1 "AT3 Text",ui-monospace,monospace;color:#f6ecd0;background:var(--blut);border:3px solid var(--rand);box-shadow:inset 0 0 0 2px var(--knopf-an);cursor:pointer}.bt button.leise{background:#c09a6c;color:#24140a}.bt button+p{margin:2px 0 6px}';
function stil(){if(D.getElementById('btStil'))return;var s=D.createElement('style');s.id='btStil';s.textContent=CSS;D.head.appendChild(s)}
function zettel(w,E,ende,naechste){stil();var W=w.worte,v=D.createElement('div'),k=ende?E.sieger?'verloren':'sieg':'',T=ende?W.aus[k]:[W.titel,W.zwischen[E.runden.length]||W.zwischen[0]],satz=Array.isArray(T[1])?T[1][hash(w.id)%T[1].length]:T[1];
 v.className='bt';v.id='btZettel';v.innerHTML='<div role="dialog" aria-labelledby="btT"><h2 id="btT">'+esc(T[0])+'</h2><p>'+esc(satz)+'</p><div class="st" aria-label="'+esc(fuell(W.stand,{wir:E.stand[0],sie:E.stand[1]}))+'">'+E.stand[0]+' : '+E.stand[1]+'</div><ol>'+w.runden.map(function(r,i){var e=E.runden[i],z=e?e.kampflos?e.sieger?'fehlt-'+r.art:'geschenkt':e.sieger?'verloren':'gewonnen':r===naechste?'jetzt':ende?'unnoetig':'offen';
   return'<li class="'+(r===naechste?'jetzt':z==='unnoetig'?'weg':'')+'"><b>'+esc(W.runde[r.art])+'</b><span>'+esc(W.zeichen[z.replace(/-.*/,'')])+'</span><small>'+esc(z==='fehlt-'+r.art||z==='geschenkt'?W[z]:fuell(W.gegen,{wir:r.wir,sie:r.sie}))+'</small></li>'}).join('')+'</ol><button type="button">'+esc(ende?W.zurueck:W.los[naechste.art])+'</button></div>';
 D.body.appendChild(v);var b=v.querySelector('button');try{b.focus({preventScroll:true})}catch(e){}return new Promise(function(ja){b.onclick=function(){v.remove();ja()}})}
A.befehl=function(a,e,o){var BK=G.AT3BOSSKAMPF,M=a.modus==='wette'?e.mann:a,r;if(M&&(M.boss||M.bt&&M.bt.art==='jagd'))r=BK.befehl({spec:{red:M.spec.red},boss:{eigen:[]}},e,o);else r={q:o.q,k:o.k,sieger:e.sieger,wk:{kills:[]},boss:undefined,einheiten:[]};r.sieger=e.sieger;if(e.tiere&&e.tiere.length)r.tiere=e.tiere;return r};
A.tat=function(e,ok){return{ok:ok==null?e.sieger===0?1:0:ok,tiere:liste(e.tiere).filter(function(t){return t.art==='hund'})}};

// ══════ Kampf (Kampfkern und Kampffenster gleich) ══════
var F0=null,meins=null,drin=false;
function FT(){var F=G.AT3FANGTIER;if(!F)throw new Error('fangtier.js fehlt');if(!F0)F0={bau:F.bau,ergebnis:F.ergebnis};return F}
function grenze(o,k,min){var w=Math.max(min,+o[k]);Object.defineProperty(o,k,{configurable:true,enumerable:true,get:function(){return w},set:function(x){w=x>min?x:min}})}
// Untergrenzen wie tieruebung.js schone: Ein tödlicher Treffer ist schon im Kampf nur ein schwerer
function schone(x,hp,unten,blut){var h=kl(hp==null?100:+hp||0,unten,100)/100;for(var p in x.max){x.tissue[p]=x.max[p]*h;grenze(x.tissue,p,x.max[p]*unten/100)}grenze(x,'blood',blut)}
function raus(x){return x.dog?G.DOG.out(x):x.down||x.surrendered||x.g.dead}
function gibAuf(b,x){b.actors.forEach(function(y){if(y.dog&&(y===x||y.victim===x.id))G.DOG.release(y)});x.heldBy=null;x.down=false;x.submit=true;x.mode='submit';x.clock=0;x.duration=99;b.log&&b.log.unshift({time:Math.floor(b.time),text:x.g.name+' rolls onto its back and whimpers. Very wise.'})}
function kraft(b,t){return b.actors.reduce(function(s,x){return x.team!==t||x.dog&&x.fled?s:s+(x.dog?G.DOG.health(x):0)},0)}
// ── Die einsame Jagd (BO17) ── Die Helfer stehen beim Aufbau auf dem Platz (Mitschrift und Kennungen wie bei allen) und gehen dann wieder heraus, bis sie gerufen werden
function lebend(X,k,an){var C=X.a.bt,x=X.b.actors.filter(function(y){return y.unitKey===k})[0];if(!x||liste(C.schutz).indexOf(k)>=0)return;if(an&&!x.g.lebt3){x.g.lebt3=1;X.lebt3.push(k)}else if(!an&&X.lebt3.indexOf(k)>=0)delete x.g.lebt3}
function rufe(X,w){var b=X.b,R=X.a.bt.rettung;X.gefragt=w;if(w!=='ja'){lebend(X,R.mann,false);return}b.actors=b.actors.concat(X.fern);X.fern=[];b.endAt=null;b.log&&b.log.unshift({time:b.time,text:X.a.bt.worte.rettung.da});if(D&&G.MG.ui&&G.MG.ui.render)G.MG.ui.render()}
function halbzeit(X){var b=X.b,R=X.a.bt.rettung,x;if(!R||X.gefragt||b.ende)return;x=b.actors.filter(function(y){return y.unitKey===R.mann})[0];if(!b.actors.some(function(y){return y.team===1&&!raus(y)})||!(b.time-b.startTime>=Z.hilfe||raus(x)||x.g.blood<Z.hilfeBlut))return;
 if(R.antwort)return rufe(X,R.antwort);if(!X.fenster){X.halt=1;b.ende={winner:-1,at:b.time,timeout:false};return}frageRettung(X)}
function frageRettung(X){var b=X.b,W=X.a.bt.worte.rettung,v=D.createElement('div');if(X.offen)return;X.offen=1;b.paused=true;v.className='bt';v.id='btRettung';v.innerHTML='<div role="dialog" aria-labelledby="btR"><h2 id="btR">'+esc(W.titel)+'</h2><p>'+esc(W.satz)+'</p><button type="button" data-r="ja">'+esc(W.ja[0])+'</button><p><small>'+esc(W.ja[1])+'</small></p><button type="button" class="leise" data-r="nein">'+esc(W.nein[0])+'</button><p><small>'+esc(W.nein[1])+'</small></p></div>';
 stil();D.body.appendChild(v);v.onclick=function(e){var k=e.target.closest&&e.target.closest('[data-r]');if(!k)return;v.remove();b.paused=false;rufe(X,k.dataset.r)}}
function nach(b){var C=b.bt.a.bt,H=C.art==='hunde';if(b.ende)return;if(C.rettung){halbzeit(b.bt);if(b.ende||b.paused)return}b.actors.forEach(function(x){if(x.dog&&!raus(x)&&G.DOG.health(x)<(H?Z.raus:Z.gibtAuf))gibAuf(b,x)});
 if(H&&b.time-b.startTime>=Z.sek-1e-6)b.ende={winner:kraft(b,0)>=kraft(b,1)?0:1,at:b.time,timeout:true}}
// Außen um alle Hüllen von M.fixedStep, auch wenn fangtier.js oder kampfmitschrift.js sich später neu darumlegen (wie tieruebung.js)
function huelle(){var M=G.MG;if(M.fixedStep===meins)return;var innen=M.fixedStep;meins=M.fixedStep=function(dt){var b=M.s.battle;if(!b||!b.bt||drin)return innen.apply(this,arguments);if(b.paused||b.ende)return;drin=true;try{var r=innen.apply(this,arguments);nach(b);return r}finally{drin=false}};if(innen.at3)meins.at3=innen.at3}
function tierVon(w){var D0=FT().erzeuge({klasse:w.klasse,sorte:w.sorte,seed:w.seed,stufe:w.stufe}).g;D0.id=String(D0.id||'t')+'-'+w.key;if(w.name)D0.name=w.name;return{kind:'dog',key:w.key,row:'front',D:D0}}
// spec für fangtier.js: Menschen aus dem Auftrag, Hunde frisch aus ihren Seeds
function spec(a){var C=a.bt,s=kopie(a.spec);s.blue=s.blue.concat(C.wir.map(tierVon));s.red=s.red.concat(C.sie.map(tierVon));return s}
// X = Lauf {a, b, lebt3:[Kennungen mit geliehenem Merkmal]}
function baue(X,s){var a=X.a,C=a.bt,M=G.MG,U={},W={},b;X.lebt3=[];s.blue.concat(s.red).forEach(function(u){var g=u.g;if(!g)return;U[u.key]=g;g.enemy=s.red.indexOf(u)>=0;if(!g.appearance&&M.ensureIdentity)M.ensureIdentity(g);if(g.tuch){g.appearance.cloth=g.tuch;delete g.tuch}});
 liste(C.schutz).forEach(function(k){if(U[k]&&!U[k].lebt3){U[k].lebt3=1;X.lebt3.push(k)}});var MS=G.AT3MITSCHRIFT,sd=a.seed>>>0||1,f=function(){return F0.bau(s,null)};b=MS?MS.bau(M,sd,f):f();X.b=b;b.bt=X;b.actors.forEach(function(x){W[x.unitKey]=x});
 function setz(k,x0,y0,links){var x=W[k];if(!x)return;x.x=x._px=x0;x.y=x._py=y0;x.a=links?Math.PI:0;if(x.dog)x.face=links?-1:1}
 if(C.art==='hunde')[C.wir,C.sie].forEach(function(L,t){L.forEach(function(w,i){setz(w.key,C.cx+(t?1:-1)*(Z.abstand+(i>1?70:0)),C.cy+(L.length<2||i>1?0:(i?1:-1)*Z.reihe),t)})});
 else{s.blue.forEach(function(u,i){var p=C.trupp[i];if(p)setz(u.key,p.x,p.y,0)});s.red.forEach(function(u,i){var p=C.gegner[i];if(p)setz(u.key,p.x,p.y,1)})}
 if(C.rasend&&W[C.rasend]){X.werte={};var alt=M.s.battle;M.s.battle=b;try{G.AT3BOSSKAMPF._wild(M,b,W[C.rasend],{werte:X.werte},C.rasend)}finally{M.s.battle=alt}}
 C.wir.concat(C.sie).forEach(function(w){if(C.art==='hunde')schone(W[w.key],w.hp,Z.unten,Z.blut);else schone(W[w.key],w.hp,Z.wund,Z.blutMensch)});if(MS)MS.start(M,b,{seed:sd,stoss:true,kern:true});if(C.rettung){X.fern=b.actors.filter(function(x){return C.rettung.helfer.indexOf(x.unitKey)>=0});b.actors=b.actors.filter(function(x){return X.fern.indexOf(x)<0});lebend(X,C.rettung.mann,true)}huelle();return b}      // kern: die Zusatzdateien des Fensters rechnen nicht mit (wie raubkampf.js)
function ergebnis(X,rueckzug){var a=X.a,C=a.bt,b=X.b,w=b.ende?b.ende.winner:-1,A1={},vor={},e,sieg;
 if(X.werte)b.actors.forEach(function(x){var v=X.werte[x.unitKey];if(v){x.g.stats.strength=v.strength;x.g.stats.block=v.block}});
 if(!rueckzug&&w===-1)w=C.art==='hunde'?kraft(b,0)>kraft(b,1)?0:1:1;if(b.ende)b.ende.winner=w;
 var FERN=X.fern||[];if(FERN.length)b.actors=b.actors.concat(FERN);
 e=F0.ergebnis(b,a.id);if(FERN.length){b.actors=b.actors.filter(function(x){return FERN.indexOf(x)<0});e.einheiten=e.einheiten.filter(function(u){return !FERN.some(function(x){return x.unitKey===u.key})});e.nichtDa=FERN.length}if(C.rettung){e.rettung=X.gefragt||'';if(X.halt)e.halt=1}b.actors.forEach(function(x){A1[x.unitKey]=x});a.spec.blue.concat(a.spec.red).forEach(function(u){vor[u.key]=u.g});sieg=w===0;
 if(G.AT3TOETER)G.AT3TOETER.eintragen(G.MG,b,e.einheiten);if(G.AT3CHRONIK)G.AT3CHRONIK.eintragen(G.MG,b,e.einheiten);
 e.einheiten.forEach(function(u){var g=vor[u.key];delete u.fang;if(!g||!u.g)return;['stimmlage','startVals','locks','available','ammoLoad','smithAssigned'].forEach(function(k){if(g[k]===undefined)delete u.g[k]});if(g.enemyGear&&u.g.enemyGear)['weapon','secondary','shield'].forEach(function(k){if(g.enemyGear[k]&&!u.g.enemyGear[k])u.g.enemyGear[k]=kopie(g.enemyGear[k])});if(X.lebt3.indexOf(u.key)>=0)delete u.g.lebt3});
 // Siege, Moral, Erschöpfung, Gelerntes der Menschen wie bei allen Bosskämpfen (nachtkampf.js)
 if(C.art==='jagd'){var L=e.einheiten.filter(function(u){return u.art==='human'});L.forEach(function(u){u._a=A1[u.key]});G.AT3NACHTKAMPF.teile.buchen({b:b,teile:[{einheiten:L}]},sieg);L.forEach(function(u){delete u._a})}
 e.einheiten.forEach(function(u){if(u.art==='dog'){u.name=A1[u.key].g.name;delete u.g}});
 e.tiere=C.wir.map(function(t){var u=e.einheiten.filter(function(x){return x.key===t.key})[0];return{art:'hund',id:t.id,s:sieg?1:0,hp:kl(Math.round(u.leben),Z.unten,Math.max(Z.unten,t.hp))}});
 delete e.wild;return Object.assign(e,{seed:a.seed>>>0,bosstier:C.art,ausgang:rueckzug?'rueckzug':sieg?'sieg':'verloren',lauf:rueckzug?b.ende.at-b.startTime:null,mother:C.mutter?'weg':''})}
// Hahn gegen Hahn: der Kampf aus 1.0 wie auf dem Dorfplatz, nur mit Untergrenzen, damit keiner stirbt
function milde(B){return class extends B{constructor(a,b,s){super(a,b,s);this.F.forEach(function(f){grenze(f.R.body.head,'hp',1);grenze(f.R.body.neck,'hp',1);grenze(f.R,'blood',9)})}}}
function haehne(a){var C=a.bt,H=G.AT3HAHN,CF=G.CF,s=C.sie,uhr=CF.CLOCK.day,A0,B0;CF.CLOCK.day=C.tag;try{A0=H.voll(CF,C.wir.hahn);B0=H.neu(CF,s.seed,{rasse:s.rasse||H.waehle(s.seed,{min:s.stufe,max:s.stufe}),tag:C.tag})}finally{CF.CLOCK.day=uhr}B0.name=s.name;return[A0,B0,{seed:a.seed>>>0,id:'at3:'+a.id,tag:C.tag,titel:a.titel,keys:['h0','t0']}]}
function hahnkampf(a){var H=haehne(a),X=Object.create(G.CF),e;X.FightEngine=milde(G.CF.FightEngine);e=kopie(G.AT3HAHNDORF.rechne(X,H[0],H[1],H[2]));e.tiere=[{art:'hahn',id:a.bt.wir.id,s:e.sieger===0?1:0,hahn:kopie(G.AT3HAHN.schlank(e.einheiten[0].g,G.CF))}];e.einheiten.forEach(function(u){delete u.g});
 return Object.assign({auftrag:a.id,seed:a.seed>>>0,bosstier:'hahn'},e,{zeit:Math.round(e.zeit*10)/10,haengt:false,zeitAus:false,ausgang:e.sieger===0?'sieg':'verloren',lauf:null,mother:''})}
// Ganzer Kampf ohne Bild. a.lauf = in dieser Kampfsekunde Rückzug (zum Nachrechnen)
A.rechne=function(a){a=kopie(a);if(a.bt.art==='hahn')return hahnkampf(a);FT();var M=G.MG,S=M.s,X={a:a},b,n=0,rz=false,max=300*60;M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;(M.shots||[]).forEach(function(p){p.active=false});
 try{b=baue(X,spec(a));S.battle=b;while(!b.ende&&n++<max){if(a.lauf!=null&&b.time-b.startTime>=a.lauf-1e-6){rz=true;b.ende={winner:-1,at:b.time,timeout:false};break}M.fixedStep(1/60);if(A.spion)A.spion(b)}return ergebnis(X,rz)}finally{S.battle=null;S.records=[];S.inventory=[]}};

// ══════ Kampffenster ══════
// Hunde und Menschen zeigt fangkampf.js (Platz, Kampftafel, Nahaufnahmen, Rückzug, Schlusstafel); Aufbau, Regeln, Ergebnis und Worte kommen von hier
A.start=function(a,K){var boot=D.getElementById('kfBoot'),em=boot&&boot.querySelector('em');if(em)em.textContent=a.bt.worte.laedt;if(a.bt.art==='hahn')return hahnFenster(a,K,boot);
 return ['nachtkampf','fangplatz','fangtier','fangtier/wolf','fangkampf'].concat(a.bt.rasend?['bosskampf']:[]).reduce(function(p,f){return p.then(function(){return K.hole(f)})},Promise.resolve()).then(function(){var F=FT(),FK=G.AT3FANGKAMPF,X={a:a,fenster:1},b=Object.assign(kopie(a),{spec:spec(a),ohneFernrohr:1,fang:{},tiere:[]}),W=a.bt.worte;
  var M=G.MG,mal=M.drawRex;M.drawRex=function(c,x){if(!x||!x.dog||!x.fled&&!x.submit)return mal.apply(this,arguments);var f=c.fillText;c.fillText=function(t,x0,y0){return f.call(c,x.submit?W.ruf.genug:W.ruf.weg,x0,y0)};try{return mal.apply(this,arguments)}finally{delete c.fillText}};      // 1.0 schreibt „unterwirft sich“ über den Hund
  F.bau=function(s){return baue(X,s)};F.ergebnis=function(){return ergebnis(X,!!FK.stand().rueckzug)};
  F.ausgang=function(e){return{a:e.ausgang==='rueckzug'?'verloren':e.ausgang,tiere:e.einheiten.filter(function(u){return u.team===1}).map(function(u){return{key:u.key,a:u.art==='dog'?u.weg?'weg':u.aufgabe?'genug':'steht':u.tot?'tot':u.unten?'unten':'steht'}})}};
  return FK.start(b,{v:K.v,hole:K.hole,vor:function(x){return Promise.resolve(K.vor(x)).then(function(){var T=FK.stand().TX;T.gegner=W.gegner;T.rueckruf=W.rueckruf;T.rueckfrage=W.rueckfrage;T.genug=W.genug;T.welt=W.weiter;Object.assign(T.a,W.aus);T.tier=W.sie;Object.assign(T.mann,W.wir)})},
   melde:function(m){if(m.art==='ergebnis'){var e=m.ergebnis;e.ausgang=e.rueckzug?'rueckzug':e.sieger===0?'sieg':'verloren';delete e.wahl;delete e.rueckzug}K.melde(m)}})})};
var HCSS='.hk{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;--nacht:#0e0c0b;--gut:#3b5517;position:fixed;inset:0;z-index:9700;background:var(--nacht);overflow-y:auto;padding:calc(8px + env(safe-area-inset-top)) 8px 0;font:18px/1.2 "AT3 Text",ui-monospace,monospace;color:var(--tinte);text-shadow:none;letter-spacing:0}.hk *{box-sizing:border-box}'+
'.hk-b{width:100%;margin:0 auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:12px 12px 0;min-height:calc(100vh - 8px);display:flex;flex-direction:column}.hk p{margin:0}.hk .hk-e{color:var(--tinte2)}.hk button{font:20px/1.1 "AT3 Text",ui-monospace,monospace;min-height:48px;padding:8px 12px;border:0;border-radius:0;background:var(--papier2);color:var(--tinte);cursor:pointer;text-transform:none;letter-spacing:0;box-shadow:inset -3px -3px 0 var(--tinte2),inset 3px 3px 0 var(--knopf-an),0 2px 0 var(--nacht)}.hk button.haupt{background:var(--knopf)}'+
'.hk-a{position:sticky;bottom:0;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin:auto -9px 0;padding:8px 9px calc(12px + env(safe-area-inset-bottom));background:var(--papier);border-top:3px solid var(--papier2)}.hk-a button{flex:1 1 auto}.hk [data-d=raus]{display:none}';
function hahnFenster(a,K,boot){var W=a.bt.worte,H,E;return ['hahn/anschluss','hahn/rassen','hahn/dorfplatz'].reduce(function(p,f){return p.then(function(){return K.hole(f)})},Promise.resolve()).then(function(){return Promise.all([fetch('sprache/hahnkampf-en.json?v='+K.v).then(function(r){return r.json()}),G.AT3HAHNAN.sprache()])}).then(function(x){HTX=x[0].t;E=A.rechne(a);H=haehne(a);return G.AT3HAHNAN.bereit(G,[H[0],H[1]])})
 .then(function(){var s=D.createElement('style'),CF=G.CF;s.textContent=HCSS+G.AT3HAHNDORF.CSS;D.head.appendChild(s);stil();if(boot)boot.remove();K.melde({art:'laeuft'});CF.FightEngine=milde(CF.FightEngine);H[2].tx=function(k,w){return HTX[k]==null?k:fuell(HTX[k],w||{})};return G.AT3HAHNDORF.zeigen(H[0],H[1],H[2])})
 .then(function(){var v=D.createElement('div'),T=W.aus[E.ausgang],u=E.einheiten,gesendet=false;v.className='bt';v.id='btTafel';v.style.background='#0e0c0b';      // dahinter liegt sonst die Startseite von 1.0
  v.innerHTML='<div role="dialog" aria-labelledby="btH"><h2 id="btH">'+esc(T[0])+'</h2><p>'+esc(T[1][hash(a.id)%T[1].length])+'</p><ol>'+u.map(function(x){return'<li><b>'+esc(x.name)+'</b><span>'+esc(W.zustand[x.unten?'unten':x.geflohen?'weg':'steht'])+'</span></li>'}).join('')+'</ol><button type="button">'+esc(W.weiter)+'</button></div>';D.body.appendChild(v);
  v.querySelector('button').onclick=function(){if(gesendet)return;gesendet=true;E.angesehen=true;K.melde({art:'ergebnis',ergebnis:E})}})}

// ══════ Weltkern: eigene Tiere, Buchung, Einzug ══════
var TAG=12000,GEH={};
function mod(g,f){if(G[g])return G[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof G.importScripts==='function'){GEH[g]=1;try{G.importScripts(f+Q)}catch(e){}}return G[g]||null}
function TT(){return mod('AT3TIERTRAINING','tiertraining.js')}
function HH(){return mod('AT3HAHNHOF','hahn/hahnhof.js')}
function ALB(){return mod('AT3TIERALBUM','tieralbum.js')}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
A.tiere=function(z){var L={tag:tagVon(z),hunde:[],haehne:[]},T=TT(),H=HH(),N={},d;if(!A.an||!z||!z.gla)return L;if(T&&!T.AUS){d=T.daten(z);(d&&d.tiere||[]).forEach(function(t){N[t.id]=t});
  T._tiere(z).forEach(function(o){if(o.srt!=='hund')return;var t=N[o.id]||{hp:100,grund:''},g=/^(away|pit)$/.test(t.grund)?t.grund:t.hp<Z.bereit?'rest':'';L.hunde.push({id:String(o.id),name:o.name,hp:t.hp,geht:g?0:1,grund:g,klasse:o.klasse,sorte:o.sorte,seed:o.seed,stufe:T.stufeVon(z,o.id)})})}
 if(z.gla.hu&&H&&(d=H.daten(z)))d.haehne.forEach(function(h){var R=null;try{R=mod('AT3HAHN','hahn/rassen.js').voll(null,h.hahn)}catch(e){}L.haehne.push({id:String(h.id),name:R&&R.name||'Rooster',hahn:h.hahn,geht:h.fit?1:0,grund:h.fit?'':'rest'})});return L};
// Wie buchen() in tiertraining.js, dort nur für Übungspaare. Ein Paar von heute mit diesem Hund fällt damit von selbst aus
function bucheHund(z,t){var T=TT(),a=z.gla,S=a.bt,d=tagVon(z),e;if(!T||T.AUS||S&&S.roh||!T._tiere(z).some(function(o){return String(o.id)===t.id&&o.srt==='hund'}))return false;
 if(!S)S=a.bt={format:1,n:0,tag:d,pt:z.tick-d*TAG>=T.ZEIT.MORGEN?d:d-1,t:{},p:[],l:null};if(!Object.prototype.hasOwnProperty.call(S.t,t.id)){if(Object.keys(S.t).length>=64)return false;S.t[t.id]={an:0,hp:100,rest:1000,tag:-1,kb:[0,0,0]}}
 e=S.t[t.id];e.hp=Math.max(Z.unten,Math.min(e.hp,t.hp));e.rest=Math.round(e.rest*(t.s?.93:.96)*1000)/1000;e.kb[t.s?0:1]++;e.tag=d;S.n++;a.zaehler=(a.zaehler|0)+1;return true}
function okTier(t){return !!t&&typeof t.id==='string'&&!!t.id&&t.id.length<=40&&(t.s===0||t.s===1)&&(t.art==='hahn'?!!t.hahn&&typeof t.hahn==='object':t.art==='hund'&&typeof t.hp==='number'&&t.hp>=0&&t.hp<=100)}
A.buche=function(z,L,k){var n=0;if(!A.an||!z||!z.gla)return 0;liste(L).filter(okTier).slice(0,4).forEach(function(t){if(t.art==='hund'){if(bucheHund(z,t))n++;return}var H=HH(),w={q:String(k).slice(0,40),k:String(k).slice(0,40),sieg:t.s,preis:0,tag:tagVon(z),haehne:[{id:t.id,hahn:t.hahn,kills:0}]};if(H&&z.gla.hu&&H.ARTEN.huErgebnis(w)){H.befehl(z,'huErgebnis',w);n++}});return n};
A.welt=function(BQ){if(!BQ||BQ.bo4b)return;BQ.bo4b=1;var f=BQ.befehl;BQ.befehl=function(z,art,w){var L=art==='bqErgebnis'?w&&w.tiere:art==='bqTat'?w&&w.daten&&w.daten.tiere:null,B=z&&z.bq,n=B&&B.m?B.m.n:0,r=f.apply(this,arguments);if(L&&(B=z.bq)&&B.m&&B.m.n>n&&B.m.ok===1)A.buche(z,L,'bq'+w.q+':'+(w.k||w.tat));return r}};
// → {zw, seed} zur heutigen Rassenliste; die Datei des Bosses gibt seed an die Kampfform weiter ({tier:'molar', seed})
var FEST={};A.fest=function(wer){var T=TIER[wer],B=ALB(),t=TT(),i,h;if(FEST[wer])return FEST[wer];if(!T||!T.zw||!B||!t)return T&&T.zw?{zw:T.zw,seed:T.seed}:null;for(i=T.zw;i<T.zw+20000;i++){h=B.hund(i,T.stufe);if(h&&h.rasse===T.sorte&&h.weib)return FEST[wer]={zw:i,seed:t._tiere({gla:{},dwi:{zw:[['x','x',i,T.stufe,0,0]]}})[0].seed}}return{zw:T.zw,seed:T.seed}};
A.einziehen=function(z,wer,start){var T=TIER[wer],a=z&&z.gla,Z0,DW,e,B=ALB();if(!A.an||!T||!T.zw||!a)return'off';if(!a.zg)return'kennels';if(!(z.dwi&&z.dwi.zw)&&!Array.isArray(start))return'start';Z0=z.dwi&&z.dwi.zw||kopie(start);e=['bq-'+wer,T.namen[0],A.fest(wer).zw,T.stufe,0,0];
 if(Z0.some(function(x){return x[0]===e[0]}))return'';if(Z0.length>=6)return'full';if(!z.dwi){DW=mod('AT3DWI','dealwithit.js');z.dwi=DW&&DW.neu?DW.neu():{format:1,o:{},log:[],n:0}}Z0.push(e);z.dwi.zw=Z0;if(B&&a.ce)B.eintragen(z,Object.assign({klasse:'hund'},B.hund(e[2],e[3])));a.zaehler=(a.zaehler|0)+1;return''};
A.Z=Z;A.TIER=TIER;A.meute=meute;A._milde=milde;if(!D&&!NODE&&G.AT3BOSSQUEST)A.welt(G.AT3BOSSQUEST);
G.AT3BOSSTIER=A;if(NODE)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
