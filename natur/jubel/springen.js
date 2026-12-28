// WAS DIE DATEI TUT: JB2 (JUBEL_FAHRPLAN.md): Springen und Akrobatik, neun Jubel: hopser (von Bein zu Bein), hampel (Hampelmann), graetsche (Luftsprung mit gespreizten Beinen), fersen (Fersen zusammenschlagen), dreher (Sprung mit Drehung), rad (Radschlag hin und zurück), salto (nur Könner, der Anfänger landet auf dem Hintern), rutsch (Anlauf, auf den Knien durch den Sand), seile (Anlauf und Sprung zur Tribüne, im Ring vor die Seile). Aus mit ?jb2=0. Aufbau siehe kern.js daneben.
//
// Zusätzlich zu kern.js, nur für Jubel aus dieser Datei (Feld `extra` in melde):
//   weite        so viele Punkte Platz braucht er in seine Richtung. Vorher wird die freie Seite gesucht: nie durch einen Liegenden, nie über den Rand
//   fahrt(v, S)  so weit ist er vom Beginn weg (Figurenmaß, in seine erste Blickrichtung). Schatten und Staub gehen mit
//   dreht(v)     0 bis 1: so weit hat er sich im Sprung um sich selbst gedreht, mit Rückansicht (Rechnung aus FS20)
//   miene(v, S), hoch(v, S), staub(S)   wie in kern.js, aber mit S.stufe (Könnerstufe 1 bis 10) und S.weite
// leib(z, L, base): Haltung aus der Lage im Raum, auch kopfüber: L = {h:[x, y] Hüfte, th Drehung des ganzen Körpers, r, f Füße [x, y, Zehe], l, k, s}. Alles in Punkten ab dem Startplatz, Boden 0
(()=>{
const M=window.MG,N=M&&M.natur,J=N&&N.jubel;if(!J)return;{let q=location.search;try{q+='&'+window.parent.location.search.slice(1)}catch(e){}if(/[?&]jb2=0/.test(q))return}
const{sanft,huepf,feder,flug}=J,K=N.kern,G=J.G,PI=Math.PI,kl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,u)=>a+(b-a)*u,m2=(p,q,u)=>p.map((x,i)=>mix(x,q[i],u)),auf=(v,a,d)=>sanft((v-a)/d),fenster=(v,a,b,d,e=d)=>auf(v,a,d)*(1-auf(v,b-e,e)),KOENNER=6;
const weg=(v,L)=>{if(v<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(v<L[i][0]){const u=sanft((v-L[i-1][0])/(L[i][0]-L[i-1][0])),a=L[i-1][1],b=L[i][1];return Array.isArray(a)?m2(a,b,u):mix(a,b,u)}return L[L.length-1][1]};

// ══════ Platz, Weg, Drehung, Miene: Hüllen um kern.js, wirken nur bei Jubeln mit `extra` ══════
const mass=a=>{const B=K.von(a);return B&&B.c?Math.abs(B.c.sx):(a.g.height||180)/180*1.14},ex=S=>S&&S.q.extra||null;
const liegt=a=>!!(a.down||a.g&&a.g.dead),belegt=g=>{let x0=1e9,x1=-1e9;for(const k of['head','chest','belly','lf','rf']){let p=null;try{p=K.stelle(g,k)}catch(e){}if(p&&isFinite(p.x)&&Math.abs(p.x-g.x)<130){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x)}}return x1<x0?[g.x-45,g.x+45]:[x0-5,x1+5]};
function einrichten(b,a,S){const E=S.q.extra;S.stufe=N.koennen?N.koennen.von(a,null).eigen:KOENNER;S.weite=E.weite||0;S.bereit=true;if(!E.weite)return;const ring=!!b.actors[0].riemen,m=mass(a),[l,r]=ring?[892,1188]:[50,(b.width||1040)-50];
 const X=a.x+S.v0[0]+S.dx,Y=a.y+S.v0[1]+S.dy,wand=d=>d>0?r-X:X-l,frei=(d,y)=>{let w=wand(d);for(const g of b.actors){if(g===a||!g.g)continue;if(liegt(g)){if(Math.abs(g.y-y)>16)continue;const[p,q]=belegt(g),e=(d>0?p-X:X-q)-20*m;if((d>0?q>X:p<X))w=Math.min(w,Math.max(0,e))}else if(Math.abs(g.y-y)<13&&(g.x-X)*d>0)w=Math.min(w,Math.abs(g.x-X)-34)}return w};
 const soll=(E.bis?46:E.weite)*m;let d=S.blick,y=Y;if(frei(d,y)<soll){if(frei(-d,y)>=soll)d=-d;else{/* beide Seiten zu: vor dem Liegenden entlang, liegt er schon dicht an den vorderen Seilen, dann mit Abstand dahinter */const L=b.actors.filter(g=>g!==a&&g.g&&liegt(g)&&Math.abs(g.y-y)<17),vorn=Math.max(y,...L.map(g=>g.y+18)),hint=Math.min(y,...L.map(g=>g.y-22));y=J.fs54&&hint>=(ring?716:50)?hint/* FS54: hinter ihm entlang, dann verdeckt er ihn nicht */:ring&&vorn>856?Math.min(y,...L.map(g=>g.y-30)):vorn;if(wand(-d)>wand(d))d=-d}}
 if(E.bis)S.weite=kl(frei(d,y)/m-4,40,E.bis);else S.weite=Math.min(E.weite,Math.max(20,wand(d)/m));
 if(y!==Y){S.dy+=y-Y;S.d=Math.hypot(S.dx,S.dy);S.weg=Math.max(.3,S.d/72+.12)}S.blick=d;S.richtung=S.dx*d}
const zeit=S=>kl(J.seit(S),0,S.q.dauer);
{const t0=J.takt;J.takt=function(dt){const r=t0.apply(this,arguments),Z=J.stand0();if(Z)for(const[a,S]of Z.S)if(ex(S)&&!S.bereit)einrichten(Z.b,a,S);return r};
 const v0=J.versatz;J.versatz=function(a){const q=v0.apply(this,arguments),S=J.von(a),E=ex(S);if(!q||!E||!E.fahrt||!S.bereit)return q;return[q[0]+E.fahrt(zeit(S),S)*S.blick*mass(a),q[1]]};
 const w0=J.wende;J.wende=function(a){const w=w0.apply(this,arguments),S=J.von(a),E=ex(S),B=K.von(a);if(!E||!E.dreht||!B)return w;const v=J.seit(S),u=v>0&&v<S.q.dauer?E.dreht(v):0;if(!(u>0&&u<1))return w;/* erst der Rücken, wie kern.js bei Drehschlägen */return w+(B.wende=(S.blick>0?-1:1)*2*PI*u)};
 const i0=J.miene;J.miene=function(a){const S=J.von(a),E=ex(S);if(!E||!E.miene||!S.bereit)return i0.apply(this,arguments);const v=J.seit(S);return v<0||v>S.q.dauer+.6?'happy':E.miene(v,S)};
 const s0=J.schatten;J.schatten=function(a){const S=J.von(a),E=ex(S);if(!E||!E.hoch||!S.bereit)return s0.apply(this,arguments);return 1/(1+.035*Math.max(0,E.hoch(zeit(S),S)))}}
const LEER=[],melde=(id,titel,dauer,extra,haltung)=>J.melde(id,{titel,dauer,beine:true,extra,staub:S=>S.bereit&&extra.staub?extra.staub(S):LEER,haltung(z){z.S=J.von(z.a);z.stufe=z.S.stufe||KOENNER;return haltung(z,z.v)}});

// ══════ Körper im Raum ══════
const dreh=(p,th)=>{const c=Math.cos(th),s=Math.sin(th);return[c*p[0]-s*p[1],s*p[0]+c*p[1]]};
// Der Kern drückt Neigung, Hüfte und Füße je nach Blickwinkel etwas zusammen, hier wird das vorher herausgerechnet
// Kurz vor dem Abstoß und im ganzen Flug lösen sich die Füße schon ein Haar vom Sand (L.ab), sonst hinge der Kern sie im ersten Augenblick des Flugs noch am Boden fest
const gleichAb=(H,v)=>H.L.some(q=>v>q.ab-.085&&v<q.auf-.02);
function leib(z,L,base=0){if(L.ab)for(const p of[L.r,L.f])p[1]=Math.min(-1.05,p[1]);const co=Math.abs(z.vor),kn=.5+.5*co,kx=.4+.6*co,fx=.55+.45*co,fy=.28*z.tief*(1-co*.5),th=L.th||0,q=dreh([0,-30],th),X=L.h[0]-base-q[0],T=L.h[1]-q[1],fuss=p=>{const x=(p[0]-base)/fx;return[x,p[1]-x*fy,p[2]||0]};
 z.R={th,X,T,base};return{n:th/kn,x:X/kx,t:T,l:L.l||0,k:L.k||[0,0,0],s:L.s||0,r:fuss(L.r),f:fuss(L.f)}}
// Punkt am Körper (Figurenmaß) → Raum und zurück
const raus=(z,p)=>{const q=dreh(p,z.R.th);return[q[0]+z.R.X+z.R.base,q[1]+z.R.T]},rein=(z,p)=>dreh([p[0]-z.R.X-z.R.base,p[1]-z.R.T],-z.R.th);
// Hände: w Waffenhand (ohne Waffe die vordere), a die andere, sch der Schildarm, W Winkel der Waffe am Körper. Die Spitze bleibt immer über dem Sand
function haende(z,P,{w,a,sch,W}){const j=z.J,o=j.schild?sch||[7,-42]:a;if(j.links&&j.waffe){P.o=w;P.m=o}else{P.m=w;P.o=o}
 if(j.waffe){const R=z.R||{th:P.n||0,X:P.x||0,T:P.t||0,base:0};let v=W;if(j.bogen)v=(v+R.th+1.5)*.5-R.th;else{const y=dreh(w,R.th)[1]+R.T,g=v+R.th,tief=-2-y;if(Math.sin(g)*j.T>tief){const e=Math.asin(kl(tief/j.T,-1,1)),c=PI-e,n=q=>Math.abs(Math.atan2(Math.sin(q-g),Math.cos(q-g)));const zi=n(e)<=n(c)?e:c;v+=Math.atan2(Math.sin(zi-g),Math.cos(zi-g))}}P.w=j.bogen?2*v-1.5:v}else P.w=0;return P}
const ruhW=z=>{const P=J.stand(z);return{h:z.J.links&&z.J.waffe?P.o:P.m,w:P.w===undefined?-1:P.w}},UP=[13,-75.4],armkreis=(s,w,R=26)=>[s*(9+R*Math.cos(w)),-49+R*Math.sin(w)];
// Schlusshaltung nach einem Sprung: breit stehen, Waffe oder Faust hoch, dreimal pumpen, am Ende sinken die Arme. e = Sekunden seit der Landung, D = so lange
const pump=(e,n=3,ab=.35,T=.24)=>e<ab||e>ab+n*T?0:Math.sin((e-ab)/T*PI)**2;
function jubelnd(z,e,D){const k=auf(e,.05,.28)*(1-auf(e,D-.38,.36)),p=pump(e),q=ruhW(z);return{w:m2(q.h,[14,-73.5+7*p],k),a:m2([-13,-35],[-17,-70+6*p],k),sch:m2([6,-41],[-10,-65+4*p],k),W:mix(q.w,-1.5,k)}}

// ══════ Anlauf ══════ s = gelaufener Weg, liegender Fuß bleibt auf seinem Fleck. tempo(v, D): 18 Punkte anlaufen, dann 120 Punkte je Sekunde
const V0=120,AN=.3,laufT=D=>AN+(D-V0*AN/2)/V0,lauf=(v,D)=>{const T=laufT(D);v=kl(v,0,T);return v<AN?V0*v*v/2/AN:V0*(v-AN/2)};
function rennen(z,s,k=1){const Q=64,p=s/Q+.18,St=.36,w=St*Q/2,fuss=q=>{q-=Math.floor(q);if(q<St)return[w-q*Q,0,q>St*.7?.5*(q/St-.7)/.3:0];const u=(q-St)/(1-St);return[-w+2*w*sanft(u)+5*Math.sin(PI*u)*u,-15*Math.sin(PI*Math.pow(u,.72)),mix(.9,-.2,u)]},r=fuss(p),f=fuss(p+.5),c=Math.cos(2*PI*p),b=Math.cos(4*PI*(p-St/2)),mi=(ziel,ruhe)=>[mix(ruhe[0],ziel[0],k)+s,ziel[1]*k,ziel[2]*k];
 return{L:{h:[s+3*k,-30+(1.2+2.2*b)*k+1],th:.1*k,l:5*k+1,k:[-.08*k,1,0],s:3*c*k,r:mi(r,[8,0,0]),f:mi(f,[-8,0,0])},A:{w:[14-9*c*k,-37-5*Math.abs(c)*k],a:[-3+14*c*k,-37-5*Math.abs(c)*k],sch:[8+2*c*k,-42],W:z.J.lang||z.J.bogen?-1.35:-.75}}}

// ══════ 1. Von Bein zu Bein ══════ sechs leichte Hüpfer, das andere Knie hoch, die Arme schlenkern dagegen
const H1=huepf([6,8,8,9,9,11],.4,.13);
melde('hopser','Hüpfen von Bein zu Bein',H1.ende+1.05,{hoch:v=>H1.lage(v).hoch,staub:()=>H1.staub.map(q=>[q[0],.35]),miene:v=>v>H1.ende?'laugh':'happy'},(z,v)=>{const q=H1.lage(v),n=H1.L.length,luft=q.u>=0,seite=i=>i<0?0:i%2?-1:1/* 1 = steht auf dem vorderen Bein */,i=q.i,vor=seite(luft?i-1:i),nun=seite(i),u=luft?sanft(q.u):1,ende=i===n-1&&!luft?auf(q.seit,.12,.25):0;
 const S=mix(vor,nun,u)*(1-ende),hx=5.5*S,heb=s=>{const f=x=>x===0?0:x===s?0:1;return mix(f(vor),f(nun),u)*(1-ende)},bein=(s,x0)=>{const h=heb(s),o=luft?q.hoch*(.55+.45*h):0;return[mix(x0*mix(1,.72,Math.abs(S)),hx+(s>0?15:9),h),-19*h-o,mix(luft?.45*Math.sin(PI*q.u):0,.3,h)]};
 const P=leib(z,{ab:gleichAb(H1,v),h:[hx,-30+q.t+.6],th:.09*S,l:2+2.5*S,k:[-.13*S,1,.8*Math.max(0,q.t)*.2],s:4*S,r:bein(1,8),f:bein(-1,-8)});
 const sw=-S*(1-ende),A={w:[15+7*sw,-41-13*Math.max(0,sw)-3*Math.abs(sw)],a:[-9-8*sw,-39-12*Math.max(0,-sw)],sch:[7-3*sw,-43-5*Math.max(0,-sw)],W:(z.J.lang?-1.4:-.95)-.25*sw};if(ende){const E=jubelnd(z,q.seit,1.05);for(const k in A)A[k]=Array.isArray(A[k])?m2(A[k],E[k],ende):mix(A[k],E[k],ende)}return haende(z,P,A)});

// ══════ 2. Hampelmann ══════ zehn kleine Sprünge, Beine auf und zu, Arme außen herum. Der Tölpel kommt mit Armen und Beinen durcheinander
const H2=huepf([4,4,4,4,4,4,4,4,4,6],.36,.085);
melde('hampel','Hampelmann',H2.ende+.95,{hoch:v=>H2.lage(v).hoch,staub:()=>H2.staub.map(q=>[q[0],.3]),miene:v=>v>H2.ende?'laugh':'happy'},(z,v)=>{const q=H2.lage(v),luft=q.u>=0,n=H2.L.length,nach=i=>i<0?0:i===n-1?.35:i%2?0:1,o=mix(nach(luft?q.i-1:q.i),nach(q.i),luft?sanft(q.u):1),falsch=z.stufe<=2?.32:0,ov=(v+falsch-H2.L[0].ab)/(H2.L[1].ab-H2.L[0].ab),arm=v<H2.L[0].ab-.05?0:v>H2.L[n-1].ab?nach(n-1):kl(.5-.5*Math.cos(PI*Math.min(ov+.12,n-1)),0,1);
 const e=v-H2.ende,k=auf(e,0,.25),x=mix(4.5,19,o),fy=luft?-q.hoch*.9-.6:0,P=leib(z,{ab:gleichAb(H2,v),h:[0,-30+q.t+.9*o+1.2],l:1.5,th:0,k:[-.06*arm,.5,-.6*arm+Math.max(0,q.t)*.15],r:[x,fy,luft?.35:0],f:[-x,fy,luft?.35:0]}),w=mix(1.05,-1.42,arm);
 const A={w:armkreis(1,w),a:armkreis(-1,w),sch:armkreis(-1,mix(.95,-1.15,arm),23),W:z.J.lang?-1.45:mix(.25,-1.5,arm)};if(k){const E=jubelnd(z,e+.1,1.05);for(const j in A)A[j]=Array.isArray(A[j])?m2(A[j],E[j],k):mix(A[j],E[j],k)}return haende(z,P,A)});

// ══════ 3. Grätsche ══════ zweimal hoch, oben beide Beine waagerecht auseinander, die Hände zu den Zehen
const H3=huepf([21,29],.52,.42);
melde('graetsche','Luftsprung mit gespreizten Beinen',H3.ende+1.25,{hoch:v=>H3.lage(v).hoch,staub:()=>H3.staub,miene:v=>v<.35?'focused':v>H3.ende+.2?'laugh':'shout'},(z,v)=>{const q=H3.lage(v),luft=q.u>=0,g=.62+.38*kl((z.stufe-1)/6,0,1),o=luft?sanft(q.u/.42)*(1-sanft((q.u-.6)/.4))*g:0,hy=-30+q.t+.6,e=H3.L.map(s=>v-s.auf),k=q.i===1&&!luft?auf(q.seit,.1,.25):0;
 const bein=s=>{const w=mix(PI/2,.16,o),l=29.4-6*Math.sin(PI*o);return[s*(6*o+mix(8,0,o)+l*Math.cos(w)*o),luft?Math.min(-.6,mix(-q.hoch-1.5*sanft(o*4),hy+l*Math.sin(w),sanft(o*1.25))):0,luft?s*mix(.5*s,-.95,o):0]},P=leib(z,{ab:gleichAb(H3,v),h:[0,hy],th:.05*o,l:2+2*o,k:[.14*o-.1*(1-o)*(luft?1:0),1.5*o,1.4*o],r:bein(1),f:bein(-1)});
 const hol=!luft&&v<H3.L[1].ab?1:0,ziel=[[30,-47],[-30,-47]],unten=[[15,-36],[-15,-37]],A={w:m2(unten[0],ziel[0],o),a:m2(unten[1],ziel[1],o),sch:m2([7,-40],[-22,-52],o),W:mix(z.J.lang?-1.4:-.9,z.J.lang?-1.1:-.35,o)};if(luft&&q.u<.4){const st=Math.sin(PI*q.u/.4)*.5;A.w[1]-=12*st;A.a[1]-=12*st}
 if(k){const E=jubelnd(z,q.seit,1.25);for(const j in A)A[j]=Array.isArray(A[j])?m2(A[j],E[j],k):mix(A[j],E[j],k)}return haende(z,P,A)});

// ══════ 4. Fersen zusammenschlagen ══════ schräg in die Luft, beide Beine zur Seite, die Fersen klacken zweimal. Dreimal: vor, zurück, vor
const H4=huepf([15,17,20],.45,.3),SEITE4=[1,-1,1],ORT4=[0,15,2,17];
const fahrt4=v=>{const q=H4.lage(v);return q.i<0?0:q.u>=0?mix(ORT4[q.i],ORT4[q.i+1],q.u):ORT4[q.i+1]};
melde('fersen','Fersen in der Luft zusammenschlagen',H4.ende+1.1,{weite:30,fahrt:fahrt4,hoch:v=>H4.lage(v).hoch,staub:()=>H4.staub,miene:v=>v>H4.ende?'laugh':v<.4?'happy':'shout'},(z,v)=>{const q=H4.lage(v),luft=q.u>=0,s=SEITE4[Math.max(0,q.i)],b=fahrt4(v),o=luft?sanft(q.u/.38)*(1-sanft((q.u-.66)/.34)):0,kl2=luft&&q.u>.3&&q.u<.78?Math.abs(Math.cos((q.u-.3)/.48*2*PI))*.9:1,auseinander=z.stufe<=2?kl2*7+4:kl2*7,hy=-30+q.t+.6,k=q.i===2&&!luft?auf(q.seit,.1,.25):0,th=-.34*s*o;
 const hip=dreh([0,0],th),ziel=x=>[b+hip[0]+s*20+x*auseinander*.55,hy+19+x*s*auseinander*.55],bein=(x,z0)=>{const p=ziel(x),y=luft?-q.hoch*.95-.5:0;return[mix(b+z0,p[0],o),luft?Math.min(-.6,mix(y,p[1],o)):0,luft?mix(.45,s>0?-.45:1.05,o):0]};
 const P=leib(z,{ab:gleichAb(H4,v),h:[b-2*s*o,hy],th,l:2-3*s*o,k:[.26*s*o,1,0],s:3*s*o,r:bein(1,8),f:bein(-1,-8)},b),A={w:m2([15,-37],s>0?[17,-73]:[29,-62],o),a:m2([-14,-37],s>0?[-29,-62]:[-17,-73],o),sch:m2([7,-41],[-14,-60],o),W:mix(z.J.lang?-1.4:-.95,-1.3,o)};
 if(k){const E=jubelnd(z,q.seit,1.1);for(const j in A)A[j]=Array.isArray(A[j])?m2(A[j],E[j],k):mix(A[j],E[j],k)}return haende(z,P,A)});

// ══════ 5. Sprung mit Drehung ══════ zweimal ganz herum, eng wie ein Kreisel, dann breit und hart gelandet. Dem Anfänger ist danach schwindlig
const H5=huepf([17,25],.55,.5);
melde('dreher','Sprung mit ganzer Drehung',H5.ende+1.45,{hoch:v=>H5.lage(v).hoch,staub:()=>H5.staub.map((q,i)=>[q[0],q[1]*1.15]),dreht:v=>{const q=H5.lage(v);return q.u>=0?.55*kl((q.u-.04)/.9,0,1)+.45*sanft((q.u-.04)/.9):0},miene:(v,S)=>v<.45?'focused':v>H5.ende+.25?S.stufe<=3?'pain':'laugh':'shout'},(z,v)=>{const q=H5.lage(v),luft=q.u>=0,o=luft?sanft(q.u/.25)*(1-sanft((q.u-.72)/.28)):0,hol=!luft?q.i<0?sanft(v/.35)*(1-auf(v,.45,.1)):q.i===0?fenster(q.seit,.12,.5,.18,.1):0:0,land=!luft&&q.seit<8?Math.exp(-3.2*q.seit):0,hoch=q.i===1?1:0,taumel=q.i===1&&!luft&&z.stufe<=3?fenster(q.seit,.15,1.4,.25,.35):0,sw=Math.sin(q.seit*7.5)*taumel;
 const breit=q.seit<8&&!luft?1:luft?sanft((q.u-.6)/.4):0,x=mix(mix(8,11,breit),1.8,o),fy=luft?-q.hoch*.97-.6:0,P=leib(z,{ab:gleichAb(H5,v),h:[4*sw,-30+q.t+.8],th:.13*sw,l:2-5*hol+4*sw+3*land,k:[.1*hol+.2*sw,sw*2,1.6*land],s:-7*hol,r:[x+4*Math.max(0,sw),fy,luft?.6*o:0],f:[-x+(o>0?1.5*o:0)-3*Math.max(0,-sw),luft?fy-5*o:0,luft?.6*o:.03]});
 const eng=hoch?[11,-75]:[14,-45],enga=hoch?[-6,-74]:[2,-44],A={w:m2(m2([15,-37],[-2,-36],hol),eng,o),a:m2(m2([-14,-37],[-18,-41],hol),enga,o),sch:m2([6,-41],[4,-43],o),W:mix(z.J.lang?-1.45:-1.1,-1.55,o)};if(land&&!luft){A.w[0]+=9*land;A.w[1]-=5*land;A.a[0]-=9*land;A.a[1]-=5*land}
 const e=q.i===1&&!luft?q.seit:-1,k=e>0&&!taumel&&z.stufe>3?auf(e,.2,.28):0;if(taumel){A.w=m2(A.w,[22,-48+9*sw],taumel);A.a=m2(A.a,[-24,-48-9*sw],taumel)}if(k){const E=jubelnd(z,e,1.4);for(const j in A)A[j]=Array.isArray(A[j])?m2(A[j],E[j],k):mix(A[j],E[j],k)}return haende(z,P,A)});

// ══════ 6. Radschlag ══════ einmal hin, umdrehen, einmal zurück. Mit Waffe auf der leeren Hand, mit Schild auf der Schwertfaust, ohne beides auf beiden
const WR=86,RT=1.08,R0=.5,R1=R0+RT,R2=R1+.62,R3=R2+RT;
const radDreh=u=>2*PI*(.45*u+.55*sanft(u)),radWeg=u=>WR*kl(.5*u+.5*sanft(u),0,1);
const fahrt6=v=>v<R0?0:v<R1?radWeg((v-R0)/RT):v<R2?WR:v<R3?WR-radWeg((v-R2)/RT):0;
// Ein Rad: u 0 bis 1, Weg von 0 bis WR. Hände und Füße, die den Boden berühren, bleiben liegen
function rad(z,u,g){const th=radDreh(u),X=radWeg(u),c=Math.cos(th),hy=-(36.3-8.2*c+1.5*Math.cos(2*th)),L={h:[X,hy],th,l:1,k:[-.2*Math.sin(th/2),1.5*Math.sin(th/2),3.4*Math.sin(th/2)]/* Kinn an die Brust, damit der Kopf nicht aufsetzt */},q=z.R;z.R={th,X:X-dreh([0,-30],th)[0],T:hy-dreh([0,-30],th)[1],base:0};
 const gr=mix(.7,1,g),grad=x=>{const w=x>0?.62*gr:-.62*gr,b=mix(24,30.5,g);return raus(z,[x*6+Math.sin(w)*b,-30+Math.cos(w)*b])},luft=(p,ab,an,start,ziel)=>{const h=sanft(kl((th-ab)/.55,0,1))*(1-sanft(kl((th-an+.55)/.55,0,1))),s=th<PI?start:ziel;return[mix(s,p[0],h),Math.min(h>.02?-.6:0,mix(0,p[1],h)),0,h]};
 const r=luft(grad(1),1.25,2*PI-.12,12,WR+10),f=luft(grad(-1),.35,2*PI-1.1,-11,WR-10);r[2]=th*r[3]+.3*r[3];f[2]=th*f[3]+.3*f[3];if(th>PI){r[2]-=2*PI*r[3];f[2]-=2*PI*f[3]}L.r=r.slice(0,3);L.f=f.slice(0,3);z.R=q;return L}
melde('rad','Radschlag hin und zurück',R3+.95,{weite:WR+22,fahrt:fahrt6,blick:1,staub:()=>[[R0+.36,.4],[R1-.1,.8],[R2+.36,.4],[R3-.1,.9]],hoch:()=>0,miene:v=>v>R3?'laugh':v>R1&&v<R2?'happy':v<R0?'happy':'focused'},(z,v)=>{const g=kl((z.stufe-1)/6,0,1),b=fahrt6(v),zwei=v>=R1+.3,u=zwei?(v-R2)/RT:(v-R0)/RT,rollt=u>0&&u<1,B=zwei?WR-b:b;
 const vor=zwei?auf(v,R2-.28,.26)*(1-(u>0?1:0)):auf(v,.12,.36)*(1-(u>0?1:0)),nach=u>=1?1:0,e=nach?(v-(zwei?R3:R1)):0,uu=kl(u,0,1),L=rad(z,uu,g);
 if(!rollt){const basis=nach?WR:0,fe=nach?feder(58,e)*.6:0,zu=nach?auf(e,.16,.3):1-vor;L.h=[basis+(nach?0:0),mix(L.h[1],-30+1.2,zu*(nach?1:.85))+fe];L.r=m2(L.r,[basis+8,0,0],zu);L.f=m2(L.f,[basis-8,0,0],zu);L.k=[0,1,Math.max(0,fe)*.2]}
 const P=leib(z,L,B),j=z.J,T=L.th,hoch=[12,-75.5],frei=[31,-61],stuetz=(p,s)=>{/* Hand am Boden festhalten, solange sie hinreicht */const q=rein(z,[p,-2.5]),sx=s*9+(P.l||0),dx=q[0]-sx,dy=q[1]+49,d=Math.hypot(dx,dy);return d>26.6?[sx+dx/d*26.6,-49+dy/d*26.6]:q};
 const an=(ab,bis)=>sanft((T-ab)/.6)*(1-sanft((T-bis)/.6)),arm=rollt?1:nach?1-auf(e,.05,.3):vor,ein=j.waffe,q=ruhW(z);let w,a,sch=[7,-42],W;
 const wh=!ein||j.schild,ah=!j.schild;/* wer stützt */w=wh?m2(hoch,stuetz(WR/2-(ah&&!ein?10:9),1),rollt?an(.85,PI+1.15):0):m2(hoch,frei,rollt?fenster(T,.2,2*PI-.2,1):0);a=m2([-12,-75.5],stuetz(WR/2+(ein?11:10),-1),rollt?an(ein?.85:1.3,PI+(ein?1.25:1.7)):0);
 {/* Winkel im Raum: aufrecht, dann nach hinten weg flach über dem Sand, dann wieder hoch */const k=rollt?fenster(T,.35,2*PI-.5,1):0,flach=wh?-PI+.3:-PI+.05;W=mix(j.lang?-1.5:-1.45,flach,k)-T}
 w=m2(q.h,w,arm);a=m2([-13,-35],a,arm);if(!rollt){const T0=nach?2*PI:0;W=mix(q.w-T0,W,arm)}
 if(zwei&&nach){const k=auf(e,.22,.25),E=jubelnd(z,e,.95);w=m2(w,E.w,k);a=m2(a,E.a,k);sch=m2(sch,E.sch,k);W=mix(W,E.W-2*PI,k)}
 return haende(z,P,{w,a,sch,W})});
J.arten.get('rad').blick=v=>v>R1+.3?-1:1;

// ══════ 7. Salto ══════ Könner (ab Stufe 6): Anlauf, vorwärts gehockt, sicherer Stand; ab Stufe 8 gleich noch einer rückwärts. Anfänger: kommt nicht herum und landet auf dem Hintern
const S0=30,SA=laufT(S0)+.16,SK=huepf([33],SA),SKL=SK.L[0],SR=huepf([31],.62),SRL=SR.L[0],SZ=SKL.auf+.55,SW=34;
const h7=20,v7=Math.sqrt(2*G*h7),T7=(v7+Math.sqrt(v7*v7+2*G*23.5))/G,P7=SA+T7,N54=!!J.fs54,A7=P7+(N54?1.42:1.95),D7=5,X7=N54?A7+1.62:A7+.62/* Achselzucken */;
const fahrt7=(v,S)=>{const s=lauf(v,S0);if(v<SA)return s+(v>laufT(S0)?4*sanft((v-laufT(S0))/.16):0);if(S.stufe>=KOENNER){const u=kl((v-SA)/SKL.T,0,1),r=v-SZ-SRL.ab;return S0+4+SW*u-(S.stufe>=8?16*kl(r/SRL.T,0,1):0)}return S0+4+28*kl((v-SA)/T7,0,1)+14*auf(v,A7+.1,.75)};
const kreis=u=>2*PI*kl(.3*u+.7*sanft(u),0,1),hocke=u=>sanft((u-.06)/.24)*(1-sanft((u-.66)/.26));
// Gehockt in der Luft: Füße am Körper, in den Raum gedreht
function geballt(z,h,th,o,tief=0){const q=dreh([0,-30],th);z.R={th,X:h[0]-q[0],T:h[1]-q[1],base:0};const f=(x0,x1,y1)=>{const p=raus(z,m2([x0,-.5+tief],[x1,y1],o));return[p[0],p[1],th+.55*(1-o)+.2*o]};return{ab:true,h,th,l:2+6*o,k:[.32*o,2*o,3*o],r:f(6,12,-17),f:f(-6,5,-15)}}
melde('salto','Salto',D7,{weite:88,fahrt:fahrt7,
 hoch:(v,S)=>{if(S.stufe<KOENNER)return v>SA&&v<P7?Math.max(0,flug(h7,v-SA)):0;const e=v-SZ;return SK.lage(v).hoch+(S.stufe>=8&&e>0?SR.lage(e).hoch:0)},
 staub:S=>S.stufe<KOENNER?[[SA,.4],[P7,1.7],[P7+.05,1.2],...(N54?[[P7+.34,.5],[P7+.81,.8],[P7+1.19,.8]]:[])]:S.stufe>=8?[[SA,.4],[SKL.auf,1.5],[SZ+SRL.auf,1.4]]:[[SA,.4],[SKL.auf,1.5]],
 miene:(v,S)=>S.stufe<KOENNER?v<SA?'happy':v<P7?'shout':N54?v<P7+.62?'pain':v<A7+.1?'angry':v<X7?'pain':'happy':v<A7+.6?'pain':'happy':v<SA?'focused':S.stufe>=8?v<SZ+SRL.auf?'focused':'happy':v<SKL.auf?'focused':'laugh'},(z,v)=>{
 const S=z.S,b=fahrt7(v,S),j=z.J,q=ruhW(z),koennen=z.stufe>=KOENNER,packen={w:j.waffe?[5,-38]:[17,-33],a:[14,-34],sch:[12,-40],W:j.lang?-1.62:-2.1},ab=SA-.16;
 if(v<ab){const R=rennen(z,lauf(v,S0),auf(v,.02,.2));return haende(z,leib(z,R.L,b),R.A)}
 const st=SK.lage(v),hocht={w:[13,-74],a:[-11,-74],sch:[-8,-64],W:-1.55};
 if(v<SA){const u=(v-ab)/.16,R=rennen(z,lauf(ab,S0),1),e=sanft(u),B=S0+4,L={ab:u>.5,h:[b+2,mix(R.L.h[1],-31,u)+9*Math.sin(PI*u)*(1-u*.3)],th:mix(.1,.12,u),l:mix(6,2,u),k:[-.1*u,1,0],r:m2(R.L.r,[B+7,0,.25*u],e),f:m2(R.L.f,[B-5,0,.3*u],e)},A={};for(const k in R.A)A[k]=Array.isArray(R.A[k])?m2(R.A[k],hocht[k],e):mix(R.A[k],hocht[k],e);return haende(z,leib(z,L,b),A)}
 const misch=(A,B,k)=>{const o={};for(const i in A)o[i]=Array.isArray(A[i])?m2(A[i],B[i],k):mix(A[i],B[i],k);return o};
 if(koennen){if(v<SKL.auf){const u=(v-SA)/SKL.T,o=hocke(u),th=.12*(1-u)+kreis(u);return haende(z,leib(z,geballt(z,[b+2*(1-u),-31+5*u-st.hoch],th,o,0),b),misch(misch(hocht,{w:[17,-52],a:[-14,-50],sch:[6,-45],W:hocht.W},sanft(u*2)),packen,o))}
  const e=v-SKL.auf,E1=S0+4+SW,d0={w:[17,-52],a:[-14,-50],sch:[6,-45],W:-1.55};
  if(z.stufe<8||v<SZ){const L={h:[E1,-30+4*Math.exp(-6*e)+feder(SKL.v,e)*.9+.8],l:2+4*Math.exp(-5*e),th:.04*Math.exp(-5*e),k:[.1*Math.exp(-5*e),1,2*Math.exp(-6*e)],r:[E1+8,0,0],f:[E1-8,0,.03]},J1=z.stufe<8?jubelnd(z,e,D7-SKL.auf):{w:[24,-60],a:[-24,-60],sch:[-9,-58],W:-1.2},k=auf(e,.08,.28);
   return haende(z,leib(z,L,b),misch(d0,J1,k))}
  // Rückwärts aus dem Stand, danach ganz ruhig: ein knappes Nicken
  const r=v-SZ,sr=SR.lage(r),da={w:[24,-60],a:[-24,-60],sch:[-9,-58],W:-1.2},E2=E1-16;if(sr.u<0&&r<1){const k=auf(r,.05,.4),sch=sanft((r-.42)/.2),y=sr.t,P=leib(z,{ab:gleichAb(SR,r),h:[b-1.5*k,-29.2+y],th:-.08*sch,l:2+4*k*(1-sch)-3*sch,k:[-.15*sch,1,0],r:[E1+8,0,.25*sch],f:[E1-8,0,.25*sch]},b);return haende(z,P,misch(misch(da,{w:[2,-31],a:[-20,-34],sch:[5,-40],W:j.lang?-1.4:-.6},k*(1-sch)),hocht,sch))}
  if(sr.u>=0){const u=sr.u,o=hocke(u),th=-.08*(1-u)-kreis(u);return haende(z,leib(z,geballt(z,[b-1.5*(1-u),-29.2-sr.hoch],th,o,0),b),misch(misch(hocht,d0,sanft(u*2)),packen,o))}
  const f=r-SRL.auf,ni=fenster(f,1.15,1.62,.2),gr=fenster(f,.42,1.5,.3,.3);return haende(z,leib(z,{h:[E2,-29.2+feder(SRL.v,f)*.9],l:2+3*Math.exp(-5*f)+1.5*ni,k:[.24*ni,1+ni,1.2*ni+2*Math.exp(-6*f)],r:[E2+8,0,0],f:[E2-8,0,.03]},b),misch(misch(d0,{w:q.h,a:[-13,-35],sch:[6,-41],W:q.w},auf(f,.05,.4)),{w:[14,-58],a:[-13,-35],sch:[7,-43],W:-1.57},gr))}
 // Anfänger: zu flach, zu spät gehockt, kommt nur drei Viertel herum
 const E1=S0+4+28,TH=2*PI-.62,sitz=.34;
 if(v<P7){const u=(v-SA)/T7,o=sanft((u-.15)/.3)*(1-.75*sanft((u-.72)/.28)),th=.12*(1-u)+TH*kl(.35*u+.65*sanft(u),0,1),L=geballt(z,[b+2*(1-u),-31-(v7*(v-SA)-G*(v-SA)**2/2)],th,o),rud=Math.sin(u*19)*(1-o);L.r[1]=Math.min(-.6,L.r[1]);L.f[1]=Math.min(-.6,L.f[1]);const A=misch(misch(hocht,{w:[24,-60],a:[-24,-58],sch:[-4,-54],W:-1.3},sanft(u*2)),packen,o*(1-sanft((u-.8)/.2)));A.a=[A.a[0],A.a[1]+7*rud];return haende(z,leib(z,L,b),A)}
 const e=v-P7,hop=e<.24?4.5*Math.sin(PI*e/.24):0,hoch=auf(v,A7,.82),benom=J.fs54?fenster(e,.2,.78,.14,.2):fenster(e,.35,1.7,.25,.3),sch=Math.sin(e*(J.fs54?17:8.5))*benom,klatsch=e<.2?1-e/.2:0,Z1=E1+14;
 // Sitzen, Kopf schütteln, dann Hand auf den Sand, Füße heran und hoch
 /* FS54: er sitzt keinen Augenblick still: Kopf schütteln und reiben, dann strampelt er und haut in den Sand, steht auf und reibt sich den Hintern */
 const F7=N54?1:0,wut=F7*fenster(e,.62,1.36,.14,.16),reib=F7*fenster(e,.12,.86,.27,.27),tr=x=>9*wut*Math.max(0,Math.sin(2*PI*2.6*(e-.62)+x)),hieb=wut*(.5+.5*Math.cos(2*PI*2.6*(e-.8)))**1.5,po=F7*fenster(v,A7+.72,X7+.16,.25,.25),rb=po*Math.sin(v*2*PI*3.2);
 const kipp=weg(e,F7?[[0,-.62],[.16,-.1],[.36,-sitz],[.5,-.14],[.64,-.38],[.8,-.06],[.99,-.38],[1.185,-.06],[1.33,-.26],[A7-P7,-.2],[A7-P7+.35,.42],[A7-P7+.8,.16],[X7-P7,.13],[X7-P7+.35,0]]:[[0,-.62],[.16,-.1],[.36,-sitz],[A7-P7,-.24],[A7-P7+.35,.42],[A7-P7+.8,.12],[D7-P7,0]]),hy=mix(-7.5-hop,-29,hoch)+(hoch>=1?0:0),hx=E1+mix(0,14,auf(v,A7+.12,.66)),L={h:[hx,hy],th:kipp,l:3-2*hoch,k:[.12+.1*sch+.28*Math.exp(-9*e)+.12*hieb-.2*po,1.5+2.4*sch-2*po,1.5+2*Math.exp(-8*e)+1.5*hieb],r:[weg(e,[[0,E1+29],[A7-P7,E1+27],[A7-P7+.28,Z1+8]]),-13*klatsch-tr(0)-(v>A7&&v<A7+.28?3*Math.sin(PI*(v-A7)/.28):0),-.5*klatsch-.12*(1-hoch)],f:[weg(e,[[0,E1+25],[.3,E1+23],[A7-P7+.1,E1+22],[A7-P7+.4,Z1-8]]),-19*klatsch-tr(PI)-(v>A7+.1&&v<A7+.4?3*Math.sin(PI*(v-A7-.1)/.3):0),-.5*klatsch-.1*(1-hoch)]};
 const P=leib(z,L,b),boden=rein(z,[hx-17,-2.5]),achsel=fenster(v,X7,D7+.02,.22,.2),vorne=fenster(v,A7,A7+.75,.22,.3),knie=[17+P.l,-40];
 const A={w:m2(m2([16,-43],q.h,hoch),knie,vorne*.8),a:m2(m2(boden,[-13,-36],auf(v,A7+.3,.4)),[-27,-52],achsel),sch:m2([7,-41],[-9,-50],achsel),W:mix(j.lang?-1.5:-1.1,q.w,hoch)-P.n*(1-hoch)};/* ratloses Achselzucken */if(F7){const frei=!j.waffe?'w':j.schild?null:'a';if(frei&&reib)A[frei]=m2(A[frei],[P.l+(frei==='w'?8:-7)+1.6*Math.sin(e*26),-70],reib)/* reibt sich den Kopf */;
  if(wut){const h=m2([17,-63],rein(z,[hx+17,-3]),hieb);A.w=m2(A.w,h,wut);if(!j.waffe)A.W=0;else A.W=mix(A.W,j.lang?-1.45:-.75+.35*hieb,wut)}
  if(po&&!j.schild)A.a=m2(A.a,[-13.5,-27+2.2*rb],po)/* und den Hintern */}
 if(achsel){A.w=m2(A.w,[27,-50],achsel);A.W=mix(A.W,j.lang?-1.4:-.8,achsel)}return haende(z,P,A)});

// ══════ 8. Anlauf und Rutschen auf den Knien ══════ der Sand spritzt, er rutscht aus, Arme weit, Kopf im Nacken, dann wieder auf die Beine
const RD=42,RA=laufT(RD),TIEF=14.6,RF=Math.sqrt(2*TIEF/G),RK=RA+RF,RS=46,RB=2*RS/V0,RZ=RK+RB,RE=RZ+1.15,RQ=RE+1.0,fahrt8=v=>{if(v<RA)return lauf(v,RD);if(v<RK)return RD+V0*(v-RA);const t=Math.min(v-RK,RB);return RD+V0*RF+V0*t-V0*t*t/2/RB},WEIT8=fahrt8(9);
melde('rutsch','Anlauf und auf den Knien rutschen',RQ,{weite:WEIT8+26,fahrt:fahrt8,hoch:()=>0,staub:()=>[[RK,1.5],...[.09,.18,.27,.36,.46,.57].map((t,i)=>[RK+t,1.1-i*.12])],miene:v=>v<RA?'happy':v<RE?'shout':'laugh'},(z,v)=>{const b=fahrt8(v),j=z.J;if(v<RA){const R=rennen(z,b,auf(v,.02,.2));return haende(z,leib(z,R.L,b),R.A)}
 const R=rennen(z,RD,1),f=v<RK?G*(v-RA)**2/2:TIEF+feder(34,v-RK)*.45,k=v<RK?sanft((v-RA)/RF):1,w=auf(v,RA+.05,.32)*(1-auf(v,RE-.12,.35)),br=fenster(v,RK+.1,RE,.25),zi=Math.sin(v*2*PI*10)*br,hoch=auf(v,RE+.12,.72),fuss=auf(v,RE-.08,.3);
 const L={h:[b+mix(3,-2,k)*(1-hoch),-30+f*(1-hoch)+.8],th:mix(.1,weg(v,[[RK,-.2],[RZ,-.17],[RZ+.35,-.06],[RE,.05],[RE+.4,.16],[RQ,0]]),k),l:mix(5,weg(v,[[RK,-6],[RZ,-6],[RZ+.35,-3],[RE,3],[RQ,2]]),k)+zi*.25,k:[mix(-.08,weg(v,[[RK,-.42],[RE-.2,-.5],[RE+.25,.12],[RQ,0]]),k)+zi*.015,-1*w,zi*.3]};
 const gleit=v<RZ?-.7:0/* die Knie rutschen mit, kein Fuß bleibt hängen */,kn=[[b-10,gleit,1.15],[b-16,gleit,1.2]],r0=[R.L.r[0]-RD+b,R.L.r[1],R.L.r[2]],f0=[R.L.f[0]-RD+b,R.L.f[1],R.L.f[2]];L.r=m2(r0,kn[0],k);L.f=m2(f0,kn[1],k);if(v<RK){L.r[1]-=4*Math.sin(PI*k);L.f[1]-=4*Math.sin(PI*k);L.r[1]=Math.min(-.7,L.r[1]);L.f[1]=Math.min(-.7,L.f[1])}
 if(fuss){L.r=m2(kn[0],[b+9,0,0],fuss);L.r[1]=-7*Math.sin(PI*fuss);const h2=auf(v,RE+.3,.42);L.f=m2(kn[1],[b-9,0,.05],h2);L.f[1]=-3*Math.sin(PI*h2)}
 const P=leib(z,L,b),q=ruhW(z),pu=pump(v-RZ,2,.25,.3),A={w:m2(R.A.w,[25+P.l,-67-4*pu],w),a:m2(R.A.a,[-26+P.l,-66-4*pu],w),sch:m2(R.A.sch,[-15+P.l,-59],w),W:mix(R.A.W,-1.05,w)},zu=auf(v,RE-.05,.35);A.w=m2(A.w,m2([16+P.l,-39],q.h,hoch),zu);A.a=m2(A.a,m2([10+P.l,-37],[-13,-35],hoch),zu);A.sch=m2(A.sch,[7,-41],zu);A.W=mix(A.W,mix(j.lang?-1.4:-1,q.w,hoch),zu);return haende(z,P,A)});

// ══════ 9. Anlauf und Sprung zur Tribüne ══════ im Ring bis vor die Seile: Knie voran, Faust hoch, dann zwei kurze Sprünge mit beiden Fäusten zu den Leuten
const SPR=24,H9=huepf([27],.16),L9=H9.L[0],H9b=huepf([9,12],.22,.2),D9=4.4,wege9=S=>{const D=Math.max(20,S.weite-SPR);return{D,T:laufT(D)}},fahrt9=(v,S)=>{const{D,T}=wege9(S),e=v-T;return e<0?lauf(v,D):D+4*kl(e/L9.ab,0,1)+(SPR-4)*kl((e-L9.ab)/L9.T,0,1)};
melde('seile','Anlauf und Sprung zur Tribüne',D9,{weite:74,bis:92,fahrt:fahrt9,hoch:(v,S)=>{const e=v-wege9(S).T;return e<0?0:H9.lage(e).hoch+H9b.lage(e-L9.auf-.3).hoch},staub:S=>{const t=wege9(S).T;return[[t+L9.ab,.6],[t+L9.auf,1.5],...H9b.staub.map(q=>[t+L9.auf+.3+q[0],q[1]+.2])]},miene:(v,S)=>v<wege9(S).T?'happy':'shout'},(z,v)=>{const S=z.S,{D,T}=wege9(S),b=fahrt9(v,S),e=v-T,j=z.J,E=D+SPR;if(e<0){const R=rennen(z,b,auf(v,.02,.2));return haende(z,leib(z,R.L,b),R.A)}
 const misch=(A,B,k)=>{const o={};for(const i in A)o[i]=Array.isArray(A[i])?m2(A[i],B[i],k):mix(A[i],B[i],k);return o},faust={w:[15,-75.2],a:[-19,-38],sch:[5,-41],W:-1.5};
 if(e<L9.auf){const R=rennen(z,D,1),luft=e>=L9.ab,a=kl(e/L9.ab,0,1),u=luft?(e-L9.ab)/L9.T:0,h=luft?flug(L9.h,e-L9.ab):0,o=luft?sanft(u/.3)*(1-sanft((u-.68)/.32)):0,hy=luft?-31-h+2*u:mix(R.L.h[1],-31,a)+7*Math.sin(PI*a)*(1-.4*a),ste=D+3;
  const L={ab:luft?u<.97:a>.45,h:[b+3*(1-u),hy],th:mix(.1,.03,luft?1:a)+.06*o,l:mix(6,2,a)+2*o,k:[-.18*(luft?1:a)*(1-u*.5),1,0],s:-4*o,r:luft?[mix(b+9,b+17,o),Math.min(-.6,mix(-h-.5,hy+15,o)),.35*(1-o)]:m2(R.L.r,[ste+7,-9*Math.sin(PI*a*.5),0],sanft(a)),f:luft?[mix(b-7,b-19,o),Math.min(-.6,mix(-h-.5,hy+24,o)),mix(.4,1,o)]:m2(R.L.f,[ste-5,0,.3*a],sanft(a))};return haende(z,leib(z,L,b),misch(R.A,faust,luft?1:sanft(a)))}
 const n=e-L9.auf,q=n>.3?H9b.lage(n-.3):{t:0,hoch:0,u:-1,i:-1,seit:9},luft=q.u>=0,fe=feder(L9.v,n)*.85*(1-auf(n,.28,.2)),en=q.i===1&&!luft?q.seit:-1,zug=luft?6*Math.sin(PI*q.u):0,fy=luft?-q.hoch-zug-.6:0,k=auf(n,.05,.25),ab=n>.3?q.t:0;
 const P=leib(z,{ab:n>.3&&gleichAb(H9b,n-.3),h:[E,-29.2+fe+ab],l:2+2.5*Math.exp(-6*n),th:.02,k:[-.16*k,1,Math.max(0,fe)*.15],r:[E+9,fy,luft?.5:0],f:[E-9,fy,luft?.5:.03]},b),stoss=luft?Math.sin(PI*Math.min(1,q.u*1.2)):0,oben={w:[16,-66-9*stoss],a:[-18,-65-8*stoss],sch:[-11,-61-5*stoss],W:-1.45},c=ruhW(z);let A=misch(faust,oben,k);if(en>0){const pq=pump(en,2,.12,.26);A.w=[16,-66-9*pq];A.a=[-18,-65-8*pq]}const rest=auf(v,D9-.42,.4);if(rest)A=misch(A,{w:c.h,a:[-13,-35],sch:[6,-41],W:c.w},rest);return haende(z,P,A)});
J.springen={KOENNER,namen:['hopser','hampel','graetsche','fersen','dreher','rad','salto','rutsch','seile'],einrichten,leib};
})();
