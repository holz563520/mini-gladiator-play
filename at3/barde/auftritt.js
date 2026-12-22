// WAS DIE DATEI TUT: Der Auftritt des Barden (AT3 Schritt BD5, BARDE_FAHRPLAN.md), self.AT3AUFTRITT im Hauptkern: Regie zwischen Dichter (BD2), Figur (BD3) und Gesang (BD4).
// Ablauf: Pause → stimmen → singen → verbeugen → Pause → meckern → Pause. Ein Lied alle 3 bis 5 Minuten Echtzeit, dasselbe höchstens dreimal je Sitzung, nachts Ruhe. Zuerst immer der letzte Kampf.
// · Ohne Ton: Sprechblase Zeile für Zeile, Mund, Hand und Kette nach dem Takt des Liedes. Mit Knopf „Voice“: alles nach AT3GESANG.lage(). Lehnt der Gesang ab, bleibt es bei Sprechblasen.
// · Neuer Kampf, während er singt: Ende am Taktende, „Wait. Fresh corpse.“, stimmen, neues Lied. Kommen zwei kurz nacheinander, zählt der letzte.
// · Er schweigt, solange ein Fenster, ein Kampf oder eine Karte unter Tage offen, das Feld weggescrollt oder er zu weit weg ist (ohne Ton: außerhalb des Bildausschnitts). Danach singt er ab der unterbrochenen Zeile weiter.
//   Antippen unterbricht nicht (die laufende Zeile bleibt stehen). Seine eigene Karte (BD8) meldet sich mit karte(true) an, dann singt er weiter, ohne Sprechblase.
// Schnittstelle: lage() → {lied, zeile, silbe, singt, ton, nr} oder null, wenn er nicht singt (zeile −1 im Vorspiel, silbe −1 vor dem ersten Ton).
//   Für BD8: karte(an), singe(nr) hebt das Schweigen für heute auf, auch wenn der Weltkern die Antwort noch nicht kennt.
//   karte(an), singe(nr) (Lied zu dieser Meldung, ohne nr das letzte noch einmal), schweig() (sofort still, bis singe() oder ein neuer Tag), lieder() → [{nr, tag, art, lied, mal}].
// Meldungen kommen aus dem Weltkern: kern.leute({frage:'barde'}) → {barde: AT3BARDE.daten(z)} (BD1). Gebraucht werden L, alt und still (1 = schweigt heute).
//   Ist BD1 aus, singt er neutrale Lieder: „Nichts passiert“ behauptet er nur, wenn wirklich keine Meldung von heute oder gestern da ist.
// Leistung: gesungen wird in der Bildschleife (nur dann läuft sie), sonst zweimal je Sekunde ein kurzer Blick. Nichts im Spielstand. Texte: sprache/barde-en.json „auftritt“. Notausschalter ?bd5=0, ?bd=0.
(function(root){
'use strict';
var MAL=3,PAUSE=[180000,300000],ERST=12000,FRISCH=5000,WIEDER=4000,STIMMEN=3600,WARTE=14000,TAG=12000,HOER=.13;

// ── Reine Rechnung (auch in Node) ──
function kampf(m){return m.sieg===0||m.sieg===1||m.sieg===2}
function letzterKampf(L){var b=null;(L||[]).forEach(function(m){if(kampf(m)&&(!b||m.nr>b.nr))b=m});return b}
function rang(m){return kampf(m)?4.5:m.rang||9}      // ältere Kämpfe erst nach den wichtigen Ereignissen
// Welche Meldung ist dran? mal = {id: wie oft gesungen}, zuletzt = nr des vorigen Lieds. null = nichts Neues, dann singt er über Rüben. „langeweile“ gilt nur, solange nichts Neueres da ist.
function waehle(L,mal,zuletzt){var k=letzterKampf(L),K,n=0;if(k&&!mal[k.id])return k;(L||[]).forEach(function(m){n=Math.max(n,m.nr)});
 K=(L||[]).filter(function(m){return!(m.art==='langeweile'&&m.nr<n)&&m.nr!==zuletzt&&(mal[m.id]||0)<MAL});
 K.sort(function(a,b){return(mal[a.id]||0)-(mal[b.id]||0)||(k===b?1:0)-(k===a?1:0)||rang(a)-rang(b)||b.nr-a.nr});return K[0]||null}
// Zeitplan eines Lieds ohne Ton (ms): ein Takt Vorspiel, dann Zeile an Zeile
function plan(l){var s=60000/(l.bpm||100),t=4*s,Z=l.zeilen.map(function(z){var a=t;t+=(z.takte||2)*4*s;return{ab:a,bis:t,s:z.schlag.map(function(b){return a+b*s}),v:z.silben}});return{s:s,z:Z,dauer:t}}
function weit(x){return/[ao]/.test(x)?1:/[eiy]/.test(x)?.5:.35}
function stelle(P,t){var R={zeile:-1,silbe:-1,mund:0,schlagNr:t<0?0:Math.floor(t/P.s)+1,schlag:0,ende:t>=P.dauer},i,b=(R.schlagNr-1)%4;R.schlag=b===0?1:b===2?.7:.45;
 if(R.ende){R.zeile=P.z.length-1;return R}for(i=0;i<P.z.length&&P.z[i].ab<=t;i++)R.zeile=i;if(R.zeile<0)return R;
 var z=P.z[R.zeile];for(i=0;i<z.s.length&&z.s[i]<=t;i++)R.silbe=i;if(R.silbe>=0){var a=z.s[R.silbe],d=Math.min(1.5*P.s,(R.silbe+1<z.s.length?z.s[R.silbe+1]:a+1.5*P.s)-a),u=(t-a)/d;R.mund=u<.5?weit(z.v[R.silbe]):u<.78?.4:0}return R}
function restTakt(P,t){var T=4*P.s,r=T-(t%T);return r<300?r+T:r}
// Lautstärke: Barde im Feld, Betrachter schwebt je nach Zoom höher oder tiefer
function laut(dx,dy,z){var h=260/Math.max(.05,z),e=(dx*dx+dy*dy+h*h)/(460*460);return 1/(1+e)}
var REIN={waehle:waehle,plan:plan,stelle:stelle,restTakt:restTakt,laut:laut,letzterKampf:letzterKampf,MAL:MAL,PAUSE:PAUSE};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var D=root.document,B=root.L4BARDE,L4=root.L4,SKRIPT=D.currentScript&&D.currentScript.src||'',HIER=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),Q=(SKRIPT.match(/\?v=[^&#]+/)||[''])[0];
if(!B||!L4||/[?&]bd5?=0(?![0-9])/.test(root.location.search||''))return;
var ZEIT=null;function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function zf(a,b){return a+Math.random()*(b-a)}      // nur Darstellung
var M={lieder:0,abbruch:0,fehler:'',n:0,ms:0,max:0,grund:''};
var DAT=null,TX=null,GEDICHT={},ALT=null,MAL_={},ZULETZT=null,LEER=0,KARTE=false,STUMM=null,DOCH=null,WUNSCH=null,HATTE=0;
var Z={ph:'pause',t:0,m:null,lied:null,P:null,ton:false,ab:0,zeile:-2,nr:0,start:0,bereit:null},NAECHST=null,MECKER=0,REST=null,STILL='',HOLT=0,FRAGT=0,LAUT=-1;

// ── Laden: Dichter und Texte mit dem ersten Blick, der Gesang erst mit eingeschalteter Stimme ──
var LAD={};function skript(n,g){return LAD[n]||(LAD[n]=root[g]?Promise.resolve(root[g]):new Promise(function(ok,no){var s=D.createElement('script');s.src=HIER+n+Q;s.onload=function(){ok(root[g])};s.onerror=function(){LAD[n]=null;s.remove();no(new Error(n))};D.head.appendChild(s)}))}
var DA=0;function laden(){if(DA)return;DA=1;Promise.all([skript('dichter.js','AT3DICHTER').then(function(d){return d.lade(HIER+'../')}),B.bereit]).then(function(){TX=(B.texte()||{}).auftritt||{};DA=2},function(e){M.fehler=String(e&&e.message||e);if(root.console)console.warn('BD5 Barde:',e)})}
function spiel(){return root.AT3SPIEL||null}
function kern(){var S=spiel(),k=S&&S.kern&&S.kern();return k&&k.leute?k:null}
function heute(){var k=kern(),z=k&&k.zustand;return z&&z.tick>=0?Math.floor(z.tick/TAG):0}
function seed(){var S=spiel(),w=S&&S.wahl&&S.wahl();return w&&w.seed!=null?w.seed>>>0:1}
function stimme(){var S=spiel(),x=S&&S.stimme&&S.stimme();return!!(x&&x.istAn()&&S.ton&&S.ton())}

// ── Meldungen: alle 4 s nachsehen. Vor der allerersten Meldung antwortet der Kern null: dann ist der erste Kampf wirklich neu ──
var NICHTS=false;
function holen(t){var k=kern();if(!k||FRAGT&&t-FRAGT<10000||t<HOLT)return;FRAGT=t||1;HOLT=t+4000;k.leute({frage:'barde'}).then(function(r){FRAGT=0;if(r&&r.barde)nimm(r.barde);else NICHTS=true},function(){FRAGT=0})}
function nimm(d){if(!d||!Array.isArray(d.L))return;var erst=!DAT&&!NICHTS,k,t=jetzt();DAT=d;k=letzterKampf(d.L);if(!k||k.nr<=HATTE)return;HATTE=k.nr;if(erst)return;REST=null;WUNSCH=null;
 if(Z.ph==='singen')abbrechen(t);else if(Z.ph==='stimmen'){Z.bereit=null;stimmen(t)}else if(Z.ph==='pause'&&NAECHST!=null)NAECHST=Math.min(NAECHST,t+FRISCH);else if(Z.ph!=='ende')NAECHST=t+FRISCH}
// Gedichtet wird der Reihe nach (nr), damit derselbe Spielstand nach dem Laden dieselben Lieder ergibt; je Blick eines, die Lieder über Rüben kommen dazwischen
function gedicht(m){var l=GEDICHT[m.id];if(l)return l;if(!ALT)ALT=(DAT&&DAT.alt||[]).slice(-40);l=root.AT3DICHTER.lied(m,seed(),ALT);if(!l)return null;ALT=ALT.concat(l.paare).slice(-40);return GEDICHT[m.id]=l}
function offen(){var b=null;(DAT&&DAT.L||[]).forEach(function(m){if(!GEDICHT[m.id]&&(!b||m.nr<b.nr))b=m});return b}
function vorrat(){var m=offen(),k;if(m)return!gedicht(m);k=Object.keys(GEDICHT);if(k.length>30)k.slice(0,k.length-20).forEach(function(i){if(!(Z.m&&Z.m.id===i)&&!(DAT&&DAT.L||[]).some(function(m){return m.id===i}))delete GEDICHT[i]});return true}
function vonNr(nr){var L=DAT&&DAT.L||[];for(var i=0;i<L.length;i++)if(L[i].nr===nr)return L[i];return Z.m&&Z.m.nr===nr?Z.m:null}
function ohneAnlass(){var h=heute(),L=DAT&&DAT.L,ruhig=!!L&&!L.some(function(m){return m.tag>=h-1});LEER++;return{nr:-LEER,id:'leer-'+h+'-'+LEER,tag:h,art:ruhig?'leer':'stille',rang:5,titel:'',sieg:null,sk:0,wir:[],die:[],taten:[],w:{}}}
function schweigt(){var h=heute();return STUMM===h||!!(DAT&&DAT.still>0&&DOCH!==h)}

// ── Darf er? '' = ja, sonst der Grund ──
function flaeche(r,c){return Math.max(0,Math.min(r.right,c.right)-Math.max(r.left,c.left))*Math.max(0,Math.min(r.bottom,c.bottom)-Math.max(r.top,c.top))}
function lautJetzt(){var k=L4.kamera();return laut(k.x-B.ort.x,k.y-(B.ort.y-26),k.z)}
// Ohne Ton lohnt das Singen nur, wenn man ihn sieht
function imBild(){var k=L4.kamera();return Math.abs(k.x-B.ort.x)<k.cw/2/k.z&&Math.abs(k.y-B.ort.y+30)<k.ch/2/k.z+20}
function hindernis(){var K=root.AT3Kampf,U=root.L4U,cv,r,i,l,n=0;if(D.hidden)return'weg';if(K&&K.offen)return'kampf';if(U&&U.offen&&U.offen())return'unten';if(!L4.laeuft())return'feld';if(stimme()?lautJetzt()<HOER:!imBild())return'fern';if(KARTE)return'';
 cv=L4._cv();if(!cv)return'feld';r=cv.getBoundingClientRect();var c={left:Math.max(0,r.left),top:Math.max(0,r.top),right:Math.min(root.innerWidth,r.right),bottom:Math.min(root.innerHeight,r.bottom)},g=Math.max(1,(c.right-c.left)*(c.bottom-c.top));
 l=cv.parentNode&&cv.parentNode.querySelector('.l4karte');if(l&&!l.hidden)return'karte';
 l=D.querySelectorAll('[role=dialog]');for(i=0;i<l.length;i++)if(!l[i].hidden&&l[i].getClientRects().length&&flaeche(l[i].getBoundingClientRect(),c)>g*.08&&root.getComputedStyle(l[i]).visibility!=='hidden')return'fenster';
 for(i=1;i<4;i++){l=D.elementFromPoint(c.left+(c.right-c.left)*i/4,(c.top+c.bottom)/2);if(l&&l!==cv&&!l.contains(cv))n++}return n>1?'verdeckt':''}

// ── Regie ──
function phase(n,t){Z.ph=n;Z.t=t}
// Sprechblase so breit und so weit verschoben, dass sie im Bildausschnitt bleibt (Handy hochkant)
function rede(x,ms){var k=L4.kamera(),w=k.cw/k.z,b=Math.max(60,Math.min(128,w-24)),g=b+14,a=B.ort.x-6,l=k.x-w/2+3,re=k.x+w/2-3;B.blase(x,ms,{breit:b,bei:Math.max(.12,Math.min(.88,Math.max(1-(re-a)/g,Math.min(.72,(a-l)/g))))})}
function sag(k,ms){var L=TX&&TX[k];if(!L||!L.length||KARTE)return;var i=Math.floor(Math.random()*L.length);if(i===sag[k])i=(i+1)%L.length;sag[k]=i;rede(L[i],ms)}
function pause(t,ms){phase('pause',t);NAECHST=t+(ms==null?zf(PAUSE[0],PAUSE[1]):ms)}
function stimmen(t){var m=WUNSCH||waehle(DAT&&DAT.L,MAL_,ZULETZT),ab=0,r=REST;REST=null;
 if(r&&!WUNSCH&&t-r.t<120000){m=r.m;ab=r.zeile}WUNSCH=null;if(!m)m=ohneAnlass();var l=gedicht(m);if(!l){pause(t);return}
 Z.m=m;Z.lied=l;Z.P=plan(l);Z.ab=Math.max(0,ab);Z.ton=false;phase('stimmen',t);B.haltung('stimmen',STIMMEN);Z.runde=t;
 var z=Z.bereit={ok:null};if(!stimme()){z.ok=false;return}
 skript('gesang.js','AT3GESANG').then(function(G){if(z!==Z.bereit)return;if(!G||!G.ein(spiel().ton()))throw new Error('ton');return G.bereite(l,seed()).then(function(){z.ok=true})}).catch(function(e){z.ok=false;z.grund=e&&(e.grund||e.message)})}
function anfangen(t){var G=root.AT3GESANG;Z.zeile=-2;Z.nr=0;LAUT=-1;Z.ton=!!(Z.bereit&&Z.bereit.ok&&stimme()&&G);if(Z.ton){lautstellen();Z.ton=G.spiele(Z.ab)}Z.bereit=null;
 Z.start=t-(Z.ab?Z.P.z[Z.ab].ab-4*Z.P.s:0);phase('singen',t);B.haltung('singen',0);M.lieder++;schleife()}
function lautstellen(){var v=lautJetzt();if(Math.abs(v-LAUT)>.02){LAUT=v;root.AT3GESANG.laut(v)}}
function stand(t){return Z.ton?root.AT3GESANG.lage():stelle(Z.P,t-Z.start)}
function zeige(t,l){var z=Z.lied.zeilen[l.zeile];if(!z||KARTE)return;var ms=Z.ton?z.takte*2800:Math.max(400,Z.P.z[l.zeile].bis-(t-Z.start));rede(z.text,ms+250)}
function fuehre(t,halt){var l=stand(t);if(!l||l.ende){if(!halt){if(Z.zeile>=Z.lied.zeilen.length-1)fertig(t);else{unterbrich(t);NAECHST=t+WIEDER}}return false}
 if(Z.ab&&!Z.ton&&l.zeile<Z.ab)l.zeile=l.silbe=-1,l.mund=0;      // Wiedereinstieg: ein Takt Vorspiel statt der Zeile davor
 if(l.zeile!==Z.zeile){Z.zeile=l.zeile;if(l.zeile>=0&&!halt)zeige(t,l)}
 B.mund(l.mund);if(l.schlagNr!==Z.nr){Z.nr=l.schlagNr;if(l.schlagNr)B.schlag(Math.max(.35,l.schlag))}
 if(Z.ton){lautstellen();if(!stimme()){root.AT3GESANG.aus();Z.ton=false;Z.start=t-(Z.zeile<0?0:Z.P.z[Z.zeile].ab);Z.nr=0}}return true}
function fertig(t){var id=Z.m.id;MAL_[id]=(MAL_[id]||0)+1;ZULETZT=Z.m.nr;B.mund(0);phase('bogen',t);B.haltung('verbeugen');sag(Math.random()<.5&&niemand()?'leererPlatz':'danach',2600)}
// Steht jemand an einem der sechs Zuhörerplätze? (BD7 stellt echte Besucher dorthin)
function niemand(){var F=L4.figuren(),i,j;for(i=0;i<F.length;i++)if(F[i].id!=='bd3-tullius')for(j=0;j<B.zuhoerer.length;j++)if(Math.abs(F[i].x-B.zuhoerer[j].x)<26&&Math.abs(F[i].fy-B.zuhoerer[j].y)<22)return false;return true}
// Neuer Kampf: bis zum Taktende weiter, dann ausrufen
function abbrechen(t){M.abbruch++;Z.bis=t+(Z.ton?root.AT3GESANG.stopp()*1000:restTakt(Z.P,t-Z.start));phase('ende',t);schleife()}
// Fenster auf, Feld weg: rasch ausblenden und die Stelle merken
function unterbrich(t){if(Z.ph==='singen'){var l=stand(t);REST={m:Z.m,zeile:Math.max(Z.ab,l&&!l.ende?l.zeile:Z.zeile,0),t:t};if(Z.ton){var G=root.AT3GESANG;G.laut(0);LAUT=-1;setTimeout(function(){if(Z.ph!=='singen')G.stopp(true)},D.hidden?0:450)}}
 else if(Z.ph==='stimmen'){Z.bereit=null;if(Z.ab)REST={m:Z.m,zeile:Z.ab,t:t}}B.mund(0);B.blase('');B.haltung('stehen',0);phase('pause',t)}

function schritt(t){var g=hindernis();M.grund=g;
 if(schweigt()&&!WUNSCH&&!g)g='schweigt';else if(STUMM!=null&&STUMM!==heute())STUMM=null;
 if(!D.hidden&&g!=='kampf'){if(STILL&&!g&&STILL!=='schweigt')HOLT=0;holen(t)}
 if(g){if(Z.ph!=='pause')unterbrich(t);if(REST&&g!=='schweigt')REST.t=Math.max(REST.t,t-60000);if(g==='schweigt')REST=null;STILL=g;return}
 if(STILL){STILL='';NAECHST=NAECHST==null?t+ERST:REST?t+WIEDER:Math.max(NAECHST,t+WIEDER)}
 laden();if(DA!==2)return;if(NAECHST==null)NAECHST=t+ERST;
 var a=t-Z.t,nacht=B.lage().nacht,fertigGedichtet=vorrat();
 if(Z.ph==='pause'){if(t>=NAECHST&&(!nacht||WUNSCH)&&fertigGedichtet&&!(FRAGT&&t-FRAGT<3000))stimmen(t);else if(MECKER&&t>=MECKER&&!nacht&&NAECHST-t>15000){MECKER=0;phase('meckern',t);B.haltung('meckern');sag('meckern',3800)}}
 else if(Z.ph==='stimmen'){if(t-Z.runde>=STIMMEN){if(Z.bereit.ok===null&&a<WARTE){Z.runde=t;B.haltung('stimmen',STIMMEN)}else anfangen(t)}}
 else if(Z.ph==='ruf'){if(a>=2400)stimmen(t)}
 else if(Z.ph==='bogen'){if(a>=2700){MECKER=Math.random()<.6?t+zf(20000,45000):0;pause(t,WUNSCH?0:NAECHST>t&&NAECHST<t+FRISCH*2?NAECHST-t:null)}}
 else if(Z.ph==='meckern'){if(a>=5300)phase('pause',t)}}
function nachruf(t){var k=letzterKampf(DAT&&DAT.L),tot=k&&(k.wir||[]).concat(k.die||[]).some(function(p){return p[2]});B.mund(0);phase('ruf',t);B.haltung('stehen',0);sag(tot?'frischTot':'frisch',2300)}

// Bildschleife, nur während er singt
var RAF=0;function schleife(){if(!RAF&&ZEIT==null)RAF=root.requestAnimationFrame(bild)}
function bild(){RAF=0;takt(jetzt());if(Z.ph==='singen'||Z.ph==='ende')schleife()}
function takt(t){var a=root.performance.now();if(Z.ph==='singen')fuehre(t,false);else if(Z.ph==='ende'&&(!fuehre(t,true)||t>=Z.bis))nachruf(t);a=root.performance.now()-a;M.n++;M.ms+=(a-M.ms)/Math.min(M.n,200);if(a>M.max)M.max=a}
var UHR=setInterval(function(){if(ZEIT==null)schritt(jetzt())},500);

var alt=B.tippen;B.tippen=function(){if(Z.ph==='singen'){var t=jetzt(),l=stand(t);if(l&&l.zeile>=0&&!l.ende)zeige(t,l);return true}if(Z.ph==='stimmen'||Z.ph==='ende'||Z.ph==='ruf')return true;return alt()};
root.AT3AUFTRITT={
 lage:function(){if(Z.ph!=='singen'&&Z.ph!=='ende')return null;var l=stand(jetzt());if(!l||l.ende)return null;var v=Z.ab&&l.zeile<Z.ab;return{lied:Z.lied,zeile:v?-1:l.zeile,silbe:v?-1:l.silbe,singt:true,ton:Z.ton,nr:Z.m.nr}},
 karte:function(an){KARTE=!!an;if(an)B.blase('');return KARTE},
 singe:function(nr){var m=nr==null?Z.m:vonNr(nr);if(!m)return false;STUMM=null;DOCH=heute();REST=null;var t=jetzt();if(Z.ph==='singen'||Z.ph==='stimmen')unterbrich(t);REST=null;WUNSCH=m;NAECHST=t;if(Z.ph!=='bogen')phase('pause',t);return true},
 schweig:function(){STUMM=heute();DOCH=null;if(Z.ph!=='pause')unterbrich(jetzt());REST=null;return true},
 lieder:function(){return(DAT&&DAT.L||[]).slice().sort(function(a,b){return b.nr-a.nr}).map(function(m){return{nr:m.nr,tag:m.tag,art:m.art,lied:GEDICHT[m.id]||null,mal:MAL_[m.id]||0}})},
 zustand:function(){return{phase:Z.ph,grund:M.grund,ton:Z.ton,naechst:NAECHST==null?null:NAECHST-jetzt(),meldung:Z.m,titel:Z.lied&&Z.lied.titel,mess:M,bd1:!!DAT,geladen:DA===2,rest:REST&&REST.zeile}},
 _zeit:function(t){ZEIT=t;if(t!=null){takt(t);schritt(t)}return ZEIT},_daten:nimm,_bald:function(){NAECHST=jetzt()},_rein:REIN,_ende:function(){clearInterval(UHR)}};
})(typeof self!=='undefined'?self:this);
