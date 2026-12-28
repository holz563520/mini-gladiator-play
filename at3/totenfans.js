// WAS DIE DATEI TUT: Fans und Opfergeld der Halle der Toten (AT3 Schritt TH8, TOTENHALLE_FAHRPLAN.md). Einmal je Spieltag: Schalen von gestern in die Kasse, dann die Besucher von heute
// je Grab und ihre Münzen in die Schalen. Aus den Besuchen wächst der Grabschmuck (schmuck(), gezeichnet von TH3). Noch ohne Figuren, die bringt TH9 aus gaeste().
// Andrang: frisch FANS[Stufe] je Tag, nach 20 Tagen die Hälfte, auf Dauer ein Fünftel. Namenlose: etwa alle zehn Tage ein Verirrter, ohne Geld. Höchstens DECKEL Besucher am Tag in der
// ganzen Halle (darüber kommen überall anteilig weniger). Ruhm braucht Kämpfe: ein Kampf zählt höchstens wie Fighter, zwei wie Veteran, drei wie Champion (fanstufe), und wer nur einen
// Kampf hatte, bringt in seinem ganzen Tod höchstens EINMAL_MAX Besuche lang Geld (90 Gold). So bleibt Kaufen und Verheizen immer ein Verlust.
// Weltkern (kern.js): schritt(z) alle 100 Ticks, rechnet je Spieltag genau einmal (tb.f.d); befehl totenSchale {nr} leert eine Schale sofort. Nur ganze Zahlen, kein z.zufall: auf jedem Gerät gleich.
// Spielstand, alles optional, im Totenbuch (z.tb): je Eintrag b = Besuche gesamt, sch = Schale in Hundertstel Gold, fr = angesparter Besucher in Tausendsteln, fh = [Tag, Besucher an dem Tag];
// im Buch f = {d: Tag, h: heute schon geleertes Gold, n: Besucher heute, g: besuchte Gräber heute, L: [[Tag, Gold, Besucher, Gräber] … höchstens 8]}. Die Kasse kennt nur ganzes Gold, der Rest bleibt in der Schale.
// gaeste(seed, tag, eintraege, orte) → [{nr, i, name, ort, oid, art, spruch, w, gr?}]: Namen, Herkunft und Sprüche zu genau den Besuchern, die gezählt wurden (fh). satz(g, texte) macht den Satz.
// Frage aus dem Hauptkern: KERN.leute({frage:'toten', ab, n | nr, fans:1}) → zusätzlich .toten.fans = {tag, heute, graeber, gold, L: gaeste}.
// Hauptkern (totenhalle.js lädt die Datei mit dem Totenbuch): Abschnitt auf der Geisterkarte und die Schale zum Antippen. Texte sprache/totenfans-en.json.
// Kosten: einmal je Spieltag ein Gang über alle Toten (1.000 Tote unter 1 ms), sonst nichts. Zahlen sind Vorschläge (Regel 11). Notausschalter ?th8=0, ?th=0: niemand kommt, nichts geht verloren.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](th|th8)=0(?![0-9])/.test(root.location.search||'')),NODE=typeof module!=='undefined'&&module.exports;
var TAG=12000,DECKEL=120,IRR_MIN=3,FANS=[0,0,1,3,8,20],IRR=100,MUENZE=[0,0,25,35,50,75],SCHMUCK=[25,100,400],EINMAL_MAX=360,MAXL=8,MIO=1000000;
// Rest des Andrangs über der Dauer: je Tag × 0,952143 (nach 20 Tagen 0,375), in Millionsteln fest gerechnet
var KURVE=[MIO];while(KURVE[KURVE.length-1]>100)KURVE.push(Math.floor(KURVE[KURVE.length-1]*952143/MIO));
function ganz(v){return typeof v==='number'&&isFinite(v)&&v>0?Math.floor(v):0}
function misch(a,b,c,d){var h=Math.imul((a|0)+11,374761393)^Math.imul((b|0)+7,668265263)^Math.imul((c|0)+3,1274126177)^Math.imul((d|0)+5,1597334677);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>16,668265263);return(h^h>>>15)>>>0}
function lader(name,datei){return function(){if(root[name])return root[name];if(NODE)return require('./'+datei);if(typeof root.importScripts==='function'){try{root.importScripts(datei+((root.location&&root.location.search)||''))}catch(e){}}return root[name]||null}}
var BAU=lader('AT3BAU','bau.js'),CHR=lader('AT3CHRONIK','kampfchronik.js'),HER=lader('AT3HERRSCHER','herrscher.js'),ORD=lader('AT3ORDENKASSE','ordenkasse.js');      // MO8: Aufschlag der Mönche

// ── Andrang ──
function fanstufe(e){var s=Math.max(1,Math.min(5,e.st|0));return Array.isArray(e.z)?Math.min(s,1+ganz(e.z[0])):s}
// Besucher in Tausendsteln am Tag; alter 0 = erster Tag nach dem Tod
function andrang(stufe,alter){var f=FANS[stufe]||0;return f?f*200+Math.floor(f*800*(alter<KURVE.length?KURVE[Math.max(0,alter|0)]:0)/MIO):IRR}
function schmuck(b){if(AUS)return 0;b=ganz(b);return b>=SCHMUCK[2]?3:b>=SCHMUCK[1]?2:b>=SCHMUCK[0]?1:0}
function buche(z,g){if(!g)return;if(!z.bau)z.bau=BAU().neu();z.bau.gold+=g;z.bau.zaehler=(z.bau.zaehler|0)+1}
function leeren(e){var g=Math.floor(ganz(e.sch)/100);if(g){e.sch-=g*100;if(!e.sch)delete e.sch}return g}

// Ein Tageswechsel. Beim allerersten Mal wird nur der Tag gemerkt: rückwirkend gibt es nichts.
function tag(z){var B=z.tb,T=B&&B.t,d=Math.floor(z.tick/TAG);if(AUS||!T)return false;if(!B.f||B.f.d>d){B.f={d:d,h:0,n:0,g:0,L:B.f&&B.f.L||[]};return false}
 var f=B.f;if(f.d===d)return false;var gold=0,i,e,s,R=[],F=0,V=0,MO=ORD(),mo=MO?MO.andrang(z,d):1000,DK=Math.floor(DECKEL*mo/1000),MZ={};      // MO8: nach verschlossener Tür ein Viertel weniger (mo = 750), sonst 1000 und alles wie zuvor
 for(i=0;i<T.length;i++)gold+=leeren(T[i]);
 buche(z,gold);f.L.push([f.d,gold+f.h,f.n,f.g]);if(f.L.length>MAXL)f.L.splice(0,f.L.length-MAXL);
 for(i=0;i<T.length;i++){e=T[i];s=e.t<d?fanstufe(e):0;R.push(s?(typeof AT3MASSNAHMEN!=='undefined'?AT3MASSNAHMEN.hebel(z,'tote.andrang',andrang(s,d-1-e.t)):andrang(s,d-1-e.t)):0);if(mo!==1000)R[i]=Math.floor(R[i]*mo/1000);if(s===1)V+=R[i];else F+=R[i]}
 // Deckel: ein paar Plätze am Tag bleiben den Verirrten, sonst käme zu den Namenlosen in einer vollen Halle nie jemand
 var D=DK*1000,fF=Math.min(F,D-Math.min(V,IRR_MIN*1000)),fV=Math.min(V,D-fF),K=[],summe=0,n;
 for(i=0;i<T.length;i++){e=T[i];if(!R[i]){delete e.fh;continue}s=fanstufe(e);if(e.fr==null)e.fr=misch(z.seed,e.nr,1,0)%1000;
  e.fr=ganz(e.fr)+(s===1?V?Math.floor(R[i]*fV/V):0:Math.floor(R[i]*fF/F));n=Math.floor(e.fr/1000);if(n){K.push([e,n,e.fr%1000]);summe+=n}else delete e.fh}
 if(summe>DK){K.sort(function(a,b){return a[2]-b[2]||a[0].nr-b[0].nr});for(i=0;summe>DK;i=(i+1)%K.length)if(K[i][1]){K[i][1]--;summe--}}      // wer nicht mehr hineinpasst, kommt morgen
 f.d=d;f.h=0;f.n=summe;f.g=0;
 K.forEach(function(k){var e=k[0],n=k[1],s=fanstufe(e),b=ganz(e.b),zahlt=Array.isArray(e.z)&&e.z[0]<2?Math.max(0,Math.min(n,EINMAL_MAX-b)):n;if(!n){delete e.fh;return}
  e.fr-=n*1000;e.b=b+n;e.fh=[d,n];f.g++;if(zahlt*MUENZE[s])e.sch=ganz(e.sch)+(MZ[e.nr]=typeof AT3MASSNAHMEN!=='undefined'?AT3MASSNAHMEN.hebel(z,'tote.muenze',zahlt*MUENZE[s]):zahlt*MUENZE[s])});
 if(MO)MO.tag(z,d,MZ,function(){var O=orte(z);O.vettern=vettern(T);return gaeste(z.seed>>>0,d,T,O)});      // MO8: Aufschlag an den besungenen Gräbern
 return true}
function schritt(z){return z.tb&&z.tb.t&&z.tb.t.length?tag(z):false}
var ARTEN={totenSchale:function(w){return !!w&&typeof w==='object'&&typeof w.nr==='number'&&w.nr===Math.floor(w.nr)&&w.nr>=0&&w.nr<1e7},ordenTon:function(w){var M=ORD();return !!(M&&M.ARTEN.ordenTon(w))}};      // MO8: Tonart der Predigt
// Eine Schale sofort leeren; das Gold zählt zum heutigen Tag. Zweimal tippen: beim zweiten Mal ist nichts Ganzes mehr drin.
function befehl(z,art,w){if(art==='ordenTon'){var M=ORD();return M?M.befehl(z,art,w):0}var B=z.tb,e=!AUS&&B&&B.t&&B.f&&B.t[w.nr],g=e?leeren(e):0;if(!g)return 0;B.f.h+=g;buche(z,g);return g}
// Zeile für den Tagesbericht (ludus/bericht.js): [Gold, Besucher, besuchte Gräber] eines Tags oder null
function fuerBericht(z,t){var f=z&&z.tb&&z.tb.f,x=f&&f.L.filter(function(q){return q[0]===t})[0];return x&&(x[1]||x[2])?[x[1],x[2],x[3]]:null}

// ── Wer da war ──
function vorname(n){return String(n||'').split(' ')[0]}
function geteilt(n,w){return n+' '+w+(n===1?'':'s')}
function kopflos(e){return /Enthauptung|behead|decapit/i.test(e.u||'')||!!(e.a&&(e.a.f||[]).indexOf('head')>=0)}
function opfer(e){var C=e.ch&&CHR(),c=C&&C.lies(e);return c?c.taten.filter(function(t){return t.tot&&t.wer==='human'&&t.opfer}).map(function(t){return t.opfer}):[]}
// Gewicht wie die Herkunft der Gladiatoren: der nächste Ort am häufigsten
function ausListe(L,r){if(!L||!L.length)return null;var n=L.length,s=r%(n*(n+1)/2),k=0;while(s>=n-k){s-=n-k;k++}return L[k]}
function woher(e,s,r,O){var nah=ausListe(O.nah,r>>>8),fern=ausListe(O.fern,r>>>8),w=r%100;if(s>3){if(w<40&&fern)return fern;if(w<75&&e.gb)return e.gb}else if(w<60&&e.gb)return e.gb;return nah||e.gb||e.h||fern||null}
// Namen kommen aus der Liste der Welt (herrscher.js), je Ort aus immer derselben Kultur
function name(oid,r){var H=HER();return H?H.name({kultur:1+misch(oid,4,2,1)%24,vor:r%8,fam:(r>>>4)%6}):'A Stranger'}
var SPR={witwe:3,falsch:4,glaeubiger:3,reliquien:3,fuehrer:2,gruppe:3,verwechsler:2,superfan:3},ALLG=11;
function sprueche(e,s){var L=[],i,z=e.z||[];for(i=0;i<ALLG;i++)L.push('fan.'+i);if(z[1]>0)L.push('siege.0','siege.1');if(z[2]>0)L.push('kills.0','kills.1');if(e.m&&!/biss|zerfleischt|Bestien|durchgebissen|\bbit/i.test(e.u||''))L.push('moerder.0','moerder.1');L.push('tag.0');
 if(s===4)L.push('champion.0','champion.1');if(s===5)L.push('legend.0','legend.1','legend.2');return L}
function vettern(L){var V=Object.create(null);L.forEach(function(e){var v=vorname(e.n);(V[v]||(V[v]=[])).push(e)});return V}
function gaeste(seed,d,L,O){O=O||{};var aus=[],VN=O.vettern||vettern(L);
 L.forEach(function(e){if(!e.fh||e.fh[0]!==d)return;var n=e.fh[1],s=fanstufe(e),op=opfer(e),v=vorname(e.n),doppel=(VN[v]||[]).filter(function(x){return x!==e&&v!=='?'}),A=sprueche(e,s),ab=misch(seed,d,e.nr,9),z=e.z||[],gr=s===5&&n>=8&&ab%3===0?5:0,i,reiseort=null;
  for(i=0;i<n;i++){var r=misch(seed,d,e.nr,20+i*3),w=r%100,o=woher(e,s,misch(seed,d,e.nr,21+i*3),O),art='fan',k;
   if(i<gr){art=i?'gruppe':'fuehrer';if(!i)reiseort=ausListe(O.fern,ab>>>6)||o;o=reiseort}
   else if(s===1)art=w<25?'glaeubiger':'falsch';
   else if(op.length&&w<9)art='witwe';else if(kopflos(e)&&w<18)art='reliquien';else if(doppel.length&&w<24)art='verwechsler';else if(s>3&&w<38)art='superfan';
   k=misch(seed,d,e.nr,22+i*3);var g={nr:e.nr,i:i,name:name(o?o[0]:0,k),ort:o?o[1]:'',oid:o?o[0]:0,art:art,spruch:art==='fan'?A[(ab+i)%A.length]:art+'.'+(ab+i)%SPR[art],w:{v:v,n:e.n}};      // reihum, damit am selben Grab keine zwei nacheinander dasselbe sagen
   if(z.length){g.w.siege=geteilt(z[1],'win');g.w.kills=geteilt(z[2],'kill')}if(e.m)g.w.moerder=e.m;g.w.tag=e.t;if(g.ort)g.w.ort=g.ort;
   if(art==='witwe'){g.w.opfer=op[k%op.length];g.name='Widow of '+g.w.opfer}if(art==='verwechsler')g.recht=doppel[k%doppel.length].nr;if(gr&&i<gr)g.gr=1;aus.push(g)}});
 return aus}
function satz(g,T){var L=T&&T.sprueche,k=String(g&&g.spruch||'').split('.'),s=L&&L[k[0]]&&L[k[0]][+k[1]];return s?s.replace(/\{(\w+)\}/g,function(m,n){return g.w&&g.w[n]!=null?g.w[n]:m}):''}
function orte(z){var a=z.gla,k=function(o){return[o[0],o[4]]},ok=function(o){return o&&o[4]};return{nah:(a&&a.orte||[]).filter(ok).map(k),fern:(a&&a.ar&&a.ar.fern||[]).filter(ok).map(k)}}
function daten(z,d){var B=z.tb,f=B&&B.f,T=B&&B.t||[],L=[],g=0;if(AUS||!f)return null;T.forEach(function(e){g+=ganz(e.sch)});
 if(d.nr!=null){if(T[d.nr])L=[T[d.nr]]}else if(d.n)L=T.slice(ganz(d.ab),ganz(d.ab)+Math.min(60,ganz(d.n)));
 var O=orte(z);O.vettern=vettern(T);var r={tag:f.d,heute:f.n,graeber:f.g,gold:g/100,L:gaeste(z.seed>>>0,f.d,L,O)},M=ORD(),mo=M&&M.daten(z,d);if(mo)r.orden=mo;return r}
// Beim Laden (totenbuch.js): Kaputtes fällt allein weg
function pruefe(B,f){(B.t||[]).forEach(function(e){['b','sch','fr'].forEach(function(k){if(e[k]!=null&&!(ganz(e[k])===e[k]&&e[k]<1e12)&&e[k]!==0)delete e[k]});if(e.fh&&!(Array.isArray(e.fh)&&e.fh.length===2&&e.fh.every(function(v){return v===0||ganz(v)===v})&&e.fh[1]<=DECKEL))delete e.fh});
 function g0(v){return v===0||ganz(v)===v}if(f&&typeof f==='object'&&[f.d,f.h,f.n,f.g].every(g0)&&Array.isArray(f.L))B.f={d:f.d,h:f.h,n:f.n,g:f.g,L:f.L.filter(function(x){return Array.isArray(x)&&x.length===4&&x.every(g0)}).slice(-MAXL).map(function(x){return x.slice()})};var M=B.f&&f.o&&ORD(),o=M&&M.pruefe(f.o);if(o)B.f.o=o;return B}

var P={AUS:AUS,DECKEL:DECKEL,FANS:FANS,MUENZE:MUENZE,SCHMUCK:SCHMUCK,EINMAL_MAX:EINMAL_MAX,ARTEN:ARTEN,schritt:schritt,tag:tag,befehl:befehl,fanstufe:fanstufe,andrang:andrang,schmuck:schmuck,fuerBericht:fuerBericht,gaeste:gaeste,satz:satz,daten:daten,pruefe:pruefe,SPR:SPR,ALLG:ALLG};
if(NODE)module.exports=P;else root.AT3TOTENFANS=P;

// ══════ Hauptkern: Abschnitt auf der Geisterkarte, Schale antippen ══════
var D=root.document;if(!D||AUS)return;
var TX=null,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',LAEUFT={},NR=0;
function t(k,w){var s=TX&&TX[k];if(Array.isArray(s))s=s[(++NR+Math.floor(Date.now()/1000))%s.length];return String(s==null?'':s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.leute&&k.befehl?k:null}
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function hole(nr){var k=kern();return k?k.leute({frage:'toten',nr:nr,fans:1}).then(function(r){var x=r&&r.toten;return x&&x.e?{e:x.e,f:x.fans}:null}):Promise.resolve(null)}
function zeilen(x){var e=x.e,b=ganz(e.b),h=x.f&&e.fh&&e.fh[0]===x.f.tag?e.fh[1]:0,s=schmuck(b),g=Math.floor(ganz(e.sch)/100),L=[[b?t(h?'besuche':'besuche.heute0',{h:h,b:b}):t('besuche.nie')]],q=x.f&&x.f.L&&x.f.L[Math.floor(x.f.L.length*.5)];
 if(q)L.push(['“'+satz(q,TX)+'”',q.name+(q.ort&&q.art!=='witwe'?t('aus',{ort:q.ort}):'')]);
 L.push([TX.schmuck[s]]);L.push([g?t(s?'schale':'dreck',{g:g}):ganz(e.sch)?t('schale.rest'):t(s?'schale.leer':'dreck.leer')]);return{L:L,g:g}}
// Der Eintrag auf der Karte kann älter sein als der Tag: Zahlen frisch aus dem Weltkern holen und einsetzen
function fuelle(nr,meldung){var k=kartEl(),b=k&&k.querySelector('.thFans');if(!b)return Promise.resolve(null);return hole(nr).then(function(x){var k=kartEl();if(!x||!TX||!k||k.hidden||!b.isConnected||b.dataset.nr!==String(nr)||b.dataset.n!==x.e.n)return null;var z=zeilen(x);b.textContent='';
  if(meldung)z.L[z.L.length-1]=[meldung];z.L.forEach(function(q){var p=D.createElement('p');p.textContent=q[0];if(q[1]){var s=D.createElement('span');s.className='leise';s.textContent=' '+q[1];p.appendChild(s)}b.appendChild(p)});
  if(z.g){var x2=D.createElement('button');x2.type='button';x2.className='knopf klein';x2.dataset.th8=nr;x2.textContent=t('knopf',{g:z.g});x2.onclick=function(){x2.disabled=true;leere(nr).then(function(g){fuelle(nr,g?t('genommen',{g:g}):t('nichts'))})};b.appendChild(x2)}return z})}
// Befehl schicken und warten, bis der Weltkern ihn gebucht hat. → Gold aus der Schale. Doppelt tippen schickt nur einmal.
function leere(nr){if(LAEUFT[nr])return LAEUFT[nr];var k=kern();if(!k)return Promise.resolve(0);return LAEUFT[nr]=hole(nr).then(function(a){var vor=a?Math.floor(ganz(a.e.sch)/100):0;if(!vor)return 0;k.befehl('totenSchale',{nr:nr});
  return new Promise(function(ok){var n=0;(function frag(){setTimeout(function(){hole(nr).then(function(b){if(b&&ganz(b.e.sch)<100)ok(vor);else if(++n>25)ok(0);else frag()},function(){ok(0)})},120)})()})}).then(function(g){delete LAEUFT[nr];return g},function(){delete LAEUFT[nr];return 0})}
function abschnitt(e){if(!TX||e.muster||!kern())return[];setTimeout(function(){var k=kartEl();if(!k||k.hidden||k.dataset.id!=='th-geist-'+e.nr||k.querySelector('.thFans'))return;var b=D.createElement('div'),z=k.querySelector('.thZeilen')||k;b.className='thFans';b.dataset.nr=e.nr;b.dataset.n=e.n;z.appendChild(b);fuelle(e.nr)},0);return[]}
// Die Schale auf dem Hügel (ab Schmuck 1): eigene Antippfläche vor dem Grab. Neue Gräber und Kammern bekommen sie beim nächsten Blick.
function schalen(){var H=root.L4TOTE,U=root.L4U,K=U&&U.offen&&U.offen()==='totenhalle'&&U.instanz();if(!K||!TX||!kern())return;H.eintraege(H.etage()).forEach(function(e){if(!(e.schmuck>0)||!H.geist(e.nr)||K.ortVon('th-schale-'+e.nr))return;var p=H.stelle(e.nr);
  K.ort({id:'th-schale-'+e.nr,name:t('schale.name'),sub:e.n,platzhalter:false,rect:{x:p.x-16,y:p.y+4,w:32,h:27},tuer:{x:p.x,y:p.y+35},anker:{x:p.x,y:p.y+4}})})}
function schaleTipp(nr){var k=kartEl(),H=root.L4TOTE,q=H.geist(nr);if(!k||!q)return;k.classList.remove('thKarte','thRedet');k.dataset.id='th-schale-'+nr;k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b></b><br><span class="leise"></span><p class="l4schild"></p><p class="thSchale"></p>';
 k.querySelector('b').textContent=t('schale.name');k.querySelector('.leise').textContent=q.e.n;k.querySelector('.l4schild').textContent='“'+t('schale.schild')+'”';k.hidden=false;leere(nr).then(function(g){if(k.dataset.id!=='th-schale-'+nr)return;k.querySelector('.thSchale').textContent=g?t('genommen',{g:g}):t('nichts')})}
root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{},m=d.karte==='totenhalle'&&/^th-schale-(\d+)$/.exec(d.id);if(!m)return;ev.preventDefault();schaleTipp(+m[1])});
P.leere=leere;P.schalen=schalen;P.texte=function(){return TX};
if(!root.AT3ORDENKASSE&&D.head){var mo8=D.createElement('script');mo8.src=BASIS+'ordenkasse.js'+(V?'?v='+V:'');D.head.appendChild(mo8)}      // MO8: Karte des Abts
root.fetch(BASIS+'sprache/totenfans-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;var H=root.L4TOTE;if(H&&H.karte)H.karte({id:'totenfans',zeilen:abschnitt});setInterval(schalen,1000)}).catch(function(x){if(root.console)console.warn('TH8 texts:',x)});
if(D.head){var st=D.createElement('style');st.textContent='#ludus4 .thFans p{margin:4px 0}#ludus4 .thFans .knopf{margin:2px 0 4px}';D.head.appendChild(st)}
})(typeof self!=='undefined'?self:this);
