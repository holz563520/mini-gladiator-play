// WAS DIE DATEI TUT: KM2d (KELLERMUSIK_FAHRPLAN.md): Eintrag für Fistula mit Gerald auf der Prüfseite der Kellerband: Namen der Folgen, Sprüche, Schatten, Ablauf, dazu das Regal, das sie abräumt, und Gravius, dem sie gegen den Stiefel tritt. Vom Spiel nicht geladen.
(function(){'use strict';var G='gravius';
// Regal steht fest bei x 380, y 430 (dort dreht sie sich um); voll bis Bild 4 der Folge regal, danach leer
function regal(g,K,x,y,leer){K.male(g,'fistula','regalbrett',leer?1:0,x,y)}
function anfang(AB,f){for(var i=0;i<AB.length;i++)if(AB[i].f===f)return AB[i].a;return 1e9}
(window.KMWER=window.KMWER||{}).fistula={titel:'Fistula Wheeze und Gerald',stand:'Musterstück KM2d, wartet auf Freigabe, noch nicht im Spiel.',
namen:{stehen:'Steht, Gerald schaut weg',gehen:'Drei Schritte für einen',spielen:'Spielt Gerald',singen:'Singt, Gerald singt mit',essen:'Isst, Gerald will auch',schlafen:'Schläft auf dem Sack',augen:'1. Hält ihm die Augen zu',heu:'2. Füttert ihn, Heu fällt raus',regal:'3. Dreht sich um, Regal leer',kiefer:'4. Geralds Kiefer klappt',sorry:'5. Entschuldigt sich für ihn',tritt:'6. Tritt gegen ein Schienbein',buersten:'7. Bürstet seinen Schädel',wache:'8. Schläft, nur er bleibt wach'},
spruch:{augen:['Don\u2019t look, Gerald.','',.75,2.3],heu:['Slow eater.','',1.5,2.3],regal:['It was Gerald.','',1.75,2.45],kiefer:['You stay out','of this.',1.95,2.45],sorry:['He means well.','',.5,1.7],tritt:['Ow.','Iron.',1,2.1]},
schatten:function(f){return f==='schlafen'||f==='wache'?[[4,44]]:f==='gehen'?[[-2,34]]:[[2,38]]},
laden:function(K){return K.laden(G)},
// lage 'hinten' vor, 'vorn' nach der Figur; ohne z (Bildtafel) nur das leere Regal
dazu:function(g,K,lage,f,x,y,z,AB){if(!z){if(f==='regal')regal(g,K,x,y,1);return}
 var s=z.s;if(s.a==null){if(lage==='hinten'){if(f==='regal')regal(g,K,x,y,z.k>3);if(f==='tritt'){K.schatten(g,x+118,y-2,62);K.male(g,G,'stehen',Math.floor(z.q*5)%10,x+118,y-2,true)}}return}
 if((lage==='vorn')===(z.y<424)){var ab=anfang(AB,'regal')+4/8;regal(g,K,380,430,s.a+z.q>=ab)}
 if(lage!=='hinten')return;
 // Gravius kommt von rechts, wird getreten, lobt und geht wieder
 var t=s.a+z.q,t0=anfang(AB,'tritt'),v=K.schritt(G)*9,X=498,w=(790-X)/v,e=t0+K.dauer('fistula','tritt')+.2,l=K.dauer(G,'lob'),f2,k,gx=X,li=true;
 if(t<t0-w||t>e+l+w)return;if(t<t0){k=Math.floor((t-t0+w)*9);gx=790-k*7;f2='gehen'}else if(t<e){f2='stehen';k=Math.floor((t-t0)*5)}else if(t<e+l){f2='lob';k=Math.min(14,Math.floor((t-e)*7))}else{f2='gehen';k=Math.floor((t-e-l)*9);gx=X+k*7;li=false}
 k%=K.folge(G,f2).b.length;K.schatten(g,gx,428,62);K.male(g,G,f2,k,gx,428,li)},
ablauf:function(A){var da=A.da,geh=A.geh;geh('gehen',121,246,{bo:1});geh('gehen',215,372);geh('gehen',380,430);da('stehen',2.4);da('spielen',4);da('singen',12/7*2);
 ['augen','heu','regal','kiefer','sorry','tritt','buersten'].forEach(function(f){da(f,0);da('stehen',.8)});da('essen',14/6);da('schlafen',10/3);da('wache',0);da('stehen',1.2);geh('gehen',240,372,{li:1});geh('gehen',121,246,{li:1});geh('gehen',5,246,{li:1,bo:1})}};
})();
