// WAS DIE DATEI TUT: Die Maler am Markt (AT3 Schritt ML1, MALER_FAHRPLAN.md): AT3MALER. Nur Rechnung, nichts zu sehen: Können „Painting“, zwei Staffeleien, Aufträge echter Reisender, Bezahlung, Zaun, Album.
// · Können: g.mal = {k, p} in Zehnteln (10 bis 1000), heute und Potenzial. Fehlt es (alter Stand, neu Gekaufte), folgt es fest aus der Kennung des Gladiators (werte); gespeichert wird es mit dem ersten Pinsel.
//   Je Bild +1,2 und je Tag mit Üben +0,6, beides × (1 − Können/100)^0,65; über dem Potenzial zehnmal langsamer. Bruchteile eines Zehntels entscheidet ein fester Wurf, im Mittel geht nichts verloren.
// · Zuweisen: Befehle malerHin {platz: 0|1, pid} (besetzt: der alte geht, der neue kommt) und malerWeg {platz}. Wer malt, kämpft, reist, trainiert und schmiedet nicht: schmied.js hilft/hilfAm fragen malt/maltAm.
//   Tod oder Verkauf gibt den Platz frei, schwer Verletzte ruhen (der Platz bleibt ihnen). Ein angefangenes Bild ist dann verloren, der Kunde zahlt nichts (zahl.ab).
// · Kunden: Reisende aus marktreise.js, die da sind und am Waffenstand schon dran waren (danach kommen in kern.js auch Köpfe und Kleinkram vor den Malern), je Besuch höchstens ein Bild. Gemalt wird ein echter eigener
//   Gladiator, bei Fans ihr Liebling, sonst nach Ruhm; der Wunsch passt zu seinen Daten. Wen, Wunsch, Güte, Preis und Gebote stehen fest, bevor der erste Strich fällt. Der Preis ist bis dahin im Beutel des Kunden
//   zurückgelegt, seine Abreise wartet auf das Bild. Reicht das Geld oder das Tageslicht nicht, wird es eine Skizze (halbe Zeit, halber Preis).
// · Fertig: verkauft (Gold genau einmal in z.bau.gold, Bild ins Album) oder an den Zaun (Handel geplatzt, Kunde fort). Vom Zaun gibt es Bilder zum halben Schild. Ist der Zaun voll, heizt das älteste den Ofen (zahl.ofen).
//   Immer gilt: vergebene Nummern = verkauft + Zaun + Ofen + abgebrochen + auf der Staffelei.
// Spielstand z.ml (optional, erst mit dem ersten malerHin): {v, n: nächste Nummer, S: [Staffelei, Staffelei], zaun, alb, tag: {d, n, gold}} nach der festen Schnittstelle, dazu b: Besucher, die schon dran waren,
//   zahl: {verk, ofen, ab}, erl: alles Gold. Staffelei {pid, ab, auf} und u: letzter Tag mit Üben. Am Bild zusätzlich: waffe (Lieblingswaffe beim Wunsch 'with weapon'), fall (1 Lucky Accident, −1 Sneezed), handel (nach
//   dem Feilschen, AT3FEILSCHEN), halb: 1 = vom Zaun verkauft. Am Mann mlt = [von, bis], Spieltage am Pinsel nach dem Zurückholen (für maltAm).
// Einheiten: g.mal, werte und bild.maler.k (ML2) in Zehnteln; stufe(k), kleid(k) und alles in meld und daten in ganzen Punkten 1 bis 100. Am Aussehen zusätzlich look.na = Zahl der Narben (ML2).
// Kerne: nur Weltkern (stufe, kleid, schild, werte überall). Kosten: ein Blick je Spielstunde, Arbeit nur beim Auftrag; ein Bild rund 1 KB im Spielstand, höchstens 32. Kein Math.random, eigene Ströme aus dem Seed.
// Zahlen: daten/maler.json (Vorschläge). Der Weltkern wartet, bis sie da sind (vorab). Notausschalter ?ml=0 und ?ml1=0: Maler gehen ihren normalen Tag, niemand bestellt, z.ml und Können bleiben gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',MOD={};
function mod(g,f){if(root[g])return root[g];if(MOD[g])return MOD[g];try{if(NODE)return MOD[g]=require('./'+f);if(typeof root.importScripts==='function'){root.importScripts(f+Q);return root[g]||null}}catch(e){if(root.console)console.warn('Painters:',f,e)}return null}
function MR(){var m=mod('AT3MARKTREISE','marktreise.js');return m&&!m.AUS?m:null}
function SOU(){return mod('AT3SOUVENIRS','souvenirs.js')}
function FEI(){var f=mod('AT3FEILSCHEN','feilschen.js');return f&&!f.AUS?f:null}
function TB(){return mod('AT3TOTENBUCH','totenbuch.js')}
function SMI(){return mod('AT3SCHMIED','schmied.js')}
function STD(){var s=mod('AT3STAND','waffenstand.js');return s&&!s.AUS?s:null}
function ASS(){return mod('AT3ASSESS','assessment.js')}
function BAU(){return mod('AT3BAU','bau.js')}
var AUS=/[?&]ml1?=0(?![0-9])/.test(Q);
var V=1,TAG=12000,STUNDE=500,M31=2147483647,HAND=[['lh','lfa','lua'],['rh','rfa','rua']],WUNSCH=['as he is','victorious','complete','in memoriam','with weapon','with me in it','taller','with rat'];

function kopie(x){return JSON.parse(JSON.stringify(x))}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'?s.slice(0,n):''}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hs(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return mix(h)}
function seedVon(z){return(z.wg?z.wg.seed:z.seed)>>>0}
function tagVon(z){return Math.floor(z.tick/TAG)}
function strom(s,a,b){var h=mix((s>>>0)^0x4d414c31^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))|0;return function(){h=h+0x6D2B79F5|0;var t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// x hoch e (x ≥ 0, e ≥ 0) nur mit Malnehmen und Wurzeln: auf jedem Gerät Bit für Bit gleich
function hoch(x,e){var r=1,n=Math.floor(e),f=e-n,w=x;while(n-->0)r*=x;for(var i=0;i<30&&f>0;i++){w=Math.sqrt(w);f*=2;if(f>=1){r*=w;f-=1}}return r}
function neu(){return{v:V,n:1,S:[{pid:0,ab:0,auf:null,u:-1},{pid:0,ab:0,auf:null,u:-1}],zaun:[],alb:[],tag:{d:-1,n:0,gold:0},b:[],zahl:{verk:0,ofen:0,ab:0},erl:0,z:0}}

// ── Zahlen ──
var D=null,LADEN=null,FEHL=0;
function laden(){if(LADEN)return LADEN;if(NODE){D=require('./daten/maler.json');return LADEN=Promise.resolve(D)}
 LADEN=root.fetch('daten/maler.json'+Q).then(function(r){if(!r.ok)throw new Error('maler '+r.status);return r.json()}).then(function(d){return D=d});LADEN.then(null,function(){LADEN=null});return LADEN}
// Weltkern, vor jedem Tick: true = weiterrechnen. Erst mit der ersten Staffelei wird geladen; nach drei Fehlversuchen geht es ohne Aufträge weiter
function vorab(z,fertig){if(AUS||D||FEHL>2||!z.ml)return true;if(LADEN)return false;
 laden().then(fertig,function(e){if(++FEHL>2&&root.console)console.warn('Painters:',e);(root.setTimeout||function(f){f()})(fertig,500*FEHL)});return false}

// ── Können ──
// Startwert 1 bis 15, Potenzial 20 bis 100 (Mitte häufiger), fest aus der Kennung
function werte(g){var m=g&&g.mal;if(m&&G(m.k,10,1000)&&G(m.p,10,1000))return{k:m.k,p:m.p};var r=strom(hs(g&&(g.id!=null?g.id:g.name)||'?'),1,2),k=1+Math.floor(r()*15);return{k:k*10,p:(20+Math.floor((r()+r())*40.5))*10}}
function punkte(k){return Math.max(1,Math.min(100,Math.floor(k/10)))}
function stufe(k){return Math.max(0,Math.min(10,Math.floor(k/10)))}
function kleid(k){return k>=95?5:k>=80?4:k>=60?3:k>=40?2:k>=20?1:0}
// Zuwachs in Zehnteln (mit Bruchteil) für die Grundmenge n
function zuwachs(m,n){return n*hoch(Math.max(0,1-m.k/1000),D.lernen.hoch)*(m.k>=m.p?D.lernen.ueber:1)}
function lerne(g,n,u){var m=werte(g),x=zuwachs(m,n),e=Math.floor(x);if(u<x-e)e++;m.k=Math.min(1000,m.k+e);g.mal=m;return e}
// Heilung und Eingriffe geben eine ganze Abschrift des Gladiators zurück; was er inzwischen gelernt hat, bleibt (gladiatoren.js)
function behalte(alt,g){if(alt&&alt.mal&&g){var m=werte(alt);if(!g.mal||werte(g).k<m.k)g.mal=m}return g}
function haende(g){var b=g&&g.body||{};return HAND.filter(function(H){return !H.some(function(t){return b[t]&&b[t].missing})}).length}

// ── Wer malt? ──
function mann(z,pid){var r=z.gla&&z.gla.per[pid];return r&&r.g&&!r.g.dead&&!(r.zustand&&r.zustand.tot)?r:null}
function malt(z,pid){var M=z&&z.ml;if(AUS||!M)return false;pid=+pid;return pid>0&&(M.S[0].pid===pid||M.S[1].pid===pid)&&!!mann(z,pid)}
// Stand er am Spieltag d an der Staffelei? (training.js rechnet den Vortag nach)
function maltAm(z,pid,d){if(AUS||!z.ml||!z.gla)return false;pid=+pid;var r=z.gla.per[pid],t=r&&r.mlt;return !!t&&d>=t[0]&&d<=t[1]||malt(z,pid)&&z.ml.S.some(function(s){return s.pid===pid&&s.ab<=d})}
function offen(z){return !AUS&&!!z.ml&&z.ml.S.some(function(s){return s.pid&&mann(z,s.pid)})}      // marktreise.js: Es lohnt sich zu kommen, auch ohne Ware am Waffenstand
function hindert(z,pid){var S=SMI();return S?S.hindert(z,pid):'closed'}
function geaendert(z){z.ml.z++;z.gla.zaehler=(z.gla.zaehler|0)+1}
// Angefangenes Bild fällt weg, der Kunde behält sein Geld
function abbruch(z,s){var a=s.auf;if(!a)return;s.auf=null;z.ml.zahl.ab++;var m=mod('AT3MARKTREISE','marktreise.js');if(m)m.ruecklage(z,a.besuch,0)}
function frei(z,s){var r=z.gla.per[s.pid],d=tagVon(z);abbruch(z,s);if(r)r.mlt=[r.mlt&&r.mlt[1]>=s.ab?r.mlt[0]:s.ab,d];s.pid=0;s.ab=0;s.u=-1;geaendert(z)}

// ── Befehle ──
var QNR=0;      // Quittung z.ml.q = {n, art, platz, pid, ok, grund}, nicht im Spielstand
var ARTEN={malerHin:function(w){return !!w&&(w.platz===0||w.platz===1)&&G(w.pid,1,M31)},malerWeg:function(w){return !!w&&(w.platz===0||w.platz===1)}};
function befehl(z,art,w){if(AUS||!z.gla||!z.gla.platz)return;var M=z.ml||(z.ml=neu()),s=M.S[w.platz],pid=art==='malerHin'?w.pid:s.pid,e='';
 if(art==='malerWeg'){if(s.pid)frei(z,s);else e='empty'}
 else if(!(e=z.smi?hindert(z,w.pid):'closed')){      // ohne Schmied (z.smi) fragte niemand nach, ob er frei ist
  if(s.pid)frei(z,s);var g=z.gla.per[w.pid].g;g.mal=werte(g);s.pid=w.pid;s.ab=tagVon(z);if(!z.wv&&STD())z.wv=STD().neu()}      // leerer Waffenstand: ohne ihn bricht in kern.js niemand auf
 M.q={n:++QNR,art:art,platz:w.platz,pid:pid,ok:e?0:1,grund:e};geaendert(z)}

// ── Wen? ──
// Aussehen im Format des Totenbuchs: dessen eigener Eintrag in ein leeres Buch (wie koepfe.js)
function aussehen(z,r,pid){var T=TB();if(!T)return null;var b={tick:z.tick,tb:{format:1,t:[]}};T.eintragen(b,{g:r.g,r:{},pid:pid,e:{}});return narbig(b.tb.t[0])}
function narbig(e){var a=e&&e.a?kopie(e.a):null;if(a&&e.na>0)a.na=e.na|0;return a}
function waffeVon(M,a){var b='',k,t=a&&a.g&&(a.g.weapon||a.g.secondary);for(k in M||{})if(!b||M[k]>M[b])b=k;return t&&(!b||!(M[b]>(M[t.d]||0)+2))?txt(t.d,20):txt(b,20)}
// {id, name, tot, look, s: Siege, r: Ruhm 1,0 bis 1,8, w: Lieblingswaffe} oder null (dann gibt es von ihm kein Aussehen)
function modell(z,id,d){var r=mann(z,id),R=D.ruhm,x,a;function ruhm(f,s,tot){return Math.round(100*(1+R.zuschlag*Math.min(1,((f|0)+3*(s|0))/R.voll)+(tot>=0&&d-tot<R.tage?R.trauer:0)))/100}
 if(r){a=aussehen(z,r,id);return a?{id:id,name:txt(r.g.name,80)||'?',tot:-1,look:a,s:r.g.wins|0,r:ruhm(r.g.fights,r.g.wins,-1),w:waffeVon(r.g.mastery,a)}:null}
 var T=z.tb&&z.tb.t||[];for(var i=T.length-1;i>=0;i--){x=T[i];if(x&&x.p===id&&x.a&&x.a.v){var Z=x.z||[0,0,0];return{id:id,name:txt(x.n,80)||'?',tot:x.t|0,look:narbig(x),s:Z[1]|0,r:ruhm(Z[0],Z[1],x.t|0),w:waffeVon(null,x.a)}}}
 return null}
function wen(z,b,d,r){var m=b.fav?modell(z,b.fav.id,d):null;if(m)return m;var L=SOU()?SOU().kandidaten(z,d).map(function(c){return[c.id,c.w]}):[],id;
 if(!L.length)for(id in z.gla.per)if(mann(z,+id))L.push([+id,1]);      // noch keiner hat gekämpft: dann eben irgendeiner
 L.sort(function(p,q){return p[0]-q[0]});while(L.length){var s=0,i;L.forEach(function(c){s+=c[1]});var x=r()*s;for(i=0;i<L.length-1&&x>=L[i][1];i++)x-=L[i][1];if(m=modell(z,L.splice(i,1)[0][0],d))return m}return null}
function wunschVon(b,m,r){var W=D.wunsch,f=(m.look.f||[]).length,L=[],s=0,i,klein=m.look.h>0&&m.look.h<D.klein,eitel=r()*100<D.eitel;function da(k,ja){if(ja&&W[k]>0){L.push([k,W[k]]);s+=W[k]}}
 da('as he is',true);da('victorious',m.s>0);da('complete',f>0);da('in memoriam',m.tot>=0);da('with weapon',!!m.w);da('with me in it',b.art==='fan'&&m.tot<0);da('taller',klein||eitel);da('with rat',true);
 var x=r()*s;for(i=0;i<L.length-1&&x>=L[i][1];i++)x-=L[i][1];return L[i][0]}

// ── Güte und Preis ──
function schild(guete,ruhm,klein){var P=(D||{preis:[2,140,1.8]}).preis;return Math.max(1,Math.round((P[0]+P[1]*hoch(Math.max(0,Math.min(100,guete))/100,P[2]))*(ruhm||1)*(klein?.5:1)))}
function gueteVon(g,k,r){var F=D.glueck,x=k+Math.floor(r()*(2*D.form+1))-D.form,u=r()*100,um=F.um[0]+Math.floor(r()*(F.um[1]-F.um[0]+1)),fall=u<F.gut?1:u<F.gut+F.schlecht?-1:0;
 return{g:Math.max(1,Math.min(100,x+fall*um-(haende(g)?0:D.mund))),fall:fall}}
function handel(z,b,nr,sch,d){var F=FEI();return F?F.handel({schild:sch,seed:seedVon(z),tag:d,kunde:b.ort+':'+b.pid,stueck:'painting'+nr,art:b.art,beutel:b.beutel}):null}
function geplatzt(h){return !!h&&h.ausgang==='geplatzt'}

// ── Auftrag, Verkauf, Zaun ──
function lieberZaun(z,b){return strom(seedVon(z),b.nr,11)()*100<D.zaun.lieber}
function will(z,b){return !!b.gn||strom(seedVon(z),b.nr,10)()*100<(D.kunden[b.art]|0)}
// Neuer Auftrag an Staffelei s. Rückgabe: 1 angenommen, 0 geht jetzt nicht (später noch einmal), −1 kann sich nichts leisten
function auftrag(z,s,b,d){var M=z.ml,nr=M.n,t=z.tick,zu=d*TAG+D.offen[1]*STUNDE,lang=t+D.dauer[0]<=zu,g=mann(z,s.pid).g,k=punkte(werte(g).k),r=strom(seedVon(z),nr,20),m,q,ga,kl,sch,h,a;
 if(t+D.dauer[1]>zu)return 0;m=wen(z,b,d,r);if(!m)return 0;q=wunschVon(b,m,r);ga=gueteVon(g,k,r);
 var mr=(typeof AT3MASSNAHMEN!=='undefined'?AT3MASSNAHMEN.hebel(z,'maler.schild',m.r):m.r);sch=schild(ga.g,mr,0);kl=(typeof AT3MASSNAHMEN!=='undefined'?AT3MASSNAHMEN.hebel(z,'maler.skizze',(lang&&sch<=b.beutel?0:1)):(lang&&sch<=b.beutel?0:1));if(kl)sch=schild(ga.g,mr,1);if(sch>b.beutel)return -1;h=handel(z,b,nr,sch,d);var preis=geplatzt(h)?0:h?h.preis:sch;if(preis>b.beutel)return -1;
 a={bild:{nr:nr,maler:{pid:s.pid,name:txt(g.name,80)||'?',k:werte(g).k},wen:{id:m.id,name:m.name,tot:m.tot,look:m.look},wunsch:q,guete:ga.g,seed:Math.floor(r()*M31),klein:kl,schild:sch,preis:preis,kunde:{ort:b.ort,pid:b.pid,name:txt(b.name,80)},tag:d},
  besuch:b.nr,von:t,bis:t+D.dauer[kl],handel:h};if(q==='with weapon')a.bild.waffe=m.w;if(ga.fall)a.bild.fall=ga.fall;
 if(!MR().warten(z,b.nr,a.bis+D.danach+mix(nr)%STUNDE,preis))return 0;      // seine Heimreise lässt sich gerade nicht verschieben
 M.n++;s.auf=a;M.b.push(b.nr);geaendert(z);return 1}
function zumZaun(M,b){M.zaun.push(b);while(M.zaun.length>D.zaun.max){M.zaun.shift();M.zahl.ofen++}}
// Der einzige Weg, auf dem Gold für ein Bild fließt. Das Bild ist vorher schon von Staffelei oder Zaun genommen.
function bezahlt(z,b,nr,d){var M=z.ml;if(!z.bau)z.bau=BAU().neu();z.bau.gold+=b.preis;z.bau.zaehler++;M.erl+=b.preis;M.tag.n++;M.tag.gold+=b.preis;M.zahl.verk++;
 MR().gekauft(z,nr,[{id:'painting'+b.nr,def:'painting',q:0,gold:b.preis,name:b.wen.name}]);M.alb.unshift(b);while(M.alb.length>D.alb)M.alb.pop()}
function fertig(z,s,d){var M=z.ml,a=s.auf,b=a.bild,m=MR(),alle=mod('AT3MARKTREISE','marktreise.js'),da=!!m&&m.amMarkt(z,a.besuch);s.auf=null;if(alle)alle.ruecklage(z,a.besuch,0);
 lerne(mann(z,s.pid).g,D.lernen.bild,strom(seedVon(z),b.nr,30)());b.tag=d;if(a.handel&&da)b.handel=a.handel;
 if(da&&b.preis>0)bezahlt(z,b,a.besuch,d);else{b.preis=0;zumZaun(M,b)}geaendert(z)}
// Ein altes Bild zum halben Schild: am liebsten den eigenen Liebling, sonst das beste, das er bezahlen kann. Rückgabe: 1 mitgenommen, 0 nichts dabei oder Handel geplatzt
function vomZaun(z,b,d){var M=z.ml,L=M.zaun.map(function(x){return{x:x,v:Math.max(1,Math.round(x.schild*D.zaun.anteil)),l:b.fav&&b.fav.id===x.wen.id?1:0}}).filter(function(q){return q.v<=b.beutel});if(!L.length)return 0;
 L.sort(function(p,q){return q.l-p.l||q.v-p.v||p.x.nr-q.x.nr});var q=L[0],h=handel(z,b,q.x.nr,q.v,d);if(geplatzt(h))return 0;var preis=h?h.preis:q.v;if(preis>b.beutel)return 0;
 M.zaun.splice(M.zaun.indexOf(q.x),1);q.x.preis=preis;q.x.halb=1;q.x.tag=d;q.x.kunde={ort:b.ort,pid:b.pid,name:txt(b.name,80)};if(h)q.x.handel=h;else delete q.x.handel;bezahlt(z,q.x,b.nr,d);return 1}

// ── Einmal je Spielstunde (kern.js, nach Waffenstand, Köpfen und Kleinkram) ──
function schritt(z){var M=z.ml;if(AUS||!M||!D||!z.gla)return;var d=tagVon(z),uhr=z.tick%TAG,hell=uhr>=D.offen[0]*STUNDE&&uhr<D.offen[1]*STUNDE,m=z.mr?MR():null,L,F=[];
 if(M.tag.d!==d){M.tag={d:d,n:0,gold:0};M.z++}
 M.S.forEach(function(s){if(!s.pid)return;if(!mann(z,s.pid)){frei(z,s);return}var h=hindert(z,s.pid);
  if(h==='helping'||h==='fight'||h==='away'){frei(z,s);return}      // nur nach ?ml=0 möglich: er hat inzwischen etwas anderes angefangen
  if(h==='hurt'){if(s.auf){abbruch(z,s);geaendert(z)}return}
  if(s.auf){if(z.tick>=s.auf.bis)fertig(z,s,d);return}      // nach dem letzten Strich bleibt eine Stunde zum Feilschen, erst dann kommt der Nächste
  if(hell)F.push(s)});
 if(z.mr&&(L=mod('AT3MARKTREISE','marktreise.js')))L.nurRuecklagen(z,M.S.map(function(s){return s.auf?s.auf.besuch:0}));
 if(m&&hell&&offen(z)){var da={};L=m.marktBesucher(z);L.forEach(function(b){da[b.nr]=1});if(M.b.some(function(n){return !da[n]}))M.b=M.b.filter(function(n){return da[n]});
  L=L.filter(function(b){return b.stand===1&&M.b.indexOf(b.nr)<0&&m.amMarkt(z,b.nr)&&m.aufenthalt({k:b.ort,pid:b.pid},b.an).um<=z.tick&&will(z,b)})
   .sort(function(p,q){return(q.gn|0)-(p.gn|0)||(q.art==='fan'?1:0)-(p.art==='fan'?1:0)||p.nr-q.nr});
  L.forEach(function(b){var e=0;if(!b.gn&&M.zaun.length&&lieberZaun(z,b)){if(vomZaun(z,b,d)){M.b.push(b.nr);geaendert(z);return}}
   if(!F.length)return;e=auftrag(z,F[0],b,d);if(e>0)F.shift();else if(e<0){vomZaun(z,b,d);M.b.push(b.nr);geaendert(z)}})}
 // Ohne Auftrag übt er: eine Rübe, eine Ratte, sich selbst. Zählt einmal je Tag
 if(hell)F.forEach(function(s){if(s.u===d)return;s.u=d;lerne(mann(z,s.pid).g,D.lernen.ueben,strom(seedVon(z),s.pid,1000+d)());geaendert(z)})}

// ── Gönner (marktreise.js, Tagesplan): kommt heute ein wohlhabender echter Bewohner? Höchstens einer am Tag, ab Können 60 immer öfter ──
function goenner(z,d){if(!D||!offen(z))return false;var k=0,N=D.goenner;z.ml.S.forEach(function(s){var r=s.pid&&mann(z,s.pid);if(r&&hindert(z,s.pid)!=='hurt')k=Math.max(k,punkte(werte(r.g).k))});
 return k>=N.ab&&strom(seedVon(z),d,40)()*100<N.pct[0]+(N.pct[1]-N.pct[0])*(k-N.ab)/(100-N.ab)}
function goennerGold(){return D?D.goenner.gold:M31}

// ── Auskunft ──
function platz(z,s,i){var r=s.pid&&mann(z,s.pid);if(!r)return{platz:i,pid:0,ab:0,auf:null};var w=werte(r.g),k=punkte(w.k),h=hindert(z,s.pid);
 return{platz:i,pid:s.pid,ab:s.ab,auf:s.auf,name:txt(r.g.name,80),k:k,p:punkte(w.p),stufe:stufe(k),kleid:kleid(k),haende:haende(r.g),ruht:h==='hurt'?1:0,uebt:!s.auf&&h!=='hurt'?1:0}}
// Kurze Meldung (at3:maler) bei jeder Änderung: Staffeleien mit Auftrag, Zaun, heute; das Album nur auf Nachfrage
function meld(z){var M=z.ml;if(AUS||!M||!z.gla)return null;return{z:M.z,S:M.S.map(function(s,i){return platz(z,s,i)}),zaun:M.zaun,tag:M.tag,alb:M.alb.length,letzt:M.alb.length?M.alb[0].nr:0,verkauft:M.zahl.verk,erl:M.erl,q:M.q||null}}
// Alles, auch vor dem ersten Maler: dazu Album und alle Männer, bestes Potenzial oben, Ungeprüfte unten ohne Zahlen, Grund falls gesperrt ('painting' = steht schon da)
function daten(z){if(AUS||!z||!z.gla)return null;var r=z.ml?meld(z):{z:0,S:[{platz:0,pid:0,ab:0,auf:null},{platz:1,pid:0,ab:0,auf:null}],zaun:[],tag:{d:tagVon(z),n:0,gold:0},letzt:0,verkauft:0,erl:0,q:null},A=ASS();
 r.alb=z.ml?z.ml.alb:[];r.leute=[];for(var p in z.gla.per){var e=mann(z,+p);if(!e)continue;var w=werte(e.g),b=!A||!A.bekannt||A.bekannt(+p,'mal',z);
  r.leute.push({pid:+p,name:txt(e.g.name,80),bekannt:b?1:0,k:b?punkte(w.k):null,p:b?punkte(w.p):null,hp:e.hp==null?100:e.hp,haende:haende(e.g),grund:z.smi?hindert(z,+p):'closed'})}
 r.leute.sort(function(a,b){return b.bekannt-a.bekannt||(b.p|0)-(a.p|0)||(b.k|0)-(a.k|0)||a.pid-b.pid});return kopie(r)}

// ── Fingerabdruck und Spielstand ──
function abdruckBild(b,f){f(b.nr);f(b.maler.pid);f(b.wen.id);f(WUNSCH.indexOf(b.wunsch));f(b.guete);f(b.seed);f(b.klein);f(b.schild);f(b.preis);f(b.kunde?b.kunde.pid:0)}
function abdruck(z,f){var M=z.ml;f(-9101);f(M.n);f(M.erl);f(M.tag.d);f(M.tag.n);f(M.tag.gold);f(M.zahl.verk);f(M.zahl.ofen);f(M.zahl.ab);M.b.forEach(f);
 M.S.forEach(function(s){f(s.pid);f(s.ab);f(s.u);if(s.auf){f(s.auf.besuch);f(s.auf.von);f(s.auf.bis);abdruckBild(s.auf.bild,f)}});f(-9102);M.zaun.forEach(function(b){abdruckBild(b,f)});f(-9103);M.alb.forEach(function(b){abdruckBild(b,f)});
 if(z.gla)Object.keys(z.gla.per).map(Number).sort(function(a,b){return a-b}).forEach(function(p){var r=z.gla.per[p],m=r&&r.g&&r.g.mal;if(m){f(p);f(m.k);f(m.p)}if(r&&r.mlt){f(r.mlt[0]);f(r.mlt[1])}})}
function stand(M){return kopie({v:V,n:M.n,S:M.S,zaun:M.zaun,alb:M.alb,tag:M.tag,b:M.b,zahl:M.zahl,erl:M.erl})}
function okBild(b,n){return !!b&&typeof b==='object'&&G(b.nr,1,n-1)&&!!b.maler&&G(b.maler.pid,1,M31)&&typeof b.maler.name==='string'&&G(b.maler.k,10,1000)&&!!b.wen&&G(b.wen.id,1,M31)&&typeof b.wen.name==='string'&&G(b.wen.tot,-1,M31)&&!!b.wen.look&&typeof b.wen.look==='object'&&!!b.wen.look.v&&
 WUNSCH.indexOf(b.wunsch)>=0&&G(b.guete,1,100)&&G(b.seed,0,M31)&&(b.klein===0||b.klein===1)&&G(b.schild,1,M31)&&G(b.preis,0,M31)&&G(b.tag,0,M31)&&(b.kunde===null||!!b.kunde&&G(b.kunde.ort,0,32767)&&G(b.kunde.pid,1,M31)&&typeof b.kunde.name==='string')}
function okHandel(h){var F=mod('AT3FEILSCHEN','feilschen.js');return !!F&&F.ok(h)}
function okAuf(a,n){return !!a&&typeof a==='object'&&okBild(a.bild,n)&&!!a.bild.kunde&&G(a.besuch,1,M31)&&G(a.von,0,M31)&&G(a.bis,a.von,M31)&&(a.handel===null||okHandel(a.handel)&&a.handel.preis===a.bild.preis)}
// Kaputte Bilder und Aufträge fallen einzeln weg, das Spiel lädt immer. Jede Nummer gibt es nur einmal: Staffelei vor Zaun vor Album
function ausStand(d){if(!d||d.v!==V||!G(d.n,1,M31)||!Array.isArray(d.S))return null;var M=neu(),da={};M.n=d.n;function nimm(b){if(!okBild(b,d.n)||da[b.nr])return null;da[b.nr]=1;b=kopie(b);if(b.handel&&!okHandel(b.handel))delete b.handel;return b}
 [0,1].forEach(function(i){var s=d.S[i],t=M.S[i];if(!s||!G(s.pid,1,M31)||!G(s.ab,0,M31)||i&&M.S[0].pid===s.pid)return;t.pid=s.pid;t.ab=s.ab;if(G(s.u,-1,M31))t.u=s.u;
  if(okAuf(s.auf,d.n)&&!da[s.auf.bild.nr]){t.auf=kopie(s.auf);da[s.auf.bild.nr]=1}});
 (Array.isArray(d.zaun)?d.zaun:[]).slice(-6).forEach(function(b){if(b=nimm(b))M.zaun.push(b)});(Array.isArray(d.alb)?d.alb:[]).slice(0,24).forEach(function(b){if(b=nimm(b))M.alb.push(b)});
 var t=d.tag;if(t&&G(t.d,-1,M31)&&G(t.n,0,M31)&&G(t.gold,0,M31))M.tag={d:t.d,n:t.n,gold:t.gold};if(Array.isArray(d.b))M.b=d.b.filter(function(v){return G(v,1,M31)}).slice(-200);
 if(d.zahl)for(var k in M.zahl)if(G(d.zahl[k],0,M31))M.zahl[k]=d.zahl[k];if(G(d.erl,0,1e15))M.erl=d.erl;return M}

var P={WUNSCH:WUNSCH,ARTEN:ARTEN,laden:laden,vorab:vorab,neu:neu,werte:werte,behalte:behalte,malt:malt,maltAm:maltAm,offen:offen,goenner:goenner,goennerGold:goennerGold,schritt:schritt,schild:schild,stufe:stufe,kleid:kleid,haende:haende,
 befehl:befehl,meld:meld,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,_lerne:lerne,_modell:modell,zahlen:function(){return D},get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(NODE){laden();module.exports=P}else root.AT3MALER=P;
})(typeof self!=='undefined'?self:this);
