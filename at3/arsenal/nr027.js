// NR027 Lamellar Steppe (verstärkt 2). Vorbild: Lamellenpanzer der Reitervölker der Steppe, Awaren (6.–7. Jh.) bis Mongolen (13. Jh.): Hunderte kleiner Eisenplättchen, mit roten Schnüren zu waagrechten Reihen gebunden; hoher Spitzhelm aus senkrechten Lamellen mit rotem Rosshaar, Brauenblech, Fellrand und Nackenbehang, breite Schulterlappen, lange Schöße über den Schenkeln, Filzstiefel.
{
const R='#1c1a1d',M='#8b989d',H='#dbe4e4',S='#5d6a71',K='#c23a2e',Q='#74201c',F='#5b4131',FH='#93704f';
// Feld aus Plättchen: Reihen je 3 hoch (Glanz, Blech, Schatten), darunter die rote Schnur; versetzt, mit dunkler Fuge
const lam=(z,x0,y0,w,h,v)=>{z.rect(x0,y0,w,h,M);for(let r=0;r*4<h;r++){const y=y0+r*4,n=Math.min(3,h-r*4);z.rect(x0,y,w,1,H);if(n>2)z.rect(x0,y+2,w,1,S);for(let a=(r%2+(v||0))%3;a<w;a+=3)z.rect(x0+a,y,1,n,S);if(h-r*4>3){z.rect(x0,y+3,w,1,K);for(let a=(r%2)+1;a<w;a+=3)z.pix(x0+a,y+3,Q)}}};
AT3ARSENALBILD.neu('nr027',{
 satz:'Four hundred plates, one red string. Do not pull the string.',
 delle:[0,-2],
 nah:{farben:{grund:'#8b989d',metall:'#8b989d',kante:'#dbe4e4',besatz:'#c23a2e',dunkel:'#3a4348',leder:'#6a4a33',stoff:'#c23a2e',niete:'#e0b45c'}},
 helm(z,k,hinten){const N=z.farben.niete;
  // Rosshaar: kurzer roter Schweif von der Spitze nach hinten
  z.poly([[1,-18],[-3,-18],[-8,-17],[-11,-13],[-12,-8],[-9,-9],[-8,-6],[-5,-11],[0,-15]],R);z.poly([[0,-17],[-3,-17],[-7,-16],[-10,-12],[-10,-10],[-8,-11],[-7,-9],[-4,-13],[0,-16]],K);z.line(-2,-16,-8,-13,'#ea6a55');z.line(-3,-15,-7,-10,Q);
  // Nackenbehang aus Plättchen; das Gesicht bleibt frei
  if(hinten){z.poly([[-9,-1],[9,-1],[12,12],[-12,12]],R);lam(z,-8,1,17,10,1);z.poly([[-9,1],[-7,1],[-9,11],[-11,11]],S);z.poly([[9,1],[10,1],[11,11],[9,11]],S)}
  else if(z.nah){// Nahaufnahme von vorn: Behang links und rechts, das Gesicht dazwischen frei
   for(const m of [0,1]){const X=x=>m?2-x:x;z.poly([[X(-9),-1],[X(-6),-1],[X(-6),6],[X(-5),12],[X(-13),12],[X(-11),5]],R);lam(z,m?8:-9,1,3,4,m);lam(z,m?8:-10,5,4,4,m);lam(z,m?8:-11,9,5,2,m)}}
  else{z.poly([[-9,-1],[-1,-1],[-1,5],[1,9],[1,13],[-13,13],[-11,5]],R);lam(z,-9,1,7,4,1);lam(z,-11,5,10,4,2);lam(z,-12,9,12,3,0);z.line(-1,1,-1,5,Q);z.line(-1,5,0,8,Q)}
  // Spitzhelm: geschwungener Kegel aus senkrechten Lamellen
  z.poly([[-10,-1],[-9,-6],[-5,-10],[-1,-14],[0,-18],[2,-18],[3,-14],[7,-10],[10,-6],[11,-1]],R);
  z.poly([[-9,-1],[-8,-5],[-4,-9],[0,-13],[2,-13],[6,-9],[9,-5],[10,-1]],M);
  z.poly([[7,-8],[9,-5],[10,-1],[6,-1]],S);z.poly([[-8,-2],[-7,-5],[-4,-8],[-5,-2]],H);
  for(const [a,b] of [[-6,-1],[-2,0],[2,1],[6,2]]){z.line(a,-2,b,a===-6||a===6?-9:-12,S)}
  z.line(-7,-5,8,-5,K);for(let a=-6;a<9;a+=3)z.pix(a,-5,Q);z.line(-3,-9,5,-9,K);
  // Knauf und Spitze aus Messing
  z.rect(-1,-15,4,3,R);z.rect(0,-15,2,2,N);z.rect(1,-18,1,4,H);z.pix(0,-13,N);
  // Fellrand, vorn das Brauenblech
  z.rect(-10,-3,21,4,R);z.rect(-9,-2,19,2,F);for(let a=-9;a<10;a+=2){z.pix(a,-2,FH);z.pix(a+1,0,a<0||hinten?F:R)}
  if(z.nah&&!hinten){z.rect(-6,-1,15,2,R);z.rect(-5,-1,13,1,N);z.rect(-6,0,2,2,R);z.rect(7,0,2,2,R);z.rect(0,-1,3,6,R);z.rect(.5,-1,2,5.5,M);z.rect(.5,-1,.7,5.5,H)}
  else if(!hinten){z.rect(1,-1,10,3,R);z.rect(2,-1,8,1,N);z.pix(2,0,N);z.pix(9,0,N);z.rect(5,0,2,3,R);z.pix(6,0,H);z.pix(6,1,M)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-10,10,-3,0,3);z.ecken(1)},
 brust(z,x,y){const N=z.farben.niete;
  z.rect(x-11,y-11,23,22,R);lam(z,x-10,y-9,21,20,0);
  // dunkle Flanken geben die Wölbung
  for(let b=-9;b<11;b++){z.pix(x-9,y+b,S);z.pix(x+8,y+b,S);z.pix(x+9,y+b,'#3a4348')}
  if(z.hinten){z.rect(x-6,y-10,13,2,F);for(let a=-6;a<7;a+=2)z.pix(x+a,y-10,FH)}
  else{// Fellkragen, runde Brustscheibe
   z.poly([[x-8,y-11],[x+9,y-11],[x+4,y-6],[x-3,y-6]],F);for(const [a,b] of [[-6,-10],[-4,-8],[-2,-7],[1,-8],[3,-7],[5,-9],[7,-10],[0,-10]])z.pix(x+a,y+b,FH);
   z.kreis(x,y-1,3,R);z.kreis(x,y-1,2,N);z.pix(x-1,y-2,'#fff0bc');z.pix(x+1,y,'#96692a')}
  // Gürtel mit Schnalle
  z.rect(x-11,y+5,23,3,R);z.rect(x-11,y+5,23,2,'#6a4a33');z.rect(x-11,y+5,23,1,'#96704d');if(!z.hinten){z.rect(x-2,y+4,5,4,R);z.rect(x-1,y+5,3,2,N)}else for(const a of [-6,0,6])z.pix(x+a,y+5,N)},
 glied(z,teil,l,b){const h=b/2,N=z.farben.niete;
  // Reihen quer zum Glied: Plättchen, dann rote Schnur
  const reihen=(a,e,hh)=>{for(let x=a,r=0;x<e;x+=4,r++){const n=Math.min(3,e-x);z.rect(x,-hh,n,2*hh,M);z.rect(x,-hh,1,2*hh,H);if(n>2)z.rect(x+2,-hh,1,2*hh,S);for(let u=-hh+(r%2)+1;u<hh;u+=3)z.rect(x,u,n,1,S);if(x+3<e){z.rect(x+3,-hh,1,2*hh,K);z.pix(x+3,0,Q)}}};
  if(/ua$/.test(teil)){z.rect(-1,-h-1,l+1,b+2,R);z.rect(0,-h,l-1,b,Q);z.rect(0,-h,l-1,1,K);for(let x=2;x<l;x+=3)z.rect(x,-h,1,b,'#531512')}
  else if(/fa$/.test(teil)){// Lederstulpe mit drei Eisenschienen
   z.rect(0,-h-1,l,b+2,R);z.rect(0,-h,l-1,b,'#6a4a33');z.rect(0,-h,l-1,1,'#96704d');z.rect(3,-h-1,l-5,b+2,R);z.rect(3,-h,l-6,b,M);z.rect(3,-h,l-6,1,H);z.rect(3,0,l-6,1,S);z.rect(4,-h,1,b,K);z.rect(l-5,-h,1,b,K)}
  else if(/t$/.test(teil)){// langer Schoß, nach unten ausgestellt, unten Fellrand
   const e=l-2;z.poly([[-2,-h-1],[e,-h-4],[e+1,-h-3],[e+1,h+3],[e,h+4],[-2,h+1]],R);reihen(-1,e-2,Math.floor(h)+1);
   for(let x=5;x<e-2;x++){z.rect(x,-h-2,1,1,x%4===2?K:H);z.rect(x,h+1,1,1,x%4===2?Q:S)}
   z.rect(e-2,-h-2,2,b+4,F);for(let u=-h-2;u<h+2;u+=2)z.pix(e-2+(Math.round(u+20)%4>1?1:0),u,FH)}
  else{// Filzstiefel mit Lamellen vorn, Knie aus Leder, Riemen
   z.rect(-1,-h-2,l+1,b+4,R);z.rect(0,-h-1,l-1,b+2,'#6b5a4a');z.rect(0,-h-1,l-1,1,'#94816a');z.rect(0,h,l-1,1,'#453a30');
   reihen(3,l-3,Math.max(2,Math.floor(h)));z.rect(0,-h-1,2,b+2,F);z.pix(0,-h,FH);z.pix(1,0,FH);z.pix(0,h-1,FH);z.rect(l-3,-h-1,1,b+2,Q)}},
 schulter(z,x,y){const N=z.farben.niete;
  // breiter, eckiger Lappen aus drei Reihen, steht über den Arm hinaus
  z.poly([[x-7,y-4],[x-4,y-6],[x+5,y-6],[x+8,y-3],[x+9,y+8],[x-9,y+8]],R);lam(z,x-6,y-4,13,3,0);z.rect(x-7,y-1,15,1,K);lam(z,x-7,y,15,3,1);z.rect(x-7,y+3,15,1,K);lam(z,x-8,y+4,16,3,2);
  for(let a=-6;a<8;a+=3){z.pix(x+a,y-1,Q);z.pix(x+a+1,y+3,Q)}z.rect(x-3,y-5,8,1,F);z.pix(x-2,y-5,FH);z.pix(x+1,y-5,FH);z.pix(x+4,y-5,FH)}
});
}
