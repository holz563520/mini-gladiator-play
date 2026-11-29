'use strict';
// WAS DIE DATEI TUT: TIER-NAHAUFNAHMEN IM KINOBILD (window.TIER_KINO; Bären B3b3, Wunsch Thomas 29.11.2026): Die Nahaufnahmen aus tier-shots.js
// (Kopfbiss, Abreißen, Gesicht abziehen, Prankenhiebe, Bisse, Genickbiss …) laufen im geteilten Kinobild der Kino-Kamera (kino-kamera.js) wie die
// Nahaufnahmen von 1.0: eine Seite zeigt Opfer und Tier groß, die andere die Nahaufnahme, mit Balken, Namenseinblendung und Kino-Ton.
// =====================================================================================================
// · Ändert keine Spieldatei. Die Kino-Kamera fragt beim Kino-Moment nur M.injuryShots.arena ab (läuft eine Nahaufnahme?) und zeichnet ihr Bild auf
//   #bhShot (Tafel des Kampf-HUD, battle-hud.js). Dieser Anschluss meldet für die Dauer der Tier-Nahaufnahme eine eigene Aufnahme (tier:true) und
//   ruft dieselbe Meldung M.injuryShots.config.onShot wie injury-shots.js. Die Tier-Nahaufnahme malt dann auf #bhShot statt auf ihre eigene Fläche.
// · Der Kampf steht dabei wie in B5 (baer-kampf.js hält M.fixedStep an, solange TIER_SHOTS.active), die Figurenuhr läuft in der Kino-Zeitlupe weiter.
// · Läuft gerade eine Nahaufnahme von 1.0, wird sie übersprungen; während der Tier-Nahaufnahme startet keine neue (M.presentationStep wartet).
// · Ohne Kampf-HUD (über 40 Kämpfer) oder mit ausgeschalteter Kino-Kamera bleibt alles wie vorher (eigene Fläche über dem Feld bzw. Tafel).
// · Nur geladen, wo Tiere kämpfen (bisher baer-kampf.html), nie beim Spielstart.
// =====================================================================================================
(()=>{
const M=window.MG,TS=window.TIER_SHOTS;if(!M||!TS||!M.injuryShots)return;const S=M.s,IS=M.injuryShots,cfg=IS.config,$=id=>document.getElementById(id);
const K={on:false,e:null,fake:null,wait:0};window.TIER_KINO=K;
// M.injuryShots.arena: echte Aufnahme von 1.0, sonst während der Tier-Nahaufnahme die eigene Meldung
const desc=Object.getOwnPropertyDescriptor(IS,'arena');
if(desc?.get&&desc.configurable)Object.defineProperty(IS,'arena',{configurable:true,enumerable:true,get(){return desc.get.call(IS)||(K.on?K.fake:null);}});
const real=()=>desc?.get?desc.get.call(IS):null;
// keine neue 1.0-Nahaufnahme während der Tier-Nahaufnahme (eine laufende darf zu Ende gehen bzw. wird übersprungen)
// keine doppelte Nahaufnahme (Thomas 29.11.2026): Verletzungen des Opfers aus der Zeit der Tier-Nahaufnahme (ab 1 s davor bis 2 s danach, Kampfzeit)
// zeigt 1.0 nicht noch einmal; gilt auch ohne Kinobild
const mute={g:null,from:0,until:null};
function quiet(){const b=S.battle;if(!b)return;const e=TS.cur;if(e?.g){if(mute.g!==e.g||mute.until!=null){mute.g=e.g;mute.from=b.time-1;}mute.until=null;}else if(mute.g&&mute.until==null)mute.until=b.time+2;
 if(!mute.g)return;if(mute.until!=null&&b.time>mute.until){mute.g=null;return;}const P=IS.pending;if(Array.isArray(P))for(let i=P.length-1;i>=0;i--){const x=P[i];if(x?.g===mute.g&&(x.time??b.time)>=mute.from)P.splice(i,1);}}
const pres=M.presentationStep;M.presentationStep=function(){try{quiet();}catch{}if(K.kill){K.kill=false;if(real())try{IS.skip();}catch{}}if(TS.active&&!real())return;return pres?.apply(this,arguments);};
K.mute=mute;
// Tod oder Zusammenbruch desselben Opfers (eigene Warteschlange von 1.0) im selben Zeitfenster: gleich überspringen, ohne Kinobild
const muted=g=>{const b=S.battle;return !!g&&g===mute.g&&!!b&&(mute.until==null||b.time<=mute.until);};
const shown=cfg.onShot;cfg.onShot=function(on,o){if(on&&o&&!o.tier&&muted(o.g)){K.skipped=(K.skipped||0)+1;K.kill=true;/* die Aufnahme entsteht erst nach dieser Meldung: im nächsten Schritt überspringen */return;}return shown?.apply(this,arguments);};
K.host=()=>{try{return cfg.host?.()||null;}catch{return null;}};
// Ist das Kinobild möglich? (Kampf-HUD sichtbar, Kino-Kamera nicht aus)
K.ready=()=>!K.off&&!!K.host()&&!M.kinoCam?.off;
// Tier-Nahaufnahme e (TIER_SHOTS.cur) ins Kinobild bringen. Rückgabe: Zeichenfläche oder null (dann wie bisher)
K.begin=function(e){if(K.on&&K.e===e)return K.host();if(K.on)K.end();if(!K.ready())return null;
 if(real()){/* 1.0-Nahaufnahme läuft noch: überspringen, beim nächsten Bild beginnen */IS.skip();K.wait++;return null;}K.wait=0;
 const b=S.battle,v=b?.actors.find(a=>a.g===e.g);const bear=b?.actors.find(a=>a.rex&&a.team!==v?.team&&(a.g?.name===e.beast?.name));
 if(v&&bear)v.lastAttackerId=bear.id;
 const o={g:e.g,team:e.team,kind:'beast-'+e.kind,title:e.title||'',byName:e.beast?.name||'',part:e.limb||'head',dead:!!(e.kill||e.g?.dead),line1:e.line1||'',line3:e.line3||'',tier:true,mute:true};
 K.fake={tier:true,live:false,battle:b?.id,shot:{o,t:0,hit:false,done:false,kinoWrap:true,step(){return true;},paint(){},skip(){}}};K.on=true;K.e=e;
 try{cfg.onShot?.(true,o,false);}catch(ex){console.warn('Tier-Kino',ex);}
 return K.host();};
// je Bild: Uhr der Meldung nachführen (Kino-Ton: Anflug und Treffer)
K.tick=function(){if(!K.on||!K.fake)return;const e=K.e,s=K.fake.shot,H=IS.HIT||.55;s.t=Math.max(0,(e?.t||0)-.6+H);if(!s.hit&&((e?.t||0)>=.6||(e?.shake||0)>0))s.hit=true;};
K.end=function(){if(!K.on)return;K.on=false;K.e=null;try{cfg.onShot?.(false);}catch(ex){console.warn('Tier-Kino',ex);}K.fake=null;};
K.off=false;try{if(new URLSearchParams(location.search).get('tierKino')==='0')K.off=true;}catch{}
})();
