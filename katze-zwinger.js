'use strict';
// =====================================================================================================
// ARENA THEORY · KATZEN · KÄFIG (KA7; gehört zu dist/katze.js, eigenständige Testversion, ändert keine Spieldatei)
// Gewölbe mit drei Käfigen nach dem Vorbild von dist/hund-zwinger.js (Mauer, Fackeln, Gitter, Reste früherer Gegner übernommen).
// Eine Katze je Käfig, Löwen auch zu zweit. Jede Katze wechselt selbst zwischen 18 Verhaltensweisen (nach Wildheit, Mut, Ausdauer):
// am Gitter auf und ab laufen, wie eine Sphinx liegen, auf der Seite schlafen, auf dem Rücken liegen, sitzen, sich putzen (Pfote lecken,
// übers Gesicht wischen), strecken, gähnen, Krallen am Pfosten wetzen, mit der Pranke durchs Gitter schlagen, Fleisch fressen und knurren,
// trinken, lauern mit zuckender Schwanzspitze, wittern mit hochgezogener Lippe (Flehmen), markieren, brüllen (Großkatzen) oder schnurren,
// starr den Wärter (den Betrachter) fixieren. Alles über KATZE.go/pose/turn/express und die Überlagerung a.over, nichts eigens gezeichnet
// außer Käfig, Pfosten, Trog, Fleisch und Spritzer. Reine Darstellung, kein Spielzustand. Mauer und Boden werden einmal vorgezeichnet.
// Laute: Aufrufe KATZE.playSound?.(art, Katze) – die Stimmen kommen mit KA8 (katze-sound.js).
// =====================================================================================================
(()=>{
const K=window.KATZE,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x);},rnd=(a,b)=>a+Math.random()*(b-a);
const Z={cages:[],t:0,last:0,visible:true,auto:true,bg:null};K.zwinger=Z;
// Verhaltensweisen: Bedienung Deutsch, Spiel Englisch; Dauer [von, bis] in Sekunden (ohne den Weg dorthin)
const ACTS={pace:{de:'läuft am Gitter auf und ab',en:'paces along the bars'},sphinx:{de:'liegt wie eine Sphinx',en:'lies like a sphinx',d:[5,9]},
 sleep:{de:'schläft auf der Seite',en:'sleeps on its side',d:[9,15]},back:{de:'liegt auf dem Rücken',en:'rolls onto its back',d:[4,6.5]},sit:{de:'sitzt',en:'sits',d:[4,7]},
 groom:{de:'putzt sich',en:'grooms itself',d:[7,10]},stretch:{de:'streckt sich',en:'stretches',d:[5.6,5.6]},yawn:{de:'gähnt',en:'yawns',d:[3.6,3.6]},
 post:{de:'wetzt die Krallen am Pfosten',en:'sharpens its claws on the post',d:[3.6,5]},swipe:{de:'schlägt mit der Pranke durchs Gitter',en:'swipes through the bars'},
 eat:{de:'frisst und knurrt',en:'tears at its meat, growling',d:[7,11]},drink:{de:'trinkt',en:'drinks',d:[3,5]},twitch:{de:'lauert, die Schwanzspitze zuckt',en:'watches, tail tip twitching',d:[3.5,5.5]},
 flehmen:{de:'wittert mit hochgezogener Lippe',en:'curls its lip at a smell',d:[4.8,4.8]},mark:{de:'markiert den Pfosten',en:'marks the post',d:[2.8,2.8]},
 roar:{de:'brüllt',en:'roars'},purr:{de:'schnurrt',en:'purrs',d:[5,8]},stare:{de:'fixiert den Wärter',en:'stares at the keeper',d:[3.5,5.5]}};
Z.ACTS=ACTS;
// KA26b (Schlussprüfung Käfig): Korrekturen nach dem Durchsehen aller Sorten; Notausschalter Z.ka26b=false oder ?katzeKaefig26b=0 (dann genau wie vorher)
Z.MARKT={ta:1.7,tc:.1};// Schwanz beim Markieren (KA26b)
Z.ka26b=true;try{if(new URLSearchParams(location.search).get('katzeKaefig26b')==='0')Z.ka26b=false;}catch{}
// Brüllen können nur Löwe, Tiger, Leopard, Jaguar (dazu Höhlenlöwe, Amerikanischer Löwe, Ngandong-Tiger, Liger, Tigon); alle anderen schnurren (KATZEN_FAHRPLAN.md, Abschnitt Laute)
const ROARS=new Set(['A','B','C','D','K']),ROARS_ID=new Set(['cavelion','americanlion','ngandong']);Z.roars=D=>ROARS.has(K.breed(D.breed).bauart)||ROARS_ID.has(D.breed);
const voice=D=>Z.roars(D)?'roar':'purr';
const busy=(c,me,k)=>c.cats.some(o=>o!==me&&o.z.act===k);
function weights(c,cat){const D=cat.D,s=D.stats,w=s.wild/100,m=s.mut/100,a=s.ausdauer/100,last=cat.z.last;
 const W={pace:.8+w*2,sphinx:1.6,sleep:1.1+(1-a)*1.4,back:.5,sit:1.2,groom:1.3,stretch:.4,yawn:.6,post:.6+w*.6,swipe:.2+w*1.4*m,eat:.9,drink:.8,twitch:.7+w*.5,flehmen:.6,mark:.4+m*.5,stare:.3+m*1.1};
 W[voice(D)]=Z.roars(D)?1.4+w*1.8:.7;// brüllt deutlich öfter (Thomas 01.12.2026)
 if(last&&W[last])W[last]*=.1;if(['sleep','back','sphinx'].includes(last)){W.stretch+=3;W.yawn+=1.5;}if(last==='eat'){W.drink+=2;W.groom+=2;}if(last==='drink')W.groom+=1;
 for(const k of ['drink','post','eat','swipe','mark'])if(busy(c,cat,k))W[k]=0;return W;}
function pick(W){let s=0;for(const k in W)s+=W[k];let r=Math.random()*s;for(const k in W){r-=W[k];if(r<=0)return k;}return 'sit';}

// ---------------------------------------------------------------- Katzen in die Käfige setzen
// Je Katze einmal gerechnet: wo Kopf, Pranke und Becken liegen (für Trog, Fleisch, Pfosten), damit Maul und Pranke genau dort ankommen.
function offs(D){const SH=K.shapeOf(D.breed),sz=K.szOf(D,SH),q=(mode,O)=>{const a=K.actor(D,mode);a.SH=SH;a.over=O||null;return K.rig(a,0);};
 const st=q('stand'),dr=q('crouch',DRINK),li=q('lie',EAT),re=q('stand',REAR(1,0,0));
 const mouth=R=>R.hcx+7*Math.cos(R.he)+2;return {sz,stand:mouth(st),drink:mouth(dr),eat:mouth(li),paw:re.legs[3].px+1,hip:-st.hx};}
function catOf(D,i){const a=K.actor(D,'stand');a.SH=K.shapeOf(D.breed);a.facing=Math.random()<.5?1:-1;const o=offs(D);
 return {D,a,o,i,z:{act:null,last:null,t:0,dur:1,Os:{}}};}
Z.setCats=function(list){Z.cages=list.slice(0,3).map((x,i)=>{if(!x)return null;const L=Array.isArray(x)?x.slice(0,2):[x],old=Z.cages[i];
 if(old&&old.cats.length===L.length&&old.cats.every((c,j)=>c.D===L[j]))return old;
 const cage={cats:L.map((D,j)=>catOf(D,j)),seed:i*7919+13,marks:[],wet:null,meat:null,spray:[],geo:null};
 cage.cats.forEach((c,j)=>{c.a.dist=(j?-1:1)*20/c.o.sz;});return cage;});Z.sv++;};

// ---------------------------------------------------------------- Bewegen: hinlaufen, nötigenfalls erst wenden (echte Drehung aus KA2b), kurz rückwärts nachsetzen
function moveTo(cat,gx,face){const a=cat.a,sz=cat.o.sz,x=(a.dist||0)*sz,f=K.facing(a),v=a.v||0;
 // KA26b: soll die Katze am Ziel abgewandt stehen (Markieren) und ist das Ziel weit weg, läuft sie erst vorwärts hin und setzt nur das letzte Stück rückwärts
 // (vorher kroch sie bis zu 20 s rückwärts durch den ganzen Käfig).
 if(Z.ka26b&&face&&Math.sign(gx-x)!==face&&Math.abs(gx-x)>16*sz)face=Math.sign(gx-x);
 if(a.turn||a.turnWant){K.go(a,null);return false;}
 if(face&&face!==f){a.back=0;K.go(a,null);if(v<1&&!K.moving(a))K.turn(a);return false;}
 const dx=gx-x,hs=Math.sqrt(cl(a.cat.weight/200,.3,2)),stop=v*v/(2*(60+1.2*v)/hs*1.4)*sz;
 if(Math.abs(dx)<=Math.max(2.5,stop)){K.go(a,null);return v<1&&!K.moving(a);}
 const back=Math.sign(dx)!==f;if(back&&!face&&Math.abs(dx)>16*sz){K.go(a,null);if(v<1&&!K.moving(a))K.turn(a);return false;}
 if(!!a.back!==back&&v>1){K.go(a,null);return false;}a.back=back?1:0;K.go(a,back?'stalk':'walk');return false;}
// Kopf (Maul) an eine Stelle bringen: erst zum Ziel hin drehen, dann so weit gehen, dass das Maul in der gewünschten Haltung dort liegt
function headTo(cat,T,off){const sz=cat.o.sz,x=(cat.a.dist||0)*sz,z=cat.z;if(!z.hf)z.hf=Math.sign(T-x)||K.facing(cat.a);return moveTo(cat,T-z.hf*off*sz,z.hf);}

// ---------------------------------------------------------------- Überlagerungen (Zahlen für KATZE a.over, Schlüssel wie in dist/katze.js)
const DRINK={he:-.7,ne:-.6,mouth:.15};
// Auf dem Rücken: die Haltung „Stand“ wird gespiegelt gezeichnet (Rücken am Boden), die Läufe angewinkelt in der Luft, der Kopf liegt seitlich im Sand
const BACK={ne:-.5,he:.2,nx:-9,ny:-9,na:1.3,fx:-5,fy:-13,fa:1.5,tdy:-9,tdx:7,ax:5,ay:-7,ear:-.3};const EAT={he:-.55,ne:-.45};
// Aufgerichtet am Pfosten (wie das Boxen aus KA3b): e wie weit aufgerichtet, s1/s2 Strich der nahen und fernen Pranke (0 oben … 1 unten)
function REAR(e,s1,s2){return {p:.9*e,hx:-8*e,hy:4*e,bend:-e,ta:.4*e,nx:6*e,ny:(-16+11*s1)*e,na:(1-.3*s1)*e,fx:4*e,fy:(-20+11*s2)*e,fa:(1-.3*s2)*e,claws:e};}
const add=(O,P,w=1)=>{for(const k in P)O[k]=(O[k]||0)+P[k]*w;return O;};

// ---------------------------------------------------------------- Verhalten beginnen
function geo(c){return c.geo||{E:100,post:90,gate:-100,bowl:-78,meatX:-20,lo:-60,hi:50};}
Z.start=function(c,cat,k){const z=cat.z,a=cat.a,D=cat.D,G=geo(c);if(k==='roar'||k==='purr')k=voice(D);
 if(z.act&&z.act!==k)z.last=z.act;z.act=k;z.t=0;z.arr=false;z.hf=0;z.n=0;z.ev=0;z.roll=0;z.flip=false;z.u=0;a.pace=1;a.back=0;
 const d=ACTS[k].d;z.dur=d?rnd(d[0],d[1]):99;
 if(k==='pace'){z.laps=2+Math.round(D.stats.wild/100*3);z.goal=K.facing(a)>0?G.hi:G.lo;a.pace=.9+.3*D.stats.wild/100;}
 if(k==='swipe')z.n=2+(Math.random()<.5?1:0);
 if(k==='roar')z.n=3+(Math.random()<.5?1:0),z.dur=z.n*4+1.6;
 if(k==='eat'&&!(c.meat&&c.meat.left>.15))c.meat={x:G.meatX+rnd(-10,10),left:1,t0:Z.t};
 if(['sit','groom','yawn'].includes(k)&&a.mode!=='sit'&&!(k==='yawn'&&['lie','side','crouch'].includes(a.mode)))K.pose(a,'sit');
 if(k==='purr'&&!['sit','lie'].includes(a.mode))K.pose(a,Math.random()<.5?'sit':'lie');
 if(['sphinx','sleep','back'].includes(k))K.pose(a,'lie');
 if(['stretch','flehmen','stare','roar'].includes(k))K.pose(a,'stand');
 if(k==='twitch')K.pose(a,'crouch');};
// Manuell auslösen (Editor): Käfig i, Katze j
Z.trigger=(i,j,k)=>{const c=Z.cages[i],cat=c&&c.cats[j];if(!cat||!ACTS[k])return;const a=cat.a;if(cat.z.act==='back'&&cat.z.flip){K.snap(a,'lie');}if(a.turn&&cat.z.act==='stare')a.turn=null;Z.start(c,cat,k);};
function next(c,cat){if(Z.auto)Z.start(c,cat,pick(weights(c,cat)));else{const z=cat.z;z.last=z.act;z.act=null;}}
const snd=(k,D)=>{if(Z.visible)K.playSound?.(k,D);};

// ---------------------------------------------------------------- Verhalten ablaufen lassen (je Bild, vor KATZE.step)
function tick(c,cat,dt){const z=cat.z,a=cat.a,D=cat.D,G=geo(c),sz=cat.o.sz,t=Z.t,O={},settled=!K.moving(a)&&(a.v||0)<1&&!a.turn&&!a.turnWant;
 z.t+=dt;if(!z.act){if(Z.auto)next(c,cat);a.over=smooth(z,O,dt);return;}
 const u=()=>z.u+=dt,env=(x,d,r)=>sm(x/r)*sm((d-x)/r),done=()=>{a.back=0;K.go(a,null);next(c,cat);};
 switch(z.act){
 case 'pace':{if(moveTo(cat,z.goal)){if(--z.laps<=0){done();break;}z.goal=z.goal>0?G.lo:G.hi;}break;}
 case 'sit':case 'sphinx':{if(settled){u();if(Math.random()<dt*.25)K.express(a,'ears',t);if(z.act==='sphinx'&&Math.random()<dt*.12)K.express(a,'lash',t);}if(z.u>=z.dur)done();break;}
 case 'sleep':{if(settled&&a.mode==='lie'&&!z.n){z.n=1;K.pose(a,'side');}if(z.n&&settled){u();O.blink=z.u>.6?1:0;O.ear=-.25*sm(z.u);}if(z.u>=z.dur){K.pose(a,'lie');done();}break;}
 case 'back':{// aus der Sphinx über die Seite auf den Rücken rollen, mit den Pfoten in der Luft rudern, zurückrollen
  if(!settled&&!z.ev)break;z.ev=1;u();const R=.75,hold=z.dur;let r;
  if(z.u<R)r=z.u/R;else if(z.u<R+hold)r=1;else r=1-(z.u-R-hold)/R;r=cl(r,0,1);z.roll=r;
  if(r>=.5&&!z.flip){z.flip=true;K.snap(a,'stand');}else if(r<.5&&z.flip){z.flip=false;K.snap(a,'lie');}
  if(z.flip){const e=sm((r-.5)*2),w=z.u*TAU*.55;add(O,BACK);add(O,{nx:-4*Math.sin(w),ny:-5*Math.sin(w*1.3),fx:-3*Math.sin(w+1.7),fy:-4*Math.sin(w*1.1+.6),tdx:4*Math.sin(w*.8),tdy:-4*Math.sin(w*.9+1),he:.1*Math.sin(w*.4),lash:.3},e);}
  if(z.u>=2*R+hold){z.roll=0;done();}break;}
 case 'groom':{if(a.mode==='sit'&&settled){u();const T=z.u%5.6,lick=T<3.4,e=env(z.u,z.dur,.5);
   if(lick){const ph=(T%1.1)/1.1,bob=Math.sin(ph*TAU);add(O,{nx:16,ny:-38,na:1.8,he:-.5+.08*bob,ne:-.1,tongue:sm(ph*4)*sm((1-ph)*4),mouth:.12},e);}
   else{const ph=((T-3.4)%1.1)/1.1,s=Math.sin(ph*Math.PI);add(O,{nx:16-7*s,ny:-38-16*s,na:1.8+.5*s,he:-.5+.25*s,ne:-.1,blink:s>.3?1:0},e);}}
  if(z.u>=z.dur)done();break;}
 case 'stretch':{if(a.mode==='stand'&&settled){u();const e=env(z.u,2.4,.7);add(O,{p:-.36,hx:-2,hy:2,ne:-.15,ta:.8,nx:15,ny:3,na:1.1,fx:13,fy:3,fa:1.1,claws:sm((z.u-.7)*3)*sm((1.9-z.u)*3),ear:-.3},e);
   if(z.u>=1.9&&!z.n){z.n=1;K.express(a,'yawn',t);}}if(z.u>=z.dur)done();break;}
 case 'yawn':{if(settled){if(!z.n){z.n=1;K.express(a,'yawn',t);}u();}if(z.u>=z.dur)done();break;}
 case 'post':{// zum Pfosten, aufrichten, mit beiden Pranken abwechselnd die Rinde herunterziehen
  if(!z.arr){z.arr=moveTo(cat,G.post-cat.o.paw*sz,1);break;}u();const e=env(z.u,z.dur,.6),q=Math.max(0,z.u-.6)/.55,s1=q-Math.floor(q),s2=(q+.5)-Math.floor(q+.5),k1=s1<.6?sm(s1/.6):1-sm((s1-.6)/.4),k2=s2<.6?sm(s2/.6):1-sm((s2-.6)/.4);
  add(O,REAR(e,k1*e,k2*e));O.ear=-.2*e;if(z.u>.6&&Math.floor(q)!==z.n&&e>.9){z.n=Math.floor(q);if(c.marks.length<16){c.marks.push({y:20+Math.random()*30,x:Math.random()*8-4});Z.sv++;}snd('scratch',D);}
  if(z.u>=z.dur)done();break;}
 case 'swipe':{// zum Gittertor, droht, schlägt zwei- bis dreimal mit ausgefahrenen Krallen durchs Gitter
  if(!z.arr){z.arr=moveTo(cat,G.gate+(cat.o.stand+3)*sz,-1);if(z.arr){K.express(a,'snarl',t);snd('snarl',D);}break;}u();const d=1+z.n*.62+.6,e=env(z.u,d,.35);
  add(O,{ear:-1,lip:.8,mouth:.3,lash:1,hy:2,ne:-.1,sc:.6},e);const v=(z.u-.8)/.62;if(v>0&&v<z.n){const s=v-Math.floor(v),w=sm(s/.3)*sm((1-s)/.35),f=sm((s-.15)/.3);add(O,{nx:8+16*f,ny:-26+16*f,na:1.2-.6*f,claws:1},w);if(s<.05&&!z.ev2){z.ev2=1;snd('hiss',D);}if(s>.5)z.ev2=0;}
  if(z.u>=d)done();break;}
 case 'eat':{// Fleisch fliegt durchs Tor herein, die Katze legt sich darüber, reißt Stücke ab und knurrt dabei
  const M=c.meat;if(Z.t-M.t0<.8){break;}if(!z.arr){z.arr=headTo(cat,M.x,cat.o.eat);if(z.arr)K.pose(a,'lie');break;}
  if(a.mode!=='lie'||!settled){break;}u();const e=env(z.u,z.dur,.6),ch=Math.sin(z.u*9),tear=Math.max(0,Math.sin(z.u*TAU/1.6))**8;
  add(O,EAT,e);add(O,{mouth:.22+.18*ch*ch+.3*tear,ne:.18*tear,he:.12*tear},e);
  const gp=z.u%3.4;if(gp<1.1){add(O,{lip:.85*sm(gp/.2)*sm((1.1-gp)/.2),ear:-.8*sm(gp/.2)*sm((1.1-gp)/.2)},e);if(!z.ev&&gp<.1){z.ev=1;snd('growl',D);}}else z.ev=0;
  M.left=Math.max(0,M.left-dt/z.dur);if(z.u>=z.dur){M.left=0;K.pose(a,'stand');done();}break;}
 case 'drink':{if(!z.arr){z.arr=headTo(cat,G.bowl,cat.o.drink);if(z.arr)K.pose(a,'crouch');break;}if(a.mode!=='crouch'||!settled)break;u();const e=env(z.u,z.dur,.5);
  add(O,DRINK,e);O.tongue=e*(Math.sin(z.u*TAU*2.2)>0?.7:.15);c.ripple=Z.t;if(z.u>=z.dur){K.pose(a,'stand');done();}break;}
 case 'twitch':{if(settled){u();const e=sm(z.u/.5),p=Math.sin(z.u*TAU*.9);add(O,{ear:.5,blink:-1,lash:.3+.25*Math.max(0,p)**6},e);}if(z.u>=z.dur)done();break;}
 case 'flehmen':{if(a.mode==='stand'&&settled){u();const e=env(z.u,1.5,.4);add(O,{ne:-.55,he:-.45,ear:.2},e);if(z.u>1.3&&!z.n){z.n=1;K.express(a,'flehmen',t);}}if(z.u>=z.dur)done();break;}
 case 'mark':{// mit dem Hinterteil zum Pfosten, Schwanz senkrecht, spritzt nach hinten an den Pfosten
  if(!z.arr){z.arr=moveTo(cat,G.post-(cat.o.hip+(Z.ka26b?12:3))*sz,-1);break;}/* KA26b: Hinterteil (nicht das Hüftgelenk) an den Pfosten, Schwanz bleibt im Käfig */u();const e=env(z.u,z.dur,.45);// KA26b: Schwanz steil hoch und zitternd wie beim echten Markieren (vorher schräg nach hinten, ragte in den Nachbarkäfig)
  add(O,Z.ka26b?{ta:Z.MARKT.ta,tc:Z.MARKT.tc+.12*Math.sin(z.u*38),hy:3,ear:-.2}:{ta:1.8,tc:-1.6,hy:3,ear:-.2},e);
  if(z.u>.7&&z.u<1.4){const R=K.rig(a,t),hx=(a.dist||0)*sz-(R.hx-2)*sz,hy=-(-R.hy-4)*sz;for(let i=0;i<3;i++)c.spray.push({x:hx,y:hy,vx:rnd(60,110),vy:rnd(-30,10),life:.6});c.wet={t:Z.t,y:-hy};}
  if(z.u>=z.dur)done();break;}
 case 'roar':{if(a.mode==='stand'&&settled){u();const T=z.u-.3,i=Math.floor(T/4);if(T>0&&i<z.n&&i>=z.ev){z.ev=i+1;K.express(a,'roar',t);snd('roar',D);}
   if(T>z.n*4-.4){const g=T-(z.n*4-.4);O.mouth=.25*Math.max(0,Math.sin(g*TAU*1.4))*sm((1.6-g)*2);}O.lash=.4;}if(z.u>=z.dur)done();break;}
 case 'purr':{if(settled){u();const b=z.u%2.6;O.blink=b>1.6&&b<2.4?1:0;O.ear=-.15;if(!z.ev){z.ev=1;snd('purr',D);}}if(z.u>=z.dur)done();break;}
 case 'stare':{// dreht den Kopf zum Betrachter (eingefrorene Wendung aus KA2b), starrt ohne zu blinzeln, nur die Schwanzspitze zuckt
  if(!z.ev){if(!settled||a.mode!=='stand')break;z.ev=1;a.turn={t0:t,dur:1.2,from:K.facing(a)};}u();const r=sm(z.u/.6)*sm((z.dur-z.u)/.6),dur=a.turn.dur;
  a.turn.t0=t-.28*r*dur;O.blink=-1;O.ear=.5;O.lash=.2+.2*Math.max(0,Math.sin(z.u*TAU*.7))**8;if(z.u>=z.dur){a.turn=null;a.tl=0;done();}break;}}
 a.over=smooth(z,O,dt);}
// Überlagerung weich nachführen (kein Sprung, wenn ein Verhalten abbricht oder wechselt)
function smooth(z,O,dt){const S=z.Os,f=Math.min(1,dt*12);let any=false;for(const k in O)if(!(k in S))S[k]=0;
 for(const k in S){const v=O[k]||0;S[k]+=(v-S[k])*(k==='blink'?1:f);if(Math.abs(S[k])<1e-3&&!O[k])delete S[k];else any=true;}return any?S:null;}

// ---------------------------------------------------------------- Zeichnen (Mauer, Fackeln, Gitter und Knochen aus dist/hund-zwinger.js übernommen)
function background(W,H){if(Z.bg&&Z.bg.width===W&&Z.bg.height===H)return Z.bg;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 c.fillStyle='#120d0a';c.fillRect(0,0,W,H);for(let y=0;y<H*.78;y+=22)for(let x=-((y/22)%2)*24;x<W;x+=48){const v=((x*7+y*13)%17+17)%17/17;c.fillStyle=`rgb(${38+v*14|0},${30+v*10|0},${24+v*8|0})`;c.fillRect(x+1,y+1,46,20);}
 c.fillStyle='#0b0806';for(let x=0;x<W;x+=W/3){c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+W/6,-40,x+W/3,0);c.lineTo(x+W/3,26);c.quadraticCurveTo(x+W/6,-10,x,26);c.fill();}
 const fy=H*.78;c.fillStyle='#2a2018';c.fillRect(0,fy,W,H-fy);for(let i=0;i<300;i++){const x=(i*73.3)%W,y=fy+((i*37)%100)/100*(H-fy);c.fillStyle=i%3?'#a08a4a':'#7a6838';c.fillRect(Math.round(x),Math.round(y),5+(i%4),1);}
 c.fillStyle='#00000055';c.fillRect(0,fy,W,6);return Z.bg=cv;}
function torch(c,x,y,t){const f=Math.sin(t*17+x)*1.5+Math.sin(t*7.3+x*2);c.fillStyle='#3a2a1a';c.fillRect(x-3,y,6,26);c.fillStyle='#6a4a2a';c.fillRect(x-6,y-2,12,5);c.fillStyle='#f0a032';c.beginPath();c.ellipse(x,y-9+f*.4,6,11+f,0,0,TAU);c.fill();c.fillStyle='#ffe28a';c.beginPath();c.ellipse(x,y-6,3,6,0,0,TAU);c.fill();}
function skull(c,x,y,k,rot=0,blood=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
 c.fillStyle='#e3d8bf';c.beginPath();c.ellipse(0,-4.2,4.6,4,0,0,TAU);c.fill();c.fillRect(-3.2,-2,6.4,3.2);c.fillStyle='#c9bc9c';c.fillRect(-4.4,-3,1.2,3);
 c.fillStyle='#1a120d';c.fillRect(-2.8,-4.4,2,1.8);c.fillRect(.9,-4.4,2,1.8);c.fillRect(-.4,-2.2,.9,1.1);c.fillStyle='#d6cbb0';for(let i=0;i<5;i++)c.fillRect(-2.6+i*1.1,.9,.8,1);
 if(blood){c.fillStyle='#6d1a12';c.fillRect(1.6,-6.8,2,1.2);c.fillRect(-4,0,2.2,1);}c.restore();}
function femur(c,x,y,k,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.fillStyle='#ddd1b6';c.fillRect(-7,-.7,14,1.4);c.beginPath();c.arc(-7,-.6,1.3,0,TAU);c.arc(-7,.6,1.3,0,TAU);c.arc(7,-.6,1.3,0,TAU);c.arc(7,.6,1.3,0,TAU);c.fill();c.restore();}
function ribs(c,x,y,k){c.save();c.translate(x,y);c.scale(k,k);c.strokeStyle='#d9ccb0';c.lineWidth=.8;for(let i=0;i<5;i++){c.beginPath();c.arc(i*2.2,0,3.2,Math.PI*1.05,Math.PI*1.95);c.stroke();}c.fillStyle='#cbbd9e';c.fillRect(-1,-3.6,11,.9);c.restore();}
function helmet(c,x,y,k){c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#6d6a62';c.beginPath();c.ellipse(0,-2.5,4.4,3,0,Math.PI,0);c.fill();c.fillRect(-5,-2.6,10,1.2);c.fillStyle='#8f8b80';c.fillRect(-3,-5,3,.8);c.fillStyle='#3a3732';c.fillRect(1,-4.2,1.6,1.6);c.restore();}
function bars(c,x0,x1,y0,y1){c.fillStyle='#1d1a18';c.fillRect(x0,y0,x1-x0,8);c.fillRect(x0,y1-8,x1-x0,8);c.fillRect(x0,(y0+y1)/2-3,x1-x0,6);
 for(let x=x0+8;x<x1;x+=22){c.fillStyle='#2b2724';c.fillRect(x,y0,6,y1-y0);c.fillStyle='#4a4440';c.fillRect(x+1,y0,2,y1-y0);c.fillStyle='#14110f';c.fillRect(x+5,y0,1,y1-y0);}
 c.fillStyle='#5a524c';for(let x=x0+6;x<x1;x+=22){c.fillRect(x+3,y0+2,3,3);c.fillRect(x+3,y1-6,3,3);}
 c.fillStyle='#0d0b0a';c.fillRect(x0-4,y0-4,8,y1-y0+8);c.fillRect(x1-4,y0-4,8,y1-y0+8);}
// Gitter und Namensschild vor den Käfigen: einmal je Bildgröße vorgezeichnet (ein drawImage statt vieler Rechtecke)
function front(W,H,nb){const key=W+'x'+H+(nb?'n':'');if(Z.fg&&Z.fg.key===key)return Z.fg;const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.key=key;const c=cv.getContext('2d'),cw=W/3,fy=Math.round(H*.88),y0=Math.round(H*.2);
 for(let i=0;i<3;i++){const x0=i*cw+10,x1=(i+1)*cw-10,cx=(x0+x1)/2;if(!nb)bars(c,x0,x1,y0,fy+6);c.fillStyle='#4a3a26';c.fillRect(cx-78,y0+10,156,36);c.strokeStyle='#8a6a3a';c.strokeRect(cx-78+.5,y0+10.5,155,35);}
 // Licht im Gewölbe (ruhig, darum mit vorgezeichnet)
 const g=c.createRadialGradient(W/2,H*.4,40,W/2,H*.5,W*.7);g.addColorStop(0,'rgba(255,170,80,.06)');g.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=g;c.fillRect(0,0,W,H);
 return Z.fg=cv;}
// Fackelschein: einmal vorgezeichnet, flackert nur über die Deckkraft
function glow(H){if(Z.gl&&Z.gl.height===Math.round(H*.7))return Z.gl;const cv=document.createElement('canvas');cv.width=300;cv.height=Math.round(H*.7);const c=cv.getContext('2d'),gg=c.createRadialGradient(150,H*.28,5,150,H*.35,150);
 gg.addColorStop(0,'rgba(255,160,60,.12)');gg.addColorStop(1,'rgba(255,160,60,0)');c.fillStyle=gg;c.fillRect(0,0,300,cv.height);return Z.gl=cv;}
// Gittertor an der Seitenwand (zum Gang, durch das Fleisch hereinfliegt): schmal, weil von vorn gesehen
function gate(c,x,y0,fy){c.fillStyle='#0a0705';c.fillRect(x-10,y0+20,22,fy-y0-20);for(let i=0;i<3;i++){c.fillStyle='#3a3430';c.fillRect(x-8+i*7,y0+20,3,fy-y0-20);c.fillStyle='#57504a';c.fillRect(x-8+i*7,y0+20,1,fy-y0-20);}
 c.fillStyle='#2b2724';c.fillRect(x-12,y0+18,26,5);c.fillRect(x-12,(y0+fy)/2,26,4);}
// Kratzpfosten: Stamm mit Rinde, die Kratzspuren bleiben stehen
function post(c,x,fy,k,cage){const w=Math.round(9*k),h=Math.round(62*k);c.fillStyle='#3b2a1a';c.fillRect(x-w,fy-h,w*2,h);c.fillStyle='#5a4128';c.fillRect(x-w+2,fy-h,3,h);c.fillStyle='#24180e';c.fillRect(x+w-3,fy-h,3,h);
 for(let i=0;i<9;i++){c.fillStyle='#2a1d12';c.fillRect(x-w+((i*5)%(w*2-4)),fy-h+i*h/9,3,Math.round(4*k));}c.fillStyle='#4a3520';c.fillRect(x-w-2,fy-h-3,w*2+4,4);
 for(const m of cage.marks){c.fillStyle='#c9a66e';const yy=Math.round(fy-m.y*k*1.1);c.fillRect(Math.round(x-w+3+m.x),yy,1,Math.round(14*k));c.fillRect(Math.round(x-w+6+m.x),yy+1,1,Math.round(13*k));c.fillRect(Math.round(x-w+9+m.x),yy,1,Math.round(12*k));}
}
function wet(c,x,fy,k,cage){const W=cage.wet;if(!W)return;const w=Math.round(9*k),al=cl(1-(Z.t-W.t)/25,0,1);if(al>0){c.fillStyle=`rgba(20,12,6,${.5*al})`;c.fillRect(x-w,Math.round(fy-W.y*k)-Math.round(6*k),w*2,Math.round(16*k));}else cage.wet=null;}
function trough(c,x,fy,k,rip){const w=Math.round(16*k);c.fillStyle='#4a4440';c.fillRect(x-w,fy-Math.round(7*k),w*2,Math.round(7*k));c.fillStyle='#6a625a';c.fillRect(x-w,fy-Math.round(7*k),w*2,2);c.fillStyle='#2e5560';c.fillRect(x-w+3,fy-Math.round(6*k),w*2-6,2);
}
function ripple(c,x,fy,k){const w=Math.round(16*k);c.fillStyle='#8fb8c0';for(let i=0;i<3;i++){const r=((Z.t*2+i/3)%1)*w*.8;c.fillRect(Math.round(x-r),fy-Math.round(6*k),2,1);c.fillRect(Math.round(x+r),fy-Math.round(6*k),2,1);}}
// Fleisch: Keule mit Knochen; wird beim Fressen kleiner, am Ende bleibt der Knochen
function meat(c,x,y,k,left){const s=.45+.55*left;c.fillStyle='#e3d8bf';c.fillRect(Math.round(x+4*k),Math.round(y-3*k),Math.round(7*k),Math.round(2*k));c.fillRect(Math.round(x+10*k),Math.round(y-4*k),Math.round(2*k),Math.round(4*k));
 if(left>.02){c.fillStyle='#7d1f17';c.fillRect(Math.round(x-9*k*s),Math.round(y-7*k*s),Math.round(14*k*s),Math.round(7*k*s));c.fillStyle='#a5362a';c.fillRect(Math.round(x-8*k*s),Math.round(y-7*k*s),Math.round(10*k*s),Math.round(2*k*s));c.fillStyle='#e8d7b8';c.fillRect(Math.round(x-9*k*s),Math.round(y-4*k*s),Math.round(2*k*s),Math.round(2*k*s));}}
// Geometrie je Käfig in Welt-Einheiten (Pixel = Welt · k); die größte Katze im Käfig bestimmt den Maßstab
function layout(cage,cw){const sz=Math.max(...cage.cats.map(c=>c.o.sz)),k=Math.min(1.9,(cw-40)/(210*sz)),E=(cw/2-14)/k,m=Math.max(...cage.cats.map(c=>c.o.stand*c.o.sz))+6;
 cage.geo={k,E,gate:-E+4/k,post:E-14/k,bowl:-E+44/k,meatX:-E*.15,lo:-E+m,hi:E-20/k-m};return cage.geo;}
// Alles Ruhige (Gewölbe, Käfiginneres, Tor, Knochen, Trog, Pfosten mit Kratzspuren) einmal vorgezeichnet; neu nur bei anderen Katzen oder neuer Kratzspur (Z.sv)
function scene(W,H){const key=W+'x'+H+':'+Z.sv;if(Z.sc&&Z.sc.key===key)return Z.sc;const cv=Z.sc&&Z.sc.width===W&&Z.sc.height===H?Z.sc:document.createElement('canvas');cv.width=W;cv.height=H;cv.key=key;
 const c=cv.getContext('2d'),cw=W/3,fy=Math.round(H*.88),y0=Math.round(H*.2);c.imageSmoothingEnabled=false;c.drawImage(background(W,H),0,0);
 for(let i=0;i<3;i++){const x0=i*cw+10,x1=(i+1)*cw-10,cage=Z.cages[i],cx=(x0+x1)/2;c.fillStyle='#00000066';c.fillRect(x0,y0,x1-x0,fy-y0);if(!cage)continue;
  const G=cage.geo&&cage.geo.cw===cw?cage.geo:Object.assign(layout(cage,cw),{cw}),k=G.k,X=w=>Math.round(cx+w*k);gate(c,X(G.gate),y0,fy);
  const r=n=>((Math.sin(cage.seed*12.9898+n*78.233)*43758.5453)%1+1)%1;
  c.fillStyle='rgba(80,14,10,.55)';c.beginPath();c.ellipse(X((r(1)-.5)*G.E),fy-2,22+r(2)*14,3,0,0,TAU);c.fill();
  femur(c,X((r(3)-.3)*G.E),fy-2,k*.85,(r(4)-.5)*.6);ribs(c,X(-r(7)*G.E*.6),fy-1,k*.8);if(r(8)<.6)helmet(c,X((r(9)-.2)*G.E*.7),fy-1,k*.85);skull(c,X(G.E*.35),fy-1,k*.8,.15,1);
  trough(c,X(G.bowl),fy,k,false);post(c,X(G.post),fy,k,cage);}
 return Z.sc=cv;}
Z.sv=0;
Z.draw=function(cv){const c=cv.getContext('2d'),W=cv.width,H=cv.height,t=Z.t;c.imageSmoothingEnabled=false;c.drawImage(scene(W,H),0,0);
 const cw=W/3,fy=Math.round(H*.88),y0=Math.round(H*.2);
 for(let i=0;i<3;i++){const x0=i*cw+10,x1=(i+1)*cw-10,cage=Z.cages[i],cx=(x0+x1)/2;
  if(cage){const G=cage.geo,k=G.k,X=w=>Math.round(cx+w*k);
   wet(c,X(G.post),fy,k,cage);if(cage.ripple&&Z.t-cage.ripple<.2)ripple(c,X(G.bowl),fy,k);
   const M=cage.meat;if(M){const f=cl((Z.t-M.t0)/.8,0,1);if(f<1){const xx=lerpN(G.gate,M.x,f),yy=-(Math.sin(f*Math.PI)*50+(1-f)*30);meat(c,X(xx),fy+yy*k,k,1);}else meat(c,X(M.x),fy-1,k,M.left);}
   if(Z.ka26b){c.save();c.beginPath();c.rect(x0,0,x1-x0,H);c.clip();}// KA26b: nichts von der Katze (Schwanz beim Markieren, Laufen am Rand) ragt über Mauer und Gitter in den Nachbarkäfig
   for(let j=cage.cats.length-1;j>=0;j--){const cat=cage.cats[j],a=cat.a,z=cat.z,kk=k*(j?.93:1),px=X((a.dist||0)*cat.o.sz),py=fy-(j?9:0);
    c.save();if(j)c.globalAlpha=.97;
    if(z.roll>0){// Rollen um die Längsachse: im Bild ist das ein Stauchen der Höhe (cos), auf dem Rücken die Haltung „Ducken“ gespiegelt
     let s=Math.cos(Math.PI*z.roll);if(Math.abs(s)<.3)s=s<0?-.3:.3;const off=(s<0?(Z.ka26b?backH(cat):47*cat.o.sz):24*cat.o.sz)*kk;c.fillStyle='#1c140c50';c.beginPath();c.ellipse(px,py+1,44*cat.o.sz*kk,4*kk,0,0,TAU);c.fill();
     c.translate(px,py-off*(1-s)/2);c.scale(1,s);K.draw(c,a,0,0,kk,1,{time:t,noShadow:true});}
    else K.draw(c,a,px,py,kk,1,{time:t});
    c.restore();}
   for(const p of cage.spray){c.fillStyle='rgba(225,205,120,.85)';c.fillRect(X(p.x),Math.round(fy+p.y*k),2,2);}
   if(Z.ka26b)c.restore();
   const L=cage.cats.map(ct=>ct.D.name).join(' & '),A=cage.cats.map(ct=>ct.z.act?ACTS[ct.z.act].de:'wartet');cage.label=[L,A.join(' · ')];}
  else{c.fillStyle='#6b5d45';c.font='12px system-ui';c.textAlign='center';c.fillText('leer',cx,(y0+fy)/2);}
}
 c.drawImage(front(W,H,Z.noBars),0,0);// Gitter, Schilder und Licht einmal vorgezeichnet; Editor: Gitter ausblenden zum genauen Hinsehen
 for(let i=0;i<3;i++){const cage=Z.cages[i],cx=(i+.5)*cw;
  if(cage&&cage.label){c.textAlign='center';c.fillStyle='#ead8a2';c.font='bold 14px Georgia,serif';c.fillText(cage.label[0],cx,y0+26);c.fillStyle='#c5b385';c.font='11px system-ui';c.fillText(cage.label[1].slice(0,40),cx,y0+40);}}
 for(const x of [cw,cw*2])torch(c,x,H*.3,t);
 const gl=glow(H);for(const x of [cw,cw*2]){c.globalAlpha=cl(1+Math.sin(t*13+x)*.17,0,1);c.drawImage(gl,Math.round(x-150),0);}c.globalAlpha=1;
 c.fillStyle='rgba(255,230,180,.25)';for(let i=0;i<30;i++){const x=(i*97+t*8*(1+i%3))%W,y=(i*53+Math.sin(t*.5+i)*20)%(H*.8);c.fillRect(Math.round(x),Math.round(y),1,1);}};
const lerpN=(a,b,f)=>a+(b-a)*f;
// KA26b: Höhe des Rückens über den Pfoten in der Rückenlage, je Katze einmal gemessen (vorher fest 47 × Größe: schwere und hochbeinige Katzen wie Liger,
// Amerikanischer Löwe, Smilodon populator sanken auf dem Rücken bis zu 13 Bildpunkte in den Boden ein)
function backH(cat){if(cat.o.backH)return cat.o.backH;const D=cat.D,a=K.actor(D,'stand');a.SH=K.shapeOf(D.breed);a.over=BACK;K.rig(a,0);
 const W=400,H=260,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');K.draw(c,a,W/2,H-20,1,1,{time:0,noShadow:true});
 const d=c.getImageData(0,0,W,H).data;let top=H-20;for(let y=0;y<H;y++){let hit=false;for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>0){hit=true;break;}if(hit){top=y;break;}}
 return cat.o.backH=Math.max(10,H-20-top);}
Z.backH=backH;
// Einen Zeitschritt rechnen: Verhalten, dann KATZE.step; Spritzer fallen
Z.step=function(dt){Z.t+=dt;for(const cage of Z.cages){if(!cage)continue;for(const cat of cage.cats){tick(cage,cat,dt);K.step(cat.a,dt,Z.t);if(cat.a.pose&&cat.a.pose.to)K.rig(cat.a,Z.t);// Haltungswechsel läuft im Skelett weiter, auch wenn gerade nicht gezeichnet wirdif(cat.z.act==='stare')cat.a.tl=0;
   const G=cage.geo;if(G){const a=cat.a,sz=cat.o.sz,x=(a.dist||0)*sz,lim=G.E-10;if(Math.abs(x)>lim)a.dist=Math.sign(x)*lim/sz;}}
  cage.spray=cage.spray.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.vy+=300*dt;p.y+=p.vy*dt;const G=cage.geo;if(G&&p.x>G.post+2)p.life=0;return p.life>0&&p.y<0;});}};
Z.frame=function(cv,now,rate=1){const dt=Math.min(.05,(now-(Z.last||now))/1000);Z.last=now;if(rate>0)Z.step(dt*rate);Z.draw(cv);};
window.KATZE_ZWINGER=true;
})();
