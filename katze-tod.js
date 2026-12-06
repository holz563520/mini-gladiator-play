'use strict';
// WAS DIE DATEI TUT: TOD DER KATZE, eigene Sterbe-Nahaufnahme, wenn eine Katze in der Arena stirbt (Katzen KA6d, 01.12.2026; kind 'catDeath' an TIER_SHOTS, Muster Bär B6d)
// =====================================================================================================
// · TIER_SHOTS.play({kind:'catDeath', cat:katze, attacker:töter|null, who, cause}) (cat = die Kämpferin aus KATZE_KAMPF). Solange sie läuft, steht die Kampfzeit.
// · Echtes Tier als Maßstab: eine tödlich getroffene Großkatze bricht nicht wie ein Brett zusammen. Sie steht noch, schwankt, der Kopf sinkt, sie hechelt mit
//   offenem Maul, Blut kommt aus dem Maul, die Ohren fallen zur Seite; dann geben die Hinterläufe nach, sie sackt auf Bauch und Brust (Sand stiebt) und rollt
//   auf die Seite, der Kopf liegt im Sand. Die Flanke hebt sich noch einige Male, immer flacher; die Beine rudern zweimal (Laufbewegung im Sterben), die
//   Schwanzspitze zuckt zuletzt; ein letzter tiefer Atemzug mit Blutnebel, dann Stille. Katzen sterben mit offenen Augen: das Auge bleibt offen und wird
//   stumpf, die Zunge rutscht zwischen die Zähne, die Lache unter dem Kopf wächst.
// · Bild: die echte Katze aus KATZE.draw in Farben und Muster ihrer Sorte (TIER_SHOTS.catView, wie KA6a–c), mit allen Wunden aus der Arena; Haltungswechsel
//   Stand → Liegen → Seitenlage über KATZE.setMode (kein Sprung, schwere Katzen langsamer). Atmen als leichtes Stauchen des Katzenbilds (ganze Rasterkästchen);
//   nach dem letzten Atemzug steht die Zeit des Zeichners still (kein Atmen, kein Schwanzspiel mehr). Maßstab einmal je Aufnahme ausgemessen (Umriss im Stand
//   und in der Seitenlage gelesen): die ganze Katze passt ins Bild.
// · Einblendung wie KA6a–c: Kopfbild, Name, Todesursache, Titel und Satz je Töter (Mensch, Hund, Katze, Bär, verblutet), Englisch mit schwarzem Humor.
// · Auslösen: katze-kampf.js ruft K.deathShot(katze, töter) im Bild des Todes; die Nahaufnahme kommt nach dem Trefferweg (queueMicrotask) und entfällt,
//   wenn schon eine tödliche Nahaufnahme dieser Katze läuft oder wartet (KA6a „Mensch verletzt Katze“, KA6b „Tier gegen Katze“ mit kill).
//   Im Spiel (Phase E) gehört der Aufruf an die Stelle, an der die Katze stirbt.
// Notausschalter: ?katzeTod=0 (TIER_SHOTS.catDeathOff; auch ?katzeNah=0). Nur Darstellung, ändert keinen Kampfwert.
// =====================================================================================================
(()=>{
const T=window.TIER_SHOTS,C=window.KATZE,K=C?.K;if(!T||!C||!T.catView)return;
T.catDeathOff=false;try{const q=new URLSearchParams(location.search);if(q.get('katzeTod')==='0'||q.get('katzeNah')==='0')T.catDeathOff=true;}catch{}
const FW=160,FH=104,GY=80;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const mixC=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*cl(t)).toString(16).padStart(2,'0')).join('');};
const SOFT={willReadFrequently:true};let gOver=null,gCat=null;
const cvs=(c,w,h)=>{c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
const once=(e,k,at)=>e.ev[k]||e.t<at?false:(e.ev[k]=1);

// ---------------------------------------------------------------- Texte (Englisch, schwarzer Humor)
const whoOf=a=>!a?'none':a.katze||a.cat?'cat':a.bear?'bear':a.dog?'dog':a.lion||a.rex?'cat':'man';
const TITLE={man:['The cat is dead','Nine lives, all used'],dog:['The pack wins','Dogs one, cat nil'],cat:['Only one cat leaves','Fur flies, then stops'],bear:['The bear settles it','Paw beats paw'],none:['Bled out','Out of lives']};
const QUIP={man:['It took everything he had. The cat had nine of everything, just not ten.',"The crowd cheers. The cat's opinion is no longer requested."],
 dog:['The dogs finally caught the cat. Nobody told them what comes next.','Every dog has its day. This one cost three dogs.'],
 cat:['Two cats, one arena. The arithmetic was always cruel.','Family feud, settled with teeth.'],
 bear:['A bear does not play with cats. It ends them.','The heavier animal wins. Physics never takes a bribe.'],
 none:['No single blow did it. All of them did.','It walked on its own blood until there was nothing left to walk on.']};
const KNAME={dog:'the dogs',cat:'the other cat',bear:'the bear',man:''};
T.catDeathText=function(o){const b=o.cat||o.victim,who=o.who||whoOf(o.attacker),D0=b?.katze||b?.cat||{},sd=Math.abs((D0.seed||0)|0)+(o.attacker?.g?.name?.length||0),name=b?.g?.name||D0.name||'The cat';
 const kn=o.attacker?.g?.name||KNAME[who]||'';
 return {who,title:TITLE[who][sd%2],line1:name+' dies'+(kn?'. Killed by '+kn:' in the sand')+':',line2:o.cause||b?.g?.cause||'',line3:QUIP[who][(sd>>1)%2]};};
T.CAT_DEATH_KINDS=Object.keys(TITLE);

// ---------------------------------------------------------------- Aufbau
function actorOf(V,mode,wounds){const A=C.actor(V.D,mode);A.SH=V.SH;A.sabreBroken=V.brk||0;/* KA16b: Stumpf */A.facing=1;A.wounds=(wounds||[]).map(w=>({...w}));A.rate=1;return A;}
// Maßstab einmal ausmessen: Katze stehend und in der Seitenlage zeichnen und die Umrisse lesen (nur beim Aufbau, nie je Bild)
function fitOf(V,wounds){const W=520,H=300,k0=.5,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',SOFT);g.imageSmoothingEnabled=false;let x0=W,x1=0,y0=H;
 for(const m of ['stand','side']){g.clearRect(0,0,W,H);const A=actorOf(V,m,wounds);C.draw(g,A,W/2,H-40,k0,1,{time:0,noShadow:true,px:1/k0});const d=g.getImageData(0,0,W,H).data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;}}
 const w=Math.max(10,x1-x0),h=Math.max(10,H-40-y0),tw=128*cl(Math.pow((V.kg||190)/190,.12),.8,1.05),f=cl(Math.min(tw/w,60/h),.15,6);
 return {k:k0*f,cx:((x0+x1)/2-W/2)*f,w:w*f,h:h*f};}
const baseMake=T.make;
T.make=function(o){if(o.kind!=='catDeath')return baseMake.apply(this,arguments);
 const b=o.cat||o.victim,D0=b.katze||b.cat||b,V=T.catView(b),A=actorOf(V,'stand',b.wounds);let F;try{F=fitOf(V,b.wounds);}catch{F={k:.5,cx:0,w:110,h:50};}
 const heavy=cl((D0.weight||190)/200,.3,2),dur=.75+.35*heavy,tb=1.1,tr=tb+dur+.35,ts=tr+dur,tl=ts+1.7,TX=T.catDeathText(o),seed=Math.abs((D0.seed||Math.random()*1e5)|0);
 const e={kind:'catDeath',g:b.g,team:b.team,beast:{name:b.g?.name||D0.name||'The cat',kg:D0.weight||190,cat:true},cat:b,V,A,att:o.attacker||null,
  t:0,tb,tr,ts,tl,dur,len:tl+2.3,k:F.k,fit:F,bx:Math.round(80-F.cx),by:GY,seed,ev:{},parts:[],shake:0,flash:0,pool:0,
  preview:!!o.preview,onEnd:o.onEnd||null,...TX};
 try{e.portrait=T._catPortrait?.(b,V)||null;}catch{e.portrait=null;}
 return e;};
const snd=(e,k)=>{try{C.playSound?.(k,e.V.D);}catch{}};
function dust(e,x,y,n,up=1){for(let i=0;i<n;i++)e.parts.push({x:x+rnd(-7,7),y:y-rnd(0,2),vx:rnd(-.5,.5)*22,vy:-rnd(.2,1)*10*up,life:rnd(.5,1.2),s:Math.random()<.3?2:1,c:Math.random()<.5?'#7d6646':'#5a4630'});}

// ---------------------------------------------------------------- Zustand je Zeit
// st Stehen (schwankt), side Seitenlage erreicht, br Atmen (Stauchung), pad Rudern der Beine, glaze Auge stumpf, frz Zeit des Zeichners (steht nach dem Tod still)
function dstate(e){const t=e.t,last=t-e.tl,st=1-ease((t-e.tb)/.4),side=ease((t-e.tr)/e.dur),glaze=ease((last-.2)/.9);
 const amp=t<e.tl?.03*(1-.6*ease((t-e.ts)/1.6)):0,br=side*amp*Math.sin((t-e.ts)*Math.PI*2*.8)+(last>-.45&&last<.9?.05*Math.sin(cl((last+.45)/1.35)*Math.PI):0);
 const p1=t-e.ts-.25,p2=t-e.ts-.95,pad=Math.max(p1>0&&p1<.45?Math.sin(p1/.45*Math.PI):0,p2>0&&p2<.35?.6*Math.sin(p2/.35*Math.PI):0);
 const mouth=t<e.tr?.3+.16*Math.sin(t*7.5):t<e.tl?.22+.1*Math.sin(t*3)*(1-side*.5):.2+.22*Math.sin(cl((last+.45)/1.35)*Math.PI)*(last<.9?1:0);
 return {st,side,br,pad,glaze,last,mouth,sway:st*Math.sin(t*3.4)*1.3,frz:Math.min(t,e.tl+.7),tongue:ease((last-.3)/.8)*.55,lash:t<e.tl?(side>.5?.35*Math.max(0,Math.sin(t*7))*(1-ease((t-e.ts)/1.8)):0):last<.6?.25*Math.max(0,Math.sin(last*16)):0};}
function deathStep(e,dt){e.t+=dt;const t=e.t,A=e.A,mx=e.mx??e.bx+e.fit.w*.4,my=e.my??e.by-8;
 if(once(e,'pain',.25))snd(e,'pain');
 if(once(e,'buckle',e.tb)){C.setMode(A,'lie',e.tb);e.shake=.7;}
 if(once(e,'chest',e.tb+e.dur*.8)){e.shake=2.2;dust(e,mx-6,e.by,8,.6);}
 if(once(e,'roll',e.tr)){C.setMode(A,'side',e.tr);}
 if(once(e,'death',e.tr+.25))snd(e,'death');
 if(once(e,'flop',e.tr+e.dur*.75)){e.shake=2;dust(e,e.bx,e.by,10,.5);}
 if(once(e,'mist',e.tl+.3)){for(let i=0;i<10;i++)e.parts.push({x:mx,y:my,vx:rnd(4,22),vy:-rnd(2,12),life:rnd(.4,.9),s:1,c:Math.random()<.5?'#8d1c13':'#b8352a',blood:1});}
 e.pool=cl((t-e.tr)/2.8);e.shake*=Math.exp(-dt*5);
 for(const q of e.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.blood?40:14)*dt;q.vx*=Math.exp(-dt*2);q.life-=dt;if(q.blood&&q.y>e.by+1){q.y=e.by+1;q.vy=0;q.vx=0;}}e.parts=e.parts.filter(q=>q.life>0&&q.y<FH);
 return t<e.len;}

// ---------------------------------------------------------------- Zeichnen
// Hintergrund: dunkle Arenawand aus Stein, Sand; einmal je Aufnahme
function deathBg(e){if(e.bg)return e.bg;const c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const by=e.by;
 g.fillStyle='#0b0806';g.fillRect(0,0,FW,FH);
 for(let y=6;y<by-14;y+=7){const off=(y/7&1)*9;for(let x=-off;x<FW;x+=18){const n=hsh(x*.37+y*1.91+e.seed%17);R(g,x+1,y+1,16,5,mixC('#1c1612','#2a211a',n));R(g,x+1,y+5,16,1,'#100c09');}}
 for(let y=by-14;y<by;y++){g.fillStyle=mixC('#0b0806','#2e2216',(y-by+14)/14);g.fillRect(0,y,FW,1);}
 for(let y=by-1;y<FH;y++){const q=(y-by)/Math.max(1,FH-by);g.fillStyle=mixC('#3d2c1c','#6e5638',cl(q*1.4));g.fillRect(0,y,FW,1);}
 for(let i=0;i<70;i++)R(g,hsh(i*3.1)*FW|0,by+(hsh(i*7.7)*(FH-by))|0,1,1,i&1?'#7d6646':'#2f2216');
 return e.bg=c;}
// Lage des Auges und des Mauls (Kopfrahmen wie in katze.js: Auge bei rund 4,6 | −3,3, Maul vorn bei rund 7 | 1,5)
function headPt(Rg,SH,x,y,s,px,py){const hs=SH.headS||1,co=Math.cos(Rg.he)*hs,si=Math.sin(Rg.he)*hs,hy0=Math.min(Rg.hcy,-.25-6*hs);return [x+s*(co*px+si*py+Rg.hcx),y+s*(-si*px+co*py+hy0)];}
const VIG=new Map();
function vign(v){const key=v.toFixed(2);let c=VIG.get(key);if(c)return c;c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d'),G=g.createRadialGradient(FW/2,FH/2,Math.min(FW,FH)*.32,FW/2,FH/2,Math.max(FW,FH)*.7);
 G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,`rgba(0,0,0,${v})`);g.fillStyle=G;g.fillRect(0,0,FW,FH);if(VIG.size>12)VIG.clear();VIG.set(key,c);return c;}
function paintDeath(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,t=e.t,S=dstate(e),A=e.A,V=e.V;gOver=cvs(gOver,FW,FH);gCat=cvs(gCat,FW,FH);
 // Mimik: Kopf sinkt, Ohren fallen, Maul offen (hecheln), starrt ohne Blinzeln; im Liegen rudern die Pfoten (Krallen kommen), die Schwanzspitze zuckt
 A.over={he:-.16*S.st-.06*(1-S.st)*(1-S.side),ne:-.12*S.st,ear:-.45-.2*S.side,blink:-1,mouth:S.mouth,lip:.25*S.st,tongue:S.tongue,claws:S.pad,lash:S.lash,ax:S.pad*2.2*Math.sin(t*15),wx:S.pad*1.8*Math.sin(t*15+1.6)};
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;o.drawImage(deathBg(e),0,0);
 // Katze in eigener Ebene
 const q=gCat.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 const bx=Math.round(e.bx+S.sway),by=e.by,k=e.k,su=k*V.sz;let Rg=null;
 q.save();try{Rg=C.draw(q,A,bx,by,k,1,{time:S.frz,noShadow:true,px:1/k})||C.rig(A,S.frz);}finally{q.restore();}
 // Fackellicht von oben rechts (auch dunkles Fell wie beim Schwarzen Panther hebt sich von der Wand ab), wird mit dem Tod schwächer
 q.globalCompositeOperation='source-atop';const G=e.light||(e.light=(()=>{const g=q.createRadialGradient(150,10,4,120,40,120);g.addColorStop(0,'rgba(255,170,90,.17)');g.addColorStop(1,'rgba(255,140,60,0)');return g;})());
 q.globalAlpha=1-.5*S.glaze;q.fillStyle=G;q.fillRect(0,0,FW,FH);q.globalAlpha=1;q.globalCompositeOperation='source-over';
 if(S.glaze>0){q.globalCompositeOperation='source-atop';q.fillStyle=`rgba(8,6,10,${.28*S.glaze})`;q.fillRect(0,0,FW,FH);q.globalCompositeOperation='source-over';}
 const M0=Rg?headPt(Rg,V.SH,bx,by,su,7.2,1.6):[bx+e.fit.w*.4,by-8],E0=Rg?headPt(Rg,V.SH,bx,by,su,4.6,-3.3):null;e.mx=M0[0];e.my=M0[1];
 // Blutlache unter dem Kopf (wächst), Schatten, dann die Katze (atmet: Stauchung über dem Boden)
 if(e.pool>0){const cx=Math.round(M0[0]),rx=2+e.pool*15*cl(e.fit.w/110,.7,1.2),ry=Math.max(1,rx*.28);for(let y=-Math.ceil(ry);y<=Math.ceil(ry);y++)for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry);if(d>1||d>.75&&hsh(e.seed+x*5+y*11)<.5)continue;R(o,cx+x,e.by+1+y,1,1,d<.35?'#4a120d':'#5d1a12');}}
 o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round(e.bx-e.fit.w*.45),by-1,Math.round(e.fit.w*.9),2);
 const sq=1+S.br;o.save();o.translate(0,by);o.scale(1,sq);o.translate(0,-by);o.drawImage(gCat,0,0);o.restore();
 const yq=y=>by+(y-by)*sq;
 // Auge: im Leben ein Glanzpunkt, dann stumpf und grau (bleibt offen)
 if(E0){const ex=Math.round(E0[0]),ey=Math.round(yq(E0[1]));e.eye={x:ex,y:ey};if(S.glaze<.95)R(o,ex,ey,1,1,`rgba(255,226,150,${.75*(1-S.glaze)})`);if(S.glaze>0){o.globalAlpha=S.glaze;R(o,ex-1,ey,2,1,'#7f8486');R(o,ex,ey-1,1,1,'#9aa0a2');o.globalAlpha=1;}}
 // Blut aus dem Maul tropft in den Sand
 const my=yq(M0[1]);if(t>.35){const n=Math.min(12,Math.round(e.by-my));for(let i=0;i<n;i++)if((i+((t*6)|0))%3===0)R(o,M0[0],my+i,1,1,'#8d1c13');R(o,M0[0]-1,my,2,1,'#7d150e');}
 for(const p of e.parts)R(o,p.x,p.y,p.s,p.s,p.c);
 o.drawImage(vign(.25+.35*S.glaze),0,0);
 const zoom=1+.06*ease(t/e.len),s=Math.max(W/FW,H/FH)*zoom,x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 T._catFinish?.(ctx,W,H,e,t-1.2);}

// ---------------------------------------------------------------- Auslösen im Kampf (katze-kampf.js ruft K.deathShot im Bild des Todes)
// Nach dem Trefferweg geprüft (queueMicrotask): läuft oder wartet schon eine tödliche Nahaufnahme dieser Katze (KA6a/KA6b), zeigt sie das Sterben schon.
const killShot=b=>[T.cur,...(T.q||[])].some(x=>x&&x.kill&&(x.victim===b||x.cat===b)&&x.kind!=='catDeath');
T.catKillShot=killShot;
if(K)K.deathShot=function(b,a){if(T.catDeathOff||!K.OPT?.nah||!K.shot)return;const S=window.MG?.s,bt=S?.battle;queueMicrotask(()=>{if(!bt||S.battle!==bt||killShot(b))return;try{K.shot('catDeath',b,a||null,null,{cause:b.g?.cause||'',who:whoOf(a)});}catch{}});};

// ---------------------------------------------------------------- Umleitungen (nur für kind 'catDeath')
const baseStepEntry=T.stepEntry;T.stepEntry=function(e,dt){return e?.kind==='catDeath'?deathStep(e,dt):baseStepEntry.apply(this,arguments);};
const baseStep=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur;if(e?.kind!=='catDeath')return baseStep.apply(this,arguments);
 if(deathStep(e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const basePaint=T.paint;T.paint=function(cv,e=T.cur){if(e?.kind!=='catDeath')return basePaint.apply(this,arguments);if(!cv)return false;const t0=performance.now();paintDeath(cv,e);T.ms=T.ms*.9+(performance.now()-t0)*.1;return true;};
T.CAT_KINDS?.push('catDeath');
})();
