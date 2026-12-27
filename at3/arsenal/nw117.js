// NW117 Golden Labrys of Arkalochori (Doppelaxt 6). Vorbild: die minoischen Weiheäxte aus der Höhle von Arkalochori, Kreta, um 1650 v. Chr.: 25 goldene Doppeläxte, nur wenige Zentimeter breit, dazu eine große aus Bronze mit 15 eingeritzten Zeichen, die niemand sicher lesen kann. Das erste Gold soll ein Kaninchen ausgegraben haben.
// Frei erfunden: die Größe als Kampfwaffe, die sichtbare Faltung des Blechs und die Zeichen (keine Kopie der Inschrift).
AT3ARSENALBILD.neu('nw117',{
 satz:'A rabbit dug it up. Everyone since has been buried by it.',
 spitze:36,
 flaechen:[[8,5,28,17],[8,-21,28,17]],
 male(z,q){const R='#2a1708',M='#d79a2f',L='#f0c457',H='#fff3bd',D='#a06a1e',T='#6b4312',K='#fffdf0',E='#2f211d',e='#5b4038',b='#8b6656';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  // Stiel: Ebenholz, mit schmalen Goldstreifen umwickelt; Knauf als gerollte Blechtuete
  for(let x=-14;x<33;x++)for(let y=-1;y<2;y++)p(x,y,y<0?b:y?E:e);
  for(let x=-10;x<16;x++){const k=((x-0)%7+7)%7-1;if(Math.abs(k)<2)p(x,k,k<0?H:k?D:L)}
  for(let x=-18;x<-13;x++){const h=x<-16?3:2;for(let y=-h;y<=h;y++)p(x,y,y===-h?H:y===h?T:(x&1)?M:L)}
  for(let x=32;x<35;x++){const h=x>33?1:2;for(let y=-h;y<=h;y++)p(x,y,y<0?H:y>0?D:M)}
  // zwei Faecher aus Goldblech: schmale Taille, weit geschwungene Ecken; das hintere Blatt schaut am Rand als Falz hervor
  const w=y=>2.2+10*Math.pow(Math.max(0,y-4)/14,1.7),cx=22;
  for(const s of[-1,1])for(let y=3;y<22;y++)for(let d=-12;d<=12;d++){
   const bogen=20.9-(d*d)/36,h=y<18?w(y):12.2-(y-18)*.5;if(y>bogen||Math.abs(d)>h)continue;
   const kante=y+1>bogen,r=h-Math.abs(d),falz=y>6&&r<1.4,naht=y>8&&r>=1.4&&r<2.4,g=d+y*(s<0?.5:-.5)+(s<0?-9:7);
   p(cx+d,s*y,kante?K:falz?(d<0?H:D):naht?T:y>bogen-3?H:y<11?(d<0?H:d>1?D:L):Math.abs(g)<1?H:s<0?L:M)}
  // Falzlinien und eingeritzte Zeichen, auf jedem Blatt andere
  for(const s of[-1,1]){for(let y=5;y<9;y++)p(cx,s*y,T);
   const Z=s<0?[[-5,14],[-5,15],[-5,16],[-4,14],[-6,16],[0,12],[-1,13],[1,13],[0,14],[0,15],[5,14],[4,15],[6,15],[5,16]]:[[-6,15],[-5,14],[-4,15],[-5,16],[-1,12],[0,12],[1,12],[0,13],[0,14],[-1,15],[1,15],[4,14],[5,14],[5,15],[5,16],[6,16]];
   for(const[d,y]of Z)p(cx+d,s*y,T)}
  // Huelse: das Blech laeuft einmal um den Stiel, mit gekniffener Naht
  for(let x=17;x<28;x++)for(let y=-3;y<4;y++)p(x,y,y<-2?H:y<0?L:y<2?M:y<3?D:T);
  for(let x=18;x<27;x+=2){p(x,-1,T);p(x,2,L)}
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c)}
});
