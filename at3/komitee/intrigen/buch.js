// WAS DIE DATEI TUT: Das Auftragsbuch des Intrigenplaners Cassian Voss (AT3 Schritt PM2, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMBUCH). Weltkern, dazu Node für den Test. Nichts zu sehen, ohne Ziel der Phase PM geschieht nichts.
// Jeder Auftrag hat eine Kennung pm<Ziel>.<Glied>.<Nummer> und wirkt genau einmal: offen (0) → unterwegs (1, bote.js fragt den Marktkern) → da (2, Antwort liegt bereit) → erledigt (3, abgeholt). Nur der Schritt von 1 nach 2 zählt.
//  auf(z, zielId, glied, {kern:'markt'|'welt', art, d, nr}) → Kennung oder null (Ziel läuft nicht, Buch voll, keine Ware, zu wenig bezahlt). Gleiches Glied mit gleichem Inhalt oder gleicher nr = dieselbe Kennung, nichts geschieht zweimal.
//    markt: kauf {k, w, m, gmax} · verkauf, flut {k, w, m} · mangel, mono, maut, sperre, gpreis, gmenge, gziel wie marktkern.js · beute, einzug {k, von: Kennung des Auftrags, der es angelegt hat} · geruecht, sabotage, mode, umleiten wie hebel-n16c.js,
//      immer mit k; orte = bis zu acht weitere betroffene Orte (Schattenmarkt) · nur lesen, ohne Kennung im Markt: angebot, rinfo, vorschau, nachbarn, ziele, geruechte
//    welt: kampfkauf {a, p, d, k, s} wartet, bis der Spieler den Kämpfer mit kf.vor = Kennung losschickt (loese, von fremdarena.js) · alles andere (dwi, rzLos, wlLos, wlUmzug, naLos, fuhreLos …) sofort im selben Tick, q = Kennung.
//      dwi ist schon bezahlt: preis 0, kein bt; ein Buch bekommt bu.vor (gilt, von buecher.js)
//  da(z, kennung, antwort) → true nur beim ersten Mal · hole(z, zielId) → [{kennung, glied, art, antwort}] neue Antworten, jede genau einmal · offen(z, zielId) → Kennungen ohne Antwort · hat(z, zielId) → steht das Ziel im Buch?
//  ware(z, zielId, w, m, k) → Cassians Ware liegt im Ziel und an einem Ort k, + oder −; Rückgabe der Bestand danach, null = so viel ist nicht da (nichts geschieht). kauf legt sie selbst hinein, verkauf und flut nehmen sie dort heraus,
//    woanders verkaufen geht erst, wenn ein echter Karren sie hingebracht hat (−m am einen, +m am anderen Ort). Nie im Lager der Markthebel, nie im Lagerhaus
//  zurueck(z, zielId, gold) → {gebucht, behalten}: über AT3KOMITEE.buche, Quelle pm, höchstens bis zum Deckel. deckel(z, zielId) → {preis, zurueck, frei, c, tage}
//  betrieb(z, zielId, {k, typ, name, ertrag}) → Kennung in z.heb.betr oder null: schon bezahlt, höchstens einer je Ziel und drei zugleich, zusammen höchstens 60 Gold am Tag, zurückgehaltene Ware bringt nichts
//  gang(z) → Botengang für die Lage: höchstens zwölf Orte (lage.js orte), einmal je Spieltag; die Antwort liest lage.js. AT3PMBUCH.leute = {ort, name} setzt, wer die Leute kennt (PM7)
//  PM7: frage(z, zu, art, d) → true: eine reine Frage an den Markt ohne laufendes Ziel (vor dem Vortrag), art aus LESEN. Die Antwort geht genau einmal an AT3PMBUCH.antwort(z, zu, antwort), zu = kurze Liste des Fragers.
//    Kennung pmvor.f.<Nr>, höchstens 12 zugleich, wirkt nie auf den Markt und nie auf ein Ziel. Offene Fragen stehen in z.pm.fr und überleben das Laden.
// Der Deckel: c = 25 % des Preises. Aus Hebeln kommt höchstens Preis + das Kleinere aus c und 60 Gold je Tag zurück. Was von den 60 am Tag übrig bleibt (60 × Tage − c), ist der Topf im Schattenmarkt (marktkern.js pmTopf) für eigene Verkäufe.
//  Beides steht von Anfang an getrennt fest, darum kann zusammen nie mehr als 60 je Tag herauskommen, auch wenn Bote und Spieler im selben Augenblick handeln.
// Befehl pmDa {q, a:[{kennung, antwort}], lage:{tag, a}} (höchstens 16 Antworten). Meldung at3:pm nur mit offenen Botengängen. Endet das Ziel, fallen seine offenen Aufträge weg; was im Markt schon wirkt, läuft von selbst aus.
// Spielstand z.pm (höchstens 16 KB; lage und zuletzt gehören lage.js): {v, nr, betr, gang, gtag, z:{zielId:{start, tage, nr, buch, ware, ks, zur, zn, betr}}}; s, w, c, kette je Ziel legt PM3 an. Kaputt: das Buch beginnt leer, hat() sagt es der Kette.
// Kosten: alle 20 Ticks ein Blick, nichts je Bild. Notausschalter ?pm=0, ?pm2=0 (auch ?ko=0): alles ruht und bleibt gespeichert. Zahlen: daten/komitee-intrigen.json.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm2?=0(?![0-9])/.test(Q);
var TAG=12000,M31=2147483647,V=1,MAX_D=1200,MAX_A=2500,MAX_LAGE=150000,JE_MAL=16,MAX_ORTE=12,MAX_FR=12;
var LESEN={angebot:'op',rinfo:'op',vorschau:'h',nachbarn:'h',ziele:'h',geruechte:'h'},TUN={kauf:'op',verkauf:'op',flut:'op',mangel:'op',beute:'op',mono:'op',maut:'op',sperre:'op',gpreis:'op',gmenge:'op',gziel:'op',einzug:'op',geruecht:'h',sabotage:'h',mode:'h',umleiten:'h'};
var KID={mangel:1,mono:1,maut:1,sperre:1,gpreis:1,gmenge:1,gziel:1},VON={beute:1,einzug:1};
var WELT={dwi:['AT3DWI','dealwithit.js'],rzLos:['AT3RAUBZUG','raubzug.js'],rzWahl:['AT3RAUBZUG','raubzug.js'],rzLaden:['AT3RAUBZUG','raubzug.js'],wlLos:['AT3WEGELAGER','wegelager.js'],wlUmzug:['AT3WEGELAGER','wegelager.js'],wlHeim:['AT3WEGELAGER','wegelager.js'],
 naLos:['AT3NACHTZUG','nachtzug.js'],naHeim:['AT3NACHTZUG','nachtzug.js'],fuhreLos:['AT3FUHREN','fuhren.js']};
var DAT=null,JETZT='';
function hol(g,f){if(root[g])return root[g];if(NODE)return require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function D(){if(DAT)return DAT;if(NODE)return DAT=require('../../daten/komitee-intrigen.json');var x=new XMLHttpRequest();x.open('GET','daten/komitee-intrigen.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function KO(){var K=hol('AT3KOMITEE','komitee.js');return K&&!K.AUS?K:null}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function zahl(v){return typeof v==='number'&&isFinite(v)}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function lang(x){return x===undefined?0:JSON.stringify(x).length}
function r2(x){return Math.round(x*100)/100}
function heute(z){return Math.floor(z.tick/TAG)}
function kennOk(q){return typeof q==='string'&&/^pm[A-Za-z0-9_-]{1,12}\.[A-Za-z0-9_-]{1,12}\.[0-9]{1,4}$/.test(q)}
function hash(s){var a=7,b=0x9e3779b1|0;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);a=Math.imul(a,31)+c|0;b=Math.imul(b^c,0x01000193)}return(a>>>0).toString(36)+(b>>>0).toString(36)}
function P(z){var p=z.pm;if(!obj(p))p=z.pm={};if(!p.v){p.v=V;p.nr=0;p.betr=[];p.z={}}return p}

// ── Ziele: nur laufende der Phase PM, so wie das Komitee sie kennt ──
function laufend(z,id){var K=KO();if(AUS||!K||!z)return null;var L=K.offen(z);for(var i=0;i<L.length;i++)if(L[i].id===id&&L[i].phase==='PM')return L[i];return null}
function ziel(z,id){var Z=laufend(z,id);if(!Z)return null;var p=P(z);if(!eigen(p.z,id))p.z[id]={start:Z.start,tage:Z.tage,nr:{},buch:[],ware:{},ks:0,zur:0,zn:0};return p.z[id]}
function hat(z,id){return !!(z&&obj(z.pm)&&obj(z.pm.z)&&eigen(z.pm.z,id))}
function zeile(z,q){if(!kennOk(q)||!z||!obj(z.pm)||!obj(z.pm.z))return null;var id=q.slice(2,q.indexOf('.')),S=eigen(z.pm.z,id)?z.pm.z[id]:null;if(!S)return null;for(var i=0;i<S.buch.length;i++)if(S.buch[i].q===q)return{S:S,id:id,e:S.buch[i]};return null}
function zahlOffen(p){var n=0;for(var id in p.z)p.z[id].buch.forEach(function(e){if(e.st<2)n++});return n}

// ── Der Deckel ──
function deckel(z,id){var S=ziel(z,id);if(!S)return null;var C=D().deckel,pr=KO().gebucht(z,id).aus,c=Math.floor(pr*(C.rueck-1)+1e-9),t=Math.max(0,Math.min(S.tage,heute(z)-S.start+1));
 return{preis:pr,zurueck:S.zur,c:c,tage:t,frei:Math.max(0,pr+Math.min(c,C.jeTag*t)-S.zur)}}
function zurueck(z,id,gold){gold=Math.floor(+gold);var X=gold>0?deckel(z,id):null,g=X?Math.min(gold,X.frei):0,S;if(g>0){S=z.pm.z[id];if(KO().buche(z,id,'pmz'+(S.zn+1),g,'pm')){S.zn++;S.zur+=g}else g=0}return{gebucht:g,behalten:gold>0?gold-g:0}}

// ── Cassians Ware: je Ziel, Ware und Ort ──
function ware(z,id,w,m,k){var S=ziel(z,id);if(!S||!txt(w,40)||!zahl(m)||!ganz(k,0,1048575))return null;var s=w+'@'+k,n=r2((eigen(S.ware,s)?S.ware[s]:0)+m);if(n<0||m>0&&!eigen(S.ware,s)&&Object.keys(S.ware).length>=32)return null;if(n>0)S.ware[s]=n;else delete S.ware[s];return n}

// ── Einschreiben ──
function auf(z,id,glied,a){if(!txt(glied,12)||!/^[A-Za-z0-9_-]+$/.test(glied)||!obj(a)||!obj(a.d)||!txt(a.art,20))return null;var markt=a.kern==='markt';if(markt?!eigen(TUN,a.art)&&!eigen(LESEN,a.art):a.kern!=='welt'||a.art!=='kampfkauf'&&!eigen(WELT,a.art))return null;
 var S=ziel(z,id);if(!S)return null;var p=z.pm,B=D().buch,d,s,h,i,e,nr;try{s=JSON.stringify(a.d);d=JSON.parse(s)}catch(x){return null}h=hash(a.art+s);
 for(i=0;i<S.buch.length;i++){e=S.buch[i];if(e.g===glied&&(a.nr!=null?e.q==='pm'+id+'.'+glied+'.'+a.nr:e.h===h))return e.q}
 var sofort=!markt&&a.art!=='kampfkauf';if(!sofort&&s.length>MAX_D)return null;if(a.nr!=null&&!ganz(a.nr,1,9999))return null;
 if(S.buch.length>=B.jeZiel||zahlOffen(p)>=B.offen||lang(p)+(sofort?0:s.length)+200>B.bytes)return null;
 nr=a.nr!=null?a.nr:(S.nr[glied]|0)+1;e={q:'pm'+id+'.'+glied+'.'+nr,g:glied,art:a.art,h:h,st:0};if(!kennOk(e.q)||e.q.length>40)return null;
 if(markt){if(!ganz(d.k,0,1048575))return null;delete d.pm;delete d.pz;delete d.kid;
  if(VON[a.art]){var v=zeile(z,d.von);if(!v||v.id!==id||!(v.e.kid<0))return null;d.kid=v.e.kid;delete d.von}
  if(a.art==='kauf'){if(!ganz(d.gmax,1,M31)||!(d.m>0)||!txt(d.w,40)||S.ks+d.gmax>KO().gebucht(z,id).aus)return null}      // er kauft nur mit Gold, das auf dem Weg stand
  if(a.art==='verkauf'||a.art==='flut'){if(!(d.m>0)||ware(z,id,d.w,-d.m,d.k)==null)return null}
  if(a.art==='kauf')S.ks+=d.gmax;if(KID[a.art])e.kid=d.kid=-(++p.nr);e.d=d}
 else if(!sofort){if(!ganz(d.a,1,3)||!ganz(d.d,0,1)||!ganz(d.p,1,1e6)||S.ks+d.p>KO().gebucht(z,id).aus)return null;S.ks+=d.p;e.d=d;e.st=1}
 S.nr[glied]=Math.max(S.nr[glied]|0,nr);S.buch.push(e);if(sofort){e.st=1;e.a=tun(z,e,d);e.st=2}return e.q}
// Sofort im Weltkern, im selben Tick: Es gibt keinen halben Zustand beim Speichern. Antwort {ok, grund}
function tun(z,e,w){var X=WELT[e.art],M=hol(X[0],X[1]);w.q=e.q;if(!M||!M.ARTEN||!M.ARTEN[e.art])return{ok:0,grund:'off'};
 if(e.art==='dwi'){if(w.preis!==0||w.bt!=null)return{ok:0,grund:'price'};if(w.h==='buch'&&obj(w.bu))w.bu.vor=e.q}
 JETZT=e.q;try{if(!M.ARTEN[e.art](w))return{ok:0,grund:'form'};if(!z.gla&&e.art!=='dwi')return{ok:0,grund:'off'};M.befehl(z,e.art,w,e.art==='dwi'?root.AT3LEUTE||null:undefined);
  if(e.art==='dwi'){var L=z.dwi&&z.dwi.log||[],l=L[L.length-1];return l&&l.q===e.q&&l.ok?{ok:1}:{ok:0,grund:'refused'}}return{ok:1}}
 catch(x){return{ok:0,grund:'error'}}finally{JETZT=''}}
function gilt(q){return !AUS&&!!q&&q===JETZT}
// Der Spieler schickt den Kämpfer: der gekaufte Gegner ist genau einmal bezahlt (fremdarena.js, unmittelbar vor dem Losgehen)
function loese(z,q,w){if(AUS||!KO())return false;var X=zeile(z,q),d;if(!X||X.e.art!=='kampfkauf'||X.e.st!==1||!laufend(z,X.id)||!w||!w.kf)return false;d=X.e.d;
 if(w.kf.a!==d.a||w.kf.d!==d.d||w.kf.p>d.p||(d.k!=null&&d.k!==w.k)||(d.s!=null&&d.s!==w.s))return false;X.e.st=2;X.e.a={ok:1,q:w.q};return true}

// ── Antworten ──
function da(z,q,a){if(AUS)return false;var X=zeile(z,q);if(!X||X.e.st!==1||!X.e.d||X.e.art==='kampfkauf'||!laufend(z,X.id))return false;var e=X.e,d=e.d,nein=!obj(a)||a.nein;e.st=2;e.a=obj(a)?kopie(a):{nein:1};
 if(e.art==='kauf'){if(!nein&&a.m>0)ware(z,X.id,d.w,r2(a.m),d.k)}else if((e.art==='verkauf'||e.art==='flut')&&nein)ware(z,X.id,d.w,d.m,d.k);
 delete e.d;return true}
function hole(z,id){if(AUS||!hat(z,id))return[];var S=z.pm.z[id],R=[];S.buch.forEach(function(e){if(e.st!==2)return;R.push({kennung:e.q,glied:e.g,art:e.art,antwort:e.a});e.st=3;delete e.a;delete e.d});if(R.length)S.buch=S.buch.filter(function(e){return e.st<3||!eigen(LESEN,e.art)});return R}
function offen(z,id){return hat(z,id)?z.pm.z[id].buch.filter(function(e){return e.st<2}).map(function(e){return e.q}):[]}

// ── Betriebe aus Cassians Hand: der Ertrag läuft über hebel.js, aber gedeckelt ──
function betrieb(z,id,b){var S=ziel(z,id),H=S&&hol('AT3HEBEL','hebel.js'),C=D().deckel,p=z.pm;if(!S||!H||H.AUS||!obj(b))return null;if(S.betr)return S.betr;
 var L=(z.heb&&z.heb.betr||[]),mein=L.filter(function(x){return p.betr.indexOf(x.id)>=0}),sum=mein.reduce(function(s,x){return s+x.ertrag},0),e=Math.min(Math.floor(+b.ertrag||0),C.betriebJeTag-sum),nr;if(mein.length>=C.betriebe||!(e>0))return null;
 nr=2000000000+(++p.nr);while(L.some(function(x){return x.id===nr}))nr++;var w={op:'betrieb',k:b.k,typ:b.typ,name:b.name||b.typ,gold:0,ertrag:e,aus:[['wheat',0]],id:nr};if(!H.ARTEN.hebel(w))return null;if(H.befehl(z,'hebel',w,0)!=null)return null;
 if(!z.heb.betr.some(function(x){return x.id===nr}))return null;p.betr=mein.map(function(x){return x.id}).concat(nr);S.betr=nr;return nr}

// ── Botengang für die Lage ──
function gang(z){if(AUS||!KO())return false;var LG=hol('AT3PMLAGE','komitee/intrigen/lage.js'),t=heute(z),p=P(z);if(!LG||LG.AUS||p.gtag===t)return false;var o=LG.orte(z,t).slice(0,MAX_ORTE);if(!o.length)return false;p.gtag=t;p.gang={tag:t,orte:o};return true}

// ── PM7: Fragen vor dem Vortrag, ohne Ziel und ohne Wirkung ──
function frage(z,zu,art,d){if(AUS||!KO()||!z||!z.ko||!eigen(LESEN,art)||!obj(d)||!ganz(d.k,0,1048575)||!Array.isArray(zu)||lang(zu)>80||lang(d)>300)return false;var p=P(z),F=p.fr||(p.fr=[]);if(F.length>=MAX_FR)return false;
 p.fn=(p.fn|0)%9999+1;F.push({q:'pmvor.f.'+p.fn,art:art,d:kopie(d),zu:kopie(zu)});return true}
function frOk(e){return obj(e)&&kennOk(e.q)&&e.q.indexOf('pmvor.')===0&&eigen(LESEN,e.art)&&obj(e.d)&&ganz(e.d.k,0,1048575)&&Array.isArray(e.zu)}
function antworte(z,q,a){var F=z.pm.fr,i;if(!Array.isArray(F))return;for(i=0;i<F.length;i++)if(F[i].q===q){var e=F.splice(i,1)[0];if(!F.length)delete z.pm.fr;if(API.antwort)try{API.antwort(z,e.zu,obj(a)||Array.isArray(a)?a:{nein:1})}catch(x){if(root.console)root.console.warn('PM7:',x)}return}}

// ── Alle 20 Ticks: offen → unterwegs; beendete Ziele fallen weg ──
function schritt(z){if(AUS||!obj(z.pm)||!z.pm.v)return;var K=KO();if(!K||!z.ko)return;var p=z.pm,id,da={};K.offen(z).forEach(function(Z){if(Z.phase==='PM')da[Z.id]=1});
 for(id in p.z){if(!da[id]){delete p.z[id];continue}p.z[id].buch.forEach(function(e){if(e.st===0)e.st=1})}
 if(p.gang&&heute(z)-p.gang.tag>1)delete p.gang}
// Antworten sind Objekte, bei nachbarn eine Liste (PM7: vorher wurde damit der ganze Befehl abgewiesen)
var ARTEN={pmDa:function(w){return !AUS&&obj(w)&&txt(w.q,40)&&Array.isArray(w.a)&&w.a.length<=JE_MAL&&w.a.every(function(e){return obj(e)&&kennOk(e.kennung)&&(e.antwort===null||(obj(e.antwort)||Array.isArray(e.antwort))&&lang(e.antwort)<=MAX_A)})&&
 (w.lage==null||obj(w.lage)&&ganz(w.lage.tag,0,M31)&&Array.isArray(w.lage.a)&&w.lage.a.length<=MAX_ORTE&&lang(w.lage)<=MAX_LAGE)}};
function befehl(z,art,w){if(AUS||art!=='pmDa'||!obj(z.pm)||!z.pm.v)return;w.a.forEach(function(e){if(e.kennung.indexOf('pmvor.')===0)antworte(z,e.kennung,e.antwort);else da(z,e.kennung,e.antwort)});
 var g=z.pm.gang;if(w.lage&&g&&g.tag===w.lage.tag){delete z.pm.gang;var LG=hol('AT3PMLAGE','komitee/intrigen/lage.js');if(LG)LG.lies(z,w.lage.a.filter(function(i){return obj(i)&&g.orte.indexOf(i.k)>=0}),API.leute)}}

// ── Meldung an den Hauptkern: nur was unterwegs ist ──
function unterwegs(z){var L=[],p=z.pm;for(var id in p.z)p.z[id].buch.forEach(function(e){if(e.st===1&&e.d&&e.art!=='kampfkauf')L.push([id,e])});(p.fr||[]).forEach(function(e){L.push([null,e])});return L.slice(0,JE_MAL)}
function schluessel(z){if(AUS||!z||!obj(z.pm)||!z.pm.v||!z.ko||!KO())return'';var L=unterwegs(z),g=z.pm.gang;return L.length||g?z.version+':'+L.map(function(e){return e[1].q}).join()+'|'+(g?g.tag:''):''}
function meld(z){var C=D().deckel,W=D().wirkung,t=heute(z);return{l:unterwegs(z).map(function(x){var S=x[0]&&z.pm.z[x[0]],e=x[1],X=S&&deckel(z,x[0]),r={q:e.q,art:e.art,f:TUN[e.art]||LESEN[e.art],d:kopie(e.d)};
  if(eigen(TUN,e.art)){r.tun=1;r.pz={z:x[0],ab:S.start,n:S.tage,je:C.jeTag,c:X?X.c:0,bis:Math.max(S.start+S.tage,t+(ganz(e.d.t,1,90)?e.d.t:W[e.art]||W.sonst))+1}}return r}),lage:z.pm.gang?kopie(z.pm.gang):null}}

// ── Spielstand ──
function buchOk(e,id,s){return obj(e)&&kennOk(e.q)&&e.q.indexOf('pm'+id+'.'+e.g+'.')===0&&!eigen(s,e.q)&&(s[e.q]=1)&&txt(e.art,20)&&(eigen(TUN,e.art)||eigen(LESEN,e.art)||eigen(WELT,e.art)||e.art==='kampfkauf')&&txt(e.h,20)&&ganz(e.st,0,3)&&(e.kid==null||ganz(e.kid,-M31,-1))&&(e.d==null||obj(e.d))&&(e.a==null||obj(e.a))&&(e.st>1||!!e.d)&&(e.st!==2||!!e.a)}
function zielOk(S,id){var s={},k;if(!obj(S)||!/^ko\d{1,9}$/.test(id)||!ganz(S.start,0,M31)||!ganz(S.tage,1,60)||!obj(S.nr)||!obj(S.ware)||!Array.isArray(S.buch)||S.buch.length>200||!ganz(S.ks,0,M31)||!ganz(S.zur,0,M31)||!ganz(S.zn,0,9999)||(S.betr!=null&&!ganz(S.betr,1,M31)))return false;
 for(k in S.nr)if(!ganz(S.nr[k],0,9999))return false;for(k in S.ware)if(!zahl(S.ware[k])||S.ware[k]<=0||!/@\d+$/.test(k))return false;return S.buch.every(function(e){return buchOk(e,id,s)})}
function stand(p){return kopie(p)}
function ausStand(d){if(AUS)return d;if(!obj(d))return null;var p=kopie(d),ok;if(p.v==null)return p;      // nur die Lage (PM1)
 ok=p.v===V&&ganz(p.nr,0,M31)&&Array.isArray(p.betr)&&p.betr.length<=16&&p.betr.every(function(i){return ganz(i,1,M31)})&&obj(p.z)&&Object.keys(p.z).length<=8&&lang(p)<=40000&&Object.keys(p.z).every(function(id){return zielOk(p.z[id],id)});
 if(p.gang!=null&&!(obj(p.gang)&&ganz(p.gang.tag,0,M31)&&Array.isArray(p.gang.orte)&&p.gang.orte.length<=MAX_ORTE&&p.gang.orte.every(function(k){return ganz(k,0,1048575)})))delete p.gang;if(p.fr!=null&&!(Array.isArray(p.fr)&&p.fr.length<=MAX_FR&&p.fr.every(frOk)))delete p.fr;if(p.fn!=null&&!ganz(p.fn,0,9999))delete p.fn;if(p.gtag!=null&&!ganz(p.gtag,0,M31))delete p.gtag;
 if(!ok){p.nr=ganz(p.nr,0,M31)?p.nr:1000000;p.v=V;p.z={};p.betr=Array.isArray(p.betr)?p.betr.filter(function(i){return ganz(i,1,M31)}).slice(0,16):[]}return p}      // Kennungen der Rechte nie von vorn: im Markt kann noch etwas laufen
function abdruck(p,f){if(AUS||!obj(p)||!p.v||!(Object.keys(p.z).length||p.betr.length))return;var s=JSON.stringify([p.nr,p.betr,p.z]),h=7;for(var i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;f(-2102);f(h);f(s.length)}

var API={AUS:AUS,ARTEN:ARTEN,leute:null,antwort:null,frage:frage,auf:auf,da:da,hole:hole,offen:offen,hat:hat,ware:ware,zurueck:zurueck,deckel:deckel,betrieb:betrieb,gang:gang,gilt:gilt,loese:loese,schritt:schritt,befehl:befehl,schluessel:schluessel,meld:meld,stand:stand,ausStand:ausStand,abdruck:abdruck};
if(NODE)module.exports=API;root.AT3PMBUCH=API;
})(typeof self!=='undefined'?self:globalThis);
