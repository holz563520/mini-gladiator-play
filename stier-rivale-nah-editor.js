'use strict';
// WAS DIE DATEI TUT: Kampf-Editor-Anschluss für ST8c (stier-kampf.html, Reiter Nahaufnahmen): „Katze gegen Stier“ und „Stier gegen Stier“ (dist/stier-rivale-nah.js), dazu Ebenen als ZIP.
// Hängt sich vor K.shot (die Arten 'bullCat' und 'bullBull' entscheidet diese Datei, alle anderen gehen unverändert weiter).
// Im Kampf (nie in gerechneten Serien): je Art, Ausgang und Stier einmal, tödliche immer; keine neue Nahaufnahme, solange eine läuft (außer tödlich).
// Galerie: jede Szene als reine Nahaufnahme oder „Im Kampf“ (wechselt in den Reiter Kampf; Seite B wird auf Großkatzen bzw. Stiere gestellt, der Angriff erzwungen).
(()=>{
const M=window.MG,C=window.STIER,K=C?.K,TS=window.TIER_SHOTS,$=id=>document.getElementById(id);if(!M||!K||!TS?.BULL_RIVAL_KINDS||!$('rivNahGalerie'))return;
const S=M.s,ED=window.STIER_KAMPF_ED,nf=(v,d=1)=>(+v).toLocaleString('de-DE',{maximumFractionDigits:d});
const DE={ride:'Katze springt auf',buck:'Bocken und abwerfen',wall:'Gegen die Mauer',clash:'Stirn an Stirn',twist:'Hörner drehen',flank:'Flankenstoß'};
const OUT_DE={front:'über den Kopf',back:'hinten herunter',hook:'Horn nach hinten',crush:'gequetscht',fly:'fliegt an die Mauer',hold:'hält sich'};
K.OPT.shotRiv=TS.bullRivalOff?0:1;$('nahRiv').checked=!!K.OPT.shotRiv;$('nahRiv').addEventListener('change',()=>{K.OPT.shotRiv=$('nahRiv').checked?1:0;});
const info=t=>{$('rivNahInfo').textContent=t;const n=$('nahInfo');if(n)n.textContent=t;};
const seen=new Set();let seenB=null,force=false;
const zeit=()=>' (Kampfzeit '+nf((S.battle?.time||0)-(S.battle?.startTime||0))+' s)';
const base=K.shot;
K.shot=function(kind,b,V,o={}){if(kind!=='bullCat'&&kind!=='bullBull')return base?.apply(this,arguments);
 if(!TS.ready()||!K.OPT.shot||!S.battle||!b?.stier||!V?.g)return false;if(seenB!==S.battle){seenB=S.battle;seen.clear();}
 if(!K.OPT.shotRiv&&!force||TS.bullRivalOff)return false;
 const key=(b.id??b.g.name)+'|'+kind+'|'+o.how+'|'+(o.out||'');
 if(!force&&!o.kill&&(TS.active||seen.has(key)))return false;force=false;seen.add(key);
 TS.play(kind==='bullCat'?{kind,bull:b,cat:V,...o}:{kind,bull:b,rival:V,...o});
 info('Im Kampf: '+DE[o.how]+(o.out?' ('+OUT_DE[o.out]+')':'')+(o.kill?', tödlich':'')+zeit());return true;};
const bull=()=>S.battle?.actors.find(a=>a.stier&&a.team===0&&!a.g.dead);
function gegner(g){if($('gegnerB').value!==g){$('gegnerB').value=g;$('gegnerB').dispatchEvent(new Event('input'));$('gegnerB').dispatchEvent(new Event('change'));}}
// Gegner für die reine Nahaufnahme: echtes Tier aus dem Kampf, sonst eins der gewählten Rasse
function cat(){const a=(S.battle?.actors||[]).find(x=>x.katze&&!x.g.dead);if(a)return a;const id=$('rasseKatze')?.value;const D=window.KATZE.create(id||undefined);return {katze:D,g:{name:D.name||'Leo'}};}
function rival(B){const a=(S.battle?.actors||[]).find(x=>x.stier&&x!==B&&x.team!==B.team&&!x.g.dead);if(a)return a;
 const D=C.create($('sorteB')?.value||C.FIRST||C.BREEDS[0].id,(Math.random()*4294967296)>>>0,$('formB')?.value==='ox'?'ox':'bull');return {stier:D,P:{sz:C.szOf(D,C.shapeOf(D)),mass:D.weight},g:{name:D.name||'Toro'},wounds:[]};}
const O={ride:{kind:'bullCat',how:'ride',spot:'ruecken'},buckFront:{kind:'bullCat',how:'buck',out:'front',spot:'nacken'},buckBack:{kind:'bullCat',how:'buck',out:'back',spot:'ruecken'},
 buckHook:{kind:'bullCat',how:'buck',out:'hook',spot:'nacken'},wallCrush:{kind:'bullCat',how:'wall',out:'crush',spot:'nacken'},wallFly:{kind:'bullCat',how:'wall',out:'fly',spot:'ruecken'},
 wallHold:{kind:'bullCat',how:'wall',out:'hold',spot:'nacken'},clash:{kind:'bullBull',how:'clash'},twist:{kind:'bullBull',how:'twist',part:'hals'},twistKill:{kind:'bullBull',how:'twist',part:'hals',kill:true},
 flank:{kind:'bullBull',how:'flank',part:'bauch'},flankKill:{kind:'bullBull',how:'flank',part:'bauch',kill:true}};
const FORCE={ride:'cride',buckFront:'cbuck',buckBack:'cbuck',buckHook:'cbuck',wallCrush:'cwall',wallFly:'cwall',wallHold:'cwall',clash:'xclash',twist:'xtwist',twistKill:'xtwist',flank:'xflank',flankKill:'xflank'};
function opp(B,o){return o.kind==='bullCat'?{cat:cat()}:{rival:rival(B)};}
const play=o=>TS.play({preview:true,...o});
const klick=async ev=>{const k=ev.target.closest('[data-rn]')?.dataset.rn;if(!k)return;const kampf=$('nahKampf')?.checked;
 if(k==='alle'){ED.build();const B=bull();if(!B)return;for(const n of Object.keys(O))play({bull:B,...O[n],...opp(B,O[n])});info('Alle Katze- und Stier-Nahaufnahmen nacheinander ('+(TS.q.length+1)+')');return;}
 if(k==='zip'){ED.build();const B=bull();if(!B)return;const w=$('rivZipArt').value,o={bull:B,...O[w],...opp(B,O[w])};info('Bildfolge wird gerechnet …');
  const Rf=await TS.bullRivalFolge(o,{fort:(i,n)=>info('Bildfolge: Bild '+i+' von '+n)}),blob=await TS.bullRivalPacke(Rf);if(!blob){info('Ohne dist/stier-ebenen.js kein ZIP.');return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='st8c-'+w+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  info('ZIP gespeichert: '+Rf.json.bilder+' Bilder, Ebenen '+Rf.json.ebenenVonHintenNachVorn.join(', ')+', Schlüsselhaltungen '+Rf.json.schluesselhaltungen.map(s=>s.name).join(', '));return;}
 const o=O[k];if(!o)return;
 if(kampf){gegner(o.kind==='bullCat'?'katze':'stier');K.force='hold';ED.setTab('kampf');K.force=null;ED.build();S.battle._intro=1;K.OPT.shot=1;$('nahauf')&&($('nahauf').checked=true);K.tierSure=true;force=true;
  if(o.kind==='bullCat'){K.cSpot=o.spot;if(o.how==='wall'&&o.out==='fly')K.cSpot='ruecken';}
  if(o.kill&&o.kind==='bullBull'){const R=S.battle.actors.find(a=>a.stier&&a.team===1&&!a.g.dead);if(R?.tissue)for(const p of Object.keys(R.tissue))R.tissue[p]=Math.min(R.tissue[p],(R.max?.[p]||10)*.12);}
  K.force=FORCE[k];const B=bull();if(B){B.cool=0;B.mode='approach';B.clock=0;}S.battle.paused=false;info('Im Kampf: '+DE[o.how]+' wird erzwungen …');return;}
 ED.build();const B=bull();if(!B)return;play({bull:B,...o,...opp(B,o)});info('Nur Nahaufnahme: '+DE[o.how]+(o.out?' ('+OUT_DE[o.out]+')':'')+(o.kill?', tödlich':''));};
$('rivNahGalerie').onclick=klick;$('rivZip').onclick=klick;
})();
