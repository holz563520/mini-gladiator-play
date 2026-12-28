// NR031 Char-Aina (verstärkt 3). Vorbild: persischer „Vier-Spiegel“-Panzer, 16. bis 18. Jh.: vier blank polierte Stahlplatten (Brust, Rücken, zwei Seiten mit Ausschnitt unter dem Arm) mit Goldrand auf grünem Samt, mit Riemen über dem Kettenhemd; dazu die Halbkugel des Kulah Khud mit langem Dorn, Nasenstange, Federhülse und gezacktem Kettenbehang, Unterarmschienen (Bazu Band), Kettenhosen mit Kniescheiben.
(()=>{const R='#171c20',S='#4c585f',s='#6f7d84',M='#a3b0b5',L='#cbd6d9',H='#ffffff',D='#5d6b72',G='#e0b04a',g='#8f6526',U='#ffe9a0',V='#1f6a58',v='#133f38',w='#3a937c',B='#6a3d25',b='#a06a40';
// Kettengeflecht: Ringe versetzt, hell auf dunkel; innen(x, y) sagt, wo
const kette=(z,x0,y0,x1,y1,innen)=>{for(let y=Math.round(y0);y<=y1;y++)for(let x=Math.round(x0);x<=x1;x++)if(!innen||innen(x,y))z.pix(x,y,(x+(y&1)*2)&3?((x+(y&1)*2)&3)===2?'#8b999f':S:'#343e44')};
// Spiegelplatte: Samtsaum, Goldrand, blanke Fläche mit schrägem Glanz
const spiegel=(z,x,y,b,h,ecke=1)=>{z.rect(x-1,y-1,b+2,h+2,R);z.rect(x,y,b,h,G);z.line(x,y+h-1,x+b-1,y+h-1,g);z.line(x+b-1,y+1,x+b-1,y+h-1,g);
 for(let j=1;j<h-1;j++)for(let i=1;i<b-1;i++){const k=i+j;z.pix(x+i,y+j,k<3?L:k===4||k===5?H:k===7?L:k>b+h-6?D:M)}
 if(ecke)for(const [i,j] of [[0,0],[b-1,0],[0,h-1],[b-1,h-1]])z.pix(x+i,y+j,R)};
AT3ARSENALBILD.neu('nr031',{
 satz:'Four mirrors, so he can watch himself lose from every side.',
 nah:{farben:{grund:'#6f7d84',metall:'#b4c0c4',kante:'#eef5f5',besatz:'#e0b04a',dunkel:'#2c363c',leder:'#6a3d25',stoff:'#1f6a58',niete:'#ffe9a0'}},
 helm(z,k,hinten){
  // Kettenbehang: vom Glockenrand bis auf die Schulter, unten in Zacken; vorn bleibt das Gesicht frei
  const x0=-9,x1=hinten?9:1,zack=x=>8+[0,2,4,2][((x+44)%4)],drin=(x,y)=>x>=x0+(y>9?1:0)&&x<=(hinten?x1-(y>9?1:0):y<4?-1:y<7?0:y<10?1:-1)&&y<=zack(x);
  for(let y=-2;y<=14;y++)for(let x=x0-1;x<=x1+1;x++)if(drin(x,y)||drin(x-1,y)||drin(x+1,y)||drin(x,y-1))z.pix(x,y,R);
  kette(z,x0,-2,x1,14,drin);for(let x=x0;x<=x1;x++)if(((x+44)%4)===2&&drin(x,12))z.pix(x,12,G);
  // Federhülse mit weißer Reiherfeder, steht vor der Glocke hoch
  const F=hinten?-1:1;z.poly([[5*F,-7],[6*F,-13],[8*F,-18],[11*F,-19],[12*F,-15],[12*F,-11],[9*F,-7]],R);
  z.line(6*F,-8,8*F,-15,'#c9c0a6');z.line(7*F,-8,9*F,-17,'#fffdf2');z.line(8*F,-8,10*F,-17,'#e9e4d2');z.line(8*F,-8,11*F,-14,'#fffdf2');z.line(8*F,-7,11*F,-12,'#c9c0a6');z.line(9*F,-18,10*F,-18,'#a5342a');z.pix(11*F,-17,'#a5342a');z.pix(11*F,-16,'#a5342a');z.pix(11*F,-15,'#d3604a');
  // Glocke: Halbkugel
  z.poly([[-10,0],[-10,-4],[-8,-8],[-4,-11],[1,-12],[5,-11],[9,-8],[11,-4],[11,0]],R);
  z.poly([[-9,-1],[-9,-4],[-7,-7],[-4,-10],[1,-11],[5,-10],[8,-7],[10,-4],[10,-1]],M);
  z.poly([[5,-9],[8,-6],[10,-3],[6,-3],[6,-7]],D);z.poly([[-8,-3],[-6,-7],[-3,-9],[-4,-6],[-5,-3]],L);z.line(-5,-7,-3,-9,H);z.line(-6,-6,-6,-5,H);
  // Goldranken von der Spitze herab
  for(const x of [-6,0,6]){z.line(x*.35,-10,x,-5,G);z.pix(x+1,-5,g)}
  // langer Dorn auf Goldfuß
  z.rect(-1,-19,3,8,R);z.rect(-2,-13,5,2,R);z.line(0,-19,0,-13,L);z.pix(0,-18,H);z.pix(0,-19,H);z.rect(-1,-12,3,1,G);z.pix(1,-12,g);z.pix(0,-15,G);
  // Stirnband mit Schriftzug
  z.rect(-10,-4,21,4,R);z.rect(-9,-3,19,2,G);for(let x=-8;x<10;x+=3){z.pix(x,-3,g);z.pix(x+1,-2,g)}z.pix(-9,-3,U);z.pix(-6,-3,U);
  if(!hinten){z.rect(5,-7,4,5,R);z.rect(6,-6,2,3,G);z.pix(6,-6,U);
   // Nasenstange: läuft durch eine Klammer, unten verbreitert
   z.rect(9,-6,3,12,R);z.rect(8,4,5,4,R);z.line(10,-5,10,4,L);z.rect(9,5,3,2,M);z.pix(9,5,H);z.pix(10,-6,G);z.rect(9,-3,3,2,G)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-10,10,-4,-1,3);z.ecken(1)},
 brust(z,x,y){
  kette(z,x-11,y-11,x+11,y+10);
  // Schatten an den Flanken, Halsausschnitt mit Samtborte
  for(let j=-10;j<=10;j++){z.pix(x-9,y+j,'#343e44');z.pix(x+9,y+j,'#343e44')}
  if(!z.hinten){z.poly([[x-5,y-11],[x+6,y-11],[x+2,y-8],[x-1,y-8]],v);z.line(x-5,y-10,x-1,y-8,G);z.line(x+6,y-10,x+2,y-8,G)}
  // Riemen: über die Schultern und quer zu den Seitenplatten
  for(const a of [-4,4]){z.rect(x+a-1,y-10,3,5,R);z.rect(x+a,y-10,1,4,b)}
  for(const c of [-4,1]){z.rect(x-9,y+c-1,19,3,R);z.rect(x-9,y+c,19,1,b)}
  // Seitenplatten, oben für den Arm ausgeschnitten
  spiegel(z,x-13,y-4,6,9,0);spiegel(z,x+8,y-4,6,9,0);
  // Brust- oder Rückenplatte auf Samt
  z.rect(x-6,y-8,13,13,R);z.rect(x-5,y-7,11,11,V);z.line(x-5,y-7,x+5,y-7,w);spiegel(z,x-4,y-6,9,9);
  // Mitte: goldene Rosette, Nieten in den Ecken
  z.pix(x,y-3,G);z.pix(x,y-2,U);z.pix(x-1,y-2,G);z.pix(x+1,y-2,G);z.pix(x,y-1,g);
  for(const c of [-4,1])for(const a of [-6,6]){z.pix(x+a,y+c,U)}
  // Schärpe aus Samt, darunter schaut das Kettenhemd heraus
  z.rect(x-11,y+5,23,4,R);z.rect(x-11,y+5,23,3,V);z.line(x-11,y+5,x+11,y+5,w);z.line(x-11,y+7,x+11,y+7,v);for(let a=-9;a<11;a+=4)z.pix(x+a,y+6,G);
  if(!z.hinten){z.rect(x-4,y+4,4,6,R);z.rect(x-3,y+5,2,5,w);z.pix(x-3,y+9,G);z.pix(x-2,y+9,G)}},
 glied(z,teil,l,br){const h=br/2;
  if(/ua$/.test(teil)){// weiter Kettenärmel, vorn gezackt, darunter Samt
   z.rect(-1,-h-1,l+1,br+2,R);z.rect(0,-h,l,br,V);z.line(0,-h,l-1,-h,w);const e=y=>l-5+[0,2][(y+40)&1];
   z.rect(-1,-h-2,l-3,br+4,R);kette(z,-1,-h-1,l-1,h,(x,y)=>x<=e(y));for(let y=Math.round(-h-1);y<=h;y++)z.pix(e(y),y,G)}
  else if(/fa$/.test(teil)){// Unterarmschiene: spitzer Bogen über den Ellbogen, zum Handgelenk schmal, Kettenstulpe auf der Hand
   z.rect(-1,-h-1,l+1,br+2,R);kette(z,0,-h,l-1,h-1);
   z.poly([[-8,0],[-5,-h-1],[-1,-h-2],[l-3,-h-1],[l-3,h+1],[-1,h+2],[-5,h+1]],R);z.poly([[-7,0],[-4,-h],[-1,-h-1],[l-4,-h],[l-4,h],[-1,h+1],[-4,h]],M);
   z.line(-1,-h-1,l-4,-h,H);z.line(0,h,l-4,h-1,D);z.line(-7,0,-4,-h,G);z.line(-7,0,-4,h,g);z.line(-4,0,0,0,L);z.rect(l-5,-h,1,br,G);z.pix(l-5,0,U);for(let x=2;x<l-6;x+=3){z.pix(x,0,G);z.pix(x+1,-1,g)}}
  else if(/t$/.test(teil)){// Schoß des Kettenhemds, unten in Zacken über grüner Pluderhose
   z.rect(-1,-h-1,l+2,br+2,R);z.rect(0,-h,l+1,br,V);z.line(0,-h,l,-h,w);z.line(0,h-1,l,h-1,v);
   const e=y=>Math.round(l*.62)+[0,1,2,1][(Math.round(y)+40)&3];z.rect(-1,-h-2,Math.round(l*.62)+1,br+4,R);kette(z,-1,-h-1,l,h,(x,y)=>x<=e(y));for(let y=Math.round(-h-1);y<=h;y++){z.pix(e(y)+1,y,R);z.pix(e(y),y,G)}}
  else{// Wadenschiene mit Goldrand, darüber die runde Kniescheibe
   z.rect(1,-h-1,l-2,br+2,R);kette(z,1,-h,l-3,h-1);z.rect(3,-h,l-6,br-1,M);z.line(3,-h,l-4,-h,H);z.line(3,h-2,l-4,h-2,D);z.rect(l-4,-h,1,br,G);z.line(5,0,l-6,0,g);for(let x=6;x<l-5;x+=3)z.pix(x,0,G);
   z.kreis(0,0,h+1,R);z.kreis(0,0,h,G);z.kreis(0,0,h-1,M);z.pix(-1,-1,H);z.pix(0,-1,L);z.pix(1,1,D);z.pix(0,0,U)}},
 schulter(z,x,y){// Kettenschulter, unten in Zacken mit Goldringen, oben der Riemen der Brustplatte
  const drin=(a,c)=>c>=-5+Math.max(0,Math.abs(a)-2)&&Math.abs(a)<=5&&c<=2+[0,1,2,1][(a+40)&3];
  for(let c=-6;c<=6;c++)for(let a=-7;a<=7;a++)if(drin(a,c)||drin(a-1,c)||drin(a+1,c)||drin(a,c-1)||drin(a,c+1))z.pix(x+a,y+c,R);
  kette(z,x-6,y-5,x+6,y+5,(p,q)=>drin(p-x,q-y));for(let a=-5;a<=5;a++)if(((a+40)&3)===2)z.pix(x+a,y+4,G);
  z.line(x-3,y-4,x+3,y-4,'#c3ced2');z.line(x-5,y-1,x-5,y+1,'#aab6ba')}
});
})();
