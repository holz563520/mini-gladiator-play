'use strict';
// WAS DIE DATEI TUT: Kampf-Editor-Anschluss für ST8a (stier-kampf.html, Reiter Nahaufnahmen): „Mensch verletzt Stier“ und „Tod des Stiers“ (dist/stier-wunde.js).
// Hängt sich vor K.shot aus stier-kampf-editor.js (die Arten 'bullHurt' und 'bullDeath' entscheidet diese Datei, alle anderen gehen unverändert weiter).
// Im Kampf (nie in gerechneten Serien, dort ist K.shot leer): nur schwere Treffer ab NAH_MIN Gewebepunkten, je Waffenart und Stelle einmal je Stier, tödliche immer,
// Nackenstich und Speer beim ersten Mal je Stier; keine neue Nahaufnahme, solange eine läuft (außer tödlich). Vom Knopf ausgelöst immer.
// Galerie: jede Waffenart an jeder Stelle, Nackenstich, Speer biegt sich und bricht, Tod mit gewähltem Töter, alle Waffen nacheinander.
(()=>{
const M=window.MG,C=window.STIER,K=C?.K,TS=window.TIER_SHOTS,$=id=>document.getElementById(id);if(!M||!K||!TS||!$('wundeGalerie'))return;
const S=M.s,ED=window.STIER_KAMPF_ED,val=id=>$(id)?.value,nf=(v,d=1)=>(+v).toLocaleString('de-DE',{maximumFractionDigits:d});
// Schwelle: gemessen im Kampf gegen den Spanischen Kampfstier (Gladiator Stufe 3: Treffer meist 0,6–3 Gewebepunkte, Speer eingestemmt 4–9); vorläufig
const NAH_MIN=2.2;$('wundeMin').textContent=nf(NAH_MIN);
const WAFFE_DE={sword:'Schwert',dagger:'Dolch',spear:'Speer',trident:'Dreizack',axe:'Axt',halberd:'Hellebarde',blunt:'Keule/Streitkolben',fist:'Faust',arrow:'Pfeil',bolt:'Bolzen',javelin:'Wurfspeer',throwaxe:'Wurfaxt'};
const WAFFE_ID={sword:'gladius',dagger:'dagger',spear:'spear',trident:'trident',axe:'axe',halberd:'halberd',blunt:'mace',fist:'fist',arrow:'bow',bolt:'crossbow',javelin:'javelin',throwaxe:'throwaxe'};
const TEIL_DE={kopf:'Kopf',hals:'Nacken/Hals',brust:'Brust/Schulter',bauch:'Flanke',vl:'Vorderlauf',hl:'Hinterlauf'};
const TOD_DE={man:'Gladiator',dog:'Hunde',none:'verblutet',bear:'Bär',cat:'Löwe',bull:'anderer Stier'};
for(const c of TS.BULL_HURT_CLASSES)$('wundeWaffe').insertAdjacentHTML('beforeend',`<option value="${c}">${WAFFE_DE[c]||c}</option>`);
for(const p of TS.BULL_HURT_PARTS)$('wundeTeil').insertAdjacentHTML('beforeend',`<option value="${p}"${p==='hals'?' selected':''}>${TEIL_DE[p]}</option>`);
K.OPT.shotWunde=TS.bullHurtOff?0:1;K.OPT.shotTod=TS.bullDeathOff?0:1;$('nahWunde').checked=!!K.OPT.shotWunde;$('nahTodS').checked=!!K.OPT.shotTod;
$('nahWunde').addEventListener('change',()=>{K.OPT.shotWunde=$('nahWunde').checked?1:0;});$('nahTodS').addEventListener('change',()=>{K.OPT.shotTod=$('nahTodS').checked?1:0;});
const info=t=>{$('wundeInfo').textContent=t;const n=$('nahInfo');if(n)n.textContent=t;};
const seen=new Set();let seenB=null,force=false;
const zeit=()=>' (Kampfzeit '+nf((S.battle?.time||0)-(S.battle?.startTime||0))+' s)';
const base=K.shot;
K.shot=function(kind,b,V,o={}){if(kind!=='bullHurt'&&kind!=='bullDeath')return base?.apply(this,arguments);
 if(!TS.ready()||!K.OPT.shot||!S.battle||!b?.stier)return false;
 if(seenB!==S.battle){seenB=S.battle;seen.clear();}
 if(kind==='bullDeath'){if(!K.OPT.shotTod&&!force||TS.bullDeathOff)return false;if(TS.bullKillShot(b))return false;force=false;
  TS.play({kind:'bullDeath',bull:b,attacker:V,...o});info('Im Kampf: Tod des Stiers, '+(o.cause||'')+(V?.g?' (durch '+V.g.name+')':'')+zeit());return true;}
 if(!K.OPT.shotWunde&&!force||TS.bullHurtOff||!V?.g)return false;
 const key=(b.id??b.g.name)+'|'+(o.how||o.cls+'|'+o.part);
 if(!force&&!o.kill&&(TS.active||!o.how&&(o.dmg||0)<NAH_MIN||seen.has(key)))return false;if(TS.active&&!o.kill&&!force)return false;force=false;seen.add(key);
 TS.play({kind:'bullHurt',victim:b,attacker:V,...o});
 info('Im Kampf: '+(o.how==='nape'?'Stich in den Nacken':o.how==='brace'?'Speer eingestemmt, '+(o.brk?'Schaft bricht':'Schaft biegt sich'):(WAFFE_DE[o.cls]||o.cls)+', '+(TEIL_DE[o.part]||o.part))+', '+nf(o.dmg||0)+' Gewebepunkte'+(o.kill?', tödlich':'')+zeit());return true;};
// Waffe der Seite B setzen und neu aufbauen (für Nackenstich und Speer im Kampf)
function waffe(id){if(val('waffeB')===id)return;$('waffeB').value=id;$('waffeB').dispatchEvent(new Event('input'));}
const bull=()=>S.battle?.actors.find(a=>a.stier&&a.team===0&&!a.g.dead),man=()=>S.battle?.actors.find(a=>!a.stier&&!a.dog&&!a.g.dead);
function item(cls){if(cls==='fist'||cls==='arrow'||cls==='bolt')return null;try{const it=M.makeItem('weapon',WAFFE_ID[cls],3,'metal');return M.weaponArt?.supports?.(it.def)?it:null;}catch{return null;}}
// echter Treffer im Kampf über den Trefferweg (M.rexReceive), bis er sitzt (der Stier weicht manchmal aus)
function treffer(part,nape){const B=bull(),V=man();if(!B||!V)return false;K.OPT.shot=1;$('nahauf')&&($('nahauf').checked=true);
 const ef=M.effective(V),w=ef.w||{},proj=!!w.ranged||['bow','crossbow'].includes(w.id);if(!TS.bullHurtClass(w.id||'fist',proj)){info('Das Netz zeigt keine Nahaufnahme.');return true;}
 for(let i=0;i<20&&!TS.active&&!B.g.dead;i++){force=true;K.forcePart=part;if(nape)K.forceNape=1;M.rexReceive(V,B,proj,{...ef,range:9999});}force=false;K.forcePart=null;K.forceNape=false;
 return TS.active;}
const play=o=>TS.play({preview:true,...o});
$('wundeGalerie').onclick=ev=>{const k=ev.target.closest('[data-wunde]')?.dataset.wunde;if(!k)return;const kampf=$('nahKampf')?.checked,tod=$('wundeTod').checked;
 if(k==='alle'){ED.build();const B=bull(),V=man();if(!B||!V)return;for(const c of TS.BULL_HURT_CLASSES)play({kind:'bullHurt',victim:B,attacker:V,part:val('wundeTeil'),cls:c,wItem:item(c),dmg:2.6,proj:['arrow','bolt','javelin','throwaxe'].includes(c)});
  info('Alle Waffen nacheinander an '+TEIL_DE[val('wundeTeil')]+' ('+TS.q.length+')');return;}
 if(k==='death'){const w=val('todWerS');ED.build();const B=bull(),V=man();if(!B)return;
  if(kampf&&w==='man'&&V){B.lastAttacker=V.id;B.blood=1;force=true;S.battle.paused=false;info('Im Kampf: der Stier verblutet im nächsten Schritt …');return;}
  const att=w==='none'?null:w==='man'?V:w==='dog'?{dog:{},g:{name:'Brutus'}}:w==='bear'?{bear:{},g:{name:'Ursus'}}:w==='cat'?{lion:true,g:{name:'Rex'}}:{stier:B.stier,g:{name:'The rival'}};
  play({kind:'bullDeath',bull:B,attacker:att,cause:w==='none'?'Bled out':w==='man'?'Heart found':'Torn open'});info('Nur Nahaufnahme: Tod des Stiers ('+TOD_DE[w]+')');return;}
 if(k==='brace'||k==='braceBreak'){const brk=k==='braceBreak';
  if(kampf){if(!['spear','trident'].includes(val('waffeB')))waffe('spear');ED.build();K.OPT.shot=1;force=true;document.querySelector(`[data-aus="${brk?'spearBreak':'spearHold'}"]`)?.click();S.battle.paused=false;info('Der Stier nimmt Anlauf, der Mann stemmt den Speer ein …');return;}
  ED.build();const B=bull(),V=man();if(!B||!V)return;play({kind:'bullHurt',victim:B,attacker:V,part:'hals',how:'brace',cls:val('waffeB')==='trident'?'trident':'spear',brk,dmg:6,kill:tod});info('Nur Nahaufnahme: Speer '+(brk?'bricht':'biegt sich'));return;}
 if(k==='nape'||k==='napeKill'){const kill=k==='napeKill';
  if(kampf){if(!['gladius','short','long','dagger','greatsword'].includes(val('waffeB')))waffe('gladius');ED.build();const B=bull();if(kill&&B){B.tissue.hals=Math.min(B.tissue.hals,.5);}if(!treffer('hals',true))info('Kein Treffer (der Stier ist ausgewichen).');return;}
  ED.build();const B=bull(),V=man();if(!B||!V)return;play({kind:'bullHurt',victim:B,attacker:V,part:'hals',how:'nape',cls:'sword',wItem:item('sword'),dmg:kill?8:3.5,kill});info('Nur Nahaufnahme: Stich in den Nacken'+(kill?', tödlich':''));return;}
 // Treffer mit Waffe an Stelle
 const part=val('wundeTeil'),cls=val('wundeWaffe');
 if(kampf){ED.build();const B=bull();if(tod&&B)B.tissue[part==='bauch'||part==='vl'||part==='hl'?'brust':part]=.3;if(!treffer(part,false))info('Kein Treffer (der Stier ist ausgewichen oder die Waffe passt nicht; Waffe der Seite B: '+val('waffeB')+').');return;}
 ED.build();const B=bull(),V=man();if(!B||!V)return;play({kind:'bullHurt',victim:B,attacker:V,part,cls,wItem:item(cls),dmg:tod?4:2.6,kill:tod,how:null,proj:['arrow','bolt','javelin','throwaxe'].includes(cls)});
 info('Nur Nahaufnahme: '+WAFFE_DE[cls]+', '+TEIL_DE[part]+(tod?', tödlich':''));};
})();
