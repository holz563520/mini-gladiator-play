// WAS DIE DATEI TUT: Köpfe sammeln (AT3 Schritt MV13a, MARKT_FAHRPLAN.md): Jeder Kopf, der in einer Arena wirklich fällt, wird mit Aussehen, Kampfwert und Geschichte festgehalten, Gegner wie
// eigene Leute. Nur Rechnung, nichts zu sehen; Stand und Leine kommen mit MV13b. kampf(z,o) ist der einzige Weg hinein: arena.js, fremdarena.js und parkturnier.js rufen es genau einmal je Kampf,
// gleich nach KA.zurueckschreiben (dessen Buch verhindert doppelte Ergebnisse) und vor dem Streichen der Toten. Überfälle, Tierfang und Übungskämpfe rufen es nicht.
// Ein Kopf zählt, wenn 1.0 „Enthauptung“ als Ursache nennt oder der Kopf am Körper fehlt (u.kopf aus kampfchronik.js, im Kampffenster und ohne Bildschirm dieselbe Regel). Nur Menschen.
// Spielstand z.kpf (optional): {format, n: nächste Kennung, L:[Kopf …], bes: [Besucher, die schon geschaut haben], log: [Verkäufe], erl}. Kopf = Felder wie im Totenbuch (totenbuch.js, dort erzeugt:
// p n t u m w o k s kl ta al kw z hs st na h gb a ch), dazu {id, tk: Tick des Todes, e: 1 eigener, frei: 1 Verkauf erlaubt (nur eigene), nb: Narben [[Teil, Grund, Tag]], lw: Lieblingswaffe, ti: Titel,
// tw: gewonnene Turniere, ra: [Name, Rang] eines berühmten Bezwingers, vl: Verletzungen im letzten Kampf (Wortlaut 1.0), nur: 1 = von seinen früheren Kämpfen ist nichts bekannt}.
// Das Aussehen a ist das des Lebenden: Kopf und Hals fehlen darin nie. Das Gesicht hängt auch am Talent ta (Stadtgladiatoren: 0), darum zeichnen immer über figur(k). Fehlt z.kpf (alter Stand), kommen die früheren Enthauptungen eigener Leute aus dem Totenbuch; a fehlt dann, wenn es dort fehlt.
// Wert: nur aus den gespeicherten Daten und daten/koepfe.json, nie gespeichert; wertAus ergibt zusammen immer genau den Wert. Verkauft wird an echte Besucher aus marktreise.js, frühestens trocken.
// Kerne: nur Weltkern. Kosten: ein Blick je Spielstunde auf die Besucher, Arbeit nur beim Kauf; je Kampf ein Durchgang über die Kämpfer. Kein Math.random.
// Notausschalter ?mv=0 und ?mv13a=0: nichts zu fragen, nichts zu verkaufen. Gesammelt wird trotzdem weiter, sonst wären die Köpfe verloren.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',MOD={};
function mod(g,f){if(root[g])return root[g];if(MOD[g])return MOD[g];try{if(NODE)return MOD[g]=require('./'+f);if(typeof root.importScripts==='function'){root.importScripts(f+Q);return root[g]||null}}catch(e){if(root.console)console.warn('Heads:',f,e)}return null}
function TB(){return mod('AT3TOTENBUCH','totenbuch.js')}
function CHR(){return mod('AT3CHRONIK','kampfchronik.js')}
function MR(){var m=mod('AT3MARKTREISE','marktreise.js');return m&&!m.AUS?m:null}
function FEI(){var f=mod('AT3FEILSCHEN','feilschen.js');return f&&!f.AUS?f:null}      // MV12; mit ?mv12=0 gilt der Schildpreis
function BAU(){return mod('AT3BAU','bau.js')}
var AUS=/[?&]mv(13a)?=0(?![0-9])/.test(Q);
var FORMAT=1,TAG=12000,M31=2147483647,TITEL=['','veteran','leader','champion','legend'],FELDER=['p','n','t','u','m','w','o','k','s','kl','ta','al','kw','z','hs','st','na','h','gb','a','ch'];
var KOPF_AB=/Enthauptung|behead|decapit/i,KEINE_ARENA=/^(Raid on |Beast hunt|Dog catching|Orientation Day)/;

function kopie(x){return JSON.parse(JSON.stringify(x))}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'?s.slice(0,n):''}
function neu(){return{n:1,L:[],bes:[],log:[],erl:0,v:0}}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function los(z,a,b){return mix((z.wg?z.wg.seed:z.seed)^0x4b504631^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))}

// ── Zahlen (daten/koepfe.json) ──
var D=null,LADEN=null,FEHL=0;
function laden(){if(LADEN)return LADEN;if(NODE){D=require('./daten/koepfe.json');return LADEN=Promise.resolve(D)}
 LADEN=root.fetch('daten/koepfe.json'+Q).then(function(r){if(!r.ok)throw new Error('koepfe '+r.status);return r.json()}).then(function(d){return D=d});LADEN.then(null,function(){LADEN=null});return LADEN}
// Weltkern, vor jedem Tick: true = weiterrechnen. Erst mit dem ersten Kopf wird geladen; nach drei Fehlversuchen geht es ohne Verkauf weiter.
function vorab(z,fertig){if(AUS||D||FEHL>2||!z.kpf||!z.kpf.L.length)return true;if(NODE){laden();return true}if(LADEN)return false;
 laden().then(fertig,function(e){if(++FEHL>2&&root.console)console.warn('Heads:',e);(root.setTimeout||function(f){f()})(fertig,500*FEHL)});return false}

// ── Wert: Grundwert aus dem Kampfwert, dazu Siege, Titel und ein berühmter Bezwinger. Jeder Teil ganzes Gold, die Summe ist der Wert. ──
function wertAus(e){if(!D)return[];var g=D.grund,kw=e.kw?e.kw[1]:0,b=Math.max(g.min,Math.round(g.gold*Math.pow(kw/g.bei,g.hoch))),L=[{grund:'kampfwert',gold:b}];
 function auf(grund,anteil,mehr){var x=Math.round(b*anteil);if(x>0)L.push(Object.assign({grund:grund,gold:x},mehr))}
 if(e.z)auf('siege',Math.min(D.siegMax,e.z[1]*D.sieg),{n:e.z[1]});
 if(e.ti)auf('titel',D.titel[e.ti]||0,{titel:e.ti});
 if(e.tw)auf('turnier',Math.min(D.turnierMax,e.tw*D.turnier),{n:e.tw});
 if(e.ra)auf('gegner',D.gegner[e.ra[1]]||0,{wer:e.ra[0]});return L}
function wert(e){return wertAus(e).reduce(function(s,x){return s+x.gold},0)}

// ── Was vom Krieger bleibt ──
function auswahl(x){var e={};FELDER.forEach(function(k){if(x[k]!==undefined)e[k]=kopie(x[k])});
 if(e.a&&e.a.f){e.a.f=e.a.f.filter(function(t){return t!=='head'&&t!=='neck'});if(!e.a.f.length)delete e.a.f}return e}      // so sah er aus, als er noch einen hatte
function narben(g){return(Array.isArray(g.scars)?g.scars:[]).filter(function(s){return s&&typeof s.part==='string'&&!((s.part==='head'||s.part==='neck')&&s.reason==='Amputation')}).slice(-24).map(function(s){return[s.part.slice(0,12),txt(s.reason,60),s.day|0]})}
// Lieblingswaffe: die, mit der er am meisten kann; im Zweifel (höchstens 2 Punkte Abstand) die, die er trug
function liebling(g,a){var M=g.mastery||{},b='',k,t=a&&a.g?(g.role==='Fernkämpfer'?a.g.weapon||a.g.secondary:a.g.secondary||a.g.weapon):null;for(k in M)if(!b||M[k]>M[b])b=k;
 if(t&&(!b||!(M[b]>(M[t.d]||0)+2)))return t.d;return b.slice(0,20)}
function ab(e){return !!e&&!!e.tot&&(!!e.kopf||KOPF_AB.test(String(e.ursache||''))||!!(e.g&&e.g.body&&e.g.body.head&&e.g.body.head.missing))}
function hoeher(a,b){return TITEL.indexOf(a)>=TITEL.indexOf(b)?a:b}
function rangTitel(st){return st>=5?'legend':st===4?'champion':st===3?'veteran':''}
function turniere(z,name){var T=z.prk&&z.prk.tu;return T&&Array.isArray(T.ehre)?T.ehre.filter(function(x){return x.name===name.slice(0,60)}).length:0}
// Wer war es? Zuerst nach den Taten (kampfchronik.js), dann nach dem Namen aus dem Ergebnis
function bezwinger(P,v){var q=null,t=null;P.forEach(function(p){if(p===v)return;(p.e&&p.e.taten||[]).forEach(function(x){if(!x||!x.tot||x.opfer!==String(v.g.name||'?').slice(0,60))return;
  if(!t||x.art==='kopf'&&(t.art!=='kopf'||p.g.name===v.e.toeter)){q=p;t=x}})});
 if(!q&&v.e.toeter){var L=P.filter(function(p){return p!==v&&p.g.name===v.e.toeter});if(L.length===1)q=L[0]}return{p:q,t:t}}
function rangVon(p){var c=p.g.ch&&Array.isArray(p.g.ch.z)?p.g.ch:null,r=TB().grabstufe(c?{z:c.z,hs:c.b?c.b[0]:0}:{z:[0,p.g.wins|0,p.g.kills|0],hs:0});return Math.max(r,p.titel==='champion'?4:p.titel?3:1)}

// Nach einem Arenakampf. o = {id, ort, kampf, skulls, sieger: 0 eigene | 1 Gegner | -1 keiner, e: Einheiten aus dem Befehl, leute:[{pid, r: Datensatz}], gegner:[{key, g, her, geb, titel, e}]}. Gibt die neuen Kennungen zurück.
function kampf(z,o){var T=TB(),K=start(z),E={},P=[],neuL=[];if(!T||!K)return neuL;(o.e||[]).forEach(function(e){E[e.key]=e});
 (o.leute||[]).forEach(function(l){var g=l.r&&l.r.g;if(g&&E[String(g.id)])P.push({g:g,e:E[String(g.id)],r:l.r,pid:l.pid,eigen:1,titel:''})});
 (o.gegner||[]).forEach(function(x){var e=x.e||E[x.key];if(x.g&&e)P.push({g:x.g,e:e,r:{her:x.her,geb:x.geb||x.her},pid:0,eigen:0,titel:x.titel||''})});
 P.forEach(function(p){if(!ab(p.e))return;var g=p.g,w=bezwinger(P,p),C=CHR(),name=txt(g.name,80)||'?',tag=Math.floor(z.tick/TAG);
  if(p.eigen&&K.L.some(function(x){return x.e&&x.p===p.pid&&x.n===name}))return;      // ein Toter hat genau einen Kopf
  if(!p.eigen&&C){g=Object.assign({},g);delete g.ch;C.buchen(g,p.g,p.e.taten,{tag:tag,kampf:o.kampf,skulls:0,sieg:o.sieger===1,id:o.id})}      // der Gegner führt keine Chronik: dieser Kampf kommt zu dem, was 1.0 von ihm weiß
  // Das Totenbuch baut den Eintrag (Aussehen, Kampfwert, Zahlen, Herkunft), hier in ein leeres Buch
  var b={tick:z.tick,tb:{format:1,t:[]}},r={her:p.r.her,geb:p.r.geb};T.eintragen(b,{g:g,r:r,pid:p.pid,e:p.e,ursache:p.e.ursache,toeter:p.e.toeter||(w.p?w.p.g.name:''),waffe:w.t&&w.t.waffe||p.e.waffe,ort:o.ort,kampf:o.kampf,skulls:o.skulls});
  var x=auswahl(b.tb.t[0]),n;x.id=K.n++;x.tk=z.tick;if(p.eigen)x.e=1;if(g.potential==null)delete x.ta;      // ohne Talent zeichnet 1.0 ein neutrales Gesicht, jede Zahl ergäbe ein anderes
  if((n=narben(g)).length)x.nb=n;x.na=n.length;if(n=liebling(g,x.a))x.lw=n;if(n=hoeher(p.titel,rangTitel(x.st)))x.ti=n;if(p.eigen&&(n=turniere(z,name)))x.tw=n;
  if(w.p&&(n=rangVon(w.p))>=3)x.ra=[txt(w.p.g.name,80),n];
  n=(Array.isArray(p.e.verletzungen)?p.e.verletzungen:[]).filter(function(s){return typeof s==='string'&&!/^(Kopf|Hals|Head|Neck): abgetrennt/i.test(s)}).slice(0,4).map(function(s){return s.slice(0,80)});if(n.length)x.vl=n;
  if(!p.eigen&&!(p.g.fights>0||p.g.wins>0||p.g.kills>0))x.nur=1;
  K.L.push(x);neuL.push(x.id)});
 if(neuL.length){K.v++;if(z.gla)z.gla.zaehler=(z.gla.zaehler|0)+1}return neuL}

// ── Anlegen: einmal je Spielstand, mit den früheren Enthauptungen eigener Leute aus dem Totenbuch ──
function ausBuch(z,K){var t=z.tb&&Array.isArray(z.tb.t)?z.tb.t:[];t.forEach(function(g){if(!g||g.fw||KEINE_ARENA.test(g.k||'')||!(KOPF_AB.test(g.u||'')||g.a&&(g.a.f||[]).indexOf('head')>=0))return;
  var x=auswahl(g);x.id=K.n++;x.tk=Math.min(z.tick,g.t*TAG);x.e=1;var ti=x.z?rangTitel(x.st):'';if(ti)x.ti=ti;var lw=x.a?liebling({role:x.kl},x.a):'';if(lw)x.lw=lw;K.L.push(x)});return K}
function start(z){if(z.kpf)return z.kpf;if(!z.gla||!TB())return null;TB().start(z);return z.kpf=ausBuch(z,neu())}

// ── Verkauf ──
function frei(x){return !x.e||!!x.frei}
function rest(z,x){return Math.max(0,x.tk+(D?D.trocken:3)*TAG-z.tick)}
function finde(z,id){var L=z.kpf?z.kpf.L:[];for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
// Was ein Besucher nimmt: Sammler das Beste, das sie bezahlen können, alle anderen irgendeinen, der ins Geld passt
function greift(z,b){var L=z.kpf.L.filter(function(x){return frei(x)&&!rest(z,x)}).map(function(x){return{x:x,w:wert(x)}}).filter(function(q){return q.w<=b.beutel});if(!L.length)return null;
 L.sort(function(p,q){return q.w-p.w||p.x.id-q.x.id});return b.art==='sammler'?L[0]:L[los(z,b.nr,2)%L.length]}
function kaufen(z,b){var K=z.kpf,k=greift(z,b);if(!k)return false;var tag=Math.floor(z.tick/TAG),F=FEI(),gold=k.w,h=null;
 if(F){h=F.handel({schild:k.w,seed:z.wg?z.wg.seed:z.seed,tag:tag,kunde:b.ort+':'+b.pid,stueck:'head'+k.x.id,art:b.art,beutel:b.beutel});if(h.ausgang==='geplatzt'||!G(h.preis,1,b.beutel))return false;gold=h.preis}
 if(!z.bau&&BAU())z.bau=BAU().neu();if(!z.bau)return false;
 K.L.splice(K.L.indexOf(k.x),1);z.bau.gold+=gold;z.bau.zaehler++;K.erl+=gold;MR().gekauft(z,b.nr,[{id:'head'+k.x.id,def:'head',q:0,gold:gold,name:k.x.n}]);
 K.log.unshift({tag:tag,id:k.x.id,n:k.x.n,kw:k.x.kw?k.x.kw[1]:0,schild:k.w,gold:gold,wer:txt(b.name,80),art:b.art,heim:b.ort,pid:b.pid,handel:h||undefined});while(K.log.length>D.log)K.log.pop();K.v++;if(z.gla)z.gla.zaehler++;return true}
// Einmal je Spielstunde (kern.js, nach dem Waffenstand): jeder Besucher schaut genau einmal vorbei, zu seiner Stunde
function schritt(z){var K=z.kpf,m=MR();if(AUS||!K||!z.mr||!m||!D||!K.L.length&&!K.bes.length)return;var L=m.marktBesucher(z),da={};L.forEach(function(b){da[b.nr]=1});K.bes=K.bes.filter(function(n){return da[n]});
 L.forEach(function(b){if(b.stand!==1||!K.L.length||K.bes.indexOf(b.nr)>=0||!m.amMarkt(z,b.nr)||m.aufenthalt({k:b.ort,pid:b.pid},b.an).um>z.tick)return;K.bes.push(b.nr);if(los(z,b.nr,1)%100<(D.kunden[b.art]|0))kaufen(z,b)})}
var ARTEN={kopfVerkauf:function(w){return !!w&&G(w.id,1,M31)&&(w.frei===0||w.frei===1||w.frei===true||w.frei===false)}};
function befehl(z,art,w){var x=AUS?null:finde(z,w.id);if(!x||!x.e)return;if(w.frei)x.frei=1;else delete x.frei;z.kpf.v++;if(z.gla)z.gla.zaehler++}

// ── Auskunft ──
function kurz(z,x){return{id:x.id,name:x.n,kampfwert:x.kw?x.kw[1]:0,wert:wert(x),eigen:!!x.e,frei:frei(x),trocken:!rest(z,x),rest:rest(z,x),tod:{durch:x.m,waffe:x.w,tag:x.t,kampf:x.k,ort:x.o,skulls:x.s},look:x.a?Object.assign(kopie(x.a),{al:x.al||30,kl:x.kl||'Soldat',ta:x.ta!=null?x.ta:null}):null}}
// Antwort von koepfe oder kopf → 1.0-Gladiator für den Zeichner, wie er zu Lebzeiten aussah (auch im Hauptkern; braucht totenbuch.js); ohne Aussehen null
function figur(k){var l=k&&k.look,f=l?TB().figur({a:l,n:k.name,nr:k.id,al:l.al,kl:l.kl,ta:l.ta}):null;if(f){if(l.ta==null)delete f.potential;else f.potential=l.ta}return f}      // Talent genau wie im Kampf: 1.0 formt daraus Brauen, Nase, Mund und Kinn; Stadtgladiatoren haben 0, figur im Totenbuch macht daraus 50
// Frage koepfe: alle an der Leine und im Korb, die wertvollsten zuerst
function koepfe(z){return AUS||!z||!z.kpf?[]:z.kpf.L.map(function(x){return kurz(z,x)}).sort(function(a,b){return b.wert-a.wert||a.id-b.id})}
// Frage kopf {id}: dazu alles für die Karte des Kriegers. Was nicht bekannt ist, ist null oder leer
function kopf(z,id){var x=AUS||!z?null:finde(z,id);if(!x)return null;var r=kurz(z,x),C=CHR(),c=C?C.lies(x):null,g=-1,o=function(h){return h?{ortId:h[0],name:h[1]}:null};
 if(x.e&&z.tb)z.tb.t.forEach(function(e,i){if(e.n===x.n&&e.p===(x.p|0)&&e.t===x.t)g=i});
 r.wertAus=wertAus(x);r.alter=x.al||0;r.herkunft=o(x.h);r.geburtsort=o(x.gb);r.klasse=x.kl||'';r.waffe=x.lw||'';r.talent=x.ta!=null?x.ta:null;r.titel=x.ti||'';r.turniere=x.tw||0;r.bilanz=x.z?x.z.slice():null;r.nurDieser=!!x.nur;
 r.narben=(x.nb||[]).map(function(n){return{teil:n[0],grund:n[1],tag:n[2]}});r.narbenZahl=x.na|0;r.verletzungen=(x.vl||[]).slice();r.taten=c?c.taten:[];r.best=c?c.best:null;r.bezwinger=x.ra?{name:x.ra[0],rang:x.ra[1]}:null;r.grab=g;return r}
function meld(z){var K=z.kpf;if(AUS||!K)return null;return{v:K.v,n:K.L.length,erl:K.erl,log:K.log.slice(0,20)}}

// ── Fingerabdruck und Spielstand ──
function leer(K){return K.n===1&&!K.L.length}
function abdruck(K,f){if(leer(K))return;f(-7713);f(K.n);f(K.erl);f(K.L.length);K.L.forEach(function(x){f(x.id);f(x.tk);f(x.p|0);f(x.frei|0);f(x.kw?x.kw[1]:-1)});f(K.bes.length);K.bes.forEach(f);f(K.log.length)}
function stand(K){return leer(K)?undefined:kopie({format:FORMAT,n:K.n,L:K.L,bes:K.bes,log:K.log,erl:K.erl})}
// Ein Kopf aus dem Spielstand; die gemeinsamen Felder prüft das Totenbuch. Kaputtes Beiwerk fällt weg, ohne Name oder Kennung der ganze Kopf
function ok1(d,n){if(!d||typeof d!=='object'||!G(d.id,1,n-1)||typeof d.n!=='string'||!d.n||!G(d.tk,0,M31))return null;var b=TB().ausStand({format:1,t:[d]}),x=auswahl(b.t[0]);if(d.ta==null)delete x.ta;x.p=G(d.p,0,M31)?d.p:0;x.id=d.id;x.tk=d.tk;
 if(d.e)x.e=1;if(d.e&&d.frei)x.frei=1;if(d.nur)x.nur=1;if(typeof d.lw==='string')x.lw=d.lw.slice(0,20);if(TITEL.indexOf(d.ti)>0)x.ti=d.ti;if(G(d.tw,1,1000))x.tw=d.tw;
 if(Array.isArray(d.ra)&&typeof d.ra[0]==='string'&&G(d.ra[1],3,5))x.ra=[d.ra[0].slice(0,80),d.ra[1]];
 if(Array.isArray(d.nb))x.nb=d.nb.filter(function(s){return Array.isArray(s)&&typeof s[0]==='string'&&typeof s[1]==='string'}).slice(0,24).map(function(s){return[s[0],s[1],s[2]|0]});
 if(Array.isArray(d.vl))x.vl=d.vl.filter(function(s){return typeof s==='string'}).slice(0,4);return x}
// Nach dem Totenbuch laden (kern.js). Fehlt der Abschnitt oder ist er unlesbar, entsteht er aus dem Totenbuch; ohne Totenbuch erst im ersten Takt (start)
function ausStand(d,z){if(!TB())return null;if(!d||d.format!==FORMAT||!Array.isArray(d.L)||!G(d.n,1,M31))return z.tb?ausBuch(z,neu()):null;var K=neu(),da={};K.n=d.n;
 d.L.forEach(function(e){var x=ok1(e,d.n);if(x&&!da[x.id]){da[x.id]=1;K.L.push(x)}});K.erl=G(d.erl,0,1e15)?d.erl:0;if(Array.isArray(d.bes))K.bes=d.bes.filter(function(v){return G(v,1,M31)}).slice(0,200);
 if(Array.isArray(d.log))K.log=kopie(d.log.filter(function(x){return !!x&&typeof x==='object'}).slice(0,200));return K}

var P={TAG:TAG,ARTEN:ARTEN,TITEL:TITEL,laden:laden,vorab:vorab,start:start,kampf:kampf,ab:ab,wert:wert,wertAus:wertAus,schritt:schritt,befehl:befehl,koepfe:koepfe,kopf:kopf,figur:figur,meld:meld,abdruck:abdruck,stand:stand,ausStand:ausStand,
 daten:function(){return D},get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(NODE){laden();module.exports=P}else root.AT3KOEPFE=P;
})(typeof self!=='undefined'?self:this);
