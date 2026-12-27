// NW039 Lamprey (Kurzschwert 6++). Vorbild: afrikanische Prunkklingen, die Rang zeigten und kaum als Waffe dienten. Belegt fand die Suche solche Stücke im Kongobecken (Ngombe, Mongo, Mangbetu: durchbrochene Blätter, geritzte Linien, Holzgriff mit zwei Spitzen am Ende), nicht in Westafrika, wie der Katalog sagt. Diese Klinge ist kein bestimmtes Stück: Die zwei Paar Widerhaken und die Schlitze sind erfunden, passend zum Namen (Neunauge: saugt sich fest und lässt nicht los).
// Regel 9: Mit den Haken breiter als ein Drittel der Länge, weil sie das Kennzeichen sind; das Blatt selbst ist nur 9 breit.
AT3ARSENALBILD.neu('nw039',{
 satz:'It holds on. That is the whole design.',
 spitze:38,
 flaechen:[[12,-9,26,19]],
 male(z,q){const R='#16161c',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]);
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<38&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Blatt: schmal, zwei Schlitze zwischen den Stegen, vorn eine breitere Spitze
  const F=[2,2,3,3,3,3,3,3,3,3,3,3,3,3,2,2,2,2,2,2,3,3,2,2,1,1,0,0],offen=x=>x>13&&x<18||x>19&&x<24;
  F.forEach((h,i)=>{const x=10+i;for(let y=-h;y<=h;y++){if(offen(x)&&Math.abs(y)<(x===14||x===17||x===20||x===23?1:2))continue;p(x,y,h===0?'#f4fbff':y===-h?'#f4fbff':y===h?'#c3d0dc':y<0?'#9fb1c1':y===0?'#c3d0dc':'#66788a')}});
  // Widerhaken: zwei Paare, wachsen aus der Schneide und laufen frei nach hinten
  for(const [x,h,L] of[[24,4,[[0,0],[-1,0],[-1,1],[-2,1],[-2,2],[-3,2],[-3,3],[-4,3],[-5,3],[-6,3],[-7,3]]],[32,3,[[0,0],[-1,0],[-1,1],[-2,1],[-2,2],[-3,2],[-3,3],[-4,3],[-5,3],[-6,3]]]])for(const s of[-1,1])L.forEach(([a,e],i)=>p(x+a,s*(h+e),s<0?(i%2||i>6?'#f4fbff':'#9fb1c1'):(i%2||i>6?'#c3d0dc':'#66788a')));
  rand();
  // Kupferknöpfe auf den Stegen, geritzte Linien davor
  for(const x of[12,18,25]){z.pix(x,0,'#ffb07c');z.pix(x,1,'#b45a30');z.pix(x+1,0,'#d9793f');z.pix(x+1,1,'#8a3f20')}
  for(const x of[28,30,32])z.pix(x,0,'#51606f');
  // Griff: dunkles Holz mit Kupferdraht und Messingnägeln
  for(let x=-8;x<8;x++)for(let y=-1;y<2;y++)p(x,y,y<0?'#8a5a3a':y>0?'#3c2218':'#643c28');rand();
  for(const a of[-6,4])for(let x=a;x<a+3;x++){z.pix(x,-1,x%2?'#ffb07c':'#d9793f');z.pix(x,0,x%2?'#d9793f':'#b45a30');z.pix(x,1,x%2?'#8a3f20':'#6b2f18')}
  for(const x of[-2,0,2]){z.pix(x,0,'#ffe08a')}
  // Heftring aus Kupfer
  for(let y=-3;y<4;y++)for(let x=8;x<10;x++)p(x,y,y<-1?'#ffb07c':y<2?'#d9793f':'#8a3f20');rand();
  // Griffende: Scheibe mit zwei Spitzen
  for(const [x,y,c] of[[-9,-2,'#8a5a3a'],[-9,-1,'#8a5a3a'],[-9,0,'#643c28'],[-9,1,'#643c28'],[-9,2,'#3c2218'],[-10,-3,'#a8734a'],[-10,-2,'#8a5a3a'],[-10,-1,'#643c28'],[-10,0,'#ffe08a'],[-10,1,'#643c28'],[-10,2,'#3c2218'],[-10,3,'#3c2218'],[-11,-3,'#a8734a'],[-11,-2,'#643c28'],[-11,2,'#3c2218'],[-11,3,'#3c2218'],[-12,-4,'#c99a63'],[-12,4,'#643c28'],[-13,-4,'#c99a63'],[-13,4,'#643c28']])p(x,y,c);rand()}
});
