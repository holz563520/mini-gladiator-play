// WAS DIE DATEI TUT: Tonfall der Sprechblasen nachschlagen (SPRECHBLASEN_FAHRPLAN.md, SPR2): L4TON.fuer(text) sagt zu einem fertigen Satz, wie er gesprochen wird.
// · Rückgabe null = normal, sonst {ton, wort}. ton = '' (normal), 'schrei', 'zorn', 'angst', 'fluester', 'singen', 'betrunken' oder 'sterbend';
//   wort = Nummer des betonten Worts im fertigen Satz (ab 1, an Leerzeichen getrennt, also text.trim().split(/\s+/)[wort-1]), 0 = keins.
// · L4TON.laden() holt einmal daten/ton-liste.json (gebaut von tools/spr-ton.cjs, nie von Hand ändern). Vorher und bei jedem Fehler gilt alles als normal.
//   L4TON.setzen(liste) nimmt eine schon geladene Liste (Tests, Probeseite).
// · Feste Sätze stehen als Kennzahl in der Liste, Sätze mit Platzhaltern ({preis}) als Muster, sortiert nach erstem oder letztem Wort. Anführungszeichen
//   außen, krumme Apostrophe und doppelte Leerzeichen spielen keine Rolle. Die letzten 200 Antworten werden gemerkt. Nichts je Bild, kein Spielstand.
// Notausschalter ?spr2=0, ?spr=0 (alles normal). Test: tests/at3-spr2.cjs
(function(root){
'use strict';
var AUS=/[?&]spr2?=0(?![0-9])/.test(root.location&&root.location.search||''),SKRIPT=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
var L=null,FACH={},MERK={},nm=0,WARTE=null;
// Äußere Anführungszeichen weg, auch wenn innen ein Spitzname steht (“Titus “the Ox” is here.”), aber nicht bei zwei Reden (“A?” – “B.”)
function norm(t){t=String(t).replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();if(/^"[^“”"]*[”"]$|^“[^“”"]*"$/.test(t))return t.slice(1,-1).trim();
 if(t[0]==='“'&&t.length>1)for(var i=0,n=0;i<t.length;i++){if(t[i]==='“')n++;else if(t[i]==='”'&&!--n)return i===t.length-1?t.slice(1,-1).trim():t}return t}
// 53-Bit-Kennzahl (cyrb53), als Text zur Basis 36
function kenn(s){var a=0xdeadbeef,b=0x41c6ce57,i,c;for(i=0;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
var PLATZ=/\{[^{}]*\}/;
// Fach eines Musters: erstes Wort, wenn es fest ist, sonst letztes, sonst '*'
function fach(m){var w=m.replace(/\{[^{}]*\}/g,'{}').split(' ');return w[0].indexOf('{')<0?'a'+w[0]:w[w.length-1].indexOf('{')<0?'e'+w[w.length-1]:'*'}
function muster(m){var t=m.split(/(\{[^{}]*\})/),q='^';for(var i=0;i<t.length;i++)q+=i%2?'([^]+?)':t[i].replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return new RegExp(q+'$')}
// Wort im Muster → Wort im fertigen Satz: Platzhalter davor können mehrere Wörter mitbringen
function wortNr(m,treffer,w){if(!w)return 0;var t=m.split(/(\{[^{}]*\})/),fertig='',roh='',i,k=0;
 for(i=0;i<t.length;i++){if(i%2){roh+='\u0001';fertig+='\u0001'+treffer[++k].replace(/ /g,'\u0002')}else{roh+=t[i];fertig+=t[i]}}
 var f=fertig.split(' '),n=0;for(i=0;i<w-1&&i<f.length;i++)n+=f[i].split('\u0002').length;return n+1}
function gib(c,w){return c?{ton:L.t[Math.floor(c/100)]||'',wort:w}:null}
function suche(s){var h=L.s[kenn(s)];if(h!==undefined)return gib(h,h%100);
 var w=s.split(' '),A=[FACH['a'+w[0]],FACH['e'+w[w.length-1]],FACH['*']],best=null,i,j,e,r;
 for(i=0;i<3;i++)if(A[i])for(j=0;j<A[i].length;j++){e=A[i][j];if(best&&best.e.nr<=e.nr)break;r=(e.re||(e.re=muster(e.m))).exec(s);if(r){best={e:e,r:r};break}}
 return best?gib(best.e.c,wortNr(best.e.m,best.r,best.e.c%100)):null}
function setzen(liste){L=liste&&liste.v===1?liste:null;FACH={};MERK={};nm=0;if(L)L.m.forEach(function(x,i){var f=fach(x[0]);(FACH[f]||(FACH[f]=[])).push({m:x[0],c:x[1],nr:i,re:null})});return!!L}
function fuer(text){if(AUS||!L||!text)return null;var s=norm(text);if(Object.prototype.hasOwnProperty.call(MERK,s))return MERK[s];if(++nm>200){MERK={};nm=1}return MERK[s]=suche(s)}
function laden(){if(AUS||L)return Promise.resolve(!!L);if(WARTE)return WARTE;var v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1];
 return WARTE=root.fetch(SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../daten/ton-liste.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(setzen).catch(function(){WARTE=null;return false})}
var A={fuer:fuer,laden:laden,setzen:setzen,norm:norm,kenn:kenn,PLATZ:PLATZ,TOENE:['','schrei','zorn','angst','fluester','singen','betrunken','sterbend']};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.L4TON=A;
})(typeof self!=='undefined'?self:this);
