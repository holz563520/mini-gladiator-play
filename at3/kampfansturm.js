'use strict';
// WAS DIE DATEI TUT: Ansturm im Kampf von AT3 (Rückmeldung Thomas 22.12.2026): Die Waffe schwingt im Lauf nach hinten aus statt steif nach vorn zu stehen, der freie Arm pumpt mit, der Körper
// wirft sich vor und federt, und der Mann brüllt den ganzen Weg. Kurz vor dem Gegner geht die Waffe hinter den Kopf, von dort kommt der Schlag. Drei Arten je Kämpfer (fest aus seiner Kennung).
// Nur Bild: hängt sich an KS.pose, KS.motion und KS.evade (koennen-stufen.js), lädt nach koennen-spiel (kampffenster.js). Kein Zufall, kein bleibendes Feld am Kämpfer, nichts im Spielstand.
// Beim Ausholen blendet alles aus, im Schlag zeichnet genau der bisherige Zeichner. Mit kampfankunft.js liegt das Ausholen im Lauf: Dort blendet die Haltung über das ganze Ausholen weich in den Schlag,
// der Mund bleibt bis zum Treffer offen. Beine und Tempo bleiben (die kommen mit RENNEN_FAHRPLAN.md). Notausschalter ?ansturm=0.
(()=>{const M=window.MG,KS=M&&M.skillMoves;if(!KS||M.ansturm||/[?&]ansturm=0(?![0-9])/.test(location.search))return;
const PI=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const A=M.ansturm={an:true,fehler:null,P:{wind:.6,windLauf:.92,gerade:.8,nah:70,weit:150,brust:27}};
const RUHE=['swing','kickTimer','postKickPose','shieldBashTimer','dodgeTimer','jumpTimer','fallTimer','kneeTimer','stagger','guardTime','netTimer','warCry','sandKick','riseHold','stun'];
function hash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
// Lage aus kampfankunft.js: Schlag im Lauf ('aus') oder gerade getroffen ('nach')
const ankunft=a=>{const Q=window.AT3ANKUNFT;return Q&&Q.lage?Q.lage(a):null};
const arten=new WeakMap(),art=a=>{let v=arten.get(a);if(v==null)arten.set(a,v=hash(a.g.id||a.id)%3);return v};
// Stärke 0 bis 1: voll im Ansturm und im Sprint auf den Gegner (gaitRush, gangarten.js), weg mit dem Ausholen
// S (kampflauf.js, gang): Gangart und Ansturm aus der Bewegung, wo gangarten.js im Rechenschritt schweigt; ohne S wie immer
function staerke(a,w,S){if(!A.an||!a.g||a.g.dead||a.down||a.block||a.grabbedBy||a.rearFinish||a.finishPush||a.pierceContact||a.bodyView||w.ammo||!KS.applies(a,w,'step'))return 0;
 for(const k of RUHE)if(a[k]>0)return 0;
 const W=S?S.W:a.gaitW,lauf=a.state==='charge'?1:W?cl((W.sprint||0)+(W.jog||0),0,1):0;let k=sm(cl((S?S.rush:a.gaitRush)||0,0,1)*lauf);
 if(!(a.state==='charge'||a.state==='move'||a.state==='flank'||a.wind>0))return 0;
 if(a.wind>0){if(a.technique==='kick'||a.technique==='shieldBash'||a.technique==='groundFinish')return 0;const m=a.windMax||.3;k*=1-sm((m-a.wind)/(m*(ankunft(a)?A.P.windLauf:A.P.wind)))}
 return k<.01?0:k}
// Nähe zum Ziel 0 (weit) bis 1 (gleich da)
function naehe(a){const L=M.s.battle&&M.s.battle.actors,t=L&&a.target!=null&&L.find(x=>x.id===a.target);return t?1-sm((Math.hypot(t.x-a.x,t.y-a.y)-A.P.nah)/(A.P.weit-A.P.nah)):0}
// Hände von der Brust aus, Waffenwinkel (0 = vorn, −π/2 = oben, −π = hinten). s = Schwung im Schritt: −1 hinten, +1 vorn
function haltung(a,w,shield,s,n){const two=!!w.twoHand,poke=[1,5].includes(w.sprite),v=art(a);let m,o,an;
 if(poke){// Speer: Schaft waagerecht, stößt im Takt vor und zurück
  m={x:9+6*s,y:9-2*s};an=-.1-.05*s;o=two?null:{x:10-7*s,y:5}}
 else if(two){// beide Hände am Griff: Klinge tief hinten an der Hüfte, zum Schluss hinter den Kopf
  m={x:mix(-9+2*s,3,n),y:mix(12-3*s,-22,n)};an=mix(-3.35+.22*s,-2.35,n);o=null}
 else{// Hand auf einem Bogen um die Schulter (t: −90° oben, −180° hinten, −205° tief hinten): [hinten, vorn] und Klinge dazu
  const [t0,t1,a0,a1]=[[-192,-98,-3.05,-1.95],[-212,-178,-3.5,-2.75],[-203,-94,-3.4,-1.85]][v],u=(s+1)/2,t=mix(mix(t0,t1,u),-110,n)*PI/180;
  m={x:9+25.5*Math.cos(t),y:1+25.5*Math.sin(t)};an=mix(mix(a0,a1,u),-2.3,n);
  o={x:mix(6-13*s,17,n*.8),y:mix(9-5*Math.abs(s),2,n*.8)}}
 if(shield)o={x:16-3*s,y:6+1.5*s};
 return{m,o,an}}
const schwung=a=>Math.sin((a.phase||0)+PI);
function sicher(f){return function(alt,a,w,...r){try{return f(alt,a,w,...r)}catch(e){if(!A.fehler){A.fehler=e;console.error('Ansturm abgeschaltet:',e)}A.an=false;return alt}}}
const pose=sicher((r,a,w,o,mh,oh,ang)=>{if(w.id==='fist'||w.hand==='l')return r;const k=staerke(a,w);if(!k)return r;
 const main=r?r.main:mh,off=r?r.off:oh,an=r?r.angle:ang,ch=o.chest||{x:0,y:-50},H=haltung(a,w,o.shield,schwung(a),naehe(a));
 const h={x:mix(main.x,ch.x+H.m.x,k),y:mix(main.y,ch.y+H.m.y,k)},f=H.o?{x:mix(off.x,ch.x+H.o.x,k),y:mix(off.y,ch.y+H.o.y,k)}:off;
 // Übergang immer über oben, nie durch den Boden
 let d=H.an-an;while(d>PI)d-=2*PI;while(d<-1.5*PI)d+=2*PI;
 const x=h.x-ch.x-9,y=h.y-ch.y-1,q=Math.hypot(x,y);if(q>A.P.brust){h.x=ch.x+9+x/q*A.P.brust;h.y=ch.y+1+y/q*A.P.brust}
 return Object.assign({},r,{main:h,off:f,angle:an+d*k})});
// Schlag im Lauf (kampfankunft.js): Vorlage des Laufs und Vorlage des Schlags kämen sonst zusammen, der Rumpf knickte ein. Mit dem Ausholen nimmt der Schlag die Vorlage des Laufs auf
const schlag=(m,a)=>{const L=m&&m.enabled?ankunft(a):null;if(!L||!(a.wind>0||a.swing>0)||!(a.moveSpeed>1.5))return m;const G=M.gait&&M.gait.active&&M.gait.style&&M.gait.style(a),u=a.wind>0?sm(1-a.wind/(a.windMax||.3)):1;
 m.lean-=u*A.P.gerade*((G?G.lean:0)+(a.state==='charge'?6:0));return m};
const motion=sicher((m,a,w)=>{schlag(m,a);const k=m&&m.enabled?staerke(a,w):0;if(!k)return m;const s=schwung(a);
 m.lean+=k*(3+1.6*s);m.tilt+=k*.07;m.head+=k*(1.2+.8*Math.cos(2*(a.phase||0)));return m});
const koerper=sicher((r,a,w)=>{const k=staerke(a,w);if(!k)return r;const z={lift:1.2*k-1.8*k*Math.cos(2*(a.phase||0))};if(!r)return{lift:z.lift,feet:{l:{x:0,y:0,toe:0},r:{x:0,y:0,toe:0}}};return Object.assign({},r,{lift:(r.lift||0)+z.lift})});
{const p=KS.pose,m=KS.motion,e=KS.evade;
 KS.pose=function(a,w,o,mh,oh,an){return pose(p.apply(this,arguments),a,w,o,mh,oh,an)};
 KS.motion=function(a,w){return motion(m.apply(this,arguments),a,w)};
 KS.evade=function(a,w){return koerper(e?e.apply(this,arguments):null,a,w)}}
// Gebrüll im Gesicht: weit offener Mund mit Zähnen und Zunge, liegt über Gesicht und Bart (sonst verdeckt der Bart ihn), unter dem vorderen Arm und der Waffe. Zahnlücken und Goldzähne bleiben.
const mund=(a,P)=>{const g=a.g,b=g.body;if(P.back||P.portrait||!P.head||b&&b.head&&b.head.missing||g.faceFlayed||M.grom&&M.grom.is&&M.grom.is(g)||a.blindTimer>0||!(ankunft(a)&&ankunft(a).phase==='aus'&&(a.wind>0||a.pendingStrike)&&(ankunft(a).art==='ansturm'||a.gaitRush>.5))&&staerke(a,M.weapon(a))<.35)return;
 const x=P.head.x,y=P.head.y+6,h=7+Math.round(1.2*Math.sin((a.phase||0)*2)),T=g.teeth||{},R=P.rect;
 R(x-4,y-1,10,h+2,g.appearance.shade);R(x-3,y,8,h,'#2a1512');R(x-2,y+h-3,6,2,'#c67566');
 for(let i=0;i<6;i++){const n=Math.min(7,Math.floor(i*8/6));if(!(T.missing&&T.missing.includes(n)))R(x-2+i,y,1,2,T.gold&&T.gold.includes(n)?'#e6b42a':'#f8e8c7')}
 R(x-1,y+h-1,4,1,'#d9c9a3')};
{const G=M.gait,alt=G&&G.bodyLayer;if(G)G.bodyLayer=function(a,P){if(a&&a.g&&A.an)try{mund(a,P)}catch(e){A.fehler=A.fehler||e;A.an=false}return alt&&alt.apply(this,arguments)}}
Object.assign(A,{staerke,haltung,naehe,art,schwung});
})();
