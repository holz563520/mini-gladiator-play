// WAS DIE DATEI TUT: FS32 (NATUERLICH_FAHRPLAN.md): Abstechen am Boden, Urteil und Hinrichtung am Kampfende (M.natur.ende). Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs32=0.
// Der Sieger steht über dem Liegenden, stößt oder haut zu, setzt den Fuß auf ihn, zieht die Waffe heraus und macht sie sauber. Beim Urteil dasselbe mit mehr Zeit davor, beim Begnadigen nimmt er die Waffe weg.
// Drei Arten: 'stich' (Klingen und Spieße von oben hinein) · 'hieb' (Axt, Langschwert, Enthaupten, Durchtrennen) · 'wucht' (Keule, Streitkolben, Hammer). Die Zeiten kommen alle aus der Rechnung:
//  · Kampf: a.wind und a.swing mit groundFinish bis zum Treffer, a.finHold solange die Klinge steckt, danach frei, bis er wieder kämpft oder geht (dann hört er sofort auf)
//  · Urteil: b.finale (sim.js), Treffer bei 1,6 s, Gnade bei 1,05 s nach Beginn von „act“
// Die Spitze liegt immer auf der gemalten Stelle des Liegenden (anker, kern.js). Steckt sie, wird die Klinge um das Stück im Körper kürzer gemalt (steck, v).
// Fuß: kommt auf Brust, Bauch oder Oberschenkel, je nachdem, was davon vor ihm liegt und nicht gerade getroffen wird. Bei kranken Beinen bleibt er unten.
// Stufe und Mut: Der Tölpel zittert, zögert, sieht weg, stößt mit beiden Händen und zerrt mehrmals. Der Veteran setzt erst den Fuß auf, braucht einen Zug und schlägt das Blut ab.
// Steht der Kampf ihn woanders hin, als die Haltung braucht, tritt er nur im Bild ein Stück näher (versatz), danach klingt das ab (kern.js). Kein Kampfzufall, kein Spielstand, nichts am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.ende)return;const{kurve,zug,spitze,stelle}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};
const HAUT={axe:.95,doubleaxe:.95,throwaxe:.95,halberd:.95,long:.86,greatsword:.86},SPIESS={spear:1,trident:1,javelin:1,halberd:1},STUMPF={club:1,mace:1,hammer:1};
const HOCH=[.24,.97]/* so hebt er die Klinge an: fast senkrecht, damit die Hand nicht vors Gesicht kommt */,BODEN=14,ARM=26,HOLD=.7,TREFF=1.6,GNADE=1.05,NACH=3.4;      // so weit vor dem Liegenden steht er · Reichweite · P.finHold (gangarten.js) · Sekunden in sim.js · so lange nach dem Treffer höchstens
const BEINE=['lt','rt','lsh','rsh','lf','rf'],heil=g=>BEINE.every(k=>{const p=g.body[k];return!(p&&(p.missing||p.fracture))});
const aus={fehler:null},ab=e=>{aus.fehler=e;console.error('FS32 abgeschaltet:',e)};

// ══════ Was passiert gerade? ══════ {v Liegender, teil, art, bis Sekunden bis zum Treffer oder null, steckt 0 bis 1 oder null, urteil, gnade}
const R0=()=>M.combatStepRate||1.12,mann=id=>M.s.battle?.actors.find(x=>x.id===(id&&id.id||id));
function lage(a,w){const b=M.s.battle,f=b&&b.finale;if(!b||a.pierceContact||a.lion||a.rex||a.hahn)return null;
 if(f&&f.executor===a.id&&(f.stage==='approach'||f.stage==='act'||f.stage==='after')){const j=f.judgments[f.index],v=j&&mann(j.id);if(!v)return null;const g=!j.execute,T=g?GNADE:TREFF;
  return{v,urteil:true,gnade:g,teil:g||j.method==='Gnadenstoß'?'chest':j.method==='Durchtrennung'?'belly':'neck',art:g||j.method==='Gnadenstoß'?'stich':'hieb',key:'u'+b.id+f.index,bis:f.stage==='approach'?1.1-f.elapsed+T:f.stage==='act'&&!j.done?Math.max(.001,T-f.elapsed):null}}
 const W=a.wind>0&&a.technique==='groundFinish',S=a.swing>0&&a.swingKind==='groundFinish';if(!W&&!S)return null;const p=a.pendingStrike,F=a.finisher,v=mann(p?p.target:F?F.target:a.target);if(!v)return null;
 let sw=.44;if(W)try{sw=M.meleeTiming(a.g,w,'groundFinish').swing}catch(e){}const teil=p&&p.ef&&p.ef.partId||F&&F.part||null;
 return{v,teil,art:STUMPF[w.id]||!w.bladed?'wucht':HAUT[w.id]&&w.id!=='greatsword'&&w.id!=='long'||HAUT[w.id]&&/^(neck|[lr])/.test(teil||'')?'hieb':'stich',key:'k'+(a.finCount||0),bis:W?(a.wind+.55*sw)/R0():p?Math.max(0,p.left)/R0():null,steckt:a.finHold>0?kl(1-a.finHold/HOLD,0,1):null}}

// ══════ Wo steht er, wie liegt die Waffe? ══════ Treffpunkt nominal bei (D, −13) vor den Füßen
const GEO=new Map();
function geo(w,art){const T=spitze(w),k=w.id+art+T.toFixed(1);let g=GEO.get(k);if(g)return g;if(art==='stich'){const d=Math.min(11,T*.27),L=T-d,s=T>63?.66:T>44?.79:kl(25/L,.84,.985),W=Math.asin(s),q=kl((T-40)/20,0,1);/* Lange Waffen kann er nicht hoch über den Kopf heben: er sticht flacher und holt nach hinten aus */g={T,d,L,w:W,m:[25,-13-L*s],D:25+L*Math.cos(W),h:[zw(HOCH[0],Math.cos(W),q),zw(HOCH[1],s,q)]}}
 else{const L=T*(HAUT[w.id]||(STUMPF[w.id]?.96:.86)),s=kl(23/L,.28,.92),W=Math.asin(s);g={T,d:0,L,w:W,m:[23,-13-L*s],D:23+L*Math.cos(W),h:HOCH}}GEO.set(k,g);return g}

// ══════ Gedächtnis je Mann ══════
const VON=new WeakMap();
function hole(a,t,w){const q=lage(a,w);let S=VON.get(a);
 if(q&&(!S||S.key!==q.key)){if(q.bis==null)return null;/* beim Treffer erst dazugekommen */const l=N.koennen?N.koennen.von(a,null).eigen:6,mut=N.mut?N.mut.von(a):50;
  S={key:q.key,v:q.v,teil:null,urteil:!!q.urteil,gnade:!!q.gnade,art:q.art,w,stufe:l,s:(l-1)/9,mut,t0:t,tT:null,frei:null,steckte:false,letzt:t,kalt:l>=7&&mut>38||mut>72&&l>=5};VON.set(a,S)}
 if(!S)return null;if(t<S.t0-.02||t-S.letzt>1.5&&!q)return null;S.letzt=Math.max(S.letzt,t);S.q=q;
 if(q&&q.bis!=null){const z=t+q.bis;if(S.tT==null||Math.abs(z-S.tT)>.05)S.tT=z;else S.tT+=(z-S.tT)*.2;if(S.traf!=null&&t>=S.traf)S.traf=null;if(q.teil)S.teil=q.teil;S.art=q.art}
 else if(S.traf==null){S.traf=t;S.tT=t;if(q&&q.teil)S.teil=q.teil}
 if(q&&q.steckt!=null){S.steckte=true;S.stk=q.steckt}else if(S.steckte&&S.frei==null){S.frei=t;S.ab=Math.min(1,S.stk>.9?1:S.stk)*RAUS/* tötet der Stoß den Letzten, endet der Kampf sofort: er zieht trotzdem in Ruhe heraus */}
 return S}
// Millisekunden im Ablauf: vor dem Treffer unter 0. Steckt die Klinge, bestimmt die Rechnung, wann sie herauskommt (RAUS)
const RAUS=700;
function uhr(S,t){if(S.traf==null)return-Math.max(0,S.tT-t)*1000;const n=Math.max(0,t-S.traf)*1000;if(S.urteil)return n;if(S.steckte)return S.frei==null?S.stk*RAUS:S.ab+(t-S.frei)*1000;return n}

// ══════ Trefferstelle im Feld ══════ Fällt das Glied ab, bleibt der letzte Punkt
// Die Stichwunde malt gangarten.js an eine feste Stelle am Körperteil (stabAt). Genau dort muss die Klinge hinein
function loch(v,k){const P=v._P,m=v._vK;if(!P||!m||!P.chest||!P.head)return null;const px=P.pelvis?P.pelvis.x:0,tx=y=>px+(P.chest.x-px)*kl((-30-y)/(-30-P.chest.y),0,1.3),q=k==='chest'?[tx(P.chest.y+6)+5.6,P.chest.y+7]:k==='belly'?[tx(-36)+4.4,-35]:k==='head'?[P.head.x+4.9,P.head.y+2.5]:k==='neck'?[(P.chest.x+P.head.x)/2+1.8,-56.5]:null;return q&&{x:v.x+m.a*q[0]+m.c*q[1]+m.e,y:v.y+m.b*q[0]+m.d*q[1]+m.f}}
function punkt(S){const v=S.v,k=S.teil||'chest',p=v.g.body[k];if(!(S.traf!=null&&(p&&p.missing||v.g.bisected))){let q=null;try{q=S.art==='stich'&&loch(v,k)||stelle(v,k)}catch(e){}if(q&&isFinite(q.x)&&isFinite(q.y)&&Math.abs(q.x-v.x)<130)S.p={x:q.x-v.x,y:q.y-v.y}}return S.p?{x:v.x+S.p.x,y:v.y+S.p.y}:null}
const mass=a=>{const y=(a.g.height||180)/180*1.14*(a.renderScale||1);return{y,x:y*kl(.85+(a.g.weight||80)/420,.98,1.18)*(a.g.statureWide||1)}};
// So weit tritt er im Bild heran: [x, y] im Feld
function schritt(a,S,t){const p=punkt(S);if(!p)return S.off||null;const g=geo(S.w,S.art),m=mass(a),f=Math.cos(a.a||0)>=0?1:-1,ms=uhr(S,t);if(S.traf==null||!S.off){const ziel=[p.x-f*g.D*m.x-a.x,S.v.y+BODEN-a.y];
   if(S.urteil){/* Beim Urteil geht er im Bild geradewegs dorthin (gang), nicht erst an den Platz der Rechnung */const F=M.s.battle.finale;if(F.stage==='approach'){const B=N.kern.von(a);if(!S.weg)S.weg={x:F.fromX+(B&&B.vx||0),y:F.fromY+(B&&B.vy||0)};const v=kl(F.elapsed/1.1,0,1),e=v*v*(3-2*v)*.6+v*.4,W=S.weg,zx=a.x+ziel[0],zy=a.y+ziel[1];W.v=v;W.d=Math.hypot(zx-W.x,zy-W.y);W.e=e;W.r=(zx-W.x)*f<0?-1:1;return S.off=[W.x+(zx-W.x)*e-a.x,W.y+(zy-W.y)*e-a.y]}return S.off=[kl(ziel[0],-120,120),kl(ziel[1],-90,60)]}
   const u=sanft(1-(-ms/1000-.22)/.4);S.off=[kl(ziel[0],-75,75)*u,kl(ziel[1],-60,30)*u]}
 return S.off}

// ══════ Ablauf als Schlüsselbilder ══════ ms ab Treffer. e = wie weit die Hand aus der ganz versenkten Lage herausgezogen ist (stich), a = 1: die Spitze führt (Anker), 0: die Hand ist frei, u = Fuß oben 0 bis 1
const KURVE=new Map(),B=(t,l,n,x,k,o)=>({t,l,n,x,k,o});
const haengt=T=>T>54?{m:[16,-42],w:-1.45}:{m:[15,-34],w:Math.asin(kl(25/Math.max(26,T),.05,.92))};
function plan(S,z){const w=S.w,g=geo(w,S.art),s=S.s,b=1-s,angst=kl((52-S.mut)/40,0,1),kalt=S.kalt,schild=z.fs27a,frei=!schild&&!w.twoHand&&z.arm.l&&z.arm.r&&w.hand!=='l',lang=g.T>54||SPIESS[w.id];
 if(!S.wisch)S.wisch=S.gnade?'gnade':lang?'stellt':STUMPF[w.id]?'schulter':kalt&&z.wurf(71)<.6?'schlag':frei&&z.wurf(72)<.6?'arm':w.twoHand?'schlag':'bein';
 const k=[S.art,w.id,g.T.toFixed(0),S.stufe,kalt,S.mut/12|0,S.wisch,S.urteil,S.steckte,frei].join();let P=KURVE.get(k);if(P)return P;if(KURVE.size>80)KURVE.clear();
 const K=[],zu=(ms,p,q)=>K.push([ms,Object.assign({r:[9,0,0],f:[-9,0,.05],u:0,a:0,e:g.d,w:g.w,m:g.m,um:0,zi:0},p,q)]),H=haengt(g.T),O=[-12,-36],V=S.gnade?9:0,
  rausT=S.gnade?0:S.urteil?zw(950,620,s):S.steckte?RAUS:S.art==='stich'?420:zw(330,190,s),fuss=kalt?1:0;
 // ── davor: er steht über ihm ──
 if(S.art==='stich'){const hub=g.d+zw(27,15,s),tv=zw(430,250,s),h0=g.d+zw(9,5,s);
  if(S.urteil){zu(-2600,B(3,2,0,0,[.08,0,0],O),{m:[17,-42],w:.7,a:0});zu(-1750,B(4,3,.01,0,[.12,0,.5],O),{a:1,e:h0+8});zu(-1500,B(4,4,.01,0,[.14,.5,.5],O),{a:1,e:h0+3,u:fuss,zi:.4*b+.6*angst});
   if(!kalt&&!S.gnade){/* zögert: setzt ab, sieht weg, faßt nach */zu(-1180,B(3,1,-.01,-1,[.02,-.5,0],O),{a:1,e:h0+10,zi:.5*b+angst,um:.2+.5*angst*b});zu(-860,B(3,2,0,-1,[.1,0,.4],O),{a:1,e:h0+7,zi:.3*b+.8*angst,um:.1*angst})}
   zu(-Math.max(600,tv+90),B(4,4,.01,0,[.15,.5,.5],O),{a:1,e:h0+1,u:fuss,zi:.5*b+.7*angst})}
  else{zu(-900,B(3,3,0,0,[.05,0,0],O),{m:[17,-44],w:.5,a:0});zu(-tv-110,B(4,4,.01,0,[.12,.3,.4],O),{a:1,e:h0+6,u:fuss,zi:.3*b})}
  if(S.gnade){zu(-120,B(4,4,.01,0,[.15,.5,.5],O),{a:1,e:h0,u:fuss});zu(0,B(4,3,.01,0,[.12,.3,.4],O),{a:1,e:h0+2,u:fuss})}
  else{zu(-125,B(zw(0,2,s),zw(-6,0,s),zw(-.05,-.01,s),-1,[.06+.05*b,-.5,-.4],O),{a:1,e:hub,u:fuss,zi:.4*b});zu(-50,B(4,5,.02,1,[.1,0,0],O),{a:1,e:zw(hub,g.d,.4),u:fuss});
   zu(0,B(6,9,.05,3,[.12,0,.5],O),{a:1,e:g.d,u:fuss,um:angst*b*.4});zu(75,B(zw(9,7,s),zw(14,10,s),zw(.11,.06,s),4,[.14,.5,1],O),{a:1,e:0,u:fuss,um:angst*b*.5});
   // ── steckt ── nachdrücken, Fuß aufsetzen, zerren
   zu(rausT*.42,B(zw(9,6,s),zw(13,9,s),.07,3,[.12,.5,1],O),{a:1,e:0,u:fuss?1:.15});
   if(b>.35){zu(rausT*.58,B(5.5,8,.02,0,[.05,0,.5],O),{a:1,e:3.5,u:.9,zi:.8*b});zu(rausT*.68,B(7,10,.05,2,[.1,.3,.8],O),{a:1,e:.4,u:1});zu(rausT*.84,B(4.5,5,-.01,-1,[.02,0,.3],O),{a:1,e:5,u:1,zi:b});zu(rausT*.9,B(6,8,.03,1,[.08,.3,.6],O),{a:1,e:2.2,u:1})}
   else zu(rausT*.8,B(6,8,.03,1,[.1,.3,.6],O),{a:1,e:.5,u:1});
   zu(rausT,B(zw(3,4,s),zw(-3,3,s),zw(-.05,0,s),zw(-5,-1,s),[-.02,-.4,0],[-15,-40-8*b]),{a:1,e:g.d+4,u:1});
   zu(rausT+130,B(zw(3,3,s),zw(-8,0,s),zw(-.09,-.01,s),zw(-8,-2,s),[.02,-.5,0],[-19,-42-12*b]),{a:.6,e:g.d+24,u:zw(.75,1,s),m:[14,-60],w:zw(g.w,.9,.6)})}}
 else{// ── Hieb und Wucht ──
  const oben=zw(1.12,.82,s),tief=S.art==='wucht';
  if(S.urteil){zu(-2600,B(3,2,0,0,[.08,0,0],O),{m:[17,-42],w:.6});zu(-1700,B(4,4,.02,0,[.13,.5,.5],O),{a:1,w:g.w-.12,zi:.4*b+.5*angst,});
   /* Maß nehmen: Die Klinge liegt kurz auf der Stelle */zu(-1330,B(5,6,.03,1,[.15,.5,.6],O),{a:1,w:g.w-.05,zi:.3*b+.6*angst});if(!kalt)zu(-1000,B(3,2,0,-1,[.03,-.4,.2],O),{m:[15,-46],w:-.1,um:.15+.5*angst*b,zi:.4*b+.7*angst});zu(-760,B(3,2,0,0,[.1,0,.3],O),{m:[16,-48],w:-.35,zi:.3*b})}
  else zu(-900,B(3,3,0,0,[.05,0,0],O),{m:[17,-44],w:-.5});
  const O2=[14,-58];zu(-470,B(4,0,-.01,-1,[.07,0,0],O2),{m:[13,-57],w:-1.2});zu(-250*zw(1.15,.95,s),B(1,-7*oben,-.07*oben,-3,[.12,-.8,-.4],O2),{m:[-3,-75],w:-2.45*zw(1.06,.92,s),zi:.3*b});zu(-120,B(1.5,1,-.01,1,[.08,-.6,0],O2),{m:[8,-77],w:-2.35});
  zu(-50,B(4,7.5,.045,3,[.05,-.2,0],[8,-54]),{m:[20,-69],w:-1.25});zu(0,B(7,12,.09,5,[.1,.3,.6],[2,-46]),{a:1,um:angst*b*.4});zu(80,B(zw(10,8,s),zw(16,12,s),zw(.15,.09,s),6,[.12,.6,1],[-2,-43]),{a:1,um:angst*b*.5});
  zu(rausT*.6,B(zw(9,7,s),zw(14,11,s),.09,5,[.12,.6,1],[-6,-42]),{a:1,u:tief?0:.6*fuss});zu(rausT,B(8,8,.03,1,[.06,.2,.5],[-10,-42]),{a:tief?.6:.95,u:tief?0:fuss});zu(rausT+150,B(4,zw(-2,2,s),zw(-.03,0,s),zw(-3,-1,s),[.03,0,0],[-13,-41]),{m:[16,-50],w:-.1,u:tief?0:fuss*.8})}
 // ── danach ──
 const t0=S.gnade?0:rausT+(S.art==='stich'?130:150),ende=(ms,p={})=>{zu(ms,B(2.5,2,0,0,[.1,0,.3],O),Object.assign({},H,p));zu(ms+500,B(2.5,1,-.005,0,[0,0,0],O),H)};
 if(S.gnade){zu(330,B(2,-1,-.02,-1,[.05,-.3,0],[-12,-37]),{m:[15,-52],w:-.4,u:fuss*.7});zu(640,B(3,4,.02,0,[.1,.3,.3],frei?[25,-41]:O),{m:H.m,w:H.w,hand:1});zu(1500,B(3,4,.02,0,[.1,.3,.5],frei?[26,-39]:O),{m:H.m,w:H.w,hand:1});ende(2050)}
 else if(S.wisch==='schlag'){/* Blut abschlagen: hoch, dann kurz und hart nach unten, steht sofort */zu(t0+240,B(3,1,-.01,-1,[.06,0,0],[-13,-38]),{m:[14,-58],w:-.9,u:.5*fuss});zu(t0+330,B(5,6,.03,1,[.08,.2,.3],[-14,-38]),{m:[27,-42],w:.45});zu(t0+375,B(5.5,6.5,.035,1.5,[.08,.3,.4],[-14,-38]),{m:[26,-36],w:.78});zu(t0+560,B(4,4,.02,1,[.08,.2,.3],[-13,-37]),{m:[23,-37],w:.7});ende(t0+900)}
 else if(S.wisch==='arm'){/* Klinge durch die linke Armbeuge ziehen */const o=[13,-43];zu(t0+330,B(3,2,0,0,[.2,.5,.8],o),{m:[4,-44],w:-.12,vor:1});for(const[i,x]of[[470,-9],[620,3],[790,-10]])zu(t0+i,B(3,2,0,0,[.22,.5,1],o),{m:[x,-43.5],w:-.1,vor:1});ende(t0+1150)}
 else if(S.wisch==='bein'){/* am Oberschenkel */zu(t0+330,B(6,7,.05,0,[.2,.5,1],[-14,-37]),{m:[13,-39],w:.72});for(const[i,x,y]of[[470,3,-45],[620,12,-39],[780,2,-46]])zu(t0+i,B(6,7,.05,0,[.2,.5,1],[-14,-37]),{m:[x+3,y+2],w:.75});ende(t0+1100)}
 else if(S.wisch==='schulter'){zu(t0+260,B(4,2,0,0,[.12,0,.4],O),{m:[18,-47],w:-.7});zu(t0+560,B(2.5,1,-.01,0,[.08,0,.3],O),{m:[3,-47],w:-2.1});zu(t0+1500,B(2.5,1,-.01,0,[.04,0,.2],O),{m:[3,-47],w:-2.1});ende(t0+2100)}
 else{/* Spieß oder langer Stiel: aufstellen und sich darauf stützen */zu(t0+240,B(3,1,-.01,-1,[.05,0,0],O),{m:[17,-52],w:-.4,u:.4*fuss});zu(t0+520,B(3,5,.03,1,[.14,.3,.6],O),{m:[18,-45],w:-1.42});zu(t0+1500,B(3,5,.03,1,[.12,.3,.5],O),{m:[18,-45],w:-1.42});ende(t0+1900)}
 P={K,g,rausT,t0,ende:K[K.length-1][0]};KURVE.set(k,P);return P}
// e und a, u … laufen in derselben Kurve mit: kern.js kennt nur seine Felder, darum hier eine eigene, einfache Fassung (monoton, ohne Überschwingen)
const LISTE=['e','a','u','um','zi'];
function neben(K,ms){let i=0;while(i<K.length-2&&ms>K[i+1][0])i++;const[t0,p]=K[i],[t1,q]=K[i+1],u=kl((ms-t0)/(t1-t0),0,1),o={},e=sanft(u);for(const k of LISTE)o[k]=zw(p[k],q[k],k==='e'&&t1<=0?u*u:e);o.vor=!!(p.vor&&u<.5||q.vor&&u>=.5);o.hand=!!(p.hand&&q.hand);return o}

// ══════ Haltung für diesen Augenblick ══════
function fuss(S,X,Y,m){/* welcher Fleck auf dem Liegenden liegt vor ihm? einmal gewählt */if(!heil(S.a.g))return null;const v=S.v,lokal=k=>{const q=stelle(v,k);return q&&isFinite(q.x)?[(q.x-X)/m.x,(q.y-Y)/m.y]:null},p=punkt(S),px=p?(p.x-X)/m.x:99;
 if(S.fu===undefined||S.fu===null){let best=null,wert=1e9;for(const k of['chest','belly','lt','rt']){if(v.g.body[k]?.missing)continue;const q=lokal(k);if(!q||q[0]<5||q[0]>28||Math.abs(q[0]-px)<8.5)continue;const e=Math.abs(q[0]-14)+(k==='chest'?0:k==='belly'?3:7);if(e<wert){wert=e;best=k}}S.fu=best}
 if(!S.fu)return null;const q=lokal(S.fu);if(q&&!(v.g.bisected&&S.traf!=null))S.fuP=[kl(q[0],3,28),kl(q[1]-6,-24,-7)];return S.fuP}
function haltung(z){if(z.fs32.q&&z.fs32.q.urteil&&M.s.battle.finale.stage==='approach'){z.fs32.anker=null;return gang(z,z.fs32)}const a=z.a,S=z.fs32,t=z.t,Q=plan(S,z),{K,g}=Q,ms=uhr(S,t),P=kurve(K,ms),q=neben(K,ms),m=mass(a),f=Math.cos(a.a||0)>=0?1:-1;S.a=a;S.ms=ms;delete P.u;if(!S.urteil&&a.moveSpeed>12){delete P.r;delete P.f}/* er geht noch heran: die Beine gehören dem Gehen */P.um=q.um;
 const off=S.off||[0,0],X=a.x+off[0],Y=a.y+off[1],p=punkt(S),mx={x:m.x*f,y:m.y};
 // Atmen und Zittern
 const at=Math.sin(t*(2.1+1.6*(1-S.s))+z.wurf(5)*6);P.l+=at*.35;P.t+=at*.3;const zi=q.zi*Math.sin(t*41+Math.sin(t*17));if(zi){P.m=[P.m[0]+zi*.7,P.m[1]+zi*.5];P.w+=zi*.03}
 /* Den Fuß hebt er erst, wenn er nicht mitten in einem Schritt ist (kern.js), und nie schneller als in 0,18 s */{const k=N.kern.von(a),r=k&&k.nun.fuss.r,dt=kl(t-(S.ut??t),0,.1)/.18;S.ut=t;S.u=!P.r||!S.u&&r&&r.seit>=0?0:kl(q.u,(S.u||0)-dt,(S.u||0)+dt)}
 const F=P.r&&S.u>.02?fuss(S,X,Y,mx):null;if(F){const u=sanft(S.u);P.r=[zw(P.r[0],F[0],u),zw(P.r[1],F[1],u)-Math.sin(Math.PI*u)*4,.1*u];P.f=[zw(P.f[0],-6,u),0,.05];P.x-=1.5*u}
 S.anker=null;
 if(p&&(q.a>.01||S.art!=='stich'&&ms<0&&ms>-240)){const T=g.T,sink=S.art==='stich'?kl(g.d-q.e,0,g.d):0,weg=S.art==='stich'?Math.max(0,q.e-g.d):0,L=S.art==='stich'?T-sink:g.L,c=Math.cos(P.w),n=Math.sin(P.w),zx=p.x-g.h[0]*weg*mx.x,zy=p.y-g.h[1]*weg*mx.y;
  const schwung=S.art!=='stich'&&ms<0/* im Schwung zielt die Hand schon dorthin, wo sie im Treffer ist */,hand=P=>{const w=schwung?g.w:P.w,c=Math.cos(w),n=Math.sin(w),C=Math.cos(P.n),D=Math.sin(P.n),x=(zx-X)/mx.x-P.x,y=(zy-Y)/mx.y-P.t;return[C*x+D*y-c*L,-D*x+C*y-n*L]};
  // Reicht der Arm nicht, geht der Körper mit: erst tiefer, dann weiter vor. Beim Hieb beginnt das schon mit dem Schwung, sonst ruckte er im letzten Augenblick
  const reiche=(P,hand)=>{let h=hand(P);for(let i=0;i<7;i++){let dx=h[0]-P.l-9,dy=h[1]+49,d=Math.hypot(dx,dy),zv=d-ARM+.6;if(z.w.twoHand){/* auch die hintere Hand muss an den Griff reichen */const ex=h[0]-9*c-P.l+9,ey=h[1]-9*n+49,e=Math.hypot(ex,ey);if(e-ARM+.6>zv){dx=ex;dy=ey;d=e;zv=e-ARM+.6}}if(zv<=0)break;P.t=kl(P.t+zv*.9*Math.max(0,dy/d)-zv*.6*Math.max(0,-dy/d),-2,15);P.l+=zv*.55*dx/d;P.x+=zv*.6*dx/d;h=hand(P)}return h};
  if(S.art!=='stich'&&ms<0){const Z=kurve(K,0),v=[Z.t,Z.l,Z.x];Z.w=g.w;reiche(Z,hand);const kw=sanft(1+ms/240);P.t+=(Z.t-v[0])*kw;P.l+=(Z.l-v[1])*kw;P.x+=(Z.x-v[2])*kw}
  const R={t:P.t,l:P.l,x:P.x,n:P.n,w:P.w};let h=reiche(R,hand);for(const k of['t','l','x'])P[k]=zw(P[k],R[k],q.a);h=hand(P);
  P.m=[zw(P.m[0],h[0],q.a),zw(P.m[1],h[1],q.a)];P.v=L/T;P.steck=S.art==='stich'&&sink>0;if(!P.steck)P.v=1;
  if(q.a>.97)S.anker={x:zx,y:zy,k:1,am:L/T}}
 else P.v=1;
 // Die zweite Hand: Anfänger und Ängstliche fassen mit an, sonst stützt sie sich aufs Knie des gehobenen Beins oder hängt
 const zweite=!z.w.twoHand&&!z.fs27a&&z.w.hand!=='l';if(zweite&&q.a>.5&&(!S.kalt||SPIESS[z.w.id])){const u=sanft((q.a-.5)*2),c=Math.cos(P.w),n=Math.sin(P.w),sp=SPIESS[z.w.id]?11:-5,G=[P.m[0]+c*sp,P.m[1]+n*sp],d=Math.hypot(G[0]-P.l+9,G[1]+49);if(d<27||S.zw){S.zw=true;P.o=[zw(P.o[0],G[0],u),zw(P.o[1],G[1],u)];P.vorn=true}}
 else{S.zw=false;if(zweite&&F&&S.u>.5&&ms>-1600&&!q.vor&&!q.hand){const u=sanft(S.u*2-1);P.o=[zw(P.o[0],Math.min(P.l+6,F[0]-6),u),zw(P.o[1],-31+P.t*.3,u)];P.vorn=P.o[0]>P.l-6}if(q.vor||q.hand)P.vorn=true}
 return P}

// Der Weg zum Verurteilten: gemessene Schritte statt Gleiten, die Waffe hängt, der Blick liegt schon auf ihm
function gang(z,S){const T=spitze(z.w),H=haengt(T),W=S.weg||{d:0,e:0,r:1,v:0},g=mass(z.a).y,L=kl(W.d/g/5,8,24),p=W.d*W.e/g/(2*L),k=sanft(W.v/.1)*(1-sanft((W.v-.86)/.14))*(W.d>6?1:0),q=x=>{x-=Math.floor(x);if(x<.5)return[(L/2-x*2*L)*W.r,0,0];const u=(x-.5)*2;return[(-L/2+L*sanft(u))*W.r,-5*Math.sin(Math.PI*u),.35*(1-u)]},r=q(p),f=q(p+.5),s=Math.sin(p*2*Math.PI);
 return{t:2+1.4*k*Math.abs(s),l:2+1.5*k*W.r,n:.015*k,x:0,r:[9+(r[0]-6)*k,r[1]*k,r[2]*k],f:[-9+(f[0]+6)*k,f[1]*k,.05+f[2]*k],m:[H.m[0]+1.5*k*s,H.m[1]],o:[-12+6*k*s,-36],k:[.06,0,.3],w:H.w+.04*k*s,um:0,v:1}}

// ══════ Anmeldung im Bewegungskern ══════
const nah=(a,b)=>!b.finale&&b.actors.some(x=>x.team!==a.team&&!x.down&&!x.g.dead&&!x.surrendered&&!(x.fallTimer>0)&&Math.hypot(x.x-a.x,x.y-a.y)<150);
function gilt(z){if(aus.fehler)return false;const a=z.a,S=hole(a,z.t,z.w);z.fs32=S;if(!S||S.w.id!==z.w.id)return false;const q=S.q,b=M.s.battle;
 if(S.traf!=null&&!q){if(a.wind>0||a.swing>0&&a.swingKind!=='groundFinish'||a.moveSpeed>12||a.g.dead||a.down||(a.block||a.guardTime>0)&&nah(a,b))return S.schluss=true,false;if(S.schluss)return false;const n=z.t-S.traf;if(n>NACH)return false;const Q=plan(S,z),ms=uhr(S,z.t);if(ms>Q.ende)return false;
  /* Steht noch einer in der Nähe, zieht er nur die Waffe heraus */if(ms>Q.t0&&nah(a,b))return false}
 if(q&&q.urteil&&b.finale.stage==='approach')return{key:S.key+'|geht',links:z.w.hand==='l'};
 if(q&&!q.urteil&&S.traf==null&&S.tT-z.t>.95)return false;return{key:S.key,links:z.w.hand==='l'}}
zug('ende',{rang:88,weich:.22,lauf:true,beine:true,platz:false,ziel:false,ausdruck:false,ellbogen:true,frei:true,trotz:['finisher','groundFinish','execute','mercy','celebrate','finishPush'],griff:z=>!!z.w.twoHand,gilt:z=>{const r=gilt(z);if(z.fs32)z.fs32.tut=!!r;return r},haltung,anker:z=>z.fs32&&z.fs32.anker});
// Gerufen aus kern.js: so weit steht er im Bild neben seinem Platz
const versatz=a=>{if(aus.fehler)return null;try{const S=VON.get(a),t=N.kern.von(a)?.nun.t;if(!(t===t)||!S||S.schluss)return null;const q=lage(a,M.weapon(a));if(!q&&S.traf==null||q&&q.key!==S.key)return null;if(!q&&(t-S.traf>NACH||uhr(S,t)>plan0(S)))return null;if(q&&q.bis!=null&&!S.urteil&&S.tT-t>.65)return null;return schritt(a,S,t)}catch(e){ab(e);return null}};
const plan0=S=>S.endeMs||(S.endeMs=RAUS+1800);
// ══════ Wer mit dem letzten Treffer fällt, fällt auch zu Ende ══════ Mit dem Kampf bleibt die Kampfzeit stehen (sim.js), an ihr hängt der Sturz (sturz-fx.js). Bisher schwebte der Verlierer darum während des ganzen Urteils halb in der Luft.
// Hier läuft die Bilduhr weiter: Nur während gemalt wird, liegt der Beginn seines Sturzes um die Zeit seit Kampfende früher, danach steht alles wieder wie vorher
const F0=M.fallFx,SEIT={b:null,t0:0,t:0};
if(F0&&F0.pose&&F0.busy){const mit=(a,t,tu)=>{const b=M.s.battle,x=a&&a.fxDown;if(aus.fehler||!b||!b.finale||!x||!a.down)return tu();if(t===t&&t!=null){if(SEIT.b!==b||t<SEIT.t0){SEIT.b=b;SEIT.t0=t}SEIT.t=t}if(SEIT.b!==b)return tu();a.fxDown=Object.assign({},x,{t:x.t-(SEIT.t-SEIT.t0)});try{return tu()}finally{a.fxDown=x}};
 const p0=F0.pose,b0=F0.busy;F0.pose=function(a,t){return mit(a,t,()=>p0.apply(this,arguments))};F0.busy=function(a){return mit(a,null,()=>b0.apply(this,arguments))}}
N.ende={von:a=>VON.get(a),tut:a=>{const S=VON.get(a);return!!(S&&S.tut)},lage,geo,plan,uhr,versatz,aus,HAUT,SPIESS,STUMPF};
})();
