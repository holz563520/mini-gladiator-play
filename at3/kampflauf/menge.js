// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „menge“ (RN7, RENNEN_FAHRPLAN.md): derselbe Lauf mit weniger Rechnung in großen Kämpfen, dazu eigene Beine für die einfache Figur. Trägt sich bei AT3LAUF (../kampflauf.js) ein. Aus mit ?rn7=0.
// 1. Voller Lauf (Stärke 1): Er überdeckt Rumpf und Arme von Kampfschritt und Ansturm ganz, also werden sie gar nicht erst gerechnet. Das Bild bleibt gleich. KS.evade läuft weiter, dort führt der Kampfschritt seinen Stand.
// 2. Ab VIELE Läufern, ab STEHEN Kämpfern auf den Beinen oder bei kleiner Darstellung (eine Figureneinheit unter KLEIN Bildpunkten) gelten Waffe, Schild und Zustand der Beine eines Mannes HALT Sekunden, statt in jedem Bild neu gefragt zu werden. Nach einem Treffer sofort neu. Dazu fallen die feinen Übergänge aus RN4 weg.
// 3. Einfache Figur (Darstellung „einfach“ oder über 60 Kämpfer): Dort sind die Könnensstufen aus und der Anschluss in kampflauf.js zeichnet nicht. Beine, Körperhöhe und Vorlage kommen über stellen in arena.js aus einfach(), die Arme bleiben wie heute und schwingen im neuen Takt.
// AT3LAUF.menge.viele() sagt den anderen Teilen, ob gerade vereinfacht wird. Vorgemalte Laufbilder gibt es nicht, siehe Messung im Fahrplan. Kein Feld am Kämpfer, kein Zufall, nichts im Spielstand.
(function(K){'use strict';
var P2=Math.PI*2,P={VIELE:24,WENIGER:20,STEHEN:30,KAUM:26,KLEIN:.5,HALT:.2,RUHE:.1,VOLL:.9999},M=null,stand={b:null,t:null,viele:false,laufen:0,stehen:0};
function mix(a,b,k){return a+(b-a)*k}
function klemm(x,u,o){return x<u?u:x>o?o:x}
function sanft(x){x=klemm(x,0,1);return x*x*(3-2*x)}
// Einmal je Bild gezählt. Einmal vereinfacht, bleibt es dabei, bis weniger als WENIGER laufen und weniger als KAUM noch stehen
function viele(){var b=M&&M.s&&M.s.battle;if(!b)return false;if(stand.b===b&&stand.t===b.time)return stand.viele;
 var n=0,k=0,L=b.actors,V=M.arenaView,alt=stand.b===b&&stand.viele;for(var i=0;i<L.length;i++){var a=L[i];if(a.down||a.g&&a.g.dead)continue;k++;if(a.state==='charge'||a.moveSpeed>45)n++}
 stand.b=b;stand.t=b.time;stand.laufen=n;stand.stehen=k;return stand.viele=n>=(alt?P.WENIGER:P.VIELE)||k>=(alt?P.KAUM:P.STEHEN)||!!V&&V.scale*1.14<P.KLEIN}

// ── Gemerktes je Mann: was der Anschluss sonst in jedem Bild neu fragt ──
var akte=new WeakMap(),leute=new WeakMap();
function blatt(a){var t=M.s.battle?M.s.battle.time:0,A=akte.get(a);if(A&&A.g===a.g&&(A.t===t||t>A.t&&t-A.t<P.HALT&&!(a.hit>0)&&viele()))return A;A={a:a,g:a.g,t:t};akte.set(a,A);if(a.g)leute.set(a.g,A);return A}
function fassade(echt){var F=Object.create(echt);
 F.weapon=function(a){var A=blatt(a);return A.w!==undefined?A.w:A.w=echt.weapon(a)};
 F.usableShield=function(a){var A=blatt(a);return A.s!==undefined?A.s:A.s=echt.usableShield(a)||null};
 // Diese beiden bekommen nur den Gladiator, nicht den Kämpfer: über sein Blatt zurück zum Mann, damit auch hier gilt, wie lange Gemerktes hält
 function von(g){var A=leute.get(g);return A&&A.a.g===g?blatt(A.a):null}
 F.limb=function(g,ids){var A=von(g),k='q'+ids[0];return!A?echt.limb(g,ids):A[k]!==undefined?A[k]:A[k]=echt.limb(g,ids)};
 F.legImpairment=function(g,s){var A=von(g),k='i'+s;return!A?echt.legImpairment(g,s):A[k]!==undefined?A[k]:A[k]=echt.legImpairment(g,s)};return F}
// ── Anschluss mit weniger Arbeit: innen der heutige Zeichner (nur, wo er noch zu sehen ist), außen der Lauf (nur für den, der rennt) ──
// letzte: Ergebnis des Manns, der gerade gezeichnet wird (motion, evade und pose kommen je Figur nacheinander)
// KS.applies wird je Figur über zwanzigmal gefragt und baut jedes Mal den Schlüssel des ganzen Kampfs neu. Innerhalb einer Figur eines Bilds ist die Antwort fest: einmal fragen, dann merken (gleiches Ergebnis)
function gilt(KS,uhr){var alt=KS.applies,MOVES=KS.MOVES,A=null,W=null,T=null,ja=false,B=K.bild;if(!alt||!MOVES||!MOVES.step||!MOVES.step.spear)return;
 KS.applies=function(a,w,kind){if(!B.an||!a||!w)return alt.apply(this,arguments);var t=uhr();if(a!==A||w!==W||t!==T){A=a;W=w;T=t;ja=!!alt.call(KS,a,w,'step')}
  if(!ja)return false;var m=MOVES[kind||'slash'];return!!(m&&m.spear)||w.sprite!==1&&w.sprite!==5}}
// Ebenso KS.active: Der heutige Schalter setzt bei jeder Frage einen Text aus Zeit, Einstellung und Kämpferzahl zusammen. Hier werden dieselben Werte nur verglichen; hat sich einer geändert, entscheidet der heutige Schalter
function schalter(KS){var D=Object.getOwnPropertyDescriptor(KS,'active'),B=K.bild;if(!D||!D.get||!D.configurable)return;var b=null,t,n,r,o,f,x,e,an=false;
 Object.defineProperty(KS,'active',{configurable:true,enumerable:D.enumerable,set:function(v){b=null;D.set.call(KS,v)},get:function(){
  var s=M.s,c=s&&s.battle;if(!c||!B.an)return D.get.call(KS);var R=M.kinoReplay,rt=R&&R.active?R.t:null,O=s.options||s,E=M.skillGame&&M.skillGame.error;
  if(c===b&&c.time===t&&c.actors.length===n&&rt===r&&O.skillMoves===o&&O.figures===f&&M.skillMovesOff===x&&E===e)return an;
  an=D.get.call(KS);b=c;t=c.time;n=c.actors.length;r=rt;o=O.skillMoves;f=O.figures;x=M.skillMovesOff;e=E;return an}})}
var letzte={a:null,t:null,q:null},fuesse=new WeakMap(),ruhe=new WeakMap();
var fertig=null;
function davor(echt){var KS=echt.skillMoves;M=echt;var alt={motion:KS.motion,evade:KS.evade,pose:KS.pose},B=K.bild,neu,hol=null;
 function uhr(){var b=echt.s&&echt.s.battle,R=echt.kinoReplay;return!b?null:R&&R.active&&R.t!=null?R.t:b.time}
 function frage(a,w){var t=uhr();if(letzte.a===a&&letzte.t===t)return letzte.q;var q=B.an&&(hol||B.hol)&&a&&a.g?(hol||B.hol)(a,w):null;letzte.a=a;letzte.t=t;letzte.q=q;return q}
 function voll(a,w){var q=frage(a,w);return!!q&&q.k>=P.VOLL&&q.o>=P.VOLL}
 // Kann er überhaupt anlaufen? Dieselbe Stärke wie staerke() in kampflauf.js (Tempo und Gangart), mit halber Schwelle
 function kann(a){var G=K.gangart(a),g=a.state==='charge'?1:G?(G.jog||0)+(G.sprint||0):0;return g>=B.AN/2&&g*sanft(((a.gaitSpeed!=null?a.gaitSpeed:a.moveSpeed||0)/Math.max(.3,a.renderScale||1)-45)/30)>=B.AN/2}
 // Läuft dieser Mann mit? Sonst geht der Aufruf am Lauf vorbei direkt an den heutigen Zeichner. Bei vielen wird, wer gerade nicht rennen kann oder darf, höchstens alle RUHE Sekunden gefragt
 function rennt(a,w){if(!viele())return!!frage(a,w);if(!B.an||!a||!a.g)return false;var r=ruhe.get(a),t=uhr();if(r!==undefined&&(!kann(a)||t>=r&&t-r<P.RUHE))return false;if(frage(a,w)){if(r!==undefined)ruhe.delete(a);return true}ruhe.set(a,t);return false}
 KS.motion=function(a,w,m){return m&&m.enabled&&voll(a,w)?m:alt.motion.apply(this,arguments)};
 KS.pose=function(a,w){return voll(a,w)?null:alt.pose.apply(this,arguments)};
 // Hier führt der Kampfschritt seinen Stand (wann der Mann zuletzt beschäftigt war): bei vielen nur alle HALT/2 Sekunden
 KS.evade=function(a,w){if(voll(a,w)&&viele()){var t=uhr(),f=fuesse.get(a);if(f!==undefined&&t>=f&&t-f<P.HALT/2)return null;fuesse.set(a,t)}return alt.evade.apply(this,arguments)};
 fertig=function(){
 neu={motion:KS.motion,evade:KS.evade,pose:KS.pose};
 gilt(KS,uhr);schalter(KS);
 // Wer von außen fragt, bekommt die gemerkte Antwort. Die Übergänge aus wechsel.js (RN4: Füße festhalten, Vorlage beim Anlaufen und Bremsen, nachziehende Hände) sind bei vielen Läufern aus, sie kosten dort mehr als der Lauf selbst; dann blendet er wie in RN3 ein und aus
 hol=B.hol;B.hol=frage;if(B.darf){var darfAlt=B.darf;B.darf=function(a,w){return B.an&&(viele()||a&&(a.down||a.swing>0))?false:darfAlt(a,w)}}
 KS.motion=function(a,w,m){return m&&m.enabled&&rennt(a,w)?neu.motion.apply(this,arguments):alt.motion.apply(this,arguments)};
 KS.evade=function(a,w){return rennt(a,w)?neu.evade.apply(this,arguments):alt.evade.apply(this,arguments)};
 KS.pose=function(a,w){return rennt(a,w)?neu.pose.apply(this,arguments):alt.pose.apply(this,arguments)}};return fassade(echt)}

// ── Einfache Figur ── eigener kleiner Übergang, weil BILD.hol die Könnensstufen braucht. Beim Schlagen und als Ziel eines Schlags steht jeder wie heute
var AUS=['swing','fallTimer','kneeTimer','netTimer','jumpTimer','dodgeTimer','kickTimer','postKickPose','shieldBashTimer','riseHold','wipeTimer','mercyTimer','warCry','sandKick','stun','stagger','guardTime'],LB=['lt','lsh','lf'],RB=['rt','rsh','rf'],
 merk=new WeakMap(),gefahr={b:null,t:null,M:new Map()},FUSS={x:K.EINHEIT.x,y:K.EINHEIT.y},fehler=null;
// Wie weit der Schlag schon ausgeholt ist, für den, der schlägt, und für sein Ziel: 0 = noch nichts, 1 = gleich da
function schlag(b,a){if(gefahr.b!==b||gefahr.t!==b.time){gefahr.b=b;gefahr.t=b.time;gefahr.M.clear();for(var i=0;i<b.actors.length;i++){var x=b.actors[i],s=x.swing>0||x.pendingStrike&&!(x.wind>0)?1:x.wind>0?klemm(1.6*(1-x.wind/(x.windMax||.3)),.02,1):0;
   if(s){if(!(gefahr.M.get(x.id)>=s))gefahr.M.set(x.id,s);if(x.target!=null&&!(gefahr.M.get(x.target)>=s))gefahr.M.set(x.target,s)}}}return gefahr.M.get(a.id)||0}
function darf(a,w){if(!a.g||a.g.dead||a.down||a.block||!w||w.ammo||a.state==='retreat'||a.state==='bandage'||a.gaitForward<0||a.stowed||a.lift||a.draggedBy||a.finisher||!(M.gait&&M.gait.active))return false;
 for(var i=0;i<AUS.length;i++)if(a[AUS[i]]>0)return false;var A=blatt(a);if(A.beine===undefined)A.beine=M.limb(a.g,LB)>.85&&M.limb(a.g,RB)>.85&&!(M.legImpairment(a.g,'l')>.15||M.legImpairment(a.g,'r')>.15);return A.beine}
function einfach(a,w){if(!M||fehler||!K.bild.an||!a||!a.g)return null;try{return rechne(a,w)}catch(e){fehler=K.menge.fehler=e;if(typeof console!=='undefined')console.error('Lauf der einfachen Figur abgeschaltet:',e);return null}}
function rechne(a,w){var b=M.s.battle,S=merk.get(a);if(!b||b.time===undefined||M.simplePose&&M.simplePose.on&&M.simplePose.on())return null;var t=b.time;
 if(S&&S.t===t&&S.x===a.x&&S.y===a.y)return S.u>0?S:null;
 var rs=Math.max(.3,a.renderScale||1),d=S?Math.hypot(a.x-S.x,a.y-S.y)/rs:0;if(S&&(t<S.t||t-S.t>.5||d>40))S=null;
 if(!(S&&S.u>0)&&!(a.moveSpeed>14))return null;
 var L=darf(a,w)?K.lage(a,w,t):null,dt=S?t-S.t:0,an=!!L&&L.k>=(S&&S.an?.3:.5);
 if(!S){S={t:t,u:0,p:0,v:0,bein:1,gew:.5,H:null,mann:Object.create(a),bend:bend,fuss:fuss,tief:0};merk.set(a,S)}
 S.an=an;S.u=Math.min(klemm(S.u+(an?dt/K.bild.EIN:-dt/K.bild.AUS),0,1),1-schlag(b,a));
 if(L){S.p=L.p;S.v=L.v;S.bein=L.bein;S.gew=L.gew;S.geh=L.geh;S.mal=L.mal;S.H=L.H}else if(S.u>0){S.p=(S.p+d/K.schritt(S.v,S.bein,S.gew,S.geh,S.mal).weg)%1;S.H=K.haltung(S.p,S.v,S.bein,S.gew,S.geh,S.mal);if(K.form&&!K.aus.koerper)K.form({a:a,w:w,p:S.p,v:S.v,bein:S.bein,gew:S.gew,geh:S.geh,mal:S.mal,H:S.H});if(K.sturmform&&!K.aus.ansturm)K.sturmform({a:a,w:w,p:S.p,v:S.v,bein:S.bein,gew:S.gew,geh:S.geh,mal:S.mal,H:S.H});if(K.nachform&&!K.aus.schwung)K.nachform({a:a,w:w,p:S.p,v:S.v,bein:S.bein,gew:S.gew,geh:S.geh,mal:S.mal,H:S.H})}else S.u=0;
 S.t=t;S.x=a.x;S.y=a.y;if(!(S.u>0&&S.H))return null;
 S.k=sanft(S.u);S.vor=a.gaitForward!=null?a.gaitForward:1;S.td=a.gaitDepth||0;S.tief=S.k*S.H.t*FUSS.y*.8;S.mann.phase=S.k>.5?(S.p+.06)*P2:a.phase;return S}
function bend(heute,ruhe){return mix(heute,ruhe+this.H.lean,this.k)}
// Fuß in Einheiten der einfachen Figur (Größe / 180, ohne Breite); der Körper liegt tief Punkte tiefer, der Fuß bleibt am Boden
function fuss(seite,f){var F=this.H[seite],m=seite==='l'?-5:5,h=(F[0]-(-1+(seite==='l'?-4.5:4.5)))*FUSS.x,x=m+h*this.vor,y=F[1]*FUSS.y+h*this.td;f.x=mix(f.x,x,this.k);f.y=mix(f.y,y,this.k)-this.tief}
var S0='self.AT3LAUF.menge.einfach(a,w)';
K.menge={P:P,viele:viele,stand:stand,einfach:einfach,fehler:null};
K.teil('menge',{innen:{vor:davor,nach:function(){if(fertig)fertig()}},stellen:[
 ["bend=(a.state==='charge'?5:0)+motion.lean,back=","RNL="+S0+",bend=RNL?RNL.bend((a.state==='charge'?5:0)+motion.lean,motion.lean):(a.state==='charge'?5:0)+motion.lean,back="],
 ["-p.lift*4:0},joint=limbJoint(hip,foot,14,-1);return {hip,joint,foot,","-p.lift*4:0},joint=(RNL&&!g.body[side+'sh'].missing&&!g.body[side+'f'].missing&&RNL.fuss(side,foot),limbJoint(hip,foot,14,-1));return {hip,joint,foot,"],
 ["gait=gaitArms(a,w,roots,!!M.usableShield(a)),progress=motion.swing","gait=gaitArms(RNL?RNL.mann:a,w,roots,!!M.usableShield(a)),progress=motion.swing"],
 ["x=(left?-5:5)+(left?stride:-stride)*f;y=-26+26*f;","const q=RNL&&(left?legL:legR);if(q){const u=f<.5?q.hip:f<1?q.joint:q.foot,v=f<.5?q.joint:q.foot;x=(u.x+v.x)/2;y=(u.y+v.y)/2;}else{x=(left?-5:5)+(left?stride:-stride)*f;y=-26+26*f;}"],
 ["else if(knee)ctx.translate(0,15);\n M.layerTap?.('legs');massLeg(legL)","else if(knee)ctx.translate(0,15);else if(RNL)ctx.translate(0,RNL.tief);\n M.layerTap?.('legs');massLeg(legL)"]]});
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
