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
// T6a (tierkampf.js): Hat der Park gefangene Tiere, kommen im Reihum Beast Bout und Venatio dazu (Kampfart e.tk, Tiere e.ti; Ergebnis je Tier im Befehl grubeKampf tk/ti/ft,
// Folgen über tierkampf.js folgen). Ohne Tiere oder mit ?t6a=0 läuft die Grube unverändert; ruhende Parks (parkkampf.js) kämpfen weiter nur mit Wanderkämpfern.
// B19 Teil B (Zuschauer als Teilnehmer, AT3_GEBAEUDE 10.9): Wartet ein angeworbener Freiwilliger (freiwillige.js naechster) auf die Grube, wird der nächste reguläre Kampf
// (kein Tierkampf) beim Türschluss sein Auftritt: Amateur Boxing Night, Hero for a Day, Run from the Lions (Kampfkern, blau = der Freiwillige) oder William Tell Special
// (kein Kampf: Apfelschuss aus festem Zufall). Ausgang genau einmal je Auftritt bei der Abrechnung (ausgang), Absage = heil. Ohne Modul oder mit ?b19=0 alles wie vorher.
(function(root){
'use strict';
var STAND=1, SEK=20, M31=2147483647, MAX_GOLD=100000000, ID='fighting-pit';
// Vorschläge (Regel 11)
var PERIODE=1800, EINLASS=1240, WETTE_ENDE=1340, KAMPF_ENDE=1660, ENDE_ENDE=1740;      // 90 s: Einlass 62 s, Wetten 5 s, Kampf 16 s, Auszahlung 4 s, Auslass 3 s
var VOLL=118, WETT_ANTEIL=60, GEBUEHR=10;
var ARTEN=[{k:'recruits',blau:{art:'human',n:1,stufe:0},rot:{art:'human',n:1,stufe:0}},
 {k:'penalty',blau:{art:'human',n:1,stufe:0},rot:{art:'human',n:2,stufe:0}},
 {k:'grudge',blau:{art:'human',n:1,stufe:1},rot:{art:'human',n:1,stufe:1}},
 // B19 (Vorschläge, Regel 11): nur mit Freiwilligem (blau). Der Kampfkern kennt keine Waffenwahl (wunsch nur art, n, stufe): Boxing ist Stufe 0 gegen Stufe 0 mit der Ausrüstung der Stufe 0
 {k:'boxing',fw:1,blau:{art:'human',n:1,stufe:0},rot:{art:'human',n:1,stufe:0}},
 {k:'hero',fw:1,blau:{art:'human',n:1,stufe:0},rot:{art:'human',n:1,stufe:1}},
 {k:'lions',fw:1,blau:{art:'human',n:1,stufe:0},rot:{art:'lion',n:1,stufe:1}},
 {k:'tell',fw:1,kein:1,blau:{art:'human',n:1,stufe:0},rot:{art:'human',n:1,stufe:0}}];
// B19: Angebot → Kampfart, Vorrang beim Auswählen; William Tell: Ausgang aus 20 (Apfel 13, Ohr 4, Auge 2, tot 1; tot nur mit todErlaubt, sonst Auge)
var FW_ART={boxing:3,hero:4,lions:5,tell:6},FW_LISTE=['lions','hero','boxing','tell'],TELL=6,B19AUS=!!(root.location&&/[?&]b19=0/.test(root.location.search||'')),FWX=0;
function FWM(){if(B19AUS)return null;var g=typeof globalThis!=='undefined'?globalThis:root;if(root.AT3FREIWILLIGE||g.AT3FREIWILLIGE)return root.AT3FREIWILLIGE||g.AT3FREIWILLIGE;if(FWX)return null;
 if(typeof module!=='undefined'&&module.exports){try{return require('./freiwillige.js')}catch(e){FWX=1;return null}}
 if(typeof root.importScripts==='function'){try{root.importScripts('freiwillige.js'+((root.location&&root.location.search)||''))}catch(e){FWX=1;return null}}return root.AT3FREIWILLIGE||(FWX=1,null)}
function fwAn(z){var M=FWM();try{return !!(M&&M.aktiv&&M.aktiv(z))}catch(e){return false}}
// Wartet überhaupt ein Freiwilliger auf eine Grube? (nur lesen; dann rechnet der Hauptkern den Kampf erst nach dem Türschluss, sonst wie bisher schon im Einlass)
function fwWartet(z){var t=z.pbt&&z.pbt.fw,M=t&&fwAn(z)?FWM():null;if(!M||!Array.isArray(M.ANGEBOTE)||!Array.isArray(t.w))return false;return FW_LISTE.some(function(k){var i=M.ANGEBOTE.indexOf(k);return i>=0&&!!(t.an&&t.an[i])&&!!(t.w[i]&&t.w[i].length)})}
function nm(s){return String(s==null?'':s).replace(/[<>]/g,'').slice(0,40)}
function fwk(r){return G(r.nr,0,M31)?r.nr:h32(0,'',String(r.gid))>>>1}
// Türschluss: Freiwilligen nehmen (nur ohne Tierkampf und ohne schon gerechnetes Ergebnis dieses Kampfs)
function fwWahl(z,a,nr,e){if(!fwAn(z)||(e.r&&e.r.nr===nr))return;var M=FWM(),rec=M.naechster(z,a,FW_LISTE.slice());if(!rec||typeof rec!=='object')return;var ka=FW_ART[rec.ang];
 if(ka==null){M.ausgang(z,rec,{ueberlebt:true,verletzt:0});return}rec=JSON.parse(JSON.stringify(rec));e.art=ka;e.fw={r:rec,k:fwk(rec),tl:-1};
 if(ka===TELL){var x=h32(z.seed>>>0,a,'tell'+nr)%20,tl=x<13?0:x<17?1:x<19?2:3;if(tl===3&&!(M.todErlaubt&&M.todErlaubt(z)))tl=2;e.fw.tl=tl;
  e.r={nr:nr,s:tl===0?0:tl===1?-1:1,z:3+x%5,t:tl===3?1:0,b:nm(rec.name)||'Volunteer',rn:'The Archer',f:e.fw.k,fv:tl}}}
// Abrechnung: Ausgang genau einmal (r = Ergebnis oder null = abgesagt); Ergebnis für die Objektkarte in e.l.fw
function fwAus(z,e,r,nr){var F=e.fw;delete e.fw;var M=FWM(),fv=r&&r.f===F.k?r.fv|0:0,info={ueberlebt:fv!==3,verletzt:fv===3?2:fv,geld:e.l&&e.l.nr===nr?e.l.g|0:0},o=null;
 if(M&&M.ausgang){try{o=M.ausgang(z,F.r,info)}catch(x){o=null}}
 if(e.l&&e.l.nr===nr)e.l.fw={n:nm(F.r.name),o:nm(F.r.ortName||F.r.ort),e:o&&G(o.erg,0,3)?o.erg:fv,tl:r?F.tl:-1}}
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
  if(L.ph>=EINLASS&&e.nr!==L.nr){if(e.fw)fwAus(z,e,null,e.nr);e.nr=L.nr;e.zu=Math.min(VOLL,e.w);e.w=Math.max(0,e.w-e.zu);e.art=art(z,a,L.nr);var W=wetten(z,a,L.nr,e.zu);e.wb=W[0];e.wr=W[1];if(e.r&&e.r.nr!==L.nr)e.r=null;
   var tw=tierWahl(z,a,L.nr);if(tw){e.tk=tw.tk;e.ti=tw.ti}else{if(e.tk){delete e.tk;delete e.ti}fwWahl(z,a,L.nr,e)}}      // Tür zu: Zuschauer und Wetten stehen fest (T6a: Tierkampf und Tiere auch)
  if(L.ph>=KAMPF_ENDE&&e.nr===L.nr&&!(e.l&&e.l.nr===L.nr)){var r=e.r&&e.r.nr===L.nr?e.r:null;if(r&&(e.fw?r.f!==e.fw.k:r.f!=null))r=null;var g=buche(t,e,L.nr,r,z);if(e.fw)fwAus(z,e,r,L.nr);      // B19: nur das Ergebnis des Auftritts zählt
   if(g)t.offen=Math.min(MAX_GOLD,t.offen+g)}}}
// Abgerechneten Kampf eintragen und zählen; gibt das Gold für die Kasse zurück (N18b2: auch parkkampf.js für ruhende Parks)
function buche(t,e,nr,r,z){var kg=t.kg,tier=e.tk||r&&r.tk,M=tier?TKM():null;
 if(tier&&r&&(!z||!M||M.aus()||(r.tk|0)!==(e.tk|0)||(r.ti||'')!==(e.ti||'')))r=null;      // T6a: Tierkampf nur mit passendem Ergebnis und nur im angesehenen Park (parkkampf.js ruft ohne z: abgesagt)
 var A=abrechnen(e,r),g=A[0];
 e.l={nr:nr,art:e.art,zu:e.zu,wb:e.wb,wr:e.wr,erg:A[1],g:g,s:r?r.s:-1,z:r?r.z:0,t:r?r.t:0,b:r?r.b:'',rn:r?r.rn:''};e.r=null;if(e.tk){e.l.tk=e.tk;e.l.ft=r&&r.ft?r.ft.slice(0,2):null}
 if(A[1]===E_SIEG||A[1]===E_REMIS)kg.ges.kaempfe++;else if(A[1]===E_AB)kg.ges.ab++;else kg.ges.leer++;
 if(r)kg.ges.tote+=r.t;if(A[1]!==E_LEER)kg.ges.wetten+=e.wb+e.wr;
 if(e.tk&&r&&(A[1]===E_SIEG||A[1]===E_REMIS))M.folgen(z,kg,e.tk,e.ti,r.ft,r.s);      // T6a: Tod, Wunde, Bilanz der eigenen Tiere
 if(g){kg.ges.gold+=g;t.heute.gold+=g;t.ges.gold+=g}return g}
// Tick, an dem der Auslass des laufenden (im Einlass: des kommenden) Kampfs beginnt; null = kein Betrieb (Notausschalter)
function ende(z,a){if(AUS||!ist(z,a))return null;var L=lauf(z.tick,a);return z.tick+(L.ph<ENDE_ENDE?ENDE_ENDE-L.ph:PERIODE-L.ph+ENDE_ENDE)}
// Jubel für kampfgrube-gaeste.js: 1 = Kampf läuft (Zuschauer drehen sich mit), 2 = Auszahlung, 0 sonst
function jubel(z,a){if(AUS)return 0;var L=lauf(z.tick,a),p=phase(L.ph);return p===PH_KAMPF?1:p===PH_ENDE?2:0}
// ── Befehl grubeKampf (Ergebnis aus dem Kampfkern über den Hauptkern) ──
function txt(s){return typeof s==='string'&&s.length<=80&&!/[<>]/.test(s)}
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
var BEFEHLE={grubeKampf:function(w){return !!w&&(w.p==null||G(w.p,0,7))&&G(w.a,0,255)&&G(w.nr,-M31,M31)&&G(w.s,-1,1)&&G(w.z,0,36000)&&G(w.t,0,20)&&txt(w.b)&&txt(w.rn)&&tierOk(w)&&(w.f==null&&w.fv==null||G(w.f,0,M31)&&G(w.fv,0,3))}};      // B19: f Freiwilliger, fv Ausgang (0 heil, 1 verletzt, 2 schwer, 3 tot)
// T6a: Tierkampf-Ergebnis (wahlweise): tk 1|2, ti Kennungen der eigenen Tiere, ft Ausgang je Tier (0 heil, 1 schwer verletzt, 2 tot)
function tierOk(w){if(w.tk==null&&w.ti==null&&w.ft==null)return true;return G(w.tk,1,2)&&typeof w.ti==='string'&&w.ti.length>0&&w.ti.length<=81&&/^[\w,-]+$/.test(w.ti)&&Array.isArray(w.ft)&&w.ft.length>=1&&w.ft.length<=2&&w.ft.every(function(x){return G(x,0,2)})}
// T6a: Tierkämpfe (tierkampf.js, erst geladen, wenn der Park gefangene Tiere hat); ohne Tiere oder mit ?t6a=0 alles wie vorher
function TKM(){if(root.AT3TIERKAMPF)return root.AT3TIERKAMPF;if(typeof module!=='undefined'&&module.exports)return require('./tierkampf.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('tierkampf.js'+((root.location&&root.location.search)||''))}catch(e){return null}}return root.AT3TIERKAMPF||null}
function tierWahl(z,a,nr){if(!(z.tsc&&z.tsc.tiere&&z.tsc.tiere.length))return null;var M=TKM();return M&&!M.aus()?M.wahl(z,a,nr):null}
// BT7: Sind Tiere im Training, kann das bis zum Türschluss noch ein anderes Tier werden (erholt sich, dazugelernt): dann rechnet der Hauptkern erst danach
function btWartet(z){if(!(z.gla&&z.gla.bt&&z.tsc&&z.tsc.tiere&&z.tsc.tiere.length))return false;var M=TKM();return !!(M&&M.wartet&&M.wartet(z))}
var TK_K=['','beast','venatio'];
function ak(art,tk){return tk?TK_K[tk]:ARTEN[art].k}
// Angenommen nur für den Kampf, den kurz() gerade nennt (laufend bis zum Ende der Kampfzeit, danach der nächste); doppelt = nichts
function sollNr(z,a){var L=lauf(z.tick,a);return L.ph<KAMPF_ENDE?L.nr:L.nr+1}
function PKM(){if(root.AT3PARKKAMPF)return root.AT3PARKKAMPF;if(typeof module!=='undefined'&&module.exports)return require('./parkkampf.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('parkkampf.js'+((root.location&&root.location.search)||''))}catch(e){return null}}return root.AT3PARKKAMPF||null}
function befehl(z,art,w){if(w.p!=null){if(z.prk&&PKM())PKM().befehl(z,w);return}      // N18b2: Kampf eines ruhenden Parks
 if(AUS||art!=='grubeKampf'||!ist(z,w.a)||!z.pbt)return;var t=T(z),e=eintrag(t,w.a);
 if(w.nr!==sollNr(z,w.a)||(e.r&&e.r.nr===w.nr)||(e.l&&e.l.nr===w.nr))return;if(e.nr===w.nr&&(e.fw?w.f!==e.fw.k:w.f!=null))return;      // B19: Ergebnis passt zum Auftritt
 if(e.r&&!(e.l&&e.l.nr===e.r.nr)&&e.r.nr===lauf(z.tick,w.a).nr)return;e.r={nr:w.nr,s:w.s,z:w.z,t:w.t,b:w.b,rn:w.rn};if(w.tk){e.r.tk=w.tk;e.r.ti=w.ti;e.r.ft=w.ft.slice(0,2)}if(w.f!=null){e.r.f=w.f;e.r.fv=w.fv}}      // laufender Kampf noch nicht abgerechnet: sein Ergebnis bleibt
// Meldung (über parkbetrieb.js kurz): höchstens 4 Gruben; kampf = was der Hauptkern rechnen soll
function kurz(z){var t=z.pbt&&z.pbt.kg;if(AUS||!z.kb)return null;var L=[];
 z.kb.bauten.forEach(function(b,a){if(L.length>=4||!b.fertig||!ist(z,a))return;var e=t&&t.v[a]||{w:0,nr:-1,zu:0,art:0,wb:0,wr:0,r:null,l:null},R=lauf(z.tick,a),ph=phase(R.ph),jetzt=e.nr===R.nr&&ph>PH_EIN,
   sn=sollNr(z,a),fest=e.nr===sn,ka=fest&&!e.tk?e.art:art(z,a,sn),fw=fest&&e.fw?e.fw:null,tw=fest?(e.tk&&TKM()?TKM().bau(z,e.tk,e.ti):null):tierWahl(z,a,sn),twR=jetzt?null:R.nr===sn?tw:tierWahl(z,a,R.nr);      // T6a: Tierkampf (fest ab Türschluss)
  L.push({a:a,ph:ph,rest:Math.ceil(((ph===PH_EIN?EINLASS:ph===PH_WETTE?WETTE_ENDE:ph===PH_KAMPF?KAMPF_ENDE:ph===PH_ENDE?ENDE_ENDE:PERIODE)-R.ph)/SEK),
   art:jetzt?ak(e.art,e.tk):twR?TK_K[twR.tk]:ARTEN[art(z,a,R.nr)].k,tn:jetzt?(tw&&sn===R.nr?tw.namen:null):twR?twR.namen:null,fw:jetzt&&e.fw?{n:nm(e.fw.r.name),o:nm(e.fw.r.ortName||e.fw.r.ort)}:null,n:jetzt?e.zu:Math.min(VOLL,e.w),wb:jetzt?e.wb:0,wr:jetzt?e.wr:0,
   kampf:(e.r&&e.r.nr===sn)||(e.l&&e.l.nr===sn)||(sn!==R.nr&&e.nr===R.nr&&!(e.l&&e.l.nr===R.nr))||(fest&&e.tk&&!tw)||(!fest&&!tw&&fwWartet(z))||(!fest&&btWartet(z))||(fw&&ARTEN[ka].kein)?null:tw?{pk:z.prk?z.prk.akt:0,nr:sn,seed:seedVon(z,a,sn),art:TK_K[tw.tk],teams:tw.teams,tk:tw.tk,ti:tw.ti,namen:tw.namen}:{pk:z.prk?z.prk.akt:0,nr:sn,seed:seedVon(z,a,sn),art:ARTEN[ka].k,teams:{blau:ARTEN[ka].blau,rot:ARTEN[ka].rot},f:fw?fw.k:undefined,namen:fw?[nm(fw.r.name)||'Volunteer']:undefined},      // B19: Kampf erst nach dem Türschluss, solange Freiwillige möglich sind
   letzt:e.l&&!(e.l.nr===R.nr&&ph<PH_ENDE)?{art:ak(e.l.art,e.l.tk),ft:e.l.ft||null,zu:e.l.zu,wetten:e.l.wb+e.l.wr,erg:e.l.erg,g:e.l.g,s:e.l.s,z:e.l.z,t:e.l.t,b:e.l.b,rn:e.l.rn,fw:e.l.fw||null,jetzt:e.l.nr===R.nr}:null})});
 return{kg:L,ges:t?Object.assign({},t.ges):null}}
// ── Spielstand (im Parkbetrieb; kaputt = verworfen, Gruben beginnen neu) ──
var GF=['kaempfe','ab','leer','tote','wetten','gold'];
function stand(kg){if(!kg)return null;var v=[];Object.keys(kg.v).forEach(function(a){var e=kg.v[a],r=e.r,l=e.l;
  v.push([+a,e.w,e.nr,e.zu,e.art,e.wb,e.wr,r?[r.nr,r.s,r.z,r.t,r.b,r.rn]:null,l?[l.nr,l.art,l.zu,l.wb,l.wr,l.erg,l.g,l.s,l.z,l.t,l.b,l.rn]:null]);var q=v[v.length-1];      // T6a: Tierkampf hinten dran, nur wenn es ihn gibt (alte Stände bleiben gleich)
  if(r&&r.tk)q[7].push(r.tk,r.ti,r.ft.slice());if(l&&l.tk)q[8].push([l.tk,l.ft?l.ft.slice():null]);if(e.tk)q.push([e.tk,e.ti]);
  if(r&&r.f!=null)q[7].push({f:r.f,fv:r.fv});if(l&&l.fw)q[8].push({fw:Object.assign({},l.fw)});if(e.fw)q.push({fw:{r:JSON.parse(JSON.stringify(e.fw.r)),k:e.fw.k,tl:e.fw.tl}})});      // B19: Freiwilliger als Objekt hinten dran, nur wenn es ihn gibt
 var o={format:STAND,v:v,ges:GF.map(function(f){return kg.ges[f]})};if(kg.tk&&TKM())o.tk=TKM().stand(kg);return o}
function tiOk(s){return typeof s==='string'&&s.length>0&&s.length<=81&&/^[\w,-]+$/.test(s)}
function ftOk(f){return Array.isArray(f)&&f.length>=1&&f.length<=2&&f.every(function(x){return G(x,0,2)})}
// B19: Objekt am Ende einer Zeile abnehmen (Freiwilliger); alte Stände haben keins
function ob(x){var o=Array.isArray(x)&&x.length&&x[x.length-1];return o&&typeof o==='object'&&!Array.isArray(o)?o:null}
function fwOk(o){if(!o)return true;if(o.fw&&o.fw.r){var F=o.fw;return typeof F.r==='object'&&G(F.k,0,M31)&&G(F.tl,-1,3)&&txt(nm(F.r.name))}if(o.fw)return txt(o.fw.n)&&txt(o.fw.o)&&G(o.fw.e,0,3)&&G(o.fw.tl,-1,3);return G(o.f,0,M31)&&G(o.fv,0,3)}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.v)||!d.v.every(function(e){return !Array.isArray(e)||fwOk(ob(e))&&fwOk(ob(e[7]))&&fwOk(ob(e[8]))}))return null;var B={};
 d={format:d.format,v:d.v.map(function(e){if(!Array.isArray(e))return e;var x=e.slice(),o=ob(x);if(o)x.pop();[7,8].forEach(function(i){var p=ob(x[i]);if(p){x[i]=x[i].slice(0,-1);B[x[0]+':'+i]=p}});if(o)B[x[0]+':e']=o;return x}),ges:d.ges,tk:d.tk};
 if(!d||d.format!==STAND||!Array.isArray(d.v)||d.v.length>255||!Array.isArray(d.ges)||d.ges.length!==GF.length||!d.ges.every(function(x){return G(x,0,M31)}))return null;
 var rOk=function(r){return r===null||Array.isArray(r)&&(r.length===6||r.length===9&&G(r[6],1,2)&&tiOk(r[7])&&ftOk(r[8]))&&G(r[0],-M31,M31)&&G(r[1],-1,1)&&G(r[2],0,36000)&&G(r[3],0,20)&&txt(r[4])&&txt(r[5])};
 var lOk=function(l){return l===null||Array.isArray(l)&&(l.length===12||l.length===13&&Array.isArray(l[12])&&l[12].length===2&&G(l[12][0],1,2)&&(l[12][1]===null||ftOk(l[12][1])))&&G(l[0],-M31,M31)&&G(l[1],0,ARTEN.length-1)&&G(l[2],0,VOLL)&&G(l[3],0,VOLL)&&G(l[4],0,VOLL)&&G(l[5],1,4)&&G(l[6],0,VOLL)&&G(l[7],-1,1)&&G(l[8],0,36000)&&G(l[9],0,20)&&txt(l[10])&&txt(l[11])};
 if(!d.v.every(function(e){return Array.isArray(e)&&(e.length===9||e.length===10&&Array.isArray(e[9])&&e[9].length===2&&G(e[9][0],1,2)&&tiOk(e[9][1]))&&G(e[0],0,255)&&G(e[1],0,VOLL*2)&&G(e[2],-M31,M31)&&G(e[3],0,VOLL)&&G(e[4],0,ARTEN.length-1)&&G(e[5],0,VOLL)&&G(e[6],0,VOLL)&&rOk(e[7])&&lOk(e[8])}))return null;
 var kg=neu();d.v.forEach(function(e){var r=e[7],l=e[8];kg.v[e[0]]={w:e[1],nr:e[2],zu:e[3],art:e[4],wb:e[5],wr:e[6],r:r?{nr:r[0],s:r[1],z:r[2],t:r[3],b:r[4],rn:r[5]}:null,
  l:l?{nr:l[0],art:l[1],zu:l[2],wb:l[3],wr:l[4],erg:l[5],g:l[6],s:l[7],z:l[8],t:l[9],b:l[10],rn:l[11]}:null};var q=kg.v[e[0]];      // T6a
  if(r&&r.length===9){q.r.tk=r[6];q.r.ti=r[7];q.r.ft=r[8].slice()}if(l&&l.length===13){q.l.tk=l[12][0];q.l.ft=l[12][1]?l[12][1].slice():null}if(e.length===10){q.tk=e[9][0];q.ti=e[9][1]}
  var b7=B[e[0]+':7'],b8=B[e[0]+':8'],be=B[e[0]+':e'];if(b7&&q.r){q.r.f=b7.f;q.r.fv=b7.fv}if(b8&&q.l)q.l.fw=Object.assign({},b8.fw);if(be)q.fw={r:JSON.parse(JSON.stringify(be.fw.r)),k:be.fw.k,tl:be.fw.tl}});      // B19
 GF.forEach(function(f,i){kg.ges[f]=d.ges[i]});if(d.tk!=null){var M=TKM(),tk=M&&M.ausStand(d.tk);if(!tk)return null;kg.tk=tk}return kg}
function abdruck(kg,f){if(!kg)return;f(-2131);GF.forEach(function(k){f(kg.ges[k])});Object.keys(kg.v).forEach(function(a){var e=kg.v[a];f(+a);f(e.w);f(e.nr);f(e.zu);f(e.wb);f(e.wr);
 if(e.r){f(e.r.nr);f(e.r.s);f(e.r.t)}if(e.l){f(e.l.nr);f(e.l.g);f(e.l.erg)}
 if(e.tk){f(-6062);f(e.tk);f(h32(0,'',e.ti))}if(e.r&&e.r.tk){f(e.r.tk);e.r.ft.forEach(f)}if(e.l&&e.l.tk)f(e.l.tk);      // T6a: nur mit Tierkampf
 if(e.fw){f(-1919);f(e.fw.k);f(e.art);f(e.fw.tl)}if(e.r&&e.r.f!=null){f(e.r.f);f(e.r.fv)}if(e.l&&e.l.fw){f(-1920);f(e.l.fw.e)}});      // B19: nur mit Freiwilligem
 if(kg.tk&&TKM())TKM().abdruck(kg,f)}
// ── Hauptkern: Kämpfe im Kampfkern rechnen lassen ──
// o = {frage(): Promise der kurz()-Meldung, befehl(art, wert), anschluss(): Promise von AT3Kampf (kampfanschluss.js), v: Build}. Fragt alle 2 s, rechnet jeden Kampf genau einmal.
var HK={an:false,offen:{},fertig:{},n:0,fehler:0,letzt:null};
function namen(L){return L.map(function(e){return e.kaempfer.name}).join(' & ').slice(0,80).replace(/[<>]/g,'')}
function rechne(o,a,k){var key=(k.p!=null?'h'+k.p:'p'+(k.pk|0))+':'+a+':'+k.nr+(k.f!=null?':f'+k.f:'');if(HK.offen[key]||HK.fertig[key])return;HK.offen[key]=1;
 return o.anschluss().then(function(KA){return KA.erzeuge({seed:k.seed,teams:k.teams},'',o.v).then(function(TM){if(k.tk||k.f!=null)tierNamen(TM,k.namen);
  var au=KA.auftrag('kg-'+a+'-'+k.nr,k.seed,TM,'Fighting Pit');return KA.rechne(au,'',o.v).then(function(E){
   var tote=(E.einheiten||[]).filter(function(u){return u.tot}).length,s=E.sieger===0||E.sieger===1?E.sieger:-1;
   var w={a:a,nr:k.nr,s:s,z:Math.max(0,Math.min(36000,Math.round(+E.zeit||0))),t:Math.min(20,tote),b:namen(TM.blau),rn:namen(TM.rot)};if(k.p!=null)w.p=k.p;if(k.tk){w.tk=k.tk;w.ti=k.ti;w.ft=tierAusgang(E,k.ti.split(',').length)}if(k.f!=null){w.f=k.f;w.fv=fwAusgang(E,s)}      // N18b2: Park-Kennung; T6a: Ausgang je eigenem Tier
   HK.letzt={w:w,ms:E.rechenMs};HK.n++;HK.fertig[key]=1;delete HK.offen[key];return o.befehl('grubeKampf',w)})})})
 .catch(function(x){delete HK.offen[key];HK.fertig[key]=1;HK.fehler++;if(root.console)console.warn('Fighting Pit:',x)})}
// T6a: eigene Tiere heißen im Kampf wie im Tiereintrag (Platz b1, r1); Ausgang je Tier: 2 tot, 1 schwer verletzt, 0 heil
function tierNamen(TM,N){[['blau',0],['rot',1]].forEach(function(p){var n=N&&N[p[1]],q=TM[p[0]]&&TM[p[0]][0];if(n&&q&&q.kaempfer){q.kaempfer.name=n;if(q.kaempfer.g)q.kaempfer.g.name=n}})}
function tierAusgang(E,n){var U=(E&&E.einheiten)||[],R=[];for(var k=0;k<n&&k<2;k++){var key=k?'r1':'b1',u=null;for(var j=0;j<U.length;j++)if(String(U[j].key)===key)u=U[j];R.push(!u?0:u.tot?2:u.schwer?1:0)}return R}
// B19: Ausgang des Freiwilligen (blau, Platz b1): 3 tot, 2 schwer verletzt, 1 verletzt oder verloren, 0 heil und gewonnen
function fwAusgang(E,s){var U=(E&&E.einheiten)||[],u=null;for(var j=0;j<U.length;j++)if(String(U[j].key)==='b1')u=U[j];return !u?(s===0?0:1):u.tot?3:u.schwer?2:u.verletzt||s!==0?1:0}
function hauptkern(o){if(HK.an||AUS)return HK;HK.an=true;
 (function takt(){if(!HK.an)return;Promise.resolve(o.frage()).then(function(d){var L=d&&(d.kg||d.grube&&d.grube.kg)||[];L.forEach(function(x){if(x.kampf)rechne(o,x.a,x.kampf)})},function(){})      // Spielbarkeit 2: im Spiel kommt die Weltkern-Antwort {art:'leute',grube:{kg}} (spiel.js), vorher nie ein Kampf gerechnet
  .then(function(){setTimeout(takt,o.takt||2000)})})();return HK}
// ── Hauptkern: Zeilen der Objektkarte (T = Texte aus sprache/kampfgrube-en.json) ──
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function zeile(d,T){if(!d||!d.kg||!d.kg.length||!T)return null;var H=[],S=[];
 d.kg.forEach(function(x,i){var ar=T['art.'+x.art]||x.art,ph=T['phase.'+x.ph]||'',pre=d.kg.length>1?fuell(T.nr,{n:i+1})+' ':'';
  var z1=pre+fuell(T.jetzt,{art:ar,phase:ph,s:x.rest,n:x.n}),z2=x.ph===PH_WETTE||x.ph===PH_KAMPF?fuell(T['wetten.'+(x.wb+x.wr?1:0)],{b:x.wb,r:x.wr}):x.ph===PH_EIN?T['info.'+x.art]||'':'';
  if(x.fw&&T['wer.fw'])z2=(z2?z2+' ':'')+fuell(T['wer.fw'],{name:x.fw.n,ort:x.fw.o});      // B19: wer sich freiwillig gemeldet hat
  if(x.tn&&x.tn[0]&&T['wer.'+x.art])z2=(z2?z2+' ':'')+fuell(T['wer.'+x.art+(x.tn[1]?'.2':'')],{a:x.tn[0],b:x.tn[1]});      // T6a: welches eigene Tier antritt
  H.push('<b>'+esc(z1)+'</b>'+(z2?'<br><span class="leise">'+esc(z2)+'</span>':''));S.push(z1+(z2?' '+z2:''));
  var l=x.letzt;if(l){var pre2=l.jetzt?T.ausgang:T.letzt,sieger=l.s===0?l.b:l.s===1?l.rn:'',z3=fuell(pre2,{art:T['art.'+l.art]||l.art})+' '+
    fuell(T['erg.'+l.erg+'.'+l.art]||T['erg.'+l.erg],{b:l.b,rn:l.rn,sieger:sieger,z:l.z,n:l.zu,wetten:l.wetten,g:l.g})+(l.t&&!l.fw?' '+fuell(T['tote.'+(l.t>1?2:1)],{t:l.t}):'')+tierFolgen(l,T)+(l.fw?' '+fuell(T[l.fw.tl>=0?'tell.'+l.fw.tl:'fw.'+l.fw.e]||'',{name:l.fw.n,ort:l.fw.o}):'');      // B19
   H.push('<span class="leise">'+esc(z3)+'</span>');if(l.jetzt)S.push(z3)}});
 return{html:H.join('<br>'),text:S.join(' ')}}
// T6a: was aus den eigenen Tieren wurde (Texte aus sprache/tierkampf-en.json, von spiel.js zu den Grubentexten gelegt)
function tierFolgen(l,T){var s='';(l.ft||[]).forEach(function(f,k){var n=k?l.rn:l.b;if(f&&T['tier.'+f])s+=' '+fuell(T['tier.'+f],{name:n})});return s}
var KG={ID:ID,STAND:STAND,PERIODE:PERIODE,EINLASS:EINLASS,WETTE_ENDE:WETTE_ENDE,KAMPF_ENDE:KAMPF_ENDE,ENDE_ENDE:ENDE_ENDE,VOLL:VOLL,WETT_ANTEIL:WETT_ANTEIL,GEBUEHR:GEBUEHR,ARTEN:ARTEN,FW_ART:FW_ART,FW_LISTE:FW_LISTE,fwAusgang:fwAusgang,fwModul:FWM,fwNeu:function(){FWX=0},
 lauf:lauf,phase:phase,art:art,seedVon:seedVon,wetten:wetten,abrechnen:abrechnen,einlass:einlass,schritt:schritt,buche:buche,rechne:rechne,ende:ende,jubel:jubel,BEFEHLE:BEFEHLE,befehl:befehl,sollNr:sollNr,kurz:kurz,
 stand:stand,ausStand:ausStand,abdruck:abdruck,hauptkern:hauptkern,HK:HK,zeile:zeile,an:function(x){AUS=!x},aus:function(){return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=KG;else root.AT3KAMPFGRUBEBETRIEB=KG;
})(typeof self!=='undefined'?self:this);
