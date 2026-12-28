// WAS DIE DATEI TUT: FS33 (NATUERLICH_FAHRPLAN.md): alle Waffen und Schilde zusammen (M.natur.waffen). Nur Bild, im Kampffenster von AT3 eingeschaltet, aus mit ?fs33=0 (dann sind wieder nur die Fäuste neu) oder ?fs=0.
// offen(a): Nach einem abgebrochenen Stoß am Boden bleibt a.finisher stehen, oft bis Kampfende. Das sperrte Schwert, Axt, Fäuste und Schützen für das neue Bild, für die übrigen Waffen hatten es ihre Dateien schon geöffnet.
//           Gesperrt bleibt nur, wer gerade wirklich am Boden zusticht (gerufen aus gesperrt() in kern.js).
// wiederholt(…): Nahaufnahmen im Gleichlauf. Während der Nahaufnahme spielen beide die letzten Augenblicke vor dem Treffer nach (kinoReplay in arena.js). Dort fehlten dem Bewegungskern drei Dinge, darum schlug die neue Bewegung zu früh zu
//           und der Getroffene zuckte schon vor dem Schlag: die Uhr der Figur und die Kampfzeit des gezeigten Augenblicks und der Schlag, der noch aussteht. Sie gelten nur, solange dieses Bild gemalt wird. Gibt zurück, was danach alles wieder herstellt.
(()=>{
const M=window.MG;if(!M)return;const N=M.natur;if(!N||!N.kern)return;
const offen=a=>!(a.finHold>0||a.wind>0&&a.technique==='groundFinish'||a.swing>0&&a.swingKind==='groundFinish');
const UHR=new WeakMap();
function wiederholt(b,r,nach,uhr){if(!UHR.has(r))UHR.set(r,uhr-r.end);const d=UHR.get(r),t0=b.time,L=[],A=r.aim&&r.att;b.time=r.now;
 for(const a of b.actors){if(!r.ids.has(a.id))continue;L.push([a,'animationClock' in a,a.animationClock,'pendingStrike' in a,a.pendingStrike]);a.animationClock=d+r.now;
  if(nach)a.pendingStrike=null;else if(a===A&&a.swing>0&&a.swingKind!=='shoot'){const m=a.swingMax||.3,l=a.swing-.45*m;a.pendingStrike=l>0?{kind:a.swingKind,left:l,len:.55*m,target:r.aim.v,ef:{partId:r.aim.part}}:null}else a.pendingStrike=null}
 return()=>{b.time=t0;for(const[a,da,u,dp,p]of L){if(da)a.animationClock=u;else delete a.animationClock;if(dp)a.pendingStrike=p;else delete a.pendingStrike}}}
N.waffen={offen,wiederholt};
})();
