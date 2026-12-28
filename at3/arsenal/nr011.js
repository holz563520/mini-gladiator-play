// NR011 Boar-Tusk Hunter (Leder 3). Vorbild: Eberzahnhelm aus Mykene, 16. bis 13. Jh. v. Chr. (Grab 515 von Mykene, Dendra, Pylos): Filzkappe mit Lederriemen, darauf Reihen gespaltener Eberzähne, deren Biegung von Reihe zu Reihe die Richtung wechselt, Wangenklappen aus Zähnen, Knauf mit Rossschweif, an der Glocke ein großer Hauer als Horn (Hörner zeigen die Bilder der Zeit). Dazu ein Panzer aus breiten Lederbahnen, die einander wie beim Bronzepanzer von Dendra überlappen, Jagdkette aus Hauern, Zahnschienen am Unterarm und weiße Leinengamaschen mit Riemen.
(()=>{const mod=(a,n)=>((a%n)+n)%n,R='#22140d',Z1='#fff8de',Z2='#e6d5a6',Z3='#b39a66',ZD='#54371f',LH='#b9774a',HAAR='#2a2323',HL='#5d4c48';
// Lederbahn: vier hoch, oben helle Kante, unten Schatten auf die nächste, dazwischen Stiche aus Sehne
const bahn=(f,u,v)=>{const m=mod(v,4),r=Math.floor(v/4);return m===0?f.kante:m===3?f.dunkel:m===1&&mod(u+r*2,4)===0?Z2:f.grund};
AT3ARSENALBILD.neu('nr011',{
 satz:'Forty boars died for this helmet. Two of them won first.',
 delle:[0,-1],
 nah:{unter:{arm:'#7a4529',bein:'#d8cba8',schulter:'#8a5031'},farben:{grund:'#8a5031',metall:'#8a5031',kante:'#b9774a',besatz:'#e6d5a6',dunkel:'#3f2316',leder:'#6d3d25',stoff:'#d8cba8',niete:'#d99f4b'}},
 helm(z,k,hinten){const f=z.farben;
  // Rossschweif: steigt aus dem Knauf und fällt hinter dem Kopf herab
  const S=hinten||z.nah?[[0,-19],[0,-22],[1,-24],[3,-25],[5,-24],[6,-21],[6,-18]]:[[0,-19],[-1,-23],[-3,-25],[-6,-25],[-8,-23],[-9,-20],[-9,-17],[-9,-14],[-9,-11],[-9,-9]];
  for(const [x,y] of S)z.rect(x-2,y-1,5,4,R);
  for(let i=0;i<S.length;i++){const [x,y]=S[i];z.rect(x-1,y,3,3,HAAR);z.pix(x,y,HL);z.pix(x+(i&1),y+2,HL)}
  // Glocke: runder Kegel, drei Reihen Zähne auf Lederriemen
  const w=y=>9.4*Math.pow(Math.min(1,Math.max(.05,(y+18.5)/16)),.68);
  for(let y=-17;y<=-1;y++){const h=Math.round(w(y));z.rect(-h-1,y-1,2*h+3,3,R)}
  const reihe=(o,u,s)=>{for(let y=o;y<=u;y++){const h=Math.round(w(y)),t=(y-o)/(u-o),v=s*Math.round(2.2*Math.sin(t*1.9));for(let x=-h;x<=h;x++){const m=mod(x-v+20,4);z.pix(x,y,m===0?ZD:m===3||x===h?Z3:y===u&&m===2?Z3:m===1&&x<h*.6?Z1:Z2)}}};
  reihe(-16,-13,1);reihe(-11,-8,-1);reihe(-6,-3,1);
  for(const y of[-12,-7]){const h=Math.round(w(y));z.rect(-h,y,2*h+1,1,f.leder);z.pix(-h+2,y,LH);z.pix(-h+3,y,LH)}
  // großer Hauer als Horn vorn an der Glocke, von vorn und hinten zwei
  const horn=s=>{const P=[[5,-10],[7,-11],[8,-12],[9,-13],[10,-15],[10,-17],[9,-19]];for(const [x,y] of P)z.rect(s*x-1.5,y-1,4,4,R);P.forEach(([x,y],i)=>{z.rect(i>4?s*x:s*x-.5,y,i>4?1:2,2,i<1?f.niete:Z2);z.pix(s*x,y,i<1?'#ffe3a0':Z1)})};
  horn(1);if(hinten||z.nah)horn(-1);
  // Knauf aus Bronze
  z.rect(-3,-20,6,4,R);z.rect(-2,-19,4,2,f.niete);z.pix(-2,-19,'#ffe3a0');z.pix(1,-18,'#8f5f24');
  // Stirnriemen mit Bronzenieten
  z.rect(-10,-3,21,5,R);z.rect(-9,-2,19,3,f.leder);z.rect(-9,-2,19,1,LH);for(let x=-7;x<9;x+=4)z.pix(x,0,f.niete);
  // Wangenklappe: Leder mit liegenden Zähnen
  const lappen=(a,b,o,u)=>{z.poly([[a-1,o],[b+2,o],[b+2,u-1],[b,u+1],[a+1,u+1],[a-1,u-1]],R);for(let y=o;y<u;y++)for(let x=a;x<=b;x++)if(y<u-1||x>a&&x<b){const m=mod(y-o,3);z.pix(x,y,m===0?ZD:x===b?Z3:m===1?Z1:Z2)}};
  if(hinten){// Nackenschutz: vier Lederstreifen
   z.rect(-9,1,19,11,R);for(let x=-8;x<9;x+=4){z.rect(x,2,3,9-(x&4?1:0),f.grund);z.rect(x,2,1,9-(x&4?1:0),f.kante);z.pix(x+1,9,Z2)}}
  else if(z.nah){lappen(-10,-7,2,11);lappen(7,10,2,11)}
  else{lappen(-10,-6,2,10);z.line(-5,8,-2,9,R)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-10,10,-3,1,3);if(hinten){z.loch(10,2,3,10);z.rect(9,1,1,10,R);z.ecken(3,-10,6,10,14)}z.ecken(1,-13,-24,13,14)},
 brust(z,x,y){const f=z.farben;
  // breite Lederbahnen, in der Mitte durchhängend
  for(let b=-11;b<=10;b++)for(let a=-10;a<=10;a++)z.pix(x+a,y+b,bahn(f,a+20,b+15+Math.round(a*a/34)));
  z.rect(x-10,y-11,2,22,f.dunkel);
  if(z.hinten){// Rückenschnur
   z.rect(x-1,y-10,3,15,R);for(let a=-9;a<4;a+=3){z.line(x-1,y+a,x+1,y+a+1,Z2);z.pix(x+1,y+a,Z3)}}
  else{// Kragen aus Leinen und Jagdkette aus Hauern
   z.poly([[x-6,y-11],[x+7,y-11],[x+.5,y-6]],R);z.poly([[x-4,y-11],[x+5,y-11],[x+.5,y-8]],f.stoff);
   z.line(x-8,y-9,x-4,y-5,R);z.line(x-4,y-5,x+4,y-5,R);z.line(x+4,y-5,x+8,y-9,R);
   for(const [a,b,l] of [[-7,-7,3],[-4,-5,4],[0,-5,5],[4,-5,4],[7,-7,3]]){const s=a<0?1:a>0?-1:0;z.rect(x+a-1,y+b,3,l+1,R);z.rect(x+a,y+b,1,l-1,Z1);z.pix(x+a+(s||0),y+b+l-1,Z2);z.pix(x+a,y+b+l-1,Z3)}}
  // Gürtel mit Bronzescheibe
  z.rect(x-10,y+5,21,5,R);z.rect(x-10,y+6,21,3,f.leder);z.rect(x-10,y+6,21,1,LH);for(let a=-8;a<10;a+=4)z.pix(x+a,y+7,f.niete);
  if(!z.hinten){z.kreis(x,y+7,3,R);z.kreis(x,y+7,2,f.niete);z.pix(x-1,y+6,'#ffe3a0');z.pix(x,y+7,'#8f5f24')}},
 glied(z,teil,l,b){const f=z.farben,h=b/2;
  const bahnen=(a,e,d)=>{const o=Math.round(-h-d),n=Math.round(b+2*d);z.rect(a-1,o-1,e-a+1,n+2,R);for(let i=a;i<e;i++)for(let j=0;j<n;j++)z.pix(i,o+j,j===n-1&&mod(i-a,4)!==3?f.leder:bahn(f,j+1,i-a))};
  const riemen=(a,e)=>{z.rect(a,-h-1,e-a,b+2,R);z.rect(a,-h,e-a-1,b,f.stoff);z.rect(a,-h,e-a-1,1,'#f3ead0');z.rect(a,h-1,e-a-1,1,'#a3946c');for(let i=a+1;i<e-3;i+=4){z.line(i,-h,i+2,h-1,f.leder);z.pix(i+1,0,f.dunkel)}};
  if(/ua$/.test(teil))bahnen(0,l+1,1);
  else if(/fa$/.test(teil)){// Armschiene aus Hauern, längs aufgenäht
   const n=Math.round(b)+2,o=Math.round(-h-1);z.rect(0,o-1,l-1,n+2,R);z.rect(1,o,l-3,n,f.leder);
   for(let j=0;j<n;j++)for(let i=3;i<l-4;i++){const m=mod(j+(i>l*.55?1:0),3);if(m!==2)z.pix(i,o+j,m===0?Z1:Z2)}
   z.rect(1,o,2,n,f.kante);z.rect(l-4,o-1,2,n+2,R);z.rect(l-3,o,1,n,f.kante)}
  else if(/t$/.test(teil)){// Lederstreifen vom Schurz über dem Oberschenkel, ungleich lang
   riemen(l-7,l+1);const o=Math.round(-h-2),n=Math.round(b+4);for(let j=0;j<n;j++){const s=Math.floor(j/3),e=l-4-(s&1)*2,m=j%3;z.rect(-1,o+j,e+2,1,R);z.rect(0,o+j,e,1,m===0?f.kante:m===1?f.grund:f.dunkel);if(m===1){z.pix(e-2,o+j,f.niete);z.pix(3,o+j,Z2)}}z.rect(-1,o-1,l-3,1,R);z.rect(-1,o+n,l-3,1,R)}
  else{// Leinengamasche mit gekreuzten Riemen, unter dem Knie Zähne
   riemen(0,l+1);z.rect(1,-h-2,5,b+4,R);for(let j=0;j<Math.round(b)+2;j++){const m=j%3;z.rect(2,Math.round(-h-1)+j,3,1,m===2?ZD:m?Z2:Z1)}}},
 schulter(z,x,y){const f=z.farben;
  // drei Lederbahnen übereinander, jede steht etwas weiter ab; Zahnreihe am unteren Rand
  const w=b=>b<-4?4:b<-1?6:b<3?7:8;
  for(let b=-6;b<=5;b++)z.rect(x-w(b)-1,y+b-1,2*w(b)+3,3,R);
  for(let b=-6;b<=3;b++)for(let a=-w(b);a<=w(b);a++)z.pix(x+a,y+b,mod(b+6,3)===0?f.kante:mod(b+6,3)===2?f.dunkel:mod(a+b,5)===0?Z2:f.grund);
  for(let a=-w(5);a<=w(5);a++){const m=mod(a+20,3);for(let b=4;b<=6;b++)if(m!==2)z.pix(x+a,y+b,b===6?(m?Z3:Z2):m?Z2:Z1);else z.pix(x+a,y+b,b<6?ZD:R)}}
})})();
