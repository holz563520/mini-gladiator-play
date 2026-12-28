// WAS DIE DATEI TUT: FS43 (NATUERLICH_FAHRPLAN.md): alles rund um den Boxkampf im Ring: Einmarsch durch die Seile, Anstarren, in den Seilen hängen, Ringrichter, Betreuer in beiden Ecken, Anzählen, Aufstehversuch, fliegende Zähne, der Arm des Siegers geht hoch (M.natur.boxszenen).
// Nur Bild. Geladen und gerufen von natur/boxkampf.js (FS42), das weiter genau abspielt, was box-engine.js vorgibt. Hier wird nie entschieden, wer trifft, fällt oder gewinnt. Notausschalter ?fs43=0 (dazu ?fs42=0, ?fs41=0, ?fs=0).
// Was die Engine kennt und was nicht: Es gibt genau eine Runde (höchstens 30 s), und wer fällt, hat verloren. Darum zählt der Ringrichter immer bis zehn; manche kommen dabei bis aufs Knie und sacken wieder zusammen (versucht). Bei Schädelbruch oder Tod winkt er bei drei ab.
// Zeit: t = Sekunden ab dem Gong (X.t). Vorher der Einmarsch (VOR Sekunden), nach dem Niederschlag oder Schlussgong der Schluss (ENDE). Die Uhr im Kampf bleibt, wie sie ist.
// Wer steht wo: ort(i, t, o) verschiebt die Boxer nur vor dem Gong und nach dem Ende. Im Kampf zieht seil(…) die gemeinsame Mitte so, dass ein schwerer Treffer (die Engine lässt ihn taumeln) genau am Seil landet; der Abstand der beiden bleibt der der Engine.
// Ringrichter und Betreuer sind Arena-Figuren (AN.build) als Kämpfer 3 bis 5 in b.actors, mit a.fs43 = 'richter'|'blau'|'rot'. Kleidung über figureDecor auf der Ebene ihres Körperteils. Betreuer haben a.ringAussen.
// Drunter und drüber: Der Ringrichter hält im Kampf Abstand in der Tiefe und steht immer dahinter, so bleibt die Folge der Boxer unberührt. Beim Armheben entscheidet die Tiefe im Feld (ebenen.js), er steht 3 Punkte davor.
// Prüfen und ansehen: tools/fs-boxszenen.cjs, tests/fs43.cjs. Texte: at3/sprache/boxszenen-en.json. Zahlen sind Vorschläge (Regel 11).
// FS53 (Nacharbeit, aus mit ?fs53=0): Für die Seile werden die Treffer gewählt, nach denen die Engine am längsten Zeit lässt. Kommt gleich die nächste Faust, bleibt er mit den Armen im Seil hängen und bekommt sie dort (r.tief = bis dahin liegt er weit zurück). Beim Anstarren steht der Ringrichter neben den beiden statt dahinter und geht erst zum Trennen dazwischen.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||!N.ring||N.boxszenen)return;
const PI=Math.PI,VOR=6.6,CX=1040,CY=784,kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},auf=(v,a,d)=>sanft((v-a)/d),zw=(v,a,b,d=.2)=>auf(v,a,d)*(1-auf(v,b-d,d)),mix=(a,b,u)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*u):a+(b-a)*u;
const wurf=(s,n)=>{const x=Math.sin(s*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)},rand=(y,h=0)=>180+(y-CY)/104*14+h*.3;
// Zeitplan. Vor dem Gong: ab Gasse, durch die Seile, Mitte, zurück. Nach dem Niederschlag k, nach Punkten p
const EIN={gasse:-VOR,seil:-5.8,drin:-4.7,mitte:-3.35,weg:-1.75,platz:-.65},ZAHL={ab:1.1,je:.5},VERSUCH={ab:2.6,auf:1.7,halt:1.35};
let X=null,Z=null,TX={};
const pick=(L,n)=>L&&L.length?L[Math.floor(wurf(Z.s,n)*L.length)%L.length]:'';

// ══════ Was hat die Engine entschieden? ══════ einmal beim Start gelesen
function lies(T,seed){const r=T.f.result,ko=T.ko,E={};if(ko!=null){E.verl=1-r.winner;E.sieg=r.winner;E.schwer=!!(r.skull[E.verl]||r.dead[E.verl]);const will=((T.f.b[E.verl].g.stats||{}).will||20)/100;E.versucht=!E.schwer&&wurf(seed%9973,91)<.45+.5*will;E.bis=E.schwer?3:10;E.aus=ko+ZAHL.ab+(E.bis-1)*ZAHL.je+(E.schwer?.7:.5);E.hoch=E.aus+1.8}
 else{E.sieg=r.winner;E.verl=r.winner<0?-1:1-r.winner;E.aus=T.ende;E.hoch=T.ende+2.1}
 E.jubel=E.hoch+1.9;E.tafel=E.jubel+1.1;return E}
// Welche schweren Treffer enden in den Seilen? Nur wo die Engine ihn lange taumeln lässt. Der Getroffene fliegt vom Schläger weg, also immer auf seine eigene Seite
const neu=()=>!window.AT3BOXKAMPF||window.AT3BOXKAMPF.fs53!==false;/* FS53 */
function seile53(T){const L=[],Q=T.schlaege;for(const e of T.ev){if(e.type!=='hit'||e.ko||e.t<3.4||e.t>T.ende-2||T.ko!=null&&e.t>T.ko-3.4)continue;const q=T.z[Math.min(T.n-1,Math.floor((e.t+.05)*60))],wer=1-e.who;if(!(q[wer*3+2]>.4))continue;let tief=9,D=1.5;
  for(const s of Q){if(s.wer===wer){const v=s.t==null?s.fin??s.von:s.von;if(v>e.t)D=Math.min(D,v-e.t-.02)}else if(s.t>e.t+.02){if(s.aus==='hit')tief=Math.min(tief,s.t-e.t-.1);else if(s.aus==='block'||s.aus==='dodge')D=Math.min(D,s.t-e.t-.12)}}
  if(D>=.6&&Math.min(tief,D)>=.26)L.push({t:e.t,wer,D,tief:Math.min(tief,D)})}
 // höchstens drei, weit genug auseinander, zusammen möglichst lange zu sehen
 let best=[],wert=0;const such=(i,W,w)=>{if(w>wert){wert=w;best=W}if(W.length<3)for(let j=i;j<L.length;j++){const v=W[W.length-1];if(!v||L[j].t-v.t>=5.6+Math.max(0,v.D-1.05))such(j+1,W.concat(L[j]),w+L[j].D)}};such(0,[],0);return best}
function seile(T){if(neu())return seile53(T);const L=[];for(const e of T.ev){if(e.type!=='hit'||e.ko||L.length>=3)continue;const q=T.z[Math.min(T.n-1,Math.floor((e.t+.05)*60))],wer=1-e.who;if(!(q[wer*3+2]>.4)||e.t<3.4||e.t>T.ende-2||T.ko!=null&&e.t>T.ko-3.4||L.length&&e.t<L[L.length-1].t+5.6)continue;{// Trifft ihn der nächste Schlag schon in den Seilen? Dann muss er rechtzeitig wieder stehen, sonst käme die Faust nicht an (Regel 2)
  const n=T.schlaege.reduce((m,s)=>s.wer===e.who&&s.t>e.t+.02&&s.aus!=='evade'&&s.aus!=='miss'?Math.min(m,s.t):m,1e9),D=Math.min(1.08,n-e.t-.1);if(D<.5)continue;L.push({t:e.t,wer,D})}}return L}
const zug=(r,u)=>u<r.t?sanft((u-r.t+3.2)/3.2):1-sanft((u-r.t-Math.max(1.05,r.D))/3.1);
// Gerufen aus AT3BOXKAMPF.ort: neue Mitte dx. xi = Lage des Getroffenen neben der Mitte, y = seine Tiefe
function seil(L,u,dx,xi,y){for(const r of L){const e=zug(r,u);if(!(e>0))continue;const s=r.wer?1:-1,luft=10+15*(1-sanft((u-r.t)/.22));dx+=(s*(rand(y(r.wer))-luft)-xi(r.wer)-dx)*e}return dx}

// ══════ Figuren: wer hilft mit ══════
const WER={richter:{h:176,w:74,haut:['#c99a72','#8f6547'],haar:'#b9b3a4',stil:1,bart:2,cloth:'#d9cdb0'},blau:{h:168,w:96,haut:['#d3a27a','#98694a'],haar:'#4a3526',stil:0,bart:1,cloth:'#6d5338'},rot:{h:172,w:88,haut:['#b98560','#7d553a'],haar:'#7a756b',stil:0,bart:2,cloth:'#5f4a35'}};
function leute(b,seed){const r0=M.s.rng,L=[];M.s.rng=(seed^0x43f5)>>>0||1;try{for(const k of['richter','blau','rot']){const w=WER[k],g=M.makeGladiator(0,true);g.sex='male';g.height=w.h;g.weight=w.w;g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};g.equipment={weapon:null,secondary:null,shield:null,armor:{}};g.scars=[];Object.assign(g.appearance,{skin:w.haut[0],shade:w.haut[1],hair:w.haar,style:w.stil,beard:w.bart,cloth:w.cloth});g.stats.morale=50;
   const a=window.AN.build({title:'Box',blue:[{kind:'human',key:'x'+k,row:'front',g}],red:[]}).actors[0];a.id='fs43-'+k;a.team=2;a.fs43=k;a.warCry=0;a.state='guard';a.wind=a.swing=0;a.pendingStrike=null;a.a=k==='rot'?PI:0;a.moveSpeed=0;if(k!=='richter')a.ringAussen=true;L.push(a)}}finally{M.s.rng=r0}
 [L[0].x,L[0].y]=[neu()?CX+(wurf(seed%9973,5)<.5?-1:1)*66/* FS53 */:CX,706];[L[1].x,L[1].y]=[826,688];[L[2].x,L[2].y]=[1262,851];b.actors.push(...L);return L}

// ══════ Wege ══════ jeder merkt sich, wie weit er gegangen ist, daraus kommt der Gang
const neuS=a=>({a,px:a.x,py:a.y,lauf:0,tempo:0,vx:0,vy:0});
function merke(S,dt){const a=S.a,dx=a.x-S.px,dy=a.y-S.py,d=Math.hypot(dx,dy);if(dt>0){const m=mass(a)[1];S.lauf+=d/m*(dx*blick(a)<-.01?-1:1);S.tempo+=((d/dt)-S.tempo)*(1-Math.exp(-14*dt))}S.px=a.x;S.py=a.y}
function geh(S,zx,zy,dt,max=92){const a=S.a,dx=zx-a.x,dy=zy-a.y,d=Math.hypot(dx,dy),v=Math.min(max,d*4.2),ux=d?dx/d*v:0,uy=d?dy/d*v:0,e=1-Math.exp(-9*dt);S.vx+=(ux-S.vx)*e;S.vy+=(uy-S.vy)*e;a.x+=S.vx*dt;a.y+=S.vy*dt}
const blick=a=>Math.cos(a.a||0)>=0?1:-1;
const mass=a=>{const B=N.kern.von(a),c=B&&B.c;if(c&&c.sx)return[Math.abs(c.sx),c.sy];const s=(a.g.height||180)/180*1.14;return[s,s]};
function lokal(a,P,q){const n=P.n||0,c=Math.cos(n),s=Math.sin(n),m=mass(a),x=(q[0]-a.x)/m[0]*blick(a)-(P.x||0),y=(q[1]-a.y)/m[1]-(P.t||0);return[c*x+s*y,-s*x+c*y]}
// Punkt in Reichweite der Schulter (vorn r oder hinten l)
const reich=(P,h,nah)=>{const sx=(P.l||0)+(nah?9:-9),dx=h[0]-sx,dy=h[1]+49,d=Math.hypot(dx,dy)||1,k=Math.min(1,26.2/d);return[sx+dx*k,-49+dy*k]};
function strecke(g){let x0=1e9,x1=-1e9;for(const k of['head','chest','belly','lf','rf']){let p=null;try{p=N.kern.stelle(g,k)}catch(e){}if(p&&isFinite(p.x)&&Math.abs(p.x-g.x)<130){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x)}}return x1<x0?[g.x-45,g.x+45]:[x0-6,x1+6]}

// Boxer vor dem Gong und nach dem Ende. o = Platz der Engine
let WEG=null;
function ort(i,t,o){const s=i?1:-1;if(t<0){if(!WEG){const h=[Math.abs(Z.o0[0].x-CX),Math.abs(Z.o0[1].x-CX)];WEG=h.map((h,j)=>{const D=24,m=Z.mitte,q=j?1:-1;return[[EIN.gasse,{x:238,t:798}],[EIN.seil,{x:199,t:798}],[EIN.drin,{x:160,t:797}],[EIN.mitte,{x:q*(m[0]-CX)+D,t:m[1]+q*1.5}],[EIN.weg,{x:q*(m[0]-CX)+D,t:m[1]+q*1.5}],[EIN.platz,{x:q*(Z.o0[j].x-CX),t:Z.o0[j].y}],[0,{x:q*(Z.o0[j].x-CX),t:Z.o0[j].y}]].map(([a,b])=>[a*1000,b])})}const w=N.kern.kurve(WEG[i],t*1000);return{x:CX+s*w.x,y:w.t}}
 const E=Z.E,T=X.T;if(T.ko!=null){const k=t-T.ko;if(i!==E.sieg||k<1)return o;if(!Z.zu){/* der Sieger geht rückwärts in den freien Ring */const r=i?1:-1,v=X.b.actors[E.verl],x=kl(v.x+r*108,CX-136,CX+136),eng=Math.abs(x-v.x)<104||Math.abs(x+r*HEB-CX)>150;/* reicht der Platz daneben nicht für ihn, den Liegenden und den Ringrichter, geht er schräg nach hinten weg: keiner steht in ihm (Regel 5) */Z.zu={x,y:kl(eng?v.y-37:o.y-6,700,846)}}const u=sanft((k-1)/1.3);return{x:o.x+(Z.zu.x-o.x)*u,y:o.y+(Z.zu.y-o.y)*u}}
 const p=t-T.ende;if(p<.45)return o;if(!Z.reihe){const a=A.ort2(0),b=A.ort2(1),m=kl((a.x+b.x)/2,CX-95,CX+95),y=(a.y+b.y)/2;Z.reihe={m,y}}/* links und rechts neben den Ringrichter, erst mit Abstand, dann heran */const u=sanft((p-.45)/.75),ab=AB+3-(AB+3-(i===E.verl?51:HEB))*sanft((p-1.55)/.45);/* der Verlierer hält Abstand */return{x:o.x+(Z.reihe.m+s*ab-o.x)*u,y:o.y+(Z.reihe.y-o.y)*u}}
const NEBEN=66;/* FS53 */
const HEB=33,AB=57;                                  // Abstand Boxer zum Ringrichter beim Armheben
const A={ort2:i=>X.ort(i,X.t)};

// ══════ Rechenschritt ══════ gerufen aus boxkampf.js, nachdem die Boxer stehen
function schritt(dt){const b=X.b,T=X.T,t=X.t,E=Z.E,[a0,a1]=b.actors,R=Z.R,ref=R.a;
 // durch die Seile
 {const q=t<EIN.seil-.25?0:zw(t,EIN.seil-.25,EIN.drin+.28,.32),n=t-EIN.drin-.12,k=q+(n>0?.24*Math.exp(-4.5*n)*Math.sin(17*n):0);N.ring.hub(1,798,k);N.ring.hub(3,798,k);for(const a of[a0,a1])a.ringAussen=t<EIN.drin}
 for(let i=0;i<2;i++)merke(Z.B[i],dt);
 for(let i=0;i<2;i++){const a=b.actors[i],B=N.kern.von(a);let n;if(B&&(inSeil(i,t,.35)))n=(B.N||0)*blick(a);if(n===undefined)delete a.fsNeig;else a.fsNeig=n}
 // Aufstehversuch: dieselben Uhren, mit denen der Kampf der Arena einen aufstehen lässt (FS14), nur hier von Hand gestellt
 if(T.ko!=null&&E.versucht&&N.aufstehen){const v=b.actors[E.verl],k=t-T.ko-VERSUCH.ab,D=VERSUCH.auf,H=.54*D;if(k>=0&&k<H+VERSUCH.halt&&(v.down||Z.auf)){if(!Z.auf){Z.auf=1;v.down=false;v.state='rising';v.riseDuration=D;v.fallDuration=D+1}v.fallTimer=D-Math.min(k,H);v.riseHold=k>H?Math.max(.001,VERSUCH.halt-(k-H)):0}
  else if(Z.auf===1){Z.auf=2;v.riseHold=0;v.fallTimer=0;v.fallSide=1;v.kneeTimer=.1;M.fallFx.onDown(v);v.kneeTimer=0;v.down=true;v.state='down';if(M.s.options.shake)M.shake=1.2}}
 // Ringrichter
 const mx=(a0.x+a1.x)/2,yo=Math.min(a0.y,a1.y);let zx,zy,tempo=92,sieht=null;R.tut='folgt';
 if(t<EIN.weg-.35){zx=mx;zy=yo-49;if(neu()){/* FS53: neben den beiden, frei zu sehen */if(!R.seite)R.seite=wurf(Z.s,5)<.5?-1:1;zx=mx+R.seite*NEBEN;zy=yo-24}if(t<EIN.mitte-.6){zx=neu()?CX+R.seite*NEBEN:CX;zy=706}R.tut=t<EIN.mitte?'wartet':'mahnt';sieht=neu()?{x:mx}:a1}
 else if(t<EIN.platz){zx=mx;zy=yo-49;R.tut='trennt';sieht=a1;if(neu())tempo=190/* FS53: er kommt von der Seite */}
 else if(t<=(T.ko!=null?T.ko:T.ende)){if(t<.25){R.tut='frei';sieht=a1}
  // hinter beiden, zur Mitte des Rings hin versetzt; gewechselt wird erst, wenn es sich lohnt
  const m=mx-CX;if(!R.seite)R.seite=wurf(Z.s,5)<.5?-1:1;if(m*R.seite>34)R.seite=-R.seite;zx=mx+R.seite*62;zy=yo-52;tempo=78;sieht={x:mx}}
 else if(T.ko!=null&&t<E.aus+.25){const v=b.actors[E.verl],k=t-T.ko,s=E.verl?1:-1;if(R.zx==null&&k>.45){/* jenseits seines Kopfs, dort bleibt er stehen: er sackt später nach vorn, vom Ringrichter weg */R.zx=kl(v.x+s*74,CX-154,CX+154);R.zy=Math.max(690,v.y-(Math.abs(R.zx-v.x)<66?47:33))}zx=R.zx==null?ref.x:R.zx;zy=R.zx==null?ref.y:R.zy;tempo=150;R.tut=k<ZAHL.ab-.25?'eilt':t<E.aus-(E.schwer?.55:.12)?'zaehlt':'winkt';sieht={x:v.x}}
 else{const w=E.sieg>=0?b.actors[E.sieg]:null;if(T.ko!=null){if(!R.hin){// auf welcher Seite des Siegers ist Platz? nicht in den Seilen, nicht auf dem Liegenden
    const v=b.actors[E.verl],[l,r]=strecke(v),frei=s=>{const x=w.x+s*AB,x1=w.x+s*HEB;return(x>CX-160&&x<CX+160?0:9)+(Math.abs(w.y-v.y)<26&&Math.max(x,x1)>l-14&&Math.min(x,x1)<r+14?5:0)+(s===Math.sign(v.x-w.x)?0:.5)};R.hin=frei(1)<=frei(-1)?1:-1}
   // erst hinter beiden vorbei, dann mit Abstand herunter, dann heran: So liegt er schon beim ersten Berühren richtig (Regel 6)
   const d=(ref.x-w.x)*R.hin;if(!R.da&&d>AB-7&&ref.y>w.y+1)R.da=1;zx=w.x+R.hin*(R.da?HEB:AB);zy=!R.da&&d<AB-12?Math.max(688,Math.min(ref.y,w.y-34,b.actors[E.verl].y-30)):w.y+3;sieht=w}else{const d=t-T.ende;zx=Z.reihe?Z.reihe.m:mx;zy=d>.95?(Z.reihe?Z.reihe.y:yo)+3:Math.min(ref.y,yo-49);if(d<.3){zx=ref.x;zy=ref.y}sieht=w||a1}
  tempo=165;R.tut=t>E.hoch-.3?t>E.jubel+.15?'fertig':'hebt':'eilt'}
 if(R.tut!=='hebt'&&R.tut!=='fertig'||Math.hypot(ref.x-zx,ref.y-zy)>.4)geh(R,zx,zy,dt,tempo);
 if(sieht&&Math.abs(sieht.x-ref.x)>7){const f=sieht.x>ref.x?0:PI;if(f!==(blick(ref)>0?0:PI)&&t-(R.um||-9)>.5){ref.a=f;R.um=t}}merke(R,dt);
 // Betreuer: bleiben im Eck
 for(const C of Z.C){const a=C.a;merke(C,dt);a.shoutTimer=C.ruft&&t<C.ruft.bis&&t>C.ruft.ab?.1:0}ref.shoutTimer=R.ruft&&t<R.ruft.bis?.1:0;
 stimmung(t);
 // Zähne
 for(const z of Z.zahn){if(z.ruht)continue;z.vy+=330*dt;z.x+=z.vx*dt;z.y+=z.vy*dt;z.w+=z.vw*dt;if(z.y>=z.b&&z.vy>0){z.y=z.b;if(z.n++<2){z.vy*=-.36;z.vx*=.55;z.vw*=.5}else z.ruht=1}}}
const kopfVon=v=>{let h=null;try{h=N.kern.stelle(v,'head')}catch(e){}return h&&isFinite(h.x)?h:{x:v.x,y:v.y}};
const inSeil=(i,t,nach=0)=>{for(const r of X.T.seil||[])if(r.wer===i&&t>=r.t+.05&&t<r.t+r.D+.04+nach)return r;return null};
const boxt=a=>a.wind>0||a.swing>0||!!a.pendingStrike;

// ══════ Was ruft wer? ══════ nur Bild, aus Kennungen gewählt
function sag(S,text,t,lang=1.5,laut=true){if(!text)return;S.ruft={text,ab:t,bis:t+lang,laut}}
function ereignis(e){const t=X.t,i=e.who;if(e.type==='tooth'){zahn(X.b.actors[i],e);const C=Z.C[i];C.leidet=t+1.5;C.freut=0;if(t-C.zuletzt>3){sag(C,pick(TX.zahn,t*7+i),t+.3,1.9);C.zuletzt=t}}
 else if(e.type==='hit'){const s=Z.C[i],v=Z.C[1-i];if(e.power>6.5||e.crit){s.freut=t+.7;v.leidet=Math.max(v.leidet||0,t+.6)}}}
function stimmung(t){const T=X.T,E=Z.E,L=Z.C;
 if(!Z.a1&&t>EIN.mitte+.45){Z.a1=1;sag(Z.R,pick(TX.richter,1),t,1.75,false)}
 if(t>1.5&&t<(T.ko!=null?T.ko:T.ende)-1)for(const[i,C]of L.entries())if(t-C.zuletzt>5.2&&t-L[1-i].zuletzt>2.4&&wurf(Z.s,Math.floor(t*2)+i*50)<.16){C.zuletzt=t;sag(C,pick(TX.ecke,Math.floor(t)+i*31),t,1.9)}
 if(T.ko!=null&&t>T.ko){const k=t-T.ko,n=Math.floor((k-ZAHL.ab)/ZAHL.je)+1;if(n>=1&&n<=E.bis&&n!==Z.n){Z.n=n;sag(Z.R,TX.zahl[n-1],t,.42)}
  if(!Z.a2&&t>E.aus-.12){Z.a2=1;sag(Z.R,E.schwer?TX.genug:TX.aus,t,1)}
  if(!Z.a3&&k>1.9&&!E.schwer){Z.a3=1;sag(L[E.verl],pick(TX.steh,3),t,1.9)}
  if(!Z.a4&&t>E.aus+.7){Z.a4=1;sag(L[E.verl],pick(TX.liegt,4),t,2.2,false)}}
 if(!Z.a5&&T.ko==null&&t>E.hoch&&E.sieg<0){Z.a5=1;sag(Z.R,TX.keiner,t,1.3)}
 if(!Z.a6&&E.sieg>=0&&t>E.hoch+.25){Z.a6=1;sag(L[E.sieg],pick(TX.sieg,6),t,2)}}
function zahn(a,e){const h=N.kern.stelle(a,'head');if(!h)return;const s=-blick(a),n=Z.zahn.length+1,z=j=>wurf(Z.s+n*3,j);Z.zahn.push({x:h.x-s*4,y:h.y+4,vx:s*(38+46*z(1)),vy:-95-50*z(2),w:z(3)*6,vw:(9+8*z(4))*s,b:a.y+5+z(5)*12,n:0});if(Z.zahn.length>20)Z.zahn.shift()}

// ══════ Haltungen ══════ Aufbau wie in kern.js
const stand=(z,o)=>{const s=z.wurf(3)*6,at=Math.sin(Z.uhr*1.7+s),P=Object.assign({t:2-.5*at,l:1,n:0,x:.8*Math.sin(Z.uhr*.9+s),k:[.02*Math.sin(Z.uhr*.7+s),0,-.35*at],s:0,r:[8,0,0],f:[-8,0,.03],m:[14,-34],o:[-12,-34]},o);return P};
function gang(S,P,hoch=1){const L=16,p=S.lauf/(2*L),rueck=S.tempo>4&&(S.vor0||1)<0?-1:1,f0=q=>{q-=Math.floor(q);if(q<.5)return[L/2-q*2*L,0,0];const u=(q-.5)*2;return[-L/2+L*sanft(u),-4.8*Math.sin(PI*u)*hoch,.3*(1-u)]},r=f0(p),f=f0(p+.5),k=sanft((S.tempo-5)/30),w=Math.sin(p*2*PI);if(!k)return P;
 P.r=[mix(P.r[0],3+r[0],k),P.r[1]+r[1]*k,(P.r[2]||0)*(1-k)+r[2]*k*rueck];P.f=[mix(P.f[0],-3+f[0],k),P.f[1]+f[1]*k,(P.f[2]||0)*(1-k)+f[2]*k];P.t+=(1.2-1.9*Math.abs(w))*k;P.x=(P.x||0)*(1-k)+1.3*w*k;P.pendel=w*k;return P}
const schwing=(P,g=5)=>{const w=P.pendel||0;P.m=[P.m[0]-g*w,P.m[1]];P.o=[P.o[0]+g*w,P.o[1]];return P};
const sicher=z=>kl((z.mut-50)/35,-1,1),stufe=z=>z.koennen?z.koennen.eigen:5;

// FS53: h = Arme im Seil, d = liegt weit zurück. Schnell hinein, deutlich halten, spät heraus. Bekommt er dort die nächste Faust, richtet er sich vorher halb auf, die Arme bleiben eingehängt, der Kopf schlägt zurück
function haengt(z){const r=z.r,v=z.t-r.t,h=sanft((v-.04)/.13)*(1-sanft((v-r.D+.24)/.24)),d=h*(1-sanft((v-r.tief+.2)/.2)),ve=(stufe(z)-1)/9,at=Math.sin(v*9),q=h-d,P=stand(z,{t:3+2.2*d+3.4*q,l:2-4*d-1.5*q,n:-.4*d-.09*q,x:-1.5*h,r:[12,0,0],f:[-7,0,.05]});
 P.k=[-.3*d+(.2-.15*ve)*q,-1.5*d+.8*q,1.2*d+(1.8+.5*at)*q];P.m=mix(mix([19,-52],[-15,-46],h),[-13,-45],q);P.o=mix(mix([13,-50],[-27,-47],h),[-24,-46],q);P.e={r:1-2*h};P.r[1]=-3.5*h*Math.sin(PI*kl(v/.45,0,1));
 const T=z.treffer;if(T&&!T.geblockt&&T.seit<.4&&T.seit<v-.12){const e=(T.seit<.04?T.seit/.04:1-sanft((T.seit-.04)/.34))*h;if(T.stelle==='head'||T.stelle==='neck'){P.k[0]-=.42*e;P.k[1]-=3*e;P.l-=3*e;P.n-=.06*e}else{P.l+=5*e;P.t+=2.5*e;P.k[0]+=.2*e;P.k[2]+=2*e}}return P}
const BOXER={
 // Durch die Gasse: der Sichere grüßt die Menge, der Ängstliche sieht sich um
 gasse(z){const P=gang(z.S,stand(z,{l:3})),c=sicher(z);if(c>.1)P.m=[17,-72+2*Math.sin(Z.uhr*9)];else if(c<-.1){P.l+=2;P.k=[.16,1,2.5];P.um=.4*zw(z.t,-6.4,-5.9)}return c>.1?P:schwing(P)},
 // Zwischen den Seilen hindurch: oberes Seil hoch, ein Bein, Kopf, das andere Bein
 seil(z){const u=kl((z.t-EIN.seil)/(EIN.drin-EIN.seil),0,1),d=zw(u,.0,1,.34),ve=(stufe(z)-1)/9,r=Math.sin(PI*kl((u-.08)/.4,0,1)),f=Math.sin(PI*kl((u-.52)/.42,0,1)),P=stand(z,{t:3+8.5*d,l:3+9*d,n:.13*d,x:1.5});P.k=[.3*d,2.5*d,3*d];P.r=[mix(3,14,sanft((u-.1)/.36))-7*sanft((u-.55)/.45),-21*r,-.25*r];P.f=[mix(-9,-3,sanft((u-.55)/.4))-6*sanft((u-.8)/.2),-20*f,.55*f];
  if(ve<.35&&u>.72)P.n+=.12*Math.sin(PI*kl((u-.72)/.28,0,1));/* der Anfänger bleibt mit dem Zeh hängen */
  const s=z.i?1:-1,q=[CX+s*(rand(798,64)-1),798-63*mix(.82,1,d)];P.m=mix([17,-46],reich(P,lokal(z.a,P,q),true),1-sanft((u-.34)/.24));P.o=mix([-9,-40],[2,-30],d);return P},
 mitte(z){return schwing(gang(z.S,stand(z,{l:3.5,m:[15,-37],o:[-12,-36]})),5.5)},
 // Nase an Nase. Der Sichere macht sich groß und lehnt sich hinein, der Ängstliche schluckt und weicht mit dem Kopf aus
 blick(z){const c=sicher(z),v=z.t-EIN.mitte,an=auf(v,0,.4),dr=.5+.5*Math.sin(v*5.2+z.i*PI),P=stand(z,{l:3+3*an+1.6*c*an,n:.02+.015*c,t:2-1.6*Math.max(0,c)+1.5*Math.max(0,-c),m:[5,-31],o:[-11,-32],r:[7,0,0],f:[-9,0,.06]});P.x+=1.1*dr*an;P.k=[-.07*c*an+.04*dr,.4,-.6*c];if(c<-.15){const w=zw(v,.75,1.25,.12);P.k[1]-=1.5*w;P.um=.32*w}else P.k[0]+=.12*zw(v,.6,.95,.13)-.1*zw(v,1.05,1.5,.16);/* nickt ihm zu */
  const f=zw(v,.3,1.5,.2);P.m[1]-=1.5*Math.sin(v*19)*f*.4;P.o[1]+=1.5*Math.sin(v*17)*f*.4;return P},
 weg(z){const u=auf(z.t,EIN.weg,.7);return gang(z.S,stand(z,{l:3-1.5*(1-u),t:2.5,m:mix([14,-38],[20,-55],u),o:mix([-10,-37],[14,-52],u),vorn:u>.75}),.7)},
 // In den Seilen: er fliegt rückwärts hinein, die Arme rutschen über das obere Seil, das Seil gibt nach und wirft ihn zurück
 seile(z){if(z.r.tief!=null)return haengt(z);const v=z.t-z.r.t,h=sanft((v-.05)/.2)*(1-sanft((v-z.r.D+.38)/.27)),ab=zw(v,z.r.D-.3,z.r.D+.04,.15),nach=Math.sin(kl((v-.24)/(z.r.D-.68>.2?z.r.D-.68:.2),0,1)*PI)*(z.r.D>.8?1:0),ve=(stufe(z)-1)/9,P=stand(z,{t:3+1.5*h+1.5*nach*(1-ve*.6),l:2-4*h+3*ab,n:-.4*h-.05*nach+.1*ab,x:-1.5*h,r:[12,0,0],f:[-7,0,.05]});P.k=[(-.3+.38*nach*(1-ve))*h+.1*ab,-1.5*h,1.2*h+2*nach*h];P.m=mix([19,-52],[-15-3*nach,-46],h);P.o=mix([13,-50],[-27,-47+2*nach],h);P.e={r:1-2*h};P.r[1]=-3.5*h*Math.sin(PI*kl(v/.45,0,1));return P},
 // Nach dem Niederschlag: rückwärts weg, die Fäuste sinken, er pumpt und schaut hinunter
 wartet(z){const v=z.t-X.T.ko-.6,at=Math.sin(Z.uhr*4.2),u=auf(v,.2,1),P=gang(z.S,stand(z,{t:2.4+.7*at,l:3.5-.5*at,m:mix([20,-54],[15,-35+.6*at],u),o:mix([-4,-46],[-11,-34+.6*at],u)}),.8);P.k=[.16*u,1,.8*at];return P},
 schluss(z){const v=z.t-X.T.ende,at=Math.sin(Z.uhr*4.6+z.i),u=auf(v,.05,.7),P=gang(z.S,stand(z,{t:3+.9*at,l:5-.7*at,m:mix([20,-54],[15,-33+.6*at],u),o:mix([-3,-46],[-9,-32+.6*at],u)}),.8);P.k=[.14*u,1.2,1+.9*at];return P},
 // Der Arm geht hoch: Griffpunkt über beiden, für beide derselbe
 hoch(z){const v=z.t-Z.E.hoch,an=griffK(v),at=Math.sin(Z.uhr*3.6),P=stand(z,{t:2-1.2*an+.4*at,l:2-1.5*an,o:[-13,-34]});P.k=[-.15*an,0,-.6*an];P.m=mix([15,-34],reich(P,lokal(z.a,P,griff(z.a)),true),an);if(!z.remis){const f=auf(v,.55,.3);P.o=mix(P.o,[-21,-66+1.5*Math.sin(v*12)],f)}return P},
 verliert(z){const v=z.t-Z.E.hoch+.4,an=auf(v,0,.7),at=Math.sin(Z.uhr*1.6),P=stand(z,{t:2+2.4*an+.6*at,l:2+4.5*an-.6*at,n:.03*an,m:[13,-30],o:[-9,-30]});P.k=[(.42+.03*at)*an,2.4*an,(3.4+.5*at)*an];const h=zw(v,1.1,2.4,.25)*Math.sin(2*PI*1.3*(v-1.1));P.k[1]+=2.4*h;return P}};
const griffK=v=>auf(v,0,.32);
// Hebt ihn, lässt kurz sinken, reißt ihn noch einmal hoch
function griff(a){const R=Z.R.a,v=X.t-Z.E.hoch,m=(mass(a)[1]+mass(R)[1])/2,h=mix(46,74.5,auf(v,.12,.42))-5*zw(v,.8,1.15,.15);return[(a.x+R.x)/2+(a.x-R.x)*.09,(a.y+R.y)/2-m*h]}
function boxerSzene(i,t){const T=X.T,E=Z.E;if(t<EIN.seil)return'gasse';if(t<EIN.drin)return'seil';if(t<EIN.mitte-.12)return'mitte';if(t<EIN.weg)return'blick';if(t<EIN.platz+.15)return'weg';if(t<(T.ko!=null?T.ko+.6:T.ende+.12))return null;
 if(T.ko!=null&&i!==E.sieg)return null;if(t<E.hoch)return T.ko!=null?'wartet':'schluss';if(t>E.jubel&&i===E.sieg)return null;return i===E.sieg||E.sieg<0?'hoch':'verliert'}

const RICHTER={
 wartet:z=>stand(z,{t:1.5,l:-.5,m:[8,-33],o:[-9,-31]}),
 mahnt(z){const v=z.t-EIN.mitte,P=stand(z,{l:2.5}),f=zw(v,.35,1.35,.2);P.m=mix([14,-36],[21,-55+4*Math.sin(v*13)],f);P.k[0]+=.05*Math.sin(v*6.5)*f;return P},
 // beide Arme zur Seite, eine Hand vor jede Brust
 trennt(z){const v=z.t-EIN.weg+.35,k=zw(v,neu()?.3:0/* FS53: erst dazwischen gehen */,1.35,.25),P=stand(z,{t:2.5,l:1});P.m=mix([14,-36],[30,-50],k);P.o=mix([-12,-36],[-29,-50],k);return P},
 frei(z){const v=z.t,k=auf(v,-.6,.35),h=auf(v,-.06,.14),P=stand(z,{t:2+1.5*h,l:1+4*h});P.m=mix(mix([14,-36],[11,-75],k),[29,-36],h);return P},
 folgt(z){const P=gang(z.S,stand(z,{t:4.2,l:4.5,m:[17,-39],o:[-6,-40],r:[9,0,0],f:[-9,0,.05]}));P.k[0]+=.05;return schwing(P,3)},
 eilt:z=>schwing(gang(z.S,stand(z,{t:3,l:5,n:.03,m:[16,-40],o:[-10,-38]})),6),
 // beugt sich über ihn, mit jeder Zahl fährt der Arm hinunter
 zaehlt(z){const v=(z.t-X.T.ko-ZAHL.ab)/ZAHL.je,n=Math.floor(v),q=v<0?0:v-n,hoch=v<0?auf(v,-.5,.45):q<.24?1-sanft(q/.2):sanft((q-.36)/.5),P=gang(z.S,stand(z,{t:6,l:9,n:.1,r:[11,0,0],f:[-8,0,.12]}));P.t+=1.3*(1-hoch);P.l+=1.2*(1-hoch);P.k=[.24,1.5,2+.8*(1-hoch)];P.m=mix([P.l+21,-31],[P.l+7,-74],hoch);P.o=[-3,-33];return P},
 // Arme über Kreuz, aus
 winkt(z){const v=z.t-Z.E.aus+(Z.E.schwer?.55:.12),k=auf(v,0,.16)*(1-auf(v,.75,.25)),c=Math.cos(v*13),P=stand(z,{t:3,l:3});P.m=mix([15,-36],[13+13*c,-57-6*Math.abs(c)],k);P.o=mix([-12,-36],[-2-19*c,-57-6*Math.abs(c)],k);return P},
 hebt(z){const v=z.t-Z.E.hoch,an=griffK(v),P=stand(z,{t:2-1.4*an,l:2-1.2*an});P.k=[-.1*an,0,0];const E=Z.E,b=X.b.actors,g=a=>{const q=griff(a);return[q[0],q[1]+3.2*mass(z.a)[1]]};
  if(E.sieg>=0)P.m=mix([14,-34],reich(P,lokal(z.a,P,g(b[E.sieg])),true),an);else for(const a of[b[0],b[1]]){const nah=(a.x-z.a.x)*blick(z.a)>0;P[nah?'m':'o']=mix(nah?[14,-34]:[-12,-34],reich(P,lokal(z.a,P,g(a)),nah),an)}return P},
 fertig:z=>gang(z.S,stand(z,{t:1.5}))};
const ECKE={
 ruhig(z){const v=(Z.uhr*.23+z.wurf(7))%1,P=stand(z,{t:2.6,l:2.5,m:[13,-33],o:[-10,-31]}),k=zw(v,.1,.42,.06);P.m=mix(P.m,[9,-58+1.4*Math.sin(Z.uhr*7)],k);/* wischt sich mit dem Handtuch */P.k[0]+=.12*k;const q=zw(v,.6,.85,.06);P.l+=3*q;P.k[1]+=1.5*q;return P},
 ruft(z){const w=Math.sin(Z.uhr*12),P=stand(z,{t:3+.8*w,l:6.5,n:.03,m:[21,-54-4*w],o:[-8,-40]});P.k=[-.05,1,-.5];return P},
 freut(z){const v=Math.max(0,z.C.freut-z.t),h=Math.abs(Math.sin(Z.uhr*9)),P=stand(z,{t:1.5-1.5*h,l:1,m:[17,-73+3*h],o:[-15,-46]});return P},
 // Hände an den Kopf
 leidet(z){const P=stand(z,{t:4,l:-1.5,n:-.03});P.m=[8,-63];P.o=[-8,-62];P.k=[.05,-.5,1.5+.4*Math.sin(Z.uhr*8)];return P},
 fassungslos(z){const at=Math.sin(Z.uhr*1.8),P=stand(z,{t:4+.6*at,l:5});P.m=[9,-60];P.k=[.36+.03*at,2.4,3];P.o=[-9,-31];return P},
 jubelt(z){const w=Math.sin(Z.uhr*10),h=Math.max(0,w),P=stand(z,{t:2.5-4.5*h,l:0,m:[17,-74],o:[-17,-73],r:[8,-1.5*h,.2*h],f:[-8,-1.5*h,.3*h]});P.k=[-.12,0,-.5];return P}};
function eckeTut(C,i,t){const T=X.T,E=Z.E,aus=T.ko!=null?T.ko:T.ende;if(t>aus){if(E.sieg<0)return'ruhig';if(i===E.sieg)return t<aus+.25?'ruhig':'jubelt';if(T.ko!=null&&!E.schwer&&t<E.aus)return t<T.ko+1.7?'leidet':'ruft';return t<aus+1.4&&E.schwer?'leidet':'fassungslos'}return t<C.leidet?'leidet':C.ruft&&t<C.ruft.bis&&t>C.ruft.ab?'ruft':t<C.freut?'freut':'ruhig'}
const wer=a=>!X||M.s.battle!==X.b?null:a===X.b.actors[0]||a===X.b.actors[1]?{S:Z.B[a===X.b.actors[1]?1:0],i:a===X.b.actors[1]?1:0}:a===Z.R.a?{S:Z.R,r:1}:Z.C[0].a===a?{S:Z.C[0],C:Z.C[0],i:0,e:1}:Z.C[1].a===a?{S:Z.C[1],C:Z.C[1],i:1,e:1}:null;
function was(a){const w=wer(a);if(!w)return null;const t=X.t;if(w.r)w.n=Z.R.tut;else if(w.e)w.n=eckeTut(w.C,w.i,t);else{if(a.down||a.fallTimer>0)return null;if(X.T.ko!=null&&t>X.T.ko&&t<X.T.ko+1.6&&N.jubel&&N.jubel.kurz&&N.jubel.kurz.von(a))return null;/* JB6: erst reißt er kurz die Faust hoch */w.n=boxerSzene(w.i,t);if(!w.n){const r=inSeil(w.i,t);if(!r||boxt(a)||a.block)return null;w.n='seile';w.r0=r}}w.t=t;return w}
N.kern.zug('boxszenen',{rang:94,weich:.2,platz:false,ziel:false,ausdruck:false,lauf:true,beine:true,trotz:['celebrate','stagger','postKickPose'],
 gilt(z){const w=was(z.a);if(!w)return false;if(w.n==='seile'&&z.schlag&&!z.schlag.traf)return false;return w.n},
 haltung(z){const w=was(z.a);if(!w)return null;z.S=w.S;z.t=w.t;z.i=w.i;z.C=w.C;z.r=w.r0;z.remis=Z.E.sieg<0;const T=w.r?RICHTER:w.e?ECKE:BOXER;w.S.vor0=w.S.vz;return T[w.n](z)}});
function miene(a){if(!X||!Z)return null;const w=was(a);if(!w)return null;const n=w.n;if(w.r)return a.shoutTimer>0?'shout':'focused';if(w.e)return a.shoutTimer>0||n==='jubelt'?'shout':n==='freut'?'happy':n==='leidet'?'fear':n==='fassungslos'?'tired':'focused';
 if(n==='blick'||n==='weg'||n==='mitte'){const m=N.mut?N.mut.von(a):50;return m<42?'fear':m>66&&n!=='blick'?'happy':'angry'}if(n==='seile')return'pain';if(n==='hoch')return w.i===Z.E.sieg?'laugh':'tired';return n==='verliert'?'tired':n==='gasse'||n==='seil'?'focused':null}

// ══════ Kleidung ══════ auf der Ebene ihres Körperteils, im Maß der Figur
const O='#22150c';
function kleid(a,P){const c=P.ctx,k=a.fs43,R=P.rect,ch=P.chest,war=c.T&&c.T.n,teil=n=>{if(war)c.teil(n)};if(P.back||a.g.dead)return;teil('mantel');
 const reiheVon=(y,o,u)=>{const v=(y-o)/(u-o);return[ch.x*(1-kl((y-ch.y)/20,0,1)),v]};
 if(k==='richter'){// weißes Hemd bis übers Knie mit zwei roten Streifen, wie der oberste Schiedsrichter der Arena
  const o=ch.y-1,u=-13;for(let y=o;y<u;y+=2){const[x,v]=reiheVon(y,o,u),b=7.5+3.6*v*v+(v>.42&&v<.52?-.8:0),d=1.5*Math.sin(v*6+1)*v;R(x-b-1+d,y,2*b+2,2,O);R(x-b+d,y,2*b,2,'#d8ccae');R(x-b+d,y,2.4,2,'#a99c7e');R(x+b-2+d,y,2,2,'#efe6cd');if(v>.55)R(x-1+d*1.4,y,1.4,2,'#b3a688');R(x-4.6+d*.6,y,2.2,2,v>.55?'#7c241d':'#97322a');R(x+3+d*.6,y,2.2,2,'#a93a30')}
  R(-12,-14,24,1.5,O);R(-10,-15,3,2,'#8d7f63');R(4,-15,4,2,'#8d7f63');const bx=ch.x*.45;R(bx-9.5,-33,19,4,O);R(bx-8.5,-32,17,2,'#6c4a2a');R(bx-8.5,-32,17,.7,'#94683d');R(bx+1,-33,4,4,'#c9a24a');R(bx+2,-32,2,2,O);
  R(bx-6,-29,2,7,O);R(bx-5.6,-29,1.2,6,'#8d653c');R(bx+5,-28,5,6,O);R(bx+5.6,-27.4,3.8,4.8,'#7a5533');R(bx+6.4,-26,1,1,'#efe6cf');/* Beutel für die Zähne */
  // Schulterstück am vorderen Arm
  teil('armN');const s=(M.koerperNeu?.gerade?.F.wurzel/* PK5 */||P.shoulders).r;R(s.x-5,s.y-4,10,9,O);R(s.x-4,s.y-3,8,7,'#d8ccae');R(s.x-4,s.y-3,8,1,'#efe6cd');R(s.x-4,s.y+2,8,1.4,'#97322a');
  teil('kopf');const h=P.head;R(h.x-8,h.y-7,16,3,O);R(h.x-7.5,h.y-6.6,15,2,'#c9a24a');R(h.x-7.5,h.y-6.6,15,.7,'#ecd08a')/* Stirnband */}
 else{const F=k==='blau'?['#2f5b86','#4f86ba','#1f3f60']:['#8f3328','#c2584a','#5f1f17'];
  // Lederschürze mit Flecken
  const o=ch.y+5,u=-14;for(let y=o;y<u;y+=2){const[x,v]=reiheVon(y,o,u),b=6.4+3.2*v;R(x-b-1,y,2*b+2,2,O);R(x-b,y,2*b,2,'#75502f');R(x-b,y,1.6,2,'#553820');R(x+b-1.4,y,1.4,2,'#a07144');if(((y*7|0)&3)===0)R(x-2+4*Math.sin(y),y,3,1,'#5f4025')}R(-10,-15,20,1.4,O);
  R(ch.x-1,ch.y+15,5,4,'#6a2219');R(1,-23,4,5,'#6a2219');R(3,-18,2,3,'#54180f');const bx=ch.x*.4;R(bx-9,-33,18,3,O);R(bx-8,-32.4,16,1.6,F[0]);R(bx-7,-31,5,6,O);R(bx-6.4,-30.4,3.8,4.6,'#553820');R(bx-6,-32,1.4,4,'#d9cfb0');R(bx-3.6,-31.6,1,3,'#a7a9a0');/* Tasche: Verband, Nadel */
  // Handtuch über der hinteren Schulter, einmal weiß gewesen
  const x=ch.x-6;R(x-4,ch.y-4,8,21,O);R(x-3,ch.y-3,6,19,'#d6cbb0');R(x-3,ch.y-3,1.6,19,'#a89d82');R(x-3,ch.y+11,6,1.4,F[0]);R(x-3,ch.y+13.4,6,1,F[1]);R(x-1,ch.y+4,3,4,'#a5463a');R(x,ch.y+8,1.4,2,'#a5463a');
  teil('kopf');const h=P.head;R(h.x-8,h.y-8,16,5,O);R(h.x-7,h.y-10,13,3,O);R(h.x-5,h.y-12,8,3,O);R(h.x-7,h.y-7.4,14,3.4,F[0]);R(h.x-6,h.y-9.4,11,3,F[0]);R(h.x-4,h.y-11,6,2.4,F[0]);R(h.x-4,h.y-11,5,.8,F[1]);R(h.x-7,h.y-7.4,14,.8,F[1]);R(h.x-7,h.y-5,14,1,F[2]);R(h.x+1,h.y-9,3,3,F[2])/* Filzkappe, geflickt */}
 if(war)c.teil(war)}
{const d0=M.figureDecor;M.figureDecor=function(a,P){const r=d0&&d0.apply(this,arguments);if(a&&a.fs43&&P&&P.layer==='front'&&!P.portrait)kleid(a,P);return r}}

// ══════ Über und unter den Figuren ══════ Zähne und Sprechblasen
function zahnBild(c,z){c.save();c.translate(z.x,z.y-(z.ruht?1:0));c.rotate(z.ruht?z.w*.0+.5*Math.sin(z.w):z.w);c.fillStyle=O;c.fillRect(-2.6,-3.4,5.2,6.6);c.fillStyle='#f3ead2';c.fillRect(-1.9,-2.7,3.8,3.2);c.fillRect(-1.9,.3,1.4,2.3);c.fillRect(.5,.3,1.4,2.3);c.fillStyle='#fffaf0';c.fillRect(-1.3,-2.1,1.2,1.4);c.fillStyle='#a5402f';c.fillRect(-1.9,1.6,1.4,1);c.fillRect(.5,1.2,1.4,1.4);c.restore()}
function unten(c){if(!Z)return;for(const z of Z.zahn){if(!z.ruht){c.fillStyle='#1a100a44';c.fillRect(z.x-2.4,z.b+1,4.8,1.6)}else{c.fillStyle='#8f2f26';c.fillRect(z.x-4,z.b+1,5,1.6);c.fillRect(z.x+2.6,z.b+.2,1.6,1.4);zahnBild(c,z)}}}
function oben(c){if(!Z)return;{const q=c.getTransform(),W=c.canvas.width,H=c.canvas.height;Z.sicht=q.a?[-q.e/q.a,(W-q.e)/q.a,-q.f/q.d,(H-q.f)/q.d]:null}for(const z of Z.zahn)if(!z.ruht){c.fillStyle='#8f2f26';for(let i=1;i<4;i++)c.fillRect(z.x-z.vx*.014*i-.8,z.y-z.vy*.014*i-.8,1.9-i*.35,1.9-i*.35);zahnBild(c,z)}
 const T=c.getTransform();if(!T.a)return;const W=c.canvas.width,H=c.canvas.height,css=c.canvas.clientWidth?W/c.canvas.clientWidth:1,t=X.t;for(const S of[Z.C[0],Z.C[1],Z.R]){const q=S.ruft;if(!q||t<q.ab||t>q.bis)continue;const nah=S!==Z.R&&X.b.actors.some((a,i)=>i<2&&Math.abs(a.x-S.a.x)<92&&a.y>S.a.y-75&&a.y<S.a.y+25&&S.a.y>760);if(nah)continue;/* die Blase verdeckt keinen, der gerade in den Seilen hängt */const zahl=S===Z.R&&q.text.length<9,h=kopfVon(S.a),x=T.a*h.x+T.e,y=T.d*(h.y-13)+T.f;if(x<-20*css||x>W+20*css||y<40*css||y>H)continue;
  const g=(zahl?26:18)*css,auf0=Math.min(1,(t-q.ab)/.09);c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.font=Math.round(g)+'px "AT3 Text",ui-monospace,monospace';c.textAlign='center';c.textBaseline='middle';
  // höchstens zwei Zeilen, ganz im Bild
  let Lz=[q.text];if(c.measureText(q.text).width>W*.42){const w=q.text.split(' ');let k=1,best=1e9;for(let i=1;i<w.length;i++){const d=Math.max(c.measureText(w.slice(0,i).join(' ')).width,c.measureText(w.slice(i).join(' ')).width);if(d<best){best=d;k=i}}Lz=[w.slice(0,k).join(' '),w.slice(k).join(' ')]}
  const p=2*css,b=Math.max(...Lz.map(s=>c.measureText(s).width))+g*.8,hh=Lz.length*g*.92+g*.5,X0=Math.round(kl(x,b/2+4*p,W-b/2-4*p)-b/2),Y0=Math.round(Math.max(76*css,y-hh-g*.45)+(1-auf0)*4*css);
  c.fillStyle='#412614';c.fillRect(X0-p,Y0-p,b+2*p,hh+2*p);const zx=Math.round(kl(x,X0+g*.6,X0+b-g*.6));c.fillRect(zx-3*p,Y0+hh,6*p,2*p);c.fillRect(zx-2*p,Y0+hh+2*p,4*p,p);c.fillRect(zx-p,Y0+hh+3*p,2*p,p);c.fillStyle=zahl?'#f6ecd0':'#d8c499';c.fillRect(X0,Y0,b,hh);c.fillRect(zx-2*p,Y0+hh-p,4*p,2*p);c.fillRect(zx-p,Y0+hh+p,2*p,p);c.fillStyle=zahl?'#5d0b07':'#24140a';Lz.forEach((s,i)=>c.fillText(s,X0+b/2,Y0+hh/2+(i-(Lz.length-1)/2)*g*.92));c.restore()}}

// Helfer, die gerade nicht im Bild sind, werden nicht gemalt (im Kampf aus der Nähe sind das meist beide Betreuer)
const fort=a=>{const q=Z&&a.fs43&&Z.sicht;return!!q&&(a.x<q[0]-48||a.x>q[1]+48||a.y<q[2]-12||a.y-105>q[3])};
{const h0=M.battleHidden;M.battleHidden=function(a){return!!(a&&a.fs43)&&fort(a)||!!h0&&h0.apply(this,arguments)}}

// ══════ Kamera ══════ {x, y, feld} oder null
function kamera(hoch){const t=X.t,E=Z.E,T=X.T,[a,b]=X.b.actors;if(t>E.jubel&&N.jubel)return null;/* JB7: der Jubel hat seine eigene Kamera */if(t<EIN.drin-.1)return{x:CX,y:770,feld:hoch?590:470};if(t<EIN.mitte-.5)return{x:CX,y:(a.y+b.y)/2-34,feld:330};if(t<EIN.weg+.2)return{x:(a.x+b.x)/2+(neu()?(Z.R.seite||0)*12*(1-auf(t,EIN.weg-.3,.5)):0)/* FS53 */,y:(a.y+b.y)/2-38,feld:neu()?200:185};
 if(T.ko!=null&&t>T.ko){const v=X.b.actors[E.verl],w=X.b.actors[E.sieg];if(t<T.ko+.75)return null;if(t<E.aus+.3)return{x:(kopfVon(v).x+v.x)/2+(w.x-v.x)*.12,y:v.y-34,feld:215}}
 if(t>E.aus+.3){const w=E.sieg>=0?X.b.actors[E.sieg]:Z.R.a;return{x:(w.x+Z.R.a.x)/2+(T.ko!=null?(X.b.actors[E.verl].x-w.x)*.18:0),y:w.y-38,feld:235}}return null}

// ══════ Anschluss ══════
function start(X1,b,ort0){X=X1;X.ort=ort0;WEG=null;Z={s:X.seed%9973,uhr:0,E:lies(X.T,X.seed),zahn:[]};const L=leute(b,X.seed);Z.R=neuS(L[0]);Z.C=[neuS(L[1]),neuS(L[2])];for(const C of Z.C){C.zuletzt=-9;C.leidet=C.freut=-9}Z.B=[neuS(b.actors[0]),neuS(b.actors[1])];Z.o0=[ort0(0,0),ort0(1,0)];Z.mitte=[(Z.o0[0].x+Z.o0[1].x)/2,(Z.o0[0].y+Z.o0[1].y)/2];for(let i=0;i<2;i++){const o=ort(i,-VOR);Object.assign(b.actors[i],o);Z.B[i].px=o.x;Z.B[i].py=o.y}return Z}
// Blick der Boxer, wenn er vom Gegner abweicht: beim Armheben zum Ringrichter
function winkel(i){const t=X.t,E=Z.E;if(t<E.hoch-.35||t>=E.jubel&&N.jubel)return null;if(X.T.ko!=null&&i!==E.sieg)return null;return Z.R.a.x>X.b.actors[i].x?.08:PI-.08}
const lade=(hol)=>hol('sprache/boxszenen-en.json').then(r=>r.json()).then(t=>{TX=t});
N.boxszenen={VOR,EIN,ZAHL,start,lade,seile,seil,ort,winkel,schritt:dt=>{Z.uhr+=dt;for(const S of[Z.R,...Z.B,...Z.C]){const d=(S.a.x-S.px)*blick(S.a);if(Math.abs(d)>.05)S.vz=d<0?-1:1}schritt(dt)},ereignis,miene,kamera,unten,oben,plan:()=>Z&&Z.E,stand:()=>Z,was,ende(){X=Z=null}};
})();
