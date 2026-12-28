// WAS DIE DATEI TUT: Cassians Glieder für Worte und Gefallen (AT3 Schritt PM5, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMWORT). Weltkern, dazu Node für den Test. Im Spiel noch nirgends geladen, das macht PM7.
// E21 loben · E22 schlechtmachen · E23 Stadt verleumden (buecher.js) · E24 Kampf kaufen (kampfkauf.js) · E25 bestechen · E26 anwerben · E27 erpressen · E28 Betrieb sabotieren · E33 entführen und „finden“ (handlungen*.js)
//  · ueberfall = Ersatz für E1 und E3: bezahlte Räuber an einem Außenposten, ohne Hehlergold · falsche Flagge: E30 Schachtel, E31 falscher Name, E32 Beileid · E34 unser Mann rückt nach.
// Keine zweite Rechnung: Die kleine Welt baut dealwithit.js welt() aus denselben Leuten wie die Stadtansicht (stadtleute.js), Preis, Grund und Folgen kommen aus handlungen.js ausfuehren, der Befehl aus befehlAus. Es geht nur nichts
//  aus der Kasse (preis 0, beim Anheften bezahlt). E30 bis E32 und E34 füllen nur vorhandene Felder des Befehls dwi: bez, per, gef, ein, nf.
// Jedes Glied hat die feste Schnittstelle aus dem Fahrplan (geht, preis, tage, an, antwort, tag, zeile, ab, ersatz) und meldet sich bei AT3PMKETTE.glied an, falls kette.js schon da ist; sonst holt PM7 die Liste aus GLIEDER.
// c = {ziel, k Ort, w Ware, g Warengruppe, zk zweite Stadt, person Nummer in k, betrieb}, dazu freiwillig: s Dicke des Buchs 1–3 · a Angebot 1–3, n Kämpfer, d 1 = Kampftag, schule 0–2 (E24) · weiss 1 = das Geheimnis kommt
//  aus einem früheren Glied (E26 oder die Briefe aus E6) · freund, suende, opfer, mann = Nummern in k. person ist bei E30 bis E32 der Mächtige, bei E34 das frei gewordene Amt. warten = Tage bis zum nächsten Glied (Bücher).
//  betrieb: Gebäudeart ('mine'), {typ}, Nummer des Gebäudes in der Stadt; bei ueberfall der Datensatz aus betriebe.js ziel().
// geht gibt '' oder den Schlüssel des Grunds ('pm.wort.nein.…'). 'pm.wort.nein.loading' = Daten laden noch: bereit() (Promise) vorher rufen. Fehlen sie erst mitten in der Kette (nach dem Laden), wartet an, und tag schreibt den Auftrag selbst ein. an gibt null, wenn es nicht mehr geht.
// Stand s eines Glieds: {t Tag, o offene Antworten, w 1 wartet auf Daten, f 1 gescheitert, da 1 Kampf eingelöst, wer, ort, zu Namen für den Zettel}.
// Schutz: niemand unter 18, keine eigenen Leute, kein Ort mit eigenem Betrieb als Opfer. Niemand rächt sich, kein Ereignis nennt den Spieler. Ein Toter unter falscher Flagge trägt den Vermerk bez [Nr, Nr, FREMD]; stadtruf.js zählt ihn dann nicht uns.
// Kampfkauf: AT3PMBUCH.loese bekommt eine Hülle, damit der Kauf nur bei der gekauften Schule gilt (auch als Gast in dieser Arena). kauf(z, w) → Feld kf für den Befehl fremdKampf oder null.
// Kosten: nur beim Fragen und Ausführen, je ein Ort. Zahlen daten/komitee-intrigen.json (wort), Texte sprache/komitee-intrigen-en.json (wort). Notausschalter ?pm=0, ?pm5=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm5?=0(?![0-9])/.test(Q),TAG=12000,FREMD=-100,REICH=10000000,GEH={},DAT=null,LD=null,LADEN=null;
function mod(g,f){if(root[g])return root[g];if(typeof root.importScripts==='function'){if(!GEH[g]){GEH[g]=1;root.importScripts(f+Q)}return root[g]||null}return NODE?root[g]=require('../../'+f):null}
function json(f){return typeof root.importScripts==='function'&&root.fetch?root.fetch(f+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()}):Promise.resolve(JSON.parse(JSON.stringify(require('../../'+f))))}
function D(){if(DAT)return DAT;if(NODE)return DAT=require('../../daten/komitee-intrigen.json').wort;var x=new XMLHttpRequest();x.open('GET','daten/komitee-intrigen.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText).wort}
function BU(){return mod('AT3PMBUCH','komitee/intrigen/buch.js')}
function LE(){return mod('AT3LEUTE','stadtleute.js')}
function DW(){return mod('AT3DWI','dealwithit.js')}
function BUE(){return mod('AT3BUECHER','buecher.js')}
function H(){return DW()._ui.H}
function heute(z){return Math.floor(z.tick/TAG)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function nein(id){return id?'pm.wort.nein.'+id:''}
function pid(nr){return'p'+nr}

// ── Laden: dieselben Dateien in derselben Reihenfolge wie spiel.js vor „Deal with it“ ──
function bereit(){if(AUS)return Promise.resolve(false);if(LADEN)return LADEN;
 LADEN=Promise.resolve().then(function(){[['AT3POLITIK','politik.js'],['AT3NACHFOLGE','nachfolge.js'],['AT3HANDLUNG','handlungen.js'],['AT3HANDLUNG_N10D','handlungen-n10d.js'],['AT3HANDLUNG_N10D2','handlungen-n10d2.js'],
   ['AT3HANDLUNG_N10D3','handlungen-n10d3.js'],['AT3HANDLUNG_N10D4','handlungen-n10d4.js'],['AT3DWI','dealwithit.js'],['AT3ANGRIFFZIEL','angriffziel.js'],['AT3BETRIEBE','betriebe.js'],['AT3BEUTEZUG','beutezug.js'],['AT3SABFOLGEN','sabotagefolgen.js'],['AT3BUECHER','buecher.js']].forEach(function(e){mod(e[0],e[1])});
  return Promise.all([LE().bereit(),DW().laden(json),json('daten/angriffziel.json')])}).then(function(r){root.AT3ANGRIFFZIEL._ui.C=r[2];return root.AT3SABFOLGEN.laden(json).then(function(){root.AT3HANDLUNG_N10D4.haken(DW());LD=r[0];return true})});
 LADEN.then(null,function(e){LADEN=null;if(root.console)console.warn('PM5:',e)});return LADEN}
function fertig(z){return !!LD&&!!z&&!!z.wg&&!!z.wg.ans}

// ── Die Leute eines Orts wie in der Stadtansicht (stadtleute.js anfrage 'ort' und 'person'; tests/at3-pm5.cjs vergleicht beide). statt = {Platz: Nummer}: so, als säße dort noch der Vorgänger ──
function ortVon(z,k){return k===(k|0)&&k>=0&&k<z.wg.ans.kopf[0]?LE().ortVon(z.wg.seed>>>0,z.wg.gen,z.wg.ans,k,LD):null}
function leute(z,O,statt){var L=LE(),M=z.leu||null,X=DW(),MR=z.mr?mod('AT3MARKTREISE','marktreise.js'):null,N=z.dwi&&!/[?&]n10b2b2=0/.test(Q);
 function wer(nr){return nr<O.n?L.person(O,nr,M):L.neuling(O,nr,N?X.ersatzPlatz(z,O.k,nr):null,M)}
 function an(p){if(p&&z.dwi)X.an(z,p.k,p);if(p&&MR)MR.an(z,p);return p}
 function platz(p){var r=N&&p&&X.inhaber(z,O.k,p.nr),nr=statt&&p&&statt[p.nr]!=null?statt[p.nr]:r?r[0]:null,q=nr==null||nr===p.nr?null:wer(nr);if(!q)return p;q.rolle=p.rolle;q.geb=p.geb;q.t=p.t;q.stand=p.stand;return q}
 return{sitz:function(p){return an(platz(p))},person:function(nr){var s=N?X.platz(z,O.k,nr):nr;return s==null||s>=O.n?an(wer(nr)):an(platz(L.person(O,s,M)))}}}
// v wie in der Stadtansicht: Chef, Leiter, alle Angeworbenen und die Genannten. Die Kasse ist hier voll: bezahlt ist schon
function sicht(z,k,nrs,statt){var O=ortVon(z,k);if(!O)return null;var P=leute(z,O,statt),U=LE().ueberblick(O,z.leu||null,true),S=DW().fuerOrt(z,k),da={},E=[],nr;U.chef=P.sitz(U.chef);U.geb.forEach(function(g){g.kopfP=P.sitz(g.kopfP)});
 for(nr in statt||{})delete S.tot[statt[nr]];S.gold=REICH;U.dwi=S;Object.keys(S.pat).slice(0,60).map(Number).concat(nrs||[]).forEach(function(n){if(n!==(n|0)||n<0||da[n])return;da[n]=1;var p=P.person(n);if(p)E.push(p)});
 return{k:k,ortName:O.name,ORT:U,GEB:{},extra:E,gold:REICH,name:LE().name,gebName:function(i){return U.geb[i].id},unterName:function(x){return x}}}
function welt(z,k,nrs,statt){var v=sicht(z,k,nrs,statt);return v&&DW().welt(v)}
function finde(W,nr){return W&&W.personen.filter(function(p){return p.nr===nr})[0]||null}
function tot(z,k,nr){return DW().istTot(z,k,nr)}
// Wer heute auf dem Platz sitzt, der nr gehört hat. Lebt nr, ist er es selbst
function jetzt(z,k,nr){var N=z.dwi&&z.dwi.o[String(k)]&&z.dwi.o[String(k)].nf||{},s;if(!tot(z,k,nr))return nr;for(s in N)if(N[s][2]===nr)return N[s][0];return N[nr]?N[nr][0]:-1}
function erwachsen(p){var a=p&&(p.alter!=null?p.alter:p.p&&p.p.alter);return a>=D().alter}
function besitz(z,k){return !!(z.heb&&z.heb.betr||[]).some(function(b){return(b.k|0)===(k|0)})}
function unser(W,nr){return root.AT3HANDLUNG_N10D.angeworben(W,pid(nr))}
function kurz(n){return String(n||'').split(',')[0].slice(0,40)}

// ── Eine Handlung aus dem Menü: derselbe Grund, derselbe Preis, dieselben Folgen ──
var GRUND={schutz:'own',eigen:'own',kommt:'off',tot:'dead','kein Ansprechpartner':'nobody','unbekanntes Ziel':'nobody',unbestechlich:'honest',unbekannt:'nosecret',sauber:'clean',schon:'done',abgeneigt:'distrust',qualmt:'smoke',leer:'empty',zujung:'child',bewacht:'guarded',wachsam:'alert',ausgeloest:'again'};
function grund(W,auf){var g=root.AT3HANDLUNG.grund(H(),DW()._ui.K,W,DW().CTX,auf);return g?GRUND[g]||'off':''}
function kosten(W,auf){return root.AT3HANDLUNG.preis(H(),DW()._ui.K,W,DW().CTX,auf)}
function handeln(W,k,auf){auf.id='pm';var R=root.AT3HANDLUNG.ausfuehren(H(),DW()._ui.N||{},DW()._ui.K,W,DW().CTX,auf);return R.ok?{R:R,w:DW().befehlAus(W,R.welt,auf,k,0,'')}:null}
function dwi(w){return{kern:'welt',art:'dwi',d:w}}
// Eine neue Handlung (falsche Flagge, Nachfolge): nur vorhandene Felder
function leer(k,h,a,art,id){return{k:k|0,h:h,a:a,q:'',ziel:{art:art,id:id},preis:0,per:[],gef:[],ein:[],ger:[],bez:[],kon:[],pat:[]}}

// ── Gemeinsames Gerüst: x = {system, dauer(c), frage(z,c) → Grund, preis(z,c), bau(z,c,s) → Aufträge oder null (geht jetzt nicht)} ──
var GLIEDER={};
// Wer erst in tag einschreibt, nimmt eine Nummer aus dem Bereich seines Kettenplatzes (kette.js auftrag), sonst fände die Antwort nicht heim
function nummer(z,id){var k=z.pm&&z.pm.k&&z.pm.k[id],e=k&&k.g&&k.g[k.g.length-1];return e?(e.i+1)*100+(e.e?50:0)+40:null}
function glied(id,x){var G={id:id,system:x.system||'dwi',maenner:0,ersatz:x.ersatz||null,
 geht:function(z,c){if(AUS)return nein('off');if(!fertig(z)){bereit();return nein('loading')}return c&&ortVon(z,c.k)?nein(x.frage(z,c)):nein('nobody')},
 preis:function(z,c){return fertig(z)?Math.max(0,Math.ceil(x.preis(z,c)||0)):0},
 tage:function(z,c){return dauer(c)},
 an:function(z,c,s){s.t=heute(z);s.o=0;delete s.f;delete s.w;if(AUS||!fertig(z)){s.w=1;bereit();return[]}var L=los(z,c,s);return s.f?null:L},
 antwort:function(z,c,s,a){var e=a&&a.antwort||a||{};if(s.o>0)s.o--;if(e.ok===0)s.f=1;else if(x.antwort)x.antwort(s,e,z,c)},
 tag:function(z,c,s){if(AUS)return'laeuft';if(s.w){if(!fertig(z)){bereit();return'laeuft'}delete s.w;s.t=heute(z);var N=nummer(z,c.ziel);los(z,c,s).forEach(function(a,i){if(N!=null)a.nr=N+i;if(!BU().auf(z,c.ziel,id,a))s.f=1})}
  if(s.f)return'gescheitert';if(x.wartet&&!s.da)return'wartet';return s.o>0||heute(z)-s.t<dauer(c)?'laeuft':'fertig'},
 zeile:function(z,c,s){var st=s.f?'schief':s.t!=null&&!s.w&&!(s.o>0)&&(x.wartet?s.da:heute(z)-s.t>=dauer(c))?'fertig':'laeuft';return{satz:['pm.wort.'+id+'.'+st,{wer:s.wer||'',ort:s.ort||'',zu:s.zu||''}],spieler:x.wartet&&!s.da&&!s.f?{k:c.k,wohin:x.wartet}:null}},
 ab:function(){}};
 function dauer(c){return Math.max(1,c&&c.warten|0||(x.dauer!=null?x.dauer:D().tage[id])|0)}
 function los(z,c,s){var O=ortVon(z,c.k),L=null;s.ort=O?kurz(O.name):'';if(O)L=x.bau(z,c,s);if(!L){s.f=1;return[]}s.o=L.length;return L}
 GLIEDER[id]=G;return G}

// ── E21 bis E23: Lügenbücher ──
function buch(z,c,t){var b={t:t,c:mix(c.k*31+(heute(z)>>3))%4,s:c.s>=1&&c.s<=3?c.s|0:D().buch.stufe,on:''},k=c.k;if(t!=='stadt')b.g=c.g;else if(c.zk!=null){b.zk=c.zk;b.zn=''}
 else{b.zk=k;b.zn='';k=naechste(z,k)}      // E23 als Ersatzweg: c.k ist das Opfer, das Buch liegt in der nächsten Stadt aus, die er kennt
 var O=k==null?null:ortVon(z,k),V=t==='stadt'?ortVon(z,b.zk):null;if(!O||t==='stadt'&&!V)return null;b.on=String(O.name).slice(0,60);if(V)b.zn=String(V.name).slice(0,60);return{k:k,b:b}}
function naechste(z,k){var L=mod('AT3PMLAGE','komitee/intrigen/lage.js'),A=z.wg.ans.orte,x=function(q){return(A[q]&0xffffff)%600},y=function(q){return Math.floor((A[q]&0xffffff)/600)},b=null,bd=1e9;if(!L||L.AUS)return null;
 L.ziele(z,heute(z)).forEach(function(e){if(e.k===k)return;var dx=Math.abs(x(e.k)-x(k)),d;dx=Math.min(dx,600-dx);d=dx*dx+Math.pow(y(e.k)-y(k),2);if(d<bd||d===bd&&e.k<b){bd=d;b=e.k}});return b}
function buchGlied(id,t){glied(id,{system:'buch',dauer:D().buch.warten,preis:function(z,c){return BUE().preis(c.s>=1&&c.s<=3?c.s|0:D().buch.stufe)},
 frage:function(z,c){if(BUE().AUS)return'off';if(t!=='stadt'&&BUE().GRUPPEN.indexOf(c.g)<0)return'ware';var B=buch(z,c,t);if(!B||t==='stadt'&&B.k===B.b.zk)return'nowhere';if(t==='hetze'&&besitz(z,c.k)||t==='stadt'&&besitz(z,B.b.zk))return'own';
  var g=BUE().sperre(z.dwi&&z.dwi.bu,B.k,B.b,heute(z));return g==='voll'?'scribes':g?'read':''},
 bau:function(z,c,s){var B=buch(z,c,t),w;if(!B||this.frage(z,c))return null;s.ort=kurz(B.b.zn||B.b.on);s.zu=kurz(B.b.on);w=leer(B.k,'buch','buch-'+t,'ort','o'+B.k);w.bu=B.b;return[dwi(w)]}})}

// ── E24: Kampf kaufen. Der Auftrag wartet, bis der Spieler den Kämpfer losschickt ──
function arena(z,c){var KF=mod('AT3KAMPFKAUF','kampfkauf.js'),ST=mod('AT3ARENASTUFE','arenastufe.js'),AP=mod('AT3ARENAPARK','arenapark.js'),SC=mod('AT3SCHULE','schulen.js'),w={seed:z.wg.seed>>>0,A:z.wg.ans};if(!KF||KF.AUS||!ST||!AP||!SC||SC.AUS)return null;
 return{KF:KF,stufe:AP.hat(w,c.k)?ST.von(w,c.k):0,schulen:SC.zahl(w,c.k),s:c.schule|0,a:c.a|0||D().kampf.a,n:Math.max(1,Math.min(6,c.n|0||D().kampf.n)),d:c.d?1:0}}
function kaufPreis(A){return A.KF.preis(A.a,A.stufe,A.n,A.d)}

// ── E28: Gebäude in der Stadt. Die Wirkung im Markt trägt die Gildenmenge (hebel-n16b.js gmenge): derselbe Anteil derselben Ware, dieselben Tage, je Kennung genau einmal ──
function haus(z,c,W){var U=c._U,b=c.betrieb,typ=typeof b==='string'?b:b&&b.typ||null,L;if(b&&typeof b==='object'&&(b.posten||b.hof))return{posten:1};
 L=W.gebaeude.map(function(o){return{o:o,i:+o.id.slice(1)}}).filter(function(e){return typeof b==='number'?e.i===b:typ?e.o.typ===typ:!!c.w&&e.o.ware===c.w});
 L.forEach(function(e){e.still=W.stillstand.some(function(s){return s.ziel==='gebaeude:'+e.o.id})?1:0;e.n=U?U.geb[e.i].plaetze:0});L.sort(function(x,y){return x.still-y.still||y.n-x.n||x.i-y.i});return L.length?L[0].o:null}
function sabotage(z,c){var v=sicht(z,c.k,[]),W=v&&DW().welt(v),o=W&&haus(z,{betrieb:c.betrieb,w:c.w,_U:v.ORT},W);return{W:W,o:o,auf:o&&!o.posten?{handlung:'sabotage',ziel:{art:'gebaeude',id:o.id}}:null}}

// ── Überfall durch Angeheuerte am Außenposten, ohne Hehlergold. Der Vorrat fehlt dem Markt über den Merkzettel des Raubzugs (raubzug.js mkt, raubmarkt.js) ──
function posten(z,c){var b=c.betrieb,p=b&&b.posten,AZ=root.AT3ANGRIFFZIEL,B=root.AT3BETRIEBE,X=DW(),S,Z,W,o,F,id;if(!p||!p.id||!ortVon(z,c.k))return null;p={id:p.id,nr:p.nr|0,zelle:p.zelle|0,arb:p.arb|0,hof:!!p.hof,x:b.x|0,y:b.y|0};S=X.fuerOrt(z,c.k);S.gold=REICH;id=B.schluessel(c.k,B.idVon(p));
 Z=AZ.posten(AZ._ui.C,z.wg.seed>>>0,p,c.k,String(b.name||p.id),{tag:S.tag,raub:B.letzterRaub(z.fu&&z.fu.bz,S.log,id,z.gla&&z.gla.rz&&z.gla.rz.raub)});W=X.welt(AZ.v(Z,S,{gold:REICH}));o=W.aussenposten[0];
 F=root.AT3BEUTEZUG?root.AT3BEUTEZUG.fehlt(z.fu&&z.fu.bz,id,S.tag,root.AT3SABFOLGEN._D().vorratTage):{};o.vorrat=(o.vorrat||[]).map(function(l){return{ware:l.ware,menge:Math.max(0,l.menge-(F[l.ware]|0))}}).filter(function(l){return l.menge>0});
 return{W:W,o:o,name:Z.name,auf:{handlung:'ueberfall',ziel:Z.ziel}}}
function merkzettel(z,c,q,L){var RZ=mod('AT3RAUBZUG','raubzug.js'),a=z.gla,W;if(!RZ||!a||!L.length)return false;W=a.rz||(a.rz=RZ.neu());if(W.mkt.some(function(e){return e.q===q}))return true;if(W.mkt.length>=8)return false;
 W.mkt.push({q:q,ort:c.k,l:L});if(!W.k&&W.qs.indexOf(q)<0)W.qs.push(q);W.n++;a.zaehler=(a.zaehler|0)+1;return true}

// ── Falsche Flagge: wer wem traut, steht in Deal with it ──
// Vertrauen zwischen zwei Leuten in k, in beide Richtungen (wie die Gerüchte in handlungen.js laufen). Ist b schon tot, gilt der Stand, als er noch auf seinem Platz saß
function vertrauen(z,k,a,b){var st=null,N,s;if(tot(z,k,b)){st={};N=z.dwi.o[String(k)].nf||{};for(s in N)if(N[s][2]===b)st[s]=b}
 var W=welt(z,k,[a,b],st),v=0;W.beziehungen.forEach(function(e){if(e.art==='freundschaft'&&(e.von===pid(a)&&e.zu===pid(b)||e.von===pid(b)&&e.zu===pid(a)))v=Math.max(v,e.wert|0)});return v}
function freunde(z,k,nr){if(!fertig(z))return[];var W=welt(z,k,[nr]),R=[];if(!W)return R;W.beziehungen.forEach(function(e){if(e.art!=='freundschaft'||(e.wert|0)<D().flagge.freund)return;var o=e.von===pid(nr)?e.zu:e.zu===pid(nr)?e.von:null,p=o&&W.personen.filter(function(q){return q.id===o})[0];if(p&&erwachsen(p)&&!unser(W,p.nr))R.push(p.nr)});return R.sort(function(a,b){return a-b})}
function maechtig(z,c){var W=welt(z,c.k,[c.person,c.suende]),p=finde(W,c.person);return{W:W,p:p,g:!p?tot(z,c.k,c.person)?'dead':'nobody':!erwachsen(p)?'child':''}}
function suendenbock(z,c,M){if(c.zk!=null)return c.zk===c.k||!ortVon(z,c.zk)?'nobody':besitz(z,c.zk)?'own':'';var p=finde(M.W,c.suende);return !p||c.suende===c.person?tot(z,c.k,c.suende)?'dead':'nobody':!erwachsen(p)?'child':unser(M.W,c.suende)?'own':''}
function trauern(z,k,nr){var O=z.dwi&&z.dwi.o[String(k)];return !!O&&(O.tot&&O.tot[nr]!=null||O.weg&&!!O.weg[nr])}
// Auf fremde Rechnung: der Tote (oder Entführte) und wer in derselben Nacht dort mit ihm starb
function vermerke(z,k,nr,w){var O=z.dwi&&z.dwi.o[String(k)],T=O&&O.tot||{};if(nr==null||!trauern(z,k,nr))return;[nr].concat(T[nr]!=null?Object.keys(T).map(Number).filter(function(x){return x!==nr&&T[x]===T[nr]}):[]).slice(0,40).forEach(function(x){if(!(O.bez&&O.bez[x+'>'+x]===FREMD))w.bez.push([x,x,FREMD])})}

// ── Die Glieder ──
function menue(id,h,x){x=x||{};function M(z,c){var nr=x.jetzt?jetzt(z,c.k,c.person):c.person,W=welt(z,c.k,[nr]),p=finde(W,nr);if(p&&x.vor)x.vor(W,p,c);return{W:W,p:p,auf:{handlung:h,ziel:{art:'person',id:pid(nr)},art:x.art},g:!p?tot(z,c.k,nr)?'dead':'nobody':!erwachsen(p)?'child':x.opfer&&unser(W,nr)?'own':''}}
 glied(id,{preis:function(z,c){var m=M(z,c);return m.p?kosten(m.W,m.auf):0},frage:function(z,c){if(x.opfer&&besitz(z,c.k))return'own';var m=M(z,c);return m.g||grund(m.W,m.auf)},
  bau:function(z,c,s){var m=M(z,c),r=m.g||x.opfer&&besitz(z,c.k)?null:handeln(m.W,c.k,m.auf);if(!r)return null;s.wer=kurz(m.p.name);if(x.nach)x.nach(r.w);return[dwi(r.w)]}})}
function zahlen(id){return function(){return D().preis[id]}}
function anlegen(){
 buchGlied('E21','lob');buchGlied('E22','hetze');buchGlied('E23','stadt');
 glied('E24',{system:'kampfkauf',dauer:1,wartet:'arena',preis:function(z,c){var A=arena(z,c);return A?kaufPreis(A):0},antwort:function(s,e){if(e.ok)s.da=1},
  frage:function(z,c){var A=arena(z,c);return !A?'off':!A.stufe?'noarena':A.s<0||A.s>=A.schulen?'noschool':A.KF.angebote(A.stufe,0).indexOf(A.a)<0||!kaufPreis(A)?'nodeal':''},
  bau:function(z,c){var A=arena(z,c);return this.frage(z,c)?null:[{kern:'welt',art:'kampfkauf',d:{a:A.a,p:kaufPreis(A),d:A.d,k:c.k,s:A.s,gk:c.k}}]}});
 menue('E25','bestechen',{jetzt:1});menue('E26','anwerben',{jetzt:1});
 menue('E27','erpressen',{opfer:1,vor:function(W,p,c){if(c.weiss)W.beziehungen.push({von:'spieler',zu:p.id,art:'geheimnis',wert:60,bis:0})}});
 glied('E28',{ersatz:'E23',preis:function(z,c){var S=sabotage(z,c);return S.auf?kosten(S.W,S.auf):0},frage:function(z,c){if(besitz(z,c.k))return'own';var S=sabotage(z,c);return !S.o?'nobuilding':S.o.posten?'outpost':grund(S.W,S.auf)},
  bau:function(z,c,s){var S=sabotage(z,c),r=S.auf&&!besitz(z,c.k)?handeln(S.W,c.k,S.auf):null,L;if(!r)return null;s.wer=S.o.name.replace(/-/g,' ');L=[dwi(r.w)];
   r.R.folgen.forEach(function(f){if(f.art==='markt'&&f.ware&&f.anteil<0)L.push({kern:'markt',art:'gmenge',d:{k:c.k,w:f.ware,anteil:-f.anteil/100,t:Math.max(1,(f.bis|0)-S.W.tag)}})});return L}});
 glied('ueberfall',{preis:function(z,c){var P=posten(z,c);return P?kosten(P.W,P.auf):0},frage:function(z,c){var P=posten(z,c);return !P?'nobuilding':besitz(z,c.k)?'own':!root.AT3RAUBZUG&&!mod('AT3RAUBZUG','raubzug.js')||!z.gla||z.gla.rz&&z.gla.rz.mkt.length>=8?'off':grund(P.W,P.auf)},
  bau:function(z,c,s){var P=posten(z,c),r=P&&!besitz(z,c.k)?handeln(P.W,c.k,P.auf):null,L;if(!r)return null;L=P.o.vorrat.map(function(l){return[l.ware,l.menge]});s.l=L;s.wer=kurz(P.name);return[dwi(r.w)]},
  antwort:function(s,e,z,c){if(e.ok&&s.l){merkzettel(z,c,('pmu'+c.ziel+'/'+c.k+'/'+s.t).slice(0,40),s.l);delete s.l}}});
 // Er kommt heil zurück, und niemand hat gezahlt: Es fehlen nur das Lösegeld und die ärmere Familie, alles andere ist der Weg „Ransom“ aus dem Menü
 (function(){function M(z,c){var nr=c.opfer!=null?c.opfer:c.person,W=welt(z,c.k,[nr]),p=finde(W,nr);if(p)p.vermoegen=Math.max(p.vermoegen|0,100000);return{W:W,p:p,auf:{handlung:'entfuehren',art:'loesegeld',ziel:{art:'person',id:pid(nr)}},g:besitz(z,c.k)?'own':!p?tot(z,c.k,nr)?'dead':'nobody':!erwachsen(p)?'child':unser(W,nr)?'own':''}}
  glied('E33',{preis:function(z,c){var m=M(z,c);return m.p?kosten(m.W,m.auf):0},frage:function(z,c){var m=M(z,c);return m.g||grund(m.W,m.auf)},
   bau:function(z,c,s){var m=M(z,c),r=m.g?null:handeln(m.W,c.k,m.auf);if(!r)return null;s.wer=kurz(m.p.name);r.w.ein=r.w.ein.filter(function(e){return e[0]!=='wohlstand'});return[dwi(r.w)]}})})();
 glied('E30',{preis:zahlen('E30'),frage:function(z,c){var M=maechtig(z,c);return besitz(z,c.k)?'own':M.g||(c.freund==null||c.freund===c.person||vertrauen(z,c.k,c.person,c.freund)<D().flagge.freund?'nofriend':'')},
  bau:function(z,c,s){var M=maechtig(z,c),F=D().flagge,w;if(M.g||this.frage(z,c)||!tot(z,c.k,c.freund)||!M.W.personen.some(function(p){return unser(M.W,p.nr)}))return null;      // nur nach E7, und nur, wenn es ihm jemand gesagt hat: Er rät nie
   s.wer=kurz(M.p.name);w=leer(c.k,'geruecht','pm-box','person',pid(c.person));M.W.beziehungen.forEach(function(e){if(e.art!=='freundschaft'||!((e.wert|0)>0)||e.von!==M.p.id&&e.zu!==M.p.id)return;w.bez.push([+e.von.slice(1),+e.zu.slice(1),Math.max(0,(e.wert|0)+F.trauen)])});w.bez=w.bez.slice(0,200);return[dwi(w)]}});
 glied('E31',{preis:zahlen('E31'),frage:function(z,c){if(besitz(z,c.k))return'own';if(c.zk!=null&&c.person==null)return suendenbock(z,c,null);var M=maechtig(z,c);return M.g||suendenbock(z,c,M)},
  bau:function(z,c,s){if(this.frage(z,c))return null;var F=D().flagge,M=c.person!=null?maechtig(z,c):null,t=heute(z),w=leer(c.k,'geruecht','pm-name',M?'person':'ort',M?pid(c.person):'o'+c.k),L=[],p;s.wer=M?kurz(M.p.name):s.ort;
   if(c.zk!=null){s.zu=kurz(ortVon(z,c.zk).name);[[w,1],[leer(c.zk,'geruecht','pm-name','ort','o'+c.zk),0]].forEach(function(e){e[0].ein.push(['handel',F.stadt.handel,t+F.stadt.tage],['stimmung',F.stadt.stimmung,t+F.stadt.tage]);L.push(e[0])})}
   else{p=finde(M.W,c.suende);s.zu=kurz(p.name);w.bez.push([c.person,c.suende,F.hass],[c.suende,c.person,F.hass]);w.per.push([p.nr,Math.max(0,Math.min(100,(p.ruf|0)+F.ruf)),p.haltung|0]);L.push(w)}
   vermerke(z,c.k,c.freund!=null?c.freund:c.opfer,w);return L.map(dwi)}});
 glied('E32',{preis:zahlen('E32'),frage:function(z,c){return maechtig(z,c).g},
  bau:function(z,c,s){var M=maechtig(z,c),F=D().flagge,O=z.dwi&&z.dwi.o[String(c.k)],w;if(M.g||c.suende!=null&&!(O&&O.bez[c.person+'>'+c.suende]<=F.hass))return null;s.wer=kurz(M.p.name);w=leer(c.k,'geruecht','pm-flowers','person',pid(c.person));
   w.gef.push([c.person,F.dank,heute(z)+F.dankTage]);w.per.push([c.person,M.p.ruf|0,Math.max(-100,Math.min(100,(M.p.haltung|0)+F.haltung))]);vermerke(z,c.k,c.freund!=null?c.freund:c.opfer,w);vermerke(z,c.k,c.suende,w);
   var da={};w.bez=w.bez.filter(function(e){return da[e[0]]?false:da[e[0]]=1});return[dwi(w)]}});
 // Unser Mann: c.mann oder der erste Angeworbene. Der eben Eingestellte geht wieder, der alte Platz unseres Mannes bekommt einen Neuen (dealwithit.js nachruecken)
 (function(){function mann(z,c,W){var L=c.mann!=null?[c.mann]:W.personen.filter(function(p){return unser(W,p.nr)}).map(function(p){return p.nr}).sort(function(a,b){return a-b});return L.filter(function(nr){var p=finde(W,nr);return p&&erwachsen(p)&&nr!==c.person})[0]}
  glied('E34',{ersatz:'E25',preis:zahlen('E34'),frage:function(z,c){var W=welt(z,c.k,[c.person,c.mann]);return c.person==null||!finde(W,c.person)&&!tot(z,c.k,c.person)?'nobody':mann(z,c,W)==null?'noman':''},
   bau:function(z,c,s){var W=welt(z,c.k,[c.mann]),nr=mann(z,c,W),h=jetzt(z,c.k,c.person),w;if(nr==null||!unser(W,nr)||c.person==null||!tot(z,c.k,c.person)||h<0)return null;s.wer=kurz(finde(W,nr).name);if(h===nr)return[];w=leer(c.k,'geruecht','pm-chair','person',pid(nr));w.nf=[[h,nr]];return[dwi(w)]}})})()}

// ── Kampfkauf an der richtigen Schule ──
function huelle(){var B=BU();if(!B||B._pm5)return;var alt=B.loese;B._pm5=1;B.loese=function(z,q,w){var e=eintrag(z,q);if(e&&e.d&&e.d.gk!=null&&w&&(w.gk==null?w.k:w.gk)!==e.d.gk)return false;return alt(z,q,w)}}
function eintrag(z,q){var Z=z&&z.pm&&z.pm.z,r=null;for(var id in Z||{})(Z[id].buch||[]).forEach(function(e){if(e.q===q)r=e});return r}
// w = der geplante Befehl fremdKampf {k, s, gk, ids, hr, spieltag}: passt ein gekaufter Kampf dazu, gibt es das fertige Feld kf, sonst null
function kauf(z,w){var KF=mod('AT3KAMPFKAUF','kampfkauf.js'),ST=mod('AT3ARENASTUFE','arenastufe.js'),Z=z&&z.pm&&z.pm.z,r=null;if(AUS||!KF||KF.AUS||!ST||!z.wg||!w||!w.ids)return null;var n=w.ids.length,g=ST.von({seed:z.wg.seed>>>0,A:z.wg.ans},w.k),d=w.spieltag!=null?1:0;
 for(var id in Z||{})(Z[id].buch||[]).forEach(function(e){var x=e.d,kf;if(r||e.art!=='kampfkauf'||e.st!==1||!x||x.k!==w.k||x.s!==w.s||x.gk!==(w.gk==null?w.k:w.gk)||x.d!==d)return;kf={a:x.a,p:KF.preis(x.a,g,n,d),d:d};if(kf.p<=x.p&&KF.gueltig(kf,g,n,w.hr||0)){kf.vor=e.q;r=kf}});return r}
// Ein großer Gefallen in k (E32): damit kosten E12 bis E15 über Cassian die Hälfte (PM14). {nr, bis} oder null
function grosserGefallen(z,k){var G=z&&z.dwi&&z.dwi.o[String(k)],t=heute(z),r=null;G=G&&G.gef||{};for(var nr in G)if(G[nr][0]>=D().flagge.gross&&G[nr][1]>t&&!tot(z,k,+nr)&&(!r||G[nr][1]>r.bis))r={nr:+nr,bis:G[nr][1]};return r}

if(!AUS){anlegen();huelle();if(root.AT3PMKETTE&&root.AT3PMKETTE.glied)Object.keys(GLIEDER).forEach(function(id){root.AT3PMKETTE.glied(GLIEDER[id])})}
var API={AUS:AUS,GLIEDER:GLIEDER,FREMD:FREMD,bereit:bereit,fertig:fertig,sicht:sicht,welt:welt,freunde:freunde,vertrauen:vertrauen,kauf:kauf,grosserGefallen:grosserGefallen};
if(NODE)module.exports=API;root.AT3PMWORT=API;
})(typeof self!=='undefined'?self:globalThis);
