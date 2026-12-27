// NW038 Mycenae's Lion Hunt (Kurzschwert 6+). Vorbild: Prunkdolch aus Schachtgrab IV in Mykene, 16. Jh. v. Chr. (Athen, Nationalmuseum), Bronzeklinge 23,8 cm lang, Einlagen aus Gold und Silber auf schwarzem Niello, ein Löwe greift an, zwei fliehen; Goldknauf aus demselben Grab. Hier nur zwei Löwen als Umrisse, ohne die Jäger, und auf Kurzschwertlänge gestreckt. Griff mit Goldblech und Rosette frei ergänzt.
// Regel 9: Die Klinge ist an der Schulter breiter als ein Drittel der Länge, weil die dreieckige Form mit runden Schultern das Kennzeichen ist und das Bildfeld Platz braucht.
AT3ARSENALBILD.neu('nw038',{
 satz:'Two lions, one blade. The hunters did not make the final cut.',
 spitze:38,
 flaechen:[[11,-6,27,13]],
 male(z,q){const R='#1b140d',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]);
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<38&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: runde Schultern, gerade Schneiden, ein langes Dreieck aus dunkler Bronze
  const F=[3,4,5,5,5,5,5,5,5,4,4,4,4,4,4,4,3,3,3,3,3,2,2,2,1,1,1,0,0];
  F.forEach((h,i)=>{const x=9+i;for(let y=-h;y<=h;y++)p(x,y,y===-h||h===0?'#f6cfa0':y===h?'#c98a56':y<0?'#a9683a':'#744225')});rand();
  // Bildfeld: schwarzes Niello, von der Bronze gerahmt
  for(let x=12;x<33;x++){const h=x<18?4:x<25?3:x<30?2:1;for(let y=-h;y<=h;y++)z.pix(x,y,y===-h?'#0f1216':y<0?'#232933':'#191d25')}
  z.rect(11,-3,1,7,'#ffd76a');z.pix(33,0,'#ffd76a');
  // Zwei Löwen: Leib Gold (g), Licht (h), Mähne Silber (m), Schweif (t)
  const T={g:'#f2b93c',h:'#ffe48c',m:'#eef4f6',s:'#9fb0ba',t:'#d9962e'};
  const loewe=(x,y,b)=>b.forEach((r,j)=>[...r].forEach((c,i)=>{if(T[c])z.pix(x+i,y+j,T[c])}));
  loewe(12,-3,['t....mm..','t...mmmh.','.hhhmmshh','.gggggs..','gg...gg..','g.....gg.']);loewe(22,-2,['t...mm.','.hhhmmh','.gggsg.','g.g..g.']);
  // Griff: Goldblech mit Rillen
  for(let x=-8;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x+20)%4===0?'#8a5a1a':y<0?'#ffe48c':y>0?'#a8741f':'#e6ae38');rand();
  // Heftplatte greift über die Schulter, drei Goldniete
  for(const [x,h] of[[7,2],[8,3],[9,4],[10,5]])for(let y=-h;y<=h;y++)if(x<10||Math.abs(y)>2)p(x,y,y===-h?'#fff0ae':y<0?'#f2b93c':y<3?'#c98f2a':'#8a5a1a');rand();
  for(const y of[-2,0,2]){z.pix(8,y,'#fffbe0');z.pix(9,y,'#7a4c14')}
  // Knauf: Halbkugel aus Goldblech mit Rosette
  for(const [x,h] of[[-9,2],[-10,3],[-11,3],[-12,3],[-13,2]])for(let y=-h;y<=h;y++)p(x,y,y===-h||x===-13&&y<1?'#fff0ae':y<0?'#f2b93c':y<3?'#c98f2a':'#8a5a1a');rand();
  z.pix(-11,0,'#fffbe0');for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])z.pix(-11+a,e,'#7a4c14');for(const [a,e] of[[1,1],[-1,1],[1,-1],[-1,-1]])z.pix(-11+a,e,'#ffe48c');
  z.pix(-9,-1,'#7a4c14');z.pix(-9,1,'#7a4c14')}
});
