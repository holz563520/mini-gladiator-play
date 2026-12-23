// WAS DIE DATEI TUT: Das neue Haus Warehouse (GEBAEUDE_FAHRPLAN.md, Schritt GB10): ein Lagerhaus, das vor Diebesgut platzt. Bauchige Bretterwände, von Seilen zusammengehalten, oben ein Ladegiebel mit Lastkran,
// aus dem Dach ragt ein Marmorbein. raum = was man durch die halb offene Tür und die Ladeluke sieht. vorn = Wände, Seile, Dach, Giebel, Schilder. Alles aus einer Zeichnung, Innen und Außen zeigen dieselben Waren.
// · Groß (auch in der Übersicht): nur die Kiste am Kran. Sie wird zur Luke gehievt, hängt, rutscht durch und fällt immer an dieselbe Stelle (Kreidekreuz, platter Helm). Danach zittern Wände und Luke.
// · Füllstufe nur aus dem echten Lager (lagerDaten, alle 8 s, nur wenn das Haus nah im Bild ist): 0 leer (Spinnweben, nur ein Glas HOPE), 1 voll, 2 platzend (ab 300 Stück oder 10 Sorten).
//   Sie zeigt sich in Tür und Luke (echte Sorten als Bildchen), an den atmenden Wänden und am Bestandsbrett (echte Stückzahl, ohne Daten keine Zahl). Die Tür springt bei voll und platzend auf und wird von innen zugezogen.
// · Klein: knurrende Kiste, Socke am Marmorzeh, Eigentumszettel (der letzte Name wird gestrichen), THIS WAY UP dreht sich richtig herum und fällt zurück, ein Lieferschein kommt aus dem Mauseloch, Kranrad.
// · Nachts glimmt Gold durch die Ritzen (nur mit Ware), Laterne und Kerze in der Luke. Keine gemalten Menschen oder Tiere. Texte sprache/geb-lagerhaus-en.json. Nichts im Spielstand, kein Spielzufall. Notausschalter ?gb10=0.
(function(root){
'use strict';
var G=root.L4GEB,L4=root.L4,Z=G&&G.werk;if(!G||!Z)return;
var R=Z.R,al=Z.al,oval=Z.oval,linie=Z.linie,klein=Z.klein,kleinB=Z.kleinB,brett=Z.brett,shade0=Z.shade,hs=Z.hs,O='#1f1710',PI=Math.PI;
// Farbtöne gepuffert (in 1/64-Stufen): spart beim Vorzeichnen die meiste Zeit
var SH={};function shade(c,f){var q=Math.round(f*64),k=c+q;return SH[k]||(SH[k]=shade0(c,q/64))}
function sackW(g,x,b,w,h,c){oval(g,x,b-h/2,w/2+1,h/2+1,O);oval(g,x,b-h/2,w/2,h/2,shade(c,.82));oval(g,x-w*.08,b-h/2-h*.06,w*.38,h*.38,c);oval(g,x-w*.18,b-h*.68,w*.14,h*.12,shade(c,1.18));R(g,x-2,b-h-1,5,3,O);R(g,x-1,b-h,3,1,shade(c,.7));R(g,x-w*.3,b-h*.35,1,1,shade(c,.7));R(g,x+w*.15,b-h*.25,1,1,shade(c,.7))}
var M={x:966,y:870,w:346,h:232,fy:1097,fuss:{x:980,y:989,w:323,h:108}};
var WL=988,WR=1295,WT=1001,FY=1097,R1=1022,R2=1072,DX0=1089,DX1=1157,DT=1019,DM=1123;            // Wand, Seile, Tür (wie beim alten Haus: Mitte 1123, Breite 1,3 Felder, Höhe 1,5)
var GL=1186,GR=1278,GC=1232,GS=962,GP=892,HX0=1216,HX1=1248,HY0=930,HY1=968;                      // Ladegiebel und Luke
var EAVE=1006,RID=918,RL0=972,RL1=1309,RR0=1006,RR1=1275;                                          // Hauptdach
var DACH='#a24a2e',SEIL=['#cdb27a','#9a7a48','#efdca0'],MARMOR=['#ece8de','#c4bdb0','#9aa0a8','#fbf8f0'];
var BG_OBEN=null,BASIS=null;
function gross(g,s,cx,y,f,c){g.save();g.translate(Math.round(cx-kleinB(s)*f/2),y);g.scale(f,f);klein(g,s,0,0,c,'left');g.restore()}
function tafel(g,cx,y,Zl,F,c,s){var w=0;Zl.forEach(function(z){w=Math.max(w,kleinB(z))});w+=8;brett(g,Math.round(cx-w/2),y,w,Zl.length*7+3,c,s);Zl.forEach(function(z,i){klein(g,z,cx,y+2+i*7,F[i])});return w}
function zettelP(g,x,y,w,Zl,F){var h=Zl.length*6+3;R(g,x-1,y-1,w+2,h+2,'#3a2a18');R(g,x,y,w,h,'#e9dcb6');R(g,x,y,w,1,'#f8efd2');R(g,x+w-3,y+h-3,3,3,'#b9a878');R(g,x+w/2-1,y-1,2,2,'#8a2a1e');Zl.forEach(function(z,i){klein(g,z,x+w/2,y+2+i*6,F[i])})}

// ══════ Wände: bauchig zwischen den Seilen, die Bretter laufen auseinander ══════
var BRD=(function(){var L=[],x=WL,i=0;while(x<WR){var w=8+Math.round(hs(i*3.3+1)*5);if(x+w>WR-4)w=WR-x;var k=hs(i*7.1+2),c=k<.08?'#566878':k<.15?'#8a3a2a':k<.2?'#9a8a5a':shade(['#8a6440','#7a5636','#96704a','#6e4e32'][i%4],.9+.2*hs(i*5));L.push([x,x+w,c]);x+=w;i++}return L})();
function pinch(y){var p=1,d1=Math.abs(y-R1),d2=Math.abs(y-R2);if(d1<14)p=Math.min(p,Math.max(.22,d1/14));if(d2<14)p=Math.min(p,Math.max(.22,d2/14));return p}
function bul(y){return y<WT?0:7.2*Math.sin(PI*Math.min(1,(y-WT)/(FY-WT+5)))*pinch(y)}
function xl(y){return WL-bul(y)}function xr(y){return WR+bul(y)}
function mapX(x,y){var a=xl(y),b=xr(y);return a+(x-WL)/(WR-WL)*(b-a)}
function spalt(i,y){return bul(y)>2.5&&hs(i*2.7+.3)>.45?2:1}
function wandReihen(a,b){return function*(g){g.save();g.beginPath();g.rect(M.x,M.y,M.w,M.h);g.rect(DX0,DT,DX1-DX0,FY-DT+2);g.clip('evenodd');
 for(var y=a;y<b;y++){var bb=bul(y),hell=.8+.045*bb-(y>FY-7?.13:0)-(y<WT+5?.2:0),x0=Math.round(xl(y)),x1=Math.round(xr(y));R(g,x0-1,y,x1-x0+2,1,O);
  for(var i=0;i<BRD.length;i++){var p=BRD[i],u0=Math.round(mapX(p[0],y)),u1=Math.round(mapX(p[1],y)),sp=spalt(i,y),c=shade(p[2],hell+(hs(i*9+((y*.13)|0))-.5)*.09);
   R(g,u0+sp,y,u1-u0-sp,1,c);R(g,u0+sp,y,1,1,shade(c,1.25));if(hs(y*1.7+i*13)>.94)R(g,u0+sp+1+hs(y+i)*(u1-u0-3),y,1,2,shade(c,.7))}yield}
 g.restore()}}
function wandRest(g){      // Balken unter der Traufe, Schmutz unten, Nagelköpfe, ein Brett aus einem Tempelschild
 R(g,WL-3,WT-1,WR-WL+6,4,O);R(g,WL-2,WT,WR-WL+4,2,'#4a3422');
 al(g,.3,function(){for(var y=FY-6;y<FY;y++)R(g,xl(y),y,xr(y)-xl(y),1,'#3a2a18')});
 for(var i=0;i<BRD.length;i++){var x=mapX((BRD[i][0]+BRD[i][1])/2,R1+7);R(g,x,R1+7,1,1,'#1d1a17');x=mapX((BRD[i][0]+BRD[i][1])/2,R2-7);R(g,x,R2-7,1,1,'#1d1a17')}}

// ══════ Seile ══════
function seilStueck(g,xa,xb,y,s,dunn){for(var x=Math.round(xa);x<=xb;x++){var dy=Math.round(Math.sin(x*.05+s)*.6),d=dunn&&dunn(x);if(d){R(g,x,y+dy,1,1,O);R(g,x,y+dy,1,1,SEIL[1]);continue}R(g,x,y-2+dy,1,5,O);R(g,x,y-1+dy,1,3,((x+s*3)%4<2)?SEIL[0]:SEIL[1]);if((x+s)%4===0)R(g,x,y-1+dy,1,1,SEIL[2])}}
function knoten(g,x,y){oval(g,x,y,4,4,O);oval(g,x,y,3,3,'#b89a62');R(g,x-1,y-1,2,1,SEIL[2]);R(g,x+1,y+3,2,7,O);R(g,x+1,y+3,1,6,'#b89a62');R(g,x-3,y+3,2,5,O);R(g,x-3,y+3,1,4,SEIL[1])}
function knebel(g,x,y){R(g,x-2,y-9,5,19,O);R(g,x-1,y-8,3,17,'#8c6740');R(g,x-1,y-8,1,17,'#b08a58');for(var i=-4;i<=4;i++)R(g,x+i,y-2+(Math.abs(i)&1),1,4,SEIL[1])}
// Was aus allen Ritzen quillt: Speer durch die rechte Wand, Sack durch die linke Kante, Stuhlbein und Tuch unter der Traufe, Münzen vor der Tür
function quillt(g){var i;
 R(g,1262,1046,44,4,O);R(g,1262,1047,42,2,'#8a6440');R(g,1262,1047,42,1,'#b08a58');for(i=0;i<8;i++){R(g,1303+i,1048-Math.round(i*.5)-1,1,Math.max(1,6-i)+1,O);R(g,1303+i,1048-Math.round(i*.5),1,Math.max(1,5-i),i<2?'#5d6a70':'#c9d0d4')}
 oval(g,983,1047,6,8,O);oval(g,983,1047,5,7,'#b89a62');R(g,980,1043,3,1,'#d8c08a');R(g,981,1050,4,1,'#8a6a3a');
 R(g,1168,1003,4,12,O);R(g,1169,1004,2,10,'#a07a50');R(g,1166,1014,8,3,O);for(var y=1003;y<1016;y++){var w=6+Math.round(Math.sin(y*.7)*1.5);R(g,1176,y,w+2,1,O);R(g,1177,y,w,1,((y/2|0)&1)?'#7a3a8a':'#9a5aaa')}R(g,1178,1016,1,2,'#9a5aaa');R(g,1181,1016,1,3,'#9a5aaa');
 [[1104,FY-2],[1112,FY-1],[1141,FY-2],[1147,FY-1],[1134,FY-1]].forEach(function(p){R(g,p[0]-1,p[1]-1,4,3,O);R(g,p[0],p[1]-1,2,2,'#e0b040');R(g,p[0],p[1]-1,1,1,'#fbe39a')})}
function seile(g){[R1,R2].forEach(function(y,k){var a=xl(y)-3,b=xr(y)+3;seilStueck(g,a,DX0-5,y,k);seilStueck(g,DX1+5,b,y,k+2,k?function(x){return x>1185&&x<1196&&(x&1)}:null);
  [a,b].forEach(function(x,j){R(g,x-(j?0:1),y-3,2,7,O);R(g,x-(j?0:1)+(j?0:1),y-2,1,5,SEIL[1])});knoten(g,DX0-6,y);knoten(g,DX1+6,y)});
 knebel(g,1004,R1);knebel(g,1282,R2);
 // Abspannseile von der Traufe zu Pflöcken
 [[975,1007,969,1094],[1306,1007,1309,1094]].forEach(function(p){linie(g,p[0],p[1],p[2],p[3],O,3);linie(g,p[0]+(p[2]>p[0]?0:1),p[1],p[2]+1,p[3],SEIL[1],1);R(g,p[2]-2,p[3]-2,5,8,O);R(g,p[2]-1,p[3]-1,3,6,'#8c6740');R(g,p[2]-1,p[3]-1,1,6,'#b08a58')})}

// ══════ Hauptdach: Flickwerk aus geklauten Ziegeln ══════
function xL(y){return RL0+(EAVE-y)/(EAVE-RID)*(RR0-RL0)}function xR(y){return RL1-(EAVE-y)/(EAVE-RID)*(RL1-RR1)}
var FLECK=[[1030,926,34,20,'#3f6a9a'],[1095,918,44,14,'#b8a060'],[988,972,26,24,'#5a8a4a'],[1258,958,46,36,'#6a6a78'],[1166,926,18,28,'#5a8a4a']];
function dachFarbe(x,y,k){for(var i=0;i<FLECK.length;i++){var f=FLECK[i];if(x>=f[0]&&x<f[0]+f[2]&&y>=f[1]&&y<f[1]+f[3]&&hs(x*.3+y)>.12)return shade(f[4],.82+.3*k)}var q=(y-RID)/(EAVE-RID);return shade(DACH,(.8+.3*k)*(1.12-.22*q))}
function dachReihen(a,b){return function*(g){for(var r=a;r<b;r++){var y=RID+r*7;if(y>EAVE)break;var x0=Math.round(xL(y+3)),x1=Math.round(xR(y+3)),letzte=y+7>EAVE;
  for(var x=x0-(r&1)*4-Math.round(hs(r*5)*3);x<x1+Math.round(hs(r*7)*4);x+=9){var s=r*41+x,k=hs(s),c=dachFarbe(x,y,k),l=7+(hs(s*2.1)*2|0)+(letzte?(hs(s*3.9)*4|0):0);
   if(k<.035){R(g,x,y,9,7,'#140e0a');R(g,x+1,y+5,7,1,'#4a3524');continue}if(letzte&&hs(s*5.3)<.12)continue;
   R(g,x-1,y,11,l+1,shade(c,.42));R(g,x,y,8,l,c);R(g,x,y,8,1,shade(c,1.3));R(g,x,y+l-1,8,1,shade(c,.68));if(hs(s*3.3)>.75)R(g,x+2+k*4,y+2,1,l-3,shade(c,.78))}yield}}}
function dachRest(g,H){
 // First mit Kappen, ausgefranst
 for(var x=RR0-6;x<RR1+6;x+=7){var w=6+(hs(x)*3|0),y=RID-4+(hs(x*1.3)>.8?1:0);oval(g,x+3,y+2,w/2+1,3,O);oval(g,x+3,y+2,w/2,2,shade('#7a3422',.9+.2*hs(x*2)))}
 // Segelflicken (gestreift, vernäht) und eine Tür als Flicken
 for(var y=966;y<996;y++)for(x=1150;x<1180;x++){var e=hs(x*1.1+y*.7);if(x===1150||x===1179||y===966||y===995){R(g,x,y,1,1,O);continue}R(g,x,y,1,1,(((x-1150)/6|0)&1)?shade('#e9dcb6',.9+.1*e):shade('#b8322a',.9+.12*e))}
 for(x=1152;x<1178;x+=3){R(g,x,967,1,1,'#3a2a18');R(g,x,994,1,1,'#3a2a18')}
 brett(g,1004,982,22,14,'#6e8a9a',61);R(g,1021,987,3,3,'#3a3a3a');
 // Schatten unter der Traufe
 al(g,.35,function(){R(g,WL-4,EAVE+1,WR-WL+8,3,'#140e0a')})}
// Marmorbein, das durch das Dach gestoßen ist (die Statue steht drinnen, das Bein passte nicht mehr)
function glied(g,x0,y0,x1,y1,w0,w1,pass){var L=Math.hypot(x1-x0,y1-y0);for(var s=0;s<=L;s+=.8){var f=s/L,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f,r=(w0+(w1-w0)*f)/2;
  if(pass===0)oval(g,x,y,r+1,r+1,O);else if(pass===1)oval(g,x,y,r,r,MARMOR[2]);else if(pass===2)oval(g,x-r*.15,y-r*.1,r*.85,r*.85,MARMOR[1]);else{oval(g,x-r*.35,y-r*.25,r*.5,r*.55,MARMOR[0]);R(g,x-r*.6,y-r*.3,1,1,MARMOR[3])}}}
var BEIN=[[1016,970,1012,936,20,17],[1012,936,1016,924,17,16],[1016,924,1020,904,16,11],[1016,897,1042,897,11,8]];
function beinA(g){
 oval(g,1021,966,13,5,O);oval(g,1021,966,12,4,'#140e0a');for(var i=0;i<9;i++){var a=PI*(.9+1.2*hs(i*3)),r=11+hs(i)*5;R(g,1021+Math.cos(a)*r,964+Math.sin(a)*r*.4,3+hs(i*5)*3,2,shade(DACH,.7+.3*hs(i*7)))}
 }
function beinPass(p){return function(g){g.save();g.beginPath();g.rect(M.x,M.y,M.w,968-M.y);g.clip();BEIN.forEach(function(b){glied(g,b[0],b[1],b[2],b[3],b[4],b[5],p)});g.restore()}}
function beinB(g,H){var i;
 // Knie, Adern, abgeplatzte Stelle
 oval(g,1010,931,3,3,MARMOR[3]);linie(g,1013,962,1009,944,MARMOR[2],1);linie(g,1011,948,1016,953,'#8a929a',1);linie(g,1019,918,1021,908,MARMOR[2],1);oval(g,1020,946,2,2,'#7a7a80');R(g,1019,945,3,1,'#5a5a60');
 // Sandale: Sohle unter dem Fuß, Riemen um Knöchel und Rist
 R(g,1010,902,37,3,O);R(g,1011,903,35,1,'#6a4428');R(g,1011,902,35,1,'#8a5a32');
 [[1014,910,1026,904],[1015,906,1027,900],[1024,903,1024,893],[1031,903,1031,893]].forEach(function(q){linie(g,q[0],q[1],q[2],q[3],O,2);linie(g,q[0]+(q[0]===q[2]?0:0),q[1],q[2],q[3],'#8a5a32',1)});
 for(i=0;i<5;i++){var tx=1041+i*1.5,ty=894+i*.8;oval(g,tx,ty,2,2,O);oval(g,tx,ty,1,1,i?MARMOR[0]:MARMOR[3])}
 // vorderer Rand des Lochs: zerbrochene Ziegel liegen über dem Oberschenkel
 for(i=0;i<5;i++){var x=1003+i*6+(hs(i*3)*2|0),y=965+Math.round(Math.sin(i*.9)*2);R(g,x-1,y-1,8,6,O);R(g,x,y,6,4,shade(DACH,.75+.3*hs(i*5)));R(g,x,y,6,1,shade(DACH,1.15))}
 // Museumsanhänger an der Wade
 linie(g,1020,915,1042,915,'#cdb27a',1);zettelP(g,1042,910,46,[H.t('bein1'),H.t('bein2')],['#3a2818','#a02a1c'])}

// ══════ Ladegiebel mit Lastkran ══════
function halbe(y){return y<GS?(y-GP)/(GS-GP)*(GR-GL)/2:(GR-GL)/2}
function gaube(a,b){return function*(g){g.save();g.beginPath();g.rect(M.x,M.y,M.w,M.h);g.rect(HX0,HY0,HX1-HX0,HY1-HY0);g.clip('evenodd');
 for(var y=a;y<b;y++){var hw=halbe(y);if(hw<1)continue;var x0=Math.round(GC-hw),x1=Math.round(GC+hw);R(g,x0-1,y,x1-x0+2,1,O);
  for(var bx=GL,i=0;bx<GR;bx+=9,i++){var u0=Math.max(bx,x0),u1=Math.min(bx+9,x1);if(u1-u0<1)continue;var c=shade(['#7c6a50','#6e5e48','#857256','#5f6a5a'][i%4],.9+.14*hs(i*5+((y*.11)|0))-(y>WT?.06:0));R(g,u0+1,y,u1-u0-1,1,c);if(u0===bx)R(g,u0+1,y,1,1,shade(c,1.25));if(hs(y*2.3+i*11)>.95)R(g,u0+2+hs(y)*5,y,1,2,shade(c,.7))}yield}
 g.restore()}}
function giebelRand(g){var h=(GR-GL)/2,m=(GS-GP)/h;
 [-1,1].forEach(function(sg){for(var d=0;d<=h+9;d++){var x=GC+sg*d,y=GP+d*m+(d>h+5?Math.round(hs(d*3+sg)*2):0);
   // Dachstreifen der Gaube dahinter (von oben gesehen), ausgefranst
   var t=Math.round(hs(d*1.7+sg)*2);R(g,x,y-10-t,1,8+t,O);R(g,x,y-9-t,1,6+t,shade(((d+(sg>0?3:0))/4|0)&1?'#8a3c26':'#9e4a30',.85+.25*hs(d*.9+sg)));if(d%4===0)R(g,x,y-9-t,1,6,shade('#8a3c26',.6));
   R(g,x,y-3,1,7,O);R(g,x,y-2,1,4,shade('#5a3e26',.9+.2*hs(d)));R(g,x,y-2,1,1,'#8a6440')}
  var ex=GC+sg*(h+10);R(g,ex-1,GP+(h+9)*m-3,3,8,O)});
 // Haube, Balkenkopf, Rolle
 for(var y=880;y<892;y++){var w=Math.round((y-880)*.9)+2;R(g,GC-w-1,y,2*w+3,1,O);R(g,GC-w,y,2*w+1,1,shade('#8a3c26',.85+.04*(y-880)))}
 R(g,GC-6,891,13,9,O);R(g,GC-5,892,11,7,'#7a5634');R(g,GC-5,892,11,1,'#a07a50');R(g,GC-4,894,9,4,'#5a3e26');for(var i=0;i<3;i++)R(g,GC-3+i*3,895,1,1,'#2a1c12');
 R(g,GC-1,899,3,4,O);oval(g,GC,904,5,5,O);oval(g,GC,904,4,4,'#6a6a6a');oval(g,GC,904,2,2,'#3a3a3a');R(g,GC-3,902,2,1,'#b0b0b0');
 // Seil von der Rolle zur Winde
 linie(g,GC+4,902,1284,961,O,3);linie(g,GC+4,902,1284,961,SEIL[1],1);
 // Windenpfosten auf dem Dach (das Rad dreht sich als eigenes Teil)
 R(g,1288,968,5,30,O);R(g,1289,969,3,28,'#7a5634');R(g,1289,969,1,28,'#a07a50');R(g,1282,994,17,4,O);R(g,1283,995,15,2,'#5a3e26');rad(g,0)}
function rad(g,k){var cx=1290,cy=968,a0=k*PI/9;oval(g,cx,cy,10,10,O);oval(g,cx,cy,9,9,'#7a5634');oval(g,cx,cy,7,7,'#2a1c12');for(var i=0;i<6;i++){var a=a0+i*PI/3;linie(g,cx,cy,cx+Math.cos(a)*7,cy+Math.sin(a)*7,'#a07a50',1)}oval(g,cx,cy,2,2,'#3a3a3a');
 for(i=0;i<8;i++){var b=a0+i*PI/4;R(g,cx+Math.cos(b)*9-1,cy+Math.sin(b)*9-1,2,2,'#5a3e26')}R(g,cx+Math.cos(a0)*9-1,cy+Math.sin(a0)*9-1,3,3,'#c8c8c8')}
function lukeRahmen(g){R(g,HX0-4,HY0-5,HX1-HX0+8,5,O);R(g,HX0-3,HY0-4,HX1-HX0+6,3,'#5a3e26');R(g,HX0-3,HY0-4,HX1-HX0+6,1,'#8a6440');R(g,HX0-5,HY1,HX1-HX0+10,4,O);R(g,HX0-4,HY1+1,HX1-HX0+8,2,'#6e4c2e');R(g,HX0-4,HY1+1,HX1-HX0+8,1,'#9a7046');
 R(g,HX0-2,HY0,2,HY1-HY0,O);R(g,HX1,HY0,2,HY1-HY0,O)}

// ══════ Waren als Bildchen (echte Sorten aus dem Lager) ══════
function kat(id){if(/wheat|barley|oats|flour|salt|malt|sand|dust|lime|chalk|natron|ash|sawdust|hay|pepper|saffron|herbs|lavender|grapes|olives|fruit|vegetables|mushrooms/.test(id))return 'sack';
 if(/wine|beer|mead|posca|olive-oil|garum|water|milk|must|tallow|barrels|honey|lard|glue/.test(id))return 'fass';
 if(/amphor|pottery|lamps|perfume|glass|salves|incense|soap|candles|tears|smoke/.test(id))return 'amph';
 if(/bars|ore|copper|bronze|gold|silver|iron|nails|tools|jewel|mirror/.test(id))return 'barren';
 if(/cloth|linen|silk|wool|yarn|toga|cloak|tunic|robe|mantle|furs|hides|hide|leather|awnings|banners|cushion|rags|bandages|flax|hemp|rope|nets/.test(id))return 'ballen';
 if(/gladius|spear|trident|shield|helmet|greave|bows|whip/.test(id))return 'waffe';
 if(/statue|bust|column|portrait|furniture|coffin|chariot|grave|dummies/.test(id))return 'tuch';
 if(/logs|planks|beams|firewood|reed|bark|wood/.test(id))return 'holz';return 'kiste'}
function iKiste(g,x,b,w,h,c){c=c||'#8c6740';R(g,x-w/2-1,b-h-1,w+2,h+2,O);R(g,x-w/2,b-h,w,h,c);R(g,x-w/2,b-h,w,1,shade(c,1.3));for(var i=3;i<h;i+=4)R(g,x-w/2,b-h+i,w,1,shade(c,.75));linie(g,x-w/2,b-h,x+w/2-1,b-1,shade(c,.7),1)}
function iFass(g,x,b,c){c=c||'#7a4a2a';for(var y=0;y<13;y++){var w=4+Math.round(Math.sin(PI*y/12)*1.6);R(g,x-w-1,b-13+y,2*w+3,1,O);R(g,x-w,b-13+y,2*w+1,1,shade(c,y<6?1.1:.88))}R(g,x-5,b-10,11,1,'#3a3a3a');R(g,x-5,b-4,11,1,'#3a3a3a');R(g,x-3,b-12,1,10,shade(c,1.35))}
function iAmph(g,x,b,c){c=c||'#b96d3d';oval(g,x,b-6,5,6,O);oval(g,x,b-6,4,5,c);R(g,x-2,b-14,5,4,O);R(g,x-1,b-13,3,3,c);R(g,x-3,b-15,7,2,O);R(g,x-2,b-10,1,6,shade(c,1.3));R(g,x+3,b-12,2,4,O)}
function iBarren(g,x,b,c){c=c||'#d9ab3c';[[-5,0],[1,0],[-2,-3]].forEach(function(p){R(g,x+p[0]-1,b-4+p[1],8,4,O);R(g,x+p[0],b-3+p[1],6,3,c);R(g,x+p[0],b-3+p[1],6,1,shade(c,1.35))})}
function iBallen(g,x,b,c){c=c||'#c8bfa0';R(g,x-6,b-8,13,8,O);R(g,x-5,b-7,11,7,c);for(var i=0;i<11;i+=3)R(g,x-5+i,b-7,1,7,shade(c,.8));oval(g,x+6,b-4,2,3,shade(c,.7))}
function iWaffe(g,x,b){R(g,x-6,b-14,3,14,O);R(g,x-5,b-13,1,12,'#c9d0d4');R(g,x-7,b-4,5,2,'#6a4a2c');oval(g,x+3,b-5,5,5,O);oval(g,x+3,b-5,4,4,'#a8402e');oval(g,x+3,b-5,1,1,'#e8b43a')}
function iTuch(g,x,b){for(var y=0;y<16;y++){var w=3+Math.round(y*.35);R(g,x-w-1,b-16+y,2*w+3,1,O);R(g,x-w,b-16+y,2*w+1,1,y%5?'#e9e2cc':'#c9c0a8')}}
function iHolz(g,x,b){for(var i=0;i<3;i++){R(g,x-7,b-3-i*3,15,3,O);R(g,x-6,b-2-i*3,13,2,i&1?'#c09458':'#a87c48')}}
var IK={sack:function(g,x,b,c){sackW(g,x,b,12,11,c||'#c8a870')},fass:iFass,amph:iAmph,barren:iBarren,ballen:iBallen,waffe:iWaffe,tuch:iTuch,holz:iHolz,kiste:function(g,x,b,c){iKiste(g,x,b,11,9,c)}};
function ikon(g,id,x,b){var k=kat(id),c=null;if(k==='barren')c=/gold|jewel/.test(id)?'#e0b040':/silver|mirror/.test(id)?'#c8d0d4':/copper|bronze/.test(id)?'#c07040':'#7a7f84';
 if(k==='ballen')c=/purple|silk|toga|dyed/.test(id)?'#7a3a8a':/furs|hide|leather/.test(id)?'#7a5236':null;if(k==='fass')c=/wine/.test(id)?'#6a2a2a':null;IK[k](g,x,b,c)}
function spinnweb(g,x,y,sx){al(g,.55,function(){for(var i=0;i<5;i++)linie(g,x,y,x+sx*(4+i*3),y+14-i*3,'#cfcac0',1);for(var r=4;r<14;r+=4)for(var i2=0;i2<5;i2++)R(g,x+sx*(r*(.3+i2*.17)),y+r*(1-i2*.2)*.9,1,1,'#e8e4da')});linie(g,x+sx*8,y+1,x+sx*8,y+24,'#cfcac0',1)}
// Durch die Tür (34 × 78): 0 leer, 1 voll, 2 platzend
var DEF=['amphorae','wine','iron-bars','cloth','statues','salt','gladius','pottery','gold-bars'];
function innen(g,s,W,H){var x0=DX0,x1=DM,i;R(g,x0,DT,x1-x0,FY-DT,'#1c130d');for(var y=DT+4;y<FY;y+=9)R(g,x0,y,x1-x0,1,'#26190f');R(g,x0,FY-5,x1-x0,5,'#2c1e12');
 if(s===0){spinnweb(g,x0+1,DT+1,1);spinnweb(g,x1-1,DT+3,-1);al(g,.5,function(){for(i=0;i<12;i++)R(g,x0+2+hs(i*3)*30,FY-4+hs(i)*3,2,1,'#5a4a3a')});
  // Das einzige, was noch da ist: ein Glas Hoffnung
  var jx=1115;R(g,jx-6,FY-17,13,15,O);R(g,jx-5,FY-16,11,13,'#3a5058');R(g,jx-4,FY-15,2,11,'#8ab0b8');R(g,jx-6,FY-19,13,3,O);R(g,jx-5,FY-18,11,1,'#8a6440');R(g,jx-6,FY-12,13,7,'#e9dcb6');klein(g,H.t('hoffnung'),jx,FY-11,'#a02a1c');return}
 if(s===1){R(g,x0,1056,x1-x0,2,O);R(g,x0,1056,x1-x0,1,'#6a4a2c');[[1096,FY-1,0],[1107,FY-1,1],[1117,FY-2,2],[1096,1055,3],[1108,1055,4],[1117,1055,5]].forEach(function(p){if(W[p[2]])ikon(g,W[p[2]],p[0],p[1])});
  al(g,.3,function(){R(g,x0,DT,x1-x0,30,'#0a0604')});return}
 var B=[FY-1,1084,1071,1058,1045,1032];B.forEach(function(b,r){for(var k=0;k<3;k++){var id=W[(r*3+k+r)%W.length];ikon(g,id,x0+6+k*11+(r&1?3:0),b)}});
 // Ein Teppich hängt von oben herein, ein Stuhlbein ragt heraus
 for(var y=DT;y<DT+22;y++){R(g,x0+18,y,9,1,O);R(g,x0+19,y,7,1,((y-DT)/3|0)&1?'#a8322a':'#d8a03a')}R(g,x0+20,DT+22,1,3,'#d8a03a');R(g,x0+24,DT+22,1,2,'#d8a03a');
 R(g,x0+2,DT+28,10,3,O);R(g,x0+2,DT+29,9,1,'#a07a50')}
// Ladeluke (32 × 38) mit denselben Waren
function lukeInnen(g,s,W){var x0=HX0,x1=HX1;R(g,x0,HY0,x1-x0,HY1-HY0,'#160f0a');R(g,x0,HY0+12,x1-x0,1,'#24180f');
 if(s===0){spinnweb(g,x0+1,HY0+1,1);spinnweb(g,x1-1,HY0+1,-1);return}
 if(s===1){if(W[0])ikon(g,W[0],1224,HY1-1);if(W[1])ikon(g,W[1],1238,HY1-1);al(g,.3,function(){R(g,x0,HY0,x1-x0,14,'#0a0604')});return}
 [HY1-1,HY1-13,HY1-25].forEach(function(b,r){for(var k=0;k<3;k++)ikon(g,W[(r*2+k)%W.length],x0+6+k*10+(r&1?3:0),b)})}
function lukeTueren(g,f){var w=f?7:11;[[HX0-2-w,1],[HX1+2,-1]].forEach(function(p){var x=p[0];R(g,x-1,HY0-1,w+2,HY1-HY0+2,O);for(var i=0;i<w;i+=4){var c=shade(['#6e5e48','#7c6a50'][(i/4)&1],.95);R(g,x+i,HY0,Math.min(4,w-i)-1,HY1-HY0,c);R(g,x+i,HY0,1,HY1-HY0,shade(c,1.2))}R(g,x,HY0+8,w,2,'#3a3a3a');R(g,x,HY1-10,w,2,'#3a3a3a')})}
function lukeUeber(g,s,W){if(s<2)return;      // platzend: ein Teppich hängt über die Schwelle, ein Amphorenhals schaut heraus
 for(var y=HY1-2;y<HY1+18;y++){var w=14-Math.max(0,y-HY1-12);R(g,GC-8,y,w+2,1,O);R(g,GC-7,y,w,1,((y-HY1)/3|0)&1?'#3a5a8a':'#d8a03a')}for(var x=GC-7;x<GC+7;x+=2)R(g,x,HY1+18,1,3,'#d8a03a');
 R(g,1240,HY1-6,10,4,O);R(g,1241,HY1-5,8,2,'#b96d3d')}

// ══════ Tür ══════
var TH=[0,.44,.79,1.05,1.3,1.57];
function fluegel(g,th){var w=Math.max(0,Math.round(34*Math.cos(th))),e=th>.05?Math.max(1,Math.round(5*Math.sin(th))):0,x0=DX0,y0=DT,h=FY-DT,i;
 if(w>1){R(g,x0,y0,w,h,O);for(i=0;i<3;i++){var a=Math.round(x0+i*w/3),b=Math.round(x0+(i+1)*w/3),c=['#7a5634','#86603a','#6e4c2e'][i];if(b-a>1){R(g,a+1,y0+1,b-a-1,h-2,c);R(g,a+1,y0+1,1,h-2,shade(c,1.25))}}
  R(g,x0+1,y0+10,w-2,3,O);R(g,x0+1,y0+11,w-2,1,'#5a3e26');R(g,x0+1,FY-14,w-2,3,O);R(g,x0+1,FY-13,w-2,1,'#5a3e26');if(w>6)linie(g,x0+2,FY-15,x0+w-3,y0+14,'#5a3e26',2);
  R(g,x0,y0+8,Math.min(8,w),2,'#3a3a3a');R(g,x0,FY-17,Math.min(8,w),2,'#3a3a3a');if(w>8){oval(g,x0+w-5,y0+42,2,2,O);R(g,x0+w-6,y0+41,2,2,'#8a8a8a')}}
 if(e){R(g,x0+w,y0,e+1,h,O);R(g,x0+w+(e>1?1:0),y0+1,Math.max(1,e-1),h-2,'#4a3220')}
 // Das Seil, mit dem von innen zugezogen wird
 if(th>.05)linie(g,x0+w+e,y0+42,DM-2,y0+26,'#b89a62',1)}
function tuerFest(g,H){      // Rahmen und der rechte Flügel, der immer zu ist
 R(g,DX0-5,DT-6,DX1-DX0+10,6,O);for(var x=DX0-4;x<DX1+4;x++)R(g,x,DT-5,1,4,shade('#6a4a2c',.9+.2*hs(x)));R(g,DX0-4,DT-5,DX1-DX0+8,1,'#9a7046');
 [DX0-5,DX1].forEach(function(x){R(g,x,DT,5,FY-DT,O);R(g,x+1,DT,3,FY-DT,'#6a4a2c');R(g,x+1,DT,1,FY-DT,'#9a7046')});
 R(g,DM,DT,DX1-DM,FY-DT,O);for(var i=0;i<3;i++){var a=DM+1+i*11,c=['#86603a','#7a5634','#8c6640'][i];R(g,a,DT+1,10,FY-DT-2,c);R(g,a,DT+1,1,FY-DT-2,shade(c,1.25))}
 R(g,DM+1,DT+10,DX1-DM-2,3,O);R(g,DM+1,DT+11,DX1-DM-2,1,'#5a3e26');R(g,DM+1,FY-14,DX1-DM-2,3,O);R(g,DM+1,FY-13,DX1-DM-2,1,'#5a3e26');linie(g,DM+2,FY-15,DX1-3,DT+14,'#5a3e26',2);
 R(g,DX1-9,DT+8,8,2,'#3a3a3a');R(g,DX1-9,FY-17,8,2,'#3a3a3a');
 zettelP(g,DM+6,DT+19,25,[H.t('tuer1'),H.t('tuer2'),H.t('tuer3'),H.t('tuer4')],['#3a2818','#3a2818','#a02a1c','#a02a1c']);
 al(g,.3,function(){R(g,DX0,FY-2,DX1-DX0,2,'#0a0604')})}

// ══════ Vor der Wand: knurrende Kiste, Sack, Mauseloch, Käse, Abwurfstelle ══════
var KX=1030,KW=28,KH=22;
function kiste(g,k,H){var dx=[0,-1,0,1][k],dl=[0,2,4,1][k],x=KX+dx,y=FY-KH,i;
 R(g,x-1,y+3,KW+2,KH-3,O);for(i=0;i<3;i++){var c=shade('#8c6740',.9+.12*i);R(g,x,y+4+i*6,KW,5,c);R(g,x,y+4+i*6,KW,1,shade(c,1.25))}
 [[x,y+4],[x+KW-3,y+4],[x,FY-4],[x+KW-3,FY-4]].forEach(function(p){R(g,p[0],p[1],3,3,'#4a4a4a')});for(i=0;i<3;i++)oval(g,x+KW-5,y+9+i*4,1,1,'#0d0806');
 klein(g,H.t('kiste1'),x+KW/2,y+6,'#3a2818');linie(g,x+1,y+8,x+KW-2,y+8,'#a02a1c',1);klein(g,H.t('kiste2'),x+KW/2,y+13,'#a02a1c');
 if(dl){R(g,x,y+4-dl,KW,dl,'#0d0806');al(g,.5,function(){R(g,x+3,y+4-dl,KW-6,1,'#3a1a0a')})}
 R(g,x-2,y-dl-1,KW+4,6,O);R(g,x-1,y-dl,KW+2,4,'#7a5634');R(g,x-1,y-dl,KW+2,1,'#a07a50');R(g,x+2,y-dl+1,1,1,'#2a2a2a');R(g,x+KW-3,y-dl+1,1,1,'#2a2a2a');
 if(k===2){klein(g,H.t('grr'),x+KW/2,y-dl-8,'#a02a1c');R(g,x-4,y+6,2,1,'#e9dcb6');R(g,x-5,y+10,2,1,'#e9dcb6');R(g,x+KW+2,y+7,2,1,'#e9dcb6');R(g,x+KW+3,y+11,2,1,'#e9dcb6')}}
function davor(g,H){
 // Mauseloch (der Lieferschein kommt als eigenes Teil)
 R(g,991,FY-8,10,8,O);oval(g,996,FY-5,4,4,'#0d0806');R(g,992,FY-4,9,4,'#0d0806');
 // Sack mit Stempel
 sackW(g,1073,FY,22,19,'#b89a62');R(g,1061,1082,24,14,'#a02a1c');R(g,1062,1083,22,12,'#c0a070');klein(g,H.t('sack1'),1073,1084,'#a02a1c');klein(g,H.t('sack2'),1073,1090,'#a02a1c');
 // Abwurfstelle: Kreidekreuz, Krater, Splitter, platter Helm
 al(g,.45,function(){oval(g,GC,FY-1,18,3,'#140e0a')});linie(g,GC-10,FY-7,GC+10,FY-1,'#e8e4da',1);linie(g,GC-10,FY-1,GC+10,FY-7,'#e8e4da',1);
 for(var i=0;i<9;i++){var a=hs(i*3.1)*PI,r=14+hs(i)*8;R(g,GC+Math.cos(a)*r*(i&1?1:-1),FY-3+hs(i*7)*4,3+hs(i*5)*4,1,'#b08a58')}
 oval(g,1257,FY-3,9,3,O);oval(g,1257,FY-3,8,2,'#8c979b');R(g,1251,FY-5,12,1,'#c8d0d4');R(g,1255,FY-7,5,2,O);R(g,1256,FY-7,3,1,'#a8402e');
 // Käse als Stütze unter der rechten Ecke
 for(var y=FY-11;y<FY;y++){var w=Math.round((y-FY+11)*2.1);R(g,1294-w-1,y,w+2,1,O);R(g,1294-w,y,w,1,shade('#e8c048',.9+.02*(y-FY+11)))}oval(g,1286,FY-3,1,1,'#b8902a');oval(g,1280,FY-2,1,1,'#b8902a');R(g,1291,FY-6,1,1,'#b8902a');
 R(g,1271,FY-1,24,1,'#a08020');
 // Laterne unter der linken Traufe
 R(g,999,1006,2,4,O);R(g,994,1010,12,13,O);R(g,995,1011,10,2,'#5d6a70');R(g,995,1020,10,2,'#5d6a70');R(g,996,1013,8,7,'#6a4a18');R(g,999,1013,1,7,O);
 kiste(g,0,H)}
function schilder(g,H){
 tafel(g,1040,1005,[H.t('fund1'),H.t('fund2')],['#2f1c0e','#a02a1c'],'#d2ae70',23);
 var un=H.t('un'),s=un+H.t('entladen');tafel(g,GC,1004,[s,H.t('zone')],['#2f1c0e','#2f1c0e'],'#e4cfa0',27);var x=GC-kleinB(s)/2;R(g,x-1,1005,kleinB(un)+2,7,'#e4cfa0');klein(g,un,x,1006,'#a02a1c','left');linie(g,x-1,1012,x+kleinB(un),1012,'#a02a1c',1);
 }
function schilder2(g,H){var i;
 tafel(g,1184,1030,[H.t('tage1'),H.t('tage2'),H.t('tage3')],['#2f1c0e','#2f1c0e','#2f1c0e'],'#d2ae70',29);
 // das Zahlenbrett darunter ist zersplittert: keine Zahl
 R(g,1173,1055,23,9,O);R(g,1174,1056,8,7,'#8a6440');R(g,1186,1056,9,7,'#7a5634');for(i=0;i<5;i++)R(g,1182+i,1057+hs(i)*5,1,2,'#d2b080');R(g,1182,1063,3,1,'#5a3e26');
 tafel(g,1187,1075,[H.t('seil1'),H.t('seil2')],['#2f1c0e','#a02a1c'],'#c9b898',31);R(g,1187,1073,1,3,'#b89a62');
 }
function schilder3(g,H){
 tafel(g,1273,1074,[H.t('kaese1'),H.t('kaese2')],['#2f1c0e','#8a6a10'],'#e9dcb6',37);
 tafel(g,GC,972,[H.t('last')],['#f5ecd0'],'#5a3e26',41);
 // Bestand: echte Stückzahl kommt als eigenes Teil
 brett(g,1052,1030,33,17,'#24302c',43);klein(g,H.t('bestand'),1068,1032,'#f0ead8');
 }
function schilder4(g,H){eigentum(g,3,H)}
function namensschild(g,H){var s=H.t('name'),w=kleinB(s)*2+14;brett(g,1112-w/2,933,w,17,'#5a3a22',51);gross(g,s,1113,937,2,'#2a1a0e');gross(g,s,1112,936,2,'#f0dcae');
 var t=H.t('spruch'),w2=kleinB(t)+8;brett(g,1112-w2/2,952,w2,9,'#3f2a18',53);klein(g,t,1112,954,'#e9dcb6');
 var d=H.t('dach'),w3=kleinB(d)+6;brett(g,1112-w3/2,979,w3,9,'#c9b898',57);klein(g,d,1112,981,'#2f1c0e')}
function eigentum(g,k,H){var x=994,y=1026,w=52,L=['eigen','n1','n2','n3','n4','n5'].map(H.t),i;R(g,x-1,y-1,w+2,44,'#3a2a18');R(g,x,y,w,42,'#e9dcb6');R(g,x,y,w,1,'#f8efd2');R(g,x+w-3,y+39,3,3,'#b9a878');R(g,x+w/2-1,y-1,2,2,'#8a2a1e');
 L.forEach(function(s,j){klein(g,s,x+w/2,y+2+j*6,j?'#3a2818':'#a02a1c');if(j>0&&j<5){var b=kleinB(s);linie(g,x+w/2-b/2-1,y+4+j*6,x+w/2+b/2,y+4+j*6+(j&1),'#3a2818',1)}});
 var b5=kleinB(L[5]);if(k===1)linie(g,x+w/2-b5/2-1,y+34,x+w/2,y+34,'#a02a1c',1);if(k>=2)linie(g,x+w/2-b5/2-1,y+34,x+w/2+b5/2,y+35,'#a02a1c',1);if(k===3)klein(g,H.t('n6'),x+w/2,y+37,'#a02a1c')}
function obenSchild(g,H){var s=H.t('oben'),c=L4._leinwand(kleinB(s)+6,9),q=c.getContext('2d');brett(q,1,1,c.width-2,7,'#c9b898',47,{ohneNagel:true});klein(q,s,c.width/2,2,'#2f1c0e');return c}
var OB={x:1272,y:1034},OA=[PI-.14,PI-.07,PI,PI+.07,PI+.14,PI*.75,PI*.5,PI*.25,0];
function obenMalen(g,bild,a){g.save();g.translate(OB.x,OB.y);g.rotate(a);g.drawImage(bild,-Math.round(bild.width/2),-4);g.restore();R(g,OB.x-1,OB.y-1,2,2,'#1d1a17')}

// ══════ Bewegtes ══════ alles aus der Uhr gerechnet
var KT=13.7,AUF=8.15;
function kran(t){var u=((t%KT)+KT)%KT,y,sl=0,sw=0,q=0,r=0,staub=-1;
 if(u<1){y=FY-2;sl=1-u}
 else if(u<6){var s=(u-1)/5,e=s*s*(3-2*s);y=FY-2-124*e+((Math.floor(s*16)&1)?1:0);sw=Math.sin(u*2.3)*1.2;r=Math.floor(s*30)}
 else if(u<7.3){y=FY-126;sw=Math.sin(u*7)*1.4*(7.3-u);r=30}
 else if(u<7.65){y=FY-126+(u>7.35?3:0);sw=(Math.floor(u*20)&1)?1:-1;r=30}
 else if(u<AUF){var f=(u-7.65)/(AUF-7.65);y=FY-123+121*f*f;r=30-Math.floor((u-7.65)*60)}
 else{y=FY-2;var d=u-AUF;q=d<.07?1:d<.16?2:0;if(q===2)y-=3;sl=1;staub=d}
 return{y:Math.round(y),sl:sl,sw:Math.round(sw),q:q,r:((r%6)+6)%6,staub:staub,u:u}}
function seitAufschlag(t){return((t-AUF)%KT+KT)%KT}
var TT=17.3;
function tuerBild(t,s){if(s===0){var v=t%9.1;return v<.5?5:v<.9?3:4}var u=t%TT;
 if(u<10)return(u%3.7)<.25?4:3;if(u<10.08)return 5;if(u<10.2)return 4;if(u<11.8)return s===2||(Math.floor(u*4)&1)?5:4;if(u<11.9)return 4;if(u<12)return 2;if(u<12.1)return 1;if(u<13)return 0;if(u<13.4)return 1;if(u<13.8)return 2;return 3}
function atemBild(t,s,i){var a=seitAufschlag(t);if(a<.15)return 3;if(a<.35)return 1;if(a<.5)return 2;if(a<.7)return 1;
 if(s===0)return(t+i*2.3)%11<.6?1:0;var v=Math.sin(t*(s===2?1.9:1.3)+i*1.7);if(s===1)return v>.6?2:v>.1?1:0;return v>.85&&((t*.37+i)|0)%3===0?4:v>.5?3:v>0?2:1}
function deckelBild(t){var n=Math.floor(t/6.7),u=t-n*6.7;if(hs(n*3.1+.5)<.3)return 0;return u<.15?1:u<.3?2:u<.45?1:u<.6?2:u<.8?3:u<1?2:u<1.2?1:0}
function eigentumBild(t){var u=t%18;return u<7?0:u<7.3?1:u<8?2:u<16?3:2}
function obenBild(t){var u=t%15.7;if(u>=12&&u<13.5){var L=[5,6,7,8,8,8,8,8,8,7,6,5,4,0];return L[Math.min(L.length-1,Math.floor((u-12)/.11))]}return 2+Math.round(1.6*Math.sin(t*1.7)*(.6+.4*Math.sin(t*.43)))}
function zettelBild(t){var u=t%11.3;return u<6?0:u<6.6?1+Math.floor((u-6)/.15):u<8.5?4:u<8.6?2:0}
function sockeBild(t){return Math.max(0,Math.min(3,Math.round(1.5+1.5*Math.sin(t*1.6)*(.5+.5*Math.sin(t*.31)))))}
function lukeBild(t){var a=seitAufschlag(t),u=((t%KT)+KT)%KT;return a<.8&&(Math.floor(a*10)&1)||u>5.6&&u<5.8?1:0}

// ══════ Füllstufe aus dem echten Lager ══════
var STUFE=null,WAREN=[],STK=null,PROBE=null,FRAGT=false,SIG='',HH=null,NEU=null;
function stufe(){return PROBE?PROBE.s:STUFE==null?1:STUFE}
function waren(){var W=PROBE&&PROBE.w||WAREN;return W.length?W:DEF}
function stueck(){return PROBE?(PROBE.m==null?null:PROBE.m):STK}
function setze(L){L=(L||[]).filter(function(w){return w&&w.m>0});var m=L.reduce(function(s,w){return s+w.m},0),s=!L.length?0:(m>=300||L.length>=10)?2:1,
 ids=L.slice().sort(function(a,b){return b.g-a.g||(a.id<b.id?-1:1)}).slice(0,6).map(function(w){return w.id}),sig=s+'|'+ids.join(',');STK=m;STUFE=s;WAREN=ids;if(sig!==SIG){SIG=sig;if(NEU)NEU()}}
function frage(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern(),A=root.AT3LAGER;if(!k||!k.lagerDaten||A&&A.AUS||FRAGT)return;FRAGT=true;k.lagerDaten().then(function(d){FRAGT=false;if(d&&d.an!==false)setze(d.waren)},function(){FRAGT=false})}
var NAHUHR=0;function fragTakt(){var r=M,k=L4.kamera();if((!L4.laeuft||L4.laeuft())&&k.cw&&k.z>=G.NAH&&r.x<k.x+k.cw/k.z/2&&r.x+r.w>k.x-k.cw/k.z/2&&r.y<k.y+k.ch/k.z/2&&r.y+r.h>k.y-k.ch/k.z/2||!NAHUHR++)frage();root.setTimeout(fragTakt,8000)}

// ══════ Zeichnung in Häppchen ══════
var RAUM=[function(g,H){innen(g,1,DEF,H)},function(g){lukeInnen(g,1,DEF)}];
var VORN=[];for(var _y=WT;_y<=FY;_y+=10)VORN.push(wandReihen(_y,Math.min(FY+1,_y+10)));VORN=VORN.concat([wandRest,
 dachReihen(0,3),dachReihen(3,6),dachReihen(6,9),dachReihen(9,13),function(g,H){dachRest(g,H)},
 gaube(GP,920),gaube(920,945),gaube(945,970),gaube(970,988),gaube(988,EAVE+1),function(g){giebelRand(g);lukeRahmen(g)},function(g){lukeTueren(g,0)},
 beinA,beinPass(0),beinPass(1),beinPass(2),beinPass(3),function(g,H){beinB(g,H)},
 seile,quillt,function(g,H){tuerFest(g,H);fluegel(g,TH[3])},function(g,H){davor(g,H)},function(g,H){schilder(g,H)},function(g,H){schilder2(g,H)},function(g,H){schilder3(g,H)},function(g,H){schilder4(g,H)},function(g,H){namensschild(g,H)},
 function(g){var c=BG_OBEN=L4._leinwand(50,50);c.getContext('2d').drawImage(g.canvas,OB.x-25-M.x,OB.y-25-M.y,50,50,0,0,50,50)},
 function(g,H){obenMalen(g,obenSchild(g,H),OA[2])},
 function(g){var c=BASIS=L4._leinwand(M.w,M.h);c.getContext('2d').drawImage(g.canvas,0,0)}]);

function leben(H){var jobs=[];HH=H;
 function streifen(q,n,male,B,BM){var c=H.blatt(q[2]*n,q[3]);for(var k=0;k<n;k++)(function(k){[].concat(male).forEach(function(mal,i){H.bau(function(){var g=c.getContext('2d');g.save();g.clearRect(k*q[2],0,q[2],q[3]);g.beginPath();g.rect(k*q[2],0,q[2],q[3]);g.clip();g.translate(k*q[2]-q[0],-q[1]);if(B&&!i){var b=B();if(b)g.drawImage(b,BM.x,BM.y)};mal(g,k,H);g.restore()})})})(k);return c}
 function teil(id,q,n,fps,rang,male,folge,o){o=o||{};var c=streifen(q,n,male,o.auf===1?function(){return BASIS}:o.auf===2?function(){return BG_OBEN}:null,o.auf===2?{x:OB.x-25,y:OB.y-25}:M);
  jobs.push(function(){var d={id:id,gross:!!o.gross,rang:rang,fps:fps,rect:{x:q[0],y:q[1],w:q[2],h:q[3]},male:function(g,t){var k=folge(t);if(k>=0)g.drawImage(c,k*q[2],0,q[2],q[3],q[0],q[1],q[2],q[3])}};if(o.fy)d.fy=o.fy;H.teil(d)});return c}
 var F=M.fy;
 // ── Kran (groß): Seil, Kiste, Staub ──
 var KQ=[1196,896,72,204],kc=H.blatt(36*3,30);[0,1,2].forEach(function(q){H.bau(function(){var g=kc.getContext('2d');g.save();g.translate(q*36,0);var w=q===1?34:30,h=q===1?22:26,x=18-w/2,y=29-h,i;
  R(g,x-1,y-1,w+2,h+2,O);for(i=0;i<4;i++){var c=shade('#a07a4a',.88+.1*(i&1));R(g,x,y+i*h/4,w,Math.ceil(h/4),c);R(g,x,y+i*h/4,w,1,shade(c,1.25))}linie(g,x+1,y+1,x+w-2,y+h-2,'#6a4a2c',2);linie(g,x+1,y+h-2,x+w-2,y+1,'#6a4a2c',2);
  [[x,y],[x+w-4,y],[x,y+h-4],[x+w-4,y+h-4]].forEach(function(p){R(g,p[0],p[1],4,4,'#4a4a4a');R(g,p[0]+1,p[1]+1,1,1,'#8a8a8a')});R(g,x+w/2-2,y-3,5,3,O);R(g,x+w/2-1,y-2,3,1,'#8a8a8a');g.restore()})});
 // Schlaffes Seil (die Kiste liegt dann immer an derselben Stelle): vier vorgezeichnete Stufen
 var SL0=908,SL1=FY-2-26-3,sc=H.blatt(16*4,SL1-SL0+6);[0,1,2,3].forEach(function(k){H.bau(function(){var g=sc.getContext('2d'),sl=k/3,n=SL1-SL0,i;g.save();g.translate(k*16+8-GC,-SL0);
  for(i=0;i<n;i++){var f=i/n,dx=Math.round(Math.sin(f*PI)*4*sl+Math.sin(f*PI*3)*1.5*sl);R(g,GC+dx-1,SL0+i,3,1,O);R(g,GC+dx,SL0+i,1,1,SEIL[(i>>1)&1])}
  if(sl>.5)for(i=0;i<3;i++){oval(g,GC-5+i*5,SL1+1,3,2,O);oval(g,GC-5+i*5,SL1+1,2,1,SEIL[1])}g.restore()})});
 var KQ=[1204,896,56,204],KP=null;
 jobs.push(function(){H.teil({id:'kran',gross:true,rang:0,fps:8,fy:F+.5,rect:{x:KQ[0],y:KQ[1],w:KQ[2],h:KQ[3]},male:function(g,t){var z=kran(t),top=z.y-(z.q===1?22:26)-3,x=GC+z.sw,i;
   // Takt: nah 8 Bilder je Sekunde, in der Übersicht 4; liegt die Kiste und der Staub ist weg, 2 bzw. 1
   if(!KP)KP=G.teile().filter(function(p){return p.id==='gb10-kran'})[0];if(KP){var fern=L4.kamera().z<G.NAH;KP.fps=z.u>AUF+1.4&&z.u<KT-.3?(fern?1:2):(fern?4:8)}
   if(z.sl>0)g.drawImage(sc,Math.round(z.sl*3)*16,0,16,SL1-SL0+6,GC-8,SL0,16,SL1-SL0+6);
   else{var m=Math.round((SL0+top)/2);g.fillStyle=O;g.fillRect(GC-1,SL0,3,m-SL0);g.fillRect(x-1,m,3,top-m);g.fillStyle=SEIL[1];g.fillRect(GC,SL0,1,m-SL0);g.fillRect(x,m,1,top-m);
    if(z.u>7.3&&z.u<7.65){g.fillStyle=SEIL[2];g.fillRect(GC-2,906,1,1);g.fillRect(GC+3,907,1,1)}}
   g.drawImage(kc,z.q*36,0,36,30,x-18,z.y-29,36,30);
   if(z.staub>=0&&z.staub<1.3){var d=z.staub;for(i=0;i<14;i++){var s=i%2?1:-1,r=Math.min(23,8+d*(8+hs(i)*12)),hgt=Math.sin(Math.min(PI,d*3.5))*(3+hs(i*3)*9);g.fillStyle=i%3?'#d8cbb0':'#a8987a';g.fillRect(Math.round(GC+s*r),Math.round(FY-2-hgt),d<.6?3:2,d<.6?2:1)}
    if(d<.25){g.fillStyle='#f5ecd0';[[-20,-6],[19,-8],[-24,-12],[23,-14]].forEach(function(p){g.fillRect(GC+p[0],FY+p[1],2,1)})}}}})});
 // ── Kranrad ──
 teil('rad',[1279,957,23,23],6,12,3,function(g,k){rad(g,k)},function(t){return kran(t).r});
 // ── Tür mit echter Füllung ──
 var TQ=[1084,1016,42,83],tf=streifen(TQ,6,function(g,k){fluegel(g,TH[k])}),ic=H.blatt(DM-DX0,FY-DT),sk=H.blatt(16,14);
 H.bau(function(){var g=sk.getContext('2d');sackW(g,8,13,14,12,'#b89a62')});
 function innenNeu(){H.bau(function(){var g=ic.getContext('2d');g.save();g.clearRect(0,0,ic.width,ic.height);g.translate(-DX0,-DT);innen(g,stufe(),waren(),H);g.restore()})}innenNeu();
 jobs.push(function(){H.teil({id:'tuer',rang:1,fps:12,rect:{x:TQ[0],y:TQ[1],w:TQ[2],h:TQ[3]},male:function(g,t){var s=stufe(),k=tuerBild(t,s),u=t%TT;g.drawImage(ic,DX0,DT);
   if(s>0&&u>=10&&u<11.95){var sl=Math.min(9,Math.round((u-10)*40));if(u>11.8)sl=Math.round(9*(11.95-u)/.15);g.drawImage(sk,DX0+9,FY-14+Math.min(2,Math.round(sl/4)))}
   g.drawImage(tf,k*TQ[2],0,TQ[2],TQ[3],TQ[0],TQ[1],TQ[2],TQ[3]);
   if(s>0&&u>=12.1&&u<12.6){var d=u-12.1;g.fillStyle='#d8cbb0';for(var i=0;i<8;i++)g.fillRect(Math.round(DX0+4+i*3.5+(i&1?d*6:-d*6)),Math.round(FY-2-Math.sin(d*6)*(2+hs(i)*4)),2,1)}}})});
 // ── Ladeluke: Füllung, Klappen, platzend hängt etwas heraus, nachts Kerze ──
 var LQ=[1201,926,62,66],lk=H.blatt(LQ[2]*6,LQ[3]);
 function lukeNeu(){[0,1,2].forEach(function(s){[0,1].forEach(function(f){H.bau(function(){var k=s*2+f,g=lk.getContext('2d');g.save();g.clearRect(k*LQ[2],0,LQ[2],LQ[3]);g.beginPath();g.rect(k*LQ[2],0,LQ[2],LQ[3]);g.clip();g.translate(k*LQ[2]-LQ[0],-LQ[1]);
   lukeInnen(g,s,waren());lukeTueren(g,f);lukeUeber(g,s,waren());g.restore()})})})}lukeNeu();
 jobs.push(function(){H.teil({id:'luke',rang:2,fps:10,fy:F+.2,rect:{x:LQ[0],y:LQ[1],w:LQ[2],h:LQ[3]},male:function(g,t){var k=stufe()*2+lukeBild(t);g.drawImage(lk,k*LQ[2],0,LQ[2],LQ[3],LQ[0],LQ[1],LQ[2],LQ[3]);
   if(H.nacht()){var a=g.globalAlpha;g.globalAlpha=a*(.55+.2*Math.sin(t*5.3)*Math.sin(t*2.1));oval(g,1240,HY1-8,7,6,'#f09a2c');g.globalAlpha=a;R(g,1240,HY1-10,2,4,'#efe6cc');R(g,1240,HY1-13+(Math.floor(t*8)&1),2,3,'#ffcf60')}}})});
 NEU=function(){innenNeu();lukeNeu()};
 // ── Atmende Wände (Stellen ohne Schilder): gestreckte Kopie des fertigen Hauses, platzend reißt ein Brett und ein Sack drückt durch ──
 [[1050,1050,33,19],[1256,1043,38,27]].forEach(function(q,i){teil('atem'+i,q,5,8,4+i,function(g,k){var d=[0,1,2,3,3][k];if(BASIS&&d)g.drawImage(BASIS,q[0]-M.x+d,q[1]-M.y,q[2]-2*d,q[3],q[0],q[1],q[2],q[3]);
   if(d>=2)al(g,.25,function(){for(var x=q[0]+3;x<q[0]+q[2];x+=7)R(g,x,q[1],1,q[3],'#140e0a')});if(k===3){R(g,q[0]+1,q[1]+2,2,1,'#f5ecd0');R(g,q[0]+q[2]-3,q[1]+q[3]-3,2,1,'#f5ecd0')}
   if(k===4){var cx=q[0]+q[2]/2|0;for(var y=q[1]+2;y<q[1]+q[3]-2;y++)R(g,cx+Math.round(Math.sin(y*.9)*1.5)-1,y,3,1,'#0d0806');oval(g,cx+1,q[1]+q[3]/2,4,5,O);oval(g,cx+1,q[1]+q[3]/2,3,4,'#c0a070');R(g,cx,q[1]+q[3]/2-2,1,1,'#e9dcb6')}},function(t){return atemBild(t,stufe(),i)},{auf:1})});
 // ── Knurrende Kiste ──
 teil('kiste',[1022,1060,40,38],4,10,5,function(g,k,H){kiste(g,k,H)},deckelBild);
 // ── Socke am Zeh ──
 teil('socke',[1042,891,22,26],4,6,8,function(g,k){var a=[-.32,-.12,.12,.32][k],px=1049,py=894;g.save();g.translate(px,py);g.rotate(a);R(g,-1,0,2,4,'#b89a62');for(var y=4;y<17;y++){R(g,-3,y,7,1,O);R(g,-2,y,5,1,((y/2|0)&1)?'#c8402e':'#efe6cc')}R(g,-3,16,9,4,O);R(g,-2,16,7,3,'#c8402e');R(g,3,16,2,2,'#efe6cc');g.restore()},sockeBild);
 // ── Eigentumszettel ──
 teil('eigentum',[993,1025,54,44],4,4,7,function(g,k,H){eigentum(g,k,H)},eigentumBild);
 // ── THIS WAY UP: dreht sich richtig herum und fällt zurück ──
 var ob=null;H.bau(function(){ob=obenSchild(null,H)});
 teil('oben',[OB.x-25,OB.y-25,50,50],OA.length,12,6,function(g,k){if(BG_OBEN)g.drawImage(BG_OBEN,0,18,50,15,OB.x-25,OB.y-7,50,15);if(ob)obenMalen(g,ob,OA[k])},obenBild,{fy:F+.3});
 // ── Lieferschein aus dem Mauseloch ──
 teil('zettel',[990,1084,40,14],5,8,9,function(g,k,H){var o=[0,8,16,24,31][k];if(!o)return;g.save();g.beginPath();g.rect(999,1084,31,14);g.clip();var x=999+o-30;R(g,x,FY-9,30,8,O);R(g,x+1,FY-8,28,6,'#e9dcb6');klein(g,H.t('zettel'),x+15,FY-8,'#3a2818');R(g,x+26,FY-8,2,6,'#a02a1c');g.restore()},zettelBild);
 // ── Bestand: echte Stückzahl ──
 jobs.push(function(){H.teil({id:'bestand',rang:10,fps:1,rect:{x:1053,y:1038,w:31,h:8},male:function(g){var m=stueck();g.fillStyle='#24302c';g.fillRect(1053,1038,31,8);if(m==null)return;klein(g,m>0?H.t('stueck',{m:m}):H.t('nichts'),1068,1039,m>0?'#f3c95a':'#d8a090')}})});
 // ── Nacht: Gold durch die Ritzen (nur mit Ware), Laterne ──
 var NQ=[984,1000,316,98],nc=H.blatt(NQ[2],NQ[3]),lc=H.blatt(30,30);
 [[1030,1064],[1078,1094]].forEach(function(b,j){H.bau(function(){var g=nc.getContext('2d');g.save();g.translate(-NQ[0],-NQ[1]);for(var i=1;i<BRD.length;i++){var xb=BRD[i][0];if(xb>DX0-8&&xb<DX1+8)continue;(function(){if(hs(i*3.1+j)<.25)return;
   for(var y=b[0];y<b[1];y++){if(spalt(i,y)<2)continue;var x=Math.round(mapX(xb,y));R(g,x,y,2,1,hs(y*.7+i)>.6?'#ffd870':'#e8a030')}})()}g.restore()})});
 H.bau(function(){var g=lc.getContext('2d');for(var r=14;r>2;r-=3)al(g,.09,function(){oval(g,15,15,r,r,'#f0a040')});R(g,12,10,6,7,'#f09a2c');R(g,13,11,4,5,'#fff0b0')});
 jobs.push(function(){H.teil({id:'nacht',rang:3,fps:3,rect:{x:NQ[0],y:NQ[1],w:NQ[2],h:NQ[3]},male:function(g,t){if(!H.nacht())return;var a=g.globalAlpha;g.globalAlpha=a*(.75+.25*Math.sin(t*2.9)*Math.sin(t*4.7));g.drawImage(lc,985,1002);if(stufe()>0){g.drawImage(nc,NQ[0],NQ[1]);g.globalAlpha=a*.32;g.fillStyle='#f0a040';g.fillRect(DX0,DT+4,DM-DX0,FY-DT-4);g.globalAlpha=a*.18;for(var y=FY-3;y<FY+1;y++)g.fillRect(DX0-(y-FY+3)*2,y,DM-DX0+(y-FY+3)*4,1)}g.globalAlpha=a}})});
 H.bau(function(){jobs.forEach(function(f){f()});[BASIS,BG_OBEN].forEach(function(c){if(c)c.width=0});BASIS=BG_OBEN=null});
 fragTakt()}

var da=G.melde({id:'warehouse',masse:M,raum:RAUM,vorn:VORN,leben:leben,
 schilder:['name','spruch','fund1','fund2','eigen','n1','n2','n3','n4','n5','n6','oben','entladen','un','zone','tage1','tage2','tage3','last','seil1','seil2','kaese1','kaese2','bein1','bein2','kiste1','kiste2','tuer1','tuer2','tuer3','tuer4','sack1','sack2','zettel','dach','hoffnung','bestand','stueck','nichts','grr']});
// Antippfläche folgt Dach, Bein und Giebel; Grundfläche, Tür, Anker und Wege bleiben die alten
(function(){var o=da&&L4.ortVon('warehouse');if(!o)return;o.poly=[970,1100,968,1004,1006,916,1012,878,1050,876,1060,916,1222,880,1244,880,1275,916,1312,1004,1312,1100];o.box={x:968,y:876,w:344,h:224}})();
root.L4LAGERHAUS={M:M,KT:KT,AUF:AUF,kran:kran,tuerBild:tuerBild,atemBild:atemBild,obenBild:obenBild,kat:kat,setze:setze,stufe:stufe,stueck:stueck,
 probe:function(p){PROBE=p||null;if(NEU)NEU()}};      // Tests und Werkzeuge
})(typeof self!=='undefined'?self:this);
