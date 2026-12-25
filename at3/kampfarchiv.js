// WAS DIE DATEI TUT: Kampfarchiv (AT3 Schritt TH5, TOTENHALLE_FAHRPLAN.md): „Fight report“ und „Watch the fight“ auf der Karte eines Toten (self.AT3ARCHIV, Hauptkern).
// Aufzeichnen: kampfanschluss.js ruft KA.merker nach jedem Kampf (Arena, fremde Arena, Turnier, Überfall, Hundefang, Tierfang), gleich für „ansehen“ und „nur Ergebnis“. Gespeichert wird
// kein Video, sondern der Auftrag von vor dem Kampf (gepackt rund 10 KB) und ein kleiner Kopf (Namen, Ausgang, Taten aus kampfchronik.js) für den Bericht. kampfmitschrift.js legt den Zufall
// fest, darum geht derselbe Auftrag beim Wiederansehen genauso aus. Eigene Datenbank at3-kampfarchiv, nichts im Spielstand. Fehlt sie, fehlt nur der Knopf.
// Behalten: je Mann sein bester und sein letzter Kampf, höchstens MAX; darüber gehen zuerst die der schwächsten Grabstufe, dann die ältesten.
// Prüfen: Der Knopf erscheint erst, wenn der Kampf noch stimmt. Prüfsumme der Kampfdateien (KA.stand) gleich geblieben: sofort. Sonst wird er einmal im Hintergrund nachgerechnet (angesehene
// Kämpfe mit KA.probe). Andere Sieger oder Tote: veraltet, statt des Knopfs steht ein Satz. Geht das Wiederansehen trotzdem anders aus, gilt er ab dann auch als veraltet.
// Schnittstelle: merke(auftrag, ergebnis, art) → Kennung, hat(id), zeige(id) → Promise, bericht(id) → Daten, fuer(eintrag) → {letzt, best}, pruefe(id) → Promise 'ok'|'alt', bereit (Promise).
// Wiederansehen bucht nie etwas: KA.fenster mit auftrag.wieder liefert nur Sieger, Zeit und Tote, hier endet der Weg. Notausschalter ?th5=0 (auch ?th=0 für die Karte).
(function(root){
'use strict';
var D=root.document,NODE=typeof module!=='undefined'&&module.exports,DB='at3-kampfarchiv',MAX=150,TAG=12000,OHNE=/^(kg-|hatz:|probe-|labor-|arena-wahl)/;
var WERT={geteilt:100,kopf:90,kehle:80,schaedel:70,kill:60,verblutet:50,glied:40,umgehauen:10},V='',TX=null,KOPF={},laeuft=null,FP=null,ANS=null,M={gemerkt:0,weg:0,geprueft:0,gerechnet:0,fehler:''};
function T(k,w){var s=TX&&TX[k];if(typeof s!=='string')return k;for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ganz(v){v=Math.floor(+v);return v>0?v:0}
function streu(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}

// ══════ Kopf aus Auftrag und Ergebnis (reine Rechnung, auch in Node) ══════
// Auftrag auf eine Form bringen: arena {kader:[g], auf, offer, heute, lern}, frei {spec}; beide mit platz (KP6: die gesehene Arena, damit die Wiederholung in derselben läuft)
function form(a){var f=form0(a);if(a.ankunft)f.ankunft=1;if(a.chance)f.chance=a.chance;return f}      // ankunft: Regel „Schlag bei der Ankunft“ (kampfankunft.js); fehlt sie, läuft die Wiederholung nach der alten
function form0(a){if(a.spec)return{art:'frei',id:a.id,seed:a.seed>>>0,titel:a.titel||'',spec:a.spec,platz:a.platz,wl:a.wl};var t=a.termin;
 return{art:'arena',id:a.id,seed:a.seed>>>0,kader:(a.kader||[]).map(function(k){return k.g&&k.g.body?k.g:k}),auf:t?t.auf||a.auf:a.auf,offer:t?t.offer:a.offer,heute:a.heute|0,lern:a.lern||null,platz:a.platz}}
function stufe(z,hs){var k=z[2],w=z[1];return k>=30||hs>=5?5:k>=15||w>=25||hs>=4?4:k>=6||w>=10||hs>=2?3:w>=1||k>=1?2:1}      // wie totenbuch.js grabstufe
function leute(f,erg,sieg,sk){var G={},turnier=/#/.test(String(f.id));if(f.art==='arena')f.kader.forEach(function(g){G[String(g.id)]=g});else f.spec.blue.concat(turnier?f.spec.red:[]).forEach(function(u){if(u.g&&u.kind==='human')G[String(u.key)]=u.g});
 var L=[];erg.einheiten.forEach(function(u){var g=G[String(u.key)];if(!g||u.team!==0&&!turnier)return;var s=u.team===0?sieg:erg.sieger===1?1:0,c=g.ch&&Array.isArray(g.ch.z)?g.ch:{z:[0,0,0]},t=u.taten||[],n=t.filter(function(x){return x.tot}).length;
  var w=(s?30+sk*12:0);t.forEach(function(x){w+=(WERT[x.art]||0)*(x.tot||x.art!=='schaedel'?1:.4)});
  L.push({gid:String(g.id).slice(0,40),n:String(g.name||u.name||'?').slice(0,80),key:String(u.key),tot:u.tot?1:0,wert:Math.round(w),st:stufe([c.z[0]+1,c.z[1]+s,c.z[2]+n],Math.max(c.b?c.b[0]|0:0,s?sk:0))})});return L}
function kopfAus(a,erg,art,o){var f=form(a),sieg=f.art==='arena'?erg.gewonnen?1:0:erg.sieger===0?1:0,sk=f.art==='arena'?Math.min(5,ganz(f.offer&&f.offer.skulls)):0,mit=erg.mit||{};
 var k={id:o.welt+'|'+f.id+'|'+f.seed,kid:String(f.id),welt:o.welt,tag:o.tag,art:f.art,kern:art==='kern'?1:0,titel:String((f.art==='arena'?f.offer&&f.offer.label:f.titel)||'').slice(0,120),sk:sk,sieger:erg.sieger,sieg:sieg,zeit:Math.round(erg.zeit*10)/10,
  auf:mit.auf!=null?mit.auf:null,fuehrer:mit.fuehrer||null,fp:o.fp||'',stand:'ok',leute:leute(f,erg,sieg,sk),
  einheiten:erg.einheiten.map(function(u){return{key:String(u.key),n:String(u.name||'?').slice(0,60),team:u.team,art:u.art,tot:u.tot?1:0,unten:u.unten?1:0,ohne:u.ohne||'',taten:(u.taten||[]).map(function(t){return[t.art,t.opfer,t.waffe,t.sek,t.tot?1:0,t.wer||'']})}})};
 return{kopf:k,auftrag:f}}
// Was bleibt: je Mann der beste (bei Gleichstand der jüngere) und der letzte Kampf; darüber hinaus gehen schwächste Grabstufe, dann ältester
function auslese(K,max){var P={},B={},L=Object.keys(K).map(function(i){return K[i]});L.sort(function(a,b){return a.tag-b.tag||(a.nr||0)-(b.nr||0)});
 L.forEach(function(k){k.leute.forEach(function(p){var q=k.welt+'|'+p.gid+'|'+p.n,x=P[q]||(P[q]={});if(!x.best||p.wert>=x.best.w)x.best={id:k.id,w:p.wert};x.letzt=k.id;x.st=Math.max(x.st||0,p.st)})});
 for(var q in P)[P[q].best.id,P[q].letzt].forEach(function(id){B[id]=Math.max(B[id]||0,P[q].st)});
 var bleibt=L.filter(function(k){return B[k.id]}),weg=L.filter(function(k){return !B[k.id]}).map(function(k){return k.id});
 if(bleibt.length>max){bleibt.slice().sort(function(a,b){return B[a.id]-B[b.id]||a.tag-b.tag||(a.nr||0)-(b.nr||0)}).slice(0,bleibt.length-max).forEach(function(k){weg.push(k.id)})}return weg}

// ══════ Ablage ══════
var dbP=null;
function db(){return dbP||(dbP=new Promise(function(ok,no){var r;try{r=root.indexedDB.open(DB,1)}catch(e){no(e);return}r.onupgradeneeded=function(){['kopf','daten'].forEach(function(n){if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n)})};
 r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)};r.onblocked=function(){no(new Error('blocked'))}}))}
function tx(mode,fn){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction(['kopf','daten'],mode),o={};fn(t.objectStore('kopf'),t.objectStore('daten'),o);t.oncomplete=function(){ok(o.r)};t.onerror=t.onabort=function(){no(t.error||new Error('aborted'))}})})}
function strom(u,C){return new Response(new Blob([u]).stream().pipeThrough(new C('deflate'))).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function packen(s){return typeof root.CompressionStream==='function'?strom(new TextEncoder().encode(s),root.CompressionStream).then(function(u){return{z:1,u:u}}):Promise.resolve({z:0,s:s})}
function entpacken(d){if(!d)return Promise.reject(new Error('no record'));return d.z?strom(d.u,root.DecompressionStream).then(function(u){return JSON.parse(new TextDecoder().decode(u))}):Promise.resolve(JSON.parse(d.s))}
function welt(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern(),z=k&&k.zustand;return{tag:z?Math.floor(z.tick/TAG):0,welt:String(P.seed?P.seed():0)}}

// ══════ Aufzeichnen ══════
var NR=0;
function merke(a,erg,art){if(!a||!erg||erg.fehler||a.wieder||OHNE.test(String(a.id))||a.modus==='wahl'||!Array.isArray(erg.einheiten))return null;var w=welt(),r=kopfAus(a,erg,art||(erg.angesehen?'fenster':'kern'),{welt:w.welt,tag:w.tag});
 if(!r.kopf.leute.length)return null;var k=r.kopf,text=JSON.stringify(r.auftrag);k.nr=++NR;KOPF[k.id]=k;M.gemerkt++;      // Text sofort: danach ändert das Spiel die Gladiatoren
 laeuft=(laeuft||Promise.resolve()).then(function(){return Promise.all([packen(text),stand()])}).then(function(x){k.fp=x[1];var weg=auslese(KOPF,MAX);weg.forEach(function(id){delete KOPF[id]});M.weg+=weg.length;M.kb=x[0].z?x[0].u.length:text.length;
  return tx('readwrite',function(s,d){if(KOPF[k.id]){s.put(k,k.id);d.put(x[0],k.id)}weg.forEach(function(id){s.delete(id);d.delete(id)})})}).catch(function(e){M.fehler=String(e&&e.message||e);delete KOPF[k.id];if(root.console)console.warn('TH5 archive:',e)});return k.id}
// Prüfsumme der Kampfdateien, einmal je Sitzung
function stand(){return FP||(FP=ANS().then(function(KA){return KA.stand('',V)}).catch(function(e){FP=null;throw e}))}

// ══════ Prüfen und Wiederansehen ══════
function tote(L){return L.filter(function(u){return u.tot}).map(function(u){return String(u.key)}).sort().join('|')}
function gleich(k,erg){return !!erg&&!erg.fehler&&erg.sieger===k.sieger&&tote(erg.einheiten||[])===tote(k.einheiten)&&Math.abs(erg.zeit-k.zeit)<.15}
function holeAuftrag(id){return tx('readonly',function(s,d,o){var r=d.get(id);r.onsuccess=function(){o.r=r.result}}).then(entpacken)}
var pruefK=Promise.resolve(),PR={};
function pruefe(id){var k=KOPF[id];if(!k)return Promise.resolve('weg');if(PR[id])return PR[id];var p=PR[id]=(laeuft||Promise.resolve()).then(stand).then(function(fp){if(k.fp===fp)return k.stand;
  pruefK=pruefK.catch(function(){}).then(function(){return Promise.all([ANS(),holeAuftrag(id)])}).then(function(x){var KA=x[0],f=x[1],arena=f.art==='arena',w=arena?{id:f.id,seed:f.seed,kader:f.kader,auf:f.auf,offer:f.offer,heute:f.heute,lern:f.lern}:{id:f.id,seed:f.seed,spec:f.spec};if(f.wl)w.wl=f.wl;
   w.wieder={};if(f.ankunft)w.ankunft=1;w.mitAuf=k.auf;w.fuehrer=k.fuehrer;M.gerechnet++;return k.kern?arena?KA.arena(w,'',V):KA.rechne(w,'',V):KA.probe(arena?'arena':'kampf',w,'',V)}).then(function(erg){k.stand=gleich(k,erg)?'ok':'alt';k.fp=fp;sichern(k);return k.stand});return pruefK});
 p.then(function(){M.geprueft++},function(){delete PR[id]});return p}
function sichern(k){return tx('readwrite',function(s){s.put(k,k.id)}).catch(function(e){M.fehler=String(e&&e.message||e)})}
function zeige(id){var k=KOPF[id];if(!k)return Promise.reject(new Error('no record'));return Promise.all([ANS(),holeAuftrag(id)]).then(function(x){var KA=x[0],f=x[1],S=root.AT3SPIEL,uhr=function(an){try{S&&S.uhrHalt&&S.uhrHalt(an)}catch(e){}};
  var a={id:'wieder-'+f.id,seed:f.seed,wieder:{kern:k.kern,auf:k.auf,fuehrer:k.fuehrer,tag:k.tag+1,soll:{sieger:k.sieger,zeit:k.zeit,tot:k.einheiten.filter(function(u){return u.tot}).map(function(u){return u.key})}}};
  if(f.art==='arena'){a.modus='kampf';a.kader=f.kader.map(function(g){return{g:g}});a.auf=f.auf;a.heute=f.heute;a.lern=f.lern;a.gold=0;a.orte=null;a.termin={id:f.id,seed:f.seed,offer:f.offer,auf:f.auf,label:f.offer.label,skulls:f.offer.skulls}}else a.spec=f.spec;if(f.platz)a.platz=f.platz;if(f.wl)a.wl=f.wl;if(f.ankunft)a.ankunft=1;
  return KA.fenster(a,{basis:'',v:V,pause:function(){uhr(true)},weiter:function(){uhr(false)}})}).then(function(r){if(r&&r.wieder&&!r.gleich){k.stand='alt';PR[id]=Promise.resolve('alt');sichern(k)}return r})}

// ══════ Zum Toten finden ══════
// Nur Kämpfe dieses Mannes aus dieser Welt, bis zu seinem Todestag; ein Kampf mit seinem Tod muss an dem Tag gewesen sein. So zeigt ein älterer Spielstand nie fremde Geschichten.
function fuer(e,K){K=K||KOPF;var gid=e&&e.a&&e.a.i,w=K===KOPF?welt().welt:null,L=[];if(!gid)return{letzt:null,best:null};
 for(var id in K){var k=K[id],p=k.leute.filter(function(p){return p.gid===gid&&p.n===e.n})[0];if(!p||w!=null&&k.welt!==w||k.tag>e.t+1||p.tot&&Math.abs(k.tag-e.t)>1)continue;L.push({k:k,p:p})}
 L.sort(function(a,b){return a.k.tag-b.k.tag||(a.k.nr||0)-(b.k.nr||0)});var tot=L.filter(function(x){return x.p.tot}).pop(),best=null;L.forEach(function(x){if(!best||x.p.wert>=best.p.wert)best=x});
 return{letzt:tot?tot.k:null,best:best?best.k:null}}
function hat(id){return !!KOPF[id]&&KOPF[id].stand==='ok'}

// ══════ Bericht ══════
function chronik(e){var C=root.AT3CHRONIK||(NODE?require('./kampfchronik.js'):null);return C&&C.lies?C.lies(e):null}
function waffe(d,wer){var W=TX&&TX.waffe||{};if(wer&&wer!=='human')return W.tier;return W[d]||W['']}
// Häufiges hat mehrere Fassungen; welche, hängt an Namen und Zeit, damit derselbe Bericht immer gleich lautet
function satz(a,b,t,artA){var L=TX&&TX['tat.'+t.art+(t.art==='schaedel'&&!t.tot?'0':'')];if(Array.isArray(L))L=L[streu(a+'|'+b+'|'+t.sek)%L.length];return String(L).split('{w}').join(waffe(t.waffe,artA)).split('{a}').join(a).split('{b}').join(b)}
function ueber(x){return Array.isArray(x)?{art:x[0],opfer:x[1],waffe:x[2],sek:x[3],tot:x[4],wer:x[5]}:x}
// k = Kopf aus dem Archiv oder null (dann nur seine eigenen Taten aus der Chronik), e = Eintrag im Totenbuch
function bericht(k,e,o){if(typeof k==='string')k=KOPF[k];o=o||{};var r={z:[],ende:'',notiz:''},E=[],ich=null;
 if(!k){var c=chronik(e);if(!c)return null;var L=c.taten.filter(function(t){return o.best&&c.best?t.tag===c.best.tag:Math.abs(t.tag-e.t)<=1});
  r.tag=(o.best&&c.best?c.best.tag:e.t)+1;r.titel=o.best&&c.best?c.best.kampf:e.k;r.sk=o.best&&c.best?c.best.skulls:e.s|0;r.tot=!o.best;r.kurz=1;L.sort(function(a,b){return a.sek-b.sek}).forEach(function(t){r.z.push({sek:t.sek,t:satz(e.n,t.opfer,t),ich:1})});
  if(r.tot)r.ende=T('ende.tot',{name:e.n,ursache:e.m?T('u.'+art1(e.u),{m:e.m,w:e.w?waffe(e.w):waffe('')}):T('ende.niemand')});r.notiz=notiz(e,r,{tot:r.tot,sieg:o.best||L.some(function(t){return t.sieg}),taten:L,m:e.m,sek:0,kopf:/Enthauptung|behead/i.test(e.u)});return r}
 var gid=e&&e.a&&e.a.i,p=k.leute.filter(function(p){return p.gid===gid&&p.n===e.n})[0]||k.leute[0];ich=k.einheiten.filter(function(u){return u.key===p.key})[0];var team=ich?ich.team:0,gew=k.sieger<0?-1:k.sieger===team?1:0;
 r.id=k.id;r.tag=k.tag+1;r.titel=k.titel;r.sk=k.sk;r.tot=!!p.tot;r.ausgang=T(gew<0?'offen':gew?'sieg':'niederlage',{s:Math.max(1,Math.round(k.zeit))});r.wir=[];r.sie=[];
 k.einheiten.forEach(function(u){(u.team===team?r.wir:r.sie).push({n:u.n,z:u.tot?'tot':u.unten?'unten':'steht',ich:u===ich});u.taten.forEach(function(x){var t=ueber(x);E.push({sek:t.sek,t:satz(u.n,t.opfer,t,u.art),ich:u===ich||t.opfer===ich.n&&u.team!==team,u:u,d:t})})});
 E.sort(function(a,b){return a.sek-b.sek});r.z=E;var mein=E.filter(function(x){return x.u===ich}).map(function(x){return x.d}),end=r.tot?E.filter(function(x){return x.d.tot&&x.d.opfer===ich.n&&x.u.team!==team}).pop():null,m=end?end.u.n:'';
 r.ende=!r.tot?T('ende.lebt',{name:ich.n}):T('ende.tot',{name:ich.n,ursache:end?T('u.'+(end.d.art==='glied'||end.d.art==='umgehauen'?'kill':end.d.art),{m:m,w:waffe(end.d.waffe,end.u.art)}):T(ich.ohne==='eigene'?'ende.eigene':'ende.niemand')});
 r.notiz=notiz(e,r,{tot:r.tot,sieg:gew===1,taten:mein,m:m,sek:k.zeit,kopf:!!end&&end.d.art==='kopf',tier:!!end&&end.u.art!=='human',ohne:r.tot&&!end&&ich.ohne!=='eigene'});return r}
function art1(u){u=String(u||'');return/Durchtrennung/.test(u)?'geteilt':/Enthauptung/.test(u)?'kopf':/Halsschnitt|Kehl/.test(u)?'kehle':/Blut|verblutet/.test(u)?'verblutet':/Sch(ä|ä)del|Kopf/.test(u)?'schaedel':'kill'}
// Randnotiz: nur Anlässe, die in den Daten stehen; immer dieselbe für denselben Toten und Kampf
function notiz(e,r,d){var N=TX&&TX.notiz;if(!N)return'';var n=d.taten.filter(function(t){return t.tot}).length,A=[];
 if(d.tot){if(e.z&&e.z[0]===1)A.push('ersterTod');if(d.sieg)A.push('siegTot');if(d.kopf)A.push('kopfAb');if(d.tier)A.push('tier');if(d.ohne)A.push('keinToeter');if(d.sek&&d.sek<12)A.push('kurz');if(!A.length)A.push(n?'kills':d.taten.length||!d.m?'tod':'nullTaten');if(d.m&&!d.tier)A.push('tod')}
 else{if(d.sieg&&r.sk>=4)A.push('schwer');if(n>1)A.push('kills');if(!A.length)A.push(d.sieg?'sieg':'niederlage');if(!d.taten.length)A=['nullTaten']}
 var h=streu((e.nr|0)+'|'+e.n+'|'+r.tag),L=N[A[h%A.length]].filter(function(s){return(s.indexOf('{m}')<0||d.m)&&(s.indexOf('{n}')<0||n>0)});
 return L[(h>>>5)%L.length].split('{m}').join(d.m).split('{n}').join(n).split('{k}').join(r.sk).split('{s}').join(Math.max(1,Math.round(d.sek)))}

// ══════ Karte und Blatt ══════
function stil(){if(D.getElementById('kaStil'))return;var s=D.createElement('style');s.id='kaStil';s.textContent='#ludus4 .kaBlatt{position:absolute;inset:0;z-index:6;overflow:auto;overscroll-behavior:contain;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px #b99f6c,0 4px 0 #0008;padding:12px 14px 16px;color:var(--tinte)}'+
 '#ludus4 .kaBlatt .l4zu{position:sticky;float:right;top:-8px;margin:-8px -8px 0 0;font:inherit;font-size:24px;line-height:1;background:var(--papier);border:0;color:var(--tinte);min-width:40px;min-height:40px;cursor:pointer}#ludus4 .kaBlatt h3{margin:0 40px 2px 0;font-size:1.05em;letter-spacing:.08em;color:var(--blut)}#ludus4 .kaBlatt h4{margin:12px 0 3px;font-size:1em;border-bottom:2px solid #b99f6c;padding-bottom:2px}#ludus4 .kaBlatt p{margin:3px 0}#ludus4 .kaReiter{display:flex;gap:6px;margin:8px 0}'+
 '#ludus4 .kaReiter button[aria-pressed=true]{background:#8e2a1c;color:#f5e8c4}#ludus4 .kaSeiten{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}#ludus4 .kaSeiten h4{grid-row:1}#ludus4 .kaSeiten ul{margin:0;padding:0;list-style:none}#ludus4 .kaSeiten li{display:flex;justify-content:space-between;gap:6px}'+
 '#ludus4 .kaSeiten li.tot span:first-child{text-decoration:line-through}#ludus4 .kaSeiten li span:last-child{color:var(--tinte2)}#ludus4 .kaZeit{display:grid;grid-template-columns:3.2em 1fr;gap:3px 6px}#ludus4 .kaZeit i{font-style:normal;color:var(--tinte2)}#ludus4 .kaZeit .ich{font-weight:bold}'+
 '#ludus4 .kaNotiz{margin:14px 4px 10px;padding:8px 10px;border-left:4px solid #4f6f96;color:#2f4f78;font-style:italic;transform:rotate(-.6deg)}#ludus4 .kaNotiz small{display:block;font-style:normal;opacity:.8}#ludus4 .kaFuss{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#ludus4 .kaSatz{font-style:italic}#ludus4 .thKnoepfe:has(.kaSatz){align-items:flex-start}#ludus4 .thKnoepfe .kaSatz{flex:1 1 45%;margin:0;font-size:.88em;line-height:1.15;align-self:center}';D.head.appendChild(s)}
function zeit(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function seiten(L,t){return'<div><h4>'+ESC(t)+'</h4><ul>'+L.slice(0,12).map(function(u){return'<li class="'+u.z+'"><span>'+(u.ich?'<b>'+ESC(u.n)+'</b>':ESC(u.n))+'</span><span>'+ESC(T(u.z==='tot'?'gefallen.kurz':u.z==='unten'?'unten.kurz':'stand.kurz'))+'</span></li>'}).join('')+'</ul></div>'}
function reiter(e){var f=fuer(e),c=chronik(e),L=[];if(f.letzt||c||e.ch)L.push({k:'letzt',r:f.letzt});if(f.best&&f.best!==f.letzt)L.push({k:'best',r:f.best});else if(!f.best&&c&&c.best&&Math.abs(c.best.tag-e.t)>1)L.push({k:'best',r:null});return L}
function blattZu(){var b=D.querySelector('#ludus4 .kaBlatt');if(b)b.remove()}
function blatt(e,welche){var vor=D.querySelector('#ludus4 .l4u');if(!vor)return false;stil();blattZu();var R=reiter(e);if(!R.length)return false;var q=R.filter(function(x){return x.k===welche})[0]||R[0],r=bericht(q.r,e,{best:q.k==='best'});if(!r)return false;
 var b=D.createElement('section');b.className='kaBlatt';b.setAttribute('role','dialog');b.setAttribute('aria-label',T('titel'));var Z=r.z,viel=Z.length>24?Z.length-24:0;if(viel){var wichtig=Z.filter(function(x){return x.ich||x.d&&x.d.tot}).slice(-24);Z=wichtig}viel=r.z.length-Z.length;
 b.innerHTML='<button class="l4zu" aria-label="Close">×</button><h3>'+ESC(T('titel'))+'</h3><p><b>'+ESC(r.titel||'')+'</b></p><p class="leise">'+ESC(T('tag',{t:r.tag}))+(r.sk?' · '+'☠'.repeat(r.sk):'')+'</p>'+
  (R.length>1?'<div class="kaReiter">'+R.map(function(x){return'<button type="button" class="knopf klein" data-ka="'+x.k+'" aria-pressed="'+(x===q)+'">'+ESC(T('reiter.'+x.k))+'</button>'}).join('')+'</div>':'')+
  (r.ausgang?'<p>'+ESC(r.ausgang)+(r.tot?' '+ESC(T('gefallen')):'')+'</p>':'')+(r.wir?'<div class="kaSeiten">'+seiten(r.wir,T('unserer'))+seiten(r.sie,T('gegner'))+'</div>':'')+
  '<h4>'+ESC(T('ablauf'))+'</h4>'+(r.kurz?'<p class="leise">'+ESC(T('ablauf.kurz'))+'</p>':'')+(Z.length?'<div class="kaZeit">'+Z.map(function(x){return'<i>'+zeit(x.sek)+'</i><span'+(x.ich?' class="ich"':'')+'>'+ESC(x.t)+'</span>'}).join('')+'</div>':'<p class="leise">'+ESC(T('ablauf.leer'))+'</p>')+(viel>0?'<p class="leise">'+ESC(T('mehr',{n:viel}))+'</p>':'')+
  (r.ende?'<h4>'+ESC(T('ende'))+'</h4><p>'+ESC(r.ende)+'</p>':'')+(r.notiz?'<div class="kaNotiz"><small>'+ESC(T('rand'))+'</small>“'+ESC(r.notiz)+'”</div>':'')+'<div class="kaFuss"></div>';
 vor.appendChild(b);b.querySelector('.l4zu').onclick=blattZu;[].forEach.call(b.querySelectorAll('[data-ka]'),function(x){x.onclick=function(){blatt(e,x.dataset.ka)}});
 var fuss=b.querySelector('.kaFuss');ansehen(fuss,q.r,e,q.k);knopf(fuss,T('knopf.zu'),blattZu);return true}
function knopf(vor,text,tu){var x=D.createElement('button');x.type='button';x.className='knopf klein';x.textContent=text;x.onclick=tu;vor.appendChild(x);return x}
function ersatz(x,text){var p=D.createElement('p');p.className='kaSatz';p.textContent=text;x.replaceWith(p);return p}
// Knopf „Watch the fight“: erst gesperrt, nach der Prüfung frei oder durch den Satz ersetzt. Ohne Aufzeichnung gleich der Satz
function ansehen(vor,k,e,welche){if(!k){var p=D.createElement('p');p.className='kaSatz';p.textContent=T('weg');vor.appendChild(p);return}
 var x=knopf(vor,T('knopf.prueft'),null);x.dataset.ka5=k.id;x.disabled=true;pruefe(k.id).then(function(s){if(!x.isConnected)return;if(s!=='ok'){ersatz(x,T(s==='alt'?'veraltet':'weg'));return}x.disabled=false;x.textContent=T('knopf.ansehen');
   x.onclick=function(){x.disabled=true;zeige(k.id).then(function(r){x.disabled=false;if(r&&!r.gleich&&x.isConnected)ersatz(x,T('veraltet'))},function(er){x.disabled=false;var m=er&&er.message||'';if(m!=='abgebrochen'&&x.isConnected){if(root.console)console.warn('TH5',er);ersatz(x,T('fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(m):m)}))}})}},
  function(er){if(root.console)console.warn('TH5 check:',er);if(x.isConnected)ersatz(x,T('weg'))})}
function abschnitt(){var L=root.L4TOTE;if(!L||!L.karte)return false;L.karte({id:'kampfarchiv',knoepfe:function(e){if(e.muster||!reiter(e).length)return[];root.setTimeout(function(){karteKnopf(e)},0);return[{text:T('knopf.bericht'),tu:function(x){blatt(x)}}]},zeilen:function(e){return!e.muster&&!e.ch&&!fuer(e).letzt&&e.a?[T('kein')]:[]}});return true}
function karteKnopf(e){var k=D.querySelector('#ludus4 .l4u .l4karte');if(!k||k.hidden||k.dataset.id!=='th-geist-'+e.nr)return;var v=k.querySelector('.thKnoepfe'),f=fuer(e);if(v&&!v.querySelector('[data-ka5]')&&(f.letzt||f.best))ansehen(v,f.letzt||f.best,e)}

// o: {anschluss() → Promise KA, V, json(pfad), seed()}
function start(o){V=o.V||'';ANS=o.anschluss;P.seed=o.seed;stil();root.addEventListener('ludus4u:tap',blattZu);root.addEventListener('ludus4u:zu',blattZu);
 ANS().then(function(KA){KA.merker=function(art,a,erg){merke(a,erg,art)}});
 return P.bereit=Promise.all([o.json('sprache/kampfarchiv-en.json').then(function(t){TX=t;abschnitt()}),
  tx('readonly',function(s,d,r){r.r=[];var c=s.openCursor();c.onsuccess=function(){var z=c.result;if(z){r.r.push(z.value);z.continue()}}}).then(function(L){L.forEach(function(k){if(!KOPF[k.id])KOPF[k.id]=k;NR=Math.max(NR,k.nr||0)})}).catch(function(e){M.fehler=String(e&&e.message||e);if(root.console)console.warn('TH5 archive:',e)})])}
var P={MAX:MAX,merke:merke,hat:hat,zeige:zeige,bericht:bericht,fuer:fuer,pruefe:pruefe,blatt:blatt,start:start,mess:M,kopf:function(id){return id==null?Object.keys(KOPF).map(function(i){return KOPF[i]}):KOPF[id]||null},fertig:function(){return laeuft||Promise.resolve()},bereit:null,seed:null,
 _:{kopfAus:kopfAus,auslese:auslese,form:form,texte:function(t){TX=t},gleich:gleich,sichern:sichern,vergiss:function(){PR={}}}};
if(NODE)module.exports=P;else root.AT3ARCHIV=P;
})(typeof self!=='undefined'?self:this);
