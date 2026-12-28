// WAS DIE DATEI TUT: Under the Knife im Spiel (AT3 Schritt TS10, TALENTSCOUT_FAHRPLAN.md): self.AT3SCOUTMESSER. Fabians Arztplan, die Rückfrage vor jedem Schnitt, The Perfect Man als Kette. Zeichnen tut scout/messer.js.
//  auf({heim, pid, seite:'messer'|'perfekt'}) öffnet (heim = wohin Back führt) · zu() · offen() · lage(). Eingänge: „The knife“ in Fabians Übersicht (scout.js wege.messer) und ein Knopf auf der Seite Body des Gladiatormenüs (mann-seiten.js).
// · Gerechnet wird nur im Kampfkern: KA.arztplan und KA.kette (scoutmed.js), 200 Durchläufe in vier Häppchen. Gruppen und Schlösser kommen aus dem Weltkern (kern().scoutDaten), Kette und Einwilligung ebenso (kern().scoutTun, scouttun.js).
// · Hier gefiltert, weil der Kampfkern es nicht kennt: SPEND-Männer bekommen nie einen Eingriff vorgeschlagen, sie spenden nur; Spender sind nur SPEND, volljährig, geprüft, gesund, ungebunden, ungesperrt, kein Liebling, kein Zeichen
//   Talent oder Supertalent; Nachnähen nur für PUSH und nur, wenn das Gold da ist; Annähen nur für PUSH oder die besten drei.
// · Kein Eingriff ohne eigene Rückfrage: auch jeder Schnitt einer Kette fragt noch einmal, mit Namen, allen Ausgängen, Folgen. Beim Ja wird alles neu geprüft (Gruppe, Lage, Gold, bei neuem Datenstand gv auch jede gezeigte Zahl); steht etwas anders da, wird neu gerechnet statt geschnitten.
//   Danach geht die Einwilligung an den Weltkern (tsSchnitt), dann erst öffnet sich das Haus des Medicus.
// · Geschnitten wird nur in den vorhandenen Szenen: Stuhl L4KHSTUHL (waehle, schlag), Tische L4KHOP und L4KHTISCH. An den Tischen geht szene() denselben Weg wie ein Spieler (Stelle, Spender, Do it) und drückt nur, wenn Mann, Stelle und
//   Spender genau stimmen. mache() ruft allein die Szene, darum zählt jeder Eingriff genau einmal: Wer vorher geht, hat nichts getan, wer danach geht, hat das gebuchte Ergebnis.
// · The Exchange: solange AT3EINGRIFF.ARTEN.tausch zu ist (tor(), aus(); TS8.frei), kommt es in keinem Vorschlag, keiner Kette und keinem Text vor.
// · Hinweis #tsz unten auf dem Spielfeld, je Zustand einmal: ein Schritt der Kette wartet auf das Ja, die Kette hat angehalten, sie ist fertig; nach einer Szene „Back to Fabian“. Keine Frist, keine Mahnung.
// Kosten: geschlossen und ohne Kette nichts; mit Kette alle fünf Sekunden eine kleine Frage an den Weltkern. Nichts im Spielstand, im Browser nur, welchen Hinweis man schon sah und die Siegchance beim Start der Kette.
// Notausschalter ?ts10=0, dazu ?ts=0, ?ts4=0, ?ts5=0, ?ts6=0 (lädt dann nicht).
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]ts(4|5|6|10)?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/ludus\/[^/]*$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VS=V?'?v='+V:'';
var LAGER='at3-ts10',LAEUFE=200,HAPPEN=50,TAG=12000,UEBEN=30,NEU=20,ZWEI={annaehen:1,tausch:1},MED={stuhl:1,operation:1,nachnaehen:1,annaehen:1,tausch:1},FERN={bow:1,crossbow:1,javelin:1,throwaxe:1},HAND2={doubleaxe:1,hammer:1,halberd:1,greatsword:1};
var T=null,S=null,P=null,UI=null,OFFEN=false,HEIM=null,SEITE='',PID=0,LAUF=0,LADE=null,FEST={},GESAGT={},PERS={},NAME={},V0=null,PLAN=null,KR=null,ERG=null,TEXT='',TEXTBIS=0,SIG='',UHR=0,LAEUFT=0,HOLT=0,mess={auf:0,rechneMs:0,ketteMs:0,szenen:0,fehler:''};

function spiel(){return root.AT3SPIEL||null}
function kern(){var s=spiel();return s&&s.kern?s.kern():null}
function glad(){var s=spiel();return s&&s.glad||null}
function per(id){var G=glad();return G&&G.per&&G.per[id]||null}
function heute(){var K=kern(),t=K&&K.zustand&&K.zustand.tick|0;return Math.floor(t/TAG)}
function warne(x){mess.fehler=String(x&&x.message||x);if(root.console)console.warn('TS10:',x)}
function w8(ms){return new Promise(function(ok){root.setTimeout(ok,ms)})}
function t(k,w){return String(T&&T[k]!=null?T[k]:k).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
// Vorname; heißt noch einer im Haus so, der ganze Name (mit festem Leerzeichen, damit auch scout/messer.js ihn nicht kürzt): Vor einem Schnitt muss klar sein, wer gemeint ist
function vor(id){var p=per(id),G=glad(),Q=G&&G.per||{},n,v,i;if(p)NAME[id]=p.name;n=String(NAME[id]||'He');v=n.split(' ')[0];for(i in Q)if(+i!==+id&&Q[i]&&String(Q[i].name||'').split(' ')[0]===v)return n.replace(/ /g,'\u00a0');return v}
function zahl(x){return Math.round(x).toLocaleString('en-US')}
function H(){return root.AT3SCOUTUI._}
function teil(art,w){return t((art==='stuhl'?'wert.':'teil.')+String(w||'').split(':')[0])}
function glied(w){return t(/^[lr](t|sh|f)$/.test(String(w).split(':')[0])?'glied.bein':'glied.arm')}
function merk(o){try{var x=JSON.parse(root.localStorage.getItem(LAGER)||'{}')||{};if(o){for(var k in o)x[k]=o[k];root.localStorage.setItem(LAGER,JSON.stringify(x))}return x}catch(e){return o||{}}}

// ══════ Laden ══════
function skript(src,da){return new Promise(function(ok,no){if(da())return ok();var s=D.createElement('script');s.src=BASIS+src+VS;s.onload=function(){ok()};s.onerror=function(){no(new Error(src))};D.head.appendChild(s)})}
function json(n){return root.fetch(BASIS+'sprache/'+n+'.json'+VS).then(function(r){if(!r.ok)throw new Error(n);return r.json()})}
function laden(){return LADE||(LADE=Promise.all([json('scout-en'),json('scout-sprueche-en'),json('scout-messer-en'),skript('eingriff.js',function(){return root.AT3EINGRIFF}),skript('scout/messer.js',function(){return root.AT3SCOUTUI&&root.AT3SCOUTUI.messer}),
  skript('kampfchance.js',function(){return root.AT3CHANCE}),skript('arenastufe.js',function(){return root.AT3ARENASTUFE}),skript('ludus/kellerplan.js',function(){return root.L4KPLAN})]).then(function(r){return skript('scoutrat.js',function(){return root.AT3SCOUTRAT}).then(function(){T=Object.assign({},r[0].texte,r[2].texte);S=Object.assign({},r[1].texte,r[2].sprueche);stil();return true})}).catch(function(e){LADE=null;throw e}))}
function E(){return root.AT3EINGRIFF}
function tauschOffen(){var A=E()&&E().ARTEN.tausch;return !!A&&!(A.aus&&A.aus())&&!(A.tor&&!A.tor())}
function KA(){return spiel().lf.anschluss()}
function kv(){return V||spiel().lf.V}
function tun(was){var K=kern();return K&&K.scoutTun?K.scoutTun({was:was}):Promise.resolve(null)}

// ══════ Rechnen ══════ alles frisch: Kaderblick aus dem Weltkern, volle Daten in einer Frage, Vorschläge aus dem Kampfkern
function kader(){var K=kern();return K.scoutDaten().then(function(B){if(!B||!B.leute)throw new Error('kein Kaderblick');var ids=B.leute.map(function(m){NAME[m.id]=m.name;return m.id});if(!ids.length)return{B:B,L:{},tag:B.tag,spital:0,gold:0};
 return K.glaDaten({eingriff:{art:'stuhl',pids:ids}}).then(function(d){var L={};if(!d)throw new Error('keine Daten');d.liste.forEach(function(e){var g=e.g;L[e.pid]=e;PERS[e.pid]={g:g,alter:Math.round(g.age),cm:Math.round(g.height),kg:Math.round(g.weight),talent:e.u?'?':Math.round(g.potential)}});return{B:B,L:L,tag:d.tag,spital:d.spital,gold:d.gold}})})}
function mann(X,id){return X.B.leute.filter(function(m){return m.id===id})[0]||null}
function geprueft(X,id){var e=X.L[id],m=mann(X,id);return !!e&&!e.u&&!!m&&m.gr!=='offen'}
// Wem ein Glied fehlt oder wer zu viel Dauerschaden hat, liegt ohne Medicus für immer (krankenhaus.js: tage < 0). Er ist für Tisch und Nadel trotzdem zu haben, nur nicht für den Stuhl
function liegt(id){var b=per(id)&&per(id).bett;return !!(b&&b.tage<0&&!(b.ruhe>0))}
function frei(X,id,art){var e=X.L[id],m=mann(X,id);return geprueft(X,id)&&!e.grund&&(!m.lage||m.lage==='bed'&&!!art&&art!=='stuhl'&&liegt(id))}
function darfSpenden(X,id){var m=mann(X,id),e=X.L[id],Z=m&&m.zeichen||{};return frei(X,id)&&m.gr==='spend'&&e.g.age>=18&&!m.lieb&&!m.zu.length&&!(Z.von!=='fabian'&&(Z.ist==='talent'||Z.ist==='super'))}
function fehlt(g){for(var k in g.body)if(g.body[k].missing)return true;return false}
function beste3(X){return X.B.leute.filter(function(m){return geprueft(X,m.id)}).sort(function(a,b){return b.pot-a.pot}).slice(0,3).map(function(m){return m.id})}
function darf(X,v){var m=mann(X,v.pid);if(!m||!frei(X,v.pid,v.art)||m.gr==='spend')return false;if(v.art==='tausch'&&!tauschOffen())return false;if(v.art==='nachnaehen'&&(m.gr!=='push'||v.kosten>X.gold))return false;
 if(ZWEI[v.art])return(m.gr==='push'||beste3(X).indexOf(v.pid)>=0)&&v.spender!=null&&darfSpenden(X,v.spender);return v.kosten<=X.gold}
// Gerechnet wird immer am Ausgeruhten: Während der Bettruhe (dokUntil) verweigert 1.0 das Nachnähen mit einem Fehler. Ob er heute darf, sagt frei()
function wach(g){for(var k in g.body)if(g.body[k].dokUntil){g=JSON.parse(JSON.stringify(g));for(k in g.body)delete g.body[k].dokUntil;break}return g}
// In der Kette zählt die Klasse, in der er wirklich steht (heute = 1), sonst seine beste
function frageKern(X,ids,sp,heute){var best={};ids.concat(sp).forEach(function(i){best[i]=mann(X,i)[heute?'klasse':'best']});return KA().then(function(A){return A.arztplan({leute:ids.concat(sp).map(function(i){return{pid:i,g:wach(X.L[i].g)}}),best:best,spender:sp,tag:X.tag,spital:X.spital},'',kv())})}
// Zwölf Vorschläge gibt der Kampfkern höchstens: Was an zwei Männern geschieht, wird darum eigens gefragt, je Empfänger, sonst fiele es hinten heraus. nur = ein Mann genügt
function plane(X,nur){var t0=root.performance.now(),ids=X.B.leute.filter(function(m){return m.gr!=='spend'&&frei(X,m.id,'tisch')&&(!nur||m.id===nur)}).map(function(m){return m.id}),sp=X.B.leute.filter(function(m){return darfSpenden(X,m.id)}).map(function(m){return m.id}),b3=beste3(X),F=[],R=[];
 if(ids.length)F.push(function(){return frageKern(X,ids,[]).then(function(L){R=R.concat(L)})});
 if(sp.length)ids.filter(function(i){var m=mann(X,i);return(m.gr==='push'||b3.indexOf(i)>=0)&&(fehlt(X.L[i].g)||tauschOffen()&&b3.indexOf(i)>=0)}).slice(0,3).forEach(function(i){F.push(function(){return frageKern(X,[i],sp).then(function(L){R=R.concat(L.filter(function(v){return v.pid===i&&ZWEI[v.art]}))})})});
 return F.reduce(function(p,f){return p.then(f)},Promise.resolve()).then(function(){mess.rechneMs=root.performance.now()-t0;return R.filter(function(v){v.gv=X.L[v.pid].gv;v.gvs=v.spender!=null?X.L[v.spender].gv:null;return darf(X,v)})})}

// ── Kette: Waffe und Klasse, Ausrüstung, Training, Veteran, dann erst der Medicus ──
function hand(g){var e=g.enemyGear||{};return e.secondary&&!FERN[e.secondary.def]?e.secondary:e.weapon&&e.weapon.def!=='net'?e.weapon:null}
// Gedachte Waffe bei gleicher Güte, wie talentscout.js mit()
function mit(g,def,rolle){var n=JSON.parse(JSON.stringify(g)),e=n.enemyGear||(n.enemyGear={}),a=hand(n),it;if(rolle)n.role=rolle;if(!def||a&&a.def===def)return n;it={id:'ts',kind:'weapon',def:def,q:a?a.q:1,durability:a?a.durability:100,maxDurability:a?a.maxDurability:100,up:a&&a.up||{sharp:0,durable:0,balance:0,penetration:0}};
 if(a&&a.forgeQuality)it.forgeQuality=a.forgeQuality;if(FERN[def]){it.lb=50;e.weapon=it;e.secondary=null;e.shield=null}else{e.secondary=it;if(e.weapon===a)e.weapon=null;if(HAND2[def])e.shield=null}return n}
function laeufe(w){return KA().then(function(A){var R=null,ab=0;function weiter(){return A.kette(Object.assign({},w,{laeufe:HAPPEN,ab:ab,roh:1}),'',kv()).then(function(K){if(!R)R=K;else K.forEach(function(z,i){if(z.proben&&R[i]&&R[i].proben)R[i].proben=R[i].proben.concat(z.proben)});ab+=HAPPEN;return K.length&&K.some(function(z){return z.proben})&&ab<LAEUFE?weiter():R})}
 return weiter()}).then(function(R){(R||[]).forEach(function(z){if(!z.proben)return;var L=z.proben.slice().sort(function(a,b){return a-b}),n=L.length;z.mitte=L.reduce(function(a,b){return a+b},0)/n/1000;z.unten=L[Math.floor((n-1)*.1)]/1000;z.oben=L[Math.ceil((n-1)*.9)]/1000;delete z.proben});return R||[]})}
function pz(x){return Math.round(x*100)}
function vetZiel(g){var f=g.fights|0,o={stats:g.stats,fights:f},b=E().STUHL.failMin+1e-9;for(;f<1000;f++){o.fights=f;if(E().risiko(o)<=b)break}return{ist:g.fights|0,soll:f,da:f===(g.fights|0)}}
// Wer liegt, muss zuerst auf den Tisch, sonst wartet jeder andere Schritt ewig: der Mann nach einem gelungenen Eingriff (echte Regel, KA.eingriff an Kopien) ist dann der Anfang der Leiter. → {v, g} | null
// Ebenso eine schiefe Naht, wenn das Gold da ist: gerade annähen kostet nur Gold, und KK.kette bricht ab, wenn schiefe Naht und Operation dieselbe Stelle meinen (scoutmed.js, Fund TS10). Ohne Gold rechnet die Leiter an einer Kopie ohne die Marke.
function naht(g){for(var k in g.body)if(!g.body[k].missing&&g.body[k].graft&&g.body[k].graft.kind==='crooked')return true;return false}
function ohneNaht(g){if(!naht(g))return g;g=JSON.parse(JSON.stringify(g));for(var k in g.body)if(g.body[k].graft)delete g.body[k].graft;return g}
function naehbar(X,id){return naht(X.L[id].g)&&X.gold>=E().ARTEN.nachnaehen.kosten}
function zuerst(X,id,sp){var art=naehbar(X,id)?'nachnaehen':fehlt(X.L[id].g)?'annaehen':'operation';if(art!=='annaehen')sp=[];return frageKern(X,[id],sp.map(function(d){return d.pid}),1).then(function(L){var v=L.filter(function(q){return q.pid===id&&q.art===art&&q.plus>0})[0];if(!v)return null;
 return KA().then(function(A){var n=0;function wurf(){return A.eingriff({art:art,gs:[wach(X.L[id].g)].concat(v.spender!=null?[wach(X.L[v.spender].g)]:[]),wahl:v.wahl,tag:X.tag,seed:++n*7919,spital:X.spital},'',kv()).then(function(r){return r.ausgang==='ok'||r.ausgang==='fixed'?r:n<40?wurf():null})}return wurf()}).then(function(r){if(!r)return null;var g=r.gs[0],k,q;for(k in g.body){q=g.body[k];if(q.missing)continue;q.hp=100-(q.chronic||0);q.pain=0;q.bleed=0;q.fracture=null;q.internal=null}g.blood=100;g.fatigue=0;return{v:v,g:ohneNaht(g)}})})}
// → {id, R:[{art, p, unten, oben, risiko, tage, wahl, spender, nimm, …}], S:[Schritte für tsKette]}
function leiter(X,id){var t0=root.performance.now(),m=mann(X,id),g=wach(X.L[id].g),sp=X.B.leute.filter(function(q){return q.id!==id&&darfSpenden(X,q.id)}).map(function(q){return{pid:q.id,g:X.L[q.id].g}}),kl=m.neu&&m.neu.klasse||null,wf=m.neu&&m.neu.waffe||null;if(!(fehlt(g)||tauschOffen()))sp=[];
 var L0=liegt(id)||fehlt(g);      // ohne Glied liegt er spätestens nach der Bettruhe für immer
 return(L0||naehbar(X,id)?zuerst(X,id,sp).then(function(z){return z||(L0?{nie:1}:null)}):Promise.resolve(null)).then(function(Z0){if(Z0&&Z0.nie)return{id:id,nie:1};var G0=Z0?Z0.g:ohneNaht(g);if(Z0&&!tauschOffen())sp=[];return kern().scoutDaten(id).then(function(q){if(kl&&!wf){(q&&q.klassen||[]).forEach(function(k){if(k.r===kl)wf=k.w})}var g1=mit(G0,wf,kl),w={g:g1,best:kl||m.klasse,spender:sp,tag:X.tag,spital:X.spital},R=[];
  return KA().then(function(A){return A.kette({g:ohneNaht(g),best:m.best,laeufe:1,tag:X.tag,spital:X.spital},'',kv())}).then(function(K0){if(!K0.length)return null;return Promise.all([laeufe(w),Z0?KA().then(function(A){return A.kette({g:G0,best:m.klasse,laeufe:1,tag:X.tag,spital:X.spital},'',kv())}):null]).then(function(KZ){var K=KZ[0];
   R.push({art:'heute',p:K0[0].mitte,waffe:m.waffe});if(Z0)R.push({art:Z0.v.art,p:KZ[1][0].mitte,nimm:1,zuerst:1,risiko:Z0.v.chance.schaden,tage:Z0.v.tage,wahl:Z0.v.wahl,spender:Z0.v.spender});if(kl||wf)R.push({art:kl?'klasse':'waffe',p:K[0].mitte,nimm:1,klasse:kl,waffe:wf,von:m.waffe});
   K.slice(1).forEach(function(z){if(z.schritt==='tausch'&&!tauschOffen())return;var v=R[R.length-1].p,d=z.mitte-v,o={art:z.schritt,p:z.mitte,unten:z.unten,oben:z.oben,risiko:z.risiko,tage:z.tage,wahl:z.wahl,spender:z.spender==null?null:z.spender,nimm:!MED[z.schritt]};
    if(o.art==='stuhl'){o.nimm=z.rat==='go'&&d>=.005;o.vet=vetZiel(g);if(o.nimm&&!o.vet.da)R.push({art:'veteran',nimm:1,vet:o.vet,p:null})}else if(MED[o.art])o.nimm=o.art!=='tausch'&&d>=.005&&(o.art!=='nachnaehen'||X.gold>=E().ARTEN.nachnaehen.kosten);o.d=d;
    if(o.art==='veteran')return;o.vorher=v;R.push(o)});
   for(var i=1;i<R.length;i++)if(R[i].p==null)R[i].p0=R[i-1].p;
   var tr=null;try{tr=root.AT3SCOUTRAT.training(g1,kl||m.klasse,UEBEN)}catch(e){warne(e)}var zu=root.L4KPLAN&&root.L4KPLAN.ZU||{},b=(tr&&tr.bereiche||[]).filter(function(x){return !zu[x]}).slice(0,2),eigen=m.zu.indexOf('training')>=0||!b.length,St=[];
   function ueb(n){St.push(eigen?{art:'warte',tage:n}:{art:'training',nach:b,tage:n})}
   R.forEach(function(r){r.eigen=eigen;r.b=b;if(!r.nimm)return;if(r.art==='klasse'){St.push({art:'klasse',nach:r.klasse});if(r.waffe)St.push({art:'waffe',nach:r.waffe})}else if(r.art==='waffe')St.push({art:'waffe',nach:r.waffe});else if(r.art==='gear'||r.art==='veteran')St.push({art:r.art});else if(r.art==='training')ueb(UEBEN);
    else{St.push(ZWEI[r.art]?{art:r.art,wahl:r.wahl,spender:r.spender}:{art:r.art,wahl:r.wahl});if(r.art==='stuhl')ueb(NEU)}});      // nach dem Stuhl: 10 Tage Bett, Prüfung, dann erst zählt die Übung; so sieht die Kette einen schlechteren Wert, bevor sie weitergeht
   mess.ketteMs=root.performance.now()-t0;return{id:id,gv:X.L[id].gv,R:R,S:St,eigen:eigen,b:b,klasse:kl,waffe:wf}})})})})}
function chance5(X,id){var e=X.L[id],c;if(!e||e.u||!geprueft(X,id))return null;c=root.AT3CHANCE.schaetze([{g:e.g,id:id,u:e.u}],5);return c&&!c.unbekannt?c.sieg:null}

// ══════ Rahmen ══════
function stil(){if(D.getElementById('ts10Css'))return;var c=D.createElement('style');c.id='ts10Css';c.textContent=
 'html.gmvoll #ludus4{z-index:45}html.gmvoll :is(#vbMenuKnopf,#vbLudusKnopf){visibility:hidden}#tsk:not([hidden]){position:fixed;inset:0;z-index:9;background:#2c1c12;outline:0;box-sizing:border-box;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#tsk>div{position:relative;height:100%}'+
 '#tsz{position:absolute;left:8px;right:8px;top:calc(62px + env(safe-area-inset-top));max-width:440px;margin:0 auto;z-index:8;display:flex;align-items:center;gap:9px;padding:5px;box-sizing:border-box;background:#d8c499;color:#24140a;border:3px solid #412614;box-shadow:inset 0 0 0 2px #b49c6c,0 4px 0 #0009;font:20px/1.05 "AT3 Text",monospace}#tsz[hidden]{display:none}#tsz i{flex:none;width:60px;height:46px;box-sizing:border-box;border:3px solid #8a6a34;background:url("'+BASIS+'scout/fabian.png'+VS+'") -52px -27px no-repeat #33291f;image-rendering:pixelated}#tsz span{flex:1;min-width:0}'+
 '#tsz button{font:inherit;min-height:46px;min-width:46px;padding:3px 10px;color:#24140a;background:#c09a6c;border:3px solid;border-color:#f6ecd0 #5f3d23 #5f3d23 #f6ecd0;border-radius:0;cursor:pointer;touch-action:manipulation}#tsz button.rot{background:#8e1f2a;color:#fff4d8;border-color:#d8b04a #5d0b07 #5d0b07 #d8b04a}'+
 '@media (min-width:900px) and (min-height:560px){#tsk:not([hidden]){inset:8px 8px 8px auto;width:460px;border:3px solid #412614;box-shadow:0 0 0 3px #0e0c0b;padding:0}}';D.head.appendChild(c)}
function bauen(){if(P)return true;var L=D.getElementById('ludus4');if(!L)return false;P=D.createElement('div');P.id='tsk';P.hidden=true;P.tabIndex=-1;P.setAttribute('role','dialog');P.setAttribute('aria-label',t('messer.titel'));P.appendChild(D.createElement('div'));L.appendChild(P);
 D.addEventListener('keydown',function(e){if(e.key==='Escape'&&OFFEN&&!e.defaultPrevented){e.preventDefault();zurueck()}});var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.dazu){K.dazu('#tsk',function(){if(OFFEN)zu()});if(K.beobachte)K.beobachte(P)}
 root.addEventListener('ludus4:unten',function(){if(OFFEN)zu()});return true}
function ruhe(an){var M=root.AT3MANN;if(M&&M.ruhe)M.ruhe(an)}
function rolle(){return P.querySelector('.ts-rolle')}
function setze(s,f,y){var alt=UI;if(SEITE!==s)FEST={};SEITE=s;if(alt)alt.weg();UI=f(P.firstChild,opt());var r=rolle();if(r)r.scrollTop=y||0}
function opt(){return{T:T,S:S,basis:BASIS,v:V,tag:heute(),still:stillHeute(),gesagt:GESAGT,fest:FEST,nur:PID,name:vor,person:function(id){return PERS[id]||null},los:los,
 sammler:function(lebt){return root.AT3GESICHT.sammler({ka:KA,v:kv(),still:lebt})}}}
function stillHeute(){var A=root.AT3SCOUTSEITE;try{return A&&A.lage?A.lage().still:0}catch(e){return 0}}
function da(){return !!(kern()&&kern().scoutTun&&glad()&&root.L4KRANKENHAUS&&root.L4U&&root.AT3GESICHT&&D.getElementById('ludus4'))}
function auf(o){if(!da())return Promise.resolve(false);o=o||{};return laden().then(function(){if(!E()||E().AUS||!bauen())return false;var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.zu)K.zu();[].forEach.call(D.querySelectorAll('#ludus4 .l4rahmen>.l4karte'),function(e){e.hidden=true});
  HEIM=o.heim||null;PID=o.pid|0;TEXT='';ERG=o.erg||null;OFFEN=true;P.hidden=false;hinweisWeg();ruhe(true);mess.auf++;SEITE='';setze('warte',function(z,q){return root.AT3SCOUTUI.warte(z,t(o.seite==='perfekt'?'perfekt.titel':'messer.titel'),q)});
  clearInterval(UHR);UHR=setInterval(blick,1000);P.focus({preventScroll:true});(o.seite==='perfekt'?perfekt(PID):messer()).catch(stoerung);return true}).catch(function(e){warne(e);return false})}
function stoerung(e){warne(e);if(OFFEN&&SEITE==='warte')zurueck()}
function verdecke(){OFFEN=false;LAUF++;clearInterval(UHR);if(UI){UI.weg();UI=null}if(P)P.hidden=true;SEITE=''}
function zu(){if(!OFFEN)return;verdecke();HEIM=null;ruhe(false)}
function zurueck(){if(SEITE==='frage'){zurFrage(false);return}if(SEITE==='perfekt'&&KR&&KR.vonMesser){KR=null;PID=0;messer().catch(stoerung);return}var h=HEIM;zu();if(h)h()}
// Neuer Tag oder etwas an den Leuten hat sich geändert: neu rechnen, an derselben Stelle. Die Rückfrage bleibt stehen, sie prüft beim Ja selbst
function sig(){var G=glad(),Q=G&&G.per||{};return heute()+'|'+Object.keys(Q).map(function(i){var p=Q[i];return i+'.'+(p.gv|0)+(p.u?'?':'')+(p.ruht?'r':'')}).join()+JSON.stringify(kern().zustand.scout&&kern().zustand.scout.kette||0)}
function blick(){if(!OFFEN||LAEUFT||HOLT||SEITE!=='messer'&&SEITE!=='perfekt')return;var s=sig();if(s===SIG)return;var y=rolle().scrollTop;(SEITE==='messer'?messer(y):perfekt(PID,y)).catch(warne)}

// Ein Satz an den Spieler bleibt sechs Sekunden, auch wenn die Seite inzwischen neu gerechnet wird
function sagen(x){TEXT=x;TEXTBIS=root.performance.now()+6000}
function vergessen(){if(TEXT&&root.performance.now()>TEXTBIS)TEXT=''}

// ══════ Under the Knife ══════
function messer(y){var nr=++LAUF;SIG=sig();return Promise.all([kader(),tun('stand')]).then(function(r){var X=r[0],K=r[1]&&r[1].kette,kp=K&&!K.halt?K.pid:0,id=PID,m=id&&mann(X,id),nt='';
  if(kp)X.B.leute.forEach(function(q){if(q.id===kp&&!q.lage)q.lage='goal'});      // ihn schneidet nur seine Kette
  return plane(X).then(function(L){if(nr!==LAUF||!OFFEN)return;V0=X;PLAN=L;var A=root.AT3SCOUTUI.messer.auswahl(L,id),hat=A.ja.concat(A.nein).some(function(v){return v.pid===id});
   if(m&&!hat&&!(ERG&&ERG.pid===id))nt=t(id===kp?'messer.kette':!geprueft(X,id)?'messer.unbekannt':!frei(X,id,'tisch')?'messer.bett':'messer.keinfuer',{n:vor(id)});if(TEXT)nt=TEXT+(nt?' '+nt:'');vergessen();
   setze('messer',function(z,o){o.nurText=nt;o.nachher=ERG?ergText(ERG):null;o.perfekt=1;return root.AT3SCOUTUI.messer(z,L,o)},y)})})}
function ergText(e){var k='erg.'+e.art+'.'+e.ausgang,w={n:vor(e.pid),sp:e.spender?vor(e.spender):'',t:teil(e.art,e.wahl),g:glied(e.wahl),d:e.tage};if(T[k]==null)return null;return{c:/fail|worse|ab|crooked/.test(e.ausgang)?'schlecht':e.ausgang==='ok'&&e.art!=='stuhl'||e.ausgang==='fixed'?'gut':'',kopf:t(k,w),text:t(k+'.t',w)}}

// ══════ Rückfrage ══════
var FR=null;
function pzt(x){var p=x*100;return p>0&&p<1?'<1 %':'~'+Math.round(p)+' %'}
// v = Vorschlag aus dem Kampfkern (Chancen aus eingriffInfo), kette = Schritt einer laufenden Kette. zurueckZu führt nach einem Nein weiter
function frage(v,kette,zurueckZu){FR={v:v,kette:kette||null,her:zurueckZu};var a=v.art,zwei=v.spender!=null,c=v.chance,F=H().FARBE,W={n:vor(v.pid),name:vor(v.pid),sp:zwei?vor(v.spender):'',t:teil(a,v.wahl),g:glied(v.wahl),d:v.tage,k:zahl(v.kosten),alt:v.jetzt,neu:Math.round(v.erwartet),a:Math.round(v.von),b:Math.round(v.bis),p:H().pz(c.schaden)},ta=a==='tausch'?'annaehen':a,Z=[];
 function z(cl,p){if(p>0)Z.push({c:cl,p:pzt(p),kopf:t('aus.'+ta+'.'+cl,W),text:t('aus.'+ta+'.'+cl+'.t',W)})}
 if(ZWEI[a]||a==='nachnaehen'){z('gut',c.gut+c.gleich);if(ZWEI[a])z('schlecht',c.schlecht)}else{z('gut',c.gut);z('gleich',a==='stuhl'?c.gleich+c.schlecht:c.gleich)}if(a!=='nachnaehen')z('schaden',c.schaden);
 var L=[t('fest.bett',W)];if(zwei)L.push(t('fest.spender',W));if(a==='tausch')L.push(t('fest.tauschglied',W));if(a==='stuhl')L.push(t('fest.pruefung',W));L.push(t(v.kosten?'fest.gold':'fest.ohnegold',W));
 setze('frage',function(e,o){return root.AT3SCOUTUI.frage(e,{titel:t('frage.titel'),rechts:null,leute:(zwei?[{id:v.spender,farbe:F.spend}]:[]).concat({id:v.pid,farbe:zwei?'#d8b04a':null}),name:t('frage.'+a,W),unter:t('frage.'+a+'.u',W),aus:Z,fest:L,folge:t('frage.nie'),rat:v.rat,satz:t('satz.'+v.satz[0],v.satz[1]),
  nein:t(zwei?'frage.nein2':'frage.nein',W),ja:t('schnitt.'+a,W),klein:t('schnitt.r.'+a,W)},o)})}
function ketteFrage(){var K=KR,W={n:vor(K.id)},R=K.R,e=R.filter(function(r){return r.nimm&&r.p!=null}).pop(),Z=[],L=[];FR={kette0:1};
 Z.push({c:'gut',p:'~'+pz(e.p)+' %',kopf:t('kette.aus.gut'),text:t('kette.aus.gut.t',{a:pz(R[0].p)})});R.forEach(function(r){if(r.nimm&&MED[r.art]&&r.risiko>0&&T['kette.aus.'+r.art])Z.push({c:'schaden',p:pzt(r.risiko),kopf:t('kette.aus.'+r.art),text:t('kette.aus.'+r.art+'.t',{t:teil(r.art,r.wahl),sp:r.spender?vor(r.spender):''})})});
 if(K.klasse)L.push(t('kette.fest.klasse',{k:H().ein(t('klasse.'+K.klasse)),w:H().mitWaffe({T:T},K.waffe)}));else if(K.waffe)L.push(t('kette.fest.waffe',{w:t('waffe.'+K.waffe)}));
 L.push(K.eigen?t('kette.fest.eigen'):t('kette.fest.training',{b:K.b.map(function(x){return t('bereich.'+x)}).join(t('und'))}),t('kette.fest.lieb'));if(K.S.some(function(s){return MED[s.art]}))L.push(t('kette.fest.halt'));L.push(t('kette.fest.einzeln'));
 setze('frage',function(z,o){return root.AT3SCOUTUI.frage(z,{titel:t('frage.titel'),leute:[{id:K.id,farbe:'#d8b04a'}],name:t('kette.frage',W),unter:t('kette.frage.u'),aus:Z,fest:L,nein:t('frage.nein',W),ja:t('kette.ja',W),klein:t('kette.ja.k')},o)})}
function zurFrage(ja){var f=FR;if(!f||LAEUFT)return;if(!ja){FR=null;if(f.kette||f.kette0)perfekt(PID).catch(stoerung);else messer().catch(stoerung);return}if(f.kette0)ketteLos();else schneide(f)}
function q0(){return('m'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)).slice(0,20)}
function bis(f,ms){var e=root.performance.now()+ms;return(function wart(){return Promise.resolve(f()).then(function(x){return x||(root.performance.now()>e?null:w8(120).then(wart))})})()}
function gezeigt(v){var c=v.chance;return JSON.stringify([v.art,v.wahl,v.spender==null?0:v.spender,v.rat,v.kosten,v.tage,Math.round(v.jetzt),Math.round(v.erwartet),v.von,v.bis].concat([c.gut,c.gleich,c.schlecht,c.schaden].map(pzt)))}
// Das Ja: alles noch einmal prüfen, Einwilligung an den Weltkern, dann die Szene
function schneide(f){var v=f.v,s=f.kette;LAEUFT=1;[].forEach.call(P.querySelectorAll('.ts-fuss button'),function(b){b.disabled=true});
 function nein(x){LAEUFT=0;FR=null;sagen(x);if(!OFFEN)return;return s?perfekt(v.pid):messer()}
 return Promise.all([kader(),tun('stand')]).then(function(r){var X=r[0],K=r[1]&&r[1].kette,e=X.L[v.pid],d=v.spender!=null?X.L[v.spender]:null,neu=!e||(e.gv|0)!==(v.gv|0)||d&&(d.gv|0)!==(v.gvs|0),gut=e&&(v.spender==null||d)&&frei(X,v.pid,v.art)&&v.kosten<=X.gold&&(s||darf(X,v))&&(v.spender==null||darfSpenden(X,v.spender))&&(v.art!=='tausch'||tauschOffen());
   if(s)gut=gut&&K&&!K.halt&&K.pid===v.pid&&K.schritt===s.nr&&K.S[K.schritt].art===v.art&&K.S[K.schritt].wahl===v.wahl;else gut=gut&&!(K&&!K.halt&&K.pid===v.pid);
   if(!gut)return nein(t('messer.anders'));
   // Übung oder Ausrüstung ändern den Datenstand jeden Tag: Dann wird neu gerechnet, und das Ja gilt nur, wenn alles, was auf der Seite stand, noch genau so dasteht
   return(neu?frageKern(X,[v.pid],v.spender!=null?[v.spender]:[],s?1:0).then(function(L){return L.some(function(q){return q.pid===v.pid&&gezeigt(q)===gezeigt(v)})}):Promise.resolve(true)).then(function(gleich){if(!gleich)return nein(t('messer.anders'));
   var allein=s&&v.spender==null,q=q0();if(!allein)kern().befehl('tsSchnitt',{q:q,pid:v.pid,spender:v.spender==null?undefined:v.spender,wahl:v.wahl,art:v.art});
   return bis(function(){return s&&!allein?tun('stand').then(function(x){var j=x&&x.kette&&x.kette.ja;return j&&j.spender===v.spender&&j.wahl===v.wahl}):s?bereit(X,K,null)?1:tun('faellig').then(function(x){return x&&x.pid===v.pid&&x.art===v.art&&x.wahl===v.wahl}):tun('stand').then(function(x){return x&&x.ja&&x.ja.q===q})},8000).then(function(ok){if(!ok)return nein(t('messer.nichtdurch'));
    var pid=v.pid;FR=null;verdecke();HEIM=null;ruhe(false);PID=pid;return szene(v,s?'perfekt':'messer')})})}).catch(function(e){warne(e);return nein(t('messer.nichtdurch'))}).then(function(){LAEUFT=0})}

// ══════ Die Szene beim Medicus ══════ → true, sobald dort „Do it“ gedrückt ist
function etage(id){var Q=root.L4KRANKENHAUS,U=root.L4U;if(!Q.gehe(id))return Promise.resolve(false);if(!Q.offen()&&!U.oeffne('krankenhaus'))return Promise.resolve(false);return bis(function(){return Q.instanz()&&Q.etage()===id},15000).then(function(x){return x?w8(80).then(function(){return true}):false})}
function szene(v,seite){var n0=(glad().ei||{}).n|0;mess.szenen++;return etage(v.art==='stuhl'?'shop':'hall').then(function(ok){if(!ok){hinweis('zu|'+v.pid,t('messer.zu'),{pid:v.pid,seite:seite});return false}return vorstellung().then(function(){return v.art==='stuhl'?amStuhl(v):amTisch(v)})}).then(function(ok){if(ok)nachher(v,n0,seite);return !!ok})}
// Beim allerersten Besuch stellt sich der Doktor vor (KH10): die Szene wartet, bis er fertig ist
function vorstellung(){var I=root.L4KHINTRO;function l(){try{return !!(I&&I.laeuft&&I.laeuft())}catch(e){return false}}return l()?bis(function(){return !l()},600000):Promise.resolve()}
function amStuhl(v){var C=root.L4KHSTUHL,Q=root.L4KRANKENHAUS;if(!C)return Promise.resolve(false);var G=C.gast();if(G&&G.laeuft)return Promise.resolve(false);
 return Promise.resolve(C.waehle(v.pid)).then(function(ok){G=C.gast();if(!ok||!G||G.pid!==v.pid||!G.I.werte.some(function(w){return w.key===v.wahl}))return false;G.key=G.von=v.wahl;
  function meiner(){return C.gast()===G&&Q.etage()==='shop'}
  return bis(function(){return !meiner()?'weg':G.f.z==='sitzt'&&C.fenster()&&C.fenster().dataset.seite==='stuhl'?'da':null},60000).then(function(x){return x==='da'?w8(1100):null}).then(function(){var f=C.fenster();if(!meiner()||!f||f.dataset.seite!=='stuhl'||G.key!==v.wahl||G.laeuft||G.erg)return false;C.schlag();return true})})}      // wer inzwischen aufsteht oder einen anderen Wert antippt, hat es sich anders überlegt
// Beide Tische: dieselben Knöpfe wie ein Spieler. Gedrückt wird nur, wenn die Karte genau diesen Mann, diese Stelle und diesen Spender zeigt
function amTisch(v){var op=v.art==='operation',X=op?root.L4KHOP:root.L4KHTISCH,att=op?'data-ko':'data-kt',w=String(v.wahl).split(':'),letzt='';if(!X||!X.oeffne(v.pid,v.art))return Promise.resolve(false);
 function knopf(k){return D.querySelector('#ludus4 .l4karte.khKarte ['+att+'="'+k+'"]')}function druck(b){if(!b||b.disabled||b===letzt)return null;letzt=b;b.click();return null}
 return bis(function(){var s=X.stand(),f=s.fenster,k=D.querySelector('#ludus4 .l4karte.khKarte');if(s.film||s.wartet)return'weg';if(!f)return'weg';if(!k||k.hidden||f.art!==v.art||(op?f.pid:f.rec)!==v.pid)return null;
   if(f.w!==w[0])return druck(knopf('stelle:'+w[0])||knopf('stueck:'+w[0]));
   if(v.spender!=null&&f.don!==v.spender)return druck(knopf('don:'+v.spender)||knopf('alle'));
   if(v.art==='tausch'&&w[1]&&f.wf!==w[1])return druck(knopf('wf:'+w[1]));
   var L=k.querySelectorAll('.khKnoepfe button');if(k.querySelector('.koListe,.ktListe')||L.length<2)return null;
   return w8(700).then(function(){var g=X.stand().fenster,L2=k.querySelectorAll('.khKnoepfe button');if(!g||(op?g.pid:g.rec)!==v.pid||g.w!==w[0]||v.spender!=null&&g.don!==v.spender||L2[0]!==L[0]||!L[0].isConnected||k.hidden)return'weg';L[0].click();return'da'})},20000).then(function(x){return x==='da'})}
// Gebucht und fertig gespielt (oder weggegangen): Hinweis, der zu Fabian zurückführt
function nachher(v,n0,seite){var G=glad();return bis(function(){var q=(glad()||{}).ei;return q&&(q.n|0)>n0&&q.art===v.art&&q.pids[0]===v.pid?q:null},30000).then(function(q){if(!q||!q.ok)return;var e={art:v.art,pid:v.pid,spender:v.spender,wahl:v.wahl,ausgang:q.ausgang,tage:q.tage};
  return bis(function(){var Q=root.L4KRANKENHAUS;if(!Q.offen())return 1;if(v.art==='stuhl'){var C=root.L4KHSTUHL,g=C.gast(),f=C.fenster();return !g||g.pid!==v.pid||!f}var X=v.art==='operation'?root.L4KHOP:root.L4KHTISCH,s=X.stand();if(s.film||s.wartet)return 0;var k=D.querySelector('#ludus4 .l4karte.khKarte');return !k||k.hidden||!s.fenster},600000).then(function(){hinweis('erg|'+q.n,t('z.zurueck'),{pid:v.pid,seite:seite,erg:e},1)})})}

// ══════ The Perfect Man ══════
function kandidaten(X,id){var L=X.B.leute.filter(function(m){return m.gr==='push'&&geprueft(X,m.id)&&m.lage!=='goal'}).sort(function(a,b){return b.pot-a.pot}),K=L.slice(0,2),m=id&&L.filter(function(q){return q.id===id})[0];if(m&&K.indexOf(m)<0)K[K.length?K.length-1:0]=m;return K.map(function(q){return{id:q.id,name:vor(q.id)}})}
function perfekt(id,y){var nr=++LAUF,vm=SEITE==='messer'||KR&&KR.vonMesser;SIG=sig();return Promise.all([kader(),tun('stand'),tun('faellig')]).then(function(r){if(nr!==LAUF||!OFFEN)return;var X=r[0],St=r[1]||{},K=St.kette,M=merk();V0=X;
  if(K&&!K.halt){PID=K.pid;KR={vonMesser:vm,K:K};laeuft(X,K,r[2],y);return}
  var halt=K&&K.halt?K:null,log=(St.log||[]).filter(function(l){return l[2]==='kette'}).pop(),fertig=!halt&&log&&log[3]==='done'&&M.von&&M.von.pid===log[1]&&!M.von.zu?M.von:null;if(halt)id=halt.pid;else if(fertig&&!id)id=fertig.pid;
  var C=halt||fertig?[{id:id,name:vor(id)}]:kandidaten(X,id);if(!halt&&!fertig&&!C.some(function(c){return c.id===id}))id=C.length?C[0].id:0;PID=id;
  var d={titel:t('perfekt.titel'),rechts:t(halt?'kette.halt':'perfekt.stufe'),kand:C,id:id,name:id?vor(id):'',unter:t('perfekt.unter'),zeilen:[],knoepfe:[],anlass:halt?'halt':fertig?'fertig':'perfekt',melde:null,schluss:''};
  if(!id||!mann(X,id)){d.id=0;d.anlass='zweifel';d.schluss=t('perfekt.keiner');d.knoepfe=[{t:t('knopf.lass'),was:'zurueck'}];KR={vonMesser:vm};setze('perfekt',function(z,o){return root.AT3SCOUTUI.perfekt(z,d,o)});return}
  if(halt)d.melde=haltText(halt);if(fertig){var c5=chance5(X,id);d.melde={c:'gut',kopf:t('fertig.kopf',{n:vor(id)}),text:c5==null||fertig.c==null?t('fertig.t0'):t('fertig.t',{a:pz(fertig.c),b:pz(c5)})}}
  if(TEXT)d.schluss=TEXT;vergessen();
  if(!geprueft(X,id)){d.zeilen=[{titel:t('z.heute'),p:'?',c:'matt',links:t('perfekt.kein.zahl')}];d.schluss=t('halt.pruef');d.knoepfe=[halt?{t:t('halt.weg'),was:'ab',w:halt.q}:{t:t('knopf.lass'),was:'weg'}];KR={vonMesser:vm};setze('perfekt',function(z,o){return root.AT3SCOUTUI.perfekt(z,d,o)},y);return}
  return leiter(X,id).then(function(L){if(nr!==LAUF||!OFFEN)return;KR=Object.assign({vonMesser:vm},L||{});if(!L)throw new Error('keine Kette');if(L.nie){d.zeilen=[{titel:t('z.heute'),p:'?',c:'matt',links:t('perfekt.liegt.z')}];d.schluss=t('perfekt.liegt',{n:vor(id)});d.knoepfe=[halt?{t:t('halt.weg'),was:'ab',w:halt.q}:{t:t('knopf.lass'),was:'weg'}];setze('perfekt',function(z,o){return root.AT3SCOUTUI.perfekt(z,d,o)},y);return}var n=0,N=[],alle=1;L.R.forEach(function(q,i){var z=zeile(q,L);if(i){z.nr=++n;if(q.nimm)N.push(n);else alle=0}d.zeilen.push(z)});
   d.schluss=(d.schluss?d.schluss+' ':'')+(halt?t('halt.schluss'):schluss(L.R,N));d.knoepfe=[halt?{t:t('halt.weg'),was:'ab',w:halt.q}:{t:t('knopf.lass'),was:'weg'},{t:alle&&n>2?t('knopf.tualle'):t('knopf.tu',{l:liste(N)}),was:'tu',rot:1,aus:!L.S.length}];
   setze('perfekt',function(z,o){return root.AT3SCOUTUI.perfekt(z,d,o)},y)})})}
function liste(N){return N.length<2?String(N[0]||''):N.slice(0,-1).join(', ')+t('und')+N[N.length-1]}
function punkte(x){x=Math.abs(Math.round(x*100));return t(x===0?'punkte.0':x===1?'punkte.1':'punkte.n',{n:x})}
function schluss(R,N){var K=R.filter(function(r){return MED[r.art]&&!r.zuerst}),J=K.filter(function(r){return r.nimm}),v=K.length?K[0].vorher:0;if(!K.length)return t('schluss.ohne');if(!J.length)return t('schluss.wenig',{s:t(N.length===1?'schritte.1':'schritte.n',{l:liste(N)}),x:punkte(K[K.length-1].p-v)});
 return t('schluss.lohnt',{x:punkte(J.reduce(function(a,r){return a+r.d},0)),y:punkte(v-R[0].p)})}
function zeile(q,L){var H1=H(),o={T:T},a=q.art,z={titel:t('z.'+a,{w:q.waffe?t('waffe.'+q.waffe):'',k:q.klasse?H1.ein(t('klasse.'+q.klasse)):'',t:MED[a]?teil(a,q.wahl):'',sp:q.spender?vor(q.spender):''}),p:q.p==null?null:pz(q.p),c:'gut'};
 if(a==='heute'){z.c='matt';z.links=t('z.heute.l',{w:t('waffe.'+(q.waffe||'leer'))})}else if(a==='waffe'){z.links=t('z.waffe.l',{v:t('waffe.'+(q.von||'leer'))});z.rechts=t('z.sicher')}else if(a==='klasse'){z.links=t('z.klasse.l',{w:H1.mitWaffe(o,q.waffe)});z.rechts=t('z.sicher')}
 else if(a==='veteran'){z.links=t('z.veteran.l',{a:q.vet.ist,b:q.vet.soll});z.rechts=t('z.veteran.r')}else if(!MED[a]){z.links=t(a==='training'&&L.eigen?'z.eigen':'z.'+a+'.l');z.rechts=t('z.sicher')}
 else if(q.zuerst){z.links=t('z.'+a+'.l',{p:H1.pz(q.risiko),d:q.tage,k:zahl(E().ARTEN[a].kosten)});z.rechts=t('z.haelt')}
 else{z.unten=pz(q.unten);z.oben=pz(q.oben);z.c=q.nimm?'gut':q.d<=-.005?'schlecht':'matt';z.links=t('z.'+a+'.l',{p:H1.pz(q.risiko),d:q.tage,k:zahl(E().ARTEN[a].kosten)});z.rechts=q.nimm?t('z.spanne',{a:z.unten,b:z.oben}):z.unten===z.oben?t('z.lass1'):t('z.lass',{a:z.unten,b:z.oben})}return z}
function haltText(K){var s=K.S[K.schritt]||{},h=K.halt,l=K.S.slice(0,K.schritt+1).filter(function(x){return MED[x.art]}).pop()||s,k=h==='worse'&&K.aus==='ab'?'ab':h==='worse'&&K.aus==='worse'?'op':h,w={n:vor(K.pid),t:teil(l.art,l.wahl),g:glied(l.wahl)};return{c:h==='max'||h==='locked'||h==='failed'?'':'schlecht',kopf:t('halt.'+k,w),text:t('halt.'+k+'.t',w)}}
function schrittTitel(s,i,S){return t(s.art==='training'&&S.slice(0,i).some(function(x){return x.art==='stuhl'})?'k.training2':'k.'+s.art,{w:s.art==='waffe'?t('waffe.'+s.nach):'',k:s.art==='klasse'?H().ein(t('klasse.'+s.nach)):'',t:MED[s.art]?teil(s.art,s.wahl):'',sp:s.spender?vor(s.spender):''})}
function warum(X,K,s,F){var m=mann(X,K.pid),g=X.L[K.pid].g,d=heute(),n;function tage(n){return n>1?t('s.tage',{n:n}):t('s.tag')}
 if(MED[s.art]&&F)return t('s.bereit');if(MED[s.art]&&frei(X,K.pid,s.art))return t('s.spaeter');if(m.lage==='bed'){n=m.bis!=null?Math.max(1,m.bis-d):0;return n?t('s.bett',{n:n}):t('s.bett0')}if(m.lage==='away')return t('s.weg');if(m.lage==='goal')return t('s.ziel');
 if(s.art==='veteran'){n=vetZiel(g);return t('s.kaempfe',{a:n.ist,b:n.soll})}if(!geprueft(X,K.pid))return t('s.pruef');if(s.art==='warte')return tage(K.seit+s.tage-d);if(s.art==='training'&&K.tat)return tage(K.tat-1+(s.tage|0)-d);if(MED[s.art])return t('s.spaeter');return t('s.gleich')}
// Ein Schnitt an zwei Männern wird im Weltkern erst mit der Einwilligung fällig: bereit ist er, sobald beide frei sind. Wer für immer liegt, gilt dort nie als frei (scouttun.js lage), hier schon
function bereit(X,K,F){var s=K.S[K.schritt];if(!s||!MED[s.art])return null;if(F&&F.pid===K.pid&&F.schritt===K.schritt)return s;return(ZWEI[s.art]?darfSpenden(X,s.spender):liegt(K.pid))&&frei(X,K.pid,s.art)&&!(K.nein>=heute())?s:null}
function laeuft(X,K,F,y){if(!mann(X,K.pid)){K=null;zurueck();return}var s=bereit(X,K,F),c=chance5(X,K.pid),M=merk().von,n=vor(K.pid),d={titel:t('perfekt.titel'),rechts:t('kette.laeuft',{a:Math.min(K.schritt+1,K.S.length),b:K.S.length}),kand:[],id:K.pid,name:n,unter:t('perfekt.unter'),anlass:'laeuft',melde:null,schluss:TEXT||t('kette.laeuft.s'),knoepfe:[{t:t('kette.stopp'),was:'ab',w:K.q}]};vergessen();if(ERG&&ERG.pid===K.pid)d.melde=ergText(ERG);
 d.zeilen=[{titel:t('z.heute'),p:c==null?'?':pz(c),c:'matt',links:M&&M.q===K.q&&M.c!=null?t('kette.aus.gut')+': ~'+pz(M.ziel)+' %':c==null?t('s.pruef'):''}].concat(K.S.map(function(q,i){return{nr:i+1,haken:i<K.schritt,jetzt:i===K.schritt,titel:schrittTitel(q,i,K.S),links:i<K.schritt?t('s.fertig'):i===K.schritt?warum(X,K,q,s):t('s.danach')}}));
 d.knoepfe.push(s?{t:t('schnitt.'+s.art,{name:n,sp:s.spender?vor(s.spender):'',n:n}),was:'bitte',rot:1}:{t:t('kette.warten'),was:'zu'});setze('perfekt',function(z,o){return root.AT3SCOUTUI.perfekt(z,d,o)},y)}
// Ein fälliger Schritt: der Vorschlag wird frisch für genau diesen Mann gerechnet, dann kommt die Rückfrage
function bitte(){if(HOLT)return Promise.resolve();var nr=++LAUF;HOLT=1;return Promise.all([kader(),tun('stand'),tun('faellig')]).then(function(r){var X=r[0],K=r[1]&&r[1].kette,s=K&&!K.halt?bereit(X,K,r[2]):null;if(!s)return perfekt(PID);
  return frageKern(X,[K.pid],s.spender!=null&&s.spender?[s.spender]:[],1).then(function(L){if(nr!==LAUF||!OFFEN)return;var v=L.filter(function(v){return v.pid===K.pid&&v.art===s.art&&v.wahl===s.wahl&&(v.spender||null)===(s.spender||null)})[0];if(!v){sagen(t('kette.veraltet'));return perfekt(PID)}v.gv=X.L[v.pid].gv;v.gvs=v.spender!=null?X.L[v.spender].gv:null;V0=X;frage(v,{nr:K.schritt})})}).then(function(){HOLT=0},function(e){HOLT=0;throw e})}
function ketteLos(){var K=KR,q=q0(),e;if(LAEUFT||!K||!K.S)return;LAEUFT=1;e=K.R.filter(function(r){return r.nimm&&r.p!=null}).pop();var id=K.id;function fertig(x){LAEUFT=0;FR=null;if(x)sagen(x);if(OFFEN)return perfekt(id)}
 return kader().then(function(X){if(!X.L[id]||(X.L[id].gv|0)!==(K.gv|0)||!geprueft(X,id))return fertig(t('messer.anders'));merk({von:{q:q,pid:id,c:K.R[0].p,ziel:e.p}});kern().befehl('tsKette',{q:q,pid:id,schritte:K.S});ERG=null;
  return bis(function(){return tun('stand').then(function(s){return s&&(s.kette&&s.kette.q===q||s.log.some(function(l){return l[1]===id&&l[2]==='kette'&&l[3]==='done'&&l[0]===heute()}))})},8000).then(function(ok){return fertig(ok?'':t('messer.nichtdurch'))})}).catch(function(x){warne(x);return fertig(t('messer.nichtdurch'))})}
function ketteAb(q){if(LAEUFT)return;LAEUFT=1;kern().befehl('tsKetteAb',{q:q});return bis(function(){return tun('stand').then(function(s){return s&&(!s.kette||s.kette.q!==q)})},8000).then(function(){LAEUFT=0;hinweisWeg();if(OFFEN)return perfekt(PID)}).catch(function(e){LAEUFT=0;warne(e)})}

// ══════ Was angetippt wurde ══════
function los(was,w){if(LAEUFT&&was!=='zu')return;LAUF++;
 if(was==='zu')zu();else if(was==='zurueck')zurueck();else if(was==='keiner')zurueck();else if(was==='schnitt')frage(w);else if(was==='perfekt'){perfekt(0).catch(stoerung)}else if(was==='kand'){PID=w;perfekt(w).catch(warne)}
 else if(was==='tu'){if(KR&&KR.S)ketteFrage()}else if(was==='weg'){var v=merk().von;if(v)merk({von:Object.assign(v,{zu:1})});zurueck()}else if(was==='ab')ketteAb(w);else if(was==='bitte')bitte().catch(warne);else if(was==='ja'||was==='nein')zurFrage(was==='ja')}

// ══════ Hinweis auf dem Spielfeld ══════
var HW=null,HZ=null;
function hinweisWeg(){if(HW)HW.hidden=true;HZ=null}
function hinweis(key,text,ziel,immer){if(OFFEN||!T||!immer&&merk().gesehen===key)return;var L=D.getElementById('ludus4');if(!L)return;stil();if(!HW||!HW.isConnected){HW=D.createElement('div');HW.id='tsz';HW.setAttribute('role','status');HW.innerHTML='<i aria-hidden="true"></i><span></span><button type="button" class="rot"></button><button type="button">×</button>';L.appendChild(HW);
   var b=HW.querySelectorAll('button');b[0].onclick=function(){var z=HZ;if(!z)return;gesehen(z.key);hinweisWeg();auf(z.ziel)};b[1].onclick=function(){if(HZ)gesehen(HZ.key);hinweisWeg()}}
 HZ={key:key,ziel:ziel};HW.querySelector('span').textContent=text;var k=HW.querySelectorAll('button');k[0].textContent=t('z.ansehen');k[1].setAttribute('aria-label',t('z.zu'));HW.hidden=false}
function gesehen(k){merk({gesehen:k})}
function stoert(){var M=root.AT3MANN,A=root.AT3SCOUTSEITE;return OFFEN||LAEUFT||M&&M.offen&&M.offen()||A&&A.offen()||root.AT3Kampf&&root.AT3Kampf.offen||root.L4TUT&&root.L4TUT.laeuft&&root.L4TUT.laeuft()||root.L4KRANKENHAUS&&root.L4KRANKENHAUS.offen()&&beimArzt()}
// Im Haus des Medicus nur schweigen, solange dort jemand behandelt wird oder eine Karte offen ist
function beimArzt(){var k=D.querySelector('#ludus4 .l4karte.khKarte'),C=root.L4KHSTUHL,I=root.L4KHINTRO;function b(X){var s=X&&X.stand();return !!(s&&(s.film||s.wartet||s.fenster))}return !!(k&&!k.hidden||C&&(C.gast()||C.fenster())||b(root.L4KHOP)||b(root.L4KHTISCH)||I&&I.laeuft&&I.laeuft())}
var WACHT=0;
function wache(){var Z=kern()&&kern().zustand&&kern().zustand.scout,k=Z&&Z.kette,v=merk().von;if(WACHT||!k&&!(v&&!v.zu)||stoert())return;WACHT=1;
 laden().then(function(){return Promise.all([tun('stand'),tun('faellig')])}).then(function(r){WACHT=0;var St=r[0],K=St&&St.kette,F=r[1],s;if(!St||stoert())return;if(!K){var l=St.log.filter(function(x){return x[2]==='kette'}).pop();if(l&&v&&l[1]===v.pid&&l[3]==='done')hinweis('done|'+v.q,t('z.fertig',{n:vor(v.pid)}),{pid:v.pid,seite:'perfekt'});else if(l&&v&&l[1]===v.pid&&/^(gone|stopped|replaced)$/.test(l[3])&&HZ&&/^(due|halt)/.test(HZ.key))hinweisWeg();return}
  if(K.halt){hinweis('halt|'+K.q+K.halt+K.schritt,t('z.halt',{n:vor(K.pid)}),{pid:K.pid,seite:'perfekt'});return}s=K.S[K.schritt];if(!s||!MED[s.art]){if(HZ&&/^due/.test(HZ.key))hinweisWeg();return}
  function zeig(){hinweis('due|'+K.q+K.schritt,t('z.bereit',{n:vor(K.pid),w:schrittTitel(s,K.schritt,K.S)}),{pid:K.pid,seite:'perfekt'})}
  if(F&&F.schritt===K.schritt&&F.pid===K.pid)zeig();else if(ZWEI[s.art]||liegt(K.pid))return kader().then(function(X){if(!stoert()&&bereit(X,K,null))zeig()})}).catch(function(e){WACHT=0;warne(e)})}
root.setInterval(function(){if(!D.hidden)wache()},5000);root.addEventListener('at3:scout',function(){root.setTimeout(wache,300)});

// Knopf für die Krankenakte (Body im Gladiatormenü)
function knopf(){return da()&&root.AT3SCOUTSEITE&&root.AT3SCOUTSEITE.wege.messer?(T?t('akte.knopf'):'Ask Fabian about the knife'):''}
root.AT3SCOUTMESSER={auf:auf,zu:zu,offen:function(){return OFFEN},da:da,knopf:knopf,laden:laden,mess:mess,lage:function(){return{seite:SEITE,pid:PID,blick:V0&&V0.B,plan:PLAN,kette:KR,frage:FR,laeuft:LAEUFT,hinweis:HZ&&HW&&!HW.hidden?HZ.key:''}}};
if(root.AT3SCOUTSEITE)root.AT3SCOUTSEITE.wege.messer=function(o){return auf(o)};
})(typeof self!=='undefined'?self:this);
