// WAS DIE DATEI TUT: Was die gefangenen Bosse sagen (AT3 Schritt BG5, GEFAENGNIS_FAHRPLAN.md): self.AT3BOSSREDE. Reine Rechnung ohne Zufall und ohne Bild, auch in Node.
//  satz(id, thema, eintrag, lage, gehabt) → {text, kennung} oder null
//   thema   ankunft, reden, kampf, waffe, nachbar, zelle, pfahl, zurueck, zwischenruf, eigenlied
//   eintrag Eintrag aus dem Kerkerbuch (kerker.js): {wer, ort, waffe, tage, wunden:[[Körperteil, Art]]}. Was fehlt, wird nie gesagt: der Satz fällt weg, ein anderer kommt.
//   lage    {nachbar:<Kennung>, nachbarName:'…', saat:<Zahl>}, alles freiwillig. nachbarName nur nötig, wenn die Namen (namen) nicht geladen sind.
//   gehabt  Liste der schon gesagten Kennungen, älteste zuerst. Der Aufrufer führt sie und hängt die neue an; hier wird sie nur gelesen. Erst wenn alles gesagt ist, kommt das Älteste wieder.
//  paar(a, b) → Wortwechsel zweier Bosse, die sich kennen: [{id, text, kennung}] der Reihe nach, sonst [] · kenntSich(id) → Kennungen
//  Reihenfolge der Auswahl: eigene Sätze (beim Nachbarn zuerst die über genau diesen), dann die gemeinsamen. lispel:1 lispelt gemeinsame Sätze, allein:1 nimmt sie nur, wenn er selbst keine zwei passenden hat.
//  {waffe} ist der Name seiner eigenen Waffe: steht im Eintrag etwas anderes als einer ihrer drei Namen (daten/beruechtigte.json), wird sie nicht beim Namen genannt.
//  Kennung = Boss, Thema und Prüfsumme des Satzes: Streicht Thomas einen Satz, bleiben alle anderen Kennungen gleich.
// Texte: sprache/bossrede-en.json (gemeinsam) und bossrede-1-en.json bis -5-en.json (je Stufe). Browser: laden() holt sie beim ersten Aufruf, vorher kostet die Datei nichts.
// Kosten: ein Satz unter 0,1 ms, nur beim Reden. Kein Spielzufall, kein Spielstand. Notausschalter ?bg5=0 und ?bg=0: satz gibt null, paar [].
(function(root){
'use strict';
var AUS=/[?&]bg5?=0\b/.test(root.location&&root.location.search||'');
var THEMEN=['ankunft','reden','kampf','waffe','nachbar','zelle','pfahl','zurueck','zwischenruf','eigenlied'];
var GE=null,BOSSE={},PAARE=[],WER={},LADEN=null;
function hash(s){s=String(s);for(var h=0x811c9dc5,i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}
function wort(x){return typeof x==='string'&&x.trim()?x.trim():null}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)?o[k]:null}

// ── Texte annehmen: gemeinsame (alle) oder eine Stufe (bosse, paare); namen(D) nimmt daten/beruechtigte.json ──
function texte(t){if(!t)return;if(t.alle)GE=t;if(t.bosse)Object.keys(t.bosse).forEach(function(k){BOSSE[k]=t.bosse[k]});
 (t.paare||[]).forEach(function(p){var k=p.wer.slice().sort().join('+');PAARE=PAARE.filter(function(x){return x.k!==k});PAARE.push({k:k,wer:p.wer,rede:p.rede})})}
function namen(D){(D&&D.liste||[]).forEach(function(b){WER[b.id]={name:b.name,waffen:b.waffen||[]}})}

// ── Platzhalter: nur was wirklich im Eintrag steht; null, sobald einer fehlt. Am Satzanfang groß ──
function werte(id,e,l,saat){e=e||{};l=l||{};var W={wer:wort(e.wer),ort:wort(e.ort)},b=eigen(WER,id),n=l.nachbar!=null&&l.nachbar!==id?eigen(WER,l.nachbar):null,w=wort(e.waffe),t=e.tage;
 if(b&&w&&b.waffen.indexOf(w)>=0)W.waffe=w;
 if(typeof t==='number'&&t>=1){t=Math.floor(t);W.tage=t===1?GE.tage[0]:GE.tage[1].replace('{n}',t)}
 if(l.nachbar!==id)W.nachbar=n?n.name:wort(l.nachbarName);
 var T=(Array.isArray(e.wunden)?e.wunden:[]).map(function(x){return Array.isArray(x)?eigen(GE.teile,x[0]):null}).filter(Boolean);if(T.length)W.wunde=T[hash(saat+'w')%T.length];return W}
function fuelle(t,W){var ok=true,s=t.replace(/\{(\w+)\}/g,function(m,k,i){var v=W[k];if(!v){ok=false;return''}var vor=t.slice(0,i);return !vor||/[.?!…]\s+$/.test(vor)?v.charAt(0).toUpperCase()+v.slice(1):v});return ok?s:null}
// s, ss, weiches c und z werden th; sh und Platzhalter bleiben (Namen spricht er richtig, damit sie erkennbar sind)
function lispel(t){return t.split(/(\{\w+\})/).map(function(x,i){return i%2?x:x.replace(/ss(?!h)|s(?!h)c(?=[eiy])|s(?!h)|c(?=[eiy])|z+/gi,function(m){return/^[A-Z]/.test(m)?'Th':'th'}).replace(/thth/g,'th')}).join('')}

function kennung(von,thema,roh){return von+':'+thema+':'+hash(roh).toString(36)}
function stufeVon(L,von,thema,W,f){return(L||[]).map(function(t){var s=fuelle(f?f(t):t,W);return s==null?null:{text:s,kennung:kennung(von,thema,t)}}).filter(Boolean)}
// Aus den Töpfen der Reihe nach den ersten ungesagten Satz; ist alles gesagt, den, der am längsten her ist
function waehle(T,saat,gehabt){var G=Array.isArray(gehabt)?gehabt:[],alt=null,wo=1/0;
 for(var i=0;i<T.length;i++){var frei=T[i].filter(function(x){return G.indexOf(x.kennung)<0});if(frei.length)return frei[hash(saat+'|'+i)%frei.length]}
 T.forEach(function(L){L.forEach(function(x){var p=G.lastIndexOf(x.kennung);if(p<wo){wo=p;alt=x}})});return alt}
function satz(id,thema,eintrag,lage,gehabt){if(AUS||!GE||THEMEN.indexOf(thema)<0)return null;var B=eigen(BOSSE,id)||{},saat=[id,thema,lage&&lage.saat||0,Array.isArray(gehabt)?gehabt.length:0].join('|'),W=werte(id,eintrag,lage,saat),T=[];
 if(thema==='nachbar'&&lage&&lage.nachbar)T.push(paar(id,lage.nachbar).filter(function(x){return x.id===id}).map(function(x){return{text:x.text,kennung:x.kennung}}));
 T.push(stufeVon(B[thema],id,thema,W));T=T.filter(function(L){return L.length});
 if(!B.allein||T.reduce(function(n,L){return n+L.length},0)<2)T.push(stufeVon(GE.alle[thema],'*',thema,W,B.lispel?lispel:null));return waehle(T,saat,gehabt)}
function paar(a,b){if(AUS)return[];var k=[a,b].sort().join('+'),p=PAARE.filter(function(x){return x.k===k})[0];return p?p.rede.map(function(r){return{id:r[0],text:r[1],kennung:kennung(r[0],'paar',r[1])}}):[]}
function kenntSich(id){return AUS?[]:PAARE.filter(function(p){return p.wer.indexOf(id)>=0}).map(function(p){return p.wer[0]===id?p.wer[1]:p.wer[0]})}

// ── Browser: alles auf einmal holen (zusammen rund 60 KB, einmal). Fehlt eine Stufe, reden ihre Bosse mit den gemeinsamen Sätzen ──
var SKRIPT=root.document&&root.document.currentScript&&root.document.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
function laden(){if(AUS||!root.fetch)return Promise.resolve(false);if(LADEN)return LADEN;
 function hole(f,tu){return root.fetch(BASIS+f+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()}).then(tu).catch(function(e){if(root.console)console.warn('BG5',e)})}
 return LADEN=Promise.all([hole('sprache/bossrede-en.json',texte),hole('daten/beruechtigte.json',namen)].concat([1,2,3,4,5].map(function(n){return hole('sprache/bossrede-'+n+'-en.json',texte)}))).then(function(){if(!GE)LADEN=null;return!!GE})}

var P={THEMEN:THEMEN,satz:satz,paar:paar,kenntSich:kenntSich,texte:texte,namen:namen,laden:laden,lispel:lispel,bereit:function(){return!AUS&&!!GE},aus:function(x){if(x!=null)AUS=!!x;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3BOSSREDE=P;
})(typeof self!=='undefined'?self:this);
