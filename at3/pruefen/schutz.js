// WAS DIE DATEI TUT: Schutzwand der Prüfseite (at3/pruefen.html). Läuft nur mit ?pruef=<kennung> in der Adresse, als allererstes Skript der Seite. Film, Rückblende und Kampffenster schotten sich in ihrem Rahmen schon selbst ab.
// Alles, was das Spiel im Browser ablegt, bekommt einen eigenen Namen „at3pruef-<kennung>-…“: Datenbanken, localStorage, sessionStorage, Sperren und Kanäle zwischen Tabs. Die echten Spielstände (AT3, 1.0, 2.0) sind von hier aus weder zu sehen
// noch zu beschreiben oder zu löschen. Einzige Ausnahme: der Vorrat fertig gemalter Stadtbilder („at3-stadt“, eigener Kern), kein Spielstand. Greift der Schutz nicht vollständig, hält die Seite an, bevor das Spiel lädt (AT3PRUEF fehlt dann, das prüft die Zeile im Kopf jeder Seite).
// Danach lädt sie pruefen/start.js (Leiste oben, fährt an die richtige Stelle).
(function(){
'use strict';
var W=window,E=null;try{if(W.parent!==W&&W.parent.AT3PRUEF)E=W.parent.AT3PRUEF}catch(e){}
var id=E?E.id:(/[?&]pruef=([a-z0-9-]{1,30})(?=&|$)/.exec(W.location.search)||[])[1];if(!id)return;
var VOR='at3pruef-'+id+'-';
// ── localStorage und sessionStorage ──
function lager(art){var echt=W[art];if(art==='localStorage')echtL=echt;var P={getItem:function(k){k=String(k);var v=echt.getItem(VOR+k);return v===null&&art==='localStorage'&&k==='arena-theory-alter'?echt.getItem(k):v}/* nur die Altersangabe wird gelesen */,
  setItem:function(k,v){echt.setItem(VOR+k,String(v))},removeItem:function(k){echt.removeItem(VOR+k)},key:function(i){var L=alle();return i<L.length?L[i]:null},clear:function(){alle().forEach(P.removeItem)}};
 function alle(){var L=[];for(var i=0;i<echt.length;i++){var k=echt.key(i);if(k.indexOf(VOR)===0)L.push(k.slice(VOR.length))}return L}
 var neu=new Proxy(P,{get:function(t,k){if(k==='length')return alle().length;if(k in t||typeof k!=='string')return t[k];var v=P.getItem(k);return v===null?undefined:v},set:function(t,k,v){P.setItem(k,v);return true},deleteProperty:function(t,k){P.removeItem(k);return true},
  has:function(t,k){return k in t||typeof k==='string'&&P.getItem(k)!==null},ownKeys:function(){return alle()},getOwnPropertyDescriptor:function(t,k){var v=typeof k==='string'?P.getItem(k):null;return v===null?undefined:{value:v,writable:true,enumerable:true,configurable:true}}});
 Object.defineProperty(W,art,{value:neu,configurable:false,writable:false,enumerable:true});return neu}
// ── IndexedDB ──
var echtL=null;
var F=W.IDBFactory&&W.IDBFactory.prototype,auf=F&&F.open,weg=F&&F.deleteDatabase,liste=F&&F.databases;
function fest(o,k,f){Object.defineProperty(o,k,{value:f,configurable:false,writable:false})}
try{
 var L=lager('localStorage'),S=lager('sessionStorage');
 fest(F,'open',function(n,v){return v===undefined?auf.call(this,VOR+n):auf.call(this,VOR+n,v)});
 fest(F,'deleteDatabase',function(n){return weg.call(this,VOR+n)});
 if(liste)fest(F,'databases',function(){return liste.call(this).then(function(l){return l.filter(function(d){return d.name.indexOf(VOR)===0}).map(function(d){return{name:d.name.slice(VOR.length),version:d.version}})})});
 // ── Sperren je Platz und Kanal zwischen Tabs: eine Probe sperrt nie den echten Platz ──
 if(W.LockManager){var M=W.LockManager.prototype,bitte=M.request,frage=M.query;fest(M,'request',function(n){var a=[].slice.call(arguments);a[0]=VOR+n;return bitte.apply(this,a)});
  fest(M,'query',function(){var kurz=function(l){return(l||[]).filter(function(x){return x.name.indexOf(VOR)===0}).map(function(x){return{name:x.name.slice(VOR.length),mode:x.mode,clientId:x.clientId}})};return frage.call(this).then(function(q){return{held:kurz(q.held),pending:kurz(q.pending)}})})}
 if(W.BroadcastChannel){var B=W.BroadcastChannel;W.BroadcastChannel=function(n){return new B(VOR+n)};W.BroadcastChannel.prototype=B.prototype}
 // Greift alles? Sonst bleibt AT3PRUEF leer und die Seite hält an
 var probe='probe'+Date.now();W.localStorage.setItem('schutz',probe);var gut=W.localStorage===L&&W.sessionStorage===S&&W.Storage.prototype.getItem.call(echtL,VOR+'schutz')===probe&&W.localStorage.getItem('schutz')===probe;W.localStorage.removeItem('schutz');
 if(!gut)return;
}catch(e){try{console.warn('Prüfseite: Schutz greift nicht',e)}catch(x){}return}
W.AT3PRUEF={id:id,vor:VOR,frage:'pruef='+id,innen:!!E};
if(E)return;
var hier=document.currentScript&&document.currentScript.src||'',basis=hier.replace(/schutz\.js.*$/,''),v=(/[?&]v=([^&]*)/.exec(hier)||[])[1]||'';W.AT3PRUEF.basis=basis;W.AT3PRUEF.v=v;
if(/\/los\.html$/.test(W.location.pathname))return;
['punkte.js','start.js'].forEach(function(n){var s=document.createElement('script');s.async=false;s.src=basis+n+'?v='+v;(document.head||document.documentElement).appendChild(s)});
})();
