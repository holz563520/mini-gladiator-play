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
BAER.HEADS.br=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,e=SH.ear,sn=SH.snout,st=SH.stop,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear);
 const tip=6.4+8*sn,tooth='#e8dcc0';// Nasenspitze
 disk(c,-4.4-1.4*eb+.5*ef,-6.6+1.6*eb-.3*ef,2.7*e*(1-.2*eb),mix(dark,shade,.4));// fernes Ohr
 disk(c,-1.2,3.2,7.2,base);// Backen, Wamme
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
BAER.HEADS_FRONT.br=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,e=SH.ear,f=o.f||F0,m=f.mouth,lp=f.lip,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),tooth='#e8dcc0';
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.4,ex=yw*2.2,dn=Math.max(0,Math.min(2.2,-(o.pitch||0)*4)),my=2.4+dn,sn=3.6+.9*SH.snout;
 const ear=(sd)=>{const far=sd*yw<0?1-.25*Math.abs(yw):1,x=sd*(6+1.2*eb)-yw*1.4,y=-6.3+2.2*eb-.4*ef;disk(c,x,y,3*e*far,base);disk(c,x+sd*-.2,y+.4,1.7*e*far,mix(dark,shade,.5));};
 ear(yw>0?-1:1);ear(yw>0?1:-1);// fernes Ohr zuerst
 poly(c,[[-6.4,-5.6],[6.4,-5.6],[8.6,-1],[8.2,4],[5,7.4],[-5,7.4],[-8.2,4],[-8.6,-1]],base);disk(c,0,-1.4,8.1,base);// Schädel und Backen
 poly(c,[[-7.6,4.4],[-4.6,7.4],[4.6,7.4],[7.6,4.4],[5,6.2],[-5,6.2]],shade);// Schatten unter den Backen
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
})();
