// NW100 The Barber (Axt T, Turnierpreis). Erfunden, nach den Fasces der römischen Liktoren: ein Bündel aus Birken- oder Ulmenruten, mit roten Lederriemen um eine Axt gebunden, deren Blatt seitlich heraussteht. Als kurze Kampfaxt gab es das so nicht; Goldschere auf dem Blatt, Lorbeerreif, Dorn im Nacken und das flatternde Band sind dazugedacht.
// Das Rutenbündel ist absichtlich dicker als ein Stiel (Regel 9): Genau daran erkennt man die Fasces. Der Griff in der Hand bleibt schlank.
(()=>{let T0=-9,A0=0,W=0;      // letzte Zeit und Lage: daraus folgt, wie schnell die Axt gerade schwingt (den Preis gibt es je Welt nur einmal)
AT3ARSENALBILD.neu('nw100',{
 satz:'A little off the top. No complaints so far.',
 spitze:32,
 flaechen:[[8,14,25,14]],
 male(z,q){const O='#1d110b',L='#f3dfae',M='#cfa968',D='#8b6534',G='#e6ae34',N='#fff3b4',g='#94641c',C='#c5271f',c='#ff7a5e',d='#7a1414',S='#a9bac3',s='#d6e3e8',H='#ffffff',R='#141a20',E='#5d6d78';
  // Griff: schwarzes Leder, Goldfaden, Goldknauf mit rotem Stein
  z.rect(-15,-2,20,5,O);z.rect(-14,-1,19,3,'#3a2320');z.line(-14,-1,4,-1,'#7a5044');for(let x=-12;x<4;x+=3)z.line(x,1,x+1,-1,G);z.rect(-20,-3,6,7,O);z.rect(-19,-2,4,5,G);z.line(-19,-2,-16,-2,N);z.line(-19,2,-16,2,g);z.rect(-18,-1,2,3,C);z.pix(-18,-1,c);
  // Blatt: poliert wie ein Rasiermesser, schmaler Hals, beide Hörner spitz ausgezogen
  z.poly([[18,4],[26,4],[26,9],[28,12],[32,11],[32,18],[30,23],[26,27],[20,28],[14,26],[10,21],[8,14],[9,13],[14,15],[17,13],[18,9]],R);
  z.poly([[19,4],[25,4],[25,9],[27,13],[31,13],[31,18],[29,22],[25,26],[20,27],[15,25],[11,20],[9,15],[14,17],[18,14],[19,9]],S);
  z.rect(20,6,2,7,s);z.line(24,6,24,10,E);z.line(24,10,27,14,E);
  const k=[[9,14],[11,20],[15,25],[20,27],[25,26],[29,22],[31,18],[31,12]];for(let i=1;i<k.length;i++)z.line(...k[i-1],...k[i],H);z.line(12,19,16,24,s);z.line(16,24,20,26,s);z.line(20,26,24,25,s);z.line(24,25,28,21,s);z.line(28,21,30,17,s);
  // Goldschere
  z.line(18,16,24,22,g);z.line(25,16,19,22,G);z.line(24,16,18,22,G);z.line(19,16,25,22,g);z.pix(21,19,N);z.pix(22,19,N);
  [[24,11],[17,11]].forEach(([x],i)=>{x=i?17:23;z.rect(x,13,3,3,G);z.pix(x+1,14,S);z.pix(x,13,N)});
  // Dorn im Nacken
  z.poly([[18,-4],[26,-4],[24,-8],[23,-13],[21,-13],[20,-8]],R);z.poly([[19,-4],[25,-4],[23,-8],[22,-12],[21,-8]],S);z.line(21,-7,22,-12,H);z.line(23,-8,24,-5,E);
  // Rutenbündel: drei Ruten vorn, die Enden ungleich lang
  z.rect(4,-5,26,4,O);z.rect(6,-2,26,5,O);z.rect(3,2,26,4,O);
  for(const[x,y]of[[5,-4],[7,-1],[4,2]]){z.rect(x,y,24,3,M);z.line(x,y,x+23,y,L);z.line(x,y+2,x+23,y+2,D);z.pix(x+23,y+1,L);z.pix(x+12,y+1,D);z.pix(x+6,y+1,L);z.pix(x+15,y+1,L)}
  // zwei rote Riemen, vorn der Lorbeerreif
  for(const x of[9,16]){z.rect(x-1,-5,4,11,O);z.rect(x,-5,2,10,C);z.line(x,-5,x,1,c);z.line(x+1,1,x+1,4,d)}
  z.rect(24,-6,5,12,O);z.rect(25,-5,3,10,G);for(let y=-5;y<4;y+=3){z.pix(25,y,N);z.pix(26,y+1,N);z.pix(27,y+1,g);z.pix(26,y+2,g)}},
 // Das rote Band am mittleren Riemen: hängt in Ruhe zur Erde und weht, im Schlag zieht es der Klinge hinterher. Ganze Bildpunkte, zwei Enden, je in einem Zug
 lebt(k,t,p){const a=p.angle||0,dt=t-T0;if(dt!==0){let w=a-A0;w=Math.atan2(Math.sin(w),Math.cos(w));w=dt>0&&dt<.12?w/dt:0;W=dt>0&&dt<.12?W*.45+w*.55:0;T0=t;A0=a}
  const f=Math.max(-3.2,Math.min(3.2,W*.45)),m=Math.min(1,Math.abs(f)/1.5);let X=Math.sin(a)-m*.35,Y=Math.cos(a)-f;const l=Math.hypot(X,Y)||1;X/=l;Y/=l;const P=[];
  for(let e=0;e<2;e++)for(let i=1+e;i<6-e;i++){const v=Math.sin(t*(5+m*14)-i*1.1+e*2)*(i*.25+m*.8)+(e?-1:1)*(1+i*.5);P.push(Math.round(9+X*i*3-Y*v),Math.round((f>0?-4:4*Math.sign(Y||1))+Y*i*3+X*v))}
  k.fillStyle='#1d110b';for(let i=0;i<P.length;i+=2)k.fillRect(P[i]-1,P[i+1]-1,5,5);
  k.fillStyle='#d8302a';for(let i=0;i<P.length;i+=2)k.fillRect(P[i],P[i+1],3,3)}
})})();
