// WAS DIE DATEI TUT: Wirtschaft manipulieren, Hauptkern-Teil (AT3 Schritte N16a und N16b, AT3_NEUAUSRICHTUNG.md 9a.2; N16b: Reiter Ruler, Guild, Credit). Fenster „Play the market“ am angetippten Ort
// (Knopf unter der Markttabelle, spiel.js): Aufkaufen (Corner), Verkaufen, Überschwemmen (Flood), Betriebe kaufen (Buy out) mit Liefermenge, künstlicher Mangel
// (Fake shortage), eigenes Lager. Fragt den Marktkern (weltkarte.js hebel → marktkern.js hebelAn) nach Preisen, Vorrat und Betrieben des Orts, ändert den Markt
// und bucht Gold, Lager, Betriebe und Verstecke mit dem Befehl „hebel“ im Weltkern (hebel.js). Berater nennt vorher Preis und Wirkung (grüne Pläne gelingen).
// Reihenfolge je Handlung: erst der Markt (er sagt, wie viel wirklich geht und was es kostet), dann der Weltkern; lehnt der Weltkern ab, geht die Ware zurück.
// Zahlen aus daten/hebel.json, Texte aus sprache/hebel-en.json (alles Vorschläge, Regel 11). Kosten: nur beim Öffnen und je Knopfdruck, nichts je Bild.
// PM13 (nur mit ?pm13=1): Ware gehört ihrem Ort und kommt mit gemieteten Karren, Verstecke zahlen höchstens C.pm13.deckel × Bestechung und alle zusammen C.pm13.jeTag Gold Gewinn am Tag, Betriebe rechnen den Ertrag mit dem Preis des Kauftags. Zahlen und Texte: daten/hebel.json pm13.
// Notausschalter ?n16a=0 (kein Knopf).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n16a=0/.test(root.location.search||''));
var AUS_B=AUS||!!(root.location&&/[?&]n16b=0/.test(root.location.search||''));   // N16b: Reiter Ruler, Guild, Credit
var PM13=!!(root.location&&/[?&]pm13=1\b/.test(root.location.search||''));
var UI={C:null,T:null,B:null,R:null,box:null,o:null,ort:null,info:null,reiter:'kauf',M:null,warten:[],msg:''};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)s=k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function zahl(x){x=+x||0;return x>=100?String(Math.round(x)):x>=10?x.toFixed(1).replace(/\.0$/,''):String(Math.round(x*100)/100)}
function rid(){return 1+Math.floor(Math.random()*2147483646)}
function laden(o){if(UI.C&&UI.T)return Promise.resolve();return Promise.all([o.json('daten/hebel.json'),o.json('sprache/hebel-en.json')].concat(AUS_B?[]:[o.json('daten/hebel-n16b.json'),o.json('sprache/hebel-n16b-en.json')])).then(function(r){UI.C=r[0];UI.T=r[1];if(PM13)for(var q in UI.C.pm13.text)UI.T[q]=UI.C.pm13.text[q];
 if(r[2]&&r[3]){UI.B=r[2];for(var k in r[3])UI.T[k]=r[3][k]}})}   // N16b: eigene Zahlen und Texte
// Meldung des Weltkerns (hebel.js meld), von spiel.js weitergereicht
function beiMeld(m){UI.M=m||null;var W=UI.warten;UI.warten=[];W.forEach(function(w){var e=m&&(m.log||[]).filter(function(x){return x.nr===w.nr})[0];if(e)w.ok(e);else UI.warten.push(w)})}
function warte(nr){return new Promise(function(ok){if(nr<0)return ok(null);var e=UI.M&&(UI.M.log||[]).filter(function(x){return x.nr===nr})[0];if(e)return ok(e);
 var w={nr:nr,ok:ok};UI.warten.push(w);setTimeout(function(){var i=UI.warten.indexOf(w);if(i>=0){UI.warten.splice(i,1);ok(null)}},5000)})}
function befehl(w){var o=UI.o;return warte(o.befehl('hebel',w))}
function markt(m){return UI.o.karte&&UI.o.karte.hebel?UI.o.karte.hebel(m).then(function(d){return d&&d.heb||null}):Promise.resolve(null)}
function gold(){return UI.o.gold?UI.o.gold()|0:0}
function meld(){return UI.M||(UI.o.meld&&UI.o.meld())||null}
function lager(){var m=meld(),L=m&&m.lager||{};if(!PM13||!m||!UI.ort)return L;var o=(m.lo||{})[UI.ort.k],r={},w;if(!o)return L;for(w in L)r[w]=L[w];for(w in o)r[w]=Math.round(((r[w]||0)+o[w])*100)/100;return r}   // PM13: was hier verkäuflich ist
function kPlan(m,t){var P=UI.C.pm13,n=Math.ceil(m/P.jeKarren),d=Math.max(1,Math.ceil(t/12000));return{n:n,tage:d,g:Math.ceil(n*d*P.miete)}}
function kFrei(){var m=meld(),n=UI.C.pm13.karren;(m&&m.fa||[]).forEach(function(f){n-=f.n});return Math.max(0,n)}
function deckel(id,g){var m=meld(),v=PM13&&m&&(m.vst||[]).filter(function(x){return x.id===id})[0];return v&&v.dk?Math.min(g,hoechst(v.preis)):g}
function hoechst(p){var m=meld(),t=m&&m.topf!=null?m.topf:UI.C.pm13.topf;return Math.min(Math.floor(p*UI.C.pm13.deckel),p+t)}
function wareName(w){var I=UI.info;var x=I&&I.waren.filter(function(e){return e.id===w})[0];return x?x.name:w.replace(/-/g,' ')}
function vstName(id,g){var m=meld(),v=m&&(m.vst||[]).filter(function(x){return x.id===id})[0];return v?wareName(v.w):g}
function grund(g){var s=tx('heb.grund.'+g);return s.indexOf('heb.')===0?g:s}

// ── Fenster ──
function fenster(){zu();var d=document.createElement('div');d.id='hebelBox';d.className='arena-frage';
 d.innerHTML='<style>#hebel .knopf{display:inline-block;width:auto;min-width:0;margin:2px 4px 2px 0;padding:4px 8px}#hebel .knopf.an{outline:2px solid currentColor}#hebel p{margin:6px 0}</style><div class="arena-frage-box" style="text-align:left;max-height:86vh;overflow:auto"><div id="hebel" class="dwi"></div></div>';document.body.appendChild(d);UI.box=d;
 d.addEventListener('click',klick);return d.querySelector('#hebel')}
function zu(){if(UI.box){UI.box.remove();UI.box=null}if(root.AT3SPIEL)root.AT3SPIEL.hebel=null}
function oeffnen(o,ort){if(AUS)return Promise.resolve(false);UI.o=o;UI.ort=ort;UI.msg='';var el=fenster(),e=o.esc;el.innerHTML='<p class="leise">…</p>';
 return laden(o).then(function(){el.innerHTML='<p class="leise">'+e(tx('heb.laedt'))+'</p>';return neuLaden()}).then(function(){return true},function(x){el.innerHTML='<p>'+e(tx('heb.fehler',{g:(typeof AT3KLAR==='function'?AT3KLAR(x&&x.message||x):x&&x.message||x)}))+'</p>';return false})}
function neuLaden(){return markt({op:'info',k:UI.ort.k}).then(function(I){UI.info=I;return wege()}).then(function(){var I=UI.info;if(!UI.B||!I)return zeigen();return markt({op:'rinfo',k:UI.ort.k,cut:UI.B.mono.cut}).then(function(R){UI.R=R;zeigen()})})}   // N16b: Herrschaft, Rechte, Einfuhr
function wege(){UI.W={};var m=meld(),L=PM13&&UI.info&&m?Object.keys(m.lo||{}).map(Number).concat((m.fa||[]).map(function(f){return f.von})):[];L=L.filter(function(k,i){return k!==UI.info.k&&L.indexOf(k)===i});
 return L.length?markt({op:'weg',k:UI.info.k,von:L.slice(0,16)}).then(function(r){UI.W=r&&r.w||{}}):Promise.resolve()}
function zeigen(){var el=document.getElementById('hebel');if(!el)return;var e=UI.o.esc,I=UI.info,C=UI.C;
 var h='<h3>'+e(tx('heb.titel',{ort:UI.ort.name||(I&&I.name)||'?'}))+'</h3>';
 if(!I){el.innerHTML=h+'<p>'+e(tx('heb.keinMarkt'))+'</p><div class="seiten"><span></span><button class="knopf klein" data-h="zu">'+e(tx('heb.zu'))+'</button></div>';return}
 h+='<p class="leise">'+e(tx('heb.gold',{g:gold()}))+'</p><div class="seiten">';['kauf','flut','betr','mangel','lager'].concat(UI.B?['herr','gilde','kredit']:[]).forEach(function(r){h+='<button class="knopf klein'+(UI.reiter===r?' an':'')+'" data-h="reiter" data-r="'+r+'">'+e(tx('heb.reiter.'+r))+'</button>'});h+='</div>';
 if(UI.msg)h+='<p><b>'+e(UI.msg)+'</b></p>';
 h+=({kauf:hKauf,flut:hFlut,betr:hBetr,mangel:hMangel,lager:hLager,herr:hHerr,gilde:hGilde,kredit:hKredit}[UI.reiter]||hKauf)(e,I,C);
 h+='<div class="seiten"><span class="leise">'+e(tx('heb.witz'))+'</span><button class="knopf klein" data-h="zu">'+e(tx('heb.zu'))+'</button></div>';el.innerHTML=h;
 if(root.AT3SPIEL)root.AT3SPIEL.hebel={k:I.k,reiter:UI.reiter,waren:I.waren.length,betriebe:I.betriebe.length,verstecke:I.verstecke.length,msg:UI.msg,knoepfe:el.querySelectorAll('button[data-h]').length}}
function waren(I){return I.waren.slice(0,UI.C.maxWaren||10)}
function hKauf(e,I,C){var h='<p>'+e(tx('heb.kauf.text'))+'</p>',L=lager();
 waren(I).forEach(function(x,i){h+='<p>'+e(tx('heb.kauf.zeile',{name:x.name,preis:zahl(x.b*x.p),ampel:tx('heb.ampel.'+(x.p<0.8?'cheap':x.p>1.25?'dear':'fair')),v:Math.floor(x.v)}))+'<br>';
  if(x.v>=1){var mg=Math.min(Math.floor(x.v),Math.floor(gold()/Math.max(0.01,x.b*x.p*1.02)));if(mg>=1&&mg<Math.floor(x.v*C.kaufAnteile[0]))h+='<button class="knopf klein" data-h="kauf" data-i="'+i+'" data-a="0">'+e(tx('heb.kauf.max',{m:mg}))+'</button> ';
   C.kaufAnteile.forEach(function(a){var m=Math.floor(x.v*a);if(m<1)return;var g=Math.ceil(m*x.b*(x.p+Math.max(x.p,a>=1?x.zKauf:x.p))/2);
    h+='<button class="knopf klein" data-h="kauf" data-i="'+i+'" data-a="'+a+'"'+(g>gold()?' disabled':'')+'>'+e(tx('heb.kauf.knopf',{a:Math.round(a*100),m:m,g:g}))+'</button> '});
   h+='<br><span class="leise">'+e(tx('heb.kauf.berater',{z:zahl(x.zKauf),p:zahl(x.p)}))+'</span>'}
  var hat=L[x.id]||0;if(hat>=1)C.verkaufAnteile.forEach(function(a){var m=Math.floor(hat*a);if(m<1)return;h+=' <button class="knopf klein" data-h="verkauf" data-i="'+i+'" data-a="'+a+'">'+e(tx('heb.verkauf.knopf',{a:Math.round(a*100),m:m,g:Math.floor(m*x.b*x.p)}))+'</button>'});
  h+='</p>'});return h}
function hFlut(e,I,C){var h='<p>'+e(tx('heb.flut.text',{t:C.flutTage}))+'</p>',L=lager(),ks=Object.keys(L).filter(function(w){return L[w]>=1});
 Object.keys(I.flut||{}).forEach(function(g){h+='<p class="leise">'+e(g)+': '+e(tx('heb.markt.flut',{bis:I.flut[g]}))+'</p>'});
 if(!ks.length)return h+'<p>'+e(tx('heb.flut.keine'))+'</p>';
 ks.forEach(function(w){var x=I.waren.filter(function(q){return q.id===w})[0],m=Math.floor(L[w]),g=x?Math.floor(m*x.b*x.p*C.flutDump):'?';
  h+='<p><button class="knopf klein" data-h="flut" data-w="'+e(w)+'">'+e(tx('heb.flut.knopf',{m:m,name:wareName(w),g:g}))+'</button>'+(x?'<br><span class="leise">'+e(tx('heb.flut.berater',{z:zahl(x.zFlut),pl:C.betrieb.pleiteP}))+'</span>':'')+'</p>'});return h}
function preisBetr(b){if(PM13)return preisBetr13(b);return preisBetr0(b)}
// PM13: Kaufpreis und Ertrag mit demselben (heutigen) Preis, Ertrag abgerundet; so ist kein Betrieb vor 41 Tagen bezahlt
function preisBetr13(b){var B=UI.C.betrieb,pl=b.pmin<B.pleiteP;return{preis:Math.max(1,Math.ceil(b.wert*B.preisTage*(pl?UI.C.pm13.pleiteRabatt:1))),ertrag:Math.max(0,Math.floor(b.wert*B.marge)),pleite:pl}}
function preisBetr0(b){var B=UI.C.betrieb,pl=b.pmin<B.pleiteP;return{preis:Math.max(1,Math.ceil(b.wert*B.preisTage*(pl?B.pleiteRabatt:1))),ertrag:Math.max(0,Math.round(b.basis*B.marge)),pleite:pl}}
function hBetr(e,I,C){var h='<p>'+e(tx('heb.betr.text'))+'</p>',m=meld(),eig=m&&m.betr||[];
 I.betriebe.forEach(function(b,i){var P=preisBetr(b),n=eig.filter(function(x){return x.k===I.k&&x.typ===b.typ}).length,aus=b.aus.map(function(a){return zahl(a[1])+' '+wareName(a[0])}).join(', ');
  h+='<p>'+e(tx('heb.betr.zeile',{name:b.name,n:b.n,aus:aus}))+(P.pleite?' <b>'+e(tx('heb.betr.pleite'))+'</b>':'')+'<br>';
  h+=n>=b.n?'<span class="leise">'+e(tx('heb.betr.voll',{name:b.name}))+'</span>':'<button class="knopf klein" data-h="betr" data-i="'+i+'"'+(P.preis>gold()?' disabled':'')+'>'+e(tx('heb.betr.knopf',{g:P.preis,e:P.ertrag}))+'</button>';h+='</p>'});
 if(eig.length){h+='<h4>'+e(tx('heb.betr.deine'))+'</h4>';eig.forEach(function(b){h+='<p>'+e(tx('heb.betr.liefer',{name:b.name,ort:b.k===I.k?(UI.ort.name||I.name):'#'+b.k,e:Math.round(b.ertrag*b.liefer/100),l:b.liefer}))+'<br>';
  if(!b.aus||!b.aus.length){h+='<span class="leise">'+e(tx('heb.amt.zeile'))+'</span></p>';return}
  C.betrieb.liefer.forEach(function(l){h+='<button class="knopf klein'+(b.liefer===l?' an':'')+'" data-h="liefer" data-id="'+b.id+'" data-l="'+l+'"'+(b.liefer===l?' disabled':'')+'>'+e(tx('heb.betr.l'+l))+'</button> '});h+='</p>'});
  h+='<p class="leise">'+e(tx('heb.betr.berater'))+'</p>'}
 return h}
function preisMangel(x){var M=UI.C.mangel,m=Math.floor(x.v*M.anteil),wert=m*x.b*x.p;return{m:m,wert:wert,g:Math.ceil(M.bestechungGrund+M.bestechungAnteil*wert)}}
function hMangel(e,I,C){var M=C.mangel,h='<p>'+e(tx('heb.mangel.text',{a:Math.round(M.anteil*100),t:M.tage}))+'</p>';
 if(I.verstecke.length){h+='<h4>'+e(tx('heb.mangel.deine'))+'</h4>';I.verstecke.forEach(function(v){h+='<p>'+e(tx('heb.mangel.zeile',{m:Math.floor(v.m),g:vstName(v.id,v.g),bis:v.bis,p0:zahl(v.p0),p:zahl(v.p)}))+' <button class="knopf klein" data-h="beute" data-id="'+v.id+'">'+e(tx('heb.mangel.verkauf',{g:deckel(v.id,Math.floor((v.gewinn|0)*M.beuteAnteil))}))+'</button></p>'})}
 waren(I).forEach(function(x,i){var P=preisMangel(x);if(P.m<1)return;h+='<p><button class="knopf klein" data-h="mangel" data-i="'+i+'"'+(P.g>gold()?' disabled':'')+'>'+e(tx('heb.mangel.knopf',{m:P.m,name:x.name,g:P.g}))+'</button><br><span class="leise">'+
  e(tx('heb.mangel.berater',{z:zahl(x.zKauf),b:Math.round(M.beuteAnteil*100)}))+(PM13?' '+e(tx('heb.pm13.deckel',{g:hoechst(P.g)})):'')+'</span></p>'});return h}
// PM13: Ware an anderen Orten, Karren hierher, was unterwegs ist
function hOrte(e,I,C){var m=meld(),lo=m&&m.lo||{},fr=kFrei(),P=C.pm13,h='<h4>'+e(tx('heb.pm13.woanders'))+'</h4><p class="leise">'+e(tx('heb.pm13.text',{n:P.karren,j:P.jeKarren,f:fr}))+'</p>',K=Object.keys(lo).filter(function(k){return +k!==I.k});
 if(!K.length)h+='<p class="leise">'+e(tx('heb.pm13.nichts'))+'</p>';
 K.forEach(function(k){var W=UI.W&&UI.W[k];Object.keys(lo[k]).forEach(function(w){var hat=lo[k][w],mm=Math.min(Math.floor(hat*100)/100,fr*P.jeKarren);h+='<p>'+e(tx('heb.pm13.zeile',{ort:W&&W.name||'?',name:wareName(w),m:zahl(hat)}));
   if(!W||!(W.t>=0))h+=' <span class="leise">'+e(tx('heb.pm13.keinWeg'))+'</span>';else if(mm>0){var q=kPlan(mm,W.t);h+='<br><button class="knopf klein" data-h="karren" data-k="'+k+'" data-w="'+e(w)+'"'+(q.g>gold()?' disabled':'')+'>'+e(tx('heb.pm13.knopf',{m:zahl(mm),n:q.n,t:q.tage,g:q.g}))+'</button>'}h+='</p>'})});
 (m&&m.fa||[]).forEach(function(f){h+='<p class="leise">'+e(tx(f.k===I.k?'heb.pm13.kommt':'heb.pm13.unterwegs',{m:zahl(f.m),name:wareName(f.w),an:f.an}))+'</p>'});return h}
function karren(k,w){var W=UI.W&&UI.W[k],m=meld(),hat=m&&m.lo&&m.lo[k]&&m.lo[k][w]||0,mm=Math.min(Math.floor(hat*100)/100,kFrei()*UI.C.pm13.jeKarren);if(!W||!(W.t>=0)||!(mm>0))return Promise.resolve();var q=kPlan(mm,W.t);if(q.g>gold())return fertig(tx('heb.zuwenig'));
 return befehl({op:'karren',k:UI.info.k,von:k,w:w,m:mm,n:q.n,an:(UI.info.tag|0)+q.tage,gold:q.g,id:rid()}).then(function(e){return fertig(abgelehnt(e)||tx('heb.pm13.ok',{m:zahl(mm),name:wareName(w),t:q.tage}))})}
function hLager(e,I,C){var L=lager(),ks=Object.keys(L).filter(function(w){return L[w]>=0.01}),m=meld(),h='';
 h+=ks.length?ks.map(function(w){return'<p>'+e(tx('heb.lager.zeile',{name:wareName(w),m:zahl(L[w])}))+(L[w]>=1?' <button class="knopf klein" data-h="verkaufW" data-w="'+e(w)+'">'+e(tx('heb.verkauf.knopf',{a:100,m:Math.floor(L[w]),g:'?'}).replace(' for about ? gold',''))+'</button>':'')+'</p>'}).join(''):'<p>'+e(tx(PM13?'heb.pm13.leer':'heb.lager.leer'))+'</p>';if(PM13)h+=hOrte(e,I,C);
 if(m){h+='<p class="leise">'+e(tx('heb.lager.summe',{ein:m.ein|0,aus:m.aus|0}))+'</p>';if(m.gestern&&m.gestern.gold)h+='<p class="leise">'+e(tx('heb.lager.gestern',{tag:m.gestern.tag,g:m.gestern.gold}))+'</p>'}return h}

// ── N16b: Herrscher (Monopol, Zoll, Sperre), Gilde, Kredit. Zahlen aus daten/hebel-n16b.json, Rechnung im Marktkern (hebel-n16b.js), Gold im Weltkern (hebel.js) ──
function kostMono(gr,R){var B=UI.B.mono;return Math.ceil(B.grund+B.anteil*gr.wert*Math.max(1,R.orte)*B.tage)}
function kostMaut(s,R){var B=UI.B.maut;return Math.ceil(B.grund+B.anteil*R.einfuhr*s*B.tage)}
function kostSperre(t,R){var B=UI.B.sperre;return Math.ceil((B.grundTag+B.anteilTag*R.einfuhr)*t)}
function wertW(x){return Math.max(0,x.an||0)*x.b*x.p}
function kostGilde(art,x){var B=UI.B.gilde,a=art==='gpreis'?1:art==='gmenge'?B.menge:B.ziel,f=art==='gpreis'?B.preisAnteil:art==='gmenge'?B.mengeAnteil:B.zielAnteil;return Math.ceil(B.grund+f*wertW(x)*a*B.tage)}
function teuer(R){return(R&&R.gruppen||[]).filter(function(g){return g.p>1.25}).length}
function risikoHerr(R){var B=UI.B.kredit.herr;return Math.min(B.risikoMax,B.risiko+B.risikoJeTeuer*teuer(R))}
function risikoBetr(b){var B=UI.B.kredit.betr;return preisBetr(b).pleite?B.risikoPleite:B.risiko}
function rechtName(r){var G=UI.R&&(UI.R.gruppen||[]).filter(function(g){return g.id===r.g})[0];return G?G.name:(r.g||'')}
function hHerr(e,I,C){var R=UI.R,B=UI.B,h='';if(!R)return '<p>'+e(tx('heb.keinMarkt'))+'</p>';
 h+='<p>'+e(R.low>=0?tx('heb.herr.text',{n:R.orte,orte:R.namen.join(', ')}):tx('heb.herr.frei'))+'</p>';
 var rs=R.rechte.filter(function(r){return r.art==='mono'||r.art==='maut'||r.art==='sperre'});
 if(rs.length){h+='<h4>'+e(tx('heb.herr.deine'))+'</h4>';rs.forEach(function(r){h+='<p>'+e(tx('heb.recht.'+r.art,{g:rechtName(r),s:Math.round(r.satz*100),bis:r.bis}))+(r.aktiv?'':' '+e(tx('heb.recht.vorbei')));
   if(r.art==='maut')h+=r.gold>=1?' <button class="knopf klein" data-h="einzug" data-id="'+r.id+'">'+e(tx('heb.maut.einzug',{g:r.gold}))+'</button>':' <span class="leise">'+e(tx('heb.maut.nochnix'))+'</span>';h+='</p>'})}
 if(!R.handel)h+='<p class="leise">'+e(tx('heb.herr.ohneHandel'))+'</p>';
 h+='<h4>'+e(tx('heb.mono.titel'))+'</h4><p class="leise">'+e(tx('heb.mono.text',{t:B.mono.tage,c:Math.round(B.mono.cut*100)}))+'</p>';
 R.gruppen.slice().sort(function(a,b){return b.wert-a.wert}).slice(0,8).forEach(function(gr,i){var g=kostMono(gr,R);
  h+='<p><button class="knopf klein" data-h="mono" data-g="'+e(gr.id)+'"'+(g>gold()?' disabled':'')+'>'+e(tx('heb.mono.knopf',{name:gr.name,t:B.mono.tage,g:g}))+'</button><br><span class="leise">'+e(tx('heb.mono.berater',{z:zahl(gr.zMono),p:zahl(gr.p),e:zahl(gr.ein)}))+'</span></p>'});
 h+='<h4>'+e(tx('heb.maut.titel'))+'</h4><p class="leise">'+e(tx('heb.maut.text',{e:zahl(R.einfuhr),t:B.maut.tage}))+'</p><p>';
 B.maut.saetze.forEach(function(s){var g=kostMaut(s,R);h+='<button class="knopf klein" data-h="maut" data-s="'+s+'"'+(g>gold()?' disabled':'')+'>'+e(tx('heb.maut.knopf',{s:Math.round(s*100),t:B.maut.tage,g:g}))+'</button> '});
 h+='<br><span class="leise">'+e(tx('heb.maut.berater',{x:zahl(R.einfuhr*B.maut.saetze[0]),y:zahl(R.einfuhr*B.maut.saetze[B.maut.saetze.length-1])}))+'</span></p>';
 h+='<h4>'+e(tx('heb.sperre.titel'))+'</h4><p class="leise">'+e(tx('heb.sperre.text'))+'</p><p>';
 B.sperre.tage.forEach(function(t){var g=kostSperre(t,R);h+='<button class="knopf klein" data-h="sperre" data-t="'+t+'"'+(g>gold()?' disabled':'')+'>'+e(tx('heb.sperre.knopf',{t:t,g:g}))+'</button> '});
 return h+'<br><span class="leise">'+e(tx('heb.sperre.berater',{e:zahl(R.einfuhrMenge)}))+'</span></p>'}
function hGilde(e,I,C){var B=UI.B.gilde,R=UI.R,h='<p>'+e(tx('heb.gilde.text',{t:B.tage}))+'</p>',rs=R?R.rechte.filter(function(r){return r.art.charAt(0)==='g'}):[];
 if(rs.length){h+='<h4>'+e(tx('heb.gilde.deine'))+'</h4>';rs.forEach(function(r){h+='<p class="leise">'+e(tx('heb.recht.'+r.art,{g:rechtName(r),s:Math.round(r.satz*100),bis:r.bis}))+'</p>'})}
 waren(I).forEach(function(x,i){var wg=wertW(x);h+='<p>'+e(tx('heb.gilde.zeile',{name:x.name,preis:zahl(x.b*x.p),an:zahl(x.an||0)}))+'<br>';
  var gp=kostGilde('gpreis',x);h+='<button class="knopf klein" data-h="gpreis" data-i="'+i+'"'+(gp>gold()?' disabled':'')+'>'+e(tx('heb.gilde.preis',{r:Math.round(B.rabatt*100),g:gp}))+'</button> ';
  if(wg>0){var gm=kostGilde('gmenge',x),gz=kostGilde('gziel',x);
   h+='<button class="knopf klein" data-h="gmenge" data-i="'+i+'"'+(gm>gold()?' disabled':'')+'>'+e(tx('heb.gilde.menge',{a:Math.round(B.menge*100),g:gm}))+'</button> ';
   h+='<button class="knopf klein" data-h="gziel" data-i="'+i+'"'+(gz>gold()?' disabled':'')+'>'+e(tx('heb.gilde.ziel',{a:Math.round(B.ziel*100),m:zahl(x.an*B.ziel),g:gz}))+'</button>'}
  h+='<br><span class="leise">'+e(tx('heb.gilde.berater',{t:B.tage}))+'</span></p>'});return h}
function hKredit(e,I,C){var B=UI.B.kredit,m=meld(),h='<p>'+e(tx('heb.kredit.text'))+'</p>',R=UI.R;
 var kr=(m&&m.kred||[]),kl=(m&&m.klog||[]);if(kr.length){h+='<h4>'+e(tx('heb.kredit.laufend'))+'</h4>';kr.forEach(function(x){h+='<p class="leise">'+e(tx('heb.kredit.zeile',{name:x.name,s:x.summe,z:x.zins,bis:x.bis,r:x.risiko}))+'</p>'})}
 kl.slice().reverse().slice(0,4).forEach(function(x){h+='<p class="leise">'+e(x.ok?tx('heb.kredit.zurueck',{name:x.name,g:x.gold}):tx(x.pfand?'heb.kredit.pfand':'heb.kredit.weg',{name:x.name}))+'</p>'});
 var rh=risikoHerr(R);h+='<h4>'+e(tx('heb.kredit.herr',{ort:UI.ort.name||I.name}))+'</h4><p>';
 B.summen.forEach(function(s){h+='<button class="knopf klein" data-h="kredit" data-an="herr" data-s="'+s+'"'+(s>gold()?' disabled':'')+'>'+e(tx('heb.kredit.knopf',{s:s,z:B.herr.zins,t:B.herr.tage,r:rh}))+'</button> '});
 h+='<br><span class="leise">'+e(tx('heb.kredit.herrBerater',{a:Math.round(B.herr.amtAnteil*1000)/10,n:teuer(R)}))+'</span></p>';
 I.betriebe.slice(0,6).forEach(function(b,i){var rb=risikoBetr(b);h+='<h4>'+e(tx('heb.kredit.betr',{name:b.name}))+'</h4><p>';
  B.summen.forEach(function(s){h+='<button class="knopf klein" data-h="kredit" data-an="betr" data-i="'+i+'" data-s="'+s+'"'+(s>gold()?' disabled':'')+'>'+e(tx('heb.kredit.knopf',{s:s,z:B.betr.zins,t:B.betr.tage,r:rb}))+'</button> '});
  h+='<br><span class="leise">'+e(tx('heb.kredit.betrBerater',{e:preisBetr(b).ertrag}))+'</span></p>'});return h}
// Recht setzen: erst bezahlen (Weltkern), dann im Markt eintragen; lehnt der Markt ab, kommt das Gold zurück
function recht(art,o){var I=UI.info,B=UI.B,id=rid(),t=art==='mono'?B.mono.tage:art==='maut'?B.maut.tage:art==='sperre'?o.t:B.gilde.tage,x=o.x;
 var g=art==='mono'?kostMono(o.gr,UI.R):art==='maut'?kostMaut(o.s,UI.R):art==='sperre'?kostSperre(t,UI.R):kostGilde(art,x);if(g>gold())return fertig(tx('heb.zuwenig'));
 var w=art==='mono'?o.gr.id:x?x.id:null,mt=art==='gziel'?Math.round(x.an*B.gilde.ziel*100)/100:0;
 return befehl({op:'recht',k:I.k,art:art,w:w,gold:g,id:id,bis:(I.tag|0)+t,m:mt}).then(function(e){var f=abgelehnt(e);if(f)return fertig(f);
  var q={op:art,k:I.k,t:t,kid:id};if(art==='mono'){q.g=w;q.cut=B.mono.cut}else if(art==='maut')q.satz=o.s;else if(x){q.w=x.id;if(art==='gpreis')q.rabatt=B.gilde.rabatt;else q.anteil=art==='gmenge'?B.gilde.menge:B.gilde.ziel}
  return markt(q).then(function(r){if(!r||((art==='gmenge'||art==='gziel')&&!(r.m>0)))return befehl({op:'zurueck',id:id,gold:g}).then(function(){return fertig(tx('heb.recht.nein'))});
   return fertig(tx('heb.recht.ok.'+art,{g:g,name:art==='mono'?o.gr.name:x?x.name:'',t:t,n:r.orte||1,bis:r.bis,s:Math.round((o.s||0)*100),m:zahl(r.m||0)}))})})}
function einzug(id){return markt({op:'einzug',k:UI.info.k,kid:id}).then(function(r){if(!r||!(r.gold>0))return fertig(tx('heb.maut.nochnix'));
 return befehl({op:'einzug',id:id,gold:r.gold}).then(function(e){return fertig(abgelehnt(e)||tx('heb.maut.ok',{g:r.gold}))})})}
function kredit(an,s,b){var I=UI.info,B=UI.B.kredit,K=B[an],id=rid();if(s>gold())return fertig(tx('heb.zuwenig'));
 var name=an==='herr'?(UI.ort.name||I.name||'?'):b.name,w={op:'kredit',k:I.k,an:an,typ:an==='betr'?b.typ:'office',name:String(name).slice(0,60),gold:s,zins:K.zins,bis:(I.tag|0)+K.tage,
  risiko:an==='herr'?risikoHerr(UI.R):risikoBetr(b),id:id,ant:PM13&&an==='betr'?Math.round(UI.C.betrieb.marge*100):undefined,ertrag:an==='herr'?Math.round(s*B.herr.amtAnteil):preisBetr(b).ertrag,aus:an==='betr'?b.aus.slice(0,4).map(function(a){return[a[0],Math.round(a[1]*100)/100]}):[]};
 return befehl(w).then(function(e){return fertig(abgelehnt(e)||tx('heb.kredit.ok',{s:s,name:name,g:Math.floor(s*(100+K.zins)/100),bis:w.bis}))})}

// ── Handlungen ──
function fertig(s){UI.msg=s;if(UI.o.sprich)try{UI.o.sprich(s)}catch(x){}return neuLaden()}
function abgelehnt(e){return e&&!e.ok?tx('heb.fehler',{g:grund(e.grund)}):null}
function kauf(x,a){var k=UI.info.k,m=a>0?Math.floor(x.v*a):Math.floor(x.v);if(m<1)return Promise.resolve();
 return markt({op:'kauf',k:k,w:x.id,m:m,gmax:gold()}).then(function(r){if(!r||!(r.m>0))return fertig(tx(r&&r.arm?'heb.zuwenig':'heb.kauf.leer'));
  if(r.gold>gold()){markt({op:'dazu',k:k,w:x.id,m:r.m});return fertig(tx('heb.zuwenig'))}
  return befehl({op:'kauf',k:k,w:x.id,m:r.m,gold:r.gold}).then(function(e){var f=abgelehnt(e);if(f){markt({op:'dazu',k:k,w:x.id,m:r.m});return fertig(f)}
   return fertig(tx('heb.kauf.ok',{m:Math.floor(r.m),name:x.name,g:r.gold}))})})}
function verkauf(x,a,op){var k=UI.info.k,m=Math.floor((lager()[x.id]||0)*a);if(m<1)return Promise.resolve();
 return markt({op:'verkauf',k:k,w:x.id,m:m}).then(function(r){if(!r)return fertig(tx('heb.keinMarkt'));
  return befehl({op:'verkauf',k:k,w:x.id,m:m,gold:r.gold}).then(function(e){return fertig(abgelehnt(e)||tx('heb.verkauf.ok',{m:m,name:x.name,g:r.gold}))})})}
function flut(w){var k=UI.info.k,m=Math.floor(lager()[w]||0),C=UI.C;if(m<1)return Promise.resolve();
 return markt({op:'flut',k:k,w:w,m:m,t:C.flutTage,dump:C.flutDump}).then(function(r){if(!r)return fertig(tx('heb.keinMarkt'));
  return befehl({op:'flut',k:k,w:w,m:m,gold:r.gold}).then(function(e){return fertig(abgelehnt(e)||tx('heb.flut.ok',{m:m,name:wareName(w),t:C.flutTage,g:r.gold}))})})}
function betrieb(b){var P=preisBetr(b),k=UI.info.k;if(P.preis>gold())return fertig(tx('heb.zuwenig'));
 return befehl({op:'betrieb',k:k,typ:b.typ,name:String(b.name).slice(0,60),gold:P.preis,ertrag:P.ertrag,id:rid(),ant:PM13?Math.round(UI.C.betrieb.marge*100):undefined,aus:b.aus.slice(0,4).map(function(a){return[a[0],Math.round(a[1]*100)/100]})})
  .then(function(e){return fertig(abgelehnt(e)||tx('heb.betr.ok',{name:b.name,g:P.preis}))})}
function liefer(id,l){var m=meld(),b=m&&(m.betr||[]).filter(function(x){return x.id===id})[0];if(!b)return Promise.resolve();
 return befehl({op:'liefer',id:id,liefer:l}).then(function(e){var f=abgelehnt(e);if(f)return fertig(f);
  return markt({op:'halten',k:b.k,kid:id,l:l>=100?[]:b.aus.map(function(a){return[a[0],a[1]*(100-l)/100]})}).then(function(){return fertig(tx('heb.betr.liefer',{name:b.name,ort:'#'+b.k,e:Math.round(b.ertrag*l/100),l:l}))})})}
function mangel(x){var P=preisMangel(x),k=UI.info.k,M=UI.C.mangel,id=rid();if(P.g>gold())return fertig(tx('heb.zuwenig'));
 return befehl({op:'mangel',k:k,w:x.id,gold:P.g,id:id,bis:(UI.info.tag|0)+M.tage,m:P.m}).then(function(e){var f=abgelehnt(e);if(f)return fertig(f);
  return markt({op:'mangel',k:k,w:x.id,anteil:M.anteil,t:M.tage,kid:id}).then(function(r){if(!r||!(r.m>0)){befehl({op:'beute',id:id,gold:P.g});return fertig(tx('heb.mangel.leer'))}
   return fertig(tx('heb.mangel.ok',{m:Math.floor(r.m),name:x.name,bis:r.bis}))})})}
function beute(id){var nm=vstName(id,'goods');return markt({op:'beute',k:UI.info.k,kid:id}).then(function(r){if(!r)return fertig(tx('heb.fehler',{g:grund('no_cache')}));var g0=Math.floor(r.gold*UI.C.mangel.beuteAnteil),g=deckel(id,g0);
 return befehl({op:'beute',id:id,gold:g}).then(function(){return fertig(tx('heb.beute.ok',{g:nm,gold:g})+(g<g0?' '+tx('heb.pm13.haendler',{g:g0-g}):''))})})}
var BUSY=false;
function klick(ev){var d=UI.box,b=ev.target&&ev.target.closest?ev.target.closest('[data-h]'):null;if(ev.target===d){zu();return}if(!b||b.disabled)return;var h=b.dataset.h,I=UI.info;
 if(h==='zu')return zu();if(h==='reiter'){UI.reiter=b.dataset.r;UI.msg='';return zeigen()}if(BUSY||!I)return;var x=I.waren[+b.dataset.i];
 var p=h==='kauf'?kauf(x,+b.dataset.a):h==='verkauf'?verkauf(x,+b.dataset.a):h==='verkaufW'?verkauf({id:b.dataset.w,name:wareName(b.dataset.w)},1):h==='flut'?flut(b.dataset.w):h==='betr'?betrieb(I.betriebe[+b.dataset.i]):h==='liefer'?liefer(+b.dataset.id,+b.dataset.l):
  h==='mangel'?mangel(x):h==='beute'?beute(+b.dataset.id):h==='karren'?karren(+b.dataset.k,b.dataset.w):
  h==='mono'?recht('mono',{gr:(UI.R.gruppen||[]).filter(function(g){return g.id===b.dataset.g})[0]}):h==='maut'?recht('maut',{s:+b.dataset.s}):h==='sperre'?recht('sperre',{t:+b.dataset.t}):
  h==='gpreis'||h==='gmenge'||h==='gziel'?recht(h,{x:x}):h==='einzug'?einzug(+b.dataset.id):h==='kredit'?kredit(b.dataset.an,+b.dataset.s,I.betriebe[+b.dataset.i]):null;   // N16bif(!p)return;BUSY=true;b.disabled=true;
 p.then(function(){BUSY=false},function(err){BUSY=false;UI.msg=tx('heb.fehler',{g:(typeof AT3KLAR==='function'?AT3KLAR(err&&err.message||err):err&&err.message||err)});zeigen()})}

var API={PM13:PM13,kPlan:kPlan,AUS:AUS,AUS_B:AUS_B,kostMono:kostMono,kostMaut:kostMaut,kostSperre:kostSperre,kostGilde:kostGilde,risikoHerr:risikoHerr,risikoBetr:risikoBetr,oeffnen:oeffnen,zu:zu,beiMeld:beiMeld,preisBetr:preisBetr,preisMangel:preisMangel,_ui:UI};
root.AT3HEBELUI=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:this);
