// WAS DIE DATEI TUT: Beute mit dem eigenen Karren (AT3 Schritt MV9, MARKT_FAHRPLAN.md): self.AT3BEUTEZUG. Ein freier Karren fährt zu einem produzierenden Betrieb (Außenposten
// eines Orts oder Werkstatt in der Stadt), die Zieher (Gladiatoren oder Rinder aus dem Stall) räumen ihn aus und nehmen nur mit, was auf den Karren passt. Daheim kommt die Beute ins
// Lagerhaus als Beute (z.lag.b) und liegt damit beim Stand Fenced Goods; von dort geht sie mit einer gewöhnlichen Fuhre (bringen) auch in eine andere Stadt.
// Rechenteil (Weltkern und Node, von fuhren.js geladen): okZiel prüft das Ziel im Befehl fuhreLos {art:'beute', bz:{art, k, id, name, w:[[Ware, Menge, Hehlergold]]}}; nehmen rechnet bei der
// Ankunft, was noch da ist (gesendeter voller Bestand minus das, was eigene Karren dort geholt haben und noch nicht nachgewachsen ist) und füllt den Karren nach Wert je Einheit bis zum Platz.
// Jede Wegnahme steht in z.fu.bz.t (Ort, Betrieb, Tag, Waren) und fehlt dem Betrieb, bis er sie in Z.tage Tagen gleichmäßig nachproduziert hat (fehlt). Dazu z.fu.bz.log für die Szene.
// Hauptkern (Browser): Knopf „Send your own cart“ in der Vorschau von Deal with it (Überfall am Außenposten, Sabotage an einer Werkstatt), hängt sich an lagerhaus.js losKnopf und
// dealwithit.js zeigen, ohne deren Ablauf zu ändern. Bestand wie sabotagefolgen.js (Ertrag von vorratTage Tagen eines Gebäudes, minus Beute), Hehlerwert wie der Überfall (Deckel hehlerMax).
// Szene: Steht ein Reisender aus dem beraubten Ort am Markt, während seine Ware bei Fenced Goods liegt, schreit er los, und der Hehler hat plötzlich Fisch (ludus/staende.js erkannt).
// Spielerschutz: anonym, keine Toten, keine Ortsfolgen gegen den Spieler; eigene Fuhren sind nie ein Ziel (verkehr.js). Kosten: Rechnung nur bei Abfahrt und Ankunft, nichts je Tick;
// im Hauptkern ein Blick alle 1,5 s auf höchstens zwölf Kunden. Texte sprache/beutezug-en.json. Notausschalter ?mv9=0 (auch ?mv=0): kein Knopf, keine neuen Beutefahrten, wer unterwegs ist, kommt heim.
(function(root){
'use strict';
var Q=root.location&&root.location.search||'',AUS=/[?&]mv9?=0\b/.test(Q);
var TAG=12000,MAXM=1000000,MAXG=10000000,MAXW=8,MAXT=40,MAXLOG=20,ARTZ=['aussenposten','gebaeude'];
var Z={tage:3,logTage:30,szeneAbstand:40,szeneJeKunde:1};      // Vorschläge (Regel 11): tage wie vorratTage in daten/sabotagefolgen.json
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}

// ── Rechenteil ──
function okZiel(b){if(!b||typeof b!=='object'||ARTZ.indexOf(b.art)<0||!G(b.k,0,65535)||!txt(b.id,40)||!txt(b.name,60)||!Array.isArray(b.w)||!b.w.length||b.w.length>MAXW)return false;var da={};
 return b.w.every(function(e){if(!Array.isArray(e)||e.length!==3||!txt(e[0],40)||!G(e[1],1,MAXM)||!G(e[2],0,MAXG)||da[e[0]])return false;return da[e[0]]=true})}
function schluessel(b){return b.k+'/'+b.art+'/'+b.id}
function neu(){return{t:[],log:[],n:0}}
function kopieZiel(b){return{art:b.art,k:b.k,id:b.id,name:b.name,w:b.w.map(function(e){return e.slice()})}}
// Was dem Betrieb heute noch fehlt: jede Wegnahme wächst in tage Tagen gleichmäßig nach. → {Ware: Menge}
function fehlt(bz,key,tag,tage){var R={},t=tage>0?tage:Z.tage;(bz&&bz.t||[]).forEach(function(e){if(e.z!==key)return;var f=1-(tag-e.tag)/t;if(f<=0)return;e.w.forEach(function(x){R[x[0]]=(R[x[0]]||0)+Math.ceil(x[1]*f)})});return R}
// Bestand abzüglich Beute: L = [{ware, menge}] (wie sabotagefolgen.js vorrat)
function abziehen(L,bz,key,tag,tage){var F=fehlt(bz,key,tag,tage);return (L||[]).map(function(l){return{ware:l.ware,menge:Math.max(0,(l.menge|0)-(F[l.ware]|0))}}).filter(function(l){return l.menge>0})}
// Was jetzt noch da ist: voller Bestand (b.w, Ertrag von tage Tagen) minus Beute, die noch nicht nachgewachsen ist. Gilt bei Abfahrt und Ankunft
function rest(bz,b,tick){var W=fehlt(bz,schluessel(b),Math.floor(tick/TAG),Z.tage);
 return b.w.map(function(e){var m=Math.max(0,e[1]-(W[e[0]]|0));return[e[0],m,m===e[1]?e[2]:Math.floor(e[2]*m/e[1])]}).filter(function(e){return e[1]>0})}
// Ankunft: Karren füllen, wertvollste Einheit zuerst, höchstens platz Einheiten. → [[Ware, Menge, Gold, Name]]; bucht die Wegnahme
function nehmen(u,f,tick,platz,name){var bz=u.bz||(u.bz=neu()),b=f.bz,R=rest(bz,b,tick),frei=Math.max(0,platz|0),L=[];
 R.sort(function(a,c){return c[2]/c[1]-a[2]/a[1]||(a[0]<c[0]?-1:1)}).forEach(function(e){if(frei<=0)return;var m=Math.min(frei,e[1]),g=m===e[1]?e[2]:Math.floor(e[2]*m/e[1]);frei-=m;
  L.push([e[0],m,g,String(name?name(e[0]):e[0]).slice(0,40)])});
 buchen(u,b,L,tick,f.nr);return L}
// Wegnahme eintragen (auch für raubzug.js, RZ1): L = [[Ware, Menge, …]], b = {art, k, id, name}
function buchen(u,b,L,tick,karre){var bz=u.bz||(u.bz=neu()),tag=Math.floor(tick/TAG);bz.t=bz.t.filter(function(e){return tag-e.tag<Z.tage});
 if(L.length){bz.t.push({z:schluessel(b),tick:tick,tag:tag,w:L.map(function(e){return[e[0],e[1]]})});if(bz.t.length>MAXT)bz.t.splice(0,bz.t.length-MAXT);
  bz.n++;bz.log.unshift({tag:tag,k:b.k,art:b.art,id:b.id,name:b.name,karre:karre,w:L.map(function(e){return[e[0],e[1]]})});if(bz.log.length>MAXLOG)bz.log.length=MAXLOG}}
function meld(u,tick){var bz=u&&u.bz;if(!bz)return null;var tag=Math.floor(tick/TAG);return{n:bz.n,t:bz.t.filter(function(e){return tag-e.tag<Z.tage}).map(function(e){return{z:e.z,tag:e.tag,w:e.w.map(function(x){return x.slice()})}}),
 log:bz.log.filter(function(e){return tag-e.tag<=Z.logTage}).map(function(e){return JSON.parse(JSON.stringify(e))})}}
function stand(bz){return JSON.parse(JSON.stringify({t:bz.t,log:bz.log,n:bz.n}))}
function okWL(w){return Array.isArray(w)&&w.length>0&&w.length<=MAXW&&w.every(function(x){return Array.isArray(x)&&x.length===2&&txt(x[0],40)&&G(x[1],1,MAXM)})}
function ausStand(d){if(!d||typeof d!=='object')return null;var bz=neu();bz.n=G(d.n,0,1e9)?d.n:0;
 if(Array.isArray(d.t))d.t.slice(-MAXT).forEach(function(e){if(e&&txt(e.z,80)&&G(e.tick,0,9e15)&&G(e.tag,0,1e9)&&okWL(e.w))bz.t.push({z:e.z,tick:e.tick,tag:e.tag,w:e.w.map(function(x){return[x[0],x[1]]})})});
 if(Array.isArray(d.log))d.log.slice(0,MAXLOG).forEach(function(e){if(e&&G(e.tag,0,1e9)&&G(e.k,0,65535)&&ARTZ.indexOf(e.art)>=0&&txt(e.id,40)&&txt(e.name,60)&&G(e.karre,1,5)&&okWL(e.w))bz.log.push({tag:e.tag,k:e.k,art:e.art,id:e.id,name:e.name,karre:e.karre,w:e.w.map(function(x){return[x[0],x[1]]})})});
 return bz}
function abdruck(bz,f){if(!bz)return;f(-7709);f(bz.n);f(bz.t.length);bz.t.forEach(function(e){f(e.tick);f(e.w.length);e.w.forEach(function(x){f(x[1])})});f(bz.log.length)}

var BZ={Z:Z,okZiel:okZiel,schluessel:schluessel,neu:neu,kopieZiel:kopieZiel,fehlt:fehlt,abziehen:abziehen,rest:rest,nehmen:nehmen,buchen:buchen,meld:meld,stand:stand,ausStand:ausStand,abdruck:abdruck,
 get AUS(){return AUS},aus:function(v){AUS=!!v}};

// ── Hauptkern (Browser) ──
var D=root.document;
if(D&&!root.importScripts){
var TX=null,PREIS={},CAP={el:null,v:null},BOX={},stat={knopf:0,los:0,abgelehnt:0,szenen:0,zuletzt:''},GESEHEN={},SZ=0;
var SKRIPT=D.currentScript&&D.currentScript.src||'';
function basis(){return SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')}
function textLaden(){if(!root.fetch||TX)return;var v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',s=v?'?v='+v:'';
 root.fetch(basis()+'sprache/beutezug-en.json'+s).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('MV9 texts:',e)});
 root.fetch(basis()+'daten/waren.json'+s).then(function(r){return r.json()}).then(function(j){(j.waren||[]).forEach(function(w){PREIS[w.id]=w.preis||1})}).catch(function(){})}
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[Math.floor(Math.random()*s.length)];if(w)for(var n in w)s=String(s).split('{'+n+'}').join(w[n]);return s}
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function kern(){var s=root.AT3SPIEL;return s&&s.kern?s.kern():null}
function meldung(){var k=kern(),Zs=k&&k.zustand;return Zs&&Zs.fuhren||null}
function tagJetzt(){var k=kern();return Math.floor(((k&&k.zustand&&k.zustand.tick)|0)/TAG)}
function huebsch(id){var L=root.AT3LAGER;if(L&&L.huebsch)return L.huebsch(id);var s=String(id).replace(/[_-]+/g,' ');return s.charAt(0).toUpperCase()+s.slice(1)}
// Bestand eines Außenpostens oder einer Werkstatt heute, abzüglich Beute (für sabotagefolgen.js und den Knopf)
function abzug(L,k,art,id,tage){var m=meldung();return abziehen(L,m&&m.bz,k+'/'+art+'/'+id,tagJetzt(),tage)}
function dauer(tk){var h=Math.max(0,tk)/500;return h>=24?t('tage',{d:Math.floor(h/24),h:Math.round(h%24)}):t('stunden',{h:Math.max(1,Math.round(h))})}
function freieLeute(){var S=root.AT3SPIEL,Gl=S&&S.glad,L=[],id,fort={};if(!Gl||!Gl.per)return L;[Gl.ang,Gl.fa].forEach(function(A){(A&&A.zug||[]).forEach(function(z){(z.ids||[]).forEach(function(i){fort[i]=1})})});
 ((Gl.ar&&Gl.ar.termin&&Gl.ar.termin.ids)||[]).forEach(function(i){fort[i]=1});
 for(id in Gl.per){var e=Gl.per[id];if(!e||e.ruht||e.fuhre||e.hilft||e.malt||e.stiehlt||fort[id]||e.tot)continue;L.push({id:+id,name:e.name||('#'+id),hp:e.hp==null?100:e.hp})}return L.sort(function(a,b){return b.hp-a.hp||a.id-b.id})}
function freieKarre(){var m=meldung(),F=m&&m.f||[];for(var nr=1;nr<=5;nr++){var e=F[nr-1];if(!e||e.stand===0)return nr}return 0}
// Ziel aus der kleinen Welt von Deal with it: Bestand, Hehlerwert (wie der Überfall: hehlerProzent, gedeckelt auf hehlerMax), ohne lebende Tiere
function zielVon(art,id,nie){var DW=root.AT3DWI,SF=root.AT3SABFOLGEN,v=CAP.v;if(!DW||!SF||!v||!DW.welt)return null;var W;try{W=DW.welt(v)}catch(x){return null}
 var o=((art==='aussenposten'?W.aussenposten:W.gebaeude)||[]).filter(function(x){return x.id===id})[0];if(!o)return null;
 if(!o.typ)return null;var L=SF.vorrat(o.typ).filter(function(l){return (nie||[]).indexOf(l.ware)<0&&l.menge>0});var H=DW._ui&&DW._ui.H,U=H&&H.n10d2&&H.n10d2.ueberfall||{},hp=(U.hehlerProzent|0)/100,mx=(SF._D()||{}).hehlerMax|0,roh=0;
 L.forEach(function(l){roh+=l.menge*(PREIS[l.ware]||1)*hp});var f=mx>0&&roh>mx?mx/roh:1;
 var zl={art:art,k:v.k|0,id:id,name:String(o.name||huebsch(o.typ||id)).slice(0,60),w:L.slice(0,MAXW).map(function(l){return[l.ware,Math.min(MAXM,l.menge|0),Math.round(l.menge*(PREIS[l.ware]||1)*hp*f)]})};
 zl.da=abziehen(L,(meldung()||{}).bz,schluessel(zl),tagJetzt(),Z.tage);return zl}      // w = voller Bestand (der Weltkern zieht die Beute selbst ab), da = was heute noch da ist
// Knopf in der Vorschau (über lagerhaus.js losKnopf): Platzhalter, der sich füllt, sobald Ziele, Karren und Ochsen bekannt sind
function passt(h,auf){var a=auf&&auf.ziel&&auf.ziel.art;return !AUS&&!!kern()&&(h==='ueberfall'&&a==='aussenposten'&&!root.AT3RAUBLAUF/* RZ8: der eigene Karren fährt mit dem Raubzug, nicht mehr ohne Kampf */||h==='sabotage'&&a==='gebaeude')}
function knopfHtml(h,auf){if(!passt(h,auf))return '';var key=auf.ziel.art+':'+auf.ziel.id;stat.knopf++;
 (root.setTimeout||function(f){f()})(function(){fuellen(key,auf.ziel.art,auf.ziel.id)},0);return '<div class="bz9" data-bz="'+ESC(key)+'"><p class="leise">'+ESC(t('pruefe'))+'</p></div>'}
function box(key){var el=CAP.el;return el&&el.querySelector('[data-bz="'+key.replace(/"/g,'')+'"]')}
function fuellen(key,art,id){var k=kern(),b=box(key);if(!k||!b||!k.fuhrZiele)return;Promise.all([k.fuhrZiele(),k.ochsen?k.ochsen():Promise.resolve({tiere:[]})]).then(function(a){
  var G2=a[0].grenzen,Zi=(a[0].ziele||[]).filter(function(z){return CAP.v&&z.ort===CAP.v.k})[0],zl=zielVon(art,id,G2&&G2.nie),nr=freieKarre(),P=freieLeute(),
   O=((a[1]&&a[1].tiere)||[]).filter(function(x){return x.frei===''&&x.last>0}).sort(function(x,y){return y.last-x.last||x.nr-y.nr});
  var B=BOX[key]||(BOX[key]={ochse:null});B.ziel=zl;B.nr=nr;B.leute=P.slice(0,G2?G2.zieher:4).map(function(p){return p.id});B.namen=P.slice(0,G2?G2.zieher:4).map(function(p){return p.name});B.ox=O[0]||null;
  B.jeKopf=G2?G2.jeKopf:15;B.t=Zi?Zi.t:0;if(B.ochse==null)B.ochse=!!B.ox&&B.ox.last>B.leute.length*B.jeKopf;if(!B.ox)B.ochse=false;
  B.grund=!G2?'not_ready':!zl||!zl.w.length||!zl.da.length?'nothing_left':!Zi?'too_far':!Zi.offen?'blocked':!nr?'busy':!B.ochse&&!B.leute.length?'nobody':'';malenBox(key)},function(){})}
function platzVon(B){return B.ochse?B.ox.last:B.leute.length*B.jeKopf}
function malenBox(key){var b=box(key),B=BOX[key];if(!b||!B)return;var h='<p><b>'+ESC(t('titel'))+'</b></p>';
 if(B.meld)h+='<p class="satz">'+ESC(B.meld)+'</p>';
 if(B.fertig){b.innerHTML=h;return}
 if(B.grund){b.innerHTML=h+'<p class="leise">'+ESC(t('f.'+B.grund))+'</p>';return}
 var sum=0;B.ziel.da.forEach(function(l){sum+=l.menge});var pl=platzVon(B),wer=B.ochse?t('ochse',{name:B.ox.name}):B.namen.join(', ');
 h+='<p class="leise">'+ESC(t('vor',{nr:B.nr,wer:wer,platz:pl,da:sum,was:B.ziel.da.map(function(l){return l.menge+' '+huebsch(l.ware)}).join(', '),weg:dauer(B.ochse&&B.ox.tempo?B.t*1000/B.ox.tempo:B.t)}))+'</p>';
 h+='<p class="leise">'+ESC(t(pl<sum?'zuviel':'allespasst',{rest:Math.max(0,sum-pl)}))+'</p>';
 h+='<button class="knopf reihe" data-bz-los="'+ESC(key)+'"'+(B.wart?' disabled':'')+'>'+ESC(t('los',{nr:B.nr}))+'<br><small>'+ESC(t('losKlein'))+'</small></button>';
 if(B.ox&&B.leute.length)h+='<button class="knopf klein" data-bz-wer="'+ESC(key)+'"'+(B.wart?' disabled':'')+'>'+ESC(B.ochse?t('leuteStatt'):t('ochseStatt',{name:B.ox.name}))+'</button>';
 b.innerHTML=h}
function senden(key){var k=kern(),B=BOX[key];if(!k||!B||B.wart||B.grund)return;var z=B.ziel,m=meldung(),q0=(m&&m.q&&m.q.n)|0,vers=0;
 var w={karre:B.nr,zieher:B.ochse?{art:'ochse',ids:[B.ox.nr]}:{art:'mensch',ids:B.leute.slice()},ladung:[],ort:z.k,art:'beute',bz:{art:z.art,k:z.k,id:z.id,name:z.name,w:z.w}};
 B.wart=true;malenBox(key);k.befehl('fuhreLos',w);stat.los++;
 (function sieh(){var q=(meldung()||{}).q;if(q&&(q.n|0)>q0){B.wart=false;if(q.ok){B.fertig=true;B.meld=t('unterwegs',{nr:B.nr,name:z.name})}else{stat.abgelehnt++;B.meld=t(TX&&TX['f.'+q.grund]!=null?'f.'+q.grund:'f.sonst')}stat.zuletzt=q.ok?'ok':q.grund;malenBox(key);return}
  if(++vers>80){B.wart=false;B.meld=t('f.sonst');malenBox(key);return}setTimeout(sieh,60)})()}
D.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-bz-los],[data-bz-wer]'):null;if(!b||b.disabled)return;
 if(b.dataset.bzLos)senden(b.dataset.bzLos);else{var B=BOX[b.dataset.bzWer];if(B){B.ochse=!B.ochse;malenBox(b.dataset.bzWer)}}},true);
// Haken: dealwithit.js zeigen (Ansicht merken), lagerhaus.js losKnopf (Knopf dazu; ohne eigenen Knopf des Lagerhauses das gewohnte „Do it“ davor)
function anhaengen(){if(AUS)return false;var DW=root.AT3DWI,LG=root.AT3LAGER;if(DW&&!DW.__bz){var z0=DW.zeigen;DW.zeigen=function(el,v){CAP.el=el;CAP.v=v;for(var k in BOX)delete BOX[k];return z0.apply(this,arguments)};DW.__bz=1}
 if(!DW||!LG||LG.__bz)return !!(LG&&LG.__bz);
 var l0=LG.losKnopf;LG.losKnopf=function(h,auf,esc){var a=l0.apply(this,arguments)||'',m=knopfHtml(h,auf);if(!m)return a;
  if(!a){var T=DW._ui&&DW._ui.T||{};a='<button class="knopf reihe" data-d="los" data-v="">'+ESC(T['dwi.los']||'Do it')+'</button>'}return a+m};LG.__bz=1;return true}
// Szene am Markt: Reisender aus einem beraubten Ort, seine Ware liegt bei Fenced Goods
function szene(){var S=root.L4STAENDE,KU=root.AT3KUNDEN,m=meldung(),bz=m&&m.bz;if(AUS||!S||!S.erkannt||!KU||!KU.leute||!bz||!bz.log.length)return;var jetzt=Date.now();if(jetzt-SZ<Z.szeneAbstand*1000)return;
 var A=S.auslage&&S.auslage().fenced||[],da={};A.forEach(function(w){if(w&&w.id)da[w.id]=w});var L=KU.leute()||[];
 for(var i=0;i<L.length&&i<12;i++){var q=L[i],k=q&&q.k;if(!k||!q.fig||k.heim==null)continue;
  for(var j=0;j<bz.log.length;j++){var e=bz.log[j];if(e.k!==k.heim)continue;var w=null;e.w.forEach(function(x){if(!w&&da[x[0]])w=x[0]});if(!w)continue;var g=(k.mr!=null?k.mr:k.name)+'/'+e.tag+'/'+e.id;if(GESEHEN[g])continue;
   var wn=da[w].name||huebsch(w);if(S.erkannt(q.fig,t('szene.kunde',{ware:wn,wo:e.name}),t('szene.hehler',{ware:wn}),t('szene.nach',{ware:wn}))){GESEHEN[g]=1;SZ=jetzt;stat.szenen++;stat.szene={wer:k.name,heim:k.heim,ware:w,betrieb:e.name}}return}}}
if(D.head&&!D.getElementById('bz9Css')){var cs=D.createElement('style');cs.id='bz9Css';cs.textContent='.bz9{border-top:1px dotted var(--rand,#8a6a40);margin-top:6px;padding-top:4px}';D.head.appendChild(cs)}
textLaden();if(!AUS){anhaengen();var an=root.setInterval(function(){if(anhaengen())root.clearInterval(an)},300);root.setInterval(szene,1500)}
Object.assign(BZ,{t:t,texte:function(j){if(j)TX=j;return TX},anhaengen:anhaengen,abzug:abzug,zielVon:zielVon,knopfHtml:knopfHtml,box:BOX,stat:stat,szene:szene,cap:CAP,preise:PREIS});
}
if(typeof module!=='undefined'&&module.exports)module.exports=BZ;else root.AT3BEUTEZUG=BZ;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
