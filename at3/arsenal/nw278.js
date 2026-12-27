// NW278 Hoplite's Farewell (Wurfspeer 6+). Vorbild: kleine bronzene Speerspitzen, wohl für Wurfspeere, blattförmig mit breitem Mittelgrat, langer Tülle, Ringwülsten und eingeritzten Kreuzlinien (Worcester Art Museum 2014.662 und 2014.663, etwa 1200 bis 800 v. Chr.), dazu die Wurfschnur griechischer Speerwerfer. Das Rautenband auf der Klinge, die Purpurfarbe, die Goldtroddeln und die Größe der Spitze sind erfunden.
AT3ARSENALBILD.neu('nw278',{
 satz:'He waved goodbye. It was still in his hand at the time.',
 spitze:44,
 flaechen:[[23,-6,21,14]],
 male(z,q){const R='#1b0f0a',W='#5f3a24',V='#9c6a42',X='#3a2114',B='#c47a34',b='#e6a85c',H='#fff0c4',D='#7c4419',P='#7a1f6e',p='#c65cb4',G='#ecb83c',N='#fff3b0',g='#97651b',T='#3f8f7c';
  // Schaft: dunkle Esche
  z.rect(-19,-2,38,5,R);z.rect(-18,-1,36,3,W);z.line(-18,-1,17,-1,V);z.line(-18,1,17,1,X);z.line(-14,0,-10,0,V);
  // Fuß: vierkantiger Bronzedorn
  z.poly([[-22,0],[-18,-2],[-16,-3],[-14,-3],[-14,4],[-16,4],[-18,3],[-22,1]],R);z.poly([[-21,0],[-18,-1],[-15,-2],[-15,3],[-18,2],[-21,1]],B);z.line(-20,0,-16,-1,b);z.line(-15,-2,-15,2,H);z.line(-20,1,-16,2,D);
  // Griff und Schnurwicklung: Purpur mit Goldfaden
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,P);for(let x=-6;x<6;x+=2)z.line(x,1,x+1,-1,p);z.rect(-8,-2,2,5,G);z.pix(-8,-2,N);z.rect(6,-2,2,5,G);z.pix(6,-2,N);
  z.rect(10,-3,6,7,R);z.rect(11,-2,4,5,P);z.line(11,2,12,-2,p);z.line(13,2,14,-2,p);z.pix(12,0,G);z.pix(14,1,G);
  // Tülle mit Ringwülsten
  z.rect(17,-2,8,5,R);z.rect(17,-1,8,3,B);z.line(17,-1,24,-1,b);z.line(17,1,24,1,D);for(const x of[18,21]){z.rect(x-1,-3,3,7,R);z.rect(x,-2,1,5,G);z.pix(x,-2,N);z.pix(x,2,g)}
  // Klinge: breites Blatt, die Schultern runden sich nach hinten aus, vorn lang zugespitzt
  z.poly([[22,-1],[24,-5],[27,-6],[31,-5],[37,-3],[44,0],[44,1],[37,4],[31,6],[27,7],[24,6],[22,2]],R);
  z.poly([[23,-1],[25,-4],[27,-5],[31,-4],[37,-2],[43,0],[43,1],[37,3],[31,5],[27,6],[25,5],[23,2]],B);
  z.poly([[24,-1],[25,-4],[27,-5],[31,-4],[37,-2],[41,-1],[24,-1]],b);z.line(25,-4,27,-5,H);z.line(27,-5,31,-4,H);z.line(31,-4,37,-2,H);z.line(37,-2,42,0,H);z.line(25,5,27,6,D);z.line(27,6,31,5,D);z.line(31,5,37,3,D);z.line(37,3,42,1,D);
  // Rautenband auf dem Mittelgrat: dunkel geritzt, Gold darin; in den Ecken Grünspan
  z.line(24,0,42,0,H);for(const x of[27,32,37]){z.rect(x-1,-1,3,3,R);z.pix(x-2,0,R);z.pix(x+2,0,R);if(x<37){z.pix(x,-2,R);z.pix(x,2,R)}z.rect(x-1,0,3,1,G);z.pix(x,-1,N);z.pix(x,1,g)}z.pix(25,4,T);z.pix(26,4,T);z.pix(24,3,T)},
 // zwei Schnurenden mit Goldtroddeln: hängen zur Erde und pendeln, das eine dem anderen nach. Ganze Bildpunkte, wenige Striche
 lebt(c,t,p){const a=p.angle||0,P=[],E=[];for(let e=0;e<2;e++){const w=a+Math.sin(t*2.5-e*.9)*.26+(e?-.2:.2),n=e?5:6;for(let i=1;i<=n;i++){const k=2+i*2.3,b=w+Math.sin(t*2.5-e*.9-i*.5)*.07*i;(i===n?E:P).push(Math.round(12+Math.sin(b)*k),Math.round(Math.cos(b)*k))}}
  c.fillStyle='#1b0f0a';for(let i=0;i<P.length;i+=2)c.fillRect(P[i]-1,P[i+1]-1,3,3);for(let i=0;i<4;i+=2)c.fillRect(E[i]-1,E[i+1]-1,4,5);
  c.fillStyle='#d873c8';for(let i=0;i<P.length;i+=2)c.fillRect(P[i],P[i+1],1,2);
  c.fillStyle='#f0c24a';for(let i=0;i<4;i+=2)c.fillRect(E[i],E[i+1],2,3)}
});
