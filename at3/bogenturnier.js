// WAS DIE DATEI TUT: Bogenturniere, Weltkern-Teil (AT3 Schritt BS5, BOGENTURNIER_FAHRPLAN.md): Schild, anmelden, hinreisen, Vorrunde bis Finale, Federn, Preis, Apfelbude mit Träger, Rekorde, Ehrentafel, Heimreise. Oberfläche: BS8.
// Geschossen wird nur mit bogenkern.js (BS2), Ort und Fremde kommen aus bogenfeld.js (BS3), die Reise ist ein Zug von fremdarena.js mit bs=1 (einer der drei Arenazüge). arenaturnier.js weiß davon nichts, beide laufen nebeneinander.
// Befehle (jeder wirkt genau einmal, n = Zähler t.n aus der Meldung, nach jedem Befehl mit Wirkung eins höher):
//  bsMeld   {q, tag, k, ids (1–2), feld:{pid:'gross'|'offen'}, wahlweise tor, arena} – wer in feld fehlt, hält still (Träger). gross nur mit der Feder der Stufe
//  bsSehen  {q, an} – an=1 zusehen, an=0 nur das Ergebnis: alle übrigen Wettbewerbe auf einmal. Beide Wege geben dasselbe
//  bsWeiter {q, n} – der nächste Wettbewerb (erst offenes, dann großes Feld, reihum)
//  bsLeiter {q, pid, traeger:'stroh'|'vito'|'m:12', topf:0|1, wahlweise stopp:1–10} – Bude, je Schütze einmal; mit stopp schießt er ohne Fragen bis zu diesem Stein und nimmt das Gold
//  bsSchuss {q, n} – ein Schuss auf den nächsten Stein · bsNimm {q, n} – Gold nehmen, Ende der Leiter (vor dem ersten Schuss: zurücktreten, die Leiter bleibt frei) · bsHeim {q} – heim, was offen ist, ist aufgegeben
// Jeder Schuss folgt aus t.s (Seed der Welt, Tag, Ort, Stufe), Feld, Wettbewerb, Schütze und Nummer. Darum stehen im Spielstand nur Ranglisten, die Pfeile rechnet daten() für das Bild nach; neu laden ändert nichts.
// Federn: federn[pid] = [Stadt, Provinz]. Beim Beginn im großen Feld wird sie abgegeben, ein Sieg bringt die nächste. Preis je Stufe: 1, 1/3, 1/10, 1/10. Schulruhm für Siege.
// Leiter: Stroh getroffen zählt wie daneben (BS1), der erste Fehlschuss ist frei. Träger verletzt: halbes Gold, tot: keins, die Bude ist zu. Gold je Stein × TEIL, ohne Topf doppelt (nur mit eigenem Mann).
//  Verletzte und Tote gehen über fremdarena.js buchen (Zug mit bs: Halle, Totenbuch, Bett, aber kein Kampf, kein Sieg, kein Ruf). Wunden wie 1.0 (apfelschuss.html commitArrow: Kopf −50, Körper −38), Bettruhe BETT.
// Spielstand z.bs (freiwillig, erst wenn ein eigener Schütze da ist): {v, n Zähler, d Tag der letzten Planung, aus letzter Tag mit Anmeldung, plan {tag, stufe, k}, t, federn, rek, club, orig, ehre, letzt, meld, vito, q}.
//  t = {q, s, tag, k, ort, stufe, spez, macke, weg, st 0 Reise | 1 Wettbewerbe | 2 nur noch Bude, an, n, E Eigene [{pid, nm, f Feld, S wie an BS2 (Stand bei der Abreise), g Gold, p Platz}], G Fremde je Feld,
//   i nächster Wettbewerb je Feld, R [{f, art, platz}], P Endstand je Feld, gold, l offene Leiter {pid, tr, topf, n Schüsse, s Steine, f Fehlschüsse, g Gold}, L fertige Leitern je pid, zu, bis, tote, verl}
//  rek[pid] = {s, tag, k, tr, topf, w Bogen, n Äpfel, tot verbrauchte Träger, st:[s, tag, k] mit Stroh} · club = die zehn weitesten mit atmendem Träger, einer je Leiter · orig[id] = [Siege, Niederlagen] gegen das Haus ·
//  vito = so oft getroffen. Rekorde und Federn Verstorbener fallen weg, club und ehre bleiben. Unlesbares fällt einzeln weg; ohne lesbares t gehen die Männer heim.
// Kerne: nur Weltkern, ohne Zufall und Uhr. Kosten: alle 20 Ticks ein Blick, einmal je Spieltag der Kalender; nichts wächst mit der Welt (Regel 14). Notausschalter ?bs=0, ?bs5=0 (auch ?ap=0): wer unterwegs ist, kommt heim,
//  Federn und Rekorde bleiben. Vorschläge (Regel 11): PREIS, RUHM, TEIL, BETT, TITEL, MAX_REK.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](bs5?|ap)=0(?![0-9])/.test(root.location.search||''));
var V=1, TAG=12000, STUNDE=500, WX=614400, M31=2147483647, MAX_Q=32, MAX_CLUB=10, MAX_EHRE=12, MAX_REK=24;
var PLAETZE={gross:8,offen:12}, VORRUNDE=40, PREIS=[0,300,900,3000], ANTEIL=[1,1/3,.1,.1], RUHM=[0,3,8,20], TEIL={stroh:.5,vito:.75,m:1}, BETT={kopf:3,koerper:2};
var TITEL=['the Quiver','the Long Eye','the Bodkin','the Twang','the Fletcher','the Nock','the Bullseye','the Feather'];      // höchstens 13 Zeichen wie in arenaturnier.js
var MOD={};
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return MOD[g]||(MOD[g]=require('./'+f));
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}}return root[g]||null}
function BK(){return lade('AT3BOGEN','bogenkern.js')}
function BF(){return lade('AT3BOGENFELD','bogenfeld.js')}
function FA(){return lade('AT3FREMDARENA','fremdarena.js')}
function OR(){return lade('AT3ORTE','orte.js')}
function WG(){return lade('AT3WG','weltgen.js')}
function BAU(){return lade('AT3BAU','bau.js')}
function GLA(){return lade('AT3GLAD','gladiatoren.js')}
function KH(){return lade('AT3KH','krankenhaus.js')}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function tagVon(z){return Math.floor(z.tick/TAG)}
function welt(z){return z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
function neu(){return{v:V,n:1,d:-1,aus:-1,plan:null,t:null,federn:{},rek:{},club:[],orig:{},ehre:[],letzt:null,meld:null,vito:0,q:[]}}
function melde(z,ok,grund,q){var M=z.bs||(z.bs=neu());M.meld={tick:z.tick,ok:ok,grund:grund||'',q:q||''};M.n++}
function zugVon(z,q){var F=z.gla&&z.gla.fa;return F&&F.zug.filter(function(x){return x.bs&&x.q===q})[0]||null}

// ── Wer schießen kann: Klasse Fernkämpfer mit Bogen oder Armbrust (wie training.js bogen) ──
function schuetze(p){var g=p&&p.g,w=g&&!g.dead&&g.role==='Fernkämpfer'&&g.enemyGear&&g.enemyGear.weapon;return !!w&&(w.def==='bow'||w.def==='crossbow')}
function feder(M,pid){var f=M&&M.federn[pid];return f?f[1]?2:f[0]?1:0:0}
// Stufe des nächsten Treffens: höchste Feder unter den gesunden Schützen; 0 = kein Schütze im Haus
function stufeVon(z){var P=z.gla.per,r=0,id;for(id in P)if(schuetze(P[id])&&!P[id].ruht)r=Math.max(r,1+feder(z.bs,id));return r}

// ── Kalender: Heimat wie arenaturnier.js (parknächster Ort, erste Meile vom Tor des Ludus) ──
function heimat(z){var a=z.gla,p=FA()._parkKn(z,a);if(!p)return null;var h=GLA()&&GLA().ludTor&&GLA().ludTor(z)||[a.sx,a.sy],d=Math.abs(h[0]-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:FA().meile(Math.max(d,Math.abs(h[1]-p.y)))}}
function kalender(z,tag,stufe){var w=welt(z),h=w&&BF()&&BK()&&heimat(z);return h?BF().treffen(w,h,tag,stufe):null}
// einmal je Spieltag: Hängt das Schild, stehen Tag, Stufe und Ort fest, auch wenn inzwischen einer eine Feder gewinnt oder verliert
function plane(z){var M=z.bs,d=tagVon(z),p=M.plan,K,id,s;if(!welt(z))return;M.d=d;
 for(id in M.federn)if(!z.gla.per[id])delete M.federn[id];for(id in M.rek)if(!z.gla.per[id])delete M.rek[id];
 if(p&&p.tag>=d&&p.tag>M.aus&&(K=kalender(z,p.tag,p.stufe))&&K.k===p.k&&K.tag===p.tag)return;
 if(p){M.plan=null;M.n++}
 if(!(s=stufeVon(z)))return;K=kalender(z,Math.max(d,M.aus+1),s);if(K&&d>=K.ansage){M.plan={tag:K.tag,stufe:s,k:K.k};M.n++}}

// ── Ablauf eines Tages ──
function prog(t,f){return BK().ablauf(f==='gross'?t.stufe:1,t.spez)}
// Teilnehmer (Kennungen) des Wettbewerbs i im Feld f: am Anfang alle, danach die Besten des vorigen
function teil(t,f,i){if(i)return t.R.filter(function(r){return r.f===f})[i-1].platz.slice(0,prog(t,f)[i-1].weiter);
 var L=t.E.filter(function(e){return e.f===f}).map(function(e){return e.S.wer});return L.concat(t.G[f].slice(0,PLAETZE[f]-L.length).map(function(x){return x.wer}))}
function S(t,f,wer){return wer.charAt(0)==='m'?t.E.filter(function(e){return e.S&&e.S.wer===wer})[0].S:t.G[f].filter(function(x){return x.wer===wer})[0]}
function dabei(t,f){return t.E.some(function(e){return e.f===f})&&!t.P[f]}
// Steht dieser Mann noch im Turnier?
function aktiv(t,pid){var e=t.E.filter(function(x){return x.pid===pid})[0];return t.st===1&&!!e&&!!e.f&&!t.P[e.f]&&teil(t,e.f,t.i[e.f]).indexOf('m:'+pid)>=0}
function dran(t){if(t.st!==1)return null;var f=['offen','gross'].filter(function(x){return dabei(t,x)}).sort(function(a,b){return t.i[a]-t.i[b]})[0];return f?{f:f,i:t.i[f],art:prog(t,f)[t.i[f]].art}:null}
function rechne(t,f,i,art){return BK().runde(art,teil(t,f,i).map(function(w){return S(t,f,w)}),BK().saat(t.s,f,i,art))}
function zahle(z,t,e,n){if(!(n>0))return;if(!z.bau&&BAU())z.bau=BAU().neu();if(!z.bau)return;z.bau.gold=(z.bau.gold|0)+n;z.bau.zaehler=(z.bau.zaehler|0)+1;t.gold+=n;if(e)e.g+=n}
function preise(z,t,platz,summe,feld){platz.slice(0,4).forEach(function(w,i){var e=w.charAt(0)==='m'&&t.E.filter(function(x){return x.S&&x.S.wer===w})[0];if(e)zahle(z,t,e,Math.round(summe*ANTEIL[i]))})
 t.E.forEach(function(e){if(e.f===feld)e[summe===VORRUNDE?'v':'p']=platz.indexOf(e.S.wer)+1})}
function wettbewerb(z,M,t){var d=dran(t),r,A,x;if(!d)return false;
 do{r=rechne(t,d.f,d.i,d.art).platz;A=prog(t,d.f);
  // The Masked Bowman: Das Brot ist fertig. Er gibt nach der Vorrunde auf, der Fünfte rückt nach
  if(d.f==='offen'&&!d.i&&(x=r.indexOf('o:baecker'))>=0&&x<A[0].weiter&&BK().saat(t.s,'brot')%1000<1000*(S(t,d.f,'o:baecker').plus.brot||0)){r.splice(x,1);r.splice(A[0].weiter,0,'o:baecker')}
  t.R.push({f:d.f,art:d.art,platz:r});if(d.f==='offen'&&!d.i)preise(z,t,r,VORRUNDE,'offen');
  if(++t.i[d.f]>=A.length)feldEnde(z,M,t,d.f);
  // Kein Eigener mehr im Feld: Der Rest wird gleich zu Ende gerechnet, niemand muss warten
  else d={f:d.f,i:t.i[d.f],art:A[t.i[d.f]].art}}while(!t.P[d.f]&&!t.E.some(function(e){return aktiv(t,e.pid)&&e.f===d.f}));
 if(!dran(t)){t.st=2;t.bis=z.tick+TAG}return true}
function feldEnde(z,M,t,f){var R=t.R.filter(function(r){return r.f===f}),A=prog(t,f),P=R[R.length-1].platz.slice(),i,best,st=f==='gross'?t.stufe:1,e,au=z.gla.ar&&z.gla.ar.auf;
 for(i=R.length-2;i>=0;i--)P=P.concat(R[i].platz.slice(A[i].weiter));t.P[f]=P;preise(z,t,P,PREIS[st],f);
 best=Math.min.apply(null,t.E.filter(function(x){return x.f===f}).map(function(x){return x.p}));
 P.forEach(function(w,j){if(w.slice(0,2)==='o:'){var o=M.orig[w.slice(2)]||(M.orig[w.slice(2)]=[0,0]);o[j+1<best?0:1]++}});
 e=best===1&&t.E.filter(function(x){return x.f===f&&x.p===1})[0];if(!e)return;
 if(au&&typeof au.fame==='number'&&isFinite(au.fame))au.fame+=RUHM[st];
 if(st===3)e.titel=ehren(z,M,t,e);else{(M.federn[e.pid]||(M.federn[e.pid]=[0,0]))[st-1]=1;e.feder=st}}
// Titel an den Namen, einmal im Leben. Wer schon einen vom großen Turnier der Arena trägt, bekommt ihn nur auf der Tafel
function ehren(z,M,t,e){var E=M.ehre,l=E[E.length-1],nr=l?l.nr+1:0,alt=E.filter(function(x){return x.pid===e.pid})[0],p=z.gla.per[e.pid],ti=alt?alt.titel:TITEL[nr%TITEL.length];
 if(!alt&&p&&!(z.tr&&z.tr.ehre||[]).some(function(x){return x.pid===e.pid})){p.g=Object.assign({},p.g,{name:e.nm+' '+ti});p.gv=(p.gv|0)+1}
 E.push({nr:nr,pid:e.pid,nm:e.nm,titel:ti,tag:t.tag,k:t.k,ort:t.ort});if(E.length>MAX_EHRE)E.shift();return ti}
// Ankunft: Wer im großen Feld antritt, gibt seine Feder ab
function beginne(z,M,t,x){t.E=t.E.filter(function(e){return x.ids.indexOf(e.pid)>=0&&z.gla.per[e.pid]});if(!t.E.some(function(e){return e.f}))return false;
 t.E.forEach(function(e){if(e.f==='gross'&&M.federn[e.pid]){M.federn[e.pid][t.stufe-2]=0;if(!feder(M,e.pid))delete M.federn[e.pid]}});t.st=1;M.n++;return true}

// ── The Orchard: die Leiter ──
function traegerArt(tr){return tr.charAt(0)==='m'?'m':tr}
function steinGold(l,s){return Math.round(BK().GOLD[s-1]*TEIL[traegerArt(l.tr)]*(l.topf?1:2))}
function pfeil(t,l,nr,stein){var e=BK().schuss('orchard',S(t,'','m:'+l.pid),{stein:stein,topf:l.topf,traeger:l.tr,nr:nr,letzte:stein===10},BK().saat(t.s,'bude',l.pid,nr));e.nr=nr;e.stein=stein;
 e.folge=e.aus==='apfel'?'apfel':e.aus==='daneben'||l.tr==='stroh'?'daneben':e.tot?'tot':'verletzt';return e}
function schuss(z,M,t){var l=t.l,e=pfeil(t,l,++l.n,l.s+1);
 if(e.folge==='apfel'){l.s++;l.g+=steinGold(l,l.s);if(l.s===10)leiterEnde(z,M,t,'alles')}
 else if(e.folge==='daneben'){if(++l.f>1)leiterEnde(z,M,t,'daneben')}
 else{if(l.tr==='vito')M.vito=Math.min(M31,M.vito+1);else treffer(z,t,l,e);l.g=e.folge==='tot'?0:Math.floor(l.g/2);leiterEnde(z,M,t,e.folge)}}
function leiterEnde(z,M,t,aus){var l=t.l,x=t.E.filter(function(e){return e.pid===l.pid})[0],pid=l.pid,o={s:l.s,f:l.f,n:l.n,g:l.g,aus:aus,tr:l.tr,topf:l.topf},r,k;t.l=null;
 if(l.nm)o.nm=l.nm;zahle(z,t,x,l.g);t.L[pid]=o;
 if(!z.gla.per[pid]||!l.s&&aus!=='tot')return;r=M.rek[pid]||(M.rek[pid]={s:0,tag:0,k:0,tr:'',topf:1,w:'',n:0,tot:0});r.n+=l.s;if(aus==='tot')r.tot++;
 if(l.tr==='stroh'){if(!r.st||l.s>r.st[0]){r.st=[l.s,t.tag,t.k];if(l.s)o.neu=1}}
 else{if(l.s>r.s){r.s=l.s;r.tag=t.tag;r.k=t.k;r.tr=l.tr;r.topf=l.topf;r.w=x.S.waffe;o.neu=1}
  if(l.s){k={s:l.s,pid:pid,nm:x.nm,tag:t.tag,k:t.k,ort:t.ort,tr:l.tr,topf:l.topf,w:x.S.waffe};if(l.nm)k.trn=l.nm;if(aus==='tot')k.tot=1;M.club.push(k);M.club=M.club.map(function(c,i){return[c,i]}).sort(function(a,b){return b[0].s-a[0].s||a[1]-b[1]}).slice(0,MAX_CLUB).map(function(c){return c[0]})}}
 k=Object.keys(M.rek);if(k.length>MAX_REK){k.sort(function(a,b){return M.rek[a].s-M.rek[b].s||M.rek[a].n-M.rek[b].n||a-b});delete M.rek[k[0]===String(pid)?k[1]:k[0]]}}
// Körperstelle wie 1.0 armPart, legPart; Wundnamen aus der Übersetzung der Kämpfe (begriffe.json)
function stelle(e){var s=e.x<0?'r':'l',y=e.y;return e.aus==='kopf'?'head':e.teil==='Bauch'?'belly':e.teil==='Arm'?s+(y>-.42?'s':y>-.68?'ua':'fa'):e.teil==='Bein'?s+(y>-1.45?'t':y>-1.8?'sh':'f'):'chest'}
function gesund(g){var s=0,n=0,k,w;for(k in g.body){w=k==='head'||k==='neck'||k==='chest'||k==='belly'?3:1;s+=(g.body[k].missing?0:g.body[k].hp)*w;n+=w}return n?Math.max(0,Math.min(100,Math.round(s/n))):100}
function treffer(z,t,l,e){var pid=+l.tr.slice(2),a=z.gla,p=a.per[pid],zug=zugVon(z,t.q);if(!p||!zug)return;var g=kopie(p.g),b=g.body&&g.body[stelle(e)],schwer=e.aus==='kopf',nm=t.E.filter(function(x){return x.pid===l.pid})[0].nm,k;l.nm=String(p.g.name||'?').slice(0,60);
 if(e.tot)g.dead=true;else if(b&&!b.missing){b.hp=Math.max(5,(b.hp==null?100:b.hp)-(schwer?50:38));b.injury=schwer?'Gehirnerschütterung':'Tiefe Stichwunde';b.grade=b.hp<20?4:b.hp<40?3:b.hp<65?2:b.hp<90?1:0}
 var B=FA().buchen(z,a,a.fa,Object.assign({},zug,{ids:[pid]}),{einheiten:[{key:String(p.g.id),g:g,tot:e.tot,leben:gesund(g),schwer:true,ursache:'Apple',toeter:e.tot?nm:'',waffe:S(t,'','m:'+l.pid).waffe}]},{kampf:'The Orchard at '+t.ort});
 if(e.tot){t.zu=1;t.tote=t.tote.concat(B.tote);zug.ids=zug.ids.filter(function(i){return i!==pid});t.E.forEach(function(x){if(x.pid===pid)x.tot=1})}
 else{t.verl.push(l.nm);k=KH();if(k)k.buche(z,{art:'beating',pids:[pid],tage:Math.ceil(t.weg/TAG)+BETT[e.aus]})}}

// ── Heim ──
function fertig(z,M,t,zug){if(t.l)t.l.n?leiterEnde(z,M,t,'gold'):t.l=null;
 var name=function(f){var w=t.P[f]&&t.P[f][0],e;if(!w)return '';e=w.charAt(0)==='m'?t.E.filter(function(x){return x.S.wer===w})[0]:null;return e?e.nm:S(t,f,w).name};
 M.letzt={q:t.q,tag:t.tag,k:t.k,ort:t.ort,stufe:t.stufe,spez:t.spez,macke:t.macke,gold:t.gold,sieger:{gross:name('gross'),offen:name('offen')},tote:t.tote,verl:t.verl,
  E:t.E.map(function(e){var r={pid:e.pid,nm:e.nm,f:e.f,v:e.v|0,p:e.p|0,g:e.g};if(e.feder)r.feder=e.feder;if(e.titel)r.titel=e.titel;if(t.L[e.pid])r.L=t.L[e.pid];return r})};
 M.t=null;M.n++;if(zug)FA().zugHeim(z,z.gla,zug,{sieger:-1,tote:t.tote.slice(),gtot:0,preis:t.gold});z.gla.zaehler++}

// ── Befehle ──
function qn(w){return !AUS&&!!w&&typeof w==='object'&&!!w.q&&txt(w.q,40)}
var ARTEN={
 bsMeld:function(w){return qn(w)&&G(w.tag,0,1e9)&&G(w.k,0,16777215)&&Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=3&&w.ids.every(function(i,j){return G(i,1,M31)&&w.ids.indexOf(i)===j})&&!!w.feld&&typeof w.feld==='object'&&!Array.isArray(w.feld)&&
  Object.keys(w.feld).length>0&&Object.keys(w.feld).every(function(i){return w.ids.indexOf(+i)>=0&&(w.feld[i]==='gross'||w.feld[i]==='offen')})&&(w.arena==null||txt(w.arena,120))&&(w.tor==null||Array.isArray(w.tor)&&w.tor.length===2&&G(w.tor[0],0,WX-1)&&G(w.tor[1],0,1e9))},
 bsSehen:function(w){return qn(w)&&G(w.an,0,1)},
 bsWeiter:function(w){return qn(w)&&G(w.n,1,M31)},
 bsLeiter:function(w){return qn(w)&&G(w.pid,1,M31)&&typeof w.traeger==='string'&&/^(stroh|vito|m:[1-9]\d{0,9})$/.test(w.traeger)&&G(w.topf,0,1)&&(w.stopp==null||G(w.stopp,1,10))},
 bsSchuss:function(w){return qn(w)&&G(w.n,1,M31)},
 bsNimm:function(w){return qn(w)&&G(w.n,1,M31)},
 bsHeim:function(w){return qn(w)}};
function anmelden(z,w){var M=z.bs||(z.bs=neu()),a=z.gla,p=M.plan,K,nein='',L=[];if(M.q.indexOf(w.q)>=0)return;      // doppelt geschickt
 if(M.t)return melde(z,0,'busy',w.q);if(!p||p.tag!==w.tag||p.k!==w.k||w.tag<tagVon(z)||!(K=kalender(z,p.tag,p.stufe))||K.k!==p.k||K.tag!==p.tag)return melde(z,0,'invalid',w.q);
 if(w.ids.length>2)return melde(z,0,'toomany',w.q);
 w.ids.forEach(function(id){var r=a.per[id],f=w.feld[id]||'';if(nein)return;if(!r||!r.g||!FA().frei(z,a,id))nein='nobody';else if(f&&!schuetze(r))nein='unfit';else if(f==='gross'&&(p.stufe<2||!(M.federn[id]&&M.federn[id][p.stufe-2])))nein='feather';
  else{var nm=String(r.g.name||'?').slice(0,60);L.push({pid:id,nm:nm,f:f,S:BK().schuetze(r.g,'m:'+id),g:0})}});
 if(nein)return melde(z,0,nein,w.q);if(z.tick+K.weg>=(w.tag+1)*TAG)return melde(z,0,'late',w.q);
 var W=welt(z),c=W.A.orte[K.k]&0xffffff,o=WG().ortPunkt(W.seed,W.A,c%WG().GW,(c/WG().GW)|0),s=BK().saat('bs',W.seed,K.tag,K.k,K.stufe),b={q:w.q,k:K.k,ort:String(K.ort).slice(0,80),gr:OR().groesse(W.seed,W.A,K.k),x:((Math.round(o[0])%WX)+WX)%WX,y:Math.max(0,Math.round(o[1])),ids:w.ids,seed:s,s:0,gk:K.k,spieltag:K.tag};
 if(w.tor!=null)b.tor=w.tor;if(w.arena!=null)b.arena=w.arena;
 if(!FA().ARTEN.fremdKampf(b)||!FA().zugLos(z,b,'bs'))return melde(z,0,a.fa&&a.fa.meld&&!a.fa.meld.ok&&a.fa.meld.grund||'invalid',w.q);
 M.t={q:w.q,s:s,tag:K.tag,k:K.k,ort:b.ort,stufe:K.stufe,spez:K.spez,macke:K.macke,weg:K.weg,st:0,an:0,n:1,E:L,G:{gross:K.gross,offen:K.offen},i:{gross:0,offen:0},R:[],P:{},gold:0,l:null,L:{},zu:0,bis:0,tote:[],verl:[]};
 M.aus=K.tag;M.plan=null;M.q.push(w.q);if(M.q.length>MAX_Q)M.q.shift();melde(z,1,'sent',w.q)}
// Wer darf unter den Apfel? Stroh und Vito immer; ein Eigener nur gesund, mitgereist, nicht mehr im Turnier und nicht der Schütze selbst
function traegerGrund(z,t,pid,tr){if(tr.charAt(0)!=='m')return '';var id=+tr.slice(2),x=zugVon(z,t.q),p=z.gla.per[id];return id===pid||!x||x.ids.indexOf(id)<0||!p||!p.g||p.g.dead?'nobody':p.ruht?'hurt':aktiv(t,id)?'shooting':''}
function leiter(z,M,t,w){var e=t.E.filter(function(x){return x.pid===w.pid})[0],p=z.gla.per[w.pid],g,o=t.l&&t.l.pid===w.pid?t.l:t.L[w.pid];if(o&&o.tr===w.traeger&&o.topf===w.topf)return;/* doppelt geschickt */if(t.l||t.L[w.pid])return melde(z,0,'done',w.q);if(!e||!e.f||!p||!p.g||p.g.dead)return melde(z,0,'nobody',w.q);if(p.ruht)return melde(z,0,'hurt',w.q);if(t.zu)return melde(z,0,'closed',w.q);
 if(!w.topf&&w.traeger.charAt(0)!=='m')return melde(z,0,'invalid',w.q);if((g=traegerGrund(z,t,w.pid,w.traeger)))return melde(z,0,g,w.q);
 t.l={pid:w.pid,tr:w.traeger,topf:w.topf,n:0,s:0,f:0,g:0};if(w.traeger.charAt(0)==='m')t.l.nm=String(z.gla.per[+w.traeger.slice(2)].g.name||'?').slice(0,60);
 if(w.stopp){while(t.l&&t.l.s<w.stopp)schuss(z,M,t);if(t.l)leiterEnde(z,M,t,'gold')}gut(z,t,'orchard')}
function gut(z,t,was){t.n++;z.gla.zaehler++;melde(z,1,was,t.q)}
function befehl(z,art,w){if(AUS||!z.gla||!z.gla.platz)return;if(art==='bsMeld')return anmelden(z,w);
 var M=z.bs,t=M&&M.t,x=t&&t.q===w.q&&t.st?zugVon(z,t.q):null;if(!x||x.zu!==1)return;
 if(art==='bsHeim')return fertig(z,M,t,x);
 if(art==='bsLeiter')return leiter(z,M,t,w);
 if(art==='bsSehen'){if(t.st!==1||t.l)return;if(w.an){if(t.an)return;t.an=1;return gut(z,t,'watch')}while(wettbewerb(z,M,t));return gut(z,t,'result')}
 if(w.n!==t.n)return;
 if(art==='bsWeiter'){if(!t.l&&wettbewerb(z,M,t))gut(z,t,'next');return}
 if(!t.l)return;
 if(art==='bsSchuss'){schuss(z,M,t);return gut(z,t,'shot')}
 if(art==='bsNimm'){if(t.l.n)leiterEnde(z,M,t,'gold');else t.l=null;gut(z,t,'gold')}}

// ── alle 20 Ticks: Ankunft und Heimkehr, einmal je Spieltag das Schild ──
function schritt(z){var a=z.gla,F=a&&a.fa,M=z.bs,t,x;if(!a||!a.platz||z.tick%20)return;
 if(F)F.zug.forEach(function(x){if(x.bs&&x.zu===1&&(AUS||!M||!M.t||M.t.q!==x.q)){FA().zugHeim(z,a,x,{sieger:-1,tote:[],gtot:0,preis:0});a.zaehler++}});      // abgeschaltet oder verloren: heim
 if(AUS)return;if(!M){if(z.tick%STUNDE||!stufeVon(z))return;M=z.bs=neu()}
 if((t=M.t)){x=zugVon(z,t.q);if(!x||x.zu===2){M.t=null;M.n++}else if(x.zu===1&&t.st===0){if(!beginne(z,M,t,x)){M.t=null;M.n++}a.zaehler++}else if(t.st===2&&!t.l&&z.tick>=t.bis)fertig(z,M,t,x)}      // einen Tag nach dem letzten Pfeil baut die Bude ab
 if(M.d!==tagVon(z))plane(z)}

// ── An das Spiel ──
function kurz(z){if(AUS)return{aus:true};var M=z.bs;if(!M)return null;var t=M.t,x,K,r={n:M.n,plan:null,t:null,letzt:M.letzt,meld:M.meld,federn:M.federn,rek:M.rek,club:M.club,orig:M.orig,ehre:M.ehre,vito:M.vito};
 if(M.plan&&M.plan.tag>=tagVon(z)&&(K=kalender(z,M.plan.tag,M.plan.stufe))&&K.k===M.plan.k)r.plan={tag:K.tag,k:K.k,ort:K.ort,stufe:K.stufe,spez:K.spez,macke:K.macke,weg:K.weg,sitz:K.sitz,preis:PREIS.slice(0,K.stufe+1).map(function(p){return p||VORRUNDE}),geht:z.tick+K.weg<(K.tag+1)*TAG?1:0};
 if(t){x=zugVon(z,t.q);r.t={q:t.q,tag:t.tag,k:t.k,ort:t.ort,stufe:t.stufe,spez:t.spez,macke:t.macke,st:t.st,an:x?x.an:0,sehen:t.an,n:t.n,dran:dran(t),gold:t.gold,zu:t.zu,l:t.l,L:t.L,tote:t.tote,verl:t.verl,E:t.E.map(function(e){return{pid:e.pid,nm:e.nm,f:e.f,g:e.g,v:e.v|0,p:e.p|0,feder:e.feder|0,titel:e.titel||'',dabei:aktiv(t,e.pid)?1:0}})}}
 return kopie(r)}
function leiterBild(t,l,off){var A=[],s=0,i,e;for(i=1;i<=l.n;i++){e=pfeil(t,l,i,s+1);A.push(e);if(e.folge==='apfel')s++}var r=Object.assign({},l,{schuesse:A});
 if(off){var st=l.s+1,c=BK().chance(S(t,'','m:'+l.pid).wert,BK().STEINE[l.s],l.topf),stroh=l.tr==='stroh',m=c.kopf+c.koerper;r.stein=st;r.schritte=BK().STEINE[l.s];r.dazu=steinGold(l,st);
  r.chance={apfel:c.apfel,nichts:c.daneben+(stroh?m:0),mann:stroh?0:m,tot:l.tr.charAt(0)==='m'?c.tot:0}}return r}
// Nur auf Nachfrage: alles, was das Bild braucht. runden = gerechnete Wettbewerbe mit allen Pfeilen (platz gilt), leiter = offene Leiter mit den drei Zahlen für den nächsten Schuss, leitern = fertige,
// schuetzen = wer sich melden könnte, mit Feder und geschätzter Siegchance je Feld
function daten(z){var M=z.bs,t=M&&M.t,r;if(AUS||!z.gla)return null;r={plan:null,t:null,schuetzen:[]};if(!M)return r;var k=kurz(z),p=r.plan=k.plan,id,P=z.gla.per,q,s;r.t=k.t;
 for(id in P)if(schuetze(P[id])){s=BK().schuetze(P[id].g,'m:'+id);q={pid:+id,nm:String(P[id].g.name||'?'),frei:FA().frei(z,z.gla,+id)?1:0,wert:s.wert,kraft:s.kraft,pfund:s.pfund,waffe:s.waffe,feder:feder(M,id)};
  if(p){q.gross=p.stufe>1&&M.federn[id]&&M.federn[id][p.stufe-2]?1:0;q.sieg={offen:BK().sieg(s,1,p.spez)};if(q.gross)q.sieg.gross=BK().sieg(s,p.stufe,p.spez)}r.schuetzen.push(q)}
 if(!t)return kopie(r);
 r.feld={gross:t.stufe>1?t.G.gross:[],offen:t.G.offen};r.eigene=t.E;r.prog={};['offen','gross'].forEach(function(f){if(t.E.some(function(e){return e.f===f}))r.prog[f]=prog(t,f)});
 var c={gross:0,offen:0};r.runden=t.R.map(function(R){var i=c[R.f]++,e=rechne(t,R.f,i,R.art);return{f:R.f,i:i,art:R.art,weiter:prog(t,R.f)[i].weiter,schuesse:e.schuesse,platz:R.platz}});r.end=t.P;
 r.leiter=t.l?leiterBild(t,t.l,1):null;r.leitern={};for(id in t.L)r.leitern[id]=leiterBild(t,Object.assign({pid:+id},t.L[id]),0);
 r.traeger={};if(t.st&&!t.zu)t.E.forEach(function(e){if(e.f&&!t.L[e.pid]&&P[e.pid])r.traeger[e.pid]=['stroh','vito'].concat(t.E.filter(function(x){return !traegerGrund(z,t,e.pid,'m:'+x.pid)}).map(function(x){return'm:'+x.pid}))});
 return kopie(r)}

// ── Fingerabdruck und Spielstand ──
function stand(M){return kopie(M)}
function abdruck(M,f){f(-9501);var s=JSON.stringify(M),h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);f(h)}
var SPEZ={orchard:1,village:1,taxman:1,drop:1,rings:1}, WER=/^(m:[1-9]\d{0,9}|o:[a-z]{1,12}|f:\d{1,4})$/, TR=/^(stroh|vito|m:[1-9]\d{0,9})$/;
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function zahl(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b}
function okS(S){return obj(S)&&typeof S.wer==='string'&&WER.test(S.wer)&&zahl(S.wert,0,200)&&zahl(S.kraft,0,200)&&G(S.pfund,0,400)&&(S.waffe==='bow'||S.waffe==='crossbow')&&(S.plus==null||obj(S.plus))}
function okNamen(L){return Array.isArray(L)&&L.length<=3&&L.every(function(s){return txt(s,80)})}
function okL(l){return obj(l)&&typeof l.tr==='string'&&TR.test(l.tr)&&G(l.topf,0,1)&&(l.topf||l.tr.charAt(0)==='m')&&G(l.s,0,10)&&G(l.f,0,2)&&G(l.n,l.s,13)&&G(l.g,0,1e6)&&(l.nm==null||txt(l.nm,60))}
function okOrt(d){return G(d.tag,0,1e9)&&G(d.k,0,16777215)&&txt(d.ort,80)}
function okT(t){if(!obj(t)||!okOrt(t)||!txt(t.q,40)||!t.q||!G(t.s,0,4294967295)||!G(t.stufe,1,3)||!SPEZ[t.spez]||!G(t.macke,0,11)||!G(t.weg,0,4e15)||!G(t.st,0,2)||!G(t.an,0,1)||!G(t.n,1,M31)||!G(t.gold,0,1e9)||!G(t.zu,0,1)||!G(t.bis,0,4e15)||!okNamen(t.tote)||!okNamen(t.verl))return false;
 if(!Array.isArray(t.E)||t.E.length<1||t.E.length>2||!t.E.every(function(e,i){return obj(e)&&G(e.pid,1,M31)&&t.E.every(function(x,j){return i===j||x.pid!==e.pid})&&txt(e.nm,60)&&(e.f===''||e.f==='offen'||e.f==='gross'&&t.stufe>1)&&okS(e.S)&&e.S.wer==='m:'+e.pid&&G(e.g,0,1e9)})||!t.E.some(function(e){return e.f}))return false;
 if(!obj(t.G)||!obj(t.i)||!obj(t.P)||!obj(t.L)||!Array.isArray(t.R)||t.R.length>6)return false;
 if(!['gross','offen'].every(function(f){var L=t.G[f],da={};return Array.isArray(L)&&L.length===(f==='offen'?PLAETZE.offen-1:t.stufe>1?PLAETZE.gross-1:0)&&L.every(function(x){if(!okS(x)||x.wer.charAt(0)==='m'||da[x.wer]||!txt(x.name,80)||!obj(x.bild))return false;da[x.wer]=1;return true})}))return false;
 // Ranglisten der Reihe nach: jede muss genau die Teilnehmer enthalten, die der vorige Wettbewerb übrig ließ
 var c={gross:0,offen:0},gleich=function(a,b){return Array.isArray(a)&&a.length===b.length&&a.every(function(w,i){return a.indexOf(w)===i&&b.indexOf(w)>=0})};
 for(var i=0;i<t.R.length;i++){var r=t.R[i],f=r&&r.f;if(!obj(r)||(f!=='gross'&&f!=='offen')||!t.E.some(function(e){return e.f===f}))return false;var A=prog(t,f)[c[f]];if(!A||A.art!==r.art||!gleich(r.platz,teil(t,f,c[f])))return false;c[f]++}
 for(f in c){if(t.i[f]!==c[f])return false;var ein=t.E.some(function(e){return e.f===f}),zu=ein&&c[f]===prog(t,f).length;if(zu?!gleich(t.P[f],teil(t,f,0)):t.P[f]!=null)return false}
 if(t.st===0&&(t.R.length||t.l||Object.keys(t.L).length)||t.st===1&&!dran(t)||t.st===2&&['gross','offen'].some(function(f){return dabei(t,f)}))return false;
 var mein=function(p){return t.E.some(function(e){return e.pid===+p&&e.f})};if(t.l!=null&&!(okL(t.l)&&t.l.s<10&&t.l.f<2&&mein(t.l.pid)&&!t.L[t.l.pid]))return false;
 return Object.keys(t.L).every(function(p){return mein(p)&&okL(t.L[p])&&txt(t.L[p].aus,20)})}
function okLetzt(l){return obj(l)&&okOrt(l)&&txt(l.q,40)&&G(l.stufe,1,3)&&!!SPEZ[l.spez]&&G(l.macke,0,11)&&G(l.gold,0,1e9)&&obj(l.sieger)&&txt(l.sieger.gross,80)&&txt(l.sieger.offen,80)&&okNamen(l.tote)&&okNamen(l.verl)&&Array.isArray(l.E)&&l.E.length<=2&&l.E.every(function(e){return obj(e)&&G(e.pid,1,M31)&&txt(e.nm,60)&&G(e.g,0,1e9)&&(e.L==null||okL(e.L))})}
function okRek(r){return obj(r)&&G(r.s,0,10)&&G(r.tag,0,1e9)&&G(r.k,0,16777215)&&(r.tr===''||typeof r.tr==='string'&&TR.test(r.tr))&&G(r.topf,0,1)&&txt(r.w,10)&&G(r.n,0,M31)&&G(r.tot,0,M31)&&(r.st==null||Array.isArray(r.st)&&r.st.length===3&&G(r.st[0],0,10)&&G(r.st[1],0,1e9)&&G(r.st[2],0,16777215))}
function okClub(c){return obj(c)&&okOrt(c)&&G(c.s,1,10)&&G(c.pid,1,M31)&&txt(c.nm,60)&&typeof c.tr==='string'&&TR.test(c.tr)&&G(c.topf,0,1)&&txt(c.w,10)&&(c.trn==null||txt(c.trn,60))}
function paare(d,ok,gut){var r={},k;if(obj(d))for(k in d)if(ok.test(k)&&gut(d[k]))r[k]=d[k];return r}
function zwei(a,b){return function(x){return Array.isArray(x)&&x.length===2&&x.every(function(v){return G(v,a,b)})}}
// null = unlesbar (beginnt still neu). Sonst bleibt, was für sich lesbar ist
function ausStand(d){if(!obj(d)||d.v!==V||!BK())return null;d=kopie(d);var M=neu(),p=d.plan,ID=/^[1-9]\d{0,9}$/,l;if(G(d.n,1,M31))M.n=d.n;if(G(d.d,-1,1e9))M.d=d.d;if(G(d.aus,-1,1e9))M.aus=d.aus;if(G(d.vito,0,M31))M.vito=d.vito;
 if(obj(p)&&G(p.tag,0,1e9)&&G(p.stufe,1,3)&&G(p.k,0,16777215))M.plan={tag:p.tag,stufe:p.stufe,k:p.k};
 M.federn=paare(d.federn,ID,zwei(0,1));M.rek=paare(d.rek,ID,okRek);M.orig=paare(d.orig,/^[a-z]{1,12}$/,zwei(0,M31));
 if(Array.isArray(d.club))M.club=d.club.filter(okClub).slice(0,MAX_CLUB);if(Array.isArray(d.ehre))M.ehre=d.ehre.filter(function(e){return obj(e)&&okOrt(e)&&G(e.nr,0,M31)&&G(e.pid,1,M31)&&txt(e.nm,60)&&txt(e.titel,40)}).slice(-MAX_EHRE);
 if(Array.isArray(d.q))M.q=d.q.filter(function(q){return txt(q,40)}).slice(-MAX_Q);if(okLetzt(d.letzt))M.letzt=d.letzt;
 l=d.meld;if(obj(l)&&G(l.tick,0,4e15)&&txt(l.grund,40)&&txt(l.q,40))M.meld={tick:l.tick,ok:l.ok?1:0,grund:l.grund,q:l.q};
 try{if(okT(d.t))M.t=d.t}catch(e){}return M}

var P={ARTEN:ARTEN,PREIS:PREIS,VORRUNDE:VORRUNDE,RUHM:RUHM,TEIL:TEIL,TITEL:TITEL,neu:neu,befehl:befehl,schritt:schritt,kurz:kurz,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,schuetze:schuetze,_dran:dran,_teil:teil,_pfeil:pfeil,_steinGold:steinGold,
 aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3BOGENTURNIER=P;
})(typeof self!=='undefined'?self:this);
