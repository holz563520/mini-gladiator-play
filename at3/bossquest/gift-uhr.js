// WAS DIE DATEI TUT: Die Frist eines Vergifteten steht im Ludus immer da (AT3 Schritt BO15, BOSSE_FAHRPLAN.md; window.L4GIFTUHR): kleines Schild oben mit Name und Restzeit, Antippen öffnet „Save him“ im Schuldenbuch.
// Geladen von ludus/schuldenbuch.js erst, wenn daten(z).uhr gesetzt ist (Boss mit uhr:1 und jemand in Gefahr). meld(d, O, SB) bei jeder Meldung des Quest-Kerns. Texte: Feld uhr in sprache/bossquest/<id>-en.json
//  {rest, steht, jetzt, titel, karte, 'karte.steht'}. Dazu eine Zeile auf der Gladiatorkarte des Vergifteten (Seite Body).
// Die Zeit kommt aus bis − Tick der Welt, nie aus der echten Uhr: Steht die Welt, steht das Schild. Vollbildseiten liegen darüber und zeigen die Frist selbst.
// Seit BO18 auch für Gorb: Texte je Art der Gefahr (uhr['titel.<art>'] …), uhr.bild 'beil' statt der Flasche, 'rest.wache' mit {wache}, sobald Wachen eingeteilt sind.
// Kosten: solange niemand vergiftet ist, nichts. Sonst ein Blick je Sekunde, geschrieben wird nur bei einer neuen Zahl; nichts je Bild. Nichts im Spielstand. Notausschalter ?bo15=0, ?bo=0.
(function(root){
'use strict';
var D=root.document,O=null,SB=null,M=null,E=null,UHR=0,LETZT='';
if(!D)return;
var CSS="#guS{position:fixed;z-index:8950;top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;min-height:44px;max-width:min(92vw,380px);margin:0;padding:3px 12px 3px 8px;background:#5d0b07;color:#ffe6cf;border:3px solid #d9604a;border-radius:0;box-shadow:0 0 0 2px #0b0810;font:19px/1 'AT3 Text',ui-monospace,monospace;text-align:left;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#guS canvas{width:30px;height:30px;image-rendering:pixelated;flex:none}#guS b{display:block;font-weight:normal;font-size:22px;color:#ffd06a;white-space:nowrap}#guS span span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#guS:focus-visible{outline:3px solid #f2c14e}.guzeile{margin:4px 0;color:#a3241a}";
function flasche(){var c=D.createElement('canvas');c.width=c.height=15;c.setAttribute('aria-hidden','true');var g=c.getContext('2d');function R(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
 R(5,0,5,3,'#24140a');R(6,0,3,2,'#b98a4e');R(5,2,5,4,'#24140a');R(6,2,3,4,'#8fb07a');R(3,5,9,10,'#24140a');R(2,7,11,7,'#24140a');R(3,7,9,7,'#4d8a2e');R(4,6,7,1,'#8fb07a');R(3,8,9,1,'#a7d96a');R(4,9,2,3,'#d7f2a0');R(6,10,4,3,'#f3e6bf');R(6,11,1,1,'#24140a');R(9,11,1,1,'#24140a');return c}
// Hackbeil (BO18), Holzgriff unten
function beil(){var c=D.createElement('canvas');c.width=c.height=15;c.setAttribute('aria-hidden','true');var g=c.getContext('2d');function R(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
 R(1,1,13,8,'#24140a');R(2,2,11,6,'#aab4b6');R(2,2,11,1,'#dfe7e8');R(2,7,11,1,'#e9f0f0');R(11,3,1,2,'#24140a');R(5,5,3,2,'#a3241a');R(4,6,2,2,'#a3241a');R(1,8,4,7,'#24140a');R(2,8,2,6,'#7d5834');R(2,8,1,6,'#a87a48');return c}
// Richtblock mit Schwert (BO19)
function block(){var c=D.createElement('canvas');c.width=c.height=15;c.setAttribute('aria-hidden','true');var g=c.getContext('2d'),i;function R(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
 R(1,7,13,8,'#24140a');R(2,8,11,6,'#7d5834');R(2,8,11,1,'#a87a48');R(5,7,5,3,'#24140a');R(5,8,5,1,'#4a3018');R(3,11,9,1,'#5f3d23');R(9,11,3,2,'#a3241a');for(i=0;i<9;i++){R(3+i,i<7?i:6,3,2,'#24140a')}for(i=0;i<7;i++){R(4+i,i,1,1,'#dfe7e8');R(3+i,i,1,1,'#8d989c')}R(1,2,4,1,'#c49a3c');R(0,0,3,2,'#24140a');R(1,0,1,1,'#c49a3c');return c}
function tx(k,w){var T=M&&SB.eigen(M).uhr||{},s=T[k+'.'+(M&&M.gefahr&&M.gefahr.art)]||T[k];return s?SB._.fuell(s,w)||'':''}
function tick(){var z=O.kern().zustand;return z&&z.tick||0}
function rest(){return Math.max(0,M.gefahr.bis-tick())}
function stand(){var g=M.gefahr,r=rest();return M.frage||!r?tx('jetzt'):g.wartet?tx('steht'):tx(g.wache&&g.wache.leute.length?'rest.wache':'rest',{zeit:SB.dauer(r)})}
function weg(){root.clearInterval(UHR);UHR=0;LETZT='';if(E){var c=E.querySelector('canvas');if(c)c.width=c.height=0;E.remove();E=null}}
function zeig(){if(!M||D.hidden)return;var n=SB._.kurz(M.gefahr.name),s=stand(),k=n+'|'+s;if(k===LETZT&&E)return;LETZT=k;
 if(!E){if(!D.getElementById('guCss')){var st=D.createElement('style');st.id='guCss';st.textContent=CSS;D.head.appendChild(st)}E=D.createElement('button');E.type='button';E.id='guS';var t=D.createElement('span');t.appendChild(D.createElement('span'));t.appendChild(D.createElement('b'));E.appendChild(({beil:beil,block:block}[(SB.eigen(M).uhr||{}).bild]||flasche)());E.appendChild(t);E.onclick=function(){SB.auf(M&&M.gefahr?'frage':'')};D.body.appendChild(E)}
 E.querySelector('span span').textContent=tx('titel',{name:n});E.querySelector('b').textContent=s;E.setAttribute('aria-label',tx('titel',{name:n})+', '+s)}
function meld(d,o,sb){O=o;SB=sb;if(!d||!d.uhr||!d.gefahr||d.st<2||d.st>4){M=null;weg();return}M=d;zeig();if(!UHR)UHR=root.setInterval(zeig,1000)}
root.addEventListener('ludus4:gladiator',function(ev){var x=ev.detail||{},e=x.karte;if(!M||!e||+x.id!==M.gefahr.pid||e.querySelector('.guzeile'))return;var V=root.AT3MANN&&root.AT3MANN.SEITE_VON,p=D.createElement('p');if(V&&!V.some(function(q){return q[0]==='.guzeile'}))V.push(['.guzeile','body']);p.className='guzeile leise';p.textContent=M.gefahr.wartet?tx('karte.steht'):tx('karte',{zeit:SB.dauer(rest())});e.appendChild(p)});
root.L4GIFTUHR={meld:meld,zustand:function(){return M?{pid:M.gefahr.pid,text:E?E.textContent:''}:null}};
})(typeof self!=='undefined'?self:globalThis);
