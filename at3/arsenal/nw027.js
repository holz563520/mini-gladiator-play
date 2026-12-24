// NW027 Wakizashi (Kurzschwert 2). Vorbild: das kürzere Schwert des Paares der Samurai, Edo-Zeit: schlanke, leicht gebogene Klinge mit wolkiger Härtelinie und schräg geschnittenem Ort, Kupferzwinge, rundes Stichblatt aus Eisen mit Goldrand (halb von der Seite gesehen), langer Griff aus weißer Rochenhaut, rautenförmig mit blauem Band umwickelt.
AT3ARSENALBILD.neu('nw027',{
 satz:'The small one of the pair. It gets the indoor work.',
 spitze:38,
 flaechen:[[14,-3,24,11]],
 male(z,q){const R='#1b2024',M='#93a2a8',L='#bccacf',H='#f5faf9',D='#5c6a71',G='#d9b04e',g='#8a6526',B='#2c4a78',b='#1c3152',W='#eee6d2',E='#3c4246',e='#6b7478';
  // Rücken der Klinge: hängt in der Mitte durch, Heft und Spitze liegen auf der Achse
  const s=x=>Math.round(x<27?.7-2.7*((x-27)/17)**2:.7-.9*((x-27)/10)**2),u=x=>x<33?s(x)+4:Math.min(s(33)+4,Math.round(4.6-(x-33)*1.05));
  for(let x=11;x<=37;x++)z.rect(x,s(x)-1,1,Math.max(1,u(x)-s(x)+2),R);
  for(let x=11;x<=36;x++){const a=s(x),o=u(x)-1;for(let y=a;y<=o;y++){const k=y-a;z.pix(x,y,y===o?H:k===0?D:k===1?M:L)}
   // wolkige Härtelinie über der Schneide
   if(x>15&&x<33&&x%5>1)z.pix(x,o-1,H)}
  z.pix(37,0,H);z.pix(36,0,L);z.line(33,3,34,2,M);
  // Griff: läuft nach hinten leicht hoch, Rochenhaut mit Rautenwicklung
  const h=x=>x<-4?Math.round(-1.6*((-4-Math.max(x,-13))/10)**1.2):0;
  for(let x=-14;x<=8;x++)z.rect(x,h(x)-2,1,5,R);
  for(let x=-12;x<=6;x++){const c=h(x),k=(x+20)%4;z.pix(x,c-1,k===0?W:B);z.pix(x,c,k===2?B:W);z.pix(x,c+1,k===0?'#b9ad93':b)}
  z.pix(-5,0,G);z.pix(-4,0,G);z.pix(3,0,G);
  // Endkappe und Zwinge am Stichblatt
  z.rect(-13,h(-13)-1,2,3,E);z.pix(-13,h(-13)-1,e);z.pix(-12,h(-12)+1,G);z.rect(6,-1,2,3,E);z.pix(6,-1,G);z.pix(6,1,g);
  // rundes Stichblatt, halb gedreht: Goldrand, Eisenfläche, zwei Durchbrüche
  z.poly([[8,-7],[11,-7],[13,-4],[13,4],[11,7],[8,7],[7,4],[7,-4]],R);z.poly([[9,-6],[11,-6],[12,-4],[12,4],[11,6],[9,6],[8,4],[8,-4]],G);z.rect(9,-5,3,11,E);z.line(9,-4,9,3,e);z.line(12,-3,12,4,g);z.pix(11,6,g);z.pix(10,-4,R);z.pix(10,-3,R);z.pix(10,3,R);z.pix(10,4,R);
  // Kupferzwinge an der Klinge
  z.rect(13,s(13),2,u(13)-s(13),'#b8683a');z.pix(13,s(13),'#e39a62');z.pix(14,s(14),'#e39a62')}
});
