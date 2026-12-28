// WAS DIE DATEI TUT: Die Stände am Markt vor dem Tor (MARKT_FAHRPLAN.md, Schritt MV4): self.L4STAENDE. Baut Souvenirs, Goods, The Stranger und Fenced Goods neben den Stand Arms aus markt.js.
// · Jeder Stand ist an der Form zu erkennen: Arms = gestreifte Plane (markt.js), Goods = gestrandeter Karren unter Strohdach, Souvenirs = Schrein mit Flügeltüren, The Stranger = Rundzelt,
//   Fenced Goods = Bude unter einem umgedrehten Boot. Pflöcke und Schilder aus MV0 entfallen (markt.js MV4).
// · Echte Ware: Goods und Fenced Goods zeigen das Lagerhaus (lagerDaten; b = Beute, Rest ehrlich gekauft), höchstens je sieben Sorten, die wertvollsten, mit Name und Menge. Souvenirs zeigt bis zu
//   drei Waffen vom Waffenstand mit Geschichte; kunden.js legt sie dann nicht auf den Tisch von Arms (nimmt). Ein bemalter Kleinkram ist nur Schaustück.
// · The Stranger ist nie erfunden: ein Reisender aus MV1 (marktBesucher), der wirklich am Markt ist und daheim ein Handwerk hat. Vor oder nach seinem Einkauf bei Arms legt er aus, was sein Beruf herstellt
//   (daten/rezepte.json, lebende Tiere nie); gleiche Figur, nie zweimal zugleich (istDa, alsKunde). Muss er los, packt er ein. Ohne ihn ist das Zelt zu. Fenced Goods ist ohne Beute zu und behauptet, es gäbe Fisch.
// · Antippen: eigene Ansicht je Stand (ansicht), Verkauf über den Befehl lagerVerkauf (lagerhaus.js), Waffen zurück über standZurueck. Mit Leiste zu den anderen Ständen.
// · Leistung: alles vorgezeichnet (je Bild höchstens 2 ms, nach Boden, Häusern und markt.js), Pendel aus der Tabelle, höchstens 24 lose Teile, außerhalb des Bildausschnitts steht alles still.
// Nichts im Spielstand. Notausschalter ?mv4=0 (auch ?mv=0, ?mv0=0): abgesteckte Plätze und Ansicht wie vorher. Werkzeug tools/mv-staende.cjs.
(function(root){
'use strict';
var G0=root.L4MARKT,WZ=G0&&G0.werk,L4=root.L4,D=root.document;if(!L4||!WZ||!WZ.MV4)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var R=WZ.R,al=WZ.al,oval=WZ.oval,linie=WZ.linie,leinwand=WZ.leinwand,text=WZ.text,brett=WZ.brett,pfosten=WZ.pfosten,seil=WZ.seil,schild=WZ.schild,zettel=WZ.zettel,schatten=WZ.schatten,sack=WZ.sack,
 hs=WZ.hs,ih=WZ.ih,noise=WZ.noise,shade=WZ.shade,O=WZ.O,HOLZ=WZ.HOLZ,RAND=WZ.RAND,sperre=WZ.sperre,pend=WZ.pend,klein=G0.klein,kleinB=G0.kleinB,MASS=L4.MASS,TAU=Math.PI*2;
var FY=WZ.FY,HI=FY-34,TT=FY-27,TX=null,E={bereit:false,figuren:false,fehler:'',bytes:0,schrittMax:0,n:0,summe:0};
var jetzt=function(){return root.performance.now()};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:'';return w?String(s).replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):s}
// Festes Bild in Weltkoordinaten; b.ort = Aufleuchten beim Antippen
function bild(id,ort,x,y,w,h,fy,m){return L4.bild({id:id,ort:ort,x:x,y:y,w:w,h:h,fy:fy,fuss:{x:x+8,y:FY-10,w:w-16,h:8},male:function(g){g.translate(-x,-y);return m(g)}})}
var bau=[],offen0=L4._offen,alles0=L4._allesVorzeichnen;
L4._offen=function(){return(offen0?offen0():0)+bau.length};L4._allesVorzeichnen=function(){if(alles0)alles0();L4.baue(bau,1/0);fertig()};
function blatt(w,h){E.bytes+=w*h*4;return leinwand(w,h)}
function fertig(){if(E.bereit||bau.length)return;E.bereit=true;aufbauen()}
// Runder Körper (Fass, Krug, Laib): Zeilenbreiten aus f(v), Licht von links
function rund(g,x,y,h,f,c,o){o=o||{};for(var i=0;i<h;i++){var w=f(i/(h-1||1));R(g,x-w-1,y+i,2*w+2,1,O)}for(i=0;i<h;i++){w=Math.round(f(i/(h-1||1)));for(var j=-w;j<w;j++)R(g,x+j,y+i,1,1,shade(c,1.22-.58*(j+w)/(2*w||1)+(ih(x+j,y+i+(o.s|0))-.5)*(o.korn==null?.1:o.korn)))}}

// ══════ Warenbilder ══════ je Sorte eine Form, höchstens 24 breit; n = Stücke im Bild (nie mehr als wirklich da sind)
function fass(g,x,b,c,w){w=w||7;rund(g,x,b-18,18,function(v){return w+Math.sin(v*Math.PI)*1.8},c||'#84592f');[3,13].forEach(function(y){R(g,x-w-1,b-18+y,2*w+3,1,'#3f3b36');R(g,x-w,b-18+y,4,1,'#8a8478')});oval(g,x,b-18,w-1,1.5,'#4d361f');R(g,x-w+2,b-19,w,1,shade(c||'#84592f',1.35))}
function amphore(g,x,b,c,s){rund(g,x,b-20,20,function(v){return v<.16?2.4:v<.24?1.8:v<.62?2+5*Math.sin((v-.2)/.84*Math.PI):Math.max(1.4,6.6*(1-(v-.6)*2.05))},c||'#b96d3d',{s:s});linie(g,x-3,b-18,x-6,b-13,O,1);linie(g,x+3,b-18,x+6,b-13,O,1);R(g,x-2,b-21,4,2,'#d9c89a');R(g,x-4,b-12,8,1,shade(c||'#b96d3d',.6))}
function kiste(g,x,b,w,h,c,s){w=w||20;h=h||14;brett(g,x-w/2,b-h,w,h,c||'#9a7448',s||3);for(var i=1;i<3;i++)R(g,x-w/2,b-h+Math.round(h*i/3),w,1,shade(c||'#9a7448',.6));R(g,x-w/2,b-h,2,h,shade(c||'#9a7448',.8));R(g,x+w/2-2,b-h,2,h,shade(c||'#9a7448',.7));[[2,1],[w-3,1],[2,h-2],[w-3,h-2]].forEach(function(p){R(g,x-w/2+p[0]-1,b-h+p[1],1,1,'#1d1a17')})}
function korb(g,x,b,F,s,n){var i;for(i=0;i<(n||7);i++){var q=[[-6,-9],[0,-10],[6,-9],[-3,-12],[4,-13],[0,-15],[-8,-8]][i%7],c=F[i%F.length];oval(g,x+q[0],b+q[1],3,2.7,O);oval(g,x+q[0],b+q[1],2,2,c);R(g,x+q[0]-1,b+q[1]-1,1,1,shade(c,1.5))}
 for(i=0;i<9;i++){var w=10-i*.35;R(g,x-w-1,b-1-(8-i),2*w+2,1,O);for(var j=-w;j<w;j++)R(g,x+j,b-9+i,1,1,((j+20>>1)+i)&1?shade('#b08c4a',1.1-.3*(j+w)/(2*w)):shade('#7d5f2e',1.1-.3*(j+w)/(2*w)))}R(g,x-10,b-9,20,1,'#d8b870')}
function ballen(g,x,b,C,s){C.forEach(function(c,i){var y=b-6*(i+1),o=(hs(s+i)-.5)*4;R(g,x-11+o,y-1,22,7,O);R(g,x-10+o,y,20,5,c);R(g,x-10+o,y,20,1,shade(c,1.35));R(g,x-10+o,y+4,20,1,shade(c,.62));for(var k=0;k<4;k++)R(g,x-8+o+k*5,y+1,1,3,shade(c,.8));oval(g,x+9+o,y+2,2,2,shade(c,.75));R(g,x+9+o,y+2,1,1,O)})}
function stamm(g,x,b,n,c,eck){for(var i=0;i<n;i++){var r=i<3?0:i<5?1:2,k=r===0?i:r===1?i-3:0,px=x-8+k*8+r*4,py=b-4-r*6;if(eck){R(g,px-4,py-3,9,7,O);R(g,px-3,py-2,7,5,c);R(g,px-3,py-2,7,1,shade(c,1.35));R(g,px-1,py,3,1,shade(c,.7))}else{oval(g,px,py,4,3.6,O);oval(g,px,py,3,2.8,c);oval(g,px,py,1,1,shade(c,.68));R(g,px-2,py-2,2,1,shade(c,1.3))}}}
function barren(g,x,b,n,c){for(var i=0;i<n;i++){var r=i<2?0:i<3?1:2,px=x-6+(r?r*6:i*12),py=b-5*(r+1);R(g,px-6,py-1,12,6,O);R(g,px-4,py,8,1,shade(c,1.5));R(g,px-5,py+1,10,3,c);R(g,px+3,py+1,2,3,shade(c,.65));R(g,px-3,py+2,3,1,shade(c,1.25))}}
function buendel(g,x,b,c,s){for(var i=0;i<26;i++){var a=(hs(s+i)-.5)*13,l=15+hs(s+i*3)*8;linie(g,x+a*.45,b-1-hs(i)*2,x+a,b-l,shade(c,.7+hs(s+i*7)*.65),1)}R(g,x-5,b-10,10,3,O);R(g,x-4,b-9,8,1,'#cdb27a')}
function topf(g,x,b,c,h){rund(g,x,b-h,h,function(v){return v<.2?3:3+3.4*Math.sin((v-.12)*3.3)},c);R(g,x-4,b-h-1,8,2,shade(c,1.2))}
function haut(g,x,b,c,s,n){for(var i=0;i<n;i++){var y=b-5*(i+1),w=10-i;for(var k=-w;k<w;k++){var h=4+Math.round(hs(s+i*9+(k>>1))*2);R(g,x+k,y-1,1,h+2,O);R(g,x+k,y,1,h,shade(i&1?shade(c,.82):c,.8+ih(k+30,i+s)*.5))}}}
function speere(g,x,b,s){for(var i=0;i<5;i++){var a=(i-2)*2.6;linie(g,x+a*.5,b,x+a,b-25,['#8c6740','#6b4a2c','#7d5834'][i%3],1);R(g,x+a-1,b-29,2,5,'#aeb7b4');R(g,x+a-1,b-29,1,5,'#e2e8e2')}R(g,x-5,b-13,10,3,O);R(g,x-4,b-12,8,1,'#cdb27a')}
function schwerter(g,x,b,n){kiste(g,x,b,18,9,'#7a5a3a',5);for(var i=0;i<n;i++){var a=x-6+i*6;R(g,a-1,b-22,3,13,O);R(g,a,b-21,1,12,'#c9d1ce');R(g,a-2,b-11,5,2,'#b08a3c')}}
function boegen(g,x,b,n){for(var i=0;i<n;i++){var a=x-6+i*7;for(var k=-11;k<=11;k++){var q=Math.round(5*(1-k*k/121));R(g,a+q-1,b-12+k,3,1,O);R(g,a+q,b-12+k,1,1,'#b07a42');if(Math.abs(k)<11)R(g,a-1,b-12+k,1,1,'#ddd0ac')}}}
function rolle(g,x,b,c,n){for(var i=0;i<n;i++){var y=b-4-i*5,r=10-i*2;oval(g,x,y,r,3.6,O);oval(g,x,y,r-1,2.6,c);for(var k=-r+2;k<r-1;k+=3)R(g,x+k,y-1+(k&1),2,1,shade(c,1.3));oval(g,x,y-1,r*.4,1,shade(c,.45))}R(g,x+9,b-3,4,1,shade(c,.9))}
function helmS(g,x,b,c){oval(g,x,b-6,6,6,O);oval(g,x,b-6,5,5,c);oval(g,x-2,b-9,2,2,shade(c,1.4));R(g,x-6,b-4,13,2,shade(c,.6));R(g,x-4,b-2,3,3,shade(c,.8));R(g,x+2,b-2,3,3,shade(c,.6))}
function schildS(g,x,b,c){R(g,x-6,b-20,12,20,O);R(g,x-5,b-19,10,18,c);R(g,x-5,b-19,2,18,shade(c,1.3));R(g,x-5,b-11,10,2,'#c9a640');oval(g,x,b-10,2,2,'#d8c070');R(g,x+2,b-16,2,1,shade(c,.5))}
function tuch(g,x,b,h,s){for(var k=-9;k<9;k++){var y=b-h+Math.round(Math.abs(k)*Math.abs(k)*.06+Math.sin(k*.9+s)*1);R(g,x+k,y-1,1,b-y+1,O);R(g,x+k,y,1,b-y,shade('#a89a7c',1.05+.18*Math.sin(k*1.1+s)-.012*k))}linie(g,x-8,b-6,x+8,b-8,'#6d5230',1)}
function flasche(g,x,b,c,h){R(g,x-3,b-h+4,6,h-4,O);R(g,x-2,b-h+5,4,h-6,c);R(g,x-2,b-h+5,1,h-7,shade(c,1.7));R(g,x-2,b-h,4,5,O);R(g,x-1,b-h+1,2,3,shade(c,1.2));R(g,x-1,b-h-1,2,2,'#b08a58')}
var viele=function(n,f){for(var i=0;i<n;i++)f(i)};
// Ware → Zeichner. Reihen zu dritt: Anzahl im Bild wächst mit dem Bestand
var GETREIDE={wheat:'#c9a85c',barley:'#bfa564',oats:'#c4b078',flour:'#ddd2b4',malt:'#a8793f',salt:'#d5d3c8',sand:'#d0b477','arena-sand':'#c99a62',lime:'#d8d6cc','volcanic-ash':'#77736c',chalk:'#e0ddcf',natron:'#cfcdbb',sulphur:'#cbb83c',charcoal:'#4a4542','wood-ash':'#8c8880',ochre:'#b8772f',sawdust:'#c79f62',peat:'#54402c',clay:'#a8694a',rubble:'#8b8577',wool:'#d8d0bc',feathers:'#dcd8cc',concrete:'#97948a',puls:'#c4a868',nails:'#6f6a62',pepper:'#4f4438',saffron:'#c8682c',madder:'#9a3d32',woad:'#4a6080',bark:'#6f4e30',tools:'#7d7468',meal:'#b79a63','iron-ore':'#7a4c38','copper-ore':'#5f8068','tin-ore':'#8a8c88','silver-ore':'#a0a4a4',horn:'#b8a888',bones:'#d4c9ab'};
var FASS={beer:'#8a5a2c',wine:'#6f3a32',mead:'#9a7034',posca:'#7a5c40',must:'#63404a','salted-rations':'#76583a',tallow:'#8c7a58',lard:'#95845f',glue:'#5f4a32',resin:'#8a5526',fish:'#5f6a66',mackerel:'#56646a',oysters:'#66706a',barrels:'#84592f',water:'#6b5c4a',garum:'#6a4a34',pork:'#7d5238',beef:'#6f4632',mutton:'#775640',meat:'#714a36',offal:'#5d3b30',sausages:'#7d4a34',milk:'#a08a68','goat-milk':'#a8906c',stew:'#6b4b30',honey:'#a8772c'};
var AMPH={'olive-oil':'#a8803c',amphorae:'#b96d3d','fine-wine':'#8a3d34','spiced-wine':'#a0552c',perfume:'#8c6a80','purple-dye':'#6a3a6c','lethe-water':'#58788a','lethe-spring-water':'#6a8a94','bottled-sweat':'#a89a52'};
var KORB={vegetables:['#7f9a3c','#b86a34','#8e3f6a','#c9b23c'],grapes:['#5f3a62','#6f4a74','#4f6a38'],olives:['#5f6a34','#3f3a2c','#7a8440'],fruit:['#b8402e','#c9922e','#93a040'],mushrooms:['#b59a74','#8a6a4c','#d0bd98'],eggs:['#e6d9bd','#d8c49c','#efe6d0'],bread:['#b8803c','#a06a2e','#c9985a'],cheese:['#d8b850','#c9a43c','#e4cc74'],pies:['#b07a3a','#c8934c','#8f5e2a'],'honey-cakes':['#c08a34','#d8a850','#a8722a'],'rotten-fruit':['#5f5a30','#6f4a2c','#4a4a28'],'betting-tokens':['#b8a070','#8a5a3a','#a8884c'],'bone-dice':['#e6dfc8','#d4c9ab','#efe8d4'],'clay-gladiators':['#b96d3d','#a05a30','#c98050'],'bacchant-berries':['#7a2a4a','#5a2040','#8f3a50'],henbane:['#8a8a5a','#6a6a44','#a09a68'],'stuffed-dormice':['#8a5a34','#a06a3c','#6f4526']};
var BALLEN={cloth:['#b8a684','#9c8a68','#c9b998'],linen:['#d4c8a8','#c4b694','#e0d6ba'],'dyed-cloth':['#8c3a34','#3f5f7a','#b88a34'],silk:['#c8b8c8','#a890b0','#d8c8d4'],'silk-robes':['#9a5a7a','#c0a0b4','#7a4a6c'],toga:['#ddd5bf','#cfc5aa','#e6dfca'],'purple-toga':['#6a3a6c','#54305a','#7d4a7e'],'rough-tunic':['#9a8458','#857048','#a8946a'],cloaks:['#6f4a34','#4f5a44','#7a5a3c'],awnings:['#a8402e','#d8caa4','#a8402e'],banners:['#a8322a','#c99a34','#8a2a24'],'seat-cushions':['#8c3a34','#a8803c','#6a3a4c'],yarn:['#c4b48c','#a8946a','#b0745a'],leather:['#8a5a34','#75492a','#9a6a40'],'bloodied-rags':['#b8a890','#8a3a30','#a08c74'],bandages:['#ddd2ba','#cabfa4','#e2dac6'],papyrus:['#cdb888','#b8a274','#d8c698']};
var BARREN={'iron-bars':'#7f8688',copper:'#b87448',bronze:'#a8803c','silver-bars':'#b8c0c2','gold-bars':'#d8a830',bricks:'#a85c3c','roof-tiles':'#b4643e','cut-stone':'#a39d8c',fieldstone:'#8a8678',limestone:'#c0b89e',marble:'#d4d0c6',columns:'#c8c0ac',gravestones:'#8f8d84',soap:'#cfc29a',candles:'#e0d2a8',wax:'#d0a848','gold-dust':'#d8a830','writing-tablets':'#8a5a30'};
var BUND={hay:'#c9a850',flax:'#b0a468',hemp:'#8f8a54',reed:'#a8a05c',lavender:'#8a74a0',herbs:'#6f8a48',flowers:'#c0707a','creeper-leaves':'#5f7a40','selenes-creeper':'#8a9a68','hydra-reeds':'#4f7060',torches:'#8a6236',rope:'#b89a62',firewood:'#7a5632','flower-petals':'#c88a94','victors-wreath':'#7a8a3c',mandrake:'#8a7048','cerberus-root':'#6a4438'};
function wareMalen(g,x,b,id,m,s){if(root.L4WARENBILD&&root.L4WARENBILD.hat(id))return root.L4WARENBILD.malen(g,x,b,id,m,s);      // LH3: ludus/warenbild.js
 var n=m<2?1:m<6?2:m<21?3:m<61?4:5,k=Math.min(n,m),c,w;
 if((c=GETREIDE[id])){if(k>=2)sack(g,x-6,b,14,15,shade(c,.9),s);if(k>=3)sack(g,x+6,b,14,14,shade(c,1.04),s+3);if(k>=4)sack(g,x,b-11,15,13,c,s+5);if(k<2)sack(g,x,b,18,19,c,s);return}
 if((c=FASS[id])){if(k>2){fass(g,x-7,b,c,5);fass(g,x+7,b,shade(c,1.1),5)}else if(k===2){fass(g,x-6,b,c,5);fass(g,x+7,b-1,shade(c,1.08),4)}else fass(g,x,b,c);if(k>3)fass(g,x,b-15,shade(c,.95),5);return}
 if((c=AMPH[id])){viele(Math.min(3,k),function(i){amphore(g,x+(k<2?0:[-7,7,0][i]),b+(i===2?1:0),shade(c,[1,.88,1.1][i]),s+i)});return}
 if((c=KORB[id])){korb(g,x,b,c,s,Math.min(7,Math.max(1,m)));return}
 if((c=BALLEN[id])){ballen(g,x,b,c.slice(0,Math.min(3,k)),s);return}
 if((c=BARREN[id])){barren(g,x,b,Math.min(4,k),c);return}
 if((c=BUND[id])){if(k>2)buendel(g,x-5,b,shade(c,.85),s+9);buendel(g,x+(k>2?3:0),b,c,s);return}
 if(id==='logs'||id==='planks'||id==='beams'){stamm(g,x,b,Math.min(6,m<6?m:m<30?5:6),id==='logs'?'#a87c48':'#c09458',id!=='logs');return}
 if(/hide|furs|mantle/.test(id)){haut(g,x,b,id==='hides'?'#9a6a42':id==='goat-hide'?'#b09a74':'#6f5038',s,Math.min(3,k));return}
 if(id==='gladius'){schwerter(g,x,b,Math.min(3,m));return}if(id==='bows-arrows'){boegen(g,x,b,Math.min(2,m));return}if(id==='whips'||id==='nets'||id==='rope'){rolle(g,x,b,id==='whips'?'#6f4630':id==='nets'?'#8f8462':'#b89a62',Math.min(3,k));return}
 if(/spear|trident/.test(id)){speere(g,x,b,s);return}
 if(id==='shields'){if(k>1)schildS(g,x+5,b,'#4f5f7a');schildS(g,x-(k>1?4:0),b,'#a8402e');return}
 if(id==='helmets'||id==='greaves'){viele(Math.min(3,k),function(i){helmS(g,x+(k<2?0:[-6,6,0][i]),b-(i===2?9:0),i&1?'#a8803c':'#8c979b')});return}
 if(/pottery|lamps|salves|incense/.test(id)){viele(Math.min(3,k),function(i){topf(g,x+(k<2?0:[-7,7,0][i]),b+(i===2?1:0),['#b96d3d','#8f5a3a','#c98a54'][i],[13,11,9][i])});return}
 if(/glass|tears|smoke|dust|opium|hashish|ore$/.test(id)){viele(Math.min(3,k+1),function(i){flasche(g,x+[-6,0,6][i],b,id==='gorgon-dust'||id==='gorgon-ore'?'#5f6f5a':['#6f9a94','#4f7a8a','#8aa86a'][i],[15,18,12][i])});return}
 if(/statue|bust|portrait|mirror|furniture|dummies|coffin|prosthes|peacock|carcass/.test(id)){tuch(g,x,b,id==='coffins'?13:22,s);if(/prosthes/.test(id)){R(g,x+6,b-9,2,9,O);R(g,x+7,b-8,1,8,'#b08a58')}return}
 if(id==='jewellery'||id==='odds'){kiste(g,x,b,18,9,'#7a4a2c',s);R(g,x-9,b-12,18,3,O);w=id==='odds'?['#8a8478','#b08a58','#a8402e','#59646a']:['#e8c050','#c8404a','#6fb0a0','#f4dc80'];viele(8,function(i){R(g,x-8+i*2,b-11-(hs(s+i)*3|0),2,2+(i&1),w[i%4])});return}
 kiste(g,x,b,20,14,'#9a7448',s);if(k>2)kiste(g,x+2,b-15,16,10,'#b08a58',s+4);text(g,'?',x,b-10,5,'#3a2818')}
function kurzName(s,max){s=String(s).toUpperCase().replace(/[^A-Z0-9 &'.-]/g,'');if(kleinB(s)<=max)return s;var w=s.split(' ');if(w.length>1){var l=w[w.length-1].length>2?w[w.length-1]:w[0];if(kleinB(l)<=max)return l;s=l}while(s.length>2&&kleinB(s+'.')>max)s=s.slice(0,-1);return s+'.'}
function menge(m){return m<10000?String(m):Math.floor(m/1000)+'K'}
// Anhänger aus Pappe: Name, darunter die Menge (rot)
function anhaenger(g,x,y,w,art){if(art&&art.eine){var z=kurzName(w.name,art.max)+' ',q=menge(w.n),B=kleinB(z)+kleinB(q)+5;x=Math.round(x-B/2);R(g,x-1,y-1,B+2,9,'#33241a');R(g,x,y,B,7,art.f);R(g,x,y,B,1,shade(art.f,1.12));klein(g,z,x+2,y+1,'#33221a','left');klein(g,q,x+3+kleinB(z),y+1,'#9a2a1c','left');return}
 var a=kurzName(w.name,art&&art.max||27),b=menge(w.n),W=Math.max(kleinB(a),kleinB(b)+6)+4,sc=art&&art.f||'#e9dcb6';x=Math.round(x-W/2);R(g,x-1,y-1,W+2,15,'#33241a');R(g,x,y,W,13,sc);R(g,x,y,W,1,shade(sc,1.12));R(g,x+W-2,y+11,2,2,shade(sc,.72));R(g,x+W/2-1,y-2,2,2,'#5a5048');klein(g,a,x+W/2,y+1,'#33221a');klein(g,b,x+W/2,y+7,'#9a2a1c')}

// ══════ Boden unter den Ständen: Schatten, ausgetretene Stelle, Kram, den einer verloren hat ══════
L4.bodenMaler({id:'mv4-boden',z:2,male:function*(g,x,y,w,h){if(y>1640||y+h<1490)return;
 for(var q of[[130,72,1],[291,66,2],[1010,104,3],[1428,104,4]])for(var yy=1516;yy<1590;yy++){if(yy&1)yield;for(var xx=q[0]-q[1]-14;xx<q[0]+q[1]+14;xx++){var a=(xx-q[0])/q[1],b=(yy-1556)/30,d=a*a+b*b;if(d>1.15)continue;var n=noise(xx*.08+q[2]*9,yy*.12);if(ih(xx,yy)<(1.15-d)*(.25+n*.75)*.62)R(g,xx,yy,1,1,n>.55?'rgba(86,60,32,.5)':'rgba(116,84,48,.42)')}}yield;
 // Goods: Mehlspur zum Nachbarstand, Rattenweg · Souvenirs: Wachs · Stranger: Brandfleck, fremder Sand · Fenced: nasse Stelle, Schleifspur hinters Haus
 var i;for(i=0;i<70;i++)R(g,170+i*.9+hs(i)*6,1566+hs(i*3)*5-i*.04,1+(hs(i*7)*2|0),1,'rgba(236,226,200,.75)');
 for(i=0;i<26;i++)R(g,62+i*5.2,1563+(i&1),1,1,'rgba(50,34,18,.6)');
 for(i=0;i<9;i++)oval(g,252+hs(i)*82,1562+hs(i*3)*5,1+hs(i*5),.8,'#d8c48a');yield;
 for(i=0;i<240;i++){var a=hs(i)*TAU,r=Math.sqrt(hs(i*3));R(g,1010+Math.cos(a)*r*74,1566+Math.sin(a)*r*9,1,1,hs(i*7)>.5?'#e0a860':'#c8783c')}yield;
 for(i=0;i<110;i++){a=hs(i*2)*TAU;r=Math.sqrt(hs(i*5));R(g,921+Math.cos(a)*r*19,1559+Math.sin(a)*r*7,2,1,hs(i)>.4?'#2c231b':'#6a5c4c')}yield;
 for(i=0;i<160;i++){a=hs(i*2+7)*TAU;r=Math.sqrt(hs(i*5+3));R(g,1500+Math.cos(a)*r*24,1566+Math.sin(a)*r*6,2,1,'rgba(62,48,34,.55)')}
 for(i=0;i<52;i++){R(g,1534+i*.35+hs(i),1560-i*1.3,2,1,'rgba(70,48,26,.6)');R(g,1544+i*.35+hs(i*3),1560-i*1.3,2,1,'rgba(70,48,26,.6)')}
 [[1392,1571],[1402,1573]].forEach(function(p){R(g,p[0],p[1],4,2,'#c9c2ae');R(g,p[0]+4,p[1],2,1,'#8d866f')});      // Fischgräten, die einzigen am Stand
}});

// ══════ GOODS: gestrandeter Karren unter Strohdach ══════
var GX0=60,GX1=202,GO='stall-goods';
bild('mv4-goods-hinten',GO,44,FY-126,172,96,HI,function*(g){var x,y,i;
 for(x=GX0+6;x<GX1-4;x++){var fa=.5+.5*Math.sin(x*.23+Math.sin(x*.07)*2);for(y=FY-96;y<HI;y++){var li=.36+(y-FY+96)/62*.44+fa*.13+(ih(x,y)-.5)*.07;g.fillStyle='rgb('+((150*li)|0)+','+((122*li)|0)+','+((78*li)|0)+')';g.fillRect(x,y,1,1)}yield}
 yield;for(i=0;i<40;i++){var sy=FY-94+hs(i)*54,sx=GX0+8+hs(i*3)*124;R(g,sx,sy,3,1,'rgba(60,42,20,.4)')}      // Sackleinen
 yield;zettel(g,164,FY-78,['THUMB','INCL.'],5,{rot:1});brett(g,GX0+6,FY-64,84,4,'#6b4a2c',231);pfosten(g,GX0+2,FY-104,HI+2,5,13,2);pfosten(g,GX1-9,FY-104,HI+2,5,17,-2);al(g,.45,function(){R(g,GX0+4,FY-98,GX1-GX0-8,9,'#120c06')})});
// Karrenkasten als Theke: links ein heiles Rad, rechts Ziegel statt Rad, die Deichsel zeigt in den Himmel
bild('mv4-goods-karren',GO,30,FY-134,196,142,FY,function(g){var i;schatten(g,134,FY-2,74,7,.42);
 linie(g,68,FY-24,40,FY-126,O,5);linie(g,69,FY-24,41,FY-126,'#7d5834',3);linie(g,69,FY-24,41,FY-126,'#a27a4a',1);linie(g,33,FY-118,52,FY-123,O,4);linie(g,34,FY-118,51,FY-122,'#8c6740',2);seil(g,42,FY-122,5,3);
 linie(g,41,FY-112,64,FY-100,'#5d4a2a',1);linie(g,41,FY-113,64,FY-101,'#c9ae76',1);
 R(g,66,FY-13,132,11,'#1c130a');for(i=0;i<3;i++)brett(g,64+[0,-2,1][i],TT+1+i*5,136+[1,2,-2][i],5,['#8f6b41','#7a5632','#966f43'][i],197+i*5);
 [66,108,152,194].forEach(function(q,j){brett(g,q,TT-5+(j&1),4,23,'#6b4a2c',310+j);R(g,q,TT+2,4,2,'#3f3b36');R(g,q+1,TT+2,1,1,'#a39d90')});brett(g,63,TT-2,138,3,'#a88152',222);
 klein(g,'LUDUS & SON',143,TT+3,'#e8d6a2','left');linie(g,141,TT+6,188,TT+5,'#b8402e',1);
 // Ziegel, flacher Stein, ein sehr dickes Buch unter der Achse
 [['#a85c3c',FY-5,22],['#94502f',FY-9,18],['#b4643e',FY-13,20]].forEach(function(z,j){R(g,176+j,z[1]-1,z[2]+2,5,O);R(g,177+j,z[1],z[2],3,z[0]);R(g,177+j,z[1],z[2],1,shade(z[0],1.3));R(g,186+j,z[1],1,3,shade(z[0],.6))});
 R(g,178,FY-17,18,4,O);R(g,179,FY-16,16,2,'#e0d4b0');R(g,179,FY-17,16,1,'#7a2a2e');
 // Rad, steht noch. Eine Nabe mit Lappen
 var cx=84,cy=FY-16,r=15,a;for(i=0;i<8;i++){a=i/8*TAU+.2;linie(g,cx,cy,cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2),O,4);linie(g,cx,cy,cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2),i===6?'#d8ccae':'#86613a',2)}
 for(i=0;i<100;i++){a=i/100*TAU;var ca=Math.cos(a),sa=Math.sin(a),l2=.82+.3*Math.max(0,-ca*.5-sa*.8);R(g,cx+ca*r-.5,cy+sa*r-.5,2,2,shade('#58534c',l2));R(g,cx+ca*(r-2)-.5,cy+sa*(r-2)-.5,2,2,shade('#7a5632',l2))}oval(g,cx,cy,4,4,O);oval(g,cx,cy,3,3,'#8c6740');R(g,cx-1,cy-1,2,2,'#3f3b36');linie(g,cx+2,cy+2,cx+5,cy+9,'#b8402e',2)});
// Strohdach: Lagen aus einzelnen Halmbüscheln, unten ausgefranst, mit Loch und einem Schuh, der darauf liegt
bild('mv4-goods-dach',GO,40,FY-142,182,74,FY+.2,function*(g){var rr=function(k,n){return hs(k*1.7+n*13.1)},i,k;
 for(var x=52;x<212;x++){var o=FY-128+Math.max(0,Math.abs(x-131)-52)*.9,u=FY-88+hs(x*.31|0)*3;R(g,x,o,1,u-o,shade('#8a6a30',.62+ih(x,3)*.2))}yield;
 for(var l=0;l<7;l++){var y0=FY-96-l*5.4,ha=80-l*4.6;al(g,.5,function(){R(g,131-ha,y0+9,2*ha,2,'#2a1c0a')});for(i=0;i<ha*2.4;i++){var px=131-ha+rr(i,l)*2*ha,len=8+rr(i,l+9)*7,sl=(rr(i,l+20)-.5)*2.4+(px-131)*.03,c=['#d9b865','#c49d4a','#e8cd84','#a88038','#b8934a'][(rr(i,l+30)*5)|0],li=1.08-(px-131+ha)/(2*ha)*.28;for(k=0;k<len;k++)R(g,px+sl*k/len,y0+k,1,1,shade(c,(k>len-3?.72:1)*li));if(!(i&15))yield}}
 for(i=0;i<66;i++){px=52+i*2.42;k=3+rr(i,50)*8;for(var q=0;q<k;q++)R(g,px+(rr(i,51)-.5)*q*.3,FY-87+q,1,1,shade('#c49d4a',.95-q*.045));if(!(i&15))yield}
 linie(g,76,FY-129,186,FY-130,'#5d4028',3);for(i=0;i<9;i++)seil(g,80+i*12.5,FY-132,3,2);
 for(i=0;i<60;i++){var a=hs(i)*TAU,r=Math.sqrt(hs(i*3));R(g,182+Math.cos(a)*r*8,FY-108+Math.sin(a)*r*5,2,1,'#2c1e0c')}linie(g,172,FY-110,193,FY-105,'#8c6740',2);      // Loch mit durchgebrochener Latte
 R(g,90,FY-119,11,4,O);R(g,91,FY-118,9,2,'#8a5a30');R(g,91,FY-121,3,3,'#a8703e');R(g,96,FY-121,1,3,'#6a4020')});      // eine Sandale
bild('mv4-goods-vorn',GO,34,FY-100,186,108,FY+.3,function(g){pfosten(g,52,FY-92,FY,5,23,2);pfosten(g,205,FY-92,FY+1,5,29,-3);seil(g,53,FY-84,5,4);seil(g,204,FY-84,5,4);seil(g,52,FY-30,5,2);
 // Fass auf dem Bock, das tropft; darunter der Eimer
 schatten(g,47,FY+2,13,3,.35);zettel(g,38,FY-50,['LEAK','FREE'],5);rund(g,46,FY-35,17,function(v){return 8+Math.sin(v*Math.PI)*2},'#7a5230');[3,12].forEach(function(y){R(g,37,FY-35+y,19,1,'#3f3b36')});R(g,45,FY-21,3,4,'#8a8478');brett(g,37,FY-18,19,3,'#6b4a2c',41);linie(g,39,FY-15,37,FY,'#5d4028',2);linie(g,54,FY-15,56,FY,'#5d4028',2);
 R(g,41,FY-7,11,8,O);R(g,42,FY-6,9,6,'#8c6740');R(g,42,FY-6,9,1,'#73909a');R(g,42,FY-3,9,1,'#3f3b36')});
sperre(40-RAND+8,FY-46,176+2*RAND-16,46);

// ══════ SOUVENIRS: Schrein mit Flügeltüren ══════
var SX=291,S0=246,S1=336,SO='stall-souvenirs',GOLD='#d0a03c',ROT='#7a2530';
function goldleiste(g,x,y,w){R(g,x,y-1,w,4,O);R(g,x,y,w,2,GOLD);R(g,x,y,w,1,'#f0d078');for(var i=0;i<w;i+=7)if(hs(x+i)>.82)R(g,x+i,y,3,2,'#8a6236')}      // Blattgold, stellenweise abgeplatzt
bild('mv4-souv-hinten',SO,S0,FY-96,S1-S0,66,HI,function*(g){for(var x=S0+3;x<S1-3;x++){var f=.5+.5*Math.sin(x*.52);for(var y=FY-94;y<HI;y++){var li=.42+(y-FY+94)/60*.4+f*.24;R(g,x,y,1,1,shade('#8a2a38',li+(ih(x,y)-.5)*.06))}yield}
 brett(g,298,FY-68,34,3,'#7a4a24',71);brett(g,250,FY-72,17,2,'#6a3f20',77);
 // Fläschchen Sand, eine Locke mit Schleife, ein abgebrochenes Stück Klinge unter Glas
 [[253,'#a8402e'],[258,'#b8683c'],[263,'#8a2a22']].forEach(function(f){R(g,f[0]-2,FY-82,5,9,O);R(g,f[0]-1,FY-81,3,7,'#c8d0c4');R(g,f[0]-1,FY-78,3,4,f[1]);R(g,f[0]-1,FY-83,3,2,'#b08a58')});
 al(g,.5,function(){R(g,S0+3,FY-94,S1-S0-6,7,'#140608')})});
bild('mv4-souv-schrein',SO,216,FY-146,152,154,FY,function(g){var i,x,y,w,a;schatten(g,SX+4,FY-1,62,6,.4);
 // Flügeltüren, innen bemalt: Nacht mit Sternen links, Sonne rechts
 [[222,1],[336,-1]].forEach(function(d,n){R(g,d[0],FY-95,24,64,O);R(g,d[0]+1,FY-94,22,62,n?'#8a4a2a':'#2f3f5a');for(y=0;y<62;y++)for(x=0;x<22;x++){if(ih(x+n*40,y)>.86)R(g,d[0]+1+x,FY-94+y,1,1,n?'#9c5a34':'#3c5070')}
  if(n)for(i=0;i<9;i++){var a=-Math.PI*i/8;linie(g,347,FY-72,347+Math.cos(a)*9,FY-72+Math.sin(a)*9,'#c8923a',1)}else for(i=0;i<12;i++)R(g,225+hs(i)*17,FY-92+hs(i*3)*52,1,1,'#e8d48a');
  R(g,d[0]+(n?21:1),FY-94,2,62,n?'#6a3820':'#46597a');R(g,d[0]+1,FY-94,22,2,GOLD);R(g,d[0]+1,FY-34,22,2,GOLD);R(g,n?d[0]-1:d[0]+22,FY-88,3,5,'#3f3b36');R(g,n?d[0]-1:d[0]+22,FY-44,3,5,'#3f3b36')});
 // Sockel: Kassetten, Spruch, Kniebank mit zwei Mulden
 brett(g,S0-2,FY-30,S1-S0+4,28,'#6a2028',81,{ohneNagel:1});[[250,38],[294,38]].forEach(function(q){R(g,q[0],FY-18,q[1],13,'#4a141c');R(g,q[0],FY-18,q[1],1,'#300c12');R(g,q[0],FY-6,q[1],1,'#95404a');R(g,q[0]+q[1]-1,FY-18,1,13,'#95404a')});
 klein(g,'AUTHENTIC.',269,FY-14,'#f0d078');klein(g,'MOSTLY.',313,FY-14,'#f0d078');goldleiste(g,S0-4,FY-25,S1-S0+8);brett(g,S0+8,FY-4,74,4,'#7d5834',85);oval(g,274,FY-3,6,1,'#5a3c20');oval(g,306,FY-3,6,1,'#5a3c20');
 brett(g,S0-6,FY-35,S1-S0+12,5,'#8a4a2c',83);for(x=270;x<312;x++){var l=5+Math.round(Math.sin(x*.5)*1.4);R(g,x,FY-35,1,4+l,shade('#c8b47c',.9+.16*Math.sin(x*.6)));if(x&1)R(g,x,FY-31+l,1,2,GOLD)}      // Altartuch
 // Säulchen
 [S0-1,S1-6].forEach(function(q,n){R(g,q-1,FY-96,9,62,O);for(y=0;y<60;y++){var w=(y+n*4)%12;R(g,q,FY-95+y,7,1,shade(ROT,1.05+(w<2?.5:0)));R(g,q,FY-95+y,2,1,shade(w<2?GOLD:ROT,1.3));R(g,q+5,FY-95+y,2,1,shade(ROT,.6))}R(g,q-2,FY-97,11,4,O);R(g,q-1,FY-96,9,2,GOLD);R(g,q-2,FY-38,11,4,O);R(g,q-1,FY-37,9,2,GOLD)});
 // Fries und Giebel mit ausgefransten Ziegeln; im Giebelfeld ein Lorbeer um ein leeres Loch
 brett(g,S0-8,FY-110,S1-S0+16,14,'#5a1a24',87,{ohneNagel:1});goldleiste(g,S0-10,FY-98,S1-S0+20);text(g,'SOUVENIRS',SX+1,FY-108,9,'#2a0a10');text(g,'SOUVENIRS',SX,FY-109,9,'#f4d884');
 for(y=0;y<27;y++){w=(y+1)*1.95;R(g,SX-w,FY-138+y,2*w,1,y>24?GOLD:'#54202a')}for(i=0;i<22;i++){a=.5+i/21*(TAU-1)+Math.PI/2;var lx=SX+Math.cos(a)*9,ly=FY-121+Math.sin(a)*7;R(g,lx-1,ly-1,3,2,i&1?'#e8c860':'#a87c2c')}oval(g,SX,FY-121,4,3,'#1a080c');klein(g,'YOU',SX,FY-123,'#c8a868');
 [-1,1].forEach(function(q){for(i=0;i<11;i++){if(q>0&&i===6)continue;var px=SX+q*(3+i*5.1),py=FY-141+i*2.62;g.save();g.translate(Math.round(px),Math.round(py));var tw=6+hs(i+q*9)*2|0,c=['#b05a36','#9c4a2c','#c06c42','#8c4028'][(hs(i*3+q)*4)|0];R(g,q>0?-1:-tw,-1,tw+1,6+(hs(i*7+q)*2|0),O);R(g,q>0?0:-tw+1,0,tw-1,4+(hs(i*7+q)*2|0),c);R(g,q>0?0:-tw+1,0,tw-1,1,shade(c,1.35));g.restore()}});
 R(g,SX-4,FY-145,8,6,O);oval(g,SX,FY-143,3,3,GOLD);R(g,SX-2,FY-145,2,1,'#fbe8a0');[S0-10,S1+10].forEach(function(q){R(g,q-3,FY-114,6,6,O);oval(g,q,FY-112,2,2,GOLD);R(g,q-1,FY-113,1,1,'#fbe8a0')});
 // Kiste mit „Originalen“ unten an der Seite
 });
bild('mv4-souv-kram',SO,216,FY-34,40,40,FY+1,function(g){schatten(g,233,FY+1,15,3,.35);brett(g,221,FY-14,26,14,'#8c6740',91);R(g,221,FY-9,26,1,'#5d4028');klein(g,'ELBOWS',234,FY-7,'#f0deb0');[[224,-21,'#d8d2c2'],[231,-24,'#cfc8b6'],[239,-20,'#e0dacb']].forEach(function(b){R(g,b[0]-1,FY+b[1]-1,5,9,O);R(g,b[0],FY+b[1],3,8,b[2]);R(g,b[0]+2,FY+b[1]+3,3,2,b[2])})});
sperre(218-RAND+8,FY-46,144+2*RAND-16,46);

// ══════ THE STRANGER: Rundzelt ══════
var ZX=1010,ZO='stall-stranger',LILA='#5a3a74',TUERKIS='#2f7a78',SAND='#d8b060';
bild('mv4-str-zelt',ZO,ZX-92,FY-160,184,166,FY-30,function*(g){var x,y,i;schatten(g,ZX+6,FY-6,80,9,.4);
 // Wände
 for(y=FY-96;y<FY-8;y++){var v=(y-FY+96)/88,w=66+v*7;for(x=-w;x<=w;x++){var a=Math.asin(Math.max(-1,Math.min(1,x/(w+.1)))),p=(a/Math.PI+.5)*9,k=Math.floor(p),q=p-k,li=1.06-.44*(x+w)/(2*w)-(q<.1?.3:0)+.13*Math.sin(q*9+v*1.6);var yb=FY-8+Math.cos(a)*6;if(y>=yb)continue;var c=k&1?LILA:'#4a3062';if(v>.1&&v<.17||v>.78&&v<.87)c=SAND;R(g,ZX+x,y+Math.cos(a)*4,1,1,shade(c,li+(ih(ZX+x|0,y)-.5)*.08))}yield}
 // Sterne und Monde auf den Wänden
 [[-52,-56],[-44,-34],[-56,-24],[40,-28],[58,-30],[49,-24],[-38,-60],[-50,-76]].forEach(function(s,n){var X=ZX+s[0],Y=FY+s[1];if(n%3===1){oval(g,X,Y,3,3,'#e0bc58');oval(g,X+1,Y-1,2,2,LILA)}else{R(g,X-2,Y,5,1,'#e8c860');R(g,X,Y-2,1,5,'#e8c860')}});
 // Eingang: dunkel, warmes Licht von innen, Perlenschnüre
 for(y=FY-86;y<FY-3;y++){v=(y-FY+86)/83;w=v<.24?25*Math.sqrt(1-Math.pow(1-v/.24,2)):25+v*3;for(x=-w;x<w;x++){var d=Math.hypot(x*.9,(y-FY+46)*.8),gl=Math.max(0,1-d/34);R(g,ZX+x,y,1,1,'rgb('+(24+gl*120|0)+','+(15+gl*66|0)+','+(26+gl*14|0)+')')}R(g,ZX-w-3,y,4,1,shade('#8a5aa0',.8+.3*Math.sin(y*.3)));R(g,ZX+w-1,y,4,1,shade('#6a4284',.8+.3*Math.sin(y*.3+1)));yield}
 // im Zelt: Regal mit Köpfen von Flaschen, ein Vogelkäfig, leer
 brett(g,ZX-23,FY-52,15,2,'#5d4028',5);flasche(g,ZX-19,FY-52,'#6f9a94',11);flasche(g,ZX-13,FY-52,'#a8603c',8);for(i=0;i<5;i++)R(g,ZX+10+i*2,FY-62,1,14,'#a8803c');R(g,ZX+9,FY-63,11,1,'#c9a04c');R(g,ZX+9,FY-48,11,1,'#c9a04c');
 R(g,ZX-35,FY-66,6,42,'rgba(20,10,26,.28)');
 // Abspannung
 [[-1,-92,-72],[1,92,72]].forEach(function(s){linie(g,ZX+s[2],FY-88,ZX+s[1]-s[0]*3,FY-4,'#5d4a2a',1);linie(g,ZX+s[2],FY-89,ZX+s[1]-s[0]*3,FY-5,'#c9ae76',1);R(g,ZX+s[1]-s[0]*4-2,FY-9,4,8,O);R(g,ZX+s[1]-s[0]*4-1,FY-8,2,6,'#8c6740')});
 // Steckbrief an der Zeltwand: das Bild ist herausgerissen
 R(g,ZX+33,FY-70,30,33,'#33241a');R(g,ZX+34,FY-69,28,31,'#dccb9c');klein(g,'WANTED',ZX+48,FY-67,'#8a2418');for(i=0;i<14;i++){var l0=4+hs(i)*3;R(g,ZX+34+l0,FY-60+i,24-l0-hs(i*3)*4,1,shade('#4a3062',.9+ih(i,4)*.2));R(g,ZX+34+l0,FY-60+i,1,1,'#f4ecd0')}klein(g,'HIM.',ZX+48,FY-44,'#33221a')});
bild('mv4-str-teppich',ZO,ZX-60,FY-24,120,28,FY-24,function*(g){for(var y=0;y<20;y++){var sl=(19-y)*.35;for(var x=0;x<108-sl*2;x++){var X=ZX-54+sl+x,u=x/(108-sl*2),c='#8a2f2a';if(y<2||y>17)c=SAND;else if(y<4||y>15)c='#2f4a5a';else if(u<.04||u>.96)c=SAND;else{var m=(((x+y*2)>>2)+((x-y*2+400)>>2))%5;c=m===0?'#c99a44':m===3?'#a8483a':'#8a2f2a'}R(g,X,FY-21+y,1,1,shade(c,.86+ih(X|0,y)*.22))}yield}
 for(x=0;x<20;x++){R(g,ZX-56-(x&1),FY-21+x,2,1,'#e0cc94');R(g,ZX+53+(x&1),FY-21+x,2,1,'#e0cc94')}oval(g,ZX-30,FY-9,5,2,'#5a1a18');R(g,ZX+33,FY-8,7,4,'#3f5f48');R(g,ZX+33,FY-8,7,1,'#e4d4a8')});
bild('mv4-str-seite',ZO,ZX-108,FY-62,40,70,FY+1,function(g){var x=ZX-89,i;      // Dreibein, Feuer, Kessel
 for(i=0;i<9;i++)oval(g,x-13+i*3.2,FY-1+Math.abs(i-4)*-.6,2.4,1.8,i&1?'#7c7a70':'#97948a');linie(g,x-8,FY-2,x+7,FY-5,'#4a3018',3);linie(g,x+8,FY-2,x-7,FY-5,'#5d4028',3);
 linie(g,x-14,FY-1,x,FY-52,O,3);linie(g,x+14,FY-1,x,FY-52,O,3);linie(g,x-14,FY-1,x,FY-52,'#8c6740',1);linie(g,x+14,FY-1,x+1,FY-52,'#7d5834',1);seil(g,x-2,FY-54,4,3);for(i=0;i<6;i++)R(g,x+(i&1),FY-46+i*3,1,2,'#57524a');
 rund(g,x,FY-28,16,function(v){return 5+6*Math.sin((v+.12)*2.6)},'#3d3a38');R(g,x-10,FY-29,20,3,O);R(g,x-9,FY-28,18,1,'#6a6460')});
bild('mv4-str-glas',ZO,ZX+70,FY-60,44,66,FY+1,function(g){var x=ZX+90;schatten(g,x+2,FY+1,14,3,.35);
 brett(g,x-11,FY-22,22,4,'#6a3f2a',15);linie(g,x-9,FY-18,x-11,FY,'#5a3424',2);linie(g,x+8,FY-18,x+10,FY,'#5a3424',2);linie(g,x-9,FY-8,x+9,FY-8,'#4a2a1c',1);for(var i=0;i<7;i++)R(g,x-10+i*3,FY-21,2,1,GOLD);
 R(g,x-8,FY-46,16,24,'rgba(30,50,46,.9)');R(g,x-7,FY-45,14,22,'#7fa898');R(g,x-7,FY-41,14,18,'#9ab87a');R(g,x-6,FY-45,2,21,'#d4e8d0');R(g,x-9,FY-49,18,4,O);R(g,x-8,FY-48,16,2,'#b08a58');
 R(g,x-19,FY-15,38,13,'#33241a');R(g,x-18,FY-14,36,11,'#e6d8b0');klein(g,'NOT MINE.',x,FY-13,'#33221a');klein(g,'ASK HIM.',x,FY-8,'#9a2a1c')});
sperre(ZX-76-RAND,FY-60,152+2*RAND,58);sperre(ZX-106-RAND,FY-16,214+2*RAND,16);

// ══════ FENCED GOODS: Bude unter dem umgedrehten Boot ══════
var FX0=1340,FX1=1516,FO='stall-fenced';
bild('mv4-fen-hinten',FO,FX0-8,FY-98,FX1-FX0+16,66,HI,function*(g){var x,y,i;for(i=0;i<14;i++){var bx=FX0+i*12.6,c=['#5d4a34','#4f4636','#6a5238','#465048'][(hs(i*3)*4)|0];for(x=0;x<13;x++){for(y=FY-94+hs(i)*4;y<HI;y++)R(g,bx+x,y,1,1,shade(c,(x<1?.45:x<2?1.15:.78)+(y-FY+94)/190+(ih(bx+x|0,y)-.5)*.12));yield}}
 R(g,1461,FY-72,17,38,'#120d08');for(i=0;i<4;i++)R(g,1461+hs(i)*3,FY-72+i*9,2+hs(i*3)*3,6,'#4f4636');klein(g,'STAFF',1469,FY-79,'#a89a74');      // Loch in der Rückwand: der Personaleingang
 // Netz mit Korkschwimmern
 al(g,.75,function(){for(x=0;x<84;x+=1)for(y=0;y<40;y++){var s=Math.sin(x/84*Math.PI)*9;if((x+y)%8===0||(x-y+80)%8===0)R(g,FX0+6+x,FY-92+y+s,1,1,'#8f8462')}});for(i=0;i<8;i++){x=FX0+8+i*11;y=FY-53+Math.sin((x-FX0-6)/84*Math.PI)*9;oval(g,x,y,3,2.4,O);oval(g,x,y,2,1.6,i===5?'#a8402e':'#b08a58')}
 brett(g,FX0+4,FY-52,104,3,'#5d4a34',133);al(g,.42,function(){R(g,FX0,FY-96,FX1-FX0,10,'#0c0a08')})});
bild('mv4-fen-tisch',FO,FX0-22,FY-40,FX1-FX0+44,46,FY,function(g){var i,x;schatten(g,1432,FY-1,98,7,.42);al(g,.5,function(){R(g,FX0+8,FY-20,160,18,'#0e0a07')});
 kiste(g,1362,FY-1,28,22,'#6f5a3c',141);klein(g,'OF MARCUS',1363,FY-13,'#d8c8a0');linie(g,1348,FY-10,1378,FY-12,'#3a2818',1);kiste(g,1496,FY-1,26,22,'#7a5a3a',147);klein(g,'GIFT',1496,FY-13,'#d8c8a0');
 // Theke: eine Haustür mit Klopfer, Hausnummer und Spion
 brett(g,FX0-4,TT-4,FX1-FX0+8,9,'#3f5f58',151,{ohneNagel:1});R(g,FX0-4,TT+3,FX1-FX0+8,2,'#253a36');[[1352,40],[1398,40],[1460,44]].forEach(function(q){R(g,q[0],TT-2,q[1],4,'#34504a');R(g,q[0],TT-2,q[1],1,'#22352f');R(g,q[0],TT+1,q[1],1,'#5d8078')});
 R(g,1445,TT-2,6,5,'#3f3b36');oval(g,1448,TT+6,4,4,'#22201d');oval(g,1448,TT+6,3,3,'#b08a3c');oval(g,1448,TT+6,1.6,1.6,'#120d08');klein(g,'XIV',1390,TT+7,'#c9b27a');for(i=0;i<3;i++){R(g,FX1-6,TT-3+i*3,5,2,'#8a8478')}});      // Scharniere sind noch dran
// Das Boot: Klinkerplanken, Teerflicken, Name steht auf dem Kopf
function bootUnten(u){return FY-84+4*Math.pow(Math.abs(2*u-1),3)-(u>.9?(u-.9)*70:0)}
function bootOben(u){var e=Math.abs(2*u-1.02);return bootUnten(u)-47*Math.pow(Math.max(0,1-Math.pow(Math.min(1,e),3.4)),.62)-2}
bild('mv4-fen-boot',FO,1312,FY-142,228,66,FY+.2,function*(g){var x0=1318,w=216,x,y,i;for(x=0;x<w;x++){var u=x/w,yu=bootUnten(u),yo=bootOben(u);R(g,x0+x,yo-1,1,yu-yo+2,O);for(y=Math.round(yo);y<yu;y++){var v=(y-yo)/(yu-yo||1),s=v*6,k=Math.floor(s),q=s-k,c=['#6a5a44','#746248','#5f5240','#6d5c46','#3f6a70','#356068'][k]||'#356068',li=.72+v*.16+.34*Math.sin(v*2.4)+(q<.2?.24:q>.86?-.34:0)-.14*u+(ih(x,y)-.5)*.1;
   if(k>3&&noise(x*.09,y*.2)>.58)c='#6a5a44';if(k<3&&noise(x*.05+7,y*.12)>.68)c='#5d6a48';var st=(x+k*37)%61;if(st===0)li*=.5;if(st===2||st===59)if(q>.4&&q<.65)li*=.55;R(g,x0+x,y,1,1,shade(c,li))}yield}
 yield;[[1372,FY-118,13,8],[1462,FY-110,16,9],[1421,FY-124,8,5]].forEach(function(f,j){for(i=0;i<90;i++){var a=hs(i+j*100)*TAU,r=Math.sqrt(hs(i*3+j));R(g,f[0]+Math.cos(a)*r*f[2],f[1]+Math.sin(a)*r*f[3],3,2,j===1?'#231d18':'#2a231c')}R(g,f[0]-4,f[1]-3,5,1,'#57504a')});
 yield;brett(g,1396,FY-112,24,12,'#a3763f',161);R(g,1398,FY-110,1,1,O);R(g,1417,FY-103,1,1,O);      // ein Brett über dem Leck
 g.save();g.translate(1398,FY-90);g.rotate(Math.PI);klein(g,'UNSINKABLE II',0,-2,'#e8dcb8');g.restore();
 for(i=0;i<40;i++){x=1326+i*5.1;u=(x-x0)/w;if(u<.96&&hs(i)>.4){var l=2+hs(i*3)*6;for(y=0;y<l;y++)R(g,x+Math.sin(y)*.5,bootUnten(u)+y,1,1,y>l-2?'#7a8a50':'#54663c')}}      // Algen am Rand
 R(g,1412,FY-139,10,4,'#33291e');R(g,1404,FY-137,34,2,'#54462f')});
bild('mv4-fen-vorn',FO,1312,FY-92,232,100,FY+.3,function(g){linie(g,1333,FY-84,1331,FY,O,6);linie(g,1334,FY-84,1332,FY-1,'#8c6740',4);linie(g,1334,FY-84,1332,FY-1,'#b48a56',1);R(g,1327,FY-20,11,20,O);R(g,1328,FY-19,9,18,'#7d5834');R(g,1328,FY-19,2,18,'#b48a56');R(g,1332,FY-19,1,18,'#5d4028');      // ein Ruder als Pfosten
 pfosten(g,1521,FY-82,FY,6,61,3);seil(g,1520,FY-76,7,4);seil(g,1331,FY-80,6,3);
 // Fass „FISH“, aus dem Griffe ragen
 schatten(g,1350,FY+4,17,3,.3);[[1343,-31,'#6b3f22'],[1349,-36,'#8a8270'],[1354,-32,'#7a2a2e'],[1358,-29,'#5d4028']].forEach(function(h,i){linie(g,h[0],FY-14,h[0]+(i-1),FY+h[1],O,3);linie(g,h[0],FY-14,h[0]+(i-1),FY+h[1],h[2],2);R(g,h[0]+i-4,FY+h[1]+8,7,2,'#b08a3c')});rund(g,1350,FY-21,23,function(v){return 10+Math.sin(v*Math.PI)*2.4},'#5f6a5c');[4,17].forEach(function(y){R(g,1338,FY-21+y,25,2,'#3f3b36')});klein(g,'FISH',1350,FY-12,'#e8dcb8')});
sperre(1322-RAND+8,FY-46,212+2*RAND-16,46);

// ══════ Ware auf den Plätzen ══════ [x, Fuß y, Schild y, Ebene]
var LEER={b:0,t:0};
var PL_G=[[76,TT-1,TT+3,0],[101,TT-1,TT+3,0],[126,TT-1,TT+3,0],[112,FY+5,FY+8,1],[150,FY+5,FY+8,1],[82,FY-64,FY-62,2],[125,FY-64,FY-62,2]],
 PL_F=[[1376,TT-4,TT+1,0],[1404,TT-4,TT+1,0],[1432,TT-4,TT+1,0],[1494,TT-4,TT+1,0],[1392,FY+7,FY+10,1],[1428,FY+7,FY+10,1],[1464,FY+7,FY+10,1]],
 PL_S=[[966,FY-3,FY+1,0],[1052,FY-3,FY+1,0],[991,FY-1,FY+2,0],[1030,FY-1,FY+2,0]];
var LAGER=null,WG=[],WF=[],BILDER={};
// Die wertvollsten Sorten; was schon liegt, behält seinen Platz
function waehle(alt,L,n){var da={},neu=[],i;L=L.slice().sort(function(a,b){return b.gold-a.gold||(a.id<b.id?-1:1)}).slice(0,n);L.forEach(function(w){da[w.id]=w});for(i=0;i<n;i++){var a=alt[i];neu.push(a&&da[a.id]||null);if(neu[i])delete da[a.id]}
 L.forEach(function(w){if(!da[w.id])return;for(i=0;i<n;i++)if(!neu[i]){neu[i]=w;break}});return neu}
function warenTeil(d,beute){return(d&&d.waren||[]).map(function(w){var b=Math.min(w.m,w.b==null?w.m:w.b),n=beute?b:w.m-b;return{id:w.id,name:w.name,n:n,gold:w.m?Math.round(w.g*n/w.m):0,stueck:w.stueck}}).filter(function(w){return w.n>0})}
function wareBild(id,ort,x,y,w,h,fy,W,P,eb,f){var L=[];W.forEach(function(q,i){if(q&&P[i][3]===eb)L.push([q,P[i],i])});if(!L.length){L4.entferne(id);delete BILDER[id];return}var c=leinwand(w,h),g=c.getContext('2d');g.translate(-x,-y);
 L.forEach(function(e){al(g,.3,function(){oval(g,e[1][0],e[1][1]-1,12,2,'#1d160c')});wareMalen(g,e[1][0],e[1][1],e[0].id,e[0].n,e[2]*7+3)});L.forEach(function(e){anhaenger(g,e[1][0],e[1][2],e[0],f)});
 L4.bild({id:id,ort:ort,x:x,y:y,w:w,h:h,fy:fy,img:c});BILDER[id]=1}
function lagerDa(d){if(!d)return;var s=JSON.stringify(d.waren);LAGER=d;if(lagerDa.s===s)return;lagerDa.s=s;WG=waehle(WG,warenTeil(d,false),7);WF=waehle(WF,warenTeil(d,true),7);
 wareBild('mv4-goods-w0',GO,56,FY-62,150,62,FY+.1,WG,PL_G,0,{f:'#e0cf9e',max:22});wareBild('mv4-goods-w1',GO,92,FY-30,80,54,FY+5,WG,PL_G,1,{f:'#e9dcb6',max:34});wareBild('mv4-goods-w2',GO,58,FY-96,96,56,HI+.1,WG,PL_G,2,{f:'#d4c290',max:28,eine:1});
 wareBild('mv4-fen-w0',FO,1356,FY-66,160,62,FY+.1,WF,PL_F,0,{f:'#b9c0ae',max:24});wareBild('mv4-fen-w1',FO,1372,FY-30,114,56,FY+7,WF,PL_F,1,{f:'#b9c0ae',max:32})}

// ── Souvenirs: drei Plätze für Waffen mit Geschichte ──
var SOUV=[null,null,null],SB={},SLAEUFT=false;
function geschichte(s){return(s.stufe|0)>0||(s.kills|0)>0||!!s.name||!!(s.tr&&s.tr.length)}      // MV6: auch, was eigene Kämpfer in einen Kampf trugen (Fanware)
function rang(s){return(s.name?1000:0)+(s.stufe|0)*100+Math.min(99,s.kills|0)}
// Für kunden.js: welche Stücke hier ausliegen. frei = Kennungen, die gerade ein Kunde bekommt (liegen für ihn auf dem Tisch von Arms), fest = Stücke, die gerade ein Fan hier am Schrein bekommt
function nimmt(ware,frei,fest){var L=(fest||[]).concat(ware.filter(function(s){return geschichte(s)&&frei.indexOf(s.id)<0}).sort(function(a,b){return rang(b)-rang(a)||(a.id<b.id?-1:1)})).slice(0,3),da={},M={},alt=SOUV.map(function(s){return s?s.id+':'+s.kills:''}).join(),i;
 L.forEach(function(s){da[s.id]=s;M[s.id]=1});var neu=SOUV.map(function(s){var q=s&&da[s.id]||null;if(q)delete da[s.id];return q});L.forEach(function(s){if(!da[s.id])return;for(i=0;i<3;i++)if(!neu[i]){neu[i]=s;break}});SOUV=neu;
 if(alt!==SOUV.map(function(s){return s?s.id+':'+s.kills:''}).join()){souvMalen();souvHolen()}return M}
function sKey(s){var z=s.zustand==null?100:s.zustand;return[s.kind,s.def,s.q|0,s.mat||'metal',z>=60?0:z>=25?1:2,Math.min(5,s.stufe|0)].join('|')+(s.modell?'|'+s.modell:'')}
function frage(a,w){return WZ.frage(a,w)}
function souvHolen(){if(SLAEUFT)return;var L=SOUV.filter(function(s){return s&&SB[sKey(s)]===undefined});if(!L.length)return;SLAEUFT=true;if(Object.keys(SB).length>40)SB={};
 frage('waffenbild',{stuecke:L.map(function(s){return{kind:s.kind,def:s.def,q:s.q|0,mat:s.mat||'metal',zustand:(s.zustand==null?100:s.zustand)/100,stufe:s.stufe|0,modell:s.modell}}),hoch:1}).then(function(r){L.forEach(function(s){var q=r.teile[sKey(s)];if(!q){SB[sKey(s)]=null;return}var c=leinwand(q.w,q.h);c.getContext('2d').drawImage(r.bild,q.x,q.y,q.w,q.h,0,0,q.w,q.h);SB[sKey(s)]=c});if(r.bild.close)r.bild.close()},
  function(e){L.forEach(function(s){SB[sKey(s)]=null});E.fehler=String(e&&e.message||e)}).then(function(){SLAEUFT=false;souvMalen();souvHolen()})}
function souvMalen(){if(!SOUV.some(Boolean)){L4.entferne('mv4-souv-ware');return}var x0=214,y0=FY-100,c=leinwand(154,100),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(-x0,-y0);
 SOUV.forEach(function(s,i){if(!s)return;var b=SB[sKey(s)],x=[234,348,312][i];
  if(i<2){al(g,.35,function(){R(g,x-5,FY-88,12,46,'#0c0808')});if(b){var h=Math.min(52,b.height);g.drawImage(b,0,0,b.width,h,x-Math.round(b.width/2),FY-91,b.width,h)}R(g,x-5,FY-92,10,2,GOLD);R(g,x-11,FY-46,22,9,'#33241a');R(g,x-10,FY-45,20,7,'#f0e4c0');klein(g,s.kills?menge(s.kills):'OLD',x-3,FY-44,'#9a2a1c');oval(g,x+6,FY-42,2,2,'#a8202a');R(g,x+5,FY-40,1,3,'#a8202a');R(g,x+7,FY-40,1,3,'#a8202a')}
  else{oval(g,x,FY-37,17,3,O);oval(g,x,FY-38,16,3,'#5a2a5c');R(g,x-13,FY-40,10,1,'#8a5a8c');if(b){if(s.kind==='weapon'){g.save();g.translate(x-Math.round(Math.min(40,b.height)/2),FY-39);g.rotate(-Math.PI/2);g.drawImage(b,0,0,b.width,Math.min(40,b.height));g.restore()}else g.drawImage(b,x-Math.round(b.width/2),FY-39-b.height)}}});
 L4.bild({id:'mv4-souv-ware',ort:SO,x:x0,y:y0,w:154,h:100,fy:FY+.1,img:c})}

// ══════ Bewegliche Teile vorzeichnen ══════
var WIMPEL=null,PLANE=null,VORHANG=null,SCHG=null,SCHF=[],SCHZ=null,FISCH=null,RATTE=null,KESSEL=null,FAHNE=null,SACKB=null,GEBISS=null,WAAGE=null,PN=4;
bau.push(function(){SCHG=blatt(104,40);var g=SCHG.getContext('2d');schild(g,50,2,'GOODS',14,{farbe:'#946d42',s:5,w:66,h:6});schild(g,52,23,'Fell Off Our Own Cart',5,{farbe:'#b08a58',s:8,w:90,h:6,schief:.02});R(g,26,20,1,5,'#3a3430');R(g,78,20,1,5,'#3a3430')});
bau.push(function(){[0,1].forEach(function(k){var c=blatt(124,36),g=c.getContext('2d');if(k){schild(g,62,2,'FISH',18,{farbe:'#6f8a88',s:12,w:78,h:7});schild(g,62,24,'Smells Legal.',5,{farbe:'#5a7270',s:13,w:64,h:6})}else{schild(g,62,1,'FENCED GOODS',11,{farbe:'#4f4a40',s:15,w:110,h:7});schild(g,62,20,'No Questions. No Receipts.',5,{farbe:'#6a6252',s:17,w:110,h:6})}SCHF.push(c)})});
bau.push(function(){SCHZ=blatt(120,36);var g=SCHZ.getContext('2d');schild(g,59,4,'THE STRANGER',9,{farbe:'#5f3f30',s:21,w:82,h:6,hell:'#f0d078'});schild(g,59,21,'Here Today. Wanted Tomorrow.',5,{farbe:'#7a5a44',s:24,w:118,h:6})});
// Wimpelkette des Schreins: 4 Windbilder
bau.push(function*(){WIMPEL=blatt(150*PN,44);var g=WIMPEL.getContext('2d');for(var k=0;k<PN;k++)for(var s=-1;s<2;s+=2)for(var i=0;i<=62;i++){if(!(i&15))yield;var u=i/62,x=k*150+75+s*(5+u*64),y=5+u*20+Math.sin(u*Math.PI)*(7+Math.sin(k/PN*TAU)*1);R(g,x,y,1,1,'#c9ae76');if(i%10===5){var c=['#a8322a','#d0a03c','#e6dcc0','#54305a'][((i/10|0)+(s>0?1:0))%4],f=Math.sin(k/PN*TAU+i)*2;for(var h=0;h<9;h++){var w=4*(1-h/9);R(g,x-w+f*h/9,y+h+1,2*w+1,1,shade(c,1.12-h*.05))}}}});
// Öltuch der Hehlerbude: 3 Windbilder, wird beim Herunterlassen in der Höhe gezogen
bau.push(function*(){PLANE=blatt(180*3,62);var g=PLANE.getContext('2d');for(var k=0;k<3;k++)for(var x=0;x<180;x++){var l=56+Math.round(Math.sin(x*.11+k)*1.6+hs((x>>2)+3)*4);for(var y=0;y<l;y++){if(y===30)yield;var c=y%22<1?'#3a4438':'#667058',li=.96+.17*Math.sin(x*.2+k*1.3+y*.02)-.1*(x/180)+(ih(x,y)-.5)*.09;if(x>28&&x<54&&y>18&&y<40){c='#7d6a48';if(x<30||x>52||y<20||y>38)li=(x+y)&2?1.5:.7}if(noise(x*.07+20,y*.08)>.66)li*=.8;if(y>l-3)li*=.6;R(g,k*180+x,y,1,1,shade(c,li))}yield}
 for(k=0;k<3;k++){klein(g,'CLOSED.',k*180+104,20,'#d8d0b0');klein(g,'ALSO OPEN.',k*180+112,28,'#d8d0b0');klein(g,'GO AWAY.',k*180+107,36,'#d8d0b0')}});
bau.push(function*(){VORHANG=blatt(62,86);var g=VORHANG.getContext('2d');for(var x=0;x<62;x++){var h=Math.sqrt(Math.max(0,1-Math.pow((x-31)/32,2))),o=20*(1-h);for(var y=Math.round(o);y<84+Math.sin(x*.8);y++){var c=y>70&&y<75?SAND:x<31?'#6f4488':'#62397c';R(g,x,y,1,1,shade(c,.94+.26*Math.sin(x*.75)-(Math.abs(x-31)<1.2?.4:0)+(ih(x,y)-.5)*.07))}yield}R(g,12,32,39,17,'#33241a');R(g,13,33,37,15,'#e6d8b0');klein(g,'BACK',32,34,'#33221a');klein(g,'YESTERDAY',32,41,'#9a2a1c')});
bau.push(function(){FAHNE=blatt(26*4,16);var g=FAHNE.getContext('2d');for(var k=0;k<4;k++)for(var x=0;x<22;x++){var f=Math.sin(x*.4-k/4*TAU)*(x/22)*2.6,h=8*(1-x/26);for(var y=-h/2;y<h/2+1;y++)R(g,k*26+x,8+y+f,1,1,shade(x>15?SAND:TUERKIS,1.05+.2*Math.sin(x*.4-k/4*TAU)))}});
bau.push(function(){FISCH=blatt(34,30);var g=FISCH.getContext('2d');R(g,16,0,1,8,'#c9ae76');oval(g,15,15,11,6,O);oval(g,15,15,10,5,'#8fa09a');oval(g,14,13,7,2,'#b8c6bc');R(g,25,9,2,13,O);R(g,27,8,3,15,O);R(g,27,9,2,13,'#748680');R(g,7,13,2,2,'#1d1a17');R(g,12,12,1,7,'#5f7068');klein(g,'1 G',17,17,'#33221a');R(g,4,16,3,1,'#5a3a34')});      // Holzfisch, der einzige Fisch
bau.push(function(){RATTE=blatt(40,7);var g=RATTE.getContext('2d');for(var f=0;f<4;f++){g.save();if(f>1){g.translate(f*10+10,0);g.scale(-1,1)}else g.translate(f*10,0);var l=f&1;R(g,2,2,5,3,'#4a3f3a');R(g,3,1,3,1,'#5d504a');R(g,6,2,2,2,'#4a3f3a');R(g,7,3,1,1,'#120e0c');R(g,6,1,1,1,'#8a6e66');R(g,0,4,2,1,'#8a6e66');R(g,2+l,5,1,1,'#241e1c');R(g,5-l,5,1,1,'#241e1c');g.restore()}});
bau.push(function(){SACKB=blatt(24,26);var g=SACKB.getContext('2d');sack(g,12,25,17,20,'#b39a64',4);klein(g,'TRY',12,14,'#3a2818')});
// Gebiss im Glas: zu und auf
bau.push(function(){GEBISS=blatt(30,20);var g=GEBISS.getContext('2d');for(var k=0;k<2;k++){var x=k*15;R(g,x+1,2,13,17,O);R(g,x+2,3,11,15,'#8fb4ac');R(g,x+2,3,2,14,'#d8ece4');R(g,x+2,0,11,3,O);R(g,x+3,1,9,1,'#b08a58');R(g,x+4,8-k,8,2,'#c0605c');R(g,x+4,14+k,8,2,'#b0504e');for(var i=0;i<4;i++){R(g,x+4+i*2,10-k,1,2,'#f6f0dc');R(g,x+5+i*2,12+k,1,2,'#f6f0dc')}}});
// Laternen: warm, warm, grünlich (Hehler sparen am Öl)
var LAMPEN=[],LORT=[[205,FY-80,FY+.45,'#ffcf6a','#f0bf52'],[ZX+78,FY-88,FY-11.6,'#ffb060','#f0a040'],[1331,FY-82,FY+.45,'#a8e08a','#9cc860']];
LORT.forEach(function(l){bau.push(function(){var c=blatt(26,32),g=c.getContext('2d');R(g,12,0,1,6,'#3a3430');for(var r=10;r>3;r-=2)al(g,.1,function(){oval(g,12,16,r,r,l[3])});R(g,8,6,9,2,'#221e19');R(g,7,8,11,13,'#221e19');R(g,9,9,7,11,shade(l[4],.8));R(g,10,11,5,8,l[4]);R(g,11,13,3,5,'#fff6cc');R(g,12,9,1,12,'#221e19');R(g,8,21,9,2,'#3d372e');LAMPEN.push(c)})});
bau.push(function(){WAAGE=blatt(16,12);var g=WAAGE.getContext('2d');linie(g,7,0,2,6,'#8a8478',1);linie(g,7,0,13,6,'#8a8478',1);R(g,0,6,16,2,O);R(g,1,7,14,2,'#b08a3c');R(g,3,9,10,1,'#7a5c28')});

// ══════ Leute ══════ echte 1.0-Figuren, vorgezeichnet im Kampfkern
var VERA={id:'vera',fy:TT,x:272,x0:272,dir:0,ue:'polieren',o:{name:'Vera Falsa',age:49,h:164,w:68,fat:22,ap:{skin:'#d0a078',shade:'#93694a',hair:'#8f8a86',style:1,beard:0,cloth:'#6a3a54'}}},
 GURGES={id:'gurges',fy:TT,x:154,x0:154,dir:0,ue:'polieren',o:{name:'Gurges',age:45,h:176,w:118,fat:44,ap:{skin:'#b98056',shade:'#7d5237',hair:'#2a211c',style:0,beard:2,cloth:'#9a7a3c'}}},
 NEMO={id:'nemo',fy:TT+4,x:1458,x0:1458,dir:1,o:{name:'Nobody'}},LEUTE=[VERA,GURGES,NEMO];LEUTE.forEach(function(p){p.pose='stehen';p.t=hs(p.x)*4;p.b=0;p.fig=null});
var FREMD={st:'weg',b:null,v:null,p:1,waren:[],n:0,x:0,fy:0,dir:0,col:8,fig:null,d:0,pf:null,t:0,leer:null};      // p: Vorhang 1 = zu, n: Stücke auf dem Teppich
function holen(){if(E.holt||E.figuren)return;E.holt=true;var gs=[VERA,GURGES].map(function(p,i){return{id:i+1,g:WZ.person('mv4-'+p.id,p.o)}}),K=root.AT3KUNDEN;if(K&&K.LOOK&&!K.LOOK.mv4nemo)K.LOOK.mv4nemo={h:169,w:63,age:47,cloth:'#4a3a44',kopf:'kapuze',farbe:['#6e4636','#96644c']};
 Promise.all([frage('ludusbild',{gs:gs.concat(K?[]:[{id:3,g:WZ.person('mv4-nemo',{name:'Nobody',age:47,h:169,w:63,ap:{skin:'#a97851',shade:'#735036',hair:'#2e2a33',style:0,beard:3,cloth:'#3c4038'}})}])}),frage('uebungsbild',{gs:gs.map(function(g,i){return{id:i+1,g:g.g,uebung:LEUTE[i].ue,dir:0}})}),K?K.streifen({art:'mv4nemo',name:'Nobody',kauft:[]},null):null]).then(function(r){
  [VERA,GURGES].forEach(function(p,i){p.grund=r[0].bilder[i];p.ueb=r[1].bilder[i];if(!p.grund||!p.ueb)throw new Error('Figur '+p.id)});NEMO.grund=r[2]||r[0].bilder[2];
  [VERA,GURGES].forEach(figAn);E.figuren=true;E.holt=false;nemoAn()},function(e){E.holt=false;E.fehler=String(e&&e.message||e);E.wieder=jetzt()+4000})['catch'](function(e){E.holt=false;E.fehler=String(e&&e.message||e);E.wieder=jetzt()+1e9})}
function figAn(p){p.fig=L4.figur({id:'mv4-'+p.id,art:'markt',x:p.x,y:p.fy,fy:p.fy,bw:34,bh:74,unten:4,tw:13,th:54,male:function(g){figMalen(g,p)},tippen:function(){ansicht(p===VERA?'souvenirs':p===GURGES?'goods':'fenced')}})}
function nemoAn(){var auf=offenF();if(!NEMO.grund)return;if(auf&&!NEMO.fig)figAn(NEMO);else if(!auf&&NEMO.fig&&PF.p>.97){L4.entferne(NEMO.fig.id);NEMO.fig=null}}
function figMalen(g,p){var b=p.grund,c=p.pose==='gehen'?Math.floor((p.weg||0)/4.2)&7:p.pose==='umschauen'?(p.t%2<1?10:11):8,z=p.dir,k=1;if(p.pose==='tun'&&p.ueb){b=p.ueb;c=p.b;z=0;k=b.k||1}if(!b)return;g.drawImage(b.bild,c*b.cw,z*b.ch,b.cw,b.ch,p.fig.x-b.ax*k,p.fig.fy-b.ay*k,b.cw*k,b.ch*k)}
function bildVon(p,dt,tempo){p.t+=dt*tempo;var d=p.ueb.dauer,s=p.t*1000,g=0,i;for(i=0;i<d.length;i++)g+=d[i];s%=g;for(i=0;i<d.length-1&&s>=d[i];i++)s-=d[i];p.b=i}

// ── Sprüche ── immer nur einer am ganzen neuen Markt zugleich
var zuletzt={},ZN=20261216;function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}      // nur Darstellung, kein Spielzufall
function spruch(k){var A=TX&&TX[k];return A?G0.stapel(zuletzt,k,A,zf):''}
var REDE=0,BLASE=null;function sage(f,s,ms){if(!s||!L4.zeige||!f||UHR<REDE||!sichtbar(f.x))return;if(BLASE)L4.zeige(BLASE,null);BLASE={x:Math.round(f.x),y:Math.round(f.fy-MASS-9)};L4.zeige(BLASE,s,{ms:ms||2600,wer:L4.sprecher&&L4.sprecher(f,function(){return{x:f.x,y:f.fy-MASS-9}})});REDE=UHR+(ms||2600)/1000+1.5}
function sichtbar(x){var c=L4.kamera();return c.z>.5&&Math.abs(x-c.x)<c.cw/2/c.z+40}

// ══════ Bewegung ══════
var UHR=0,TEIL=[],TN=0;for(var ti=0;ti<24;ti++)TEIL.push({an:false,x:0,y:0,vx:0,vy:0,b:0,t:0,l:0,c:'',g:0,r:1,o:0});
function wirf(x,y,n,art,b){for(var i=0;i<n;i++){var q=TEIL[TN=(TN+1)%24];q.an=true;q.t=0;q.b=b||FY+4;q.x=x+(zf()-.5)*6;q.y=y;if(art==='dampf'){q.vx=3+zf()*4;q.vy=-11-zf()*6;q.l=1.5+zf()*.8;q.c='#e6e2d4';q.g=0;q.r=3;q.o=0}else if(art==='staub'){q.vx=(zf()-.5)*26;q.vy=-5-zf()*6;q.l=.7+zf()*.5;q.c='#e0d0a4';q.g=0;q.r=2;q.o=1}else if(art==='funke'){q.vx=(zf()-.5)*9;q.vy=-20-zf()*14;q.l=.5+zf()*.5;q.c='#f6b040';q.g=0;q.r=1;q.o=0}else if(art==='blatt'){q.vx=14+zf()*8;q.vy=-16;q.l=3.4;q.c='#f0e4c0';q.g=9;q.r=5;q.o=2}else{q.vx=(zf()-.5)*20;q.vy=-14;q.l=.6;q.c='#9ab8c0';q.g=90;q.r=1;q.o=1}}}
var WA={a:0,v:0,z:'ruhe',t:2.5,n:0},SK={h:1,z:0,t:6},TR={y:-1,t:.6,ring:9},RA={t:-5,kaese:false},PV={n:2,t:3,z:'schreiben',weg:0},PF={p:1,v:0,ziel:1,z:'auf',t:7,n:0,flip:0,schild:1,fass:0,ft:5},NA={t:3,z:0};
function offenF(){return !G0.leben.nacht.fenced&&WF.some(Boolean)}
// Feder: x bewegt sich mit Gewicht zum Ziel und schwingt nach
function feder(o,x,v,ziel,k,d,dt){o[v]+=((ziel-o[x])*k-o[v]*d)*dt;o[x]+=o[v]*dt}
function goodsSchritt(dt){var p=GURGES,W=WA;W.t-=dt;
 if(G0.leben.lehen.gurges){p.t+=dt;W.z='ruhe';W.t=1.5}      // MV11: spielt gerade in einer Szene
 else if(W.z==='ruhe'){p.pose='umschauen';p.t+=dt*.7;if(W.t<=0){W.z='wiegen';W.t=3.6;p.t=0}}
 else if(W.z==='wiegen'){p.pose='tun';bildVon(p,dt,.55);if(W.t<=0){W.z='zeigen';W.t=3.4;W.v+=3.4;sage(p.fig,spruch('gurges'),2900)}}      // lässt los, die Schale schnellt hoch
 else{p.pose='stehen';if(W.t<=0){W.z='ruhe';W.t=2+zf()*6}}
 feder(W,'a','v',W.z==='wiegen'?-.3+.035*pend(UHR*5):.1,34,W.z==='wiegen'?7:2.1,dt);
 // Sack sackt nach, der Händler merkt nichts
 SK.t-=dt;if(SK.t<=0){SK.t=9+zf()*8;SK.z=1;wirf(211,FY-3,4,'staub')}SK.h+=((SK.z?.8:1)-SK.h)*Math.min(1,dt*(SK.z?14:.25));if(SK.z&&SK.h<.815)SK.z=0;
 // Tropfen
 TR.ring+=dt;if(TR.y<0){TR.t-=dt;if(TR.t<=0){TR.y=0;TR.v=0}}else{TR.v+=240*dt;TR.y+=TR.v*dt;if(TR.y>11){TR.y=-1;TR.t=.9+zf()*1.4;TR.ring=0}}
 // Ratte kauft ein: hin, zugreifen, mit dem Käse zurück, alle 13 bis 22 Sekunden
 RA.t+=dt;if(RA.t>4.4)RA.t=-13-zf()*9}
// Ein Fan steht am Schrein (kunden.js): Sie wendet sich ihm zu; das Gespräch führt feilschszene.js
function fanDa(){var K=root.AT3KUNDEN;return !!(K&&K.schrein&&K.leute().some(function(q){return q.fig&&q.st==='zahlt'&&K.amSchrein(q)}))}
function veraDa(){return VERA.fig?{x:VERA.x,da:!G0.leben.lehen.vera&&Math.abs(VERA.x-VERA.x0)<1.5&&!G0.leben.nacht.souvenirs}:null}
function veraSchritt(dt){var p=VERA,P=PV;if(G0.leben.lehen.vera){p.t+=dt;P.z='pruefen';P.t=1.2;return}if(fanDa()){p.t+=dt;p.dir=1;p.pose='stehen';P.z='pruefen';P.t=1.2;return}p.dir=0;P.t-=dt;if(P.z==='schreiben'){p.pose='tun';bildVon(p,dt,.8);if(P.t<=0){P.n++;P.z='pruefen';P.t=2.6;p.t=0;if(P.n>7){P.n=3;wirf(296,FY-46,1,'blatt');sage(p.fig,spruch('vera.weg'),2600)}else if(P.n&1)sage(p.fig,spruch('vera'),2800)}}
 else{p.pose=P.t>1.4?'umschauen':'stehen';p.t+=dt;if(P.t<=0){P.z='schreiben';P.t=3.8+zf()*2.4;p.t=0}}}
// MV9 (beutezug.js): Ein Reisender erkennt seine eigene Ware. Er schreit (a), Nemo leugnet (b), die Plane fällt, das Schild klappt auf FISH, danach murmelt er (c). Nur, wenn man es sieht
var ER=null;function erkannt(f,a,b,c){if(!E.bereit||!E.figuren||!NEMO.fig||!f||!offenF()||ER||PF.z==='fisch'||PF.z==='achtung'||!sichtbar(f.x)||!sichtbar(NEMO.x))return false;REDE=0;sage(f,a,2800);ER={t:3.2,b:b,c:c,n:0};E.erkannt=(E.erkannt|0)+1;return true}
function erkanntSchritt(dt){if(!ER)return;ER.t-=dt;if(ER.t>0)return;if(!ER.n){ER.n=1;ER.t=6.5;REDE=0;sage(NEMO.fig,ER.b,2400);PF.z='achtung';PF.t=.9;NEMO.pose='stehen'}else{REDE=0;if(ER.c)sage(NEMO.fig,ER.c,2600);ER=null}}
function fencedSchritt(dt){var p=NEMO,F=PF,auf=offenF();F.t-=dt;erkanntSchritt(dt);
 if(!auf){F.ziel=1;F.schild=1;F.z='zu';p.pose='stehen'}
 else if(F.z==='zu'){F.z='auf';F.t=6;F.ziel=.06;F.schild=0}
 else if(F.z==='auf'&&G0.leben.lehen.nemo){F.ziel=.06;p.t+=dt;F.t=Math.max(F.t,3)}
 else if(F.z==='auf'){F.ziel=.06+.05*Math.max(0,pend(UHR*.5));p.t+=dt*.9;var c=p.t%7;p.pose=c<3?'umschauen':'stehen';p.dir=c<1.5||c>5?1:0;if(F.t<=0){F.z='achtung';F.t=.9;p.pose='stehen';sage(p.fig,spruch('nemo.achtung'),1200)}}
 else if(F.z==='achtung'){p.pose='umschauen';p.t+=dt*3;F.schild=1;if(F.t<=0){F.z='fisch';F.t=4.6;F.ziel=.97;F.v+=2;F.gesagt=0}}
 else if(F.z==='fisch'){F.ziel=.97;if(!F.gesagt&&F.t<3.2){F.gesagt=1;REDE=Math.min(REDE,UHR);sage({x:1450,fy:FY-8},spruch('nemo.fisch'),2400)}if(F.t<=0){F.z='luke';F.t=1.6;F.ziel=.5}}
 else{if(F.t<=0){F.z='auf';F.t=15+zf()*12;F.ziel=.06;F.schild=0;p.t=0}}
 var al0=F.p;feder(F,'p','v',F.ziel,F.ziel>F.p?95:30,F.ziel>F.p?9:8,dt);if(F.p>1.06){F.p=1.06;F.v*=-.3}if(al0<.93&&F.p>=.93)wirf(1400+zf()*60,FY-3,5,'staub');
 F.flip+=((F.schild?1:0)-F.flip)*Math.min(1,dt*9);F.ft-=dt;if(F.ft<-.5)F.ft=7+zf()*9;F.fass=F.ft<0?Math.abs(pend(F.ft*26))*2.2:0;nemoAn()}
function strangerSchritt(dt){var F=FREMD;F.dampf=(F.dampf||0)-dt;if(F.dampf<=0){F.dampf=.42+zf()*.5;wirf(921,FY-31,1,'dampf');if(zf()>.7)wirf(921,FY-6,1,'funke')}
 NA.t-=dt;if(NA.t<=0){NA.t=4+zf()*5;NA.z=.5}NA.z=Math.max(0,NA.z-dt);fremdSchritt(dt);var z=F.st==='da'||F.st==='auspacken'||F.st==='einpacken'?0:1;F.p+=(z-F.p)*Math.min(1,dt*4);
}
// ── Der Fremde: ein echter Besucher ──
var BES=[],REZ=null,NAMEN={},TIER={cattle:1,sheep:1,pigs:1,chickens:1,horses:1,donkeys:1,oxen:1,dogs:1,'wild-beasts':1,peacocks:1,dormice:1,water:1,ships:1,carts:1,chariots:1,'wood-ash':1};
function hash(a,b){var h=(Math.imul(a+11,0x9e3779b1)^Math.imul(b+7,0x85ebca6b))>>>0;h^=h>>>15;h=Math.imul(h,0x2c1b3c6d)>>>0;return(h^h>>>12)>>>0}
// Was er dabeihat: Erzeugnisse seines Berufs, fest aus Ort, Person und Besuch. Wer nur schleppt, handelt oder ausschenkt, bringt Kram von der Arbeit (KRAM: Bild, Text). null = hat nichts auszulegen (Wache, Priester, Beamter)
var KRAM={harbour:['odds','harbour'],shipyard:['planks','shipyard'],warehouse:['odds','warehouse'],lager:['odds','warehouse'],granary:['wheat','granary'],tavern:['beer','tavern'],market:['odds','odds'],'trading-post':['odds','odds'],pawnshop:['jewellery','pawnshop'],fence:['odds','warehouse']};
function ladungVon(b){var L=REZ&&REZ[b.haus]||[],S=[],Q=KRAM[b.haus]||(b.art==='lump'?KRAM.market:null);L.forEach(function(w){if(!TIER[w]&&S.indexOf(w)<0)S.push(w)});var zahl=function(i,m){return 2+hash(b.ort*31+b.pid,b.nr*7+i)%m};
 if(!S.length)return Q?[{id:Q[0],name:t('ware.'+Q[1]),n:zahl(0,9)}]:null;return S.slice(0,4).map(function(w,i){return{id:w,name:NAMEN[w]||w,n:zahl(i,5)}})}
function uhr(){var K=kern(),Z=K&&K.zustand;return{tick:Z?Z.tick|0:0,tempo:Z&&Z.tempo!=null?Z.tempo:1}}
function kunde(nr){var K=root.AT3KUNDEN,S=K&&K.stand&&K.stand(),L=S&&S.kunden||[];for(var i=0;i<L.length;i++)if(L[i].mr===nr)return L[i];return null}
function alsKunde(nr){var K=root.AT3KUNDEN;if(root.L4KOEPFE&&L4KOEPFE.istDa(nr))return true;return !!K&&K.leute().some(function(q){return q.k.mr===nr&&q.fig})}
// Sekunden, die er noch am Zelt bleiben kann. Vor dem Einkauf (vor): bis er als Kunde zu Arms aufbrechen muss; danach bis zur Abreise
function bleibt(b,k,vor,u){var f=20*(u.tempo||1),K=root.AT3KUNDEN;return vor?(K.buchung(k)-u.tick-K.vorlauf(u.tempo,K.weit?K.weit(k):4))/f-7:(b.ab-u.tick)/f}
// Wer hat Zeit für einen Auftritt? Wer wirklich am Markt steht, ein Handwerk hat und gerade nicht als Kunde auf dem Platz ist
function frisch(u){var gut=null;BES.forEach(function(b){if(b.stand!==1)return;var k=kunde(b.nr);if(!k||alsKunde(b.nr)||!ladungVon(b))return;var vor=k.kam<0,rest=bleibt(b,k,vor,u);if(rest<12||gut&&gut.rest>=rest)return;gut={b:b,k:k,rest:rest,vor:vor}});return gut}
var WEGF=[[844,2034],[844,1600],[868,1588],[1082,1588],[1082,1552],[ZX+3,1544]];
function lage(pf,d){return root.AT3KUNDEN.auf(pf,d)}
function pfadVon(P){var p={pt:P,l:[0],len:0};for(var i=1;i<P.length;i++){p.len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);p.l.push(p.len)}return p}
function stoert(pf){var K=root.AT3KUNDEN,N=root.L4NPC,m=N&&N.modus?N.modus():'';return m==='einzug'||m==='auszug'||!K.wegFrei(pf,0,K.andere(null))}
// Er kommt die Straße herauf, oder er war schon im Zelt (innen: wenig Zeit, übernachtet, erst jetzt hingeschaut) und zieht nur den Vorhang auf
function fremdSchritt(dt){var F=FREMD,u,g,K=root.AT3KUNDEN;F.t+=dt;if(!K||!K.streifen)return;
 if(F.st==='weg'){if(F.t<.5)return;F.t=0;u=uhr();if(!REZ||!(g=frisch(u)))return;F.b=g.b;F.k=g.k;F.vor=g.vor;F.waren=ladungVon(g.b);F.st='bild';F.leer=null;var nr=g.b.nr;
  K.streifen(g.k,!g.vor&&g.k.kauft&&g.k.kauft.length&&g.k.art!=='lump'?g.k.kauft:null).then(function(b){if(F.b&&F.b.nr===nr)F.leer=b},function(e){E.fehler=String(e&&e.message||e);if(F.b&&F.b.nr===nr)fremdFort()});return}
 if(alsKunde(F.b.nr)){fremdFort();return}
 u=uhr();var k=kunde(F.b.nr),rest=bleibt(F.b,k||F.k,F.vor,u);if(F.vor&&k&&k.kam>=0)rest=0;
 if(F.st==='bild'){if(!F.leer)return;if(rest<9){fremdFort();return}F.pf=pfadVon(WEGF);F.innen=rest<F.pf.len/46+16||F.sofort||F.t>7;F.sofort=false;
  if(F.innen){F.st='auspacken';F.t=-.4;F.n=0;F.x=ZX+3;F.fy=1541;F.dir=0;F.col=8;fremdFig()}else if(!stoert(F.pf)){F.st='kommt';F.d=0;F.x=WEGF[0][0];F.fy=WEGF[0][1];fremdFig()}return}
 if(F.st==='kommt'||F.st==='geht'){if(root.L4KARREN&&F.fy>1780&&(F.halt||0)<20&&L4KARREN.imWeg(F.fy,lage(F.pf,F.d+1).y-F.fy)){F.halt=(F.halt||0)+dt;F.col=8;setzen();return}      // MV5: lässt einen Karren vorbei
  F.d+=46*dt;var a=lage(F.pf,F.d);if(Math.abs(a.dx)>.5)F.dir=a.dx<0?1:0;F.x=a.x;F.fy=a.y;F.col=Math.floor(F.d/4.2)&7;if(F.d>=F.pf.len){F.col=8;if(F.st==='kommt'){F.st='auspacken';F.t=0;F.n=0;F.dir=0}else{fremdFort();return}}setzen();return}
 if(F.st==='auspacken'){F.col=F.t%.8<.4?10:8;if(F.t>.9){F.t=0;F.n++;if(F.n===1)sage(F,spruch('fremd.da'),2600);teppich();wirf(PL_S[Math.min(3,F.n-1)][0],FY-4,2,'staub');if(F.n>=F.waren.length){F.st='da';F.t=0}}setzen();return}
 if(F.st==='da'){F.col=F.t%6>4.2?(F.t%6>5.1?11:10):8;F.dir=Math.floor(F.t/6)&1;F.red=(F.red||5)-dt;if(F.red<=0){F.red=9+zf()*8;sage(F,spruch('fremd'),2900)}if(rest<4){F.st='einpacken';F.t=0}setzen();return}
 if(F.st==='einpacken'){F.col=10;if(F.t>.45){F.t=0;F.n--;teppich();if(F.n<=0){F.n=0;F.d=0;sage(F,spruch('fremd.weg'),2200);if(F.vor||stoert(pfadVon(WEGF.slice().reverse()))){F.st='zu';F.fy=1541}else{F.pf=pfadVon(WEGF.slice().reverse());F.st='geht'}}}setzen();return}
 if(F.st==='zu'&&F.p>.97)fremdFort()}      // Vorhang zu: gleich kommt er als Kunde an den Stand Arms
function fremdFig(){var F=FREMD;F.fig=L4.figur({id:'mv4-fremder',art:'markt',x:Math.round(F.x),y:Math.round(F.fy),fy:Math.round(F.fy),bw:36,bh:96,tw:14,th:60,male:function(g){var b=F.leer;if(b)g.drawImage(b.bild,F.col*b.cw,F.dir*b.ch,b.cw,b.ch,F.fig.x-b.ax,F.fig.fy-b.ay,b.cw,b.ch)},tippen:function(){ansicht('stranger')}})}
function setzen(){var F=FREMD;if(F.fig){F.fig.x=Math.round(F.x);F.fig.y=F.fig.fy=Math.round(F.fy)}}
function fremdFort(){var F=FREMD;if(F.fig)L4.entferne(F.fig.id);F.fig=null;F.st='weg';F.b=F.k=F.leer=null;F.waren=[];F.n=0;F.halt=0;F.t=-3;teppich()}
// Für kunden.js: Er packt noch ein, also noch nicht als Kunde losgehen
function istDa(nr){return !!nr&&!!FREMD.fig&&!!FREMD.b&&FREMD.b.nr===nr}
function teppich(){var F=FREMD,W=F.waren.slice(0,F.n);wareBild('mv4-str-ware',ZO,944,FY-40,130,60,FY+.1,W,PL_S,0,{f:'#e6d8b0',max:F.waren.length<3?33:19})}

// Namen der Orte, falls die Texte noch nicht geladen sind (Ansicht: sprache/staende-en.json)
var NAMEN0={goods:['Goods','Gurges weighs everything','Fell Off Our Own Cart'],souvenirs:['Souvenirs','Certified by Vera Falsa','Authentic. Mostly.'],stranger:['The Stranger','A different man every time','Here Today. Wanted Tomorrow.'],fenced:['Fenced Goods','Nobody was here','No Questions. No Receipts.']};
function aufbauen(){if(!L4.leben)return;var L=function(id,fy,fps,x,y,w,h,m){var l=L4.leben({id:'mv4-'+id,ebene:'sortiert',fy:fy,fps:fps,rect:{x:x,y:y,w:w,h:h},male:m});l.fps0=fps;LEB.push(l)};
 LORT.forEach(function(l,i){L('lampe-'+i,l[2],12,l[0]-14,l[1]-1,28,36,function(g,t){g.save();g.translate(l[0],l[1]);g.rotate(pend(t*(1.5+i*.2)+i*2)*.07);g.globalAlpha=.92+.08*pend(t*(8+i));g.drawImage(LAMPEN[i],-12,0);if(G0.lampeAus)G0.lampeAus(g,i+1,-3,9,7,11);g.restore();g.globalAlpha=1})});
 // Goods
 L('goods-schild',FY+.5,12,70,FY-120,128,62,function(g,t){g.save();g.translate(101,FY-112);g.rotate(.035+pend(t*1.3)*.02+pend(t*.41+1)*.016);g.drawImage(SCHG,-22,-4);g.restore();R(g,100,FY-112,2,2,'#1d1a17')});
 L('goods-waage',FY+.06,24,158,FY-66,52,42,function(g){var x=183,y=FY-58,a=WA.a,c=Math.cos(a)*15,s=Math.sin(a)*15;R(g,x-1,y,3,30,O);R(g,x,y,1,30,'#b08a3c');R(g,x-5,FY-30,11,3,O);R(g,x-4,FY-30,9,1,'#d8b45c');linie(g,x-c,y+2+s*-1,x+c,y+2+s,O,3);linie(g,x-c,y+2-s,x+c,y+2+s,'#d8b45c',1);R(g,x-1,y-2,3,3,'#f0d078');
  var yl=Math.round(y+2-s),yr=Math.round(y+2+s);g.drawImage(WAAGE,Math.round(x-c)-7,yl+1);g.drawImage(WAAGE,Math.round(x+c)-7,yr+1);g.fillStyle='#c9a85c';g.fillRect(Math.round(x-c)-4,yl+4,8,3);g.fillStyle='#4a4742';g.fillRect(Math.round(x+c)-2,yr+2,5,6);g.fillStyle='#7d786e';g.fillRect(Math.round(x+c)-2,yr+2,2,6)});
 L('goods-sack',FY+.6,15,194,FY-27,34,30,function(g){var h=Math.round(26*SK.h),w=Math.round(24+(1-SK.h)*14);g.drawImage(SACKB,0,0,24,26,Math.round(210-w/2),FY+1-h,w,h)});
 L('goods-tropfen',FY+.7,24,38,FY-20,18,18,function(g){if(TR.y>=0)R(g,46,FY-17+TR.y,1,2,'#b8d0d4');if(TR.ring<.5){var r=1+TR.ring*7;g.globalAlpha=1-TR.ring*2;R(g,46.5-r,FY-6,2*r,1,'#d4e6e8');g.globalAlpha=1}});
 L('goods-ratte',FY+8,15,54,FY-1,100,12,function(g){var u=RA.t;if(u<0)return;var hin=u<2,pos=hin?u/1.7:1-(u-2.6)/1.6;if(u>=1.7&&u<2.6)pos=1;if(pos<0)return;var x=Math.round(60+pos*72),f=(u>=1.7&&u<2.6?0:(Math.floor(u*12)&1))+(u>2.3?2:0);g.drawImage(RATTE,f*10,0,10,7,x,FY+2,10,7);if(u>2.2)R(g,x-3,FY+4,4,3,'#24170c');if(u>2.2)R(g,x-2,FY+4,3,2,'#f0d058')});
 // Souvenirs
 L('souv-wimpel',FY+.4,6,216,FY-146,150,44,function(g,t){g.drawImage(WIMPEL,(Math.floor(t*(pend(t*.3)>.3?6:3))%PN)*150,0,150,44,216,FY-146,150,44)});
 L('souv-gebiss',HI+.1,15,300,FY-90,32,24,function(g,t){var an=pend(t*.7)>.25,k=an?Math.floor(t*11)&1:0,h=an&&k?1:0;g.drawImage(GEBISS,k*15,0,15,20,301,FY-87-h,15,20);if(G0.leben.weg.gebiss){R(g,303,FY-84,11,14,'#8fb4ac');R(g,303,FY-84,2,14,'#d8ece4')}      // das leere Glas daneben
  R(g,318,FY-84,12,16,O);R(g,319,FY-83,10,14,'#6f8a86');R(g,319,FY-83,2,13,'#c8dcd4');R(g,318,FY-86,12,2,'#b08a58')});
 L('souv-atem',HI+.2,10,296,FY-68,42,24,function(g,t){g.save();g.translate(314,FY-65);g.rotate(pend(t*1.9)*.1);R(g,0,-2,1,4,'#c9ae76');R(g,-14,2,28,14,'#33241a');R(g,-13,3,26,12,'#f0e4c0');klein(g,'BREATH',0,4,'#33221a');klein(g,'SOLD',0,10,'#9a2a1c');g.restore()});
 L('souv-kerzen',FY+.16,9,254,FY-52,12,20,function(g,t){[[257,9],[263,6]].forEach(function(k,i){R(g,k[0]-1,FY-35-k[1],3,k[1],'#e6d8ae');R(g,k[0]-1,FY-35-k[1],1,k[1],'#fbf2d4');var f=Math.floor(t*9+i*3)%3;R(g,k[0]+(f===1?1:0),FY-39-k[1],1,2,'#fbe8a0');R(g,k[0],FY-37-k[1],1,2,'#f0a030')})});
 L('souv-zettel',FY+.17,15,270,FY-68,36,38,function(g){for(var i=0;i<PV.n;i++){var x=284+(i&1)*2;R(g,x-1,FY-37-i*2,14,3,'#4a3420');R(g,x,FY-37-i*2,12,2,i&1?'#e2d4aa':'#f4e8c8')}var y=FY-38-PV.n*2;if(PV.z==='schreiben'){var d=LAPPEN[VERA.b];R(g,284,y,12,2,'#fbf2d8');R(g,286,y,Math.max(1,(VERA.t%4)*2),1,'#4a2a5c');linie(g,287+d*.6,y,291+d*.6,y-9,'#f4f0e4',1);R(g,290+d*.6,y-10,2,4,'#ffffff')}else{R(g,290,y-3,5,4,'#a8202a');R(g,291,y-3,2,1,'#e0605c')}});
 // Stranger
 L('str-dach',FY-12,7,ZX-84,FY-180,168,98,function(g,t){var k=Math.floor(t*(pend(t*.29+2)>.4?7:3.5))%6;g.drawImage(DACH,(k%3)*168,(k/3|0)*92,168,92,ZX-84,FY-174,168,92)});
 L('str-fahne',FY-11.9,10,ZX-4,FY-186,34,22,function(g,t){R(g,ZX,FY-182,1,14,'#8c6740');g.drawImage(FAHNE,(Math.floor(t*8)%4)*26,0,26,16,ZX+1,FY-185,26,16)});
 L('str-schild',FY-11.8,12,ZX-62,FY-130,124,44,function(g,t){g.save();g.translate(ZX,FY-128);g.rotate(pend(t*1.05+.7)*.013*(1+G0.leben.w(1010)*6));R(g,-40,0,1,10,'#3a3430');R(g,40,0,1,10,'#3a3430');g.drawImage(SCHZ,-59,5);g.restore()});
 L('str-vorhang',FY-18.9,20,ZX-32,FY-88,64,88,function(g){var p=FREMD.p;if(p<.03)return;var w=Math.round(31*Math.min(1,p));g.drawImage(VORHANG,0,0,31,86,ZX-31,FY-87,w,86);g.drawImage(VORHANG,31,0,31,86,ZX+31-w,FY-87,w,86)});
 L('str-gloeckchen',FY-11.7,12,ZX-76,FY-86,152,16,function(g,t){for(var i=0;i<7;i++){var x=ZX-69+i*23,w=pend(t*(2.1+i*.21)+i*1.9)*((1+pend(t*.4+i))*1.2+3*G0.leben.w(1010));if(i===3)continue;linie(g,x,FY-84,x+w,FY-78,'#c9ae76',1);R(g,x+w-2,FY-78,5,4,O);R(g,x+w-1,FY-78,3,3,'#e0b848');R(g,x+w-1,FY-78,1,1,'#fbe8a0')}});
 L('str-feuer',FY+1.1,10,ZX-101,FY-18,24,20,function(g,t){var f=Math.floor(t*10)%4,x=ZX-89;R(g,x-5,FY-6,10,4,'#b23c12');R(g,x-4+[0,1,-1,0][f],FY-10-(f&1),7,6,'#e0661c');R(g,x-2+[1,-1,0,1][f],FY-12+(f&1),4,7,'#f6b040');R(g,x-1,FY-7,2,3,'#fbe7a0')});
 L('str-kessel',FY+1.2,10,ZX-100,FY-34,22,10,function(g,t){var x=ZX-89;R(g,x-7,FY-29,14,2,'#7a9a4a');for(var i=0;i<3;i++){var u=(t*(1.1+i*.3)+i*.37)%1;if(u<.75)R(g,x-5+i*4,FY-29-Math.round(u*2),u>.5?3:2,u>.5?1:2,'#b4d07a')}});
 L('str-nase',FY+1.3,12,ZX+80,FY-44,20,20,function(g,t){var x=ZX+90,z=NA.z>0?Math.round(pend(t*30)):0,y=FY-36+Math.round(pend(t*.8)*1.6);R(g,x-3+z,y,6,2,'#b07a5c');R(g,x-2+z,y-4,4,5,'#d8a884');R(g,x-1+z,y-6,2,3,'#e4b894');R(g,x-4+z,y+1,3,3,'#c89070');R(g,x+2+z,y+1,3,3,'#b07a5c');R(g,x-2+z,y+3,1,1,'#4a2a20');R(g,x+2+z,y+3,1,1,'#4a2a20');if(NA.z>0){R(g,x+5,FY-40,1,1,'#e8f4e0');R(g,x-5,FY-38,1,2,'#e8f4e0')}});
 // Fenced
 L('fen-plane',FY+.5,20,1338,FY-84,182,94,function(g,t){var p=Math.max(.03,PF.p),h=Math.round(9+p*69),k=Math.floor(t*(p>.5?3:2))%3;g.drawImage(PLANE,k*180,p>.6?0:62-Math.round(62*Math.min(1,.24+p)),178,p>.6?62:Math.round(62*Math.min(1,.24+p)),1340,FY-82,178,h);if(p<.3){for(var i=0;i<5;i++)R(g,1352+i*38,FY-83,2,h+2,'#c9ae76')}});
 L('fen-schild',FY+.6,20,1366,FY-134,128,44,function(g,t){var f=PF.flip,k=Math.abs(1-2*f),h=Math.max(1,Math.round(34*k));g.save();g.translate(1430,FY-130);g.rotate(pend(t*1.2+3)*.012*(1+G0.leben.w(1430)*6));R(g,-38,-2,1,4,'#3a3430');R(g,38,-2,1,4,'#3a3430');g.drawImage(SCHF[f>.5?1:0],0,0,124,36,-62,Math.round(17-h/2),124,h);g.restore()});
 L('fen-fisch',FY+.7,12,1506,FY-84,42,40,function(g,t){g.save();g.translate(1528,FY-82);g.rotate(pend(t*1.5+1)*(.14+.4*G0.leben.w(1528))+pend(t*.5)*.06);g.drawImage(FISCH,-16,0);g.restore()});
 L('fen-fass',FY+.8,24,1336,FY-28,28,12,function(g){var y=FY-22-Math.round(PF.fass);R(g,1340,y-1,21,4,O);R(g,1341,y,19,2,'#8c6740');R(g,1341,y,19,1,'#b48a56');R(g,1349,y-2,4,2,'#3f3b36')});
 L('teile',FY+4,24,900,FY-80,140,90,function(g){teileMalen(g,900,1040,FY-80,FY+10)});L('teile-g',FY+4,24,186,FY-70,180,84,function(g){teileMalen(g,186,366,FY-70,FY+14)});L('teile-f',FY+4,24,1380,FY-20,110,28,function(g){teileMalen(g,1380,1490,FY-20,FY+8)});
 [['stall-goods',[46,FY-142,172,142],'goods'],['stall-souvenirs',[218,FY-146,142,146],'souvenirs'],['stall-stranger',[ZX-104,FY-174,212,174],'stranger'],['stall-fenced',[1320,FY-142,220,142],'fenced']].forEach(function(o){L4.ort({id:o[0],name:NAMEN0[o[2]][0],sub:NAMEN0[o[2]][1],sign:NAMEN0[o[2]][2],platzhalter:false,beweglich:true,rect:{x:o[1][0],y:o[1][1],w:o[1][2],h:o[1][3]},tuer:{x:o[1][0]+o[1][2]/2,y:FY+32}})});lagerFragen();besucherFragen()}
var LAPPEN=[-6,-3,0,3,5,3,0,-3,-6,-3,1,-2];
function teileMalen(g,a,b,o,u0){for(var i=0;i<24;i++){var q=TEIL[i];if(!q.an||q.x<a+6||q.x>b-6||q.y<o+6||q.y>u0-6)continue;var u=q.t/q.l;g.globalAlpha=q.o===2?1:(1-u)*(q.o?.85:.5);var r=q.o===0&&q.r===3?3+u*4:q.r;R(g,q.x-r/2,q.y-r/2,r,q.o===2?3:r,q.c)}g.globalAlpha=1}
// Zeltdach: 6 Windbilder, Spalte für Spalte wie die Plane von Arms
var DACH=null;bau.push(function(){DACH=blatt(168*3,92*2)});
for(var dk=0;dk<6;dk++)(function(k){for(var s=0;s<4;s++)(function(s){bau.push(function*(){var g=DACH.getContext('2d'),ox=(k%3)*168+84,oy=(k/3|0)*92,ph=k/6*TAU;for(var y=8+s*19;y<8+(s+1)*19&&y<84;y++){var v=(y-8)/76,w=3+76*Math.pow(v,1.42);for(var x=-w;x<=w;x++){var a=Math.asin(Math.max(-1,Math.min(1,x/(w+.2)))),p=(a/Math.PI+.5)*8,f=Math.floor(p),q=p-f,c=f&1?LILA:TUERKIS,li=1.14-.42*(x+w)/(2*w)-(q<.07?.26:0)-.12*Math.sin(q*Math.PI)+.1*v*Math.sin(x*.1-ph+v*3)+(ih(x+90|0,y)-.5)*.07;
   if(v>.86&&v<.91)c=SAND;if(f===2&&v>.5&&v<.72&&q>.3&&q<.72){c='#a8703e';if(q<.35||q>.67||v<.53||v>.69)c=(x+y)&1?'#ecd9a0':'#4a2a1c'}R(g,ox+x,oy+y,1,1,shade(c,li))}yield}
  if(s===3){for(x=-78;x<=78;x++){var z=((x+78)%13)/13,l=4+Math.sin(z*Math.PI)*6+Math.sin(ph+x*.16)*1.3;var fr=hs(((x+78)/13|0)*3.3)>.86?-4:0;for(y=0;y<l+fr;y++)R(g,ox+x,oy+84-Math.abs(x)*.02+y,1,1,shade(((x+78)/13|0)&1?'#c8923c':LILA,(y>l+fr-2?.62:1.05)-.003*(x+78)));if(!(x&7))yield}
   [[-5,24],[7,36],[-13,40],[-58,74],[60,75],[2,50]].forEach(function(m,i){var X=ox+m[0],Y=oy+m[1];if(i&1){R(g,X-2,Y,5,1,'#f0d070');R(g,X,Y-2,1,5,'#f0d070')}else{oval(g,X,Y,2,2,'#f0d070');oval(g,X+1,Y-1,1,1,LILA)}});
   R(g,ox-4,oy+4,8,6,O);oval(g,ox,oy+6,3,2,'#e0b848');R(g,ox-2,oy+4,2,1,'#fbe8a0')}})})(s)})(dk);

function schritt(dt){UHR+=dt;if(!E.bereit||!E.figuren)return;goodsSchritt(dt);veraSchritt(dt);fencedSchritt(dt);strangerSchritt(dt);
 for(var i=0;i<24;i++){var q=TEIL[i];if(!q.an)continue;q.t+=dt;if(q.t>q.l){q.an=false;continue}q.x+=(q.vx+(q.o===2?pend(q.t*4)*16:0))*dt;q.vy+=q.g*dt;q.y+=q.vy*dt;if(q.o===2&&q.y>q.b){q.y=q.b;q.vy=q.vx=q.g=0;q.o=3}}}
// Weit herausgezoomt (ganzes Feld auf dem Handy) sieht man Kleinteile nicht: sie verlassen das Bild, die großen gehen ruhiger. Sonst kosten sie dort bei jedem Bild rund 0,7 ms
var LEB=[],FERN=false,GROSS=/-(goods-schild|souv-wimpel|str-dach|str-schild|str-vorhang|fen-plane|fen-schild)$/;
function takten(){var z=L4.kamera().z,f=FERN?z<.44:z<.4;if(f===FERN)return;FERN=f;LEB.forEach(function(l){if(GROSS.test(l.id))l.fps=f?Math.min(l.fps0,/plane|vorhang/.test(l.id)?6:2):l.fps0;else if(f)L4.entferne(l.id);else L4.leben(l)})}
function imBild(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return c.y+h>1400&&c.y-h<1640&&c.z>.2}
// ── Fragen an den Weltkern: nur solange der Markt im Bild ist ──
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
var PROBE=null,FL=false,FB=false,N1=0,N2=0;
function lagerFragen(){var K=kern(),A=root.AT3LAGER;if(FL||!K||!K.lagerDaten||!A||A.AUS)return Promise.resolve();FL=true;return K.lagerDaten().then(function(d){FL=false;if(d&&d.an!==false)lagerDa(d)},function(){FL=false})}
function besucherFragen(){var K=kern();if(FB||!K||!K.marktBesucher)return Promise.resolve();FB=true;return K.marktBesucher().then(function(L){FB=false;BES=L||[];if(BES.length&&!REZ)warenLaden()},function(){FB=false})}
var WLAD=null;function warenLaden(){if(WLAD)return WLAD;var j=function(f){return root.fetch(BASIS+'../daten/'+f+'.json'+VQ).then(function(r){if(!r.ok)throw new Error(f);return r.json()})};return WLAD=Promise.all([j('rezepte'),j('waren')]).then(function(r){r[1].waren.forEach(function(w){NAMEN[w.id]=w.name});var M={};r[0].rezepte.forEach(function(q){if(q.aus)M[q.geb]=(M[q.geb]||[]).concat(q.aus.map(function(a){return a.w}))});REZ=M},function(e){WLAD=null;E.fehler='goods '+e})}
if(root.fetch)root.fetch(BASIS+'../sprache/staende-en.json'+VQ).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j},function(e){E.fehler='texts '+e});

var RAF=0,LETZT=0,PAUSE=false;function planen(ms){if(RAF||PAUSE)return;RAF=1;if(ms)setTimeout(function(){root.requestAnimationFrame(takt)},ms);else root.requestAnimationFrame(takt)}
function takt(ts){RAF=0;if(PAUSE)return;if(!L4.laeuft||!L4.laeuft()){LETZT=0;planen(500);return}var t0=jetzt();
 if(bau.length){if(!offen0||offen0()===0)L4.baue(bau,2);planen();return}fertig();
 if(!imBild()){LETZT=0;planen(400);return}if(!E.figuren&&!E.holt&&t0>(E.wieder||0))holen();
 if(t0>N1){N1=t0+2500;lagerFragen()}if(t0>N2){N2=t0+1800;besucherFragen()}
 if(!LETZT&&FREMD.st==='weg')FREMD.sofort=true;var dt=LETZT?Math.min(.06,(ts-LETZT)/1000):0;LETZT=ts;takten();schritt(dt);var ms=jetzt()-t0;E.n++;E.summe+=ms;E.schrittMax=Math.max(E.schrittMax,ms);planen()}
planen(400);

// ══════ Antippen: eigene Ansicht je Stand ══════
var STAENDE=['arms','souvenirs','goods','stranger','fenced'],MEHR={},OFFEN='',KLICK=false,WARTE=0,MELD='';
function kartEl(){return D.querySelector('#ludus4 .l4karte')}
function leiste(id){return '<p class="mv4leiste">'+STAENDE.map(function(s){return '<button class="knopf klein'+(s===id?' an':'')+'" data-mv4="'+s+'"'+(s===id?' disabled':'')+'>'+ESC(t('kurz.'+s))+'</button>'}).join('')+'</p>'}
function kopf(id){return '<button class="l4zu" aria-label="Close">×</button><b>'+ESC(t(id+'.titel'))+'</b><br><span class="leise">'+ESC(t(id+'.sub'))+'</span><p class="l4schild">“'+ESC(t(id+'.schild'))+'”</p>'}
function ansicht(id,still){var e=kartEl();if(!e||!TX||STAENDE.indexOf(id)<0)return false;if(!still)MELD='';OFFEN=id;klickAn(e);if(MEHR[id])return MEHR[id]();var h=kopf(id);
 if(id==='arms'){var KD=root.AT3KUNDEN;h+=(KD?KD.platz():'')+leiste(id);e.innerHTML=h;e.hidden=false;e.dataset.id='market-stall';if(KD)KD.gezeichnet();return true}
 e.dataset.id='stall-'+id;
 if(id==='goods'||id==='fenced'){e.innerHTML=h+inhaltLager(id)+leiste(id);e.hidden=false;lagerFragen().then(function(){if(OFFEN===id&&!e.hidden&&e.dataset.id==='stall-'+id)e.innerHTML=kopf(id)+inhaltLager(id)+leiste(id)});return true}
 if(id==='souvenirs')h+=inhaltSouv();else h+=inhaltFremd();e.innerHTML=h+leiste(id);e.hidden=false;return true}
function inhaltLager(id){var L=warenTeil(LAGER,id==='fenced').sort(function(a,b){return b.gold-a.gold}),h='<p class="leise">'+ESC(t('gold',{n:LAGER?LAGER.gold:0}))+'</p>';if(MELD)h+='<p class="satz">'+ESC(MELD)+'</p>';if(!L.length)return h+'<p>'+ESC(t(id+'.leer'))+'</p>';
 h+='<div class="mv4liste">';L.forEach(function(w){var e=Math.round(w.stueck),d=WARTE?' disabled':'',s=' data-w="'+ESC(w.id)+'" data-s="'+(id==='fenced'?'beute':'ware')+'"';h+='<div class="mv4w"><span><b>'+ESC(w.n+' × '+w.name)+'</b><br><span class="leise">'+ESC(t('preis',{p:Math.round(w.stueck*10)/10,g:w.gold}))+'</span></span><span class="mv4k">'+(w.n>1&&e>=1?'<button class="knopf klein"'+s+' data-n="1"'+d+'>'+ESC(t('eins',{g:e}))+'</button>':'')+'<button class="knopf klein"'+s+' data-n="'+w.n+'"'+d+'>'+ESC(t('alle',{g:w.gold}))+'</button></span></div>'});return h+'</div>'}
function inhaltSouv(){var h=MELD?'<p class="satz">'+ESC(MELD)+'</p>':'',L=SOUV.filter(Boolean),K=root.AT3KUNDEN&&AT3KUNDEN.texte()||{},U=mv6();if(!L.length)h+='<p>'+ESC(t('souvenirs.leer'))+'</p>';
 else{h+='<div class="mv4liste">';L.forEach(function(s){var n=(K.guete||[])[s.q|0],d=(K.stueck||{})[s.def]||s.def;h+='<div class="mv4w"><span><b>'+ESC(s.name?'“'+s.name+'”':((n?n+' ':'')+d))+'</b><br><span class="leise">'+ESC((s.name?(n?n+' ':'')+d+' · ':'')+(s.kills?t(s.kills===1?'kills1':'kills',{n:s.kills}):t('alt'))+' · '+t('schildpreis',{g:s.preis}))+(U&&s.tr?'<br>'+U.traegerText(s.tr).split(' · ').map(ESC).join('<br>'):'')+'</span></span><button class="knopf klein" data-zur="'+ESC(s.id)+'"'+(WARTE?' disabled':'')+'>'+ESC(t('zurueck'))+'</button></div>'});h+='</div>'}
 if(U){var SD=root.AT3KUNDEN&&AT3KUNDEN.stand&&AT3KUNDEN.stand();U.stilEinmal(D);h+=U.ansicht(SD&&SD.souv)}      // MV6: Kleinkram und Fanverkäufe mit Echtheitszettel
 return h+'<p class="leise">'+ESC(t('souvenirs.fuss'))+'</p>'}
// MV6 (souvenirs.js): einmal nachladen, dann die offene Ansicht neu zeichnen. Mit ?mv6=0 bleibt es weg
var MV6L=0;function mv6(){var U=root.AT3SOUVENIRS;if(U)return U.texte()&&!U.AUS?U:null;if(MV6L||/[?&]mv6?=0(?![0-9])/.test(root.location.search))return null;MV6L=1;var sc=D.createElement('script');sc.src=BASIS+'../souvenirs.js'+VQ;
 sc.onload=function(){var X=root.AT3SOUVENIRS;if(X)X.laden(function(f){return root.fetch(BASIS+'../'+f+VQ).then(function(r){if(!r.ok)throw new Error(f);return r.json()})}).then(function(){var e=kartEl();if(OFFEN==='souvenirs'&&e&&!e.hidden&&e.dataset.id==='stall-souvenirs')ansicht('souvenirs',true)},function(){})};D.head.appendChild(sc);return null}
function inhaltFremd(){var F=FREMD,b=F.b;if(!b||F.st==='weg'||F.st==='bild'||F.st==='geht'||F.st==='zu')return '<p>'+ESC(t('stranger.leer'))+'</p>';var G=root.AT3MARKTGAST,nm=G&&G.an&&G.an()?'<button type="button" class="mgName" data-mg="gast" data-nr="'+b.nr+'" data-k="'+b.ort+'" data-pid="'+b.pid+'">'+ESC(b.name)+'</button>':'<b>'+ESC(b.name)+'</b>';      // MV3: Name öffnet seine Karte mit Porträt und Show home
 return '<p>'+nm+'<br><span class="leise">'+ESC(t('stranger.von',{ort:b.ortName}))+'</span></p><div class="mv4liste">'+F.waren.map(function(w){return '<div class="mv4w"><span>'+ESC(w.n+' × '+w.name)+'</span></div>'}).join('')+'</div><p class="leise">'+ESC(t('stranger.fuss'))+'</p>'}
function klickAn(e){if(KLICK)return;KLICK=true;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-mv4],[data-w],[data-zur]'):null,K=kern();if(!b||b.disabled)return;
 if(b.dataset.mv4){var z=b.dataset.mv4,s=G0.staende.filter(function(q){return q.id===z})[0];L4.fokus({x:s.x,y:1530});ansicht(z);return}if(!K||WARTE)return;WARTE=1;
 if(b.dataset.w){K.befehl('lagerVerkauf',{id:b.dataset.w,n:+b.dataset.n|0,s:b.dataset.s});MELD=spruch('verkauft.'+OFFEN)}else{K.befehl('standZurueck',{id:b.dataset.zur});MELD=t('geholt')}var o=OFFEN;[].forEach.call(e.querySelectorAll('[data-w],[data-zur]'),function(x){x.disabled=true});
 setTimeout(function(){WARTE=0;if(OFFEN===o&&!e.hidden&&e.dataset.id==='stall-'+o)ansicht(o,true)},500)})}
root.addEventListener('ludus4:tap',function(e){var m=/^stall-(\w+)$/.exec(e.detail&&e.detail.id||'');if(m&&ansicht(m[1])&&e.preventDefault)e.preventDefault()});
if(D.head&&!D.getElementById('mv4Css')){var cs=D.createElement('style');cs.id='mv4Css';cs.textContent='#ludus4 .mv4liste{max-height:26vh;overflow:auto;margin:4px 0}#ludus4 .mv4w{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;border-bottom:1px dotted var(--rand);padding:4px 2px}#ludus4 .mv4w b{font-weight:normal}#ludus4 .mv4w button,#ludus4 .mv4leiste button{min-height:44px;min-width:44px}#ludus4 .mv4k{display:flex;gap:4px;margin-left:auto}#ludus4 .mv4w button{padding-left:7px;padding-right:7px;white-space:nowrap}#ludus4 .mv4w [data-zur]{margin-left:auto}#ludus4 .mv4leiste{display:flex;flex-wrap:wrap;gap:3px;margin:6px 0 0}#ludus4 .mv4leiste button{flex:1 1 auto;padding-left:1px;padding-right:1px;font-size:13px;letter-spacing:-.3px}#ludus4 .mv4leiste .an{opacity:.55}';D.head.appendChild(cs)}

// MV13b: weitere Stände melden sich mit dazu(Kennung, Ansicht) an (ludus/koepfe.js); wer gerade dort steht, gilt auch hier als da
root.L4STAENDE={vera:veraDa,erkannt:erkannt,mess:E,nimmt:nimmt,istDa:function(nr){return istDa(nr)||!!root.L4KOEPFE&&L4KOEPFE.istDa(nr)},istDaFremd:istDa,dazu:function(id,f){if(STAENDE.indexOf(id)<0)STAENDE.push(id);MEHR[id]=f},leiste:leiste,steht:function(nr){return istDa(nr)?{x:FREMD.x,fy:FREMD.fy}:root.L4KOEPFE?L4KOEPFE.steht(nr):null},ansicht:ansicht,holen:holen,schritt:schritt,pause:function(an){PAUSE=!!an;if(!an)planen()},probe:function(k){PROBE=k;if(!k){fremdFort();BES=[];lagerDa({waren:[]})}},lagerDa:lagerDa,lagerFragen:lagerFragen,besucherFragen:besucherFragen,warenLaden:warenLaden,ladungVon:ladungVon,wareMalen:wareMalen,waehle:waehle,warenTeil:warenTeil,
 fremder:function(){return FREMD},auslage:function(){return{goods:WG,fenced:WF,souvenirs:SOUV}},leute:function(){return LEUTE.concat(FREMD.fig?[FREMD]:[])},plane:function(){return PF},waage:function(){return WA},ratte:RA,teile:function(){return TEIL.filter(function(q){return q.an}).length},
 bilderFertig:function(){return !SLAEUFT},uhr:function(){return UHR},texte:function(){return TX},wegFremd:WEGF};
})(typeof self!=='undefined'?self:this);
