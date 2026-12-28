// NR007 Scythian Scale Hide (Leder 2). Vorbild: Lederschuppenpanzer von der Seidenstraße, Subeixi oder skythisch, 8. bis 3. Jh. v. Chr. (Met 2000.66): 56 Reihen harter Lederschuppen mit Rohhautriemen auf weiches Leder genäht, breites Band um die Mitte, Schoß bis zum Oberschenkel. Dazu die hohe spitze Kappe der Saka und aufgenähte Goldplättchen auf Kappe, Band und Hose.
(()=>{const mod=(a,n)=>((a%n)+n)%n;
// eine Schuppe ist 4 breit und 3 lang, jede Reihe um eine halbe versetzt; u quer, v in Fallrichtung
const schuppe=(f,u,v,g)=>{const r=Math.floor(v/3),a=mod(u+(r&1)*2,4),b=mod(v,3);if(a===3||b===2&&a!==1)return f.dunkel;if(g&&b===1&&a===1&&mod(r*3+Math.floor((u+(r&1)*2)/4)*2,g)===0)return f.niete;return b===0?(a<2?f.kante:f.grund):a===0?f.kante:f.grund};
AT3ARSENALBILD.neu('nr007',{
 satz:'Fifty-six rows of dead cow. The cow was braver.',
 delle:[0,-2],
 nah:{unter:{arm:'#7d5230',bein:'#33465c',schulter:'#96653a'},farben:{grund:'#9c6a3c',metall:'#9c6a3c',kante:'#c9965c',besatz:'#33465c',dunkel:'#452a18',leder:'#7d5230',stoff:'#33465c',niete:'#f0c14e'}},
 helm(z,k,hinten){const f=z.farben,R='#1d120c',A='#5e3322',H='#8a5136',D='#3f2015',N=z.nah||hinten?0:-3;
  // steife Lederkappe mit Goldplättchen: spitzer Kegel mit hohlen Flanken, die Spitze lehnt etwas nach hinten
  const m=y=>N*Math.pow((-2-y)/17,1.4),w=y=>8.6*Math.pow((y+20)/18,1.7)+.8;
  for(let y=-19;y<=-2;y++){const a=Math.round(m(y)-w(y)),b=Math.round(m(y)+w(y));z.rect(a-1,y,b-a+3,1,R)}
  for(let y=-16;y<=-2;y++){const a=Math.round(m(y)-w(y)),b=Math.round(m(y)+w(y));for(let x=a;x<=b;x++)z.pix(x,y,x>b-1-(b-a)/5?D:x<a+1+(b-a)/5&&x>a?H:A)}
  // Naht und versetzte Reihen von Goldplättchen
  for(let y=-13;y<-4;y++)if(y&1)z.pix(Math.round(m(y))+1,y,D);
  for(const [a,y] of [[0,-13],[-2,-10],[2,-10],[-4,-7],[0,-7],[4,-7],[-6,-5],[-2,-5],[2,-5],[6,-5]]){const x=Math.round(m(y))+a;z.pix(x,y,f.niete)}
  // Goldhülse auf der Spitze
  z.rect(N-1,-17,3,2,f.niete);z.pix(N,-18,f.niete);z.pix(N-1,-17,'#fff0b4');z.pix(N+1,-16,'#a8792a');z.pix(N,-19,R);
  // Stirnband mit Goldplättchen
  z.rect(-10,-3,21,5,R);z.rect(-9,-2,19,3,f.besatz);z.rect(-9,-2,19,1,'#4c6681');for(let x=-8;x<9;x+=4){z.rect(x,-1,2,2,f.niete);z.pix(x,-1,'#fff0b4')}
  const lappen=(a,b,o,u,s)=>{z.poly([[a-1,o],[b+2,o],[b+2,u-1],[(a+b)/2+.5,u+2],[a-1,u-1]],R);for(let y=o;y<u;y++)for(let x=a;x<=b;x++)if(y<u-1||x>a&&x<b)z.pix(x,y,(x-a)%3===1&&(y-o)%s===1?f.niete:x===a?H:x===b?D:A)};
  if(hinten)lappen(-7,7,2,11,3);
  else if(z.nah){lappen(-10,-7,2,11,3);lappen(7,10,2,11,3)}
  else{lappen(-10,-6,2,10,3);z.line(-5,2,-3,8,R);z.line(-4,2,-2,8,f.leder)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-10,10,-3,1,3);z.ecken(1);if(hinten)z.ecken(2,-9,6,9,14)},
 brust(z,x,y){const f=z.farben,R='#2a1a10';
  for(let b=-11;b<=10;b++)for(let a=-10;a<=10;a++)z.pix(x+a,y+b,schuppe(f,a+1,b+12,5));
  z.rect(x-10,y-11,2,22,f.dunkel);
  if(z.hinten){// Schnürung aus Rohhaut
   z.rect(x-1,y-10,3,12,R);for(let a=-9;a<1;a+=3){z.line(x-1,y+a,x+1,y+a+1,f.kante);z.pix(x+1,y+a,f.kante)}z.rect(x-7,y-11,15,2,f.besatz)}
  else{// weicher Kragen, darin blaues Untergewand, am Rand Goldplättchen
   z.poly([[x-7,y-11],[x+8,y-11],[x+.5,y-4]],R);z.poly([[x-5,y-11],[x+6,y-11],[x+.5,y-6]],f.besatz);for(const [a,b] of [[-6,-10],[-4,-8],[-2,-6],[0,-4],[2,-6],[4,-8],[6,-10]])z.pix(x+a,y+b,f.niete)}
  // breites Band um die Mitte, darunter der Schuppenschoß
  z.rect(x-10,y+1,21,6,R);z.rect(x-10,y+2,21,4,f.leder);z.rect(x-10,y+2,21,1,'#a06d42');for(let a=-8;a<10;a+=4){z.rect(x+a,y+3,2,2,f.niete);z.pix(x+a,y+3,'#fff0b4')}
  if(!z.hinten){z.rect(x-2,y+2,5,4,R);z.rect(x-1,y+2,3,4,f.niete);z.pix(x-1,y+2,'#fff0b4');z.pix(x,y+4,'#a8792a')}},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#2a1a10';
  const schuppen=(a,e,d,g)=>{const o=Math.round(-h-d),n=Math.round(b+2*d);z.rect(a-1,o-1,e-a+1,n+2,R);for(let i=a;i<e;i++)for(let j=0;j<n;j++){const s=schuppe(f,j,i-a,g);if(i<e-1||s!==f.dunkel)z.pix(i,o+j,j===n-1&&s===f.kante?f.grund:s)}};
  const hose=(a,e,d)=>{z.rect(a-1,-h-d-1,e-a+2,b+2*d+2,R);z.rect(a,-h-d,e-a,b+2*d,f.stoff);z.rect(a,-h-d,e-a,1,'#4c6681');z.rect(a,h+d-1,e-a,1,'#233244');for(let i=a+2;i<e-1;i+=4){z.pix(i,-2,f.niete);z.pix(i+2,1,f.niete)}};
  if(/ua$/.test(teil))schuppen(0,l+1,1,4);
  else if(/fa$/.test(teil)){// Lederstulpe, mit Rohhaut geschnürt, Goldpunkte am Rand
   z.rect(0,-h-1,l-1,b+2,R);z.rect(1,-h,l-3,b,f.leder);z.rect(1,-h,l-3,1,'#a06d42');for(let i=3;i<l-4;i+=3){z.line(i,-h,i+1,h-1,f.kante);z.pix(i+1,0,f.dunkel)}z.rect(l-4,-h-2,3,b+4,R);z.rect(l-4,-h-1,2,b+2,f.kante);z.pix(l-4,-1,f.niete);z.pix(l-4,1,f.niete)}
  else if(/t$/.test(teil)){hose(l-7,l,1);schuppen(-1,l-4,3,5)}
  else{// Hose mit Goldplättchen, weicher Halbstiefel mit Riemen
   const m=Math.round(l*.5);hose(0,m+1,1);z.rect(m,-h-2,3,b+4,R);z.rect(m,-h-1,2,b+2,f.kante);z.rect(m+2,-h-1,l-m-1,b+2,R);z.rect(m+2,-h,l-m-2,b,f.leder);z.rect(m+2,-h,l-m-2,1,'#a06d42');z.rect(l-4,-h,1,b,f.niete)}},
 schulter(z,x,y){const f=z.farben,R='#2a1a10';
  // ausgestellter Schuppenkragen, unten stehen die Schuppen einzeln ab
  const w=b=>b<-5?3:b<-4?5:b<-2?6:b>4?6:7;
  for(let b=-6;b<=5;b++)z.rect(x-w(b)-1,y+b-1,2*w(b)+3,3,R);
  for(let b=-6;b<=6;b++)for(let a=-w(b);a<=w(b);a++){const s=schuppe(f,a+1,b+6,5);if(b<6||s!==f.dunkel)z.pix(x+a,y+b,s)}
  z.rect(x-3,y-6,7,1,f.kante)}
})})();
