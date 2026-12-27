// WAS DIE DATEI TUT: The Orchard, der Apfelschuss (BOGENTURNIER_FAHRPLAN.md, BS1): Platz, Schütze, Träger, fünf Ausgänge, zwölf kleine Szenen, Trägerwahl und Leiter. Meldet sich bei L4BOGEN (buehne.js) als 'orchard' an.
//   L4BOGEN.traeger(el, daten, {nimm(id, topf), nein})   Seite „Who holds the apple?“ · daten {schuetze, traeger:[{id, name, art, gefahr:{topf:[v, t], ohne:[v, t]}}], topf, wahl, vito:{aepfel, narben}, stunde}
//   L4BOGEN.leiter(el, daten, {schuss(n), nimm(n), fertig}) → {zu(), warte}      schuss(n) → ein Schuss wie AT3BOGEN.schuss (oder ein Versprechen darauf) mit stand = Lage danach
//     daten {schuetze:{wer, name, rek}, traeger:{id:'stroh'|'vito'|'m:14', name}, topf:0|1, chancen:[AT3BOGEN.chance je Stein], gold:[je Stein], stand, vito, stunde}
//     stand {n Steine geschafft, gold, fehl:0|1, ende:null|'genommen'|'daneben'|'verletzt'|'tot'|'oben', rek:0|1}
// Der Schuss: ziehen 1,0 s, halten, Flug, Treffer, Reaktion: zusammen 3 bis 5 s. Was der Pfeil trifft, kommt allein aus aus/x/y/teil/tot. x, y sind Meter um die Apfelmitte wie in 1.0.
// Ebenen am Träger, fest in dieser Reihenfolge gemalt: Kopf, Topf, Apfel, Pfeil. Steckende Pfeile ragen vor der Wand heraus; die Wand ist zugleich die Wahrheit: der Pfeilumriss SIZE M steht für den Träger, von vorn gesehen.
// Empfehlungen: Strohtreffer zählt wie daneben. Stirbt ein eigener Mann: keine Szenen, keine Sprüche, Köpfe gesenkt, eine Kerze.
(function(root){
'use strict';
const B=root.L4BOGEN,D=root.document;if(!B)return;const W=B.werk,{R,schatten,text,brett,schild,pfahl,apfel,butzen,pfeil,leinwand,drehungen,hs,kl,sanft,zf,zw,eins,warte,O,HZ,SA,BLAU,ROT,GELB}=W,T=B.T,figur=B.figur;
const BR=840,HO=352,TX=730,TY=250,STEINE=[10,15,20,30,40,55,75,100,130,170],SX=[56,86,122,180,238,300,372,452,546,646].map(d=>TX-d),AW=790,WY0=96;
const sx=n=>SX[kl(n,0,9)]-12,NAMEN={stroh:'Straw',vito:'Vito'};

// ══════ Der Platz, einmal vorgezeichnet ══════
let PL=null;
function strauch(g,cx,cy,w,h,n,s,F){F=F||['#4d7a35','#3b6229','#5f8f42','#2e4d20'];for(let i=0;i<n;i++){const a=hs(i,s)*6.28,q=Math.sqrt(hs(i,s+1)),x=cx+Math.cos(a)*q*w,y=cy+Math.sin(a)*q*h;R(g,x,y,5,4,F[(i+(y>cy+h*.3?1:0))%4]);if(i%5===0)R(g,x+1,y,2,1,'#86b45a')}}
function sarg(g,x,y,h,t){schatten(g,x+3,y+1,16,3);const w=23;for(let i=0;i<h;i+=.5){const u=i/h,b=u<.28?w*(.62+.38*u/.28):w*(1-.36*(u-.28)/.72);R(g,x-b/2-1,y-h+i,b+2,.5,O);R(g,x-b/2,y-h+i,b,.5,(i|0)%7===6?HZ[2]:HZ[1]);R(g,x-b/2,y-h+i,1.5,.5,HZ[0]);R(g,x+b/2-1.5,y-h+i,1.5,.5,HZ[2]);if((i*2)%9===0)R(g,x-b/2+2+hs(i,x)*(b-9),y-h+i,4,.5,HZ[3])}R(g,x-w*.31-1,y-h-1,w*.62+2,1,O);[[-8,.3],[8,.3],[-6,.9],[6,.9]].forEach(q=>R(g,x+q[0],y-h+h*q[1],1,1,'#c9ccd0'));text(g,t,x+1,y-h*.62+.5,HZ[3]);text(g,t,x+.5,y-h*.62,'#f3dfa8');R(g,x-1,y-h+4,2,6,'#d8b04a');R(g,x-3,y-h+6,6,2,'#d8b04a');R(g,x-1,y-h+4,.5,6,'#f6dc86')}
function kreuz(g,x,y,s){schatten(g,x,y+1,12,3);for(let i=0;i<9;i++)R(g,x-10+i*.9,y-i*.5,20-i*1.8,1,['#7a5a34','#8d6a3e','#684a29'][i%3]);R(g,x-1.5,y-24,4,21,O);R(g,x-1,y-23.5,3,20,HZ[1]);R(g,x-1,y-23.5,1,20,HZ[0]);R(g,x+1,y-20,.5,14,HZ[3]);R(g,x-7,y-19+s,15,4.5,O);R(g,x-6.5,y-18.5+s,14,3.5,HZ[1]);R(g,x-6.5,y-18.5+s,14,1,HZ[0]);R(g,x-5+s*3,y-17+s,3,.5,HZ[3]);if(s!==1)butzen(g,x+1,y-25);for(let i=0;i<6;i++)R(g,x-9+hs(i,x)*18,y-1+hs(i,y)*2,.5,2,'#5f8a35')}
function platz(){const tx=k=>T('schild.'+k);return leinwand(BR,HO,g=>{
 // Wiese: Ausschnitt des echten Spielfelds, einmal gespiegelt
 const wi=B.wiese();g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(wi,0,0,BR,HO*2,0,0,BR,HO*2);g.translate(BR*2,0);g.scale(-1,1);g.drawImage(wi,0,0,BR,HO*2,0,0,BR,HO*2);g.restore();
 // zertretenes Gras vor der Tribüne, am Tisch und um die Gräber
 for(let i=0;i<520;i++){const a=i%3,x=a===0?360+hs(i,1)*370:a===1?660+hs(i,1)*140:470+hs(i,1)*340,y=a===0?176+hs(i,2)*22:a===1?186+hs(i,2)*16:300+hs(i,2)*46;R(g,x,y,1.5+hs(i,3)*3,.5,['#a08a4a','#8a7a3f','#b59a5c','#6f6a34'][i&3])}
 // Sandbahn: vier Töne, ausgefranst, Laufspur in der Mitte, Fußspuren, Flecken
 for(let x=0;x<BR;x++){const a=196+Math.round(3*Math.sin(x/37+1)+5*hs(x>>2,1)),b=292+Math.round(3*Math.sin(x/29+2)+6*hs(x>>2,10));for(let y=a;y<b;y++){const n=hs(x,y+77),m=hs(x>>3,(y>>2)+1),sp=Math.abs(y-250-Math.sin(x/60)*4)<11&&n>.5;R(g,x,y,1,1,n>.94?SA[3]:n>.8?SA[2]:sp?'#c39e61':m>.55?SA[1]:SA[0])}R(g,x,b,1,1,'#7d6a35');if(hs(x,4)>.5)R(g,x,a-1-hs(x,8)*2,1,2.5,hs(x,9)>.5?'#6d8a3a':'#547030');if(hs(x,6)>.55)R(g,x,b-1-hs(x,7)*2,1,2.5,'#6d8a3a')}
 for(let i=0;i<170;i++){const x=hs(i,21)*BR,y=206+hs(i,22)*76;R(g,x,y,3,1,SA[3]);R(g,x+1,y+1,3,.5,'#e4c78f')}
 for(let i=0;i<46;i++){const x=TX-20-i*14.6,y=249+(i&1)*4+hs(i,31)*3;R(g,x,y,4,1.5,'#a98348');R(g,x+.5,y+1.5,3,.5,'#dcc08a')}   // Abdrücke: alle gehen rückwärts
 for(let i=0;i<13;i++){const x=60+hs(i,41)*760,y=212+hs(i,42)*68;R(g,x,y,2,1,'#8d8878');R(g,x,y-.5,1.5,.5,'#c3beac');R(g,x+.5,y+1,2,.5,'#8c6f3e')}
 // alter Fleck neben dem Träger, zugeschüttet
 for(let i=0;i<60;i++){const a=hs(i,45)*6.28,q=Math.sqrt(hs(i,46));R(g,TX+24+Math.cos(a)*q*13,TY+17+Math.sin(a)*q*4,2,.5,i%4?'#a87850':'#8f5a40')}
 // Kreide: wo der Träger zu stehen hat
 for(let i=0;i<26;i++){const a=i/26*6.28;if(i%5)R(g,TX+Math.cos(a)*14,TY+2+Math.sin(a)*4.5,2,.5,'#f0e6cc')}
 // ── links: das Ende der Welt ──
 // Wäscheleine
 pfahl(g,8,150,34);pfahl(g,84,158,34);for(let i=0;i<=152;i++){const u=i/152;R(g,9+u*76,118+u*8+Math.sin(u*3.14)*5,.5,.5,'#e8dcb4')}
 // Abort mit Herz
 schatten(g,112,186,20,4);R(g,97,132,31,53,O);for(let i=0;i<7;i++){R(g,98+i*4.2,133,3.7,51,HZ[1+(i&1)]);R(g,98+i*4.2,133,.5,51,HZ[0]);for(let k=0;k<5;k++)R(g,99.5+i*4.2,138+k*10+hs(i,k)*5,.5,4,HZ[3])}R(g,103,140,19,44,O);for(let i=0;i<4;i++)R(g,104+i*4.3,141,3.9,42,i&1?HZ[1]:'#96683c');[[0,0],[1,0],[3,0],[4,0]].forEach(q=>R(g,110+q[0],147,1,1,O));R(g,109.5,148,6,1.5,O);R(g,110.5,149.5,4,1,O);R(g,111.5,150.5,2,1,O);R(g,119,162,1.5,3,'#c9ccd0');for(let i=0;i<18;i++){const x=94+i*2.1;R(g,x,125+Math.abs(i-8.5)*.75+hs(i,51)*1.5,2.6,7,['#c9a24a','#a47d34','#e2c56a','#8a6a2c'][i&3]);R(g,x,131.5+Math.abs(i-8.5)*.4,2,.5,'#5a4018')}schild(g,tx('klo'),112.5,155);
 pfeil(g,98,170,0,9,{st:1});
 // Wegweiser
 pfahl(g,30,192,40);brett(g,2,156,60,13,[tx('dorf')]);brett(g,8,171,56,13,[tx('dorf2')],{g:'#c9b98a'});R(g,-1,158,3,9,'#dccb9b');
 // Schild am Stein 75
 
 // Holzstapel mit gebrauchten Pfeilen
 schatten(g,160,190,17,3);R(g,147,166,26,24,O);for(let i=0;i<6;i++){R(g,148+i*4.1,167,3.6,22,HZ[1+(i&1)]);R(g,148+i*4.1,167,.5,22,HZ[0])}R(g,147,171,26,2,'#55585e');R(g,147,183,26,2,'#55585e');R(g,147,171,26,.5,'#8f979d');for(let i=0;i<9;i++)pfeil(g,150+i*2.5,170,1.45+hs(i,55)*.25,14+hs(i,56)*6,{st:1,f:[ROT,GELB,BLAU][i%3]});schild(g,tx('fund'),160,174);
 // Büsche hinten
 [[205,150,18,9],[298,160,14,7],[352,142,12,8]].forEach((q,i)=>{schatten(g,q[0]+2,q[1]+q[3]+2,q[2]+3,3);strauch(g,q[0],q[1],q[2],q[3],70,60+i*3)});
 // ── Tribüne hinten: Stufen ──
 schatten(g,545,176,192,6);for(let r=0;r<3;r++){const y=130+r*15;R(g,362,y+17,330,7,O);R(g,363,y+17.5,328,3,HZ[0]);R(g,363,y+20,328,3,HZ[2]);for(let i=0;i<42;i++)R(g,364+i*7.8+hs(i,r)*4,y+18.5,4,.5,HZ[1]);for(let i=0;i<9;i++)R(g,364+i*40,y+17,1,6,HZ[3])}
 // Kissen, Krug, vergessener Hut
 R(g,404,146,9,2.5,'#7e2430');R(g,404,146,9,.5,'#b04a4e');R(g,560,143,4,5,O);R(g,560.5,143.5,3,4,'#a8583a');R(g,561,142,2,1.5,'#7a3a26');
 // ── Tor aus zwei Apfelbäumen ──
 schatten(g,534,86,86,5);pfahl(g,458,92,74,5);pfahl(g,606,92,74,5);strauch(g,460,20,27,13,170,61);strauch(g,609,20,27,13,170,63);[[448,18],[466,26],[474,14],[456,8],[600,16],[624,13],[612,8],[628,27]].forEach(q=>apfel(g,q[0],q[1],2.5));pfeil(g,618,25,.1,16);apfel(g,616,25,2.5);
 R(g,474,26,122,31,O);for(let i=0;i<4;i++){R(g,475,27+i*7.4,120,7,HZ[1+i%2]);R(g,475,27+i*7.4,120,1,HZ[0])}for(let i=0;i<26;i++)R(g,478+hs(i,71)*108,29+hs(i,72)*26,6,.5,HZ[3]);[[476,28],[592,28],[476,53],[592,53]].forEach(q=>R(g,q[0],q[1],1.5,1.5,'#c9ccd0'));text(g,tx('tor'),535.5,29,'#1f1710',16);text(g,tx('tor'),535,28,'#f3dfa8',16);text(g,tx('unter'),535,46,'#f0a890');
 // Spritzer vom letzten Mal am Schild
 for(let i=0;i<9;i++)R(g,560+hs(i,75)*30,30+hs(i,76)*22,1,1,i&1?'#c22a24':'#efe2b0');
 // ── Pfeilfang: Bretterwand ──
 schatten(g,792,238,50,5);R(g,750,96,82,140,O);for(let i=0;i<10;i++){const x=751+i*8;R(g,x,97+hs(i,81)*3,7.5,138,HZ[1+(i%3?0:1)]);R(g,x,97+hs(i,81)*3,1,138,HZ[0]);R(g,x+6.5,97+hs(i,81)*3,1,138,HZ[2]);for(let k=0;k<9;k++)R(g,x+2+hs(i,k+82)*3,104+k*15+hs(k,i)*6,1,5,HZ[2]);if(i%4===1){R(g,x+2,150+i*5,3,3,HZ[3]);R(g,x+3,151+i*5,1,1,O)}R(g,x+3,100,1,1,O);R(g,x+3,228,1,1,O)}
 [112,212].forEach(y=>{R(g,750,y-.5,82,5,O);R(g,750,y,82,4,HZ[2]);R(g,750,y,82,1,HZ[0]);for(let i=0;i<10;i++)R(g,754+i*8,y+1.5,1,1,'#c9ccd0')});R(g,758,196,14,12,O);R(g,758.5,196.5,13,11,'#9a7442');for(let i=0;i<3;i++)R(g,759,199+i*3,12,.5,'#6b4826');[[759,197],[770,197],[759,206],[770,206]].forEach(q=>R(g,q[0],q[1],1,1,'#dfe5ea'));   // Flicken
 // Wetter: Wasserspuren unter den Nägeln, Moos am Fuß, abgetretene Farbe oben
 for(let i=0;i<10;i++){const x=754+i*8;for(let k=0;k<7;k++){R(g,x+hs(k,i+40)*2-.5,117+k*2+hs(i,41)*3,1,1.5,k<4?'#5a3a20':'#6b4826')}for(let k=0;k<8;k++)R(g,x-3+hs(k,i+42)*7,226+hs(k,i+43)*8,1.5,1,['#5f7d33','#4d6b2a','#7f9c46'][k%3]);if(i%3===0)for(let k=0;k<14;k++)R(g,x-3+hs(k,i+44)*6,99+hs(k,i+45)*10,1+hs(k,i)*2,.5,k&1?'#a5342a':'#8a2a20')}
 // Löcher und der Umriss früherer Träger
 for(let i=0;i<34;i++)R(g,756+hs(i,85)*70,122+hs(i,86)*86,1,1,'#22150c');
 const um=[];for(let i=0;i<13;i++){const a=2.6+i/12*4.2;um.push([AW+Math.cos(a)*10,132+Math.sin(a)*11])}[[-11,144],[-16,150],[-19,158],[-20,168],[-20,178],[-15,188],[-13,198],[-12,207],[11,144],[16,150],[19,158],[20,168],[20,178],[15,188],[13,198],[12,207],[0,192],[0,201]].forEach(q=>um.push([AW+q[0],q[1]]));um.forEach((q,i)=>{R(g,q[0]-.5,q[1]-.5,2,2,O);pfeil(g,q[0],q[1],.05+hs(i,91)*.2,7,{st:1,f:i%3?ROT:GELB})});
 schild(g,tx('wand'),AW,154);schild(g,tx('ausgang'),AW,83,{g:'#a5342a',hell:'#d8604c',dunkel:'#7a201a',f:'#f6dcb0'});schild(g,tx('besitzer'),AW,216);
 for(let i=0;i<60;i++)R(g,748+hs(i,95)*88,234+hs(i,96)*8,3,.5,['#e2c56a','#c9a24a','#a47d34'][i%3]);   // Stroh am Fuß
 // Steine
 STEINE.forEach((m,i)=>{const x=SX[i];R(g,x-8,276,17,12,O);R(g,x-7,275,15,1,O);R(g,x-7,276.5,15,10.5,'#a9a693');R(g,x-7,276.5,15,1.5,'#cfccb8');R(g,x-7,284.5,15,2.5,'#7c7a6b');for(let k=0;k<5;k++)R(g,x-6+hs(k,m)*12,278+hs(k,m+1)*7,1.5,.5,k&1?'#8d8a7a':'#c0bdab');R(g,x-6,284,2,2,'#6d8a3a');text(g,String(m),x+.5,277.5,'#1f1710');for(let y=204;y<274;y+=6)if(hs(m,y)>.15)R(g,x+hs(y,m),y,1,3.5,'#f0e6cc');for(let k=0;k<5;k++)R(g,x-9+k*4,287+hs(k,m)*2,.5,2.5,'#5f7d33')});
 // Grasbüschel über dem Bahnrand
 for(let i=0;i<230;i++){const x=hs(i,51)*BR,y=294+hs(i,52)*56;R(g,x,y,.5,2.5,i%2?'#4d6b2a':'#7f9c46');R(g,x+1,y+.5,.5,2,'#5f7d33');R(g,x+2,y,.5,2,'#8fae52')}
 // ── vorn: frühere Äste, Särge, Sauce ──
 kreuz(g,500,321,0);kreuz(g,536,325,1);kreuz(g,574,320,2);schild(g,tx('aeste'),537,328);
 sarg(g,762,344,31,'S');sarg(g,792,346,39,'M');sarg(g,823,348,47,'L');schild(g,tx('sarg'),793,337);
 // Kessel mit den Helden von gestern, daneben Körbe mit Butzen
 schatten(g,690,322,18,4);[-9,0,9].forEach((d,i)=>{R(g,690+d-4,318+(i&1),9,3,O);R(g,690+d-3.5,318.5+(i&1),8,2,HZ[2]);R(g,690+d-3.5,318.5+(i&1),8,.5,HZ[0])});for(let i=0;i<14;i++)R(g,690-13+hs(i,97)*26,316+hs(i,98)*7,2,1,i%3?'#3a3a3e':'#8b8f96');R(g,678,297,25,18,O);R(g,676,295,29,3.5,O);R(g,679,298,23,16,'#3f4246');R(g,679,298,5,16,'#6b6e72');R(g,697,298,5,16,'#2a2c2f');R(g,677,295.5,27,2,'#8a8d92');R(g,681,296.5,19,1,'#a5532e');R(g,680,313,3,4,O);R(g,698,313,3,4,O);
 schatten(g,656,328,9,2.5);R(g,647,317,18,11,O);for(let j=0;j<5;j++)for(let i=0;i<8;i++)R(g,648+i*2,318+j*2,2,1.5,(i+j)&1?'#c9a24a':'#8a6a2c');for(let i=0;i<5;i++)butzen(g,650+i*3,317-(i&1)*1.5);
 schild(g,tx('sosse'),724,298);
 // Fackelhalter
 for(const f of FACKEL)pfahl(g,f[0],f[1],26,2);
 // Pfeile, die niemand wiederhaben wollte, und Kerngehäuse
 [[96,316],[240,322],[410,318],[606,316],[640,300]].forEach((q,i)=>pfeil(g,q[0]+6,q[1],1.15,17,{st:1,f:i&1?GELB:ROT}));[[330,304],[452,300],[600,268],[618,308],[380,284]].forEach(q=>butzen(g,q[0],q[1]));apfel(g,470,318,2.5,1);
 schild(g,tx('ruhe'),232,300);pfahl(g,308,334,16);schild(g,tx('weit'),310,303)})}
const FACKEL=[[362,206],[452,300],[632,206],[742,306],[204,298],[838,222]];
// Zaun vor der Tribüne und Tisch: eigene Bilder, die Leute stehen dahinter
function zaun(){return leinwand(340,34,g=>{g.translate(-359,-158);R(g,360,160,334,4,O);R(g,361,160.5,332,1.5,HZ[0]);R(g,361,162,332,1.5,HZ[2]);for(let r=0;r<2;r++){R(g,360,164+r*9,334,9.5,O);for(let i=0;i<21;i++){R(g,361+i*16,164.5+r*9,15,8,HZ[1+(i+r)%2]);R(g,361+i*16,164.5+r*9,15,1,HZ[0]);for(let k=0;k<3;k++)R(g,363+i*16+hs(i,k+r)*9,167+r*9+k*2,4,.5,HZ[3]);if(hs(i,r+5)>.8)R(g,370+i*16,168+r*9,2,2,O);if(hs(i,r+15)>.5){const x=361+i*16;for(let k=0;k<16;k++)R(g,x+hs(k,i+20)*13,165+r*9+hs(k,i+r+21)*6.5,1+hs(k,i)*3,.5+(k&1)*.5,['#4f8a80','#3f6f6a','#6fa79c'][k%3])}if(hs(i,r+25)>.72)for(let k=0;k<9;k++)R(g,362+i*16+hs(k,i+30)*12,171+r*9+hs(k,i+31)*1.5,2,1,k&1?'#6d8a3a':'#4d6b2a')}}R(g,452,166,11,9,O);R(g,452.5,166.5,10,8,'#9a7442');R(g,453,170,9,.5,'#6b4826');const Z=T('schild.zaun');schild(g,Z[0],410,166);schild(g,Z[1],507,166);schild(g,Z[2],606,166);pfeil(g,563,172,.05,8,{st:1,f:GELB});for(let i=0;i<60;i++)R(g,360+hs(i,57)*332,182+hs(i,58)*3,.5,2.5,i&1?'#5f7d33':'#7f9c46')})}
const JX=688,JY=196;
function tisch(){return leinwand(84,92,g=>{g.translate(-(JX-42),-(JY-88));schatten(g,JX,JY+1,36,4);
 // Pfosten des Vordachs, vom Wetter grau
 for(const x of[JX-34,JX+27]){R(g,x-.5,JY-74,4,76,O);R(g,x,JY-73.5,3,75,HZ[1]);R(g,x,JY-73.5,1,75,HZ[0]);R(g,x+2,JY-73.5,1,75,HZ[2]);for(let i=0;i<9;i++)R(g,x+.5+hs(i,x)*1.5,JY-70+i*8,1,2.5,i%3?HZ[3]:'#8f8a70')}R(g,JX-33,JY-44,2,5,'#6d8a3a');
 R(g,JX-31,JY-24,62,5,O);R(g,JX-30,JY-23.5,60,2,HZ[0]);R(g,JX-30,JY-21.5,60,2,HZ[2]);for(let i=0;i<9;i++)R(g,JX-28+hs(i,3)*50,JY-23,5,.5,HZ[1]);R(g,JX-4,JY-23.5,6,1,'#a8433a');R(g,JX+1,JY-22.5,3,.5,'#a8433a');
 for(let i=0;i<14;i++){R(g,JX-28+i*4,JY-19,4,17,i&1?'#93303b':'#7e2430');R(g,JX-28+i*4,JY-19,1,17,i&1?'#a8434d':'#6a1b27');R(g,JX-26+i*4,JY-14+hs(i,8)*9,1,3,'#5f1622')}R(g,JX-28,JY-19,56,1,'#4e1219');for(let i=0;i<14;i++)R(g,JX-28+i*4,JY-2,3,1.5+(i%3)*.5,i%4?'#d8b04a':'#a88030');R(g,JX+20,JY-9,7,6,'#4a5a6a');R(g,JX+20,JY-9,7,1,'#6d8094');for(let i=0;i<3;i++)R(g,JX+19.5+i*3,JY-3.5,1,1.5,'#f0e6cc');
 [[-25,-27],[-19,-27],[-13,-27],[-22,-31],[-16,-31],[-19,-35]].forEach(p=>apfel(g,JX+p[0],JY+p[1],2.5));butzen(g,JX+27,JY-25);
 // Strichliste und Glas mit Pfeilspitzen
 R(g,JX+10,JY-29,8,5,O);R(g,JX+10.5,JY-28.5,7,4,'#e6dcc0');for(let i=0;i<4;i++)R(g,JX+11.5+i*1.5,JY-27.5,.5,2,'#7e2430');R(g,JX+2,JY-31,6,7,O);R(g,JX+2.5,JY-30.5,5,6,'#8fa8a4');R(g,JX+3,JY-28,4,3,'#c9ccd0');R(g,JX+3,JY-30,1,4,'#d8ece6');
 // Vordach: Streifen, Flicken, Brandloch, ausgefranste Zacken, Regenrinnen
 const dy=JY-86;for(let y=0;y<20;y++){const b=33+y*.38,F=y<2?0:y>15?2:1;R(g,JX-b-.5,dy+y,2*b+1,1,O);for(let x=-b;x<b;x+=.5){const q=Math.floor((x/b*33+66)/7.4)&1,n=hs((x*2)|0,y+7);g.fillStyle=q?(n>.93?'#c9b98c':F===0?'#fff2cf':F===1?'#ecdcae':'#cdbb88'):(n>.93?'#7a2220':F===0?'#c8504a':F===1?'#a8322e':'#84241f');g.fillRect(W.halb(JX+x),dy+y,.5,1)}}
 for(let i=0;i<11;i++){const x=JX-40+i*7.4,h=4+hs(i,12)*3.5,q=(i+0)&1;if(i===7)continue;for(let y=0;y<h;y++){const w=y<h*.55?7:7*(1-(y-h*.55)/(h*.5));if(w<=0)continue;R(g,x+3.5-w/2-.5,dy+20+y,w+1,1,O);R(g,x+3.5-w/2,dy+20+y,w,1,q?'#d6c592':'#8e2824')}R(g,x+3,dy+20+h-1,1,1.5,'#d8b04a')}
 R(g,JX-21,dy+6,10,8,O);R(g,JX-20.5,dy+6.5,9,7,'#4a6f8f');R(g,JX-20.5,dy+6.5,9,1,'#7a9cba');for(let i=0;i<4;i++){R(g,JX-22+i*3.2,dy+5.5,.5,2,'#f0e6cc');R(g,JX-22+i*3.2,dy+13,.5,2,'#f0e6cc')}R(g,JX+14,dy+9,5,4,'#1d150d');R(g,JX+13,dy+10,1,2,'#6b4826');R(g,JX+19,dy+10,1,2,'#6b4826');R(g,JX+15,dy+8.5,3,.5,'#6b4826');
 pfeil(g,JX+4,dy+8,.9,13,{st:1,f:GELB});R(g,JX-34,dy-1.5,68,2.5,O);R(g,JX-33.5,dy-1,67,1.5,HZ[0]);
 schild(g,T('schild.apfel'),JX,JY-17)})}
// ══════ Kleine Bilder ══════
function topfMalen(g,x,y,d){/* Mitte unten = Kopf */R(g,x-8,y-2.5,16,2.5,O);R(g,x-7.5,y-2,15,1.5,'#8a8d92');R(g,x-7.5,y-2,5,.5,'#c9ccd0');R(g,x-6.5,y-8.5,13,7,O);R(g,x-6,y-8,12,6,'#5f6368');R(g,x-6,y-8,3,6,'#8a8d92');R(g,x-5.5,y-7.5,1,4,'#b9bcc2');R(g,x+3.5,y-8,2.5,6,'#3f4246');R(g,x-5,y-9.5,10,1.5,O);R(g,x-4.5,y-9,9,1,'#75797f');R(g,x-4,y-4,1,1,'#9a5a34');R(g,x+1,y-3.5,1.5,.5,'#9a5a34');R(g,x-10,y-6.5,2.5,1,O);R(g,x-10.5,y-6,1,3,O);R(g,x+7.5,y-6.5,2.5,1,O);R(g,x+9.5,y-6,1,3,O);if(d){R(g,x-6,y-6.5,4,4,'#2a2c2f');R(g,x-5.5,y-6,2,2.5,'#1b1c1f');R(g,x-3,y-7,1,4,'#c9ccd0');R(g,x-7,y-7,1,1,O)}}
let BI=null;function kleinbilder(){if(BI)return BI;const st=[0,1,2,3].map(i=>leinwand(56,70,g=>{const x=28,y=64,q=[0,1,-1,2][i];/* Stroh: Pfahl, Querholz, Sackkopf, gemaltes Lächeln */R(g,x-1.5,y-26,4,27,O);R(g,x-1,y-26,3,26,HZ[1]);R(g,x-1,y-26,1,26,HZ[0]);
  for(let k=0;k<9;k++)R(g,x-8+k*2,y-1+(k%3)*.5,3,1,['#e2c56a','#c9a24a','#a47d34'][k%3]);R(g,x-20+q,y-34,41,4,O);R(g,x-19.5+q,y-33.5,40,3,HZ[1]);R(g,x-19.5+q,y-33.5,40,1,HZ[0]);[-20,17].forEach(a=>{for(let k=0;k<6;k++)R(g,x+a+q+(k%3)-1,y-36+k,4,1,['#e2c56a','#f0d98a','#c9a24a','#a47d34'][k%4]);R(g,x+a+q,y-33,3,1,'#7a4a2a')});
  R(g,x-10+q,y-37,20,23,O);for(let j=0;j<22;j++){R(g,x-9.5+q,y-36.5+j,19,1,j%4===3?'#8a6a3a':'#a88850');R(g,x-9.5+q,y-36.5+j,4,1,'#c2a266');R(g,x+6+q,y-36.5+j,3,1,'#7d6036')}for(let k=0;k<26;k++)R(g,x-8+q+hs(k,5)*16,y-35+hs(k,6)*19,1.5,.5,k&1?'#c9ad72':'#7d6036');R(g,x-10+q,y-22,20,2,'#5a3a1c');R(g,x-1+q,y-23,4,4,'#8f979d');R(g,x+q,y-22,2,2,'#3a3a3e');
  R(g,x-7+q,y-33,6,6,'#6d7f94');R(g,x-6.5+q,y-32.5,5,5,'#8ea2b8');for(let k=0;k<3;k++){R(g,x-7.5+q+k*2.4,y-33.5,1,1.5,'#f0e6cc');R(g,x-7.5+q+k*2.4,y-27.5,1,1.5,'#f0e6cc')}R(g,x+2+q,y-32,5,4,'#d8b04a');R(g,x+3+q,y-31.5,3,.5,'#6a4a12');   /* Namensschild: elf Jahre */
  for(let k=0;k<10;k++)R(g,x-10+q+k*2,y-14+(k%3),1.5,3,['#e2c56a','#c9a24a','#f0d98a'][k%3]);const X=x+q*1.5,Y=y-46;R(g,X-7.5,Y-7,15,16,O);for(let j=0;j<15;j++){R(g,X-7,Y-6.5+j,14,1,j%5===4?'#b99a5c':'#d9c083');R(g,X-7,Y-6.5+j,2.5,1,'#ecd9a4');R(g,X+4.5,Y-6.5+j,2.5,1,'#ab8c50')}R(g,X-8,Y+8,16,2,'#7a4a2a');R(g,X-6,Y+10,12,1,'#5a3218');
  R(g,X-4,Y-2,3,.5,O);R(g,X-4,Y-1,.5,2,O);R(g,X-2.5,Y-1.5,1.5,2,O);R(g,X+2,Y-2,2.5,2.5,O);R(g,X+2.5,Y-1.5,1,1,'#efe2b0');R(g,X-3.5,Y+4,1,1,O);R(g,X-2.5,Y+4.5,6,.5,O);R(g,X+3.5,Y+4,1,1,O);for(let k=0;k<4;k++)R(g,X-2+k*1.6,Y+3.5,.5,2,O);R(g,X+4,Y-6,3,3,'#a5634a');R(g,X+4.5,Y-5.5,2,2,'#c98a6a')})).map(c=>c);
 return BI={stroh:st,topf:drehungen(26,12,g=>topfMalen(g,13,17,0)),topfD:drehungen(26,12,g=>topfMalen(g,13,17,1)),apfel:drehungen(12,8,g=>apfel(g,6,7,3)),pfeil:drehungen(28,16,g=>pfeil(g,25,14,0,22,{f:BLAU})),halb:[0,1].map(i=>leinwand(6,10,g=>{R(g,.5,1.5,4.5,7,O);R(g,1,2,3.5,6,'#c22a24');R(g,i?1:3.5,2.5,1.5,5,'#f3e6b6');R(g,i?1.5:3.5,4,.5,1.5,'#3a2616');R(g,i?3:1.5,3,1,1,'#f07a60')})),laub:0}}

// ══════ Aufbau ══════
function bau(K){if(!PL)PL={rand:leinwand(64,64,g=>{g.setTransform(1,0,0,1,0,0);g.drawImage(B.wiese(),-180,-130)}),platz:platz(),zaun:zaun(),tisch:tisch(),n:0};PL.n++;kleinbilder();K.welt={b:BR,h:HO};K.stunde=K.vor.stunde==null?12:K.vor.stunde;K.windig=0;K.licht=FACKEL.map(f=>({x:f[0]+1,y:f[1]-30,r:92})).concat([{x:690,y:312,r:70},{x:747,y:170,r:150},{x:JX+22,y:JY-34,r:70}]);
 const L=K.leute={},neu=(n,f,x,y,o)=>L[n]=Object.assign({n,f:figur(f),x,y,p:null,i:0,ph:zf()*9,li:false,ruhe:null},o);
 [['v0',378],['v1',410],['v2',443],['v3',476],['v4',508],['v6',540],['v8',574]].forEach((q,i)=>neu(q[0],q[0],q[1],145+(i%2)*2,{gast:1,li:i<2,ruhe:'steht'}));neu('v1b','v1',606,146,{gast:1,ruhe:'steht'});neu('v4b','v4',637,147,{gast:1,ruhe:'steht'});
 neu('witwe','witwe',206,192,{ruhe:'bereit',wer:1});neu('merula','merula',246,190,{ruhe:'bereit',wer:1});neu('gallus','gallus',290,193,{ruhe:'bereit',wer:1});neu('neffe','neffe',152,330,{ruhe:'steht',wer:1});neu('diener','diener',116,326,{ruhe:'bereit',wer:1});
 neu('richter','richter',JX+6,JY-7,{li:true,ruhe:'steht'});neu('quintus','quintus',622,342,{ruhe:'steht'});neu('vitoRand','vito',404,318,{ruhe:'fest',li:true});neu('nero','nero',sx(0),TY+4,{ruhe:'bereit'});
 K.tr={art:'stroh',topf:1,apfel:1,p:null,i:0,pf:[],delle:0,ab:null,x:TX,y:TY};K.wand=[];K.stein=0;K.passiert=0;K.vitoN=0;{const v=K.vor.vito||{aepfel:214,narben:9};K.vitoSchild=leinwand(110,26,g=>schild(g,T('schild.vito').map(t=>t.split('{a}').join(v.aepfel).split('{n}').join(v.narben)),55,1))}K.gold=null;
 K.hund={x:716,y:338,p:9,li:false,geht:0};K.kr=[{x:536,y:300,sitz:1,p:0,li:false,h:0},{x:826,y:83,p:0,li:true,h:0}];K.regie=W.regie(K,SZENEN);K.spruch={};K.neu=()=>{if(K.wohin)K.wohin(true)};
 K.sieh(TX-60,TY-40,2,true)}
const stapel=(K,k)=>{const A=T(k);if(!Array.isArray(A))return A;const m=K.spruch[k]||(K.spruch[k]=[]);if(!m.length)m.push(...A.map((_,i)=>[zf(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]));return A[m.pop()]};
const wort=(K,s)=>String(s||'').split('{t}').join(K.tn||'him').split('{s}').join(K.sn||'him');
const kopf=(a,p,i)=>{const h=a.f.kopf(p||a.p||a.ruhe,i||0,a.li);return[a.x+h.x,a.y+h.y-9]};
const spricht=(K,n,k,o)=>{const a=K.leute[n];if(a)K.sag(n,wort(K,o&&o.t||stapel(K,'spricht.'+(k||n))),()=>kopf(a),0,o)};
// Kopf des Trägers: dort sitzen Topf und Apfel
function haupt(K){const t=K.tr;if(t.art==='stroh')return{x:t.x+(t.wank||0),y:t.y-46};const f=figur(t.art==='vito'?'vito':'harrow'),h=f.kopf(t.p||'fest',t.i,true);return{x:t.x+h.x,y:t.y+h.y}}
const apfelOrt=K=>{const h=haupt(K);return{x:h.x,y:h.y-(K.tr.topf?16.5:K.tr.art==='stroh'?10.5:10.5)}};

// ══════ Malen ══════
function mann(K,g,a){if(!K.drin(a.x,a.y-30,70)&&!(a.x>K.aus.x-40&&a.x<K.aus.x+K.aus.b+40))return;const p=a.p||a.ruhe,n=a.f.n(p);let i=a.i;if(!a.p){const t=(K.t+a.ph)*(a.gast?1.1:1.6);i=K.ernst?0:n>2?[0,1,2,3,2,1][(t|0)%6]%n:(t|0)%n}schatten(g,a.x,a.y+1,a.n==='merula'?14:11,3);a.f.mal(g,p,i,a.x,a.y+(a.dy||0),a.li)}
function traegerMalen(K,g){const t=K.tr,b=BI;
 if(t.nass)for(let i=0;i<14;i++)R(g,t.x-9+hs(i,3)*18,t.y+1+hs(i,4)*3,4,.5,i&1?'#cdb45a':'#b89d48');
 schatten(g,t.x,t.y+1,t.art==='tot'?20:11,3);
 // Kopf
 if(t.art==='stroh'){const w=t.wank||0,i=w>1?3:w>.3?1:w<-.3?2:0;g.drawImage(b.stroh[i],W.halb(t.x-28),W.halb(t.y-64),56,70)}
 else{const f=figur(t.art==='vito'?'vito':'harrow');f.mal(g,t.p||'fest',t.i,t.x+(t.dx||0),t.y,true);
  if(t.art==='vito'&&K.vitoN&&t.p!=='tot'){const h=haupt(K);for(let i=0;i<Math.min(3,K.vitoN);i++){R(g,h.x-5+i*3,h.y+3-i*4,5,1.5,'#efe6cf');R(g,h.x-3.5+i*3,h.y+1.5-i*4,1.5,4.5,'#efe6cf')}}}
 const h=haupt(K);
 // Pfeile im Körper, vor dem Körper, hinter Topf und Apfel nur, wenn sie nicht am Kopf sitzen
 for(const q of t.pf)if(!q.kopf)pfeil(g,t.x+q.x+(h.x-t.x+3)*q.mit,t.y+q.y,q.a+(q.z||0),q.l||18,{st:1,f:q.f||BLAU});
 // Topf
 if(t.topf&&!t.ab){const w=t.kling?Math.sin(K.t*70)*t.kling:0;const c=(t.delle?b.topfD:b.topf);c.mal(g,h.x+w,h.y-6+(t.art==='stroh'?-1:0),t.schief||0)}
 // Schweiß
 if(t.art!=='stroh'&&!K.ernst&&t.p!=='tot')for(let i=0;i<2;i++){const u=(K.t*.8+i*.5)%1;if(K.gespannt||(K.t+i*2)%5<2)R(g,h.x+(i?6:-8),h.y-4+u*13,1,2,'#bfe4ee')}
 // Apfel
 if(t.apfel&&!t.ab){const a=apfelOrt(K);apfel(g,a.x+(t.topf&&t.kling?Math.sin(K.t*50)*t.kling*.6:0),a.y,3)}
 // Pfeil im Topf
 for(const q of t.pf)if(q.kopf)pfeil(g,h.x+q.x,h.y+q.y,q.a+(q.z||0),q.l||18,{st:1,f:q.f||BLAU});
 if(t.sterne)for(let i=0;i<4;i++){const a=K.t*3.4+i*1.57,x=h.x+Math.cos(a)*13,y=h.y-12+Math.sin(a)*4;R(g,x-.5,y-1.5,1,4,'#f6dc86');R(g,x-2,y,4,1,'#f6dc86');R(g,x-.5,y,1,1,'#fff')}
 if(t.toene)for(const q of t.toene){const r=(K.t-q)*46;if(r<2||r>34)continue;for(let i=0;i<26;i++){const a=i/26*6.28;if(Math.abs(Math.sin(a))>.86)continue;R(g,h.x+Math.cos(a)*r,h.y-7+Math.sin(a)*r*.8,1.5,1.5,r>24?'#9a9ea3':'#fff6dc')}}}
function flammen(K,g){for(const f of FACKEL){if(!K.drin(f[0],f[1],50))continue;const an=W.dunkel(K.stunde),x=f[0]+1,y=f[1]-26;R(g,x-2.5,y-3,5,4,O);R(g,x-2,y-2.5,4,3,'#6b4826');if(an){const w=Math.sin(K.t*11+f[0]),q=Math.sin(K.t*17+f[1]);R(g,x-2.5,y-7,5,4.5,'#c8501e');R(g,x-1.5+w*.6,y-10,3.5,4,'#e88a2a');R(g,x-1,y-7,2.5,3.5,'#f8d060');R(g,x-.5+w,y-12+q,1.5,3,'#e88a2a');R(g,x-.5,y-5.5,1,2,'#fff6d0')}else{R(g,x-1.5,y-4,3,1.5,'#2a2018');const u=(K.t*.3+f[0]*.1)%1;if(u<.7)R(g,x-.5+Math.sin(u*9)*2,y-5-u*12,1.5,1.5,'rgba(120,112,98,'+(.5-u*.6).toFixed(2)+')')}}}
function laternen(K,g){const an=W.dunkel(K.stunde);for(const[x,y,h]of[[747,166,1],[JX+24,JY-31,0]]){if(!K.drin(x,y,20))continue;if(h){R(g,x-1,y-7,6,1.5,O);R(g,x-.5,y-6.5,.5,3,'#8b8f96')}R(g,x-3,y-3.5,6,8,O);R(g,x-2.5,y-3,5,1,'#8a8d92');R(g,x-2,y-1.5,4,5,an?(Math.sin(K.t*9)>.2?'#f8d060':'#f0b848'):'#5a6468');R(g,x-1.5,y-.5,1.5,2.5,an?'#fff6d0':'#8ea0a6');R(g,x-2.5,y+3.5,5,1,'#8a8d92')}}
function tuecher(K,g){const wi=K.ernst?.12:1+.6*Math.sin(K.t*.35)+(K.windig||0),F=[['#b23c2a','#8a2a1e'],['#d8b04a','#a88030'],['#3f6f9a','#2c5274'],['#5f8f42','#456c2e']];
 for(const[x0,x1]of[[232,460],[610,838]]){if(!(x1>K.aus.x&&x0<K.aus.x+K.aus.b)||K.aus.y>70)continue;const b=x1-x0;for(let i=0;i<=b;i+=1)R(g,x0+i,35.5+Math.sin(i/b*3.14)*16,1,.5,'#e8dcb4');for(let i=1;i<17;i+=2){const u=i/17,x=x0+u*b,y=36+Math.sin(u*3.14)*16,c=F[(i>>1)%4];for(let k=0;k<6;k++){const s=Math.sin(K.t*4+i+k*.5)*k*.25*wi;R(g,x-3+k*.5+s,y+k,6-k,1,c[0]);R(g,x+1-k*.2+s,y+k,Math.max(.5,2-k*.3),1,c[1])}}}
 // Hemd mit neun Löchern, Hose, Strumpf auf der Leine
 if(K.drin(46,140,60)){[[22,'#e6dcc0','#c2b592',0],[46,'#8ea2b8','#6d7f94',1],[66,'#a8483a','#7e2f26',2]].forEach(q=>{const x=q[0],y=120+x*.1+Math.sin((x-9)/76*3.14)*5;for(let j=0;j<(q[3]===2?10:15);j++){const s=Math.sin(K.t*2.6+x+j*.25)*j*.16*wi,w=q[3]===0?(j<5?17:11):q[3]===1?12:5;R(g,x-w/2+s-.5,y+j,w+1,1,O);if(q[3]===1&&j>4){R(g,x-w/2+s,y+j,5,1,q[1]);R(g,x+1+s,y+j,5,1,q[2])}else{R(g,x-w/2+s,y+j,w,1,q[1]);R(g,x+w/2-3+s,y+j,3,1,q[2])}}if(q[3]===0)for(let k=0;k<9;k++){const j=3+hs(k,7)*10;R(g,x-4+hs(k,8)*8+Math.sin(K.t*2.6+x+j*.25)*j*.16*wi,y+j,1,1,'#4b5a2c')}R(g,x-5,y-1.5,1,3,HZ[0]);R(g,x+4,y-1.5,1,3,HZ[0])});}
 // hängende Äpfel, Blätter
 for(const[x,y,i]of[[437,35,0],[456,37,1],[622,37,2],[633,33,3]])if(K.drin(x,y,10)&&!(K.gefallen===i)){const s=Math.sin(K.t*1.4+i)*1.2*wi;R(g,x+s*.4,y-5,.5,4,'#3a2616');apfel(g,x+s,y,2.5)}}
function dampf(K,g){for(let i=0;i<5;i++){const u=(K.t*.28+i/5)%1;g.globalAlpha=.55*(1-u);const x=690+Math.sin(u*7+i)*4+(K.windig||0)*u*6,y=294-u*26,s=2+u*4;R(g,x-s/2,y,s,s*.7,'#efe6d2');R(g,x-s/2+1,y-1.5,s*.6,1.5,'#fffaf0')}g.globalAlpha=1;for(let i=0;i<3;i++)R(g,684+i*5+Math.sin(K.t*2+i)*1.5,295.5+Math.sin(K.t*5+i*2)*.5,1.5,1.5,i&1?'#c8703a':'#e0a060');const f=Math.sin(K.t*13);R(g,684,316,3,3,'#e88a2a');R(g,690+f,315,3,4,'#f8d060');R(g,696,316.5,3,2.5,'#c8501e')}
function mal(K,g){const a=K.aus;const x=Math.max(0,a.x|0),y=Math.max(0,a.y|0),b=Math.min(BR-x,Math.ceil(a.b)+2),h=Math.min(HO-y,Math.ceil(a.h)+2);if(b>0&&h>0)g.drawImage(PL.platz,x*2,y*2,b*2,h*2,x,y,b,h);
 // Rand außerhalb des Platzes (quer, große Fenster): Wiese weiter
 if(a.x<0||a.y<0||a.x+a.b>BR||a.y+a.h>HO){for(let X=Math.floor(a.x/64)*64;X<a.x+a.b;X+=64)for(let Y=Math.floor(a.y/64)*64;Y<a.y+a.h;Y+=64)if(X<0||Y<0||X+64>BR||Y+64>HO){const x0=X<0?X:X+64>BR?Math.max(X,BR):X,innen=X>=0&&X+64<=BR,y0=innen&&Y+64>HO&&Y<HO?HO:Y;g.drawImage(PL.rand,(((x0%64)+64)%64)*2,(((y0%64)+64)%64)*2,(X+64-x0)*2,(Y+64-y0)*2,x0,y0,X+64-x0,Y+64-y0)}}
 tuecher(K,g);const L=K.leute;for(const n in L)if(L[n].gast)mann(K,g,L[n]);g.drawImage(PL.zaun,359,158,340,34);
 // Stein, an dem gerade geschossen wird; geschaffte tragen ein Kerngehäuse
 const n=K.stein;if(n!=null&&n<10){const X=SX[n];R(g,X-7,276.5,15,10.5,'#d8b04a');R(g,X-7,276.5,15,1.5,'#f6dc86');R(g,X-7,284.5,15,2.5,'#9c7a28');text(g,String(STEINE[n]),X+.5,277.5,'#1f1710');for(let q=204;q<274;q+=6)R(g,X+hs(q,STEINE[n]),q,1,3.5,'#8e1f2a')}for(let i=0;i<K.passiert;i++)butzen(g,SX[i]+.5,274);
 // Wand: Pfeile dieses Tages, vor der Wand
 for(const q of K.wand){pfeil(g,q.x,q.y,q.a+(q.z=(q.t0!=null&&K.t-q.t0<.6)?Math.sin((K.t-q.t0)*70)*.16*(1-(K.t-q.t0)/.6):0),q.l||11,{st:1,f:q.f});if(q.st){R(g,q.x-3.5,q.y-2.5,4,5,O);R(g,q.x-3,q.y-2,3,4,'#c22a24');R(g,q.x-1,q.y-1.5,1,3,'#f3e6b6')}}
 // alles, was steht, nach der Fußlinie
 const S=[];for(const k in L)if(!L[k].gast&&!L[k].weg)S.push([L[k].y,()=>mann(K,g,L[k])]);S.push([JY,()=>{g.drawImage(PL.tisch,JX-42,JY-88,84,92);if(K.ernst)trauer(K,g,0)}]);S.push([K.tr.y,()=>traegerMalen(K,g)]);
 if(!L.vitoRand.weg&&K.drin(372,320,60))S.push([319,()=>g.drawImage(K.vitoSchild,357,321,110,26)]);const N=L.nero;if(!N.weg)S.push([TY-10,()=>{const X=N.x-24,Y=TY-4;schatten(g,X,Y+1,8,2.5);R(g,X-7,Y-18,14,19,O);R(g,X-6.5,Y-17.5,13,18,'#6f4826');R(g,X-6.5,Y-17.5,3,18,'#8a5e34');R(g,X+3.5,Y-17.5,3,18,'#523418');R(g,X-6.5,Y-13,13,1.5,'#55585e');R(g,X-6.5,Y-4,13,1.5,'#55585e');for(let i=0;i<5;i++)pfeil(g,X-4.5+i*2.3,Y-14,1.5+(hs(i,4)-.5)*.2,13+hs(i,3)*4,{st:1,f:BLAU})}]);
 const H=K.hund;S.push([H.y,()=>{const f=figur('hund');let i=H.p;if(H.geht)i=H.schnell?13+((K.t*9|0)&1):(K.t*8|0)&3;else if(H.p===9)i=9+((K.t*.7|0)&1)+((K.t/4|0)%3===1?2:0);else if(H.p===5)i=5+((K.t*3|0)&1);else if(H.p===15)i=15+((K.t*5|0)&1);f.mal(g,'b',i,H.x,H.y,H.li);if(H.maul){const s=H.li?-1:1;if(H.maul==='apfel')apfel(g,H.x+s*17,H.y-11,2.5);else butzen(g,H.x+s*17,H.y-10)}}]);
 for(const k of K.kr)S.push([k.fl||k.y>300?k.y+20:k.y,()=>{const f=figur('kraehe');if(!k.fl&&k.y>200)schatten(g,k.x,k.y,4,1.5,.2);f.mal(g,'b',k.fl?3+((K.t*11|0)%3):k.p,k.x,k.y-(k.h||0),k.li);if(k.maul)butzen(g,k.x+(k.li?-8:8),k.y-(k.h||0)-4)}]);
 for(const p of K.teile)if(p.fy)S.push([p.fy,()=>{if(p.mal)p.mal(g,p);else R(g,p.x,p.y,p.b,p.h,p.f)}]);
 if(K.flug&&K.flug.fy)S.push([K.flug.fy,()=>flugMalen(K,g)]);S.sort((p,q)=>p[0]-q[0]);for(const s of S)s[1]();
 dampf(K,g);flammen(K,g);laternen(K,g);
 // Fliegen an den Kerngehäusen
 for(let i=0;i<4;i++){const X=656+Math.sin(K.t*2.3+i*2)*8,Y=312+Math.cos(K.t*3.1+i)*4;R(g,X,Y,1,.5,'#1c1a1f')}
 // Schmetterling
 {const X=560+Math.sin(K.t*.31)*90,Y=304+Math.sin(K.t*.9)*9+Math.sin(K.t*5)*2,u=(K.t*7|0)&1;R(g,X,Y,.5,2,'#2a1a0e');R(g,X-(u?2:1),Y,u?2:1,2,'#f0e0a0');R(g,X+.5,Y,u?2:1,2,'#e8b43a')}
 if(K.sargAuf!=null){const X=823,Y=348,h=47,u=K.sargAuf;R(g,X-11,Y-h+2,22,20*u,'#15100b');if(u>.6){R(g,X-6,Y-h+6,12,9,O);R(g,X-5,Y-h+8,4,3,'#fff8e4');R(g,X+1,Y-h+8,4,3,'#fff8e4');R(g,X-3,Y-h+9,1.5,1.5,O);R(g,X+3,Y-h+9,1.5,1.5,O)}}
 K.teileMalen(p=>!p.fy);if(K.flug&&!K.flug.fy)flugMalen(K,g);if(K.ernst)trauer(K,g,1);}
function nach(K,g){if(K.zahl){const z=K.zahl,u=K.t-z.t;if(u<1.5){const Y=z.y-sanft(Math.min(1,u*2))*14;const w=W.breite(g,z.s,16)/1;g.save();g.translate(W.halb(z.x),W.halb(Y+8));if(K.cam.z>2)g.scale(.5,.5);const X=-Math.round(w/2);R(g,X-17,-11,w+24,18,O);R(g,X-16,-10,w+22,16,'#5d0b07');R(g,X-16,-10,w+22,1,'#a03028');R(g,X-13,-7,10,10,O);R(g,X-12,-6,8,8,'#f0c23e');R(g,X-11,-5,2.5,5,'#fbe7a4');R(g,X-6.5,-5,1.5,6,'#b98a20');text(g,z.s,X+w/2+1,-9,'#f6dc86',16);g.restore()}else K.zahl=null}}
function flugMalen(K,g){const f=K.flug;if(f.va){BI.pfeil.mal(g,f.x,f.y,f.a);return}pfeil(g,f.x,f.y,f.a,17,{f:f.f||BLAU});for(let i=1;i<4;i++)R(g,f.x-Math.cos(f.a)*(19+i*5),f.y-Math.sin(f.a)*(19+i*5),3,.5,'rgba(255,250,230,'+(.6-i*.15)+')')}
function trauer(K,g,vorn){if(!vorn){if(K.t-K.ernst>.9)schild(g,T('schild.heute'),JX,JY-17,{g:'#cfc6b0',hell:'#e6dfcc',dunkel:'#a49b84'});return}const X=TX-24,Y=TY+8,u=K.t-K.ernst;if(u<1.2)return;R(g,X-2,Y-7,4,8,O);R(g,X-1.5,Y-6.5,3,7,'#efe2b0');R(g,X-1.5,Y-6.5,1,7,'#fff6d8');R(g,X-3,Y+.5,6,1.5,O);R(g,X-2.5,Y+.5,5,1,'#9a7442');const w=Math.sin(K.t*8)*.5;R(g,X-1+w*.4,Y-10,2,3,'#f8d060');R(g,X-.5+w,Y-11.5,1,2,'#fff6d0')}

// ══════ Der Schuss ══════
function*geh(a,x,v,o){const li=x<a.x;a.li=li;a.p='geht';const s=a.x,w=Math.abs(x-s);let t=0;const d=Math.min(o&&o.max||9,w/v);if(d<=0)return;while(t<d){t+=yield;const u=Math.min(1,t/d);a.x=s+(x-s)*u;a.i=(t*(w/d)/6.5|0)%8}a.x=x;a.p=null;a.li=false}
// Meter um den Apfel → Stelle auf der Wand (von vorn gesehen, der Umriss SIZE M ist der Träger)
const wandOrt=(x,y)=>{const X=AW+x*60,Y=119-y*(y>0?60:49);return{x:X,y:Y,drin:X>753&&X<829&&Y>99&&Y<232}};
const KOERPER={Brust:[-6,-33],Bauch:[-6,-26],Arm:[-9,-29],Bein:[-6,-11]};
const gaeste=(K,p,s)=>{for(const n in K.leute){const a=K.leute[n];if(!a.gast)continue;a.p=p;a.i=(zf()*3)|0;a.bis=K.t+s+zf()*.5;a.takt=p==='jubel'?.17+zf()*.08:0}};
function*zeigSchuss(K,e,o){o=o||{};const N=K.leute.nero,t=K.tr,weit=TX-N.x,f0=N.f,kurz=weit<120;K.gespannt=1;K.szenenHalt&&K.szenenHalt();K.blasen=[];K.wichtig=true;K.eile=7;
 const mitte=()=>K.sieh(kurz?(N.x+TX)/2+6:N.x+34,N.y-34,2);mitte();gaeste(K,null,0);
 // ziehen, halten
 let u=0;const zieh=1.0;while(u<zieh){u+=yield;N.p='zieht';N.i=Math.min(9,(sanft(u/zieh)*10)|0);if(t.art!=='stroh'&&u>.5){t.p=t.p&&t.art==='harrow'?t.p:'fest'}}
 const halt=.42+Math.min(.4,K.stein*.05);u=0;while(u<halt){u+=yield;N.p='haelt';N.i=(u*22|0)%3;if(u>halt*.45&&t.art!=='stroh'){t.p='duckt';t.i=(u*12|0)&1}}
 // los
 const z=f0.bild('haelt',0),ax=N.x+z[8]+8,ay=N.y+z[9],A=apfelOrt(K),wo=wandOrt(e.x,e.y),h=haupt(K);let zx,zy;
 if(e.aus==='apfel'){zx=A.x-2;zy=A.y+kl(-e.y*30,-1.5,1.5)}else if(e.aus==='kopf'){zx=h.x-(t.topf?7:8);zy=t.topf?h.y-6:h.y-3}else if(e.aus==='koerper'){const q=t.art==='stroh'?{Brust:[-9,-34],Bauch:[-9,-22],Arm:[-19,-32],Bein:[-1,-9]}[e.teil||'Brust']:KOERPER[e.teil||'Brust'];zx=t.x+q[0];zy=t.y+q[1]}else{zx=wo.x;zy=wo.y}
 const hoch=3+weit*.045,dauer=.3+.42*weit/650,F=K.flug={x:ax,y:ay,a:0,f:o.f};u=0;K.knall&&K.knall('los');
 const vorbei=e.aus==='daneben',hinter=vorbei&&e.x<0;let nah=false;
 while(u<dauer){const dt=yield;u+=dt;const q=Math.min(1,u/dauer),p=x=>[ax+(zx-ax)*x,ay+(zy-ay)*x-hoch*4*x*(1-x)],a=p(q),b=p(Math.min(1.02,q+.02));F.x=a[0];F.y=a[1];F.a=Math.atan2(b[1]-a[1],b[0]-a[0]);F.fy=hinter&&F.x>TX-40?TY-2:0;N.p='los';N.i=Math.min(7,(u/.09)|0);
  if(!kurz||q>.35){K.eile=11;if(!nah)K.sieh(Math.min(F.x+24,TX+6),TY-36,2)}if(q>(kurz?.45:.72)&&!nah){nah=true;K.eile=16;const z=K.W>700||vorbei&&wo.drin?3:4;K.sieh(vorbei&&wo.drin?TX+38:TX+6,vorbei&&wo.drin?(TY-34+wo.y)/2:TY-40,z)}}
 K.flug=null;const los={t:0};K.lauf(function*(){while(los.t<1){los.t+=yield;if(N.p==='los')N.i=Math.min(7,3+(los.t/.13|0))}});
 K.trefferT=K.t;
 // ── fünf Ausgänge ──
 if(e.aus==='apfel'){t.apfel=0;K.wackel=.5;const x=A.x,y=A.y,b=BI;K.teil({x,y,g:0,leb:.16,mal:(g)=>{pfeil(g,x+15,y+.5,.04,27,{f:o.f||BLAU});g.drawImage(b.halb[0],x-6,y-5.5,6,10);g.drawImage(b.halb[1],x+1,y-6.5,6,10)}});K.spritz(x+2,y,22,['#f3e6b6','#c22a24','#efe2b0','#f07a60'],70,TY+4);yield*warte(.13);
  K.teil({x,y,vx:-26,vy:-62,boden:TY+7,hops:2,bleibt:1,leb:14,mal:(g,p)=>g.drawImage(b.halb[0],W.halb(p.x-3),W.halb(p.y-7),6,10)});K.teil({x:x+4,y,vx:34,vy:-74,boden:TY+3,hops:2,bleibt:1,leb:14,mal:(g,p)=>g.drawImage(b.halb[1],W.halb(p.x-3),W.halb(p.y-7),6,10)});
  steck(K,{x:AW+kl(e.x,-.04,.04)*60,y:119-e.y*49,a:.04,t0:K.t,f:o.f||BLAU,st:1,l:14});gaeste(K,'jubel',1.9);K.leute.richter.p='hebt';if(o.gold)K.zahl={s:'+'+o.gold,x:TX-6,y:y-20,t:K.t};
  if(t.art!=='stroh'){t.p='fest';t.i=t.art==='vito'?2:3;yield*warte(.32);t.p='froh';let q=0;while(q<1.1){q+=yield;t.i=t.art==='vito'?(q*5|0)&1:q<.3?0:1+((q*6|0)&1)}}else{let q=0;while(q<.9){q+=yield;t.wank=Math.sin(q*24)*1.6*(1-q)}t.wank=0;yield*warte(.3)}N.p='froh'}
 else if(vorbei){if(wo.drin){steck(K,{x:zx,y:zy,a:kl(F.a,-.1,.35),t0:K.t,f:o.f||BLAU,l:16});K.wackel=.25;K.spritz(zx,zy,6,['#a87a48','#6b4826'],36,238)}else{K.lauf(function*(){yield*warte(.5);K.sag('fern',stapel(K,'ruf.weit'),()=>[K.cx+K.schau().b-14,TY-60],0,{laut:1,s:1.5})})}
  const k=K.kr[1];if(!k.fl)K.lauf(()=>flieg(K,k,AW+zw(-10,60),40,true));gaeste(K,'lacht',1.4);if(t.art!=='stroh'){t.p='fest';t.i=3;yield*warte(.5);t.i=t.art==='vito'?1:2;yield*warte(.65);t.i=0}else yield*warte(1.05);N.p='flucht'}
 else if(e.aus==='kopf'&&t.topf&&!e.tot){t.delle=1;t.kling=1.6;t.toene=[K.t,K.t+.22,K.t+.44,K.t+.7];K.wackel=1;K.spritz(zx,zy,7,['#fff6dc','#f6dc86'],80,TY);
  // Der Pfeil prallt ab und bleibt im Sand stecken
  K.teil({x:zx-4,y:zy-3,vx:-34,vy:-120,a:-.6,va:-13,boden:TY+9,leb:20,bleibt:1,mal:(g,p)=>{if(p.liegt)pfeil(g,p.x,p.y,1.2,17,{st:1,f:o.f||BLAU});else BI.pfeil.mal(g,p.x,p.y,p.a)}});
  t.apfel=0;K.teil({x:A.x,y:A.y,vx:24,vy:-88,a:0,va:7,boden:TY+5,hops:3,bleibt:1,leb:20,mal:(g,p)=>BI.apfel.mal(g,p.x,p.y-2.5,p.a)});gaeste(K,'schreck',1.5);
  let q=0;while(q<1.75){q+=yield;t.kling=Math.max(0,1.6*(1-q/1.5));if(t.art==='harrow'){if(q<.75){t.p='dong';t.i=(q*9|0)%4}else{t.p='benommen';t.i=(q*3|0)%3;t.sterne=1}}else if(t.art==='vito'){t.p='aua';t.i=q<.4?0:1+((q*4|0)&1);t.sterne=q>.6}else t.wank=Math.sin(q*20)*2*(1-q/1.75)}t.kling=0;if(t.art==='vito'){K.vitoN++;t.p='schmollt';t.i=0;t.sterne=0}N.p='flucht'}
 else if(e.tot){K.wackel=.5;t.pf.push({x:(e.aus==='kopf'?-6:KOERPER[e.teil||'Brust'][0]),y:(e.aus==='kopf'?(t.topf?-5:-2):KOERPER[e.teil||'Brust'][1]),a:.05,l:15,kopf:e.aus==='kopf',mit:1,f:o.f});gaeste(K,'schreck',.8);t.p='kippt';t.i=0;t.delle=t.topf&&e.aus==='kopf'?1:0;yield*warte(.3);t.i=1;yield*warte(.42);
  // Umfallen: Topf und Apfel rollen davon, der Apfel bleibt ganz
  const hh=haupt(K);if(t.topf)K.teil({x:hh.x,y:hh.y-6,vx:30,vy:-50,a:0,va:6,boden:TY+8,hops:2,leb:1e9,bleibt:1,mal:(g,p)=>{const a=p.liegt?Math.PI*.58:p.a;(t.delle?BI.topfD:BI.topf).mal(g,p.x,p.y-5,a);if(t.delle)pfeil(g,p.x-Math.cos(a)*4,p.y-5-Math.sin(a)*4,a,13,{st:1,f:o.f||BLAU})}});K.teil({x:hh.x,y:hh.y-16,vx:-38,vy:-60,a:0,va:-8,boden:TY+11,hops:3,leb:1e9,bleibt:1,mal:(g,p)=>BI.apfel.mal(g,p.x,p.y-2.5,p.liegt?0:p.a)});
  t.ab=1;t.apfel=0;t.p='tot';t.i=0;t.pf=t.delle?[]:[{x:16,y:-9,a:2.0,l:15,mit:0,f:o.f}];K.spritz(TX+8,TY,8,['#d8b77c','#bd9759'],40,TY+4);K.wackel=.6;K.stumm=true;K.ernst=K.t;K.szenenHalt&&K.szenenHalt();K.blasen=[];
  yield*warte(.35);still(K);let q=0;while(q<1.3){q+=yield;K.grau=Math.min(.75,q*.7)}}
 else{/* verletzt (oder Kopf ohne Topf bei Vito und Stroh: gibt es nicht) */const q0=e.aus==='kopf'?'Brust':e.teil||'Brust',k=t.art==='stroh'?[zx-t.x+3,zy-t.y]:KOERPER[q0];t.pf.push({x:k[0]+3,y:k[1],a:.06,l:17,mit:t.art==='stroh'?0:q0==='Bein'?0:.55,f:o.f});K.wackel=.6;
  if(t.art==='stroh'){K.spritz(zx,zy,18,['#e2c56a','#f0d98a','#c9a24a','#a47d34'],62,TY+3);gaeste(K,'lacht',1.4);let q=0;while(q<1.35){q+=yield;t.wank=Math.sin(q*22)*2.4*Math.max(0,1-q/1.2)}t.wank=0}
  else{K.spritz(zx,zy,7,['#a5302a','#7c1f1c'],40,TY+3);gaeste(K,'schreck',1.5);t.apfel=0;const a=apfelOrt(K);K.teil({x:a.x,y:a.y,vx:-28,vy:-46,a:0,va:-8,boden:TY+6,hops:3,bleibt:1,leb:20,mal:(g,p)=>BI.apfel.mal(g,p.x,p.y-2.5,p.a)});let q=0;while(q<1.7){q+=yield;if(t.art==='vito'){t.p='aua';t.i=q<.4?0:1+((q*6|0)&1)}else{t.p='wund';t.i=q<.3?0:(q*7|0)%4;t.dx=Math.sin(q*11)*1.5}t.schief=-.5}t.dx=0;if(t.art==='vito'){K.vitoN++;t.p='schmollt';t.i=0;t.schief=0}}N.p='flucht'}
 K.eile=6;K.gespannt=0;K.wichtig=false;if(K.ernst)K.sieh(TX+2,TY-26,2);if(!K.ernst){t.sterne=t.sterne&&!!t.sterne;const q=stapel(K,'ruf.'+(e.aus==='apfel'?'apfel':vorbei?'daneben':e.aus==='kopf'?'topf':'daneben'));if(e.aus!=='koerper')K.sag('richter',q,()=>kopf(K.leute.richter),0,{s:1.6})}
 K.leute.richter.p=K.ernst?'still':null;N.i=0}
const steck=(K,q)=>{K.wand.push(q);if(K.wand.length>14)K.wand.shift()};
function still(K){for(const n in K.leute){const a=K.leute[n];if(a.f.hat('still')){a.p='still';a.i=0;a.bis=null;a.takt=0}}const H=K.hund;H.geht=0;H.p=17;H.maul=null}
// Neuer Apfel: der Preisrichter wirft ihn, er landet auf dem Topf
function*neuerApfel(K){const t=K.tr,r=K.leute.richter;if(t.apfel&&!t.pf.some(p=>p.kopf))return;r.p='wirft';r.i=0;yield*warte(.22);r.i=1;t.schief=0;t.delle=t.delle;const a=apfelOrt(K),x0=r.x-13,y0=r.y-30;let u=0;const o={x:x0,y:y0,a:0};const p={x:x0,y:y0,g:0,leb:.42,mal:g=>BI.apfel.mal(g,o.x,o.y,o.a)};K.teil(p);while(u<.4){u+=yield;const q=Math.min(1,u/.4);o.x=x0+(a.x-x0)*q;o.y=y0+(a.y-y0)*q-26*4*q*(1-q);o.a=q*9}t.apfel=1;r.p=null}

// ══════ Szenen ══════ [Name, Art, x, y, Bedingung, Ablauf]
function*flieg(K,k,x,y,fort){k.fl=1;const x0=k.x,y0=k.y,d=Math.max(.5,Math.hypot(x-x0,y-y0)/130);k.li=x<x0;let u=0;while(u<d){u+=yield;const q=sanft(u/d);k.x=x0+(x-x0)*q;k.y=y0+(y-y0)*q;k.h=Math.sin(q*3.14)*24}k.x=x;k.y=y;k.h=0;k.fl=0;k.p=0;if(fort){yield*warte(zw(4,8));yield*flieg(K,k,826,83)}}
function*trab(K,x,y,v){const H=K.hund,x0=H.x,y0=H.y,d=Math.hypot(x-x0,y-y0)/v;H.li=x<x0;H.geht=1;H.schnell=v>70;let u=0;while(u<d){u+=yield;const q=Math.min(1,u/d);H.x=x0+(x-x0)*q;H.y=y0+(y-y0)*q}H.geht=0;H.p=17}
const mit=(n,f)=>function*(K){const a=K.leute[n];try{yield*f(K,a)}finally{if(!K.ernst){a.p=null;a.i=0}}};
const S=(n,art,x,y,f,wenn)=>({n,art,x,y,f,wenn});
const SZENEN=[
 S('hund-klaut','hund',700,240,function*(K){const H=K.hund;try{H.p=5;yield*warte(.8);yield*trab(K,690,204,50);H.p=5;yield*warte(.7);H.maul='apfel';spricht(K,'richter',0,{t:'REFUND!'});yield*trab(K,610,214,120);yield*trab(K,716,338,95);H.p=17;yield*warte(1.6);H.maul='butzen';yield*warte(1.8)}finally{if(!K.ernst){H.maul=null;H.geht=0;H.p=9}}}),
 S('hund-graebt','hund',610,310,function*(K){const H=K.hund;try{H.p=17;yield*warte(1);yield*trab(K,676,341,34);H.p=5;for(let i=0;i<7;i++){K.spritz(H.x-10,H.y-1,2,['#8d6a3e','#684a29'],34,H.y);yield*warte(.24)}H.p=15;yield*warte(1);yield*trab(K,716,338,40)}finally{if(!K.ernst){H.geht=0;H.p=9}}}),
 S('kraehe-pickt','kraehe',690,250,function*(K){const k=K.kr[0],a=k.x,b=k.y;try{yield*flieg(K,k,660,312);for(let i=0;i<4;i++){k.p=1;yield*warte(.3);k.p=0;yield*warte(.35)}k.maul=1;yield*warte(.6);yield*flieg(K,k,TX+24,TY+16);k.p=2;yield*warte(.6);k.maul=0;k.p=1;yield*warte(1);yield*flieg(K,k,536,300)}finally{k.fl=0;k.maul=0;k.h=0;k.p=0;k.x=a;k.y=b}}),
 S('quintus-misst','quintus',640,320,mit('quintus',function*(K,a){spricht(K,'quintus');a.p='redet';let u=0;while(u<2.6){u+=yield;a.i=(u*2.4|0)&1}a.p='zeigt';u=0;while(u<1.8){u+=yield;a.i=(u*2|0)&1}a.p='steht';a.i=0})),
 S('quintus-reibt','quintus',640,320,mit('quintus',function*(K,a){let u=0;a.p='reibt';while(u<2){u+=yield;a.i=(u*6|0)&1}a.p='dreht';u=0;while(u<1.8){u+=yield;a.i=(u*4|0)&1}a.p='breit';spricht(K,'quintus');u=0;while(u<2.2){u+=yield;a.i=(u*2.5|0)&1}})),
 S('nieser','gast',560,130,function*(K){const L=K.leute,a=L.v6;const N=T('spricht.nieser');try{K.sag('v6',N[0],()=>kopf(a),0,{s:1.3});a.p='schreck';yield*warte(1.4);K.sag('v6',N[1],()=>kopf(a),0,{s:1});a.p='lacht';for(const n in L)if(L[n].gast&&n!=='v6'){L[n].p='schreck';L[n].bis=K.t+1.1}yield*warte(1.3);K.sag('v3',N[2],()=>kopf(L.v3),0,{s:1.6});yield*warte(1)}finally{if(!K.ernst)a.p=null}}),
 S('gerede','gast',600,130,function*(K){const n=eins(['v0','v2','v3','v4','v8','v1b','v4b']);spricht(K,n,'gast');const a=K.leute[n];a.p='lacht';a.bis=K.t+1.2;yield*warte(3)}),
 S('welle','gast',540,130,function*(K){const L=Object.values(K.leute).filter(a=>a.gast);for(let r=0;r<2;r++)for(const a of L){a.p='jubel';a.takt=.2;a.bis=K.t+.7;yield*warte(.13)}}),
 S('apfel-faellt','baum',610,60,function*(K){K.gefallen=2;K.teil({x:622,y:37,vx:-2,vy:0,a:0,va:4,boden:121,hops:2,bleibt:1,leb:6,mal:(g,p)=>BI.apfel.mal(g,p.x,p.y-2,p.a)});yield*warte(.72);const a=K.leute.v8;a.p='schreck';a.bis=K.t+1.2;K.sag('v8','OW.',()=>kopf(a),0,{s:1.2});yield*warte(6);K.gefallen=null}),
 S('richter-isst','tisch',700,170,mit('richter',function*(K,a){a.p='isst';for(let i=0;i<3;i++){a.i=i;yield*warte(.9)}a.p='schreibt';let u=0;while(u<1.8){u+=yield;a.i=(u*5|0)&1}spricht(K,'richter');yield*warte(1.6)})),
 S('witwe-winkt','schuetzen',206,160,mit('witwe',function*(K,a){spricht(K,'witwe');a.p='winkt';let u=0;while(u<3){u+=yield;a.i=(u*3|0)&1}})),
 S('merula-bogen','schuetzen',246,160,mit('merula',function*(K,a){a.p='zielt';for(let i=0;i<3;i++){a.i=i;yield*warte(.4)}K.spritz(a.x+20,a.y-34,7,['#8a5e34','#e8dcc0'],50,a.y);a.p='traurig';spricht(K,'merula');let u=0;while(u<3){u+=yield;a.i=(u*1.6|0)&1}})),
 S('gallus-wind','schuetzen',290,160,mit('gallus',function*(K,a){a.p='finger';spricht(K,'gallus');let u=0;while(u<3.4){u+=yield;a.i=(u*1.5|0)&1;K.windig=Math.sin(u)*1.6;if(zf()<.03)K.teil({x:a.x-10,y:a.y-60,vx:zw(18,34),vy:zw(4,12),g:0,weh:14,leb:3,f:'#5f8f42',b:2,h:1})}K.windig=0})),
 S('neffe-gaehnt','schuetzen',152,300,mit('neffe',function*(K,a){a.p='gaehnt';let u=0;while(u<1.6){u+=yield;a.i=(u*1.5|0)&1}spricht(K,'neffe');a.p='winkt';u=0;while(u<1.8){u+=yield;a.i=(u*3|0)&1}yield*warte(.8);spricht(K,'diener')})),
 S('sarg-auf','sarg',800,320,function*(K){const Z=T('spricht.sarg');try{let u=0;while(u<1){u+=yield*warteDt();K.sargAuf=sanft(u)}K.sag('sarg',Z[0],823,300,{s:1.8});yield*warte(2);u=1;while(u>0){u-=(yield)*3;K.sargAuf=Math.max(0,u)}}finally{K.sargAuf=null}}),
 S('traeger-redet','traeger',TX,220,function*(K){const t=K.tr,h=()=>{const q=haupt(K);return[q.x-4,q.y-24]};if(t.art==='stroh'){K.sag('traeger',stapel(K,'spricht.stroh'),h);yield*warte(2);return}K.sag('traeger',wort(K,stapel(K,'spricht.'+(t.art==='vito'?'vito':'traeger'))),h);if(t.p==null||t.p==='fest'){t.p=t.art==='vito'?'zaehlt':'fest';let u=0;while(u<2.4){u+=yield;t.i=t.art==='vito'?(u*2|0)&1:2+((u*2|0)&1)}t.p=null}},K=>!K.tr.pf.length||K.tr.art==='stroh'),
 S('schuetze-redet','schuetze',500,220,function*(K){spricht(K,'nero','schuetze');yield*warte(2.6)}),
 S('vito-summt','vito',428,310,mit('vitoRand',function*(K,a){a.p='zaehlt';spricht(K,'vitoRand','vito');let u=0;while(u<2.6){u+=yield;a.i=(u*2.2|0)&1}}),K=>!K.leute.vitoRand.weg)
];
function*warteDt(){return yield}

function takt(K,dt){for(const n in K.leute){const a=K.leute[n];if(a.bis&&K.t>a.bis&&!K.ernst){a.p=null;a.bis=null;a.takt=0;a.i=0}if(a.takt)a.i=((K.t+a.ph)/a.takt|0)}
 const t=K.tr;if(!K.gespannt&&!K.ernst&&t.art!=='stroh'&&(t.p==null)){t.i=((K.t*1.3)|0)%4;if(t.art==='harrow'&&t.i===3&&((K.t*1.3/4)|0)%3)t.i=1}else if(!K.gespannt&&!K.ernst&&t.p==='benommen')t.i=(K.t*2.5|0)%3;else if(!K.gespannt&&!K.ernst&&t.p==='wund')t.i=(K.t*3|0)%4;else if(!K.gespannt&&t.p==='schmollt')t.i=(K.t|0)&1;
 for(const k of K.kr)if(!k.fl&&!K.ernst){const q=(K.t*.7+k.x)%7;k.p=q<.5?1:q>6.6?2:k.maul?1:0}
 if(K.regie)K.regie(dt);
 // Blick: hat der Spieler nicht gerade selbst geschoben, schaut die Kamera langsam zwischen Träger und Schütze hin und her
 if(!K.gespannt&&K.wohin&&!(K.vonHand>K.t))K.wohin()}
function sperre(K){const a=apfelOrt(K),t=K.tr;return[{x:t.x-14,y:Math.min(a.y-6,t.y-62),b:30,h:72}].concat(K.flug?[{x:K.flug.x-20,y:K.flug.y-6,b:40,h:12}]:[])}
function tipp(K,x,y){if(K.ernst||K.gespannt)return;const L=K.leute,tq=[];for(const n in L){const a=L[n];if(!a.weg&&Math.abs(x-a.x)<14&&y<a.y+3&&y>a.y-62)tq.push([a.y,n])}const sage=(t,X,Y)=>K.sag('tipp',t,X==null?x:X,Y==null?y-4:Y,{s:2.6});
 const t=K.tr;if(Math.abs(x-t.x)<14&&y<t.y+3&&y>t.y-64){K.szene('traeger-redet');const h=haupt(K);if(!K.blasen.some(b=>b.wer==='traeger'))K.sag('traeger',wort(K,stapel(K,'spricht.'+(t.art==='harrow'?'traeger':t.art))),h.x-4,h.y-24);return}
 if(Math.abs(x-K.hund.x)<20&&Math.abs(y-K.hund.y+8)<14){K.hund.p=15;return sage(T('tipp.hund'))}for(const k of K.kr)if(Math.abs(x-k.x)<9&&Math.abs(y-k.y+5)<9)return sage(T('tipp.kraehe'));
 tq.sort((a,b)=>b[0]-a[0]);if(tq.length){const n=tq[0][1],a=L[n];if(a.gast){a.p='lacht';a.bis=K.t+1}return spricht(K,n,a.gast?'gast':n==='nero'?'schuetze':n==='vitoRand'?'vito':n)}
 const im=(a,b,c,d)=>x>=a&&x<=b&&y>=c&&y<=d;if(im(750,832,83,238))return sage(T('tipp.wand'));if(im(434,636,0,92))return sage(T('tipp.tor'));if(im(359,696,158,190))return sage(T('tipp.zaun'));if(im(652,736,108,200))return spricht(K,'richter');for(const[i,X]of[[0,762],[1,792],[2,823]])if(im(X-13,X+13,298,350)){if(i===2)K.szene('sarg-auf');return sage(T('tipp.sarg')[i])}for(const[i,X]of[[0,500],[1,536],[2,574]])if(im(X-15,X+15,294,350))return sage(T('tipp.kreuz')[i]);
 if(im(644,735,292,328))return sage(T('tipp.sosse'));if(im(94,130,122,188)){K.sag('klo',T('spricht.sarg')[1],112,130);return}if(im(0,64,150,192))return sage(T('tipp.dorf'));if(im(145,176,150,190))return sage(T('tipp.fass'));if(im(8,90,112,150))return sage(T('tipp.waesche'));for(let i=0;i<10;i++)if(im(SX[i]-9,SX[i]+9,272,290))return sage(T('tipp.stein',{m:STEINE[i]}));for(const f of FACKEL)if(im(f[0]-6,f[0]+8,f[1]-40,f[1]))return sage(T('tipp.fackel'));sage(T('tipp.gras'))}
function frei(K){if(PL&&--PL.n<=0){for(const k of['platz','rand','zaun','tisch'])PL[k].width=PL[k].height=1;PL=null}}

// Eine ganze Runde aus AT3BOGEN.runde('orchard', …): jeder Schuss auf seinem Stein, Fremde nehmen Vito
const FARB={witwe:['#8e1f2a','#e6c3a2'],merula:['#a87a3c','#efe6cf'],gallus:['#5d7a3a','#efe6cf'],diener:['#8a7a5a','#efe6cf']};
function zeig(K,runde){return K.lauf(function*(){const t=K.tr;t.art='vito';K.leute.vitoRand.weg=1;t.p=null;K.wohin=()=>{};const st={},blau=K.vor.opt&&K.vor.opt.blau||[];for(const s of runde.schuesse){const id=String(s.wer),f=figur(id),eigen=blau.includes(s.wer)||id.startsWith('m:'),n=s.stein?s.stein-1:st[id]||0;K.leute.nero.f=figur('nero');K.sn=id;K.tn='Vito';K.stein=n;K.leute.nero.x=sx(n);yield*neuerApfel(K);t.pf=[];t.delle=0;t.p=null;t.schief=0;t.sterne=0;const e={aus:s.aus,x:s.x,y:s.y,teil:s.teil||'Brust',tot:0};if(f&&f.id!=='nero'&&f.hat('zielt'))e.fremd=1;yield*zeigSchuss(K,e,{f:eigen?BLAU:FARB[f&&f.id]||ROT});if(s.aus==='apfel')st[id]=n+1;yield*warte(.5);t.p=null}}).ende}
B.buehne('orchard',{bau,zeig,frei,takt,mal,nach,sperre,tipp});

// ══════ Seiten ══════
const el=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e},esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const muenze='<i class="bo-gold" aria-hidden="true"></i>',pz=v=>{const p=v*100;return p>=99.5?'100 %':p<1&&p>0?'<1 %':'~'+Math.round(p)+' %'};
const knopf=(h,c,f)=>{const b=el('button','bo-knopf '+(c||''),h);b.type='button';b.addEventListener('click',f);return b};
function rahmen(wirt,titel,zurueck){wirt.classList.add('bo');wirt.textContent='';const k=el('div','bo-kopf'),z=knopf(esc(T('zurueck')),'klein',zurueck),x=knopf('×','klein eng',zurueck),t=el('b','bo-titel',esc(titel)),s=el('span','bo-neben');x.setAttribute('aria-label',T('zu'));k.append(z,t,s,x);const b=el('div','bo-buehne'),bl=el('div','bo-blatt');wirt.append(k,b,bl);return{k,b,bl,s,t}}
const topfDrauf=(g,x,y)=>{kleinbilder();topfMalen(g,x,y-2.5,0)};
const bildVon=(id,topf,px,d)=>id==='stroh'?W.gesicht('',px,{mal:(g,s)=>{kleinbilder();const q=s/2;g.drawImage(BI.stroh[0],q-28+0,q-16,56,70);topfMalen(g,q,q-1,0);apfel(g,q,q-13,2.5)}}):W.gesicht(id==='vito'?'vito':'harrow',px,{li:true,dy:topf&&id!=='vito'?4:1,drauf:topf&&id!=='vito'?topfDrauf:null});
const sagt=t=>{const z=el('div','bo-pap bo-dunkel bo-sagt');z.append(W.gesicht('quintus',60,{grund:'#2f2822',dy:1}),el('div','','“'+esc(t)+'”'));return z};
// Das Blatt verdeckt unten (hochkant) oder rechts (quer) einen Teil der Bühne; der Rest ist der sichtbare Ausschnitt
function anpassen(K,r,zu){const q=getComputedStyle(r.bl).position==='absolute'&&r.bl.offsetWidth<r.b.offsetWidth*.7;K.randZiel={o:0,u:zu||q?0:r.bl.offsetHeight,r:zu||!q?0:r.bl.offsetWidth};if(K.neu)K.neu()}

function traeger(wirt,d,ruf){ruf=ruf||{};let K=null,tot=false;const st={wahl:d.wahl||'stroh',topf:d.topf==null?1:d.topf};
 const warteAuf=B.laden().then(()=>{if(tot)return;const r=rahmen(wirt,T('wahl.titel'),()=>ruf.nein&&ruf.nein());K=B.auf(r.b,'orchard',{stunde:d.stunde,vito:d.vito});K.sn=d.schuetze.name;
  const wahl=()=>d.traeger.find(q=>q.id===st.wahl)||d.traeger[0],zeigen=()=>{const a=wahl(),art=a.id==='stroh'?'stroh':a.id==='vito'?'vito':'mann',topf=art==='mann'?st.topf:1;K.tr.art=art==='mann'?'harrow':art;K.tr.topf=topf;K.tr.p=null;K.tn=a.name;K.leute.vitoRand.weg=art==='vito';
   const oben=r.bl.scrollTop;r.bl.textContent='';r.bl.append(sagt(st.satz=st.satz||T('wahl.quintus')[d.satz||0]));const li=el('div','bo-liste');li.setAttribute('role','radiogroup');li.setAttribute('aria-label',T('wahl.titel'));
   for(const q of d.traeger){const w=q.id==='stroh'?'stroh':q.id==='vito'?'vito':'mann',tx=T('wahl.'+w),o={t:q.name,s:d.schuetze.name,a:d.vito&&d.vito.aepfel,n:d.vito&&d.vito.narben},mt=w==='mann'&&!st.topf,g=q.gefahr&&q.gefahr[mt?'ohne':'topf']||[0,0],F=s=>Object.entries(Object.assign({v:g[0],d:g[1]},o)).reduce((s,e)=>s.split('{'+e[0]+'}').join(e[1]),s);const z=el('button','bo-pap bo-wahl'+(q.id===st.wahl?' an':''));z.type='button';z.setAttribute('role','radio');z.setAttribute('aria-checked',q.id===st.wahl);z.append(bildVon(q.id,w!=='mann'||st.topf,76));
     z.append(el('div','bo-text','<div class="bo-zeile"><b class="t">'+esc(F(tx[0]))+'</b><b>'+esc(mt&&w==='mann'?'double gold':tx[2])+'</b></div><div>'+esc(F(tx[1]))+'</div><div class="g">'+esc(F(mt?T('wahl.mann0'):tx[3]))+'</div>'));z.addEventListener('click',()=>{st.wahl=q.id;st.frage=0;zeigen()});li.append(z)}r.bl.append(li);
   const p=el('div','bo-pap bo-topf','<div><b class="t">'+esc(T('wahl.topf'))+'</b><br><span class="g">'+esc(art!=='mann'?T('wahl.topfNur'):topf?T('wahl.topfAus'):T('wahl.topfAnPreis'))+'</span></div>');const s=knopf(esc(T(topf?'wahl.an':'wahl.aus')),'schalter'+(topf?' an':''),()=>{if(st.topf&&!st.frage){st.frage=1}else{st.topf=1;st.frage=0}zeigen()});s.disabled=art!=='mann';s.setAttribute('aria-pressed',!!topf);p.append(s);r.bl.append(p);
   const f=el('div','bo-knoepfe');if(st.frage){r.bl.append(el('div','bo-pap bo-warn',esc(T('wahl.frage',{t:a.name}))));f.append(knopf(esc(T('wahl.frageNein')),'',()=>{st.frage=0;zeigen()}),knopf(esc(T('wahl.frageJa')),'rot',()=>{st.topf=0;st.frage=0;zeigen()}))}else f.append(knopf(esc(T('wahl.nein')),'',()=>ruf.nein&&ruf.nein()),knopf(esc(T('wahl.ja.'+art,{t:a.name})),'rot breit',()=>ruf.nimm&&ruf.nimm(st.wahl,topf)));r.bl.append(f);r.bl.scrollTop=oben;anpassen(K,r)};
  K.wohin=h=>{const s=K.schau();K.sieh(TX-(s.b>260?s.b*.3:4)+Math.sin(K.t*.22)*(s.b>260?30:34),s.h<90?TY-42:TY-34,2,h)};zeigen();K.neu=()=>{K.wohin(true)};K.wohin(true)});
 return{warte:warteAuf,zu(){tot=true;if(K)K.frei();wirt.textContent=''},buehne:()=>K,stand:st}}

function leiter(wirt,d,ruf){ruf=ruf||{};let K=null,tot=false,r=null,sperr=false,letzt=null,satz='';const st=Object.assign({n:0,gold:0,fehl:0,ende:null,rek:0},d.stand),art=d.traeger.id==='stroh'?'stroh':d.traeger.id==='vito'?'vito':'harrow',tn=d.traeger.name||NAMEN[art],sn=d.schuetze.name;const wo=(k,o)=>T(k,Object.assign({t:tn,s:sn,r:d.schuetze.rek||0,n:(d.vito&&d.vito.narben||9)+1},o));
 const quin=k=>satz=wort(K,stapel(K,'quintus.'+k));
 function blatt(){const n=st.n,fr=wo;r.s.textContent=T('stein',{n:Math.min(10,n+1)});r.bl.textContent='';let tit,unt;const m=STEINE[Math.max(0,n-1)];
  if(st.ende){const k=st.ende==='genommen'&&!n?'genommen0':st.ende==='verletzt'&&art==='vito'?'vito':st.ende,q=T('ende.'+k);tit=fr('ende.'+k+'.0',{m}).toString();tit=q[0].split('{t}').join(tn).split('{m}').join(m);unt=q[1].split('{t}').join(tn).split('{n}').join((d.vito&&d.vito.narben||9)+1)}
  else if(!letzt){tit=T('frage.erst',{m:STEINE[n]});unt=fr('frage.erstUnter')}else if(letzt.aus==='apfel'){tit=fr('frage.treffer',{m});unt=st.rek?(d.schuetze.rek?fr('frage.rekord'):fr('frage.rekord0')):fr('frage.gut')}else{tit=T('frage.daneben');unt=T('frage.danebenUnter')}
  const a=el('div','bo-pap');a.innerHTML='<div class="bo-zeile"><b class="t bo-gross" role="status">'+esc(tit)+'</b><span class="bo-geld">'+muenze+'<b>'+st.gold+'</b></span></div><div class="g">'+esc(unt)+'</div>';
  if(st.ende!=='tot'){const L=el('div','bo-leiter'),v=kl(n-3,0,3);for(let i=v;i<v+7;i++){const f=i<n,j=i===n&&!st.ende,s=el('div',f?'da':j?'jetzt':'');s.innerHTML='<span>'+(f?'✓':pz(d.chancen[i].apfel))+'</span><i style="height:'+(26+(i-v)*6)+'px">+'+d.gold[i]+'</i><span>'+STEINE[i]+'</span>';L.append(s)}a.append(L)}
  if(st.ende&&st.rek&&st.ende!=='tot')a.append(el('div','bo-rek',esc(T('ende.rekord',{m}))));r.bl.append(a);
  if(!st.ende){const c=d.chancen[n],z=el('div','bo-pap bo-drei');z.innerHTML='<div><b>'+pz(c.apfel)+'</b><span class="g">'+esc(T('frage.trifft'))+'</span></div><div><b>'+pz(c.daneben)+'</b><span class="g">'+esc(T('frage.nichts'))+'</span></div><div class="mann"><b>'+pz(c.kopf+c.koerper)+'</b><span>'+esc(fr('frage.mann'))+'</span></div>';r.bl.append(z)}
  if(satz)r.bl.append(st.ende==='tot'?el('div','bo-pap bo-dunkel',esc(satz)):sagt(satz));const f=el('div','bo-knoepfe');
  if(st.ende)f.append(knopf(esc(T(st.ende==='tot'?'ende.fertigTot':'ende.fertig')),st.ende==='tot'?'breit':'rot breit',()=>ruf.fertig&&ruf.fertig(st)));
  else{f.append(knopf(st.gold?esc(T('frage.nimm'))+'<br>'+muenze+' <b>'+st.gold+'</b>':esc(T('frage.geh')),'',nimm),knopf('<b>'+esc(!letzt?T('frage.schuss'):letzt.aus==='apfel'?T('frage.weiter'):T('frage.nochmal'))+'</b><br><small>'+esc(fr('frage.weiterUnter',{g:d.gold[n]}))+'</small>','rot breit',schiess))}
  r.bl.append(f);if(!st.ende)r.bl.append(el('div','bo-klein',esc(art==='stroh'?T('frage.warnungStroh'):art==='vito'?T('frage.warnungVito'):fr('frage.warnung'))));r.bl.classList.remove('weg');anpassen(K,r)}
 function nimm(){if(sperr||st.ende)return;sperr=true;Promise.resolve(ruf.nimm?ruf.nimm(st.n):null).then(s=>{if(tot)return;Object.assign(st,s||{ende:'genommen'});quin('nimm');if(st.n){K.leute.nero.p='froh';K.leute.nero.takt=.2;K.leute.nero.bis=K.t+2}sperr=false;blatt()})}
 function schiess(){if(sperr||st.ende)return;sperr=true;K.szenenHalt();r.bl.classList.add('weg');anpassen(K,r,true);const n=st.n;
  Promise.resolve(ruf.schuss(n)).then(e=>{if(tot)return;K.lauf(function*(){const N=K.leute.nero,t=K.tr;K.gespannt=1;K.wichtig=true;K.stein=n;K.passiert=n;const ziel=sx(n);
    if(!t.apfel||t.sterne){t.p=null;t.sterne=0;t.schief=0;t.kling=0;K.lauf(neuerApfel)}
    if(Math.abs(N.x-ziel)>2){K.eile=8;K.lauf(function*(){let u=0;while(u<1.5&&Math.abs(N.x-ziel)>1){u+=yield;K.sieh(N.x+20,TY-34,2)}});yield*geh(N,ziel,95,{max:1.3})}
    K.sieh(TX-N.x<120?(N.x+TX)/2+6:N.x+34,N.y-34,2);{/* über die Schulter greifen, auflegen */let u=0;while(u<.55){u+=yield;N.p='holt';N.i=Math.min(5,(u/.095)|0)}}if(art==='harrow'&&n>=3)t.nass=1;const t0=K.t;yield*zeigSchuss(K,e,{gold:e.aus==='apfel'?d.gold[n]:0});K.dauer=K.t-t0;
    letzt=e;Object.assign(st,e.stand);K.passiert=st.n;K.stein=st.ende?null:st.n;quin(st.ende==='tot'?'tot':e.aus==='apfel'?'apfel':e.aus==='daneben'?'daneben':art==='stroh'?'stroh':art==='vito'?'vito':e.aus==='kopf'?'topf':'verletzt');
    yield*warte(st.ende==='tot'?.9:.12);sperr=false;blatt();K.fertigT=K.t}())}).catch(e=>{sperr=false;console.error(e);if(!tot)blatt()})}
 const w=B.laden().then(()=>{if(tot)return;r=rahmen(wirt,T('titel'),()=>ruf.fertig&&ruf.fertig(st));K=B.auf(r.b,'orchard',{stunde:d.stunde,vito:d.vito});const t=K.tr;t.art=art;t.topf=d.topf?1:0;K.tn=tn;K.sn=sn;K.stein=st.n;K.vitoN=0;K.passiert=st.n;K.leute.nero.x=sx(st.n);K.leute.vitoRand.weg=art==='vito';
  K.wohin=h=>{const s=K.schau(),N=K.leute.nero.x,b=TX-N+70,y=s.h<100?TY-38:TY-34;if(K.ernst)return K.sieh(TX+2,TY-26,2,h);if(b<s.b)return K.sieh((N+TX)/2+8+Math.sin(K.t*.3)*5,y,2,h);const u=(K.t%15);/* weit weg: meist beim Träger, zwischendurch ein Blick zum Schützen */K.eile=2.4;K.sieh(u>9.5&&u<13.5&&!st.ende?N+30:TX-s.b*.18+Math.sin(K.t*.3)*6,y,2,h)};
  quin('vorher');blatt();K.wohin(true);if(!st.n&&!d.stand)K.lauf(function*(){yield*warte(.7);K.sag('richter',T('ruf.auf'),()=>kopf(K.leute.richter),0,{s:2.4})})});
 return{warte:w,zu(){tot=true;if(K)K.frei();wirt.textContent=''},buehne:()=>K,schiess,nimm,stand:()=>st,offen:()=>!sperr}}
B.traeger=traeger;B.leiter=leiter;B.STEINE=STEINE;
})(typeof self!=='undefined'?self:this);
