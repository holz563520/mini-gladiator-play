'use strict';
// =====================================================================================================
// ARENA THEORY · BÄREN: Köpfe und Fell je Sorte (gehört zu dist/baer.js, eigenständige Testversion)
// Jede Sorte trägt hier ihren Kopfzeichner (BAER.HEADS) und ihre Fellfarben (BAER.COATS) ein.
// Kopf im eigenen Rahmen: Mitte des Schädels bei 0,0, Schnauze zeigt nach +x, oben ist -y.
// =====================================================================================================
(()=>{
const BAER=window.BAER,{rr,poly,disk,seg,push,pop}=BAER.prim,mix=BAER.mix;

// ---------------------------------------------------------------- Braunbär (Bauart G): breiter Schädel, eingedelltes Profil, kleine runde Ohren, helle Schnauze
// Mimik (o.f aus baer.js): mouth Maul auf (0–1) · lip Lefzen gehoben · ear Ohren (-1 angelegt … 1 nach vorn) · blink Auge zu · nose Nase zuckt
const F0={mouth:0,lip:0,ear:0,blink:0,nose:0};
BAER.HEADS.br=(c,D,SH,col,o)=>{const base=col.head||col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,e=SH.ear,sn=SH.snout,st=SH.stop,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6.4+8*sn,tooth='#e8dcc0';// Nasenspitze
 disk(c,-4.4-1.4*eb+.5*ef,-6.6+1.6*eb-.3*ef,2.7*e*(1-.2*eb),mix(dark,shade,.4));// fernes Ohr
 disk(c,-1.2,3.2,7.2,col.head?mix(col.base,base,.5):base);// Backen, Wamme (B19: heller Kopf geht über die Wamme in den Hals über)
 disk(c,0,0,7.9,base);// Schädel
 // Stirn mit Absatz, Nasenrücken, Schnauze, Unterkiefer
 poly(c,[[-1,-7.6],[3.4,-7.1],[5.6,-5.4-st*.5],[7,-3.5+st*.25],[tip-1.4,-3],[tip,-2],[tip+.3,.2],[tip-.6,2.2],[tip-3,3.4],[6,4.6],[2,6.6],[-3,6]],base);
 // helle Schnauze, zur Stirn hin auslaufend
 poly(c,[[7.6,-3.1+st*.2],[tip-1.4,-2.9],[tip,-1.9],[tip+.2,.2],[tip-.7,2],[tip-3,3.1],[7.4,3.6],[6.2,.4]],mz);
 poly(c,[[5.4,-2.4],[7.8,-3],[6.6,.6],[7.4,3.4],[4.6,3.4]],mix(base,mz,.5));
 if(m<.03){poly(c,[[1,5.2],[6,3.6],[tip-3,3.2],[6.2,4.8],[2,6.7]],shade);// Schatten unterm Kiefer
  seg(c,tip-.5,1.25,7.4,2.3,.55,mix(dark,'#000000',.3));}// Maulspalte
 else{// Maul offen: Rachen, dann der Unterkiefer, um das Kiefergelenk gedreht
  const jx0=5.4,jy0=2.6,an=m*.78,jl=tip-1.2-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca;
  poly(c,[[jx0-1,jy0-.9],[tip-.6,1.05],[tip-.5,2.3],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.4),Y(0,1.4)]],'#3a1512');
  poly(c,[[jx0+1.5,jy0-.2],[tip-2.6,1.5],[X(jl-2.4,-.9),Y(jl-2.4,-.9)],[X(1.5,.4),Y(1.5,.4)]],'#6e2a25');
  push(jx0,jy0,an);// Unterkiefer im eigenen Rahmen, bleibt im Raster
  if(m>.4)poly(c,[[1.4,-.5],[jl-2.2,-1.5],[jl-.9,-1.25],[jl-1.6,-.5],[1.6,.6]],'#b65c53');// Zunge
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.6],[.6,2.4],[-3.4,2.5]],mix(base,mz,.55));poly(c,[[jl-4.6,-.72],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.6]],mz);
  poly(c,[[-3.2,1.6],[.6,1.6],[jl-2.6,.9],[jl-2.6,1.6],[.6,2.4],[-3.4,2.5]],shade);
  poly(c,[[jl-2.3,-.95],[jl-1.3,-1.05],[jl-1.7,-2.6]],tooth);rr(c,jl-.9,-1.6,.7,.7,tooth);rr(c,jl-4.6,-1.25,1.6,.6,tooth);// Eckzahn unten, Schneidezahn, Backenzähne
  pop();}
 if(lp>.03){// Lefze gehoben: Zahnfleisch, Zähne, Falten auf dem Nasenrücken
  poly(c,[[tip-5,2],[tip-.7,1.15],[tip-.6,1.1-1.3*lp],[tip-4.8,1.9-1.2*lp]],'#6a2420');rr(c,tip-4.6,1.9-.9*lp,1.5,.2+.8*lp,tooth);rr(c,tip-1.5,1.2-.8*lp,.8,.2+.7*lp,tooth);
  if(lp>.3){seg(c,tip-3.4,-3,tip-3.9,-1.5,.5,shade);seg(c,tip-5,-3,tip-5.6,-1.4,.5,shade);}}
 if(m>=.03||lp>.03)poly(c,[[tip-3.1,1.55-.9*lp],[tip-1.9,1.3-.9*lp],[tip-2.3,3.2]],tooth);// Eckzahn oben
 poly(c,[[tip-1.7,-3.1+f.nose],[tip+.1,-2.2+f.nose],[tip+.4,-.2+f.nose*.5],[tip-1.1,-.5+f.nose*.5]],'#17100c');// Nase
 if(f.blink>.5)rr(c,4.2,-2.6,1.8,.5,dark);else rr(c,4.3,-3.3,1.5,1.4,'#120c08');rr(c,4.1,-4.3+.6*lp,2.4,.8+.3*lp,shade);// Auge, Braue
 disk(c,-3.2-1.8*eb+.6*ef,-6.9+2*eb-.3*ef,3*e*(1-.2*eb),base);disk(c,-3.1-1.8*eb+.7*ef,-6.6+2*eb-.3*ef,1.7*e*(1-.3*eb),mix(dark,shade,.5));// nahes Ohr
 seg(c,-6.6,2,-7.8,5.4,1,shade);seg(c,-4.6,4.6,-5.6,7.6,1,shade);// Nackenfell
};

// Braunbär von vorn (für das Wenden über die Vorderansicht): breiter Schädel, Ohren links und rechts, helle Schnauze in der Mitte.
// o.yaw -1…1: Schnauze, Nase und Augen rücken zu der Seite, in die der Kopf gerade schaut (Dreiviertelansicht), das ferne Ohr wird kleiner.
// o.pitch: Kopf gesenkt (negativ) schiebt die Schnauze tiefer. Mimik wie in der Seitenansicht (Maul, Lefzen, Ohren, Blinzeln, Nase).
BAER.HEADS_FRONT.br=(c,D,SH,col,o)=>{const base=col.head||col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,e=SH.ear,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0';
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.4,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=2.4+dn,sn=3.6+.9*SH.snout;
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(6+1.2*eb)-yw*1.4,y=-6.3+2.2*eb-.4*ef;disk(c,x,y,3*e*far,base);disk(c,x+sd*-.2,y+.4,1.7*e*far,mix(dark,shade,.5));};
 ear(yw>0?-1:1);ear(yw>0?1:-1);// fernes Ohr zuerst
 poly(c,[[-6.4,-5.6],[6.4,-5.6],[8.6,-1],[8.2,4],[5,7.4],[-5,7.4],[-8.2,4],[-8.6,-1]],base);disk(c,0,-1.4,8.1,base);// Schädel und Backen
 poly(c,[[-7.6,4.4],[-4.6,7.4],[4.6,7.4],[7.6,4.4],[5,6.2],[-5,6.2]],col.head?mix(col.base,shade,.5):shade);// Schatten unter den Backen (B19: mit hellem Kopf zum Hals hin dunkler)
 poly(c,[[ex-1.9,-4.6],[ex+1.9,-4.6],[mx+2.6,my-2.6],[mx-2.6,my-2.6]],mix(base,mz,.45));// Nasenrücken
 disk(c,mx,my,sn,mz);poly(c,[[mx-sn+.6,my],[mx+sn-.6,my],[mx+sn-1.6,my+sn-.2],[mx-sn+1.6,my+sn-.2]],mz);// Schnauze
 if(m>=.03){const h=1+4.4*m;rr(c,mx-2.6,my+1.2,5.2,h,'#3a1512');if(m>.4)rr(c,mx-1.3,my+1.2+h*.5,2.6,h*.5,'#b65c53');// Rachen, Zunge
  rr(c,mx-2.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx+1.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx-2.2,my+.4+h,.9,.9,tooth);rr(c,mx+1.3,my+.4+h,.9,.9,tooth);// Eckzähne oben und unten
  rr(c,mx-3,my+1.2+h,6,1.7,mix(base,mz,.55));}// Unterkiefer
 else{rr(c,mx-.4,my+.4,.9,1.8,mix(dark,'#000000',.3));rr(c,mx-2.2,my+2,4.4,.8,mix(dark,'#000000',.3));}// Maulspalte
 if(lp>.03){rr(c,mx-2.8,my+1,5.6,.4+1*lp,'#6a2420');rr(c,mx-2.6,my+1.2,5.2,.3+.7*lp,tooth);rr(c,mx-2.7,my+1.2,1,.8+1.2*lp,tooth);rr(c,mx+1.7,my+1.2,1,.8+1.2*lp,tooth);
  if(lp>.3){rr(c,mx-2,my-3.2,.6,1.4,shade);rr(c,mx+1.4,my-3.2,.6,1.4,shade);}}
 rr(c,mx-1.7,my-2+f.nose*.5,3.4,2.2,'#17100c');rr(c,mx-.9,my+.1+f.nose*.5,1.8,.7,'#17100c');// Nase
 for(const sd of [-1,1]){const x=ex+sd*3.9-.7;if(f.blink>.5)rr(c,x-.2,-2.5,1.8,.5,dark);else rr(c,x,-3.2,1.4,1.4,'#120c08');rr(c,x-.5,-4.3+.6*lp,2.4,.8+.3*lp,shade);}// Augen, Brauen
};

// Fell des Europäischen Braunbären: mittel- bis dunkelbraun, hellere Schultern, dunkle Beine
BAER.COATS.brown=[
 {id:'brown',name:'Brown',w:5,base:'#6e4c2f',light:'#927048',shade:'#4d3421',dark:'#2b1c11',muzzle:'#ab8b63',claw:'#d8c8a2'},
 {id:'dark',name:'Dark Brown',w:3,base:'#54392a',light:'#775638',shade:'#3a271c',dark:'#20150e',muzzle:'#927354',claw:'#cdbd98'},
 {id:'golden',name:'Golden Brown',w:2,base:'#8a6338',light:'#b08a55',shade:'#614527',dark:'#352416',muzzle:'#c2a374',claw:'#e0d2ae'},
 {id:'grey',name:'Grey Brown',w:1,base:'#6b5a48',light:'#948169',shade:'#4a3e32',dark:'#2a221b',muzzle:'#ad9a80',claw:'#d8c8a2'}];
// ---------------------------------------------------------------- Braunbären Europa 1 (Bauart G, B19), Kopf 'br'
// Kantabrischer Braunbär: dunkelbraun, Haarspitzen gelblich bis blond (light: Rücken, Buckel, abstehende Zotteln), dunkle Beine (leg);
// Abruzzenbär: braun mit hellerem Kopf (head), breites kurzes Gesicht; Pyrenäenbär: goldbraun, dunkle Beine, heller Kopf.
BAER.COATS.cantabrian=[
 {id:'tipped',name:'Dark Brown, Golden Tips',w:4,base:'#4f3524',light:'#a8854e',shade:'#37251a',dark:'#1c120b',muzzle:'#9c7c55',leg:'#211711',claw:'#cfc09a'},
 {id:'blond',name:'Blond-tipped',w:2,base:'#6a4a2c',light:'#c4a26a',shade:'#4a321f',dark:'#24170d',muzzle:'#b39468',leg:'#2a1d13',claw:'#d4c6a2'},
 {id:'dark',name:'Dark Brown',w:1,base:'#402c1f',light:'#7a5c3c',shade:'#2d1f16',dark:'#160e09',muzzle:'#8e7050',leg:'#1a120d',claw:'#c8b894'}];
BAER.COATS.marsican=[
 {id:'palehead',name:'Brown, Pale Head',w:4,base:'#5e432c',light:'#7f6146',shade:'#43301f',dark:'#251910',muzzle:'#a88c68',head:'#8d6f4e',claw:'#d4c4a0'},
 {id:'dark',name:'Dark Brown',w:2,base:'#4c3524',light:'#6c4f37',shade:'#362619',dark:'#1e140c',muzzle:'#9a7d5a',head:'#6e533a',claw:'#ccbc98'},
 {id:'fawn',name:'Fawn',w:1,base:'#7a5a3a',light:'#9e7d58',shade:'#583f27',dark:'#311f12',muzzle:'#bca07a',head:'#a3845f',claw:'#dccdaa'}];
BAER.COATS.pyrenean=[
 {id:'golden',name:'Golden Brown',w:4,base:'#86602f',light:'#b08a52',shade:'#5f4321',dark:'#34230f',muzzle:'#c3a070',leg:'#3a2716',head:'#a68050',claw:'#dccca6'},
 {id:'brown',name:'Brown, Dark Legs',w:2,base:'#6c4b2d',light:'#90704a',shade:'#4c341f',dark:'#2a1b0f',muzzle:'#ad8d64',leg:'#2e1f13',head:'#8a6a45',claw:'#d4c4a0'},
 {id:'pale',name:'Pale Gold',w:1,base:'#9d7745',light:'#c4a06a',shade:'#735630',dark:'#3e2c16',muzzle:'#d0b182',leg:'#4a3420',head:'#b8945f',claw:'#e2d4b2'}];
// ---------------------------------------------------------------- Braunbären Europa 2 und Afrika (Bauart G, B20), Kopf 'br'
// Heller Schulterfleck (Kaukasischer Braunbär, Fellfarbe patch): über Widerrist und Schulterblatt, Rand ausgefranst (fest je Bär), von vorn auf
// beiden Schultern. Ohne patch im Fell (manche Kaukasier sind einfarbig) zeichnet er nichts.
BAER.MARKS.patch=(c,g)=>{const {col,bc,gy,sx,sy,Tx,Ty,Nx,Ny,seed}=g;if(!col.patch)return;const bk=g.SH.bulk,pc=col.patch,pe=mix(pc,col.base,.5),side=Math.abs(bc),r=13.6*bk+.3;
 const B=(an,d)=>{const ux=Math.cos(an)*Tx-Math.sin(an)*Nx,uy=Math.cos(an)*Ty-Math.sin(an)*Ny;return [bc*(sx+ux*d),gy(sy+uy*d)];};
 if(side>.5){const out=[],inn=[],n=7,a0=-2.55,a1=-.75;for(let i=0;i<=n;i++){const t=i/n,an=a0+(a1-a0)*t,fr=.6+.8*hrK(31+i,seed);out.push(B(an,r+.2*fr));inn.push(B(an,r*(.46+.12*fr+.18*Math.abs(t-.5))));}
  poly(c,[...out,...inn.reverse()],pe);// ausgefranster Rand in der Mischfarbe, darin der Fleck
  const o2=[],i2=[];for(let i=0;i<=n;i++){const t=i/n,an=a0+.18+(a1-a0-.36)*t,fr=hrK(41+i,seed);o2.push(B(an,r-.4));i2.push(B(an,r*(.58+.1*fr+.16*Math.abs(t-.5))));}
  poly(c,[...o2,...i2.reverse()],pc);}
 else{const k=1-side*.6,cx=bc*sx,cy=sy+1.5*bk,R=12.5*bk;for(const sd of [-1,1]){const x=cx+sd*R*.72*k,y=cy-R*.62;
  poly(c,[[x-R*.38*k,y+R*.1],[x-R*.2*k,y-R*.3],[x+R*.22*k,y-R*.32],[x+R*.4*k,y+R*.05],[x+R*.1*k,y+R*.3],[x-R*.15*k,y+R*.28]],pe);disk(c,x,y-R*.02,R*.24,pc);}}
};
BAER.COATS.carpathian=[
 {id:'dark',name:'Dark Brown',w:5,base:'#4f3524',light:'#76553a',shade:'#38261a',dark:'#1c120b',muzzle:'#9c7c58',claw:'#d4c4a0'},
 {id:'brown',name:'Brown',w:3,base:'#654530',light:'#8c6848',shade:'#47301f',dark:'#251810',muzzle:'#ad8d66',claw:'#d8c8a2'},
 {id:'blackish',name:'Blackish Brown',w:1,base:'#36271c',light:'#5a4430',shade:'#261b13',dark:'#100b07',muzzle:'#8c7052',claw:'#cbbb96'}];
BAER.COATS.caucasian=[
 {id:'greybrown',name:'Grey Brown, Pale Shoulders',w:3,base:'#5e4b3a',light:'#86715c',shade:'#42352a',dark:'#231b14',muzzle:'#a08a6e',patch:'#a39078',claw:'#d8c8a6'},
 {id:'dark',name:'Dark Brown, Pale Shoulders',w:3,base:'#4c3526',light:'#6f5239',shade:'#35251a',dark:'#1c130c',muzzle:'#957856',patch:'#8a6e52',claw:'#d0c09c'},
 {id:'plain',name:'Brown',w:2,base:'#634430',light:'#87664a',shade:'#462f20',dark:'#241810',muzzle:'#a88a64',claw:'#d8c8a2'},
 {id:'pale',name:'Pale Grey Brown',w:1,base:'#7a6a56',light:'#a08e76',shade:'#57493b',dark:'#30271e',muzzle:'#b6a286',patch:'#bcab92',claw:'#e0d2b4'}];
// Atlasbär: schwarzbraun und zottelig, Bauch und Unterseite rötlich (belly), Schnauze weißlich
BAER.COATS.atlas=[
 {id:'redbelly',name:'Black-brown, Red Belly',w:4,base:'#30221a',light:'#57402f',shade:'#211710',dark:'#110b07',muzzle:'#d6ccb8',belly:'#7a3a1f',claw:'#cfc3a4'},
 {id:'brown',name:'Dark Brown, Rust Belly',w:2,base:'#3e2c1f',light:'#664b35',shade:'#2b1e15',dark:'#160f09',muzzle:'#cdc0a6',belly:'#8a4724',claw:'#d4c6a6'},
 {id:'black',name:'Black, Red Belly',w:1,base:'#211a16',light:'#433630',shade:'#17120f',dark:'#090706',muzzle:'#d0c6b4',belly:'#6c321c',claw:'#c8bc9e'}];
// ---------------------------------------------------------------- Braunbären Asien 1 (Bauart G, B21), Kopf 'br'
// Heller Halsstreif bzw. Kragen (Fellfarbe collar, Breite SH.collarW): von der Seite ein Bogen um die Vorderkante der Schulter vom Widerrist
// bis zur Brust, innen ausgefranst (fest je Bär); von vorn ein Bogen über die Brust unter dem Kinn. Ohne collar im Fell zeichnet er nichts.
const lerpC=(a,b,t)=>a+(b-a)*t;
BAER.MARKS.collar=(c,g)=>{const {col,bc,x0,y0,x1,y1,w0,w1,gy,sx,sy,Tx,Ty,Nx,Ny,seed}=g;if(!col.collar)return;const SH=g.SH,cw=SH.collarW||1,bk=SH.bulk,side=Math.abs(bc),
 cc=col.collar,ce=mix(cc,col.base,.5),hr=i=>hrK(i,seed),r=13.6*bk;
 const B=(an,d)=>{const ux=Math.cos(an)*Tx-Math.sin(an)*Nx,uy=Math.cos(an)*Ty-Math.sin(an)*Ny;return [bc*(sx+ux*d),gy(sy+uy*d)];};
 const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;let px=-dy/l,py=dx/l;if(py>0){px=-px;py=-py;}
 const N=(u,o,sd)=>{const w=(w0+(w1-w0)*u)/2;return [x0+dx*u+sd*px*(w-o),gy(y0+dy*u+sd*py*(w-o))];};// sd 1 Nacken, -1 Kehle
 if(side>.5){// Band am Halsansatz: Bogen um die Vorderkante der Schulter vom Widerrist bis zur Brust, innen ausgefranst
  const n=10,a0=-1.9,a1=1.35,R0=r+.3,wd=(4.6+3*cw)*bk,out=[],inn=[],o2=[],i2=[];
  for(let i=0;i<=n;i++){const t=i/n,an=a0+(a1-a0)*t,sw=.7+.3*Math.sin(Math.PI*t),fr=hr(i);out.push(B(an,R0));inn.push(B(an,R0-wd*sw*(.85+.3*fr)));
   o2.push(B(an,R0-.5));i2.push(B(an,R0-wd*sw*(.62+.22*hr(i+11))));}
  poly(c,[...out,...inn.reverse()],ce);poly(c,[...o2,...i2.reverse()],cc);
  // abstehende Haarspitzen am Rand zum Rumpf
  for(let i=1;i<n;i+=2){const t=i/n,an=a0+(a1-a0)*t,sw=.7+.3*Math.sin(Math.PI*t),[ax,ay]=B(an,R0-wd*sw*.8),[bx,by]=B(an+.08,R0-wd*sw*(1.05+.25*hr(i+20)));seg(c,ax,ay,bx,by,.8,ce);}}
 else{const k=1-side*.6,hs=SH.headS,cx=(x0+x1)/2+bc*2,top=y1+7.6*hs,W=(6.6+1.6*cw)*bk*k,h=(1.6+1.6*cw)*bk,up=[],dn=[];
  // Bogen über die Brust: oben glatt unter dem Kinn, unten ausgefranst
  for(let i=0;i<=8;i++){const t=i/8,x=cx-W+2*W*t,sg=Math.sin(Math.PI*t);up.push([x,top+2.2*sg]);dn.push([x,top+2.2*sg+h*(.55+.45*sg)+.9*(hr(i+50)-.5)]);}
  poly(c,[...up,...dn.reverse()],cc);for(let i=1;i<8;i+=2){const [x,y]=dn[8-i];seg(c,x,y-.6,x+(hr(i+60)-.5),y+.9+.6*hr(i+70),.8,ce);}}
};
// Gobibär: hell sandbraun bis falb, dünnes Fell, dunklere Beine (leg), heller Halsstreif (collar; nicht jeder hat ihn)
BAER.COATS.gobi=[
 {id:'sand',name:'Sandy, Pale Collar',w:4,base:'#9a7a52',light:'#bea079',shade:'#735a3b',dark:'#3b2c1c',muzzle:'#c2a684',leg:'#4e3a27',collar:'#d6c4a2',claw:'#dccfb4'},
 {id:'dun',name:'Dun',w:2,base:'#8b6c48',light:'#ad9068',shade:'#674f34',dark:'#352819',muzzle:'#b49878',leg:'#45331f',claw:'#d4c6aa'},
 {id:'pale',name:'Pale Sand, Collar',w:1,base:'#ae9168',light:'#ccb48e',shade:'#836a49',dark:'#433321',muzzle:'#cdb594',leg:'#5a4430',collar:'#e3d6bb',claw:'#e2d6bc'}];
// Isabellbär: rötlich sandfarben bis strohgelb, Haarspitzen hell (light), Krallen hell und lang; manche mit hellem Kragen
BAER.COATS.isabelline=[
 {id:'redsand',name:'Reddish Sand',w:4,base:'#a2714a',light:'#d0a77a',shade:'#7a5235',dark:'#3e281a',muzzle:'#c49c74',claw:'#e6dac0'},
 {id:'straw',name:'Straw',w:2,base:'#b48f5c',light:'#dcc290',shade:'#876b43',dark:'#463622',muzzle:'#cdb088',claw:'#ebe1c8'},
 {id:'collar',name:'Reddish, Pale Collar',w:1,base:'#94673f',light:'#c69c6e',shade:'#6e4b2e',dark:'#382416',muzzle:'#bc9670',collar:'#dcc8a6',claw:'#e4d8be'}];
// Syrischer Braunbär: hell strohblond bis graubraun, dunkler Mähnenstreif am Widerrist (patch, dunkel), helle Krallen
BAER.COATS.syrian=[
 {id:'straw',name:'Straw Blond, Dark Mane',w:4,base:'#a98a5e',light:'#cdb486',shade:'#7e6644',dark:'#3f3121',muzzle:'#c4a986',patch:'#5c4630',claw:'#eee4cc'},
 {id:'greybrown',name:'Grey Brown, Dark Mane',w:2,base:'#87765f',light:'#aa9a82',shade:'#645746',dark:'#332c22',muzzle:'#b3a28a',patch:'#4e4334',claw:'#e6dcc4'},
 {id:'pale',name:'Pale Straw',w:1,base:'#bfa47a',light:'#ddc9a2',shade:'#8f7958',dark:'#4a3d2a',muzzle:'#d1bb98',patch:'#7a6246',claw:'#f0e8d4'}];
// ---------------------------------------------------------------- Braunbären Asien 2 (Bauart G, B22), Kopf 'br'
// Tien-Shan-Bär: hellbraun bis rötlich, Krallen fast weiß und sehr lang
BAER.COATS.tianshan=[
 {id:'lightbrown',name:'Light Brown',w:4,base:'#8e6a45',light:'#b8946a',shade:'#674c31',dark:'#36271a',muzzle:'#bc9e7a',claw:'#f4f0e4'},
 {id:'reddish',name:'Reddish Brown',w:3,base:'#8c5a36',light:'#b48258',shade:'#663f25',dark:'#352013',muzzle:'#b8936e',claw:'#f2ede0'},
 {id:'fawn',name:'Fawn',w:1,base:'#a3845c',light:'#c7aa80',shade:'#7a6143',dark:'#3f3222',muzzle:'#cbb290',claw:'#f6f2e8'}];
// Tibetischer Blaubär: schwarzbraun mit bläulichem Schimmer (light blaugrau), breiter gelbbrauner Kragen (collar) über Schultern und Brust
BAER.COATS.tibetanblue=[
 {id:'blue',name:'Blue-black, Tawny Collar',w:4,base:'#2e2a2b',light:'#5d6670',shade:'#1f1c1d',dark:'#0e0d0e',muzzle:'#9b8a72',collar:'#a4875c',claw:'#d6cdbd'},
 {id:'brown',name:'Black-brown, Tawny Collar',w:2,base:'#35291f',light:'#5f5a58',shade:'#251c15',dark:'#110c09',muzzle:'#a08a6c',collar:'#ad8b5c',claw:'#d4cab8'},
 {id:'grey',name:'Slate, Pale Collar',w:1,base:'#3b3a3d',light:'#6f7883',shade:'#29282b',dark:'#121214',muzzle:'#a8998a',collar:'#bba07a',claw:'#dcd4c6'}];
// Sibirischer Braunbär: dunkelbraun bis fast schwarz, langes dichtes Fell
BAER.COATS.siberian=[
 {id:'dark',name:'Dark Brown',w:4,base:'#45301f',light:'#6a4d33',shade:'#302115',dark:'#170f09',muzzle:'#8e7254',claw:'#ccbc98'},
 {id:'blackish',name:'Nearly Black',w:3,base:'#2b2019',light:'#4c3b2e',shade:'#1d1510',dark:'#0b0806',muzzle:'#7f6852',claw:'#c4b492'},
 {id:'brown',name:'Brown',w:1,base:'#5c4029',light:'#82603f',shade:'#412c1c',dark:'#22160d',muzzle:'#a08060',claw:'#d4c4a0'}];
// ---------------------------------------------------------------- Braunbären Fernost (Bauart G, B23), Kopf 'br'
// Ussuri-Braunbär: fast schwarz („schwarzer Grizzly“), dunkle Beine, dunkle Schnauze
BAER.COATS.ussuribrown=[
 {id:'black',name:'Nearly Black',w:4,base:'#2a1f18',light:'#4a392c',shade:'#1c140f',dark:'#0a0705',muzzle:'#6e5a46',leg:'#17110c',claw:'#c6b692'},
 {id:'blackbrown',name:'Black-brown',w:3,base:'#33251b',light:'#574332',shade:'#241a13',dark:'#110c08',muzzle:'#7d6650',leg:'#1d150f',claw:'#ccbc98'},
 {id:'dark',name:'Dark Brown',w:1,base:'#42301f',light:'#674c33',shade:'#2e2115',dark:'#170f09',muzzle:'#8c7052',claw:'#d0c09c'}];
// Kamtschatkabär: dunkelbraun mit violettem Schimmer der Haarspitzen (light), seltener heller
BAER.COATS.kamchatka=[
 {id:'violet',name:'Dark Brown, Violet Sheen',w:4,base:'#4b3328',light:'#6f5468',shade:'#35231b',dark:'#1a110d',muzzle:'#95785c',claw:'#d4c4a2'},
 {id:'dark',name:'Dark Brown',w:3,base:'#563a22',light:'#775536',shade:'#3d2817',dark:'#21150b',muzzle:'#a0805c',claw:'#d8c8a4'},
 {id:'pale',name:'Brown, Pale Tips',w:1,base:'#664632',light:'#977660',shade:'#48311f',dark:'#251810',muzzle:'#ae8e68',claw:'#dccca8'}];
// ABC-Inselbär: dunkelbraun bis schwarzbraun, eher kurzes Fell
BAER.COATS.abc=[
 {id:'dark',name:'Dark Brown',w:4,base:'#3d2b1f',light:'#5f4734',shade:'#2b1e15',dark:'#150e0a',muzzle:'#8a7058',claw:'#d0c0a0'},
 {id:'blackish',name:'Blackish Brown',w:2,base:'#30241c',light:'#4f3f32',shade:'#221912',dark:'#0e0a07',muzzle:'#7a6450',claw:'#c8b898'},
 {id:'brown',name:'Brown',w:1,base:'#56402e',light:'#7c5f47',shade:'#3d2d20',dark:'#1f1610',muzzle:'#a08466',claw:'#d6c6a6'}];
// ---------------------------------------------------------------- Grizzlys (Bauart G, B24), Kopf 'br'
// Grizzly: braun mit silbergrauen Haarspitzen („grizzled“, light), dunklere Beine (leg), sehr helle lange Krallen
BAER.COATS.grizzly=[
 {id:'grizzled',name:'Grizzled Brown',w:4,base:'#6a4c33',light:'#b4a48c',shade:'#4d3624',dark:'#2b1e13',muzzle:'#a88a66',leg:'#3a2819',claw:'#ece2cc'},
 {id:'silvertip',name:'Silvertip',w:2,base:'#5a4332',light:'#c6bcaa',shade:'#412f22',dark:'#231910',muzzle:'#a48a6c',leg:'#2e2017',claw:'#efe6d2'},
 {id:'blond',name:'Blond Grizzled',w:1,base:'#8a6a44',light:'#cdb894',shade:'#664d30',dark:'#36281a',muzzle:'#bca07a',leg:'#4a3420',claw:'#f0e8d6'}];
// Mexikanischer Grizzly: silbrig gelbgrau, dunklere Unterseite (belly)
BAER.COATS.mexicangrizzly=[
 {id:'silver',name:'Silver Yellow-grey',w:4,base:'#7d6a56',light:'#c4b8a0',shade:'#5c4c3c',dark:'#342a20',muzzle:'#b3a088',belly:'#4e3f31',claw:'#ece4d2'},
 {id:'pale',name:'Pale Silver',w:2,base:'#8e7d68',light:'#d2c8b4',shade:'#685a4a',dark:'#3a3026',muzzle:'#c0ae96',belly:'#5a4a3a',claw:'#f0e8d8'},
 {id:'tawny',name:'Tawny Silver',w:1,base:'#86704f',light:'#c8b48e',shade:'#625138',dark:'#372c1e',muzzle:'#b8a080',belly:'#523f2a',claw:'#ece2cc'}];
// Kalifornischer Grizzly: goldbraun mit hellen Spitzen, dunklere Beine
BAER.COATS.californiagrizzly=[
 {id:'golden',name:'Golden Brown',w:4,base:'#946a36',light:'#d0aa6c',shade:'#6e4d26',dark:'#3e2a14',muzzle:'#c2a072',leg:'#5a3e20',claw:'#eee2c6'},
 {id:'honey',name:'Honey, Pale Tips',w:2,base:'#a57a44',light:'#dcbe86',shade:'#7a5a32',dark:'#44301a',muzzle:'#ccac7e',leg:'#664826',claw:'#f0e6cc'},
 {id:'brown',name:'Brown, Golden Tips',w:1,base:'#74502e',light:'#c09a62',shade:'#553a20',dark:'#2f2010',muzzle:'#b08c62',leg:'#46301a',claw:'#e8dcc0'}];
// ---------------------------------------------------------------- Riesen (B25): Alaska-Küstenbraunbär und Kodiakbär (Bauart G, Kopf 'br')
// Alaska: mittelbraun, im Sommer ausgebleicht (helle Spitzen, light), Krallen kürzer und dunkler als beim Grizzly
BAER.COATS.alaska=[
 {id:'brown',name:'Medium Brown',w:4,base:'#6e4b2e',light:'#9a7650',shade:'#4e341f',dark:'#2a1c10',muzzle:'#a8875f',claw:'#a89478'},
 {id:'bleached',name:'Sun-bleached',w:2,base:'#7e5c3a',light:'#c0a074',shade:'#5c4229',dark:'#322416',muzzle:'#b8986c',claw:'#b09c80'},
 {id:'dark',name:'Dark Brown',w:2,base:'#4f3624',light:'#73563a',shade:'#382618',dark:'#1d130b',muzzle:'#8e7052',claw:'#9e8a6e'}];
// Kodiak: dunkelbraun bis blond
BAER.COATS.kodiak=[
 {id:'dark',name:'Dark Brown',w:4,base:'#4f3421',light:'#6f4d33',shade:'#382416',dark:'#1d120a',muzzle:'#8a6c4e',claw:'#a89478'},
 {id:'brown',name:'Brown',w:3,base:'#6a482c',light:'#8e6a46',shade:'#4b321e',dark:'#28190e',muzzle:'#a4835c',claw:'#ae9a7c'},
 {id:'blond',name:'Blond',w:1,base:'#9a7a4e',light:'#c6a878',shade:'#725a38',dark:'#3e301c',muzzle:'#c2a47a',claw:'#b8a486'}];
// Florida-Kurzschnauzenbär (Bauart C, B25): dunkelbraun, nur schwache helle Zeichnung um Augen und Brust (bib nahe am Fell)
BAER.COATS.floridacave=[
 {id:'dark',name:'Dark Brown',w:5,base:'#3a2b21',light:'#574334',shade:'#281d16',dark:'#140e0a',muzzle:'#a98d67',bib:'#7a6450',claw:'#c8b896'},
 {id:'blackish',name:'Blackish Brown',w:2,base:'#2c221b',light:'#4a3a2e',shade:'#1e1712',dark:'#0e0a08',muzzle:'#9a8060',bib:'#6a5646',claw:'#c2b292'},
 {id:'faint',name:'Brown, Pale Glasses',w:1,base:'#46342a',light:'#66503e',shade:'#30241c',dark:'#18120d',muzzle:'#b09670',bib:'#9c8462',claw:'#ccbc9a'}];
// ---------------------------------------------------------------- Urzeit 2 (Bauart I, B26)
// Auvergne-Bär: schwarzbraun mit hellem Brustfleck (bib, Zeichnung BAER.MARKS.blk)
BAER.COATS.auvergne=[
 {id:'blackbrown',name:'Black Brown, Pale Blaze',w:4,base:'#2e231b',light:'#4e3e31',shade:'#1f1812',dark:'#0e0a07',muzzle:'#a08462',bib:'#d8c8a8',claw:'#5a4e42'},
 {id:'dark',name:'Dark Brown, Pale Blaze',w:2,base:'#3c2c20',light:'#5e4634',shade:'#291e16',dark:'#130e09',muzzle:'#a88c6a',bib:'#dccaa6',claw:'#5e5246'},
 {id:'black',name:'Blackish, Cream Blaze',w:1,base:'#211c18',light:'#433a32',shade:'#16120f',dark:'#080605',muzzle:'#98806a',bib:'#e6dcc6',claw:'#544a40'}];
// Etruskerbär: dunkelbraun
BAER.COATS.etruscan=[
 {id:'dark',name:'Dark Brown',w:4,base:'#5e432c',light:'#7f6044',shade:'#43301f',dark:'#251910',muzzle:'#9c7c5a',claw:'#bca988'},
 {id:'umber',name:'Umber',w:2,base:'#4c3626',light:'#6c513a',shade:'#35261a',dark:'#1c130c',muzzle:'#8e7052',claw:'#b4a080'},
 {id:'brown',name:'Brown',w:1,base:'#6c4e32',light:'#8e6c4a',shade:'#4c3623',dark:'#2a1d12',muzzle:'#a88a66',claw:'#c2ae8c'}];
// Kleiner Höhlenbär: graubraun, hell an der Schnauze, heller Bauch (bib)
BAER.COATS.smallcave=[
 {id:'greybrown',name:'Grey Brown',w:4,base:'#6a5a48',light:'#8c7c66',shade:'#4a3e32',dark:'#28211a',muzzle:'#bcaa8c',bib:'#a09078',claw:'#d0c4a8'},
 {id:'steppe',name:'Pale Steppe Grey',w:2,base:'#7a6c58',light:'#9e9078',shade:'#584c3e',dark:'#2e271f',muzzle:'#cab89a',bib:'#b2a288',claw:'#d6caae'},
 {id:'brown',name:'Brownish Grey',w:1,base:'#62503c',light:'#84705a',shade:'#45372a',dark:'#241c15',muzzle:'#b4a080',bib:'#98846a',claw:'#ccbea0'}];
// ---------------------------------------------------------------- Malaienbär (Bauart A, B9): Borneo-Sonnenbär und Malaienbär
// Echtes Tier: breiter runder Kopf, kurze breite helle Schnauze, die bis unter die Augen reicht, winzige runde Ohren tief an der Seite,
// kleine Augen, Stirn in Falten, kurzes glattes Fell (keine Nackenzotteln), sehr lange Zunge (beim Lecken weit heraus), lose Nackenhaut
// in Falten, heller Brustfleck als Hufeisen oder Halbmond.
const cl01=v=>v<0?0:v>1?1:v;
// Zungenlänge über den Kiefer hinaus: beim Lecken und Kauen (Maul wenig offen) weit heraus, beim Brüllen im Maul
const tongueOut=m=>m<.06?0:m<.5?1.5+7*cl01((m-.06)/.2):Math.max(.8,1.5+7*(1-cl01((m-.5)/.15)));
BAER.HEADS.sun=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,sn=SH.snout,st=SH.stop,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6.6+8*sn,tooth='#e8dcc0',tg='#c86f76',tgS='#9c4b55',wr=mix(base,lt,.7),mzS=mix(mz,shade,.45);
 disk(c,-3.6-1*eb+.4*ef,-6.4+1.2*eb,2.6*e*(1-.2*eb),mix(dark,shade,.4));// fernes Ohr
 disk(c,-1.4,3,7.6,base);disk(c,0,-.2,8.1,base);// Backen, runder Schädel
 // Stirn kaum abgesetzt, kurzer breiter Nasenrücken, stumpfe Schnauze, kräftiger Unterkiefer
 poly(c,[[-1,-7.9],[3.6,-7.2],[6,-5-st*.5],[7.4,-3.6],[tip-1,-2.9],[tip+.2,-1.6],[tip+.4,.6],[tip-.6,2.6],[tip-3,3.8],[6,5.2],[2,6.9],[-3,6.2]],base);
 // helle Schnauze bis unter die Augen
 poly(c,[[4.6,-2.6],[6.4,-3.9],[tip-1.1,-2.8],[tip+.1,-1.6],[tip+.3,.6],[tip-.7,2.4],[tip-3,3.5],[5.6,4.4],[3.2,2.2]],mz);
 poly(c,[[3.2,2.2],[5.6,4.4],[tip-3,3.5],[tip-2.4,4.6],[5.4,5.6],[2.6,4.2]],mzS);// Kinn heller Schatten
 if(m<.03){seg(c,tip-.4,1.5,6.6,2.6,.55,mix(dark,'#000000',.3));}// Maulspalte
 else{const jx0=5,jy0=2.8,an=m*.8,jl=tip-1.1-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca,tl=tongueOut(m);
  poly(c,[[jx0-1,jy0-.9],[tip-.5,1.25],[tip-.4,2.5],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.4),Y(0,1.4)]],'#3a1512');
  push(jx0,jy0,an);
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.7],[.6,2.5],[-3.4,2.6]],mzS);poly(c,[[jl-4.4,-.72],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.7]],mz);
  poly(c,[[jl-2.3,-.95],[jl-1.3,-1.05],[jl-1.7,-2.4]],tooth);rr(c,jl-.9,-1.6,.7,.7,tooth);// Eckzahn unten, Schneidezahn
  // lange Zunge: liegt auf dem Unterkiefer, ragt vorn heraus und biegt sich nach unten
  if(tl>0)poly(c,[[1,-.7],[jl+tl*.55,-1.35],[jl+tl,-.9],[jl+tl+.3,.3],[jl+tl-.6,1.4],[jl+tl*.4,.5],[1.4,.4]],tg);
  if(tl>2)seg(c,jl+.4,-.4,jl+tl-.5,.2,.5,tgS);
  pop();}
 if(lp>.03){poly(c,[[tip-4.6,2.2],[tip-.6,1.35],[tip-.5,1.3-1.3*lp],[tip-4.4,2.1-1.2*lp]],'#6a2420');rr(c,tip-4.3,2.1-.9*lp,1.4,.2+.8*lp,tooth);rr(c,tip-1.4,1.4-.8*lp,.8,.2+.7*lp,tooth);}
 if(m>=.03||lp>.03)poly(c,[[tip-2.9,1.75-.9*lp],[tip-1.8,1.5-.9*lp],[tip-2.2,3.3]],tooth);// Eckzahn oben
 poly(c,[[tip-1.5,-2.9+f.nose],[tip+.3,-2.1+f.nose],[tip+.5,0+f.nose*.5],[tip-1,-.4+f.nose*.5]],'#17100c');// breite Nase
 if(f.blink>.5)rr(c,3.4,-3,1.5,.5,shade);else{rr(c,3.5,-3.7,1.2,1.2,'#0c0806');rr(c,3.9,-3.7,.5,.5,'#5a4c3c');}// kleines Auge mit Glanz
 // Stirnfalten (nach oben gezogen, wenn er droht)
 seg(c,-.6,-5.6-.4*lp,3.4,-5.4-.3*lp,.5,wr);seg(c,.2,-4.4-.3*lp,3.6,-4.4,.5,wr);if(lp>.3)seg(c,-1.2,-6.6,2.6,-6.6,.5,wr);
 disk(c,-2.8-1.4*eb+.5*ef,-6.8+1.6*eb-.3*ef,2.8*e*(1-.2*eb),base);disk(c,-2.7-1.4*eb+.6*ef,-6.6+1.6*eb-.3*ef,1.4*e*(1-.3*eb),mix(dark,lt,.25));// nahes Ohr, winzig
 seg(c,-6.8,1.6,-7.4,4.6,.6,mix(base,lt,.5));seg(c,-5,3.6,-5.4,6.6,.6,mix(base,lt,.5));// Hautfalten am Hinterkopf statt Zotteln
};
BAER.HEADS_FRONT.sun=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0',wr=mix(base,lt,.7);
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.4,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=2.2+dn,sn=4.2+.9*SH.snout;
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(6.6+1*eb)-yw*1.4,y=-5.4+1.6*eb-.4*ef;disk(c,x,y,3*e*far,base);disk(c,x+sd*-.2,y+.3,1.5*e*far,mix(dark,lt,.25));};
 ear(yw>0?-1:1);ear(yw>0?1:-1);
 poly(c,[[-6.6,-5.8],[6.6,-5.8],[8.8,-1],[8.6,4.2],[5.4,7.6],[-5.4,7.6],[-8.6,4.2],[-8.8,-1]],base);disk(c,0,-1.2,8.3,base);// breiter runder Schädel
 // helle Schnauze, reicht bis unter die Augen
 poly(c,[[mx-3.6+ex*.2,-2.2],[mx+3.6+ex*.2,-2.2],[mx+sn,my],[mx+sn-1.2,my+sn-.4],[mx-sn+1.2,my+sn-.4],[mx-sn,my]],mz);
 if(m>=.03){const h=1+4.4*m,tl=tongueOut(m);rr(c,mx-2.6,my+1.2,5.2,h,'#3a1512');
  if(tl>0)rr(c,mx-1.5,my+1.2+h*.35,3,h*.65+tl*.7,'#c86f76');// Zunge hängt heraus
  rr(c,mx-2.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx+1.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx-3,my+1.2+h,1.3,1.7,mix(mz,shade,.45));rr(c,mx+1.7,my+1.2+h,1.3,1.7,mix(mz,shade,.45));}
 else{rr(c,mx-.4,my+.6,.9,1.6,mix(dark,'#000000',.3));rr(c,mx-2.4,my+2.1,4.8,.8,mix(dark,'#000000',.3));}
 if(lp>.03){rr(c,mx-2.8,my+1,5.6,.4+1*lp,'#6a2420');rr(c,mx-2.6,my+1.2,5.2,.3+.7*lp,tooth);}
 rr(c,mx-2,my-1.8+f.nose*.5,4,2.2,'#17100c');// breite Nase
 for(const sd of [-1,1]){const x=ex+sd*3.6-.6;if(f.blink>.5)rr(c,x-.2,-2.9,1.5,.5,shade);else{rr(c,x,-3.6,1.2,1.2,'#0c0806');rr(c,x+.4,-3.6,.5,.5,'#5a4c3c');}}// kleine Augen
 seg(c,ex-3,-5.4-.3*lp,ex+3,-5.4-.3*lp,.5,wr);seg(c,ex-2.2,-4.5,ex+2.2,-4.5,.5,wr);// Stirnfalten
};
// Brustfleck und lose Nackenhaut am Hals (Haken BAER.MARKS aus dist/baer.js; Hals vom Ansatz x0,y0 bis zum Kopf x1,y1, Breiten w0, w1)
BAER.MARKS.sun=(c,g)=>{const {col,bc,x0,y0,x1,y1,w0,w1,gy,sx,sy,Tx,Ty,Nx,Ny}=g,bib=col.bib||col.muzzle,bibS=mix(bib,col.shade,.4),fold=mix(col.base,col.light,.55),bk=g.SH.bulk,side=Math.abs(bc),r=13.6*bk;
 // Punkt auf der Brust: Winkel an der Schulterrundung (0 = vorn, positiv = nach unten), Abstand von der Mitte
 const B=(an,d)=>{const ux=Math.cos(an)*Tx-Math.sin(an)*Nx,uy=Math.cos(an)*Ty-Math.sin(an)*Ny;return [bc*(sx+ux*d),gy(sy+uy*d)];};
 const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;let px=-dy/l,py=dx/l;if(py>0){px=-px;py=-py;}// zum Nacken
 const N=(u,o)=>{const w=(w0+(w1-w0)*u)/2;return [x0+dx*u+px*(w-o),gy(y0+dy*u+py*(w-o))];};
 if(side>.5){// von der Seite: Halbmond vorn an der Brust, vom Kinn abwärts; Hautfalten im Nacken
  const k=(side-.5)/.5,D=i=>(1+5.6*Math.sin(Math.PI*i/9))*bk*(.4+.6*k),out=[],inn=[];for(let i=0;i<=9;i++){const an=.72+i*.13;out.push(B(an,r+.8));inn.push(B(an,r+.8-D(i)));}
  poly(c,[...out,...inn.slice().reverse()],bib);const sh=[];for(let i=3;i<=7;i++)sh.push(B(.72+i*.13,r+.8-D(i)+1.1));poly(c,[...inn.slice(3,8),...sh.reverse()],bibS);// Rand zum Fell
  for(const an of [-1.35,-1.62,-1.9]){const [ax,ay]=B(an,r-.4),[bx,by]=B(an+.16,r-4.2);seg(c,ax,ay,bx,by,.6,fold);}}// lose Nackenhaut: Falten am Widerrist hinter dem Kopf
 else{// von vorn: Hufeisen mitten auf der Brust, die Arme zeigen nach oben
  const k=1-side*.6,R=7.4*bk,hs=g.SH.headS,cx=(x0+x1)/2+bc*2,cy=y1+9.6*hs+R*.35,Ri=R*.55,out=[],inn=[];
  for(let i=0;i<=10;i++){const an=Math.PI*(-.1+1.2*i/10);out.push([cx+Math.cos(an)*R*k,gy(cy-R*.35+Math.sin(an)*R)]);inn.push([cx+Math.cos(an)*Ri*k,gy(cy-R*.35-1+Math.sin(an)*Ri)]);}
  poly(c,[...out,...inn.reverse()],bib);
  for(const sd of [-1,1])for(const v of [.2,.4]){const yy=y0+dy*v,xx=x0+dx*v+sd*(w0+(w1-w0)*v)*.4*k;seg(c,xx,yy,xx-sd*1.6,yy+1.4,.6,fold);}}
};
// Fell: tiefschwarz und kurz; Borneo mit orangegelbem Hufeisen, Malaienbär mit cremegelbem Fleck und graugelber Schnauze
BAER.COATS.sunborneo=[
 {id:'black',name:'Black',w:5,base:'#1f1a17',light:'#4a4038',shade:'#120f0d',dark:'#070605',muzzle:'#cda064',bib:'#e3a443',claw:'#ddd1b6'},
 {id:'rusty',name:'Rusty Black',w:2,base:'#2a1f18',light:'#4a3a2c',shade:'#1b140f',dark:'#0c0907',muzzle:'#d1a46a',bib:'#e9a23c',claw:'#ddd1b6'}];
BAER.COATS.sun=[
 {id:'black',name:'Black',w:5,base:'#221d1a',light:'#4d443b',shade:'#14110f',dark:'#080706',muzzle:'#ad9c78',bib:'#e8d299',claw:'#d9cdb2'},
 {id:'brownish',name:'Brownish Black',w:2,base:'#2d241d',light:'#4d4034',shade:'#1d1712',dark:'#0d0a08',muzzle:'#b3a07a',bib:'#e3c98c',claw:'#d9cdb2'},
 {id:'palebib',name:'Pale Bib',w:2,base:'#221d1a',light:'#4d443b',shade:'#14110f',dark:'#080706',muzzle:'#b8aa8a',bib:'#f1e5bf',claw:'#d9cdb2'}];
// ---------------------------------------------------------------- Lippenbär (Bauart B, B10): Sri-Lanka-Lippenbär und Indischer Lippenbär
// Echtes Tier: langer schmaler Kopf mit geradem Profil, lange helle (grauweiße) Schnauze bis an die Augen, nackte bewegliche Lippen,
// die er beim Fressen zu einem Rohr vorstülpt (saugt Termiten), oben fehlen die vorderen Schneidezähne (Lücke im Gebiss), breite flache Nase,
// kleine Augen, große Ohren mit langen Haarbüscheln, zotteliges langes Fell an Hinterkopf, Backen und Kehle.
const slothTube=m=>m<.03?0:m<.5?cl01((m-.03)/.12)*(1-cl01((m-.36)/.12)):0;// Lippenrohr beim Lecken, Schnüffeln, Kauen; nicht beim Brüllen
BAER.HEADS.sloth=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,sn=SH.snout,st=SH.stop,s=SH.shag||1,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6+8*sn,tooth='#e8dcc0',hair=mix(base,lt,.45),mzS=mix(mz,shade,.4),lipC=mix(mz,'#8a6f68',.45),tb=slothTube(m);
 const tuft=(x,y,an,len,w,cc)=>seg(c,x,y,x+Math.cos(an)*len,y+Math.sin(an)*len,w,cc);
 // fernes Ohr: groß, zottelig
 {const x=-4.6-1.2*eb+.4*ef,y=-7.4+1.4*eb-.3*ef,r=2.9*e*(1-.2*eb),fc=mix(dark,shade,.4);disk(c,x,y,r,fc);tuft(x,y,-2.2,r+1*s,.9,fc);tuft(x,y,-1.7,r+.7*s,.8,fc);}
 // zotteliger Hinterkopf und Backen (hängt bis unter den Kiefer)
 disk(c,-2.6,1.6,7.6+.4*s,base);
 for(let i=0;i<5;i++){const an=1.35+i*.32,x=-2.6+Math.cos(an)*7,y=1.6+Math.sin(an)*7;tuft(x,y,an+.35,1.6+1.1*s,.9,i%2?shade:base);}
 disk(c,0,-.4,7.3,base);// Schädel, schmaler als beim Braunbären
 poly(c,[[-1,-7.5],[3.4,-6.9],[5.6,-5.3-st*.5],[7.6,-4.1],[tip-1.6,-3.2],[tip,-2.4],[tip+.4,-.5],[tip-.3,1.6],[tip-3,2.8],[6,4.1],[2,6.2],[-3,5.8]],base);
 // lange helle Schnauze bis an die Augen
 poly(c,[[4.2,-3.3],[6.4,-4.5],[tip-1.6,-3.1],[tip,-2.3],[tip+.3,-.5],[tip-.3,1.5],[tip-3,2.7],[5.4,3.8],[3.4,1.2]],mz);
 poly(c,[[3.4,1.2],[5.4,3.8],[tip-3,2.7],[tip-2.6,3.6],[5.2,4.8],[2.8,3.2]],mzS);// Schatten unter der Schnauze
 if(m<.03){seg(c,tip-.6,1.35,tip-4.4,2.2,.55,mix(dark,'#000000',.3));// Maulspalte
  poly(c,[[tip-4,2.4],[tip-.4,1.7],[tip+.5,2.3],[tip-.3,3.2],[tip-4,3.5]],lipC);}// hängende Unterlippe
 else{const jx0=5.2,jy0=2.6,an=m*.78,jl=tip-1.1-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca;
  poly(c,[[jx0-1,jy0-.9],[tip-.6,1.15],[tip-.5,2.4],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.4),Y(0,1.4)]],'#3a1512');
  poly(c,[[jx0+1.5,jy0-.2],[tip-2.6,1.5],[X(jl-2.4,-.9),Y(jl-2.4,-.9)],[X(1.5,.4),Y(1.5,.4)]],'#6e2a25');
  push(jx0,jy0,an);
  if(m>.4)poly(c,[[1.4,-.5],[jl-1.6,-1.5],[jl-.2,-1.2],[jl-1.2,-.4],[1.6,.6]],'#b0605a');// Zunge
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.6,.6],[jl-2.6,1.6],[.6,2.4],[-3.4,2.5]],mzS);poly(c,[[jl-4.6,-.72],[jl,-1.05],[jl+.6,.6],[jl-.4,1.4],[jl-3,1.2]],lipC);
  poly(c,[[jl-2.4,-.95],[jl-1.4,-1.05],[jl-1.8,-2.5]],tooth);rr(c,jl-.9,-1.6,.7,.6,tooth);// Eckzahn und Schneidezahn unten
  pop();
  rr(c,tip-6,1.5,1.8,.5,tooth);}// Backenzähne oben; vorn keine Schneidezähne (Lücke)
 if(lp>.03){poly(c,[[tip-5,2],[tip-.7,1.25],[tip-.6,1.2-1.3*lp],[tip-4.8,1.9-1.2*lp]],'#6a2420');rr(c,tip-4.6,1.9-.9*lp,1.5,.2+.8*lp,tooth);
  if(lp>.3){seg(c,tip-3.4,-3,tip-3.9,-1.5,.5,mzS);seg(c,tip-5,-3,tip-5.6,-1.4,.5,mzS);}}
 if(m>=.03||lp>.03)poly(c,[[tip-3.1,1.6-.9*lp],[tip-1.9,1.35-.9*lp],[tip-2.4,3.3]],tooth);// Eckzahn oben; davor die Lücke
 if(tb>0){const ex=2.8*tb;// Lippen zum Rohr vorgestülpt, Nase rückt mit
  poly(c,[[tip-1.6,-.4],[tip+.6+ex,-.4],[tip+1.4+ex,.9],[tip+.8+ex,2.5],[tip-1.6,3]],lipC);rr(c,tip+.6+ex,.5,.9,1.1,'#3a1512');}
 const nx=tb*1.2;poly(c,[[tip-1.4+nx,-3.1+f.nose],[tip+.5+nx,-2.6+f.nose],[tip+.7+nx,-.6+f.nose*.5],[tip-.9+nx,-.9+f.nose*.5]],'#2c2320');// breite flache Nase
 const brow=mix(base,lt,.8);if(f.blink>.5)rr(c,3.6,-3.2,1.5,.5,shade);else{rr(c,3.5,-3.9,1.7,1.5,mix(base,lt,.5));rr(c,3.8,-3.7,1.1,1.1,'#0c0806');rr(c,4.2,-3.7,.4,.4,'#8a7a66');}// kleines Auge im helleren Lidrand
 seg(c,2.8,-4.7+.5*lp,5.4,-5+.5*lp,.6,brow);// Braue
 tuft(-1,-7,-2.3,1.4+.8*s,.9,base);tuft(-3,-6.2,-2.6,1.6+.9*s,.9,hair);// Scheitel zottelig
 tuft(1.4,5.8,1.75,1.3+.9*s,.8,base);tuft(-1.4,6,1.95,1.6+1*s,.9,hair);// Kehlbart
 // nahes Ohr: groß, mit langen Haarbüscheln
 {const x=-3.6-1.6*eb+.6*ef,y=-7.6+1.8*eb-.3*ef,r=3.1*e*(1-.2*eb);disk(c,x,y,r,base);disk(c,x+.4,y+.5,1.3*e*(1-.3*eb),mix(dark,shade,.5));
  tuft(x,y,-2.5,r+1.3*s,1,base);tuft(x,y,-1.9,r+1*s,.9,hair);tuft(x,y,-3,r+.8*s,.9,base);}
};
BAER.HEADS_FRONT.sloth=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,s=SH.shag||1,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0';
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.6,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=3.4+dn,hair=mix(base,lt,.45),lipC=mix(mz,'#8a6f68',.45),tb=slothTube(m);
 const tuft=(x,y,an,len,w,cc)=>seg(c,x,y,x+Math.cos(an)*len,y+Math.sin(an)*len,w,cc);
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(6.4+1.2*eb)-yw*1.4,y=-6.8+2*eb-.4*ef,r=3.1*e*far;disk(c,x,y,r,base);disk(c,x-sd*.2,y+.4,1.3*e*far,mix(dark,shade,.5));
  tuft(x,y,sd>0?-.7:-2.45,r+1.2*s,1,base);tuft(x,y,sd>0?-1.2:-1.95,r+.9*s,.9,hair);};
 ear(yw>0?-1:1);ear(yw>0?1:-1);
 // zotteliger Kopf: Haarkranz an Backen und Kinn
 disk(c,0,.4,8.4+.4*s,base);for(let i=0;i<7;i++){const an=.25+i*.44;tuft(Math.cos(an)*8,.4+Math.sin(an)*8,an,1.3+.9*s,.9,i%2?shade:base);}
 poly(c,[[-6,-5.8],[6,-5.8],[8,-1],[7.4,4],[4.6,7],[-4.6,7],[-7.4,4],[-8,-1]],base);
 // lange helle Schnauze: schmal zwischen den Augen, unten breit
 poly(c,[[ex-1.6,-3.6],[ex+1.6,-3.6],[mx+3.4,my-.6],[mx+3.1,my+3.4],[mx-3.1,my+3.4],[mx-3.4,my-.6]],mz);
 if(m>=.03&&tb<.5){const h=1+4.4*m;rr(c,mx-2.6,my+2.4,5.2,h,'#3a1512');if(m>.4)rr(c,mx-1.3,my+2.4+h*.5,2.6,h*.5,'#b0605a');
  rr(c,mx-2.6,my+2.4,1,1+1.3*m,tooth);rr(c,mx+1.6,my+2.4,1,1+1.3*m,tooth);// Eckzähne oben, dazwischen die Lücke
  rr(c,mx-3,my+2.4+h,6,1.7,lipC);}
 else if(tb>=.5)disk(c,mx,my+3,2.2+.6*tb,lipC),rr(c,mx-.6,my+2.6,1.2,1,'#3a1512');// Lippenrohr von vorn
 else{rr(c,mx-2.6,my+2.6,5.2,1.3,lipC);rr(c,mx-2.2,my+2.4,4.4,.6,mix(dark,'#000000',.3));}// Lippen, Maulspalte
 if(lp>.03){rr(c,mx-2.8,my+2.2,5.6,.4+1*lp,'#6a2420');rr(c,mx-2.7,my+2.4,1,.8+1.2*lp,tooth);rr(c,mx+1.7,my+2.4,1,.8+1.2*lp,tooth);}
 rr(c,mx-2.2,my-.8+f.nose*.5,4.4,2.4,'#2c2320');// breite flache Nase
 for(const sd of [-1,1]){const x=ex+sd*3.7-.6;if(f.blink>.5)rr(c,x-.2,-2.8,1.5,.5,shade);else{rr(c,x,-3.4,1.1,1.1,'#0c0806');rr(c,x+.4,-3.4,.4,.4,'#5a4c3c');}rr(c,x-.5,-4.6+.6*lp,2.2,.7,hair);}
 tuft(-2,-6,-1.9,1.2+.8*s,.9,base);tuft(2,-6,-1.25,1.2+.8*s,.9,base);tuft(0,-6.6,-1.6,1+.7*s,.9,hair);// Scheitel
};
// Mähne an Nacken und Schultern (macht den Höcker, der Rumpf selbst hat keinen) und Brustzeichen: V (Sri Lanka) oder Y (Indien), SH.chest
BAER.MARKS.sloth=(c,g)=>{const {col,bc,x0,y0,x1,y1,w0,w1,gy,sx,sy,Tx,Ty,Nx,Ny,seed}=g,SH=g.SH,s=SH.shag||1,bib=col.bib||col.muzzle,bibS=mix(bib,col.shade,.35),hair=mix(col.base,col.light,.45),bk=SH.bulk,side=Math.abs(bc),r=13.6*bk;
 const hr=i=>{const v=Math.sin(i*12.9898+seed*.731)*43758.5453;return v-Math.floor(v);};
 const B=(an,d)=>{const ux=Math.cos(an)*Tx-Math.sin(an)*Nx,uy=Math.cos(an)*Ty-Math.sin(an)*Ny;return [bc*(sx+ux*d),gy(sy+uy*d)];};
 const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;let px=-dy/l,py=dx/l;if(py>0){px=-px;py=-py;}
 const N=(u,o)=>{const w=(w0+(w1-w0)*u)/2;return [x0+dx*u+px*(w-o),gy(y0+dy*u+py*(w-o))];};
 const Y=SH.chest==='Y';
 if(side>.5){const k=(side-.5)/.5;
  // Mähne: lange Büschel auf Schulter und Nacken, nach hinten und oben gekämmt
  // runde Fellmasse über Widerrist und Nacken, darüber nach hinten fallende Büschel (keine Stacheln)
  const ms=[];for(let i=0;i<=8;i++){const an=-.95-i*.16;ms.push(B(an,r+(.9+.5*Math.sin(Math.PI*i/8))*s));}for(let i=8;i>=0;i--)ms.push(B(-.95-i*.16,r-3));poly(c,ms,col.base);
  for(let i=0;i<9;i++){const an=-.9-i*.15,[ax,ay]=B(an,r+.6*s),len=(1.8+1.3*hr(i))*s,ux=ax-bc*sx,uy=ay-sy,ul=Math.hypot(ux,uy)||1;
   seg(c,ax,ay,ax+ux/ul*len*.35-bc*Tx*len*.95,gy(ay+uy/ul*len*.35-Ty*len*.95+len*.25),1,i%2?hair:col.base);}
  for(let i=0;i<6;i++){const u=.05+i*.16,[ax,ay]=N(u,1.4),len=(1.6+1.2*hr(i+9))*s*(1-u*.35);seg(c,ax,ay,ax+px*len*.45-dx/l*len*.9,gy(ay+py*len*.45-dy/l*len*.9+len*.2),1,i%2?col.base:hair);}
  // Brustzeichen vorn an der Brust: ein Arm des V bzw. Y, beim Y läuft der Stiel zwischen die Vorderbeine
  const w=(1.9+.8*k)*bk,a0=.42,a1=Y?1.05:1.25,out=[],inn=[];for(let i=0;i<=6;i++){const an=a0+(a1-a0)*i/6;out.push(B(an,r+.6));inn.push(B(an,r+.6-w*(.6+.6*i/6)));}
  poly(c,[...out,...inn.reverse()],bib);
  if(Y){const o2=[],i2=[];for(let i=0;i<=4;i++){const an=1.12+.5*i/4;o2.push(B(an,r+.6));i2.push(B(an,r-.6-w*.9));}poly(c,[...o2,...i2.reverse()],bib);}
  const [ex0,ey0]=B(a0+.1,r-w),[ex1,ey1]=B(a1,r-w*1.1);seg(c,ex0,ey0,ex1,ey1,.6,bibS);}
 else{const k=1-side*.6,hs=SH.headS,cx=(x0+x1)/2+bc*2,top=y1+8.6*hs,R=6.8*bk,wd=1.5*bk;
  // Mähne von vorn: Büschel links und rechts am Hals
  for(const sd of [-1,1])for(let i=0;i<4;i++){const v=.15+i*.22,yy=y0+dy*v,xx=x0+dx*v+sd*(w0+(w1-w0)*v)*.5*k;seg(c,xx,yy,xx+sd*(1.6+1.2*hr(i+sd*5))*s,yy+1.2+.8*hr(i),1,i%2?hair:col.base);}
  // V bzw. Y: zwei Arme von den Schultern zur Mitte, beim Y ein Stiel nach unten
  const mid=top+R*.95;for(const sd of [-1,1])seg(c,cx+sd*R*k,top,cx,mid,wd,bib);
  if(Y)seg(c,cx,mid,cx,mid+R*.75,wd,bib);seg(c,cx-wd*.5,mid+.4,cx+wd*.5,mid+.4,.5,bibS);}
};
// Fell: schwarz und struppig; Sri Lanka kürzer und dünner mit grauweißer Schnauze, Indien lang und zottelig mit schmutzig weißer Schnauze
BAER.COATS.slothlanka=[
 {id:'black',name:'Black',w:5,base:'#1e1a18',light:'#463d37',shade:'#131110',dark:'#080707',muzzle:'#bdb6aa',bib:'#ebe5d8',claw:'#ebe4d4'},
 {id:'brownish',name:'Brownish Black',w:2,base:'#29211c',light:'#4f4136',shade:'#1a1512',dark:'#0c0a08',muzzle:'#c0b5a4',bib:'#e8dfcd',claw:'#ebe4d4'}];
BAER.COATS.sloth=[
 {id:'black',name:'Shaggy Black',w:5,base:'#1d1917',light:'#4a3f37',shade:'#121010',dark:'#070606',muzzle:'#cfc6b6',bib:'#e6ded0',claw:'#efe9dc'},
 {id:'rusty',name:'Rusty Tips',w:2,base:'#2a201a',light:'#5e4634',shade:'#1a1411',dark:'#0b0908',muzzle:'#cbbfaa',bib:'#e3d8c3',claw:'#efe9dc'},
 {id:'grizzled',name:'Grizzled',w:1,base:'#2b2826',light:'#5f5853',shade:'#1b1918',dark:'#0b0a0a',muzzle:'#d3ccbf',bib:'#ece6da',claw:'#efe9dc'}];
// ---------------------------------------------------------------- Brillenbär (Bauart C) und Panda (Bauart D), B11
// Echtes Tier Brillenbär: runder Kopf mit kurzer Schnauze und steiler Stirn, runde Ohren, schwarzbraunes Fell; cremefarbene „Brille“
// um die Augen, bei jedem Bären anders (ganz, offen, mit Streifen über die Backe), Zeichnung läuft über Kehle und Brust.
// Echtes Tier Panda: sehr großer breiter Kopf (Kaumuskeln für Bambus), kurze Schnauze, schwarze runde Ohren, schwarze Augenflecken,
// die nach außen unten hängen, kleine dunkle Augen; schwarze Beine und Schultergurt (Fellfarbe leg), sonst weiß (Qinling: braun auf hellbraun).
const hrK=(i,s)=>{const v=Math.sin(i*12.9898+s*.731)*43758.5453;return v-Math.floor(v);};
const glassesOf=D=>Math.floor(hrK(3,D.seed||1)*3);// 0 ganze Brille, 1 offen (nur vorn und unten), 2 mit Streifen über die Backe
function roundHead(c,D,SH,col,o,pd){const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,blk=col.leg||dark,cr=col.bib||mz,e=SH.ear,sn=SH.snout,st=SH.stop,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const R=pd?8.7:8,tip=(pd?7.4:6.8)+8*sn,tooth='#e8dcc0',mzS=mix(mz,shade,.45),earF=pd?mix(blk,'#000000',.3):mix(dark,shade,.4);
 disk(c,-3.8-1*eb+.4*ef,-7.2+1.2*eb,(pd?3.1:2.6)*e*(1-.2*eb),earF);// fernes Ohr
 disk(c,-1.4,3.2,R-.4,base);disk(c,0,-.4,R,base);// Backen (Panda: dicke Kaumuskeln), runder Schädel
 poly(c,[[-1,-R+.1],[3.6,-R+.9],[5.6+st*.3,-5.2-st*.5],[7.2,-3.2],[tip-1,-2.6],[tip+.2,-1.4],[tip+.4,.6],[tip-.6,2.6],[tip-3,3.8],[6,5.4],[2,R-1.2],[-3,R-1.8]],base);// steile Stirn, kurze Schnauze
 poly(c,[[5.4,-2.4],[7,-3.2],[tip-1.1,-2.5],[tip+.1,-1.4],[tip+.3,.6],[tip-.7,2.4],[tip-3,3.5],[6,4.4],[4.6,1.6]],mz);
 poly(c,[[4.6,1.6],[6,4.4],[tip-3,3.5],[tip-2.4,4.6],[5.8,5.6],[3.6,4]],mzS);// Kinn im Schatten
 if(m<.03)seg(c,tip-.4,1.5,6.4,2.7,.55,mix(dark,'#000000',.3));// Maulspalte
 else{const jx0=5,jy0=2.8,an=m*.8,jl=tip-1.1-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca;
  poly(c,[[jx0-1,jy0-.9],[tip-.5,1.25],[tip-.4,2.5],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.4),Y(0,1.4)]],'#3a1512');
  push(jx0,jy0,an);if(m>.4)poly(c,[[1.4,-.5],[jl-1.8,-1.4],[jl-.7,-1.2],[jl-1.4,-.4],[1.6,.6]],'#b65c53');// Zunge
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.7],[.6,2.5],[-3.4,2.6]],mzS);poly(c,[[jl-4.2,-.72],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.7]],mz);
  poly(c,[[jl-2.3,-.95],[jl-1.3,-1.05],[jl-1.7,-2.4]],tooth);rr(c,jl-.9,-1.6,.7,.7,tooth);rr(c,jl-4.4,-1.25,1.8,.6,tooth);// Eckzahn, Schneidezahn, breite Backenzähne
  pop();}
 if(lp>.03){poly(c,[[tip-4.6,2.2],[tip-.6,1.35],[tip-.5,1.3-1.3*lp],[tip-4.4,2.1-1.2*lp]],'#6a2420');rr(c,tip-4.3,2.1-.9*lp,1.4,.2+.8*lp,tooth);rr(c,tip-1.4,1.4-.8*lp,.8,.2+.7*lp,tooth);
  if(lp>.3){seg(c,tip-3.2,-2.6,tip-3.7,-1.3,.5,mzS);seg(c,tip-4.6,-2.7,tip-5.2,-1.3,.5,mzS);}}
 if(m>=.03||lp>.03)poly(c,[[tip-2.9,1.75-.9*lp],[tip-1.8,1.5-.9*lp],[tip-2.2,3.3]],tooth);// Eckzahn oben
 poly(c,[[tip-1.6,-2.8+f.nose],[tip+.3,-2+f.nose],[tip+.5,0+f.nose*.5],[tip-1,-.4+f.nose*.5]],'#141010');// Nase
 if(pd){// Augenfleck: hängt nach hinten unten, das Auge sitzt oben vorn darin
  poly(c,[[2.2,-5.5],[4.8,-5.8],[6.2,-4.4],[6,-2.6],[4.6,-1],[2.6,.8],[1.2,.2],[1,-2.6]],blk);
  if(f.blink>.5)rr(c,3.8,-3.6,1.6,.5,mix(blk,lt,.25));else{rr(c,4,-4.4,1.3,1.3,'#0a0808');rr(c,4.5,-4.4,.5,.5,'#d9d2c6');}}
 else{const v=glassesOf(D);// Brille: Ring um das Auge, Steg über den Nasenrücken, bei manchen ein Streifen über die Backe zur Kehle
  poly(c,[[1.2,-6.4],[4.8,-6.8],[6.8,-4.6],[6.6,-2],[4.8,-.3],[1.8,-.6],[.4,-3.4]],cr);
  if(v===1)poly(c,[[0,-7],[3.6,-7.2],[3.2,-4.6],[1.4,-3.6],[0,-4]],base);
  seg(c,5.8,-4.6,tip-2.4,-2.7,.9,cr);seg(c,6.4,-2.6,tip-2.6,-1,.7,mix(cr,mz,.5));
  if(v===2)seg(c,3.4,-1.6,1.8,4.6,1.3,cr);
  poly(c,[[2.6,-4.9],[4.8,-5.1],[5.5,-3.6],[4.7,-2.2],[2.8,-2.3]],base);// dunkles Fell um das Auge, die Brille bleibt als Ring
  if(f.blink>.5)rr(c,3.4,-3.6,1.6,.5,shade);else{rr(c,3.7,-4.2,1.2,1.2,'#0c0806');rr(c,4.1,-4.2,.5,.5,'#7a6a58');}
  seg(c,2.4,-5.8+.5*lp,5,-6+.5*lp,.6,mix(cr,base,.4));}// Braue
 // nahes Ohr: rund; beim Panda schwarz und dick befellt
 {const x=-3-1.4*eb+.5*ef,y=-7.4+1.6*eb-.3*ef,r=(pd?3.3:2.9)*e*(1-.2*eb);
  if(pd){disk(c,x,y,r,blk);disk(c,x+.3,y+.4,r*.45,mix(blk,'#000000',.4));}else{disk(c,x,y,r,base);disk(c,x+.2,y+.3,1.5*e*(1-.3*eb),mix(dark,shade,.5));}}
 if(!pd&&SH.shag>0){seg(c,-6.8,1.8,-7.8,5,.9,shade);seg(c,-4.8,4.6,-5.6,7.4,.9,shade);}// Nackenfell
}
function roundFront(c,D,SH,col,o,pd){const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,blk=col.leg||dark,cr=col.bib||mz,e=SH.ear,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0';
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.4,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=2.6+dn,sn=3.9+.9*SH.snout,W=pd?9.8:8.7;
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(6.6+1*eb)-yw*1.4,y=-6.4+1.6*eb-.4*ef,r=(pd?3.4:2.9)*e*far;
  if(pd){disk(c,x,y,r,blk);disk(c,x-sd*.3,y+.4,r*.45,mix(blk,'#000000',.4));}else{disk(c,x,y,r,base);disk(c,x-sd*.2,y+.3,1.5*e*far,mix(dark,shade,.5));}};
 ear(yw>0?-1:1);ear(yw>0?1:-1);
 poly(c,[[-6.8,-6],[6.8,-6],[W,-1],[W-.2,4.4],[5.6,7.8],[-5.6,7.8],[-W+.2,4.4],[-W,-1]],base);disk(c,0,-1.2,8.4,base);// breiter runder Schädel
 const v=pd?0:glassesOf(D);
 for(const sd of [-1,1]){const x=ex+sd*3.7,far=sd*yw<0?1-.35*Math.abs(yw):1;
  if(pd)poly(c,[[x-sd*1.3,-5.6],[x+sd*1.9*far,-5.3],[x+sd*2.8*far,-2.4],[x+sd*1.9*far,.6],[x+sd*.2,.2],[x-sd*1.5,-2.8]],blk);// Augenfleck hängt nach außen unten
  else{poly(c,[[x-1.9,-5.4],[x+1.9,-5.4],[x+2.4,-3],[x+1.8,-1.1],[x-1.8,-1.1],[x-2.4,-3]],cr);if(v===1)rr(c,x-sd*.2-(sd>0?0:2.4),-5.8,2.4,2.2,base);
   if(v===2)seg(c,x+sd*1.6,-1.4,x+sd*2.6,4.4,1.2,cr);rr(c,x-1.2,-4.4,2.4,2.4,mix(base,dark,.3));}}
 if(!pd)rr(c,ex-1.6,-3.6,3.2,1,cr);// Steg der Brille
 poly(c,[[mx-3.4+ex*.2,-1.8],[mx+3.4+ex*.2,-1.8],[mx+sn,my],[mx+sn-1.2,my+sn-.4],[mx-sn+1.2,my+sn-.4],[mx-sn,my]],mz);// kurze Schnauze
 if(m>=.03){const h=1+4.2*m;rr(c,mx-2.6,my+1.2,5.2,h,'#3a1512');if(m>.4)rr(c,mx-1.4,my+1.2+h*.5,2.8,h*.5,'#b65c53');
  rr(c,mx-2.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx+1.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx-3,my+1.2+h,6,1.7,mix(mz,shade,.45));}
 else{rr(c,mx-.4,my+.6,.9,1.6,mix(dark,'#000000',.3));rr(c,mx-2.4,my+2.1,4.8,.8,mix(dark,'#000000',.3));}
 if(lp>.03){rr(c,mx-2.8,my+1,5.6,.4+1*lp,'#6a2420');rr(c,mx-2.6,my+1.2,5.2,.3+.7*lp,tooth);}
 rr(c,mx-2,my-1.8+f.nose*.5,4,2.2,'#141010');// Nase
 for(const sd of [-1,1]){const x=ex+sd*3.7-.6;if(f.blink>.5)rr(c,x-.2,-3.1,1.5,.5,pd?mix(blk,lt,.25):shade);else{rr(c,x,-3.8,1.2,1.2,'#0a0808');rr(c,x+.4,-3.8,.5,.5,pd?'#d9d2c6':'#7a6a58');}}
}
BAER.HEADS.spec=(c,D,SH,col,o)=>roundHead(c,D,SH,col,o,false);BAER.HEADS_FRONT.spec=(c,D,SH,col,o)=>roundFront(c,D,SH,col,o,false);
BAER.HEADS.panda=(c,D,SH,col,o)=>roundHead(c,D,SH,col,o,true);BAER.HEADS_FRONT.panda=(c,D,SH,col,o)=>roundFront(c,D,SH,col,o,true);
// Brillenbär: helle Zeichnung über Kehle und Brust (von der Seite ein Streifen vom Kinn die Kehle hinab bis vorn an die Brust, von vorn ein Latz)
BAER.MARKS.spec=(c,g)=>{const {col,bc,x0,y0,x1,y1,w0,w1,gy,sx,sy,Tx,Ty,Nx,Ny,seed}=g,bk=g.SH.bulk,cr=col.bib||col.muzzle,crS=mix(cr,col.shade,.45),side=Math.abs(bc),r=13.6*bk,wv=.7+.6*hrK(5,seed);
 const B=(an,d)=>{const ux=Math.cos(an)*Tx-Math.sin(an)*Nx,uy=Math.cos(an)*Ty-Math.sin(an)*Ny;return [bc*(sx+ux*d),gy(sy+uy*d)];};
 const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;let px=-dy/l,py=dx/l;if(py>0){px=-px;py=-py;}// px,py zeigt zum Nacken, die Kehle liegt gegenüber
 const K=(u,o)=>{const w=(w0+(w1-w0)*u)/2;return [x0+dx*u-px*(w-o),gy(y0+dy*u-py*(w-o))];};
 if(side>.5){const k=(side-.5)/.5,out=[],inn=[];
  for(let i=0;i<=5;i++){const u=.9-i*.16,wd=(1.4+1.1*Math.sin(Math.PI*i/9))*wv*(.5+.5*k);out.push(K(u,.4));inn.push(K(u,.4+wd));}
  for(let i=0;i<=5;i++){const an=.35+i*.12,wd=(2.4-1.6*i/5)*wv*bk*(.5+.5*k);out.push(B(an,r+.4));inn.push(B(an,r+.4-wd));}
  poly(c,[...out,...inn.reverse()],cr);const e0=K(.6,.6+1.4*wv),e1=B(.6,r-1.2*wv);seg(c,e0[0],e0[1],e1[0],e1[1],.6,crS);}
 else{const k=1-side*.6,hs=g.SH.headS,cx=(x0+x1)/2+bc*2,top=y1+7.8*hs,R=5.2*bk*wv;
  poly(c,[[cx-2*k,top],[cx+2*k,top],[cx+R*k,top+R*.9],[cx+R*.6*k,top+R*1.7],[cx,top+R*2],[cx-R*.6*k,top+R*1.7],[cx-R*k,top+R*.9]],cr);rr(c,cx-.4,top+R*1.2,.8,R*.6,crS);}
};
// Panda: schwarzer Schultergurt, der von den schwarzen Vorderbeinen über die Schultern läuft (Kopf und Hals bleiben hell)
BAER.MARKS.panda=(c,g)=>{const {col,bc,gy,sx,sy,Tx,Ty,Nx,Ny}=g,bk=g.SH.bulk,blk=col.leg||col.dark,side=Math.abs(bc),r=13.6*bk-.4;
 const B=(an,d)=>{const ux=Math.cos(an)*Tx-Math.sin(an)*Nx,uy=Math.cos(an)*Ty-Math.sin(an)*Ny;return [bc*(sx+ux*d),gy(sy+uy*d)];};
 if(side>.5){const pts=[];for(let i=0;i<=5;i++)pts.push(B(-2.05+i*.15,r));// über die Schultern
  pts.push(B(-.8,r*.62),B(-.15,r*.5),B(.3,r*.7));for(let i=0;i<=8;i++)pts.push(B(.35+i*.2,r));// vorn an der Kehle vorbei, unten um die Brust
  pts.push(B(2.3,r*.55),B(2.9,r*.45),B(-2.6,r*.6));poly(c,pts,blk);}
 else{const k=1-side*.6,cx=bc*sx,cy=sy+1.5*bk,R=12.5*bk;// von vorn: Gurt über beide Schultern, unter dem Kopf die Brust
  poly(c,[[cx-R*1.1*k,cy-R*.55],[cx-R*.45*k,cy-R*.95],[cx+R*.45*k,cy-R*.95],[cx+R*1.1*k,cy-R*.55],[cx+R*1.05*k,cy+R*.5],[cx-R*1.05*k,cy+R*.5]],blk);}
};
// Fell: Brillenbär schwarz bis schwarzbraun mit cremefarbener Brille; Panda weiß mit schwarzen Beinen, Ohren, Augenflecken und Gurt;
// Qinling-Panda dunkelbraun auf hellbraun
BAER.COATS.spectacled=[
 {id:'black',name:'Black',w:5,base:'#1f1b18',light:'#473e36',shade:'#14110f',dark:'#080706',muzzle:'#c7b088',bib:'#e8d8b0',claw:'#cbbd9e'},
 {id:'brownblack',name:'Black Brown',w:3,base:'#2f241c',light:'#554336',shade:'#1e1712',dark:'#0e0a08',muzzle:'#c4aa80',bib:'#e4d0a0',claw:'#cbbd9e'},
 {id:'faint',name:'Faint Glasses',w:1,base:'#231e1a',light:'#4a4038',shade:'#161210',dark:'#090807',muzzle:'#a99572',bib:'#c2ab7e',claw:'#cbbd9e'}];
BAER.COATS.panda=[
 {id:'pied',name:'Black and White',w:5,base:'#e8e4d9',light:'#f7f5ee',shade:'#c2bbac',dark:'#2a2826',muzzle:'#dad4c7',leg:'#1d1c1b',claw:'#cfc7b6'},
 {id:'cream',name:'Cream and Black',w:2,base:'#e4d9c3',light:'#f2ead9',shade:'#bdb199',dark:'#2c2925',muzzle:'#d6cab2',leg:'#22201e',claw:'#cfc7b6'}];
BAER.COATS.pandaqinling=[
 {id:'tan',name:'Brown and Tan',w:5,base:'#c8b398',light:'#dccab3',shade:'#a28f78',dark:'#3b2b20',muzzle:'#c0ac93',leg:'#4a3527',claw:'#cfc0a6'},
 {id:'pale',name:'Pale Brown',w:2,base:'#d5c5ae',light:'#e6d8c5',shade:'#ac9c87',dark:'#433226',muzzle:'#ccbaa3',leg:'#5b4333',claw:'#cfc0a6'}];

// ---------------------------------------------------------------- Kragenbär (Bauart E, B12): Himalaya-, Japanischer und Ussuri-Kragenbär
// Echtes Tier: runder Kopf mit fast geradem Profil (kaum Stirnabsatz), mittellange helle bis graubraune Schnauze, oft weißes Kinn,
// sehr große runde Ohren, die weit auseinander oben am Kopf abstehen, kleine Augen; lange Haare an Hinterkopf, Backen und Kehle gehen in die
// Halskrause über (der Hals wirkt dick wie eine Mähne); weißes V oder Halbmond auf der Brust (Japan oft schwach oder fehlend).
BAER.HEADS.moon=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,sn=SH.snout,st=SH.stop,rf=SH.ruff||1,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6.2+8*sn,tooth='#e8dcc0',hair=lt,earIn=mix(mix(dark,shade,.5),mz,.25),chin=SH.chin?(col.bib||mz):null;
 const tuft=(x,y,an,len,w,cc)=>seg(c,x,y,x+Math.cos(an)*len,y+Math.sin(an)*len,w,cc);
 // fernes Ohr: groß und rund, steht oben am Hinterkopf ab
 disk(c,-4.9-1.4*eb+.4*ef,-9.3+1.6*eb-.3*ef,2.5*e*(1-.25*eb),mix(dark,shade,.4));
 // lange Haare an Hinterkopf, Backen und Kehle, nach hinten unten gekämmt (gehen in die Halskrause über)
 disk(c,-2.4,2.4,7.3+.5*rf,base);
 for(let i=0;i<6;i++){const an=1.05+i*.3,x=-2.4+Math.cos(an)*7,y=2.4+Math.sin(an)*7;tuft(x,y,an+.3,.9+.9*rf,.9,i%2?hair:base);}
 disk(c,0,-.2,7.6,base);// runder Schädel
 // fast gerades Profil: flacher Stirnabsatz, Nasenrücken, mittellange Schnauze, Unterkiefer
 poly(c,[[-1,-7.7],[3.4,-7.3],[5.8,-5.7-st*.4],[7.4,-3.9+st*.2],[tip-1.4,-3],[tip,-2],[tip+.3,.1],[tip-.6,2.1],[tip-3,3.3],[6,4.4],[2,6.4],[-3,6]],base);
 poly(c,[[6.9,-3.6+st*.2],[tip-1.4,-2.9],[tip,-1.9],[tip+.2,.1],[tip-.7,1.9],[tip-3,3],[6.8,3.4],[5.6,.2]],mz);// helle Schnauze
 poly(c,[[4.8,-2.6],[7,-3.4],[5.9,.4],[6.6,3.2],[4,3.2]],mix(base,mz,.45));// Übergang zur Backe
 if(m<.03){poly(c,[[1,5.2],[6,3.5],[tip-3,3.1],[6.2,4.7],[2,6.5]],shade);// Schatten unterm Kiefer
  if(chin)poly(c,[[tip-6,3.2],[tip-2.8,2.8],[tip-1.4,3.2],[tip-2.8,4.4],[tip-6.2,4.8]],chin);// weißes Kinn
  seg(c,tip-.5,1.2,7.2,2.2,.55,mix(dark,'#000000',.3));}// Maulspalte
 else{const jx0=5.4,jy0=2.6,an=m*.78,jl=tip-1.2-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca;
  poly(c,[[jx0-1,jy0-.9],[tip-.6,1.05],[tip-.5,2.3],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.4),Y(0,1.4)]],'#3a1512');
  poly(c,[[jx0+1.5,jy0-.2],[tip-2.6,1.5],[X(jl-2.4,-.9),Y(jl-2.4,-.9)],[X(1.5,.4),Y(1.5,.4)]],'#6e2a25');
  push(jx0,jy0,an);
  if(m>.4)poly(c,[[1.4,-.5],[jl-2.2,-1.5],[jl-.9,-1.25],[jl-1.6,-.5],[1.6,.6]],'#b65c53');// Zunge
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.6],[.6,2.4],[-3.4,2.5]],mix(base,mz,.5));poly(c,[[jl-4.6,-.72],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.6]],mz);
  if(chin)poly(c,[[jl-4.4,.6],[jl-.2,.3],[jl-1.4,1.6],[jl-4.4,2.2]],chin);
  poly(c,[[jl-2.3,-.95],[jl-1.3,-1.05],[jl-1.7,-2.6]],tooth);rr(c,jl-.9,-1.6,.7,.7,tooth);rr(c,jl-4.6,-1.25,1.6,.6,tooth);// Eckzahn unten, Schneidezahn, Backenzähne
  pop();}
 if(lp>.03){poly(c,[[tip-5,2],[tip-.7,1.15],[tip-.6,1.1-1.3*lp],[tip-4.8,1.9-1.2*lp]],'#6a2420');rr(c,tip-4.6,1.9-.9*lp,1.5,.2+.8*lp,tooth);rr(c,tip-1.5,1.2-.8*lp,.8,.2+.7*lp,tooth);
  if(lp>.3){seg(c,tip-3.4,-3,tip-3.9,-1.5,.5,shade);seg(c,tip-5,-3,tip-5.6,-1.4,.5,shade);}}
 if(m>=.03||lp>.03)poly(c,[[tip-3.1,1.55-.9*lp],[tip-1.9,1.3-.9*lp],[tip-2.3,3.2]],tooth);// Eckzahn oben
 poly(c,[[tip-1.7,-3.1+f.nose],[tip+.1,-2.2+f.nose],[tip+.4,-.2+f.nose*.5],[tip-1.1,-.5+f.nose*.5]],'#141010');// Nase
 if(f.blink>.5)rr(c,4,-3,1.6,.5,shade);else{rr(c,4,-3.7,1.4,1.3,'#0a0808');rr(c,4.4,-3.7,.4,.4,'#6a5c4c');}seg(c,3.4,-4.6+.5*lp,5.8,-4.9+.5*lp,.6,hair);// kleines Auge, Braue
 // nahes Ohr: groß, rund, steht ab; heller Haarsaum am Rand, damit es sich vom schwarzen Fell abhebt
 {const x=-3.6-1.8*eb+.6*ef,y=-9.4+2*eb-.3*ef,r=2.7*e*(1-.2*eb);disk(c,x,y,r,base);disk(c,x+.3,y+.4,r*.55,earIn);
  for(let i=0;i<4;i++){const an=-2.6+i*.42;tuft(x+Math.cos(an)*r*.8,y+Math.sin(an)*r*.8,an,.9+.3*rf,.7,hair);}}
};
BAER.HEADS_FRONT.moon=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,rf=SH.ruff||1,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0';
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.4,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=2.6+dn,sn=3.4+.9*SH.snout,hair=lt,chin=SH.chin?(col.bib||mz):null;
 const tuft=(x,y,an,len,w,cc)=>seg(c,x,y,x+Math.cos(an)*len,y+Math.sin(an)*len,w,cc);
 // große runde Ohren weit außen oben (wie Henkel), das ferne kleiner
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(7.4+1.4*eb)-yw*1.4,y=-7.8+2*eb-.4*ef,r=2.8*e*far;disk(c,x,y,r,base);disk(c,x-sd*.2,y+.4,r*.55,mix(mix(dark,shade,.5),mz,.25));
  for(let i=0;i<3;i++){const an=(sd>0?-1.2:-1.95)+sd*(i-1)*.5;tuft(x+Math.cos(an)*r*.8,y+Math.sin(an)*r*.8,an,.9+.3*rf,.7,hair);}};
 ear(yw>0?-1:1);ear(yw>0?1:-1);
 // Krause um Backen und Kinn: lange Haare nach außen und unten
 disk(c,0,1.2,8.6+.6*rf,base);for(let i=0;i<9;i++){const an=-.15+i*(Math.PI+.3)/8;tuft(Math.cos(an)*(8.2+.4*rf),1.2+Math.sin(an)*(8.2+.4*rf),an+(Math.cos(an)>0?.35:-.35),1.2+1.3*rf,.9,i%2?hair:base);}
 poly(c,[[-6.4,-5.8],[6.4,-5.8],[8.4,-1],[8,4],[5,7.2],[-5,7.2],[-8,4],[-8.4,-1]],base);disk(c,0,-1.4,8,base);// runder Schädel
 poly(c,[[ex-1.8,-4.6],[ex+1.8,-4.6],[mx+2.5,my-2.6],[mx-2.5,my-2.6]],mix(base,mz,.45));// Nasenrücken
 disk(c,mx,my,sn,mz);poly(c,[[mx-sn+.6,my],[mx+sn-.6,my],[mx+sn-1.6,my+sn-.2],[mx-sn+1.6,my+sn-.2]],mz);// Schnauze
 if(m>=.03){const h=1+4.4*m;rr(c,mx-2.6,my+1.2,5.2,h,'#3a1512');if(m>.4)rr(c,mx-1.3,my+1.2+h*.5,2.6,h*.5,'#b65c53');
  rr(c,mx-2.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx+1.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx-2.2,my+.4+h,.9,.9,tooth);rr(c,mx+1.3,my+.4+h,.9,.9,tooth);
  rr(c,mx-3,my+1.2+h,6,1.7,chin||mix(base,mz,.55));}
 else{rr(c,mx-.4,my+.4,.9,1.8,mix(dark,'#000000',.3));rr(c,mx-2.2,my+2,4.4,.8,mix(dark,'#000000',.3));if(chin)rr(c,mx-2.6,my+2.9,5.2,1.6,chin);}// Maulspalte, weißes Kinn
 if(lp>.03){rr(c,mx-2.8,my+1,5.6,.4+1*lp,'#6a2420');rr(c,mx-2.6,my+1.2,5.2,.3+.7*lp,tooth);rr(c,mx-2.7,my+1.2,1,.8+1.2*lp,tooth);rr(c,mx+1.7,my+1.2,1,.8+1.2*lp,tooth);
  if(lp>.3){rr(c,mx-2,my-3.2,.6,1.4,shade);rr(c,mx+1.4,my-3.2,.6,1.4,shade);}}
 rr(c,mx-1.7,my-2+f.nose*.5,3.4,2.2,'#141010');rr(c,mx-.9,my+.1+f.nose*.5,1.8,.7,'#141010');// Nase
 for(const sd of [-1,1]){const x=ex+sd*3.8-.6;if(f.blink>.5)rr(c,x-.2,-2.6,1.6,.5,shade);else{rr(c,x,-3.3,1.2,1.2,'#0a0808');rr(c,x+.4,-3.3,.4,.4,'#6a5c4c');}rr(c,x-.5,-4.4+.6*lp,2.2,.6,hair);}
};
// Halskrause und weißes V: von der Seite eine Fellmasse um den Hals (an der Kehle am längsten, hängt), Haare auf der Halsseite nach hinten
// gekämmt, vorn an der Brust ein Arm des V als Halbmond; von vorn die Krause links und rechts weit abstehend, darunter das ganze V.
// Stärke des V je Bär: SH.vW mal eigener Streuung; ist vW klein (Japan), fehlt es bei rund einem Drittel ganz.
const moonV=(SH,seed)=>{const v=SH.vW??1,h=hrK(11,seed);return v<.8?(h<.3?0:v*(.6+.6*hrK(12,seed))):v*(.85+.3*hrK(12,seed));};
BAER.MARKS.moon=(c,g)=>{const {col,bc,x0,y0,x1,y1,w0,w1,gy,sx,sy,Tx,Ty,Nx,Ny,seed}=g,SH=g.SH,rf=SH.ruff||1,cr=col.bib||col.muzzle,crS=mix(cr,col.shade,.35),hair=col.light,bk=SH.bulk,side=Math.abs(bc),r=13.6*bk,vk=moonV(SH,seed);
 const hr=i=>hrK(i,seed);
 const B=(an,d)=>{const ux=Math.cos(an)*Tx-Math.sin(an)*Nx,uy=Math.cos(an)*Ty-Math.sin(an)*Ny;return [bc*(sx+ux*d),gy(sy+uy*d)];};
 const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;let px=-dy/l,py=dx/l;if(py>0){px=-px;py=-py;}// px,py zeigt zum Nacken, die Kehle liegt gegenüber
 const N=(u,o,sd)=>{const w=(w0+(w1-w0)*u)/2;return [x0+dx*u+sd*px*(w-o),gy(y0+dy*u+sd*py*(w-o))];};// sd 1 Nacken, -1 Kehle; o<0 nach außen
 if(side>.5){const k=(side-.5)/.5,nape=[],thr=[];
  for(let i=0;i<=6;i++){const u=.12+i*.14,sw=Math.sin(Math.PI*(i+.5)/7);nape.push(N(u,-(.5+.7*rf)*sw,1));thr.push(N(u,-(1.4+2.6*rf)*(.35+.65*sw),-1));}
  poly(c,[...nape,...thr.reverse()],col.base);
  // ausgefranste Haarspitzen: an der Kehle lang und nach unten hinten hängend, am Nacken kurz nach hinten
  for(let i=0;i<7;i++){const u=.18+i*.11,[ax,ay]=N(u,-(1+2.2*rf)*(.4+.6*Math.sin(Math.PI*(i+.5)/7)),-1),len=(1.5+1.3*hr(i))*rf;seg(c,ax,ay,ax-px*len*.75-dx/l*len*.6,gy(ay-py*len*.75-dy/l*len*.6),1,i%2?hair:col.base);}
  for(let i=0;i<5;i++){const u=.2+i*.15,[ax,ay]=N(u,-(.3+.5*rf),1),len=(1+.8*hr(i+7))*rf;seg(c,ax,ay,ax+px*len*.35-dx/l*len*.9,gy(ay+py*len*.35-dy/l*len*.9),.9,i%2?col.base:hair);}
  // Haare auf der Halsseite (die Krause von der Seite gesehen), nach hinten unten gekämmt
  for(let i=0;i<4;i++){const u=.3+i*.16,cx=x0+dx*u+px*(1.5-2.5*hr(i+20)),cy=y0+dy*u+py*(1.5-2.5*hr(i+20)),len=(1.4+.9*hr(i+13))*rf;seg(c,cx,gy(cy),cx-dx/l*len-px*len*.4,gy(cy-dy/l*len-py*len*.4),.9,hair);}
  // weißes V vorn an der Brust: ein Arm als Halbmond, in der Mitte am breitesten
  if(vk>0){const w=(3+1.2*k)*bk*vk,a0=.22,a1=1.3,out=[],inn=[];for(let i=0;i<=7;i++){const t=i/7,an=a0+(a1-a0)*t,wd=w*(.35+.65*Math.sin(Math.PI*(.15+.75*t)));out.push(B(an,r+.6));inn.push(B(an,r+.6-wd));}
   poly(c,[...out,...inn.reverse()],cr);const [ex0,ey0]=B(a0+.15,r+.2-w*.6),[ex1,ey1]=B(a1-.15,r+.2-w*.6);seg(c,ex0,ey0,ex1,ey1,.5,crS);}}
 else{const k=1-side*.6,hs=SH.headS,cx=(x0+x1)/2+bc*2,top=y1+8.4*hs,R=7.2*bk;
  // Krause von vorn: links und rechts am Hals weit abstehend, Spitzen nach außen unten
  for(const sd of [-1,1]){const pts=[];for(let i=0;i<=5;i++){const v=i/5,yy=lerpK(y1+2*hs,y0+3,v),xx=lerpK(x1,x0,v)+sd*((lerpK(w1,w0,v))*.5+(.6+1.4*rf)*Math.sin(Math.PI*(.2+.8*v)))*k;pts.push([xx,yy]);}
   pts.push([cx,y0+3],[cx,y1+2*hs]);poly(c,pts,col.base);
   for(let i=0;i<5;i++){const v=.12+i*.2,yy=lerpK(y1+2*hs,y0+3,v),xx=lerpK(x1,x0,v)+sd*((lerpK(w1,w0,v))*.5+(.4+1.2*rf)*Math.sin(Math.PI*(.2+.8*v)))*k;seg(c,xx,yy,xx+sd*(1.2+1.2*hr(i+sd*5+30))*rf*k,yy+1.3+.9*hr(i+40),1,i%2?hair:col.base);}}
  // V bzw. Halbmond: zwei Arme von den Schultern zur Mitte, in der Mitte am breitesten
  if(vk>0){const mid=top+R*.9,wd=2.7*bk*vk;for(const sd of [-1,1]){let lx=cx+sd*R*k,ly=top;for(let j=1;j<=4;j++){const t=j/4,nx=cx+sd*R*k*(1-t),ny=top+(mid-top)*t-1.2*Math.sin(Math.PI*t)*vk;seg(c,lx,ly,nx,ny,wd*(.55+.45*t),cr);lx=nx;ly=ny;}}
   seg(c,cx-wd*.5,mid+.5,cx+wd*.5,mid+.5,.5,crS);}}
};
const lerpK=(a,b,t)=>a+(b-a)*t;
// Fell: Himalaya schwarz mit dichter Krause, breitem weißem V und weißem Kinn (selten braun); Japan schwarz, dunkle Schnauze, V schwach;
// Ussuri schwarz und lang, mächtige Krause, breites V
BAER.COATS.moon=[
 {id:'black',name:'Black',w:6,base:'#1c1a18',light:'#433c36',shade:'#12100f',dark:'#070606',muzzle:'#9a8266',bib:'#ece6d8',claw:'#5e554c'},
 {id:'brownphase',name:'Brown Phase',w:1,base:'#3a2a1f',light:'#5e4634',shade:'#261b14',dark:'#100b08',muzzle:'#a88c6c',bib:'#e6dcc8',claw:'#5e554c'}];
BAER.COATS.moonjapan=[
 {id:'black',name:'Black',w:5,base:'#191716',light:'#3b3532',shade:'#100f0e',dark:'#060505',muzzle:'#5c4c3e',bib:'#d8d0c0',claw:'#4e4640'},
 {id:'sooty',name:'Sooty Brown',w:2,base:'#242019',light:'#463e33',shade:'#17140f',dark:'#080706',muzzle:'#6a5644',bib:'#d2c8b4',claw:'#4e4640'}];
BAER.COATS.moonussuri=[
 {id:'black',name:'Long Black',w:5,base:'#1d1a18',light:'#47403a',shade:'#121010',dark:'#070606',muzzle:'#a08a6c',bib:'#efe9dc',claw:'#5e554c'},
 {id:'rusty',name:'Rusty Tips',w:1,base:'#2a211c',light:'#584536',shade:'#1a1411',dark:'#0b0908',muzzle:'#a8906e',bib:'#ebe2d0',claw:'#5e554c'}];
// B16: Formosa-Kragenbär schwarz mit breitem, gelblich weißem V und weißem Kinn; Indochina-Kragenbär glänzend schwarz, kurz, cremefarbener
// Halbmond, hellbraune Schnauze; Tibet-Kragenbär lang und wollig, braune Spitzen in der Unterwolle, seltener ganz braun
BAER.COATS.moonformosa=[
 {id:'black',name:'Black',w:5,base:'#1b1917',light:'#403a35',shade:'#11100e',dark:'#060505',muzzle:'#9c8468',bib:'#efe6cc',claw:'#5a5148'},
 {id:'yellowv',name:'Black, Yellow V',w:2,base:'#1d1a17',light:'#433b34',shade:'#12100e',dark:'#070605',muzzle:'#a08664',bib:'#e8d6a4',claw:'#5a5148'}];
BAER.COATS.moonindochina=[
 {id:'glossy',name:'Glossy Black',w:5,base:'#181615',light:'#4c4540',shade:'#0f0e0d',dark:'#050404',muzzle:'#a8865e',bib:'#e6d6b0',claw:'#4e4640'},
 {id:'brownmuzzle',name:'Black, Tan Face',w:2,base:'#1a1716',light:'#48403a',shade:'#100e0d',dark:'#060505',muzzle:'#b8946a',bib:'#e2cfa4',claw:'#4e4640'}];
BAER.COATS.moontibet=[
 {id:'woolly',name:'Woolly Black',w:5,base:'#221d19',light:'#56493c',shade:'#16120f',dark:'#080706',muzzle:'#9a846a',bib:'#ebe3d2',claw:'#5e554c'},
 {id:'brown',name:'Woolly Brown',w:2,base:'#3a2b20',light:'#685038',shade:'#261c15',dark:'#110c08',muzzle:'#a68c6c',bib:'#e6dcc6',claw:'#5e554c'}];
// ---------------------------------------------------------------- Schwarzbär (Bauart F, B13): Östlicher Schwarzbär, Zimtbär, Kermodebär
// Echtes Tier: gerades „römisches“ Profil ohne Stirnabsatz (die Stirn läuft in einer Linie in den Nasenrücken), längere, schmal zulaufende
// helle (hellbraune) Schnauze, hohe, aufrechte, etwas spitz-ovale Ohren oben auf dem Kopf (größer als beim Braunbären), kleine Augen,
// glattes kurzes Fell ohne Nackenzotteln. Manche Bären tragen einen kleinen weißen Brustfleck (Fellfarbe bib, BAER.MARKS.blk).
// Kermodebär: cremeweiß, aber Nase, Lippen und Augen dunkel (kein Albino); Zimtbär: rotbraun mit heller Schnauze.
BAER.HEADS.blk=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,sn=SH.snout,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6.6+8*sn,tooth='#e8dcc0',nose=col.nose||'#141010',earIn=mix(mix(dark,shade,.5),base,.3),mzS=mix(mz,shade,.4);
 // hohes, aufrechtes Ohr (oval, nach oben etwas spitz), sitzt oben auf dem Kopf
 const earS=(x,y,r,cc,ci)=>{poly(c,[[x-r*.85,y+r*.55],[x-r*.95,y-r*.2],[x-r*.55,y-r*1.05],[x,y-r*1.35],[x+r*.55,y-r*1.05],[x+r*.9,y-r*.2],[x+r*.8,y+r*.55]],cc);if(ci)poly(c,[[x-r*.45,y+r*.35],[x-r*.5,y-r*.25],[x,y-r*.85],[x+r*.45,y-r*.25],[x+r*.4,y+r*.35]],ci);};
 earS(-4.2-1.4*eb+.5*ef,-7.6+1.8*eb-.4*ef,2.5*e*(1-.25*eb),mix(dark,shade,.4),null);// fernes Ohr
 disk(c,-1.4,3,6.9,base);// Backen, Wamme (glatt, keine Zotteln)
 disk(c,0,-.2,7.5,base);// Schädel, etwas schmaler als beim Braunbären
 // gerades Profil: Stirn und Nasenrücken in einer Linie bis zur Nase, Schnauze läuft schmal zu, Unterkiefer
 poly(c,[[-1,-7.6],[3.2,-7],[tip-1.6,-3.1],[tip-.2,-2.1],[tip+.3,.1],[tip-.6,2],[tip-3.2,3],[6,4.2],[2,6.2],[-3,5.8]],base);
 // helle Schnauze: reicht als Keil weit den Nasenrücken hinauf bis vor die Augen
 poly(c,[[5.8,-4.6],[tip-1.6,-3],[tip-.1,-2],[tip+.2,.1],[tip-.7,1.8],[tip-3.2,2.8],[6.6,3.3],[5.4,.6],[5,-2.6]],mz);
 poly(c,[[3.8,-3.4],[5.8,-4.6],[5,-2.6],[5.4,.6],[6.6,3.3],[4,3.2]],mix(base,mz,.45));
 if(m<.03){poly(c,[[1,5],[6,3.3],[tip-3.2,2.9],[6.2,4.6],[2,6.3]],shade);// Schatten unterm Kiefer
  seg(c,tip-.5,1.15,7.2,2.2,.55,mix(nose,'#000000',.2));}// Maulspalte (dunkle Lippen, auch beim Kermodebären)
 else{const jx0=5.4,jy0=2.5,an=m*.78,jl=tip-1.2-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca;
  poly(c,[[jx0-1,jy0-.9],[tip-.6,1],[tip-.5,2.2],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.4),Y(0,1.4)]],'#3a1512');
  poly(c,[[jx0+1.5,jy0-.2],[tip-2.6,1.4],[X(jl-2.4,-.9),Y(jl-2.4,-.9)],[X(1.5,.4),Y(1.5,.4)]],'#6e2a25');
  push(jx0,jy0,an);
  if(m>.4)poly(c,[[1.4,-.5],[jl-2.2,-1.5],[jl-.9,-1.25],[jl-1.6,-.5],[1.6,.6]],'#b65c53');// Zunge
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.5],[.6,2.3],[-3.4,2.4]],mzS);poly(c,[[jl-4.6,-.72],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.5]],mz);
  seg(c,jl-4.4,-.9,jl+.1,-1.1,.45,mix(nose,mz,.3));// dunkle Lippe am Unterkiefer
  poly(c,[[jl-2.3,-.95],[jl-1.3,-1.05],[jl-1.7,-2.5]],tooth);rr(c,jl-.9,-1.6,.7,.7,tooth);rr(c,jl-4.6,-1.25,1.6,.6,tooth);// Eckzahn unten, Schneidezahn, Backenzähne
  pop();}
 if(lp>.03){poly(c,[[tip-5,1.9],[tip-.7,1.1],[tip-.6,1.05-1.3*lp],[tip-4.8,1.8-1.2*lp]],'#6a2420');rr(c,tip-4.6,1.8-.9*lp,1.5,.2+.8*lp,tooth);rr(c,tip-1.5,1.15-.8*lp,.8,.2+.7*lp,tooth);
  if(lp>.3){seg(c,tip-3.4,-2.9,tip-3.9,-1.5,.5,mzS);seg(c,tip-5,-3.2,tip-5.6,-1.6,.5,mzS);}}
 if(m>=.03||lp>.03)poly(c,[[tip-3.1,1.5-.9*lp],[tip-1.9,1.25-.9*lp],[tip-2.3,3.1]],tooth);// Eckzahn oben
 poly(c,[[tip-1.6,-3.1+f.nose],[tip+.1,-2.2+f.nose],[tip+.4,-.2+f.nose*.5],[tip-1,-.5+f.nose*.5]],nose);// Nase
 if(f.blink>.5)rr(c,3.4,-3.6,1.6,.5,shade);else{rr(c,3.5,-4.3,1.3,1.3,'#0a0808');rr(c,3.9,-4.3,.4,.4,'#6a5c4c');}rr(c,3.1,-5.3+.5*lp,2.4,.6,shade);// kleines Auge, Braue
 earS(-3-1.8*eb+.6*ef,-8+2*eb-.4*ef,2.8*e*(1-.2*eb),base,earIn);// nahes Ohr
};
BAER.HEADS_FRONT.blk=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,e=SH.ear,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0',nose=col.nose||'#141010';
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.6,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=2.8+dn,sn=3.1+.9*SH.snout,earIn=mix(mix(dark,shade,.5),base,.3);
 // hohe aufrechte Ohren oben auf dem Kopf, das ferne kleiner
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(5.6+1.4*eb)-yw*1.4,y=-7.6+2*eb-.5*ef,r=2.7*e*far;
  poly(c,[[x-r*.85,y+r*.6],[x-r*.95,y-r*.2],[x-r*.5,y-r*1.05],[x,y-r*1.35],[x+r*.5,y-r*1.05],[x+r*.95,y-r*.2],[x+r*.85,y+r*.6]],base);
  poly(c,[[x-r*.45,y+r*.35],[x-r*.5,y-r*.25],[x,y-r*.85],[x+r*.5,y-r*.25],[x+r*.45,y+r*.35]],earIn);};
 ear(yw>0?-1:1);ear(yw>0?1:-1);
 poly(c,[[-6,-5.8],[6,-5.8],[7.8,-1],[7.4,4],[4.6,7.2],[-4.6,7.2],[-7.4,4],[-7.8,-1]],base);disk(c,0,-1.4,7.6,base);// schmalerer Schädel
 poly(c,[[-7,4.2],[-4.4,7.2],[4.4,7.2],[7,4.2],[4.6,6],[-4.6,6]],shade);// Schatten unter den Backen
 // helle Schnauze als langer Keil, der zwischen den Augen bis zur Stirn hinaufreicht
 poly(c,[[ex-1.4,-4.6],[ex+1.4,-4.6],[mx+2.6,my-2.4],[mx-2.6,my-2.4]],mix(base,mz,.55));
 disk(c,mx,my,sn,mz);poly(c,[[mx-sn+.6,my],[mx+sn-.6,my],[mx+sn-1.4,my+sn+.2],[mx-sn+1.4,my+sn+.2]],mz);
 if(m>=.03){const h=1+4.4*m;rr(c,mx-2.4,my+1.2,4.8,h,'#3a1512');if(m>.4)rr(c,mx-1.2,my+1.2+h*.5,2.4,h*.5,'#b65c53');
  rr(c,mx-2.4,my+1.2,1,1+1.3*m,tooth);rr(c,mx+1.4,my+1.2,1,1+1.3*m,tooth);rr(c,mx-2,my+.4+h,.9,.9,tooth);rr(c,mx+1.1,my+.4+h,.9,.9,tooth);
  rr(c,mx-2.8,my+1.2+h,5.6,1.7,mix(mz,shade,.4));}
 else{rr(c,mx-.4,my+.4,.9,1.8,mix(nose,'#000000',.2));rr(c,mx-2,my+2,4,.8,mix(nose,'#000000',.2));}
 if(lp>.03){rr(c,mx-2.6,my+1,5.2,.4+1*lp,'#6a2420');rr(c,mx-2.4,my+1.2,4.8,.3+.7*lp,tooth);rr(c,mx-2.5,my+1.2,1,.8+1.2*lp,tooth);rr(c,mx+1.5,my+1.2,1,.8+1.2*lp,tooth);
  if(lp>.3){rr(c,mx-1.8,my-3.2,.6,1.4,shade);rr(c,mx+1.2,my-3.2,.6,1.4,shade);}}
 rr(c,mx-1.6,my-2+f.nose*.5,3.2,2.2,nose);rr(c,mx-.8,my+.1+f.nose*.5,1.6,.7,nose);// Nase
 for(const sd of [-1,1]){const x=ex+sd*3.4-.6;if(f.blink>.5)rr(c,x-.2,-3,1.5,.5,shade);else{rr(c,x,-3.7,1.2,1.2,'#0a0808');rr(c,x+.4,-3.7,.4,.4,'#6a5c4c');}rr(c,x-.5,-4.8+.6*lp,2.2,.6,shade);}
};
// Weißer Brustfleck (nur wenn das Fell bib setzt): von der Seite ein kleiner Fleck vorn an der Brust, von vorn ein kleines V bzw. ein Fleck mitten auf der Brust
BAER.MARKS.blk=(c,g)=>{const {col,bc,x0,y0,x1,y1,gy,sx,sy,Tx,Ty,Nx,Ny,seed}=g;if(!col.bib)return;const bk=g.SH.bulk,cr=col.bib,crS=mix(cr,col.shade,.35),side=Math.abs(bc),r=13.6*bk,sz=.7+.6*hrK(21,seed);
 const B=(an,d)=>{const ux=Math.cos(an)*Tx-Math.sin(an)*Nx,uy=Math.cos(an)*Ty-Math.sin(an)*Ny;return [bc*(sx+ux*d),gy(sy+uy*d)];};
 if(side>.5){const w=3*bk*sz,a0=.85,a1=.85+.6*sz,out=[],inn=[];for(let i=0;i<=5;i++){const t=i/5,an=a0+(a1-a0)*t,wd=w*(.3+.7*Math.sin(Math.PI*t));out.push(B(an,r+.5));inn.push(B(an,r+.5-wd));}
  poly(c,[...out,...inn.reverse()],cr);}
 else{const hs=g.SH.headS,cx=(x0+x1)/2+bc*2,top=y1+10.6*hs,h=5.4*bk*sz,w=2.8*bk*sz;
  poly(c,[[cx-w,top],[cx-w*.35,top+h*.2],[cx,top+h],[cx+w*.35,top+h*.2],[cx+w,top],[cx+w*.2,top+h*.75],[cx,top+h*1.15],[cx-w*.2,top+h*.75]],cr);rr(c,cx-.3,top+h*.6,.6,.6,crS);}
};
// Fell: Östlicher Schwarzbär tiefschwarz glänzend, hellbraune Schnauze, manche mit weißem Brustfleck; Zimtbär rotbraun wie Zimt mit heller
// Schnauze (dunkler bis blonder Ton); Kermodebär cremeweiß bis hell goldgelb, Nase, Lippen und Augen dunkel, Krallen hell (kein Albino)
BAER.COATS.black=[
 {id:'black',name:'Black',w:6,base:'#1b1917',light:'#3f3934',shade:'#11100e',dark:'#060505',muzzle:'#a3825e',claw:'#3e3732'},
 {id:'blaze',name:'Black, White Blaze',w:2,base:'#1b1917',light:'#3f3934',shade:'#11100e',dark:'#060505',muzzle:'#a3825e',bib:'#e8e2d4',claw:'#3e3732'},
 {id:'brownnose',name:'Black, Brown Face',w:1,base:'#1e1a17',light:'#433a32',shade:'#13110f',dark:'#070605',muzzle:'#8a6a4a',claw:'#3e3732'}];
BAER.COATS.cinnamon=[
 {id:'cinnamon',name:'Cinnamon',w:5,base:'#8a512b',light:'#ab6f42',shade:'#663a1d',dark:'#3b210f',muzzle:'#c09a6e',nose:'#2a1a12',claw:'#4a3628'},
 {id:'darkcinnamon',name:'Dark Cinnamon',w:2,base:'#6c3e22',light:'#8c5734',shade:'#4f2c17',dark:'#2c180b',muzzle:'#b08c64',nose:'#24160f',claw:'#45332a'},
 {id:'blond',name:'Blond Cinnamon',w:1,base:'#a26c3d',light:'#c48f5c',shade:'#7a4f2b',dark:'#452c16',muzzle:'#d2b086',nose:'#2a1a12',claw:'#5a4434'}];
BAER.COATS.kermode=[
 {id:'cream',name:'Spirit White',w:4,base:'#e4dcc6',light:'#f4eee0',shade:'#c8bea4',dark:'#968c74',muzzle:'#cdb892',nose:'#3a2c24',claw:'#d8ceb8'},
 {id:'gold',name:'Pale Gold',w:2,base:'#dccaa0',light:'#efe2c2',shade:'#bfac82',dark:'#8c7a56',muzzle:'#c4a97e',nose:'#3a2c24',claw:'#d4c6a8'}];
// B17: Belutschistan-Kragenbär rostbraun bis schwarz, kurzes dünnes Fell, helle Schnauze, schmales V (Kopf und Krause: BAER.HEADS.moon, BAER.MARKS.moon)
BAER.COATS.moonbaloch=[
 {id:'rust',name:'Rust Brown',w:4,base:'#5a3420',light:'#7c4c30',shade:'#3e2315',dark:'#1c100a',muzzle:'#b3916c',bib:'#e4d6bc',claw:'#5a4c40'},
 {id:'darkrust',name:'Dark Rust',w:2,base:'#3c2519',light:'#5c3c29',shade:'#281810',dark:'#110a06',muzzle:'#a8876a',bib:'#e0d4bc',claw:'#5a4c40'},
 {id:'black',name:'Thin Black',w:2,base:'#221d19',light:'#4a3f36',shade:'#16120f',dark:'#090706',muzzle:'#a48a6c',bib:'#e6dfd0',claw:'#5a4c40'}];
// B17: Florida-Schwarzbär schwarz glänzend, kurz, braune Schnauze, oft weißer Brustfleck; Louisiana-Schwarzbär schwarz, lange Schnauze, Fleck selten
// (Kopf und Fleck: BAER.HEADS.blk, BAER.MARKS.blk; der Fleck erscheint nur bei Fellen mit bib)
BAER.COATS.blackflorida=[
 {id:'black',name:'Glossy Black',w:4,base:'#1a1816',light:'#423b35',shade:'#100f0d',dark:'#060505',muzzle:'#9a7652',claw:'#3e3732'},
 {id:'blaze',name:'Black, White Blaze',w:3,base:'#1a1816',light:'#423b35',shade:'#100f0d',dark:'#060505',muzzle:'#9a7652',bib:'#ebe5d6',claw:'#3e3732'}];
BAER.COATS.blacklouisiana=[
 {id:'black',name:'Black',w:6,base:'#1c1917',light:'#3e3833',shade:'#12100f',dark:'#070605',muzzle:'#8e6f50',claw:'#3e3732'},
 {id:'blaze',name:'Black, White Blaze',w:1,base:'#1c1917',light:'#3e3833',shade:'#12100f',dark:'#070605',muzzle:'#8e6f50',bib:'#e6e0d2',claw:'#3e3732'},
 {id:'brownnose',name:'Black, Brown Face',w:1,base:'#1f1a16',light:'#443a31',shade:'#14110e',dark:'#070605',muzzle:'#7c5c3e',claw:'#3e3732'}];
// B18: Gletscherbär silbrig blaugrau (schwarze Haare mit weißen Spitzen), Beine und Gesicht dunkler (leg, dunkle Nase), graue Schnauze;
// Neufundland- und Haida-Gwaii-Schwarzbär schwarz, braune Schnauze, Brustfleck selten (Kopf und Fleck: BAER.HEADS.blk, BAER.MARKS.blk)
BAER.COATS.glacier=[
 {id:'bluegrey',name:'Blue-grey',w:4,base:'#69727a',light:'#8d969c',shade:'#4c545b',dark:'#2b3136',muzzle:'#a9a79c',nose:'#1a1716',leg:'#4a5258',claw:'#3a3836'},
 {id:'silver',name:'Silver Blue',w:2,base:'#7e878d',light:'#a3abb0',shade:'#5e666c',dark:'#363c41',muzzle:'#b6b3a8',nose:'#1a1716',leg:'#565e64',claw:'#3a3836'},
 {id:'slate',name:'Dark Slate',w:1,base:'#4f565c',light:'#727a80',shade:'#3a4045',dark:'#1e2226',muzzle:'#9a9488',nose:'#141211',leg:'#353b40',claw:'#3a3836'}];
BAER.COATS.blacknewfoundland=[
 {id:'black',name:'Winter Black',w:6,base:'#1b1816',light:'#443c35',shade:'#110f0e',dark:'#060505',muzzle:'#957454',claw:'#3e3732'},
 {id:'blaze',name:'Black, White Blaze',w:1,base:'#1b1816',light:'#443c35',shade:'#110f0e',dark:'#060505',muzzle:'#957454',bib:'#e6e0d2',claw:'#3e3732'},
 {id:'rusty',name:'Rusty Tips',w:1,base:'#221b17',light:'#56453a',shade:'#161210',dark:'#080606',muzzle:'#987656',claw:'#3e3732'}];
BAER.COATS.blackhaida=[
 {id:'black',name:'Island Black',w:6,base:'#181614',light:'#3c3631',shade:'#0f0e0c',dark:'#050404',muzzle:'#7f6248',claw:'#3a332e'},
 {id:'blaze',name:'Black, White Blaze',w:1,base:'#181614',light:'#3c3631',shade:'#0f0e0c',dark:'#050404',muzzle:'#7f6248',bib:'#e4ddcf',claw:'#3a332e'}];
// ---------------------------------------------------------------- Eisbär (Bauart H, B14): Eisbär und Pizzly
// Echtes Tier Eisbär: langer schmaler Kopf, flacher Schädel, der ohne Stirnabsatz in eine lange Schnauze übergeht, Nasenrücken leicht gewölbt
// („römische Nase“), kleine runde Ohren weit hinten und tief am Kopf, kleine dunkle Augen, große schwarze Nase, schwarze Lippen (schwarze Haut),
// gelblich weißes Fell, das an Wangen und Kehle dicker ist. Pizzly (pz): Kopf zwischen Eisbär und Grizzly: etwas kürzere Schnauze, leichter
// Stirnabsatz, größere Ohren, oft brauner Ring um die Augen (Fellfarbe ring) und bräunliche Schnauze.
BAER.HEADS.polar=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,sn=SH.snout,st=SH.stop,pz=SH.pz||0,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6.4+8.4*sn,tooth='#ece2c8',nose=col.nose||'#0e0c0b',lip=mix(nose,shade,.25),earIn=mix(shade,dark,.45),ring=col.ring;
 disk(c,-4.8-1.2*eb+.4*ef,-5.7+1.4*eb-.3*ef,2.2*e*(1-.25*eb),mix(shade,dark,.25));// fernes Ohr (klein, tief hinten)
 disk(c,-1.6,2.6,6.6,base);disk(c,-3.2,4.6,4.6,mix(base,shade,.25));// dicke Wangen und Kehle
 disk(c,-.6,-.6,6.8,base);// flacher, schmaler Schädel
 // Profil: flacher Scheitel, kein (Pizzly: leichter) Stirnabsatz, leicht gewölbter Nasenrücken, lange Schnauze, Unterkiefer
 poly(c,[[-4,-6.4],[1,-6.9],[4.4,-6.3-st*.3],[6.6+(tip-6.6)*.45,-5.2+.6*st],[tip-1.6,-3.4],[tip,-2.2],[tip+.3,.1],[tip-.6,1.9],[tip-3.2,2.9],[6,4],[2,5.8],[-3,5.6]],base);
 poly(c,[[tip-6.2,-4.2+.4*st],[tip-1.6,-3.3],[tip-.1,-2.2],[tip+.2,.1],[tip-.6,1.8],[tip-3.2,2.7],[tip-6.6,3],[tip-7.4,.2]],mz);// Schnauze (beim Eisbären kaum heller)
 if(ring)poly(c,[[1.6,-5.4],[4.2,-5.8],[5.8,-4.2],[5.2,-2],[2.6,-1.8],[1.2,-3.4]],ring);// brauner Augenring (Pizzly)
 if(m<.03){poly(c,[[1,4.8],[6,3.2],[tip-3.2,2.8],[6.2,4.4],[2,6]],shade);// Schatten unterm Kiefer
  seg(c,tip-.5,1.1,tip-8.6,2.3,.6,lip);}// lange schwarze Lippenlinie
 else{const jx0=5,jy0=2.4,an=m*.75,jl=tip-1.2-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca;
  poly(c,[[jx0-1,jy0-.9],[tip-.6,1],[tip-.5,2.2],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.4),Y(0,1.4)]],'#2e1210');
  poly(c,[[jx0+1.5,jy0-.2],[tip-2.6,1.4],[X(jl-2.4,-.9),Y(jl-2.4,-.9)],[X(1.5,.4),Y(1.5,.4)]],'#5e2622');
  push(jx0,jy0,an);
  if(m>.4)poly(c,[[1.4,-.5],[jl-2.2,-1.5],[jl-.9,-1.25],[jl-1.6,-.5],[1.6,.6]],'#5a3a48');// Zunge (beim Eisbären blauschwarz)
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.5],[.6,2.3],[-3.4,2.4]],mix(mz,shade,.35));seg(c,jl-6,-.95,jl+.2,-1.1,.5,lip);
  poly(c,[[jl-2.3,-.95],[jl-1.3,-1.05],[jl-1.7,-2.7]],tooth);rr(c,jl-.9,-1.6,.7,.7,tooth);rr(c,jl-5,-1.25,1.4,.6,tooth);rr(c,jl-3.4,-1.35,1,.7,tooth);// Eckzahn, Schneidezahn, Reißzähne
  pop();}
 if(lp>.03){poly(c,[[tip-5.4,1.9],[tip-.7,1.05],[tip-.6,1-1.3*lp],[tip-5.2,1.8-1.2*lp]],'#4a1c1a');rr(c,tip-5,1.8-.9*lp,1.5,.2+.8*lp,tooth);rr(c,tip-1.5,1.1-.8*lp,.8,.2+.7*lp,tooth);
  seg(c,tip-5.6,1.8-1.2*lp,tip-.6,1-1.3*lp,.45,lip);if(lp>.3){seg(c,tip-3.6,-3,tip-4.1,-1.6,.5,shade);seg(c,tip-5.4,-3.4,tip-6,-1.8,.5,shade);}}
 if(m>=.03||lp>.03)poly(c,[[tip-3.2,1.45-.9*lp],[tip-2,1.2-.9*lp],[tip-2.4,3.2]],tooth);// Eckzahn oben
 poly(c,[[tip-2,-3.4+f.nose],[tip+.1,-2.4+f.nose],[tip+.5,-.1+f.nose*.5],[tip-1.3,-.4+f.nose*.5]],nose);// große schwarze Nase
 if(f.blink>.5)rr(c,3.2,-3.9,1.5,.5,shade);else{rr(c,3.3,-4.6,1.2,1.2,'#0a0808');rr(c,3.7,-4.6,.4,.4,'#5a5048');}// kleines dunkles Auge
 {const x=-3.4-1.6*eb+.5*ef,y=-5.9+1.8*eb-.3*ef,r=2.5*e*(1-.2*eb);disk(c,x,y,r,base);disk(c,x+.3,y+.3,r*.5,earIn);}// nahes Ohr: klein, rund, tief hinten
 if(pz<.5){seg(c,-6.4,1.6,-7.4,4.8,1,shade);seg(c,-4.6,4.4,-5.4,7,1,shade);}else{seg(c,-6.6,2,-7.8,5.4,1,shade);seg(c,-4.6,4.6,-5.6,7.6,1,shade);}// Wangen- und Nackenfell
};
BAER.HEADS_FRONT.polar=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,e=SH.ear,pz=SH.pz||0,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#ece2c8',nose=col.nose||'#0e0c0b',ring=col.ring;
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.8,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=3+dn,sn=2.9+.8*SH.snout,W=pz?7.8:7.2;
 // kleine runde Ohren weit außen und tief am Kopf, das ferne kleiner
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(5.8+1.2*eb)-yw*1.4,y=-5.4+1.6*eb-.4*ef,r=2.4*e*far;disk(c,x,y,r,base);disk(c,x-sd*.2,y+.3,r*.5,mix(shade,dark,.45));};
 ear(yw>0?-1:1);ear(yw>0?1:-1);
 poly(c,[[-5.4,-5.4],[5.4,-5.4],[W,-1],[W+.4,4],[4.6,7.6],[-4.6,7.6],[-W-.4,4],[-W,-1]],base);disk(c,0,-1,6.8,base);// schmaler Kopf, breite befellte Wangen
 poly(c,[[-W,4.2],[-4.4,7.6],[4.4,7.6],[W,4.2],[4.6,6.4],[-4.6,6.4]],shade);
 for(const sd of [-1,1]){const x=ex+sd*3.1;if(ring)poly(c,[[x-1.8,-4.8],[x+1.8,-4.8],[x+2.2,-2.8],[x+1.4,-1.4],[x-1.4,-1.4],[x-2.2,-2.8]],ring);}
 poly(c,[[ex-1.6,-4.2],[ex+1.6,-4.2],[mx+2.4,my-2.6],[mx-2.4,my-2.6]],mix(base,mz,.5));// langer Nasenrücken
 disk(c,mx,my,sn,mz);poly(c,[[mx-sn+.5,my],[mx+sn-.5,my],[mx+sn-1.3,my+sn+.2],[mx-sn+1.3,my+sn+.2]],mz);
 if(m>=.03){const h=1+4.4*m;rr(c,mx-2.4,my+1.2,4.8,h,'#2e1210');if(m>.4)rr(c,mx-1.2,my+1.2+h*.5,2.4,h*.5,'#5a3a48');
  rr(c,mx-2.4,my+1.2,1,1+1.3*m,tooth);rr(c,mx+1.4,my+1.2,1,1+1.3*m,tooth);rr(c,mx-2,my+.4+h,.9,.9,tooth);rr(c,mx+1.1,my+.4+h,.9,.9,tooth);
  rr(c,mx-2.8,my+1.2+h,5.6,1.7,mix(mz,shade,.35));}
 else{rr(c,mx-.4,my+.4,.9,1.8,nose);rr(c,mx-2.4,my+2,4.8,.8,nose);}// schwarze Lippen
 if(lp>.03){rr(c,mx-2.6,my+1,5.2,.4+1*lp,'#4a1c1a');rr(c,mx-2.4,my+1.2,4.8,.3+.7*lp,tooth);rr(c,mx-2.5,my+1.2,1,.8+1.2*lp,tooth);rr(c,mx+1.5,my+1.2,1,.8+1.2*lp,tooth);}
 rr(c,mx-2,my-2.2+f.nose*.5,4,2.6,nose);rr(c,mx-1,my+.2+f.nose*.5,2,.7,nose);// große schwarze Nase
 for(const sd of [-1,1]){const x=ex+sd*3.1-.6;if(f.blink>.5)rr(c,x-.2,-2.8,1.5,.5,shade);else{rr(c,x,-3.5,1.2,1.2,'#0a0808');rr(c,x+.4,-3.5,.4,.4,'#5a5048');}}
};
// Fell: Eisbär gelblich weiß (im Sommer gelber), schwarze Nase, Lippen und Augen, kurze dunkle Krallen; Pizzly cremeweiß mit braunen Beinen,
// braunem Augenring und bräunlicher Schnauze, selten fast ganz hellbraun
BAER.COATS.polar=[
 {id:'white',name:'Yellowish White',w:5,base:'#e9e1ca',light:'#f7f2e3',shade:'#cdc2a2',dark:'#9e9276',muzzle:'#e0d6bc',nose:'#0e0c0b',claw:'#4a433b'},
 {id:'summer',name:'Summer Yellow',w:2,base:'#e2d3a8',light:'#f1e6c6',shade:'#c4b282',dark:'#8f7e56',muzzle:'#d8c79c',nose:'#0e0c0b',claw:'#4a433b'},
 {id:'ivory',name:'Ivory',w:2,base:'#eeeadc',light:'#fbf9f2',shade:'#d2ccb8',dark:'#a39d8a',muzzle:'#e6e1d2',nose:'#0e0c0b',claw:'#4a433b'}];
BAER.COATS.pizzly=[
 {id:'cream',name:'Cream, Brown Legs',w:4,base:'#e0d1ae',light:'#efe4c8',shade:'#c0ae86',dark:'#7e6a4c',muzzle:'#c9ae86',leg:'#8a6a48',ring:'#9a7a56',nose:'#14100d',claw:'#3a3028'},
 {id:'tawny',name:'Tawny',w:2,base:'#cdb68a',light:'#e0cda6',shade:'#a99368',dark:'#6a5638',muzzle:'#b89a70',leg:'#765838',ring:'#8a6a46',nose:'#14100d',claw:'#3a3028'}];
// ---------------------------------------------------------------- Urzeit (Bauart I, B15): Höhlenbär, Kurznasenbär, Arctotherium
// Echtes Tier Höhlenbär (nach Schädelfunden): sehr breiter, hoher Schädel, die Stirn steigt hinter der Schnauze steil und gewölbt an (kuppelförmig),
// mittellange Schnauze, kleine Augen unter dem Stirnwulst, kleine runde Ohren, zotteliges Fell an Wangen und Nacken.
BAER.HEADS.cave=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,sn=SH.snout,st=SH.stop,s=SH.shag||1,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6.2+7.6*sn,tooth='#e8dcc0',dome=-9.6-.7*st;// Nasenspitze, Scheitel der Stirnkuppel
 disk(c,-4.6-1.3*eb+.5*ef,-7.6+1.5*eb-.3*ef,2.3*e*(1-.2*eb),mix(dark,shade,.4));// fernes Ohr (klein)
 disk(c,-1.4,3.4,7.8,base);disk(c,-.6,-1.6,8.8,base);// breite Backen, sehr breiter hoher Schädel
 // Profil: Stirn steigt steil und gewölbt aus der Schnauze zur Kuppel, dann flach nach hinten
 poly(c,[[-3.6,dome+1],[.6,dome],[3.8,dome+.9],[5.8,dome+3],[6.8,-5.4],[7.2,-3.6],[tip-1.4,-3],[tip,-2],[tip+.3,.2],[tip-.6,2.3],[tip-3,3.6],[6,4.8],[2,7],[-3,6.6]],base);
 seg(c,.4,dome+.6,4,dome+1.4,.8,mix(base,lt,.5));seg(c,5.2,dome+3.2,6.4,-5,.6,mix(base,lt,.35));// Licht auf der Kuppel und der steilen Stirn
 poly(c,[[7.4,-3.5],[tip-1.4,-2.9],[tip,-1.9],[tip+.2,.2],[tip-.7,2.1],[tip-3,3.3],[7.4,3.8],[6.4,.4]],mz);// Schnauze
 poly(c,[[5.6,-2.6],[7.6,-3.3],[6.6,.6],[7.4,3.6],[4.8,3.4]],mix(base,mz,.5));
 if(m<.03){poly(c,[[1,5.4],[6,3.8],[tip-3,3.4],[6.2,5],[2,6.9]],shade);seg(c,tip-.5,1.3,7.4,2.4,.55,mix(dark,'#000000',.3));}
 else{const jx0=5.6,jy0=2.7,an=m*.78,jl=tip-1.2-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca;
  poly(c,[[jx0-1,jy0-.9],[tip-.6,1.1],[tip-.5,2.4],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.4),Y(0,1.4)]],'#3a1512');
  poly(c,[[jx0+1.5,jy0-.2],[tip-2.6,1.6],[X(jl-2.4,-.9),Y(jl-2.4,-.9)],[X(1.5,.4),Y(1.5,.4)]],'#6e2a25');
  push(jx0,jy0,an);if(m>.4)poly(c,[[1.4,-.5],[jl-2.2,-1.5],[jl-.9,-1.25],[jl-1.6,-.5],[1.6,.6]],'#b65c53');
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.7],[.6,2.5],[-3.4,2.6]],mix(base,mz,.55));poly(c,[[jl-4.6,-.72],[jl,-1.05],[jl+.5,.5],[jl-2.6,1.7]],mz);
  poly(c,[[-3.2,1.7],[.6,1.7],[jl-2.6,1],[jl-2.6,1.7],[.6,2.5],[-3.4,2.6]],shade);
  poly(c,[[jl-2.3,-.95],[jl-1.3,-1.05],[jl-1.7,-2.5]],tooth);rr(c,jl-.9,-1.6,.7,.7,tooth);rr(c,jl-4.8,-1.25,2,.6,tooth);// Eckzahn, Schneidezahn, breite Mahlzähne
  pop();}
 if(lp>.03){poly(c,[[tip-5,2.1],[tip-.7,1.25],[tip-.6,1.2-1.3*lp],[tip-4.8,2-1.2*lp]],'#6a2420');rr(c,tip-4.6,2-.9*lp,1.5,.2+.8*lp,tooth);rr(c,tip-1.5,1.3-.8*lp,.8,.2+.7*lp,tooth);
  if(lp>.3){seg(c,tip-3.4,-2.9,tip-3.9,-1.4,.5,shade);seg(c,tip-5,-2.9,tip-5.6,-1.3,.5,shade);}}
 if(m>=.03||lp>.03)poly(c,[[tip-3.1,1.65-.9*lp],[tip-1.9,1.4-.9*lp],[tip-2.3,3.3]],tooth);
 poly(c,[[tip-1.7,-3+f.nose],[tip+.1,-2.1+f.nose],[tip+.4,-.1+f.nose*.5],[tip-1.1,-.4+f.nose*.5]],'#17100c');// Nase
 rr(c,3.8,-5.4+.6*lp,3,1.1+.3*lp,shade);// Stirnwulst über dem Auge
 if(f.blink>.5)rr(c,4.2,-3.6,1.7,.5,dark);else rr(c,4.4,-4.3,1.3,1.3,'#120c08');// kleines Auge unter dem Wulst
 disk(c,-3.4-1.6*eb+.6*ef,-8.2+1.8*eb-.3*ef,2.6*e*(1-.2*eb),base);disk(c,-3.3-1.6*eb+.7*ef,-7.9+1.8*eb-.3*ef,1.4*e*(1-.3*eb),mix(dark,shade,.5));// nahes Ohr
 seg(c,-6.8,2,-8.2,5.4+.8*s,1,shade);seg(c,-4.8,4.8,-5.8,7.6+.6*s,1,shade);seg(c,-1.6,6.4,-2.2,8.2+.5*s,.9,mix(shade,dark,.3));// Zotteln an Nacken und Wangen
};
BAER.HEADS_FRONT.cave=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,s=SH.shag||1,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0';
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.4,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=2.8+dn,sn=3.7+.9*SH.snout;
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(7+1.2*eb)-yw*1.4,y=-7+2*eb-.4*ef;disk(c,x,y,2.6*e*far,base);disk(c,x-sd*.2,y+.3,1.4*e*far,mix(dark,shade,.5));};
 ear(yw>0?-1:1);ear(yw>0?1:-1);
 poly(c,[[-7.2,-6.4],[7.2,-6.4],[9.8,-1],[9.4,4.2],[5.6,8],[-5.6,8],[-9.4,4.2],[-9.8,-1]],base);disk(c,0,-2.2,8.8,base);// sehr breiter, hoher Schädel
 rr(c,ex-3.4,-9.2,6.8,1,mix(base,lt,.45));// Licht auf der Kuppel
 poly(c,[[-8.8,4.6],[-5.2,8],[5.2,8],[8.8,4.6],[5.6,6.6],[-5.6,6.6]],shade);
 for(const sd of [-1,1])seg(c,sd*9.2,3,sd*10.2,6.4+.6*s,1,shade);// Zotteln an den Wangen
 poly(c,[[ex-2.2,-4.4],[ex+2.2,-4.4],[mx+2.8,my-2.6],[mx-2.8,my-2.6]],mix(base,mz,.45));// Nasenrücken unter der steilen Stirn
 disk(c,mx,my,sn,mz);poly(c,[[mx-sn+.6,my],[mx+sn-.6,my],[mx+sn-1.6,my+sn-.2],[mx-sn+1.6,my+sn-.2]],mz);
 if(m>=.03){const h=1+4.4*m;rr(c,mx-2.6,my+1.2,5.2,h,'#3a1512');if(m>.4)rr(c,mx-1.3,my+1.2+h*.5,2.6,h*.5,'#b65c53');
  rr(c,mx-2.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx+1.6,my+1.2,1,1+1.3*m,tooth);rr(c,mx-2.2,my+.4+h,.9,.9,tooth);rr(c,mx+1.3,my+.4+h,.9,.9,tooth);
  rr(c,mx-3,my+1.2+h,6,1.7,mix(base,mz,.55));}
 else{rr(c,mx-.4,my+.4,.9,1.8,mix(dark,'#000000',.3));rr(c,mx-2.2,my+2,4.4,.8,mix(dark,'#000000',.3));}
 if(lp>.03){rr(c,mx-2.8,my+1,5.6,.4+1*lp,'#6a2420');rr(c,mx-2.6,my+1.2,5.2,.3+.7*lp,tooth);rr(c,mx-2.7,my+1.2,1,.8+1.2*lp,tooth);rr(c,mx+1.7,my+1.2,1,.8+1.2*lp,tooth);}
 rr(c,mx-1.8,my-2+f.nose*.5,3.6,2.2,'#17100c');rr(c,mx-.9,my+.1+f.nose*.5,1.8,.7,'#17100c');
 for(const sd of [-1,1]){const x=ex+sd*4.1-.6;rr(c,x-.8,-4.8+.6*lp,2.8,1.1+.3*lp,shade);if(f.blink>.5)rr(c,x-.2,-3,1.6,.5,dark);else rr(c,x,-3.6,1.3,1.3,'#120c08');}// Stirnwulst, Augen
};
// Echtes Tier Kurznasenbär (Arctodus) und Arctotherium (beide mit dem Brillenbären verwandt): kurzes, breites Gesicht, die Schnauze ist kurz
// aber hoch und breit, große Nase, hoher gewölbter Schädel mit kurzem Stirnabsatz, Augen weiter vorn, mittelgroße runde Ohren. Kurznasenbär
// mit heller Brille um die Augen (Fellfarbe ring), wie beim Brillenbären; Arctotherium ohne.
BAER.HEADS.arcto=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,sn=SH.snout,st=SH.stop,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6.8+7.6*sn,tooth='#e8dcc0',mzS=mix(mz,shade,.45),ring=col.ring;
 disk(c,-3.8-1*eb+.4*ef,-7.6+1.2*eb,2.6*e*(1-.2*eb),mix(dark,shade,.4));// fernes Ohr
 disk(c,-1,3.4,7.6,base);disk(c,0,-.8,8.4,base);// breite Backen, hoher runder Schädel
 // Profil: hohe Kuppel, kurzer Stirnabsatz, kurze, hohe Schnauze mit tiefem Kinn
 poly(c,[[-2,-9.2],[2.4,-9.4],[5.2,-7.8],[6.8,-5.4-.3*st],[7.6,-3.6],[tip-1,-3.3],[tip+.2,-2.1],[tip+.5,.6],[tip-.4,3],[tip-2.6,4.4],[6,5.6],[2,7.4],[-3,6.8]],base);
 seg(c,1.4,-9,4.6,-8,.7,mix(base,lt,.45));// Licht auf der Kuppel
 poly(c,[[7.4,-3.7],[tip-1,-3.2],[tip+.1,-2.1],[tip+.4,.6],[tip-.5,2.8],[tip-2.6,4.2],[6.8,4.6],[6,.6]],mz);// breite, kurze Schnauze
 poly(c,[[6,.6],[6.8,4.6],[tip-2.6,4.2],[tip-2,5.2],[6.4,5.8],[4.6,3.6]],mzS);// tiefes Kinn im Schatten
 if(m<.03)seg(c,tip-.4,1.8,6.6,3,.6,mix(dark,'#000000',.3));
 else{const jx0=5.4,jy0=3,an=m*.8,jl=tip-1-jx0,ca=Math.cos(an),sa=Math.sin(an),X=(x,y)=>jx0+x*ca-y*sa,Y=(x,y)=>jy0+x*sa+y*ca;
  poly(c,[[jx0-1,jy0-.9],[tip-.4,1.4],[tip-.3,2.8],[X(jl,-1.2),Y(jl,-1.2)],[X(0,1.6),Y(0,1.6)]],'#3a1512');
  push(jx0,jy0,an);if(m>.4)poly(c,[[1.4,-.5],[jl-1.8,-1.4],[jl-.7,-1.2],[jl-1.4,-.4],[1.6,.6]],'#b65c53');
  poly(c,[[-1.6,-.3],[jl,-1.05],[jl+.6,.7],[jl-2.4,2],[.6,2.8],[-3.4,2.8]],mzS);poly(c,[[jl-4.2,-.72],[jl,-1.05],[jl+.6,.7],[jl-2.4,2]],mz);
  poly(c,[[jl-2.4,-.95],[jl-1.2,-1.05],[jl-1.7,-2.8]],tooth);rr(c,jl-.9,-1.6,.7,.7,tooth);rr(c,jl-4.4,-1.25,1.8,.6,tooth);// großer Eckzahn
  pop();}
 if(lp>.03){poly(c,[[tip-4.6,2.4],[tip-.5,1.6],[tip-.4,1.5-1.3*lp],[tip-4.4,2.3-1.2*lp]],'#6a2420');rr(c,tip-4.3,2.3-.9*lp,1.4,.2+.8*lp,tooth);rr(c,tip-1.4,1.6-.8*lp,.8,.2+.7*lp,tooth);
  if(lp>.3){seg(c,tip-3,-2.9,tip-3.5,-1.4,.5,mzS);seg(c,tip-4.4,-3,tip-5,-1.4,.5,mzS);}}
 if(m>=.03||lp>.03)poly(c,[[tip-2.9,1.95-.9*lp],[tip-1.7,1.7-.9*lp],[tip-2.2,3.8]],tooth);// großer Eckzahn oben
 poly(c,[[tip-1.9,-3.4+f.nose],[tip+.4,-2.4+f.nose],[tip+.7,.2+f.nose*.5],[tip-1.3,-.3+f.nose*.5]],'#141010');// große Nase
 if(ring){const rg=mix(ring,base,.35);poly(c,[[2.4,-6],[5,-6.4],[6.4,-4.6],[6.2,-2.6],[4.8,-1.6],[2.6,-1.8],[1.8,-3.6]],rg);seg(c,6,-4.4,tip-2.8,-3.1,.7,mix(rg,mz,.4));// helle Brille, Steg
  poly(c,[[3.1,-5.1],[5,-5.4],[5.8,-4],[5,-2.5],[3.3,-2.6],[2.7,-3.8]],base);}
 if(f.blink>.5)rr(c,3.8,-3.8,1.6,.5,shade);else{rr(c,4,-4.4,1.3,1.3,'#0c0806');rr(c,4.4,-4.4,.5,.5,'#7a6a58');}// Auge weiter vorn
 seg(c,2.8,-5.8+.5*lp,5.6,-6+.5*lp,.6,shade);// Braue
 {const x=-2.8-1.4*eb+.5*ef,y=-8+1.6*eb-.3*ef,r=2.8*e*(1-.2*eb);disk(c,x,y,r,base);disk(c,x+.2,y+.3,1.5*e*(1-.3*eb),mix(dark,shade,.5));}// nahes Ohr
 if(SH.shag>.3){seg(c,-6.8,1.8,-7.8,5,.9,shade);seg(c,-4.8,4.6,-5.6,7.4,.9,shade);}else seg(c,-6.6,2,-7.2,4.6,.8,shade);// Nackenfell (kurz)
};
BAER.HEADS_FRONT.arcto=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,lt=col.light,e=SH.ear,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0',ring=col.ring;
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=2.4+dn,sn=4+.8*SH.snout,W=9.4;
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(6.8+1*eb)-yw*1.4,y=-6.8+1.6*eb-.4*ef,r=2.8*e*far;disk(c,x,y,r,base);disk(c,x-sd*.2,y+.3,1.5*e*far,mix(dark,shade,.5));};
 ear(yw>0?-1:1);ear(yw>0?1:-1);
 poly(c,[[-7,-6.2],[7,-6.2],[W,-1],[W-.2,4.6],[5.8,8],[-5.8,8],[-W+.2,4.6],[-W,-1]],base);disk(c,0,-1.8,8.6,base);// breiter, hoher Kopf
 rr(c,ex-3,-9.6,6,1,mix(base,lt,.4));
 poly(c,[[-8.6,4.8],[-5.4,8],[5.4,8],[8.6,4.8],[5.8,6.8],[-5.8,6.8]],shade);
 const rg=ring&&mix(ring,base,.35);for(const sd of [-1,1]){const x=ex+sd*3.8;if(ring){poly(c,[[x-1.8,-5.4],[x+1.8,-5.4],[x+2.3,-3],[x+1.7,-1.2],[x-1.7,-1.2],[x-2.3,-3]],rg);rr(c,x-1.2,-4.4,2.4,2.4,mix(base,dark,.2));}}
 if(ring)rr(c,ex-1.6,-3.8,3.2,1,rg);// Steg der Brille
 poly(c,[[mx-4+ex*.2,-1.6],[mx+4+ex*.2,-1.6],[mx+sn+.4,my],[mx+sn-.8,my+sn],[mx-sn+.8,my+sn],[mx-sn-.4,my]],mz);// kurze, breite Schnauze
 if(m>=.03){const h=1+4.4*m;rr(c,mx-2.8,my+1.4,5.6,h,'#3a1512');if(m>.4)rr(c,mx-1.4,my+1.4+h*.5,2.8,h*.5,'#b65c53');
  rr(c,mx-2.8,my+1.4,1.1,1.4+1.4*m,tooth);rr(c,mx+1.7,my+1.4,1.1,1.4+1.4*m,tooth);rr(c,mx-3.2,my+1.4+h,6.4,1.8,mix(mz,shade,.45));}
 else{rr(c,mx-.4,my+.6,.9,1.6,mix(dark,'#000000',.3));rr(c,mx-2.6,my+2.2,5.2,.8,mix(dark,'#000000',.3));}
 if(lp>.03){rr(c,mx-3,my+1.2,6,.4+1*lp,'#6a2420');rr(c,mx-2.8,my+1.4,5.6,.3+.7*lp,tooth);rr(c,mx-2.9,my+1.4,1.1,.8+1.3*lp,tooth);rr(c,mx+1.8,my+1.4,1.1,.8+1.3*lp,tooth);}
 rr(c,mx-2.2,my-2.2+f.nose*.5,4.4,2.6,'#141010');rr(c,mx-1,my+.3+f.nose*.5,2,.7,'#141010');// große Nase
 for(const sd of [-1,1]){const x=ex+sd*3.8-.6;if(f.blink>.5)rr(c,x-.2,-3.1,1.6,.5,shade);else{rr(c,x,-3.8,1.3,1.3,'#0a0808');rr(c,x+.4,-3.8,.5,.5,'#7a6a58');}}
};
// Arctotherium: heller Kehlfleck (Fellfarbe bib); von der Seite ein Fleck an der Kehle unter dem Kinn, von vorn unter dem Kinn ein Latz
BAER.MARKS.arcto=(c,g)=>{const {col,bc,x0,y0,x1,y1,w0,w1,gy,seed}=g;if(!col.bib)return;const cr=col.bib,crS=mix(cr,col.shade,.4),side=Math.abs(bc),hs=g.SH.headS,sz=.85+.3*hrK(31,seed);
 const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;let px=-dy/l,py=dx/l;if(py>0){px=-px;py=-py;}// px,py zum Nacken, die Kehle liegt gegenüber
 const K=(u,o)=>{const w=(w0+(w1-w0)*u)/2;return [x0+dx*u-px*(w-o),gy(y0+dy*u-py*(w-o))];};
 if(side>.5){const a=K(.92,.3),b=K(.62,.3),cc=K(.62,3.4*sz),d=K(.88,2.6*sz);poly(c,[a,b,cc,d],cr);seg(c,cc[0],cc[1],d[0],d[1],.6,crS);}
 else{const k=1-side*.6,cx=(x0+x1)/2+bc*2,top=y1+7.6*hs,R=4*sz;poly(c,[[cx-R*1.2*k,top],[cx+R*1.2*k,top],[cx+R*.8*k,top+R*1.3],[cx,top+R*1.7],[cx-R*.8*k,top+R*1.3]],cr);}
};
// Fell: Höhlenbär braun und zottelig mit hellem Bauch (bib = Bauch); Kurznasenbär kurz und graubraun mit heller Brille (ring);
// Arctotherium dunkelbraun mit hellem Kehlfleck (bib)
BAER.COATS.cave=[
 {id:'brown',name:'Shaggy Brown',w:5,base:'#6a4b30',light:'#8e6c48',shade:'#4a3320',dark:'#291b10',muzzle:'#9a7c5a',bib:'#a3865f',claw:'#d4c4a0'},
 {id:'dark',name:'Dark Brown',w:3,base:'#523a28',light:'#73563c',shade:'#3a291c',dark:'#1f150d',muzzle:'#866a4c',bib:'#8e7454',claw:'#cbbb98'},
 {id:'grey',name:'Grey Brown',w:2,base:'#6c5c4a',light:'#8e7e6a',shade:'#4c4034',dark:'#2a231c',muzzle:'#9a8a74',bib:'#a69680',claw:'#d4c8ae'}];
BAER.COATS.shortfaced=[
 {id:'greybrown',name:'Grey Brown',w:5,base:'#7a6650',light:'#9c8870',shade:'#58483a',dark:'#2e251c',muzzle:'#a8947a',ring:'#d2c2a0',claw:'#cfc0a2'},
 {id:'tawny',name:'Tawny',w:3,base:'#86694a',light:'#a88a66',shade:'#614b34',dark:'#33271a',muzzle:'#b09676',ring:'#dccaa4',claw:'#cfc0a2'},
 {id:'dark',name:'Dark Grey',w:1,base:'#5c5246',light:'#7c7062',shade:'#423a31',dark:'#221e19',muzzle:'#90826e',ring:'#c4b698',claw:'#c8baa0'}];
BAER.COATS.arctotherium=[
 {id:'dark',name:'Dark Brown',w:5,base:'#4c3626',light:'#6c503a',shade:'#35251a',dark:'#1b120c',muzzle:'#7e6448',bib:'#c8b08a',claw:'#c8b896'},
 {id:'black',name:'Blackish Brown',w:2,base:'#3a2a20',light:'#594232',shade:'#281d16',dark:'#130d09',muzzle:'#6e5640',bib:'#bca47e',claw:'#c2b292'}];
// B27 Urzeit 3: Deninger-Bär dunkelbraun (Kopf BAER.HEADS.cave, flachere Stirn über stop), kein heller Bauch; Agriotherium kurz und
// sandbraun mit dunklen Beinen (leg), helle Schnauze, kein Brillenring (Kopf BAER.HEADS.arcto)
BAER.COATS.deninger=[
 {id:'dark',name:'Dark Brown',w:5,base:'#4e3624',light:'#6c4f37',shade:'#372618',dark:'#1d130b',muzzle:'#7e6449',claw:'#cbbb98'},
 {id:'umber',name:'Umber',w:3,base:'#5d412b',light:'#7e5d40',shade:'#422e1e',dark:'#23170e',muzzle:'#8c7052',claw:'#d0c09c'},
 {id:'black',name:'Blackish Brown',w:2,base:'#3c2b1f',light:'#574132',shade:'#2a1e15',dark:'#140e09',muzzle:'#6f5843',claw:'#c4b494'}];
BAER.COATS.agriotherium=[
 {id:'sand',name:'Sandy Brown',w:5,base:'#9a7a56',light:'#b89874',shade:'#765c3e',dark:'#3e2e1e',muzzle:'#c2a884',leg:'#4a3624',claw:'#cfc0a2'},
 {id:'tawny',name:'Tawny',w:3,base:'#a5794a',light:'#c29a6c',shade:'#7e5a34',dark:'#42301b',muzzle:'#c8aa80',leg:'#523a22',claw:'#d2c2a2'},
 {id:'dun',name:'Dun Grey',w:2,base:'#857563',light:'#a39480',shade:'#655848',dark:'#342d24',muzzle:'#b0a28c',leg:'#43392e',claw:'#c8baa0'}];
})();
