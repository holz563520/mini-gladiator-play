'use strict';
// =====================================================================================================
// ARENA THEORY · KATZEN: Köpfe und Fell je Sorte (gehört zu dist/katze.js, eigenständige Testversion)
// Jede Sorte trägt hier ihren Kopfzeichner (KATZE.HEADS) und ihre Fellfarben (KATZE.COATS) ein.
// Kopf im eigenen Rahmen: Mitte des Schädels bei 0,0, Schnauze zeigt nach +x, oben ist -y. Die Mähne zeichnet katze.js vor dem Kopf.
// =====================================================================================================
(()=>{
const K=window.KATZE,{rr,poly,disk,seg}=K.prim,mix=K.mix;

// ---------------------------------------------------------------- Löwe (Bauart A): großer Schädel, gerader Nasenrücken, stumpfe breite Schnauze,
// kräftiges helles Kinn, runde Ohren weit hinten, bernsteinfarbene Augen
// Mimik (o.f aus katze.js, KA2): blink Auge zu · ear -1 angelegt … +1 gespitzt · mouth Unterkiefer klappt auf (dreht um das Kiefergelenk) ·
// lip Oberlippe hochgezogen (Zahnfleisch, Schneidezähne, Eckzahn) · nose Falten auf dem Nasenrücken · tongue Zunge schiebt sich vor
const F0={mouth:0,lip:0,ear:0,blink:0,nose:0,tongue:0};
K.HEADS.lion=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,e=SH.ear,sn=SH.snout,f=o.f||F0,tip=5.6+7*sn,line='#2a1c16',zahn='#f4eedc';
 const eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),ex=-2.3*eb+.5*ef,ey=2.6*eb-.7*ef,er=1-.22*eb,lip=f.lip||0,lu=lip*1.3;
 // Drohen (Thomas 01.12.2026): Grundblick finster, beim Zähnezeigen und Brüllen Brauen tief und schräg, Augen schmal, Eckzähne lang
 const mn=Math.min(1,.3+Math.max(lip,(f.mouth||0)*.85,eb*.6)),fang=Math.max(f.mouth||0,lip*.8);
 const al=(f.mouth||0)*.78,ca=Math.cos(al),sa=Math.sin(al),HX=1.2,HY=3.4,J=(x,y)=>[HX+(x-HX)*ca-(y-HY)*sa,HY+(x-HX)*sa+(y-HY)*ca];
 disk(c,-3.8+ex,-6.6+ey,2.5*e*er,mix(dark,shade,.5));// fernes Ohr
 // Rachen und Zunge (nur bei offenem Maul), dann der Unterkiefer mit hellem Kinn und unterem Eckzahn
 if(al>.04){poly(c,[[2.5,2.4],[tip-.6,1.6],J(tip-.8,2.4),J(2.5,3.6)],'#5a1a1c');
  if(al>.25)poly(c,[J(3.5,2.5),J(tip-3.2,1.6),J(tip-2.4+(f.tongue||0)*1.4,2.3),J(3.5,3.3)],'#c0626a');}
 poly(c,[J(.5,3.2),J(tip-6.2,2.7),J(tip-2.2,2.3),J(tip-.3,1.7),J(tip-.5,3.3),J(tip-2.4,4.7),J(5.5,5.7),J(0,6.6),[-3,5.4]],base);
 poly(c,[J(tip-6.4,3.1),J(tip-2.2,2.3),J(tip-.3,1.7),J(tip-.5,3.3),J(tip-2.4,4.7),J(tip-6,4.6)],mix(mz,shade,.3));
 if(al>.12||lip>.3){const q=J(tip-2.9,2.3),L2=1.9+1.3*fang;rr(c,q[0]-.2,q[1]-L2+.2,1.4,L2,zahn);if(al>.3)for(let i=0;i<3;i++){const z=J(tip-1.2-i*.55,2);rr(c,z[0],z[1]-.6,.45,.7,zahn);}const r=J(tip-5.4,2.6);if(al>.35)poly(c,[[r[0],r[1]],[r[0]+1.2,r[1]],[r[0]+.6,r[1]-1.1]],zahn);}// unterer Eckzahn, Schneidezähne, Reißzahn
 disk(c,0,0,7.2,base);disk(c,1.6,2.2,5.6,base);// Schädel, Backe
 // Profil des Oberkopfs: Stirn, gerader Nasenrücken, stumpfe Schnauze bis zur Maulspalte
 poly(c,[[-2,-7],[2.6,-7.1],[5.4,-5.9],[tip-2.2,-3.9],[tip-.2,-3.1],[tip+.3,-1.4],[tip+.1,1.4],[tip-2.2,2.3],[tip-6.2,2.7],[3,4.2],[-4,5]],base);
 poly(c,[[5.2,-5.8],[tip-2.2,-3.9],[tip-2.5,-2.9],[4.8,-4.7]],mix(base,shade,.5));// Nasenrücken dunkler
 // Zahnfleisch, Schneidezähne und oberer Eckzahn: sichtbar, wenn die Lippe hochgezogen oder das Maul offen ist
 if(lip>.2||al>.2){const L1=2.7+1.6*fang;rr(c,tip-5.8,1.3-lu*.4,5,1.2,'#8a3a36');rr(c,tip-5.4,2-lu*.3,3.2,.9,zahn);poly(c,[[tip-2.3,1.5-lu*.3],[tip-.7,1.5-lu*.3],[tip-1.2,1.5-lu*.3+L1],[tip-1.6,1.5-lu*.3+L1+.3]],zahn);poly(c,[[tip-5,2-lu*.3],[tip-3.6,2-lu*.3],[tip-4.3,3.3-lu*.3]],zahn);}// oberer Eckzahn spitz und lang, Reißzahn
 // helle Schnauze: ihr unterer Rand ist die Oberlippe, sie hebt sich beim Zähnezeigen
 poly(c,[[tip-5.8,-1],[tip-1.8,-2.4],[tip+.2,-1.3],[tip+.1,1.2-lu],[tip-2.2,2.2-lu],[tip-6.2,2.6-lu*.5],[tip-7.2,1.6]],mz);
 seg(c,tip-.1,1.4-lu,tip-2.2,2.3-lu,.5,line);seg(c,tip-2.2,2.3-lu,tip-6.2,2.7-lu*.5,.5,line);// Maulspalte
 poly(c,[[tip-2,-3.7],[tip-.1,-3],[tip+.45,-1.3],[tip-1,-1.15]],col.nose);// Nasenspiegel
 if((f.nose||0)>.3){const w=mix(base,shade,.85);seg(c,tip-3.2,-3.5,tip-4.1,-2,.4,w);seg(c,tip-4.8,-4.1,tip-5.6,-2.6,.4,w);}// Falten auf dem Nasenrücken
 for(let i=0;i<3;i++)rr(c,tip-2.6-i*1.25,.1+i*.3-lu*.6,.6,.5,'#6a5038');// Tasthaarpunkte
 seg(c,tip-3,.6-lu*.6,tip-9,2.6-lu*.3,.3,'#f1eada');seg(c,tip-3.4,.2-lu*.6,tip-9,.4-lu*.3,.3,'#f1eada');// Schnurrhaare
 poly(c,[[3.2,-2.1],[6.4,-2.6],[6.2,-1.3],[3.8,-1]],mix(base,mz,.5));// heller Fleck unterm Auge
 // Auge: dunkle Höhle, bernsteinfarbene Iris, Pupille vorn; darüber die Braue als dunkle Zeile (senkt sich beim Drohen)
 rr(c,3.4,-4.2,3,2.2,'#20160f');if(f.blink<.5){const sq=.55*mn;rr(c,3.6,-3.9+sq,1.6,1.2-sq,col.eye);rr(c,5,-3.9+sq,1,1.2-sq,'#120c08');}
 poly(c,[[2.4,-5.6+.3*mn],[5,-5.2+.9*mn],[7,-4.4+1.5*mn],[7,-3.6+1.5*mn],[4.8,-4.3+.9*mn],[2.4,-4.6+.3*mn]],mix(dark,shade,.35));// Braue: schräg nach vorn unten, tiefer beim Drohen
 disk(c,-2+ex,-6.9+ey,2.9*e*er,base);disk(c,-1.9+ex,-6.6+ey,1.7*e*er,mix(mz,shade,.55));// nahes Ohr
 seg(c,-3.9+ex,-8.6+ey+eb,-4.6+ex,-5.6+ey,.9*e,mix(dark,'#000000',.2));// schwarzer Rand hinten am Ohr
 if(col.earTip)disk(c,-2.5+ex,-8.9+ey+eb*.6,1.25*e*er,col.earTip);// schwarze Ohrspitze (Kaplöwe, KA18; nur wenn das Fell sie hat)
};

// Löwe von vorn (KA2b, für das Wenden über die Vorderansicht): breiter Schädel, runde Ohren links und rechts, breiter gerader Nasenrücken,
// zwei helle Schnurrhaarkissen, helles Kinn, bernsteinfarbene Augen. Die Mähne steht als Kranz dahinter (zeichnet katze.js).
// o.yaw -1…1: Schnauze, Nase und Augen rücken zu der Seite, in die der Kopf gerade schaut (Dreiviertelansicht), das ferne Ohr wird kleiner.
// o.pitch: Kopf gesenkt (negativ) schiebt die Schnauze tiefer. Mimik wie in der Seitenansicht (Maul, Lippe, Ohren, Blinzeln, Nasenfalten, Zunge).
K.HEADS_FRONT.lion=(c,D,SH,col,o)=>{const base=col.base,dark=col.dark,shade=col.shade,mz=col.muzzle,e=SH.ear,f=o.f||F0,m=f.mouth||0,lp=f.lip||0,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),line='#2a1c16',zahn='#f4eedc';
 const mn=Math.min(1,.3+Math.max(lp,m*.85,eb*.6)),fang=Math.max(m,lp*.8);// Drohen (01.12.2026)
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.2,ex=yw*2,dn=Math.max(0,Math.min(2,-(o.pitch||0)*4)),my=2.2+dn,pd=2.5+.5*SH.snout,h=m>=.03?1+5.4*m:0,lu=lp*1.1;
 const ear=sd=>{const far=sd*yw<0?1-.28*Math.abs(yw):1,x=sd*(5.7+1.5*eb)-yw*1.3,y=-6.3+2.4*eb-.5*ef;disk(c,x,y,2.9*e*far,base);disk(c,x-sd*.3,y+.5,1.7*e*far,mix(mz,shade,.55));rr(c,x+sd*1.6*e*far-.4,y-1.4,.9,2.2,mix(dark,'#000000',.2));if(col.earTip)disk(c,x+sd*.6*e*far,y-2*e*far,1.2*e*far,col.earTip);};
 ear(yw>0?-1:1);ear(yw>0?1:-1);// fernes Ohr zuerst
 poly(c,[[-5.8,-6.2],[5.8,-6.2],[8,-1.6],[7.6,3],[4.8,6.4],[-4.8,6.4],[-7.6,3],[-8,-1.6]],base);disk(c,0,-1,7.6,base);// Schädel und Backen
 poly(c,[[-7.2,3.6],[-4.6,6.4],[4.6,6.4],[7.2,3.6],[4.8,5.4],[-4.8,5.4]],mix(base,shade,.6));// Schatten unter den Backen
 poly(c,[[ex-2,-5],[ex+2,-5],[mx+2.3,my-2.2],[mx-2.3,my-2.2]],mix(base,shade,.4));// breiter Nasenrücken
 if((f.nose||0)>.3){const w=mix(base,shade,.9);rr(c,(ex+mx)/2-1.9,(my-7)/2,3.8,.5,w);rr(c,(ex+mx)/2-1.6,(my-7)/2+1.2,3.2,.5,w);}// Falten auf dem Nasenrücken
 for(const sd of [-1,1]){const x=ex+sd*3.6;poly(c,[[x-1.5,-1.9],[x+1.5,-1.9],[x+sd*1.2+1,-.5],[x+sd*1.2-1,-.5]],mix(base,mz,.5));}// helle Flecken unter den Augen
 // Unterkiefer mit hellem Kinn: klappt nach unten auf; darüber Rachen, Zunge und untere Eckzähne
 if(h){rr(c,mx-3,my+1,6,h+.6,'#5a1a1c');if(m>.25)rr(c,mx-1.6,my+1+h*.45,3.2,h*.6,'#c0626a');if(m>.5&&(f.tongue||0)>.3)rr(c,mx-1.2,my+1+h,2.4,1,'#c0626a');
  const L2=1.4+1.6*fang;rr(c,mx-2.8,my+h+.6-L2,1,L2,zahn);rr(c,mx+1.8,my+h+.6-L2,1,L2,zahn);if(m>.3)for(let i=0;i<4;i++)rr(c,mx-1.5+i*.8,my+h-.1,.5,.6,zahn);}// untere Eckzähne, Schneidezähne
 poly(c,[[mx-3.2,my+.8+h],[mx+3.2,my+.8+h],[mx+2.4,my+3.6+h],[mx-2.4,my+3.6+h]],mix(mz,shade,.25));rr(c,mx-1.8,my+1.6+h,3.6,1.4,mz);// Kinn
 // Zahnfleisch, Schneidezähne und obere Eckzähne: sichtbar, wenn die Lippe hochgezogen oder das Maul offen ist
 if(lp>.2||m>.2){rr(c,mx-2.8,my+.4-lu*.5,5.6,1.2+lu*.5,'#8a3a36');rr(c,mx-1.5,my+.9-lu*.3,3,.8,zahn);for(const x of [mx-2.9,mx+1.9]){const y=my+.6-lu*.3,L1=2.2+2*fang;poly(c,[[x,y],[x+1.1,y],[x+.7,y+L1],[x+.4,y+L1+.3]],zahn);}}// obere Eckzähne spitz und lang
 // helle Schnauze: zwei Schnurrhaarkissen, ihr unterer Rand ist die Oberlippe (hebt sich beim Zähnezeigen)
 disk(c,mx-2.3,my-.3-lu*.5,pd,mz);disk(c,mx+2.3,my-.3-lu*.5,pd,mz);
 poly(c,[[mx-2.3,my-2.6],[mx+2.3,my-2.6],[mx+1.1,my-.7],[mx-1.1,my-.7]],col.nose);// Nasenspiegel
 rr(c,mx-.3,my-.7,.6,1.5-lu*.5,line);if(!h&&lp<.2){rr(c,mx-2.4,my+.8,4.8,.5,line);}// Spalte unter der Nase, Maulspalte
 for(const sd of [-1,1]){for(let i=0;i<2;i++)rr(c,mx+sd*(1.9+i*1.2)-.3,my-.4+i*.4-lu*.5,.6,.5,'#6a5038');// Tasthaarpunkte, Schnurrhaare
  seg(c,mx+sd*3.4,my-.2-lu*.5,mx+sd*9.2,my+1.4-lu*.3,.3,'#f1eada');seg(c,mx+sd*3.6,my-.8-lu*.5,mx+sd*9.4,my-1-lu*.3,.3,'#f1eada');}
 // Augen: dunkle Höhle, bernsteinfarbene Iris, Pupille in der Mitte; darüber die Braue (senkt sich beim Drohen)
 for(const sd of [-1,1]){const x=ex+sd*3.7-1.3,sq=.6*mn;rr(c,x,-4,2.6,2,'#20160f');if(f.blink<.5){rr(c,x+.3,-3.7+sq,2,1.3-sq,col.eye);rr(c,x+.9+yw*.5,-3.7+sq,.8,1.3-sq,'#120c08');}
  const xi=sd<0?x+3:x-.4,xo=sd<0?x-.4:x+3,yi=-5.2+1.5*mn,yo=-5.4+.3*mn;poly(c,[[xo,yo],[xi,yi],[xi,yi+.9],[xo,yo+.9]],mix(dark,shade,.35));}// Brauen als finsteres V, innen tiefer beim Drohen
};

// Fell des Berberlöwen (Grundfarben der ersten Fassung vom Löwen aus 1.0, dist/lion.js: skin, shade, dark): graugelb, Mähne dunkel bis schwarz über Schultern, Brust und Bauch, heller ums Gesicht
K.COATS.barbary=[
 {id:'dark',name:'Dark-maned',w:5,base:'#b18a50',light:'#d9be8a',shade:'#7c582f',dark:'#49341f',muzzle:'#efe6d2',nose:'#3b2a22',mane:'#8c6b3d',maneDark:'#33261a',eye:'#c9962e',tuft:'#2a2018'},
 {id:'black',name:'Black-maned',w:3,base:'#ab8c60',light:'#d6c19a',shade:'#876c46',dark:'#544027',muzzle:'#ece3cf',nose:'#33241d',mane:'#5d4628',maneDark:'#1d1712',eye:'#c08f2c',tuft:'#1b1511'},
 {id:'tawny',name:'Tawny-maned',w:2,base:'#bd9a62',light:'#e0cba0',shade:'#977949',dark:'#60482b',muzzle:'#f1e9d6',nose:'#40302a',mane:'#aa8950',maneDark:'#5c4426',eye:'#d09c30',tuft:'#33261a'}];
// Fell der Löwen 2 (KA17), passend zu den Nahaufnahmen (KATZE_NAH Sorten masai, asiatic, tsavo). Massai-Löwe goldgelb, Mähne blond bis rostbraun
// (außen dunkler); Asiatischer Löwe gelbgrau mit kurzer, hellbrauner Mähne; Tsavo-Löwe blass sandgelb, die Stoppeln am Hals kaum dunkler als das Fell.
K.COATS.masai=[
 {id:'golden',name:'Golden',w:5,base:'#c49a58',light:'#e8d4a6',shade:'#9b7438',dark:'#5e4422',muzzle:'#f1e8d4',nose:'#4a3226',mane:'#9c7a46',maneDark:'#4a3520',eye:'#cf9a2e',tuft:'#2e2218'},
 {id:'blond',name:'Blond-maned',w:2,base:'#c9a263',light:'#ecdbb2',shade:'#a07c44',dark:'#634a28',muzzle:'#f3ebd8',nose:'#4a3226',mane:'#d2b277',maneDark:'#9c7a46',eye:'#d2a032',tuft:'#3a2a1c'},
 {id:'rust',name:'Rust-maned',w:3,base:'#c0955a',light:'#e6d1a4',shade:'#986f3a',dark:'#5a4022',muzzle:'#f1e8d4',nose:'#45302a',mane:'#a5683a',maneDark:'#5a3218',eye:'#cc962e',tuft:'#2a1c12'}];
K.COATS.asiatic=[
 {id:'greyish',name:'Greyish tawny',w:5,base:'#b39a6c',light:'#dccba4',shade:'#8c7448',dark:'#55452c',muzzle:'#eee6d4',nose:'#4a3228',mane:'#97794c',maneDark:'#5c472c',eye:'#c9962e',tuft:'#2c2218'},
 {id:'sandy',name:'Sandy',w:3,base:'#bb9e6a',light:'#e2d0a8',shade:'#957848',dark:'#5c4a2c',muzzle:'#f0e8d6',nose:'#4a3228',mane:'#a3865a',maneDark:'#6a5232',eye:'#cd9a30',tuft:'#30251a'}];
K.COATS.tsavo=[
 {id:'pale',name:'Pale sand',w:5,base:'#bd9b66',light:'#e4d2ae',shade:'#97784a',dark:'#5e4a2e',muzzle:'#f1e9d8',nose:'#4a3228',mane:'#a88a5a',maneDark:'#8a6e44',eye:'#d0a030',tuft:'#2e2318'},
 {id:'dusty',name:'Dusty',w:3,base:'#b49568',light:'#dccaa8',shade:'#8f744c',dark:'#594630',muzzle:'#eee6d6',nose:'#45302a',mane:'#9c8058',maneDark:'#7e6644',eye:'#c99a30',tuft:'#2a2016'}];
// Fell der Löwen 3 (KA18), passend zu den Nahaufnahmen (KATZE_NAH Sorten whitelion, cape). Weißer Löwe cremeweiß, Mähne heller als das Fell, rosa Nase,
// blaugraue (häufiger) oder goldene Augen, Schwanzquaste hellbraun. Kaplöwe gelbbraun, Mähne außen tiefschwarz, innen ein hellerer Kranz ums Gesicht,
// schwarze Quaste und Ohrspitzen (earTip).
K.COATS.whitelion=[
 {id:'blue',name:'Blue-eyed',w:5,base:'#e4dac2',light:'#f5efe2',shade:'#c6b99c',dark:'#968769',muzzle:'#f7f3ea',nose:'#d79e94',mane:'#efe7d2',maneDark:'#cdbf9e',eye:'#93abbb',tuft:'#a89676'},
 {id:'gold',name:'Golden-eyed',w:3,base:'#e7dbbd',light:'#f6efdf',shade:'#c9b996',dark:'#9a8865',muzzle:'#f7f2e8',nose:'#d4978c',mane:'#f0e6cc',maneDark:'#d0bf97',eye:'#c9a040',tuft:'#9c8866'}];
K.COATS.cape=[
 {id:'black',name:'Black-maned',w:6,base:'#b48a52',light:'#dcc192',shade:'#8a6436',dark:'#4a3420',muzzle:'#efe5d0',nose:'#33241c',mane:'#9a7646',maneDark:'#15110d',eye:'#c8922c',tuft:'#141010',earTip:'#15110d'},
 {id:'dusky',name:'Dusky',w:3,base:'#a9845a',light:'#d4bb94',shade:'#82623c',dark:'#463222',muzzle:'#ece2cd',nose:'#2e211b',mane:'#6e5232',maneDark:'#110e0b',eye:'#c28c2a',tuft:'#100d0b',earTip:'#110e0b'}];
// ---------------------------------------------------------------- Tiger (Bauart B, KA9). Echtes Tier: runder Kopf, kürzere Schnauze als der Löwe, weißer Backenbart, der seitlich
// und nach unten absteht, weiße Flecken über den Augen, weiße Schnauze und weißes Kinn, rosa Nase, gelbe Augen, schwarze Ohrrückseiten mit weißem Fleck,
// Streifen auf Stirn (Doppelbögen), an der Schläfe hinter dem Auge und quer über die Backen. Grundform und Mimik vom Löwenkopf (gleicher Kiefer, gleiche Zähne).
// Streifen leicht je Tier verschoben (D.seed), Farben aus dem Fell (col.pat). Backenbart: SH.ruff (Sibirischer Tiger größer).
const TS=new Map();
function tigerFace(D){const k=D.seed;let v=TS.get(k);if(v)return v;let a=(k^0x2545f491)>>>0;const r=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 v={fh:[r()*.6-.3,r()*.6-.3,r()*.5],ck:[r()*.8-.4,r()*.8-.4,r()],tp:r()*.6-.3};if(TS.size>400)TS.clear();TS.set(k,v);return v;}
function ruffSide(c,SH,col,s){const R=(SH.ruff??1)*s,w=col.muzzle,b=col.base,m=mix(col.light,col.base,.35);if(R<.05)return;
 // Backenbart hinter der Backe: Strähnen nach hinten unten, ausgefranst, außen orange, innen weiß
 poly(c,[[1.5,1],[-1.5,-1.6],[-5.8,-1],[-8.4-1.6*R,1],[-6.8-1.2*R,2.4],[-9-1.8*R,4],[-6.6-.8*R,5],[-7.8-1.4*R,7],[-4.6,6.8],[-4.6-.8*R,9+1.6*R],[-2,7.8],[.2,9.4+.8*R],[2.4,6.4]],b);
 poly(c,[[1.4,1.2],[-1.5,-.2],[-5,.6],[-7.2-1.2*R,2.6],[-5.2-.6*R,4],[-6.6-1*R,5.8],[-3.8,6],[-3.4-.6*R,8.2+1.2*R],[-1.2,7],[.6,8.6+.6*R],[2.2,6]],w);
 poly(c,[[-1.2,2],[-4.2,2.6],[-2,3.4]],m);}
K.HEADS.tiger=(c,D,SH,col,o)=>{const f=o.f||F0,e=SH.ear,P=col.pat||'#1b120c',w=col.muzzle,V=tigerFace(D);
 const eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),ex=-2.3*eb+.5*ef,ey=2.6*eb-.7*ef,er=1-.22*eb,lip=f.lip||0;
 ruffSide(c,SH,col,1);
 K.HEADS.lion(c,D,SH,col,o);
 // weißer Fleck über dem Auge, Braue darunter bleibt
 rr(c,2.6,-6.6+(lip>.5?.8:0),3.6,1.2,w);
 // Stirn: zwei, drei Bögen von der Stirnmitte nach hinten, dazu Striche über dem Auge
 for(let i=0;i<3;i++){const x=1.8-i*1.9+V.fh[i],y=-7.2+i*.3;seg(c,x,y,x-1.4,y+2.2-i*.3,.75,P);}
 seg(c,4.4,-7.2,5.4,-6.4,.6,P);
 // Schläfe: Streifen hinter dem Auge nach hinten
 seg(c,1.6,-3.6+V.tp,-2.2,-2.8+V.tp,.75,P);
 // Backen: zwei schräge Streifen von der Backe nach hinten unten in den Backenbart, ein dritter bei manchen Tieren
 for(let i=0;i<3;i++){if(i===2&&V.ck[2]<.5)continue;const y=.6+i*2.2+V.ck[i%2]*.4;seg(c,1-i*.6,y,-3.6-i*.9,y+2.4,.7,P);}
 // nahes Ohr neu: Rückseite schwarz mit weißem Fleck, innen hell
 const ox=-2+ex,oy=-6.9+ey,orr=2.9*e*er;disk(c,ox,oy,orr,P);disk(c,ox+.55,oy+.35,orr*.58,mix(w,col.shade,.35));disk(c,ox-.95*orr*.45,oy-.2,orr*.32,w);
};
K.HEADS_FRONT.tiger=(c,D,SH,col,o)=>{const f=o.f||F0,P=col.pat||'#1b120c',w=col.muzzle,b=col.base,V=tigerFace(D),R=SH.ruff??1;
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),ex=yw*2,lp=f.lip||0;
 // Backenbart links und rechts: weiße Strähnen nach außen unten, außen orange
 for(const sd of [-1,1]){const far=sd*yw<0?1-.3*Math.abs(yw):1,X=x=>sd*x*far-yw*.6;
  poly(c,[[X(5),-2.4],[X(8.6+1.6*R),-.6],[X(7.8+1.2*R),1.2],[X(9.6+2*R),2.8],[X(7.6+1*R),4.2],[X(8.6+1.4*R),6],[X(5.6),6.6],[X(5),7.8+R],[X(3),6.4]],b);
  poly(c,[[X(5.4),-.8],[X(7.6+1.2*R),.8],[X(6.8+.8*R),2.4],[X(8.2+1.4*R),4],[X(6.4+.6*R),5],[X(5.2),6.6+R*.6],[X(3.6),5.6]],w);
  seg(c,X(6.2),.6,X(9+1.4*R),2.6,.7,P);seg(c,X(5.8),3.4,X(8.4+1.2*R),5.2,.7,P);}// Streifen über den Backenbart
 K.HEADS_FRONT.lion(c,D,SH,col,o);
 for(const sd of [-1,1]){const x=ex+sd*3.7;rr(c,x-1.7,-6.4+(lp>.5?.8:0),3.4,1.2,w);// weiß über den Augen
  seg(c,x+sd*2.6,-3.6,x+sd*5.2,-2.4+V.tp,.7,P);seg(c,ex+sd*6.6,-.6,ex+sd*7.6,1.6,.65,P);}// Schläfe, Backe
 // Stirn: senkrechte Doppelbögen in der Mitte, kleine Striche zu den Seiten
 rr(c,ex-.4,-7.4,.8,2.4,P);for(const sd of [-1,1]){seg(c,ex+sd*1.3,-7.6,ex+sd*1.8,-5.4,.6,P);seg(c,ex+sd*(2.6+V.fh[0]),-7.4,ex+sd*3.6,-6.2,.55,P);}
};

// Fell der Tiger (KA9): Farben passend zu den Nahaufnahmen (KATZE_NAH Bauart B), pat = Streifenfarbe. Weißer Bengaltiger als seltene Fassung
// (braune Streifen, blaue Augen). Sibirischer Tiger heller, Streifen bräunlich.
K.COATS.bengal=[
 {id:'orange',name:'Orange',w:8,base:'#c8752e',light:'#f1e6d2',shade:'#9e5520',dark:'#5a2c10',muzzle:'#f4ece0',nose:'#c98c7e',mane:'#f1e6d2',maneDark:'#c8752e',eye:'#d8b234',tuft:'#17100b',pat:'#1b120c'},
 {id:'deep',name:'Deep orange',w:3,base:'#bd6526',light:'#efe0c8',shade:'#934a1a',dark:'#52260c',muzzle:'#f2e8da',nose:'#c08074',mane:'#efe0c8',maneDark:'#bd6526',eye:'#d3a62e',tuft:'#140d09',pat:'#160f0a'},
 {id:'white',name:'White',w:1,base:'#e8e0d0',light:'#f6f2ea',shade:'#c4b9a6',dark:'#8c8172',muzzle:'#f8f5ef',nose:'#d9a39a',mane:'#f6f2ea',maneDark:'#e8e0d0',eye:'#8fb3c9',tuft:'#3a2c22',pat:'#4a3a2e'}];
K.COATS.siberian=[
 {id:'pale',name:'Pale orange',w:6,base:'#cf8d4e',light:'#f3e9d8',shade:'#a86c34',dark:'#62401e',muzzle:'#f6f0e6',nose:'#c98c7e',mane:'#f3e9d8',maneDark:'#cf8d4e',eye:'#d2a83a',tuft:'#1e140c',pat:'#2a1a10'},
 {id:'winter',name:'Winter coat',w:3,base:'#d69c62',light:'#f6eee2',shade:'#b07a44',dark:'#6a4826',muzzle:'#f8f3ea',nose:'#cc9284',mane:'#f6eee2',maneDark:'#d69c62',eye:'#d4ab3e',tuft:'#22170e',pat:'#33200f'}];
// Fell der Tiger 3 (KA20), passend zu den Nahaufnahmen (KATZE_NAH Sorten southchina, indochinese, caspian). Südchinesischer Tiger leuchtend gelborange,
// Indochinesischer Tiger dunkler, Kaspischer Tiger rostig ocker mit braunen Streifen.
K.COATS.southchina=[
 {id:'bright',name:'Bright orange',w:6,base:'#c66d2c',light:'#f0e3cf',shade:'#9c5020',dark:'#56290e',muzzle:'#f4ebde',nose:'#c98c7e',mane:'#f0e3cf',maneDark:'#c66d2c',eye:'#d8b234',tuft:'#17100b',pat:'#1b120c'},
 {id:'yellow',name:'Tawny yellow',w:3,base:'#cc7c34',light:'#f2e6d2',shade:'#a35c24',dark:'#5a3010',muzzle:'#f5ede0',nose:'#c98c7e',mane:'#f2e6d2',maneDark:'#cc7c34',eye:'#dab838',tuft:'#18110b',pat:'#1c130c'}];
K.COATS.indochinese=[
 {id:'dark',name:'Dark orange',w:6,base:'#c06a2e',light:'#efe2ce',shade:'#985020',dark:'#552a10',muzzle:'#f2e9dc',nose:'#c08074',mane:'#efe2ce',maneDark:'#c06a2e',eye:'#d3a62e',tuft:'#140d09',pat:'#160f0a'},
 {id:'forest',name:'Forest dusk',w:3,base:'#b25e28',light:'#ebdcc6',shade:'#8a461a',dark:'#4c240c',muzzle:'#efe4d4',nose:'#b87a6e',mane:'#ebdcc6',maneDark:'#b25e28',eye:'#cfa02c',tuft:'#120c08',pat:'#140d09'}];
K.COATS.caspian=[
 {id:'rust',name:'Rusty ochre',w:6,base:'#c88a48',light:'#eee2cc',shade:'#a0682e',dark:'#5e3a18',muzzle:'#f4ece0',nose:'#c98c7e',mane:'#eee2cc',maneDark:'#c88a48',eye:'#d2a83a',tuft:'#2a1a0e',pat:'#3e2614'},
 {id:'winter',name:'Winter coat',w:4,base:'#d09a5c',light:'#f3e9d8',shade:'#a87642',dark:'#664422',muzzle:'#f7f1e6',nose:'#cc9284',mane:'#f3e9d8',maneDark:'#d09a5c',eye:'#d4ab3e',tuft:'#2e1e10',pat:'#45301a'}];
// Fell der Tiger 2 (KA19), passend zu den Nahaufnahmen (KATZE_NAH Sorten sumatran, bali, javan): alle drei dunkler als der Bengaltiger, der Bali-Tiger
// am dunkelsten.
K.COATS.sumatran=[
 {id:'dark',name:'Dark orange',w:6,base:'#ba642a',light:'#efe2cf',shade:'#924a1a',dark:'#50260e',muzzle:'#f2e9dc',nose:'#c08074',mane:'#efe2cf',maneDark:'#ba642a',eye:'#d6ac30',tuft:'#130c08',pat:'#150e09'},
 {id:'rust',name:'Rust red',w:3,base:'#b05a26',light:'#ecddc8',shade:'#88421a',dark:'#4a220c',muzzle:'#efe5d6',nose:'#b87a6e',mane:'#ecddc8',maneDark:'#b05a26',eye:'#d0a42c',tuft:'#110b07',pat:'#130c08'}];
K.COATS.bali=[
 {id:'deep',name:'Deep orange',w:6,base:'#b5602a',light:'#ecdcc6',shade:'#8e4618',dark:'#4e240c',muzzle:'#f0e6d8',nose:'#b87a6e',mane:'#ecdcc6',maneDark:'#b5602a',eye:'#d3a62e',tuft:'#120c08',pat:'#140d09'},
 {id:'umber',name:'Umber',w:3,base:'#a95824',light:'#e8d6be',shade:'#844016',dark:'#48200a',muzzle:'#ede1d0',nose:'#b07468',mane:'#e8d6be',maneDark:'#a95824',eye:'#cc9e2a',tuft:'#100a07',pat:'#120b08'}];
K.COATS.javan=[
 {id:'dark',name:'Dark orange',w:6,base:'#b8642c',light:'#ece0cc',shade:'#904a1c',dark:'#4e260e',muzzle:'#f0e7da',nose:'#bc7e72',mane:'#ece0cc',maneDark:'#b8642c',eye:'#d4a82e',tuft:'#130c08',pat:'#150e09'},
 {id:'smoky',name:'Smoky orange',w:3,base:'#ad6430',light:'#e8dcc8',shade:'#88481e',dark:'#48240e',muzzle:'#ede3d4',nose:'#b47a6e',mane:'#e8dcc8',maneDark:'#ad6430',eye:'#cea22c',tuft:'#120b08',pat:'#140d09'}];
// Fell der Urzeit 1 (KA23), passend zu den Nahaufnahmen (KATZE_NAH Sorten americancheetah, cavelion, ngandong). Amerikanischer Gepard einfarbig gelbbraun
// wie der Puma (dunkle Schwanzspitze, kein Muster); Höhlenlöwe graugelb (etwas dunkler als die Tabelle der Nahaufnahme, sonst verschwindet er im Sand der Arena) mit schwachen Streifen (pat nur wenig dunkler als das Fell); Ngandong-Tiger orange.
K.COATS.americancheetah=[
 {id:'tawny',name:'Tawny',w:5,base:'#c49a60',light:'#ead9bc',shade:'#9c7440',dark:'#5e4424',muzzle:'#f3ebdc',nose:'#c08070',mane:'#ead9bc',maneDark:'#c49a60',eye:'#cfa840',tuft:'#2e2014'},
 {id:'sand',name:'Prairie sand',w:3,base:'#c8a774',light:'#ece0c8',shade:'#a07e4e',dark:'#62482a',muzzle:'#f4eee2',nose:'#c48676',mane:'#ece0c8',maneDark:'#c8a774',eye:'#cca844',tuft:'#33261a'}];
K.COATS.cavelion=[
 {id:'pale',name:'Grey tawny',w:5,base:'#b09a74',light:'#e2d6c0',shade:'#8a7656',dark:'#544634',muzzle:'#f0e9dc',nose:'#5a4030',mane:'#a08a66',maneDark:'#85704e',eye:'#d0a634',tuft:'#2e2418',pat:'#94805e'},
 {id:'steppe',name:'Steppe winter',w:3,base:'#bba886',light:'#e8decb',shade:'#968464',dark:'#5c4e3a',muzzle:'#f4eee4',nose:'#5e4434',mane:'#ab9776',maneDark:'#8e7a5a',eye:'#cca638',tuft:'#33281c',pat:'#a08e6e'}];
K.COATS.ngandong=[
 {id:'orange',name:'Orange',w:6,base:'#c27030',light:'#efe2ce',shade:'#9a5222',dark:'#562c10',muzzle:'#f3eadc',nose:'#c08474',mane:'#efe2ce',maneDark:'#c27030',eye:'#d6ae32',tuft:'#17100b',pat:'#1a110b'},
 {id:'deep',name:'Deep orange',w:3,base:'#b8652a',light:'#ecdcc6',shade:'#904a1c',dark:'#4e260e',muzzle:'#f0e6d8',nose:'#b87a6e',mane:'#ecdcc6',maneDark:'#b8652a',eye:'#d0a42c',tuft:'#140d09',pat:'#160f0a'}];
// Fell der Urzeit 2 und Mischlinge (KA24), passend zu den Nahaufnahmen (KATZE_NAH Sorten americanlion, tigon, liger). Amerikanischer Löwe rötlich
// gelbbraun ohne Muster; Tigon gelbbraun mit braunen Streifen; Liger sandgelb mit blassen Streifen (pat wenig dunkler als das Fell), etwas kräftiger als die Tabelle der Nahaufnahme (sonst verschwindet er im Sand der Arena).
K.COATS.americanlion=[
 {id:'tawny',name:'Reddish tawny',w:5,base:'#b9935e',light:'#e0cda8',shade:'#946f40',dark:'#5a4222',muzzle:'#f0e6d2',nose:'#4a3226',mane:'#a07c4a',maneDark:'#7a5c36',eye:'#cf9a2e',tuft:'#2e2218'},
 {id:'dun',name:'Prairie dun',w:3,base:'#bf9c6a',light:'#e4d4b4',shade:'#98784a',dark:'#5e4828',muzzle:'#f2e9d8',nose:'#4e3628',mane:'#a6845a',maneDark:'#80623e',eye:'#cc9c34',tuft:'#30241a'}];
K.COATS.tigon=[
 {id:'tawny',name:'Tawny orange',w:5,base:'#c98a48',light:'#f0e2c6',shade:'#a0672c',dark:'#5e3a18',muzzle:'#f3eadb',nose:'#c08676',mane:'#f0e2c6',maneDark:'#c98a48',eye:'#cfa43a',tuft:'#2a1a0e',pat:'#4a2a16'},
 {id:'golden',name:'Golden',w:3,base:'#cf9854',light:'#f2e6ce',shade:'#a87434',dark:'#62401e',muzzle:'#f5ede0',nose:'#c48a7a',mane:'#f2e6ce',maneDark:'#cf9854',eye:'#d2a83e',tuft:'#2e1e10',pat:'#56341c'}];
K.COATS.liger=[
 {id:'sand',name:'Sandy gold',w:5,base:'#c09456',light:'#efe4cc',shade:'#9a743c',dark:'#5c4424',muzzle:'#f4ecdc',nose:'#4e3628',mane:'#b08c58',maneDark:'#94723e',eye:'#cfa43a',tuft:'#30241a',pat:'#9c7642'},
 {id:'pale',name:'Pale gold',w:3,base:'#c8a068',light:'#f2e9d6',shade:'#a2804a',dark:'#624c2c',muzzle:'#f6f0e4',nose:'#52382a',mane:'#b89662',maneDark:'#9a7a4a',eye:'#cca63e',tuft:'#33281c',pat:'#a6824e'}];
// ---------------------------------------------------------------- Leopard (Bauart C, KA10). Echtes Tier: großer, breiter, runder Kopf mit kurzer Schnauze,
// kleine runde Ohren mit schwarzer Rückseite und weißem Fleck, gelbgrüne Augen, weiße Schnauze und Kehle, schwarze Lippenlinie; dichte kleine Vollflecken auf Stirn,
// Scheitel, Schläfe und Backe, Reihen schwarzer Punkte an den Schnurrhaarwurzeln. Grundform und Mimik vom Löwenkopf (gleicher Kiefer, gleiche langen Eckzähne,
// finstere Braue beim Drohen; Rückmeldung Thomas 01.12.2026 „bedrohlich“). Flecken leicht je Tier verschoben (D.seed), Farbe aus dem Fell (col.pat).
// Schwarzer Panther: derselbe Kopf, die Flecken scheinen nur dunkel durch.
const LS=new Map();
function leoFace(D){const k=D.seed;let v=LS.get(k);if(v)return v;let a=(k^0x6a09e667)>>>0;const r=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const fh=[],ck=[],fr=[];
 for(let i=0;i<7;i++)fh.push([-4+6*r(),-6.6+2.8*r(),.38+.18*r()]);// Stirn und Scheitel (vor der Braue)
 for(let i=0;i<6;i++)ck.push([-4.4+5*r(),-2.2+4.2*r(),.42+.2*r()]);// Schläfe und Backe hinter dem Auge
 for(let i=0;i<7;i++)fr.push([(r()-.5)*7.4,-7.6+2.8*r(),.45+.2*r()]);// von vorn: Stirn
 v={fh:fh.filter(([x,y])=>!(x>1.8&&y>-5.8)),ck,fr:fr.filter(([x,y])=>Math.abs(x)>1||y<-6.4)};if(LS.size>400)LS.clear();LS.set(k,v);return v;}
K.HEADS.leopard=(c,D,SH,col,o)=>{const f=o.f||F0,e=SH.ear,P=col.pat||'#1e1610',w=col.muzzle,V=leoFace(D),sn=SH.snout,tip=5.6+7*sn,lu=(f.lip||0)*1.3;
 const eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),ex=-2.3*eb+.5*ef,ey=2.6*eb-.7*ef,er=1-.22*eb;
 K.HEADS.lion(c,D,SH,col,o);
 for(const [x,y,r] of V.fh)disk(c,x,y,r,P);for(const [x,y,r] of V.ck)disk(c,x,y,r,P);
 // nahes Ohr: klein und rund, Rückseite schwarz mit weißem Fleck, innen hell
 const ox=-2+ex,oy=-6.9+ey,orr=2.9*e*er;disk(c,ox,oy,orr,P);disk(c,ox+.55,oy+.35,orr*.58,mix(w,col.shade,.35));disk(c,ox-.95*orr*.45,oy-.2,orr*.32,w);
};
K.HEADS_FRONT.leopard=(c,D,SH,col,o)=>{const P=col.pat||'#1e1610',V=leoFace(D),yw=Math.max(-1,Math.min(1,o.yaw||0)),ex=yw*2;
 K.HEADS_FRONT.lion(c,D,SH,col,o);
 for(const [x,y,r] of V.fr)disk(c,ex+x,y,r,P);
 for(const sd of [-1,1]){disk(c,ex+sd*6.6,-.2,.55,P);disk(c,ex+sd*7.2,1.6,.5,P);disk(c,ex+sd*5.8,-2.4,.5,P);}// Backe und Schläfe
};
// Fell der Leoparden (KA10): Farben passend zu den Nahaufnahmen (KATZE_NAH Bauart C), pat = Fleckenfarbe. Afrikanischer Leopard goldgelb (Savanne heller,
// Wald satter); Schwarzer Panther fast schwarz mit durchscheinenden Rosetten, gelbgrüne Augen.
K.COATS.leopard=[
 {id:'golden',name:'Golden',w:5,base:'#c99a52',light:'#efe3c8',shade:'#a07534',dark:'#5e421f',muzzle:'#f2ead8',nose:'#c88a80',mane:'#efe3c8',maneDark:'#c99a52',eye:'#c7b13a',tuft:'#1e1610',pat:'#1e1610'},
 {id:'savanna',name:'Pale savanna',w:3,base:'#d3ae6e',light:'#f2e8d2',shade:'#ab864a',dark:'#66492a',muzzle:'#f5eee0',nose:'#c98e84',mane:'#f2e8d2',maneDark:'#d3ae6e',eye:'#bfb342',tuft:'#231a12',pat:'#231a12'},
 {id:'forest',name:'Deep forest',w:2,base:'#b9813c',light:'#eadcbc',shade:'#8f5f26',dark:'#523515',muzzle:'#f0e6d2',nose:'#c08074',mane:'#eadcbc',maneDark:'#b9813c',eye:'#c9ad36',tuft:'#18110b',pat:'#18110b'}];
K.COATS.blackpanther=[
 {id:'black',name:'Black',w:1,base:'#2b2521',light:'#3a332d',shade:'#1b1714',dark:'#0d0b0a',muzzle:'#3c352f',nose:'#221a16',mane:'#3a332d',maneDark:'#2b2521',eye:'#cfc43c',tuft:'#0b0908',pat:'#141110'}];
// Persischer Leopard (KA18): hell graugelb, dunkel graubraune Rosetten, passend zur Nahaufnahme (KATZE_NAH Sorte persian).
K.COATS.persian=[
 {id:'pale',name:'Pale grey',w:5,base:'#b9a98c',light:'#ece5d6',shade:'#8f8068',dark:'#5a4e3c',muzzle:'#f3ecdf',nose:'#c09088',mane:'#ece5d6',maneDark:'#b9a98c',eye:'#c2b04a',tuft:'#2e261e',pat:'#2e271f'},
 {id:'sandy',name:'Sandy grey',w:3,base:'#c0a682',light:'#efe6d4',shade:'#967c58',dark:'#5e4c34',muzzle:'#f4ede0',nose:'#c48e84',mane:'#efe6d4',maneDark:'#c0a682',eye:'#c7b244',tuft:'#2a2118',pat:'#30261b'}];
// Amurleopard (KA21): sehr hell cremegelb, Rosetten schwarz und dick, gelbgrüne Augen, passend zur Nahaufnahme (KATZE_NAH Sorte amur).
K.COATS.amur=[
 {id:'cream',name:'Pale cream',w:5,base:'#d9b27a',light:'#f3e9d6',shade:'#b08a52',dark:'#6e5230',muzzle:'#f6efe2',nose:'#c49088',mane:'#f3e9d6',maneDark:'#d9b27a',eye:'#b9b048',tuft:'#1c1610',pat:'#1e1711'},
 {id:'winter',name:'Winter gold',w:3,base:'#d4a66c',light:'#f1e4ce',shade:'#aa7e48',dark:'#684a2a',muzzle:'#f5ede0',nose:'#c48c80',mane:'#f1e4ce',maneDark:'#d4a66c',eye:'#bcb04a',tuft:'#1c150f',pat:'#1f1710'}];
// ---------------------------------------------------------------- Jaguar (Bauart D, KA11). Echtes Tier: sehr großer, breiter, fast viereckiger Kopf mit
// kräftigem Kiefer und kurzer Schnauze, kleine runde Ohren mit schwarzer Rückseite und weißem Fleck, gelbe Augen, weiße Schnauze und Kehle; auf Stirn und
// Scheitel dichte kleine Flecken, auf Backe und Schläfe größere, dazu eine dunkle Linie vom Mundwinkel nach hinten. Grundform und Mimik vom Löwenkopf
// (gleicher Kiefer, lange Eckzähne, finstere Braue; Rückmeldung Thomas 01.12.2026 „bedrohlich“). Flecken leicht je Tier verschoben (D.seed).
const JS=new Map();
function jagFace(D){const k=D.seed;let v=JS.get(k);if(v)return v;let a=(k^0x3c6ef372)>>>0;const r=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const fh=[],ck=[],fr=[];
 for(let i=0;i<9;i++)fh.push([-4.4+6.4*r(),-6.8+3*r(),.36+.16*r()]);// Stirn und Scheitel: dicht und klein
 for(let i=0;i<5;i++)ck.push([-4.6+5*r(),-2+4*r(),.6+.25*r()]);// Schläfe und Backe: größer
 for(let i=0;i<9;i++)fr.push([(r()-.5)*8,-7.8+3*r(),.42+.2*r()]);// von vorn: Stirn
 v={fh:fh.filter(([x,y])=>!(x>1.8&&y>-5.8)),ck,fr:fr.filter(([x,y])=>Math.abs(x)>1||y<-6.6)};if(JS.size>400)JS.clear();JS.set(k,v);return v;}
K.HEADS.jaguar=(c,D,SH,col,o)=>{const f=o.f||F0,e=SH.ear,P=col.pat||'#18120d',w=col.muzzle,V=jagFace(D),sn=SH.snout;
 const eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),ex=-2.3*eb+.5*ef,ey=2.6*eb-.7*ef,er=1-.22*eb;
 K.HEADS.lion(c,D,SH,col,o);
 for(const [x,y,r] of V.fh)disk(c,x,y,r,P);for(const [x,y,r] of V.ck)disk(c,x,y,r,P);
 const mw=5.2+5*sn;disk(c,mw-1.6,1.6+.6*(f.mouth||0),.42,P);disk(c,mw-2.6,1.4+.4*(f.mouth||0),.42,P);// dunkle Linie hinter dem Mundwinkel
 const ox=-2.2+ex,oy=-6.8+ey,orr=2.8*e*er;disk(c,ox,oy,orr,P);disk(c,ox+.55,oy+.35,orr*.58,mix(w,col.shade,.35));disk(c,ox-.95*orr*.45,oy-.2,orr*.32,w);
};
K.HEADS_FRONT.jaguar=(c,D,SH,col,o)=>{const P=col.pat||'#18120d',V=jagFace(D),yw=Math.max(-1,Math.min(1,o.yaw||0)),ex=yw*2;
 K.HEADS_FRONT.lion(c,D,SH,col,o);
 for(const [x,y,r] of V.fr)disk(c,ex+x,y,r,P);
 for(const sd of [-1,1]){disk(c,ex+sd*6.8,-.2,.7,P);disk(c,ex+sd*7.4,1.8,.62,P);disk(c,ex+sd*6,-2.6,.6,P);disk(c,ex+sd*5.2,1.2,.45,P);}// Backe und Schläfe
};
// Fell der Jaguare (KA11): Farben passend zu den Nahaufnahmen (KATZE_NAH Bauart D), pat = Fleckenfarbe. Jaguar goldgelb bis rostgelb; Pantanal-Jaguar heller.
K.COATS.jaguar=[
 {id:'golden',name:'Golden',w:5,base:'#c8913e',light:'#efe2c4',shade:'#a06d27',dark:'#5c3d18',muzzle:'#f2e9d6',nose:'#c08478',mane:'#efe2c4',maneDark:'#c8913e',eye:'#c9a43a',tuft:'#18120d',pat:'#18120d'},
 {id:'rust',name:'Rusty',w:3,base:'#bf7f34',light:'#ecdcbc',shade:'#975f22',dark:'#563614',muzzle:'#f0e5d0',nose:'#bc7f72',mane:'#ecdcbc',maneDark:'#bf7f34',eye:'#cda436',tuft:'#160f0a',pat:'#160f0a'}];
K.COATS.pantanal=[
 {id:'pale',name:'Pale gold',w:5,base:'#d3a359',light:'#f3e8d0',shade:'#ab7d38',dark:'#64451f',muzzle:'#f5eee0',nose:'#c58a7e',mane:'#f3e8d0',maneDark:'#d3a359',eye:'#cba83e',tuft:'#1c140e',pat:'#1c140e'},
 {id:'golden',name:'Golden',w:3,base:'#c8913e',light:'#efe2c4',shade:'#a06d27',dark:'#5c3d18',muzzle:'#f2e9d6',nose:'#c08478',mane:'#efe2c4',maneDark:'#c8913e',eye:'#c9a43a',tuft:'#18120d',pat:'#18120d'}];
// ---------------------------------------------------------------- Schneeleopard und Nebelparder (Bauart E, KA12)
// Schneeleopard: Kopf des Leoparden (klein und rund durch die Gestalt: headS, snout, ear), Flecken in der Fellfarbe, blassgrüne Augen. Fell rauchgrau bis
// cremeweiß, Musterfarbe nur dunkelgrau (verwaschen); Farben passend zu den Nahaufnahmen (KATZE_NAH Sorte snow).
K.COATS.snow=[
 {id:'smoke',name:'Smoke grey',w:5,base:'#cfcabd',light:'#efece4',shade:'#a6a090',dark:'#6e685c',muzzle:'#f4f2eb',nose:'#b78a8a',mane:'#efece4',maneDark:'#cfcabd',eye:'#aab88c',tuft:'#3a3631',pat:'#4a4540'},
 {id:'cream',name:'Cream',w:3,base:'#d9d0bb',light:'#f3efe4',shade:'#b0a68e',dark:'#766c58',muzzle:'#f6f3ea',nose:'#bb8c88',mane:'#f3efe4',maneDark:'#d9d0bb',eye:'#a9b98e',tuft:'#3e3830',pat:'#4e473e'}];
// Nebelparder: Leopardenkopf (Flecken auf Stirn und Scheitel, schwarze Ohrrückseite mit weißem Fleck, finstere Braue vom Löwenkopf) mit zwei dunklen
// Streifen über die Backe und den längsten Eckzähnen aller lebenden Katzen im Verhältnis: die oberen Eckzähne schauen auch bei geschlossenem Maul unter der
// Lippe hervor und werden beim Zähnezeigen und Brüllen sehr lang. Fell graugelb (Bauart E der Nahaufnahmen).
K.HEADS.clouded=(c,D,SH,col,o)=>{const f=o.f||F0,P=col.pat||'#2a2418',sn=SH.snout,tip=5.6+7*sn,lip=f.lip||0,lu=lip*1.3,fang=Math.max(f.mouth||0,lip*.8),zahn='#f4eedc';
 K.HEADS.leopard(c,D,SH,col,o);
 seg(c,2.6,-3.2,-2.4,-2.2,.6,P);seg(c,3.2,-.9,-1.6,.9,.6,P);// zwei Streifen über die Backe
 const open=lip>.2||(f.mouth||0)>.2,y0=open?1.5-lu*.3:1.9,L=open?4.4+2.4*fang:1.7;
 poly(c,[[tip-2.4,y0],[tip-.8,y0],[tip-1.3,y0+L],[tip-1.7,y0+L+.35]],zahn);// langer oberer Eckzahn
};
K.HEADS_FRONT.clouded=(c,D,SH,col,o)=>{const f=o.f||F0,m=f.mouth||0,lp=f.lip||0,lu=lp*1.1,fang=Math.max(m,lp*.8),zahn='#f4eedc',P=col.pat||'#2a2418';
 K.HEADS_FRONT.leopard(c,D,SH,col,o);
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.2,ex=yw*2,my=2.2+Math.max(0,Math.min(2,-(o.pitch||0)*4)),open=lp>.2||m>.2;
 for(const sd of [-1,1])seg(c,ex+sd*4.6,-3.2,ex+sd*7.4,-1.6,.55,P);// Backenstreifen
 const y0=open?my+2.3-lu*.5:my+2.1,y1=open?my+.6-lu*.3+3.4+2.8*fang:my+3.5;
 for(const x of [mx-2.9,mx+1.9])if(y1>y0+.3)poly(c,[[x,y0],[x+1.1,y0],[x+.7,y1],[x+.4,y1+.3]],zahn);// lange obere Eckzähne
};
K.COATS.clouded=[
 {id:'ochre',name:'Grey ochre',w:5,base:'#a89a78',light:'#ddd5bf',shade:'#7d6f52',dark:'#4a3f2c',muzzle:'#efe9da',nose:'#b88482',mane:'#ddd5bf',maneDark:'#a89a78',eye:'#c8b860',tuft:'#2a2418',pat:'#2a2418'},
 {id:'tawny',name:'Tawny',w:3,base:'#b39a68',light:'#e2d6bc',shade:'#8a7248',dark:'#504028',muzzle:'#f0e8d6',nose:'#b9847e',mane:'#e2d6bc',maneDark:'#b39a68',eye:'#c9b45a',tuft:'#2a2216',pat:'#2a2216'}];
// ---------------------------------------------------------------- Puma (Bauart F, KA13). Echtes Tier: kleiner runder Kopf, kurze Schnauze, weiße
// Schnauze und Kinn, schwarze Flecken an den Schnurrhaarwurzeln (der „Schnurrbart“ des Pumas), dunkle Ohrrückseite ohne weißen Fleck, keine Flecken im Fell.
// Grundform und Mimik vom Löwenkopf (gleicher Kiefer, lange Eckzähne, finstere Braue; Rückmeldung Thomas 01.12.2026 „bedrohlich“).
K.HEADS.puma=(c,D,SH,col,o)=>{const f=o.f||F0,e=SH.ear,sn=SH.snout,tip=5.6+7*sn,lu=(f.lip||0)*1.3,M=mix(col.dark,'#000000',.45);
 const eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),ex=-2.3*eb+.5*ef,ey=2.6*eb-.7*ef,er=1-.22*eb;
 K.HEADS.lion(c,D,SH,col,o);
 poly(c,[[tip-5.8,-.4-lu*.6],[tip-2.9,-1-lu*.6],[tip-2.6,.4-lu*.6],[tip-5.4,1.2-lu*.5]],M);// schwarzer Schnurrbartfleck
 poly(c,[[tip-2.5,-.9-lu*.6],[tip-1.2,-1.1-lu*.6],[tip-1.4,-.2-lu*.6],[tip-2.3,.1-lu*.6]],col.muzzle);// weiß vorn an der Oberlippe
 const ox=-2+ex,oy=-6.9+ey,orr=2.9*e*er;disk(c,ox,oy,orr,mix(col.dark,col.shade,.3));disk(c,ox+.55,oy+.35,orr*.6,mix(col.muzzle,col.shade,.4));// aufrechtes Ohr, Rückseite dunkel
};
K.HEADS_FRONT.puma=(c,D,SH,col,o)=>{const f=o.f||F0,lp=f.lip||0,lu=lp*1.1,M=mix(col.dark,'#000000',.45);
 K.HEADS_FRONT.lion(c,D,SH,col,o);
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.2,my=2.2+Math.max(0,Math.min(2,-(o.pitch||0)*4));
 for(const sd of [-1,1])poly(c,[[mx+sd*2.6,my-1.3-lu*.5],[mx+sd*4.6,my-1.6-lu*.5],[mx+sd*4.8,my+.2-lu*.5],[mx+sd*3,my+.6-lu*.5]],M);// Schnurrbartflecken
};
// Fell der Pumas (KA13): Farben passend zu den Nahaufnahmen (KATZE_NAH Sorten floridapuma, patagonian), tuft = dunkle Schwanzspitze, kein Muster.
K.COATS.floridapuma=[
 {id:'rust',name:'Rust brown',w:5,base:'#a8794a',light:'#e0cfb4',shade:'#845a33',dark:'#4e341c',muzzle:'#f1e9dc',nose:'#c08070',mane:'#e0cfb4',maneDark:'#a8794a',eye:'#c9a644',tuft:'#2e1f14'},
 {id:'dusky',name:'Dusky',w:3,base:'#977048',light:'#d8c6aa',shade:'#755232',dark:'#46301c',muzzle:'#eee5d6',nose:'#b87a6c',mane:'#d8c6aa',maneDark:'#977048',eye:'#c7a446',tuft:'#271a11'}];
K.COATS.patagonian=[
 {id:'fawn',name:'Silver fawn',w:5,base:'#b39674',light:'#e8dcc8',shade:'#8d7452',dark:'#584530',muzzle:'#f3ece0',nose:'#c48676',mane:'#e8dcc8',maneDark:'#b39674',eye:'#c9a644',tuft:'#33261a'},
 {id:'grey',name:'Grey',w:3,base:'#a49888',light:'#e2dbd0',shade:'#7f7464',dark:'#4e463c',muzzle:'#f2eee6',nose:'#c08a80',mane:'#e2dbd0',maneDark:'#a49888',eye:'#c3a84e',tuft:'#2e2822'}];
// ---------------------------------------------------------------- Gepard (Bauart G, KA14). Echtes Tier: kleiner runder Kopf mit kurzer Schnauze und
// hoch liegenden Augen, kleine runde Ohren mit schwarzer Rückseite, schwarze Nase, schwarzer Tränenstreifen vom inneren Augenwinkel bis zum Mundwinkel,
// kleine Flecken auf Stirn und Scheitel. Grundform und Mimik vom Löwenkopf (gleicher Kiefer, finstere Braue; Rückmeldung Thomas 01.12.2026 „bedrohlich“).
const GS2=new Map();
function chFace(D){const k=D.seed;let v=GS2.get(k);if(v)return v;let a=(k^0x510e527f)>>>0;const r=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const fh=[],ck=[],fr=[];
 for(let i=0;i<9;i++)fh.push([-4.4+6.4*r(),-6.8+3*r(),.3+.12*r()]);
 for(let i=0;i<5;i++)ck.push([-4.4+4.4*r(),-1.8+4*r(),.34+.12*r()]);
 for(let i=0;i<9;i++)fr.push([(r()-.5)*7.6,-7.8+3*r(),.34+.14*r()]);
 v={fh:fh.filter(([x,y])=>!(x>1.8&&y>-5.8)),ck,fr:fr.filter(([x,y])=>Math.abs(x)>1||y<-6.6)};if(GS2.size>400)GS2.clear();GS2.set(k,v);return v;}
K.HEADS.cheetah=(c,D,SH,col,o)=>{const f=o.f||F0,e=SH.ear,P=col.pat||'#16110c',w=col.muzzle,V=chFace(D),sn=SH.snout,tip=5.6+7*sn,lu=(f.lip||0)*1.3;
 const eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),ex=-2.3*eb+.5*ef,ey=2.6*eb-.7*ef,er=1-.22*eb;
 K.HEADS.lion(c,D,SH,col,o);
 for(const [x,y,r] of V.fh)disk(c,x,y,r,P);for(const [x,y,r] of V.ck)disk(c,x,y,r,P);
 seg(c,6.1,-2.3,tip-5.4,2.3-lu*.5,.75,P);// Tränenstreifen
 const ox=-2+ex,oy=-6.9+ey,orr=2.6*e*er;disk(c,ox,oy,orr,P);disk(c,ox+.55,oy+.35,orr*.58,mix(w,col.shade,.35));
};
K.HEADS_FRONT.cheetah=(c,D,SH,col,o)=>{const f=o.f||F0,lu=(f.lip||0)*1.1,P=col.pat||'#16110c',V=chFace(D),yw=Math.max(-1,Math.min(1,o.yaw||0)),ex=yw*2,mx=yw*3.2,my=2.2+Math.max(0,Math.min(2,-(o.pitch||0)*4));
 K.HEADS_FRONT.lion(c,D,SH,col,o);
 for(const [x,y,r] of V.fr)disk(c,ex+x,y,r,P);
 for(const sd of [-1,1])seg(c,ex+sd*2.4,-2.1,mx+sd*2.9,my+.7-lu*.5,.7,P);// Tränenstreifen
};
// Fell der Geparden (KA14): Farben passend zu den Nahaufnahmen (KATZE_NAH Bauart G), pat = Fleckenfarbe, schwarze Nase.
K.COATS.cheetah=[
 {id:'golden',name:'Golden',w:5,base:'#d6a85c',light:'#f3e7c8',shade:'#b0823c',dark:'#6a4c22',muzzle:'#f4ecda',nose:'#1c1612',mane:'#f3e7c8',maneDark:'#d6a85c',eye:'#c8932e',tuft:'#16110c',pat:'#16110c'},
 {id:'pale',name:'Pale',w:3,base:'#dcb878',light:'#f5ecd6',shade:'#b69456',dark:'#6e5430',muzzle:'#f6efe0',nose:'#1c1612',mane:'#f5ecd6',maneDark:'#dcb878',eye:'#c99a38',tuft:'#18130e',pat:'#18130e'}];
K.COATS.kingcheetah=[
 {id:'king',name:'King',w:1,base:'#d6a85c',light:'#f3e7c8',shade:'#b0823c',dark:'#6a4c22',muzzle:'#f4ecda',nose:'#1c1612',mane:'#f3e7c8',maneDark:'#d6a85c',eye:'#c8932e',tuft:'#16110c',pat:'#120e0a'}];
// ---------------------------------------------------------------- Säbelzahnkatzen (Bauart I, KA16). Echtes Tier (Schädelfunde): breiter Schädel mit
// kleinen Ohren, die oberen Eckzähne sind lange, flache, leicht nach hinten gebogene Klingen, die auch bei geschlossenem Maul weit unter das Kinn ragen
// (Smilodon: sehr lang, SH.sabre 1,6; Homotherium: kurz und breit, mit gezacktem Rand, SH.sabre 0,85, halb von der Lippe bedeckt). Das Kinn trägt einen
// Knochenlappen, an dem die Säbel liegen. Grundform und Mimik vom Löwenkopf (finstere Braue, Rückmeldung Thomas 01.12.2026 „bedrohlich“), ohne Mähne.
// o.brk: abgebrochene Säbel (KA16, Säbel bricht an Rüstung): 1 = der nahe Säbel ist ein Stumpf, 2 = beide.
const SB_Z='#f8f3e4',SB_S='#cfc2a2',SB_R='#9c8a68';
function sabreBlade(c,x0,y0,Ls,w,bend,col,edge,stump,rim){const n=6,F=[],B=[];const Lx=stump?Ls*.3:Ls;
 for(let i=0;i<=n;i++){const u=i/n,y=y0+u*Lx,xc=x0-bend*u*u*Lx,hw=w/2*Math.pow(1-u*(stump?.35:.92),.75);F.push([xc+hw,y]);B.push([xc-hw*.9,y]);}
 if(stump){const e=F[n],f=B[n];F.push([e[0]-w*.15,e[1]+w*.35]);F.push([(e[0]+f[0])/2,e[1]-w*.1]);F.push([f[0]+w*.1,f[1]+w*.45]);}// gesplitterte Bruchkante
 if(rim){const S=B.map(([x,y])=>[x-.45,y+.1]);poly(c,S.concat(B.slice().reverse()),rim);}// Schattenkante hinten: hebt den hellen Säbel vom hellen Kinn ab
 poly(c,F.concat(B.reverse()),col);if(edge)seg(c,F[0][0]-.2,F[0][1]+.4,F[Math.min(n,F.length-1)-1][0]-.2,F[Math.min(n,F.length-1)-1][1],.32,edge);}
K.HEADS.sabre=(c,D,SH,col,o)=>{const f=o.f||F0,sn=SH.snout,tip=5.6+7*sn,lu=(f.lip||0)*1.3,sb=SH.sabre??1.2,brk=o.brk||0;
 K.HEADS.lion(c,D,SH,col,o);
 const P=col.pat;if(P&&SH.pat){for(const [x,y] of [[-1.2,-4.4],[.8,-5.6],[-3,-3],[2.2,-3.2],[-.4,-1.6]])disk(c,x,y,.42,P);}// blasse Flecken auf Stirn und Backe (Smilodon)
 // Säbel: Wurzel unter der Oberlippe vor dem Auge, Klinge nach unten, leicht nach hinten gebogen; der ferne Säbel etwas dahinter und dunkler
 const x0=tip-2.6,y0=1.5-lu*.35,Ls=2.4+3.7*sb,w=2+.5*sb,bend=.3,rim=mix(col.dark,'#000000',.35);
 sabreBlade(c,x0-.8,y0+.1,Ls*.97,w*.9,bend,SB_S,null,brk>=2,rim);
 sabreBlade(c,x0,y0,Ls,w,bend,SB_Z,sb<1?SB_R:SB_S,brk>=1,rim);
 if(sb<1&&!brk)for(let i=1;i<4;i++)rr(c,x0-bend*.1*i-w*.42,y0+Ls*i/4.2,.3,.3,SB_R);// Homotherium: gezackter Hinterrand
 if(sb<1){const mz=col.muzzle;poly(c,[[tip-5,1.2-lu],[tip+.1,1-lu],[tip-.4,2.6-lu*.8],[tip-3.6,3.3-lu*.7]],mz);seg(c,tip-.4,2.5-lu*.8,tip-3.8,3.2-lu*.7,.45,'#2a1c16');}// Lippe deckt die kurzen Säbel halb
};
K.HEADS_FRONT.sabre=(c,D,SH,col,o)=>{const f=o.f||F0,m=f.mouth||0,lp=f.lip||0,lu=lp*1.1,sb=SH.sabre??1.2,brk=o.brk||0;
 K.HEADS_FRONT.lion(c,D,SH,col,o);
 const yw=Math.max(-1,Math.min(1,o.yaw||0)),mx=yw*3.2,my=2.2+Math.max(0,Math.min(2,-(o.pitch||0)*4)),Ls=2.4+3.7*sb,w=1.7+.4*sb,rim=mix(col.dark,'#000000',.35);
 for(const sd of [-1,1]){const x=mx+sd*2.4,stump=sd<0?brk>=1:brk>=2;sabreBlade(c,x+sd*.2,my+.5-lu*.5,Ls,w,-sd*.12,SB_Z,SB_S,stump,rim);}// Säbel von vorn: zwei Klingen, leicht nach außen
};
// Fell der Säbelzahnkatzen (KA16), passend zu den Nahaufnahmen (KATZE_NAH Bauart I): Smilodon gelbbraun mit blassen Flecken (pat kaum dunkler als das
// Fell), Homotherium einfarbig sandgelb bis graugelb. tuft = Farbe der Stummelschwanzspitze.
K.COATS.smilodon=[
 {id:'tawny',name:'Tawny',w:5,base:'#b8945e',light:'#e2d2b2',shade:'#906f40',dark:'#56411f',muzzle:'#efe4cc',nose:'#9c6a5c',mane:'#e2d2b2',maneDark:'#b8945e',eye:'#c79a34',tuft:'#56411f',pat:'#9c7a48'},
 {id:'dun',name:'Dun',w:3,base:'#ad9268',light:'#ddcfb4',shade:'#87704a',dark:'#52432a',muzzle:'#ece2cc',nose:'#97695c',mane:'#ddcfb4',maneDark:'#ad9268',eye:'#c49a3a',tuft:'#52432a',pat:'#937a52'}];
// Fell der Säbelzahnkatzen 2 (KA22), passend zu den Nahaufnahmen (KATZE_NAH Bauart I bzw. Sorten dinofelis, populator): Megantereon gelbbraun mit blassen
// Flecken, Dinofelis ockergelb mit blassen Rosetten, Smilodon populator dunkler gelbbraun.
K.COATS.megantereon=[
 {id:'tawny',name:'Tawny',w:5,base:'#b8945e',light:'#e2d2b2',shade:'#906f40',dark:'#56411f',muzzle:'#efe4cc',nose:'#9c6a5c',mane:'#e2d2b2',maneDark:'#b8945e',eye:'#c79a34',tuft:'#56411f',pat:'#8a6a3c'},
 {id:'grey',name:'Grey tawny',w:3,base:'#a99472',light:'#ddd1ba',shade:'#82704e',dark:'#4e432e',muzzle:'#ece4d2',nose:'#96695e',mane:'#ddd1ba',maneDark:'#a99472',eye:'#c59c3c',tuft:'#4e432e',pat:'#7e6a4a'}];
K.COATS.dinofelis=[
 {id:'ochre',name:'Ochre',w:5,base:'#c49a5a',light:'#e9dcc0',shade:'#9c7438',dark:'#5c4320',muzzle:'#f0e6d0',nose:'#a06c5c',mane:'#e9dcc0',maneDark:'#c49a5a',eye:'#c8a032',tuft:'#3e2c16',pat:'#6e5028'},
 {id:'forest',name:'Forest brown',w:3,base:'#b0864c',light:'#e2d2b2',shade:'#886230',dark:'#523a1a',muzzle:'#ede2ca',nose:'#9a6656',mane:'#e2d2b2',maneDark:'#b0864c',eye:'#c49c30',tuft:'#3a2914',pat:'#614520'}];
K.COATS.populator=[
 {id:'dark',name:'Dark tawny',w:5,base:'#a98450',light:'#dccaa6',shade:'#83623a',dark:'#4e3a1f',muzzle:'#ebdfc6',nose:'#946456',mane:'#dccaa6',maneDark:'#a98450',eye:'#c4962e',tuft:'#4e3a1f',pat:'#8c6c40'},
 {id:'dun',name:'Pampas dun',w:3,base:'#a68e66',light:'#d9cbb0',shade:'#806a46',dark:'#4c3f28',muzzle:'#e9e0cc',nose:'#926658',mane:'#d9cbb0',maneDark:'#a68e66',eye:'#c29a36',tuft:'#4c3f28',pat:'#8a744e'}];
K.COATS.homotherium=[
 {id:'sand',name:'Sand',w:5,base:'#c7a978',light:'#ebe0c8',shade:'#a08458',dark:'#625034',muzzle:'#f1e9d6',nose:'#a07060',mane:'#ebe0c8',maneDark:'#c7a978',eye:'#c9a040',tuft:'#625034'},
 {id:'grey',name:'Steppe grey',w:3,base:'#b6a688',light:'#e4dccb',shade:'#8f8064',dark:'#594e3a',muzzle:'#efe9dc',nose:'#9c7266',mane:'#e4dccb',maneDark:'#b6a688',eye:'#c4a446',tuft:'#594e3a'}];
// ---------------------------------------------------------------- Luchs und Kleinkatzen (Bauart H, KA15). Echtes Tier: hohe spitze Ohren (Luchs und Karakal mit
// langen schwarzen Pinseln, der Karakal mit schwarzer Ohrrückseite, der Serval mit riesigen ovalen Ohren, schwarz mit weißem Querband), Luchs mit Backenbart
// (helle Fransen mit zwei schwarzen Streifen), Karakal mit schwarzer Linie vom Auge zur Nase und schwarzem Fleck an den Schnurrhaaren, Serval mit kleinem
// Kopf und Streifen über Stirn und Scheitel. Grundform und Mimik vom Löwenkopf (gleicher Kiefer, finstere Braue, schmale Augen beim Drohen; Rückmeldung
// Thomas 01.12.2026 „bedrohlich“); die runden Löwenohren werden klein (SH.ear), die Spitzohren (SH.earP Höhe, SH.earB Breite, SH.earT Pinsel) liegen
// darüber und legen sich beim Drohen flach nach hinten (o.f.ear < 0).
const HO={lynx:{back:c=>mix(c.shade,c.dark,.35),tip:c=>c.tuft,inner:c=>mix(c.muzzle,c.shade,.25)},
 caracal:{back:c=>mix(c.dark,'#000000',.55),tip:c=>c.tuft,inner:c=>mix(c.muzzle,c.shade,.15)},
 serval:{back:c=>mix(c.dark,'#000000',.6),tip:c=>c.tuft,inner:c=>mix(c.muzzle,c.shade,.1),band:c=>c.muzzle}};
// Spitzohr von der Seite: Grund bx,by, Höhe h, Breite w; eb flach (0…1), far fernes Ohr (dunkler, ohne Innenseite)
function spitzOhr(c,id,col,bx,by,h,w,tL,eb,far){const S=HO[id],tx=bx-.9-3.4*eb,ty=by-h*(1-.6*eb),b0=[bx-w*.5,by+.8],b1=[bx+w*.5,by+.8],at=(u,a,b)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],T=[tx,ty];
 poly(c,[b0,b1,T],far?mix(S.back(col),'#000000',.2):S.back(col));
 if(!far&&eb<.75)poly(c,[[bx+w*.5,by+.7],[bx+w*.02,by+.7],at(.76,[bx+w*.2,by+.7],T)],S.inner(col));// Innenseite: helle Haare an der Vorderkante
 if(S.band&&!far)poly(c,[at(.38,b0,T),at(.4,b1,T),at(.56,b1,T),at(.54,b0,T)],S.band(col));// Serval: weißes Querband auf der Rückseite
 poly(c,[at(.8,b0,T),at(.8,b1,T),T],S.tip(col));// dunkle Spitze
 if(tL>0){const L=tL*(1-.35*eb);seg(c,tx,ty,tx-.7-1.6*eb,ty-L,.75,S.tip(col));seg(c,tx+.3,ty+.2,tx+.4-1.2*eb,ty-L*.7,.45,S.tip(col));}}// Pinsel
function kleinSeite(id,extra){return (c,D,SH,col,o)=>{const f=o.f||F0,e=SH.earP||1,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),ex=-1.6*eb+.4*ef,ey=1.4*eb-.5*ef,w=4.4*(SH.earB||1),h=7.6*e,tL=3.8*(SH.earT||0);
 spitzOhr(c,id,col,-3.9+ex,-5.9+ey,h*.94,w*.92,tL*.9,eb,true);// fernes Ohr (der Schädel deckt seinen Grund)
 K.HEADS.lion(c,D,SH,col,o);extra(c,D,SH,col,o,f);
 spitzOhr(c,id,col,-1.8+ex,-6.2+ey,h,w,tL,eb,false);};}
function kleinVorn(id,extra){return (c,D,SH,col,o)=>{const f=o.f||F0,e=SH.earP||1,eb=Math.max(0,-f.ear),ef=Math.max(0,f.ear),yw=Math.max(-1,Math.min(1,o.yaw||0)),S=HO[id],w=4.2*(SH.earB||1),h=7.6*e,tL=3.8*(SH.earT||0);
 for(const sd of yw>0?[-1,1]:[1,-1]){const far=sd*yw<0?1-.28*Math.abs(yw):1,bx=sd*(4.3+1.6*eb)-yw*1.3,by=-5.6+1.6*eb-.4*ef,tx=bx+sd*(.9+3.2*eb),ty=by-h*far*(1-.55*eb),ww=w*far;
  poly(c,[[bx-ww*.55,by+.6],[bx+ww*.55,by+.6],[tx,ty]],S.back(col));// Rand und Rückseite
  if(eb<.8)poly(c,[[bx-ww*.32,by+.4],[bx+ww*.32,by+.4],[tx-sd*.2,ty+h*.3]],S.inner(col));// helle Innenseite
  poly(c,[[tx-ww*.12,ty+h*.2],[tx+ww*.12,ty+h*.2],[tx,ty]],S.tip(col));
  if(tL>0)seg(c,tx,ty,tx+sd*(.3+1.8*eb),ty-tL*(1-.35*eb),.75,S.tip(col));}
 extra(c,D,SH,col,o,f,true);K.HEADS_FRONT.lion(c,D,SH,col,o);extra(c,D,SH,col,o,f,false);};}
// Luchs: Backenbart von der Seite (hinter der Backe, Fransen nach unten hinten) und von vorn (zwei Fächer neben den Backen), je mit zwei schwarzen Streifen
const RUFF=[[-1.6,1],[1.2,2.6],[3.6,5.4],[2.3,6],[2.9,8.6],[.9,7.3],[.7,9.6],[-1,7.6],[-2.3,9.2],[-2.9,6.6],[-4.8,7.6],[-4.3,4.6],[-6,4.2],[-4.4,1.6]];
K.HEADS.lynx=kleinSeite('lynx',(c,D,SH,col,o,f)=>{const r=SH.ruff??1,P=col.pat||col.tuft;if(r>0){poly(c,RUFF.map(([x,y])=>[x*r,1+(y-1)*r]),mix(col.light,col.base,.3));
  seg(c,-.4*r,2.6,1.2*r,6.6,.55,P);seg(c,-2.6*r,3,-2.2*r,7.4,.55,P);}
 for(const [x,y] of [[.4,-6.4],[-1.6,-5.6],[1.8,-5.8],[-.4,-4.4]])disk(c,x,y,.42,P);});// Flecken auf Stirn und Scheitel
K.HEADS_FRONT.lynx=kleinVorn('lynx',(c,D,SH,col,o,f,vor)=>{const r=SH.ruff??1,P=col.pat||col.tuft,yw=Math.max(-1,Math.min(1,o.yaw||0)),ex=yw*2;
 if(vor){if(r>0)for(const sd of [-1,1]){const X=x=>sd*(6.2+(x-6.2)*r);poly(c,[[X(5.8),-.6],[X(9.8),2.8],[X(8.4),3.2],[X(9.6),6],[X(7.4),5.2],[X(7.2),7.8],[X(5.4),6.2],[X(4.4),7.4]],mix(col.light,col.muzzle,.4));
  seg(c,X(7.4),1.6,X(8.2),5.6,.55,P);seg(c,X(6),2.6,X(6.4),6.6,.55,P);}return;}
 for(const [x,y] of [[-1.4,-6.2],[1.4,-6.2],[0,-5],[-2.8,-5.4],[2.8,-5.4]])disk(c,ex+x,y,.42,P);});
// Karakal: schwarze Linie vom vorderen Augenwinkel zur Nase, schwarzer Fleck an den Schnurrhaaren, schwarze Linie über der Stirn
K.HEADS.caracal=kleinSeite('caracal',(c,D,SH,col,o,f)=>{const sn=SH.snout,tip=5.6+7*sn,lu=(f.lip||0)*1.3,M=mix(col.dark,'#000000',.55);
 seg(c,6.3,-2.7,tip-4.6,-1.7-lu*.4,.55,M);seg(c,3.2,-5.1,1,-7,.45,M);
 poly(c,[[tip-5.6,-.2-lu*.6],[tip-3.4,-.7-lu*.6],[tip-3.2,.4-lu*.6],[tip-5.2,1-lu*.5]],M);});
K.HEADS_FRONT.caracal=kleinVorn('caracal',(c,D,SH,col,o,f,vor)=>{if(vor)return;const lu=(f.lip||0)*1.1,M=mix(col.dark,'#000000',.55),yw=Math.max(-1,Math.min(1,o.yaw||0)),ex=yw*2,mx=yw*3.2,my=2.2+Math.max(0,Math.min(2,-(o.pitch||0)*4));
 for(const sd of [-1,1]){seg(c,ex+sd*2.3,-3,mx+sd*1.7,my-2.3,.4,M);poly(c,[[mx+sd*2.4,my-1-lu*.5],[mx+sd*4,my-1.2-lu*.5],[mx+sd*4.1,my+.2-lu*.5],[mx+sd*2.6,my+.5-lu*.5]],M);}});
// Serval: Streifen über Stirn und Scheitel bis in den Nacken, Fleckenreihe auf der Backe
K.HEADS.serval=kleinSeite('serval',(c,D,SH,col,o,f)=>{const P=col.pat||col.tuft;seg(c,2.6,-6.2,-3.6,-6.6,.6,P);seg(c,2,-5.3,-3.8,-4.8,.55,P);for(const [x,y] of [[-.2,1.2],[-1.8,1.9],[-3.4,2.6]])disk(c,x,y,.5,P);});
K.HEADS_FRONT.serval=kleinVorn('serval',(c,D,SH,col,o,f,vor)=>{if(vor)return;const P=col.pat||col.tuft,yw=Math.max(-1,Math.min(1,o.yaw||0)),ex=yw*2;
 for(const sd of [-1,1]){seg(c,ex+sd*1.1,-5.2,ex+sd*1.5,-7.6,.55,P);seg(c,ex+sd*2.7,-5,ex+sd*3.4,-7.2,.5,P);}seg(c,ex,-5.4,ex,-7.8,.5,P);});
// Ozelot (KA21): Leopardenkopf (runde Ohren mit schwarzer Rückseite und weißem Fleck, Flecken auf Stirn und Scheitel), dazu zwei schwarze Streifen über die
// Backe nach hinten und ein Streifen vom Auge zum Scheitel, weiß ums Auge.
K.HEADS.ocelot=(c,D,SH,col,o)=>{K.HEADS.leopard(c,D,SH,col,o);const P=col.pat||'#1e1610';
 for(let i=0;i<2;i++){const y=.4+i*2.1;seg(c,1.4-i*.5,y,-3-i*.8,y+2,.6,P);}seg(c,3.6,-5.4,.6,-7.2,.5,P);};
K.HEADS_FRONT.ocelot=(c,D,SH,col,o)=>{K.HEADS_FRONT.leopard(c,D,SH,col,o);const P=col.pat||'#1e1610',ex=Math.max(-1,Math.min(1,o.yaw||0))*2;
 for(const sd of [-1,1]){seg(c,ex+sd*3.6,-.6,ex+sd*6.4,1.2,.5,P);seg(c,ex+sd*3.4,1.4,ex+sd*6,3.2,.5,P);seg(c,ex+sd*1.6,-5,ex+sd*1.2,-7.4,.45,P);}};
// Fell (KA15): Farben passend zu den Nahaufnahmen (KATZE_NAH Sorten lynx, caracal, serval), pat = Fleckenfarbe, tuft = Pinsel, Ohrspitze, Schwanzspitze.
K.COATS.lynx=[
 {id:'grey',name:'Grey',w:4,base:'#aa977c',light:'#e6dccb',shade:'#857259',dark:'#4f4232',muzzle:'#f2ede3',nose:'#c08a80',mane:'#e6dccb',maneDark:'#aa977c',eye:'#c8a640',tuft:'#191410',pat:'#3a2c20'},
 {id:'rufous',name:'Rufous',w:4,base:'#b48558',light:'#ead9c0',shade:'#8d6440',dark:'#553b24',muzzle:'#f3ebdd',nose:'#c48676',mane:'#ead9c0',maneDark:'#b48558',eye:'#caa43c',tuft:'#1a130e',pat:'#3e2a1a'},
 {id:'pale',name:'Pale winter',w:2,base:'#bcae98',light:'#ece6da',shade:'#968874',dark:'#5c5243',muzzle:'#f5f1ea',nose:'#c49088',mane:'#ece6da',maneDark:'#bcae98',eye:'#c6a84a',tuft:'#1c1814',pat:'#5a4a3a'}];
K.COATS.caracal=[
 {id:'brick',name:'Brick red',w:5,base:'#b5784a',light:'#eadac6',shade:'#8f5a33',dark:'#57361d',muzzle:'#f4ede2',nose:'#c2766a',mane:'#eadac6',maneDark:'#b5784a',eye:'#c9a23a',tuft:'#141010'},
 {id:'sandy',name:'Sandy',w:3,base:'#c29a6c',light:'#efe3d0',shade:'#9b744a',dark:'#5e4428',muzzle:'#f6efe4',nose:'#c47e70',mane:'#efe3d0',maneDark:'#c29a6c',eye:'#caa640',tuft:'#141010'}];
K.COATS.serval=[
 {id:'golden',name:'Golden',w:5,base:'#d2a65a',light:'#f2e6cc',shade:'#ab8038',dark:'#66491c',muzzle:'#f4ecda',nose:'#b5786a',mane:'#f2e6cc',maneDark:'#d2a65a',eye:'#c9a33e',tuft:'#15110c',pat:'#15110c'},
 {id:'pale',name:'Pale',w:3,base:'#d8b77c',light:'#f5ecd8',shade:'#b29458',dark:'#6c5430',muzzle:'#f6efe0',nose:'#bb7e70',mane:'#f5ecd8',maneDark:'#d8b77c',eye:'#c9a640',tuft:'#17130e',pat:'#17130e'}];
// Fell Rotluchs und Ozelot (KA21), passend zu den Nahaufnahmen (KATZE_NAH Sorten bobcat, ocelot). Rotluchs rötlich- bis graubraun mit dunklen Flecken, Pinsel und
// Schwanzspitze schwarz; Ozelot goldgelb bis grau mit schwarzen Fleckenketten und bräunlicher Mitte.
K.COATS.bobcat=[
 {id:'red',name:'Reddish brown',w:5,base:'#a98458',light:'#e6dac4',shade:'#84643e',dark:'#4e3a22',muzzle:'#f1ebe0',nose:'#c08678',mane:'#e6dac4',maneDark:'#a98458',eye:'#c9a23a',tuft:'#18120d',pat:'#2e2016'},
 {id:'grey',name:'Grey brown',w:3,base:'#9c8a72',light:'#e2d9ca',shade:'#776650',dark:'#463a2c',muzzle:'#f0ebe2',nose:'#bc8a80',mane:'#e2d9ca',maneDark:'#9c8a72',eye:'#c6a440',tuft:'#18140f',pat:'#2c2219'}];
K.COATS.ocelot=[
 {id:'golden',name:'Golden',w:5,base:'#c9a066',light:'#f1e6d0',shade:'#a27a40',dark:'#604624',muzzle:'#f5eee0',nose:'#b87e70',mane:'#f1e6d0',maneDark:'#c9a066',eye:'#b89a3a',tuft:'#17110b',pat:'#17110b'},
 {id:'grey',name:'Forest grey',w:3,base:'#b39e7c',light:'#ebe2d0',shade:'#8c7858',dark:'#544632',muzzle:'#f3ede2',nose:'#b48076',mane:'#ebe2d0',maneDark:'#b39e7c',eye:'#b49a40',tuft:'#18130d',pat:'#18130d'}];
})();
