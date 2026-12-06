// WAS DIE DATEI TUT: Knöpfe für die Hebel aus N16c im Spiel (AT3 Schritt N16c2, Rechnung in hebel-n16c.js im Marktkern, N16c1). Hauptkern, nur beim Antippen.
// 1) Am Ort (Knopf „Dirty tricks“ unter der Markttabelle): Marktgerücht (Seuche, Krieg, gute Ernte, „verzweifelt nach …“ mit Warengruppe), Speicher abbrennen
//    (Gruppe), Brunnen verderben, Mode von der eigenen Arena aus (Gruppe, Reichweite nach Ruhm). 2) An der beladenen Karawane im Verkehr (neben dem Überfall):
//    „Bribe the carter“ → Umleiten an einen von 3 nahen Orten. Jeder Hebel zuerst mit Berater-Vorschau (Nachricht hebel h vorschau: Preis jetzt, in 10 Tagen
//    ohne und mit Eingriff), dann „Do it“: zuerst der Marktkern (Wirkung, Spielstand mit dem Marktstand), danach bucht der Weltkern den Preis (Befehl dwi,
//    Protokoll von Deal with it; bei zu wenig Gold nichts). Spielerschutz (E15): Orte mit eigenem Betrieb (N16a) bleiben unberührt, ebenso Karawanen auf dem
//    Weg zu so einem Ort; eigene Karawanen bekommen keinen Knopf (wie beim Überfall). Preise aus daten/hebel-n16c.json (Vorschläge, Regel 11), Texte englisch.
// Kosten: nichts je Bild oder Tick, je Klick ein bis zwei Fragen an den Marktkern. Notausschalter ?n16c2=0 (keine Knöpfe), ?n16c=0 schaltet auch die Rechnung ab.
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&](n16c2|n16c)=0/.test(Q);
var J=null,TX=null,LD=null,GW=600,ZF=1024;
var RUM=['seuche','krieg','ernte','mangel'],GRUPPE={mangel:1,speicher:1,mode:1};
function laden(json){if(LD)return LD;return LD=Promise.all([json('daten/hebel-n16c.json'),json('sprache/hebel-n16c-en.json')]).then(function(r){J=r[0];TX=r[1];return r},function(x){LD=null;throw x})}
function T(k,w){var s=TX&&TX[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function zahl(x){x=+x||0;return x>=100?String(Math.round(x)):x>=10?x.toFixed(1):x.toFixed(2)}
// Preis eines Hebels (Gold)
function preis(art,wachen){if(!J)return 0;if(art==='umleiten')return (J.umleiten.preis|0)+(J.umleiten.jeWache|0)*(wachen|0);if(art==='mode')return J.mode.preis|0;
 if(art==='speicher'||art==='brunnen')return (J.sabotage[art].preis|0);return J.geruecht.preis|0}
// Eingriff für die Vorschau des Beraters (hebel-n16c.js vorschau)
function eingriff(art,g){if(art==='seuche'||art==='krieg')return{art:'meiden',g:-1};if(art==='ernte')return{art:'meiden',g:'food'};if(art==='mangel')return{art:'stuermen',g:g};
 if(art==='speicher')return{art:'speicher',g:g};if(art==='brunnen')return{art:'brunnen'};if(art==='mode')return{art:'mode',g:g};return null}
// Spielerschutz: eigener Betrieb am Ort (Meldung des Weltkerns aus hebel.js, N16a)
function besitz(meld,k){var B=meld&&meld.betr;if(!B)return false;for(var i=0;i<B.length;i++)if((B[i].k|0)===(k|0))return true;return false}
// Zelle der eigenen Arena aus der Heimatlage (Felder) wie gladiatoren.js orteUm
function zelle(h){if(!h||!(h[0]>=0)||!(h[1]>=0))return -1;return Math.floor(h[0]/ZF)+Math.floor(h[1]/ZF)*GW}
function raten(e,V){if(!V||!V.gruppen||!V.gruppen.length)return '<p class="leise">'+e(T('n16c.rat.nichts'))+'</p>';
 return '<p class="leise">'+e(T('n16c.rat.kopf',{tage:V.tage}))+'</p><ul>'+V.gruppen.slice(0,4).map(function(x){var d=x.ohne>0?Math.round((x.mit/x.ohne-1)*100):0;
  return '<li>'+e(T('n16c.rat.zeile',{g:x.name||x.id,jetzt:zahl(x.jetzt),ohne:zahl(x.ohne),mit:zahl(x.mit),d:(d>0?'+':d<0?'−':'±')+Math.abs(d)}))+'</li>'}).join('')+'</ul>'}

// ── 1) Am Ort: o = {k, name, gruppen [{id,name}], karte(m), befehl(w), gold(), meld(), heim() → Promise [sx,sy], ruhm(), esc, zeige(html)} ──
var Z={o:null,art:null,g:'food',stufe:'wahl',V:null,erg:null};
function ortOeffnen(o){Z.o=o;Z.art=null;Z.stufe='wahl';Z.V=null;Z.erg=null;if(!o.gruppen.some(function(x){return x.id===Z.g}))Z.g=o.gruppen.length?o.gruppen[0].id:'food';ortMalen()}
function ortZu(){var o=Z.o;Z.o=null;if(o&&o.zeige)o.zeige('');stand()}
function stand(){if(root.AT3SPIEL)root.AT3SPIEL.n16c2=Z.o?{k:Z.o.k,art:Z.art,g:Z.g,stufe:Z.stufe,V:Z.V,erg:Z.erg,frage:Z.frage||null,besitz:besitz(Z.o.meld(),Z.o.k)}:null}
function ortMalen(){var o=Z.o;if(!o)return;var e=o.esc,h='<div class="dwi" id="n16cOrt"><h3>'+e(T('n16c.titel',{ort:o.name}))+'</h3><p class="leise">'+e(T('n16c.gold',{n:o.gold()|0}))+'</p>';
 if(besitz(o.meld(),o.k))h+='<p class="satz">'+e(T('n16c.schutz'))+'</p>';
 else if(Z.stufe==='wahl'){h+='<p class="leise">'+e(T('n16c.intro'))+'</p><label class="leise">'+e(T('n16c.gruppe'))+' <select data-n16c="g">'+o.gruppen.map(function(x){return '<option value="'+e(x.id)+'"'+(x.id===Z.g?' selected':'')+'>'+e(x.name||x.id)+'</option>'}).join('')+'</select></label>';
  h+='<p><b>'+e(T('n16c.ger.kopf'))+'</b><br>'+RUM.map(function(a){return '<button type="button" class="knopf klein" data-n16c="'+a+'">'+e(T('n16c.a.'+a,{g:gname(Z.g)}))+'</button>'}).join(' ')+'</p>';
  h+='<p><b>'+e(T('n16c.sab.kopf'))+'</b><br>'+['speicher','brunnen'].map(function(a){return '<button type="button" class="knopf klein" data-n16c="'+a+'">'+e(T('n16c.a.'+a,{g:gname(Z.g)}))+'</button>'}).join(' ')+'</p>';
  h+='<p><b>'+e(T('n16c.mode.kopf'))+'</b><br><button type="button" class="knopf klein" data-n16c="mode">'+e(T('n16c.a.mode',{g:gname(Z.g)}))+'</button></p>'}
 else if(Z.stufe==='rat'){h+='<p class="satz">'+e(T('n16c.rat.'+Z.art,{g:gname(Z.g),ort:o.name}))+'</p>'+(Z.V?raten(e,Z.V):'<p class="leise">'+e(T('n16c.rat.laedt'))+'</p>');
  var p=preis(Z.art);h+='<p class="leise">'+e(T('n16c.preis',{n:p}))+'</p>'+((o.gold()|0)<p?'<p class="satz">'+e(T('n16c.arm'))+'</p>':'<button type="button" class="knopf reihe" data-n16c="los">'+e(T('n16c.los'))+'</button>')+' <button type="button" class="knopf klein" data-n16c="zurueck">'+e(T('n16c.zurueck'))+'</button>'}
 else if(Z.stufe==='laeuft')h+='<p class="leise">'+e(T('n16c.laeuft'))+'</p>';
 else h+='<p class="satz">'+e(Z.erg.satz)+'</p>'+(Z.erg.text?'<ul>'+Z.erg.text.map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul>':'')+'<button type="button" class="knopf klein" data-n16c="zurueck">'+e(T('n16c.zurueck'))+'</button>';
 h+='<div class="seiten"><span></span><button type="button" class="knopf klein" data-n16c="zu">'+e(T('n16c.zu'))+'</button></div></div>';o.zeige(h);stand()}
function gname(id){var o=Z.o,L=o&&o.gruppen||[];for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i].name||id;return id}
function wahl(art){var o=Z.o;if(!o||besitz(o.meld(),o.k))return;Z.art=art;Z.stufe='rat';Z.V=null;ortMalen();var e=eingriff(art,Z.g);
 Promise.resolve(o.karte({h:'vorschau',k:o.k,e:e})).then(function(a){if(Z.o!==o||Z.art!==art||Z.stufe!=='rat')return;Z.V=a&&a.hebel||{gruppen:[]};ortMalen()},function(){})}
function ortLos(){var o=Z.o,art=Z.art,g=Z.g,p=preis(art);if(!o||besitz(o.meld(),o.k))return;if((o.gold()|0)<p){Z.stufe='fertig';Z.erg={satz:T('n16c.arm')};return ortMalen()}
 Z.stufe='laeuft';ortMalen();
 var frage=art==='speicher'||art==='brunnen'?Promise.resolve({h:'sabotage',k:o.k,a:art,g:g}):art==='mode'?Promise.resolve(o.heim()).then(function(h){var z=zelle(h);return z<0?null:{h:'mode',zelle:z,ruhm:+o.ruhm()||0,g:g}}):Promise.resolve({h:'geruecht',k:o.k,a:art,g:g});
 frage.then(function(m){Z.frage=m;return m?o.karte(m):null}).then(function(a){if(Z.o!==o)return;var R=a&&a.hebel;
  if(!R||(art==='brunnen'&&!(R.gruppen&&R.gruppen.length))){Z.erg={satz:T(art==='mode'?'n16c.mode.keiner':'n16c.nichts')};Z.stufe='fertig';return ortMalen()}
  o.befehl(dwi(o.k,art==='mode'?'einfluss':art==='speicher'||art==='brunnen'?'sabotage':'geruecht',art,{art:'ort',id:'o'+o.k},p));
  var text=[T('n16c.bezahlt',{n:p})];
  if(art==='speicher')text.push(T('n16c.f.speicher',{n:zahl(R.weg&&R.weg[0]?R.weg[0][1]:0),g:gname(g)}));
  else if(art==='brunnen')text.push(T('n16c.f.brunnen',{g:R.gruppen.join(', '),tage:R.bis-R.von}));
  else if(art==='mode')text.push(T('n16c.f.mode',{n:R.orte,r:R.radius,g:gname(g),tage:R.bis-R.von}));
  else text.push(T('n16c.f.geruecht',{tage:R.bis-R.von}));
  Z.erg={satz:T('n16c.fertig.'+art,{ort:o.name,g:gname(g)}),text:text};Z.stufe='fertig';ortMalen()},function(){if(Z.o!==o)return;Z.erg={satz:T('n16c.nichts')};Z.stufe='fertig';ortMalen()})}
function dwi(k,h,a,ziel,p){return{k:k|0,h:h,a:('n16c-'+a).slice(0,24),q:('h'+Date.now().toString(36)).slice(0,40),ziel:{art:ziel.art,id:String(ziel.id).slice(0,60)},preis:p|0,per:[],gef:[],ein:[],ger:[],bez:[],kon:[]}}
function ortKlick(b){var d=b&&b.dataset&&b.dataset.n16c;if(!d||!Z.o)return false;if(d==='g')return true;
 if(d==='zu')ortZu();else if(d==='zurueck'){Z.stufe='wahl';Z.art=null;Z.V=null;ortMalen()}else if(d==='los'&&Z.stufe==='rat')ortLos();
 else if(Z.stufe==='wahl'&&(RUM.indexOf(d)>=0||d==='speicher'||d==='brunnen'||d==='mode'))wahl(d);return true}
function ortWahl(sel){if(!Z.o||!sel||!sel.dataset||sel.dataset.n16c!=='g')return false;Z.g=sel.value;ortMalen();return true}

// ── 2) Karawane: o = {a (Auskunft der Reise), e (Ladung), wachen, karte(m), befehl(w), gold(), meld(), esc, zeige(html)} ──
var U={o:null,stufe:'laedt',Z:null,wahl:-1,V:null,erg:null};
function hauptWare(e){var W=e&&e.waren||[],b=null;W.forEach(function(w){if(!b||(w.wert||0)>(b.wert||0))b=w});return b}
function kid(a){return 'k'+(a.schl||[]).join('.')}
function karaOeffnen(o){U.o=o;U.stufe='laedt';U.Z=null;U.wahl=-1;U.V=null;U.erg=null;karaMalen();if(besitz(o.meld(),o.a.nach))return;
 Promise.resolve(o.karte({h:'ziele',schl:o.a.schl})).then(function(a){if(U.o!==o)return;U.Z=a&&Array.isArray(a.hebel)?a.hebel:[];U.stufe='wahl';karaMalen()},function(){if(U.o!==o)return;U.Z=[];U.stufe='wahl';karaMalen()})}
function karaZu(){var o=U.o;U.o=null;if(o&&o.zeige)o.zeige('');karaStand()}
function karaStand(){if(root.AT3SPIEL)root.AT3SPIEL.n16c2kara=U.o?{stufe:U.stufe,ziele:U.Z,wahl:U.wahl,V:U.V,erg:U.erg,preis:preis('umleiten',U.o.wachen)}:null}
function karaMalen(){var o=U.o;if(!o)return;var e=o.esc,a=o.a,p=preis('umleiten',o.wachen),h='<div class="dwi" id="n16cKara"><h3>'+e(T('n16c.uml.titel',{nach:a.nachName}))+'</h3><p class="leise">'+e(T('n16c.gold',{n:o.gold()|0}))+'</p>';
 if(besitz(o.meld(),a.nach))h+='<p class="satz">'+e(T('n16c.uml.schutz',{nach:a.nachName}))+'</p>';
 else if(U.stufe==='laedt')h+='<p class="leise">'+e(T('n16c.rat.laedt'))+'</p>';
 else if(U.stufe==='wahl'){if(!U.Z.length)h+='<p class="satz">'+e(T('n16c.uml.keine'))+'</p>';
  else h+='<p class="leise">'+e(T('n16c.uml.intro',{n:p,w:o.wachen|0}))+'</p><p>'+U.Z.map(function(z,i){return '<button type="button" class="knopf klein" data-n16u="'+i+'">'+e(T('n16c.uml.ziel',{name:z.name,d:z.d}))+'</button>'}).join(' ')+'</p>'}
 else if(U.stufe==='rat'){var z=U.Z[U.wahl],w=hauptWare(o.e);h+='<p class="satz">'+e(T('n16c.uml.rat',{nach:a.nachName,ziel:z.name}))+'</p>';
  if(!U.V)h+='<p class="leise">'+e(T('n16c.rat.laedt'))+'</p>';else{h+='<p class="leise">'+e(T('n16c.uml.alt',{ort:a.nachName}))+'</p>'+raten(e,U.V[0])+'<p class="leise">'+e(T('n16c.uml.neu',{ort:z.name}))+'</p>'+raten(e,U.V[1])}
  if(w)h+='<p class="leise">'+e(T('n16c.uml.ladung',{g:w.name,n:zahl(w.m)}))+'</p>';
  h+='<p class="leise">'+e(T('n16c.preis',{n:p}))+'</p>'+((o.gold()|0)<p?'<p class="satz">'+e(T('n16c.arm'))+'</p>':'<button type="button" class="knopf reihe" data-n16u="los">'+e(T('n16c.los'))+'</button>')+' <button type="button" class="knopf klein" data-n16u="zurueck">'+e(T('n16c.zurueck'))+'</button>'}
 else if(U.stufe==='laeuft')h+='<p class="leise">'+e(T('n16c.laeuft'))+'</p>';
 else h+='<p class="satz">'+e(U.erg.satz)+'</p>'+(U.erg.text?'<ul>'+U.erg.text.map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul>':'');
 h+='<div class="seiten"><span></span><button type="button" class="knopf klein" data-n16u="zu">'+e(T('n16c.zu'))+'</button></div></div>';o.zeige(h);karaStand()}
function karaWahl(i){var o=U.o,z=U.Z[i],w=hauptWare(o.e);if(!z)return;U.wahl=i;U.stufe='rat';U.V=null;karaMalen();if(!w){U.V=[null,null];return karaMalen()}
 Promise.all([o.karte({h:'vorschau',k:o.a.nach,e:{art:'liefer',g:w.id,m:-w.m}}),o.karte({h:'vorschau',k:z.k,e:{art:'liefer',g:w.id,m:w.m}})]).then(function(r){if(U.o!==o||U.wahl!==i)return;U.V=[r[0]&&r[0].hebel,r[1]&&r[1].hebel];karaMalen()},function(){})}
function karaLos(){var o=U.o,a=o.a,z=U.Z[U.wahl],p=preis('umleiten',o.wachen);if(!z||besitz(o.meld(),a.nach))return;if((o.gold()|0)<p){U.stufe='fertig';U.erg={satz:T('n16c.arm')};return karaMalen()}
 U.stufe='laeuft';karaMalen();
 Promise.resolve(o.karte({h:'umleiten',schl:a.schl,ziel:z.k})).then(function(x){if(U.o!==o)return;var R=x&&x.hebel;
  if(!R){U.erg={satz:T('n16c.uml.zuspaet')};U.stufe='fertig';return karaMalen()}
  o.befehl(dwi(a.heim,'bestechen','umleiten',{art:'karawane',id:kid(a)},p));
  U.erg={satz:T('n16c.uml.fertig',{ziel:R.zielName||z.name}),text:[T('n16c.bezahlt',{n:p}),T('n16c.uml.fehlt',{nach:a.nachName})]};U.stufe='fertig';karaMalen()},function(){if(U.o!==o)return;U.erg={satz:T('n16c.uml.zuspaet')};U.stufe='fertig';karaMalen()})}
function karaKlick(b){var d=b&&b.dataset&&b.dataset.n16u;if(d==null||!U.o)return false;
 if(d==='zu')karaZu();else if(d==='zurueck'){U.stufe='wahl';U.V=null;karaMalen()}else if(d==='los'&&U.stufe==='rat')karaLos();else if(U.stufe==='wahl'&&/^\d+$/.test(d))karaWahl(+d);return true}

var N={AUS:AUS,laden:laden,preis:preis,eingriff:eingriff,besitz:besitz,zelle:zelle,dwi:dwi,ortOeffnen:ortOeffnen,ortZu:ortZu,ortKlick:ortKlick,ortWahl:ortWahl,
 karaOeffnen:karaOeffnen,karaZu:karaZu,karaKlick:karaKlick,_Z:Z,_U:U,_J:function(j,t){if(j)J=j;if(t)TX=t;return J}};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3HEBEL16CUI=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
