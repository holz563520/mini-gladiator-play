// WAS DIE DATEI TUT: Katzen KA16, Halsstich der Säbelzahnkatzen (Bauart I) und Säbel bricht, im Katzen-Kampf-Editor: hält die Katze einen Liegenden nieder
// (vorhandenes Niederhalten 'pin' bzw. 'nape' aus katze-kampf.js, die Pranken drücken ihn auf den Boden), sticht sie einmal mit beiden Säbeln tief in den
// Hals (großer Schaden und starke Blutung: schnelles Verbluten) und hält ihn danach nur noch fest, bis er ausgeblutet ist; erst nach einer Pause sticht sie
// erneut. Trifft der Stich Rüstung (Halsschutz, oder er rutscht auf die gepanzerte Schulter ab), kann ein Säbel abbrechen: Stumpf am Kopf (katze-koepfe.js,
// o.brk), der Stich schadet dann wenig; mit einem Säbel sticht sie schwächer, ohne Säbel würgt sie wie jede Katze. Nur im Katzen-Kampf-Editor geladen
// (nach katze-kampf.js). Schalter KATZE.K.OPT.saebel, Adresse ?katzeSaebel=0. Werte sind Vorschläge (Regel 11, KA25).
// Echte Merkmale (Regel 7, nach Skelettfunden): Die Säbel waren lang, flach und brüchig, darum kein Würgebiss wie bei Löwen; mit den bärenstarken
// Vorderbeinen wurde die Beute niedergedrückt und still gehalten, dann ein einziger tiefer Stich mit weit (über 90°) offenem Maul in den Hals, der Adern
// und Luftröhre aufriss. Abgebrochene und wieder abgenutzte Säbel sind in Funden belegt.
(()=>{
const C=window.KATZE,K=C?.K,M=window.MG;if(!K||!K.I||!M)return;const I=K.I,S=M.s;
const rnd=(a,b)=>a+Math.random()*(b-a);
K.OPT.saebel=1;try{if(new URLSearchParams(location.search).get('katzeSaebel')==='0')K.OPT.saebel=0;}catch{}
// Startwerte (Vorschläge):
const SB={
 DMG:.5,          // Schaden des Stichs: Anteil der Bisskraft (P.bite); ein Würgebiss-Ruck ist P.bite·0,34
 BLEED:3,         // zusätzliche Blutung am Hals nach dem Stich (Würgebiss: rund 1,5)
 HOLD:.45,        // danach je halbe Sekunde nur Druck: Anteil des Würgebisses
 AGAIN:2.5,       // so lange hält sie nur fest, bevor sie erneut sticht (Sekunden)
 ONE:.7,          // mit nur einem Säbel: so viel vom Stich
 GLANCE:.3,       // Chance, dass der Stich auf die Schulter abrutscht (dort zählt deren Rüstung)
 BREAK:{leather:.03,medium:.12,metal:.25},// Chance je Stich auf Rüstung, dass ein Säbel abbricht
 BROKEN:.25,      // Schaden des Stichs, bei dem der Säbel bricht
};K.SB_WERTE=SB;
const armor=(T,part)=>{try{return I.human(T)?window.DOG?.armorMat?.(T,part)||null:null;}catch{return null;}};
const PART_EN={neck:'throat',ls:'left shoulder',rs:'right shoulder'};
K.SB={
 // ein Biss im Halten (statt Würgebiss); true = erledigt
 bite(b,T,nape){if(!K.OPT.saebel||b.P?.bauart!=='I'||!T||T.g.dead)return false;const fig=b.fig,left=2-(fig.sabreBroken||0);if(left<=0)return false;
  const now=S.battle?.time||0;
  if(T.sabreBy===b.id&&now-(T.sabreAt??-99)<SB.AGAIN){I.strike(b,T,nape?'nape':'choke',b.P.choke*SB.HOLD*rnd(.85,1.15),'neck');return true;}// nur festhalten
  const again=T.sabreBy===b.id;T.sabreAt=now;T.sabreBy=b.id;b.stabs=(b.stabs||0)+1;
  let where='neck',A=armor(T,'neck');if(!A&&I.human(T)&&Math.random()<SB.GLANCE){const s=Math.random()<.5?'ls':'rs',A2=armor(T,s);if(A2){A=A2;where=s;}}
  if(A&&Math.random()<(SB.BREAK[A.m]??.4)){fig.sabreBroken=(fig.sabreBroken||0)+1;b.sabresBroken=(b.sabresBroken||0)+1;
   I.strike(b,T,'choke',b.P.bite*SB.DMG*SB.BROKEN*rnd(.85,1.15),where);
   I.log(fig.sabreBroken>=2?b.g.name+"'s last sabre snaps on "+T.g.name+"'s "+PART_EN[where]+' armour. It is now a very large, very angry cat.':
    'Crack. One of '+b.g.name+"'s sabres breaks off on "+T.g.name+"'s "+PART_EN[where]+' armour. Twelve thousand years of evolution, undone by a blacksmith.');return true;}
  const f=left<2?SB.ONE:1,ok=I.strike(b,T,nape?'nape':'choke',b.P.bite*SB.DMG*f*rnd(.9,1.1),'neck');
  if(ok&&!T.g.dead){const p=T.g?.body?.neck;if(p)p.bleed=(p.bleed||0)+SB.BLEED*f;}
  if(ok&&again)I.log(b.g.name+' stabs '+T.g.name+' again, to be thorough.');
  else if(ok)I.log(b.g.name+' opens its jaws impossibly wide and drives '+(left<2?'its one remaining sabre':'both sabres')+' into '+T.g.name+"'s throat. Then it simply holds him down and waits.");
  return true;}};
})();
