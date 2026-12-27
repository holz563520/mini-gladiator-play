// NW040 The Emperor's Letter Opener (Kurzschwert T, Turnierpreis). Erfunden nach dem sogenannten Schwert des Tiberius, um 15 n. Chr., in Mainz gefunden (British Museum 1866,0806.1): taillierte Klinge mit langer Spitze, Scheide aus verzinnter und vergoldeter Bronze mit einer Porträtscheibe in der Mitte. Erfunden ist alles am Heft: Ein Stück der goldenen Scheide ist zum Korb vor den Fingern gebogen, darauf die Scheibe mit einem Kopf im Lorbeer (niemand Bestimmtes), auf dem Knauf ein rotes Wachssiegel.
// Regel 9: Der Korb ist größer als der Richtwert, weil man das Stück an ihm und der Scheibe erkennt; Griff und Knauf bleiben klein.
AT3ARSENALBILD.neu('nw040',{
 satz:'For letters that beg. It answers all of them the same way.',
 spitze:38,
 flaechen:[[12,-5,26,11]],
 male(z,q){const R='#1e150c',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),U='#fff3b0',B='#efb93a',b='#bb8020',S='#7a4d14';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<38&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: hinten breit, tailliert, vorn noch einmal voll, dann die lange Spitze
  const F=[4,4,4,3,3,2,2,2,2,2,2,2,3,3,3,3,3,3,2,2,2,1,1,1,0,0,0];
  F.forEach((h,i)=>{const x=11+i;for(let y=-h;y<=h;y++)p(x,y,h===0||y===-h?'#fbffff':y===h?'#cbd7dc':y===0?'#dfe9ed':y<0?'#a9bac3':'#74868f')});rand();
  // Goldener Lorbeerzweig auf der Mittelrippe
  for(let x=13;x<27;x++)z.pix(x,0,x%3?B:U);for(const x of[14,17,20,23]){z.pix(x+1,-1,U);z.pix(x+1,1,b)}z.pix(27,0,U);
  // Korb: ein gebogenes Stück Scheide mit Rautengitter, vom Parier bis zum Knauf
  const K=x=>x>5?4+(9-x):x<-6?4+(x+10):8;
  for(let x=-10;x<9;x++){const y=Math.max(3,Math.min(8,K(x)));for(let k=0;k<3;k++)p(x,y+k-1,k===0?U:k===1?(x%3===0?S:B):b)}rand();
  // Griff: Bein mit Fingerrillen, Goldband
  for(let x=-8;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x+20)%4===0?'#8f7a55':y<0?'#fff8e2':y>0?'#c2ac82':'#eadcb8');rand();
  // Parier: goldene Platte, oben eine kleine Volute
  for(let x=8;x<11;x++)for(let y=-5;y<6;y++)p(x,y,x===8||y===-5?U:y<2?B:b);p(11,-5,U);p(11,-4,B);p(12,-5,B);rand();for(const y of[-3,0,3]){z.pix(9,y,S);z.pix(9,y-1,U)}
  // Knauf: Goldkugel mit rotem Wachssiegel
  for(const [x,h] of[[-9,2],[-10,3],[-11,3],[-12,3],[-13,2]])for(let y=-h;y<=h;y++)p(x,y,y===-h?U:y<1?B:b);rand();
  for(let x=-12;x<-9;x++)for(let y=-1;y<2;y++)z.pix(x,y,y<0?'#ff8a72':y>0?'#8c1a1a':'#c92c26');z.pix(-11,0,'#ffd0c0');z.pix(-13,0,'#c92c26');
  // Porträtscheibe: Kopf im Profil, Lorbeer, Perlrand
  for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=x*x+y*y;if(d<=18)p(x-1,y+8,d>10?((x+y)%2?U:b):'#5a3410')}rand();
  for(const [x,y,c] of[[-2,-2,'#8fd06a'],[-1,-3,'#8fd06a'],[0,-2,'#4f9a3c'],[-1,-2,U],[-2,-1,U],[-1,-1,U],[0,-1,U],[1,-1,B],[-2,0,B],[-1,0,U],[0,0,U],[1,0,U],[2,0,B],[-1,1,B],[0,1,B],[1,1,B],[-1,2,B],[0,2,b],[-2,2,b]])z.pix(x-1,y+8,c)}
});
