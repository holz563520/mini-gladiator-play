// NS083 Pavise (Turmschild 1). Vorbild: böhmische Setzschilde des 15. Jh.: hohes Holzbrett, mit Leinwand und Kreide überzogen und bemalt, in der Mitte über die ganze Höhe eine hohle Rinne (vorn als Kasten vorstehend, hinten Platz für Arm und Stützstange), unten Eisendorne zum Aufstellen.
AT3ARSENALBILD.neu('ns083',{
 satz:'Stands up by itself. More than can be said for its owner.',
 umriss:(x,y)=>{const a=Math.abs(x),w=11.1+(y+16)*.1;return (y>=-16&&y<=19&&a<=w&&!(y<-13&&a>w-(-13-y)*1.2))||(y<-16&&y>=-21&&a<=Math.min(4,(y+22)*1.1))||(y>19&&y<=22-(a===11?0:1)&&a>=10&&a<=12)},
 vorn(z,q){const f=z.farben,rot=f.stoff==='#854b3e',F=rot?['#8c3f33','#b0604c','#672c25']:['#4d6a43','#6f8f5b','#35492f'],C='#ecdcb2',S='#b9a67c',G='#e6b046',O='#a9641f',D='#3b2a1c';
  z.rect(-15,-22,31,45,F[0]);
  for(let y=-16;y<=19;y++){const w=Math.floor(11.1+(y+16)*.1);for(const s of [-1,1]){
    // gemalter Rand mit Zahnreihe, daneben Licht und Schatten der Fläche
    z.pix(s*w,y,s<0?C:S);z.pix(s*(w-1),y,s<0?C:S);if(y%4===0)z.pix(s*(w-1),y,D);z.pix(s*(w-2),y,D);z.pix(s*5,y,s<0?F[1]:F[2])}}
  for(let x=-14;x<=14;x++){z.pix(x,19,S);z.pix(x,18,x%4?C:D);z.pix(x,17,D);if(Math.abs(x)<9){z.pix(x,-16,C);z.pix(x,-15,x%4?C:D);z.pix(x,-14,D)}}
  // Flammen, die aus der Rinne schlagen
  for(const s of [-1,1])for(const y of [-6,3,12]){for(const [u,v,b] of [[4,-3,5],[5,-3,4],[6,-4,4],[7,-5,3],[8,-7,3],[9,-8,2]]){if(u===9&&y<0)continue;z.rect(s*u,y+v,1,b,G);z.pix(s*u,y+v+b-1,O)}z.pix(s*5,y-2,'#fbe6a4');z.pix(s*6,y-3,'#fbe6a4')}
  // Mittelrinne: vorstehender Kasten mit spitzem Schnabel, links Licht, rechts Schatten
  z.rect(-3,-22,7,42,F[0]);z.rect(-3,-22,2,42,F[1]);z.rect(2,-22,2,42,F[2]);z.rect(-3,-17,1,36,'#dfe6c8');z.rect(3,-17,1,36,'#241f18');
  z.poly([[-4,-16],[-4,-18],[.5,-22.5],[5,-18],[5,-16]],C);z.poly([[.5,-16],[.5,-22.5],[5,-18],[5,-16]],S);z.rect(-3,-16,7,1,D);
  for(const y of [-12,-3,6]){z.poly([[.5,y],[3,y+3.5],[.5,y+7],[-2,y+3.5]],C);z.pix(0,y+3,O)}
  // Eisendorne
  for(const s of [-1,1]){z.rect(s*11-1,20,3,3,'#7c898f');z.rect(s*11-1,20,1,3,'#c3cdd1')}},
 hinten(z,q){const D='#46301f';z.rect(-15,-22,31,45,'#96704a');for(let x=-13;x<=14;x+=3)z.line(x,-15,x,18,'#735133');for(let x=-12;x<=14;x+=6)z.line(x,-14,x,17,'#b38a5e');
  for(const s of [-1,1]){z.rect(s*11-1,15,3,8,'#66737a');z.rect(s*11-1,15,1,8,'#b8c4c8')}
  // hohle Rinne, darin die Stützstange, davor Querleisten und Griff
  z.rect(-4,-22,9,42,'#5f432b');z.rect(-3,-19,7,37,'#2c1d12');z.rect(0,-18,2,36,'#8a6238');z.rect(0,-18,1,36,'#b7884f');
  for(const y of [-10,11]){z.rect(-10,y,21,2,'#b08452');z.rect(-10,y+2,21,1,D);for(const x of [-8,8])z.pix(x,y,'#c9d2d5')}
  z.rect(-6,-2,13,3,D);z.rect(-6,-2,13,2,z.farben.leder);z.pix(-6,-2,'#c9d2d5');z.pix(6,-2,'#c9d2d5')}
});
