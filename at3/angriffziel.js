// WAS DIE DATEI TUT: Karawane und Außenposten als Ziel von „Deal with it“ auf der Weltkarte (AT3 Schritt N10b2b1, baut auf N10b2a angriffzug.js auf).
// Karawane im Verkehr (Schalter „Traffic“) oder Außenposten eines angetippten Orts → „Deal with it“ → Angreifen; Gegner sind Wachen und Leute (angriff.js gegner).
// Die kleine Welt für handlungen.js entsteht wie in der Stadtansicht (dealwithit.js welt) über den Haken v.dazu: ein Eintrag in W.karawanen bzw. W.aussenposten
// mit Leuten (Karawane: der Reisende selbst, echte Person seines Heimatorts aus stadtleute.js Frage „ziel“; Außenposten: feste Personen aus Seed und Posten,
// Nummern ab NR0, damit sie nie mit Stadtleuten zusammenfallen) und Wachen (Zahl aus daten/angriffziel.json, Vorschläge Regel 11). Folgen buchen sich wie gewohnt
// in den Stand von Deal with it des Heimatorts (z.dwi.o[k]: Ruf, Haltung, Stimmung, Tote; Tote fehlen beim nächsten Mal).
// Eigener Abschnitt fürs Menü: HANDLUNGEN nennt, was an diesen Zielen angeboten wird (jetzt nur Angreifen). Andere Teile (N10c2b Hunde, N10d2b Überfall) hängen ihre
// Handlung selbst an (AT3ANGRIFFZIEL.HANDLUNGEN.push('ueberfall')), ohne diese Datei zu ändern.
// Kosten: nur je Antippen (eine Frage an den Weltkern, eine kleine Welt mit höchstens 1 + arbeiter Personen), nie je Weltgröße. Kerne: Rechnung überall, Anzeige im Hauptkern.
// RZ0 (RAUBZUG_FAHRPLAN.md): Die Zahl der Wachen am Außenposten kommt aus betriebe.js (hier nachgeladen), manche sind unbewacht, andere verrammelt. Vor dem Aufbruch steht sie nirgends (Liste „?“,
// Vorschau ohne Zahl über obj.verdeckt, angriff.js). Mit ?rz0=0 oder ?rz=0, oder wenn betriebe.js nicht lädt, gilt die alte Rechnung.
// WS8: Die Liste nennt den Berüchtigten mit Totenköpfen, sobald ihn ein Späher gesehen hat (betriebe.js sicht, wie die Liste Plunder), vorher „boss: ?“. Ohne Ausspähen (?rz0=0, ?rz=0) steht er gleich da.
// Notausschalter ?n10b2b=0 (kein Knopf, nichts geladen; ?n10b2=0 schaltet Angreifen ganz aus).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](n10b2b|n10b2|n10b)=0/.test(root.location.search||''));
var NR0=4000000, SLOTS=12000, JE=16;
var HANDLUNGEN=['angreifen'],POSTEN=[];   // N10d2b2: POSTEN = weitere Handlungen nur am Außenposten (Sabotage, Überfall aus sabotagefolgen.js)
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return h>>>0}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function pid(nr){return 'p'+nr}
function tx(C,k,w){var s=C&&C.texte&&C.texte[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}

// ── Ziel aus einer Karawane im Verkehr. a: Auskunft verkehr.js info (platz, kenn, heim, heimName, grund, x, y); leiter: Person aus stadtleute.js (oder null)
function karawane(C,a,leiter){var c=C.karawane||{},id='k'+a.platz+'.'+a.kenn,name=tx(C,'z.karawane',{heim:a.heimName||'?'});
 var extra=leiter&&leiter.nr!=null&&leiter.nr<NR0?[Object.assign({},leiter,{rolle:'arbeiter'})]:[];
 return{art:'karawane',k:a.heim|0,heimName:a.heimName||'',name:name,punkt:[Math.round(a.x)|0,Math.round(a.y)|0],ziel:{art:'karawane',id:id},extra:extra,
  obj:{id:id,name:name,wachen:(c.wachen|0)+(a.grund==='trade'?c.handel|0:0),leute:extra.map(function(p){return p.nr})}}}
// ── Ziel aus einem Außenposten p (aussenposten.js posten) des Orts k; pname = Anzeigename (aussenposten.js name)
function rz(seed,p,o){var B=root.AT3BETRIEBE;return B&&seed!=null?B.wachen(seed,p,Object.assign({mind:B.mindest(seed,p)},o)):null}
function wachenPosten(C,p,seed,o){var c=C.posten||{},w=rz(seed,p,o);return w?w.n: p.hof?c.hof|0:Math.min(c.wachenMax|0||3,(c.wachen|0)+Math.floor((p.arb|0)/Math.max(1,c.jeArbeiter|0||99)))}
function leutePosten(C,seed,p){var c=C.posten||{},N=C.namen||['?'],A=c.alter||[20,50],h0=hash((seed>>>0)+':'+p.id+':'+p.zelle+':'+p.nr),base=NR0+(h0%SLOTS)*JE,n=1+Math.min(p.arb|0,c.arbeiter|0),L=[];
 for(var i=0;i<n&&i<JE;i++){var h=mix(h0^Math.imul(i+1,0x9e3779b1)),nm=N[h%N.length];
  L.push({nr:base+i,k:p.zelle|0,name:tx(C,i?'z.arbeiter':'z.vorarbeiter',{name:nm}),rolle:i?'arbeiter':'vorarbeiter',alter:A[0]+(h>>>8)%(A[1]-A[0]+1),stand:i?1:2,kultur:1,gold:i?5:20})}
 return L}
function posten(C,seed,p,k,pname,o){var id='a'+p.zelle+'.'+p.nr,extra=leutePosten(C,seed,p);
 return{art:'aussenposten',k:k|0,name:pname,punkt:[p.x|0,p.y|0],ziel:{art:'aussenposten',id:id},extra:extra,obj:{id:id,name:pname,wachen:wachenPosten(C,p,seed,o),verdeckt:!!rz(seed,p,o),leute:extra.map(function(q){return q.nr}),typ:p.id,leiter:extra.length?pid(extra[0].nr):null}}}   // N10d2b2: Gebäudeart (Ware, Vorrat) und Vorarbeiter als Leiter (Schuld)
// ── Eintrag für die kleine Welt (Haken v.dazu in dealwithit.js welt): Tote fehlen schon in W.personen, also auch hier
function dazu(Z){return function(W,D,oid){var da={};W.personen.forEach(function(q){da[q.id]=1});
 var o={id:Z.obj.id,name:Z.obj.name,ort:oid,wachen:Z.obj.wachen|0,leute:Z.obj.leute.map(pid).filter(function(x){return da[x]})};if(Z.obj.typ)o.typ=Z.obj.typ;if(Z.obj.verdeckt)o.verdeckt=true;if(Z.obj.leiter&&da[Z.obj.leiter])o.leiter=Z.obj.leiter;
 var f=Z.art==='karawane'?'karawanen':'aussenposten';W[f]=(W[f]||[]).concat([o]);return W}}
// ── v für dealwithit.js zeigen: Ort ohne Gebäude, nur die Leute des Ziels. o: {gold, esc, befehl, angriff, nachher}
// RZ8: Angreifen am Außenposten läuft jetzt über Plunder (raublauf.js), hier bleiben Sabotage und bezahlte Räuber
function ohneAlt(L){var N=root.AT3RAUBLAUF?L.filter(function(h){return h!=='angreifen'}):L;return N.length?N:L}
function v(Z,D,o){o=o||{};return{k:Z.k,ortName:Z.name,ORT:{geb:[],chef:null,einw:Z.einw|0,dwi:D},GEB:{},extra:Z.extra,gold:o.gold!=null?o.gold:0,
 name:function(p){return p.name||pid(p.nr)},esc:o.esc||function(s){return String(s)},ziel:Z.ziel,gebName:function(){return ''},unterName:function(x){return x},
 befehl:o.befehl,nachher:o.nachher,angriff:o.angriff,punkt:Z.punkt,nur:Z.art==='aussenposten'?ohneAlt(HANDLUNGEN.concat(POSTEN)):HANDLUNGEN,dazu:dazu(Z)}}

// ── Anzeige (nur im Browser): eigenes Fenster über der Karte. o: {kern, esc, json, laden (Deal with it laden), gold(), befehl, angriff}
var UI={C:null,box:null};
function json(o){return UI.C?Promise.resolve(UI.C):o.json('daten/angriffziel.json').then(function(c){UI.C=c;return c})}
function fenster(o){zu();var d=document.createElement('div');d.id='zielDwiBox';d.className='arena-frage';
 d.innerHTML='<div class="arena-frage-box" style="text-align:left"><div id="zielDwi" class="dwi"></div></div>';document.body.appendChild(d);UI.box=d;
 d.addEventListener('click',function(ev){var el=document.getElementById('zielDwi');if(ev.target===d||(el&&el.hidden)||ev.target.dataset&&ev.target.dataset.z==='zu')zu()});return d.querySelector('#zielDwi')}
function zu(){if(UI.box){UI.box.remove();UI.box=null}if(root.AT3SPIEL)root.AT3SPIEL.ziel=null}
function stand(o,k,platz){var d={frage:'ziel',k:k|0,dwi:1};if(platz!=null)d.platz=platz|0;return o.kern.leute(d).then(function(a){if(!a)throw new Error('no world');if(a.fehler)throw new Error(a.fehler);return a})}
function zeigen(o,Z,a){var el=document.getElementById('zielDwi');if(!el)return;Z.einw=a.ort&&a.ort.einw;var D=a.ort&&a.ort.dwi;if(!D)throw new Error('no data');
 var V=v(Z,D,{gold:o.gold(),esc:o.esc,befehl:o.befehl,angriff:o.angriff,nachher:function(q){return stand(o,Z.k,Z.platz).then(function(b){V.ORT.dwi=b.ort.dwi;var L=b.ort.dwi.log||[];return L.filter(function(l){return l.q===q})[0]||null},function(){return null})}});
 if(root.AT3SPIEL)root.AT3SPIEL.ziel={art:Z.art,id:Z.ziel.id,k:Z.k,name:Z.name,leute:Z.obj.leute.length,wachen:Z.obj.wachen};root.AT3DWI.zeigen(el,V)}
function fehler(o,e){var el=document.getElementById('zielDwi');if(el)el.innerHTML='<p>'+o.esc(tx(UI.C,'z.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(e&&e.message||e):e&&e.message||e)}))+'</p><p><button class="knopf klein" data-z="zu">'+o.esc(tx(UI.C,'z.zu'))+'</button></p>';console.warn('Deal with it:',e)}
function warten(o){var el=fenster(o);el.innerHTML='<p class="leise">'+o.esc(tx(UI.C,'z.laedt'))+'</p>';return el}
// Karawane: a = Auskunft aus verkehr.js
function oeffneKarawane(o,a){return Promise.all([json(o),o.laden()]).then(function(){warten(o);return stand(o,a.heim,a.platz)}).then(function(r){
  var Z=karawane(UI.C,a,r.person);Z.platz=a.platz;zeigen(o,Z,r)}).catch(function(e){fehler(o,e)})}
// RZ0: betriebe.js mit Daten; scheitert es, bleibt die alte Rechnung. Wann zuletzt geraubt wurde, sagen die eigenen Karren (Meldung) und das Protokoll des Orts
var SRC=root.document&&root.document.currentScript&&root.document.currentScript.src||'',RZ=null;
function betriebe(){if(!SRC||/[?&]rz0?=0\b/.test(root.location&&root.location.search||''))return Promise.resolve();if(RZ)return RZ;
 return RZ=(root.AT3BETRIEBE?Promise.resolve():new Promise(function(ok,nein){var s=document.createElement('script');s.src=SRC.replace('angriffziel.js','betriebe.js');s.onload=ok;s.onerror=function(){nein(new Error('betriebe.js'))};document.head.appendChild(s)}))
  .then(function(){return root.AT3BETRIEBE.bereit}).catch(function(e){RZ=null;console.warn('RZ0:',e)})}
function raubzug(o){return o.kern.raubzug&&root.AT3BETRIEBE&&!root.AT3BETRIEBE.AUS?Promise.resolve(o.kern.raubzug()).catch(function(){return null}):Promise.resolve(null)}      // RZ1: eigene Raubzüge
function lage(o,k,p,D,R){var B=root.AT3BETRIEBE,f=o.kern.zustand&&o.kern.zustand.fuhren;if(!B||!D)return null;return{tag:D.tag|0,raub:B.letzterRaub(f&&f.bz,D.log,B.schluessel(k,B.idVon(p)),R&&R.raub)}}
// WS8: beruechtigte.js mit Daten; fehlt es, bleibt die Liste ohne Anführer
var BRL=null;
function beruecht(){if(!SRC)return Promise.resolve();if(BRL)return BRL;
 return BRL=(root.AT3BERUECHTIGT?Promise.resolve():new Promise(function(ok,nein){var s=document.createElement('script');s.src=SRC.replace('angriffziel.js','beruechtigte.js');s.onload=ok;s.onerror=function(){nein(new Error('beruechtigte.js'))};document.head.appendChild(s)}))
  .then(function(){return root.AT3BERUECHTIGT.bereit}).catch(function(e){BRL=null;console.warn('WS8:',e)})}
// „☠☠☠ Name“ = bekannt, '' = keiner (oder abgeschaltet), null = nicht ausgespäht. z = Meldung des Weltkerns (Spähberichte, Tick)
function chef(seed,p,k,z){var R=root.AT3BERUECHTIGT,B=root.AT3BETRIEBE,Z;if(!R||!R.an()||seed==null)return '';if(!rz(seed,p))return R.zeile(R.fuer(seed,'aussenposten','a'+p.zelle+'.'+p.nr,R.gefallene()));
 z=z||{};Z=B.ziel(seed,p,k,'',{});Z=Z&&B.sicht(Z,z.raubzug&&z.raubzug.berichte,Math.floor((z.tick||0)/12000));return !Z||Z.boss===null?null:R.zeile(Z.boss)}
// Außenposten eines Orts: P = {k, ort (Name), liste: Posten (aussenposten.js), namen: Anzeigenamen}; erst wählen, dann Deal with it
function oeffnePosten(o,P){return Promise.all([json(o),o.laden(),betriebe(),beruecht()]).then(function(){var el=fenster(o),e=o.esc,C=UI.C,h='<h3>'+e(tx(C,'z.posten.knopf'))+'</h3><p>'+e(tx(C,P.liste.some(function(p){return rz(o.seed,p)})?'z.posten.wer.rz':'z.posten.wer'))+'</p>';
  P.liste.forEach(function(p,i){var b=chef(o.seed,p,P.k,o.kern.zustand);h+='<button class="knopf reihe" data-z="p" data-i="'+i+'">'+e(P.namen[i])+(rz(o.seed,p)?'<br>':'')+'<small>'+e(rz(o.seed,p)?tx(C,b===null?'z.posten.zeile.fremd':'z.posten.zeile.rz',{n:1+(p.arb|0)}):tx(C,'z.posten.zeile',{n:1+(p.arb|0),w:wachenPosten(C,p)}))+'</small>'+(b?'<small>'+e(b)+'</small>':'')+'</button>'});
  h+='<div class="seiten"><span></span><button class="knopf klein" data-z="zu">'+e(tx(C,'z.zu'))+'</button></div>';el.innerHTML=h;if(root.AT3SPIEL)root.AT3SPIEL.ziel={art:'postenwahl',n:P.liste.length};
  el.addEventListener('click',function wahl(ev){var b=ev.target.closest('[data-z="p"]');if(!b)return;el.removeEventListener('click',wahl);var p=P.liste[+b.dataset.i];
   el.innerHTML='<p class="leise">'+e(tx(C,'z.laedt'))+'</p>';Promise.all([stand(o,P.k),raubzug(o)]).then(function(a){var r=a[0];zeigen(o,posten(C,o.seed,p,P.k,P.namen[+b.dataset.i],lage(o,P.k,p,r.ort&&r.ort.dwi,a[1])),r)}).catch(function(x){fehler(o,x)})})}).catch(function(x){fehler(o,x)})}

var AZI={AUS:AUS,NR0:NR0,HANDLUNGEN:HANDLUNGEN,POSTEN:POSTEN,karawane:karawane,posten:posten,leutePosten:leutePosten,wachenPosten:wachenPosten,chef:chef,dazu:dazu,v:v,oeffneKarawane:oeffneKarawane,oeffnePosten:oeffnePosten,zu:zu,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=AZI;else root.AT3ANGRIFFZIEL=AZI;
})(typeof self!=='undefined'?self:this);
