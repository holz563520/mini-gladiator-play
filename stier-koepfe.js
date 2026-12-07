'use strict';
// =====================================================================================================
// ARENA THEORY · STIERE UND OCHSEN: Köpfe (Seite und vorn), Hörner und Fell je Rasse (gehört zu dist/stier.js, eigenständige Testversion)
// Jede Rasse trägt hier ihren Kopf von der Seite (STIER.HEADS), ihren Kopf von vorn (STIER.HEADS_FRONT) und ihre Fellfarben (STIER.COATS) ein.
// Seite: Mitte des Schädels bei 0,0, das Maul zeigt nach +x, oben (Stirn) ist -y; der Rahmen dreht sich mit dem Kopf.
// Vorn: Mitte zwischen den Augen bei 0,0, oben ist -y. Die Hörner sind in beiden Ansichten dieselbe räumliche Kurve (o.horn aus STIER.hornCurve).
// Mimik (ST2, o.f): ear −1 angelegt … +1 gespitzt · nost geblähte Nüstern · white Augenweiß · blink Lid zu. Beim Wenden (ST2) gibt der Kern dem Kopf von vorn
// o.yc (Kopf schaut zur Seite, −0,5 … 0,5), o.q (Breite der Hörner) und o.pitch (Kopf gesenkt: negativ) mit.
// =====================================================================================================
(()=>{
const S=window.STIER,{rr,poly,disk,seg}=S.prim,mix=S.mix,horn=S.drawHorn,F0={ear:0,nost:0,white:0,blink:0};
const rot=(pts,cx,cy,an)=>{const co=Math.cos(an),si=Math.sin(an);return pts.map(([x,y])=>[cx+(x-cx)*co-(y-cy)*si,cy+(x-cx)*si+(y-cy)*co]);};

// ---------------------------------------------------------------- Spanischer Kampfstier (Bauart A): kurzer breiter Kopf, breite Stirn mit Locken, gerades Profil,
// breites dunkles Flotzmaul, kleine Ohren seitlich unter den Hörnern, kurze kräftige Haken: erst zur Seite, dann nach vorn und oben, hell mit schwarzer Spitze
S.HEADS.lidia=(c,D,SH,col,o)=>{const base=col.base,light=col.light,shade=col.shade,dark=col.dark,e=SH.ear,tip=7+9*SH.face,th=3.7*SH.hornThick,line=col.nose,f=o.f||F0,ea=.5*f.ear,ns=1+.7*f.nost;
 const X=(s,ax)=>(f,u,l)=>ax+o.hornX(s)(f,u,l),Y=(s,ay)=>(f,u,l)=>ay+o.hornY(s)(f,u,l);
 // fernes Ohr und fernes Horn (dunkler, leicht versetzt)
 poly(c,rot([[-1.6,-5.6],[-7.4*e,-7.6],[-8.6*e,-6],[-5.4*e,-4.4],[-1.6,-4]],-1.6,-4.8,ea),mix(shade,dark,.5));
 horn(c,o.hornS?o.hornS(-1):o.horn,X(-1,-.2),Y(-1,-6),th,mix(col.horn,shade,.38),mix(col.hornTip,shade,.2));
 // Schädel, Backe, Profil: Stirn, gerader Nasenrücken, stumpfes Maul, Kinn, Ganasche
 disk(c,0,0,6.6,base);disk(c,1.2,1.8,5.6,base);
 poly(c,[[-3,-6.2],[3,-6.7],[8,-5.3],[tip-2.6,-3.7],[tip-.2,-2.3],[tip+.3,1.5],[tip-1.6,3.6],[tip-6,3.9],[4,6.2],[-1,6.7],[-5.2,4.6],[-5.8,-2]],base);
 poly(c,[[3.2,-6.5],[8,-5.2],[tip-2.8,-3.6],[tip-3.4,-2.5],[7.4,-4.1],[3,-5.2]],mix(base,light,.5));// Licht auf Stirn und Nasenrücken
 poly(c,[[4,6],[tip-6,3.8],[tip-6.4,2.6],[3,4.6],[-2,5.4],[-1,6.6]],mix(base,shade,.6));// Schatten unter der Ganasche
 // Flotzmaul: breit, feucht, etwas heller als das Fell; Nüster und Maulspalte
 poly(c,[[tip-3.6,-3.1],[tip-.2,-2.3],[tip+.3,1.5],[tip-1.6,3.5],[tip-4,3]],col.muzzle);
 rr(c,tip-1.9-.5*(ns-1),-1.5-.5*(ns-1),1.5*ns,1.3*ns,line);rr(c,tip-2.4-(ns-1),-1,.7,.7,line);seg(c,tip+.1,1.9,tip-5,2.7,.45,line);
 rr(c,tip-.6,-2,.7,.6,mix(col.muzzle,'#ffffff',.25));// Glanz
 // Auge: dunkel, mit hellem Rand vorn und einem Glanzpunkt; darüber der Brauenwulst
 rr(c,3.2,-4.5,3.2,2.5,mix(base,light,.62));
 if(f.blink)seg(c,3.4,-3.2,6,-3.1,.6,mix(base,shade,.6));
 else{if(f.white>.25){rr(c,3.3,-4.3,1.2,2,'#e9e1cc');rr(c,3.4,-4.4,2.8,.6,'#e9e1cc');}rr(c,3.6+.6*f.white,-4.1+.3*f.white,2.3,1.7,col.eye);rr(c,5,-4,.7,.7,'#d6c9aa');}
 seg(c,2.6,-5+.4*f.white,6.4,-4.7-.3*f.white,.6,mix(base,shade,.5));
 // Stirnlocken zwischen den Hörnern
 disk(c,1.2,-6.6,1.6,col.tuft);disk(c,3.4,-6.9,1.4,mix(col.tuft,light,.3));disk(c,-.8,-6.8,1.5,mix(col.tuft,light,.2));
 // nahes Horn (Ansatz am Hinterhaupt), danach das nahe Ohr darunter
 disk(c,-1.6,-5.3,th*.62,mix(col.horn,shade,.3));horn(c,o.hornS?o.hornS(1):o.horn,X(1,-1.6),Y(1,-5.3),th,col.horn,col.hornTip);
 poly(c,rot([[-2.4,-4.4],[-9.4*e,-4.4],[-10.6*e,-2.8],[-7*e,-1.3],[-2.6,-1.9]],-2.5,-3.2,ea),mix(base,light,.22));
 poly(c,rot([[-4,-3.7],[-9*e,-3.6],[-7.2*e,-2.2],[-4,-2.6]],-2.5,-3.2,ea),mix(shade,'#7a5548',.42));
};

// Kopf von vorn: breite Stirn, die Augen sitzen seitlich, das Gesicht verjüngt sich zum breiten Flotzmaul; Ohren waagerecht unter den Hörnern
S.HEADS_FRONT.lidia=(c,D,SH,col,o)=>{const base=col.base,light=col.light,shade=col.shade,dark=col.dark,e=SH.ear,th=3.7*SH.hornThick,f=o.f||F0,ea=1.6*f.ear,ns=1+.6*f.nost;
 // gesenkter Kopf (pitch negativ): das Gesicht verkürzt sich, die Hornspitzen kommen nach vorn unten; yc: Tiefe der Hörner beim seitlichen Blick
 const d=-(o.pitch||0),yc=o.yc||0,q=o.q===undefined?1:o.q,cd=Math.cos(d),sd=Math.sin(d),F=SH.face*Math.max(.5,Math.min(1.12,1-.55*d)),y=v=>v>0?v*F:v;
 for(const s of [-1,1]){// Ohren, dann Hörner (hinter dem Schädel)
  poly(c,[[s*6.6,-6.2],[s*(8+5.6*e),-7-ea],[s*(8+6.8*e),-5.4-ea],[s*(8+3.6*e),-3.4-.4*ea],[s*7,-3.4]],mix(base,light,.16));
  poly(c,[[s*8,-5.6],[s*(8+5*e),-6.1-ea],[s*(8+3.6*e),-4.3-.5*ea],[s*8,-4.3]],mix(shade,'#7a5548',.3));
  horn(c,o.hornS?o.hornS(s):o.horn,(f,u,l)=>s*q*(5.4+l)+yc*f,(f,u,l)=>-8.6-u*cd+f*sd,th,col.horn,col.hornTip);}
 poly(c,[[-6.6,-9.6],[6.6,-9.6],[8.7,-3.6],[7.5,y(2)],[5.7,y(7.5)],[5.4,y(12)],[3.7,y(13.7)],[-3.7,y(13.7)],[-5.4,y(12)],[-5.7,y(7.5)],[-7.5,y(2)],[-8.7,-3.6]],base);
 poly(c,[[-2.6,-5],[2.6,-5],[3,y(7)],[-3,y(7)]],mix(base,light,.34));// Nasenrücken
 poly(c,[[-8.6,-3.4],[-5.6,-2.4],[-4.6,y(6.5)],[-5.7,y(7.5)],[-7.5,y(2)]],mix(base,light,.16));poly(c,[[8.6,-3.4],[5.6,-2.4],[4.6,y(6.5)],[5.7,y(7.5)],[7.5,y(2)]],mix(base,light,.16));// Wangen
 poly(c,[[-5.3,y(7.4)],[5.3,y(7.4)],[5.5,y(11.8)],[3.7,y(13.7)],[-3.7,y(13.7)],[-5.5,y(11.8)]],col.muzzle);
 seg(c,-3.3,y(12.5),3.3,y(12.5),.45,col.nose);rr(c,-.3,y(9),.6,3.4*F,mix(col.muzzle,col.nose,.6));
 for(const s of [-1,1]){rr(c,s*2.7-1.1*ns,y(9)-.4*(ns-1),2.2*ns,1.6*ns,col.nose);
  rr(c,s*6.9-1.5,-4.1,3,2.5,mix(base,light,.62));
  if(f.blink)seg(c,s*6.9-1.2,-2.9,s*6.9+1.2,-2.9,.6,mix(base,shade,.6));
  else{if(f.white>.25)rr(c,s*6.9-1.4+s*.5,-4,2.8,2.2,'#e9e1cc');rr(c,s*6.9-1.1-s*.5*f.white,-3.7,2.2,1.7,col.eye);rr(c,s*6.9-.4+s*.5,-3.6,.7,.7,'#d6c9aa');}
  seg(c,s*4.6,-4.9,s*8.6,-4.5-.4*f.white,.6,mix(base,shade,.5));
  disk(c,s*q*5.4,-8.6,th*.6,mix(col.horn,shade,.3));}
 for(let i=0;i<7;i++){const h=S.prim.hrand(i*4.7+D.seed%100);disk(c,-4.8+i*1.6,-8.4+h*1.6,1.5,i%2?col.tuft:mix(col.tuft,light,.28));}// Stirnlocken
};

// Fell des Spanischen Kampfstiers: meist schwarz, selten dunkelbraun oder gestromt; Hörner hell mit schwarzer Spitze
S.COATS.lidia=[
 {id:'negro',name:'Black',w:7,base:'#2b2622',light:'#4d443a',shade:'#1d1916',dark:'#100d0b',muzzle:'#403832',nose:'#0b0908',horn:'#e8dfc6',hornTip:'#17120f',eye:'#1c110b',tuft:'#0f0c0a',hoof:'#14100d'},
 {id:'castano',name:'Dark Brown',w:2,base:'#4c3123',light:'#735037',shade:'#33201a',dark:'#1b110d',muzzle:'#2f2622',nose:'#0f0b09',horn:'#e6dbbe',hornTip:'#1a1410',eye:'#1c110b',tuft:'#1c120d',hoof:'#18120e'},
 {id:'chorreado',name:'Brindle',w:1,pattern:'brindle',base:'#5c3c27',light:'#80593c',shade:'#3c2519',dark:'#120c09',muzzle:'#2f2622',nose:'#0f0b09',horn:'#e6dbbe',hornTip:'#1a1410',eye:'#1c110b',tuft:'#160f0b',hoof:'#18120e'}];
// ---------------------------------------------------------------- ST11 Zugrinder (Bauart B): Chianina, Maremmana, Ungarisches Steppenrind
// Gemeinsamer Kopf der hochbeinigen Steppen- und Zugrinder: langes, gerades Gesicht, flache Stirn ohne Locken, das Genick zwischen den Hornansätzen leicht erhoben,
// dunkle Haut an Flotzmaul und Augen. Je Rasse andere Werte (op): smoke dunkelt den Kopf des Stiers zur Farbe fore ab, ring Breite des dunklen Augenrings,
// poll Höhe des Genicks, drop Ohren hängen leicht, mz Länge des Flotzmauls, w Breite des Gesichts von vorn.
// Grundfarbe des Kopfs: Wolle (ST17, Stier und Ochse) oder dunkle Vorderhand des Stiers (ST11)
const headBase=(op,col,o)=>col.wool?mix(col.base,col.wool,op.smoke):o.bull&&col.fore?mix(col.base,col.fore,op.smoke):col.base;
const steppeSide=op=>(c,D,SH,col,o)=>{const f=o.f||F0,hb=headBase(op,col,o),light=mix(hb,col.light,.55),shade=mix(hb,col.shade,.8),dark=col.dark,
 e=SH.ear,tip=7+9*SH.face,th=3.7*SH.hornThick,line=col.nose,ea=.5*f.ear+op.drop,ns=1+.7*f.nost,mz=op.mz,ring=col.ring||mix(hb,dark,.5);
 const X=(s,ax)=>(ff,u,l)=>ax+o.hornX(s)(ff,u,l),Y=(s,ay)=>(ff,u,l)=>ay+o.hornY(s)(ff,u,l);
 // fernes Ohr und fernes Horn
 if(op.hang)poly(c,[[-2,-4.6],[-3.6-2*e,-4.2],[-4-2*e,-3+5*e*op.hang],[-2.6,-3.2+5.6*e*op.hang]],mix(shade,dark,.5));// ST14 fernes Hängeohr
 else poly(c,rot([[-1.6,-5.4],[-7.6*e,-6.8],[-8.6*e,-5.2],[-5.4*e,-3.9],[-1.6,-3.8]],-1.6,-4.6,ea),mix(shade,dark,.5));
 horn(c,o.hornS?o.hornS(-1):o.horn,X(-1,-.6),Y(-1,-6.4-op.poll),th,mix(col.horn,shade,.38),mix(col.hornTip,shade,.2));
 // Schädel mit erhobenem Genick, langer gerader Nasenrücken, schmales Maul, flache Ganasche
 disk(c,0,0,6.2,hb);disk(c,1.3,1.6,5.1,hb);disk(c,-.9,-5.6-op.poll*.6,2.4,hb);
 poly(c,[[-3.4,-6.4-op.poll],[1,-7-op.poll*.5],[4,-6.3],[8.5,-5.2],[tip-2.6,-3.8],[tip-.2,-2.6],[tip+.3,1.1],[tip-1.4,3.1],[tip-5.2,3.5],[4,5.6],[-1,6.2],[-4.8,4.3],[-5.6,-2.2]],hb);
 poly(c,[[1.2,-6.6-op.poll*.4],[4,-6.2],[8.5,-5.1],[tip-2.8,-3.7],[tip-3.4,-2.8],[8,-4.3],[3.6,-5.2],[1,-5.6]],mix(hb,light,.55));// Licht auf Stirn und Nasenrücken
 poly(c,[[4,5.4],[tip-5.6,3.4],[tip-6,2.4],[3,4.2],[-2,5],[-1,6.1]],mix(hb,shade,.6));// Schatten unter der Ganasche
 // Flotzmaul: dunkle Haut, bei den grauen Rassen und der Chianina schwarz; Nüster und Maulspalte
 poly(c,[[tip-mz,-3.3],[tip-.2,-2.6],[tip+.3,1.1],[tip-1.4,3],[tip-mz-.4,2.7],[tip-mz-.6,-.4]],col.muzzle);
 rr(c,tip-1.9-.5*(ns-1),-1.6-.5*(ns-1),1.4*ns,1.2*ns,line);rr(c,tip-2.3-(ns-1),-1.1,.7,.7,line);seg(c,tip+.1,1.6,tip-4.6,2.4,.45,line);
 rr(c,tip-.6,-2.2,.7,.6,mix(col.muzzle,'#ffffff',.22));
 // Auge im dunklen Hautring (Chianina schmal, Steppenrind breit und rauchig)
 if(op.ring>0)rr(c,3.4-op.ring,-4.6-op.ring*.6,2.8+2*op.ring,2.4+1.2*op.ring,ring);
 if(f.blink)seg(c,3.6,-3.4,6,-3.3,.6,mix(hb,shade,.6));
 else{if(f.white>.25){rr(c,3.5,-4.4,1.2,1.9,'#e9e1cc');rr(c,3.6,-4.5,2.6,.6,'#e9e1cc');}rr(c,3.8+.6*f.white,-4.2+.3*f.white,2.1,1.6,col.eye);rr(c,5.1,-4.1,.6,.6,'#d6c9aa');}
 seg(c,2.8,-5.2+.4*f.white,6.4,-4.9-.3*f.white,.55,mix(hb,shade,.55));
 // nahes Horn am erhobenen Genick, darunter das nahe Ohr
 disk(c,-1.8,-5.6-op.poll,th*.6,mix(col.horn,shade,.3));horn(c,o.hornS?o.hornS(1):o.horn,X(1,-1.8),Y(1,-5.6-op.poll),th,col.horn,col.hornTip);
 if(op.hang){const Le=9*e*op.hang,ew=3.2*e,sw=.12*f.ear;// ST14 Hängeohr: lang, hängt seitlich am Kopf herab, die Spitze etwas nach vorn
  poly(c,rot([[-1.4,-4.4],[-1.6-ew,-4.6],[-2.6-ew,-3.6+Le*.55],[-1.6-ew*.6,-3.4+Le],[-.4,-3.6+Le*.92],[.2,-3.4+Le*.45],[-.2,-3.2]],-1.4,-4.2,sw),mix(hb,light,.22));
  poly(c,rot([[-1.2-ew*.7,-3.6],[-1.8-ew*.8,-3.4+Le*.55],[-1.2-ew*.5,-3.6+Le*.85],[-.6,-3.4+Le*.5]],-1.4,-4.2,sw),mix(shade,'#7a6a5c',.35));
  seg(c,-.2,-3.4+Le*.45,-.4,-3.6+Le*.9,.5,mix(hb,shade,.6));return;}
 poly(c,rot([[-2.4,-4.2],[-9.6*e,-4],[-10.6*e,-2.4],[-7*e,-1],[-2.6,-1.7]],-2.5,-3,ea),mix(hb,light,.25));
 poly(c,rot([[-4,-3.5],[-9.2*e,-3.2],[-7.2*e,-1.9],[-4,-2.4]],-2.5,-3,ea),mix(shade,'#7a6a5c',.35));};
const steppeFront=op=>(c,D,SH,col,o)=>{const f=o.f||F0,hb=headBase(op,col,o),light=mix(hb,col.light,.55),shade=mix(hb,col.shade,.8),
 e=SH.ear,th=3.7*SH.hornThick,ea=1.6*f.ear+2.6*op.drop,ns=1+.6*f.nost,w=op.w,ring=col.ring||mix(hb,col.dark,.5);
 const d=-(o.pitch||0),yc=o.yc||0,q=o.q===undefined?1:o.q,cd=Math.cos(d),sd=Math.sin(d),F=SH.face*Math.max(.5,Math.min(1.12,1-.55*d)),y=v=>v>0?v*F:v,hy=-9.2-op.poll;
 for(const s of [-1,1]){// Ohren, dann Hörner (hinter dem Schädel); die Hörner stehen oben am erhobenen Genick
  if(op.hang){const Le=9*e*op.hang,x0=7.2*w;// ST14 Hängeohren von vorn: hängen außen am Kopf herab, Innenseite dunkler
   poly(c,[[s*(x0-.6),-6],[s*(x0+3*e),-5.8],[s*(x0+4.2*e),-4.6+Le*.6],[s*(x0+3*e),-4.4+Le],[s*(x0+.6),-4.6+Le*.9],[s*(x0-.4),-3.4]],mix(hb,light,.18));
   poly(c,[[s*(x0+.6),-4.8],[s*(x0+1.8*e),-4.4+Le*.55],[s*(x0+1.4*e),-4.6+Le*.85],[s*(x0+.4),-4.4+Le*.6]],mix(shade,'#7a6a5c',.3));}
  else{poly(c,[[s*6.2*w,-5.8],[s*(7.6*w+5.6*e),-6.4-ea],[s*(7.6*w+6.8*e),-4.8-ea],[s*(7.6*w+3.6*e),-2.9-.4*ea],[s*6.6*w,-3]],mix(hb,light,.18));
  poly(c,[[s*7.6*w,-5],[s*(7.6*w+5*e),-5.5-ea],[s*(7.6*w+3.6*e),-3.8-.5*ea],[s*7.6*w,-3.8]],mix(shade,'#7a6a5c',.3));}
  horn(c,o.hornS?o.hornS(s):o.horn,(ff,u,l)=>s*q*(5+l)+yc*ff+(SH.hornWide?.5*yc*(u*cd-ff*sd):0),(ff,u,l)=>hy-u*cd+ff*sd,th,col.horn,col.hornTip);}
 // ST18 hornWide: die schräge Verschiebung des Gesichts beim seitlichen Blick gilt nicht für hohe Riesenhörner (sonst springen die Spitzen beim Wechsel der Kopfansicht)
 // Schädel: schmaler und länger als beim Kampfstier, das Genick als flacher Bogen zwischen den Hörnern
 poly(c,[[-6*w,-9.4-op.poll*.6],[0,-10.2-op.poll],[6*w,-9.4-op.poll*.6],[8.2*w,-3.6],[7*w,y(2)],[5.2*w,y(7.5)],[4.8*w,y(12.4)],[3.3*w,y(14.2)],[-3.3*w,y(14.2)],[-4.8*w,y(12.4)],[-5.2*w,y(7.5)],[-7*w,y(2)],[-8.2*w,-3.6]],hb);
 poly(c,[[-2.4*w,-6],[2.4*w,-6],[2.7*w,y(7.4)],[-2.7*w,y(7.4)]],mix(hb,light,.34));// Nasenrücken
 for(const s of [-1,1])poly(c,[[s*8.1*w,-3.4],[s*5.2*w,-2.4],[s*4.2*w,y(6.5)],[s*5.2*w,y(7.5)],[s*7*w,y(2)]],mix(hb,light,.16));// Wangen
 poly(c,[[-4.9*w,y(8.2)],[4.9*w,y(8.2)],[5*w,y(12.3)],[3.3*w,y(14.2)],[-3.3*w,y(14.2)],[-5*w,y(12.3)]],col.muzzle);
 seg(c,-3*w,y(13),3*w,y(13),.45,col.nose);rr(c,-.3,y(9.6),.6,3.4*F,mix(col.muzzle,col.nose,.6));
 for(const s of [-1,1]){const ex=s*6.5*w;rr(c,s*2.5*w-1.1*ns,y(9.6)-.4*(ns-1),2.1*ns,1.5*ns,col.nose);
  if(op.ring>0)rr(c,ex-1.5-op.ring,-4.4-op.ring*.6,3+2*op.ring,2.6+1.2*op.ring,ring);
  if(f.blink)seg(c,ex-1.2,-3,ex+1.2,-3,.6,mix(hb,shade,.6));
  else{if(f.white>.25)rr(c,ex-1.4+s*.5,-4,2.8,2.2,'#e9e1cc');rr(c,ex-1.1-s*.5*f.white,-3.7,2.1,1.6,col.eye);rr(c,ex-.4+s*.5,-3.6,.6,.6,'#d6c9aa');}
  seg(c,s*4.4*w,-5,s*8.2*w,-4.6-.4*f.white,.55,mix(hb,shade,.5));
  disk(c,s*q*5,hy,th*(op.root||.6),mix(col.horn,shade,.3));}// ST13 root: Größe des Hornansatzes von vorn (ohne Angabe wie ST11)
 rr(c,-3.2*w,hy+.6,6.4*w,1.3,mix(hb,light,.4));};// Licht auf dem Genick
// Werte je Rasse (Vorschlag): Chianina mit schmalem schwarzem Augenrand, Maremmana mit dunklem Stierkopf, Steppenrind mit breiten rauchigen Augenringen
const OPS={chianina:{smoke:0,ring:.35,poll:.9,drop:.12,mz:3.6,w:.92},maremmana:{smoke:.7,ring:.5,poll:1.3,drop:.18,mz:3.8,w:.98},hungrey:{smoke:.55,ring:.95,poll:1.2,drop:.1,mz:3.6,w:.94}};
// ST12 Kampfrind 2 (Vorschlag): Camargue mit kurzem, feinem Kopf, hohem Genick für die steil stehenden Leierhörner, ganz schwarz ohne Augenring;
// Kangayam mit langem Zebugesicht, kleinen waagerechten Ohren, dunklem Stierkopf (smoke) und schmalem dunklem Augenrand
OPS.camargue={smoke:0,ring:0,poll:1.5,drop:0,mz:3.3,w:.88};
OPS.kangayam={smoke:.85,ring:.3,poll:1.1,drop:-.05,mz:3.7,w:.86};
// ST13 Langhorn (Vorschlag): Watusi mit langem, schmalem Gesicht und breitem Genick für die armdicken Hörner; Texas-Langhorn mit langem, knochigem Gesicht
OPS.watusi={smoke:.25,ring:.25,poll:1.2,drop:.05,mz:3.5,w:.9,root:.38};
OPS.longhorn={smoke:0,ring:0,poll:.8,drop:.08,mz:3.6,w:.86};
// ST14 Zebu (Vorschlag): lange Hängeohren (hang), Brahman mit langem Gesicht und rauchigem Stierkopf, Zwergzebu mit kurzem rundem Gesicht
OPS.brahman={smoke:.55,ring:.25,poll:1,drop:0,mz:3.6,w:.86,hang:1,root:.4};
OPS.minizebu={smoke:.3,ring:0,poll:.7,drop:0,mz:3.4,w:.94,hang:.7,root:.45};
// ST15 Bergrind (Vorschlag): frg Stirnfransen (Länge), earHair Haar an den Ohren; heller Maulring über die Fellfarbe mring
OPS.highland={smoke:0,ring:0,poll:1,drop:.1,mz:3.5,w:1.06,frg:15,frgW:8.8,earHair:5,root:.5};
OPS.yak={smoke:0,ring:0,poll:.9,drop:.25,mz:3.2,w:1.02,frg:4.5,earHair:2.5,root:.5};
// ST16 Büffel (Vorschlag): boss Hornschild über der Stirn (Größe), Hörner breiter am Ansatz; Wasserbüffel mit langem, flachem Gesicht, Kaffernbüffel mit ausgefransten Hängeohren
OPS.waterbuffalo={smoke:0,ring:.2,poll:.5,drop:.3,mz:4,w:.98,earHair:1.6,root:.62};
OPS.cape={smoke:0,ring:.2,poll:.6,drop:0,mz:4.2,w:1.08,hang:.62,earHair2:2.4,boss:1,root:.6};
// ST17 Wildrind (Vorschlag): mop Wollschopf auf der Stirn (Größe, verdeckt die Hornansätze), beard Kinnbart (Länge); Gaur mit heller Stirn (Fellfarbe brow)
OPS.wisent={smoke:.8,ring:0,poll:.6,drop:.2,mz:3.4,w:1,mop:.7,beard:6,root:.55};
OPS.bison={smoke:1,ring:0,poll:.8,drop:.3,mz:3.6,w:1.12,mop:1.25,beard:11,root:.5};
OPS.gaur={smoke:0,ring:0,poll:1.5,drop:.1,mz:3.8,w:.98,root:.55,mr:1};
// ST18 Urzeit (Vorschlag): Auerochse mit langem schmalem Schädel und hellem Maulring, Riesenbison mit kürzerem Schopf und Bart, Pelorovis mit langem Gesicht und kleinem Hornschild
OPS.aurochs={smoke:0,ring:0,poll:1.2,drop:0,mz:3.7,w:.92,frg:4,root:.5};
OPS.latifrons={smoke:.9,ring:0,poll:.9,drop:.3,mz:3.7,w:1.08,mop:.8,beard:6,root:.5};
OPS.pelorovis={smoke:0,ring:.2,poll:.7,drop:0,mz:4.2,w:1,hang:.55,earHair2:2,boss:.8,root:.55};
// ST15 Zusätze über dem Grundkopf, nur für Rassen mit diesen Werten: Maulring, Ohrhaar, Stirnfransen (fallen mit der Schwerkraft über das Gesicht, schwingen sacht)
// ST16 Hornschild: die Hornansätze verwachsen über der Stirn, rau mit Rillen, oben hell; in der Mitte bleibt eine Naht
const bossSide=(c,op,col)=>{const b=op.boss,h=col.horn,y=-5.6-op.poll,lo=mix(h,'#000000',.35),hi=mix(h,'#ffffff',.2);
 poly(c,[[-4.4*b,y+1.4],[-4.2*b,y-2.6*b],[-1,y-4.4*b],[3,y-3.8*b],[5.8*b,y-.8],[5.2*b,y+1.4],[2,y+1.8],[-1.6,y+2.2]],h);poly(c,[[-3.4*b,y-2.6*b],[-1,y-4.3*b],[3,y-3.7*b],[4.6*b,y-2],[2.4,y-2.4*b],[-1,y-2.8*b]],hi);
 seg(c,-2.4*b,y-1,-1.8*b,y+1.4,.5,lo);seg(c,.6,y-1.6,1,y+1.2,.5,lo);seg(c,3.2,y-1.2,3.4,y+.8,.5,lo);};
const bossFront=(c,op,col,o,y)=>{const b=op.boss,h=col.horn,q=o.q===undefined?1:o.q,t=-9.2-op.poll,lo=mix(h,'#000000',.4),hi=mix(h,'#ffffff',.2);
 for(const s of [-1,1]){poly(c,[[s*.3,t-1.6*b],[s*3.6*q,t-3.6*b],[s*7.4*q,t-2.4*b],[s*8.6*q,t+.6],[s*7*q,t+3*b],[s*3.4*q,t+4.4*b],[s*.3,t+3.2*b]],h);
  poly(c,[[s*1,t-1.6*b],[s*3.6*q,t-3.5*b],[s*7.2*q,t-2.3*b],[s*6*q,t-1.2],[s*3.4*q,t-1.7*b],[s*1.2,t-.4]],hi);seg(c,s*2.4*q,t+.6,s*2.2*q,t+3.2*b,.5,lo);seg(c,s*4.8*q,t+.2,s*4.6*q,t+3*b,.5,lo);}
 rr(c,-.35,t-1,.7,4.4*b,lo);};
// ST17 Wollschopf, Bart und helle Stirn, Seite und vorn (der Bart fällt mit der Schwerkraft schräg aus dem Kopfrahmen)
const wildSide=(c,op,col,hb,SH,sd,sw)=>{const tip=7+9*SH.face,y=-6.4-op.poll,m=op.mop||0,wl=mix(hb,col.dark,.35),hi=mix(hb,col.light,.1);
 if(col.brow)poly(c,[[-2.6,y-.4],[1,y-.5],[4,-6.2],[7.4,-5.4],[6.6,-4.7],[3,-5.3],[-1,-5.6]],col.brow);
 if(op.beard){const b=op.beard;S.fringe(c,[[-2,4.6],[1,5.4],[4,5],[7,4],[tip-5,3.2]],b*.66,b*.7,wl,sd+31,sw);S.fringe(c,[[0,3.6],[3,3.8],[6,3]],b*.42,b*.44,mix(hb,col.light,.1),sd+37,sw);}
 if(m){for(const [x,yy,r] of [[-3,1,2.6],[-1.4,-1.2,3],[1.4,-1.6,3],[4,-.2,2.6],[5.4,1.6,1.9],[1.6,.8,2.8]])disk(c,x*(.75+.25*m),y+yy*m+.6,r*m,wl);for(const [x,yy,r] of [[-1.6,-2,1.3],[1.6,-2.4,1.4],[4.2,-.9,1.1],[.4,0,1]])disk(c,x*(.75+.25*m),y+yy*m+.6,r*m,hi);
  S.fringe(c,[[1,y+1],[3.4,y+1.2],[5.4,y+2],[6.4,y+2.8]],2.6*m,2.2*m,wl,sd+41,sw);}};
const wildFront=(c,op,col,hb,w,y,sd)=>{const m=op.mop||0,t=-8.8-op.poll,wl=mix(hb,col.dark,.35),hi=mix(hb,col.light,.1);
 if(col.brow)poly(c,[[-5*w,t],[5*w,t],[4.4*w,-5],[2.2*w,-3.4],[-2.2*w,-3.4],[-4.4*w,-5]],col.brow);
 if(op.beard)S.fringe(c,[[-4.4*w,y(12)],[-2.6*w,y(13.8)],[-.8*w,y(14.1)],[.8*w,y(14.1)],[2.6*w,y(13.8)],[4.4*w,y(12)]],0,op.beard,wl,sd+31);
 if(m){for(let i=0;i<7;i++){const x=(i/6*2-1);disk(c,x*6.2*w,t+1.6*x*x+.4,(2.6+.5*S.prim.hrand(i*4.1+sd))*m,wl);}for(let i=0;i<5;i++){const x=(i/4*2-1);disk(c,x*4.2*w,t-1+1.4*x*x,1.2*m,hi);}
  S.fringe(c,[[-5.6*w,t+1.6],[-3.4*w,t+2],[-1.2*w,t+2.2],[1.2*w,t+2.2],[3.4*w,t+2],[5.6*w,t+1.6]],0,4.4*m,wl,sd+41);}};
const extraSide=op=>(c,D,SH,col,o)=>{const tip=7+9*SH.face,mz=op.mz,e=SH.ear,sd=D.seed%1000,hb=headBase(op,col,o),sw=i=>.35*Math.sin((o.t||0)*1.4+i*.7);
 if(col.mring)poly(c,[[tip-mz-1.7,-3.9],[tip-mz+.2,-3.3],[tip-mz-.5,-.4],[tip-mz-.3,2.7],[tip-mz-1.9,3.4],[tip-mz-2.3,0]],col.mring);
 if(op.earHair)S.fringe(c,[[-9.6*e,-3.6],[-7.4*e,-2.4],[-5*e,-1.8],[-3,-1.8]],-.5*op.earHair,op.earHair,mix(hb,col.shade,.2),sd,sw);
 if(op.earHair2){const Le=9*e*op.hang;S.fringe(c,[[-2.2-3*e,-4+Le*.6],[-1.6-2*e,-3.6+Le*.95],[-.5,-3.8+Le*.9]],-.3,op.earHair2,mix(hb,col.shade,.5),sd);}
 if(op.mop||op.beard||col.brow)wildSide(c,op,col,hb,SH,sd,sw);
 if(op.boss)bossSide(c,op,col);
 if(op.frg){const L=op.frg,y0=-7-op.poll;S.fringe(c,[[-3.4,y0+1.6],[-2,y0],[0,y0-.4],[2,y0+.4],[3.6,y0+1],[4.8,y0+1.9]],L*.62,L*.56,mix(hb,col.shade,.5),sd+4,sw);
  S.fringe(c,[[-2.6,y0+.6],[-.6,y0-.6],[1.4,y0-.2],[3.4,y0+.7]],L*.54,L*.4,mix(hb,col.light,.5),sd+9,sw);}};
const extraFront=op=>(c,D,SH,col,o)=>{const d=-(o.pitch||0),F=SH.face*Math.max(.5,Math.min(1.12,1-.55*d)),y=v=>v>0?v*F:v,w=op.w,e=SH.ear,sd=D.seed%1000,hb=headBase(op,col,o);
 if(col.mring)poly(c,[[-5.2*w,y(6.4)],[5.2*w,y(6.4)],[5*w,y(8.3)],[-5*w,y(8.3)]],col.mring);
 if(op.earHair)for(const s of [-1,1])S.fringe(c,[[s*7*w,-3.4],[s*(7.6*w+2.4*e),-3.2],[s*(7.6*w+4.6*e),-3.8],[s*(7.6*w+6.4*e),-4.8]],s*.6,op.earHair,mix(hb,col.shade,.2),sd+(s>0?3:0));
 if(op.earHair2)for(const s of [-1,1]){const Le=9*e*op.hang,x0=7.2*w;S.fringe(c,[[s*(x0+.6),-4.8+Le*.85],[s*(x0+2*e),-4.6+Le*.95],[s*(x0+3.8*e),-4.8+Le*.75]],0,op.earHair2,mix(hb,col.shade,.5),sd+(s>0?3:0));}
 if(op.mop||op.beard||col.brow)wildFront(c,op,col,hb,w,y,sd);
 if(op.boss)bossFront(c,op,col,o,y);
 if(op.frg){const L=op.frg,hy=-9.6-op.poll;const ln=(k,n,q)=>Array.from({length:n+1},(_,i)=>{const x=(i/n*2-1);return [x*k*w,hy+q+1.6*x*x]});
  S.fringe(c,ln(op.frgW||6.4,10,.2),0,L*.84,mix(hb,col.shade,.5),sd+4);S.fringe(c,ln((op.frgW||6.4)*.76,7,-.4),0,L*.64,mix(hb,col.light,.5),sd+9);}};
for(const id in OPS){const op=OPS[id],xs=op.frg||op.earHair||op.earHair2||op.beard||op.boss||op.mr;S.HEADS[id]=steppeSide(op);S.HEADS_FRONT[id]=steppeFront(op);
 if(xs){const a=S.HEADS[id],b=S.HEADS_FRONT[id],a2=extraSide(op),b2=extraFront(op);S.HEADS[id]=(...q)=>{a(...q);a2(...q);};S.HEADS_FRONT[id]=(...q)=>{b(...q);b2(...q);};}}
S.HEAD_OPS=OPS;// ST14: Kopfwerte je Rasse zum Nachsehen (Test, Editor)

// Fell: Chianina porzellanweiß mit schwarzer Haut (Flotzmaul, Augenrand, Quaste, Klauen); die Stiere sind an Hals und Schulter etwas grauer
S.COATS.chianina=[
 {id:'porcellana',name:'Porcelain White',w:6,base:'#e6e1d4',light:'#f5f2e8',shade:'#bfb8a8',dark:'#958d7e',fore:'#c9c4b9',ring:'#3b3634',muzzle:'#2a2624',nose:'#0e0c0b',horn:'#ddd3b8',hornTip:'#1d1814',eye:'#1a120c',tuft:'#1c1917',hoof:'#1c1815'},
 {id:'grigiastro',name:'Off-White',w:2,base:'#dcd6c8',light:'#efebe0',shade:'#b4ad9c',dark:'#8a8273',fore:'#bdb7aa',ring:'#3b3634',muzzle:'#2a2624',nose:'#0e0c0b',horn:'#d8cdb0',hornTip:'#1d1814',eye:'#1a120c',tuft:'#1c1917',hoof:'#1c1815'}];
// Maremmana: grau, Stier mit fast schwarzer Vorderhand und hellerer Hinterhand, schwarzes Flotzmaul; Hörner hell mit dunkler Spitze
S.COATS.maremmana=[
 {id:'grigio',name:'Grey',w:5,base:'#a5a299',light:'#c6c3ba',shade:'#7c7972',dark:'#54514d',fore:'#3a3836',ring:'#34312f',muzzle:'#211e1c',nose:'#0c0b0a',horn:'#dcd0b2',hornTip:'#1b1612',eye:'#1a120c',tuft:'#1d1a18',hoof:'#1d1916'},
 {id:'chiaro',name:'Pale Grey',w:2,base:'#bcb9b0',light:'#d8d5cc',shade:'#8f8c84',dark:'#625f5a',fore:'#4a4845',ring:'#34312f',muzzle:'#211e1c',nose:'#0c0b0a',horn:'#dcd0b2',hornTip:'#1b1612',eye:'#1a120c',tuft:'#1d1a18',hoof:'#1d1916'},
 {id:'ferro',name:'Iron Grey',w:1,base:'#878580',light:'#a8a6a0',shade:'#62605c',dark:'#42403d',fore:'#2e2c2b',ring:'#2a2826',muzzle:'#1c1a19',nose:'#0b0a09',horn:'#d6caab',hornTip:'#1b1612',eye:'#1a120c',tuft:'#181615',hoof:'#1b1715'}];
// Ungarisches Steppenrind: silbergrau, Stier an Hals, Schultern und um die Augen rauchig dunkel; sehr lange helle Hörner mit schwarzer Spitze
S.COATS.hungrey=[
 {id:'ezust',name:'Silver Grey',w:5,base:'#c2bfb7',light:'#dfdcd4',shade:'#99968f',dark:'#6c6964',fore:'#6a6864',ring:'#2e2b29',muzzle:'#24211f',nose:'#0d0b0a',horn:'#e3d9c0',hornTip:'#16120f',eye:'#1a120c',tuft:'#1f1c1a',hoof:'#1e1a17'},
 {id:'hamu',name:'Ash Grey',w:2,base:'#aeaba3',light:'#ccc9c1',shade:'#85827c',dark:'#5c5955',fore:'#5a5855',ring:'#2a2725',muzzle:'#211e1c',nose:'#0c0b0a',horn:'#e0d5ba',hornTip:'#16120f',eye:'#1a120c',tuft:'#1c1a18',hoof:'#1c1815'}];
// ST12 Camargue: tiefschwarz, kurz und glänzend (Lichter kühl), selten sehr dunkles Braun; Hörner hell mit dunkler Spitze
S.COATS.camargue=[
 {id:'negre',name:'Black',w:8,base:'#221f1e',light:'#45423f',shade:'#171514',dark:'#0c0b0a',muzzle:'#2c2827',nose:'#0a0909',horn:'#e4dac0',hornTip:'#1a1512',eye:'#1a110b',tuft:'#0d0c0b',hoof:'#13110f'},
 {id:'brun',name:'Black-Brown',w:1,base:'#2f2420',light:'#54433a',shade:'#201814',dark:'#100c0a',muzzle:'#2e2724',nose:'#0b0908',horn:'#e2d6b9',hornTip:'#1a1512',eye:'#1a110b',tuft:'#100c0a',hoof:'#15110e'}];
// ST12 Kangayam: Stier grau mit fast schwarzem Kopf, Nacken, Buckel und Vorderhand, der Ochse hell grauweiß; schwarze Haut an Maul, Augen und Quaste
S.COATS.kangayam=[
 {id:'mayilai',name:'Grey',w:5,base:'#b2afa8',light:'#d0cdc6',shade:'#8a8781',dark:'#5e5c58',fore:'#3a3836',ring:'#2c2a28',muzzle:'#1f1d1c',nose:'#0b0a09',horn:'#3c3530',hornTip:'#161210',eye:'#1a120c',tuft:'#141312',hoof:'#1a1714'},
 {id:'velai',name:'Grey-White',w:3,base:'#cdcac3',light:'#e6e3dc',shade:'#a29f98',dark:'#75726d',fore:'#4a4845',ring:'#2c2a28',muzzle:'#1f1d1c',nose:'#0b0a09',horn:'#423a33',hornTip:'#161210',eye:'#1a120c',tuft:'#141312',hoof:'#1a1714'}];
// ST13 Ankole-Watusi: tief rotbraun, je Tier oft weiß gesprenkelt oder mit weißen Platten; Hörner hell mit dunkler Spitze
S.COATS.watusi=[
 {id:'nyamuzi',name:'Deep Red',w:4,base:'#6e2f1f',light:'#93503a',shade:'#4c1f15',dark:'#26100a',fore:'#5a2418',muzzle:'#2e1f1a',nose:'#0e0a08',horn:'#e3d6b6',hornTip:'#3a2a1e',eye:'#1a110b',tuft:'#1c100b',hoof:'#1a1310'},
 {id:'enkondo',name:'Red, White-Speckled',w:3,pattern:'spots',base:'#6e2f1f',light:'#93503a',shade:'#4c1f15',dark:'#26100a',spot:'#e8e0d2',muzzle:'#2e1f1a',nose:'#0e0a08',horn:'#e3d6b6',hornTip:'#3a2a1e',eye:'#1a110b',tuft:'#1c100b',hoof:'#1a1310'},
 {id:'ebihogo',name:'Red and White',w:2,pattern:'patches',base:'#7a3523',light:'#9c583f',shade:'#552418',dark:'#2a120b',spot:'#ece5d8',muzzle:'#2e1f1a',nose:'#0e0a08',horn:'#e3d6b6',hornTip:'#3a2a1e',eye:'#1a110b',tuft:'#1c100b',hoof:'#1a1310'}];
// ST13 Texas-Langhorn: gescheckt und gesprenkelt in Rot, Weiß, Schwarz und Falb, kein Tier wie das andere (Lage der Platten aus dem Zufall des Tiers)
S.COATS.longhorn=[
 {id:'redpied',name:'Red and White',w:4,pattern:'patches',base:'#8a3e24',light:'#ad6142',shade:'#612a18',dark:'#2c140b',spot:'#ebe3d4',muzzle:'#7a5646',nose:'#2a1d17',horn:'#e6dcc0',hornTip:'#5a4636',eye:'#1a110b',tuft:'#2a1a12',hoof:'#211813'},
 {id:'whitespeck',name:'White, Red-Speckled',w:2,pattern:'spots',base:'#e3dacb',light:'#f2ece1',shade:'#bdb2a1',dark:'#8c8172',spot:'#8a3e24',muzzle:'#a68a78',nose:'#2a1d17',horn:'#e6dcc0',hornTip:'#5a4636',eye:'#1a110b',tuft:'#6a3420',hoof:'#211813'},
 {id:'blackpied',name:'Black and White',w:2,pattern:'patches',base:'#26211e',light:'#48403a',shade:'#191614',dark:'#0d0b0a',spot:'#e8e1d4',muzzle:'#3a332e',nose:'#0c0a09',horn:'#e6dcc0',hornTip:'#5a4636',eye:'#1a110b',tuft:'#100d0b',hoof:'#171310'},
 {id:'dun',name:'Dun',w:2,base:'#b0895a',light:'#cba87a',shade:'#8a6a43',dark:'#4f3c26',muzzle:'#3c2f24',nose:'#140f0b',horn:'#e6dcc0',hornTip:'#5a4636',eye:'#1a110b',tuft:'#3a2a1c',hoof:'#211813'}];
// ST14 Brahman: hellgrau, beim Stier Nacken, Buckel und Vorderhand dunkelgrau; selten rot; schwarze Haut, kurze dunkle Hörner
S.COATS.brahman=[
 {id:'grey',name:'Light Grey',w:6,base:'#c4c1ba',light:'#dedbd4',shade:'#9b9892',dark:'#6c6a66',fore:'#5e5c59',ring:'#3a3836',muzzle:'#2a2827',nose:'#0d0c0b',horn:'#4a423a',hornTip:'#1a1612',eye:'#1a120c',tuft:'#1a1918',hoof:'#1c1916'},
 {id:'red',name:'Red',w:2,base:'#9a4a2c',light:'#bb6c4c',shade:'#70331e',dark:'#3a1a0f',fore:'#5e2a18',ring:'#3a221a',muzzle:'#3a2a24',nose:'#120c0a',horn:'#4a423a',hornTip:'#1a1612',eye:'#1a120c',tuft:'#2a160e',hoof:'#1f1713'}];
// ST14 Zwergzebu: grau, rot, schwarz oder gescheckt (Tier-Zufall)
S.COATS.minizebu=[
 {id:'grey',name:'Grey',w:3,base:'#9d9a94',light:'#bcb9b3',shade:'#77746f',dark:'#4c4a47',fore:'#55524f',muzzle:'#2a2827',nose:'#0d0c0b',horn:'#3e3732',hornTip:'#171310',eye:'#1a120c',tuft:'#1a1918',hoof:'#1c1916'},
 {id:'red',name:'Red',w:3,base:'#8c4428',light:'#ae6646',shade:'#65301b',dark:'#33170d',muzzle:'#3a2a24',nose:'#120c0a',horn:'#3e3732',hornTip:'#171310',eye:'#1a120c',tuft:'#2a160e',hoof:'#1f1713'},
 {id:'black',name:'Black',w:2,base:'#2a2624',light:'#4a4440',shade:'#1c1918',dark:'#0e0c0b',muzzle:'#383230',nose:'#0b0909',horn:'#3e3732',hornTip:'#171310',eye:'#1a120c',tuft:'#0f0d0c',hoof:'#151210'},
 {id:'pied',name:'Pied',w:2,pattern:'patches',base:'#8c4428',light:'#ae6646',shade:'#65301b',dark:'#33170d',spot:'#e6dfd2',muzzle:'#3a2a24',nose:'#120c0a',horn:'#3e3732',hornTip:'#171310',eye:'#1a120c',tuft:'#2a160e',hoof:'#1f1713'}];
// ST15 Hochlandrind: rotes Zottelfell, im Tier-Zufall selten schwarz, gelb oder graubraun; helle Hörner mit dunkler Spitze, rosiges bis braunes Maul
S.COATS.highland=[
 {id:'red',name:'Red',w:6,base:'#a4552a',light:'#cb7f47',shade:'#743818',dark:'#40200f',muzzle:'#a87a66',nose:'#3a221a',horn:'#e4d9bd',hornTip:'#4a382a',eye:'#1a110b',tuft:'#8a4420',hoof:'#2a1f18'},
 {id:'yellow',name:'Yellow',w:2,base:'#c69a5c',light:'#e2bf86',shade:'#97713e',dark:'#5a4122',muzzle:'#a87a66',nose:'#3a221a',horn:'#e4d9bd',hornTip:'#4a382a',eye:'#1a110b',tuft:'#b08448',hoof:'#2a1f18'},
 {id:'black',name:'Black',w:1,base:'#2e2824',light:'#53493f',shade:'#1e1a17',dark:'#100d0c',muzzle:'#3a322e',nose:'#0d0b0a',horn:'#e0d4b6',hornTip:'#3a2d22',eye:'#1a110b',tuft:'#1c1815',hoof:'#171310'},
 {id:'dun',name:'Dun',w:1,base:'#8c7a66',light:'#b09d86',shade:'#655746',dark:'#3a3127',muzzle:'#5c4c42',nose:'#1c1512',horn:'#e0d4b6',hornTip:'#3a2d22',eye:'#1a110b',tuft:'#75654f',hoof:'#211a15'}];
// ST15 Yak: schwarzbraun mit hellem Maulring, selten braun oder schwarz mit weißen Platten; graue Hörner mit dunkler Spitze
S.COATS.yak=[
 {id:'blackbrown',name:'Black-Brown',w:6,base:'#402817',light:'#694a30',shade:'#29190d',dark:'#150d08',mring:'#b7a896',muzzle:'#6d6259',nose:'#15100d',horn:'#a39a88',hornTip:'#2a2520',eye:'#1a110b',tuft:'#22140a',hoof:'#171310'},
 {id:'brown',name:'Brown',w:2,base:'#5e4230',light:'#886549',shade:'#402b1e',dark:'#21150e',mring:'#bfae98',muzzle:'#6d6259',nose:'#15100d',horn:'#a39a88',hornTip:'#2a2520',eye:'#1a110b',tuft:'#38261b',hoof:'#1a1410'},
 {id:'pied',name:'Black and White',w:1,pattern:'patches',base:'#332a25',light:'#5a4c42',shade:'#231c18',dark:'#120e0c',spot:'#ddd5c7',mring:'#c4b8a8',muzzle:'#7a6e64',nose:'#15100d',horn:'#a39a88',hornTip:'#2a2520',eye:'#1a110b',tuft:'#d6cdbe',hoof:'#171310'}];
// ST16 Wasserbüffel: schiefergrau, fast nackt, helle Strümpfe und heller Kehlstreif; flache dunkle Sichelhörner
S.COATS.waterbuffalo=[
 {id:'slate',name:'Slate Grey',w:6,base:'#57524e',light:'#7c766f',shade:'#3e3a37',dark:'#24211f',sock:'#8f877c',band:'#9c9488',muzzle:'#37322f',nose:'#100e0d',horn:'#4c463f',hornTip:'#1d1a17',eye:'#1a110b',tuft:'#2a2624',hoof:'#1c1916'},
 {id:'black',name:'Black',w:2,base:'#3a3633',light:'#5d5853',shade:'#282523',dark:'#161413',sock:'#746d64',band:'#837b70',muzzle:'#2a2624',nose:'#0d0b0a',horn:'#443e38',hornTip:'#191613',eye:'#1a110b',tuft:'#1c1917',hoof:'#181513'}];
// ST16 Kaffernbüffel: schwarz, alte Stiere fast kahl und narbig; graubrauner Hornschild
S.COATS.cape=[
 {id:'scarred',name:'Black, Scarred',w:4,pattern:'scars',base:'#2e2a27',light:'#544d46',shade:'#1f1c1a',dark:'#100e0d',muzzle:'#26221f',nose:'#0a0908',horn:'#5f574c',hornTip:'#1e1a16',eye:'#1a0e08',tuft:'#12100e',hoof:'#171412'},
 {id:'black',name:'Black',w:3,base:'#272321',light:'#4a433d',shade:'#1a1716',dark:'#0d0c0b',muzzle:'#221e1c',nose:'#0a0908',horn:'#565046',hornTip:'#1b1714',eye:'#1a0e08',tuft:'#100e0c',hoof:'#151210'},
 {id:'rust',name:'Black-Brown',w:1,base:'#3a2c24',light:'#61493b',shade:'#281d17',dark:'#140e0b',muzzle:'#28211d',nose:'#0b0908',horn:'#5f574c',hornTip:'#1e1a16',eye:'#1a0e08',tuft:'#17110d',hoof:'#171412'}];
// ST17 Wisent: dunkelbraun, Vorderhand und Bart dunkler; heller Maulring
S.COATS.wisent=[
 {id:'brown',name:'Dark Brown',w:5,base:'#5f3f26',light:'#86603f',shade:'#432a17',dark:'#24140a',wool:'#4a2e1a',mring:'#8a7058',muzzle:'#3a3029',nose:'#0f0b09',horn:'#3c342c',hornTip:'#171310',eye:'#1a110b',tuft:'#24150c',hoof:'#1a1512'},
 {id:'umber',name:'Umber',w:2,base:'#6d4a2c',light:'#967049',shade:'#4d321c',dark:'#2a190c',wool:'#553620',mring:'#947a60',muzzle:'#3a3029',nose:'#0f0b09',horn:'#3c342c',hornTip:'#171310',eye:'#1a110b',tuft:'#2a190e',hoof:'#1a1512'}];
// ST17 Bison: Rumpf braun, im Sommer hell ausgeblichen; fast schwarze Wolle an Kopf, Bart, Hals, Buckel und Vorderbeinen
S.COATS.bison=[
 {id:'brown',name:'Dark Brown',w:4,base:'#63432a',light:'#8c6745',shade:'#452c19',dark:'#1f1209',wool:'#352013',muzzle:'#2c2420',nose:'#0c0908',horn:'#37302a',hornTip:'#15110e',eye:'#1a110b',tuft:'#1c110a',hoof:'#171310'},
 {id:'bleached',name:'Sun-Bleached',w:3,base:'#8c6843',light:'#b59066',shade:'#65482c',dark:'#2c1b0e',wool:'#3e2717',muzzle:'#2c2420',nose:'#0c0908',horn:'#37302a',hornTip:'#15110e',eye:'#1a110b',tuft:'#22150c',hoof:'#171310'}];
// ST17 Gaur: schwarzbraun glänzend, weiße Strümpfe an allen vier Beinen, helle Stirn; gelbe Hörner mit schwarzer Spitze
S.COATS.gaur=[
 {id:'black',name:'Black-Brown',w:5,base:'#33241a',light:'#5f4632',shade:'#21160f',dark:'#110b07',sock:'#d8ccb4',brow:'#a08c70',muzzle:'#5a4e44',nose:'#120d0a',horn:'#cdb974',hornTip:'#17130f',eye:'#1a110b',tuft:'#170f0a',hoof:'#1c1613'},
 {id:'brown',name:'Dark Brown',w:2,base:'#452e1e',light:'#745438',shade:'#2e1d12',dark:'#180e08',sock:'#d2c4a8',brow:'#a89274',muzzle:'#5a4e44',nose:'#120d0a',horn:'#cdb974',hornTip:'#17130f',eye:'#1a110b',tuft:'#1d120b',hoof:'#1c1613'}];
// ST18 Auerochse: schwarz mit hellem Aalstrich und hellem Maulring, selten schwarzbraun; helle Hörner mit dunkler Spitze
S.COATS.aurochs=[
 {id:'black',name:'Black',w:6,base:'#272120',light:'#4c423b',shade:'#1a1615',dark:'#0d0b0a',stripe:'#a08a68',mring:'#c9bda8',muzzle:'#2c2624',nose:'#0a0908',horn:'#e2d6b8',hornTip:'#1a1511',eye:'#1a0e08',tuft:'#100d0c',hoof:'#151210'},
 {id:'blackbrown',name:'Black-Brown',w:2,base:'#3a2a20',light:'#624a38',shade:'#271b14',dark:'#140d09',stripe:'#b0926a',mring:'#c9bda8',muzzle:'#2e2723',nose:'#0b0908',horn:'#e2d6b8',hornTip:'#1a1511',eye:'#1a0e08',tuft:'#19110c',hoof:'#171310'}];
// ST18 Riesenbison: dunkelbraun, Vorderhand dunkler, graue Hörner mit schwarzer Spitze
S.COATS.latifrons=[
 {id:'brown',name:'Dark Brown',w:5,base:'#54371f',light:'#7c593a',shade:'#3a2413',dark:'#1c1008',wool:'#341f11',muzzle:'#2c2420',nose:'#0c0908',horn:'#8a7d68',hornTip:'#1a1612',eye:'#1a110b',tuft:'#1c110a',hoof:'#171310'},
 {id:'tawny',name:'Tawny',w:2,base:'#7a5734',light:'#a37d54',shade:'#573b21',dark:'#28180c',wool:'#422a18',muzzle:'#2c2420',nose:'#0c0908',horn:'#8a7d68',hornTip:'#1a1612',eye:'#1a110b',tuft:'#22150c',hoof:'#171310'}];
// ST18 Pelorovis: schwarzbraun, fast nackt; riesige graubraune Hörner mit dunkler Spitze
S.COATS.pelorovis=[
 {id:'blackbrown',name:'Black-Brown',w:5,base:'#392c24',light:'#624f41',shade:'#271d17',dark:'#140e0b',muzzle:'#2a231f',nose:'#0c0a08',horn:'#7a6d5a',hornTip:'#1f1a16',eye:'#1a0e08',tuft:'#17110d',hoof:'#181411'},
 {id:'scarred',name:'Grey-Brown, Scarred',w:2,pattern:'scars',base:'#4a3f36',light:'#776759',shade:'#342b24',dark:'#1b1511',muzzle:'#2e2723',nose:'#0c0a08',horn:'#7a6d5a',hornTip:'#1f1a16',eye:'#1a0e08',tuft:'#1d1612',hoof:'#181411'}];
})();
