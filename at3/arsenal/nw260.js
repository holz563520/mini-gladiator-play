// NW260 The Triumphal Arch (Zweihänder T, Turnierpreis). Erfunden: ein Zweihänder, dessen Parier ein kleiner Triumphbogen ist, im Durchgang hängt eine Glocke, die immer nach unten hängt und beim Jubeln läutet. Der Bogen folgt dem Titusbogen in Rom: ein einziger Durchgang, Halbsäulen an den Pfeilern, Gesims, darüber die Attika mit Inschrift (hier nur Striche). Der Griff ist eine kannelierte Marmorsäule, der Knauf ihr goldenes Kapitell.
// Regel 9: Der Bogen ist größer als der Richtwert, weil man das Stück nur an ihm erkennt und die Glocke im Durchgang Platz braucht; Griff und Knauf bleiben schlank.
AT3ARSENALBILD.neu('nw260',{
 satz:'It rings once for the winner. The loser is no longer listening.',
 spitze:57,
 flaechen:[[19,-4,38,9]],
 male(z,q){const R='#1c1612',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),U='#fff3b0',B='#efb93a',b='#b8801f',S='#744a14',K=['#fffaf0','#e9dfc9','#c6b79b','#96866c','#675a48'],H='#fdffff',L='#cbd8df',M='#a0b0ba',D='#6c7c88',V='#b8262c';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<57&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: Purpurstreifen zwischen zwei Golddrähten, wie der Weg des Triumphzugs
  for(let x=17;x<57;x++){const h=x<44?3:x<50?2:x<55?1:0;for(let y=-h;y<=h;y++)p(x,y,h===0||y===-h?H:y===h?L:y<0?M:y===0?L:D);if(x<42){p(x,-1,x%4===0?U:B);p(x,0,x%6===3?'#ff8a72':V);p(x,1,x%4===2?B:b)}}
  for(const [x,y,c] of[[42,0,B],[43,0,U],[43,-1,U],[43,1,B],[44,0,U],[45,0,B],[47,0,B]])p(x,y,c);rand();
  // Griff: kannelierte Marmorsäule mit zwei Goldringen
  for(let x=-14;x<4;x++)for(let y=-1;y<2;y++)p(x,y,x===-9||x===-8||x===-1||x===0?(y<0?U:y?b:B):y<0?K[0]:y===0?(x%3===0?K[3]:K[2]):K[3]);rand();
  // Knauf: goldenes Kapitell mit zwei Voluten
  for(const [x,h] of[[-15,2],[-16,2],[-17,3],[-18,4],[-19,4]])for(let y=-h;y<=h;y++)p(x,y,y<-1?U:y<1?B:y<3?b:S);rand();for(const y of[-3,3]){z.pix(-18,y,S);z.pix(-19,y,y<0?B:b)}for(const y of[-1,1])z.pix(-17,y,S);z.pix(-18,0,V);z.pix(-19,0,'#ff8a72');
  // Triumphbogen: Füße am Griff, Attika zur Klinge; der Durchgang ist rund und bleibt offen
  for(let y=-7;y<8;y++)p(4,y,y<0?K[0]:y<4?K[1]:K[2]);
  for(let x=5;x<13;x++)for(let y=-6;y<7;y++){const a=Math.abs(y);if(a>(x<11?4:x<12?3:2))p(x,y,a===6?(y<0?K[0]:K[3]):a===5?(y<0?K[1]:K[4]):y<0?K[2]:K[3])}
  for(let y=-8;y<9;y++)p(13,y,y<-2?U:y<4?B:b);p(14,-8,U);p(14,8,b);
  for(let x=14;x<16;x++)for(let y=-5;y<6;y++)p(x,y,y%2?(x===14?S:K[2]):y<0?K[0]:y<3?K[1]:K[3]);
  for(let y=-6;y<7;y++)p(16,y,y<0?U:y<4?B:b);for(const s of[-1,1]){p(17,6*s,s<0?U:B);p(17,5*s,s<0?B:b);p(18,6*s,s<0?U:B)}
  // Säulenbasen und Kapitelle in Gold, Siegeskränze in den Zwickeln
  for(const s of[-1,1]){p(5,6*s,s<0?U:b);p(5,5*s,s<0?B:S);p(12,6*s,s<0?U:b);p(12,5*s,s<0?B:S);p(12,4*s,V);p(12,3*s,s<0?B:b)}rand()},
 // Glocke im Durchgang: hängt zur Erde, läutet, im Sieg kräftig
 lebt(c,t,p){const a=p.angle||0,s=p.sieg?Math.sin(t*7)*.6:Math.sin(t*3.1)*.25;
  const e=Math.sin(a),d=Math.cos(a),f=Math.sin(a+s),g=Math.cos(a+s),X=8-e*3,Y=-d*3,q=(l,r,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(X+f*l+g*r-(w-1)/2),Math.round(Y+g*l-f*r-(h-1)/2),w,h)};
  q(0,0,1,1,'#744a14');q(2,0,3,3,'#efb93a');q(4,-1.5,2,2,'#ffd96a');q(4,0,2,2,'#efb93a');q(4,1.5,2,2,'#a8701a');q(2,-1,1,1,'#fff6c8');q(5.4,0,1,1,'#d8402c')}
});
