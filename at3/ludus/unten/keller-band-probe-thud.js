// WAS DIE DATEI TUT: KM2c (KELLERMUSIK_FAHRPLAN.md): Corporal Thud auf der Prüfseite keller-band-probe.html?wer=thud: Namen der Folgen, Sprüche, Ablauf, dazu Säule, Haupuppe und die Kette der Suppenkelle. Nicht im Spiel, wartet auf Freigabe.
(window.KMWER=window.KMWER||{}).thud={titel:'Corporal Thud mit Gerald, dem Dudelsack',stand:'Musterstück KM2c, seit 28.12.2026 mit Gerald, wartet auf Freigabe, noch nicht im Spiel.',schein:0,
namen:{stehen:'Steht und freut sich',gehen:'Schaut links, läuft rechts',spielen:'Trommelt und drückt Gerald',singen:'Singt, der Kessel klappert',essen:'Isst, der erste Schluck geht ins Auge',schlafen:'Schläft, Gerald bleibt wach',topf:'1. Schlägt sich auf den Topf',saeule:'2. Läuft gegen die Säule, grüßt sie',puppe:'3. Winkt der Haupuppe',nacht:'4. Wundert sich über die Nacht',suppe:'5. Bekommt Suppe von oben',traumgang:'6. Schläft im Marschieren',freunde:'7. Zählt seine Freunde: drei',weiter:'8. Trommelt weiter, alle sind fertig'},
spruch:{saeule:['Morning.','',1.6,2.8],nacht:['Night already?','',1.35,2.5],puppe:['She is shy.','',1.15,1.9],freunde:['Three!','',2.5,3.7],weiter:['Did we win?','',1.7,2.6],topf:['Three.','',1.6,2.25]},
schatten:function(f){return f==='gehen'||f==='traumgang'?[[0,46]]:[[4,f==='schlafen'?60:54],[-44,30]]},
ablauf:function(o){var da=o.da,geh=o.geh,K=o.K,L=function(f,n){da(f,K.dauer('thud',f)*n)};
 geh('gehen',121,246,{bo:1});geh('gehen',215,372);geh('gehen',275,430);da('stehen',1.6);L('spielen',2);L('singen',2);da('topf',0);da('stehen',.8);da('nacht',0);da('stehen',.8);da('suppe',0);da('stehen',.8);da('freunde',0);da('stehen',.8);L('essen',1);da('weiter',0);da('stehen',.8);L('schlafen',1.5);geh('traumgang',436,430);da('stehen',.8);da('puppe',0);da('stehen',.6);geh('gehen',562,430);da('saeule',0);da('stehen',1.2);geh('gehen',215,372,{li:1});geh('gehen',121,246,{li:1});geh('gehen',5,246,{li:1,bo:1})},
kulisse:function(g,z){var h=function(a,b){var q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},r=function(a,b,w,k,c){g.fillStyle=c;g.fillRect(a,b,w,k)},O='#191512',i;
 // Säule: linker Rand auf Bühne 620, das ist 58 vor seinem Fußpunkt
 r(610,431,76,9,'rgba(10,7,5,.45)');r(618,0,56,432,O);r(620,0,52,432,'#6a5f55');r(620,0,10,432,'#4a413a');r(660,0,8,432,'#857a6d');r(668,0,4,432,'#574d45');
 for(i=0;i<230;i++)r(620+(h(i,1)*50&~1),h(i,2)*430&~1,h(i,3)>.6?4:2,2,['#4a413a','#857a6d','#9c9082','#574d45'][i%4]);for(i=0;i<8;i++){var y=20+i*56;r(620,y,52,2,'#352d28');r(620,y+2,52,2,'#857a6d')}
 r(612,418,68,16,O);r(614,420,64,12,'#6a5f55');r(614,420,64,2,'#9c9082');r(614,428,64,4,'#4a413a');r(612,0,68,2,O);
 // die Stelle, an der er sie immer trifft, und eine Kerbe je Morgen
 r(620,328,10,12,'#352d28');r(622,330,6,8,'#4a413a');r(620,324,6,2,'#9c9082');for(i=0;i<9;i++)r(638+i*3+0,350,1,8,'#352d28');
 // Haupuppe: Strohsack mit Eimer, ohne Arme
 var X=532,Y=378;r(X-22,Y-2,48,8,'rgba(10,7,5,.45)');r(X-4,Y-40,10,40,O);r(X-2,Y-40,6,40,'#785030');r(X-2,Y-40,2,40,'#4e321b');r(X-16,Y-4,34,8,O);r(X-14,Y-2,30,4,'#4e321b');
 var S=[[-12,28],[-16,36],[-18,40],[-18,40],[-18,40],[-16,36],[-14,32],[-10,24]];S.forEach(function(q,k){r(X+q[0]-2,Y-96+k*8,q[1]+4,10,O)});S.forEach(function(q,k){r(X+q[0],Y-95+k*8,q[1],8,'#a8894f');r(X+q[0],Y-95+k*8,6,8,'#7a6236');r(X+q[0]+q[1]-6,Y-95+k*8,4,8,'#c9ad6e')});for(i=0;i<60;i++)r(X-14+(h(i,5)*32&~1),Y-92+(h(i,6)*56&~1),2,h(i,7)>.5?6:4,['#7a6236','#c9ad6e','#dcc58c','#5a4726'][i%4]);
 r(X-18,Y-66,40,6,O);r(X-16,Y-65,36,3,'#694129');r(X-8,Y-86,10,8,'#66301a');r(X-8,Y-86,10,2,'#93502b');for(i=0;i<4;i++)r(X-24+i*3+(i>1?36:0),Y-50+i*3,6,2,'#c9ad6e');
 r(X-14,Y-122,32,28,O);r(X-12,Y-120,28,24,'#414a50');r(X-12,Y-120,6,24,'#22272b');r(X+8,Y-120,6,24,'#69747b');r(X-14,Y-100,32,4,'#69747b');r(X-4,Y-114,4,4,O);r(X+8,Y-114,4,4,O);r(X-2,Y-106,12,2,O);r(X-4,Y-108,2,2,O);r(X+10,Y-108,2,2,O);for(i=0;i<9;i++)r(X-12+(h(i,8)*26&~1),Y-118+(h(i,9)*18&~1),4,2,i%2?'#93502b':'#66301a');
 // Kette der Kelle bis zur Decke
 if(z.s.f==='suppe'&&z.k<19){var a=Math.round(z.x)+18,b=Math.round(z.y)-233;for(i=0;b-i*6>-6;i++){r(a-2,b-i*6-3,4,6,O);r(a-1,b-i*6-2,2,4,i%2?'#a4b0b6':'#414a50')}}}};
