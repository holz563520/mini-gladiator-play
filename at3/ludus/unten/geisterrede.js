// WAS DIE DATEI TUT: Die Geister der Halle der Toten reden (AT3 Schritt TH4, TOTENHALLE_FAHRPLAN.md): self.L4GEISTER. Zwei Teile:
// 1) Reine Rechnung (auch Node): alle(e, o) baut aus einem Eintrag des Totenbuchs (totenbuch.js) alle Geschichten, die zu seinen Daten passen; naechste(e, o) gibt die nächste, die er
//    noch nicht erzählt hat. Grundregel: ein Geist prahlt, aber Namen, Tag, Waffe, Zahl und Todesart kommen nur aus dem Eintrag und seiner Kampfchronik (AT3CHRONIK.lies-Form). Fehlt ein
//    Wert, fällt der Satz weg. Ein Satz kommt je Runde einmal, je Tat höchstens drei. Erst wenn alles erzählt ist, beginnt eine neue Runde mit anderer Reihenfolge.
// 2) Hauptkern: Antippen (Ereignis at3:geist): der Geist dreht sich her, über ihm stehen Redepunkte, seine Karte zeigt das sprechende Gesicht in Geisterblau (nahaufnahme.js mit g.geist, gemalt
//    im Kampfkern) und den Satz. Knöpfe Tell me another, His record, Rest in peace. Fünfmal hintereinander angetippt: „I’m dead, not busy. But still.“ Dazu kurze Sprüche fürs
//    Vorbeigehen als Blase über einem Geist im Bild, nie zwei zugleich, nachts öfter, nicht in der Übersicht und nicht bei offener Karte.
// Wer was schon erzählt hat, steht nur im Browser (localStorage at3-geister, höchstens 120 Geister), nicht im Spielstand. Kein Spielzufall, kein Einfluss auf das Spiel.
// Kosten: eine Blase (4 Bilder je Sekunde, nur solange sie zu sehen ist), eine Nahaufnahme nur bei offener Karte. Texte sprache/geister-en.json. Notausschalter ?th4=0 (auch ?th=0).
(function(root){
'use strict';
var D=root.document,KNOTEN=typeof module!=='undefined'&&module.exports;
if(!KNOTEN&&/[?&](th|th1|th4)=0\b/.test(root.location&&root.location.search||''))return;
var TX=null,JE_TAT=3,JE_TOD=4,JE_ICH=3;
var FERNWAFFE={bow:1,crossbow:1,javelin:1,throwaxe:1,net:1};
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}
function mische(L,saat){return L.map(function(x,i){return[hash(saat+':'+i),i,x]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).map(function(a){return a[2]})}
function artikel(w){return(/^[aeiou]/i.test(w)?'an ':'a ')+w}
function mz(n,w,v){return n+' '+(n===1?w:v||w+'s')}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}
// Platzhalter füllen; null, sobald einer fehlt. Am Anfang eines Satzes wird groß geschrieben.
function fuelle(t,w){var ok=true,s=t.replace(/\{(\w+)\}/g,function(m,k,i){var v=w[k];if(v==null||v===''){ok=false;return''}v=String(v);var vor=t.slice(0,i);return!vor||/[.?]\s+$/.test(vor)?gross(v):v});return ok?s:null}

// ── 1) Welche Anlässe passen zu diesem Toten? ──
// Chronik wie AT3CHRONIK.lies, hier noch einmal in kurz, damit der Hauptkern kampfchronik.js nicht laden muss
function taten(e){var C=e&&e.ch;if(!C||!Array.isArray(C.t))return[];return C.t.filter(function(t){return Array.isArray(t)&&typeof t[1]==='string'&&t[1]}).map(function(t){return{art:t[0],opfer:t[1],waffe:t[2],sek:t[3],tag:t[4],kampf:t[5],skulls:t[6],sieg:t[7],tot:t[8],wer:t[9]||'human'}})}
var WERT={geteilt:100,kopf:90,kehle:80,tier_tot:75,schaedel:70,kill:60,verblutet:50,glied:40,schaedel_lebt:35,tier_lebt:25,umgehauen:10};
function anlassTat(t){if(t.wer!=='human')return t.tot?'tier_tot':'tier_lebt';if(t.art==='schaedel'&&!t.tot)return'schaedel_lebt';return t.art}
function ortsatz(k){var m;if(m=/^Raid on (.+)$/.exec(k))return'in '+m[1];if(m=/^Town Arena of (.+)$/.exec(k))return'in the Town Arena of '+m[1];if(/^(Dog catching|Beast hunt)\b/.test(k))return'out in the wilds';if(/^Tournament at /.test(k))return'at somebody else’s tournament';return k?'in the arena':''}
// Todesart aus dem Wortlaut von 1.0 (deutsch, Tiere teils englisch)
function todesart(e){var u=e.u||'',kopf=e.a&&(e.a.f||[]).indexOf('head')>=0;if(/Durchtrennung|in half|bisect/i.test(u))return'selbst_geteilt';if(/Enthauptung|behead|decapit/i.test(u)||kopf)return'selbst_kopf';
 if(/biss|\bbit(e|ten)\b|jaws|durchgebissen|zerfleischt|Bestien/i.test(u))return'tod_tier';if(/Halsschnitt/i.test(u))return'selbst_kehle';if(/Blutung|verblutet|\bbled\b|bleeding|blood loss/i.test(u))return'tod_blut';if(/Gnadensto/i.test(u))return'selbst_gnade';return''}
function worte(e){var z=e.z||[],W=TX.waffen,w={tday:e.t,killer:e.m,kweapon:W[e.w],where:ortsatz(e.k||''),age:e.al,scars:e.na};if(w.kweapon)w.a_kweapon=artikel(w.kweapon);
 if(e.z){w.fights=mz(z[0],'fight');w.wins=mz(z[1],'win');w.kills=mz(z[2],'kill');w.k=z[2]}var h=e.gb&&e.gb[1]||e.h&&e.h[1];if(h&&h!=='the wilds')w.home=h;var g=e.a&&e.a.g||{},o=g.secondary||g.weapon;if(o)w.own=W[o.d];return w}
// o: {nachbarn:[Einträge links und rechts]}. → [{id, anlass, text, tat?, nachbar?}] in Erzählreihenfolge der Runde r
function alle(e,o,r){if(!TX||!e)return[];o=o||{};r=r|0;var R=TX.rede,saat=e.nr+'|'+e.n+'|'+e.t+'|'+r,w0=worte(e),GR={tat:[],tod:[],ich:[],ort:[]};
 function nimm(gr,anlass,max,w,zus){var L=R[anlass];if(!L)return;var n=0,aus=[];mische(L.map(function(t,i){return[t,i]}),saat+anlass).some(function(q){var s=fuelle(q[0],w||w0);if(s==null)return false;aus.push(Object.assign({id:anlass+':'+q[1],anlass:anlass,text:s},zus||{}));return++n>=max});if(aus.length)GR[gr].push(aus)}
 if(e.muster){nimm('ich','muster',99);nimm('ort','halle',99);return reihe(GR)}
 // Taten: je Anlass alle passenden, wichtigste zuerst; jede Tat bekommt höchstens JE_TAT Sätze, jeder Satz genau eine Tat
 var T={};taten(e).forEach(function(t){var a=anlassTat(t);(T[a]=T[a]||[]).push(t)});
 Object.keys(T).filter(function(a){return R[a]}).sort(function(a,b){return WERT[b]-WERT[a]}).forEach(function(a){var L=T[a].sort(function(x,y){return y.skulls-x.skulls||x.tag-y.tag}),zahl=L.map(function(){return 0}),aus=[],W=TX.waffen;
  mische(R[a].map(function(t,i){return[t,i]}),saat+a).forEach(function(q){for(var v=0;v<L.length;v++){var j=(aus.length+v)%L.length,t=L[j];if(zahl[j]>=JE_TAT)continue;var w=Object.assign({},w0,{victim:t.opfer,day:t.tag,sek:t.sek>=3?t.sek:null,weapon:W[t.waffe]});if(w.weapon)w.a_weapon=artikel(w.weapon);
     if(t.wer!=='human'){w.beast=TX.tiere[t.wer];if(w.beast)w.a_beast=artikel(w.beast)}var s=fuelle(q[0],w);if(s==null)continue;zahl[j]++;aus.push({id:a+':'+q[1],anlass:a,text:s,tat:t});break}});if(aus.length)GR.tat.push(aus)});
 var z=e.z,hs=e.hs|0;if(z&&hs>=3&&hs<=5)nimm('tat','staerker',4,Object.assign({},w0,{skulls:TX.zahlen[hs]}));if(z&&z[2]>=6)nimm('tat','vielekills',JE_ICH);if(z&&z[1]>=10)nimm('tat','vielesiege',JE_ICH);
 // der eigene Tod
 var a=todesart(e),jagd=/^(Dog catching|Beast hunt)\b/.test(e.k||'');if(a)nimm('tod',a,JE_TOD+2);
 if(e.m&&e.m!==e.n&&a!=='tod_tier'){if(w0.kweapon)nimm('tod',FERNWAFFE[e.w]?'tod_schuss':'tod_waffe',JE_TOD);if(w0.kweapon||!jagd)nimm('tod','tod_moerder',JE_TOD)}
 nimm('tod',/^Dog catching/.test(e.k)?'ort_hund':/^Beast hunt/.test(e.k)?'ort_jagd':/^Raid on/.test(e.k)?'ort_raub':/^(Town Arena of|Tournament at)/.test(e.k)?'ort_fremd':'',2);
 // er selbst
 if(!e.a)nimm('ich','grau',99);
 if(z){if(z[0]===1&&!z[1])nimm('ich','ersterkampf',5);else if(z[0]>1&&!z[1])nimm('ich','sieglos',4);if(!z[2])nimm('ich','nullkill',5)}
 if(e.a){var f=(e.a.f||[]).filter(function(k){return k!=='head'&&k!=='neck'});if(f.length)nimm('ich','fehlt',JE_ICH);if(w0.own)nimm('ich','waffe',JE_ICH);else if(!e.a.g||!(e.a.g.weapon||e.a.g.secondary))nimm('ich','ohnewaffe',2)}
 if(e.na>=5)nimm('ich','narben',JE_ICH);if(e.al>=35)nimm('ich','alt',2);else if(e.al>=18&&e.al<=21)nimm('ich','jung',2);nimm('ich','heimat',JE_ICH);
 // die Halle, der Chef, der Nachbar
 nimm('ort','spieler',99);nimm('ort','halle',99);(o.nachbarn||[]).filter(function(b){return b&&b.n&&b.n!=='?'&&b.n!==e.n&&!b.muster}).slice(0,1).forEach(function(b){var w=Object.assign({},w0,{neighbour:b.n,nday:b.t,nkills:b.z&&b.z[2]>0?mz(b.z[2],'kill'):null});nimm('ort','nachbar',4,w,{nachbar:b.nr});nimm('ort','nachbar_kills',2,w,{nachbar:b.nr})});
 return reihe(GR)}
// Abwechselnd Tat, Tod, er selbst, Halle; innerhalb einer Gruppe reihum durch die Anlässe. So redet er nie zweimal hintereinander über dasselbe, solange er noch anderes weiß.
function reihe(GR){var folge=['tat','ich','tod','ort'],S={},aus=[],rest=0,i=0;folge.forEach(function(k){var L=[],A=GR[k],m=0;A.forEach(function(x){m=Math.max(m,x.length)});for(var j=0;j<m;j++)A.forEach(function(x){if(x[j])L.push(x[j])});S[k]=L;rest+=L.length});
 while(rest){var k=folge[i++%4];if(S[k].length){aus.push(S[k].shift());rest--}}return aus}

// ── Gedächtnis: Runde und Erzähltes je Geist ──
var GED=null,MAXG=120;
function ged(){if(GED)return GED;GED={};try{var x=JSON.parse(root.localStorage.getItem('at3-geister')||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))GED=x}catch(e){}return GED}
function sichern(){try{var k=Object.keys(GED);while(k.length>MAXG)delete GED[k.shift()];root.localStorage.setItem('at3-geister',JSON.stringify(GED))}catch(e){}}
function schluessel(e){return hash(e.nr+'|'+e.n+'|'+e.t).toString(36)}
// gd = Gedächtnis (Objekt), sonst das im Browser
function naechste(e,o,gd){var G=gd||ged(),k=schluessel(e),s=G[k];if(!s||typeof s!=='object'||!Array.isArray(s.i))s={r:0,i:[]};var L=alle(e,o,s.r),f=L.filter(function(x){return s.i.indexOf(x.id)<0});
 if(!f.length){if(!L.length)return null;var letzt=s.i[s.i.length-1];s={r:(s.r|0)+1,i:[]};L=alle(e,o,s.r);f=L;if(f.length>1&&f[0].id===letzt)f=f.slice(1)}
 s.i.push(f[0].id);delete G[k];G[k]=s;if(!gd)sichern();return f[0]}
function kurzspruch(e,n){var L=TX&&TX.vorbei||[];return L.length?L[hash((e?e.nr:0)+'/'+n)%L.length]:''}

var P={texte:function(t){if(t)TX=t;return TX},alle:alle,naechste:naechste,todesart:todesart,anlassTat:anlassTat,fuelle:fuelle,taten:taten,worte:worte,kurzspruch:kurzspruch};
if(KNOTEN){module.exports=P;return}

// ══════ 2) Hauptkern ══════
var U=root.L4U;if(!U||!D)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),AT3=BASIS+'../../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var SCHR='"AT3 Text",monospace',AKT=null,ANGEMELDET=false,ZAHL={nr:-1,n:0},WACHT=0;
function H(){return root.L4TOTE}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var LADER={};function skript(n,glob){if(root[glob])return Promise.resolve(root[glob]);return LADER[n]||(LADER[n]=new Promise(function(ok,no){var s=D.createElement('script');s.src=AT3+n+(V?'?v='+V:'');s.onload=function(){root[glob]?ok(root[glob]):no(new Error(n))};s.onerror=function(){delete LADER[n];no(new Error(n))};D.head.appendChild(s)}))}
// Bildquelle: Kampfkern des Spiels; auf der Probeseite der Werkzeuge derselbe, den die Halle selbst gestartet hat
function quelle(){var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A){var v=S.lf&&S.lf.V||V;return function(w){return A().then(function(k){return k.nahbild(w,'',v)})}}
 return root.AT3Kampf&&root.AT3Kampf.nahbild?function(w){return root.AT3Kampf.nahbild(w,AT3,V)}:null}
function eintrag(nr){var q=H()&&H().geist(nr);return q?q.e:null}
function nachbarn(e){var T=H(),p=T.platz(e.nr);return[e.nr-1,e.nr+1].filter(function(n){var r=n>=0&&T.platz(n);return r&&r.etage===p.etage&&r.kammer===p.kammer&&(r.platz/6|0)===(p.platz/6|0)}).map(eintrag)}
// Figur für das Gesicht: echter Toter aus dem Buch, erfundener aus seiner Saat, sonst der graue Geist
function figur(e){var u=todesart(e),g={kopf:u==='selbst_kopf',geteilt:u==='selbst_geteilt'};if(e.a)return skript('totenbuch.js','AT3TOTENBUCH').then(function(T){var f=T.figur(e);if(!f)return grau(e,g);g.v=f.appearance;f.geist=g;return f});
 if(e.saat!=null){g.saat=e.saat;return Promise.resolve(leer('th-saat-'+e.saat,g))}return Promise.resolve(grau(e,g))}
function grau(e,g){g.grau=1;return leer('th-grau-'+e.nr,g)}
// ohne eigene Figur: nur was der Kampfkern zum Durchreichen braucht (leuteFigur), gemalt wird nach g.geist
function leer(id,g){var s={};['strength','stamina','agility','dexterity','toughness'].forEach(function(k){s[k]=50});return{id:id,name:'',age:30,height:178,weight:78,muscle:50,fat:15,potential:50,role:'Soldat',stats:s,body:{},scars:[],geist:g}}

function stil(){if(D.getElementById('thRedeStil'))return;var s=D.createElement('style');s.id='thRedeStil';s.textContent='#ludus4 .thRede{display:flex;gap:10px;align-items:flex-start;margin:6px 0}#ludus4 .thNah{flex:none;display:block;width:45%;max-width:190px;padding:0;border:2px solid #3b2a1e;background:#0b0f14;cursor:pointer}#ludus4 .thNah[hidden]{display:none}'+
 '#ludus4 .thNah canvas{display:block;width:100%;height:auto;image-rendering:pixelated}#ludus4 .thSatz{flex:1;margin:0 -34px 0 0;min-height:5.6em;font-size:.92em;line-height:1.22;font-style:italic}#ludus4 .thSatz .kommt{opacity:.28}#ludus4 .l4karte.thRedet .thKopf canvas,#ludus4 .l4karte.thRedet:not(.thAkte) .thWerte{display:none}#ludus4 .l4karte.thRedet .thKopf p{margin:6px 0 2px}#ludus4 .l4karte.thRedet.thAkte{max-height:92%}#ludus4 .thKnoepfe .thEnde{order:9}';D.head.appendChild(s)}
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function offen(nr){var k=kartEl();return!!k&&!k.hidden&&k.dataset.id==='th-geist-'+nr&&k.classList.contains('thKarte')}
function stoppNah(){var N=root.AT3NAH,z=N&&N.zustand();if(z&&AKT&&z.id===AKT.gid)N.stopp()}

// ── Der Geist wendet sich dem Besucher zu: weg vom Stein; stand er schon so, schaut er erst kurz zur Seite. Beim Gehen dreht er sich wieder um. ──
function herdrehen(nr){var T=H(),q=T.geist(nr);if(!q)return null;var alt=q.dir;if(alt)T.dreh(nr,0);else{T.dreh(nr,1);setTimeout(function(){if(AKT&&AKT.nr===nr&&H().geist(nr))H().dreh(nr,0)},320)}return alt}
function schliessen(){if(!AKT)return;var a=AKT;stoppNah();AKT=null;clearInterval(WACHT);WACHT=0;if(H()&&H().offen()&&a.dir!=null&&H().geist(a.nr))H().dreh(a.nr,a.dir);blaseZu();naechsterSpruch(4)}

// ── Sprechen auf der Karte ──
function sprich(text){var a=AKT;if(!a||!offen(a.nr))return;var k=kartEl(),p=k.querySelector('.thSatz'),cv=k.querySelector('.thNah canvas');if(!p)return;stoppNah();a.satz=text;a.lauf=(a.lauf|0)+1;var lauf=a.lauf;p.textContent='“'+text+'”';
 var S=root.AT3SPIEL,q=quelle();if(S&&S.sprich)S.sprich(text);if(!q||!cv)return;
 a.g=a.g||figur(a.e);Promise.all([skript('nahaufnahme.js','AT3NAH'),a.g]).then(function(r){var N=r[0],g=r[1];if(AKT!==a||a.lauf!==lauf||!offen(a.nr))return;if(N.AUS){k.classList.remove('thRedet');k.querySelector('.thNah').hidden=true;return}a.gid=g.id;p.textContent='';var ab=a.lauf>1;
  N.zeige({cv:cv,satz:p,text:text,g:g,p:{zug:hash(a.e.n)%16},fehler:function(x){if(root.console)console.warn('TH4:',x);if(AKT===a&&offen(a.nr)){p.textContent='“'+text+'”';k.classList.remove('thRedet');k.querySelector('.thNah').hidden=true}},
   bild:function(w){w.geist={ein:ab?1:Math.min(1,w.t/.9)};var St=S&&S.stimme&&S.stimme(),L=St&&St.lage&&St.lage();if(L&&L.text===text)w.talk=L.mund;return q(w)}})}).catch(function(x){if(root.console)console.warn('TH4:',x)})}
function erzaehle(){var a=AKT;if(!a)return;var s=naechste(a.e,{nachbarn:nachbarn(a.e)});if(s){a.geschichte=s;sprich(s.text)}}
function akte(){var a=AKT,k=kartEl();if(!a||!k)return;var an=k.classList.toggle('thAkte'),b=k.querySelector('[data-th4="akte"]');if(b)b.textContent=TX.knopf[an?'akteZu':'akte'];k.scrollTop=0;if(an){a.na=(a.na|0)+1;sprich(TX.akte[(hash(a.e.n)+a.na)%TX.akte.length])}}
// Klasse und Todesursache stehen im Buch im deutschen Wortlaut von 1.0: auf der Karte übersetzt wie im übrigen Spiel (kampf-en.js, spiel.js urs), die Waffe mit ihrem Namen
var UEB=null;function uebersetzer(){return UEB||(UEB=Promise.all([skript('kampf-en.js','AT3KampfEN'),root.fetch(AT3+'sprache/kampf-en/begriffe.json'+(V?'?v='+V:'')).then(function(r){return r.json()})]).then(function(r){return r[0].begriffe(r[1])}).catch(function(x){UEB=null;throw x}))}
function uebersetze(k,e){var B=Array.prototype.slice.call(k.querySelectorAll('.thWerte b')),an=function(alt,neu){B.forEach(function(b){if(alt&&b.textContent===String(alt))b.textContent=neu})};an(e.w,TX.waffen[e.w]||e.w);
 if(e.muster||!e.kl&&!e.u)return;uebersetzer().then(function(f){an(e.kl,f(e.kl||''));an(e.u,f(e.u||''))}).catch(function(x){if(root.console)console.warn('TH4:',x)})}
function ende(){var a=AKT,K=U.instanz();if(!a)return;var e=a.e,L=TX.abschied,s=L[hash(e.n+'|'+Date.now())%L.length],S=root.AT3SPIEL;if(K)K.karteZu();schliessen();blase(e.nr,s,3.6);if(S&&S.sprich)S.sprich(s)}
// Knöpfe kommen über die Schnittstelle der Karte (L4TOTE.karte), das Gesicht wird danach in die fertige Karte gesetzt; so bleibt Platz für TH5
function knoepfe(e){if(!TX)return[];setTimeout(function(){einbauen(e)},0);return[{text:TX.knopf.mehr,tu:erzaehle},{text:TX.knopf.akte,tu:akte}]}
function einbauen(e){if(!offen(e.nr))return;var k=kartEl();if(k.querySelector('.thRede'))return;stil();var neu=!AKT||AKT.nr!==e.nr;if(neu&&AKT)schliessen();blaseZu();
 k.classList.add('thRedet');k.classList.remove('thAkte');var d=D.createElement('div');d.className='thRede';d.innerHTML='<button type="button" class="thNah" aria-label="'+ESC(TX.knopf.nah)+'"><canvas width="320" height="208"></canvas></button><p class="thSatz" aria-live="polite"></p>';var kopf=k.querySelector('.thKopf');k.insertBefore(d,kopf.nextSibling);d.querySelector('.thNah').onclick=erzaehle;
 var kn=k.querySelector('.thKnoepfe');Array.prototype.forEach.call(kn.children,function(b){if(b.textContent===TX.knopf.akte)b.dataset.th4='akte'});var x=D.createElement('button');x.type='button';x.className='knopf klein thEnde';x.textContent=TX.knopf.ende;x.onclick=ende;kn.appendChild(x);k.insertBefore(kn,d.nextSibling);Array.prototype.slice.call(kopf.querySelectorAll('p')).reverse().forEach(function(p){k.insertBefore(p,kn.nextSibling)});k.insertBefore(k.querySelector('.thWerte'),kn.nextSibling);uebersetze(k,e);      // Name oben, dann Gesicht und Satz, Knöpfe, darunter Werte (His record) und Inschrift

 if(root.L4THINTRO&&root.L4THINTRO.laeuft()){k.classList.add('thAkte');return}      // TH6: im Intro erklärt Grom die Karte, der Geist schweigt
 if(neu)AKT={nr:e.nr,e:e,dir:herdrehen(e.nr)};else AKT.e=e;if(!WACHT)WACHT=setInterval(function(){if(AKT&&!offen(AKT.nr))schliessen()},250);
 punkte(e.nr);if(ZAHL.nr===e.nr&&ZAHL.n>=5){ZAHL.n=0;AKT.geschichte={id:'fuenf',anlass:'fuenf',text:TX.fuenf};sprich(TX.fuenf)}else erzaehle()}

// ── Blase über dem Geist: kurzer Spruch oder Redepunkte ──
// SPR4a: neue Blase (L4U.ruf), Geister flüstern immer; die Redepunkte sind eine kleine stehende Blase „...“. Notausschalter ?spr4a=0
var BL=null,uhr=0,WANN=6,SNR=0;
function neuRuf(nr,text,o){if(BL.h)BL.h.zu();o.ton=U.fluester(text);BL.h=U.ruf(function(){var q=H()&&H().geist(nr);return q&&q.l?{x:q.gx,y:q.l.rect.y+4}:null},text,o);BL.nr=BL.h?nr:-1;return BL.h}
function blaseAn(K){if(U.blaseNeu&&U.blaseNeu('spr4a')){BL={neu:true,h:null,bis:0,rect:{x:-99,y:-99,w:0,h:0},nr:-1,pkt:false};return}
 var c=U.leinwand(330,90);BL={c:c,bis:0,rect:{x:-99,y:-99,w:0,h:0},nr:-1,pkt:false};BL.l=K.leben({id:'th4-blase',rect:BL.rect,fps:4,ebene:'oben',male:function(g,t){var r=BL.rect;if(!r.w)return;g.drawImage(c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h);
  if(BL.pkt){var n=root.AT3NAH&&root.AT3NAH.zustand(),an=n&&n.spricht,i=Math.floor(t*4)%3;for(var j=0;j<3;j++){g.fillStyle=an&&j===i?'#1d3a5e':'#8fa9c6';g.fillRect(r.x+6+j*6,r.y+5-(an&&j===i?1:0),3,3)}}}})}
function rahmen(w,h){var g=BL.c.getContext('2d'),t=w>>1,R=function(x,y,b,z,c){g.fillStyle=c;g.fillRect(x,y,b,z)};g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,330,90);g.scale(2,2);R(1,0,w-2,h,'#20354f');R(0,1,w,h-2,'#20354f');R(2,1,w-4,h-2,'#d5e4f4');R(1,2,w-2,h-4,'#d5e4f4');R(t-3,h-1,6,2,'#20354f');R(t-2,h+1,4,2,'#20354f');R(t-1,h+3,2,1,'#20354f');R(t-2,h-2,4,2,'#d5e4f4');R(t-1,h,2,2,'#d5e4f4');g.setTransform(1,0,0,1,0,0);return g}
function setze(nr,w,h,sek){var q=H().geist(nr),r=BL.rect,K=U.instanz(),b=q.l.rect;r.x=Math.max(2,Math.min(K.W-w-2,Math.round(b.x+(q.b?(q.dir?q.b.cw-q.b.ax:q.b.ax):10)-w/2)));r.y=Math.max(2,Math.round(b.y-h+2));r.w=w;r.h=h+4;BL.nr=nr;BL.bis=uhr+sek;BL.l._fi=-1;K.neuZeichnen()}
// neu: gibt zurück, wie lange der Satz zum Lesen steht (Sekunden), sonst true
function blase(nr,text,sek){if(!BL||!text||!H().geist(nr))return false;BL.pkt=false;if(BL.neu){var h0=neuRuf(nr,text,{ms:sek*1000});if(!h0)return false;sek=Math.max(sek,h0.dauer/1000);BL.bis=uhr+sek;return sek}
 var m=BL.c.getContext('2d');m.setTransform(1,0,0,1,0,0);m.font='18px '+SCHR;var z=[''],mx=0;text.split(' ').forEach(function(x){var v=z[z.length-1]?z[z.length-1]+' '+x:x;if(m.measureText(v).width>264&&z[z.length-1])z.push(x);else z[z.length-1]=v});z=z.slice(0,3);z.forEach(function(q){mx=Math.max(mx,m.measureText(q).width)});
 var w=Math.ceil(mx/2)+12,h=z.length*11+7,g=rahmen(w,h);g.font='18px '+SCHR;g.textBaseline='top';g.textAlign='left';g.fillStyle='#14233a';z.forEach(function(q,i){g.fillText(q,12,8+i*22)});setze(nr,w,h,sek);return true}
function punkte(nr){if(!BL||!H().geist(nr))return;if(BL.neu){BL.pkt=!!neuRuf(nr,'...',{ms:0,stumm:true});BL.bis=1e9;return}rahmen(27,12);BL.pkt=true;setze(nr,27,12,1e9)}
function blaseZu(){if(!BL)return;var r=BL.rect,K=U.instanz();BL.bis=0;BL.nr=-1;BL.pkt=false;if(BL.h){BL.h.zu();BL.h=null}if(r.w){r.x=r.y=-99;r.w=r.h=0;if(K)K.neuZeichnen()}}
function nacht(){var S=root.AT3SPIEL,t=S&&S.tick;if(!(t>=0))return false;var m=t%12000/12000*24;return m>=20||m<5}
// TH6: im Intro (L4THINTRO.laeuft) redet nur, wer dran ist: keine kurzen Sprüche, die Karte bleibt still (einbauen)
function naechsterSpruch(min){WANN=uhr+Math.max(min||0,(nacht()?5:10)+hash('p'+(++SNR))%(nacht()?5:8))}
function takt(dt){uhr+=dt;if(!BL)return;if(BL.bis&&uhr>BL.bis)blaseZu();if(uhr<WANN||!TX)return;if(root.L4THINTRO&&root.L4THINTRO.laeuft()||root.L4TOTFANS&&root.L4TOTFANS.redet()){naechsterSpruch(3);return}naechsterSpruch();var K=U.instanz(),k=kartEl();if(!K||AKT||BL.bis||k&&!k.hidden)return;var c=K.kamera();if(c.z<.8)return;
 var T=H(),bw=c.cw/c.z/2-40,bh=c.ch/c.z/2-30,L=T.eintraege(T.etage()).filter(function(e){var s=T.stelle(e.nr);return Math.abs(s.x-c.x)<bw&&Math.abs(s.y-50-c.y)<bh&&T.geist(e.nr)&&T.geist(e.nr).b});if(!L.length)return;var e=L[hash('g'+SNR)%L.length];blase(e.nr,kurzspruch(e,SNR),3.2)}

// ── Anschluss an die Halle ──
function anmelden(){var T=H();if(!T)return false;if(!ANGEMELDET){ANGEMELDET=true;T.karte({id:'geisterrede',knoepfe:knoepfe})}return true}
root.addEventListener('at3:geist',function(ev){var nr=ev.detail&&ev.detail.nr;if(nr==null)return;if(ZAHL.nr===nr)ZAHL.n++;else ZAHL={nr:nr,n:1}});
root.addEventListener('ludus4u:auf',function(ev){if(!ev.detail||ev.detail.id!=='totenhalle'||!anmelden())return;BL=null;uhr=0;WANN=5;ZAHL={nr:-1,n:0};blaseAn(U.instanz());U.takt(takt)});
root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id==='totenhalle'){stoppNah();AKT=null;BL=null;clearInterval(WACHT);WACHT=0}});
anmelden();
P.bereit=root.fetch(AT3+'sprache/geister-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('geister-en.json '+r.status);return r.json()}).then(function(t){TX=t}).catch(function(e){if(root.console)console.warn('TH4 texts:',e)});
P.lage=function(){return{nr:AKT?AKT.nr:-1,satz:AKT?AKT.satz:'',geschichte:AKT&&AKT.geschichte||null,blase:BL&&(BL.h||BL.rect.w)?BL.nr:-1,punkte:!!(BL&&BL.pkt)}};P.blase=blase;P._takt=takt;P._figur=figur;P.vergiss=function(){GED={};try{root.localStorage.removeItem('at3-geister')}catch(e){}};
root.L4GEISTER=P;
})(typeof self!=='undefined'?self:this);
