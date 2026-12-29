// WAS DIE DATEI TUT: Cassians Strategien für Geld und Macht (AT3 Schritt PM8, INTRIGENPLANER_FAHRPLAN.md): S2 „A Town on a Leash“, S4 „The Generous Buyer“, S5 „The Empty Road“. Weltkern und Node, geladen von komitee/intrigen.js, melden sich bei kette.js an.
// S2: drei von vier Fäden (Herrscher, Gilde, Straße, größter Betrieb), D.halte Tage zugleich gehalten. Jedem Weg fehlt ein anderer Faden:
//  seat (ohne Straße) = E26 Schreiber anwerben → E7 nachts zum Leiter des größten Betriebs → E34 Schreibers rückt nach → E15 Gilde (Preis) → E25 Herrscher · toll (ohne Betrieb) = E3 Karren abfangen → E13 Maut → E25 Herrscher → E15 Gilde (Preis)
//  works (ohne Herrscher) = E1 Betrieb ausräumen → E16 Kredit → E13 Maut → E15 Gilde (Menge) → E11 Betrieb kaufen
// S4: ein Betrieb wird erst arm, dann unser, zum Preis, der beim Anheften dasteht:
//  book = E2 spähen → E1 ausräumen → E22 Buch gegen die Ware → E11 · guild = E3 Karren abfangen → E15 die Gilde nimmt ihm nur noch die halbe Ware ab → E11 · still = E7 nachts zum Leiter dieses Betriebs → E28 „Unfall“ dort → E11
//  Der angesagte Preis ist immer die Formel von „Play the market“ (glied-markt.js preise.betrieb). Bei book auf den Preis, den die Vorschau des Marktkerns für den Kauftag nennt; fällt er unter die Pleitegrenze, kostet der Betrieb wie im Menü die Hälfte.
//  Bei guild und still auf die Ware, die er noch verkaufen kann (die Gilde hält die Hälfte zurück, E28 nimmt 40 %).
// S5: D.zu Tage lang ist jeder Tag gesperrt oder mit Maut belegt:
//  ditch = E3 Karren abfangen → E4 umziehen → E13 Maut 25 %, zehn Tage · gate = E1 Betrieb am Ort ausräumen → E14 sieben Tage Sperre → E13 Maut 25 %, fünf Tage · clerk = E6 nachts zum Torschreiber → E25 Herrscher → E13 leise Maut 10 %, fünfzehn Tage
// Deckel: Betriebe laufen nur über AT3PMBUCH.betrieb (höchstens drei, zusammen 60 Gold am Tag), Maut und Kredit nur über zurueck. Hier wird kein Gold gebucht.
// Eigene Zettel je Weg: Derselbe Hebel steht in zwei Wegen mit anderen Zahlen (Maut 10 % und 25 %, Betrieb zu drei Preisen). Darum liegt der Zettel am Kettenplatz (Angabe markt), nicht in c.markt. Er kommt aus denselben Rechnungen von glied-markt.js.
// Orte: nie einer, an dem schon ein Plan hängt oder vorbereitet wird; Weizenstädte zuletzt, die gehören S1. Kosten: geprüft wird nur bei neuen Zetteln und zum Vortrag. Zahlen: daten/komitee-intrigen.json s2 (Vorschläge, Regel 11). Texte pm.s2. Notausschalter ?pm=0, ?pm8=0 (keine neuen Vorträge, Laufendes läuft weiter).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm8=0(?![0-9])/.test(Q),TAG=12000,GW=600,P='pm.s2.',DAT=null;
function hol(g,f){if(root[g])return root[g];if(NODE)return root[g]=require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function json(f){if(NODE)return require('../../daten/'+f+'.json');var x=new XMLHttpRequest();x.open('GET','daten/'+f+'.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){if(DAT)return DAT;var I=json('komitee-intrigen'),H=json('hebel');DAT=Object.assign({},I.s2);DAT.deckel=I.deckel;DAT.arm=I.klein&&I.klein.arm||0;DAT.pleite=H.betrieb.pleiteP;H=json('hebel-n16b').gilde;DAT.gilde=H.tage;DAT.gmenge=H.menge;return DAT}
function KO(){return root.AT3KOMITEE}
function BU(){return root.AT3PMBUCH}
function KE(){return root.AT3PMKETTE}
function MA(){return root.AT3PMMAENNER}
function GM(){return root.AT3PMMARKT}
function WO(){return root.AT3PMWORT}
function heute(z){return Math.floor(z.tick/TAG)}
function r3(x){return Math.round(x*1000)/1000}
function finde(L,f){L=L||[];for(var i=0;i<L.length;i++)if(f(L[i]))return L[i];return null}
function po(k,n,e,ehr){return{k:P+k,n:n,e:e,ehr:ehr}}
function wi(k,vor,nach,e,ehr,q){return{k:P+k,vor:vor,nach:nach,e:e,ehr:ehr,quelle:P+q}}
function letzte(L){return L[L.length-1]}
function name(z,k){var N=hol('AT3ORTSNAMEN','ortsnamen.js'),W=z.wg;try{return N.name(W.seed,W.ans.orte[k]&0xffffff,W.ans.orte[k]>>>24,W.ans.vk)}catch(e){return'?'}}
// Welche Fassung eines Satzes: fest je Stadt, damit ein Vortrag beim zweiten Öffnen gleich klingt
function satz(k,M){return P+k+'.'+(1+M.k%2)}
function wort(w){return String(w||'goods').replace(/-/g,' ')}
function tafel(d,s,zeig,rufe){d.titel=P+d.titel;return{d:d,satz:[s[0].indexOf(P)===0?s[0]:P+s[0],s[1]||{}],zeig:zeig,rufe:rufe.map(function(r){return[r[0],P+r[1]]})}}

// ── Orte: jeder, den die Lage kennt, einmal ──
function belegt(z,id){var B={},p=z.pm||{},x;for(x in p.m||{})if(x!==id)B[p.m[x].k]=1;for(x in p.l||{})B[p.l[x].k]=1;for(x in p.k||{}){B[p.k[x].c.k]=1;if(p.k[x].c.zk!=null)B[p.k[x].c.zk]=1}(z.heb&&z.heb.betr||[]).forEach(function(b){B[b.k]=1});return B}
// Wer weniger als klein.arm Gold hat, bekommt die kleinen Ziele aus PM10, keine großen Strategien. Und hat der Spieler selbst eine Idee aus dem White Book auf den Tisch gelegt (z.pm.wt, PM12), geht die vor: Es liegt immer nur eine Wahl auf
function ruht(z){return !!(z.bau&&z.bau.gold<D().arm||z.pm&&z.pm.wt)}
function staedte(id){return function(Z,z){if(AUS||ruht(z))return[];var B=belegt(z,id),da={},R=[];Z.forEach(function(e){if(B[e.k])return;var x=da[e.k];if(!x){x=da[e.k]={c:{k:e.k,w:'wheat',g:'crops'},wert:e.wert,l:{name:e.name,tage:e.tage}};R.push(x)}if(e.art==='luecke'&&e.w==='wheat'&&e.macht<=e.isst*.25)x.brot=1});
 return R.sort(function(a,b){return(a.brot|0)-(b.brot|0)||b.wert-a.wert||a.c.k-b.c.k})}}

// ── Auskunft über einen Ort ──
// Vor dem Vortrag darf Cassian den Markt nur nach Preisen fragen (buch.js LESEN), nicht nach „info“. Was dort steht und nicht vom Tag abhängt (Waren, Betriebe, Mengen), rechnen hier dieselben Dateien wie im Marktkern
// (orte.js bilanz, markt.js fluss und gebAus); Preis, Vorrat und Einwohnerfaktor kommen aus der Antwort „angebot“. Das Ergebnis hat die Form von marktkern.js hebelInfo, der Test vergleicht beide. Die Dateien lädt erst die erste Frage.
var ZZ=null,ST=null,FEST={key:'',m:{}};
function kerne(){if(ST)return ST;var O=hol('AT3ORTE','orte.js'),LW=hol('AT3LANDW','landwirtschaft.js'),MK=hol('AT3MARKT','markt.js'),geb=json('gebaeude'),rez=json('rezepte'),wa=json('waren');return ST={O:O,LW:LW,MK:MK,PD:O.daten(geb,rez,json('kulturen')),MD:MK.daten(json('markt'),wa,LW.daten(json('landwirtschaft'),geb,wa,rez),rez,json('stufen'))}}
function fest(k){var w=ZZ&&ZZ.wg,key,K,r,b,fl,W,B;if(!w||!w.ans)return null;key=w.seed+':'+(w.gen|0);if(FEST.key!==key)FEST={key:key,m:{}};if(FEST.m[k])return FEST.m[k];K=kerne();r=K.O.roh(w.seed>>>0,w.ans,k,hol('AT3ORTSNAMEN','ortsnamen.js'));b=K.O.bilanz(w.seed>>>0,r,K.PD);fl=K.MK.fluss(K.MD,K.LW,b);
 W=Object.keys(fl.waren).filter(function(n){return K.MD.wg[n]!=null}).map(function(n){return{id:n,g:K.MD.wg[n],an:fl.waren[n].an,be:fl.waren[n].be}}).sort(function(a,e){return(e.be+e.an)-(a.be+a.an)||(a.id<e.id?-1:1)}).slice(0,16);
 B=(b.leit||[]).slice(0,12).map(function(l){var R=K.MK.gebAus(K.MD,l.id);return{typ:l.id,name:l.name,n:l.n|0,aus:Object.keys(R).map(function(n){return[n,R[n]]})}}).filter(function(e){return e.aus.length});
 var L=[],da={};B.forEach(function(e){e.aus.forEach(function(a){if(!da[a[0]]){da[a[0]]=1;L.push(a[0])}})});W.forEach(function(e){if(!da[e.id]){da[e.id]=1;L.push(e.id)}});if(Object.keys(FEST.m).length>=16)FEST.m={};return FEST.m[k]={W:W,B:B,L:L.slice(0,24),an:fl.an,be:fl.be}}
// Zwei Runden: Die erste Frage braucht keine Rechnung, denn sie stellt themen (höchstens 1 ms). Gerechnet wird erst, wenn die Antwort da ist
function fragRi(c){return[{n:'ri',art:'rinfo',d:{k:c.k,cut:1e-9}}]}
function fragOrt(c){var F=fest(c.k);if(!F)return[];return[{n:'a1',art:'angebot',d:{k:c.k,l:F.L.slice(0,12)}},{n:'a2',art:'angebot',d:{k:c.k,l:F.L.slice(12)}}]}
function info(c,A){var F=fest(c.k),x={},n,MD,W;if(!F||!A.a1||!A.a1.w)return null;MD=kerne().MD;[A.a1,A.a2].forEach(function(a){for(n in a&&a.w||{})x[n]=a.w[n]});
 W=F.L.map(function(id){var y=x[id],e=finde(F.W,function(q){return q.id===id}),f;if(!y)return null;f=F.be[y.g]>0?y.be/F.be[y.g]:F.an[y.g]>0?y.an/F.an[y.g]:1;return{id:id,g:MD.GR[y.g].id,b:y.b,p:y.p,v:Math.floor(y.v),an:e?e.an*f:0,be:e?e.be*f:0,klein:e?0:1}}).filter(Boolean);
 return{k:c.k,tag:A.a1.tag,waren:W,betriebe:F.B.map(function(e){var wert=0,basis=0,pm=9,ok=e.aus.every(function(a){var y=x[a[0]];if(!y)return false;wert+=a[1]*y.b*y.p;basis+=a[1]*y.b;pm=Math.min(pm,y.p);return true});return ok?{typ:e.typ,name:e.name,n:e.n,aus:e.aus,wert:wert,basis:basis,pmin:Math.round(pm*1000)/1000}:null}).filter(Boolean)}}
// Die festen Fragen (mehr.frag) bekommen den Weltzustand nicht mitgegeben. Das Buch wird aber vor jeder von ihnen mit ihm gerufen
['gang','befehl'].forEach(function(f){var B=BU(),alt=B&&B[f];if(alt)B[f]=function(z){ZZ=z;return alt.apply(this,arguments)}});

// ── Zettel aus eigenen Antworten, klein gehalten ──
function akte(id,c,A){var a=GM().akte(id,c,A),x=a.x;if(!(a.au>0))return{x:x||'frage'};if(id==='E13'||id==='E14'||id==='E15')delete a.x;delete a.v;if(a.n)a.n=String(a.n).slice(0,24);return a}      // ohne Preisvorhersage: die Kernwirkung ist das Recht, nicht der Preis
function platz(id,a,o){var n=GM().schluessel(id,o||{}),m={};m[n]=a;return[id,Object.assign({markt:m},o||{})]}
function gut(a){return !!a&&!a.x&&a.au>0}
function maut(k,t,s,A){return akte('E13',{k:k,t:t,satz:s},A)}
// Ware der Gilde: die größte Lieferung, deren Bestechung bezahlbar bleibt
function gildenware(c,A,art){var b=null;A.info.waren.forEach(function(w){var a;if(w.klein||!(w.an>=1)||!(w.v>=5))return;a=akte('E15',{k:c.k,w:w.id,a:art},A);if(gut(a)&&a.au<=D().gildeMax&&(!b||w.an*w.b*w.p>b.g))b={w:w.id,a:a,g:w.an*w.b*w.p}});return b}
function einfuhrware(A){var b=null;A.info.waren.forEach(function(w){var g=(w.be-w.an)*w.b*w.p;if(g>0&&(!b||g>b.n))b={w:w.id,g:w.g,n:g}});return b}

// ── Leute und Häuser der Stadt, einmal je Tag: Wer gestern daheim schlief, hat heute vielleicht Nachtdienst ──
function stadt(z,k){var v=WO().sicht(z,k,[]);if(!v)return null;return{chef:v.ORT.chef?v.ORT.chef.nr:-1,geb:v.ORT.geb.filter(function(g){return g.kopfP&&g.id!=='palace'&&g.kopfP.nr!==(v.ORT.chef&&v.ORT.chef.nr)}).map(function(g){return{typ:g.id,nr:g.kopfP.nr,n:g.plaetze|0}})}}
function geht(id,z,c){var x=KE().gliedVon(id).geht(z,Object.assign({ziel:'',ids:[]},c));return !x||x==='men'}
function wer(z,k,L,ids){for(var i=0;i<L.length&&i<D().leiter;i++)if(ids.every(function(id){return geht(id,z,{k:k,person:L[i].nr})}))return L[i];return null}
function nach(L,O){return L.slice().sort(function(a,b){var x=O.indexOf(a.typ),y=O.indexOf(b.typ);return(x<0?99:x)-(y<0?99:y)||b.n-a.n||a.nr-b.nr})}
// Nur, was E1 und der Ersatz „ueberfall“ davon lesen
function kurz(B){return{id:B.id,typ:B.typ,name:String(B.name).slice(0,40),x:B.x,y:B.y,posten:B.posten}}
function hof(z,k,typ){var L=MA().betriebe(z,{k:k}).filter(function(b){return !typ||b.typ===typ}).sort(function(a,b){return a.n-b.n});return L[0]?kurz(L[0]):null}
function mit(o,B){if(B)o.betrieb=B;return o}
// Straßen für die Bande. Kommt an der belebtesten in 24 Stunden kein Wagen vorbei, lägen sie zehn Tage umsonst im Graben: dann gibt es den Weg nicht
function strassen(z,k){var L=MA().strassen(z,k);return L.length&&L[0].n>=D().wagen?L.length:0}

// Taugt der Ort? Für jeden Weg muss es ein Ziel geben. Solange er wenig abgelehnt hat, verlangt er alle drei, danach genügen zwei
function pruefer(S){return function(z,M){if(ruht(z))return z.pm.wt?'idee':'gold';if(M.x.nein)return M.x.nein;var g=0,n=0,soll=!M.st&&Object.keys(z.pm.nm||{}).length<D().streng?S.wege.length:2;
 if(M.st&&M.tz!==heute(z)){for(var id in M.n)if(M.n[id][0]||['men','busy','away'].indexOf(M.n[id][1])>=0)n++;return n<2?'wege':''}
 M.w=null;g=Math.min.apply(null,S.wege.map(function(W){var K=W.bau(z,M);if(!K)return 1e9;n++;return K.reduce(function(s,e){for(var x in e[1].markt||{})s+=e[1].markt[x].au;return s},0)}));if(n<soll)return'wege';return g>(z.bau?z.bau.gold:0)?'gold':''}}
function kette(z,id){return z.pm&&z.pm.k&&z.pm.k[id]||null}
function glied(k,g){return k?finde(k.g,function(e){return e.g===g}):null}

// ═════════ S2 A Town on a Leash ═════════
var LEINE={frag:function(c,A){return !A.ri?fragRi(c):A.a1?[]:fragOrt(c)},
 akt:function(c,A,M){var X={},ri=A.ri,inf=info(c,A),g,m,b,L;A.info=inf;if(!ri||!inf||!ri.gruppen)return{nein:'frage'};if(!(ri.einfuhr>=D().leine.einfuhr[0]&&ri.einfuhr<=D().leine.einfuhr[1]))return{nein:'handel'};
  g=gildenware(c,A,'preis');m=gildenware(c,A,'menge');if(!g||!m)return{nein:'gilde'};X.gp=[g.w,g.a];X.gm=[m.w,m.a];X.zoll=maut(c.k,D().leine.tage,D().leine.satz,A);if(!gut(X.zoll))return{nein:'handel'};
  L=inf.betriebe.map(function(e){return{e:e,k:GM().preise.betrieb(e)}}).filter(function(e){return e.k.ertrag>0&&e.k.ertrag<=D().deckel.betriebJeTag&&e.k.preis<=D().leine.kaufMax}).sort(function(a,e){return e.e.wert*e.e.n-a.e.wert*a.e.n});      // der größte, den man bezahlen kann
  if(L[0])X.kauf=akte('E11',{k:c.k,betrieb:L[0].e.typ},A);b=finde(L,function(e){return e.k.pleite});if(b)X.leih=akte('E16',{k:c.k,betrieb:b.e.typ,summe:D().leine.kredit},A);
  X.ein=Math.round(ri.einfuhr);X.gild=Math.round(inf.waren.reduce(function(s,w){return s+w.an*w.b*w.p},0));X.werk=L[0]?Math.round(L[0].e.wert*L[0].e.n):0;X.wn=L[0]?String(L[0].e.name).slice(0,30):'';X.orte=ri.orte|0;c.w=g.w;c.g=finde(inf.waren,function(w){return w.id===g.w}).g;if(!M.x.ein)M.p=[];return X}};
function leinenLeute(z,M){if(M.w&&M.w.t===heute(z))return M.w;var s=stadt(z,M.k),W={t:heute(z)},L;if(!s)return M.w=W;if(s.chef>=0&&geht('E25',z,{k:M.k,person:s.chef}))W.chef=s.chef;L=s.geb.slice().sort(function(a,b){return b.n-a.n||a.nr-b.nr});
 var f=wer(z,M.k,L,['E7','E25']),q=f&&wer(z,M.k,nach(L.filter(function(e){return e.nr!==f.nr}),['warehouse','market','bakery','mill']),['E26']);if(f&&q){W.f=f.nr;W.ft=f.typ;W.q=q.nr}return M.w=W}
var S2={id:'S2',thema:'leash',rang:4,titel:P+'leine.titel',findet:staedte('S2'),zettel:function(){return[]},mehr:LEINE,wege:[
 {id:'seat',name:P+'leine.w.seat',tage:25,kette:[['E26',{}],['E7',{}],['E34',{}],['E15',{a:'preis'}],['E25',{}]],bau:function(z,M){var W=leinenLeute(z,M),X=M.x;return W.chef!=null&&W.f!=null?[['E26',{person:W.q}],['E7',{person:W.f}],['E34',{person:W.f,mann:W.q}],platz('E15',X.gp[1],{a:'preis',w:X.gp[0]}),['E25',{person:W.chef}]]:null}},
 {id:'toll',name:P+'leine.w.toll',tage:30,selten:1,kette:[['E3',{}],['E13',{}],['E25',{}],['E15',{a:'preis'}]],bau:function(z,M){var W=leinenLeute(z,M),X=M.x;return W.chef!=null&&strassen(z,M.k)?[['E3',mit({},hof(z,M.k))],platz('E13',X.zoll),['E25',{person:W.chef}],platz('E15',X.gp[1],{a:'preis',w:X.gp[0]})]:null}},
 {id:'works',name:P+'leine.w.works',tage:28,kette:[['E1',{}],['E16',{}],['E13',{}],['E15',{a:'menge'}],['E11',{}]],bau:function(z,M){var X=M.x,B=gut(X.kauf)&&gut(X.leih)?hof(z,M.k,X.kauf.b)||hof(z,M.k):null;return B?[['E1',{betrieb:B,w:''}],platz('E16',X.leih),platz('E13',X.zoll),platz('E15',X.gm[1],{a:'menge',w:X.gm[0]}),platz('E11',X.kauf)]:null}}]};
S2.taugt=pruefer(S2);
// Welche Fäden halten heute? An der Welt gemessen, wo sie es selbst sagt: Gefallen des Herrschers, laufendes Recht, eigener Betrieb
function faeden(z,Z,L){var k=kette(z,Z.id),t=heute(z),R=[0,0,0,0],o=z.dwi&&z.dwi.o&&z.dwi.o[String(L.k)],e,g;if(!k)return R;if(L.x.chef!=null&&o&&o.gef&&(g=o.gef[L.x.chef])&&g[0]>0&&g[1]>t)R[0]=1;
 e=glied(k,'E15');if(e&&e.s&&e.s.ok&&t<e.s.t+D().gilde)R[1]=1;e=glied(k,'E13');if(e&&e.s&&e.s.ok&&t<=e.s.t+D().leine.tage)R[2]=1;if(besitz(z,Z.id)||k.g.some(function(x){return k.kette[x.i][0]==='E34'&&x.st===1}))R[3]=1;return R}
function besitz(z,id){var b=z.pm&&z.pm.z&&z.pm.z[id]&&z.pm.z[id].betr;return b!=null&&(z.heb&&z.heb.betr||[]).some(function(x){return x.id===b})}
function summe(R){return R.reduce(function(a,b){return a+b},0)}
S2.merke=function(z,M,Z,e){var W=leinenLeute(z,M);return{ruf:ruf(z,M.k),men:e.maenner,chef:W.chef,f:[0,0,0,0],n:0,h:0}};
S2.taeglich=function(z,Z,L){var t=heute(z),R;if(L.x.ft===t)return;L.x.ft=t;R=faeden(z,Z,L);R.forEach(function(v,i){L.x.f[i]+=v});L.x.n=Math.max(L.x.n,summe(R));if(summe(R)>=3)L.x.h++};
// Den Kredit rechnet das Glied sonst erst beim Aufräumen ab, also nach Zettel und Bericht. Darum hier, sobald alles steht (es merkt sich das selbst und zahlt kein zweites Mal)
function abrechnen(z,Z){var k=kette(z,Z.id),e=glied(k,'E16');if(e&&e.st<2&&e.s)KE().gliedVon('E16').ab(z,Object.assign({},k.c,k.kette[e.i][1],{ziel:Z.id}),e.s,'fertig')}
S2.kern=function(z,Z){var L=lauf(z,Z.id),k=kette(z,Z.id),e;if(!L||!k||k.i<k.kette.length||L.x.h<D().leine.halte)return 0;e=glied(k,'E13');return e&&e.st===1&&heute(z)<e.s.t+D().leine.tage+2?0:(abrechnen(z,Z),1)};
function lauf(z,id){return z.pm&&z.pm.l&&z.pm.l[id]||null}
S2.vortrag=function(z,M,L){var X=M.x,l=M.l,T=[],W=[['strasse',X.ein],['gilde',X.gild],['werk',X.werk]];
 T.push(tafel({art:'balken',titel:'leine.t1',einheit:'gold',werte:W.map(function(e){return{k:P+'leine.'+e[0],n:e[1],ehr:'w'}})},[satz('leine.s1',M),{ort:l.name,n:X.ein,m:X.gild}],W.reduce(function(b,e,i){return e[1]>W[b][1]?i:b},0),[['greasepalm','leine.r1'],['synergus','leine.r2']]));
 T.push(tafel({art:'balken',titel:'leine.t2',einheit:'days',werte:L.map(function(e){return{k:P+'leine.k.'+e.W.id,n:e.tage,ehr:'s'}})},[satz('leine.s2',M),{ort:l.name}],0,[['keeneye','leine.r3']]));
 T.push(tafel(karte(z,M,'leine.t3'),[satz('leine.s3',M),{ort:l.name}],0,[['bliss','leine.r4']]));
 return{titel:S2.titel,kurz:[satz('leine.kurz',M),{ort:l.name}],tafeln:T,wege:L.map(function(e){var id=e.W.id,g=[po('leine.g.drei',3,'wert','s'),po('leine.g.'+id,0,'wert','s')],p=[po('p.gold',e.preis,'gold','w'),po('leine.p.'+id,e.maenner,'men','w')],v=[po('leine.v.'+id,0,'wert','w'),po('v.plan',0,'wert','w')];
  if(id!=='seat')g.push(po('g.maut',hoch(e,X.zoll),'gold','s'));if(id==='works')g.push(po('g.ertrag',ertrag(z,X.kauf),'gold','s'));if(id==='seat')g.push(po('g.nichts',0,'wert','s'));return{id:id,name:e.W.name,tage:e.tage,gewinn:g,preis:p,verzicht:v}})}};
S2.stand=function(z,Z,L,M){var g=KO().gebucht(z,Z.id),x=L?L.x:{n:0,h:0,ruf:ruf(z,M?M.k:0)};return{faeden:band(z,L,M,[{art:'wert',id:'gold',k:P+'gold'}]),wirkung:[wi('leine.f',0,L?Math.max(x.n,summe(faeden(z,Z,L))):0,'wert','w','q.faeden'),wi('leine.h',0,Math.min(x.h,D().leine.halte),'days','w','q.halte'),wi('gold',0,g.ein-g.aus,'gold','b','q.gold'),rufW(z,L,M)]}};
S2.ernte=function(z,Z,L){abrechnen(z,Z);return Object.assign(ernte(z,Z,L),{f:L.x.f.slice()})};
S2.bericht=function(z,Z,B){var x=B.x||{},f=x.f||[0,0,0,0],T=[],hin=vorbei(Z,B),i=f.indexOf(Math.max.apply(null,f));
 T.push(tafel({art:'balken',titel:'leine.b1',einheit:'days',werte:['herr','gilde','strasse','werk'].map(function(e,j){return{k:P+'leine.'+e,n:f[j],ehr:'w'}})},['leine.bs1',{ort:x.name||'?',n:x.h|0}],i,[['keeneye','leine.r5']]));
 T.push(goldtafel(x,Z.weg));if(x.men)T.push(maenner(x));return{titel:S2.titel,kurz:[P+(hin?'e.hin':'leine.e.'+Z.weg+(x.tot?'.tot':'')),{ort:x.name||'?',n:x.h|0,t:x.tot|0}],tafeln:T,wege:[]}};

// ═════════ S4 The Generous Buyer ═════════
// Preis des Betriebs, wenn seine Hauptgruppe beim Faktor f steht: W = {g Wert der Gruppe bei Faktor 1, r Wert der übrigen Waren, m niedrigster Preis der übrigen, b Grundpreis der Ware}
function werkPreis(W,f){return GM().preise.betrieb({wert:W.g*f+W.r,pmin:Math.min(f,W.m),basis:1}).preis}
function werk(b,info){var W={},g={},R=[];b.aus.forEach(function(a){var w=finde(info.waren,function(e){return e.id===a[0]});if(!w){W.x=1;return}var e=g[w.g]=g[w.g]||{g:w.g,p:w.p,v:0,w:w.id,b:w.b,h:0};e.v+=a[1]*w.b;if(a[1]*w.b>e.h){e.h=a[1]*w.b;e.w=w.id;e.b=w.b}R.push(e)});if(W.x)return null;
 var h=R.sort(function(a,e){return e.v*e.p-a.v*a.p})[0],r=0,m=9;for(var n in g)if(n!==h.g){r+=g[n].v*g[n].p;m=Math.min(m,g[n].p)}return{w:h.w,gr:h.g,p:h.p,W:{g:r3(h.v),r:r3(r),m:r3(m),b:h.b}}}
var KAUF={kand:function(c,A,M){var s=D().kauf;return(A.info.betriebe||[]).map(function(b){var k=GM().preise.betrieb(b),w=werk(b,A.info);return w&&k.ertrag>0&&k.ertrag<=s.ertragMax&&k.preis<=s.preisMax&&b.pmin>=D().pleite&&b.pmin<=s.pmax&&(!M.x.typ||M.x.typ===b.typ)?{b:b,k:k,w:w}:null}).filter(Boolean).slice(0,6)},
 frag:function(c,A,M){if(!A.ri)return fragRi(c).concat([{n:'nb',art:'nachbarn',d:{k:c.k,max:3}}]);if(!A.a1)return fragOrt(c);if(A.q)return[];A.info=info(c,A);if(!A.info)return[];var da={},F=[],s=D().kauf;KAUF.kand(c,A,M).forEach(function(e){var g=e.w.gr;if(da[g]||F.length>7)return;da[g]=1;
   F.push({n:'b_'+g,art:'vorschau',d:{k:c.k,tage:s.buchTage,e:{art:'mode',g:g,plus:-s.minus,dauer:s.buchDauer}}})});if(F.length)A.q={};return F},
 akt:function(c,A,M){var X={},best=null,s=D().kauf;A.info=info(c,A);if(!A.info||!A.ri||!A.ri.gruppen)return{nein:'frage'};function q(n,g){var v=A[n+g]&&finde(A[n+g].gruppen,function(e){return e.id===g});return v&&v.jetzt>0?[v.mit/v.jetzt,v.ohne/v.jetzt]:null}
  KAUF.kand(c,A,M).forEach(function(e){var b=q('b_',e.w.gr),pb=b?werkPreis(e.w.W,e.w.p*b[0]):1e9,o=b?Math.min(e.k.preis,werkPreis(e.w.W,e.w.p*b[1])):e.k.preis,sp=o*s.billiger-pb;if(o<e.k.preis*s.billiger)return;if(!best||sp>best.sp)best={sp:sp,e:e,pb:pb,b:b?b[0]:1,o:o}});      // wo das Buch am meisten bewirkt; geht der Betrieb laut Vorschau auch ohne uns pleite, braucht er uns nicht
  if(!best)return{nein:'betrieb'};var e=best.e;X.typ=e.b.typ;X.n=String(e.b.name).slice(0,30);X.an=e.b.n;X.heut=e.k.preis;X.e=e.k.ertrag;X.p=e.w.p;X.W=e.w.W;X.pb=best.sp>=0?best.pb:0;X.qb=r3(best.b);X.ps=Math.ceil(GM().preise.betrieb({wert:e.b.wert*s.still,pmin:e.b.pmin,basis:1}).preis);var wm=finde(e.b.aus,function(a){return a[0]===e.w.w}),gi=akte('E15',{k:c.k,w:e.w.w,a:'menge'},A);X.pg=GM().preise.betrieb({wert:e.b.wert-wm[1]*e.w.W.b*e.w.p*D().gmenge,pmin:e.b.pmin,basis:1}).preis;if(gut(gi)&&gi.au<=D().gildeMax&&X.pg<=e.k.preis*s.billiger)X.gi=gi;X.nb=(Array.isArray(A.nb)?A.nb:[]).map(function(n){return n.k}).slice(0,2);c.w=e.w.w;c.g=e.w.gr;if(!M.x.typ)M.p=[];return X}};
// E11 mit dem angesagten Preis; Ertrag und Zahl der Betriebe aus dem Markt
function zumPreis(M,au){var X=M.x;return{au:au,e:X.e,b:X.typ,n:X.n,an:X.an,t:M.x.t}}
// Der Leiter eines Betriebs dieser Art (schläft heute keiner daheim, ein anderer, der für die Ware unterschreibt) und ob sich dort ein Unfall einrichten lässt
function leiterDort(z,M){if(M.w&&M.w.t===heute(z))return M.w;var s=stadt(z,M.k),W={t:heute(z)},e;if(!s)return M.w=W;e=wer(z,M.k,s.geb.filter(function(g){return g.typ===M.x.typ}),['E7'])||wer(z,M.k,nach(s.geb,['warehouse','market','mill']),['E7']);if(e&&geht('E28',z,{k:M.k,betrieb:M.x.typ}))W.f=e.nr;return M.w=W}
// Nicht aus der Lage: Sie behält die 16 größten Ziele, arm machen lässt sich ein Betrieb aber eher in kleineren Orten, deren Preis knapp über der Pleitegrenze liegt. Darum geht er die nächsten Orte im Ring reihum durch, drei am Tag
var NAH={key:'',L:[]};
function nahe(z){var w=z.wg||{},g=z.gla||{},key=[w.seed,w.gen,g.sx,g.sy,z.wg&&z.wg.ans?1:0].join(':'),R;if(NAH.key!==key||!NAH.L.length){R=root.AT3PMLAGE.ring(z);NAH={key:key,L:(R?R.k.slice(0,D().kauf.ring):[]).map(function(k){return{k:k,t:R.tage[k]}})}}return NAH.L}
function kaufOrte(Z,z){if(AUS||ruht(z))return[];var N=z.pm&&z.pm.nm||{},t=heute(z),B=belegt(z,'S4'),L=nahe(z),n=L.length,i,e;for(i=0;i<n;i++){e=L[(t*3+i)%n];if(!B[e.k]&&!(N[e.k]>t))return[{c:{k:e.k,w:'wheat',g:'crops'},wert:0,l:{name:name(z,e.k),tage:e.t}}]}return[]}
var S4={id:'S4',thema:'buyer',rang:4,titel:P+'kauf.titel',findet:kaufOrte,mehr:KAUF,zettel:function(){return[]},wege:[
 {id:'book',name:P+'kauf.w.book',tage:18,kette:[['E2',{}],['E1',{}],['E22',{}],['E11',{}]],bau:function(z,M){var B=M.x.pb?hof(z,M.k,M.x.typ)||hof(z,M.k):null;return B&&geht('E22',z,{k:M.k,g:M.c.g,s:D().kauf.dick})?[['E2',{betrieb:B.id,w:''}],['E1',{betrieb:B,w:''}],['E22',{s:D().kauf.dick,warten:D().kauf.buchTage}],platz('E11',zumPreis(M,M.x.pb))]:null}},
 {id:'guild',name:P+'kauf.w.guild',tage:20,selten:1,kette:[['E3',{}],['E15',{a:'menge'}],['E11',{}]],bau:function(z,M){return M.x.gi&&strassen(z,M.k)?[['E3',mit({},hof(z,M.k))],platz('E15',M.x.gi,{a:'menge',w:M.c.w}),platz('E11',zumPreis(M,M.x.pg))]:null}},
 {id:'still',name:P+'kauf.w.still',tage:16,kette:[['E7',{}],['E28',{}],['E11',{}]],bau:function(z,M){var W=leiterDort(z,M);return W.f!=null?[['E7',{person:W.f,betrieb:M.x.typ}],['E28',{betrieb:M.x.typ}],platz('E11',zumPreis(M,M.x.ps))]:null}}]};
S4.taugt=function(z,M){if(M.x.typ&&M.x.t==null)M.x.t=M.tz;if(M.x.typ&&BU()&&frei60(z)<M.x.e)return'genug';return pruefer(S4)(z,M)};
function frei60(z){var p=z.pm&&z.pm.betr||[],L=(z.heb&&z.heb.betr||[]).filter(function(b){return p.indexOf(b.id)>=0});return L.length>=D().deckel.betriebe?0:D().deckel.betriebJeTag-L.reduce(function(s,b){return s+b.ertrag},0)}
function ertrag(z,a){return Math.max(0,Math.min(a.e,frei60(z)))}
S4.kern=function(z,Z){return besitz(z,Z.id)?1:0};
function angesagt(M,id){return id==='book'?M.x.pb:id==='guild'?M.x.pg:M.x.ps}
S4.merke=function(z,M,Z,e){return{ruf:ruf(z,M.k),men:e.maenner,typ:M.x.typ,W:M.x.W,n:M.x.n,an:angesagt(M,e.W.id),e:M.x.e,heut:M.x.heut}};
// Was der Betrieb an diesem Tag auf dem offenen Markt kostete, aus dem Preis für 100 Stück im Verlauf. Eine Linie „ohne uns“ gibt es hier nicht: Der Marktkern nennt dem Spieler an solchen Orten immer den schlechteren von beiden Preisen, und fallen soll er ja
function offen(L,p){return werkPreis(L.x.W,p[1]/100/L.x.W.b)}
S4.vortrag=function(z,M,L){var X=M.x,l=M.l,T=[],p=M.p,j=letzte(p),am=L.map(function(e){return angesagt(M,e.W.id)}),min=Math.min.apply(null,am),q=X.qb,t=D().kauf.buchTage;
 T.push(tafel({art:'balken',titel:'kauf.t1',einheit:'gold',werte:[{k:P+'kauf.heute',n:X.heut,ehr:'w'},{k:P+'kauf.bald',n:min,ehr:'s'}]},[satz('kauf.s1',M),{b:X.n,n:X.heut,m:min}],1,[['greasepalm','kauf.r1'],['synergus','kauf.r2']]));
 if(X.pb)T.push(tafel({art:'verlauf',titel:'kauf.t2',einheit:'gold',reihen:[{k:P+'bisher',p:p.map(function(e){return[e[0],e[1]]}),ehr:'w'},{k:P+'mituns',p:[[j[0],j[1]],[j[0]+t,Math.round(j[1]*q)]],ehr:'s'}]},[satz('kauf.s2',M),{w:wort(M.c.w),n:j[1],m:Math.round(j[1]*q)}],1,[['keeneye','kauf.r3']]));
 T.push(tafel(karte(z,M,'kauf.t3'),[satz('kauf.s3',M),{ort:l.name,b:X.n}],0,[['bliss','kauf.r4']]));
 return{titel:S4.titel,kurz:[satz('kauf.kurz',M),{ort:l.name,b:X.n}],tafeln:T,wege:L.map(function(e){var id=e.W.id,g=[po('kauf.g.preis',angesagt(M,id),'gold','s'),po('kauf.g.statt',X.heut,'gold','w'),po('g.ertrag',ertrag(z,X),'gold','s')];
  return{id:id,name:e.W.name,tage:e.tage,gewinn:g,preis:[po('p.gold',e.preis,'gold','w'),po('kauf.p.'+id,e.maenner,'men','w')],verzicht:[po('kauf.v.'+id,0,'wert','w'),po('kauf.v.fest',0,'wert','w')]}})}};
S4.stand=function(z,Z,L,M){var g=KO().gebucht(z,Z.id),p=letzte(L&&L.p||[]),v=L?L.x.heut:M?M.x.heut:0,n=L&&p?offen(L,p):v,da=L&&besitz(z,Z.id);return{faeden:band(z,L,M,[{art:'ware',id:L?L.ware:M?M.c.w:'wheat',k:P+'ware'},{art:'wert',id:'gold',k:P+'gold'}]),
 wirkung:[wi('kauf.preis',v,n,'gold','w','q.werk'),wi('gold',0,g.ein-g.aus,'gold','b','q.gold'),wi('kauf.ertrag',0,da?werkVon(z,Z.id).ertrag:0,'gold','w',da?'q.unser':'q.nochnicht'),rufW(z,L,M)]}};
function werkVon(z,id){var b=z.pm.z[id].betr;return finde(z.heb.betr,function(x){return x.id===b})}
S4.ernte=function(z,Z,L){var p=letzte(L.p)||[0,0,0],k=kette(z,Z.id),e=glied(k,'E11'),t=e&&e.s?e.s.t:0,q=finde(L.p,function(x){return x[0]===t})||p,da=besitz(z,Z.id);return Object.assign(ernte(z,Z,L),{mu:offen(L,q),er:da?werkVon(z,Z.id).ertrag:0})};
S4.bericht=function(z,Z,B){var x=B.x||{},p=B.p||[],T=[],hin=vorbei(Z,B),v=p[0]||[0,0,0],q=p.reduce(function(a,e){return e[1]<a[1]?e:a},v);
 T.push(tafel({art:'balken',titel:'kauf.b1',einheit:'gold',werte:[{k:P+'kauf.erst',n:x.heut|0,ehr:'w'},{k:P+'kauf.markt',n:x.mu|0,ehr:'w'},{k:P+'kauf.wir',n:x.an|0,ehr:'w'}]},[hin?'kauf.bs1.hin':'kauf.bs1',{b:x.n||'?',n:x.an|0,m:x.heut|0,e:x.er|0}],2,[['greasepalm','kauf.r5']]));
 if(Z.weg==='book'&&p.length>=3)T.push(tafel({art:'verlauf',titel:'kauf.b2',einheit:'gold',reihen:[{k:P+'kauf.hundert',p:p.slice(-30).map(function(e){return[e[0],e[1]]}),ehr:'w'}]},['kauf.bs2',{n:v[1],m:q[1],t:q[0]}],0,[['synergus','kauf.r6']]));
 T.push(goldtafel(x,Z.weg));if(!hin&&x.er>0)letzte(T).satz=[P+'kauf.bs3',{m:(x.aus|0)-(x.ein|0),e:x.er,n:Math.ceil(((x.aus|0)-(x.ein|0))/x.er)}];if(x.tot)T[T.length>2?1:T.length]=maenner(x);return{titel:S4.titel,kurz:[P+(hin?'e.hin':'kauf.e.'+Z.weg+(x.tot?'.tot':'')),{ort:x.name||'?',b:x.n||'?',n:x.an|0,e:x.er|0,t:x.tot|0}],tafeln:T,wege:[]}};

// ═════════ S5 The Empty Road ═════════
var WEG={frag:LEINE.frag,akt:function(c,A,M){var ri=A.ri,s=D().weg,X={},w,G;A.info=info(c,A);if(!ri||!A.info||!ri.gruppen)return{nein:'frage'};if(!(ri.einfuhr>=s.einfuhr[0]&&ri.einfuhr<=s.einfuhr[1]))return{nein:'handel'};
  ['ditch','gate','clerk'].forEach(function(id){X[id]=maut(c.k,s[id][0],s[id][1],A)});X.sp=akte('E14',{k:c.k,t:s.sperre},A);if(!gut(X.ditch)||!gut(X.sp))return{nein:'handel'};w=einfuhrware(A);if(!w)return{nein:'handel'};
  G=(ri.gruppen||[]).filter(function(g){return g.ein>0&&g.p>0}).map(function(g){var q=finde(A.info.waren,function(e){return e.g===g.id});return[g.id,q?Math.round(g.ein*q.b*q.p):0]}).filter(function(g){return g[1]>0}).sort(function(a,b){return b[1]-a[1]}).slice(0,4);if(!G.length)G=[[w.g,Math.round(ri.einfuhr)]];
  X.ein=Math.round(ri.einfuhr);X.gr=G;c.w=w.w;c.g=w.g;if(!M.x.ein)M.p=[];return X}};
function torleute(z,M){if(M.w&&M.w.t===heute(z))return M.w;var s=stadt(z,M.k),W={t:heute(z)},e;if(!s)return M.w=W;if(s.chef>=0&&geht('E25',z,{k:M.k,person:s.chef}))W.chef=s.chef;e=wer(z,M.k,nach(s.geb,['market','warehouse','stable','inn','tavern']),['E6','E25']);if(e)W.tor=e.nr;return M.w=W}
var S5={id:'S5',thema:'road',rang:4,titel:P+'weg.titel',findet:staedte('S5'),zettel:function(){return[]},mehr:WEG,wege:[
 {id:'ditch',name:P+'weg.w.ditch',tage:30,selten:1,kette:[['E3',{}],['E4',{}],['E13',{}]],bau:function(z,M){return strassen(z,M.k)>1?[['E3',mit({},hof(z,M.k))],['E4',{frei:1}],platz('E13',M.x.ditch)]:null}},
 {id:'gate',name:P+'weg.w.gate',tage:24,kette:[['E1',{}],['E14',{}],['E13',{}]],bau:function(z,M){var B=hof(z,M.k);return B?[['E1',{betrieb:B,w:''}],platz('E14',M.x.sp,{warte:D().weg.sperre}),platz('E13',M.x.gate)]:null}},
 {id:'clerk',name:P+'weg.w.clerk',tage:26,kette:[['E6',{}],['E25',{}],['E13',{}]],bau:function(z,M){var W=torleute(z,M);return W.tor!=null&&W.chef!=null?[['E6',{person:W.tor}],['E25',{person:W.chef}],platz('E13',M.x.clerk)]:null}}]};
S5.taugt=pruefer(S5);
S5.merke=function(z,M,Z,e){return{ruf:ruf(z,M.k),men:e.maenner,ein0:M.x.ein,zu:0}};
function zuHeute(z,Z){var k=kette(z,Z.id),t=heute(z);return !!k&&k.g.some(function(e){if(!e.s||!e.s.ok)return false;return e.g==='E14'&&t<=e.s.t+D().weg.sperre||e.g==='E13'&&t<=e.s.t+mautTage(Z.weg)})}
function mautTage(w){return(D().weg[w]||D().weg.ditch)[0]}
S5.taeglich=function(z,Z,L){var t=heute(z);if(L.x.ft===t)return;L.x.ft=t;if(zuHeute(z,Z))L.x.zu++;var m=maut0(kette(z,Z.id));L.x.m=m};
function maut0(k){var e=glied(k,'E13');return e&&e.s?(e.s.ein|0)+(e.s.zw|0):0}
S5.kern=function(z,Z){var L=lauf(z,Z.id),e=glied(kette(z,Z.id),'E13');return L&&e&&e.st===1&&L.x.zu>=D().weg.zu&&heute(z)>e.s.t+mautTage(Z.weg)+1?1:0};
S5.vortrag=function(z,M,L){var X=M.x,l=M.l,T=[],G=X.gr,ma=L.map(function(e){return[e,X[e.W.id]]});
 T.push(tafel({art:'balken',titel:'weg.t1',einheit:'gold',werte:G.map(function(g){return{k:P+'gr.'+g[0],n:g[1],ehr:'w'}})},[satz('weg.s1',M),{ort:l.name,n:X.ein}],0,[['keeneye','weg.r1'],['greasepalm','weg.r2']]));
 T.push(tafel(karte(z,M,'weg.t2'),[satz('weg.s2',M),{ort:l.name}],0,[['bliss','weg.r3']]));
 T.push(tafel({art:'balken',titel:'weg.t3',einheit:'gold',werte:ma.map(function(e){return{k:P+'weg.k.'+e[0].W.id,n:hoch(e[0],e[1]),ehr:'s'}})},[satz('weg.s3',M),{n:D().deckel.jeTag}],0,[['synergus','weg.r4']]));
 return{titel:S5.titel,kurz:[satz('weg.kurz',M),{ort:l.name}],tafeln:T,wege:L.map(function(e){var id=e.W.id,n=D().weg[id][0]+(id==='gate'?D().weg.sperre:0),g=[po('weg.g.tage',n,'days','s'),po('g.maut',hoch(e,X[id]),'gold','s')];g.push(po('weg.g.'+id,0,'wert','s'));
  return{id:id,name:e.W.name,tage:e.tage,gewinn:g,preis:[po('p.gold',e.preis,'gold','w'),po('weg.p.'+id,e.maenner,'men','w')],verzicht:[po('weg.v.'+id,0,'wert','w'),po('v.deckel',D().deckel.jeTag,'gold','w')]}})}};
S5.stand=function(z,Z,L,M){var g=KO().gebucht(z,Z.id),x=L?L.x:{zu:0};return{faeden:band(z,L,M,[{art:'ware',id:L?L.ware:M?M.c.w:'wheat',k:P+'ware'},{art:'wert',id:'gold',k:P+'gold'}]),wirkung:[wi('weg.zu',0,x.zu|0,'days','w','q.weg'),wi('weg.maut',0,L?maut0(kette(z,Z.id)):0,'gold','w','q.maut'),wi('gold',0,g.ein-g.aus,'gold','b','q.gold'),rufW(z,L,M)]}};
S5.ernte=function(z,Z,L){return Object.assign(ernte(z,Z,L),{m:maut0(kette(z,Z.id))})};
S5.bericht=function(z,Z,B){var x=B.x||{},p=B.p||[],T=[],hin=vorbei(Z,B),h=p.slice(1).reduce(function(a,e){return !a||e[1]/e[2]>a[1]/a[2]?e:a},null)||[0,0,0];
 if(p.length>=3)T.push(tafel({art:'verlauf',titel:'weg.b1',einheit:'gold',reihen:[{k:P+'mituns1',p:p.slice(-30).map(function(e){return[e[0],e[1]]}),ehr:'w'},{k:P+'ohneuns',p:p.slice(-30).map(function(e){return[e[0],e[2]]}),ehr:'s'}]},[h[1]>=h[2]*1.02?'weg.bs1':'weg.bs1.flach',{w:wort(B.ware||x.ware),n:h[1],m:h[2],t:x.zu|0}],0,[['synergus','weg.r5']]));
 T.push(goldtafel(x,Z.weg));if(x.men)T.push(maenner(x));return{titel:S5.titel,kurz:[P+(hin?'e.hin':'weg.e.'+Z.weg+(x.tot?'.tot':'')),{ort:x.name||'?',n:x.zu|0,m:x.m|0,t:x.tot|0}],tafeln:T,wege:[]}};

// ── Gemeinsames für Zettel und Berichte ──
// So viel kommt aus Maut höchstens zurück: der Deckel des Auftragsbuchs, dieselbe Rechnung
// Vorher weiß niemand, wie viele Händler umkehren: Gemessen kam zwischen einem Zwanzigstel und allem herein (tests/at3-pm8.cjs). Darum nennt er nur die Obergrenze: die gerechnete Maut oder den Deckel des Auftragsbuchs
function hoch(e,a){return Math.min(a.e,Math.floor(e.preis*D().deckel.rueck))}
function ruf(z,k){var S=hol('AT3STADTRUF','stadtruf.js'),r=S&&S.antwort(z,{orte:[k]}).orte[k];return r?Math.round(r.p):0}
function rufW(z,L,M){var r=ruf(z,L?L.k:M?M.k:0),v=L?L.x.ruf|0:r;return wi('ruf',v,r,'wert','w',r===v?'q.ruf0':'q.ruf')}
function band(z,L,M,F){return[{art:'stadt',id:String(L?L.k:M?M.k:0),k:String(L?L.x.name:M?M.l.name:'?').slice(0,18)}].concat(F)}
function vorbei(Z,B){return Z.wie==='hinfaellig'||B.wie==='hinfaellig'}
function karte(z,M,t){var N=hol('AT3REISEN','reisen.js'),A=z.wg.ans,R=N&&N.netz?N.netz():null,nb=M.x.nb||nachbarn(z,M.k),L=[M.k].concat(nb).map(function(k){var e={k:A.orte[k]&0xffffff,name:name(z,k)};if(R&&R.pkt&&k*2+1<R.pkt.length){e.x=Math.round(R.pkt[k*2]);e.y=Math.round(R.pkt[k*2+1])}return e});
 L.push({k:Math.floor(z.gla.sx/1024)+Math.floor(z.gla.sy/1024)*GW,name:P+'ludus',x:Math.round(z.gla.sx),y:Math.round(z.gla.sy)});return{art:'karte',titel:t,orte:L,wege:nb.map(function(_,i){return[i+1,0]}).concat([[L.length-1,0]])}}
function nachbarn(z,k){var N=hol('AT3REISEN','reisen.js'),R=N&&N.netz?N.netz():null,L=[],n=z.wg.ans.kopf[0];if(!R||!R.ab)return L;for(var j=R.ab[k];j<R.ab[k+1]&&L.length<4;j++){var e=R.ka[j],a=R.kanten[e*4],b=R.kanten[e*4+1],o=a===k?b:a;if(o>=0&&o<n&&o!==k&&L.indexOf(o)<0)L.push(o)}return L}
function ernte(z,Z,L){var k=kette(z,Z.id),g=KO().gebucht(z,Z.id),zw=0,tot=0;(k?k.g:[]).forEach(function(e){if(e.s)zw+=e.s.zw|0});(k&&k.c.ids||[]).forEach(function(p){var m=z.gla&&z.gla.per[p];if(!m||!m.g||m.g.dead)tot++});
 return{zw:zw,tot:tot,ein:g.ein,aus:g.aus,ware:L.ware,ers:k&&k.g.some(function(e){return e.e===1})?1:0,aus1:k?k.aus:''}}
function goldtafel(x,w){var n=(x.ein|0)-(x.aus|0);return tafel({art:'balken',titel:'b.gold',einheit:'gold',werte:[{k:P+'bezahlt',n:x.aus|0,ehr:'b'},{k:P+'kam',n:x.ein|0,ehr:'b'},{k:P+'mittler',n:x.zw|0,ehr:'w'}]},[x.zw>0?'bs.zw':n>=0?'bs.gut':'bs.gold',{n:x.zw|0,m:Math.abs(n)}],x.zw>0?2:0,[['greasepalm','b.r1']])}
function maenner(x){return tafel({art:'balken',titel:'b.men',einheit:'men',werte:[{k:P+'los',n:x.men|0,ehr:'w'},{k:P+'heim',n:(x.men|0)-(x.tot|0),ehr:'w'}]},[x.tot?'bs.tot':x.ers?'bs.ers':'bs.men',{n:x.tot|0,m:x.men|0}],1,x.tot?[]:[['keeneye','b.r2']])}

[S2,S4,S5].forEach(function(S){if(KE())KE().strategie(S)});
var API={AUS:AUS,S:[S2,S4,S5],_:{werk:werk,strassen:strassen,fragOrt:function(k){return fragOrt({k:k})},info:info,D:D,werkPreis:werkPreis,faeden:faeden,stadt:stadt,besitz:besitz}};if(NODE)module.exports=API;root.AT3PMS2=API;
})(typeof self!=='undefined'?self:globalThis);
