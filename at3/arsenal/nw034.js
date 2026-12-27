// NW034 Yatagan (Kurzschwert 4+). Vorbild: osmanischer Yatagan, 16.–19. Jh.: einschneidige Klinge im S-Schwung (vorn an der Hand hohl, vor der Spitze bauchig), keine Parierstange, Zwinge aus Silber mit Korallen, Griff aus Walrosszahn, der hinten in zwei großen Ohren ausläuft. Die Silberschrift ist hier nur Zierlinie, keine Schriftzeichen. Die Ohren sind mit Rand 16 hoch, weil man das Vorbild an ihnen erkennt; der Griff selbst bleibt 5 dick.
AT3ARSENALBILD.neu('nw034',{
 satz:'It has two ears and still ignores every plea.',
 spitze:38,
 flaechen:[[12,-8,26,14]],
 male(z,q){const R='#191a1f',M='#7f909b',L='#b9c8cf',H='#f5fbfb',D='#52626d',X='#36434d',E='#efe2c0',e='#fffbe8',s='#c3a877',S='#8a6d45',A='#cfd8dc',a='#ffffff',o='#737f88',C='#d0452f',c='#ff9a7a',Z='#e9f1f2';
  // Ohren: zwei flache Lappen, die vom Griff auseinanderlaufen
  z.poly([[-3,-2],[-7,-4],[-9,-7],[-12,-8],[-14,-6],[-14,-4],[-11,-1],[-10,0],[-10,1],[-11,2],[-14,5],[-14,7],[-12,9],[-9,8],[-7,5],[-3,3]],R);
  z.poly([[-3,-1],[-7,-3],[-9,-6],[-12,-7],[-13,-5],[-13,-4],[-10,-1],[-8,1],[-3,1]],E);z.poly([[-3,0],[-8,0],[-10,2],[-13,5],[-13,7],[-12,8],[-9,7],[-7,4],[-3,2]],s);
  z.line(-11,-7,-9,-6,e);z.line(-9,-6,-7,-3,e);z.line(-13,-5,-11,-3,S);z.line(-12,5,-9,1,E);z.line(-12,7,-9,6,S);z.line(-9,6,-7,3,S);
  z.rect(-11,-5,2,2,C);z.pix(-11,-5,c);z.rect(-11,5,2,2,C);z.pix(-11,5,c);
  // Griff: Walrosszahn, Silberband über dem Rücken
  z.rect(-6,-2,13,5,R);z.rect(-6,-1,12,3,E);z.line(-6,-1,5,-1,e);z.line(-6,1,5,1,s);z.line(-4,0,3,0,A);for(const x of [-4,-1,2]){z.pix(x,0,o);z.pix(x+1,1,S)}
  // Klinge: Mittellinie als S, oben der dicke Rücken, unten die Schneide
  const u=x=>(x-9)/28.5,m=x=>{const v=u(x);return -Math.sin(v*2*Math.PI)*(v<.5?2.9:2)},w=x=>{const v=u(x);return v<.55?2:v<.8?2.5:Math.max(0,2.5*(1-(v-.8)/.2))};
  const t=x=>Math.round(m(x)-w(x)),b=x=>Math.max(t(x),Math.round(m(x)+w(x)));
  for(let x=9;x<38;x++)z.rect(x,t(x)-(x>36?0:1),1,b(x)-t(x)+(x>36?1:3),R);
  for(let x=10;x<38;x++){const p=t(x),k=b(x);for(let y=p;y<=k;y++)z.pix(x,y,y===k?H:y===p?D:y===k-1?L:M)}
  // Zierlinien aus Silber, dem Schwung nach
  for(let x=14;x<31;x++){const y=t(x)+2;z.pix(x,y-1,X);z.pix(x,y-(x%4<2?1:0),x%4<2?Z:A)}
  // Zwinge: Silber mit Korallen, läuft als Zunge auf die Klinge
  z.poly([[6,-3],[11,-4],[16,-5],[13,-1],[11,3],[6,4]],R);z.poly([[7,-2],[11,-3],[14,-4],[12,-1],[10,2],[7,3]],A);z.line(7,-2,10,-3,a);z.line(7,2,10,2,o);z.pix(13,-3,a);
  z.rect(8,-1,2,2,C);z.pix(8,-1,c);z.pix(11,-2,C);z.line(7,-1,7,1,o)}
});
