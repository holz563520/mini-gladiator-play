'use strict';
// WAS DIE DATEI TUT: Kampf-Editor-Anschluss für ST8b (stier-kampf.html, Reiter Nahaufnahmen): „Tier gegen Stier“ und „Vorstellung“ (dist/stier-tier-nah.js).
// Hängt sich vor K.shot (die Arten 'bullBeast' und 'bullIntro' entscheidet diese Datei, alle anderen gehen unverändert weiter).
// Im Kampf (nie in gerechneten Serien): je Art und Stier einmal (Hund abgeschüttelt, Hund hochgeworfen, Bär packt zu, Horn in den Bären), tödliche immer; keine neue
// Nahaufnahme, solange eine läuft (außer tödlich). Vorstellung nur im Reiter Kampf, einmal je Kampf, nicht wenn ein Knopf gerade einen Angriff erzwingt.
// Galerie: jede Szene als reine Nahaufnahme oder „Im Kampf“ (wechselt in den Reiter Kampf, denn nur dort stehen echte Hunde und Bären; Gegner der Seite B wird passend gesetzt,
// der Angriff erzwungen, Ausgang sicher).
(()=>{
const M=window.MG,C=window.STIER,K=C?.K,TS=window.TIER_SHOTS,$=id=>document.getElementById(id);if(!M||!K||!TS||!$('tierNahGalerie'))return;
const S=M.s,ED=window.STIER_KAMPF_ED,nf=(v,d=1)=>(+v).toLocaleString('de-DE',{maximumFractionDigits:d});
const HOW_DE={shake:'Hund abgeschüttelt',toss:'Hund hochgeworfen',bgrip:'Bär packt den Kopf',bgore:'Horn in den Bären'};
K.OPT.shotTier=TS.bullBeastOff?0:1;K.OPT.shotIntro=TS.bullIntroOff?0:1;$('nahTier').checked=!!K.OPT.shotTier;$('nahIntro').checked=!!K.OPT.shotIntro;
$('nahTier').addEventListener('change',()=>{K.OPT.shotTier=$('nahTier').checked?1:0;});$('nahIntro').addEventListener('change',()=>{K.OPT.shotIntro=$('nahIntro').checked?1:0;});
const info=t=>{$('tierNahInfo').textContent=t;const n=$('nahInfo');if(n)n.textContent=t;};
const seen=new Set();let seenB=null,force=false;
const zeit=()=>' (Kampfzeit '+nf((S.battle?.time||0)-(S.battle?.startTime||0))+' s)';
const base=K.shot;
K.shot=function(kind,b,V,o={}){if(kind!=='bullBeast'&&kind!=='bullIntro')return base?.apply(this,arguments);
 if(!TS.ready()||!K.OPT.shot||!S.battle||!b?.stier)return false;
 if(seenB!==S.battle){seenB=S.battle;seen.clear();}
 if(kind==='bullIntro'){if(!K.OPT.shotIntro||TS.bullIntroOff||K.OPT.ueben||K.force||K.forceOut||TS.active)return false;
  TS.play({kind:'bullIntro',bull:b});info('Im Kampf: Vorstellung von '+b.g.name+zeit());return true;}
 if(!K.OPT.shotTier&&!force||TS.bullBeastOff||!V?.g)return false;
 const key=(b.id??b.g.name)+'|'+o.how+(o.how==='shake'?'|'+o.spot:'');
 if(!force&&!o.kill&&(TS.active||seen.has(key)))return false;force=false;seen.add(key);
 TS.play({kind:'bullBeast',bull:b,attacker:V,...o});
 info('Im Kampf: '+HOW_DE[o.how]+(o.how==='shake'?' ('+(o.spot==='ohr'?'Ohr':'Nase')+')':o.how==='toss'?(o.over?', über den Rücken':', zur Seite'):o.how==='bgore'?', '+(o.part||'')+(o.grip?' im Griff':''):'')+(o.kill?', tödlich':'')+zeit());return true;};
const bull=()=>S.battle?.actors.find(a=>a.stier&&a.team===0&&!a.g.dead);
function gegner(g){if($('gegnerB').value!==g){$('gegnerB').value=g;$('gegnerB').dispatchEvent(new Event('input'));$('gegnerB').dispatchEvent(new Event('change'));}}
const play=o=>TS.play({preview:true,...o});
// Gegner für die reine Nahaufnahme: echtes Tier aus dem Kampf, sonst ein gewürfeltes der gewählten Rasse
function foe(kind){const L=S.battle?.actors||[];const a=L.find(x=>(kind==='dog'?x.dog:x.bear)&&!x.g.dead);if(a)return a;
 if(kind==='dog'){const id=$('rasseB')?.value||'mastiff';const D=window.DOG.create(id);return {dog:D,P:window.DOG.params(D),g:{name:D.name||'Brutus'}};}
 const id=$('rasseBaer')?.value;const D=window.BAER.create(id||undefined);return {bear:D,g:{name:D.name||'Ursus'}};}
$('tierNahGalerie').onclick=ev=>{const k=ev.target.closest('[data-tn]')?.dataset.tn;if(!k)return;const kampf=$('nahKampf')?.checked;
 const dog=['shake','shakeEar','toss','tossSide','tossKill'].includes(k),bear=['bgrip','bgore','bgoreKill','bgoreStand'].includes(k);
 if(k==='intro'){ED.build();const B=bull();if(!B)return;
  if(kampf){S.battle._intro=0;K.OPT.shot=1;$('nahauf')&&($('nahauf').checked=true);S.battle.paused=false;info('Im Kampf: der Stier betritt die Arena …');return;}
  play({kind:'bullIntro',bull:B});info('Nur Nahaufnahme: Vorstellung');return;}
 if(k==='alle'){ED.build();const B=bull();if(!B)return;const d=foe('dog'),w=foe('bear');
  for(const o of [{how:'shake',spot:'nase',attacker:d},{how:'shake',spot:'ohr',attacker:d},{how:'toss',over:true,attacker:d},{how:'toss',over:false,attacker:d},{how:'bgrip',attacker:w},{how:'bgore',grip:true,part:'bauch',attacker:w},{how:'bgore',grip:false,pose:'stand',part:'brust',kill:true,attacker:w}])
   play({kind:'bullBeast',bull:B,...o});play({kind:'bullIntro',bull:B});info('Alle Tier-Nahaufnahmen nacheinander ('+(TS.q.length+1)+')');return;}
 if(kampf){gegner(dog?'hund':'baer');K.force='hold';ED.setTab('kampf');K.force=null;ED.build();S.battle._intro=1;K.OPT.shot=1;$('nahauf')&&($('nahauf').checked=true);K.tierSure=true;force=true;
  K.force=dog?(k.startsWith('shake')?'tshake':'ttoss'):(k==='bgrip'?'bgrip':'btoss');const B=bull();if(B){B.cool=0;B.mode='approach';B.clock=0;}
  if(k==='shakeEar')K.forceSpot='ohr';
  if(k==='bgoreKill'){const W=S.battle.actors.find(a=>a.bear&&!a.g.dead);if(W){W.tissue&&Object.keys(W.tissue).forEach(p=>W.tissue[p]=Math.min(W.tissue[p],.4));}}
  if(k==='tossKill'){const W=S.battle.actors.find(a=>a.dog&&!a.g.dead);if(W?.tissue)Object.keys(W.tissue).forEach(p=>W.tissue[p]=Math.min(W.tissue[p],.3));}
  S.battle.paused=false;info('Im Kampf: '+(HOW_DE[k.replace(/Ear|Side|Kill|Stand/,'')]||k)+' wird erzwungen …');return;}
 ED.build();const B=bull();if(!B)return;const att=foe(dog?'dog':'bear');
 const O={shake:{how:'shake',spot:'nase'},shakeEar:{how:'shake',spot:'ohr'},toss:{how:'toss',over:true},tossSide:{how:'toss',over:false},tossKill:{how:'toss',over:true,kill:true},
  bgrip:{how:'bgrip'},bgore:{how:'bgore',grip:true,part:'bauch'},bgoreStand:{how:'bgore',grip:false,pose:'stand',part:'brust'},bgoreKill:{how:'bgore',grip:true,part:'bauch',kill:true}}[k];
 play({kind:'bullBeast',bull:B,attacker:att,...O});info('Nur Nahaufnahme: '+HOW_DE[O.how]+(O.kill?', tödlich':''));};
})();
