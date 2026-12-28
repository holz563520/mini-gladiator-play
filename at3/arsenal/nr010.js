// NR010 Arctic Bone Row (Leder 3). Vorbild: Plättchenpanzer von beiden Seiten der Beringstraße (Kukulik auf St. Lawrence, Tschuktschen; Hough, Primitive American Armor, 1893): Reihen schmaler hoher Platten aus Walrosszahn und Knochen, je Platte bis zu sechs Löcher, mit Rohhautriemen aneinandergebunden und leicht überlappend. Dazu Robbenfellkapuze mit Wolfspelzrand, Knochenleiste am Unterarm und Fellstiefel.
(()=>{const mod=(a,n)=>((a%n)+n)%n,R='#24170f',K='#e6dbb6',L='#fbf5dc',S='#b9a77c',U='#8d7a55',P='#b9ad97',p='#6f6253',W='#e4dcc8';
// Knochenplättchen: 3 breit (2 Knochen, 1 Fuge), 6 hoch, darunter die Riemenreihe; u quer, v in Fallrichtung
const reihe=(f,u,v,h=6)=>{const r=Math.floor(v/h),a=mod(u+(r&1),3),b=mod(v,h),n=mod(Math.floor((u+(r&1))/3)*5+r*3,7);
 if(b===h-1)return a===2?f.dunkel:f.leder;if(a===2)return b===0?f.dunkel:U;if(b===1&&a===0)return f.dunkel;return b===0?(a?K:L):a?(n===3?U:S):n===5?S:K};
const fell=(f,u,v)=>{const n=mod(u*7+v*5+Math.floor(v/2)*3,11);return n===0?f.dunkel:n<3?'#8c6140':f.grund};
const pelz=(z,x,y,i)=>{z.rect(x-1,y-1,3,3,i&1?P:p);z.pix(x,y,i%3?P:W);z.pix(x+(i%3)-1,y-1,W);z.pix(x+1,y+1,p);z.pix(x-1,y+1,i%4?p:'#4d4137')};
AT3ARSENALBILD.neu('nr010',{
 satz:'Every row used to bite something.',
 delle:[0,-1],
 nah:{unter:{arm:'#6f4a30',bein:'#6f4a30',schulter:'#6f4a30'},farben:{grund:'#6f4a30',metall:'#dccfa8',kante:'#fbf5dc',besatz:'#a4532f',dunkel:'#38241a',leder:'#8f4a2c',stoff:'#6f4a30',niete:'#e6dbb6'}},
 helm(z,k,hinten){const f=z.farben,v=!hinten&&!z.nah;
  // Kapuze aus Robbenfell: hinten rund, oben ein weicher Zipfel, fällt bis auf den Nacken
  const lk=y=>y<-9?-2-Math.round((y+13)*1.1):y<-4?-8-Math.round((y+9)*.4):y<7?-10:-11,re=y=>y<-9?2+Math.round((y+13)*1.3):y<-4?7+Math.round((y+9)*.4):y<7?9:v?6:10;
  const offen=(x,y)=>!hinten&&y>=0&&y<=7&&x>=(v?-4:-6)&&x<=(v?8:6);
  for(let y=-14;y<=11;y++)for(let x=lk(Math.max(-13,y))-1;x<=re(Math.max(-13,y))+1;x++)if(!offen(x,y))z.pix(x,y,R);
  for(let y=-13;y<=10;y++)for(let x=lk(y);x<=re(y);x++)if(!offen(x,y))z.pix(x,y,x<lk(y)+2&&y<5?'#8c6140':x>re(y)-2?f.dunkel:fell(f,x,y));
  // der Zipfel kippt nach hinten, daran ein Wolfsschwanz
  const t=hinten||z.nah?-1:-7;z.poly([[t-3,-17],[t,-19],[t+4,-17],[t+8,-12],[t,-9],[t-2,-12]],R);z.poly([[t-2,-16],[t,-18],[t+3,-16],[t+7,-12],[t,-10],[t-1,-13]],f.grund);z.line(t,-17,t+5,-13,'#8c6140');
  if(v){z.poly([[-12,-17],[-8,-18],[-8,-13],[-10,-8],[-12,-6]],R);for(let y=-16;y<-8;y++)for(let x=-11;x<-8;x++)z.pix(x,y,(x+y)%3?P:mod(y,2)?W:p);z.pix(-11,-8,p)}
  // zwei Reihen Knochenplättchen über den Scheitel genäht
  for(let y=-10;y<-4;y++)for(let x=lk(y)+2;x<=re(y)-2;x++)z.pix(x,y,reihe(f,x+30,y+10));
  if(hinten){for(let y=-4;y<2;y++)for(let x=-8;x<=8;x++)z.pix(x,y,reihe(f,x+30,y+10));z.line(0,3,0,9,f.dunkel);for(let y=3;y<9;y+=2){z.pix(-1,y,f.leder);z.pix(1,y+1,f.leder)}
   for(let i=0,y=-3;y<=8;y+=2,i++){pelz(z,v?-10:10,y,i)}for(let i=0,x=-9;x<=9;x+=2,i++)z.rect(x,10,1,2,i&1?P:p)}
  else{// Wolfspelz rund ums Gesicht, ausgefranst
   const a=v?-5:-7,b=v?8:7;let i=0;for(let x=a;x<=b;x+=2)pelz(z,x,-2-(i&1),i++);for(let y=0;y<=8;y+=2)pelz(z,a-(i&1),y,i++);for(let y=0;y<=6;y+=2)pelz(z,b+1+(i&1),y,i++);for(let x=a+1;x<=b;x+=2)pelz(z,x,9+(i&1),i++);
   // Zugriemen mit Knochenknebel
   z.line(1,11,1,13,f.leder);z.rect(0,13,3,1,L)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.ecken(1);if(hinten)z.ecken(2,-13,5,13,14)},
 brust(z,x,y){const f=z.farben;
  for(let b=-11;b<=10;b++)for(let a=-10;a<=10;a++)z.pix(x+a,y+b,b<-7?fell(f,a,b):reihe(f,a+30,b+7));
  for(let b=-7;b<=10;b++){z.pix(x-9,y+b,mod(b,6)===4?f.dunkel:U);z.pix(x+9,y+b,mod(b,6)===4?f.dunkel:U)}
  z.rect(x-10,y-8,21,1,R);
  if(z.hinten){z.rect(x-1,y-7,3,18,R);z.rect(x,y-7,1,18,f.leder);for(let b=-6;b<10;b+=3){z.pix(x-1,y+b,K);z.pix(x+1,y+b+1,K)}}
  else{// zwei Trageriemen, in der Mitte eine geritzte Platte
   for(const s of[-6,6]){z.rect(x+s-1,y-11,3,5,R);z.rect(x+s,y-11,1,5,f.leder);z.pix(x+s,y-7,L)}
   z.rect(x-2,y-6,5,7,R);z.rect(x-1,y-5,3,5,K);z.line(x-1,y-5,x+1,y-5,L);z.pix(x,y-3,f.besatz);z.pix(x-1,y-2,f.besatz);z.pix(x+1,y-2,f.besatz);z.pix(x,y-1,f.besatz)}
  // breiter Riemen um die Hüfte
  z.rect(x-10,y+4,21,3,R);z.rect(x-10,y+5,21,1,f.leder);for(let a=-8;a<10;a+=4)z.pix(x+a,y+5,L)},
 glied(z,teil,l,b){const f=z.farben,h=b/2;
  const pelle=(a,e,d)=>{z.rect(a-1,-h-d-1,e-a+2,b+2*d+2,R);for(let i=a;i<e;i++)for(let j=0;j<b+2*d;j++)z.pix(i,Math.round(-h-d)+j,j===0?'#8c6140':j>=b+2*d-1?f.dunkel:fell(f,i,j))};
  const saum=(i,d)=>{const o=Math.round(-h-d),n=Math.round(b+2*d);z.rect(i-2,o-1,5,n+2,R);for(let j=0;j<n;j++){z.rect(i-1+(j%3===1?-1:0),o+j,j%2?4:3,1,j%2?P:p);z.pix(i,o+j,W)}};
  // Reihen quer übers Glied, unten stehen die Platten einzeln ab
  const platten=(a,e,d)=>{const o=Math.round(-h-d),n=Math.round(b+2*d);z.rect(a-1,o-1,e-a+1,n+2,R);for(let i=a;i<e;i++)for(let j=0;j<n;j++){if(i===e-1&&mod(j,3)===2)continue;z.pix(i,o+j,i===e-1?(mod(j,3)?S:K):reihe(f,j+3,i-a))}};
  if(/ua$/.test(teil)){pelle(0,l+1,1);platten(0,Math.min(l-1,7),2)}
  else if(/fa$/.test(teil)){// Knochenleisten längs, mit drei Riemen festgebunden, Pelzrand am Handgelenk
   pelle(0,l-1,1);const o=Math.round(-h-1),n=Math.round(b+2);for(let j=0;j<n;j++)z.rect(2,o+j,l-6,1,j%3===2?U:j%3?S:K);z.rect(2,o,l-6,1,L);for(let i=3;i<l-4;i+=4){z.rect(i,o-1,1,n+2,f.leder);z.pix(i,o,f.besatz)}saum(l-3,2)}
  else if(/t$/.test(teil)){pelle(l-6,l,1);platten(-1,l-3,3)}
  else{// Schiene aus Plättchen, darunter Fellstiefel mit Pelzrand
   const m=Math.round(l*.55);pelle(m,l,1);platten(0,m,2);saum(m+1,3);z.rect(l-3,-h-1,1,b+2,f.leder)}},
 schulter(z,x,y){const f=z.farben,w=b=>b<-4?4:b<-2?6:b<2?8:9;
  // abstehende Knochenplatten, unten verschieden lang
  for(let b=-6;b<=5;b++)z.rect(x-w(b)-1,y+b-1,2*w(b)+3,3,R);
  for(let b=-6;b<=6;b++)for(let a=-w(b);a<=w(b);a++){const s=mod(a+9,3);if(b>4&&(s===2||b===6&&mod(a+9,6)>2))continue;z.pix(x+a,y+b,b<-4?fell(f,a,b):b===-4?f.leder:s===2?R:b===-2&&!s?f.dunkel:b===5||b===6?S:s?S:b===-3?L:K)}
  z.rect(x-w(1),y+2,2*w(1)+1,1,f.leder)}
})})();
