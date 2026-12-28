// WAS DIE DATEI TUT: FI2 (FINANZEN_FAHRPLAN.md): The Books, die Finanzübersicht (self.L4FINANZBUCH): Überblick, eine Quelle mit Einfällen, „What if…“, „What We Could Do“. The Trades und Cut or Feed liegen in finanzen/sektoren.js.
// · Die Seite rechnet nichts Eigenes: Summen, Trend, Prognose, Sektoren und Geldfluss kommen von AT3FINANZRAT (FI3), Tage und Kasse von AT3KASSENBUCH (FI1), Einfälle von AT3MASSNAHMEN (FI7), Räte von AT3FINANZTIPP (FI12), genau im Format der Schnittstelle.
// · neu(wurzel, D) → {geh(seite, id), zurueck(), zu(), takt()}. D = {kasse, tage, quellen: QUELLEN, rat: AT3FINANZRAT, fehler (Anteile, freiwillig), massnahmen(quelle), laufend, tipps(bild, tage), akte, texte, stand: Bühne aus L4FINANZSTAND.neu, grund(ort) → {c, x, y} (ort = 'chair' für den Stand, sonst die Kennung der Quelle; x, y = Fußpunkt im Bild), los(befehl, daten), zu()}
// · Gezeichnet wird einmal beim Öffnen (Aufbau höchstens 0,8 s), danach stehen alle Zahlen still. Nur die Bühne lebt weiter, 20 Bilder je Sekunde, und nur solange sie zu sehen ist. „Bewegung reduzieren“ = Standbild.
// · Farbe nie allein: immer Wort und Vorzeichen, zu jedem Schaubild eine Tabelle für Vorlesehilfen.
// · FI8: Im Spiel lädt diese Datei finanzen/szenen.js nach. Danach kommen die Karten der Einfälle frisch aus dem Weltkern (gemessene Zahlen), der Knopf löst aus, Stop it beendet, und unter der Quelle steht vorher und nachher aus dem
//   eigenen Kassenbuch (MEASURED). Ohne szenen.js (?fi8=0, Prüfseite finanzen/probe.html) bleibt alles wie in FI2 und FI4.
(function(root){
'use strict';
var D0=root.document,API=root.L4FINANZBUCH={seiten:{}},IN='var(--ein)',OUT='var(--aus)';
function z(n){return Math.round(Math.abs(n)).toLocaleString('en-US')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o&&o[k]!==undefined?o[k]:m})}
function rund(n){var a=Math.abs(n),s=a>=100000?1000:a>=2000?100:a>=200?10:1;return Math.round(n/s)*s}
function kurz(n){var a=Math.abs(n);return a>=1e6?(n/1e6).toFixed(a<1e7?1:0).replace('.0','')+'M':a>=1000?(n/1000).toFixed(a<1e4&&n%1000?1:0)+'k':String(n)}
// ══════ Zeichen: 12 × 12 Punkte, je Quelle oder je Sektor ══════
var FARBE={o:'#24140a',g:'#d8a634',G:'#ffe48a',r:'#8e1f2a',R:'#d8485a',b:'#6d4a2a',B:'#a57a48',s:'#77797a',S:'#d4d4c8',w:'#f6ecd0',W:'#c8b98a',k:'#dca37c',K:'#a86d50',v:'#5a7230',p:'#642048',P:'#9a4478',u:'#3a4a72'},Z={
arena:'....rrrr....|...rRRrrr...|..orRrrrro..|.ossssssso..|.oSSssssso..|.oSoooooso..|.oSokoKoso..|.oSokkKoso..|.oSookooso..|.oSs.o.sso..|.oso...oso..|.ooo...ooo..',
stand:'.........oo.|........oSSo|.......oSSo.|......oSSo..|.....oSSo...|.oo.oSSo....|.ogoSSo.....|..ogSo......|..ooggo.....|.obo.ogo....|obo...oo....|.o..........',
grom:'............|.oooooooooo.|oSSSSSSSSSo.|.osssssssSSo|..osssssso..|....osso....|....osso....|...osssso...|..osssssso..|.obBBBBBBbo.|.obbbbbbbbo.|.oooooooooo.',
leute:'....oooo....|...obbbbo...|...okkkKo...|...okokoo...|...okkkKo...|....okKo....|..oookkooo..|.okkkkkkKKo.|.oksssssskKo|.okkkkkkkKo.|..oBBBBBBo..|..oooooooo..',
maler:'oooooooooooo|ogGGGGGGGGgo|ogwwwwwwwwgo|ogwwbbbwwwgo|ogwbkkKwwwgo|ogwbkkKwwwgo|ogwwkkwwwwgo|ogwrrrrrwwgo|ogrrRrrrrwgo|oggggggggggo|oooooooooooo|............',
musik:'..........oo|.........obo|........obo.|.......obo..|..oooowbo...|.oBBBBwo....|oBBooBBBo...|oBBooBBBo...|oBBBBBBbo...|oBWWWWBbo...|.obBBbbo....|..ooooo.....',
nacht:'....oooo....|..ooGGoo....|.oGGGo......|.oGGo.....G.|oGGo.....G.G|oGGo......G.|oGGo........|oGGGo.....oo|.oGGGo...oGo|.oGGGGoooGo.|..ooGGGGGo..|....ooooo...',
raub:'.....R......|....RGr.....|...rGGRr....|...RGGGR....|....oGo.....|....obo.....|.oooooooooo.|.obBBBBBBbo.|.oggggggggo.|.obBBoGBBbo.|.obBBooBBbo.|.oooooooooo.',
kram:'............|...oo..oo...|..owwoowwo..|..owwwwwWo..|..owwwwwWo..|..owwwwWWo..|...owwwWo...|...owwoWo...|...owo.oo...|...owo.oWo..|....o..oWo..|........o...',
diebe:'............|....o.o.....|...okokoo...|...okokoko..|...okokoko..|.o.okkkkko..|okookkkkKo..|okkkkkkkKoo.|.okkkkkKogGo|..okkKKoGGgo|...ooooogGgo|........ooo.',
tote:'...oooooo...|..owwwwwwo..|.owwwwwwwWo.|.owoowwoowo.|.owoowwoowo.|.owwwoowwWo.|..owwwwwWo..|..owowowoo..|...owowowo..|...ooooooo..|............|............',
koepfe:'...oooooo...|..obbbbbbo..|.obkkkkKKbo.|.obkkkkkKbo.|.obkookooKo.|..okkkkkKo..|..okkooKKo..|..okoooKKo..|...okkkKo...|....orRo....|...R.r..r...|......R.....',
hehler:'............|............|.oooooooooo.|oppppppppppo|oPPwwPPwwPpo|oPwoowPwoowo|opPwwPPwwPpo|.opppooPppo.|..ooo..ooo..|............|............|............',
sand:'...oooooo...|.ooWWWWWWoo.|oWWoooooooWo|oWoGGGGGGgoo|oWoGGrGGGgoo|oWoGGGGoGgoo|oWWogggggooo|ooWWWWWWWWoo|obobobobobbo|obobobobobbo|.oooooooooo.|............',
vieh:'oo........oo|owo......owo|.owoooooowo.|..obbbbbbo..|.obbBBBBbbo.|.obBoBBoBbo.|..obBBBBbo..|..okkkkkko..|..okokkoko..|..okkkkkKo..|...oooooo...|............',
plaene:'............|oooooooooooo|owWwwwwwwWwo|owwWwwwwWwwo|owwwWwwWwwwo|owwwwrRwwwwo|owwwWrrWwwwo|owwWwwwwWwwo|owWwwwwwwWwo|oooooooooooo|............|............',
alt:'...oooooo...|..ogGGGGgo..|.ogGooooGgo.|.oGGGGGoGGo.|.oGGGGooGGo.|.oGGGooGGGo.|.oGGGooGGGo.|.ogGGGGGGgo.|.oggGooGggo.|..oggggggo..|...oooooo...|............'},ZS={eisen:'grom',raubgut:'hehler',kunst:'musik',reste:'tote'},ZC={};
function zeichen(id,sektor){var k=Z[id]?id:ZS[id]||(Z[sektor]?sektor:ZS[sektor]||'alt');if(!ZC[k]){var c=D0.createElement('canvas');c.width=c.height=12;var g=c.getContext('2d');Z[k].split('|').forEach(function(r,y){for(var x=0;x<12;x++)if(FARBE[r[x]]){g.fillStyle=FARBE[r[x]];g.fillRect(x,y,1,1)}});ZC[k]=c.toDataURL()}return'<img class="fi-ic" alt="" src="'+ZC[k]+'">'}
var FASER='';function faser(){if(FASER)return FASER;var c=D0.createElement('canvas');c.width=c.height=96;var g=c.getContext('2d'),u=11,r=function(){return(u=u*16807%2147483647)/2147483647};for(var i=0;i<130;i++){g.fillStyle=['rgba(110,70,24,.10)','rgba(255,250,220,.30)','rgba(110,70,24,.06)'][i%3];g.fillRect(r()*48*2|0&~1,(r()*48|0)*2,i%4?2:6,2)}return FASER='url('+c.toDataURL()+')'}

// ══════ FI8: Einfälle zum Antippen ══════
API.ideen=(function(){var s=D0.currentScript,u=s&&s.src||'';if(!root.L4||!u||/[?&]fi8?=0(?![0-9])/.test(root.location&&root.location.search||''))return Promise.resolve(null);
 return new Promise(function(ok){var e=D0.createElement('script');e.src=u.replace(/buch\.js/,'szenen.js');e.onload=function(){var X=root.L4FINANZSZENEN;if(!X)return ok(null);X.bereit.then(function(b){ok(b?X:null)})};e.onerror=function(){ok(null)};D0.head.appendChild(e)})})();
// Gold je Tag, ehrlich gerundet: unter 10 zwei Stellen, unter 100 eine, sonst ganz
function klein(n){var a=Math.abs(n);return a>=100?z(a):String(+a.toFixed(a>=10?1:2))}
// Platzhalter einer Karte aus den gemessenen Zahlen (liste() in massnahmen.js)
function kartenZahlen(m){var Z=m.zahlen||{},N=Z.neben||{},o={g:klein(m.gewinn),o:klein(Z.ohne||0),p:klein(Z.preis||0),e:klein(m.preis),r:klein(Z.rest||0),pm:klein(Z.pm||0),t:m.tage,n:m.nebenTage},k;for(k in N){o['d_'+k]=klein(N[k][0]);o['o_'+k]=(N[k][1]<0?'−':'')+klein(N[k][1]);var s=N[k][0]+N[k][1];o['s_'+k]=(s<-.004?'−':'')+klein(s)}return o}
// Bisher, aus dem Kassenbuch: Mittel der vollen Tage nach dem Befehl. verzug 1 = das Gold kommt erst am nächsten Morgen in die Kasse (Topf, Schalen), dann zählt der heutige Morgen schon mit. Gleiche Tage wie nach in massnahmen.js
function bisher(tage,q,mass,ab,bis,verzug){var s=0,n=0,h=tage.length?tage[tage.length-1].tag:0;tage.forEach(function(t){if(t.tag<=ab+verzug||(verzug?t.tag>bis+verzug:t.tag>=h||t.tag>=bis))return;var e=t.q[q];s+=e?e[mass]:0;n++});return n?s/n:null}
// Bezahlt: Tageslohn und Einmalpreis stehen fest, der Preis je Bild ist, was unter 'massnahme' sonst noch gebucht wurde
function bezahlt(a,E,tage){var P={};E.liste.forEach(function(m){P[m.id]=m});function fest(x){var m=P[x.id];if(!m)return 0;return m.preisJe==='einmal'?m.preis:m.preisJe==='tag'?m.preis*Math.min(m.tage,x.bis-x.ab+(x.stopp?1:0)):0}
 var m=P[a.id];if(!m||m.preisJe!=='bild')return fest(a);var s=0;tage.forEach(function(t){if(t.tag>=a.ab&&t.tag<=a.bis&&t.q.massnahme)s+=t.q.massnahme[1]});E.akte.concat(E.laufend).forEach(function(x){if(x.id===a.id)return;var y=P[x.id];if(!y)return;if(y.preisJe==='einmal'){if(x.ab>=a.ab&&x.ab<=a.bis)s-=y.preis}else if(y.preisJe==='tag'){var u=Math.min(a.bis,x.bis-1)-Math.max(a.ab,x.ab)+1;if(u>0)s-=u*y.preis}});return Math.max(0,s)}
API._fi8={klein:klein,kartenZahlen:kartenZahlen,bisher:bisher,bezahlt:bezahlt};

API.neu=function(wurzel,D){
 var ID=null,X8=null,WART=false,MELD='';      // FI8: Antwort des Weltkerns, Leitung, Befehl unterwegs, Satz unter den Knöpfen
 var T=D.texte.seite,TQ=D.texte.quellen,TS=D.texte.sektoren,B=D0.createElement('div'),pfad=[],offen=true,spanne=7,cache={},wahl=null,ohne={},raf=0,vorher=0,cv=null,cg=null,sicht=true,PLATZ={},ruhig=root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches;
 B.className='fi';B.setAttribute('role','dialog');B.setAttribute('aria-label',T.books);B.style.setProperty('--faser',faser());wurzel.appendChild(B);
 var QS={};D.quellen.forEach(function(q){QS[q.id]=q});
 var S={D:D,T:T,z:z,esc:esc,fuell:fuell,rund:rund,kurz:kurz,zeichen:zeichen,IN:IN,OUT:OUT,
  bild:function(n){n=n||spanne;return cache[n]||(cache[n]=D.rat.bild(D.tage,D.kasse,{tage:n,fehler:D.fehler}))},
  spanne:function(){return spanne},gezaehlt:function(){return Math.min(spanne,D.tage.length)},
  name:function(id){return TQ[id]?TQ[id][0]:id},satz:function(id){return TQ[id]?TQ[id][1]:''},sektor:function(id){return QS[id]?QS[id].sektor:'sonst'},
  quelle:function(b,id){return b.quellen.filter(function(q){return q.id===id})[0]||{id:id,ein:0,aus:0,trend:null,gleich:0}},
  stempel:function(a){return'<span class="fi-stempel '+a+'">'+D.texte.stempel[a]+'</span>'},
  trend:function(t,gleich){return t===null||t===undefined?'':gleich?'<span aria-label="'+T.same+'">'+T.same+'</span>':'<span aria-label="'+(t>0?'up ':'down ')+z(t)+'">'+(t>0?'▲':'▼')+' '+(Math.abs(t)>=1e5?kurz(Math.round(Math.abs(t)/1e3)*1e3):z(t))+'</span>'},
  // in Listen ab einer Million gekürzt, die genaue Zahl steht auf der Seite der Quelle
  knapp:function(n){return Math.abs(n)>=1e6?kurz(Math.round(Math.abs(n)/1e5)*1e5):z(n)},
  // eine Zeile: Zeichen, Name, Balken ab null im gemeinsamen Maßstab, Betrag mit Vorzeichen, Trend
  reihe:function(o){return'<button class="fi-reihe" data-geh="'+o.geh+'" data-id="'+o.id+'">'+zeichen(o.id,S.sektor(o.id))+'<span>'+esc(o.name)+'<span class="fi-balken" aria-hidden="true"><i class="'+(o.aus?'aus':'')+'" style="width:'+Math.min(100,100*o.gold/Math.max(1,o.max)).toFixed(1)+'%"></i></span></span><b>'+(o.aus?'−':'+')+S.knapp(o.gold)+'</b><span class="fi-re">'+(o.trend||'')+'</span><span class="fi-klein" aria-hidden="true">›</span></button>'},
  seg:function(){return'<div class="fi-seg" role="group">'+[7,30,60].map(function(n,i){return'<button data-tage="'+n+'" aria-pressed="'+(n===spanne)+'" aria-label="'+n+' days">'+T.days[i]+'</button>'}).join('')+'</div>'},
  tabelle:function(k,R){return'<table class="fi-sr"><caption>'+T.table+'</caption><tr>'+k.map(function(e){return'<th>'+esc(e)+'</th>'}).join('')+'</tr>'+R.map(function(r){return'<tr>'+r.map(function(e){return'<td>'+esc(e)+'</td>'}).join('')+'</tr>'}).join('')+'</table>'},
  karte:function(inh,kl){return'<section class="fi-pap '+(kl||'')+'">'+inh+'</section>'},
  kopf:function(t,r){return'<div class="fi-zeile"><h2>'+t+'</h2>'+(r||'')+'</div>'},
  achse:achse};
 function lang(n){return n===1?T.dayOne:fuell(T.daysLong,{n:n})}S.lang=lang;
 // ── glatte Werte für Achsen ──
 function achse(lo,hi,n){var sp=Math.max(1,hi-lo),r=sp/n,p=Math.pow(10,Math.floor(Math.log(r)/Math.LN10)),s=[1,2,2.5,5,10].map(function(m){return m*p}).filter(function(v){return v>=r&&v>=1&&v===Math.round(v)})[0]||Math.max(1,p*10),A=[];for(var v=Math.ceil(lo/s)*s;v<=hi+.001;v+=s)A.push(v);return A}
 // ── Verlauf: Kasse je Tag als Stufen aus Münzgold, Prognose gestrichelt mit Band ──
 S.verlauf=function(b,zweite,hoch){var V=b.verlauf.slice(-14),W=360,H=hoch||150,re=46,n=V.length,P=b.prognose,A=V.map(function(e){return e[1]});if(P)A.push(P.gold-P.minus,P.gold+P.plus);if(zweite)A.push(zweite.gold);var hi=Math.max.apply(0,A),lo=Math.min.apply(0,A);var eng=Math.max(20,hi*.04);if(hi-lo<eng){hi+=eng/2;lo=Math.max(0,lo-eng/2)}/* FI4: flache Linie bei großer Kasse (alter Spielstand) bekam dreimal denselben Achsenstrich */var pad=(hi-lo)*.1;lo=Math.max(0,lo-pad);hi+=pad;
  var x0=4,xs=(W-re-x0)/(13+(P?7:0)),y=function(v){return Math.round((8+(hi-v)/(hi-lo)*(H-34))/2)*2},x=function(i){return Math.round((x0+(13-(n-1)+i)*xs)/2)*2},o='',L=achse(lo,hi,H<130?2:3),grund=H-22;
  L.forEach(function(v){o+='<rect x="0" y="'+y(v)+'" width="'+(W-re)+'" height="1" fill="#c4aa74"/><text x="'+(W-re+5)+'" y="'+(y(v)+5)+'">'+kurz(v)+'</text>'});
  var fl='',li='';for(var i=0;i<n;i++){var a=x(i),e=i<n-1?x(i+1):a+2,h=y(V[i][1]),h2=i<n-1?y(V[i+1][1]):h,k=Math.max(1,Math.ceil((e-a)/4));if(i===n-1)break;for(var q=0;q<k;q++){var yy=Math.round((h+(h2-h)*q/k)/2)*2,xx=a+q*4,w=Math.min(4,e-xx);fl+='<rect x="'+xx+'" y="'+yy+'" width="'+w+'" height="'+(grund-yy)+'"/>';var yn=Math.round((h+(h2-h)*(q+1)/k)/2)*2;li+='<rect x="'+xx+'" y="'+Math.min(yy,yn)+'" width="'+w+'" height="'+(Math.abs(yn-yy)+3)+'"/>'}}
  o+='<g fill="'+IN+'" opacity=".16">'+fl+'</g><g class="q" fill="'+IN+'">'+li+'</g>';
  var xe=x(n-1),ye=y(V[n-1][1]);
  if(P){var x7=Math.round((x0+20*xs)/2)*2,strich=function(ziel,f,band){var s='';for(var q=0;q<=(x7-xe)/4;q++){var u=q*4/(x7-xe),yy=Math.round((ye+(y(ziel)-ye)*u)/2)*2;if(band){var t=Math.round((ye+(y(P.gold+P.plus)-ye)*u)/2)*2,u2=Math.round((ye+(y(Math.max(0,P.gold-P.minus))-ye)*u)/2)*2;s+='<rect x="'+(xe+q*4)+'" y="'+t+'" width="4" height="'+Math.max(1,u2-t)+'"/>'}else if(q%4<2)s+='<rect x="'+(xe+q*4)+'" y="'+(yy-1)+'" width="4" height="3"/>'}return'<g fill="'+f+'"'+(band?' opacity=".2"':'')+'>'+s+'</g>'};
   o+=strich(0,IN,1)+strich(P.gold,zweite?'#8a7a5a':IN);if(zweite)o+=strich(zweite.gold,OUT)+'<rect x="'+(x7-3)+'" y="'+(y(zweite.gold)-3)+'" width="8" height="8" fill="'+OUT+'"/>';o+='<text x="'+x7+'" y="'+(H-3)+'" text-anchor="middle">'+T.plus7+'</text>'}
  // heute: eine Münze
  o+='<g><rect x="'+(xe-6)+'" y="'+(ye-5)+'" width="13" height="11" fill="#24140a"/><rect x="'+(xe-4)+'" y="'+(ye-7)+'" width="9" height="15" fill="#24140a"/><rect x="'+(xe-4)+'" y="'+(ye-5)+'" width="9" height="11" fill="#e8b93e"/><rect x="'+(xe-4)+'" y="'+(ye-5)+'" width="9" height="3" fill="#ffe48a"/><rect x="'+(xe-1)+'" y="'+(ye-3)+'" width="3" height="7" fill="#a8761a"/></g>';
  var links=xe>120;if(!zweite)o+='<text class="f" x="'+(links?xe-10:xe+10)+'" y="'+Math.max(14,ye-10)+'" text-anchor="'+(links?'end':'start')+'">'+z(V[n-1][1])+'</text>';
  o+='<text x="'+x(0)+'" y="'+(H-3)+'">'+(n>3?fuell(T.day,{d:V[0][0]}):'')+'</text><text x="'+xe+'" y="'+(H-3)+'" text-anchor="middle">'+T.now+'</text>';
  return'<svg class="fi-bild" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+o+'</svg>'+S.tabelle([T.day.replace('{d}',''),T.gold],V.map(function(e){return[e[0],z(e[1])]}).concat(P?[[T.plus7,'~ '+z(rund(P.gold))]]:[]))};
 // ── Säulen je Tag als Münztürme: Einnahme nach oben, Ausgabe nach unten ──
 S.saeulen=function(id){var A=D.tage.slice(-14).map(function(t){var q=t.q[id]||[0,0];return[t.tag,q[0],q[1]]}),W=360,li=38,H=118,me=Math.max.apply(0,A.map(function(e){return e[1]})),ma=Math.max.apply(0,A.map(function(e){return e[2]})),beide=me&&ma,Hn=H-24,un=ma?(beide?Hn*ma/(me+ma):Hn-6):0,y0=Math.round((beide?Hn-un:ma?6:Hn)/2)*2,m=Math.max(me,ma,1),sk=(beide?Hn*me/(me+ma):Hn-6)/Math.max(1,me||m)*.96,sk2=ma?un/ma*.96:0;if(beide)sk=sk2=Math.min(sk,sk2);if(!me)sk2=(Hn-6)/ma*.96;
  var o='',br=(W-li)/Math.max(7,A.length),bw=Math.max(8,Math.floor(br*.74/2)*2);achse(0,me,2).forEach(function(v){if(!v)return;var y=y0-v*sk;o+='<rect x="'+li+'" y="'+Math.round(y)+'" width="'+(W-li)+'" height="1" fill="#c4aa74"/><text x="'+(li-5)+'" y="'+(y+5)+'" text-anchor="end">'+kurz(v)+'</text>'});if(ma)achse(0,ma,2).forEach(function(v){if(!v)return;var y=y0+v*sk2;o+='<rect x="'+li+'" y="'+Math.round(y)+'" width="'+(W-li)+'" height="1" fill="#c4aa74"/><text x="'+(li-5)+'" y="'+(y+5)+'" text-anchor="end">'+kurz(v)+'</text>'});
  A.forEach(function(e,i){var x=Math.round((li+4+i*br)/2)*2,f=function(g,s,c,c2,dr){var h=Math.max(g?3:0,Math.round(g*s/2)*2),q='';if(!h)return'<rect x="'+x+'" y="'+(y0-1)+'" width="'+bw+'" height="2" fill="'+c+'"/>';q='<g class="w"><rect x="'+x+'" y="'+(dr?y0:y0-h)+'" width="'+bw+'" height="'+h+'" fill="'+c+'"/><rect x="'+x+'" y="'+(dr?y0+h-3:y0-h)+'" width="'+bw+'" height="3" fill="'+c2+'"/>';for(var k=6;k<h-1;k+=6)q+='<rect x="'+x+'" y="'+(dr?y0+k-1:y0-k)+'" width="'+bw+'" height="1" fill="#24140a" opacity=".32"/>';return q+'</g>'};if(e[1]||!e[2])o+=f(e[1],sk,me?IN:ma?OUT:IN,'#e0a048',0);if(e[2])o+=f(e[2],sk2,OUT,'#5a94c4',1)});
  o+='<rect x="'+li+'" y="'+y0+'" width="'+(W-li)+'" height="2" fill="#24140a"/><text x="'+(li+2)+'" y="'+(H-2)+'">'+fuell(T.day,{d:A[0][0]})+'</text><text x="'+(W-2)+'" y="'+(H-2)+'" text-anchor="end">'+fuell(T.todayN,{g:(A[A.length-1][2]>A[A.length-1][1]?'−':'')+z(Math.max(A[A.length-1][1],A[A.length-1][2]))})+'</text>';
  return'<svg class="fi-bild" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+o+'</svg>'+S.tabelle([T.day.replace('{d}',''),T['in'],T.out],A.map(function(e){return[e[0],z(e[1]),z(e[2])]}))};

 // ══════ Seiten ══════ jede gibt {t: Titel, r: rechts im Kopf, b: Bühne {ort, satz, folge}, h: HTML}
 var SEITEN={
  books:function(){var b=S.bild(),n=S.gezaehlt(),b7=S.bild(7),P=b.prognose,G=b.gold,se=D.texte.sprueche_seite,kl=B.classList.contains('niedrig'),k='';
   k+='<div class="fi-zeile" style="align-items:flex-end"><div><span class="fi-klein">'+T.chest+'</span><div class="fi-gross">'+z(G)+'</div></div><div class="fi-re"><b style="font-size:27px">'+(b.heute===0?'0':(b.heute>0?'▲ ':'▼ ')+z(b.heute))+'</b><br><span class="fi-klein">'+T.today+'</span></div></div>'+(D.kasse.reserve?'<div class="fi-klein">'+fuell(T.reserve,{g:z(D.kasse.reserve)})+'</div>':'')+
    '<div class="fi-zeile fi-strich" style="align-items:center"><div><div><i class="fi-farbe" style="background:'+IN+'"></i>'+T['in']+' <b>'+z(b.ein)+'</b></div><div style="margin-top:3px"><i class="fi-farbe" style="background:'+OUT+'"></i>'+T.out+' <b>'+z(b.aus)+'</b></div></div>'+S.seg()+'</div>'+(D.tage.length<spanne?'<div class="fi-klein" style="margin-top:4px">'+fuell(T.since,{d:b.seit})+'</div>':'');
   var h=S.karte(k),kach='';
   if(b.best){var q=S.quelle(b,b.best);kach+='<button class="fi-pap fi-kachel" data-geh="quelle" data-id="'+q.id+'"><span class="fi-klein">'+T.best+'</span><div class="fi-zeile"><b class="fi-t">'+S.name(q.id)+'</b><b>'+z(q.ein)+'</b></div><span class="fi-klein">'+fuell(T.share,{n:b.ein?Math.round(q.ein/b.ein*100):0})+'</span></button>'}
   if(b.schlecht){var s=S.quelle(b,b.schlecht);kach+='<button class="fi-pap fi-kachel" data-geh="quelle" data-id="'+s.id+'"><span class="fi-klein">'+T.worst+'</span><div class="fi-zeile"><b class="fi-t">'+S.name(s.id)+'</b><b>'+z(s.ein)+'</b></div><span class="fi-klein">'+fuell(T.worstNote[s.id]||T.worstNote._,{t:n})+'</span></button>'}
   kach=kach?'<div class="fi-zwei">'+kach+'</div>':'';
   var ver=S.karte(S.kopf(P?(P.gold<=0?T.broke:fuell(T.ahead,{g:z(rund(P.gold))})):T.noAhead)+S.verlauf(b,null,kl?112:148)+'<div class="fi-klein">'+(P?fuell(T.aheadNote,{g:z(rund(Math.max(P.plus,P.minus)))}):T.noAheadNote)+'</div>');
   h+=kl?kach+ver:ver+kach;
   h+='<div class="fi-knoepfe"><button class="fi-k rot" data-geh="trades">'+T.tradesBtn+' ›</button></div>';
   var mx=1;b.quellen.forEach(function(q){mx=Math.max(mx,q.ein,q.aus)});
   var E=b.quellen.filter(function(q){return q.ein>0}).sort(function(a,c){return c.ein-a.ein}),A=b.quellen.filter(function(q){return q.aus>0}).sort(function(a,c){return c.aus-a.aus}),hat=b.quellen.some(function(q){return q.trend!==null&&q.trend!==undefined});
   h+=S.karte(S.kopf(T.moneyIn+': '+z(b.ein),'<span class="fi-klein">'+lang(n)+'</span>')+(E.length?E.map(function(q){return S.reihe({geh:'quelle',id:q.id,name:S.name(q.id),gold:q.ein,max:mx,trend:q.ein>=q.aus?S.trend(q.trend,q.gleich):''})}).join(''):'<p style="margin-top:6px">'+T.nothingIn+'</p>'));
   h+=S.karte(S.kopf(T.moneyOut+': '+z(b.aus),'<span class="fi-klein">'+lang(n)+'</span>')+(A.length?A.map(function(q){return S.reihe({geh:'quelle',id:q.id,name:S.name(q.id),gold:q.aus,max:mx,aus:1,trend:q.aus>q.ein?S.trend(q.trend,q.gleich):''})}).join(''):'<p style="margin-top:6px">'+T.nothingOut+'</p>')+'<div class="fi-klein fi-strich">'+(hat?fuell(T.arrows,{n:spanne}):T.noArrows)+'</div>');
   h+='<div class="fi-knoepfe"><button class="fi-k" data-geh="whatif">'+T.whatifBtn+'</button><button class="fi-k rot" data-geh="ideas">'+T.ideasBtn+' ›</button></div>';
   var L=G<=0?se.leer:b.heute<0?se.ab:se.auf;return{t:T.books,b:{ort:'chair',satz:fuell(L[D.tage.length%L.length],{g:z(G)}),folge:G<=0?'weinen':b.heute<0?'stirn':'riechen'},h:h}},
  quelle:function(id){var b=S.bild(),q=S.quelle(b,id),n=S.gezaehlt(),se=D.texte.sprueche_seite.quelle,aus=q.aus>q.ein,g=aus?q.aus:q.ein,best=null;D.tage.slice(-14).forEach(function(t){var e=t.q[id];if(e&&e[0]&&(!best||e[0]>best[1]))best=[t.tag,e[0]]});
   var L=D.massnahmen?D.massnahmen(id):[],lauf=(D.laufend||[]).filter(function(m){return m.quelle===id})[0],h='',vor=q.vor?q.vor[aus?1:0]:null;
   h+=S.karte('<div class="fi-zeile"><span><b style="font-size:30px">'+(aus?'−':'')+z(g)+' gold</b> '+fuell(T.inDays,{n:n})+'</span>'+S.stempel('booked')+'</div>'+(q.ein&&q.aus?'<div style="margin-top:4px"><i class="fi-farbe" style="background:'+IN+'"></i>'+T['in']+' <b>'+z(q.ein)+'</b> &nbsp; <i class="fi-farbe" style="background:'+OUT+'"></i>'+T.out+' <b>'+z(q.aus)+'</b></div>':'')+S.saeulen(id)+'<div class="fi-klein" style="margin-top:5px">'+[vor!==null?fuell(T.before,{g:z(vor),n:n}):'',best?fuell(T.bestDay,{d:best[0],g:z(best[1])}):''].filter(Boolean).join(' ')+'</div><div style="margin-top:4px">'+S.satz(id)+'</div>');
   if(ID)h+=ideenTeil(id,L);else
   if(!L.length&&!lauf)h+=S.karte('<p>'+T.noIdeas+'</p>','dunkel')+'<div class="fi-knoepfe"><button class="fi-k" data-zurueck>'+T.back+'</button></div>';
   if(ID);else if(lauf){var TL=D.texte.massnahmen[lauf.id];h+=S.karte(S.kopf(TL[0],S.stempel('measured'))+'<p>'+fuell(T.running,{d:lauf.bis})+'</p>','dunkel fi-karte')+'<div class="fi-knoepfe"><button class="fi-k rot" data-los="fiStopp" data-id="'+lauf.id+'">'+T.stop+'</button></div>'}
   else if(L.length){if(!wahl||!L.some(function(m){return m.id===wahl}))wahl=L[0].id;L.slice(0,3).forEach(function(m){var M=D.texte.massnahmen[m.id],an=m.id===wahl;h+='<button class="fi-pap fi-karte '+(an?'an':'dunkel')+'" data-wahl="'+m.id+'" aria-pressed="'+an+'"><div class="fi-zeile"><h2>'+M[0]+'</h2><span style="font-size:23px;line-height:1">'+(an?'✓':'')+'</span></div><dl><dt class="g">'+T.gain+'</dt><dd>'+M[1]+'</dd><dt class="r">'+T.costs+'</dt><dd>'+M[2]+'</dd><dt>'+T.then+'</dt><dd>'+M[3]+'</dd></dl></button>'});
    var m=L.filter(function(m){return m.id===wahl})[0];h+='<div class="fi-knoepfe"><button class="fi-k" data-zurueck>'+T.leave+'</button><button class="fi-k rot" data-los="fiMassnahme" data-id="'+m.id+'"'+(m.geht===1?'':' disabled')+'>'+D.texte.massnahmen[m.id][4]+'</button></div>'+(m.geht===1?'':'<p style="color:#e8d6a8;padding:7px 12px 0">'+esc(typeof m.geht==='string'&&T[m.geht]||T.soon)+'</p>')}
   var L2=se[id]||(aus?se._aus:se._);return{t:S.name(id),b:{ort:id,satz:fuell(L2,{g:z(q.ein),a:z(q.aus)}),folge:aus?'stirn':q.ein<20?'reden':'riechen'},h:h}},
  whatif:function(){var b=S.bild(),W=null,P=b.prognose,ids=Object.keys(ohne).filter(function(k){return ohne[k]}),id=ids[0]||null;if(id)W=D.rat.ohne(b,D.tage,id);var pw=W&&(W.prognose||W),d=pw&&P?Math.round(pw.gold-P.gold):0,h='<div class="fi-klebt">'+S.karte(P?S.kopf(id?fuell(T.without,{q:S.name(id)}):T.withAll,S.stempel('guess'))+'<div>'+(id?'<b style="font-size:23px">'+fuell(T.whatifGuess,{g:z(rund(pw.gold))})+'</b>, '+fuell(d<=0?T.whatifLess:T.whatifMore,{g:z(rund(d))}):fuell(T.whatifGuess,{g:z(rund(P.gold))}))+'</div>'+S.verlauf(b,id?pw:null,120):S.kopf(T.noAhead))+'</div>';
   h+=S.karte('<p class="fi-klein" style="padding-bottom:5px">'+T.whatifHead+'</p>'+b.quellen.filter(function(q){return q.ein||q.aus}).sort(function(a,c){return(c.ein+c.aus)-(a.ein+a.aus)}).map(function(q){var a=q.aus>q.ein;return'<button class="fi-reihe" style="grid-template-columns:26px 24px 1fr auto" data-ohne="'+q.id+'" aria-pressed="'+(q.id===id)+'"><span class="fi-haken">'+(q.id===id?'×':'')+'</span>'+zeichen(q.id,S.sektor(q.id))+'<span>'+S.name(q.id)+'</span><b style="color:'+(a?OUT:IN)+'">'+(a?'−':'+')+z(a?q.aus:q.ein)+'</b></button>'}).join(''));
   return{t:T.whatif,b:{ort:'chair',satz:D.texte.sprueche_seite.whatif,folge:'lauschen'},h:h}},
  ideas:function(){var h='',b=S.bild(7);D.quellen.forEach(function(q){var L=D.massnahmen?D.massnahmen(q.id):[];if(!L.length)return;var e=S.quelle(b,q.id),a=e.aus>e.ein;h+='<button class="fi-pap fi-weg" data-geh="quelle" data-id="'+q.id+'">'+zeichen(q.id,q.sektor)+'<span><b style="color:var(--rot)">'+S.name(q.id)+'</b><br><span class="fi-klein">'+(ID?standVon(q.id)||L.map(function(m){return ID.texte.karten[m.id].name}).join(' · '):L.map(function(m){return D.texte.massnahmen[m.id][0]}).join(' · '))+'</span></span><b>'+(a?'−':'+')+z(a?e.aus:e.ein)+'</b><span class="fi-klein" style="flex:none">›</span></button>'});
   if(ID&&h){var nl=ID.laufend.filter(function(l){return l.phase==='laeuft'}).length;h=S.karte('<p>'+(nl?fuell(ID.texte.seite.head,{n:nl}):ID.texte.seite.headNone)+'</p>','dunkel')+h}
   return{t:T.ideas,b:{ort:'chair',satz:D.texte.sprueche_seite.ideas,folge:'zwinkern'},h:h||S.karte('<p>'+T.noIdeas+'</p>')}}
 };
 for(var k in API.seiten)SEITEN[k]=API.seiten[k](S);

 // ══════ FI8: eine Quelle mit ihren Einfällen: was läuft oder nachwirkt, was der letzte gebracht hat, die Karten ══════
 function kt(id){return ID.texte.karten[id]}
 function massVon(q){return q==='grom'?1:0}
 function letzter(q){return ID.akte.filter(function(a){return a.quelle===q}).pop()||null}
 function standVon(q){var t=ID.texte.seite,l=ID.laufend.filter(function(l){return l.quelle===q})[0];if(l)return fuell(l.phase==='laeuft'?t.rowRun:t.rowNeben,{q:kt(l.id).name,d:l.bis});return ID.ruhe[q]?fuell(t.rowRest,{d:ID.ruhe[q]}):''}
 // Zwei Balken ab null im selben Maßstab, dazu Wort und Zahl
 function vergleich(q,vor,nach,wort){var a=massVon(q),t=ID.texte.seite,mx=Math.max(vor||0,nach||0,.01),R=function(w,v){return'<span>'+w+'</span><span class="fi-balken" aria-hidden="true">'+(v?'<i class="'+(a?'aus':'')+'" style="width:'+(100*v/mx).toFixed(1)+'%"></i>':'')+'</span><b>'+(v==null?'?':klein(v))+'</b>'};return'<div class="fi-vn">'+R(t.before,vor)+R(wort,nach)+'</div><div class="fi-klein fi-einheit">'+(a?t.spent:t.aDay)+'</div>'}
 function urteil(id,art){var u=ID.texte.urteil;return'“'+(u[id]&&u[id][art]||u[art])+'”'}
 function ergebnis(a){var t=ID.texte.seite,aus=massVon(a.quelle),d=a.vor==null||a.nach==null?null:(a.nach-a.vor)*(aus?-1:1),P=bezahlt(a,ID,D.tage),tg=Math.max(1,a.bis-a.ab),netto=d===null?0:d-P/tg,merk=Math.max(.05,.08*(a.vor||0)),art=d===null?'':Math.abs(d)<merk?'gleich':d<0?'schlecht':netto<=0&&P?'preis':'gut',h;
  h=S.kopf(kt(a.id).name,S.stempel('measured'))+'<div class="fi-klein">'+fuell(t.result,{a:a.ab,b:a.bis})+(a.stopp?', '+t.stopped:'')+'</div>';
  if(d===null)h+='<p>'+t.noCount+'</p>';else h+=vergleich(a.quelle,a.vor,a.nach,t.after)+'<p>'+(Math.abs(d)<merk?t.same:fuell(aus?(d>0?t.saved:t.wasted):(d>0?t.more:t.less),{g:klein(d)}))+' '+(P?fuell(t.paid,{g:z(P)})+' '+fuell(t.net,{g:(netto<0?'−':'+')+klein(netto)}):t.paidNone)+'</p><p class="fi-urteil">'+urteil(a.id,art)+'</p><div class="fi-klein">'+t.few+'</div>';
  return S.karte(h,'dunkel fi-karte fi-ergebnis')}
 function laeuftKarte(l){var t=ID.texte.seite,m=ID.liste.filter(function(m){return m.id===l.id})[0],an=l.phase==='laeuft',a=massVon(l.quelle),n=bisher(D.tage,l.quelle,a,l.ab,l.bis,ID.texte.verzug[l.quelle]||0),Z=kartenZahlen(m),P=bezahlt({id:l.id,ab:l.ab,bis:an?Math.min(l.bis,D.tage[D.tage.length-1].tag+(m.preisJe==='tag'?1:0)):l.bis,stopp:l.stopp},ID,D.tage),h;
  h=S.kopf(kt(l.id).name,S.stempel('measured'))+'<p>'+fuell(an?t.running:t.neben,{d:an?l.bis:l.neben})+'</p>'+vergleich(l.quelle,l.vor,n,an?t.during:t.after);if(n===null)h+='<p>'+(!an?t.noCount:D.tage[D.tage.length-1].tag<=l.ab?t.firstDay:t.slow)+'</p>';if(m.preis)h+='<p>'+fuell(t.costsNow,{g:z(P)})+'</p>';
  h+='<dl><dt>'+T.then+'</dt><dd>'+fuell(kt(l.id).neben,Z)+'</dd></dl>';h=S.karte(h,'dunkel fi-karte fi-lauf'+(an?' an':''));
  if(an)h+='<div class="fi-knoepfe"><button class="fi-k rot" data-los="fiStopp" data-id="'+l.id+'"'+(WART?' disabled':'')+'>'+t.stop+'</button></div><p class="fi-unter">'+(MELD||(m.nebenTage?t.stopNeben:t.stopNote))+'</p>';return h}
 function ideenTeil(q,L){var t=ID.texte.seite,l=ID.laufend.filter(function(l){return l.quelle===q})[0],h='',a=letzter(q);L=ID.liste.filter(function(m){return m.quelle===q});
  if(!L.length)return S.karte('<p>'+T.noIdeas+'</p>','dunkel')+'<div class="fi-knoepfe"><button class="fi-k" data-zurueck>'+T.back+'</button></div>';
  if(l){h+=laeuftKarte(l);if(l.phase==='laeuft')return h}else if(a)h+=ergebnis(a);
  if(!wahl||!L.some(function(m){return m.id===wahl}))wahl=L[0].id;
  L.slice(0,3).forEach(function(m){var K=kt(m.id),Z=kartenZahlen(m),an=m.id===wahl;h+='<button class="fi-pap fi-karte '+(an?'an':'dunkel')+'" data-wahl="'+m.id+'" aria-pressed="'+an+'"><div class="fi-zeile"><h2>'+K.name+'</h2>'+S.stempel(m.gemessen?'measured':'guess')+'</div><dl><dt class="g">'+T.gain+'</dt><dd>'+fuell(K.gewinn,Z)+'</dd><dt class="r">'+T.costs+'</dt><dd>'+fuell(K.preis,Z)+'</dd><dt>'+T.then+'</dt><dd>'+fuell(K.neben,Z)+'</dd></dl>'+(an?'<div class="fi-klein fi-fuss">'+fuell(t.trials,Z)+'</div>':'')+'</button>'});
  var m=L.filter(function(m){return m.id===wahl})[0],ok=m.geht===1&&!WART;
  return h+'<div class="fi-knoepfe"><button class="fi-k" data-zurueck>'+T.leave+'</button><button class="fi-k rot" data-los="fiMassnahme" data-id="'+m.id+'"'+(ok?'':' disabled')+'>'+kt(m.id).knopf+'</button></div>'+(m.geht===1?MELD?'<p class="fi-unter">'+MELD+'</p>':'':'<p class="fi-unter">'+fuell(t[m.geht]||t.off,{d:m.frei!==undefined?m.frei:ID.ruhe[q]})+'</p>')}
 function ideenHolen(mitBuch){return Promise.all([X8.frage(),mitBuch?X8.bild():null]).then(function(q){if(!offen||!q[0])return false;ID=q[0];D.massnahmen=function(id){return ID.liste.filter(function(m){return m.quelle===id})};var b=q[1];if(b&&b.tage&&b.tage.length){D.kasse=b.kasse;D.tage=b.tage;if(b.fehler&&b.fehler.length)D.fehler=b.fehler;cache={}}
   var p=pfad[pfad.length-1];if(p&&(p.s==='quelle'||p.s==='ideas'))zeig(1);return true})}
 function befehl8(art,id){if(WART||!ID)return;WART=true;MELD='';zeig(1);var S8=ID.texte.stimmen;X8.los(art,id).then(function(ok){WART=false;if(!offen)return;MELD=ok?'':ID.texte.seite.failed;if(ok){if(ORT&&!ORT.stand){ORT.folge=art==='fiStopp'?'stirn':'zwinkern';ORT.t=0}sag(S8[art==='fiStopp'?'fiStopp':id])}return ideenHolen(1)}).then(function(){MELD='';
   // die neue Karte ins Bild holen
   var k=B.querySelector('.fi-lauf,.fi-ergebnis');if(offen&&k&&k.scrollIntoView)k.scrollIntoView({block:'nearest'})})}

 // ══════ Bühne ══════ ein echter Ausschnitt des Orts: am Stand der ganze Stand, sonst Silvius an der Station
 var ORT=null;
 function buehneNeu(o){var el=B.querySelector('.fi-buehne'),w=el.clientWidth,h=el.clientHeight;w=Math.max(2,Math.ceil(w/2)*2);h=Math.max(2,Math.ceil(h/2)*2);ORT=Object.assign({t:0,w:w,h:h},o);cv=el.querySelector('canvas');cv.width=w;cv.height=h;cv.style.width=w+'px';cv.style.height=h+'px';cv.style.marginLeft=-w/2+'px';cg=cv.getContext('2d');cg.imageSmoothingEnabled=false;
  var g=D.grund?D.grund(o.ort):null;ORT.g=g;ORT.stand=o.ort==='chair'||!g;if(ORT.stand){ORT.X=Math.round(w*(w>330&&h<260?.40:.42));ORT.Y=h>240?Math.round(Math.min(h-34,h/2+118)):h<130?h+34:h+6;D.stand.pose(o.folge)}else{ORT.X=Math.round(w*.23);ORT.Y=h>240?Math.round(h*.72):h-12+(h<130?16:0)}
  // Boden einmal vorzeichnen
  var c=D0.createElement('canvas');c.width=w;c.height=h;var q=c.getContext('2d');q.fillStyle='#6d7d3c';q.fillRect(0,0,w,h);if(g)q.drawImage(g.c,ORT.X-g.x,ORT.Y-g.y);if(ORT.stand)D.stand.male(q,ORT.X,ORT.Y,'boden');ORT.boden=c;malen()}
 function malen(){if(!cg||!ORT)return;cg.drawImage(ORT.boden,0,0);if(ORT.stand)D.stand.male(cg,ORT.X,ORT.Y,'rest');else{L4F().schatten(cg,ORT.X,ORT.Y,34,5);L4F().figur(cg,ORT.folge,ORT.t,ORT.X,ORT.Y)}if(D.stand.nacht)D.stand.nacht(cg,ORT.X,ORT.Y-(ORT.stand?0:9999),ORT.w,ORT.h)}
 function L4F(){return D.figuren||root.L4FINANZSTAND}
 // Takt: von außen gerufen (Prüfwerkzeug) oder aus der eigenen Uhr. Die Bühne wird höchstens 20-mal je Sekunde gemalt und nur, wenn sie zu sehen ist
 var MESS={n:0,ms:0,max:0},rest=0;
 function takt(dt){if(!ORT||ruhig)return;rest+=dt;if(rest<.049)return;var d=rest;rest=0;ORT.t+=d;var a=root.performance.now();if(ORT.stand)D.stand.takt(d);if(sicht)malen();var e=root.performance.now()-a;MESS.n++;MESS.ms+=e;MESS.max=Math.max(MESS.max,e);if(ORT.stand&&ORT.frei!==0&&D.stand.blase&&D.stand.blase!==ORT.bl){ORT.bl=D.stand.blase;if(ORT.t>5)sag(ORT.bl.wer?'':ORT.bl.s)}}
 function sag(s){var b=B.querySelector('.fi-blase');if(b&&s)b.textContent=/^“/.test(s)?s:'“'+s+'”'}
 function uhr(t){if(!offen)return;raf=root.requestAnimationFrame(uhr);var dt=Math.min(.1,(t-vorher)/1000||0);vorher=t;if(!D0.hidden&&!D.handuhr)takt(dt)}

 function mass(){var w=B.clientWidth||390,h=B.clientHeight||844;B.classList.toggle('quer',w>h&&w>=560);B.classList.toggle('niedrig',h<720&&!(w>h&&w>=560));B.classList.toggle('eng',w<375)}
 function zeig(behalte){mass();var p=pfad[pfad.length-1],s=SEITEN[p.s](p.id),alt=B.querySelector('.fi-rolle'),qu=B.querySelector('.fi-inhalt'),oben=behalte&&alt?(B.classList.contains('quer')?qu:alt).scrollTop:PLATZ[p.s+(p.id||'')]&&p.zur?PLATZ[p.s+(p.id||'')]:0;
  var kopf='<header class="fi-kopf"><button class="fi-k" data-zurueck>‹ '+T.back+'</button><h1>'+s.t+'</h1>'+(s.r||'')+'<button class="fi-k schmal" data-zu aria-label="'+T.close+'">×</button></header>';
  if(behalte&&ORT&&ORT.seite===p.s+(p.id||'')){B.querySelector('.fi-inhalt').innerHTML=s.h;B.classList.remove('fi-auf');(B.classList.contains('quer')?B.querySelector('.fi-inhalt'):alt).scrollTop=oben;return}
  B.innerHTML=kopf+'<div class="fi-rolle"><div class="fi-buehne"><canvas role="img" aria-label="'+T.stage+'"></canvas><div class="fi-blase" aria-live="off">'+s.b.satz+'</div></div><div class="fi-inhalt" role="main">'+s.h+'</div></div>';B.classList.remove('fi-auf');if(!ruhig&&!p.zur){void B.offsetWidth;B.classList.add('fi-auf')}
  buehneNeu({ort:s.b.ort,folge:s.b.folge,seite:p.s+(p.id||'')});var r=B.classList.contains('quer')?B.querySelector('.fi-inhalt'):B.querySelector('.fi-rolle');r.scrollTop=oben;p.zur=0;
  sicht=true;if(root.IntersectionObserver){if(zeig.io)zeig.io.disconnect();zeig.io=new root.IntersectionObserver(function(e){sicht=e[0].isIntersecting});zeig.io.observe(cv)}
  B.setAttribute('aria-label',s.t)}
 function merke(){var p=pfad[pfad.length-1];if(!p)return;var r=B.classList.contains('quer')?B.querySelector('.fi-inhalt'):B.querySelector('.fi-rolle');if(r)PLATZ[p.s+(p.id||'')]=r.scrollTop}
 function geh(s,id){if(!SEITEN[s])s='books';merke();var l=pfad[pfad.length-1];if(l&&l.s===s&&l.id===id)return;
  // schon im Weg? Dann dorthin zurück statt im Kreis
  for(var i=0;i<pfad.length;i++)if(pfad[i].s===s&&pfad[i].id===id){pfad.length=i+1;pfad[i].zur=1;return zeig()}pfad.push({s:s,id:id});if(s==='quelle')wahl=null;zeig()}
 function zurueck(){merke();if(pfad.length<2)return zu();pfad.pop();pfad[pfad.length-1].zur=1;zeig()}
 function zu(){if(!offen)return;offen=false;root.cancelAnimationFrame(raf);if(zeig.io)zeig.io.disconnect();root.removeEventListener('resize',neuMass);D0.removeEventListener('keydown',taste);B.remove();if(D.zu)D.zu()}
 function taste(e){if(e.key==='Escape'){e.preventDefault();zurueck()}}
 var rt=0;function neuMass(){root.clearTimeout(rt);rt=root.setTimeout(function(){if(offen){merke();pfad[pfad.length-1].zur=1;zeig()}},120)}
 B.addEventListener('click',function(e){var t=e.target.closest('button,canvas');if(!t||!B.contains(t))return;var d=t.dataset;
  if(t.tagName==='CANVAS'){if(!ORT)return;var r=t.getBoundingClientRect(),x=(e.clientX-r.left)*t.width/r.width-ORT.X,y=(e.clientY-r.top)*t.height/r.height-ORT.Y;if(ORT.stand){D.stand.tippen(x,y);ORT.bl=D.stand.blase;sag(D.stand.blase.s)}else{var M=L4F().MAROTTEN;ORT.folge=M[Math.floor(ORT.t*7)%M.length];ORT.t=0;var Q=D.texte.stand.marotten[ORT.folge];if(Q)sag(Q[Q.length-1])}if(ruhig)malen();return}
  if('zurueck'in d)return zurueck();if('zu'in d)return zu();if(d.tage){spanne=+d.tage;return zeig(1)}if(d.wahl){wahl=d.wahl;return zeig(1)}if(d.ohne){var an=ohne[d.ohne];ohne={};if(!an)ohne[d.ohne]=1;return zeig(1)}if(d.geh)return geh(d.geh,d.id);if(ID&&(d.los==='fiMassnahme'||d.los==='fiStopp'))return befehl8(d.los,d.id);if(d.los&&D.los)D.los(d.los,{id:d.id,sprung:d.sprung})});
 D0.addEventListener('keydown',taste);root.addEventListener('resize',neuMass);
 geh(D.seite||'books',D.id);if(API.ideen)API.ideen.then(function(X){if(X&&offen){X8=X;return ideenHolen()}});raf=root.requestAnimationFrame(uhr);
 return{geh:geh,zurueck:zurueck,zu:zu,takt:takt,el:B,mess:MESS,pfad:function(){return pfad.map(function(p){return p.s+(p.id?':'+p.id:'')})},neu:function(){cache={};zeig(1)},ideen:function(){return ID}}};
})(typeof self!=='undefined'?self:this);
