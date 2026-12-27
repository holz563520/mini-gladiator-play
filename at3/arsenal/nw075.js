// NW075 Kaskara (Langschwert 5). Vorbild: Kaskara aus dem Sudan, 19. Jh. (Met 27262, Worcester 47901): gerade Klinge mit fast gleichlaufenden Schneiden, einer breiten Hohlkehle und eingeschlagenen Mondgesichtern, runde Spitze; Kreuzparier mit ausgestellten Enden, eingeschnittenem X und Mittellappen, flacher Scheibenknauf. Griffe in Silber gab es bei vornehmen Stücken; die rote Quaste mit Silberperlen am Knauf ist nach dem Schmuck an Gehänge und Heft frei gestaltet und schwingt.
AT3ARSENALBILD.neu('nw075',{
 satz:'The tassel is there to distract you. It worked.',
 spitze:50,
 flaechen:[[15,-5,35,11]],
 male(z,q){const R='#191a1f',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#f7fbfb',L='#ccd7db',M='#a3b0b7',D='#6b7982',T='#47535c',S='#d3dbe0',s='#8b98a2',W='#ffffff',X='#4c5862',V='#8e2230',v='#c14650',k='#4f101b',B='#e0b04a',N='#ffeaa4',b='#946421';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<50&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: Schneiden fast parallel, erst ganz vorn rund
  for(let x=11;x<50;x++){const h=x<44?3:x<47?2:x<49?1:0;for(let y=-h;y<=h;y++)p(x,y,x>47||y===-h?H:y===h?D:y<0?L:M)}
  // eine breite Hohlkehle, oben Schatten, unten Licht
  for(let x=14;x<36;x++){p(x,-1,T);p(x,0,D);p(x,1,L)}p(36,0,D);p(37,0,D);
  // Mondgesichter hinter der Kehle, mit Messing ausgelegt
  for(const [x,y,c] of[[40,-2,b],[39,-1,B],[39,0,B],[40,1,b],[41,-1,N],[43,-1,B],[44,0,B],[43,1,b],[42,0,N]])p(x,y,c);rand();
  // Griff: rotes Leder schräg gewickelt, in Silberdraht gefasst
  for(let x=-7;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+21)%4===0?k:y<0?v:y?k:V);for(const x of[-7,-6,-2,2])for(let y=-1;y<2;y++)p(x,y,y<0?W:y?s:S);rand();
  // Scheibenknauf von der Kante, Silber mit Messingniet
  for(let y=-4;y<5;y++)for(let x=-10;x<-7;x++)if(Math.abs(y)<4||x===-9)p(x,y,x===-10?(y<2?W:s):x===-9?(y%2?s:S):y<0?S:X);p(-11,0,B);p(-10,0,N);p(-11,-1,N);p(-11,1,b);rand();
  // Kreuzparier: schlank, Enden weit ausgestellt, Lappen auf Klinge und Griff
  for(let y=-7;y<8;y++){const a=Math.abs(y),w=a>6?2:a>4?1:0;for(let x=8-w;x<=9+w;x++)p(x,y,y===-7||x===8-w?W:y===7||x===9+w?s:S)}
  for(let x=10;x<15;x++)for(let y=x>12?0:-1;y<=(x>12?0:1);y++)p(x,y,y<0?W:y?s:S);p(7,0,S);p(6,0,s);
  p(8,-1,X);p(9,0,X);p(8,1,X);p(10,-1,X);p(10,1,X);p(9,-5,B);p(9,5,B);p(8,-3,X);p(8,3,X);rand()},
 // Quaste: Schnur mit Silberperlen, hängt am Knauf immer nach unten und schwingt
 lebt(c,t,p){const a=p.angle||0,k=Math.cos(a),n=Math.sin(a),f=(w,h,b,o)=>{const x=-11+w*k+h*n,y=-w*n+h*k;c.fillStyle=o;c.fillRect(Math.round(x-(b-1)/2),Math.round(y-(b-1)/2),b,b)},s=Math.sin(t*2.6+1)*(p.sieg?1.8:1),w=h=>s*h*h/45;
  for(const[h,b]of[[2,3],[5,3],[8,5],[11,5]])f(w(h),h,b,'#23090f');
  for(const[h,o]of[[1,'#c14650'],[3,'#ffffff'],[5,'#c14650']])f(w(h),h,1,o);f(w(7),7,3,'#e0b04a');
  f(w(9),9,3,'#c8434f');f(w(11),11,3,'#8e2230');f(w(10)-1,10,1,'#f08a88')}
});
