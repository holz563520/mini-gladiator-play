// WAS DIE DATEI TUT: Fahrer der Prüfseite (at3/pruefen.html). Wird nur von pruefen/schutz.js in einer Probe geladen: Knopf „Probe“ am linken Rand (worauf achten, zurück zur Prüfseite), öffnet den Probespielstand von selbst
// und fährt dann an die Stelle des Punkts (punkte.js, los). Klappt ein Schritt nicht, steht dort, was man selbst antippen soll. Beim Neuladen („Save & quit“, Handy zu) bleibt der Stand der Probe liegen, dann nur noch der Knopf.
(function(){
'use strict';
var W=window,D=document,P=W.AT3PRUEF,e=P&&W.AT3PRUEFPUNKTE&&W.AT3PRUEFPUNKTE.finde(P.id);if(!e||P.innen)return;
var frisch=false;try{frisch=W.sessionStorage.getItem('frisch')==='1';W.sessionStorage.removeItem('frisch')}catch(x){}
var L,T;
function leiste(){var s=D.createElement('style');
 s.textContent='#prLeiste{all:unset;box-sizing:border-box;position:fixed;z-index:2147483600;left:0;top:34%;width:calc(44px + env(safe-area-inset-left));min-height:84px;padding:0 0 0 env(safe-area-inset-left);display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;cursor:pointer;background:#f4f1e8;color:#1d1a16;border:2px solid #1d1a16;border-left:0;border-radius:0 10px 10px 0;font:20px/1.1 "AT3 Text","KF Text",monospace;-webkit-tap-highlight-color:transparent}#prLeiste:focus-visible,#prText a:focus-visible,#prText button:focus-visible{outline:3px solid #1f5fbf;outline-offset:2px}'+
 '#prText{position:fixed;z-index:2147483600;left:12px;right:12px;top:max(12px,env(safe-area-inset-top));max-width:520px;max-height:calc(100vh - 24px);overflow:auto;margin:auto;bottom:auto;background:#f4f1e8;color:#1d1a16;border:2px solid #1d1a16;border-radius:10px;padding:14px;font:21px/1.2 "AT3 Text","KF Text",monospace;box-sizing:border-box;text-align:left}#prText[hidden]{display:none}#prText p{margin:0 0 10px}#prText p:empty{display:none}#prText small{display:block;font-size:15px;color:#5a5348}'+
 '#prText div{display:grid;gap:8px;margin:12px 0}#prText a,#prText button{all:unset;box-sizing:border-box;cursor:pointer;min-height:48px;padding:8px 14px;border-radius:8px;text-align:center;font-weight:600;background:#1d1a16;color:#f4f1e8;border:2px solid #1d1a16}#prText button{background:none;color:#1d1a16}';
 D.head.appendChild(s);L=D.createElement('button');L.id='prLeiste';L.type='button';L.lang='de';L.textContent='Probe';L.setAttribute('aria-expanded','false');L.setAttribute('aria-controls','prText');T=D.createElement('div');T.id='prText';T.lang='de';T.hidden=true;
 T.innerHTML='<p><b></b></p><p></p><p class="prWas"></p><div><button type="button">Weiter ansehen</button><a>Fertig, zur Prüfseite</a></div><small>Das ist ein Probespielstand. Deine echten Spiele bleiben unberührt.</small>';
 T.querySelector('b').textContent=e.titel;T.children[1].textContent=e.achte;T.querySelector('a').href=P.basis+'../pruefen.html#'+e.id;
 var um=function(){T.hidden=!T.hidden;L.setAttribute('aria-expanded',String(!T.hidden))};L.onclick=um;T.querySelector('button').onclick=um;
 // Tipps auf den Knopf gehen das Spiel nichts an
 ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','keydown'].forEach(function(t){[L,T].forEach(function(x){x.addEventListener(t,function(q){q.stopPropagation()})})});
 D.body.appendChild(L);D.body.appendChild(T)}
function sage(t,auf){if(!T)return;T.querySelector('.prWas').textContent=t||'';if(auf){T.hidden=false;L.setAttribute('aria-expanded','true')}}
var H={
 w:function(ms){return new Promise(function(r){setTimeout(r,ms)})},
 // wartet, bis f etwas Wahres liefert
 bis:function(f,s){var t=Date.now();return new Promise(function(ok,no){(function n(){var r;try{r=f()}catch(x){}if(r)return ok(r);if(Date.now()-t>(s||60)*1000)return no(new Error('dauert zu lange'));setTimeout(n,120)})()})},
 da:function(q,s){return H.bis(function(){var L=D.querySelectorAll(q);for(var i=0;i<L.length;i++)if(L[i].getClientRects().length&&!L[i].disabled)return L[i]},s)},
 tipp:function(q,s){return H.da(q,s).then(function(b){return H.w(350).then(function(){b=b.isConnected?b:D.querySelector(q);b.click();return b})})},
 kern:function(){return W.AT3SPIEL.kern()},
 // Spielfeld fertig, Fenster zu
 spiel:function(){return H.bis(function(){return W.AT3SPIEL&&W.AT3SPIEL.kern&&W.AT3SPIEL.kern()&&W.AT3SPIEL.kern().zustand.laeuft&&W.AT3SPIEL.glad&&W.AT3SPIEL.glad.platz&&W.L4&&W.L4.laeuft&&W.L4.laeuft()&&W.L4TIPPEN&&W.L4TIPPEN.texte()&&W.AT3BERICHT},300).then(function(){return H.w(1500)})},
 ort:function(n,z){W.L4.fokus(n,z);return H.w(700)},
 blick:function(x,y,z){W.L4.kamera({x:x,y:y,z:z});return H.w(700)},
 unten:function(id){return H.bis(function(){return W.L4U&&W.L4U.karteVon(id)||W.L4U&&W.L4U.karten().some(function(k){return k.id===id})},60).then(function(){W.L4U.oeffne(id);return H.bis(function(){return W.L4U.offen()===id},60)})},
 welt:function(){return H.bis(function(){return W.AT3VB&&W.AT3SPIEL.karte&&W.AT3SPIEL.karte()},60).then(function(){W.AT3VB.zeige('welt');return H.w(1500)})},
 // läuft das Spiel in einer Pause, wieder auf Tempo 1
 uhr:function(t){H.kern().befehl('tempo',t==null?1:t);return H.w(200)}
};
P.H=H;
// Den Probespielstand öffnen, ohne dass man im Hauptmenü tippen muss
function weiter(){return H.bis(function(){return D.querySelector('#at3Start [data-weiter="1"]')},90).then(function(b){return H.w(300).then(function(){(D.querySelector('#at3Start [data-weiter="1"]')||b).click()})})}
function los(){leiste();P.fertig=false;
 var geht=!e.stand||e.stand==='leer'||!frisch?Promise.resolve():weiter().then(H.spiel);
 geht.then(function(){return frisch||!e.stand?e.los&&e.los(H,W,D):null}).then(function(){P.fertig=true;if(frisch||!e.stand)sage(e.dann||'')},function(x){P.fertig=true;P.fehler=String(x&&x.message||x);sage('Von selbst ging es nicht bis zur Stelle. '+(e.selbst||'Bitte selbst dorthin tippen.'),true)})}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',los);else los();
})();
