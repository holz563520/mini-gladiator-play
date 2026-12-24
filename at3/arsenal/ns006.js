// NS006 Wavy Welshman (Buckler 2). Vorbild: walisische Faustschilde aus Wrexham, um 1500 (34 bis 36 cm): Eisenringe um einen spitzen Buckel, mit vielen Messingnieten auf Leder und Holz geheftet, damit die Klinge hängen bleibt. Die Wellen der Ringe laufen hier bis in den Rand, damit man ihn am Umriss erkennt.
(function(){
// acht runde Wellen, auf jeder ein Nagel; w = Abstand vom Rand der Welle, 1 = ganz außen
const Q=(x,y)=>Math.abs(Math.cos(4*Math.atan2(y,x))),R=(x,y)=>7.1+2.75*Math.pow(Q(x,y),.7),w=(x,y)=>Math.hypot(x,y)/(6+3.9*Q(x,y));
const M='#8b989d',L='#c3ced1',D='#56636a',X='#2b2320',N='#e2b04c',K='#fff0b4';
AT3ARSENALBILD.neu('ns006',{
 satz:'Sixty nails, all pointing outward. Somebody checked.',
 umriss:(x,y)=>w(x,y)<=1,
 vorn(z,q){
  // zwei gewellte Eisenringe, dazwischen dunkles Leder; Licht von links oben
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const r=Math.hypot(x,y),v=r-R(x,y),l=(-x-y)/(r||1);z.pix(x,y,v>-2.9?(l>.6?L:l>-.7?M:D):v>-4?X:r>3.4?(l>.6?L:l>-.7?M:D):X)}
  // Messingnägel: auf jedem Wellenberg einer
  for(const [x,y] of [[0,-8],[6,-6],[8,0],[6,6],[0,8],[-6,6],[-8,0],[-6,-6]]){z.pix(x,y,x+y<0?K:N);z.pix(x+1,y+1,'#4a3a20')}
  // spitzer Buckel mit Messingknopf
  z.kreis(1,1,3,X);z.kreis(0,0,3,D);z.kreis(0,0,2,M);z.pix(-1,-1,L);z.pix(-2,-1,L);z.pix(-1,-2,L);z.pix(0,-1,L);z.pix(0,0,N);z.pix(-1,-1,'#f4fafb')},
 hinten(z,q){const f=z.farben;
  // Lederfutter, vom Eisen am Rand gehalten, die Nagelspitzen umgeschlagen
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const v=w(-x,y),l=(-x-y)/(Math.hypot(x,y)||1);z.pix(x,y,v>.76?(l>.3?M:D):v>.68?'#3a2519':l>.2?'#8a5c3b':'#744b2f')}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;z.pix(Math.cos(a)*5.6,-Math.sin(a)*5.6,'#a28b62')}
  z.kreis(0,0,4,D);z.kreis(0,0,3,'#20262a');z.rect(-7,-1,15,3,'#3f2a1a');z.rect(-7,-1,15,2,'#8f6236');z.line(-5,-1,5,-1,'#c08f55');for(const x of [-7,6]){z.rect(x,-2,2,5,D);z.pix(x,-1,L)}}
});
})();
