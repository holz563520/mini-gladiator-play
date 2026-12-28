// NS059 Homeric World (Mittlerer Rundschild 6++). Vorbild: der Schild des Achilleus, wie ihn die Ilias (18. Gesang) beschreibt: in der Mitte Himmel mit Sonne, Vollmond und Sternbildern, darum gepflügter Acker, reifes Korn, Weinberg und Weide, ganz außen der Strom Okeanos. Ohne Figuren. Der Strom schlägt hier als acht brechende Wellen über den Rand.
AT3ARSENALBILD.neu('ns059',(()=>{
 const N=8,TAU=Math.PI*2;
 // Lage in der Welle: 0 = Tal, 1 = Kamm kurz vor dem Brechen; nach außen neigt sich der Kamm nach vorn
 const lage=(x,y,r)=>{const u=(Math.atan2(y,x)/TAU+1.25)*N-Math.max(0,r-14)*.05;return u-Math.floor(u)},kante=(x,y,r)=>Math.min(17.4,13.9+4.6*lage(x,y,r)**1.25);
 const S='#14213a';
 // Meer rund um die Scheibe, m = −1 spiegelt für die Rückseite
 const meer=(z,m,innen,F)=>{for(let y=-19;y<=19;y++)for(let x=-19;x<=19;x++){const r=Math.hypot(x,y);if(r<innen)continue;const X=m*x,k=kante(X,y,r),u=lage(X,y,r);if(r>k+.6)continue;
   z.pix(x,y,k-r<2.3&&u>.5?F[0]:k-r<3.4&&u>.35?F[1]:(k-r)%2.6<1.2?F[2]:F[3])}};
 return{
 satz:'The whole world on one shield. Mostly farmland and drowning.',
 umriss:(x,y)=>{const r=Math.hypot(x,y);return r<=kante(x,y,r)},
 vorn(z,q){const f=z.farben,G='#dea63c',L='#ffe9a0',W='#fffdf0',g='#99671f';
  meer(z,1,11.2,['#eefaff','#8fd0e6','#3f8fc0','#1f5a96']);
  for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){const r=Math.hypot(x,y),l=x+y;if(r>11.7)continue;
   const t=(Math.atan2(y,x)/TAU+1.0625)*8,k=Math.floor(t)%8,u=t-Math.floor(t),A=k%4;let c;
   if(r>10.8)c=l<-7?L:l>7?g:G;            // goldener Reif
   else if(r>6.3){                       // Land: Korn, Acker, Weinberg, Weide, jedes zweimal
    if(u*r<1&&r>6.9)c=G;
    else if(A===0)c=(x+y*2+60)%3===0?'#b9801f':(x+y*2+60)%3===1?'#f0c64c':'#d9a632';
    else if(A===1)c=Math.round(r)%2?'#5a3820':'#8a5a34';
    else if(A===2)c=(x+40)%3===0&&(y+40)%2===0?'#7a2f78':(x+40)%3===1?'#4c7a34':'#6b9a42';
    else c=(x*3+y*5+90)%11===0?W:(x*3+y*5+90)%11<3?'#8fbf56':'#5f9a48'}
   else if(r>5.5)c=l<-4?L:l>4?g:G;       // Reif um den Himmel, darin die Farbe des Hauses
   else if(r>4.7)c=f.stoff;
   else c=r<3.6?'#22305e':'#182246';
   z.pix(x,y,c)}
  // Sonne mit Strahlen, Vollmond, Siebengestirn und Wagen
  z.kreis(-1,-1,2,G);z.kreis(-1,-1,1,L);z.pix(-1,-1,W);for(const[x,y]of[[-4,-1],[-1,-4],[-3,-3],[1,-3],[-3,1]])z.pix(x,y,G);
  z.rect(2,1,2,2,'#dfe8f0');z.pix(3,2,'#a9b8c8');
  for(const[x,y]of[[3,-2],[4,-1],[2,-3],[-1,3],[1,4],[-3,2],[0,2]])z.pix(x,y,W)},
 hinten(z,q){const f=z.farben,G='#dea63c',L='#ffe9a0',g='#99671f',D='#33200f',W='#966a3c',V='#bb8b55',X='#6c4827';
  meer(z,-1,11.2,['#a8c6d2','#5f95ad','#2f688f','#22507a']);
  // fünf Lagen, wie beschrieben: Bronze außen, Zinn, Gold in der Mitte; davor das Futter aus Holz
  for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){const r=Math.hypot(x,y),l=x+y;if(r>11.7)continue;
   z.pix(x,y,r>10.8?(l<-7?L:l>7?g:G):r>9.9?(l<0?'#c3ccd0':'#87949b'):r>9.1?D:(y+40)%5===0?X:l>9?X:(y+40)%5===1?V:W)}
  // Armschiene, Griff, silberne Niete
  z.rect(-3,-8,6,17,D);z.rect(-2,-8,4,16,g);z.rect(-2,-8,1,16,G);z.rect(-4,-4,8,9,D);z.rect(-4,-4,7,8,G);z.rect(-4,-4,7,1,L);z.rect(-3,-2,5,4,'#5a3a26');z.rect(-3,-2,5,1,'#7d5437');z.rect(-4,3,7,1,g);
  z.rect(5,-4,3,9,D);z.rect(5,-3,2,7,f.leder);z.pix(5,-4,L);z.pix(5,4,L);
  for(const[x,y]of[[-6,-5],[-6,5],[5,-6],[5,6]]){z.pix(x,y,'#e4ecef');z.pix(x+1,y+1,D)}}
}})());
