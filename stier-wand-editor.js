'use strict';
// WAS DIE DATEI TUT: Kampf-Editor-Anschluss für ST7d (stier-kampf.html, Reiter Nahaufnahmen): „Wand und Boden“ (an die Wand drücken, Horn bricht ab, Nachsetzen am Liegenden; dist/stier-shots-wand.js).
// Hängt sich vor K.shot (die Arten 'wallPin', 'hornSnap', 'groundGore' entscheidet diese Datei, alle anderen gehen unverändert weiter). Im Kampf (nie in gerechneten
// Serien, dort ist K.shot leer) je Mann und Art einmal je Kampf, keine neue, solange eine Nahaufnahme läuft; vom Knopf ausgelöst immer. Galerie: baut neu auf und erzwingt
// den Ausgang in der Arena (die Nahaufnahme ist immer gleichzeitig mit dem Kampf, Zeitlupe).
(()=>{
const M=window.MG,C=window.STIER,K=C?.K,TS=window.TIER_SHOTS,$=id=>document.getElementById(id);if(!M||!K||!TS||!$('wandGalerie')||!TS.WAND)return;
const S=M.s,ED=window.STIER_KAMPF_ED,nf=(v,d=1)=>(+v).toLocaleString('de-DE',{maximumFractionDigits:d});
K.OPT.shotWand=TS.wandOff?0:1;$('nahWand').checked=!!K.OPT.shotWand;$('nahWand').addEventListener('change',()=>{K.OPT.shotWand=$('nahWand').checked?1:0;});
const info=t=>{$('wandInfo').textContent=t;const n=$('nahInfo');if(n)n.textContent=t;};
const DE={wallPin:'an die Wand gedrückt',hornSnap:'Horn bricht',groundGore:'Nachsetzen am Liegenden'},HOW_DE={wall:'an der Wand',shield:'am Schild',spear:'am Speer'};
const seen=new Set();let seenB=null,force=false,stampSave=null;
const base=K.shot;
K.shot=function(kind,b,V,o={}){if(!['wallPin','hornSnap','groundGore'].includes(kind))return base?.apply(this,arguments);
 if(kind==='groundGore'&&stampSave!=null){K.OPT.stampf=stampSave;stampSave=null;}
 if(!TS.ready()||!K.OPT.shot||!S.battle||!b?.stier||TS.wandOff||!K.OPT.shotWand&&!force)return false;if(kind!=='hornSnap'&&!V?.g)return false;
 if(seenB!==S.battle){seenB=S.battle;seen.clear();}const key=kind+'|'+(V?.id??'-')+'|'+(o.how||'');
 if(!force&&(TS.active&&kind!=='hornSnap'||seen.has(key)))return false;// der Hornbruch darf hinter einer laufenden Nahaufnahme warten (Kampf steht, er beginnt im selben Bild)force=false;seen.add(key);
 TS.play({kind,bull:b,victim:V||null,...o});
 info('Im Kampf: '+DE[kind]+(kind==='hornSnap'?' '+(HOW_DE[o.how]||o.how)+' ('+(o.side==='l'?'linkes':'rechtes')+' Horn)':o.part?', Stelle '+o.part:'')+' (Kampfzeit '+nf((S.battle.time||0)-(S.battle.startTime||0))+' s), Zeitlupe');return true;};
function set(id,v,ev='input'){if($(id).value===v)return;$(id).value=v;$(id).dispatchEvent(new Event(ev));}
$('wandGalerie').onclick=ev=>{const k=ev.target.closest('[data-wand]')?.dataset.wand;if(!k)return;
 if(k==='hornShield'&&$('schildB').value==='none')set('schildB','roundshield','change');
 if(k==='hornSpear'&&!['spear','trident'].includes($('waffeB').value))set('waffeB','spear');
 ED.build();K.OPT.shot=1;if($('nahauf'))$('nahauf').checked=true;force=true;
 const aus=k==='pinRibs'?'pinLie':k==='gore'?'groundCover':k;
 if(k==='gore'){stampSave??=K.OPT.stampf;K.OPT.stampf=0;}// Zerstampfen nicht dazwischen (kommt zurück, sobald die Nahaufnahme beginnt)
 document.querySelector(`[data-aus="${aus}"]`)?.click();
 if(k==='pinRibs'){const V=S.battle.actors.find(a=>!a.stier&&!a.g.dead);const c=V?.g.body.chest;if(c)c.hp=Math.min(c.hp,.6);}// Brustkorb schon angeschlagen: der Druck an der Mauer bricht die Rippen
 S.battle.paused=false;info({pinLie:'Der Stier nimmt Anlauf auf den Mann an der Mauer …',pinRise:'Der Stier nimmt Anlauf auf den Mann an der Mauer …',pinRibs:'Brustkorb angeschlagen, der Stier nimmt Anlauf …',
  hornWall:'Der Mann weicht aus, der Stier läuft in die Mauer …',hornShield:'Der Mann stemmt den Schild …',hornSpear:'Der Mann stemmt den Speer ein …',gore:'Der Stier wirft den Mann um und setzt nach …'}[k]);};
window.STIER_WAND_ED={seen,force:()=>{force=true;}};
})();
