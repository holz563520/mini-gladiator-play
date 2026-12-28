// WAS DIE DATEI TUT: Der Weltkern des Komitees (AT3 Schritt KO2, KOMITEE_FAHRPLAN.md, Schnittstelle Teil 1): Phasen anmelden, Tageswerte, Stapel, Ziele, Buchungen mit Herkunft, Chronik, Archiv. self.AT3KOMITEE. Nichts zu sehen.
// Für Phasen: melde({id, themen(z), vortrag(z, thema), start(z, weg, ziel), tag(z, ziel), stand(z, ziel), ende(z, ziel, wie)}), je Phase eine Zeile in komitee-liste.js.
//  themen → [{id, art:'wahl'|'stand'|'ende', rang 0–9 (9 zuerst), ziel, titel}]. Eine Wahl muss jeden Tag genannt werden, solange sie gilt: fehlt sie, ist sie hinfällig. Den Schlussvortrag eines fertigen Ziels legt das Komitee selbst auf.
//  start → {ok:1} · {ok:0, grund} · {ok:1, ohne:1} = angenommen, aber ohne Zettel (Weg „nichts tun“, das Thema ruht nur weg.tage Tage). Scheitert start, ist alles, was es gebucht und gebunden hat, wieder weg.
//  tag → nichts · 'fertig' · 'hinfaellig' (endet heute). ziel ist eine Kopie; nur ziel.d (eigenes kleines Gedächtnis der Phase, höchstens 2.000 Zeichen) wird aus start und tag übernommen.
//  Wirft eine Phase, schweigt sie bis Mitternacht. Ihr Ziel zählt den Tag dann nicht mit; morgen kommt derselbe Tag noch einmal, schon gebuchte q gelten.
// Helfer: buche(z, zielId, q, gold, quelle) genau einmal je Ziel und q (zweites Mal: true, nichts geschieht), false bei zu wenig Gold, fremdem Ziel oder über dem Gold, das auf dem Weg stand · gebucht(z, zielId) → {ein, aus, summe, zeilen}
//  tage(z, was, n) → [[tag, wert]] nur volle Tage · binde(z, zielId, [pid]) → die davon wirklich gebundenen · gebunden(z, pid) → zielId oder null · offen(z) → laufende Ziele · ziel(z, id) → laufend oder aus der Chronik
// Befehle (je q genau einmal): koGesehen {q, id} · koWaehle {q, id, weg} · koAb {q, ziel} · koLaeute {q}. Antwort steht als antwort {q, ok, grund} in der Meldung.
// Tag: einmal je Spieltag um Mitternacht: Tageswerte → laufende Ziele, das älteste zuerst → Themen → Stapel. Ein Ziel zählt gearbeitete Tage (n), nicht Kalendertage: wartet es auf den Spieler oder ruht es, wächst pause.
// Spielstand: freiwilliges Feld z.ko, höchstens 40 KB (dann fallen die ältesten Vorträge, Verläufe und Stände weg, nie Buchungen laufender Ziele). Alt: beginnt am Tag des Ladens. Kaputt: beginnt still neu.
//  Ziel: {id, phase, figur, thema, weg, name, start, tage, n, pause, gewinn, preis, verzicht, vor:{k: Wert beim Annehmen}, lauf:{k, ehr, p:[[tag, wert]]}, maenner:[pid], d}
//  Stapel: {id, phase, figur, thema, art, ziel, titel, tag, rang, g: schon angesehen} · Archiv: {id, phase, figur, thema, art, ziel, titel, tag, wie, weg, v: Vortrag wie gehört} · Chronik: Ziel ohne d und maenner, dazu ende, wie, stand, summe
// Fingerabdruck: nur wenn es Stapel, Ziele oder eine Entscheidung gibt. Ohne angemeldete Phase ändert die Datei am Spiel nichts.
// Kosten: ein Vergleich alle 100 Ticks, die Arbeit einmal je Spieltag, nichts wächst mit der Welt. Kerne: Weltkern und Node. Notausschalter ?ko=0, ?ko2=0: alles ruht, z.ko bleibt gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',AUS=/[?&]ko2?=0(?![0-9])/.test(SUCH);
var V=1,TAG=12000,M31=2147483647,MAXB=40000;
var MAX_TAGE=60,MAX_STAPEL=5,NAEGEL=3,MAX_CHRONIK=40,MAX_ARCHIV=20,MAX_Q=32,MAX_BUCH=80,MAX_D=2000,MAX_V=6000,MAX_ST=3000,MAX_MAENNER=64;
var ABSTAND=5,ERSTE=2,WEG_MIN=5,WEG_MAX=30,HURT=70;      // Vorschläge (Regel 11): Tage zwischen zwei Entscheidungen, Tage bis zur ersten, Dauer eines Ziels, ab wann ein Mann als verletzt zählt
var WERTE=['gold','men','hurt','wins','losses','dead'],ARTEN_T={wahl:1,stand:1,ende:1};
var phasen={},geladen=false,fehler=[],zeiten={};
var LISTE=root.AT3KOMITEELISTE||null;if(!LISTE&&NODE)LISTE=require('./komitee-liste.js');
if(!LISTE&&typeof root.importScripts==='function'){try{root.importScripts('komitee-liste.js'+SUCH)}catch(e){}LISTE=root.AT3KOMITEELISTE}LISTE=LISTE||[];

function kopie(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function kenn(s){return typeof s==='string'&&/^[A-Za-z0-9_-]{1,30}$/.test(s)}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function lang(x){return x===undefined?0:JSON.stringify(x).length}
function heute(z){return Math.floor(z.tick/TAG)}
function finde(L,id){for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function merke(id,wo,x){fehler.push({phase:id,wo:wo,grund:String(x&&x.message||x).slice(0,200)});if(fehler.length>40)fehler.shift()}
function BAU(){return root.AT3BAU||(NODE?require('./bau.js'):null)}
function zeile(id){for(var i=0;i<LISTE.length;i++)if(LISTE[i].id===id)return LISTE[i];return null}
function ausgeschaltet(e){return !!(e&&e.aus&&new RegExp('[?&]'+e.aus+'=0(?![0-9])').test(SUCH))}

// ── Anmelden ──
function melde(P){if(!P||!kenn(P.id)||['themen','vortrag','start','tag','stand','ende'].some(function(f){return typeof P[f]!=='function'})){merke(P&&P.id,'melde','unvollständig');return false}
 if(!zeile(P.id)){merke(P.id,'melde','keine Zeile in komitee-liste.js');return false}if(phasen[P.id])return false;phasen[P.id]=P;return true}
function lade(){if(geladen)return;geladen=true;LISTE.forEach(function(e){if(phasen[e.id]||ausgeschaltet(e)||!e.kern)return;
 try{if(NODE)require('./'+e.kern);else if(typeof root.importScripts==='function')root.importScripts(e.kern+SUCH)}catch(x){merke(e.id,'laden',x)}})}
function phase(id){lade();return eigen(phasen,id)&&!ausgeschaltet(zeile(id))?phasen[id]:null}

// ── Eine Phase rufen. Wirft sie, schweigt sie bis Mitternacht (im Spielstand gemerkt) ──
var NIX={};
function ruf(z,id,f,args,o){o=o||{};var P=phase(id),K=z.ko,t0,g,b,r;if(!P||(!o.trotzdem&&K.still[id]===heute(z)))return NIX;
 g=z.bau?z.bau.gold:0;b=gebuchtSeit;t0=root.performance&&root.performance.now?root.performance.now():0;
 try{r=P[f].apply(P,[z].concat(args));if(o.pruef)r=o.pruef(r)}catch(x){merke(id,f,x);if(!o.frage)K.still[id]=heute(z);r=NIX}
 if(t0){var ms=root.performance.now()-t0;if(!(zeiten[f]>ms))zeiten[f]=ms}
 if((z.bau?z.bau.gold:0)-g!==gebuchtSeit-b)merke(id,f,'Gold ohne buche geändert');
 return r}
var gebuchtSeit=0;

// ── Buchen ──
function gebuehren(K,id){var e=0,a=0;K.buch.forEach(function(b){if(b[0]===id){if(b[2]>0)e+=b[2];else a-=b[2]}});return{ein:e,aus:a}}
function buche(z,id,q,gold,quelle){if(AUS||!z||!z.ko||q==null)return false;var K=z.ko,Z=finde(K.ziele,id),i,n=0;q=String(q);quelle=quelle==null?'':String(quelle);
 if(!Z||!txt(q,60)||quelle.length>40||!ganz(gold,-M31,M31)||!gold)return false;
 for(i=0;i<K.buch.length;i++)if(K.buch[i][0]===id){if(K.buch[i][1]===q)return true;n++}
 if(n>=MAX_BUCH){merke(Z.phase,'buche','mehr als '+MAX_BUCH+' Zeilen: '+id);return false}
 if(!z.bau&&BAU())z.bau=BAU().neu();var b=z.bau;if(!b||!ganz(b.gold,-M31,M31)||b.gold+gold>M31)return false;
 if(gold<0&&(b.gold+gold<0||gebuehren(K,id).aus-gold>Z.deckel))return false;
 b.gold+=gold;b.zaehler=(b.zaehler|0)+1;gebuchtSeit+=gold;K.buch.push([id,q,gold,quelle,heute(z)]);K.n++;return true}
function gebucht(z,id){var K=z&&z.ko,r={ein:0,aus:0,summe:0,zeilen:[]},Z;if(!K)return r;Z=finde(K.ziele,id);
 if(!Z){Z=finde(K.chronik,id);if(Z){r.ein=Z.summe.ein;r.aus=Z.summe.aus;r.summe=r.ein-r.aus}return r}
 K.buch.forEach(function(b){if(b[0]===id){r.zeilen.push({q:b[1],gold:b[2],quelle:b[3],tag:b[4]});if(b[2]>0)r.ein+=b[2];else r.aus-=b[2]}});r.summe=r.ein-r.aus;return r}
// Scheitert start: alles zurück, als wäre es nie geschehen
function zurueck(z,Z){var K=z.ko;K.buch=K.buch.filter(function(b){if(b[0]!==Z.id)return true;z.bau.gold-=b[2];gebuchtSeit-=b[2];z.bau.zaehler++;return false});K.ziele=K.ziele.filter(function(e){return e!==Z})}

// ── Männer ──
function lebt(z,pid){var p=z.gla&&z.gla.per[pid];return !!(p&&p.g&&!p.g.dead&&!(p.zustand&&p.zustand.tot))}
function gebunden(z,pid){if(AUS||!z||!z.ko)return null;for(var i=0;i<z.ko.ziele.length;i++)if(z.ko.ziele[i].maenner.indexOf(+pid)>=0)return z.ko.ziele[i].id;return null}
function binde(z,id,L){var Z=!AUS&&z&&z.ko&&finde(z.ko.ziele,id);if(!Z||!Array.isArray(L))return[];
 return L.map(Number).filter(function(p,i,A){if(A.indexOf(p)!==i||!lebt(z,p))return false;var g=gebunden(z,p);if(g)return g===id;
  if(z.gla.per[p].tb||Z.maenner.length>=Z.kopf)return false;Z.maenner.push(p);z.ko.n++;return true})}

// ── Tageswerte: [tag, gold, men, hurt, wins, losses, dead] ──
// Siege und Niederlagen aus dem Ruf je Stadt (Turniere eingeschlossen); vergisst der die älteste Stadt, gilt das Kampfbuch des Tags. Tote: neue Gräber mit Personennummer (der Freiwillige ist keiner von uns)
function zaehler(z){var F=z.gla&&z.gla.fa,s=0,n=0,k;if(F&&F.ruf)for(k in F.ruf){s+=F.ruf[k][0];n+=F.ruf[k][1]}return[s,n,z.tb&&Array.isArray(z.tb.t)?z.tb.t.length:0]}
function werte(z,tag){var K=z.ko,c=zaehler(z),a=K.anker,men=0,hurt=0,s=0,n=0,tot=0,i,id,p,F=z.gla&&z.gla.fa;
 if(z.gla)for(id in z.gla.per)if(lebt(z,id)){p=z.gla.per[id];men++;if(p.ruht||(p.hp!=null&&p.hp<HURT))hurt++}
 (F&&F.log||[]).forEach(function(e){if(e.tag===tag){if(e.sieger===0)s++;else if(e.sieger===1)n++}});
 for(i=a[2];i<c[2];i++)if(z.tb.t[i].p>0)tot++;
 K.tage.push([tag,z.bau?z.bau.gold:0,men,hurt,Math.max(s,c[0]-a[0]),Math.max(n,c[1]-a[1]),tot]);if(K.tage.length>MAX_TAGE)K.tage.splice(0,K.tage.length-MAX_TAGE);K.anker=c}
function tage(z,was,n){var i=WERTE.indexOf(was)+1,K=z&&z.ko;if(AUS||!K||!i)return[];n=n>0?Math.min(MAX_TAGE,n|0):MAX_TAGE;return K.tage.slice(-n).map(function(t){return[t[0],t[i]]})}

// ── Prüfen, was eine Phase liefert (wirft, wenn es nicht taugt) ──
function falsch(s){throw new Error(s)}
function posten(L){return Array.isArray(L)&&L.length>0&&L.length<=6&&L.every(function(p){return obj(p)&&txt(p.k,80)})}
function gutVortrag(art){return function(v){if(!obj(v)||!txt(v.titel,80)||!Array.isArray(v.kurz)||!txt(v.kurz[0],80))falsch('Vortrag ohne Titel oder Kurzfassung');v=kopie(v);v.tafeln=v.tafeln||[];v.wege=v.wege||[];
 if(!Array.isArray(v.tafeln)||v.tafeln.length>3)falsch('höchstens drei Tafeln');if(!Array.isArray(v.wege)||(art==='wahl'?v.wege.length<2||v.wege.length>3:v.wege.length>0))falsch('Zahl der Wege');
 v.wege.forEach(function(w,i){if(!obj(w)||!kenn(w.id)||!txt(w.name,80)||!ganz(w.tage,WEG_MIN,WEG_MAX)||finde(v.wege,w.id)!==v.wege[i])falsch('Weg '+(w&&w.id));if(!posten(w.gewinn)||!posten(w.preis)||!posten(w.verzicht))falsch('Weg '+w.id+' ohne Gewinn, Preis oder Verzicht')});
 if(lang(v)>MAX_V)falsch('Vortrag zu groß');return v}}
function gutStand(Z){return function(s){if(!obj(s))falsch('kein Stand');s=kopie(s);
 var w=Array.isArray(s.wirkung)?s.wirkung.filter(function(e){return obj(e)&&txt(e.k,80)}).slice(0,4):[];
 w.forEach(function(e){if(eigen(Z.vor,e.k))e.vor=Z.vor[e.k]});      // vorher ist beim Annehmen eingefroren
 s={teil:typeof s.teil==='number'&&s.teil===s.teil?Math.max(0,Math.min(1,s.teil)):Z.tage?Z.n/Z.tage:0,schritt:Array.isArray(s.schritt)?s.schritt:null,spieler:obj(s.spieler)?s.spieler:null,faeden:Array.isArray(s.faeden)?s.faeden.slice(0,5):[],wirkung:w};
 if(lang(s)>MAX_ST)falsch('Stand zu groß');return s}}
function standVon(z,Z,frage){return ruf(z,Z.phase,'stand',[kopie(Z)],{pruef:gutStand(Z),frage:frage})}
function lege(Z,k){if(k.d===undefined){delete Z.d;return}var l=lang(k.d);if(!(l<=MAX_D))falsch('ziel.d zu groß');Z.d=kopie(k.d)}
function vortragVon(z,s,frage){return ruf(z,s.phase,'vortrag',[{id:s.thema,art:s.art,rang:s.rang,ziel:s.ziel||undefined}],{pruef:gutVortrag(s.art),frage:frage})}

// ── Archiv, Chronik ──
function ablegen(z,s,wie,weg,v){var K=z.ko,e={id:s.id+'#'+heute(z),phase:s.phase,figur:s.figur,thema:s.thema,art:s.art,ziel:s.ziel,titel:s.titel,tag:heute(z),wie:wie,weg:weg||''};if(v)e.v=v;
 K.archiv=K.archiv.filter(function(a){return a.id!==e.id});K.archiv.push(e);if(K.archiv.length>MAX_ARCHIV)K.archiv.splice(0,K.archiv.length-MAX_ARCHIV);return e.id}
function vomStapel(K,s){K.stapel=K.stapel.filter(function(e){return e!==s})}
// Ein Ziel endet: Stand einfrieren, Phase räumt auf (auch wenn sie heute schweigt), Männer frei, Zeilen als Summe in die Chronik
function beende(z,Z,wie){var K=z.ko,st=standVon(z,Z),s,k;if(st===NIX)st=Z.letzt||null;ruf(z,Z.phase,'ende',[kopie(Z),wie],{trotzdem:1});
 s=gebuehren(K,Z.id);k=kopie(Z);['d','maenner','deckel','kopf','letzt'].forEach(function(f){delete k[f]});k.ende=heute(z);k.wie=wie;k.stand=st;k.summe=s;
 K.chronik.push(k);if(K.chronik.length>MAX_CHRONIK)K.chronik.splice(0,K.chronik.length-MAX_CHRONIK);
 K.buch=K.buch.filter(function(b){return b[0]!==Z.id});K.ziele=K.ziele.filter(function(e){return e!==Z});
 K.stapel=K.stapel.filter(function(e){return e.ziel!==Z.id});
 var T={id:Z.phase+':ende:'+Z.id,phase:Z.phase,figur:Z.figur,thema:Z.thema,art:'ende',ziel:Z.id,titel:Z.titel,tag:heute(z),rang:5};
 if(wie==='fertig')stapeln(z,T);else if(wie==='hinfaellig')ablegen(z,T,'hinfaellig');K.n++}

// ── Stapel: eine Wahl und höchstens vier Berichte. Ist er voll, geht der älteste Zwischenstand ungehört ins Archiv, erst danach ein Schlussvortrag ──
function stapeln(z,s){var K=z.ko,L;K.stapel=K.stapel.filter(function(e){return e.id!==s.id});K.stapel.push(s);K.n++;
 if(s.art!=='wahl')while((L=K.stapel.filter(function(e){return e.art!=='wahl'})).length>MAX_STAPEL-1){var w=L.filter(function(e){return e.art==='stand'})[0]||L[0];vomStapel(K,w);ablegen(z,w,'ungehoert')}}
function bossFragt(z){var g=z.bq&&z.bq.r&&z.bq.r.gef;return !!(g&&g.st===2)}      // seine letzte Frage steht offen
function gutThemen(L){if(L==null)return[];if(!Array.isArray(L))falsch('themen ist keine Liste');return L.slice(0,12).map(function(t){if(!obj(t)||!kenn(t.id)||!eigen(ARTEN_T,t.art))falsch('Thema '+(t&&t.id));return{id:t.id,art:t.art,rang:ganz(t.rang,0,9)?t.rang:0,ziel:t.ziel==null?'':String(obj(t.ziel)?t.ziel.id:t.ziel),titel:txt(t.titel,80)?t.titel:''}})}
function themen(z){var K=z.ko,t=heute(z),W=[],da={},zuletzt={},i,s;
 LISTE.forEach(function(e,nr){var L=ruf(z,e.id,'themen',[],{pruef:gutThemen});if(L===NIX)return;da[e.id]={};
  L.forEach(function(x){var titel=x.titel||e.id.toLowerCase()+'.'+x.id,Z;
   if(x.art==='wahl'){var k=e.id+':'+x.id;da[e.id][k]=1;W.push({id:k,phase:e.id,figur:e.figur,thema:x.id,art:'wahl',ziel:'',titel:titel,tag:t,rang:x.rang,nr:nr});return}
   // KO10b: Bericht ohne Ziel. Liegt vor allen anderen und räumt bei vollem Stapel selbst das Feld, so verdrängt er nie einen Zwischenstand mit Ziel oder einen Schlussvortrag
   if(x.art==='stand'&&!x.ziel){var id=e.id+':bericht:'+x.id,B=[],R=[];K.stapel.forEach(function(s){if(s.id!==id)(s.art==='stand'&&!s.ziel?B:R).push(s)});B.push({id:id,phase:e.id,figur:e.figur,thema:x.id,art:'stand',ziel:'',titel:titel,tag:t,rang:x.rang});
    while(B.length&&B.length+R.filter(function(s){return s.art!=='wahl'}).length>MAX_STAPEL-1)ablegen(z,B.shift(),'ungehoert');K.stapel=B.concat(R);K.n++;return}
   Z=finde(K.ziele,x.ziel);if(!Z||Z.phase!==e.id||x.art!=='stand')return;      // den Schlussvortrag legt beende auf, ein zweiter kommt nie
   stapeln(z,{id:e.id+':stand:'+Z.id,phase:e.id,figur:e.figur,thema:x.id,art:'stand',ziel:Z.id,titel:titel,tag:t,rang:x.rang})})});
 // Die wartende Wahl: nicht mehr genannt = hinfällig, eine Zeile im Archiv. Schweigt oder fehlt ihre Phase, macht sie den Platz frei und meldet sich später selbst wieder
 s=K.stapel.filter(function(e){return e.art==='wahl'})[0];
 if(s&&!(da[s.phase]&&da[s.phase][s.id])){vomStapel(K,s);K.n++;if(da[s.phase])ablegen(z,s,'hinfaellig');s=null}
 if(s||t<K.seit+ERSTE||(K.wahl>=0&&t<K.wahl+ABSTAND)||K.ziele.length>=NAEGEL||bossFragt(z))return;
 K.archiv.concat(K.chronik).forEach(function(e){var d=e.tag||e.start||0;if(!(zuletzt[e.phase]>d))zuletzt[e.phase]=d});
 W=W.filter(function(w){return !(K.zu[w.id]>t)&&!K.ziele.some(function(Z){return Z.phase===w.phase&&Z.thema===w.thema})})
  .sort(function(a,b){return b.rang-a.rang||(zuletzt[a.phase]||0)-(zuletzt[b.phase]||0)||a.nr-b.nr||(a.id<b.id?-1:1)});
 for(i=0;i<W.length;i++){s=W[i];delete s.nr;var v=vortragVon(z,s);if(v===NIX)continue;s.titel=v.titel;stapeln(z,s);return}}      // einmal probehören: ein kaputter Vortrag kommt gar nicht erst auf den Tisch

// ── Ein Tag ──
function zielTag(z,Z){var K=z.ko,t=heute(z),st,r,k,L;K.n++;Z.maenner=Z.maenner.filter(function(p){return lebt(z,p)});
 st=standVon(z,Z);if(st===NIX||st.spieler){Z.pause++;if(st!==NIX)Z.letzt=st;return}      // schweigt oder wartet auf den Spieler: hält an, kostet nichts
 k=kopie(Z);r=ruf(z,Z.phase,'tag',[k],{pruef:function(x){lege(Z,k);return x}});if(r===NIX){Z.pause++;return}
 Z.n++;st=standVon(z,Z);if(st!==NIX){Z.letzt=st;L=st.wirkung[0];if(L&&typeof L.nach==='number'){if(!Z.lauf)Z.lauf={k:L.k,ehr:L.ehr||'s',p:[]};if(Z.lauf.k===L.k){Z.lauf.p.push([t,L.nach]);if(Z.lauf.p.length>WEG_MAX+1)Z.lauf.p.splice(1,1)}}}
 if(r==='hinfaellig')beende(z,Z,'hinfaellig');else if(r==='fertig'||Z.n>=Z.tage)beende(z,Z,'fertig')}
function neu(z){return{v:V,seit:heute(z),d:heute(z),n:1,nr:0,wahl:-1,glocke:-1,anker:zaehler(z),tage:[],stapel:[],ziele:[],chronik:[],archiv:[],buch:[],q:[],zu:{},still:{}}}
function schritt(z){if(AUS||!z||!z.gla)return;var K=z.ko,t=heute(z),k,luecke;if(!K){z.ko=neu(z);return}if(K.d===t)return;luecke=t-K.d;
 if(luecke!==1){if(luecke>0)K.ziele.forEach(function(Z){Z.pause+=luecke});K.d=t;K.anker=zaehler(z);K.n++;return}      // ohne Komitee gespielt (?ko=0): alles hat geruht, nichts wird erfunden
 K.d=t;werte(z,t-1);if(K.glocke===t-1)K.n++;for(k in K.zu)if(K.zu[k]<=t)delete K.zu[k];for(k in K.still)if(K.still[k]<t)delete K.still[k];
 K.ziele.slice().forEach(function(Z){zielTag(z,Z)});themen(z);passend(K)}

// ── Höchstens 40 KB ──
function passend(K){var n=lang(K);if(n<=MAXB)return;var laeuft={};K.ziele.forEach(function(Z){laeuft[Z.archiv]=1});
 function weg(o,f){if(n>MAXB&&o[f]!=null){n-=lang(o[f]);if(f==='v')delete o.v;else o[f]=null}}
 K.archiv.forEach(function(a){if(!laeuft[a.id])weg(a,'v')});K.chronik.slice(0,-8).forEach(function(c){weg(c,'lauf');weg(c,'stand')});
 K.archiv.forEach(function(a){weg(a,'v')});K.chronik.forEach(function(c){weg(c,'lauf')});while(n>MAXB&&K.chronik.length){n-=lang(K.chronik[0])+1;K.chronik.shift()}while(n>MAXB&&K.tage.length>7){n-=lang(K.tage[0])+1;K.tage.shift()}}

// ── Befehle ──
function qOk(w){return obj(w)&&txt(w.q,40)}
var ARTEN={koGesehen:function(w){return qOk(w)&&txt(w.id,100)},koWaehle:function(w){return qOk(w)&&txt(w.id,100)&&kenn(w.weg)},koAb:function(w){return qOk(w)&&txt(w.ziel,40)},koLaeute:qOk};
function summeVon(L,e){return L.reduce(function(s,p){return s+(p.e===e&&typeof p.n==='number'&&p.n>0?Math.floor(p.n):0)},0)}
function waehle(z,s,wegId){var K=z.ko,t=heute(z),v,w,Z,r,st,k;if(!s||s.art!=='wahl')return'gone';if(K.ziele.length>=NAEGEL)return'nails';
 v=vortragVon(z,s);if(v===NIX)return'silent';w=finde(v.wege,wegId);if(!w)return'way';
 Z={id:'ko'+(++K.nr),phase:s.phase,figur:s.figur,thema:s.thema,titel:v.titel,weg:w.id,name:w.name,start:t,tage:w.tage,n:0,pause:0,gewinn:w.gewinn,preis:w.preis,verzicht:w.verzicht,vor:{},lauf:null,maenner:[],
  deckel:summeVon(w.preis,'gold'),kopf:Math.min(MAX_MAENNER,summeVon(w.preis,'men'))};K.ziele.push(Z);
 st=standVon(z,Z);if(st===NIX){zurueck(z,Z);return'silent'}      // vor dem Start: das sind die Werte vorher
 st.wirkung.forEach(function(e){if(typeof e.vor==='number')Z.vor[e.k]=e.vor});k=kopie(Z);
 r=ruf(z,s.phase,'start',[w.id,k],{pruef:function(x){if(!obj(x))falsch('start ohne Antwort');if(x.ok)lege(Z,k);return x}});
 if(r===NIX||!r.ok){zurueck(z,Z);if(r===NIX)ruf(z,s.phase,'ende',[kopie(Z),'hinfaellig'],{trotzdem:1});return r===NIX?'silent':txt(r.grund,80)?r.grund:'no'}
 if(r.ohne)zurueck(z,Z);else{st=standVon(z,Z);if(st!==NIX){Z.letzt=st;if(st.wirkung[0]&&typeof st.wirkung[0].nach==='number')Z.lauf={k:st.wirkung[0].k,ehr:st.wirkung[0].ehr||'s',p:[[t,st.wirkung[0].nach]]}}}
 K.wahl=t;K.zu[s.id]=t+w.tage;vomStapel(K,s);Z.archiv=ablegen(z,s,'gewaehlt',w.id,v);return''}
function befehl(z,art,w){if(AUS||!z||!z.gla)return;if(!z.ko)z.ko=neu(z);var K=z.ko,s,v,g='';if(K.q.indexOf(w.q)>=0)return;K.q.push(w.q);if(K.q.length>MAX_Q)K.q.shift();
 if(art==='koLaeute')K.glocke=heute(z);
 else if(art==='koAb'){s=finde(K.ziele,w.ziel);if(s)beende(z,s,'abgenommen');else g='gone'}
 else{s=finde(K.stapel,w.id);if(art==='koWaehle')g=waehle(z,s,w.weg);else if(!s)g='gone';
  else{v=vortragVon(z,s);if(s.art==='wahl'){if(v===NIX)vomStapel(K,s);else s.g=1}else{vomStapel(K,s);ablegen(z,s,'gehoert','',v===NIX?null:v)}if(v===NIX)g='silent'}}
 K.antwort={q:w.q,ok:g?0:1,grund:g};K.n++;passend(K)}

// ── Für den Hauptkern ──
function schluessel(z){return AUS||!z.ko||!z.gla?'':z.version+':'+z.ko.n}
function zeig(z,Z){var k=kopie(Z);['d','deckel','kopf','letzt'].forEach(function(f){delete k[f]});k.bis=Z.start+Z.tage+Z.pause;k.ruht=phase(Z.phase)?0:1;return k}
function kurzS(s){return{id:s.id,phase:s.phase,figur:s.figur,art:s.art,titel:s.titel,ziel:s.ziel,g:s.g?1:0}}
function meld(z){var K=z.ko;if(AUS||!K)return null;return{neu:K.stapel.filter(function(s){return !s.g}).length,stapel:K.stapel.map(kurzS),ziele:K.ziele.map(function(Z){return zeig(z,Z)}),naegel:NAEGEL,glocke:K.glocke===heute(z)?1:0,antwort:K.antwort||null}}
function daten(z,was,id){var K=z&&z.ko,s,a,v;if(AUS||!K||!z.gla)return null;
 if(was==='vortrag'){s=finde(K.stapel,id);if(s){v=vortragVon(z,s,1);return{id:s.id,phase:s.phase,figur:s.figur,art:s.art,ziel:s.ziel,titel:s.titel,vortrag:v===NIX?null:v,fehler:v===NIX?1:0}}
  a=finde(K.ziele,id)||finde(K.chronik,id);a=finde(K.archiv,a?a.archiv:id);if(!a)return null;a=kopie(a);v=a.v;delete a.v;if(!v){v=vortragVon(z,a,1);if(v===NIX)v=null;else a.frisch=1}a.vortrag=v;a.alt=1;return a}
 if(was==='archiv')return K.archiv.map(function(e){e=kopie(e);e.v=e.v?1:0;return e}).reverse();
 if(was==='tage')return tage(z,id);
 if(was==='stand'){a=K.ziele.filter(function(Z){return id==null||Z.id===id}).map(function(Z){var st=standVon(z,Z,1);return{ziel:zeig(z,Z),stand:st===NIX?Z.letzt||null:st,gebucht:gebucht(z,Z.id)}});
  if(id!=null){if(a.length)return a[0];s=finde(K.chronik,id);return s?{ziel:kopie(s),stand:kopie(s.stand),gebucht:gebucht(z,id)}:null}
  return{ziele:a,chronik:kopie(K.chronik).reverse(),naegel:NAEGEL,heute:heute(z)}}
 return null}

// ── Spielstand ──
function zahlen(L,n){return Array.isArray(L)&&L.length===n&&L.every(function(v){return ganz(v,-M31,M31)})}
function tagKarte(o){if(!obj(o)||Object.keys(o).length>100)return false;for(var k in o)if(k.length>100||!ganz(o[k],0,M31))return false;return true}
function kopfOk(e){return obj(e)&&txt(e.id,140)&&kenn(e.phase)&&txt(e.figur,40)&&kenn(e.thema)&&txt(e.titel,80)}
function zielOk(e){return kopfOk(e)&&kenn(e.weg)&&txt(e.name,80)&&ganz(e.start,0,M31)&&ganz(e.tage,WEG_MIN,WEG_MAX)&&ganz(e.n,0,WEG_MAX)&&ganz(e.pause,0,M31)&&posten(e.gewinn)&&posten(e.preis)&&posten(e.verzicht)&&obj(e.vor)&&
 (e.lauf===null||(obj(e.lauf)&&txt(e.lauf.k,80)&&Array.isArray(e.lauf.p)&&e.lauf.p.length<=WEG_MAX+1&&e.lauf.p.every(function(p){return Array.isArray(p)&&p.length===2&&typeof p[1]==='number'})))}
function standOk(s){return s==null||(obj(s)&&typeof s.teil==='number'&&Array.isArray(s.faeden)&&Array.isArray(s.wirkung)&&s.wirkung.every(obj))}
function stapelOk(e){return kopfOk(e)&&eigen(ARTEN_T,e.art)&&typeof e.ziel==='string'&&ganz(e.tag,0,M31)&&ganz(e.rang,0,9)}
function einmalig(L){var s={};return L.every(function(e){return eigen(s,e.id)?false:(s[e.id]=1)})}
// Kern (Ziele, Buch, Stapel, q) nur ganz oder gar nicht, sonst könnte etwas doppelt zählen. Reine Anzeige (Tage, Chronik, Archiv) verliert nur die kaputten Zeilen
function heil(d){if(!obj(d)||d.v!==V||!ganz(d.seit,0,M31)||!ganz(d.d,0,M31)||!ganz(d.n,0,M31)||!ganz(d.nr,0,M31)||!ganz(d.wahl,-1,M31)||!ganz(d.glocke,-1,M31)||!zahlen(d.anker,3)||!tagKarte(d.zu)||!tagKarte(d.still)||lang(d)>MAXB*2)return false;
 if(!Array.isArray(d.ziele)||d.ziele.length>NAEGEL||!einmalig(d.ziele.filter(obj))||!d.ziele.every(function(e){return zielOk(e)&&/^ko\d+$/.test(e.id)&&+e.id.slice(2)<=d.nr&&ganz(e.deckel,0,M31)&&ganz(e.kopf,0,MAX_MAENNER)&&Array.isArray(e.maenner)&&e.maenner.length<=MAX_MAENNER&&e.maenner.every(function(p){return ganz(p,1,M31)})&&standOk(e.letzt)}))return false;
 if(!Array.isArray(d.stapel)||d.stapel.length>MAX_STAPEL||!d.stapel.every(stapelOk)||!einmalig(d.stapel)||d.stapel.filter(function(e){return e.art==='wahl'}).length>1)return false;
 if(!Array.isArray(d.q)||d.q.length>MAX_Q||!d.q.every(function(q){return txt(q,40)}))return false;var s={};
 return Array.isArray(d.buch)&&d.buch.length<=NAEGEL*MAX_BUCH&&d.buch.every(function(b){var k=Array.isArray(b)&&b.length===5&&b[0]+'\n'+b[1];return !!k&&!eigen(s,k)&&(s[k]=1)&&!!finde(d.ziele,b[0])&&txt(b[1],60)&&ganz(b[2],-M31,M31)&&b[2]!==0&&typeof b[3]==='string'&&b[3].length<=40&&ganz(b[4],0,M31)})}
function stand(K){return K?kopie(K):undefined}
function ausStand(d,z){if(AUS)return d;var K;try{if(!heil(d))return null;K=kopie(d)}catch(e){return null}
 function gute(L,f,n){return Array.isArray(L)?L.filter(function(e){try{return f(e)}catch(x){return false}}).slice(-n):[]}
 K.tage=gute(K.tage,function(t){return zahlen(t,7)},MAX_TAGE);
 K.chronik=gute(K.chronik,function(e){return zielOk(e)&&ganz(e.ende,0,M31)&&txt(e.wie,20)&&standOk(e.stand)&&obj(e.summe)&&ganz(e.summe.ein,0,M31)&&ganz(e.summe.aus,0,M31)},MAX_CHRONIK);
 K.archiv=gute(K.archiv,function(e){return kopfOk(e)&&eigen(ARTEN_T,e.art)&&ganz(e.tag,0,M31)&&txt(e.wie,20)&&(e.v===undefined||(obj(e.v)&&Array.isArray(e.v.kurz)&&Array.isArray(e.v.wege)&&Array.isArray(e.v.tafeln)))},MAX_ARCHIV);
 if(!obj(K.antwort)||!txt(K.antwort.q,40)||typeof K.antwort.grund!=='string')delete K.antwort;return K}
// Nur was das Spiel beeinflusst; ohne Stapel, Ziele und Entscheidung zählt nichts (gleicher Fingerabdruck mit und ohne ?ko=0)
function abdruck(K,f){if(AUS||!K||!(K.stapel.length||K.ziele.length||K.wahl>=0))return;var s=JSON.stringify([K.seit,K.d,K.nr,K.wahl,K.stapel,K.ziele,K.buch,K.zu,K.still,K.q]),h=7;for(var i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;f(-2002);f(h);f(s.length)}

var P={AUS:AUS,LISTE:LISTE,WERTE:WERTE,NAEGEL:NAEGEL,ABSTAND:ABSTAND,ERSTE:ERSTE,ARTEN:ARTEN,melde:melde,buche:buche,gebucht:gebucht,tage:tage,binde:binde,gebunden:gebunden,
 offen:function(z){return AUS||!z||!z.ko?[]:z.ko.ziele.map(kopie)},ziel:function(z,id){var K=!AUS&&z&&z.ko;return K?kopie(finde(K.ziele,id)||finde(K.chronik,id)):null},
 schritt:schritt,befehl:befehl,schluessel:schluessel,meld:meld,daten:daten,stand:stand,ausStand:ausStand,abdruck:abdruck,
 pruef:function(){return{fehler:kopie(fehler),ms:kopie(zeiten),phasen:Object.keys(phasen)}}};      // nur für Tests und Werkzeuge
if(NODE)module.exports=P;root.AT3KOMITEE=P;
})(typeof self!=='undefined'?self:globalThis);
