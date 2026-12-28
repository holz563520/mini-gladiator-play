// WAS DIE DATEI TUT: Lügenbücher (AT3 Schritt I16b, AT3_FAHRPLAN.md): self.AT3BUECHER. In „Deal with it“ an einer Stadt lässt man ein Buch schreiben: Thema, Ware oder Stadt, Behauptung,
// wie dick gelogen wird, dann Vorschau mit Preis und Wirkung. Kein Bibliotheksgebäude, kein zweiter Wirtschaftskern.
// 1) Weltkern (über dealwithit.js, Befehl „dwi“ mit h 'buch' und Feld bu): Regeln, Preis, höchstens drei Bücher zugleich, jede Kennung genau einmal. Spielstand z.dwi.bu (optional):
//    [{q Kennung, t Thema lob|hetze|stadt|glaube, k Ort, on Ortsname, g Warengruppe, zk, zn verleumdete Stadt, c Behauptung, s Stufe 1–3, von, bis}]. pruefe · buche · meld · fuerOrt · ausStand
// 2) Marktkern (hebel-n16c.js buecher): bekommt von spiel.js die Liste aus markt(bu); der Spielstand ist die Wahrheit, der Markt wird nur abgeglichen (nie doppelt, auch nach dem Laden).
//    Ware loben oder schlechtmachen = Mode in genau einem Ort, Stadt verleumden = Händler meiden sie, Glaube = nur Haltungen aus z.dwi. Deckel für eigene Geschäfte: deckel(b).
// 3) Hauptkern: Menü (oeffnen), Zitate beim Antippen (zitate für gerede.js, zitat für die Stadtansicht). Texte in sprache/buecher-en.json, erst beim ersten Buch oder Menü geladen.
// PM2: Feld bu.vor = Kennung eines Auftrags des Intrigenplaners, der beim Anheften schon bezahlt ist: Preis 0, gilt nur, während komitee/intrigen/buch.js genau diesen Auftrag ausführt (gilt), Deckel 0 (sein Gewinn zählt im Topf des Ziels).
// Nur erfundene Waren, Orte und ein erfundener Kult, nie wirkliche Gruppen. Niemand rächt sich am Spieler, Orte mit eigenem Betrieb bleiben von übler Nachrede verschont (E15).
// Kosten: nichts je Bild, nichts je Tick; ein Abgleich je Spieltag, sonst nur beim Antippen. Notausschalter ?i16=0: kein Menü, keine Zitate, keine Wirkung im Markt; Bücher bleiben gespeichert.
(function(root){
'use strict';
var AUS=/[?&]i16=0(?![0-9])/.test(root.location&&root.location.search||'');
var MAX=3,NACH=6,HALL=20;      // NACH: so lange nach dem Ende nimmt der Ort kein neues Buch über dieselbe Ware. HALL (wie NACH in hebel-n16c.js): so lange bleibt das Buch gemerkt, damit der Deckel gilt
// Vorschläge (Regel 11). lob/hetze: Nachfrage am ersten Tag, klingt bis zum Ende aus. stadt: Händler bleiben weg, dazu Handel und Stimmung der Stadt. glaube: Haltung + bis hoch, jeder n-te fühlt sich verspottet.
var STUFEN=[null,
 {preis:40,lob:{tage:20,plus:0.2},hetze:{tage:20,plus:-0.15},stadt:{tage:4,handel:-10,stimmung:-5},glaube:{tage:20,plus:6,hoch:20,jeder:0,minus:0}},
 {preis:70,lob:{tage:14,plus:0.4},hetze:{tage:14,plus:-0.3},stadt:{tage:7,handel:-20,stimmung:-10},glaube:{tage:14,plus:12,hoch:30,jeder:8,minus:-6}},
 {preis:110,lob:{tage:8,plus:0.7},hetze:{tage:8,plus:-0.5},stadt:{tage:10,handel:-30,stimmung:-15},glaube:{tage:8,plus:20,hoch:40,jeder:4,minus:-10}}];
var DECKEL=1.25;       // eigene Geschäfte gewinnen durch ein Buch höchstens das 1,25-Fache seines Preises
var THEMEN=['lob','hetze','stadt','glaube'],GRUPPEN=['food','drink','clothing','household','luxury','crops','animals','raw','arena-supplies'];
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function text(v,n){return typeof v==='string'&&v.length<=n}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function werte(b){return STUFEN[b.s][b.t]}
function preis(s){return STUFEN[s].preis}
function deckel(b){return b.t==='glaube'||b.vor!=null?0:Math.round(preis(b.s)*DECKEL)}

// ── 1) Weltkern ──
function form(b){return !!b&&typeof b==='object'&&THEMEN.indexOf(b.t)>=0&&ganz(b.s,1,3)&&ganz(b.c,0,15)&&text(b.on,60)&&
 (b.t==='lob'||b.t==='hetze'?GRUPPEN.indexOf(b.g)>=0:!b.g)&&(b.t==='stadt'?ganz(b.zk,0,1048575)&&text(b.zn,60):b.zk==null)&&(b.vor==null||text(b.vor,40)&&!!b.vor)}
function gilt(w){var P=root.AT3PMBUCH||(typeof module!=='undefined'&&module.exports?require('./komitee/intrigen/buch.js'):null);return !!P&&w.q===w.bu.vor&&P.gilt(w.bu.vor)}      // PM2
function pruefe(w){return form(w.bu)&&w.preis===(w.bu.vor!=null?0:preis(w.bu.s))&&(w.bu.vor==null||gilt(w))&&(w.bu.t!=='stadt'||w.bu.zk!==w.k)}
function laufend(L,tag){return (L||[]).filter(function(b){return b.bis>tag})}
// Warum geht dieses Buch gerade nicht? '' = geht
function sperre(L,k,b,tag){L=L||[];if(laufend(L,tag).length>=MAX)return 'voll';
 if(b.t==='lob'||b.t==='hetze')return L.some(function(x){return x.k===k&&x.g===b.g&&x.g&&x.bis+NACH>tag})?'ware':'';
 if(b.t==='stadt')return L.some(function(x){return x.t==='stadt'&&x.zk===b.zk&&x.bis+NACH>tag})?'stadt':'';
 return L.some(function(x){return x.t==='glaube'&&x.k===k&&x.bis>tag})?'glaube':''}
// Vor dem Bezahlen fragen (darf), danach eintragen (buche). D = z.dwi
function darf(D,w,tag){return (w.bu.vor==null||w.preis===0&&gilt(w))&&!(D.bu||[]).some(function(b){return b.q===w.q})&&!sperre(D.bu,w.k,w.bu,tag)}
function buche(z,D,w,tag,ort){var b=w.bu,W=werte(b),n={q:w.q,t:b.t,k:w.k,on:b.on,c:b.c,s:b.s,von:tag,bis:tag+W.tage};if(b.g)n.g=b.g;if(b.vor!=null)n.vor=b.vor;
 if(b.t==='stadt'){n.zk=b.zk;n.zn=b.zn;var O=ort(b.zk);if(O)[['handel',W.handel],['stimmung',W.stimmung]].forEach(function(e){if(O.ein.length<64)O.ein.push([e[0],e[1],n.bis,w.q])})}
 D.bu=(D.bu||[]).filter(function(x){return x.bis+HALL>tag});D.bu.push(n);return n}
function kopie(b){return JSON.parse(JSON.stringify(b))}
function meld(z){var D=z.dwi,t=Math.floor((z.tick|0)/12000);var L=D&&D.bu?D.bu.filter(function(b){return b.bis+HALL>t}).map(kopie):[];return L.length?L:null}
function fuerOrt(D,k,tag){return laufend(D&&D.bu,tag).filter(function(b){return b.k===k||b.zk===k}).map(kopie)}
// Kaputte Einträge fallen einzeln weg, der übrige Stand bleibt
function ausStand(L){return (Array.isArray(L)?L:[]).filter(function(b){return form(b)&&text(b.q,40)&&b.q&&ganz(b.k,0,1048575)&&ganz(b.von,0,2147483647)&&ganz(b.bis,b.von+1,b.von+60)}).slice(-16).map(kopie)}

// ── 2) Liste für den Marktkern (hebel-n16c.js buecher) ──
function markt(L){return (L||[]).filter(function(b){return b.t!=='glaube'}).map(function(b){var W=werte(b);
 return b.t==='stadt'?{b:b.q,k:b.zk,g:null,plus:0,von:b.von,bis:b.bis,max:deckel(b)}:{b:b.q,k:b.k,g:b.g,plus:W.plus,von:b.von,bis:b.bis,max:deckel(b)}})}

// ── 3) Hauptkern ──
var TX=null,LD=null,O={};
function setze(d){TX=d}
function laden(json){if(TX)return Promise.resolve(true);return LD||(LD=json('sprache/buecher-en.json').then(function(d){TX=d;return true},function(x){LD=null;throw x}))}
function T(k,w){var s=TX&&TX.texte[k];if(s==null)return k;for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function gross(s){return s?s.charAt(0).toUpperCase()+s.slice(1):''}
function kurz(n){return String(n||'').split(',')[0]}      // „Sarrelane, Where Ships Go to Rust“ → „Sarrelane“
function fuell(s,b){var m=TX.marken[b.g]||'';s=s.split('{ort}').join(kurz(b.zn)).split('{hier}').join(kurz(b.on)).split('{kult}').join(TX.kult);return gross(s.split('{G}').join(gross(m)).split('{g}').join(m))}
function satz(b){var L=TX.buecher[b.t];return L[b.c%L.length]}
function titel(b){return fuell(satz(b).titel,b)}
function lage(){var L=root.AT3SPIEL&&root.AT3SPIEL.buecher;return{bu:L&&L.l||[],tag:L?L.tag|0:Math.floor(((root.AT3SPIEL&&root.AT3SPIEL.tick)|0)/12000)}}      // Meldung des Weltkerns (weltkern.js buSenden)
// Zitate der Leute aus Ort k (oder, ohne Nummer, aus dem Ort dieses Namens): höchstens zwei je Buch
function zitate(k,name){if(AUS||!TX)return [];var S=lage(),R=[];laufend(S.bu,S.tag).forEach(function(b){if(k!=null?b.k!==k:!name||b.on!==name)return;satz(b).zitate.forEach(function(s){R.push(fuell(s,b))})});return R}
// Stadtansicht: etwa jeder zweite Einwohner hat es gelesen; wer was sagt, bleibt gleich, solange die Bücher gleich sind
function zitat(k,nr){var L=zitate(k),h=mix((nr|0)+mix(k|0));return L.length&&h%2?L[(h>>>4)%L.length]:''}
function zeile(b,tag){return T(b.t==='stadt'?'bu.kopf.stadt':'bu.kopf.'+b.t,{titel:titel(b),ware:TX.waren[b.g]||'',ort:kurz(b.zn),hier:kurz(b.on),tage:b.bis-tag})}
function ortZeilen(D){return AUS||!TX||!D||!D.bu?[]:D.bu.map(function(b){return zeile(b,D.tag)})}
function plusText(n,ein){return (n>0?'+':n<0?'−':'±')+Math.abs(n)+(ein||'')}

// Haltungen nach einem Glaubensbuch: nur gezeigte Leute dieses Orts. Rückgabe [[Nummer, Ruf, Haltung]]
function haltungen(P,s){var W=STUFEN[s].glaube,R=[];P.forEach(function(p){if(p.nr==null||p.spieler)return;var a=p.haltung|0,n=a;
  if(W.jeder&&mix(p.nr)%W.jeder===0)n=Math.max(-100,a+W.minus);else if(a<W.hoch)n=Math.min(W.hoch,a+W.plus);if(n!==a)R.push([p.nr,p.ruf|0,n])});return R.slice(0,200)}

// Handlung im Menü „Deal with it“ (handlungen.js), die Schritte danach malt oeffnen
var AKTION={preis:function(){return preis(1)},grund:function(){var S=lage();return laufend(S.bu,S.tag).length>=MAX?'buchVoll':''},grundEn:{buchVoll:'All three scribes are already lying for you. Wait for one to run dry.'},
 folgen:function(){return []},vorschauSatz:function(){return{dauer:0,text:''}},ereignis:function(H,auf,r,q,tag){return{id:'e:'+q,art:'geruecht',tag:tag,beteiligte:[]}}};
// o: {json, karte(m) → Marktkern hebel16c, markt(k), meld() → Betriebe des Spielers, H → handlungen.json im Speicher}
function spiel(o){if(AUS)return null;O=o;return laden(o.json).then(function(){var H=o.H(),L=H&&H.handlungen,HD=root.AT3HANDLUNG;if(!L||!HD||L.some(function(h){return h.id==='buch'}))return;
 HD.erweitere('buch',AKTION);var i=L.map(function(h){return h.id}).indexOf('geruecht');L.splice(i+1,0,{id:'buch',en:T('bu.knopf'),de:'Buch schreiben lassen',en_kurz:T('bu.kurz'),ziele:['ort'],aktiv:true,schritt:'I16b',braucht:'',frei:false})})}

var Z=null;
function leerZ(el,v,zurueck){return{el:el,v:v,zurueck:zurueck,st:'thema',b:{},M:null,N:null,V:null,erg:null,nr:0}}
function besitz(k){var B=(O.meld&&O.meld()||{}).betr||[];return B.some(function(x){return (x.k|0)===(k|0)})}
function oeffnen(el,v,zurueck){Z=leerZ(el,v,zurueck);if(!el._bu){el._bu=1;el.addEventListener('click',klick)}malen();
 var z=Z;Promise.resolve(O.markt(v.k)).then(function(m){if(Z!==z)return;m=m&&m.markt||m;z.M=m&&m.gruppen||[];malen()},function(){if(Z===z){z.M=[];malen()}});
 Promise.resolve(O.karte({h:'nachbarn',k:v.k,max:6})).then(function(a){if(Z!==z)return;z.N=a&&a.hebel||[];malen()},function(){if(Z===z){z.N=[];malen()}})}
function offen(z){return Z===z&&!z.el.hidden&&!!z.el.querySelector('#buPanel')}
function gold(){var D=Z.v.ORT&&Z.v.ORT.dwi;return D&&D.gold!=null?D.gold|0:Z.v.gold|0}
function knopf(d,w,txt,klein,aus){var e=Z.v.esc;return '<button type="button" class="knopf reihe" data-bu="'+d+'" data-w="'+e(w)+'"'+(aus?' disabled':'')+'>'+e(txt)+(klein?'<small>'+e(klein)+'</small>':'')+'</button>'}
function zeileP(s,kl){return '<p class="'+(kl||'leise')+'">'+Z.v.esc(s)+'</p>'}
function buch(){return{t:Z.b.t,g:Z.b.g,zk:Z.b.zk,zn:Z.b.zn,on:Z.v.ortName,c:Z.b.c|0,s:Z.b.s|0}}
function grundText(g){return g?T('bu.nein.'+g):''}
function malen(){var e=Z.v.esc,b=Z.b,S=lage(),L=laufend(S.bu,S.tag),h='<div id="buPanel"><h3>'+e(T('bu.titel',{ort:kurz(Z.v.ortName)}))+'</h3>'+zeileP(T('bu.gold',{n:gold(),frei:MAX-L.length}));
 if(Z.st==='thema'){h+=zeileP(T('bu.frage.thema'),'satz');THEMEN.forEach(function(t){var g=t==='hetze'&&besitz(Z.v.k)?'eigen':t==='glaube'?sperre(S.bu,Z.v.k,{t:t},S.tag):'';h+=knopf('t',t,T('bu.t.'+t),grundText(g)||T('bu.t.'+t+'.kurz'),!!g)});
  if(L.length)h+=zeileP(T('bu.umlauf'))+'<ul>'+L.map(function(x){return '<li>'+e(zeile(x,S.tag))+(x.k!==Z.v.k?' '+e(T('bu.in',{hier:kurz(x.on)})):'')+'</li>'}).join('')+'</ul>'}
 else if(Z.st==='ware'){h+=zeileP(T('bu.frage.ware'),'satz');if(!Z.M)h+=zeileP(T('bu.laedt'));else{var W=Z.M.filter(function(m){return GRUPPEN.indexOf(m.id)>=0&&m.be>0}).sort(function(a,c){return GRUPPEN.indexOf(a.id)-GRUPPEN.indexOf(c.id)});if(!W.length)h+=zeileP(T('bu.keineWare'));
   W.forEach(function(m){var g=sperre(S.bu,Z.v.k,{t:b.t,g:m.id},S.tag);h+=knopf('g',m.id,TX.waren[m.id]+': '+TX.marken[m.id],grundText(g)||T('bu.preisJetzt',{n:geld(m.preis),lage:T('bu.ampel.'+(m.ampel||'fair'))}),!!g)})}}
 else if(Z.st==='stadt'){h+=zeileP(T('bu.frage.stadt'),'satz');if(!Z.N)h+=zeileP(T('bu.laedt'));else{if(!Z.N.length)h+=zeileP(T('bu.keineStadt'));
   Z.N.forEach(function(n){var g=besitz(n.k)?'eigen':sperre(S.bu,Z.v.k,{t:'stadt',zk:n.k},S.tag);h+=knopf('z',n.k,kurz(n.name),grundText(g)||T('bu.weit',{n:Math.max(1,Math.round(n.d))}),!!g)})}}
 else if(Z.st==='satz'){h+=zeileP(T('bu.frage.satz'),'satz');TX.buecher[b.t].forEach(function(x,i){h+=knopf('c',i,x.kurz,'“'+fuell(x.titel,buch())+'”')})}
 else if(Z.st==='dick'){h+=zeileP(T('bu.frage.dick'),'satz');[1,2,3].forEach(function(s){var p=preis(s),arm=gold()<p;h+=knopf('s',s,T('bu.s.'+s),T('bu.s.'+s+'.kurz')+' '+T('bu.s.'+(b.t==='stadt'?'stadt':'wert'),{n:p,tage:STUFEN[s][b.t].tage})+(arm?' '+T('bu.nein.gold'):''),arm)})}
 else if(Z.st==='vor'){var x=buch();h+='<p class="satz"><b>“'+e(titel(x))+'”</b><br>'+e(T('bu.s.'+x.s))+'. '+e(satz(x).kurz)+'.</p><ul id="buWirkung">'+wirkung(x).map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul>'+knopf('los','',T('bu.los',{n:preis(x.s)}),'')}
 else h+=zeileP(Z.erg.satz,'satz')+(Z.erg.text?'<ul>'+Z.erg.text.map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul>':'');
 h+='<div class="seiten">'+(Z.st==='laeuft'?'<span></span>':'<button type="button" class="knopf klein" data-bu="zurueck">'+e(T('bu.zurueck'))+'</button>')+'<button type="button" class="knopf klein" data-d="zu">'+e(T(Z.st==='fertig'?'bu.schluss':'bu.zu'))+'</button></div></div>';
 Z.el.innerHTML=h;if(root.AT3SPIEL)root.AT3SPIEL.buch={st:Z.st,b:kopie(Z.b),V:Z.V,erg:Z.erg,frei:MAX-L.length,gold:gold()}}
function geld(n){n=+n||0;return n>=20?String(Math.round(n)):(Math.round(n*10)/10).toFixed(1)}
// Was das Buch bewirkt, in Sätzen, vor dem Bezahlen
function wirkung(b){var W=werte(b),R=[],hier=kurz(b.on),dort=kurz(b.zn);
 if(b.t==='lob'||b.t==='hetze'){R.push(T('bu.w.nachfrage',{ware:TX.waren[b.g],ort:hier,d:plusText(Math.round(W.plus*100),' %'),tage:W.tage}));R.push(preisSatz(b))}
 else if(b.t==='stadt'){R.push(T('bu.w.meiden',{ort:dort,tage:W.tage}));R.push(T('bu.w.bilanz',{ort:dort,h:plusText(W.handel),s:plusText(W.stimmung)}));R.push(preisSatz(b))}
 else{var H=haltungen(leute(),b.s),auf=H.filter(function(e){return e[2]>alt(e[0])}).length;R.push(auf?T('bu.w.glaube',{n:auf,d:W.plus,hoch:W.hoch}):T('bu.w.glaube0'));if(H.length>auf)R.push(T('bu.w.spott',{n:H.length-auf,d:Math.abs(W.minus)}));R.push(T('bu.w.glaubeMarkt',{tage:W.tage}))}
 if(deckel(b))R.push(T('bu.w.deckel',{n:deckel(b)}));R.push(T('bu.w.ruhe'));return R}
function preisSatz(b){var V=Z.V;if(!V)return T('bu.laedt');var L=(V.gruppen||[]).filter(function(x){return x.ohne>0&&GRUPPEN.indexOf(x.id)>=0}).map(function(x){return{id:x.id,j:x.jetzt,o:x.ohne,m:x.mit,d:Math.round((x.mit/x.ohne-1)*100)}}).sort(function(a,c){return Math.abs(c.d)-Math.abs(a.d)});
 if(b.t==='stadt'){L=L.filter(function(x){return x.d}).slice(0,3);return L.length?T('bu.w.stadtPreis',{ort:kurz(b.zn),tage:V.tage,l:L.map(function(x){return TX.waren[x.id]+' '+plusText(x.d,' %')}).join(', ')}):T('bu.w.stadtPreis0',{ort:kurz(b.zn)})}
 var x=L[0],m=(Z.M||[]).filter(function(q){return q.id===b.g})[0];if(!x||!x.d||!m)return T('bu.w.preis0');var f=m.p>0?m.preis/m.p:1;
 return T('bu.w.preis',{ware:TX.waren[b.g],jetzt:geld(x.j*f),tage:V.tage,ohne:geld(x.o*f),mit:geld(x.m*f),d:plusText(x.d,' %')})}
var LEUTE=null;
function leute(){if(LEUTE&&LEUTE.z===Z)return LEUTE.P;var W=root.AT3DWI?root.AT3DWI.welt(Z.v):{personen:[]};LEUTE={z:Z,P:W.personen};return LEUTE.P}
function alt(nr){var p=leute().filter(function(x){return x.nr===nr})[0];return p?p.haltung|0:0}
function frageMarkt(){var z=Z,b=buch(),W=werte(b),nr=++z.nr;z.V=null;if(b.t==='glaube')return;var t=Math.min(b.s===3&&b.t!=='stadt'?3:5,W.tage);
 Promise.resolve(O.karte(b.t==='stadt'?{h:'vorschau',k:b.zk,tage:t,e:{art:'meiden',g:-1}}:{h:'vorschau',k:z.v.k,tage:t,e:{art:'mode',g:b.g,plus:W.plus,dauer:W.tage}})).then(function(a){if(Z!==z||z.nr!==nr)return;z.V=a&&a.hebel||{gruppen:[]};if(z.st==='vor')malen()},function(){if(Z===z&&z.nr===nr){z.V={gruppen:[]};if(z.st==='vor')malen()}})}
var VOR={ware:'thema',stadt:'thema',dick:'satz',vor:'dick',fertig:'thema'};
function klick(ev){var k=ev.target.closest&&ev.target.closest('[data-bu]');if(!k||!Z||!offen(Z))return;var a=k.dataset.bu,w=k.dataset.w,b=Z.b;
 if(a==='zurueck'){if(Z.st==='thema'){var f=Z.zurueck;Z=null;return f()}if(Z.st==='fertig'&&Z.erg.ok){var f2=Z.zurueck;Z=null;return f2()}
  Z.st=Z.st==='satz'?(b.t==='stadt'?'stadt':b.t==='glaube'?'thema':'ware'):VOR[Z.st]||'thema'}
 else if(a==='t'){Z.b={t:w};Z.st=w==='stadt'?'stadt':w==='glaube'?'satz':'ware'}
 else if(a==='g'){b.g=w;Z.st='satz'}
 else if(a==='z'){var n=Z.N.filter(function(x){return String(x.k)===w})[0];if(!n)return;b.zk=n.k;b.zn=String(n.name).slice(0,60);Z.st='satz'}
 else if(a==='c'){b.c=+w;Z.st='dick'}
 else if(a==='s'){b.s=+w;Z.st='vor';frageMarkt()}
 else if(a==='los'&&Z.st==='vor')return los();
 malen();if(Z.el.scrollIntoView)try{Z.el.scrollIntoView({block:'nearest'})}catch(x){}}
function los(){var z=Z,v=z.v,b=buch(),S=lage(),g=sperre(S.bu,v.k,b,S.tag),p=preis(b.s),q='b'+Date.now().toString(36)+(Math.random()*1e4|0);
 if(!g&&(b.t==='hetze'&&besitz(v.k)||b.t==='stadt'&&besitz(b.zk)))g='eigen';if(!g&&gold()<p)g='gold';if(g){z.st='fertig';z.erg={ok:0,satz:grundText(g)};return malen()}
 var bu={t:b.t,c:b.c,s:b.s,on:String(b.on).slice(0,60)};if(b.g)bu.g=b.g;if(b.t==='stadt'){bu.zk=b.zk;bu.zn=b.zn}
 var w={k:v.k|0,h:'buch',a:'buch-'+b.t,q:q,ziel:{art:'ort',id:'o'+v.k},preis:p,per:b.t==='glaube'?haltungen(leute(),b.s):[],gef:[],ein:[],ger:[],bez:[],kon:[],bu:bu},text=wirkung(b).slice(0,b.t==='stadt'?2:1);
 z.st='laeuft';z.erg={ok:-1,satz:T('bu.laeuft')};malen();v.befehl(w);
 var n=0;(function warte(){setTimeout(function(){if(!offen(z))return;Promise.resolve(v.nachher?v.nachher(q):null).then(function(e){if(!offen(z))return;if(!e&&++n<8)return warte();if(root.AT3SPIEL&&v.ORT&&e&&e.ok&&v.ORT.dwi)v.ORT.dwi.gold=(v.ORT.dwi.gold|0)-p;
   z.st='fertig';LEUTE=null;z.erg=e&&e.ok?{ok:1,q:q,satz:T('bu.fertig',{titel:titel(b),ort:kurz(b.on)}),text:[T('bu.bezahlt',{n:p})].concat(text)}:{ok:0,satz:T(e?'bu.abgelehnt':'bu.still')};malen()})},400)})()}

var A={AUS:AUS,MAX:MAX,NACH:NACH,HALL:HALL,STUFEN:STUFEN,THEMEN:THEMEN,GRUPPEN:GRUPPEN,preis:preis,deckel:deckel,pruefe:pruefe,sperre:sperre,darf:darf,buche:buche,meld:meld,fuerOrt:fuerOrt,ausStand:ausStand,laufend:laufend,
 markt:markt,setze:setze,laden:laden,titel:titel,zitate:zitate,zitat:zitat,ortZeilen:ortZeilen,haltungen:haltungen,spiel:spiel,oeffnen:oeffnen};
root.AT3BUECHER=A;if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
