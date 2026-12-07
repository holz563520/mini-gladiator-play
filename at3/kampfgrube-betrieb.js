// WAS DIE DATEI TUT: Betrieb der Kampfgrube „Fighting Pit“ im Park (AT3 Schritt N12k1c, Fahrplan N12k1): kleine Kämpfe zwischen den großen Arenaterminen,
// gerechnet im Kampfkern G9 (kampfkern.js KK.erzeuge + KK.rechne, 1.0 unverändert), stehende Zuschauer (kampfgrube-gaeste.js) und Wetten am Rand.
// Je Grube alle PERIODE Ticks ein Kampf (Takt wie theatershow.js, Versatz Index × 37 wie parkbetrieb.js): Einlass (die drei Einlässe des Parkbetriebs), Wetten,
// Kampf, Auszahlung, Auslass. Reihum drei Kampfarten: Recruits' Scrap (1 gegen 1, Stufe 0), Punishment Bout (1 gegen 2, Stufe 0), Old Grudges (1 gegen 1, Stufe 1).
// Die Kämpfer sind Wanderkämpfer wie im Kampf-Labor (G9b), nicht aus dem eigenen Kader: Kampf hat keine Folgen für Gladiatoren, Ludus oder Arena.
// Ablauf über die Kerne: Der Weltkern legt Nummer, Seed und Kampfart fest (kurz → Objektkarte und Hauptkern). Der Hauptkern lässt den Kampf im Kampfkern rechnen
// (hauptkern(), sobald der Kampf bekannt ist) und schickt das Ergebnis mit dem Befehl grubeKampf (kern.js) in den Weltkern; so bleibt alles im Befehlsstrom
// (wiederholbar, Fingerabdruck). Ist am Ende der Kampfzeit kein Ergebnis da (Kampfkern fehlt oder ist zu langsam), wird der Kampf abgesagt und alle Wetten gehen zurück.
// Wetten (Vorschläge, Regel 11): WETT_ANTEIL % der Zuschauer setzen je 1 Gold, Seite fest aus dem Zufall (FNV-1a). Die Grube nimmt GEBUEHR % des Topfs
// (mindestens 1 Gold) und zahlt den Rest an die Gewinner; setzt niemand auf den Sieger, bleibt der ganze Topf. Unentschieden und Absage: alles zurück, keine Gebühr.
// Spielstand im Parkbetrieb (z.pbt.kg), Fingerabdruck. Kerne: Rechnung im Weltkern (Regel 13), Kampf im Kampfkern, Hauptkern nur Fragen, Text und Befehl.
// Kosten (Regel 14): je Sekunde fest je fertiger Grube, ein Kampf je Grube und Periode; nichts wächst mit der Welt. Notausschalter ?n12k1c=0 (keine Kämpfe,
// keine Wetten, Gäste verschwinden wie vorher im Gebäude). Wiederverwendet: Takt, Kasse und Zufall wie theatershow.js/parkbetrieb.js, Kämpfer und Kampf aus G9a/G9b.
(function(root){
'use strict';
var STAND=1, SEK=20, M31=2147483647, MAX_GOLD=100000000, ID='fighting-pit';
// Vorschläge (Regel 11)
var PERIODE=1800, EINLASS=1240, WETTE_ENDE=1340, KAMPF_ENDE=1660, ENDE_ENDE=1740;      // 90 s: Einlass 62 s, Wetten 5 s, Kampf 16 s, Auszahlung 4 s, Auslass 3 s
var VOLL=118, WETT_ANTEIL=60, GEBUEHR=10;
var ARTEN=[{k:'recruits',blau:{art:'human',n:1,stufe:0},rot:{art:'human',n:1,stufe:0}},
 {k:'penalty',blau:{art:'human',n:1,stufe:0},rot:{art:'human',n:2,stufe:0}},
 {k:'grudge',blau:{art:'human',n:1,stufe:1},rot:{art:'human',n:1,stufe:1}}];
var PH_EIN=0, PH_WETTE=1, PH_KAMPF=2, PH_ENDE=3, PH_AUS=4;
var E_SIEG=1, E_REMIS=2, E_AB=3, E_LEER=4;
var AUS=!!(root.location&&/[?&]n12k1c=0/.test(root.location.search||''));
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function ist(z,a){var k=z&&z.kb,b=k&&k.bauten[a];return !AUS&&!!b&&b.id===ID}
function lauf(tick,a){var x=tick-a*37;return{nr:Math.floor(x/PERIODE),ph:((x%PERIODE)+PERIODE)%PERIODE}}
function phase(ph){return ph<EINLASS?PH_EIN:ph<WETTE_ENDE?PH_WETTE:ph<KAMPF_ENDE?PH_KAMPF:ph<ENDE_ENDE?PH_ENDE:PH_AUS}
function art(z,a,nr){return(nr+h32(z.seed>>>0,a,'kg')%3+3)%3}
function seedVon(z,a,nr){return h32(z.seed>>>0,a,'ks'+nr)}
function neu(){return{format:STAND,v:{},ges:{kaempfe:0,ab:0,leer:0,tote:0,wetten:0,gold:0}}}
// je Grube: w wartend, nr Kampf, zu Zuschauer, art, wb/wr Wetten blau/rot, r = Ergebnis {nr,s,z,t,b,rn} (noch nicht abgerechnet), l = letzter abgerechneter Kampf
function T(z){var t=z.pbt;if(!t)return null;return t.kg||(t.kg=neu())}
function eintrag(t,a){return t.v[a]||(t.v[a]={w:0,nr:-1,zu:0,art:0,wb:0,wr:0,r:null,l:null})}
// Zuschauer eines Kampfs (parkbetrieb.js beim Einlass); wer während Wetten und Kampf kommt, sieht den nächsten
function einlass(z,a,n){if(!n||!ist(z,a))return;var t=T(z);if(!t)return;var e=eintrag(t,a);e.w=Math.min(VOLL*2,e.w+n)}
// Wetten: Anteil der Zuschauer, Seite fest aus dem Zufall
function wetten(z,a,nr,n){var k=Math.floor(n*WETT_ANTEIL/100+(h32(z.seed>>>0,a,'wk'+nr)%100)/100),p=30+h32(z.seed>>>0,a,'wp'+nr)%41,b=Math.round(k*p/100);return[b,k-b]}
// Abrechnung: gibt [Gold für die Kasse, Ergebnisart]
function abrechnen(e,r){var k=e.wb+e.wr;if(!e.zu)return[0,E_LEER];if(!r)return[0,E_AB];if(r.s<0)return[0,E_REMIS];
 var sieg=r.s===0?e.wb:e.wr;if(!k)return[0,E_SIEG];return[sieg?Math.max(1,Math.ceil(k*GEBUEHR/100)):k,E_SIEG]}
// ── Eine Sekunde (aus parkbetrieb.js nach den Vorstellungen; P = park(z)) ──
function schritt(z,t,P){if(AUS||!t)return;var kg=t.kg;
 for(var i=0;i<P.attr.length;i++){var a=P.attr[i];if(!ist(z,a))continue;if(!kg)kg=T(z);var e=eintrag(kg,a),L=lauf(z.tick,a);
  if(L.ph>=EINLASS&&e.nr!==L.nr){e.nr=L.nr;e.zu=Math.min(VOLL,e.w);e.w=Math.max(0,e.w-e.zu);e.art=art(z,a,L.nr);var W=wetten(z,a,L.nr,e.zu);e.wb=W[0];e.wr=W[1];if(e.r&&e.r.nr!==L.nr)e.r=null}      // Tür zu: Zuschauer und Wetten stehen fest
  if(L.ph>=KAMPF_ENDE&&e.nr===L.nr&&!(e.l&&e.l.nr===L.nr)){var r=e.r&&e.r.nr===L.nr?e.r:null,g=buche(t,e,L.nr,r);
   if(g)t.offen=Math.min(MAX_GOLD,t.offen+g)}}}
// Abgerechneten Kampf eintragen und zählen; gibt das Gold für die Kasse zurück (N18b2: auch parkkampf.js für ruhende Parks)
function buche(t,e,nr,r){var kg=t.kg,A=abrechnen(e,r),g=A[0];
 e.l={nr:nr,art:e.art,zu:e.zu,wb:e.wb,wr:e.wr,erg:A[1],g:g,s:r?r.s:-1,z:r?r.z:0,t:r?r.t:0,b:r?r.b:'',rn:r?r.rn:''};e.r=null;
 if(A[1]===E_SIEG||A[1]===E_REMIS)kg.ges.kaempfe++;else if(A[1]===E_AB)kg.ges.ab++;else kg.ges.leer++;
 if(r)kg.ges.tote+=r.t;if(A[1]!==E_LEER)kg.ges.wetten+=e.wb+e.wr;
 if(g){kg.ges.gold+=g;t.heute.gold+=g;t.ges.gold+=g}return g}
// Tick, an dem der Auslass des laufenden (im Einlass: des kommenden) Kampfs beginnt; null = kein Betrieb (Notausschalter)
function ende(z,a){if(AUS||!ist(z,a))return null;var L=lauf(z.tick,a);return z.tick+(L.ph<ENDE_ENDE?ENDE_ENDE-L.ph:PERIODE-L.ph+ENDE_ENDE)}
// Jubel für kampfgrube-gaeste.js: 1 = Kampf läuft (Zuschauer drehen sich mit), 2 = Auszahlung, 0 sonst
function jubel(z,a){if(AUS)return 0;var L=lauf(z.tick,a),p=phase(L.ph);return p===PH_KAMPF?1:p===PH_ENDE?2:0}
// ── Befehl grubeKampf (Ergebnis aus dem Kampfkern über den Hauptkern) ──
function txt(s){return typeof s==='string'&&s.length<=80&&!/[<>]/.test(s)}
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
var BEFEHLE={grubeKampf:function(w){return !!w&&(w.p==null||G(w.p,0,7))&&G(w.a,0,255)&&G(w.nr,-M31,M31)&&G(w.s,-1,1)&&G(w.z,0,36000)&&G(w.t,0,20)&&txt(w.b)&&txt(w.rn)}};
// Angenommen nur für den Kampf, den kurz() gerade nennt (laufend bis zum Ende der Kampfzeit, danach der nächste); doppelt = nichts
function sollNr(z,a){var L=lauf(z.tick,a);return L.ph<KAMPF_ENDE?L.nr:L.nr+1}
function PKM(){if(root.AT3PARKKAMPF)return root.AT3PARKKAMPF;if(typeof module!=='undefined'&&module.exports)return require('./parkkampf.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('parkkampf.js'+((root.location&&root.location.search)||''))}catch(e){return null}}return root.AT3PARKKAMPF||null}
function befehl(z,art,w){if(w.p!=null){if(z.prk&&PKM())PKM().befehl(z,w);return}      // N18b2: Kampf eines ruhenden Parks
 if(AUS||art!=='grubeKampf'||!ist(z,w.a)||!z.pbt)return;var t=T(z),e=eintrag(t,w.a);
 if(w.nr!==sollNr(z,w.a)||(e.r&&e.r.nr===w.nr)||(e.l&&e.l.nr===w.nr))return;
 if(e.r&&!(e.l&&e.l.nr===e.r.nr)&&e.r.nr===lauf(z.tick,w.a).nr)return;e.r={nr:w.nr,s:w.s,z:w.z,t:w.t,b:w.b,rn:w.rn}}      // laufender Kampf noch nicht abgerechnet: sein Ergebnis bleibt
// Meldung (über parkbetrieb.js kurz): höchstens 4 Gruben; kampf = was der Hauptkern rechnen soll
function kurz(z){var t=z.pbt&&z.pbt.kg;if(AUS||!z.kb)return null;var L=[];
 z.kb.bauten.forEach(function(b,a){if(L.length>=4||!b.fertig||!ist(z,a))return;var e=t&&t.v[a]||{w:0,nr:-1,zu:0,art:0,wb:0,wr:0,r:null,l:null},R=lauf(z.tick,a),ph=phase(R.ph),jetzt=e.nr===R.nr&&ph>PH_EIN,
   sn=sollNr(z,a),ka=art(z,a,sn);
  L.push({a:a,ph:ph,rest:Math.ceil(((ph===PH_EIN?EINLASS:ph===PH_WETTE?WETTE_ENDE:ph===PH_KAMPF?KAMPF_ENDE:ph===PH_ENDE?ENDE_ENDE:PERIODE)-R.ph)/SEK),
   art:ARTEN[jetzt?e.art:art(z,a,R.nr)].k,n:jetzt?e.zu:Math.min(VOLL,e.w),wb:jetzt?e.wb:0,wr:jetzt?e.wr:0,
   kampf:(e.r&&e.r.nr===sn)||(e.l&&e.l.nr===sn)||(sn!==R.nr&&e.nr===R.nr&&!(e.l&&e.l.nr===R.nr))?null:{pk:z.prk?z.prk.akt:0,nr:sn,seed:seedVon(z,a,sn),art:ARTEN[ka].k,teams:{blau:ARTEN[ka].blau,rot:ARTEN[ka].rot}},
   letzt:e.l&&!(e.l.nr===R.nr&&ph<PH_ENDE)?{art:ARTEN[e.l.art].k,zu:e.l.zu,wetten:e.l.wb+e.l.wr,erg:e.l.erg,g:e.l.g,s:e.l.s,z:e.l.z,t:e.l.t,b:e.l.b,rn:e.l.rn,jetzt:e.l.nr===R.nr}:null})});
 return{kg:L,ges:t?Object.assign({},t.ges):null}}
// ── Spielstand (im Parkbetrieb; kaputt = verworfen, Gruben beginnen neu) ──
var GF=['kaempfe','ab','leer','tote','wetten','gold'];
function stand(kg){if(!kg)return null;var v=[];Object.keys(kg.v).forEach(function(a){var e=kg.v[a],r=e.r,l=e.l;
  v.push([+a,e.w,e.nr,e.zu,e.art,e.wb,e.wr,r?[r.nr,r.s,r.z,r.t,r.b,r.rn]:null,l?[l.nr,l.art,l.zu,l.wb,l.wr,l.erg,l.g,l.s,l.z,l.t,l.b,l.rn]:null])});
 return{format:STAND,v:v,ges:GF.map(function(f){return kg.ges[f]})}}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.v)||d.v.length>255||!Array.isArray(d.ges)||d.ges.length!==GF.length||!d.ges.every(function(x){return G(x,0,M31)}))return null;
 var rOk=function(r){return r===null||Array.isArray(r)&&r.length===6&&G(r[0],-M31,M31)&&G(r[1],-1,1)&&G(r[2],0,36000)&&G(r[3],0,20)&&txt(r[4])&&txt(r[5])};
 var lOk=function(l){return l===null||Array.isArray(l)&&l.length===12&&G(l[0],-M31,M31)&&G(l[1],0,2)&&G(l[2],0,VOLL)&&G(l[3],0,VOLL)&&G(l[4],0,VOLL)&&G(l[5],1,4)&&G(l[6],0,VOLL)&&G(l[7],-1,1)&&G(l[8],0,36000)&&G(l[9],0,20)&&txt(l[10])&&txt(l[11])};
 if(!d.v.every(function(e){return Array.isArray(e)&&e.length===9&&G(e[0],0,255)&&G(e[1],0,VOLL*2)&&G(e[2],-M31,M31)&&G(e[3],0,VOLL)&&G(e[4],0,2)&&G(e[5],0,VOLL)&&G(e[6],0,VOLL)&&rOk(e[7])&&lOk(e[8])}))return null;
 var kg=neu();d.v.forEach(function(e){var r=e[7],l=e[8];kg.v[e[0]]={w:e[1],nr:e[2],zu:e[3],art:e[4],wb:e[5],wr:e[6],r:r?{nr:r[0],s:r[1],z:r[2],t:r[3],b:r[4],rn:r[5]}:null,
  l:l?{nr:l[0],art:l[1],zu:l[2],wb:l[3],wr:l[4],erg:l[5],g:l[6],s:l[7],z:l[8],t:l[9],b:l[10],rn:l[11]}:null}});
 GF.forEach(function(f,i){kg.ges[f]=d.ges[i]});return kg}
function abdruck(kg,f){if(!kg)return;f(-2131);GF.forEach(function(k){f(kg.ges[k])});Object.keys(kg.v).forEach(function(a){var e=kg.v[a];f(+a);f(e.w);f(e.nr);f(e.zu);f(e.wb);f(e.wr);
 if(e.r){f(e.r.nr);f(e.r.s);f(e.r.t)}if(e.l){f(e.l.nr);f(e.l.g);f(e.l.erg)}})}
// ── Hauptkern: Kämpfe im Kampfkern rechnen lassen ──
// o = {frage(): Promise der kurz()-Meldung, befehl(art, wert), anschluss(): Promise von AT3Kampf (kampfanschluss.js), v: Build}. Fragt alle 2 s, rechnet jeden Kampf genau einmal.
var HK={an:false,offen:{},fertig:{},n:0,fehler:0,letzt:null};
function namen(L){return L.map(function(e){return e.kaempfer.name}).join(' & ').slice(0,80).replace(/[<>]/g,'')}
function rechne(o,a,k){var key=(k.p!=null?'h'+k.p:'p'+(k.pk|0))+':'+a+':'+k.nr;if(HK.offen[key]||HK.fertig[key])return;HK.offen[key]=1;
 return o.anschluss().then(function(KA){return KA.erzeuge({seed:k.seed,teams:k.teams},'',o.v).then(function(TM){
  var au=KA.auftrag('kg-'+a+'-'+k.nr,k.seed,TM,'Fighting Pit');return KA.rechne(au,'',o.v).then(function(E){
   var tote=(E.einheiten||[]).filter(function(u){return u.tot}).length,s=E.sieger===0||E.sieger===1?E.sieger:-1;
   var w={a:a,nr:k.nr,s:s,z:Math.max(0,Math.min(36000,Math.round(+E.zeit||0))),t:Math.min(20,tote),b:namen(TM.blau),rn:namen(TM.rot)};if(k.p!=null)w.p=k.p;      // N18b2: Park-Kennung
   HK.letzt={w:w,ms:E.rechenMs};HK.n++;HK.fertig[key]=1;delete HK.offen[key];return o.befehl('grubeKampf',w)})})})
 .catch(function(x){delete HK.offen[key];HK.fertig[key]=1;HK.fehler++;if(root.console)console.warn('Fighting Pit:',x)})}
function hauptkern(o){if(HK.an||AUS)return HK;HK.an=true;
 (function takt(){if(!HK.an)return;Promise.resolve(o.frage()).then(function(d){var L=d&&(d.kg||d.grube&&d.grube.kg)||[];L.forEach(function(x){if(x.kampf)rechne(o,x.a,x.kampf)})},function(){})      // Spielbarkeit 2: im Spiel kommt die Weltkern-Antwort {art:'leute',grube:{kg}} (spiel.js), vorher nie ein Kampf gerechnet
  .then(function(){setTimeout(takt,o.takt||2000)})})();return HK}
// ── Hauptkern: Zeilen der Objektkarte (T = Texte aus sprache/kampfgrube-en.json) ──
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function zeile(d,T){if(!d||!d.kg||!d.kg.length||!T)return null;var H=[],S=[];
 d.kg.forEach(function(x,i){var ar=T['art.'+x.art]||x.art,ph=T['phase.'+x.ph]||'',pre=d.kg.length>1?fuell(T.nr,{n:i+1})+' ':'';
  var z1=pre+fuell(T.jetzt,{art:ar,phase:ph,s:x.rest,n:x.n}),z2=x.ph===PH_WETTE||x.ph===PH_KAMPF?fuell(T['wetten.'+(x.wb+x.wr?1:0)],{b:x.wb,r:x.wr}):x.ph===PH_EIN?T['info.'+x.art]||'':'';
  H.push('<b>'+esc(z1)+'</b>'+(z2?'<br><span class="leise">'+esc(z2)+'</span>':''));S.push(z1+(z2?' '+z2:''));
  var l=x.letzt;if(l){var pre2=l.jetzt?T.ausgang:T.letzt,sieger=l.s===0?l.b:l.s===1?l.rn:'',z3=fuell(pre2,{art:T['art.'+l.art]||l.art})+' '+
    fuell(T['erg.'+l.erg],{b:l.b,rn:l.rn,sieger:sieger,z:l.z,n:l.zu,wetten:l.wetten,g:l.g})+(l.t?' '+fuell(T['tote.'+(l.t>1?2:1)],{t:l.t}):'');
   H.push('<span class="leise">'+esc(z3)+'</span>');if(l.jetzt)S.push(z3)}});
 return{html:H.join('<br>'),text:S.join(' ')}}
var KG={ID:ID,STAND:STAND,PERIODE:PERIODE,EINLASS:EINLASS,WETTE_ENDE:WETTE_ENDE,KAMPF_ENDE:KAMPF_ENDE,ENDE_ENDE:ENDE_ENDE,VOLL:VOLL,WETT_ANTEIL:WETT_ANTEIL,GEBUEHR:GEBUEHR,ARTEN:ARTEN,
 lauf:lauf,phase:phase,art:art,seedVon:seedVon,wetten:wetten,abrechnen:abrechnen,einlass:einlass,schritt:schritt,buche:buche,rechne:rechne,ende:ende,jubel:jubel,BEFEHLE:BEFEHLE,befehl:befehl,sollNr:sollNr,kurz:kurz,
 stand:stand,ausStand:ausStand,abdruck:abdruck,hauptkern:hauptkern,HK:HK,zeile:zeile,an:function(x){AUS=!x},aus:function(){return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=KG;else root.AT3KAMPFGRUBEBETRIEB=KG;
})(typeof self!=='undefined'?self:this);
