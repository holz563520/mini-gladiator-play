// NW314 Mail Net (Netz 4+). Vorbild: Kettengeflecht der Ritterzeit, 14./15. Jh., vier Ringe in einem, mit Zackensaum aus Messingringen wie am Kragen eines Kettenhemds; hier in weiten Ringen als Wurfnetz geknüpft: an der Faust gerafft, nach außen fächert es auf und fällt schwer. Beim Wurf läuft ein Glanz über die Ringe.
(function(){
// Ringe auf Bögen um die Faust: [x, y, Bogen]; Bogen 6 und 7 sind die Zacken des Saums
const L=[],CX=-7;for(let k=0;k<8;k++){const r=9+k*3.9,n=[3,4,6,7,8,9,10,10][k],s=[.6,.72,.78,.84,.87,.88,.9,.88][k];
 for(let i=0;i<n;i++){if(k===6&&i%3===0&&i>0&&i<9||k===7&&i%3!==1&&!(i===0||i===9))continue;if(k===7&&(i===0||i===9))continue;const t=n>1?-s+2*s*i/(n-1):0,w=k===6?(i%3===1?.03:i%3===2?-.03:0):k===7?.09:0;L.push([Math.round(CX+Math.cos(t+w)*r),Math.round(Math.sin(t+w)*r*1.02),k])}}
AT3ARSENALBILD.neu('nw314',{
 satz:'Every ring was riveted by a man paid per ring.',
 spitze:31,
 flaechen:[[0,-27,32,55]],
 male(z,q){const R='#14181d',D='#46525b',M='#8696a0',H='#dbe7ea',W='#ffffff',b='#7d5620',B='#c99536',G='#f6d98a',X='#2b1a12',l='#6b2a24',t='#a34a3a';
  // erst die Verbindungen dunkel, dann Ring über Ring: von innen nach außen, jeder greift in den nächsten
  for(const[x,y]of L){z.line(x-1,y-3,x+1,y-3,R);z.line(x-1,y+3,x+1,y+3,R);z.line(x-3,y-1,x-3,y+1,R);z.line(x+3,y-1,x+3,y+1,R);for(const[i,j]of[[-2,-2],[2,-2],[-2,2],[2,2]])z.pix(x+i,y+j,R)}
  for(const[x,y,k]of L){const m=k>5,a=m?b:D,c=m?B:M,h=m?G:H;z.line(x-1,y-2,x+1,y-2,h);z.line(x-2,y-1,x-2,y+1,c);z.line(x+2,y-1,x+2,y+1,a);z.line(x-1,y+2,x+1,y+2,a);z.pix(x-2,y-1,h);if((x+y)%3===0)z.pix(x,y-2,m?W:W)}
  // geraffter Teil an der Faust, dicht an dicht
  z.poly([[-5,-3],[1,-6],[1,7],[-5,4]],R);for(let x=-4;x<1;x++)for(let y=-3-(x>-2?1:0);y<=3+(x>-2?1:0);y++)z.pix(x,y,(x+y)%2?((x-y)%3?M:H):D);
  // Griff: rotes Leder mit Messingkappe, Schlaufe fürs Handgelenk
  z.rect(-15,-2,11,5,X);z.rect(-14,-1,9,3,l);z.line(-14,-1,-6,-1,t);for(let x=-13;x<-5;x+=3)z.pix(x,1,X);z.rect(-6,-3,3,7,R);z.rect(-5,-2,1,5,B);z.pix(-5,-2,G);
  z.rect(-17,-3,3,7,R);z.rect(-16,-2,1,5,B);z.pix(-16,-2,G);z.line(-17,1,-20,3,X);z.line(-20,3,-21,7,X);z.line(-21,7,-18,10,X);z.line(-18,10,-15,7,X);z.line(-15,7,-15,3,X);z.line(-18,2,-20,5,t);z.line(-20,7,-18,9,l)},
 // ein Glanz wandert schräg über die Ringe
 lebt(ctx,t,pose){const p=(t*26)%90-20;ctx.fillStyle='#ffffff';for(const[x,y]of L){const d=x+y*.5-p;if(d>=0&&d<3){ctx.fillRect(x-1,y-2,2,1);ctx.fillRect(x-2,y-1,1,1)}}}
});
})();
