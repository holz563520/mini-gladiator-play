// WAS DIE DATEI TUT: Knopf „Watch“ an der Sandgrube The Nursery (TIERTRAINING_FAHRPLAN.md, Schritt BT6): self.L4ZUSCHAUEN. Öffnet den laufenden oder den letzten Übungskampf groß im Kampffenster (uebungsschau.js).
// · Welcher: das Paar, das gerade kämpft (st 2), sonst der zuletzt gebuchte Kampf von heute, sonst der letzte des letzten Trainingstags. Gezeigt wird derselbe Auftrag, der auch gezählt wird; hier wird nichts gerechnet und nichts gebucht.
// · Beim Zusehen steht die Weltuhr wie bei jedem Kampf im Fenster und läuft danach weiter wie vorher. Schließen geht jederzeit und ändert nichts.
// · Daten: Frage kern.tiertraining() beim Öffnen der Grube, danach die Meldung at3:tiertraining. Kosten: nichts je Bild. Texte sprache/uebungsschau-en.json. Notausschalter ?bt6=0, ?bt=0.
// Schnittstelle: wahl(d) → {p, jetzt}|null, auftrag(w) → Auftrag fürs Kampffenster, zeige() → Promise, probe(d) für Werkzeuge.
(function(root){
'use strict';
var D=root.document,Q=root.location&&root.location.search||'';if(!D||/[?&]bt6?=0(?![0-9])/.test(Q)||!root.L4TIERGRUBE)return;
var SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',AT3=SRC.replace(/ludus\/unten\/[^/]*$/,''),TX=null,K=null,DATEN=null,PROBE=null,EL=null,OFFEN=false,FEHL='',NR=0;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.tiertraining?k:null}
function daten(){return PROBE||DATEN}
function wahl(d){var L=d&&d.paare||[],i,p,g=function(M){var b=null;M.forEach(function(p){if(p.st===3&&!p.aus&&p.erg&&p.auftrag&&(!b||p.bis>=b.bis))b=p});return b};
 for(i=0;i<L.length;i++)if(L[i].st===2&&!L[i].aus&&L[i].auftrag)return{p:L[i],jetzt:true};p=g(L)||g(d&&d.letzter&&d.letzter.paare||[]);return p?{p:p,jetzt:false}:null}
function namen(p){return[0,1].map(function(i){return String(p.namen&&p.namen[i]||'Somebody')})}
function auftrag(w){var p=w.p;return{id:'uebung-'+p.von+'-'+(p.nr|0)+'-'+(++NR),modus:'tieruebung',wieder:{tag:Math.floor(p.von/12000)+1},uebung:JSON.parse(JSON.stringify(p.auftrag)),namen:namen(p),soll:p.erg||null}}
function anschluss(){return root.AT3Kampf?Promise.resolve(root.AT3Kampf):new Promise(function(ja,nein){var s=D.createElement('script');s.src=AT3+'kampfanschluss.js'+(V?'?v='+V:'');s.onload=function(){ja(root.AT3Kampf)};s.onerror=function(){nein(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
function zeige(){var w=wahl(daten()),k=kern(),tempo=0;if(!w||OFFEN)return Promise.resolve(null);OFFEN=true;FEHL='';knopf();
 return anschluss().then(function(KA){return KA.fenster(auftrag(w),{basis:AT3,v:V,pause:function(){tempo=k&&k.zustand&&k.zustand.tempo||0;if(tempo)k.befehl('tempo',0)},weiter:function(){if(tempo)k.befehl('tempo',tempo)}})})
 .catch(function(e){if(!/abgebrochen/.test(e&&e.message)){FEHL=TX.fehler;if(root.console)console.warn('BT6:',e)}return null}).then(function(r){OFFEN=false;knopf();return r})}

// ══════ Knopf und Karte ══════
var STIL='#ludus4 .bt6{position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2;display:flex;flex-direction:column;align-items:center;min-height:48px;min-width:150px;max-width:calc(100% - 24px);padding:4px 16px;line-height:1.1}#ludus4 .bt6 small{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ludus4 .bt6:disabled{opacity:.75}#ludus4 .l4u:has(.l4karte:not([hidden])) .bt6{display:none}';
function zeile(w){if(FEHL)return FEHL;if(!w)return TX['knopf.keiner'];var n=namen(w.p);return fuell(TX[w.jetzt?'knopf.jetzt':'knopf.letzter'],{a:n[0],b:n[1]})}
function knopf(){if(!EL||!TX)return;var w=wahl(daten()),s=zeile(w),zu=!w||OFFEN,h='<b>'+esc(TX.knopf)+'</b><small>'+esc(s)+'</small>';if(EL.innerHTML!==h)EL.innerHTML=h;if(EL.disabled!==zu)EL.disabled=zu;EL.setAttribute('aria-label',TX.knopf+': '+s)}
function anbauen(){var f=D.querySelector('#ludus4 .l4u[data-karte="tiergrube"] .l4u-feld');if(!f||!TX)return;if(!D.getElementById('bt6Stil')){var st=D.createElement('style');st.id='bt6Stil';st.textContent=STIL;D.head.appendChild(st)}
 EL=D.createElement('button');EL.type='button';EL.className='knopf bt6';EL.onclick=function(e){e.stopPropagation();zeige()};['pointerdown','pointerup','touchstart'].forEach(function(n){EL.addEventListener(n,function(e){e.stopPropagation()},{passive:true})});f.appendChild(EL);knopf();holen()}
function holen(){var k=kern();if(!k||PROBE)return;Promise.resolve(k.tiertraining()).then(function(d){DATEN=d;knopf()},function(){})}
function karte(){var k=D.querySelector('#ludus4 .l4u .l4karte');if(!k||!TX)return false;var w=wahl(daten()),n=w?namen(w.p):[];
 k.className='l4karte';k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+esc(TX.titel)+'</b><p>'+esc(fuell(TX[!w?'karte.keiner':w.jetzt?'karte.jetzt':'karte.letzter'],{a:n[0],b:n[1]}))+'</p>'+(w?'<p><button class="knopf klein" data-bt6="1">'+esc(TX.knopf)+'</button></p>':'');
 k.hidden=false;k.dataset.id='bt3-grube';var b=k.querySelector('[data-bt6]');if(b)b.onclick=function(e){e.stopPropagation();zeige()};return true}
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte==='tiergrube'&&d.id==='bt3-grube'&&K&&karte())e.preventDefault()});
root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id==='tiergrube')anbauen();else{K=null;EL=null}});
root.addEventListener('ludus4u:zu',function(){K=null;EL=null});
root.addEventListener('at3:tiertraining',function(e){DATEN=e.detail||null;knopf()});
root.L4ZUSCHAUEN={wahl:wahl,auftrag:auftrag,zeige:zeige,probe:function(d){PROBE=d;knopf()},
 bereit:root.fetch(AT3+'sprache/uebungsschau-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('uebungsschau-en.json '+r.status);return r.json()}).then(function(t){TX=t;root.L4TIERGRUBE.anmelden('zuschauen',function(k){K=k});if(K)anbauen()}).catch(function(e){if(root.console)console.warn('BT6:',e)})};
})(typeof self!=='undefined'?self:this);
