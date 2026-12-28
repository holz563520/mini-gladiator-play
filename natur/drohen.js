// WAS DIE DATEI TUT: FS35 (NATUERLICH_FAHRPLAN.md): zwölf Drohgesten mitten im Kampf, manchmal antwortet der andere. Nur Bild, nur im Kampffenster von AT3, seit FS40 eingeschaltet, aus mit ?fs35=0.
// zeige (Waffe auf ihn richten) · hals (Daumen über den Hals) · schild (auf den Schild schlagen) · brust (auf die Brust trommeln) · winke (heranwinken) · spuck (ausspucken) · faeuste (Fäuste ballen) · bruell (brüllen) · boden (auf den Boden zeigen) · leck (Klinge ablecken) · lach (auslachen) · kopf (Kopf schütteln)
// Nur in Pausen, die der Kampf ohnehin hat (pause): niemand holt aus, keiner greift ihn an, er steht oder geht. Kommt ein Schlag, gilt die Geste im selben Bild nicht mehr und der Bewegungskern blendet von dort weiter.
// Wer droht: eher der Selbstsichere, nie der Ängstliche. Gewürfelt wird einmal je Pause aus eigenem Darstellungszufall (Kennungen), nie aus dem Kampfzufall. Höchstens VOLL Gesten zugleich, nie zweimal dieselbe hintereinander.
// Welche Hand: leere Fäuste → die vordere · mit Waffe → die Waffenhand samt Waffe · Heranwinken, Fäuste ballen, Auslachen ohne Schild → die hintere freie Hand, die Waffe hängt oder steht solange.
// Die hintere Hand droht nur vor dem Körper draußen: ebenen.js holt sie erst nach vorn, wenn sie ihn nicht mehr berührt, vor Hals oder Brust bliebe sie unsichtbar.
// Aufbau: art(id, {…}) meldet eine Geste an. K = Stationen [Sekunde, Haltung] wie in kern.js, m ist dabei immer die Hand, die droht. zusatz(v, P, z) bewegt nach. kern = so lange braucht sie, bis man sie versteht. nah = so viel Platz muss davor sein, lange = so viel mehr als die Waffe lang ist.
// Prüfen: ?droh=<id> oder ?droh=alle (jede Pause eine Geste) · M.natur.drohen.stelle(a, id) beginnt sofort. Schützen und Werfer drohen nicht, ihre Arme gehören bogen.js. Liest nur, nichts steht am Kämpfer. Alle Zahlen sind Vorschläge (Regel 11).
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||!N.koennen||!N.mut||N.drohen)return;
const K=N.kern,PI=Math.PI,VOLL=2,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},auf=(v,a,d)=>sanft((v-a)/d),zwischen=(v,a,b,d=.12)=>auf(v,a,d)*(1-auf(v,b-d,d)),welle=(v,f)=>Math.sin(2*PI*f*v);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
const wer=a=>M.s.battle.id+'|'+a.id+'|'+(a.g.name||'')+Math.round((a.g.weight||0)*10+(a.g.height||0)*100)+M.weapon(a).id;/* Kennung für den Darstellungszufall */
const P0={pause:[.5,.4],anfang:.85/* beim ersten Aufeinanderzugehen */,ruhe:4,ruheAlle:1.6,antwort:.55,wartet:[.42,.7]};

// ══════ Rolle der Hände ══════
const gesund=(a,s)=>['s','ua','fa','h'].every(k=>{const p=a.g.body[s+k];return!(p&&(p.missing||p.fracture))});
function rolle(z){const w=z.w,a=z.a,fist=w.id==='fist',schild=!w.twoHand&&!!M.usableShield?.(a),T=K.spitze(w),links=w.hand==='l'&&!w.twoHand,frei=!fist&&!schild&&!links&&z.arm.l&&z.arm.r;return{fist,schild,links,T,lang:T>54,frei,zwei:!!w.twoHand&&z.arm.l&&z.arm.r,klinge:['dagger','short','gladius','long','greatsword','axe'].includes(w.id)}}
// Solange die hintere Hand droht: Kurze Waffen hängen locker nach vorn unten, die Spitze über dem Sand. Lange stehen aufrecht neben ihm, auch die kurzen, wenn der Gegner nah ist. So bleiben Gesicht und Hals frei
const ruht=(R,P,z)=>{const u=R.lang?0:sanft((z.abstand-R.T-26)/14),l=P.l||0,t=P.t||0,h=32-t,w=Math.asin(kl((h-9)/Math.max(26,R.T),.1,.9));return{h:[zw(19,14,u)+l*.45,zw(R.lang?-41:-37,-32,u)+t*.6],w:zw(-1.5,w,u)}};
// Hände verteilen: P.m = drohende Hand, wS = Winkel der Waffe, falls sie darin liegt
function haende(z,P,R,wS=-1.2,q={}){const h=P.m,l=P.l||0,t=P.t||0;
 if(R.fist){P.o=q.o||[8+l*.7,-43+t*.6];if(q.vorn)P.vorn=true;return P}
 if(R.frei&&!q.waffe){const r=ruht(R,P,z);P.m=r.h;P.w=r.w;P.o=h;P.vorn=true;P.s=7;return P}
 P.w=wS;if(R.zwei)P.o=[h[0]-9*Math.cos(wS),h[1]-9*Math.sin(wS)];else if(R.schild){const S=N.schild&&N.schild.trage(z,Object.assign({},P,{o:[18,-48]}),0);P.o=S&&S.o||[18,-48];if(S){P.sb=S.sb;P.sq=S.sq;P.sv=S.sv}if(q.schild){P.o=[P.o[0]+q.schild[0],P.o[1]+q.schild[1]];P.sb=(P.sb||0)+(q.schild[2]||0)}}else P.o=[8+l*.7,-41+t*.6];return P}
// Die Waffe steckt nie im Gegner: steht er zu nah, geht die Hand zurück, dann zeigt sie steiler
function frei(z,P,R){if(R.fist||P.w===undefined||!P.m)return P;const platz=z.abstand-17-(P.x||0),v=P.m[0]+Math.cos(P.w)*R.T-platz;if(!(v>0))return P;P.m=[P.m[0]-Math.min(v,Math.max(0,P.m[0]-4)),P.m[1]];const c=(platz-P.m[0])/R.T;if(Math.cos(P.w)>c)P.w=(P.w>0?1:-1)*Math.acos(kl(c,-.2,1));return P}

// ══════ Die zwölf Gesten ══════
const ART=new Map(),st=o=>Object.assign({t:3,l:2,n:0,x:0,k:[0,0,0],r:[10,0,0],f:[-10,0,.05],m:[16,-44]},o);
const art=(id,q)=>ART.set(id,Object.assign({nah:46,kern:.8,geht:()=>true,wert:()=>1},q,{id,K:q.K.map(([s,o])=>[s*1000,st(o)])}));
const mitWaffe=R=>!R.fist,passt=(q,R,ab)=>ab>=q.nah&&!(q.lange&&!R.fist&&ab<R.T+q.lange);

// Waffe auf ihn richten: Arm lang, Klinge genau auf sein Gesicht, zwei kurze Stöße: du!
art('zeige',{titel:'Waffe auf ihn richten',dauer:1.5,kern:.7,nah:92,lange:44,geht:mitWaffe,wert:(m,s)=>1.1+.5*s,miene:()=>'angry',
 K:[[0,{}],[.28,{t:2,l:-1,n:-.02,k:[-.05,0,0],m:[8,-52]}],[.5,{t:3.5,l:7,n:.03,k:[.05,1,0],r:[13,0,0],m:[29,-54]}],[1.2,{t:3.5,l:7,n:.03,k:[-.03,1,0],r:[13,0,0],m:[29,-54]}],[1.5,{t:3,l:4,m:[22,-49]}]],
 haltung(z,v,P,R){const j=zwischen(v,.6,1.15,.08)*Math.max(0,welle(v-.6,3.4));P.m[0]-=5*(1-j)*auf(v,.5,.1)*(v<1.2?1:.4);P.l+=1.6*j;P.k[2]+=.9*j;return haende(z,P,R,-.95+.88*auf(v,.2,.26),{waffe:true})}});

// Daumen über den Hals: von der fernen Halsseite langsam herüber, am Ende ein Ruck. Der Ellbogen zeigt nach unten statt vors Gesicht
art('hals',{titel:'Daumen über den Hals',dauer:1.55,kern:.95,geht:R=>!R.zwei&&!R.lang,wert:(m,s)=>.9+.6*s,miene:v=>v<1?'focused':'angry',finger:v=>v>.18&&v<1.25?'daumen':null,
 K:[[0,{}],[.3,{t:2.5,l:0,n:-.02,k:[-.16,0,-.5],m:[-3,-51.5]}],[.42,{t:2.5,l:0,n:-.02,k:[-.18,0,-.5],m:[-4,-51.5]}],[.88,{t:2.5,l:-.5,n:-.03,k:[-.2,0,-.5],m:[9,-51.5]}],[1.0,{t:3,l:4,n:.02,k:[.08,1,.5],m:[24,-50]}],[1.3,{t:3,l:4,n:.02,k:[.1,1,.5],m:[24,-49]}],[1.55,{}]],
 haltung(z,v,P,R){const h=P.m.slice(),w=zwischen(v,.02,1.1,.24);haende(z,P,R,zw(-1.2,-2.95,w),{waffe:true});P.e={r:v<1.02?kl((h[0]-9-P.l)/5,-1,1):1};return P}});

// Auf den Schild schlagen: dreimal mit der flachen Klinge gegen den Rand, der Schild gibt nach
const SCH=[.38,.68,.98];
art('schild',{titel:'Auf den Schild schlagen',dauer:1.4,kern:.75,geht:R=>R.schild&&!R.lang,wert:()=>2.2,miene:v=>v>.3&&v<1.15?'shout':'angry',
 K:[[0,{}],[.24,{t:3.5,l:1,k:[.05,0,0],m:[5,-54]}],[1.1,{t:4,l:2,n:.01,k:[.06,1,0],m:[5,-54]}],[1.4,{}]],
 haltung(z,v,P,R){let hin=0,ruck=0;for(const s of SCH){const d=v-s;if(d>-.15&&d<=0)hin=Math.max(hin,((d+.15)/.15)**2);else if(d>0&&d<.2)hin=Math.max(hin,1-sanft(d/.17));if(d>0)ruck+=Math.exp(-13*d)*Math.cos(d*36)}const an=auf(v,.02,.22)*(1-auf(v,1.12,.25));
  P.m=[P.m[0]+5*hin*an,P.m[1]+4.5*hin*an];P.l+=1.8*hin;P.k[2]+=1.3*ruck;P.t+=.8*ruck;return haende(z,P,R,zw(-1.2,zw(-1.45,-.12,hin),an),{schild:[(-2.4*ruck)*an,1.2*ruck*an,-.09*ruck*an]})}});

// Brust trommeln: bloße Fäuste im Wechsel, sonst die eine Faust
art('brust',{titel:'Auf die Brust trommeln',dauer:1.5,kern:.75,geht:R=>R.fist||!R.zwei&&!R.lang,wert:(m,s,R)=>R.fist?2:.9,miene:v=>v>.25&&v<1.3?'shout':'angry',
 K:[[0,{}],[.26,{t:1,l:-2,n:-.04,k:[-.12,0,-.8],r:[12,0,0],f:[-12,0,0],m:[12,-45]}],[1.2,{t:1,l:-3,n:-.05,k:[-.2,0,-1],r:[12,0,0],f:[-12,0,0],m:[12,-45]}],[1.5,{}]],
 haltung(z,v,P,R){const an=zwischen(v,.2,1.28,.12),b=welle(v,3.1),h1=Math.max(0,b),h2=Math.max(0,-b),x=P.l+7;P.k[2]+=.7*an*Math.abs(b);P.l-=.8*an*Math.abs(b);
  P.m=[zw(P.m[0],x+14*h1,an),zw(P.m[1],-44-4*h1,an)];return haende(z,P,R,zw(-1.0,-.7-.15*h1,an),{waffe:true,o:[zw(9,x-1+14*h2,an),zw(-44,-42-4*h2,an)],vorn:an>.02})}});

// Heranwinken: Arm lang, die Hand holt ihn dreimal her. Mit Schild winkt die Klinge
art('winke',{titel:'Heranwinken',dauer:1.5,kern:.8,nah:58,wert:(m,s)=>.6+1.5*m,miene:v=>v>.35?'happy':'focused',finger:v=>v>.15&&v<1.3?'offen':null,
 K:[[0,{}],[.3,{t:2,l:0,n:-.02,k:[-.12,0,0],f:[-11,0,0],m:[23,-49]}],[1.25,{t:2,l:-1,n:-.03,k:[-.18,0,0],f:[-11,0,0],m:[23,-49]}],[1.5,{}]],
 haltung(z,v,P,R){const an=zwischen(v,.28,1.28,.1),c=(1-Math.cos(2*PI*3*(v-.3)))/2*an;P.m[0]-=8*c;P.m[1]-=5.5*c;P.k[0]-=.09*c;P.k[2]-=.7*c;P.l-=.8*c;return haende(z,P,R,zw(-1.05,-.62-.75*c,auf(v,.05,.22)*(1-auf(v,1.28,.2))),{waffe:!R.frei})}});

// Ausspucken: holt es hoch, dann wirft er den Kopf vor
const SPUCK=.52;
art('spuck',{titel:'Ausspucken',dauer:1.2,kern:.65,nah:54,wert:()=>.9,miene:v=>v<SPUCK-.05?'focused':v<SPUCK+.14?'shout':'angry',
 K:[[0,{}],[.36,{t:2,l:-3,n:-.05,k:[-.32,-1,-.5],m:[15,-39]}],[.52,{t:4.5,l:8,n:.06,k:[.26,2,1.5],m:[17,-34]}],[.72,{t:4,l:6,n:.05,k:[.2,1.5,1],m:[17,-35]}],[1.2,{t:3,l:2,k:[-.08,0,0],m:[15,-43]}]],
 haltung(z,v,P,R){return haende(z,P,R,-.95,{waffe:true})}});

// Fäuste ballen: tief, gespannt, zitternd, dann stößt er sie einmal nach unten
art('faeuste',{titel:'Fäuste ballen',dauer:1.35,kern:.7,geht:R=>R.fist||(R.frei||R.schild)&&!R.lang,wert:(m,s,R)=>R.fist?1.8:.8,miene:()=>'angry',
 K:[[0,{}],[.24,{t:4.5,l:4,n:.02,k:[.18,1.5,2],r:[13,0,0],f:[-13,0,.1],m:[16,-30]}],[.62,{t:5.5,l:4.5,n:.025,k:[.22,1.5,2.6],r:[13,0,0],f:[-13,0,.1],m:[15,-29]}],[.76,{t:3,l:3,n:0,k:[.02,1,.5],r:[13,0,0],f:[-13,0,.1],m:[23,-49]}],[1.1,{t:3.5,l:3.5,n:.01,k:[.06,1,1],r:[13,0,0],f:[-13,0,.1],m:[22,-49]}],[1.35,{}]],
 haltung(z,v,P,R){if(R.frei){/* die leere Hand: Faust vor ihm, dann hebt er sie */P.m[0]=Math.max(P.m[0],21);P.m[1]-=9*(1-auf(v,.62,.12))}const an=zwischen(v,.16,1.15,.12),b=an*Math.sin(v*71),c=an*Math.sin(v*59+1),zu=auf(v,.62,.12)*(1-auf(v,1.1,.2)),kn=Math.exp(-14*Math.max(0,v-.76))*(v>.76?1:0);/* erst tief gespannt, dann schlägt er sie zusammen */P.m[0]+=.7*b-2.5*kn;P.m[1]+=.7*c;P.k[1]+=.3*b;P.k[2]+=1.2*kn;return haende(z,P,R,zw(-1.0,-1.35,zu)+.03*b,{o:[zw(P.l+13,P.m[0]-8,zu)+2.5*kn-.6*c,zw(-31,-48,zu)+.7*b],vorn:an>.02})}});

// Brüllen: lädt auf, dann der ganze Oberkörper nach vorn, Arme auseinander
art('bruell',{titel:'Brüllen',dauer:1.45,kern:.75,nah:54,wert:(m,s)=>1.3-.5*s,miene:v=>v<.3?'focused':v<1.25?'shout':'angry',
 K:[[0,{}],[.3,{t:1.5,l:-4,n:-.05,k:[-.22,-1,0],m:[9,-42]}],[.48,{t:5.5,l:9,n:.08,k:[-.12,3,1],r:[14,0,0],f:[-13,0,.2],m:[24,-38]}],[1.12,{t:6,l:10,n:.085,k:[-.16,3.2,1],r:[14,0,0],f:[-13,0,.2],m:[24,-37]}],[1.45,{}]],
 haltung(z,v,P,R){const an=zwischen(v,.42,1.2,.1),b=an*Math.sin(v*83);P.k[1]+=.45*b;P.k[0]+=.018*b;P.l+=.3*b;P.m[0]+=.7*b;P.m[1]+=.5*b;return haende(z,P,R,zw(-1.0,-.92,an)+.02*b,{waffe:true,o:[zw(8,-16,an)+P.l*.4,zw(-42,-31,an)]})}});

// Auf den Boden zeigen: hier wirst du liegen. Zwei Stiche nach unten, dann schaut er wieder auf
art('boden',{titel:'Auf den Boden zeigen',dauer:1.5,kern:.8,nah:64,wert:(m,s)=>.7+.5*s+.4*m,lange:26,miene:()=>'angry',finger:v=>v>.15&&v<1.3?'zeig':null,
 K:[[0,{}],[.32,{t:4,l:6,n:.04,k:[.22,1,1],r:[13,0,0],m:[22,-28]}],[.9,{t:4,l:6,n:.04,k:[.2,1,1],r:[13,0,0],m:[22,-28]}],[1.05,{t:3.5,l:5,n:.03,k:[-.06,1,0],r:[13,0,0],m:[22,-29]}],[1.3,{t:3.5,l:5,n:.03,k:[-.08,1,0],r:[13,0,0],m:[22,-29]}],[1.5,{}]],
 haltung(z,v,P,R){const an=zwischen(v,.3,.95,.08),b=(1-Math.cos(2*PI*3.3*(v-.3)))/2*an;P.m[1]-=6*b;P.m[0]-=1.5*b;if(v>.05&&v<1.35)P.e={r:.25,l:.25};const tief=Math.asin(kl((-P.m[1]-5-P.t)/Math.max(24,R.T),.1,.92));return haende(z,P,R,zw(-1.1,tief,auf(v,.05,.26)*(1-auf(v,1.28,.2))),{waffe:true})}});

// Klinge ablecken: die Klinge steht vor dem Gesicht, die Zunge fährt daran hoch, dann ein Grinsen
art('leck',{titel:'Klinge ablecken',dauer:1.55,kern:1,geht:R=>R.klinge&&!R.links,wert:(m,s)=>.35+.7*m,miene:v=>v<.3?'focused':v<1.05?'happy':'laugh',zunge:[.34,1.05],
 K:[[0,{}],[.34,{t:2,l:-1,n:-.02,k:[.08,1.5,0],m:[14,-44]}],[1.0,{t:2,l:-1,n:-.03,k:[-.14,1.5,-.6],m:[14,-35]}],[1.2,{t:2.5,l:0,n:-.02,k:[-.1,0,0],m:[18,-40]}],[1.55,{}]],
 haltung(z,v,P,R){return haende(z,P,R,zw(-1.0,-1.5,zwischen(v,.02,1.25,.26)),{waffe:true})}});

// Auslachen: wirft den Kopf zurück, der Bauch hüpft
art('lach',{titel:'Auslachen',dauer:1.6,kern:.7,wert:(m,s)=>.3+1.6*m,miene:()=>'laugh',finger:v=>v>.75&&v<1.45?'zeig':null,
 K:[[0,{}],[.28,{t:2,l:-4,n:-.06,x:1,k:[-.34,-.5,0],m:[10,-39]}],[.7,{t:2,l:-4,n:-.06,x:1,k:[-.36,-.5,0],m:[10,-39]}],[.9,{t:3.5,l:5,n:.03,k:[.1,1,.5],m:[24,-48]}],[1.35,{t:3.5,l:5,n:.03,k:[.08,1,.5],m:[24,-48]}],[1.6,{}]],
 haltung(z,v,P,R){const an=zwischen(v,.15,1.5,.12),b=Math.abs(welle(v,2.6));P.t+=2*an*b;P.k[2]+=1.3*an*b;P.l+=1.1*an*(b-.5);P.m[1]+=1.4*an*b;return haende(z,P,R,zw(-1.25,-.5,zwischen(v,.72,1.5,.2)),{o:[7+P.l*.5,-38+1.4*an*b],vorn:v<.72&&v>.1})}});

// Kopf schütteln: Waffe sinkt, er schaut ihn an und verneint langsam
art('kopf',{titel:'Kopf schütteln',dauer:1.4,kern:.75,wert:(m,s)=>.4+1.1*s+.4*m,miene:v=>v<.9?'focused':'happy',
 K:[[0,{}],[.28,{t:1.5,l:0,n:-.015,k:[.1,0,.5],m:[14,-38]}],[1.15,{t:1.5,l:-.5,n:-.02,k:[.06,0,.3],m:[14,-38]}],[1.4,{}]],
 haltung(z,v,P,R){const an=zwischen(v,.22,1.2,.14),b=an*welle(v-.22,2.1);P.k[0]+=.13*b;P.k[1]+=2.7*b;P.l-=.5*b;return haende(z,P,R,-1.3,{waffe:true})}});

// ══════ Wann ist Pause? ══════
const da=x=>x&&!x.down&&!x.surrendered&&!(x.g&&x.g.dead)&&!(x.fallTimer>0),BEGINN=new Set(['idle','guard','move','circle','flank']),LAEUFT=new Set([...BEGINN,'retreat']);
const uhr=()=>M.battleTempo||.7;/* die Uhr der Figuren läuft im Kampf langsamer, Gesten laufen in echter Zeit */
const mensch=a=>a.g&&a.g.body&&a.g.appearance&&!a.lion&&!a.rex&&!a.hahn&&!a.dog&&!a.D&&!a.riemen;
const zielVon=a=>{const t=a.target,id=t&&t.id||t;return id==null?null:M.s.battle.actors.find(x=>x.id===id)||null};
const holtAus=x=>x.wind>0||x.pendingStrike||x.swing>0||x.shieldBashTimer>0||x.kickTimer>0;
// Wer taumelt, stolpert oder sich zurücklehnt (FS15, gleichgewicht.js) oder gerade kurz jubelt (JB6, jubel/kurz.js), droht nicht
const wankt=z=>['gleich-taumeln','gleich-stolpern','gleich-lehnen','jubel-kurz'].some(id=>{const q=K.zuege.get(id);if(!q||K.aus[id])return false;const r=q.gilt(z);return r!==false&&r!=null});
// Darf die Geste in diesem Augenblick stehen? Das wird in jedem Bild gefragt
function pause(z){const a=z.a,b=M.s.battle;if(!mensch(a)||z.w.ammo||b.finale||b.result||!LAEUFT.has(a.state)||holtAus(a)||z.block||a.block||a.guardTime>0||a.blockFlash>0||a.warCry>0||a.shoutTimer>0||a.stun>0||a.blindTimer>0||a.surrendered||a.reach||M.woundCare?.(a)?.holding)return null;
 if(z.schlag&&!(z.schlag.traf&&z.schlag.nach>.26)||z.treffer&&z.treffer.seit<(z.treffer.geblockt?.45:.7)||z.fs27||N.parade&&N.parade.offen(a))return null;if(a.moveSpeed>128)return null;if(z.w&&z.arm&&wankt(z))return null;const g=zielVon(a);if(!da(g)||z.abstand<36||z.abstand>430)return null;
 for(const x of b.actors)if(x.team!==a.team&&!x.down&&x.target!=null&&(x.target.id||x.target)===a.id&&holtAus(x)&&Math.hypot(x.x-a.x,x.y-a.y)<170)return null;return g}
// Wie lange dauert die Pause noch, in echten Sekunden? Nur geschätzt aus der Abklingzeit, die der Kampf schon kennt. Ist sie abgelaufen und er zögert trotzdem schon eine Weile, zögert er meist noch etwas (12 Kämpfe ausgezählt)
const rest=(a,d,seit)=>a.cool>.12?Math.max(0,a.cool-(d>150?.35:0))/(M.combatStepRate||1.12)/uhr():seit>.35?.6:0,EILE=1.35;/* so viel schneller läuft eine Geste höchstens, wenn die Pause kurz ist */

// ══════ Wer droht, und wie? ══════ LISTE je Kämpfer: [{id, ab, bis}] nach der Uhr der Figur, damit eine Wiederholung dasselbe zeigt
const WER=new WeakMap(),stand=a=>{let S=WER.get(a);if(!S)WER.set(a,S={L:[],t:-1e9,nr:0,pause:false,zuletzt:-1e9,ende:-1e9,b:M.s.battle});return S};let alle={b:null,t:-1e9};
const laeuft=(b,t)=>{let n=0;for(const x of b.actors){const S=WER.get(x);if(S&&S.nun&&S.b===b&&Math.abs(S.t-t)<.2)n++}return n};
function waehle(z,R,m,s,frist,gut){const a=z.a,S=stand(a),alt=S.L.slice(-3).map(e=>e.id);if(N.regie&&!D.immer)alt.push(...N.regie.gesehen())/* FS40 */;let W=0;const L=[];for(const q of ART.values()){if(gut&&!gut.includes(q.id)||alt.includes(q.id)||!q.geht(R)||!passt(q,R,z.abstand)||q.kern/EILE>frist*1.15)continue;const w=Math.max(0,q.wert(m,s,R));L.push([q,w]);W+=w}if(!L.length)return null;let x=hash(wer(a)+'|droh|'+S.nr)*W;for(const[q,w]of L)if((x-=w)<=0)return q;return L[L.length-1][0]}
const beginne=(S,q,t,mehr)=>{S.nun=Object.assign({id:q.id,ab:t,bis:t+q.dauer/(mehr&&mehr.eil||1)*uhr(),nr:++S.nr},mehr);S.L.push(S.nun);if(S.L.length>12)S.L.shift();S.zuletzt=t;return S.nun};
const schluss=(S,t)=>{if(S.nun){S.nun.bis=Math.min(S.nun.bis,t);S.ende=t;S.nun=null}};
const ANTWORT={hals:['lach','kopf','winke','spuck','faeuste'],lach:['bruell','faeuste','zeige','hals','spuck'],winke:['kopf','lach','winke','bruell','zeige'],default:['kopf','lach','winke','spuck','faeuste','zeige','bruell','schild','brust']};
// FS40 (ausdruck.js): zugleich höchstens zwei große Gesten im Bild, nicht zu oft, in großen Kämpfen nur nah an der Kamera
const darf=(a,art,q)=>{const R=N.regie;if(!R||D.immer||D.wunsch)return true;if(!R.darf(a,art))return false;R.nimm(a,art,q.id);return true};
function frage(z){const a=z.a,b=M.s.battle,t=z.t,S=stand(a);if(S.b!==b){WER.delete(a);return frage(z)}if(alle.b!==b)alle={b,t:-1e9};
 if(t<S.t-1e-6){/* Wiederholung: nur zeigen, was da war */return S.L.find(e=>t>=e.ab&&t<e.bis)||null}
 const luecke=t-S.t>.2;S.t=t;if(luecke)schluss(S,t);const g=pause(z);if(!g){schluss(S,t);S.pause=false;S.pAb=null;return null}if(S.pAb==null)S.pAb=t;
 if(S.nun){if(t<S.nun.bis)return S.nun;schluss(S,t);return null}
 const m0=z.mut,H=N.haltung,m=H?H.sicher(m0):N.mut.sicher(m0),angst=H?H.angst(m0):N.mut.angst(m0),s=z.koennen?z.koennen.r.s:.5,R=rolle(z),frist=rest(a,z.abstand,(t-S.pAb)/uhr()),eil=q=>kl(q.kern/Math.max(.1,frist),1,EILE);
 // Antwort auf eine Geste des Gegners
 const G=WER.get(g),e=G&&G.b===b&&G.nun;if(e&&!e.antwort&&e.beantwortet!==a.id&&zielVon(g)===a&&BEGINN.has(a.state)&&!D.stumm){const x=hash(wer(a)+'|antwort|'+g.id+e.nr);if((G.t-e.ab)/uhr()>zw(P0.wartet[0],P0.wartet[1],x)){e.beantwortet=a.id;if((D.immer||hash(wer(a)+'|ja|'+g.id+e.nr)<P0.antwort*(1+.4*m)*(1-angst))&&t-S.ende>1){const q=waehle(z,R,m,s,Math.max(frist,.75),ANTWORT[e.id]||ANTWORT.default);if(q&&laeuft(b,t)<VOLL&&darf(a,'antwort',q))return beginne(S,q,t,{antwort:true,eil:eil(q)})}}}
 if(S.pause)return null;if(!BEGINN.has(a.state)||frist<.42)return null;
 S.pause=true;S.wurf=(S.wurf||0)+1;const w=D.wunsch,anfang=b.time<5&&!S.nr;if(!D.immer&&(t-S.zuletzt<P0.ruhe*uhr()||t-alle.t<P0.ruheAlle*uhr()))return null;if(laeuft(b,t)>=(D.immer?VOLL:1))return null;
 const p=D.immer?1:(anfang?P0.anfang*(.45+.55*m+.2*(1-s)):P0.pause[0]+P0.pause[1]*m)*(1-angst);if(hash(wer(a)+'|pause|'+S.wurf)>=p)return null;
 const q=w&&ART.has(w)?(ART.get(w).geht(R)&&passt(ART.get(w),R,z.abstand)?ART.get(w):null):waehle(z,R,m,s,frist);if(!q||!darf(a,'droh',q))return null;alle.t=t;return beginne(S,q,t,{eil:eil(q)})}

const lauf35=(e,t)=>(t-e.ab)/uhr()*(e.eil||1);
function haltung(z){const e=z.fs35,q=ART.get(e.id),v=lauf35(e,z.t),R=rolle(z),p=K.kurve(q.K,v*1000),s=z.koennen?z.koennen.r.s:.5,g=zw(1.25,.8,s)/* der Anfänger übertreibt, der Veteran spart */,P={};for(const k in p)P[k]=Array.isArray(p[k])?p[k].slice():p[k];
 P.n*=g;P.k[0]*=g;P.l=2+(P.l-2)*g;if(s<.35)P.k[1]+=.5*(1-s)*Math.sin(v*13);return frei(z,q.haltung(z,v,P,R),R)}
// Rang über Schlag und Getroffensein: deren Ausläufer dauern oft bis zum nächsten Schlag, dort ist die meiste Pause. Der Treffer selbst und die ersten Augenblicke danach gehören ihnen (pause)
K.zug('drohen',{rang:32,weich:.2,lauf:true,ellbogen:true,ziel:false,ausdruck:false,eigenerSchild:true,
 imLauf(z,P){const arme={};for(const k of['m','o','w','vorn','s','e','sb','sq','sv'])if(P[k]!==undefined)arme[k]=P[k];const d=v=>[0,0,v];return{arme,farbe:{t:d(0),l:d((P.l-2)*.5),n:d(P.n*.5),x:d(0),k:P.k,r:d(0),f:d(0),sch:0,um:0,arme:null}}},
 gilt(z){if(D.aus)return false;const e=z.fs35=frage(z);return e?{key:e.id+e.nr,links:rolle(z).links}:false},haltung});

// ══════ Anschlüsse in arena.js ══════
const nun=a=>{const S=WER.get(a);if(!S||S.b!==M.s.battle)return null;const B=K.von(a);return B&&B.nun.zug==='drohen'&&S.nun?{e:S.nun,q:ART.get(S.nun.id),v:lauf35(S.nun,B.nun.t),B}:null};
const miene=a=>{const n=nun(a);return n&&n.v>.1&&n.q.miene?n.q.miene(n.v):null};
// Beim Zweihänder lässt die hintere Hand los und kommt weich zurück: 1 = am Griff, 0 = frei
const GRIFF=new WeakMap();
function griff(a){const B=K.von(a);if(!B)return 1;const t=B.nun.t,n=nun(a);let q=GRIFF.get(a);if(!q){if(!n)return 1;GRIFF.set(a,q={t,g:1})}const los=n&&B.A&&B.A.vorn,d=t-q.t;if(!(d>=0&&d<.25))q.g=los?0:1;else q.g=kl(q.g+(los?-d/.07:d/.13),0,1);q.t=t;return sanft(q.g)}
// Finger, Daumen und Zunge: gleich nach der Hand gerufen, also auf derselben Ebene
function hand(a,side,rc,e,h,haut){const n=nun(a);if(!n)return;const{q,v,B}=n,w=M.weapon(a),nah=side==='r',frei=!!(B.A&&B.A.vorn&&w.id!=='fist'),waffe=w.id!=='fist'&&!frei;
 if(q.zunge&&nah&&!B.c.hinten&&v>q.zunge[0]&&v<q.zunge[1]&&B.kp){const u=(v-q.zunge[0])/(q.zunge[1]-q.zunge[0]),x=B.kp[0]+4,y=B.kp[1]+5,l=Math.max(1,h.x+.5-x)*Math.min(1,Math.sin(PI*u)*2.4),hoch=1.6-3.6*u;rc(x,y-1.1,l,2.6,'#22150c');rc(x+l-2.2,y-1.1+hoch,3.4,3,'#22150c');rc(x,y-.5,l,1.5,'#c9545a');rc(x+l-1.6,y-.5+hoch,2.2,1.8,'#e58789')}
 const f=q.finger&&q.finger(v);if(!f||(frei?nah:!nah)||waffe&&f!=='daumen')return;const dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 if(f==='zeig'){for(const[b,c]of[[3.4,'#22150c'],[2,haut]])for(let i=0;i<7;i++)rc(h.x+ux*(3+i*.9)-b/2,h.y+uy*(3+i*.9)-b/2,b,b,c)}
 else if(f==='offen'){const qx=-uy,qy=ux;for(const[b,c]of[[3.4,'#22150c'],[2,haut]])for(let j=0;j<4;j++)for(let i=0;i<5;i++){const s=(j-1.5)*(1.5+i*.28);rc(h.x+ux*(2.4+i)+qx*s-b/2,h.y+uy*(2.4+i)+qy*s-b/2,b,b,c)}}
 else{rc(h.x-2.6,h.y-8.4,4,6,'#22150c');rc(h.x-1.7,h.y-7.6,2.2,5.4,haut)}}

// ══════ Was dabei fliegt ══════ Spucke in den Sand, Atem beim Brüllen. Aus der Uhr gerechnet, der Ort wird einmal gemerkt
function fliegt(c,unten){const b=M.s.battle;if(!b)return;for(const a of b.actors){const S=WER.get(a);if(!S||S.b!==b)continue;const e=S.L[S.L.length-1],B=e&&K.von(a);if(!e||!B||e.id!=='spuck'&&e.id!=='bruell')continue;const v=lauf35(e,B.nun.t),gr=(a.g.height||180)/180*1.14*(a.renderScale||1);
  if(e.id==='spuck'){if(v<SPUCK||v>5||lauf35(e,e.bis)<SPUCK)continue;if(!e.ort){const k=K.stelle(a,'head');if(!k)continue;e.ort=[k.x+(Math.cos(a.a||0)>=0?6:-6)*gr,k.y+4*gr,Math.cos(a.a||0)>=0?1:-1,a.y+(B.vy||0)+2]}const[x,y,r,bo]=e.ort,T=.34,u=(v-SPUCK)/T,weit=25*gr;
   if(u<1){if(unten)continue;for(let i=0;i<4;i++){const q=u-i*.07;if(q<0)continue;const g=(i?2:3.4)*gr*.8;c.fillStyle=i?'#e9f0ea':'#fbfffb';c.fillRect(x+r*weit*q-g/2,y+(bo-y)*(q*q*.8+q*.2)-g/2,g,g)}}
   else if(unten){c.globalAlpha=.55*kl((5-v)/1.5,0,1);c.fillStyle='#8f7348';c.fillRect(x+r*weit-3*gr,bo-1*gr,6*gr,2*gr);c.fillRect(x+r*weit-1.6*gr,bo-1.8*gr,3.6*gr,3.4*gr);c.globalAlpha=1}}
  else if(!unten&&S.nun===e&&v>.5&&v<1.15&&!B.c.hinten){const k=K.stelle(a,'head');if(!k)continue;const r=Math.cos(a.a||0)>=0?1:-1;for(let i=0;i<5;i++){const u=((v-.5)*3.2+i*.2)%1,s=hash(a.id+i+Math.floor((v-.5)*3.2+i*.2))-.5;c.globalAlpha=.75*(1-u);c.fillStyle='#f6f8ee';c.fillRect(k.x+r*(9+13*u)*gr,k.y+(3+s*13*u+4*u*u)*gr,1.5*gr,1.5*gr)}c.globalAlpha=1}}}
for(const[n,unten]of[['battleOverlay',0],['battleUnderlay',1]]){const o=M[n];M[n]=function(c){const r=o&&o.apply(this,arguments);if(!D.aus)try{c.save();fliegt(c,unten);c.restore()}catch(e){D.aus=e;console.error('FS35 abgeschaltet:',e)}return r}}
// Wer droht, wird in jedem Bild frisch gemalt, nicht 15-mal je Sekunde aus dem Zwischenspeicher
if(M.fallFx&&M.fallFx.busy){const b0=M.fallFx.busy;M.fallFx.busy=function(a){return !!nun(a)||b0.apply(this,arguments)}}
const D=N.drohen={arten:ART,passt,P:P0,wunsch:null,immer:false,stumm:false,aus:null,miene,griff,hand,von:nun,rolle,pause,haende,platz:frei/* beide für angst.js, FS38 */,stelle(a,id){const B=K.von(a),S=stand(a);S.b=M.s.battle;schluss(S,B?B.nun.t:0);const e=beginne(S,ART.get(id),B?B.nun.t+1e-4:0);S.pause=true;S.t=e.ab;return e},vergiss(a){WER.delete(a);GRIFF.delete(a)}};
{let q=location.search;try{q+='&'+window.parent.location.search.slice(1)}catch(e){}const w=/[?&]droh=([a-z]+)/.exec(q);if(w){D.immer=true;if(ART.has(w[1]))D.wunsch=w[1]}}
})();
