// WAS DIE DATEI TUT: Antreten in fremden Arenen, Weltkern-Teil (AT3 Schritt N18c5a; Oberfläche und Kampf im Hauptkern: fremdarena-ui.js, N18c5b). Aufbau wie angriffzug.js.
// Befehl fremdKampf {q, k, ort, gr, x, y, ids, seed}: bis zu MAXT eigene Gladiatoren gehen zum Parkausgang und sind fort (personen.js A_FORT, Person bleibt in z.per, Arbeit ruht).
// Reise wie parkreise.js (N18c2a): erste Meile vom Park zum parknächsten Ort, echte Reise zu Fuß durch das Ortsnetz (reisen.js anlegen, Art 0, ohne Merkmal; im „Traffic“,
// verkehr.js info fragt hier nach) bis zum Ort der Stadt; keine letzte Meile, die Town Arena steht in der Stadt. Ohne Netz oder Knoten (oder Park und Stadt am selben Ort)
// gilt die geschätzte Zeit wie angriffzug.js reise. Ortskennung k = Knotenindex im Ortsnetz (z.wg.ans.orte[k], wie ORT.k der Stadtansicht und w.k von angriffzug).
// Bei der Ankunft ist der Kampf fällig (zu=1); Befehl fremdErgebnis schreibt die eigenen über kampfanschluss.js KA.zurueckschreiben GENAU EINMAL zurück (Buch), Tote landen in
// der Halle der Gefallenen, Sieg bringt Preisgeld und Schulruhm, Ruf und tote Stadtgladiatoren je Stadt werden gebucht (ein toter Stadtgladiator ist ersetzt: kaderNr).
// Heimweg auf demselben Weg rückwärts (Reise Stadt → parknächster Ort, letzte Meile zum Park), daheim arbeiten sie wieder.
// Spielstand z.gla.fa, Fingerabdruck. Kerne: nur Weltkern (Regel 13). Kosten: je Sekunde ein Blick auf höchstens MAXZ Züge, Knotensuche einmal je Park (gemerkt);
// nichts wächst mit der Weltgröße oder der Zahl der Parks (Regel 14). Kein Zufall im Weltkern (Gegnerwahl gegnerNr fest aus dem Seed des Befehls).
// Vorschläge (Regel 11): MAXZ 3 Züge, MAXT 3 je Zug, KADER 6 je Stadtarena, Preis je Sieg 100 × Kämpfer × (Ortsgröße − 4), RUHM_SIEG 3, Ruf höchstens 64 Städte,
// Tote höchstens KADER × 4 je Stadt. Keine Gebühr, keine Reisekosten (Empfehlung ohne Rückfrage). Notausschalter ?n18c5=0 (Befehle tun nichts, kurz meldet aus).
// Wiederverwendet: angriffzug.js (Befehl, Zurückschreiben, Halle, Heimkehr, Schätzung), parkreise.js (knoten, lebt, meile, Verkehrsauskunft), reisen.js, personen.js.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n18c5=0/.test(root.location.search||''));
var STAND=1, TAG=12000, WX=614400, A_ARENA=11, A_FORT=14, MAXZ=3, MAXT=3, KADER=6, BUCH=32, UMWEG=13, TEMPO=20, MIN_T=1200, MAX_GEF=60, RUHM_SIEG=3, MAX_RUF=64, M31=2147483647;
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]}return null}
function PERS(){return root.AT3PERS||(typeof module!=='undefined'&&module.exports?require('./personen.js'):null)}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function KA(){return lade('AT3Kampf','kampfanschluss.js')}
function TOB(){return root.AT3TOTENBUCH||(typeof module!=='undefined'&&module.exports?require('./totenbuch.js'):null)}      // TH0: Totenbuch, im Weltkern lädt es kern.js mit den Gladiatoren
function KPF(){return root.AT3KOEPFE||(typeof module!=='undefined'&&module.exports?require('./koepfe.js'):null)}      // MV13a: Köpfe sammeln, im Weltkern lädt es kern.js mit den Gladiatoren
function WAF(){return root.AT3WAFFEN||(typeof module!=='undefined'&&module.exports?require('./waffen.js'):null)}      // WS4
function GLA(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
function PR(){return lade('AT3PARKREISE','parkreise.js')}
function RS(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}      // nur, wenn die Reisen schon laufen
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function istG(g){return !!g&&typeof g==='object'&&!Array.isArray(g)&&typeof g.name==='string'&&!!g.stats&&typeof g.stats==='object'}
function tagVon(t){return Math.floor(t/TAG)}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(x,y,x2,y2){return Math.max(ab(x,x2),Math.abs(y-y2))}
function schaetz(d){return Math.max(MIN_T,Math.ceil(d*UMWEG/TEMPO))}      // wie angriffzug.js ticks
function meile(d){var P=PR();return P&&P.meile?P.meile(d):Math.max(1,Math.ceil(d*UMWEG/TEMPO))}

// ── Gegner der Stadtarena: KADER fortlaufende Nummern, Tote fallen heraus und werden durch die nächste Nummer ersetzt ──
function kaderNr(k,tot){var T=Array.isArray(tot)?tot:[],L=[];for(var i=0;L.length<KADER;i++)if(T.indexOf(i)<0)L.push(i);return L}
function gegnerNr(seed,k,tot,n){var L=kaderNr(k,tot),m=Math.max(0,Math.min(L.length,n|0)),v=((seed>>>0)^Math.imul((k|0)+1,0x9E3779B1))>>>0||1,R=[];
 for(var i=0;i<m;i++){v^=v<<13;v>>>=0;v^=v>>>17;v^=v<<5;v>>>=0;var j=i+v%(L.length-i),x=L[i];L[i]=L[j];L[j]=x;R.push(L[i])}return R}
function preis(gr,n){return 100*Math.max(0,n|0)*Math.max(0,(gr|0)-4)}

// ── Zustand ──
function neu(){return{n:1,zug:[],buch:{erledigt:{}},letzt:null,ruf:{},ro:[],tot:{},meld:null}}
function melde(a,m){var F=a.fa||(a.fa=neu());if(!a.meld)a.meld=[];m.fa=1;a.meld.push(m);if(a.meld.length>8)a.meld.shift();F.meld=m;a.zaehler++}
function imZug(F,id){return !!F&&F.zug.some(function(t){return t.ids.indexOf(id)>=0})}
function weg(z,id){var a=z.gla;return !!a&&imZug(a.fa,id)}
function imTermin(a,id){var t=a.ar&&a.ar.termin;return !!t&&t.ids.indexOf(id)>=0}
function aufAngriff(a,id){var A=a.ang;return !!A&&A.zug.some(function(t){return t.ids.indexOf(id)>=0})}
function frei(z,a,id){var P=PERS(),r=a.per[id],c=z.per&&P.finde(z.per,id);if(!r||!c||!r.g||r.g.dead||(r.zustand&&r.zustand.tot)||r.ruht)return false;
 if(c.auf===A_FORT||c.auf===A_ARENA)return false;return !imTermin(a,id)&&!aufAngriff(a,id)&&!imZug(a.fa,id)}
// Stadt in Ruf und Totenliste vorn halten; ältere fallen heraus (höchstens MAX_RUF Städte)
function stadt(F,k){var s=String(k),i=F.ro.indexOf(k);if(i>=0)F.ro.splice(i,1);F.ro.push(k);if(!F.ruf[s])F.ruf[s]=[0,0];
 while(F.ro.length>MAX_RUF){var o=String(F.ro.shift());delete F.ruf[o];delete F.tot[o]}return s}

// ── Knoten: parknächster Ort (parkreise.js knoten, ohne Parkliste wie dort um den Startplatz gesucht, gemerkt) und Ort der Stadt (k = Knotenindex) ──
var KN={};
function parkKn(z,a){var P=PR();if(z.prk&&P&&P.knoten)return P.knoten(z,0);var A=z.wg&&z.wg.ans;if(!A||!A.kopf||!A.orte)return null;
 var key=(z.wg.seed>>>0)+':'+(z.wg.gen|0)+':'+a.sx+':'+a.sy;if(KN[key])return KN[key];var O=GLA()&&GLA().orteUm?GLA().orteUm(z,a.sx,a.sy,6,1):[];if(!O.length)return null;
 for(var j=0,n=A.kopf[0];j<n;j++)if((A.orte[j]&0xFFFFFF)===O[0][0])return KN[key]={k:j,x:O[0][2],y:O[0][3],name:O[0][4]};return null}
function stadtKn(z,k){var A=z.wg&&z.wg.ans;return A&&A.kopf&&A.orte&&k<A.kopf[0]?k:-1}
// Reise hin (Park → Stadt) oder heim (Stadt → Park, mit letzter Meile); liefert die geschätzte Ankunft, die echte kommt mit der Route (folgen)
function plan(z,a,t,hin){var S=RS(),pk=parkKn(z,a),sk=stadtKn(z,t.k),ende=z.tick+schaetz(weit(a.sx,a.sy,t.x,t.y));t.ri=-1;t.rk=0;t.ep=0;t.m2=0;
 if(pk&&sk>=0&&pk.k!==sk&&S&&z.rei&&S.netzWeltkern(z)){var m=meile(weit(a.sx,a.sy,pk.x,pk.y)),ri=hin?S.anlegen(z,pk.k,sk,0,z.tick+m,0,false,0):S.anlegen(z,sk,pk.k,0,z.tick,0,false,0);
  if(ri>=0){t.ri=ri;t.rk=z.rei.kenn[ri];t.ep=z.rei.ep;t.m2=hin?0:m}}
 return ende}
function lebt(z,t){var P=PR();return !!P&&P.lebt(z,t)}
function folgen(z,t,f){if(t.ri<0)return;if(lebt(z,t)){var g=z.rei;if(((g.info[t.ri]>>2)&3)>=2)t[f]=g.an[t.ri]+t.m2;return}t.ri=-1;t.rk=0;t.ep=0}
function los(z,ids){var P=PERS(),g=z.per;if(!g)return;ids.forEach(function(id){var c=P.finde(g,id);if(c&&c.auf===A_FORT)P.los(g,c)})}

// MV13a: Köpfe beider Seiten. Nur Stadtgladiatoren, die laut gtot gestorben sind und heute im Kader standen; die Ortskennung wird wie bei allen anderen die der Weltkarte
function kopfKampf(z,a,F,t,w){var K=KPF();if(!K)return;var L=kaderNr(t.k,F.tot[String(t.k)]),O=z.wg&&z.wg.ans&&z.wg.ans.orte,her={ortId:O&&t.k<O.length?O[t.k]&0xFFFFFF:0,name:t.ort},da={};
 K.kampf(z,{id:t.q,ort:t.ort,kampf:'Town Arena of '+t.ort,skulls:0,sieger:w.sieger,e:w.einheiten,leute:t.ids.map(function(id){return{pid:id,r:a.per[id]}}),
  gegner:(w.koepfe||[]).filter(function(e){var m=/^f:(\d+)$/.exec(e.key),v=m?+m[1]:-1,ok=L.indexOf(v)>=0&&w.gtot.indexOf(v)>=0&&!da[v];da[v]=1;return ok}).map(function(e){return{key:e.key,g:e.g,e:Object.assign({},e,{tot:true,kopf:1}),her:her}})})}

// ── Befehle ──
var ARTEN={
 fremdKampf:function(w){return !AUS&&!!w&&txt(w.q,40)&&!!w.q&&ganz(w.k,0,16777215)&&txt(w.ort,80)&&ganz(w.gr,5,7)&&ganz(w.x,0,WX-1)&&ganz(w.y,0,1e9)&&
  Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=MAXT&&w.ids.every(function(i,j){return ganz(i,1,M31)&&w.ids.indexOf(i)===j})&&ganz(w.seed,0,4294967295)},
 fremdErgebnis:function(w){return !AUS&&!!w&&txt(w.q,40)&&ganz(w.sieger,-1,2)&&Array.isArray(w.einheiten)&&w.einheiten.length<=MAXT&&KA().killsOk(w.wk)&&
  w.einheiten.every(function(e){return !!e&&txt(e.key,40)&&(e.g===null||istG(e.g))})&&Array.isArray(w.gtot)&&w.gtot.length<=KADER&&w.gtot.every(function(v){return ganz(v,0,4095)})&&
  (w.koepfe===undefined||Array.isArray(w.koepfe)&&w.koepfe.length<=KADER&&w.koepfe.every(function(e){return !!e&&txt(e.key,40)&&istG(e.g)}))}};      // MV13a: geköpfte Stadtgladiatoren mit allen Daten
function befehl(z,art,w){var a=z.gla;if(AUS||!a||!a.platz)return;var F=a.fa||(a.fa=neu()),P=PERS();
 if(art==='fremdKampf'){
  if(F.zug.length>=MAXZ){melde(a,{tick:z.tick,ok:0,grund:'busy',q:w.q});return}
  if(F.zug.some(function(t){return t.q===w.q})||stadtKn(z,w.k)<0&&z.wg&&z.wg.ans&&z.wg.ans.kopf){melde(a,{tick:z.tick,ok:0,grund:'invalid',q:w.q});return}
  if(!z.per||!w.ids.every(function(id){return frei(z,a,id)})){melde(a,{tick:z.tick,ok:0,grund:'nobody',q:w.q});return}
  w.ids.forEach(function(id){var c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,a.sx,a.sy)});           // zum Parkausgang, dann fort
  var t={q:w.q,k:w.k,ort:w.ort,gr:w.gr,x:w.x,y:w.y,seed:w.seed>>>0,ids:w.ids.slice(),n0:w.ids.length,ab:z.tick,an:0,heim:0,zu:0,ri:-1,rk:0,ep:0,m2:0,erg:null};
  t.an=plan(z,a,t,true);F.zug.push(t);melde(a,{tick:z.tick,ok:1,q:w.q,an:t.an});return}
 if(art==='fremdErgebnis'){var t2=null;F.zug.forEach(function(x){if(x.q===w.q&&x.zu===1)t2=x});if(!t2)return;
  var k={};t2.ids.forEach(function(id){var p=a.per[id];if(p&&p.g&&p.g.id!=null)k[String(p.g.id)]=p});
  var erg={auftrag:t2.q,sieger:w.sieger,zeit:0,einheiten:w.einheiten.filter(function(e){return k[e.key]}).map(function(e){return{key:e.key,g:e.g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,
   verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen:[],ursache:txt(e.ursache,120)?e.ursache:''}})};
  if(!KA().zurueckschreiben(F.buch,{id:t2.q,ch:{w:w.einheiten,tag:tagVon(z.tick),kampf:'Town Arena of '+t2.ort,skulls:0,sieg:w.sieger===0}},erg,k))return;
  kopfKampf(z,a,F,t2,w);      // MV13a: vor dem Streichen der Toten
  var ks=Object.keys(F.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete F.buch.erledigt[x]});
  var wb=WAF()?WAF().ausErgebnis(z,t2.ids,w,{ort:t2.ort}):null;      // WS4: Kills, Träger und Kämpfe je Stück, vor dem Streichen der Toten
  var tote=[],r=a.ar;t2.ids.slice().forEach(function(id){var p=a.per[id];if(!p||!p.g)return;var zs=p.zustand||{};p.gv=(p.gv|0)+1;
   if(zs.tot||p.g.dead){var name=String(p.g.name||'?').slice(0,80);if(z.per&&P.finde(z.per,id))P.weg(z,id);delete a.per[id];tote.push(name);
    if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:id,e:w.einheiten.filter(function(e){return e.key===String(p.g.id)})[0],ursache:zs.ursache,ort:t2.ort,kampf:'Town Arena of '+t2.ort});
    if(r&&r.gef){r.gef.push({name:name,ursache:String(zs.ursache||'').slice(0,120),tag:tagVon(z.tick),kampf:'Town Arena of '+t2.ort,skulls:0});if(r.gef.length>MAX_GEF)r.gef.shift()}return}
   var hp=Math.round(+zs.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=zs.schwer?1:0});
  t2.ids=t2.ids.filter(function(id){return !!a.per[id]});
  var s=stadt(F,t2.k),K0=kaderNr(t2.k,F.tot[s]),gt=[],geld=0;
  w.gtot.forEach(function(v){if(K0.indexOf(v)>=0&&gt.indexOf(v)<0)gt.push(v)});      // nur Nummern des heutigen Kaders zählen
  if(gt.length){var T=F.tot[s]||(F.tot[s]=[]);gt.forEach(function(v){T.push(v)});if(T.length>KADER*4)T.splice(0,T.length-KADER*4)}
  if(w.sieger===0){F.ruf[s][0]++;geld=preis(t2.gr,t2.n0);if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold=(z.bau.gold|0)+geld;z.bau.zaehler=(z.bau.zaehler|0)+1}else geld=0;
   var au=r&&r.auf;if(au&&typeof au.fame==='number'&&isFinite(au.fame))au.fame+=RUHM_SIEG}
  else if(w.sieger===1)F.ruf[s][1]++;
  t2.zu=2;t2.erg={sieger:w.sieger,tote:tote,gtot:gt.length,preis:geld};if(wb)t2.erg.wk=wb;t2.heim=t2.ids.length?plan(z,a,t2,false):z.tick;
  melde(a,{tick:z.tick,ok:1,q:t2.q,ende:1,preis:geld})}}
// alle 20 Ticks: Ankunft (Kampf fällig), Heimkehr (wieder an die Arbeit)
function schritt(z){var a=z.gla,F=a&&a.fa;if(AUS||!F||!F.zug.length||z.tick%20)return;
 for(var i=0;i<F.zug.length;i++){var t=F.zug[i];
  if(t.zu===0){folgen(z,t,'an');if(t.ri<0&&z.tick>=t.an){t.zu=1;a.zaehler++}}
  else if(t.zu===2){folgen(z,t,'heim');if(t.ri<0&&z.tick>=t.heim){los(z,t.ids);F.zug.splice(i,1);i--;var e=t.erg||{};
   F.letzt={q:t.q,ort:t.ort,k:t.k,sieger:e.sieger==null?-1:e.sieger,tote:e.tote||[],gtot:e.gtot|0,preis:e.preis|0,heim:t.ids.length,tag:tagVon(z.tick)};a.zaehler++}}}}

// ── An das Spiel ──
function kurz(z){if(AUS)return{aus:true};var F=z.gla&&z.gla.fa,r={maxt:MAXT,maxz:MAXZ,kader:KADER,zug:[],letzt:F?F.letzt:null,ruf:{},tot:{},meld:F?F.meld:null};if(!F)return r;
 F.zug.forEach(function(t){r.zug.push({q:t.q,k:t.k,ort:t.ort,gr:t.gr,ids:t.ids.slice(),ab:t.ab,an:t.an,heim:t.heim,zu:t.zu,preis:preis(t.gr,t.n0),erg:t.erg,echt:t.ri>=0?1:0})});
 for(var s in F.ruf)r.ruf[s]=F.ruf[s].slice();for(var s2 in F.tot)r.tot[s2]=F.tot[s2].slice();return r}
// volle Daten für den Kampf (nur auf Nachfrage, nur ein fälliger Zug): Kämpfer mit 1.0-Daten und Herkunft, tote Stadtgladiatoren
function daten(z,q){var a=z.gla,F=a&&a.fa;if(AUS||!F)return null;var t=null;F.zug.forEach(function(x){if(x.q===q&&x.zu===1)t=x});if(!t)return null;
 return JSON.parse(JSON.stringify({zug:{q:t.q,k:t.k,ort:t.ort,gr:t.gr,seed:t.seed,ids:t.ids},
  kader:t.ids.map(function(id){var p=a.per[id];return p&&p.g?{pid:id,g:p.g,her:p.her,geb:p.geb}:null}).filter(Boolean),tot:F.tot[String(t.k)]||[]}))}
// verkehr.js info: ist Platz i mit Kennung kenn ein Zug zur fremden Arena? Dann Auskunft (Park ohne Namen: verkehr.js setzt PARK)
function verkehr(z,i,kenn){var a=z.gla,F=a&&a.fa;if(AUS||!F)return null;for(var j=0;j<F.zug.length;j++){var t=F.zug[j];if(t.ri===i&&t.rk===kenn&&lebt(z,t)){
  var p0=z.prk&&z.prk.n&&z.prk.n[0],pn=p0?p0.name||'your first arena':'',heim=t.zu===2;
  return{park:pn,vonName:heim?t.ort:pn,nachName:heim?pn:t.ort,ankunft:heim?t.heim:t.an,rueck:heim,ort:t.ort,namen:t.ids.map(function(id){var p=a.per[id];return String(p&&p.g&&p.g.name||'?').slice(0,60)})}}}return null}

// ── Fingerabdruck und Spielstand ──
function abdruck(F,f){if(!F)return;f(-1855);f(F.n);f(F.zug.length);F.zug.forEach(function(t){f(t.k);f(t.gr);f(t.an);f(t.heim);f(t.zu);f(t.ri);f(t.m2);f(t.ids.length);t.ids.forEach(f)});
 f(Object.keys(F.buch.erledigt).length);f(F.ro.length);F.ro.forEach(function(k){var s=String(k),R=F.ruf[s]||[0,0],T=F.tot[s]||[];f(k);f(R[0]);f(R[1]);f(T.length);T.forEach(f)})}
function stand(F){return F?JSON.parse(JSON.stringify({format:STAND,n:F.n,zug:F.zug,buch:F.buch,letzt:F.letzt,ruf:F.ruf,ro:F.ro,tot:F.tot})):null}
// null = fehlt (älterer Stand), false = kaputt
function ausStand(d){if(d==null)return null;if(!d||d.format!==STAND||!Array.isArray(d.zug)||d.zug.length>MAXZ||!d.buch||typeof d.buch.erledigt!=='object'||!d.buch.erledigt||
  !Array.isArray(d.ro)||d.ro.length>MAX_RUF||!d.ruf||typeof d.ruf!=='object'||!d.tot||typeof d.tot!=='object')return false;
 var ok=d.zug.every(function(t){return !!t&&txt(t.q,40)&&ganz(t.k,0,16777215)&&txt(t.ort,80)&&ganz(t.gr,5,7)&&ganz(t.x,0,WX-1)&&ganz(t.y,0,1e9)&&ganz(t.seed,0,4294967295)&&
  Array.isArray(t.ids)&&t.ids.length<=MAXT&&t.ids.every(function(i){return ganz(i,1,M31)})&&ganz(t.n0,1,MAXT)&&ganz(t.ab,0,4e15)&&ganz(t.an,0,4e15)&&ganz(t.heim,0,4e15)&&ganz(t.zu,0,2)&&
  ganz(t.ri,-1,M31)&&ganz(t.rk,-M31-1,4294967295)&&ganz(t.ep,0,4294967295)&&ganz(t.m2,0,4e15)});if(!ok)return false;
 if(!d.ro.every(function(k){return ganz(k,0,16777215)}))return false;
 for(var s in d.ruf){var R=d.ruf[s];if(d.ro.indexOf(+s)<0||!Array.isArray(R)||R.length!==2||!R.every(function(v){return ganz(v,0,M31)}))return false}
 for(var s2 in d.tot){var T=d.tot[s2];if(d.ro.indexOf(+s2)<0||!Array.isArray(T)||T.length>KADER*4||!T.every(function(v){return ganz(v,0,4095)}))return false}
 return{n:d.n|0||1,zug:JSON.parse(JSON.stringify(d.zug)),buch:{erledigt:Object.assign({},d.buch.erledigt)},letzt:d.letzt&&typeof d.letzt==='object'?JSON.parse(JSON.stringify(d.letzt)):null,
  ruf:JSON.parse(JSON.stringify(d.ruf)),ro:d.ro.slice(),tot:JSON.parse(JSON.stringify(d.tot)),meld:null}}

var FA={STAND:STAND,MAXZ:MAXZ,MAXT:MAXT,KADER:KADER,TAG:TAG,RUHM_SIEG:RUHM_SIEG,A_FORT:A_FORT,ARTEN:ARTEN,neu:neu,befehl:befehl,schritt:schritt,kurz:kurz,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,
 weg:weg,verkehr:verkehr,preis:preis,kaderNr:kaderNr,gegnerNr:gegnerNr,
 aus:function(v){if(v!=null)AUS=!!v;FA.AUS=AUS;return AUS}};
FA.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=FA;else root.AT3FREMDARENA=FA;
})(typeof self!=='undefined'?self:this);
