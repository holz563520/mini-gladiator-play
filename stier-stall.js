'use strict';
// =====================================================================================================
// ARENA THEORY · STIERE · STALL UND PFERCH (ST9; gehört zu dist/stier.js, eigenständige Testversion, ändert keine Spieldatei)
// Aufbau nach dem Käfig der Katzen und dem Zwinger der Bären (dist/katze-zwinger.js, dist/baer-zwinger.js): drei Abteile nebeneinander,
// Hintergrund, Ruhiges und Vordergrund je einmal vorgezeichnet, je Bild nur die Rinder und ein paar Kleinigkeiten.
// · Stand im Stall ohne Balken (Ochsen zu zweit an Raufe und Trog), Stand hinter Balken (der Stier einzeln), Pferch im Freien (Zaun aus Stangen).
// · Jedes Rind wechselt selbst zwischen 13 Verhaltensweisen, nach Wildheit, Folgsamkeit und Ausdauer: stehen und wiederkäuen (der Bissen
//   wandert sichtbar den Hals hinauf), liegen und wiederkäuen, aufstehen (Hinterhand zuerst, aus dist/stier.js), Heu fressen, saufen, sich am
//   Pfosten scheuern, mit dem Schwanz nach Fliegen schlagen, den Kopf schütteln, scharren, gegen die Balken stoßen (Stier), brüllen (Stier),
//   muhen, das Nachbartier belecken (Ochsen zu zweit), sich im Staub wälzen (Bison, Wisent, Riesenbison, im Pferch).
// · Alles über STIER.go/pose/head/turn/act/expr und die Größen a.jerk, a.lean, a.thH, nichts am Rind eigens gezeichnet außer Zunge und Bissen.
//   Gewendet wird mit der echten Drehung aus ST2 (über die Vorderansicht), Hufe stehen fest; beim Scheuern und Stoßen schiebt sich nur der Körper.
// · Laute: STIER.audio aus dist/stier-sound.js (ST10), wenn geladen: Muhen, Brüllen, Schnauben, Scharren. Reine Darstellung, kein Spielzustand.
// Schnittstelle: STIER.stall = {setPens, step, draw, frame, trigger, ACTS, KINDS, auto, sound, noBars}.
// =====================================================================================================
(()=>{
const S=window.STIER;if(!S)return;
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x);},rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,f)=>a+(b-a)*f;
const Z={pens:[],t:0,last:0,visible:true,auto:true,sound:true,noBars:false,sv:0};S.stall=Z;
// Abteile: Stand im Stall (ohne Balken, für das Ochsenpaar), Stand hinter Balken (für den Stier), Pferch im Freien
// ST20a Schlussprüfung (15.12.2026): Abteil beschneidet seine Rinder, Wälzen bleibt über dem Boden. Notausschalter ?stierST20=0.
let ST20=1;try{if(new URLSearchParams(location.search).get('stierST20')==='0')ST20=0;}catch{}
const KINDS={stand:{de:'Stand im Stall',en:'Stall'},box:{de:'Stand hinter Balken',en:'Bull stall'},pen:{de:'Pferch',en:'Pen'}};Z.KINDS=KINDS;
// Verhaltensweisen: Bedienung Deutsch, Spiel Englisch; Dauer [von, bis] in Sekunden (ohne den Weg dorthin)
const ACTS={chew:{de:'steht und käut wieder',en:'stands chewing the cud',d:[8,13]},
 lie:{de:'liegt und käut wieder',en:'lies down to chew the cud',d:[10,16]},
 eat:{de:'frisst Heu',en:'eats hay',d:[7,11]},drink:{de:'säuft',en:'drinks',d:[4,6.5]},
 rub:{de:'scheuert sich am Pfosten',en:'scratches itself on the post',d:[4.5,7]},
 flies:{de:'schlägt nach Fliegen',en:'swats flies with its tail',d:[5,7]},
 shake:{de:'schüttelt den Kopf',en:'shakes its head',d:[3.2,3.2]},
 paw:{de:'scharrt',en:'paws the ground'},
 butt:{de:'stößt gegen die Balken',en:'butts the rails'},
 bellow:{de:'brüllt',en:'bellows'},moo:{de:'muht',en:'moos'},
 lick:{de:'beleckt den Nachbarn',en:'licks its neighbour',d:[4,6.5]},
 wallow:{de:'wälzt sich im Staub',en:'wallows in the dust',d:[4.5,6.5]}};
Z.ACTS=ACTS;
const WALLOW=new Set(['bison','wisent','latifrons']);Z.wallows=D=>WALLOW.has(D.breed);
const isOx=D=>D.form==='ox';
const busy=(p,me,k)=>p.cows.some(o=>o!==me&&o.z.act===k);
function weights(p,an){const D=an.D,s=D.stats,w=s.wild/100,f=s.folg/100,a=s.ausdauer/100,last=an.z.last,ox=isOx(D),nb=p.cows.find(o=>o!==an);
 const W={chew:1.5+f*.8,lie:.9+(1-a)*1.3,eat:1.1,drink:.7,rub:.55,flies:.6+(p.kind==='pen'?.6:0),shake:.45+w*.3,paw:(.15+w*1.5)*(ox?.35:1),moo:.4+(ox?.3:0)};
 if(!ox){W.butt=w*1.7*(1-.6*f);W.bellow=.15+w*.9;}
 if(ox&&nb&&isOx(nb.D))W.lick=.9;
 if(p.kind==='pen'&&Z.wallows(D))W.wallow=.9;
 if(last&&W[last])W[last]*=.1;if(last==='lie'||last==='wallow'){W.shake+=1.5;W.flies+=.6;}if(last==='eat'){W.drink+=2;W.chew+=1.4;}if(last==='drink')W.chew+=.8;
 for(const k of ['drink','eat','rub'])if(busy(p,an,k))W[k]=0;
 if(nb&&(nb.z.act==='lick'||['rub','butt','wallow'].includes(nb.z.act)))W.lick=0;return W;}
function pick(W){let s=0;for(const k in W)s+=W[k];let r=Math.random()*s;for(const k in W){r-=W[k];if(r<=0)return k;}return 'chew';}

// ---------------------------------------------------------------- Rinder in die Abteile stellen
// Je Rind einmal gerechnet (Einheiten des Skeletts): wo das Maul beim Grasen, beim Stoßen und im Stand liegt, wo die Kruppe endet.
function offs(D){const SH=S.shapeOf(D.breed,D.form),sz=S.szOf(D,SH),a=S.actor(D,'stand');a.SH=SH;S.step(a,0,0);
 const st=S.rig(a,0);a.hg=1;const gr=S.rig(a,0);a.hg=0;a.hl=1;const lo=S.rig(a,0);
 return {sz,SH,graze:gr.hcx+2,low:lo.hcx+9,tip:st.hcx+10,tail:st.hx-7,neck:(st.nbx+st.sx)/2,hgt:-st.hy+14};}
function cowOf(D,i){const o=offs(D),a=S.actor(D,'stand');a.SH=o.SH;S.step(a,0,0);if(Math.random()<.5){a.th=a.thH=a.thT=Math.PI;a.feet=null;}
 return {D,a,o,i,z:{act:null,last:null,t:0,u:0,dur:1},j:0,jT:0,l:0,lT:0,h:0,hT:0,sw:0,swT:0,roll:0,tongue:0,bolus:-1};}
// list: je Abteil {kind, cows:[D] oder [D, D]}
Z.setPens=function(list){Z.pens=list.slice(0,3).map((x,i)=>{if(!x)return null;const L=x.cows.slice(0,2),old=Z.pens[i];
 if(old&&old.kind===x.kind&&old.cows.length===L.length&&old.cows.every((c,j)=>c.D===L[j]))return old;
 const pen={kind:x.kind,cows:L.map((D,j)=>cowOf(D,j)),seed:i*7919+31,hay:1,hayT:-99,flies:[],dust:[],bits:[],shake:-9,ripple:-9,geo:null};
 pen.cows.forEach((c,j)=>{c.a.ox=(j?-1:1)*14/c.o.sz;c.a.feet=null;S.step(c.a,0,0);});return pen;});Z.sv++;};

// ---------------------------------------------------------------- Bewegen: hingehen, nötigenfalls erst wenden (echte Drehung aus ST2)
// gx: Ziel für den Körper in Weltmaß (Skelett × Größe), face: in welche Richtung das Rind dort schauen soll (1 rechts, −1 links, 0 egal)
function moveTo(an,gx,face){const a=an.a,sz=an.o.sz,st=S.state(a),x=(a.ox||0)*sz,f=st.facing;
 if(a.turn||a.turnWant){S.go(a,null);return false;}
 if(a.mode!=='stand'||S.moving(a)){S.go(a,null);if(a.mode!=='stand'&&!S.moving(a))S.pose(a,'stand');return false;}
 // Wenden im Stand dreht um einen Punkt hinter der Schulter: der Körper landet 10 Einheiten weiter hinten (wie in dist/stier.js, Drehpunkt −5)
 const dx=gx-x,ready=st.v<1&&st.settled,tol=Math.max(3,st.v*.14*sz),T=10*sz;
 if(face&&face!==f){// erst so weit vorgehen, dass das Ziel nach dem Wenden vorn liegt, dann wenden
  const after=gx-(x-T*f);if(Math.sign(after)===face||Math.abs(after)<=tol){S.go(a,null);if(ready)S.turn(a,'stand');return false;}S.go(a,'walk');return false;}
 if(Math.abs(dx)<=tol){S.go(a,null);return ready;}
 if(Math.sign(dx)!==f){// Ziel liegt hinten: wenden, wenn es danach vorn oder erreicht ist, sonst erst ein Stück vorgehen
  const after=dx+T*f;if(Math.abs(after)<=tol||Math.sign(after)===-f){S.go(a,null);if(ready)S.turn(a,'stand');return false;}}
 S.go(a,'walk');return false;}
// Maul (Abstand off vor dem Körper) an eine Stelle T bringen, mit dem Kopf zur Stelle hin
function bounds(p,an,r){const G=geo(p),sz=an.o.sz;return [-G.E+(r?-an.o.tail*sz+2:an.o.tip*sz-4),G.E-(r?an.o.tip*sz-4:-an.o.tail*sz+2)];}
// Seite wählen: die Stellung, die im Abteil Platz hat und am wenigsten Weg (und Wenden) kostet
function headTo(an,T,off,p){const sz=an.o.sz,x=(an.a.ox||0)*sz,z=an.z;
 if(!z.hf){const f=S.state(an.a).facing;let best=1e9;for(const h of [1,-1]){const gx=T-h*off*sz,[lo,hi]=bounds(p,an,h>0),out=gx<lo-1||gx>hi+1,c=Math.abs(gx-x)+(h!==f?25:0)+(out?1e6:0);if(c<best){best=c;z.hf=h;}}}
 return moveTo(an,T-z.hf*off*sz,z.hf);}

// ---------------------------------------------------------------- Verhalten beginnen
function geo(p){return p.geo||{E:110,gate:-104,trough:-80,hay:92,post:20,lim:40};}
Z.start=function(p,an,k){const z=an.z,a=an.a,D=an.D;if(k==='bellow'&&isOx(D))k='moo';
 if(z.act&&z.act!==k)z.last=z.act;z.act=k;z.t=0;z.u=0;z.arr=false;z.spot=undefined;z.hf=0;z.n=0;z.ev=0;z.ph=0;
 an.jT=0;an.lT=0;an.hT=0;an.swT=0;an.bolus=-1;if(a.head!=='up')S.head(a,'up');
 const d=ACTS[k].d;z.dur=d?rnd(d[0],d[1]):99;
 if(k==='butt')z.n=2+Math.floor(Math.random()*2+D.stats.wild/60);
 if(k==='bellow')z.n=1+(Math.random()<.5?1:0),z.dur=z.n*2.6+.6;
 if(k==='moo')z.n=1+(Math.random()<.35?1:0),z.dur=z.n*2.2+.4;
 if(k==='shake')z.n=2;
 if(k==='eat'&&p.hay<.2){p.hay=1;p.hayT=Z.t;}
 if(k==='flies'&&p.flies.length<5){const n=4+Math.floor(Math.random()*4);for(let i=0;i<n;i++)p.flies.push({cow:an,ph:Math.random()*TAU,r:rnd(5,14),w:rnd(3,6),y:rnd(-6,8),life:z.dur+rnd(.5,2)});}};
// Manuell auslösen (Editor): Abteil i, Rind j
Z.trigger=(i,j,k)=>{const p=Z.pens[i],an=p&&p.cows[j];if(!an||!ACTS[k])return;if(k==='lick'&&p.cows.length<2)return;Z.start(p,an,k);};
function next(p,an){if(Z.auto)Z.start(p,an,pick(weights(p,an)));else{const z=an.z;z.last=z.act;z.act=null;}}
// Laute aus dist/stier-sound.js (falls geladen): nur wenn sichtbar und eingeschaltet, mit Abstand zwischen zwei Lauten
const GAP={moo:5000,bellow:5000,snort:1500,paw:900};
const snd=(k,an,vol=.8)=>{const A=S.audio;if(!Z.visible||!Z.sound||!A)return;if(A.allow(k,'stall'+an.D.id+k,GAP[k]||1500))A.playFor(k,an.D,vol);};

// ---------------------------------------------------------------- Verhalten ablaufen lassen (je Bild, vor STIER.step)
function tick(p,an,dt){const z=an.z,a=an.a,D=an.D,G=geo(p),sz=an.o.sz,t=Z.t,st=S.state(a),settled=!S.moving(a)&&st.v<1&&st.settled&&!a.turn&&!a.turnWant;
 z.t+=dt;an.jT=0;an.lT=0;an.hT=0;an.swT=0;an.tongue=0;
 if(!z.act){if(Z.auto)next(p,an);return;}

 if(z.t>18&&z.u===0&&!['lie','wallow'].includes(z.act)){S.go(a,null);next(p,an);return;}// kommt nicht hin (eingeklemmt): aufgeben
 const u=()=>z.u+=dt,env=(x,d,r)=>sm(x/r)*sm((d-x)/r),done=()=>{S.go(a,null);if(a.head!=='up')S.head(a,'up');next(p,an);};
 // Wiederkäuen: ruhiges Kauen (ein Kauschlag je Sekunde), alle paar Sekunden kommt ein neuer Bissen den Hals herauf, kurz Pause beim Schlucken
 const ruminate=()=>{const c=(z.u+an.i*1.7)%9;if(c<1.1){an.bolus=c/1.1;an.jT=.02;}else{an.bolus=-1;an.jT=.03*Math.sin((c-1.1)*TAU*1.05);}
  if(Math.random()<dt*.18)S.expr(a,'ears',t);if(Math.random()<dt*.08)S.expr(a,'tail',t);};
 switch(z.act){
 case 'chew':{// steht der Nachbar dicht daneben, erst ein paar Schritte zur Seite (zwei Ochsen stehen nebeneinander, nicht ineinander)
  if(z.spot===undefined){z.spot=null;const nb=p.cows.find(o=>o!==an);if(nb){const x=(a.ox||0)*sz,nx=(nb.a.ox||0)*nb.o.sz;if(Math.abs(x-nx)<30){const[lo,hi]=bounds(p,an,S.state(a).facing>0),d=x>=nx?1:-1;let g=nx+d*48;if(g<lo||g>hi)g=nx-d*48;z.spot=cl(g,lo,hi);}}}
  if(z.spot!==null&&!z.arr){z.arr=moveTo(an,z.spot,0);if(!z.arr)break;}
  if(a.mode!=='stand'&&!S.moving(a))S.pose(a,'stand');if(settled&&a.mode==='stand'){u();ruminate();}if(z.u>=z.dur)done();break;}
 case 'lie':{// hinlegen über den Kniefall, liegend wiederkäuen, aufstehen (Hinterhand zuerst, aus dist/stier.js)
  if(!z.n){if(!settled)break;z.n=1;S.pose(a,'lie');break;}
  if(z.n===1){if(a.mode==='lie'&&!S.moving(a)){u();ruminate();if(z.u>=z.dur){z.n=2;S.pose(a,'stand');}}break;}
  if(a.mode==='stand'&&!S.moving(a)){S.expr(a,'toss',t);done();}break;}
 case 'eat':{// zum Heu am Ende des Stands, Kopf hinunter, rupfen und kauen; der Haufen wird kleiner
  if(!z.arr){z.arr=headTo(an,G.hay,an.o.graze,p);if(z.arr)S.head(a,'graze');break;}u();
  p.hay=Math.max(.08,p.hay-dt/(z.dur*2.2));if(Math.random()<dt*1.6)p.bits.push({x:G.hay+rnd(-6,6),y:-rnd(2,8),vx:rnd(-8,8),vy:-rnd(5,20),life:.9,c:'#c9b35a'});
  if(z.u>=z.dur){S.head(a,'up');if(st.head==='up'||z.u>z.dur+1.5)done();}break;}
 case 'drink':{// zum Trog, Maul hinein, die Wasserfläche zittert
  if(!z.arr){z.arr=headTo(an,G.trough,an.o.graze-3,p);if(z.arr)S.head(a,'graze');break;}u();if(z.u>.8)p.ripple=t;
  if(z.u>=z.dur){S.head(a,'up');if(st.head==='up'||z.u>z.dur+1.5)done();}break;}
 case 'rub':{// Flanke an den Pfosten, die Hufe bleiben stehen, der Körper schiebt vor und zurück und legt sich gegen den Pfosten
  if(!z.arr){const f=st.facing;z.arr=moveTo(an,G.post-f*2*sz,0);break;}u();const e=env(z.u,z.dur,.6),w=Math.sin(z.u*TAU*.75);
  an.swT=.9*w*e;an.lT=-.09*e*(1+.3*Math.sin(z.u*TAU*.4));an.jT=-.08*e+.05*e*Math.sin(z.u*TAU*1.5);p.shake=Math.abs(w)>.95?t:p.shake;
  if(Math.random()<dt*1.2*e)p.bits.push({x:G.post+rnd(-4,4),y:-rnd(18,40),vx:rnd(-4,4),vy:rnd(0,6),life:1.6,c:D.appearance.colors.shade,hair:1});
  if(Math.random()<dt*.5)S.expr(a,'ears',t);if(z.u>=z.dur)done();break;}
 case 'flies':{// Fliegen um Kruppe und Rücken, der Schwanz schlägt hinüber, die Ohren zucken, der Kopf schlägt nach hinten
  if(!settled)break;u();if(z.u-(z.ev||0)>1.75){z.ev=z.u;S.expr(a,Math.random()<.25?'toss':'tail',t);}if(Math.random()<dt*.6)S.expr(a,'ears',t);if(z.u>=z.dur)done();break;}
 case 'shake':{if(!settled||a.mode!=='stand')break;if(z.u-(z.ev||-9)>1.5&&z.n>0){z.ev=z.u;z.n--;S.expr(a,'toss',t);if(z.n===1)snd('snort',an,.6);}u();if(z.u>=z.dur)done();break;}
 case 'paw':{// Kopf tief, scharrt dreimal mit dem Vorderhuf, Sand fliegt nach hinten (Scharren aus ST2)
  if(!z.ev){if(!settled||a.mode!=='stand')break;z.ev=1;if(!isOx(D))S.head(a,'low');S.act(a,'paw');snd('paw',an);break;}u();
  if(z.ev===1&&z.u>1.1){z.ev=2;snd('paw',an,.6);}if(z.ev===2&&z.u>2.1){z.ev=3;snd('snort',an,.7);}
  if(!a.act&&!a.actWant&&z.u>.3)done();break;}
 case 'butt':{// zum Balkentor, Kopf tief, Augenweiß, schnaubt; dann zwei bis vier Stöße: zurücksetzen, Ruck nach vorn, Hörner hoch, die Balken wackeln
  if(!z.arr){z.arr=headTo(an,G.gate,an.o.low,p);if(z.arr){S.head(a,'low');S.expr(a,'white',t);snd('snort',an);}break;}u();
  const T=z.u-.7;if(T<0)break;const i=Math.floor(T/1.25),q=T/1.25-i;if(i>=z.n){if(T>z.n*1.25+.4)done();break;}
  const back=q<.45?sm(q/.45):1-sm((q-.45)/.12),hit=q>.55?Math.exp(-(q-.55)*7):0;an.swT=(-1.1*back+1.0*hit)*z.hf;an.jT=.55*hit;
  if(q>.55&&z.ph!==i+1){z.ph=i+1;p.shake=t;if(i===z.n-1)snd('snort',an,.8);for(let j=0;j<4;j++)p.bits.push({x:G.gate+rnd(0,4),y:-rnd(25,50),vx:rnd(6,24),vy:rnd(-10,5),life:1,c:'#8a6a42'});}break;}
 case 'bellow':{// Kopf vor und hoch, Hals gestreckt, tiefes Brüllen, danach schnauben
  if(!settled||a.mode!=='stand')break;u();const T=z.u-.3,i=Math.floor(T/2.6),q=T/2.6-i;if(T>0&&i<z.n){an.jT=.42*sm(q/.25)*sm((1-q)/.3);if(i>=z.ev){z.ev=i+1;S.expr(a,'snort',t);snd('bellow',an);}}
  if(z.u>=z.dur)done();break;}
 case 'moo':{if(!settled||a.mode!=='stand')break;u();const T=z.u-.2,i=Math.floor(T/2.2),q=T/2.2-i;if(T>0&&i<z.n){an.jT=.28*sm(q/.2)*sm((.8-q)/.25);if(i>=z.ev){z.ev=i+1;snd('moo',an);}}
  if(z.u>=z.dur)done();break;}
 case 'lick':{// neben den Nachbarn, Kopf zu ihm herübergedreht, die Zunge fährt über Hals und Schulter; der Nachbar hält still und spielt mit den Ohren
  const nb=p.cows.find(o=>o!==an);if(!nb){done();break;}const nsz=nb.o.sz,nf=S.state(nb.a).facing,nx=(nb.a.ox||0)*nsz+nf*nb.o.neck*nsz;
  if(['rub','butt','wallow','lick'].includes(nb.z.act)||S.moving(nb.a)||S.state(nb.a).v>1){if(z.arr)done();break;}
  if(!z.arr){z.arr=headTo(an,nx,an.o.tip-6,p);break;}u();const e=env(z.u,z.dur,.6),q=Math.sin(z.u*TAU*1.4);
  an.hT=(an.i?1:-1)*z.hf*.55*e;an.jT=(-.22+.1*q)*e;an.tongue=e*Math.max(0,q);if(Math.random()<dt*.7)S.expr(nb.a,'ears',t);if(z.u>=z.dur)done();break;}
 case 'wallow':{// hinlegen, auf die Seite und fast auf den Rücken rollen, Staub wirbelt, zurückrollen, aufstehen, Kopf schütteln
  if(!z.n){if(!settled)break;z.n=1;S.pose(a,'lie');break;}
  if(z.n===1){if(a.mode!=='lie'||S.moving(a))break;u();const R=.7,cyc=z.dur/2;const c=z.u%cyc,r=c<R?c/R:c<cyc-R?1:1-(c-cyc+R)/R;an.roll=.72*sm(r)+(r>=1?.05*Math.sin(z.u*TAU*1.3):0);
   if(an.roll>.2&&Math.random()<dt*26){const x=(a.ox||0)*sz;p.dust.push({x:x+rnd(-40,40),y:-rnd(0,8),vx:rnd(-18,18),vy:-rnd(8,26),r:rnd(3,7),life:rnd(1,1.8),t0:t});}
   if(z.u>=z.dur){an.roll=0;z.n=2;S.pose(a,'stand');}break;}
  if(a.mode==='stand'&&!S.moving(a)){S.expr(a,'toss',t);done();}break;}}}
// Zusätze weich nachführen (kein Sprung, wenn ein Verhalten abbricht oder wechselt) und auf das Rind legen, nachdem STIER.step gerechnet hat
function apply(an,dt){const f=Math.min(1,dt*10),a=an.a;an.j+=(an.jT-an.j)*f;an.l+=(an.lT-an.l)*f;an.h+=(an.hT-an.h)*f;const s0=an.sw;an.sw+=(an.swT-an.sw)*Math.min(1,dt*14);
 a.ox=(a.ox||0)+(an.sw-s0)/an.o.sz;// nur der Körper schiebt (unter 1,2 Einheiten: die Hufe bleiben stehen)
 a.jerk=Math.abs(an.j)>1e-3?an.j:0;if(Math.abs(an.l)>2e-3)a.lean=an.l;if(Math.abs(an.h)>2e-3&&!a.turn&&a.mode==='stand')a.thH=a.th+an.h;
 if(an.z.act!=='wallow')an.roll+=(0-an.roll)*f;}

// ---------------------------------------------------------------- Zeichnen
const rngOf=seed=>n=>((Math.sin(seed*12.9898+n*78.233)*43758.5453)%1+1)%1;
// Hintergrund: Bretterwand des Stalls mit Dachbalken und Stallfenster, im Pferch Himmel, Hügel und der hintere Zaun. Einmal je Bildgröße.
function background(W,H){const key=W+'x'+H+Z.pens.map(p=>p?p.kind:'-').join('');if(Z.bg&&Z.bg.key===key)return Z.bg;const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.key=key;const c=cv.getContext('2d'),cw=W/3,fy=Math.round(H*.86);
 for(let i=0;i<3;i++){const x0=Math.round(i*cw),x1=Math.round((i+1)*cw),kind=Z.pens[i]?.kind||'stand',r=rngOf(i*31+7);c.save();c.beginPath();c.rect(x0,0,x1-x0,H);c.clip();
  if(kind==='pen'){const g=c.createLinearGradient(0,0,0,fy);g.addColorStop(0,'#8fb3c9');g.addColorStop(.7,'#d8d2b8');c.fillStyle=g;c.fillRect(x0,0,x1-x0,fy);
   c.fillStyle='#f4ecd2';for(let k=0;k<4;k++){const cx=x0+r(k)*cw,cy=30+r(k+9)*60;for(let m=0;m<5;m++)c.fillRect(Math.round(cx+m*9-20),Math.round(cy-(m%2)*5),22,7);}
   c.fillStyle='#9aa37a';c.beginPath();c.moveTo(x0,fy-70);for(let x=x0;x<=x1;x+=20)c.lineTo(x,fy-70-22*Math.sin(x*.011+1)-10*Math.sin(x*.031));c.lineTo(x1,fy);c.lineTo(x0,fy);c.fill();
   c.fillStyle='#7e8a5e';c.beginPath();c.moveTo(x0,fy-40);for(let x=x0;x<=x1;x+=16)c.lineTo(x,fy-40-12*Math.sin(x*.02+3));c.lineTo(x1,fy);c.lineTo(x0,fy);c.fill();
   // hinterer Zaun: Pfosten und drei Stangen, ungleich gewachsenes Holz
   for(let x=x0+18;x<x1;x+=64){c.fillStyle='#5a4128';c.fillRect(x,fy-92,9,92);c.fillStyle='#7a5a38';c.fillRect(x+1,fy-92,3,92);c.fillStyle='#4a3520';c.fillRect(x-1,fy-95,11,4);}
   for(const yy of [fy-84,fy-58,fy-32]){c.fillStyle='#6b4e30';for(let x=x0;x<x1;x+=8){const d=Math.round(1.5*Math.sin(x*.07+yy));c.fillRect(x,yy+d,8,6);}c.fillStyle='#8a6a44';for(let x=x0;x<x1;x+=8)c.fillRect(x,yy+Math.round(1.5*Math.sin(x*.07+yy)),8,2);}
   // Boden: trockener Staub, Grasbüschel am Rand
   c.fillStyle='#b49a6a';c.fillRect(x0,fy-26,x1-x0,H-fy+26);for(let k=0;k<260;k++){const x=x0+r(k*3)*cw,y=fy-24+r(k*3+1)*(H-fy+24);c.fillStyle=k%3?'#a08558':'#c8ae7c';c.fillRect(Math.round(x),Math.round(y),2+(k%4),1);}
   c.fillStyle='#6f7a42';for(let k=0;k<40;k++){const x=x0+r(k*5+2)*cw,y=fy-26+r(k*5+3)*8;for(let m=0;m<4;m++)c.fillRect(Math.round(x+m*2),Math.round(y-m%2*3-2),1,3+m%2*2);}}
  else{c.fillStyle='#2a1d13';c.fillRect(x0,0,x1-x0,H);
   for(let x=x0;x<x1;x+=19){const v=r(x*.3);c.fillStyle=`rgb(${104+v*24|0},${76+v*16|0},${48+v*12|0})`;c.fillRect(x,0,18,fy);c.fillStyle='#21170f';c.fillRect(x+18,0,1,fy);
    c.fillStyle=`rgba(30,20,12,${.25+v*.2})`;for(let k=0;k<5;k++)c.fillRect(x+3+Math.round(r(x+k)*12),Math.round(r(x*2+k)*fy),2,Math.round(8+r(x+k*3)*18));}
   // Dachbalken mit ausgefransten Kanten, Riegel an der Wand
   c.fillStyle='#3a2716';c.fillRect(x0,0,x1-x0,26);for(let x=x0;x<x1;x+=6){c.fillRect(x,26,6,Math.round(r(x)*4));}c.fillStyle='#1a110a';c.fillRect(x0,26+4,x1-x0,2);
   c.fillStyle='#4a3420';c.fillRect(x0,Math.round(fy*.45),x1-x0,10);c.fillStyle='#5f4429';c.fillRect(x0,Math.round(fy*.45),x1-x0,3);
   // Stallfenster mit Licht von draußen
   const wx=Math.round(x0+cw*.58),wy=60;c.fillStyle='#1b120b';c.fillRect(wx-4,wy-4,58,46);c.fillStyle='#e8d6a0';c.fillRect(wx,wy,50,38);c.fillStyle='#c9b47a';c.fillRect(wx,wy+26,50,12);
   c.fillStyle='#2a1d13';c.fillRect(wx+23,wy,4,38);c.fillRect(wx,wy+17,50,4);
   // Boden: gestampfter Lehm mit Stroh
   c.fillStyle='#4a3826';c.fillRect(x0,fy-20,x1-x0,H-fy+20);for(let k=0;k<320;k++){const x=x0+r(k*7)*cw,y=fy-18+r(k*7+1)*(H-fy+18);c.fillStyle=k%4===0?'#3a2a1a':k%2?'#bfa25a':'#d8c070';c.save();c.translate(Math.round(x),Math.round(y));c.rotate((r(k*7+2)-.5)*1.2);c.fillRect(0,0,4+(k%5),1);c.restore();}}
  c.restore();
  // Trennwand zwischen den Abteilen
  if(i){c.fillStyle='#1a110a';c.fillRect(x0-5,0,10,H);c.fillStyle='#3d2a18';c.fillRect(x0-3,0,4,H);}}
 return Z.bg=cv;}
// Ruhiges je Abteil: Raufe mit Heu an der Wand, Pfosten zum Scheuern (Haare bleiben hängen), Trog. Neu nur bei anderen Rindern (Z.sv).
function scene(W,H){const key=W+'x'+H+':'+Z.sv;if(Z.sc&&Z.sc.key===key)return Z.sc;const cv=Z.sc&&Z.sc.width===W&&Z.sc.height===H?Z.sc:document.createElement('canvas');cv.width=W;cv.height=H;cv.key=key;
 const c=cv.getContext('2d'),cw=W/3,fy=Math.round(H*.86);c.imageSmoothingEnabled=false;c.drawImage(background(W,H),0,0);
 for(let i=0;i<3;i++){const p=Z.pens[i],cx=(i+.5)*cw;if(!p){c.fillStyle='#00000066';c.fillRect(i*cw,0,cw,H);continue;}
  const G=layout(p,cw),k=G.k,X=w=>Math.round(cx+w*k),pen=p.kind==='pen';
  // Raufe über dem Heuhaufen (im Pferch eine Heuraufe aus Stangen)
  const hx=X(G.hay),ry=fy-Math.round((pen?52:70)*k);c.fillStyle='#3a2716';c.fillRect(hx-Math.round(22*k),ry,Math.round(44*k),4);c.fillRect(hx-Math.round(22*k),ry+Math.round(26*k),Math.round(44*k),4);
  for(let s=-20;s<=20;s+=6){c.fillStyle='#5a4128';c.fillRect(hx+Math.round(s*k),ry,2,Math.round(28*k));}c.fillStyle='#c9b05a';for(let s=0;s<18;s++){const r=rngOf(i+s);c.fillRect(hx+Math.round((r(1)-.5)*40*k),ry-Math.round(r(2)*8*k),Math.round(3+r(3)*5),1);}
  c.fillStyle='#d0b866';c.fillRect(hx-Math.round(18*k),ry-Math.round(5*k),Math.round(36*k),Math.round(7*k));
  // Pfosten (im Stall ein Stützbalken, im Pferch ein Baumstamm), blank gescheuert in Höhe der Flanke
  const px=X(G.post),pw=Math.round((pen?6:5)*k),top=pen?fy-Math.round(86*k):0;c.fillStyle=pen?'#5d4630':'#4a3420';c.fillRect(px-pw,top,pw*2,fy-top);c.fillStyle=pen?'#7d6448':'#634830';c.fillRect(px-pw+2,top,3,fy-top);
  c.fillStyle='#2a1d12';c.fillRect(px+pw-3,top,3,fy-top);c.fillStyle=pen?'#9a8264':'#7d6040';c.fillRect(px-pw+1,fy-Math.round(48*k),pw*2-2,Math.round(16*k));
  if(pen){c.fillStyle='#3d5a26';for(let s=0;s<14;s++){const r=rngOf(i*5+s);c.fillRect(px-Math.round(22*k)+Math.round(r(1)*44*k),top-Math.round(r(2)*24*k),Math.round(6*k),Math.round(4*k));}}
  // Mistecke und Spuren
  const r=rngOf(p.seed);c.fillStyle=pen?'rgba(90,70,40,.35)':'rgba(40,28,16,.5)';c.beginPath();c.ellipse(X((r(1)-.5)*G.E*1.2),fy+4,18+r(2)*12,3,0,0,TAU);c.fill();}
 return Z.sc=cv;}
// Vordergrund: Balken vor dem Stierstand, vorderer Zaun des Pferchs, Schilder, Licht. Einmal je Bildgröße.
function front(W,H,nb){const key=W+'x'+H+(nb?'n':'')+Z.pens.map(p=>p?p.kind:'-').join('');if(Z.fg&&Z.fg.key===key)return Z.fg;const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.key=key;const c=cv.getContext('2d'),cw=W/3,fy=Math.round(H*.86);
 for(let i=0;i<3;i++){const p=Z.pens[i],x0=Math.round(i*cw)+6,x1=Math.round((i+1)*cw)-6,cx=(x0+x1)/2,kind=p?p.kind:'stand';
  if(!nb&&kind==='box')for(const yy of [fy-Math.round(H*.17),fy-Math.round(H*.4)]){c.fillStyle='#2e2013';c.fillRect(x0,yy,x1-x0,12);c.fillStyle='#5a4128';c.fillRect(x0,yy+1,x1-x0,3);c.fillStyle='#1a110a';c.fillRect(x0,yy+11,x1-x0,2);
   for(let x=x0;x<x1;x+=5)c.fillRect(x,yy+12,5,(x*7)%3);c.fillStyle='#8a7860';c.fillRect(x0+14,yy+4,4,4);c.fillRect(x1-18,yy+4,4,4);}
  if(!nb&&kind==='pen'){c.fillStyle='#5a4128';c.fillRect(x0+4,fy-Math.round(H*.2),10,Math.round(H*.2)+12);c.fillRect(x1-14,fy-Math.round(H*.2),10,Math.round(H*.2)+12);
   for(const yy of [fy-Math.round(H*.17),fy-Math.round(H*.07)]){c.fillStyle='#6b4e30';for(let x=x0;x<x1;x+=8)c.fillRect(x,yy+Math.round(2*Math.sin(x*.05+yy)),8,8);c.fillStyle='#8a6a44';for(let x=x0;x<x1;x+=8)c.fillRect(x,yy+Math.round(2*Math.sin(x*.05+yy)),8,2);}}
  c.fillStyle='#4a3a26';c.fillRect(cx-82,8,164,36);c.strokeStyle='#8a6a3a';c.strokeRect(cx-82+.5,8.5,163,35);
  if(kind!=='pen'){const g=c.createLinearGradient(x0+cw*.6,60,x0+cw*.25,fy);g.addColorStop(0,'rgba(255,230,160,.10)');g.addColorStop(1,'rgba(255,230,160,0)');c.fillStyle=g;c.beginPath();c.moveTo(x0+cw*.56,64);c.lineTo(x0+cw*.72,64);c.lineTo(x0+cw*.5,fy);c.lineTo(x0+cw*.18,fy);c.fill();
   const v=c.createRadialGradient(cx,H*.5,40,cx,H*.5,cw*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=v;c.fillRect(x0,0,x1-x0,H);}}
 return Z.fg=cv;}
// Balkentor an der linken Wand (zum Gang), schmal, weil schräg gesehen; wackelt, wenn der Stier dagegen stößt
function gate(c,x,fy,k,sh,pen){const h=Math.round((pen?70:84)*k),dx=sh>0?Math.round(Math.sin(sh*40)*2*sh):0;c.fillStyle='#1a110a';c.fillRect(x-7+dx,fy-h,16,h);
 for(let j=0;j<3;j++){const y=fy-h+Math.round((10+j*26)*k);c.fillStyle='#5a4128';c.fillRect(x-8+dx,y,18,Math.round(8*k));c.fillStyle='#7a5a38';c.fillRect(x-8+dx,y,18,2);}
 c.fillStyle='#3a2716';c.fillRect(x-9,fy-h-4,6,h+4);c.fillRect(x+7,fy-h-4,5,h+4);}
// Trog (vorn, verdeckt das Maul beim Saufen), Wasser zittert
function trough(c,x,fy,k,rip,pen){const w=Math.round(20*k),h=Math.round(11*k);c.fillStyle=pen?'#6a6258':'#4a3420';c.fillRect(x-w,fy-h,w*2,h);c.fillStyle=pen?'#8a8276':'#634830';c.fillRect(x-w,fy-h,w*2,2);
 c.fillStyle='#2e5560';c.fillRect(x-w+3,fy-h+2,w*2-6,2);c.fillStyle='#1a110a';c.fillRect(x-w,fy-1,w*2,1);
 if(rip){c.fillStyle='#8fb8c0';for(let i=0;i<3;i++){const r=((Z.t*2+i/3)%1)*w*.8;c.fillRect(Math.round(x-r),fy-h+2,2,1);c.fillRect(Math.round(x+r),fy-h+2,2,1);}}}
// Heuhaufen am Boden unter der Raufe, wird beim Fressen kleiner
function hay(c,x,fy,k,left,seed){const r=rngOf(seed),w=(10+16*left)*k,h=(4+12*left)*k;c.fillStyle='#a8903f';c.beginPath();c.ellipse(x,fy-1,w,h,0,Math.PI,0);c.fill();
 for(let s=0;s<Math.round(10+20*left);s++){c.fillStyle=s%3?'#d8c070':'#b89c48';const a=r(s)*Math.PI,rr=r(s+40);c.fillRect(Math.round(x-Math.cos(a)*w*rr),Math.round(fy-1-Math.sin(a)*h*rr),Math.round(3+r(s+80)*4),1);}}
// Geometrie je Abteil in Welteinheiten (Skelett × Größe; Pixel = Welt · k). Das größte Rind bestimmt den Maßstab.
function layout(p,cw){if(p.geo&&p.geo.cw===cw)return p.geo;const len=Math.max(...p.cows.map(c=>(c.o.tip-c.o.tail)*c.o.sz)),k=Math.min(1.7,(cw-24)/(1.75*len)),E=(cw/2-10)/k;
 return p.geo={cw,k,E,gate:-E+6,trough:-E+34,hay:E-24,post:E*.12,len};}
Z.draw=function(cv){const c=cv.getContext('2d'),W=cv.width,H=cv.height,t=Z.t;c.imageSmoothingEnabled=false;c.drawImage(scene(W,H),0,0);
 const cw=W/3,fy=Math.round(H*.86);
 for(let i=0;i<3;i++){const p=Z.pens[i],cx=(i+.5)*cw;if(!p)continue;const G=p.geo,k=G.k,X=w=>Math.round(cx+w*k),pen=p.kind==='pen';
  // ST20a: alles im eigenen Abteil zeichnen; Riesenhörner und Köpfe ragen nicht mehr über die Trennwand ins Nachbarabteil
  const cl0=Math.round(i*cw)+6;if(ST20){c.save();c.beginPath();c.rect(cl0,0,Math.round((i+1)*cw)-6-cl0,H);c.clip();}
  gate(c,X(G.gate),fy,k,cl(1-(t-p.shake)*2,0,1),pen);hay(c,X(G.hay),fy,k,p.hay,p.seed);
  for(let j=p.cows.length-1;j>=0;j--){const an=p.cows[j],a=an.a,kk=k*(j?.94:1),px=Math.round(cx+(a.ox||0)*an.o.sz*kk),py=fy-(j?12:0);c.save();
   if(an.roll>.01){// Wälzen: Rollen um die Längsachse, im Bild ein Stauchen der Höhe; über die Mitte auf dem Rücken (Haltung Liegen kopfüber)
    let s=Math.cos(Math.PI*an.roll);if(Math.abs(s)<.3)s=s<0?-.3:.3;const off=an.o.hgt*.7*an.o.sz*kk;c.fillStyle='#1c140c50';c.beginPath();c.ellipse(px,py+1,40*an.o.sz*kk,4*kk,0,0,TAU);c.fill();
    if(ST20&&s<0){c.beginPath();c.rect(0,0,W,py+1);c.clip();}// ST20a: auf dem Rücken stechen Hörner und Läufe nicht durch den Boden
    c.translate(px,py-(s<0?-s*off:0));c.scale(1,s);S.draw(c,a,0,0,kk,1,{time:t,noShadow:true});}
   else S.draw(c,a,px,py,kk,1,{time:t});c.restore();
   // Zunge beim Belecken, Bissen beim Wiederkäuen (nur in Seitenansicht, dort ist das Skelett ohne Drehung)
   if(an.tongue>.15||an.bolus>=0){const V=S.view(a,t),u=an.o.sz*kk;
    if(an.tongue>.15){c.fillStyle='#c4707a';const hx=px+(V.headX-(a.ox||0))*u,hy=py+V.headY*u;c.fillRect(Math.round(hx+(V.headX>(a.ox||0)?6:-8)*u),Math.round(hy+9*u),Math.max(2,Math.round(3*u*an.tongue)),2);}
    if(an.bolus>=0&&!a.turn){const R=S.rig(a,t),f=Math.cos(R.th)<0?-1:1,e=an.bolus,bx=lerp(R.nbx,R.hcx-4,e),by=lerp(R.nby+6,R.hcy+5,e)+2;c.fillStyle=an.D.appearance.colors.light;c.fillRect(Math.round(px+f*bx*u)-1,Math.round(py+by*u)-1,3,3);c.fillStyle=an.D.appearance.colors.dark;c.fillRect(Math.round(px+f*bx*u)-1,Math.round(py+by*u)+2,3,1);}}}
  trough(c,X(G.trough),fy,k,t-p.ripple<.2,pen);
  // Fliegen um die Kruppe, Heuhalme, Haare, Holzsplitter, Staub
  for(const f of p.flies){const a=f.cow.a,u=f.cow.o.sz*k,V=S.view(a,t),bx=cx+(a.ox||0)*f.cow.o.sz*k+(V.hipX-(a.ox||0))*u*.6,by=fy+(V.hipY-6)*u;const w=t*f.w+f.ph;c.fillStyle='#120c08';
   c.fillRect(Math.round(bx+Math.cos(w)*f.r*u),Math.round(by+f.y*u+Math.sin(w*1.7)*4*u),1,1);}
  for(const b of p.bits){c.fillStyle=b.c;c.fillRect(X(b.x),Math.round(fy+b.y*k),b.hair?1:3,b.hair?3:1);}
  for(const d of p.dust){const age=t-d.t0,al=cl(1-age/d.life,0,1)*.55;c.fillStyle=`rgba(196,170,120,${al.toFixed(3)})`;const r=d.r*(1+age*1.4)*k;c.beginPath();c.arc(X(d.x),Math.round(fy+d.y*k),r,0,TAU);c.fill();}
  if(ST20)c.restore();
  const L=p.cows.map(ct=>ct.D.name).join(' & '),A=p.cows.map(ct=>ct.z.act?ACTS[ct.z.act].de:'wartet');p.label=[L,A.join(' · ')];}
 c.drawImage(front(W,H,Z.noBars),0,0);
 for(let i=0;i<3;i++){const p=Z.pens[i],cx=(i+.5)*cw;c.textAlign='center';if(!p){c.fillStyle='#b8a67e';c.font='12px system-ui';c.fillText('leer',cx,H/2);continue;}
  if(p.label){c.fillStyle='#ead8a2';c.font='bold 13px Georgia,serif';c.fillText(p.label[0].slice(0,30),cx,24);c.fillStyle='#c5b385';c.font='11px system-ui';c.fillText(p.label[1].slice(0,44),cx,38);}}};
// Einen Zeitschritt rechnen: Verhalten, dann STIER.step, dann die Zusätze; Teilchen fallen
Z.step=function(dt){Z.t+=dt;for(const p of Z.pens){if(!p)continue;for(const an of p.cows){tick(p,an,dt);S.step(an.a,dt,Z.t);if(an.a.pose&&an.a.pose.to)S.rig(an.a,Z.t);apply(an,dt);// Haltungswechsel läuft im Skelett weiter, auch wenn nicht gezeichnet wird
   const G=p.geo;if(G&&!an.a.turn){// Grenzen des Abteils: Kopf und Kruppe bleiben drin (nicht während der Drehung)
    const a=an.a,sz=an.o.sz,x=(a.ox||0)*sz,[lo,hi]=bounds(p,an,S.state(a).facing>0);
    if(x<lo)a.ox=lo/sz;else if(x>hi)a.ox=hi/sz;}}
  p.flies=p.flies.filter(f=>(f.life-=dt)>0);
  p.bits=p.bits.filter(b=>{b.life-=dt;b.x+=b.vx*dt;b.vy+=(b.hair?20:60)*dt;b.y+=b.vy*dt;if(b.y>0){b.y=0;b.vx=0;b.vy=0;}return b.life>0;});
  p.dust=p.dust.filter(d=>{d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy*=.97;return Z.t-d.t0<d.life;});}};
Z.frame=function(cv,now,rate=1){const dt=Math.min(.05,(now-(Z.last||now))/1000);Z.last=now;if(rate>0)Z.step(dt*rate);Z.draw(cv);};
window.STIER_STALL=true;
})();
