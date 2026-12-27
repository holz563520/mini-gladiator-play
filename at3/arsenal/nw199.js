// NW199 Meteor Lance (Speer 6++). Vorbild: Waffen aus Meteoreisen, dem ersten Eisen überhaupt; geätzt zeigt es gekreuzte Linien (Widmanstätten-Muster) aus zwei Eisen-Nickel-Kristallen, die nur bei sehr langsamem Abkühlen im All wachsen. Heißes Schmieden löscht sie, darum ist diese Klinge kalt aus dem Stein geschliffen.
// Erfunden: das Stück selbst. Am Fuß steht noch der rohe Stein mit Schmelzkruste und Mulden, auch hinten sitzt ein Splitter; der Schaft ist mit Silberdraht umwickelt.
AT3ARSENALBILD.neu('nw199',{
 satz:'It fell from the sky to kill something. We only aim it.',
 spitze:49,
 flaechen:[[29,-7,20,15]],
 male(z,q){const R='#0f1118',M='#59657a',N='#8c9bb0',H='#eef6ff',L='#b9c8da',D='#3a4356',K='#2b2a33',k='#4a4753',e='#726c78',O='#a4552d',o='#e08a4a',A='#dfe7ef',a='#9aa6b4',s='#5c6675',W='#1f2738',V='#46546f';
  // Schaft: nachtblau gebeizt, in drei Feldern dicht mit Silberdraht umwickelt
  z.rect(-20,-2,38,5,R);z.rect(-19,-1,37,3,W);z.line(-19,-1,17,-1,V);
  for(const[x,b]of[[-18,6],[8,8]]){z.rect(x-1,-2,b+2,5,R);z.rect(x,-1,b,3,a);for(let i=0;i<b;i+=2){z.pix(x+i,-1,'#ffffff');z.pix(x+i,0,A);z.pix(x+i+1,1,s);z.pix(x+i+1,0,a)}}
  // Griff: der Draht liegt hier in Rauten über dunklem Leder
  z.rect(-9,-2,16,5,R);z.rect(-8,-1,14,3,'#33283a');for(let x=-8;x<6;x+=4){z.pix(x,0,A);z.pix(x+1,-1,A);z.pix(x+2,0,a);z.pix(x+3,1,a);z.pix(x+1,1,s)}
  // Splitter hinten: roh, kantig
  z.poly([[-28,1],[-26,-2],[-23,-4],[-20,-3],[-19,-4],[-17,-3],[-17,4],[-20,3],[-22,5],[-25,3]],R);z.poly([[-27,1],[-25,-1],[-23,-3],[-20,-2],[-18,-2],[-18,3],[-21,3],[-22,4],[-24,2]],K);z.line(-25,-1,-23,-3,e);z.line(-22,-2,-20,-1,k);z.pix(-23,1,k);z.pix(-21,2,O);z.pix(-24,0,k);
  // roher Stein: klein, unregelmäßig, mit Kruste, Mulden und Rost; ein Zacken steht nach oben, einer nach unten
  z.poly([[15,-3],[17,-5],[19,-9],[21,-10],[22,-7],[25,-5],[27,-3],[27,4],[26,6],[27,8],[25,9],[22,6],[18,6],[15,4]],R);
  z.poly([[16,-3],[18,-4],[20,-8],[21,-8],[21,-6],[24,-4],[27,-2],[27,3],[25,5],[25,7],[23,5],[19,5],[16,3]],K);
  z.line(19,-6,20,-8,e);z.line(18,-4,22,-4,k);z.line(20,-5,21,-5,k);z.line(17,-3,19,-3,e);
  for(const[x,y]of[[20,-2],[18,2],[22,2]]){z.rect(x,y,3,2,'#18171f');z.line(x,y+2,x+2,y+2,e)}for(const[x,y]of[[23,-2],[17,0],[25,5],[21,4]])z.pix(x,y,O);z.pix(24,-2,o);z.pix(24,6,k);
  // Klinge: lange Raute, kantig aus dem Stein geschliffen
  z.poly([[24,-3],[29,-5],[33,-6],[36,-5],[49,0],[49,1],[36,6],[33,7],[29,6],[24,4]],R);
  const in_=(x,y)=>Math.abs(y)<=(x<33?1.6+(x-24)*.41:(48.9-x)*.36);
  // Grund dunkel, darüber gekreuzte helle Balken in zwei Richtungen, wie geätztes Meteoreisen
  for(let x=24;x<=48;x++)for(let y=-6;y<=6;y++)if(in_(x,y)){const u=((x+y)%4+4)%4,v=((x-y)%4+4)%4;z.pix(x,y,u===0&&v===0?H:u===0?(y<0?L:N):v===0?(y<0?N:M):y<0?M:D)}
  // Schneiden
  for(let x=26;x<=47;x++){let y=0;while(in_(x,y+1))y++;if(y>0){z.pix(x,-y,H);z.pix(x,y,N)}}z.line(44,0,48,0,H);
  // Silberklammer hält Stein und Schaft zusammen
  z.rect(13,-4,4,9,R);z.rect(14,-3,2,7,a);z.line(14,-3,14,2,'#ffffff');z.line(15,1,15,3,s)}
});
