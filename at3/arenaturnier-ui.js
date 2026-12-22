// WAS DIE DATEI TUT: Turniere, Oberfläche (AT3 Schritt TR2, TURNIER_FAHRPLAN.md, Aussehen nach screenshots/aw/skizze.png Seite 3). window.AT3ARENATURNIERUI.
//  meld(M, o) neue Turniermeldung des Weltkerns (Ereignis at3:arenaturnier): stellt das rote Schild am Tor (AT3KAMPFSTART.schild) und öffnet den Turnierbaum, sobald ein eigener Kampf ansteht · auf() öffnet die Seite · zu()
//  o = {json(datei), v, bereit() Karte da, glad() Gladiatorenmeldung, kern, frage(d) Bildkern Frage „arena“, heim() → {x, y}, fa() → Promise (fremdarena-ui.js geladen), skript(datei, name), anschluss() → Promise AT3Kampf,
//       pause(), weiter() Weltuhr, info(text), sprich(text), ruhm(n)}
// Seiten: Anmeldung (Kämpferwahl wie kampfwahl.js, bis zwei Mann, rechts dasselbe Turnier eine Stufe höher), unterwegs, Turnierbaum aus Gesichtern mit FIGHT, Patch him up und Take, Siegerbild.
//  Im Baum: Blau = eigen, Rot = Fremde, grau mit Kreuz = raus, mit Totenkopf = tot, Fragezeichen = noch offen, Balken am eigenen Gesicht = Gesundheit. Solange er offen ist, steht die Weltuhr.
// TR3 Stay on the Sand: statt des Baums oben eigener Mann gegen den Nächsten, darunter die fünf Gegner auf einer Treppe, auf jeder Stufe das Gold für den Sieg (golden = schon gewonnen).
//  Nach jedem Sieg ONE MORE (darunter, was dazukommt und was eine Niederlage kostet) oder Take the gold. Ist er am Ende, bleibt nur das Gold. Texte dazu in TEXTE, alle anderen in sprache/arenaturnier-en.json.
// Keine eigene Regel: Ablauf, Preise und Baum arenaturnier.js (TR1, Befehle trMeld, trErgebnis, trPflege, trAuf), Chancen kampfchance.js, Gegner fremdarena-ui.js kaempfer und arenastufe.js, Heilung KA.heile (1.0).
// Totenköpfe: bei der Anmeldung für das ganze Turnier (Chance je Kampf hoch Rundenzahl), im Baum für den nächsten Kampf. Stay on the Sand: immer für den nächsten Kampf, weil man nach jedem gehen darf. Fremde ohne Weltdaten: Der Hauptkern hat sie nicht, Schule und Ort nennt der Bildkern.
// Kosten: geschlossen alle 3 s ein Blick auf den Tag, solange ein Turnier ansteht; offen nichts je Bild. Arenabilder einmal klein vorgezeichnet, Gesichter einmal und einzeln, beim Schließen alles frei.
// Nichts im Spielstand. Notausschalter ?tr=0 (auch ?ap=0), nur Stay on the Sand ?tr3=0 (ohneSand). Ohne Start am Tor (?aw3=0, ?aw=0) hängt kein Schild.
(function(root){
'use strict';
var D=root.document, TAG=12000, WX=614400, BW=780, BH=744, MITTE=366, GB=248, GH=208, SIEG_RUHM=3;

// ══ Rechnung (auch in Node) ══
// Plätze des Baums je Runde, unterste zuerst: Nummer in F, null = noch offen, -1 = leer (beide tot). Der Sieger eines Paars rückt auf, auch wenn die Runde noch läuft
function plaetze(F,baum){var B=[(baum[0]||[]).slice()],l=0;while(B[l].length>1){var U=B[l],N=[],rest=[],j,fertig=baum[l+1];
  for(j=0;j<U.length;j+=2){var P=[U[j],U[j+1]].filter(function(i){return i!=null&&i>=0}),W=P.filter(function(i){return !F[i].raus||F[i].raus>l+1}),da=fertig?W.filter(function(i){return fertig.indexOf(i)>=0}):W;
   if(fertig){N.push(da.length?da[0]:-1);rest=rest.concat(da.slice(1))}
   else N.push(W.length===1&&(P.length>1||U[j+1]===-1||U[j]===-1||U[j+1]===undefined)?W[0]:[U[j],U[j+1]].every(function(i){return i!=null})&&!W.length?-1:null)}
  rest.forEach(function(i){var f=N.indexOf(-1);if(f>=0)N[f]=i});B.push(N);l++}return B}
function ganz(p,runden){var n=1;p.forEach(function(x){n*=1-Math.pow(x,runden)});return 1-n}
function text(M,heute){var t=M&&M.t,p=M&&M.plan,d;if(t&&t.st===1)return['schild.kampf'];if(t)d=t.tag-heute;else if(p&&(p.geht||p.hoch&&p.hoch.geht))d=p.tag-heute;else return null;d=Math.max(0,d);return[d<2?'schild.'+d:'schild.n',{n:d}]}
// Befehl trMeld aus Arenakarte K und Eintrag p (plan oder plan.hoch)
function befehl(K,p,hoch,ids,seed,q){var l=K.lage,b={q:q,tag:p.tag,k:p.k,hoch:hoch?1:0,ids:ids.slice(0,p.eigene),ort:String(K.ort||'').slice(0,80),gr:K.gr|0,x:K.punkt[0]|0,y:K.punkt[1]|0,seed:seed>>>0,arena:String(K.name||'').slice(0,120)};
 if(l)b.tor=[(((l.x+(l.w>>1))%WX)+WX)%WX,l.y+l.h];return b}
// Aussehen eines Fremden fest aus seiner Kennung, dieselbe Rechnung wie ensureIdentity in data.js (1.0) mit leerer Herkunft (Test at3-tr2 vergleicht). Ohne das zeichnet das Kampffenster ihn nicht, und im Baum sähen alle gleich aus
var HAUT=[['#edc9a4','#b88b69'],['#d9ac82','#9c7353'],['#c19169','#875e43'],['#a97851','#735036'],['#8d5b3f','#593d2e'],['#d3a08a','#a17561']],HAAR=['#201c1b','#443025','#6d4930','#a86e39','#d3b76e','#943f27','#b1a592','#d5d0ba','#2e2a33','#5a3b2b','#c4804a','#8f8a86'];
function aussehen(g){if(g.appearance)return g;var s=2166136261,id=String(g.id),i;for(i=0;i<id.length;i++)s=Math.imul(s^id.charCodeAt(i),16777619);function r(){s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}
 var h=HAUT[Math.floor(r()*HAUT.length)];g.appearance={skin:h[0],shade:h[1],hair:HAAR[Math.floor(r()*HAAR.length)],style:Math.floor(r()*12),beard:Math.floor(r()*8),voice:.82+r()*.4};if(g.tuch)g.appearance.cloth=g.tuch;return g}
// Texte je Turnierart: '<art>.<schlüssel>' geht dem allgemeinen Schlüssel vor (ta)
var TEXTE={'name.sand':'Stay on the Sand','sand.mehr':'{n} in line','sand.wann.0':'Today. Up to {n} fights.','sand.wann.1':'Tomorrow. Up to {n} fights.','sand.wann.n':'In {t} days. Up to {n} fights.','sand.weiter':'ONE MORE','sand.nimm':'Take the gold','sand.nimm.gross':'TAKE THE GOLD',
 'sand.gewinn':'Win','sand.verlust':'Lose','sand.sieger.satz':'Five men disagree. Quietly.','sand.reich':'RICH ENOUGH','sand.reich.satz':'He left on his own feet. Rare.','sand.ende':'{name} stays on','sand.halb':'So does half the gold.','sand.ende.heim':'Yours limps home. Slowly.','sand.kalt':'{name} went home','sand.kalt.satz':'The crowd had turnips.'};
// Stay on the Sand: der Gegner, um den es gerade geht (am Ende der letzte)
function gegner(z){if(z.b>0)return z.b;if(z.sieger>0)return z.sieger;var i=1;z.F.forEach(function(F,j){if(j&&F.raus)i=j});return i}
// ?tr3=0: kernstart.js reicht diesen Schalter nicht an den Weltkern weiter, darum hier: Schild und Seite gibt es nicht, und wer schon in der Arena steht, nimmt sein Gold und geht heim. schick(art, wert) = Befehl an den Kern
function ohneSand(m,schick){if(!m)return m;var r=Object.assign({},m);if(r.plan&&r.plan.art==='sand')r.plan=null;if(r.t&&r.t.art==='sand'){if(r.t.st===1)schick('trAuf',{q:r.t.q,n:r.t.n,alle:1});r.t=null}return r}
var P={TEXTE:TEXTE,ohneSand:ohneSand,gegner:gegner,aussehen:aussehen,plaetze:plaetze,ganz:ganz,text:text,befehl:befehl};
if(typeof module!=='undefined'&&module.exports){module.exports=P;return}

// ══ Anzeige ══
var SKRIPT=D.currentScript&&D.currentScript.src||'',basis=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',T=null,S=null,O=null,M=null,LADE=null,uhr=0,schildText='',gezeigt={},modus={},gemerkt={};
function t(k,w){var s=T&&T[k]!=null?T[k]:k;return s.replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function ta(k,w){var x=(S?S.art:'')+'.'+k;return t(T&&T[x]!=null?x:k,w)}
function el(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(tag==='button')e.type='button';return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
function wort(s){return D.createTextNode(s)}
function zeichen(n,cls,alt){var i=el('img',cls);i.src=basis+'kampfwahl/'+n+'.png?v='+V;i.alt=alt||'';i.draggable=false;return i}
function zahl(n){return Number(n).toLocaleString('en-US')}
function summe(L){return L.reduce(function(a,b){return a+b},0)}
function U(){return root.AT3FREMDARENAUI}
function KW(){return root.AT3KAMPFWAHL}
function kurz(n){return KW().kurz(n)}
function heute(){var G=O&&O.glad(),tk=root.AT3SPIEL&&root.AT3SPIEL.tick;return typeof tk==='number'?Math.max(Math.floor(tk/TAG),G&&G.heute|0):G&&G.heute|0}
function laden(){return LADE||(LADE=Promise.all([O.json('sprache/arenaturnier-en.json').then(function(d){T=Object.assign({},TEXTE,d.texte)}),O.skript('stadtfigur.js','AT3STADTFIGUR').then(function(){return O.skript('herrscher.js','AT3HERRSCHER')}).then(O.fa),
 O.skript('kampfwahl.js','AT3KAMPFWAHL'),O.skript('kampfchance.js','AT3CHANCE'),O.skript('gesicht.js','AT3GESICHT'),O.skript('at3-64.js','AT3_64'),O.skript('arenaturnier.js','AT3ARENATURNIER')]).catch(function(e){LADE=null;throw e}))}
var CSS="#trF{position:fixed;inset:0;z-index:9660;background:#170c07;color:#fbeecb;font:24px/1.1 'AT3 Text',ui-monospace,monospace;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#trF *{box-sizing:border-box}#trF:focus{outline:0}"+
 "#trF button{font:inherit;color:inherit;margin:0;padding:0;border-radius:0;cursor:pointer;touch-action:manipulation}#trF button:focus-visible{outline:3px solid #fff3d2;outline-offset:-3px}#trF img{image-rendering:pixelated}#trF canvas{display:block}"+
 "#trF .blatt{height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;background:#2a1710}#trF .oben{position:relative;flex:1 1 0;min-height:0;overflow:hidden;background:#8aab4a}#trF .arena{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}"+
 "#trF .leiste{position:absolute;z-index:1;left:12px;right:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:12px;align-items:flex-start}#trF .zur{width:44px;height:44px;flex:none;display:flex;align-items:center;justify-content:center;background:#e2cc9a;border:3px solid #2a1710}"+
 "#trF h2{flex:1;margin:0;min-width:0;min-height:44px;padding:5px 10px;background:#e2cc9a;border:3px solid #2a1710;color:#2a1710;font:inherit;font-size:28px;line-height:28px}#trF h2 small{display:block;font-size:20px;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+
 "#trF .preis{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 16px;background:#6a0c06;border:4px solid #f2c14e;font-size:44px;line-height:44px;white-space:nowrap}#trF .preis img{width:36px;height:36px}"+
 // Anmeldung (Maße wie kampfwahl.js)
 "#trF .duell{position:absolute;left:12px;right:12px;bottom:10px;display:flex;align-items:flex-end;justify-content:space-between}#trF .seite{display:flex;gap:4px;text-align:center}#trF .kopf{display:block;width:132px;border:4px solid #3c8fc4;background:#1c1712}#trF .rot .kopf{border-color:#d0473e}#trF .kopf canvas{width:100%;height:auto;aspect-ratio:124/104}"+
 "#trF .kopf i{display:flex;align-items:center;justify-content:center;aspect-ratio:124/104;background:#4a2c1c;color:#f2c14e;font-style:normal;font-size:64px}#trF .kopf span{display:block;background:#1d5479;color:#fbeecb;font-size:26px;line-height:30px;height:30px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#trF .rot .kopf span{background:#7c1a13}#trF .kreuz{width:65px;height:65px;margin-bottom:44px;flex:none}"+
 "#trF .n2 .kopf{width:84px;border-width:3px}#trF .n2 .rot .kopf{width:112px}#trF .n2 .kopf span{font-size:20px;line-height:24px;height:24px}#trF .n2 .kreuz{width:39px;height:39px;margin-bottom:28px}"+
 "#trF .streif{flex:none;height:80px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;background:#e2cc9a;border-top:4px solid #f2c14e;border-bottom:4px solid #a5804f;color:#2a1710}#trF .wort{font-size:32px;line-height:32px;white-space:nowrap}#trF .toten{display:flex;gap:5px;margin-top:3px;height:20px}#trF .toten img{width:22px;height:20px}#trF .toten b{width:22px;font-weight:normal;font-size:26px;line-height:20px;text-align:center;color:#6a0c06}"+
 "#trF .gold{display:flex;align-items:center;gap:8px;font-size:44px;line-height:44px}#trF .gold img{width:36px;height:36px}#trF .unten{flex:none;padding:12px 12px max(12px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}"+
 "#trF .leute{display:flex;gap:8px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -12px;padding:0 12px;min-height:114px}#trF .leute::-webkit-scrollbar{display:none}#trF .leute button{flex:0 0 calc((100% - 24px)/4);min-width:0}#trF .viele button{flex-basis:calc((100% - 24px)/4.25)}"+
 "#trF .leute button,#trF .arenen button{background:#4a2c1c;border:4px solid #6d4a30}#trF [aria-pressed=true]{border-color:#f2c14e!important}#trF .leute canvas{width:100%;height:80px;object-fit:cover}#trF .leute span{display:block;font-size:22px;line-height:26px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#trF .leute [aria-disabled=true]{cursor:default;color:#c7b48c}#trF .leute [aria-disabled=true] canvas{filter:grayscale(1) brightness(.6)}"+
 "#trF .arenen{display:flex;gap:8px;min-height:132px}#trF .arenen button{flex:1 1 0;min-width:0}#trF .arenen canvas{width:100%;height:96px;object-fit:cover}#trF .arenen span{display:flex;align-items:center;justify-content:center;gap:5px;line-height:28px}#trF .arenen span img{width:18px;height:18px}"+
 "#trF .haupt{flex:none;height:84px;width:100%;display:flex;flex-wrap:wrap;align-items:center;align-content:center;justify-content:center;column-gap:14px;background:#8f1a10;border:5px solid #f2c14e;color:#fff3d2;font-size:48px;line-height:1;white-space:nowrap;overflow:hidden}#trF .haupt img{width:39px;height:39px}#trF .haupt small{flex:0 0 100%;font-size:22px;line-height:24px}#trF .haupt.lang{font-size:36px}#trF .haupt.frag{background:#c22a18}#trF .haupt[aria-disabled=true]{background:#4b4038;border-color:#857562;color:#d8cbb0;cursor:default}"+
 "#trF .fort{padding:26px 8px 0;display:flex;flex-direction:column;gap:16px;text-align:center;font-size:36px;line-height:38px;min-height:300px}#trF .fort p{margin:0;overflow-wrap:anywhere}#trF .fort p+p{font-size:26px;line-height:30px;color:#e2cc9a}#trF .fort .haupt{height:76px}"+
 // Turnierbaum
 "#trF .baum{--b1:104px;--h1:92px;--b2:88px;--h2:70px;--n2:22px;--q3:44px;--l:12px;flex:none;height:344px;padding:0 9px 9px;display:flex;flex-direction:column;align-items:stretch;justify-content:center;background:#e2cc9a;border-top:4px solid #f2c14e;border-bottom:4px solid #a5804f}#trF .reihe,#trF .linie{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);justify-items:center}"+
 "#trF .linie>i{display:block;width:calc(50% + 4px);height:calc(2*var(--l));background:linear-gradient(#6a0c06,#6a0c06) 50% 0/4px var(--l) no-repeat,linear-gradient(#6a0c06,#6a0c06) 0 var(--l)/100% 4px no-repeat,linear-gradient(#6a0c06,#6a0c06) 0 100%/4px var(--l) no-repeat,linear-gradient(#6a0c06,#6a0c06) 100% 100%/4px var(--l) no-repeat}"+
 "#trF .platz{position:relative;overflow:hidden;border:4px solid #a5804f;background:#4a2c1c;color:#f2c14e;text-align:center}#trF .platz canvas{width:100%;object-fit:cover}#trF .platz.e{border-color:#1d5479;background:#1d5479}#trF .platz.f{border-color:#7c1a13;background:#7c1a13}#trF .platz.raus{border-color:#7d6446;background:#7d6446}#trF .platz.raus canvas{filter:grayscale(1) brightness(.75)}#trF .platz.gold{border-color:#f2c14e}"+
 "#trF .platz span{display:block;color:#fff3d2;font-size:20px;line-height:var(--n2);height:var(--n2);overflow:hidden;white-space:nowrap}#trF .platz>svg{position:absolute;left:0;top:0;width:100%}#trF .platz>img{position:absolute;left:50%;transform:translateX(-50%)}"+
 "#trF .s1 .platz{width:var(--b1);height:var(--h1);font-size:52px;line-height:calc(var(--h1) - 8px)}#trF .s1 .platz canvas,#trF .s1 .platz svg{height:100%}#trF .s1 .platz>img{width:44px;top:22px}#trF .s2 .platz{width:min(var(--b2),calc(100% - 4px));height:calc(var(--h2) + var(--n2) + 8px);font-size:44px;line-height:calc(var(--h2) + var(--n2))}#trF .s2 canvas,#trF .s2 svg{height:var(--h2)}#trF .s2 .platz>img{width:33px;top:18px}"+
 "#trF .s3 .platz{width:min(var(--q3),calc(100% - 2px));height:var(--q3);border-width:3px;font-size:26px;line-height:calc(var(--q3) - 6px)}#trF .s3 canvas,#trF .s3 svg{height:100%}#trF .s3 .platz>img{width:22px;top:9px}#trF .hp{position:absolute;left:3px;right:3px;height:7px;background:#2a1710;border:1px solid #2a1710;bottom:3px}#trF .s2 .hp{bottom:calc(var(--n2) + 3px)}#trF .hp b{display:block;height:100%;background:#7fb23c}#trF .hp.halb b{background:#f2c14e}#trF .hp.arg b{background:#e0402c}"+
 "#trF .satz{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:30px;line-height:32px;min-height:32px;padding:0 2px}#trF .satz>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#trF .satz .toten{margin:0;flex:none;gap:4px}#trF .satz .gold{font-size:30px;line-height:32px}#trF .satz .gold img{width:24px;height:24px}"+
 "#trF .zwei{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#trF .neben{height:56px;display:flex;align-items:center;justify-content:center;gap:6px;background:#e2cc9a!important;border:3px solid #a5804f;color:#2a1710!important;font-size:28px!important;white-space:nowrap;overflow:hidden}#trF .neben img{width:18px;height:18px}#trF .neben[aria-disabled=true]{background:#8d7c60!important;border-color:#6d5a3e;color:#4a3a28!important;cursor:default}#trF .neben.frag{background:#c22a18!important;border-color:#f2c14e;color:#fff3d2!important}#trF .breit{grid-column:1/3}"+
 // Siegerbild
 "#trF .sieg{flex:none;height:344px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#e2cc9a;border-top:4px solid #f2c14e;border-bottom:4px solid #a5804f;color:#2a1710;text-align:center}#trF .sieg .kopf{width:236px;border:6px solid #f2c14e;outline:4px solid #2a1710}#trF .sieg .kopf span{font-size:32px;line-height:38px;height:38px}#trF .sieg b{font-weight:normal;font-size:46px;line-height:46px;color:#6a0c06}"+
 // Stay on the Sand
 "#trF .leiter{--g:132px;--n2:26px;--fuss:32px;--st:15px;justify-content:space-between;padding:12px 9px 0}#trF .duo{display:flex;justify-content:center;align-items:center;gap:16px}#trF .duo>img{width:52px;height:52px}#trF .duo .platz{width:var(--g)}#trF .duo .platz canvas{height:auto;aspect-ratio:124/104}#trF .duo .platz span{font-size:24px}#trF .duo .platz>svg{height:calc(100% - var(--n2))}#trF .duo .platz>img{width:55px;top:24%}#trF .duo .hp{bottom:calc(var(--n2) + 3px)}"+
 "#trF .treppe{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);align-items:end}#trF .treppe .platz{margin:0 3px;border-width:3px}#trF .treppe .platz canvas{height:auto;aspect-ratio:124/104}#trF .treppe .platz>svg{height:100%}#trF .treppe .platz>img{width:33px;top:18%}#trF .treppe .dran{border-color:#f2c14e;outline:2px solid #2a1710}"+
 "#trF .tritt{display:flex;align-items:flex-start;justify-content:center;gap:3px;padding-top:5px;background:#a5804f;border-top:4px solid #6d4a30;border-right:3px solid #7d6446;color:#2a1710;font-size:21px;line-height:20px;white-space:nowrap}#trF .tritt img{width:15px;height:15px;margin-top:2px}#trF .tritt.hat{background:#f2c14e}#trF .haupt small img{width:18px;height:18px;vertical-align:-3px;margin:0 1px 0 5px}#trF .haupt small i{font-style:normal;margin:0 9px}"+
 "@media (max-width:374px){#trF .leute span{font-size:19px!important}#trF .platz span{font-size:18px}#trF .neben{font-size:25px!important}}"+
 "@media (max-height:740px){#trF .baum{--b1:84px;--h1:66px;--b2:78px;--h2:50px;--n2:20px;--q3:36px;--l:8px;height:258px}#trF .leiter{--g:100px;--n2:22px;--fuss:31px;--st:8px;padding:8px 9px 0}#trF .duo .platz span{font-size:20px}#trF .duo>img{width:39px;height:39px}#trF .sieg{height:258px}#trF .sieg .kopf{width:166px}#trF .sieg b{font-size:36px;line-height:36px}#trF .preis{font-size:36px;line-height:36px;padding:4px 12px;bottom:8px}#trF .preis img{width:27px;height:27px}#trF .streif{height:64px}#trF .wort{font-size:28px;line-height:28px}#trF .gold{font-size:36px}#trF .unten{gap:8px;padding-top:8px;padding-bottom:max(8px,env(safe-area-inset-bottom))}#trF .leute{min-height:90px}#trF .leute canvas{height:58px}#trF .leute span{line-height:24px}#trF .arenen{min-height:98px}#trF .arenen canvas{height:64px}#trF .arenen span{line-height:26px}"+
  "#trF .haupt{height:64px;font-size:38px}#trF .haupt.lang{font-size:32px}#trF .haupt img{width:26px;height:26px}#trF .haupt small{font-size:19px;line-height:20px}#trF .satz{font-size:26px;line-height:28px;min-height:28px}#trF .neben{height:46px;font-size:25px!important}#trF .n1 .kopf{width:112px}#trF .fort{padding-top:12px;min-height:230px;gap:10px}}"+
 "@media (orientation:landscape) and (max-height:560px){#trF .blatt{max-width:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(0,1fr) auto;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}#trF .oben{grid-area:1/1}#trF .streif{grid-area:2/1}#trF .unten{grid-area:1/2/3/3;min-height:0;justify-content:center}#trF .fort{justify-content:center}#trF .baum,#trF .sieg{grid-area:1/2/3/3;height:auto;border:0;border-left:4px solid #f2c14e}#trF .baum~.unten,#trF .sieg~.unten{grid-area:2/1}#trF .baum~.unten .haupt{height:52px;font-size:32px}#trF .leiter{--g:clamp(100px,15vw,132px)}#trF .leiter~.unten .haupt{font-size:25px}#trF .leiter~.unten .haupt img{width:22px;height:22px}#trF .leiter~.unten .haupt small{font-size:17px;line-height:16px}#trF .leiter~.unten .haupt small img{width:15px;height:15px}}"+
 "@media (orientation:landscape) and (max-height:380px){#trF h2{font-size:22px;line-height:22px}#trF h2 small{font-size:17px;line-height:17px}#trF .n1 .kopf{width:92px}#trF .n2 .kopf,#trF .n2 .rot .kopf{width:78px}#trF .n1 .kreuz{width:39px;height:39px;margin-bottom:34px}#trF .leute{min-height:78px}#trF .leute canvas{height:46px}#trF .arenen{min-height:84px}#trF .arenen canvas{height:50px}#trF .haupt{height:54px;font-size:30px}}";
var KREUZ='<svg viewBox="0 0 38 38" preserveAspectRatio="none" aria-hidden="true"><path d="M5 5L33 33M33 5L5 33" stroke="#d0261a" stroke-width="5"/></svg>';

// ── Schild am Tor ──
function schild(){var A=root.AT3KAMPFSTART,k,s;if(!A||!T)return;k=O&&text(M,heute());s=k?t(k[0],k[1]):'';if(s===schildText)return;schildText=s;A.schild(s||null,function(){auf().catch(function(){})})}
function frei(){return O.bereit()&&!['awF','at3Kampffenster','fremdFrage','turnierFrage','angriffFrage','arenaFrage'].some(function(i){return D.getElementById(i)})&&!U()._ui.laeuft}
// Alle 3 s, solange etwas ansteht: neuer Tag → neuer Text; ein Kampf steht an → einmal von selbst öffnen, sobald nichts anderes offen ist
function blick(){clearTimeout(uhr);uhr=0;if(!M||!(M.plan||M.t)){schild();return}schild();var x=M.t;if(x&&x.st===1&&!S&&!gezeigt[x.q]&&frei()){gezeigt[x.q]=1;auf().catch(function(){delete gezeigt[x.q]})}uhr=root.setTimeout(blick,3000)}
function meld(m,o){O=o;if(/[?&]tr3=0(&|$)/.test(root.location.search))m=ohneSand(m,function(a,w){O.kern.befehl(a,w)});M=m&&!m.aus?m:null;return laden().then(function(){blick();if(S&&S.bereit)neu()})}

// ── Bilder: Arena einmal klein vorgezeichnet, Gesichter eines nach dem anderen (wie kampfwahl.js) ──
var BODEN={stein:['#8aab4a','#7b9b3d','#9cbd58'],lehm:['#c4a56c','#b7975f','#cfb27c'],holz:['#66863e','#5b7a36','#729249']};
function boden(c,stil){var g=c.getContext('2d'),F=BODEN[stil]||BODEN.stein,x=1234567,i;g.fillStyle=F[0];g.fillRect(0,0,c.width,c.height);for(i=0;i<16000;i++){x=Math.imul(x^x>>>15,0x2c1b3c6d)+i>>>0;g.fillStyle=F[1+(x>>>30&1)];g.fillRect((x%390)*2,((x>>>9)%372)*2,2+(x>>>28&2),2)}}
function arenaBild(a){if(!a||a.bild||!a.K)return;var X=S,K=a.K,c=a.bild=el('canvas');c.width=BW;c.height=BH;boden(c,K.stil);O.json('kartei/obj/arenapark-welt-'+K.klasse+'-'+K.stil+'.json').then(function(r){if(S!==X)return;
  var b=r.bild,q=root.AT3_64.zuCanvas(b,'A'),k=b.w<480?2:940/b.w,w=Math.round(b.w*k),h=Math.round(b.h*k),g=c.getContext('2d');g.imageSmoothingEnabled=b.w>=480;g.imageSmoothingQuality='high';g.drawImage(q,Math.round((BW-w)/2),Math.round(MITTE-h/2),w,h);a.fertig=true;arenaZeigen(a)}).catch(function(e){console.warn('TR2 picture:',e)})}
function arenaZeigen(a){if(!S||!a||!a.bild)return;if(S.a===a)S.E.arena.getContext('2d').drawImage(a.bild,0,0);[].forEach.call(S.F.querySelectorAll('.arenen [data-k="'+a.K.k+'"] canvas'),function(c){var g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a.bild,0,MITTE-320,BW,640,0,0,c.width,c.height)})}
function gesicht(m,alt){var c=el('canvas');c.width=GB;c.height=GH;c.dataset.g=m.key;c.setAttribute('role','img');c.setAttribute('aria-label',alt||m.name||'');male(c,m.key);will(m);return c}
function will(m){if(m.g&&!S.bild[m.key]&&S.malt!==m.key&&!S.will.some(function(w){return w.key===m.key}))S.will.push({key:m.key,g:m.g})}
function male(c,key){var b=S.bild[key],k=c.getContext('2d'),X=root.AT3GESICHT;if(b){k.drawImage(b,0,0);return}k.fillStyle='#1c1712';k.fillRect(0,0,GB,GH);if(X&&X.riss)k.drawImage(X.riss(),36,6,176,220)}
function holen(){var X=S;if(!X||X.malt||!X.will.length||!X.ka)return;var KA=X.ka,G=root.AT3GESICHT;if(!G||G.AUS||!KA.nahbild){X.will=[];return}clearTimeout(X.uhr);
 if(KA.dringend&&KA.dringend()){X.uhr=root.setTimeout(holen,120);return}      // Kämpfe und Heilung zuerst
 var w=X.will.shift(),t0=root.performance.now(),kn=G.knapp(w.g);X.malt=w.key;
 KA.nahbild({id:'tr2',g:kn,gs4:1,t:0,yaw:0,eng:1,ku:kn.ku,mood:'calm'},'',O.v).then(function(r){if(!r||!r.bild)return;if(S!==X){r.bild.close();return}var c=el('canvas');c.width=GB;c.height=GH;c.getContext('2d').drawImage(r.bild,36,0,GB,GH,0,0,GB,GH);r.bild.close();X.bild[w.key]=c;
   [].forEach.call(X.F.querySelectorAll('canvas[data-g]'),function(z){if(z.dataset.g===w.key)male(z,w.key)})},function(e){console.warn('TR2 face:',e)}).then(function(){X.malt='';if(S===X)X.uhr=root.setTimeout(holen,Math.max(16,root.performance.now()-t0))})}

// ── Daten ──
function karte(k,tag){var h=O.heim()||{x:0,y:0},G=O.glad();return O.frage({was:'karte',k:k,x:h.x,y:h.y,tag:tag,tot:G&&G.fa&&G.fa.tot||null,stufen:1}).then(function(K){if(!K)throw new Error('no arena');return K})}
function person(id){var X=S,p=(O.glad().per||{})[id]||{},st=(p.gv|0)+'.'+p.hp,a=X.dat[id];if(a&&a.st===st)return Promise.resolve(a);return O.kern.glaDaten({person:id}).then(function(d){var g=d&&d.g;if(!g)return a||null;return X.dat[id]={st:st,id:id,g:g,name:g.name,u:p.u||0,key:'m'+root.AT3GESICHT.stempel(g,null)}},function(){return a||null})}
function leuteLaden(){var X=S,G=O.glad(),C=root.AT3CHANCE,L=U().kader(G).map(function(k){return{id:k.id,name:k.name||'?',grund:KW().grundVon(k.grund),hp:k.hp,u:(G.per[k.id]||{}).u||0}});
 return Promise.all(L.map(function(m){return person(m.id)})).then(function(R){if(S!==X)return;L.forEach(function(m,i){m.g=R[i]&&R[i].g||null;m.key=R[i]?R[i].key:'m'+m.id;m.st=m.g&&!C.schaetze([{g:m.g,id:m.id,u:m.u}],3).unbekannt?C.staerke(m.g):null});X.leute=KW().ordne(L);
  X.sel=X.sel.filter(function(id){return X.leute.some(function(m){return m.id===id&&!m.grund&&m.g})});if(!X.sel.length){var e=X.leute.filter(function(m){return !m.grund&&m.g})[0];if(e)X.sel=[e.id]}})}
function gewaehlt(){return S.sel.map(function(id){return S.leute.filter(function(m){return m.id===id})[0]}).filter(Boolean)}
// Wer auf Platz i des Baums steht: {key, g, name}. Tote stehen nicht mehr in den Daten, ihr Gesicht bleibt aus der gemerkten Liste (nur diese Sitzung)
function wer(i,z){var F=z.F[i],q=z.q+'#'+i,m=gemerkt[q];if(F.e){var d=S.dat[F.ids[0]];if(d)m=gemerkt[q]={key:d.key,g:d.g,name:F.nm[0]};return m||{key:'leer',g:null,name:F.nm[0]}}
 if(!m&&F.nr.length)try{var K=fremder(F,F.nr[0],'',z.stufe);m=gemerkt[q]={key:'f'+F.k+'.'+F.s+'.'+F.nr[0],g:K.g,name:K.name}}catch(e){console.warn('TR2 man:',e)}return m||{key:'leer',g:null,name:'?'}}
function fremder(f,nr,ort,stufe){var K=root.AT3ARENASTUFE.anwenden(U().kaempfer(f.k,ort,5,f.s*4096+nr,O.glad().wseed>>>0),stufe);aussehen(K.g);return K}
function tot(F){return F.e?!F.ids.length:!F.nr.length}

// ── Seite ──
function klick(b,f){b.onclick=function(){if(S&&Date.now()>=S.sperre&&b.getAttribute('aria-disabled')!=='true')f()};return b}
function haupt(s,klein,f,bild){var b=el('button','haupt'+(s.length>12?' lang':''));if(bild)b.appendChild(zeichen('schwerter'));b.appendChild(wort(s));if(klein)b.appendChild(el('small','',klein));return klick(b,f)}
function sperren(b,ja){if(ja)b.setAttribute('aria-disabled','true');return b}
function bau(){var F=el('div'),E=S.E={},z=el('button','zur');F.id='trF';F.tabIndex=-1;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');F.setAttribute('aria-label',t('name.'+S.art));
 E.blatt=el('div','blatt');E.oben=el('div','oben');E.arena=el('canvas','arena');E.arena.width=BW;E.arena.height=BH;E.arena.setAttribute('aria-hidden','true');boden(E.arena,'stein');E.titel=el('h2','',t('laedt'));E.vorn=el('div');E.mitte=el('div');E.unten=el('div','unten');
 z.setAttribute('aria-label',t('zurueck'));z.innerHTML='<svg width="20" height="20" viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><path d="M5 1h2v2H5v1h4v2H5v1h2v2H5V8H4V7H3V6H2V4h1V3h1V2h1z" fill="#2a1710"/></svg>';klick(z,zurueck);
 dazu(F,dazu(E.blatt,dazu(E.oben,E.arena,dazu(el('div','leiste'),z,E.titel),E.vorn),E.mitte,E.unten));if(!D.getElementById('trCss')){var s=el('style');s.id='trCss';s.textContent=CSS;D.head.appendChild(s)}
 D.body.appendChild(F);S.F=F;D.addEventListener('keydown',taste,true);F.focus({preventScroll:true})}
function taste(e){if(!S||D.getElementById('at3Kampffenster'))return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zurueck()}else if(e.key==='Tab'){var B=[].slice.call(S.F.querySelectorAll('button')),i=B.indexOf(D.activeElement);if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}else if(e.shiftKey&&i<=0){e.preventDefault();B[B.length-1].focus()}}}
function zurueck(){if(S.kaempft)return;if(S.wahl||S.ab){S.wahl=S.ab=false;return stand()}zu()}
function tausche(n,e){S.E.blatt.replaceChild(e,S.E[n]);S.E[n]=e}
function vorn(e){S.E.oben.replaceChild(e,S.E.vorn);S.E.vorn=e}
function sage(k){clearTimeout(S.wortUhr);S.wort=k;stand();S.wortUhr=root.setTimeout(function(){if(S){S.wort='';stand()}},2200)}
function schaedel(n,voll){var k=el('div','toten'),i;k.setAttribute('role','img');if(n==null){for(i=0;i<5;i++)k.appendChild(el('b','','?'));k.setAttribute('aria-label',root.AT3CHANCE.WORT_UNBEKANNT);return k}for(i=1;i<=(voll?5:n);i++)k.appendChild(zeichen(i<=n?'schaedel':'schaedel-leer'));k.setAttribute('aria-label',t('gefahr',{n:n}));return k}
function goldTeil(n,cls,mehr){return dazu(el('div',cls||'gold'),zeichen('muenze','',t('gold')),wort(zahl(n)+(mehr||'')))}
function leiter(z){return z.art==='sand'}
function reich(z){return leiter(z)&&!!z.F[0].auf&&z.gold>0}
function seite(z,ende){return leiter(z)?sandSeite(z,ende):baumSeite(z,ende)}
function titel(klein){S.E.titel.textContent=t('name.'+S.art);if(klein)S.E.titel.appendChild(el('small','',klein))}
function preisSchild(n){var p=goldTeil(n,'preis');p.setAttribute('role','img');p.setAttribute('aria-label',t('preis',{n:zahl(n)}));return p}
function stand(){if(!S||!S.bereit)return;S.will=[];if(S.a){arenaBild(S.a);arenaZeigen(S.a)}var roll=S.E.unten.querySelector('.leute'),x=roll&&roll.scrollLeft,A=D.activeElement,wo=A&&S.F.contains(A)?[].indexOf.call(S.F.querySelectorAll('button'),A):-1;
 if(S.phase==='melden')meldeSeite();else if(S.phase==='weg')wegSeite();else if(S.phase==='baum')seite(S.z,false);else if(S.z.eigen||reich(S.z))siegSeite(S.z);else seite(S.z,true);
 if(x&&(roll=S.E.unten.querySelector('.leute')))roll.scrollLeft=x;if(wo>=0){var B=S.F.querySelectorAll('button');(B[Math.min(wo,B.length-1)]||S.F).focus({preventScroll:true})}holen()}
function unten(){var u=el('div','unten');tausche('unten',u);return u}

// Anmeldung
function plakette(m){return dazu(el('span','kopf'),gesicht(m),el('span','',kurz(m.name)))}
function chance(p){var L=gewaehlt(),C=root.AT3CHANCE,W=[],i;for(i=0;i<L.length;i++){var c=C.schaetze([{g:L[i].g,id:L[i].id,u:L[i].u}],p.stufe);if(c.unbekannt)return{wort:C.WORT_UNBEKANNT,skulls:null};W.push(c.sieg)}if(!W.length)return null;var r=C.reihe(ganz(W,leiter(p)?1:p.preis.length));return{wort:r[2],skulls:r[1]}}
function geht(p){var tk=root.AT3SPIEL&&root.AT3SPIEL.tick;return p.geht&&(typeof tk!=='number'||tk+p.weg<(p.tag+1)*TAG)}
function meldeSeite(){var X=S,a=X.a,p=a.p,G=O.glad(),L=gewaehlt(),n=L.length,c=chance(p),voll=(G.fa.zug||[]).length>=(G.fa.maxz||3),spaet=!geht(p),tage=Math.max(0,p.tag-heute()),d=el('div','duell n'+Math.max(1,n)),b=el('div','seite'),r=el('div','seite rot'),s=el('div','streif'),u=unten();
 titel(a.K.name);L.forEach(function(m){b.appendChild(plakette(m))});if(!n)b.appendChild(dazu(el('span','kopf'),el('i','','?'),el('span','','?')));r.appendChild(dazu(el('span','kopf'),el('i','','?'),el('span','',ta('mehr',{n:p.plaetze-Math.max(1,n)}))));vorn(dazu(d,b,zeichen('schwerter','kreuz',t('gegen')),r));
 s.setAttribute('aria-live','polite');dazu(s,dazu(el('div'),el('div','wort',X.wort?t(X.wort):c?c.wort:t('keiner.wort')),schaedel(c?c.skulls:0,true)),leiter(p)?goldTeil(p.preis[0],'','+'):goldTeil(summe(p.preis)));tausche('mitte',s);
 var le=el('div','leute'+(X.leute.length>4?' viele':'')),ar=el('div','arenen');X.leute.forEach(function(m){var k=dazu(el('button'),gesicht(m),el('span','',m.grund?t(m.grund):kurz(m.name)));k.dataset.id=m.id;k.setAttribute('aria-label',m.name+(m.grund?', '+t(m.grund):''));k.setAttribute('aria-pressed',String(X.sel.indexOf(m.id)>=0));sperren(k,m.grund||!m.g);le.appendChild(klick(k,function(){mann(m)}))});
 X.A.forEach(function(A){var k=el('button'),cv=el('canvas');cv.width=234;cv.height=192;k.dataset.k=A.K.k;k.setAttribute('aria-label',A.K.name+', '+t('stufe',{n:A.p.stufe})+', '+zahl(summe(A.p.preis))+' '+t('gold'));k.setAttribute('aria-pressed',String(A===a));arenaBild(A);dazu(k,cv,dazu(el('span'),zeichen('muenze'),wort(zahl(summe(A.p.preis)))));ar.appendChild(klick(k,function(){X.a=A;X.frag=false;stand()}))});
 var h=voll?haupt(t('voll'),t('voll.satz'),los):spaet?haupt(t('spaet'),t('spaet.satz'),los):!n?haupt(t('keiner'),t(X.leute.length?'keiner.satz':'leer.satz'),los):X.frag?haupt(t('sicher'),t(n>1?'sicher.n':'sicher.1'),los):
  haupt(n>1?t('los.n',{n:n}):t('los.1',{name:kurz(L[0].name).toUpperCase()}),ta(tage<2?'wann.'+tage:'wann.n',{t:tage,n:p.preis.length}),los);
 sperren(h,voll||spaet||!n||X.wartet);h.classList.toggle('frag',!!X.frag);dazu(u,le,ar,h);X.A.forEach(arenaZeigen)}
function mann(m){var X=S,i=X.sel.indexOf(m.id);if(i<0&&X.a.p.eigene===1){X.sel=[m.id];X.frag=false;X.wort='';return stand()}if(i>=0){if(X.sel.length<2)return sage('einer');X.sel.splice(i,1)}else if(X.sel.length>=X.a.p.eigene)return sage('zwei');else X.sel.push(m.id);X.frag=false;X.wort='';stand()}
function los(){var X=S,a=X.a,c=chance(a.p),q='tr'+Date.now().toString(36);if(!X.sel.length||X.wartet)return;if(c&&c.skulls===5&&!X.frag){X.frag=true;X.sperre=Date.now()+300;return stand()}X.wartet=q;X.namen=gewaehlt().map(function(m){return m.name});
 O.kern.befehl('trMeld',befehl(a.K,a.p,a.hoch,X.sel,X.seed,q));stand()}
function wegText(L){return L.length>1?t('weg.n',{n:L.length}):t('weg.1',{name:kurz(L[0])})}
function wegSeite(){var X=S,u=unten(),n=Math.max(0,X.z.tag-heute());titel(X.a&&X.a.K.name);vorn(preisSchild(summe(X.z.preis)));tausche('mitte',el('div'));dazu(u,dazu(el('div','fort'),el('p','',wegText(X.namen)),el('p','',t(n<2?'da.'+n:'da.n',{n:n})),haupt(t('ludus'),'',zu)))}

// Turnierbaum: z = laufendes Turnier (M.t) oder das Ergebnis (M.letzt)
function platz(i,stufe,z,oberste){var e=el('div','platz');if(i==null||i<0){e.appendChild(wort(i==null?'?':''));e.setAttribute('role','img');e.setAttribute('aria-label',t(i==null?'offen':'raus'));return e}
 var F=z.F[i],m=wer(i,z),raus=F.raus===stufe+1,to=raus&&tot(F);e.className='platz '+(F.e?'e':'f')+(raus?' raus':'')+(z.sieger===i&&oberste?' gold':'');e.dataset.i=i;e.appendChild(gesicht(m,m.name+(to?', '+t('tot'):raus?', '+t('raus'):'')));
 if(to)e.appendChild(zeichen('schaedel'));else if(raus)e.insertAdjacentHTML('beforeend',KREUZ);return e}
function baumBild(z){var B=plaetze(z.F,z.baum),w=el('div','baum'),l,hoch={};B.forEach(function(R,l){if(R.length>1)R.forEach(function(i){if(i!=null&&i>=0)hoch[i]=l})});
 for(l=B.length-2;l>=0;l--){var R=B[l],st=Math.min(3,B.length-1-l),li=el('div','linie'),re=el('div','reihe s'+st),j;for(j=0;j<R.length/2;j++)li.appendChild(el('i'));
  R.forEach(function(i){var e=platz(i,l,z,l===B.length-2);if(i!=null&&i>=0){if(st===2)e.appendChild(el('span','',kurz(wer(i,z).name)));var F=z.F[i],p=F.e&&!F.raus&&hoch[i]===l&&(z.leute||[]).filter(function(x){return x.pid===F.ids[0]})[0];
    if(p)e.appendChild(balken(p.hp))}re.appendChild(e)});dazu(w,li,re)}return w}
function balken(hp){var h=el('div','hp'+(hp<35?' arg':hp<70?' halb':'')),b=el('b');b.style.width=Math.max(4,hp)+'%';return dazu(h,b)}
// Stay on the Sand: oben das nächste Duell, unten die Treppe der fünf
function sandBild(z,ende){var w=el('div','baum leiter'),duo=el('div','duo'),tr=el('div','treppe'),g=gegner(z),p=(z.leute||[])[0],gross=function(i){var e=platz(i,Math.max(0,z.F[i].raus-1),z,false);e.appendChild(el('span','',kurz(wer(i,z).name)));return e},ich=gross(0);
 if(!ende&&p)ich.appendChild(balken(p.hp));dazu(duo,ich,zeichen('schwerter','',t('gegen')),gross(g));
 for(var i=1;i<z.F.length;i++){var F=z.F[i],e=platz(i,Math.max(0,F.raus-1),z,false),f=dazu(el('div','tritt'+(F.raus&&F.raus<=z.schon?' hat':'')),zeichen('muenze'),wort(zahl(z.preis[i-1]||0)));if(!ende&&i===g)e.classList.add('dran');f.style.height='calc(var(--fuss) + '+(i-1)+'*var(--st))';tr.appendChild(dazu(el('div'),e,f))}return dazu(w,duo,tr)}
function sandSeite(z,ende){var X=S,u,sz=el('div','satz'),zw=el('div','zwei'),b=wer(gegner(z),z),a=wer(0,z);z.schon=ende?z.siege:z.runde;titel();vorn(preisSchild(summe(z.preis)));tausche('mitte',sandBild(z,ende));u=unten();sz.setAttribute('aria-live','polite');
 if(ende){var kalt=!!z.F[0].auf,k=z.sieger>0;dazu(u,dazu(sz,el('span','',kalt?ta('kalt',{name:kurz(a.name)}):k?ta('ende',{name:kurz(b.name)}):t('ende.keiner')),z.gold?goldTeil(z.gold):null),el('div','satz',kalt?ta('kalt.satz'):z.tote.length?t('ende.tot',{name:z.tote.map(kurz).join(' and ')}):ta(z.siege?'halb':'ende.heim')),haupt(t('ludus'),'',zu));return}
 var da=X.dat[z.F[0].ids[0]],c=da?root.AT3CHANCE.schaetze([{g:da.g,id:da.id,u:da.u}],z.stufe):null,fin=z.runde===z.preis.length-1,krank=!z.kann,nehmen=function(){schick('trAuf',{alle:1})};
 dazu(sz,el('span','',X.wort?t(X.wort):krank?t('verletzt',{name:kurz(a.name)}):t('naechster',{name:kurz(b.name)})),c&&!krank?schaedel(c.unbekannt?null:c.skulls,false):null);u.appendChild(sz);
 if(X.wahl&&!X.kaempft){dazu(u,haupt(t('ansehen'),'',function(){kampf('kampf')},true),dazu(zw,klick(el('button','neben breit',t('ergebnis')),function(){kampf('ergebnis')})));return}
 var tk=el('button','neben breit'+(X.ab?' frag':'')),h;if(z.gold)dazu(tk,wort(ta('nimm')),zeichen('muenze','',t('gold')),wort(zahl(z.gold)));else tk.textContent=t(X.ab?'auf.sicher':'auf');
 // Gold nehmen ist die halbe Frage, kein Aufgeben: ohne Nachfrage. Ohne Gold wie im Baum einmal nachfragen
 klick(tk,function(){if(!z.gold&&!X.ab){X.ab=true;X.sperre=Date.now()+300;return stand()}nehmen()});
 if(X.kaempft){dazu(u,sperren(haupt(t('kaempfen'),'',zu,true),true),dazu(zw,sperren(tk,true)));return}
 // Kann er nicht mehr stehen, ist das Gold der einzige Weg
 if(krank){h=haupt(z.gold?ta('nimm.gross'):t('auf.gross'),'',nehmen);if(z.gold)h.appendChild(dazu(el('small'),zeichen('muenze','',t('gold')),wort(zahl(z.gold))));u.appendChild(h);return}
 h=haupt(z.runde?ta('weiter'):t('kampf'),'',function(){var m=modus[z.q];if(m&&!fin)kampf(m);else{X.wahl=true;X.sperre=Date.now()+300;stand()}},true);var ein=el('small');dazu(ein,dazu(el('i'),wort(ta('gewinn')),zeichen('muenze','',t('gold')),wort('+'+zahl(z.preis[z.runde]))));
 if(z.gold)dazu(ein,dazu(el('i'),wort(ta('verlust')),zeichen('muenze','',t('gold')),wort('−'+zahl(z.gold-z.halb))));dazu(u,dazu(h,ein),dazu(zw,tk))}
function baumSeite(z,ende){var X=S,u,sz=el('div','satz'),zw=el('div','zwei');titel();vorn(preisSchild(summe(z.preis)));tausche('mitte',baumBild(z));u=unten();sz.setAttribute('aria-live','polite');
 if(ende){var g=z.sieger>=0?wer(z.sieger,z).name:'';dazu(u,dazu(sz,el('span','',g?t('ende',{name:kurz(g)}):t('ende.keiner')),z.gold?goldTeil(z.gold):null),el('div','satz',z.tote.length?t(z.tote.length>1?'ende.tote':'ende.tot',{name:z.tote.map(kurz).join(' and ')}):t('ende.heim')),haupt(t('ludus'),'',zu));return}
 var A=z.F[z.a],B=z.F[z.b],a=wer(z.a,z),b=wer(z.b,z),fin=z.runde===z.preis.length-1,da=X.dat[A.ids[0]],c=!B.e&&da?root.AT3CHANCE.schaetze([{g:da.g,id:da.id,u:da.u}],z.stufe):null,le=function(F){return z.leute.filter(function(p){return p.pid===F.ids[0]})[0]||{pid:0,hp:100,ruht:0}},
  La=le(A),Lb=B.e?le(B):null,krank=La.ruht?a:Lb&&Lb.ruht?b:null,kpid=La.ruht?La.pid:Lb&&Lb.ruht?Lb.pid:0,schwach=kpid||(Lb&&Lb.hp<La.hp?Lb.pid:La.pid),andere=z.F.some(function(F,i){return F.e&&!F.raus&&!F.auf&&F.ids[0]!==kpid});
 dazu(sz,el('span','',X.wort?t(X.wort):krank?t('verletzt',{name:kurz(krank.name)}):B.e?t(fin?'eigene.finale':'eigene',{a:kurz(a.name),b:kurz(b.name)}):t(fin?'finale':'naechster',{name:kurz(b.name)})),c?schaedel(c.unbekannt?null:c.skulls,false):null);u.appendChild(sz);
 if(X.kaempft){dazu(u,sperren(haupt(t('kaempfen'),'',zu,true),true));dazu(zw,sperren(el('button','neben',t(z.pflege?'flicken':'geflickt')),true),sperren(el('button','neben',t('auf')),true));return void u.appendChild(zw)}
 if(X.wahl){dazu(u,haupt(t('ansehen'),'',function(){kampf('kampf')},true),dazu(zw,klick(el('button','neben breit',t('ergebnis')),function(){kampf('ergebnis')})));return}
 // Der rote Knopf ist immer der nächste Schritt: kämpfen, sonst pflegen, sonst aufgeben
 if(!krank)u.appendChild(haupt(t(fin?'endkampf':'kampf'),'',function(){var m=modus[z.q];if(m&&!fin)kampf(m);else{X.wahl=true;X.sperre=Date.now()+300;stand()}},true));
 else if(z.pflege)u.appendChild(haupt(t('flicken.gross'),'',function(){pflegen(kpid)}));
 else u.appendChild(haupt(andere?t('auf.einer',{name:kurz(krank.name).toUpperCase()}):t('auf.gross'),'',function(){schick('trAuf',andere?{alle:0,pid:kpid}:{alle:1})}));
 var pf=klick(el('button','neben',t(z.pflege?'flicken':'geflickt')),function(){pflegen(schwach)}),ab=el('button','neben'+(X.ab?' frag':''));sperren(pf,!z.pflege);if(X.ab)ab.textContent=t('auf.sicher');else if(z.gold)dazu(ab,wort(t('nimm')),zeichen('muenze','',t('gold')),wort(zahl(z.gold)));else ab.textContent=t('auf');
 klick(ab,function(){if(!X.ab){X.ab=true;X.sperre=Date.now()+300;stand();return}schick('trAuf',{alle:1})});dazu(u,dazu(zw,pf,ab))}
function siegSeite(z){var rei=reich(z),m=wer(rei?0:z.sieger,z),s=el('div','sieg'),u;titel();vorn(preisSchild(z.gold));dazu(s,el('b','',rei?ta('reich'):t('sieger')),plakette(m));tausche('mitte',s);u=unten();dazu(u,el('div','satz',z.tote.length?t('sieger.tot',{name:z.tote.map(kurz).join(' and ')}):ta(rei?'reich.satz':'sieger.satz')),haupt(t('ludus'),'',zu))}

// ── Handeln: Befehl schicken und warten, bis der Weltkern antwortet ──
function warten(ja){S.kaempft=ja;S.wahl=S.ab=false;clearTimeout(S.warteUhr);if(ja===2)S.warteUhr=root.setTimeout(function(){if(S&&S.kaempft===2){S.kaempft=0;sage('fehler')}},15000);stand()}
function schick(art,w){w.q=S.z.q;w.n=S.z.n;O.kern.befehl(art,w);warten(2)}
function pflegen(pid){var X=S,z=X.z;if(!pid||!z.pflege)return;warten(1);O.kern.turnierDaten().then(function(D2){var p=D2&&D2.leute.filter(function(x){return x.pid===pid})[0];if(!p||!p.g)throw new Error('nobody');
  return X.ka.heile({tag:heute(),tage:1,spital:0,gs:[p.g]},'',O.v).then(function(H){if(S!==X)return;var h=H[0];if(!h||!h.g||h.g.dead)throw new Error('no healing');O.kern.befehl('trPflege',{q:z.q,pid:pid,gv:p.gv,g:h.g,hp:h.hp,ruht:h.ruht});warten(2)})}).catch(function(e){console.warn('TR2 patch:',e);if(S===X){warten(0);sage('fehler')}})}
// Schule und Ort des Gegners für die Kampfansage; antwortet der Bildkern nicht, geht es ohne weiter
function schule(D2,f){return Promise.race([O.frage({was:'kader',k:D2.k,hk:f.k,s:f.s,tag:heute(),tot:null}).then(function(d){return d&&d.schule||null},function(){return null}),new Promise(function(ja){root.setTimeout(function(){ja(null)},4000)})])}
function kampf(m){var X=S,z=X.z,KA=X.ka,D2,A;modus[z.q]=m;warten(1);
 O.kern.turnierDaten().then(function(d){D2=d;if(!d||d.q!==z.q||d.n!==z.n||!d.kann)throw new Error('no fight');return Promise.all([d.eigen?null:schule(d,d.gegner[0]),O.frage({was:'platz',k:d.k}).catch(function(){return null})])}).then(function(r){if(S!==X)throw new Error('closed');
  var sch=r[0],ort=sch&&sch.ort||D2.ort||'Elsewhere',ws=O.glad().wseed>>>0,reihe=function(k){return{kaempfer:k,reihe:'front'}},rot=D2.eigen?U().trupp(D2.gegen):D2.gegner.map(function(f){return fremder(f,f.nr,ort,D2.stufe)});
  A=KA.auftrag(D2.q+'#'+D2.n,D2.seed,{blau:U().trupp(D2.kader).map(reihe),rot:rot.map(reihe)},t('name.'+D2.art)+': '+kurz(D2.kader[0].g.name)+' '+t('gegen')+' '+kurz(rot[0].name));
  A.platz=U().platzVon({gr:D2.gr,s:0,stufe:D2.stufe,dop:1,k:D2.k},ws,r[1]&&r[1].stil);return m==='kampf'?KA.fenster(A,{basis:'',v:O.v,pause:O.pause,weiter:O.weiter}):KA.rechne(A,'',O.v)}).then(function(erg){
  // Ausgekämpft ist ausgekämpft: Das Ergebnis zählt auch, wenn die Seite inzwischen zu ist
  var B=root.AT3ARENATURNIER.ergebnis(D2,erg);O.kern.befehl('trErgebnis',B);if(!D2.eigen&&B.sieger===0&&O.ruhm)O.ruhm(SIEG_RUHM);if(S===X)warten(2)}).catch(function(e){var x=e&&e.message||'';if(x!=='closed'&&x!=='abgebrochen')console.warn('TR2 fight:',e);if(S===X){warten(0);if(x!=='closed'&&x!=='abgebrochen')sage('fehler')}})}

// ── Öffnen, Nachziehen, Schließen ──
function uhrHalt(an){if(S.halt===an)return;S.halt=an;if(an)O.pause();else O.weiter()}
function auf(){if(!O||!D)return Promise.resolve(false);zu();if(!M||!(M.t||M.plan))return Promise.resolve(false);var X;return laden().then(function(){if(S||!M||!(M.t||M.plan))return false;
  X=S={A:[],a:null,leute:[],sel:[],dat:{},bild:{},will:[],malt:'',phase:'',art:(M.t||M.plan).art,z:null,seed:Math.floor(Math.random()*4294967296)>>>0,sperre:Date.now()+350,wort:'',frag:false,wahl:false,ab:false,kaempft:0,halt:false,bereit:false,namen:[],vorher:D.activeElement,E:{}};bau();
  return Promise.all([O.anschluss().then(function(){if(S===X)X.ka=root.AT3Kampf}),neu(true)]).then(function(){if(S!==X)return false;X.bereit=true;stand();return true})}).catch(function(e){console.warn('Tournament:',e);if(X&&S===X)zu();O.info(T?t('fehler'):'');throw e})}
// Stand der Meldung M auf die Seite bringen (erst = beim Öffnen, dann zeichnet auf())
function neu(erst){var X=S,m=M&&M.meld,x=M&&M.t,l=M&&M.letzt,p=Promise.resolve();
 if(X.wartet&&m&&m.q===X.wartet){if(m.ok){X.wartet=null;O.info(wegText(X.namen))}else{X.wartet=null;X.frag=false;return leuteLaden().then(function(){if(S===X)sage(T['nein.'+m.grund]?'nein.'+m.grund:'nein')})}}
 if(x&&x.st===1){var alt=X.z&&X.z.n;X.z=x;X.q=x.q;X.phase='baum';X.art=x.art;gezeigt[x.q]=1;uhrHalt(true);if(alt!==x.n){X.ab=X.wahl=false;if(alt)X.sperre=Date.now()+350}
  p=Promise.all(x.leute.map(function(e){return person(e.pid)}).concat(X.a&&X.a.K.k===x.k?[]:karte(x.k,x.tag).then(function(K){if(S===X)X.a={K:K}})))}
 else if(x){X.z=x;X.q=x.q;X.phase='weg';X.art=x.art;var G=O.glad(),zug=(G.fa.zug||[]).filter(function(y){return y.q===x.q})[0];if(zug)X.namen=zug.ids.map(function(id){return(G.per[id]||{}).name||'?'});if(!X.namen.length)X.namen=['?'];if(!X.a||X.a.K.k!==x.k)p=karte(x.k,x.tag).then(function(K){if(S===X)X.a={K:K}})}
 else if(X.q&&l&&l.q===X.q){if(X.phase!=='ende'){var pr=X.z&&X.z.preis||[];X.z=Object.assign({},l,{preis:pr});X.phase='ende';ansage(X.z)}}
 else if(M&&M.plan&&!X.wartet){var L=[{p:M.plan}].concat(M.plan.hoch?[{p:M.plan.hoch,hoch:1}]:[]),sig=L.map(function(a){return a.p.k+'.'+a.p.tag+'.'+a.p.stufe}).join();X.phase='melden';X.art=M.plan.art;
  p=Promise.all([leuteLaden(),sig===X.sig?null:Promise.all(L.map(function(a){return karte(a.p.k,a.p.tag).then(function(K){a.K=K;return a},function(e){if(a.hoch)return null;throw e})})).then(function(R){if(S!==X)return;var w=X.a&&X.a.hoch;X.A=R.filter(Boolean);X.a=X.A[w&&X.A[1]?1:0];X.sig=sig})])}
 else if(!X.wartet){if(!erst)zu();return p}
 return p.then(function(){if(S!==X||erst)return;clearTimeout(X.warteUhr);if(X.kaempft===2)X.kaempft=0;stand()}).catch(function(e){if(erst)throw e;console.warn('TR2:',e)})}
function ansage(z){var s=reich(z)?ta('reich')+'! '+kurz(z.F[0].nm[0])+'.':leiter(z)&&!z.eigen?(z.F[0].auf?ta('kalt',{name:kurz(z.F[0].nm[0])}):z.sieger>0?ta('ende',{name:kurz(wer(z.sieger,z).name)}):t('ende.keiner'))+'.':z.eigen?t('sieger')+'! '+kurz(z.F[z.sieger].nm[0])+'.':z.sieger>=0?t('ende',{name:kurz(wer(z.sieger,z).name)})+'.':t('ende.keiner')+'.';O.info(s);if(O.sprich)O.sprich(s)}
function zu(){var X=S;if(!X||X.kaempft)return;uhrHalt(false);S=null;clearTimeout(X.uhr);clearTimeout(X.wortUhr);clearTimeout(X.warteUhr);D.removeEventListener('keydown',taste,true);if(X.F){[].forEach.call(X.F.querySelectorAll('canvas'),function(c){c.width=c.height=0});X.F.remove()}
 X.A.concat(X.a||[]).forEach(function(a){if(a.bild)a.bild.width=a.bild.height=0});for(var k in X.bild)X.bild[k].width=X.bild[k].height=0;if(X.ka&&X.ka.nahbild)X.ka.nahbild({id:'tr2',weg:1},'',O.v).catch(function(){});if(X.vorher&&X.vorher.focus)try{X.vorher.focus({preventScroll:true})}catch(e){}blick()}

P.meld=meld;P.auf=auf;P.zu=zu;P.zustand=function(){return S};P._modus=modus;P.meldung=function(){return M};root.AT3ARENATURNIERUI=P;
})(typeof self!=='undefined'?self:this);
