// NW360 The Long Complaint (Armbrust T, Turnierpreis). Erfunden: Der Schaft ist eine goldene Schriftrolle mit zwei Rollstäben, eng beschrieben; hinten hängt der Rest der Beschwerde herunter, mit rotem Siegel. Der Bogen besteht aus zwei Adlerschwingen.
// Die Schwingen malt lebt: gespannt sind sie nach hinten angelegt, beim Schuss schlagen sie auf, beim Spannen legen sie sich wieder an; im Sieg flattern sie. Neun Stellungen, einmal vorgemalt, danach je Bild nur ein Abdruck.
(()=>{
const R='#241407',P=['#6b3f12','#a8701f','#d9a236','#f5cf68','#fff3bd'],X0=0,Y0=33,N=9,F=[];
// Vorderkante der Schwinge, zugleich der Bogen: endet bei 11/±22, wo die Sehne sitzt
const L=[[24,3],[27,7],[26,12],[22,17],[17,20],[11,22]];
const stellung=i=>{if(F[i])return F[i];const c=F[i]=document.createElement('canvas');c.width=36;c.height=67;const g=c.getContext('2d'),a=i/(N-1);
 const zug=(x,y,u,v,w,f)=>{const n=Math.ceil(Math.hypot(u-x,v-y)*2),o=w>>1;g.fillStyle=f;for(let t=0;t<=n;t++)g.fillRect(Math.round(x+(u-x)*t/n)-o-X0,Math.round(y+(v-y)*t/n)-o+Y0,w,w)};
 for(const s of[-1,1]){
  // [Ansatz x, y, Winkel angelegt, Winkel aufgeschlagen (Grad, 0 = nach hinten, 90 = nach außen), Länge, Ton]
  const feder=([x,y,w0,w1,l,f])=>{const w=(w0+(w1-w0)*a)*Math.PI/180,u=x-Math.cos(w)*l,v=s*(y+Math.sin(w)*l),y0=s*y;zug(x,y0,u,v,5,R);zug(x,y0,u+(x-u)*.1,v+(y0-v)*.1,3,P[f]);zug(x,y0-1,u+(x-u)*.15,v-1+(y0-v)*.15,1,P[f+1]);zug(u+(x-u)*.12,v+(y0-v)*.12,u,v,2,P[4])};
  [[25,7,-4,12,12,1],[25,11,-6,28,13,1],[25,12,-5,140,12,1],[22,16,-1,118,13,1],[18,19,10,96,12,2],[14,20,20,72,11,2]].forEach(feder);
  // Deckfedern: kurz, eine Reihe darüber
  for(const[x,y]of[[25,9],[24,13],[21,16]]){const w=(-4+30*a)*Math.PI/180;zug(x,s*y,x-Math.cos(w)*6,s*(y+Math.sin(w)*6),3,P[0]);zug(x,s*y,x-Math.cos(w)*5,s*(y+Math.sin(w)*5),1,P[3])}
  for(const[w,f]of[[5,R],[3,P[2]]])for(let j=1;j<6;j++)zug(L[j-1][0],s*L[j-1][1],L[j][0],s*L[j][1],w,f);
  for(let j=1;j<6;j++)zug(L[j-1][0]+1,s*L[j-1][1],L[j][0]+1,s*L[j][1],1,s<0?P[4]:P[3]);
  zug(11,s*22,11,s*22,4,R);zug(11,s*22,11,s*22,2,P[4])}
 return c};
AT3ARSENALBILD.neu('nw360',{
 satz:'Forty pages of grievances. The last one is attached to a bolt.',
 spitze:34,
 flaechen:[[14,-8,20,17]],
 male(z,q){const G='#dba02f',H='#ffe88f',g='#8d5a17',B='#f7dd93',b='#e2b95a',T='#5b3413',S='#b3262b',s='#ff8068',D='#7a1a22',M='#8b99a2',W='#eef5f6';
  const zug=(p,w,c)=>{for(let i=1;i<p.length;i++){const[a,e]=p[i-1],[f,h]=p[i],n=Math.ceil(Math.hypot(f-a,h-e)*2),o=w>>1;for(let t=0;t<=n;t++)z.rect(Math.round(a+(f-a)*t/n)-o,Math.round(e+(h-e)*t/n)-o,w,w,c)}};
  // Der Rest der Beschwerde hängt vom hinteren Stab herunter, unten eingerollt
  z.poly([[-15,3],[-7,3],[-7,9],[-9,13],[-8,16],[-10,19],[-15,19],[-17,16],[-16,12],[-15,8]],R);z.poly([[-14,4],[-8,4],[-8,9],[-10,13],[-9,15],[-15,15],[-15,12],[-14,8]],B);
  z.line(-9,4,-9,9,b);for(const[x,y,e]of[[-13,6,-10],[-13,8,-11],[-14,10,-10],[-14,12,-12]])z.line(x,y,e,y,T);z.rect(-16,15,7,3,G);z.line(-16,15,-10,15,H);z.line(-15,17,-10,17,g);z.pix(-10,16,R);
  // Bogenkante unter den Schwingen, falls sie einmal nicht gemalt werden
  for(const k of[-1,1])for(const[w,c]of[[5,R],[3,P[2]]])zug(L.map(([x,y])=>[x,y*k]),w,c);
  // Abzug
  zug([[-1,4],[-2,7],[-5,9]],3,R);z.line(-1,4,-2,7,M);z.line(-2,7,-5,9,W);
  // Schaft: das aufgerollte Goldblatt, oben und unten umgeschlagen, dazwischen drei Zeilen Schrift
  z.rect(-14,-4,44,9,R);z.rect(-13,-3,42,7,B);z.line(-13,-3,28,-3,H);z.line(-13,-2,28,-2,G);z.line(-13,3,28,3,g);z.line(-13,2,28,2,b);
  for(let x=-2;x<28;x++){if((x*7+3)%5)z.pix(x,1,T);}z.line(-3,-1,28,-1,g);z.line(-3,0,28,0,R);
  // Nuss
  z.rect(-8,-4,6,9,R);z.rect(-7,-3,4,7,M);z.line(-7,-3,-4,-3,W);z.line(-7,-3,-7,3,W);z.pix(-5,0,G);z.pix(-4,3,'#4c5860');
  // Bindung mit dem Siegel aus rotem Wachs, zwei Bänder
  z.poly([[4,4],[7,4],[6,12],[4,10],[2,12]],R);z.poly([[8,4],[11,4],[12,11],[10,9],[8,11]],R);z.line(5,5,4,9,S);z.line(5,5,5,9,D);z.line(9,5,9,8,S);z.line(10,5,10,8,D);
  for(let y=-4;y<=5;y++)for(let x=2;x<13;x++){const d=(x-7.5)**2+(y-.5)**2;if(d<23)z.pix(x,y,d>14?R:d>9?S:d>6?D:S)}z.pix(5,-1,s);z.pix(6,-2,s);z.pix(5,-2,s);z.pix(7,0,H);z.pix(8,0,H);z.pix(7,1,H);z.pix(8,1,G);z.pix(8,-1,H);z.pix(7,2,G);
  // Rollstäbe: vorn und hinten, dunkelrotes Holz mit Goldknäufen
  for(const x of[-17,29]){z.rect(x-1,-7,6,15,R);z.rect(x,-6,4,13,B);z.line(x,-6,x,6,H);z.line(x+3,-6,x+3,6,g);z.line(x+2,-6,x+2,6,G);z.rect(x-1,-4,6,1,R);z.rect(x-1,4,6,1,R);z.line(x,-5,x+3,-5,D);z.line(x,5,x+3,5,D);
   for(const y of[-9,8]){z.rect(x,y-1,4,4,R);z.rect(x+1,y,2,2,G);z.pix(x+1,y,H)}}
  z.rect(33,-1,1,3,R);z.pix(32,0,R);z.pix(31,0,T)},
 lebt(c,t,p){const n=p.sieg?.5+.5*Math.cos(t*7):p.tension==null?1:Math.max(0,Math.min(1,p.tension)),a=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
  c.drawImage(stellung(Math.round((1-n)*(N-1))),X0,-Y0);c.imageSmoothingEnabled=a}
})})();
