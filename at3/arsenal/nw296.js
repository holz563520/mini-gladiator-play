// NW296 Bronze Swallow (Wurfaxt 5+). Vorbild: kein einzelnes Museumsstück, sondern frei nach der Katalogzeile: eine Schwalbe im Flug als Wurfwaffe, gegossen wie die Prunkbeile der späten Bronzezeit (um 1000 v. Chr.), mit geritzten Kreisaugen und Federbögen, grüner Patina in den Rillen, Schwanzgabel hinter dem Griff und Email in Blau und Rot.
(function(){
// halber Umriss (y nach außen), oben und unten gespiegelt: Kopf mit Schnabel, Flügel weit nach hinten gezogen
const FL=[[33.5,-.6],[33.5,.6],[29,2.4],[26.5,4.4],[24,8.4],[19.4,13],[12.5,16.8],[3.4,19.4],[2.8,18.4],[9.6,14],[13.6,9.6],[14.6,5.4],[14,2.6],[14,-.6]],SW=[[-11,-.6],[-11,2.2],[-15,3],[-23.4,7.4],[-24,6.6],[-19,2.4],[-16.4,-.6]];
const drin=(P,x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
const F=[],RAND=[];for(let y=-26;y<=26;y++)for(let x=-26;x<=35;x++){const f=(a,b)=>drin(FL,a,Math.abs(b))?1:drin(SW,a,Math.abs(b))?2:0,k=f(x,y);if(k)F.push([x,y,k,!f(x+1,y)||!f(x,y+Math.sign(y||1)),!f(x-1,y)||!f(x,y-Math.sign(y||1))]);else if(f(x-1,y)||f(x+1,y)||f(x,y-1)||f(x,y+1))RAND.push([x,y])}
AT3ARSENALBILD.neu('nw296',{
 satz:'One does not make a summer. One makes a widow.',
 spitze:35,
 flaechen:[[1,-22,34,17],[1,6,34,17],[27,-5,8,11]],
 male(z,q){const R='#1d120a',D='#7a4a1c',M='#b97a2e',N='#d79c47',H='#ffe7a2',W='#fff9de',P='#4a8f7a',p='#2f6354',B='#2c4f8f',b='#5c8fd0',r='#a82f28',o='#e0604a',L='#4a2a1c',l='#7d4a30';
  for(const[x,y]of RAND)z.pix(x,y,R);
  // Bronze: vorn geschliffen und hell, hinten im Schatten; oben liegt mehr Licht als unten
  for(const[x,y,k,v,h]of F){const a=Math.abs(y);z.pix(x,y,v?(k===1?(y<0?W:H):N):h?D:k===2?M:a<6?N:(y<0?N:M))}
  // Federbögen auf den Flügeln: Rillen mit Patina, dazwischen polierte Stege
  for(const s of[-1,1]){for(const[a,c,d,e]of[[16,8,21,9],[13,12,17,13]])z.line(a,s*c,d,s*e,p);for(const[a,c,d,e]of[[17,7,22,7],[15,10,19,11],[10,15,13,15]])z.line(a,s*c,d,s*e,P);
   // Kreisaugen am Flügelansatz
   z.rect(19,s*4-1,3,3,D);z.pix(20,s*4,H);z.pix(-20,s*5,P);z.line(-18,s*3,-15,s*2,H)}
  // Rücken aus blauem Email, rote Kehle, Auge
  z.rect(14,-2,12,5,R);z.rect(15,-1,10,3,B);z.line(15,-1,23,-1,b);z.pix(17,0,b);z.pix(20,0,b);z.pix(23,0,b);z.rect(25,-1,3,3,r);z.line(25,-1,26,-1,o);z.pix(29,-1,R);z.pix(29,1,R);z.line(30,0,34,0,W);
  // Griff: Leder mit Bronzedraht zwischen zwei Ringen
  z.rect(-12,-2,27,5,R);z.rect(-11,-1,25,3,L);z.line(-11,-1,13,-1,l);for(let x=-9;x<11;x+=3){z.pix(x,1,M);z.pix(x+1,0,N);z.pix(x+2,-1,H)}
  for(const x of[-12,12]){z.rect(x-1,-3,4,7,R);z.rect(x,-2,2,5,M);z.line(x,-2,x,1,H);z.pix(x+1,2,P)}}
});
})();
