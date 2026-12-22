// NW049 Khopesh (Gladius 2+). Vorbild: ägyptisches Sichelschwert, Bronze, 50–60 cm: gerader Hals ohne Schneide, dann der halbe Mond, scharf nur an der Außenseite, keine Parierstange.
AT3ARSENALBILD.neu('nw049',{
 satz:'Bent on purpose. The blacksmith insists.',
 spitze:40,
 flaechen:[[19,-3,21,16]],
 male(z,q){const R='#3a2616',B='#b8843f',H='#f0cf86',S='#8a5c2c',L='#6a3226';
  // Griff: dunkles Leder, Goldringe, Knauf nach unten ausgestellt
  z.poly([[-12,-3],[-8,-3],[-7,4],[-11,6],[-13,3]],R);z.poly([[-11,-2],[-8,-2],[-8,3],[-11,4]],B);z.pix(-11,-1,H);z.pix(-11,0,H);
  z.rect(-8,-2,16,5,R);z.rect(-8,-1,16,3,L);for(let x=-7;x<7;x+=3)z.line(x,-1,x+1,1,'#a4563c');z.rect(7,-3,3,7,R);z.rect(8,-2,1,5,H);
  // gerader Hals, dann der Mond: Bauch nach unten in Schlagrichtung, Spitze kommt zurück auf die Achse
  z.poly([[9,-2],[20,-2],[23,-1],[25,3],[29,5],[33,4],[36,1],[38,-1],[40,-1],[40,1],[39,4],[37,8],[33,12],[27,13],[22,10],[19,6],[17,3],[9,3]],R);
  z.poly([[10,-1],[19,-1],[22,0],[24,4],[28,6],[33,5],[37,1],[38,0],[39,0],[38,4],[36,8],[32,11],[27,12],[23,9],[20,5],[18,2],[10,2]],B);
  // Hals mit Kehlung, innen dunkler, außen die helle Schneide
  z.line(10,-1,19,-1,H);z.line(11,1,17,1,S);z.line(22,1,24,4,S);z.line(24,5,28,6,S);z.line(28,6,33,5,S);z.line(33,5,36,2,S);
  z.line(20,6,23,9,H);z.line(23,9,27,11,H);z.line(27,11,32,10,H);z.line(32,10,36,7,H);z.line(36,7,38,3,H);z.pix(38,1,H);z.pix(39,0,H);z.pix(38,2,H);
  // Namensring des Vorbesitzers auf dem Hals
  z.rect(13,0,3,1,'#fff0bc')}
});
