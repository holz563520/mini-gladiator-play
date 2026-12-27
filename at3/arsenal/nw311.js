// NW311 Spider Pattern (Netz 3). Vorbild: das Radnetz der Kreuzspinne: dichte Nabe außer der Mitte, freie Zone, ungleiche Speichen, dazwischen Fangfäden, die von Speiche zu Speiche nach innen durchhängen; geworfen wird es wie von der Kescherspinne. Als Netz aus hellem Flachs geknüpft, die Spannfäden ragen über den Rand hinaus und tragen Bleitropfen.
AT3ARSENALBILD.neu('nw311',{
 satz:'Eight legs would help. Two will have to do.',
 spitze:33,
 flaechen:[[-14,-26,48,54]],
 male(z,q){const R='#1d1b1c',S='#cfcabb',H='#fbf6e4',D='#8b8677',P='#5f737c',L='#a9bcc2',N='#eef6f6',W='#8c683c',V='#c69a5c',X=7,Y=0,
   // Speichen: Winkel in Grad, Länge bis zum Tropfen; ungleich wie im echten Netz
   A=[[3,24],[47,24],[88,21],[132,23],[180,14],[227,22],[270,22],[316,24]],n=A.length,
   p=(i,r)=>{const a=A[(i+n)%n],w=a[0]*Math.PI/180;return[X+Math.cos(w)*r,Y+Math.sin(w)*r*.96]},
   faden=(a,b,f,d)=>{const m=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])))||1;for(let i=0;i<=m;i++){const x=Math.round(a[0]+(b[0]-a[0])*i/m),y=Math.round(a[1]+(b[1]-a[1])*i/m);if(d)z.rect(x-1,y-1,3,3,f);else z.pix(x,y,f)}},
   // Fangfaden: zwei Hälften, die sich zur Nabe hin durchbiegen
   bogen=(i,r,f,d)=>{const lang=(A[(i+1)%n][0]-A[i][0]+360)%360,a=p(i,r*Math.min(1,A[i][1]/22)),b=p(i+1,r*Math.min(1,A[(i+1)%n][1]/22)),w=(A[i][0]+lang/2)*Math.PI/180,t=Math.hypot((a[0]+b[0])/2-X,(a[1]+b[1])/2-Y)*.8,c=[X+Math.cos(w)*t,Y+Math.sin(w)*t];faden(a,c,f,d);faden(c,b,f,d)};
  // Zugseil von der Faust bis zur Nabe
  z.rect(-15,-2,9,5,'#2b2118');z.rect(-14,-1,8,3,W);for(let x=-14;x<-6;x+=3){z.pix(x,1,'#5e4426');z.line(x,0,x+1,-1,V)}z.line(-19,-3,-16,-1,W);z.line(-20,1,-16,1,V);z.line(-18,4,-15,2,W);
  // dunkler Rand unter Außenring und Speichen, damit das Netz auf Sand zu sehen ist
  for(let i=0;i<n;i++){bogen(i,19,R,1);if(i!==4)faden(p(i,18),p(i,A[i][1]),R,1)}
  for(let i=0;i<n;i++)for(const r of [9,14.5])bogen(i,r,r<10?S:'#b9b29d');
  for(let i=0;i<n;i++){bogen(i,19,H);faden(p(i,2),p(i,A[i][1]),S);const a=p(i,A[i][1]*.55),b=p(i,A[i][1]*.8);faden(a,b,H)}
  // Knoten, wo Ring und Speiche sich treffen, und Tautropfen
  for(let i=0;i<n;i++){const k=p(i,19*Math.min(1,A[i][1]/22));z.pix(Math.round(k[0]),Math.round(k[1]),V);if(i%2){const t=p(i,14.5*A[i][1]/22);z.pix(Math.round(t[0]),Math.round(t[1]),N)}}
  // Nabe: eng gewickelt
  z.line(-7,0,4,0,V);z.rect(X-2,Y-1,5,3,S);z.rect(X-1,Y-2,3,5,S);z.pix(X,Y,R);z.line(X-1,Y-2,X+1,Y-2,H);z.pix(X-2,Y-1,H);z.pix(X+2,Y+1,D);z.pix(X+1,Y+2,D);
  // Bleitropfen an den Spannfäden
  for(let i=0;i<n;i++){if(i===4)continue;const k=p(i,A[i][1]).map(Math.round);z.rect(k[0]-2,k[1]-1,5,4,R);z.rect(k[0]-1,k[1]-2,3,6,R);z.rect(k[0]-1,k[1]-1,3,4,P);z.rect(k[0]-1,k[1]-1,2,2,L);z.pix(k[0]-1,k[1]-1,N)}}
});
