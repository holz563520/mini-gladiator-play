// NS014 Dhal Small (Buckler 4+). Vorbild: indische Rundschilde (Dhal) aus schwarz lackierter Büffelhaut mit hochgebogenem Rand, vier Messingbuckeln mit gezacktem Rand und einem Halbmond (Pitt Rivers Museum 1884.30.49 und 1943.10.25); die Buckel verdecken die Nieten der Griffe, hinten sitzt ein rotes Polster. Erfunden ist der Umriss: Die Vorbilder sind rund, hier wölbt sich der Rand um jeden Buckel zu einem Blatt, damit man das Stück am Schatten erkennt.
(function(){
// Kleeblatt je Zeile: erlaubtes |x| von … bis (gerundet, weil die Nahaufnahme feiner abfragt)
const Z=4,B=[[0,5],[0,5],[0,7],[0,8],[0,8],[0,8],[2,7],[2,6],[3,5]],in_=(x,y)=>{const b=B[Math.round(Math.abs(y))],a=Math.round(Math.abs(x));return !!b&&a>=b[0]&&a<=b[1]};
const amRand=(x,y)=>!in_(x-2,y)||!in_(x+2,y)||!in_(x,y-2)||!in_(x,y+2);
const S='#1d1a20',s='#302b35',h='#6d6678',H='#c9c3d6',T='#0d0b0f',G='#d9a43a',K='#fff0b4',g='#8c5f1e';
AT3ARSENALBILD.neu('ns014',{
 satz:'Black lacquer. It hides everything but the screaming.',
 umriss:in_,
 vorn(z,q){
  // schwarzer Lack, je Blatt gewölbt: Glanz links oben; der hochgebogene Rand fängt das Licht
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(in_(x,y)){const u=x-Math.sign(x)*Z,v=y-Math.sign(y)*Z,l=-u-v;
   z.pix(x,y,amRand(x,y)?(l>3?H:l>0?h:s):l>1?s:S)}
  // vier Messingbuckel mit Zackenkranz
  for(const a of[-4,4])for(const b of[-4,4]){z.rect(a,b,2,2,T);z.pix(a,b-2,g);z.pix(a-2,b,g);z.pix(a+2,b,g);z.pix(a,b+2,g);z.rect(a-1,b-1,3,3,G);z.pix(a-1,b-1,'#fffbe0');z.pix(a,b-1,K);z.pix(a-1,b,K);z.pix(a+1,b+1,g)}
  // liegender Halbmond in der Mitte
  z.rect(-1,-1,1,3,G);z.pix(0,-2,K);z.pix(-1,-1,K);z.pix(0,2,g);z.pix(1,-2,G);z.pix(1,2,g)},
 hinten(z,q){const f=z.farben,B='#7a5a3c',b='#5c4029',L='#a07c54';
  // rohe Haut, Rand vom Lack schwarz
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(in_(x,y)){const u=x-Math.sign(x)*Z,v=y-Math.sign(y)*Z;z.pix(x,y,amRand(x,y)&&(u+v>1)?s:u+v<-2?L:u+v>2.5?b:B)}
  // vier Ringe an den Nieten der Buckel, rotes Polster, zwei Stoffgriffe in der Farbe des Hauses
  z.rect(-4,-3,9,7,T);z.rect(-3,-2,7,5,'#9c3327');z.rect(-3,-2,7,1,'#c65a45');z.rect(-3,2,7,1,'#6e211a');
  for(const a of[-4,4])for(const c of[-4,4]){z.rect(a-1,c-1,3,3,g);z.pix(a-1,c-1,K);z.pix(a,c-1,G);z.pix(a-1,c,G);z.pix(a,c,b)}
  for(const x of[-2,2]){z.rect(x-1,-5,3,11,T);z.rect(x,-5,1,11,f.stoff);z.pix(x,-5,K);z.pix(x,5,G)}}
});
})();
