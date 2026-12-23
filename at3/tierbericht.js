// WAS DIE DATEI TUT: Tiertraining im Tagesbericht (TIERTRAINING_FAHRPLAN.md, BT5; self.AT3TIERBERICHT): wer gegen wen, wer gewonnen hat, was beide gelernt haben, was ausfiel, wer sich noch erholt, dazu ein Satz von Placida.
// Angeschlossen an einer Stelle in ludus/bericht.js, Muster aus WL11 (wegbericht.js). Weltkern: sammle(z, h, bis) liest beim Tageswechsel einmal z.gla.bt (Paare des Trainingstags, tiertraining.js) in das freiwillige Feld
//   bt = {p: [[Name A, Name B, Sieger 0 | 1 | -1, Ende 0–2, Stufe A vorher, nachher, Stufe B vorher, nachher]], x: [[Name A, Name B, Grund]], r: [[Name, Tage bis bereit]]}, Stufen in Hundertsteln (Stufe mit Gelerntem).
//   Ohne Kampf und ohne Erholung gibt es kein Feld. Vorher und nachher kommen aus dem Auftrag des Kampfs, stimmen also auch, wenn das Tier danach verkauft wurde.
// Hauptkern: html(H, R) setzt den Abschnitt hinter die Übungskämpfe der Gladiatoren, kopf(R) ist die Kopfzeile eines sonst ruhigen Tags. putz(R) wirft beim Laden Unlesbares weg, der Bericht bleibt.
// Es wird nur gelesen. Kosten: nichts je Bild, einmal je Spieltag höchstens 18 Tiere. Notausschalter ?bt5=0 (auch ?bt=0, ?bt1=0, ?bt2=0): Bericht wie vorher.
(function(root){
'use strict';
if(root.AT3TIERBERICHT)return;
var NODE=typeof module!=='undefined'&&!!module.exports,AUS=!!(root.location&&/[?&]bt[125]?=0(?![0-9])/.test(root.location.search||'')),D=root.document,TX=null;
var TAG=12000,MAXP=32,ZEIGT=5,ENDE=['getrennt','aufgabe','zeit'],GRUND=['gone','off','harness','pit','away','rest','soon','error'],SIEG=.93,SONST=.96,BEREIT=90,HEIL=15;      // Lernen und Erholen wie in tiertraining.js
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function kurz(s){return String(s||'?').slice(0,80)}

// ── Weltkern ──
function TT(){return root.AT3TIERTRAINING||(NODE?require('./tiertraining.js'):null)}
function stufen(s,sieg){s=Math.max(0,Math.min(6,+s||0));return[Math.round(s*100),Math.round((6-(6-s)*(sieg?SIEG:SONST))*100)]}
// BT7: Hähne lernen je Aktion, ihre neue Stufe steht im Paar
function paarStufen(p,i){var s=p.w[i?'b':'a'].stufe;return p.n?[Math.round(s*100),Math.round(p.n[i]*100)]:stufen(s,p.e.sieger===i)}
function sammle(z,h,bis){if(AUS||bis!==(h.t+1)*TAG||z.tick<bis)return;var S=z.gla&&z.gla.bt,T=TT(),F={p:[],x:[],r:[]};if(!S||S.roh||!T)return;
 // Im Weltkern kommt der Bericht vor dem Tageswechsel des Trainings dran: Dann stehen die Paare noch unter heute, und die Heilung dieser Nacht fehlt noch
 var vor=S.tag===h.t,L=vor?S.p:S.l&&S.l.tag===h.t?S.l.p:[];L.slice(0,MAXP).forEach(function(p){var a=kurz(p.na[0]),b=kurz(p.na[1]),e=p.e;
  if(e)F.p.push([a,b,e.sieger,Math.max(0,ENDE.indexOf(e.ende))].concat(paarStufen(p,0),paarStufen(p,1)));else F.x.push([a,b,GRUND.indexOf(p.x)>=0?p.x:'error'])});
 var d=T.daten(z);(d&&d.tiere||[]).forEach(function(o){var n=Math.ceil((BEREIT-o.hp-(vor?HEIL:0))/HEIL);if(o.grund==='rest'&&n>0&&F.r.length<MAXP)F.r.push([kurz(o.name),n])});
 if(F.p.length||F.x.length||F.r.length)h.bt=F}

// ── Spielstand ──
function name(s){return typeof s==='string'&&s.length>0&&s.length<=80}
function feld(L,n,f){return Array.isArray(L)&&L.length<=MAXP&&L.every(function(e){return Array.isArray(e)&&e.length===n&&name(e[0])&&f(e)})}
function gut(F){return !!F&&typeof F==='object'&&feld(F.p,8,function(e){return name(e[1])&&ganz(e[2],-1,1)&&ganz(e[3],0,2)&&e.slice(4).every(function(v){return ganz(v,0,600)})})&&feld(F.x,3,function(e){return name(e[1])&&GRUND.indexOf(e[2])>=0})&&feld(F.r,2,function(e){return ganz(e[1],1,99)})}
function putz(R){if(R&&R.bt!=null&&!gut(R.bt))delete R.bt;return R}

// ── Hauptkern ──
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w,i){var s=TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[(i>>>0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function zeile(h){return '<p class="lb2z">'+h+'</p>'}
function gelernt(n,v,x){return v>=600?t('b.stufe.voll',{name:n}):t('b.stufe',{name:n,v:(v/100).toFixed(2),n:(x/100).toFixed(2)})}
function kampf(e){var s=e[2],h=s===-1?'<b>'+esc(e[0])+'</b> '+esc(t('b.remis',{b:e[1]})):'<b>'+esc(e[s])+'</b> '+esc(t('b.sieg')+' '+e[1-s])+'.';
 return zeile(h+' '+esc(t('b.ende.'+ENDE[e[3]]))+'<br><span class="leise">'+esc(gelernt(e[0],e[4],e[5])+' · '+gelernt(e[1],e[6],e[7]))+'</span>')}
function spruch(R){var F=R.bt,q=Math.imul(R.t+1,7)>>>0,M=[],e,S=F.p.filter(function(p){return p[2]>=0});
 if(S.length){e=S[q%S.length];M.push(['sieg',e[e[2]]],['nieder',e[1-e[2]]])}if(F.p.some(function(p){return p[3]===0}))M.push(['getrennt','']);if(F.r.length)M.push(['rest',F.r[q%F.r.length][0]]);if(!M.length)M.push(['aus','']);
 e=M[(q>>>1)%M.length];return zeile('<span class="leise">'+esc(t('b.wer'))+'</span> <i>“'+esc(t('b.spruch.'+e[0],{name:e[1]},q>>>3))+'”</i>')}
function abschnitt(R){var F=R.bt,L=F.p.map(kampf).concat(F.x.map(function(e){var G=TX['b.aus.grund']||{};return zeile(esc(t('b.aus',{a:e[0],b:e[1]}))+' <span class="leise">'+esc(G[e[2]]||'')+'</span>')}));
 return '<h4>'+esc(t('b.teil'))+'</h4>'+L.slice(0,ZEIGT).join('')+(L.length>ZEIGT?'<details><summary>'+esc(t('b.mehr',{n:L.length-ZEIGT}))+'</summary>'+L.slice(ZEIGT).join('')+'</details>':'')+
  (F.r.length?zeile(esc(t('b.rest'))+' '+esc(F.r.map(function(e){return t(e[1]===1?'b.tag':'b.tage',{name:e[0],n:e[1]})}).join(', '))+'.'):'')+spruch(R)}
function kopf(R){return AUS||!TX||!R.bt.p.length?'':t('b.kopf',null,Math.imul(R.t+1,7)>>>0)}
// hinter „Practice bouts“, sonst hinter „Lessons learned“ (den Abschnitt gibt es immer)
function html(H,R,lern,ueb){if(AUS||!TX||!R.bt)return H;var i=H.indexOf('<h4>'+ueb+'</h4>');if(i<0)i=H.indexOf('<h4>'+lern+'</h4>');if(i>=0)i=H.indexOf('<h4>',i+4);if(i<0)i=H.length;return H.slice(0,i)+abschnitt(R)+H.slice(i)}

if(D&&!AUS&&root.fetch){var SK=D.currentScript&&D.currentScript.src||'',v=(SK.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 root.fetch(SK.replace(/[^/?#]*([?#].*)?$/,'')+'sprache/tierfreigabe-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('BT5 texts:',e)})}
var API={AUS:AUS,sammle:sammle,putz:putz,html:html,kopf:kopf,texte:function(j){if(j)TX=j;return TX}};
if(NODE)module.exports=API;root.AT3TIERBERICHT=API;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
