// WAS DIE DATEI TUT: Leben auf dem Platz (HAUPTMENUE_FAHRPLAN.md, Schritt HM3): weitere Haltungen der echten Reisenden (spucken, werfen, meckern, schubsen, zerren …) und der kurze Schwertkampf.
// · Kampfkern: hängt sich an ludus/dieb-figur.js (self.L4DIEBKERN, Auftrag „verfolgerbild“) und trägt nur neue Haltungen in dessen Tafeln VPOSEN und VERF ein. Dieselbe 1.0-Figur, dieselbe Kleidung.
//   Der Auftrag „verfolgerbild“ mit platz:'kampf' zeichnet Gladiatoren mit ihrer eigenen Ausrüstung (1.0 renderLudusActors, Zustände guard, attack, block, kick, down).
// · Hauptkern und Node: L4PLATZFIGUR = {VERF (Bilder, Zeiten, Weg je Runde), KAMPF, bildVon}. Muss in beiden Kernen gleich nach dieb-figur.js geladen werden.
// Noch von keiner Seite des Spiels geladen (wartet auf Freigabe); die Probeseite tools/hm-szenen.cjs lädt sie. Nichts im Spielstand, kein Spielzufall.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,F=NODE?require('../dieb-figur.js'):root.L4DIEBKERN||root.L4DIEBFIGUR;if(!F)return;
var P=Math.PI,W0={t:0,l:0,n:0,r:[7,0,0],f:[-7,0,0],m:[13,-31],o:[-10,-31],v:0,k:[0,0,0],b:1,weh:0};
function H(o){return Object.assign({},W0,o)}
// n Bilder, d Dauer je Bild (ms), treffer = Bild, in dem es passiert, ein = läuft einmal und bleibt stehen, weg = Weltpunkte je Runde
var VERF={
 gehen:{n:8,d:[95,95,95,95,95,95,95,95],weg:25},
 stehen:{n:4,d:[900,340,760,420]},
 kopf:{n:4,d:[190,170,190,170]},
 meckern:{n:4,d:[240,200,260,220]},
 spucken:{n:7,d:[260,340,300,90,150,260,320],treffer:3,ein:1},
 werfen:{n:6,d:[220,260,70,90,180,260],treffer:2,ein:1},
 knopf:{n:5,d:[300,360,420,260,300],treffer:2,ein:1},
 jubeln:{n:4,d:[170,150,170,150]},
 lachen:{n:4,d:[130,120,130,120]},
 schubsen:{n:4,d:[190,90,200,220],treffer:1,ein:1},
 taumeln:{n:3,d:[110,150,260],ein:1},
 geschlagen:{n:4,d:[90,140,130,150]},
 liegen:{n:4,d:[620,620,150,150],folge:{ruhig:[0,1],windet:[2,3]}},
 ziehen:{n:4,d:[190,170,190,170],weg:20},
 gezogen:{n:4,d:[130,150,130,150],weg:20},
 modell:{n:2,d:[1500,700]}
};
var POSEN={
 gehen:null,
 stehen:[H({m:[12,-29],o:[-11,-30]}),H({m:[12,-29],o:[-11,-31],k:[.05,1,.6]}),H({m:[12,-30],o:[-11,-30],k:[-.05,-.6,0]}),H({m:[12,-29],o:[-11,-30],k:[.02,.6,1]})],
 // Hände in die Hüften, der Kopf geht langsam hin und her
 kopf:[H({l:2,m:[10,-37],o:[-12,-37],k:[.05,2.6,.6]}),H({l:2,m:[10,-37],o:[-12,-37],k:[.02,.4,.2]}),H({l:2,m:[10,-37],o:[-12,-37],k:[-.06,-2.4,.6]}),H({l:2,m:[10,-37],o:[-12,-37],k:[0,0,.2]})],
 meckern:[H({l:5,n:.03,m:[29,-55],o:[-12,-37],w:'ruf',k:[.04,1.6,0]}),H({l:3,m:[23,-47],o:[-12,-37],k:[0,.4,0]}),H({l:6,n:.04,m:[30,-59],o:[-13,-38],w:'ruf',k:[.07,2,.4]}),H({l:3,m:[24,-50],o:[-12,-37],w:'wut',k:[.02,.6,0]})],
 // Kopf zurück, sammeln, vorschnellen, Ärmel über den Mund
 spucken:[H({l:-2,m:[11,-35],o:[-12,-35],k:[-.06,-1,0]}),H({t:1,l:-6,n:-.06,m:[9,-37],o:[-14,-37],k:[-.2,-2.4,0]}),H({t:1.5,l:-8,n:-.08,m:[8,-38],o:[-15,-38],k:[-.26,-3,-.4],r:[9,0,0]}),
  H({t:2,l:12,n:.1,m:[-4,-40],o:[-18,-42],k:[.12,4,1],w:'ruf',r:[13,0,0],f:[-9,0,.3]}),H({t:2,l:10,n:.08,m:[0,-39],o:[-17,-40],k:[.1,3,1],r:[13,0,0],f:[-9,0,.2]}),H({l:4,m:[17,-58],o:[-12,-36],k:[.03,1,0]}),H({l:2,m:[12,-33],o:[-11,-33],k:[-.04,0,0]})],
 werfen:[H({l:-2,m:[-6,-50],o:[15,-46],r:[9,0,0],f:[-8,0,0],w:'wut'}),H({t:2,l:-9,n:-.09,m:[-17,-68],o:[21,-52],r:[11,-3,-.2],f:[-8,0,0],w:'wut',k:[-.05,-1,0]}),H({t:1,l:7,n:.05,m:[22,-76],o:[2,-42],r:[14,0,0],f:[-9,0,.3],w:'ruf'}),
  H({t:3,l:14,n:.12,m:[31,-49],o:[-9,-40],r:[14,0,0],f:[-10,0,.5],w:'ruf'}),H({t:2,l:9,n:.07,m:[21,-34],o:[-10,-37],r:[13,0,0],f:[-9,0,.2]}),H({l:2,m:[12,-34],o:[-11,-34]})],
 knopf:[H({l:3,m:[8,-36],o:[-11,-32],k:[.1,1,1]}),H({l:4,m:[20,-46],o:[-11,-33],k:[.14,2,1]}),H({t:7,l:17,n:.12,m:[30,-28],o:[-12,-36],k:[.12,2,2],r:[12,0,0],f:[-8,0,.3]}),H({l:4,m:[19,-46],o:[-11,-34],k:[-.05,0,0]}),H({m:[13,-31],o:[-10,-31]})],
 jubeln:[H({t:1,m:[20,-86],o:[-16,-84],w:'ruf',k:[-.05,0,0]}),H({t:-2,m:[15,-92],o:[-12,-78],w:'ruf',r:[7,-2,.2],f:[-7,-2,.2],k:[-.08,0,0]}),H({t:1,m:[17,-80],o:[-18,-90],w:'ruf',k:[.03,1,0]}),H({t:-2,m:[21,-90],o:[-14,-86],w:'ruf',r:[7,-2,.2],f:[-7,-2,.2],k:[-.05,0,0]})],
 lachen:[H({t:1,l:-2,m:[9,-38],o:[7,-36],v:1,w:'ruf',a:1,k:[-.12,-1,0]}),H({t:2.4,l:1,m:[9,-37],o:[7,-35],v:1,w:'ruf',a:1,k:[-.06,0,1]}),H({t:1,l:-3,m:[9,-38],o:[7,-36],v:1,w:'ruf',a:1,k:[-.14,-1.4,0]}),H({t:2.6,l:3,n:.02,m:[24,-50],o:[7,-35],w:'ruf',a:1,k:[-.02,1,1]})],
 schubsen:[H({t:2,l:-3,m:[10,-52],o:[8,-50],v:1,w:'wut',r:[8,0,0],f:[-9,0,0]}),H({t:3,l:12,n:.1,m:[33,-54],o:[31,-51],v:1,w:'ruf',r:[14,0,0],f:[-11,0,.5]}),H({t:2,l:9,n:.07,m:[30,-52],o:[28,-49],v:1,w:'ruf',r:[14,0,0],f:[-10,0,.4]}),H({l:3,m:[17,-48],o:[-12,-42],w:'wut',r:[9,0,0]})],
 taumeln:[H({t:1,l:-8,n:-.12,m:[19,-66],o:[-22,-62],w:'weh',r:[13,-5,-.4],f:[-9,0,0],k:[-.12,-2,0]}),H({t:4,l:-6,n:-.09,m:[24,-60],o:[-24,-70],w:'weh',r:[8,-2,-.2],f:[-15,0,0],k:[-.08,-1,0]}),H({t:3,l:2,m:[19,-46],o:[-16,-46],w:'wut',r:[9,0,0],f:[-11,0,0]})],
 geschlagen:[H({t:2,l:-9,n:-.12,m:[13,-46],o:[-17,-48],w:'weh',k:[-.26,-4,0],r:[9,0,-.1],f:[-10,0,0]}),H({t:4,l:-6,n:-.08,m:[14,-62],o:[-14,-44],w:'weh',k:[-.16,-3,1],r:[8,0,0],f:[-12,0,0]}),H({t:5,l:6,n:.06,m:[13,-66],o:[8,-64],v:1,w:'weh',a:1,k:[.12,1,2],r:[9,0,0],f:[-10,0,.1]}),H({t:3,l:3,m:[17,-54],o:[12,-52],v:1,w:'wut',r:[9,0,0],f:[-9,0,0]})],
 liegen:[0,1,2,3].map(function(i){return{liegt:1,wind:i>1,i:i,k:[0,0,0],b:1,weh:0,stern:i<2?i*3+1:0,a:i<2}}),
 // rückwärts gehen und dabei jemanden an Arm und Kragen mitnehmen
 ziehen:[0,1,2,3].map(function(i){var s=[1,0,-1,0][i];return H({t:3,l:-8,n:-.07,m:[29,-50],o:[26,-46],v:1,w:i&1?'wut':'ruf',r:[8+s*7,i===1?-4:0,0],f:[-8-s*7,i===3?-4:0,.1],k:[.05,1,0]})}),
 gezogen:[0,1,2,3].map(function(i){return H({t:5+(i&1),l:-10,n:-.14,m:[24+(i&1)*5,-70-(i&2)*4],o:[-22,-58+(i&1)*6],w:i%3?'ruf':'wut',r:[17,0,-.45],f:[9,0,-.35],k:[-.06,-1,0]})}),
 // Modell stehen: Brust heraus, Hand auf der Hüfte, Kinn hoch
 modell:[H({t:-1,l:-3,m:[11,-38],o:[-14,-39],r:[12,0,-.1],k:[-.12,-.6,0]}),H({t:-1,l:-3,m:[11,-38],o:[-14,-39],r:[12,0,-.1],k:[-.02,2,0],b:-1})]
};
Object.keys(VERF).forEach(function(k){F.VERF[k]=VERF[k];if(F.VPOSEN)F.VPOSEN[k]=POSEN[k]||[]});

// ══════ Schwertkampf ══════ Zustände des 1.0-Zeichners; Bild treffer = Klinge am weitesten vorn
var KAMPF={
 gehen:{n:8,d:[95,95,95,95,95,95,95,95],weg:25},
 deckung:{n:4,d:[210,190,210,190]},
 hieb:{n:6,d:[170,210,50,60,70,150],treffer:3,ein:1},
 ueber:{n:6,d:[190,250,50,60,80,180],treffer:3,ein:1},
 stich:{n:5,d:[190,170,60,110,170],treffer:2,ein:1},
 block:{n:2,d:[90,240],ein:1},
 getroffen:{n:3,d:[90,140,190],ein:1},
 tritt:{n:5,d:[90,90,120,90,110],treffer:2,ein:1},
 fallen:{n:3,d:[110,130,700],ein:1},
 jubel:{n:4,d:[230,200,230,200]}
};
var KZ={
 deckung:[0,1,2,3].map(function(i){return{state:'guard',phase:i*P/2,moveSpeed:0,_y:i&1?0:0,_x:[0,1,2,1][i]}}),
 hieb:[{state:'attack',technique:'slash',wind:.5,windMax:1},{state:'attack',technique:'slash',wind:.03,windMax:1}].concat([.85,.55,.3,.08].map(function(s){return{state:'attack',swingKind:'slash',swingMax:1,swing:s}})),
 ueber:[{state:'attack',technique:'overhead',wind:.5,windMax:1},{state:'attack',technique:'overhead',wind:.03,windMax:1}].concat([.85,.55,.3,.08].map(function(s){return{state:'attack',swingKind:'overhead',swingMax:1,swing:s}})),
 stich:[{state:'attack',technique:'thrust',wind:.4,windMax:1},{state:'attack',technique:'thrust',wind:.03,windMax:1}].concat([.7,.45,.12].map(function(s){return{state:'attack',swingKind:'thrust',swingMax:1,swing:s}})),
 block:[{state:'guard',block:1,guardTime:.4},{state:'guard',block:1,guardTime:.2,_x:-2}],
 getroffen:[{state:'guard',hit:.23,facePain:1,_x:-3,tiltL:-6},{state:'guard',hit:.05,facePain:1,_x:-5,tiltL:-9},{state:'guard',facePain:1,_x:-3,tiltL:-3}],
 tritt:[.9,.7,.5,.3,.1].map(function(q){return{state:'kick',technique:'kick',kickTimer:.48*q}}),
 fallen:[{state:'guard',hit:.2,facePain:1,_x:-4,tiltL:-12,tiltN:-.18},{state:'guard',facePain:1,_x:-8,tiltL:-14,tiltN:-.42,_y:3},{down:true,fallSide:-1,state:'idle'}],
 jubel:[0,1,2,3].map(function(i){return{state:'guard',arme:1,shoutTimer:1,i:i}})
};
F.KAMPF=KAMPF;
var API={VERF:VERF,POSEN:POSEN,KAMPF:KAMPF,KZ:KZ,
 // Bildnummer nach ms, ein: bleibt am Ende stehen
 bildVon:function(T,h,ms,aus){var q=T[h];if(!q)return 0;var R=q.folge?q.folge[aus]||q.folge.ruhig:null,n=R?R.length:q.n,s=0,i;for(i=0;i<n;i++)s+=q.d[R?R[i]:i];ms=Math.max(0,ms||0);if(q.ein&&ms>=s)return R?R[n-1]:n-1;ms%=s;for(i=0;i<n;i++){ms-=q.d[R?R[i]:i];if(ms<0)break}i=Math.min(i,n-1);return R?R[i]:i},
 dauer:function(T,h){return T[h].d.reduce(function(a,b){return a+b},0)},
 bis:function(T,h){var q=T[h],s=0;for(var i=0;i<(q.treffer||0);i++)s+=q.d[i];return s}};
if(NODE){module.exports=API;return}
if(root.document&&root.L4){root.L4PLATZFIGUR=API;return}

// ══════ Kampfkern ══════
var kernAlt=F.kern;F.kern=function(M,w,verf,K){return w&&w.platz==='kampf'?kampf(M,w):kernAlt(M,w,verf,K)};
var CW=150,CH=130,AX=75,AY=104;
function kampf(M,w){var L=Array.isArray(w.gs)?w.gs:[w],mr=Math.random,s=11,sm=M.skillMoves,sn=M.shieldNearOff;try{Math.random=function(){s=s*16807%2147483647;return s/2147483647};M.shieldNearOff=true;return{bilder:L.slice(0,4).map(function(e){return e&&e.g?einer(M,e):null})}}finally{Math.random=mr;M.skillMoves=sm;M.shieldNearOff=sn}}
// dreifach groß gezeichnet, je Bildpunkt die häufigste Farbe seiner neun: scharfe Punkte wie bei Dieben und Reisenden (TD2)
var SS=3,Z9=new Int32Array(9);
function mehrheit(x,ziel,n,cols){var W=CW*SS,q=new Int32Array(x.getImageData(0,0,W,CH*SS).data.buffer),u,v,i,j,k,m,c;
 for(v=0;v<CH;v++)for(u=0;u<CW;u++){k=v*SS*W+u*SS;var c0=q[k],gl=1,leer=0,best=0;for(i=0;i<9;i++){c=q[k+(i/3|0)*W+i%3];Z9[i]=c;if(c!==c0)gl=0;if(!(c>>>24))leer++}if(leer>4)continue;m=c0;
  if(!gl)for(i=0;i<9;i++){if(!(Z9[i]>>>24))continue;var z=0;for(j=0;j<9;j++)if(Z9[j]===Z9[i])z++;if(z>best||z===best&&i===4){best=z;m=Z9[i]}}
  var al=m>>>24;if(al<255&&!((m&255)<60&&(m>>16&255)<60&&al<90)){if(al<=120)continue;m=m|0xff000000}ziel[v*cols*CW+n*CW+u]=m}}
function einer(M,e){var ce=new root.OffscreenCanvas(CW*SS,CH*SS),x=ce.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;
 var g=JSON.parse(JSON.stringify(e.g)),aus={},bytes=0,mass=(g.height||180)/180,E=g.equipment||{},namen=(e.nur||Object.keys(KAMPF)).filter(function(h){return KAMPF[h]});
 if(E.weapon&&typeof E.weapon==='object'){g.enemyGear={weapon:E.weapon,secondary:null,shield:E.shield||null,armor:E.armor||{}};g.equipment={weapon:null,secondary:null,shield:null,armor:{}}}      // im Kampfkern gibt es kein Lager: ganze Stücke stehen in enemyGear
 namen.forEach(function(h){var N=KAMPF[h].n,c=new root.OffscreenCanvas(CW*N,CH),kx=c.getContext('2d',{willReadFrequently:true}),id=kx.createImageData(CW*N,CH),ziel=new Int32Array(id.data.buffer),i;
  for(i=0;i<N;i++){var z=h==='gehen'?{state:'move',moveSpeed:40,phase:i/N*2*P}:KZ[h][i];
   M.skillMoves=z.tiltL||z.arme?{active:true,motion:function(a,q,r){r.lean+=z.tiltL||0;r.tilt+=z.tiltN||0;return r},evade:function(){return null},
     pose:z.arme?function(){var u=z.i;return{main:{x:15+(u&1)*4,y:-88-(u&1)*5},off:{x:-15,y:-84-(u>>1)*5},angle:-1.35+(u&1)*.25}}:function(){return null}}:null;
   x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,CW*SS,CH*SS);x.save();x.setTransform(SS,0,0,SS,(AX+(z._x||0))*SS,(AY+(z._y||0))*SS);
   try{M.renderLudusActors(x,[Object.assign({g:g,team:e.team|0,ammo:0,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:0,down:false,fallSide:-1,id:'pl-'+e.id,cool:0,phase:0,moveSpeed:0,closeCombat:true,dressings:{},bloodMarks:{},embedded:[],hit:0,stagger:0,fallTimer:0},z)])}finally{x.restore()}
   mehrheit(x,ziel,i,N)}kx.putImageData(id,0,0);
  // eng zuschneiden, gleicher Kasten für alle Bilder
  var d=kx.getImageData(0,0,CW*N,CH).data,l=AX-1,r=AX+1,t=AY-1,u=AY,X,Y,q;for(Y=0;Y<CH;Y++)for(X=0;X<CW*N;X++)if(d[(Y*CW*N+X)*4+3]>20){q=X%CW;if(q<l)l=q;if(q>r)r=q;if(Y<t)t=Y;if(Y>u)u=Y}
  var b=r-l+1,hh=u-t+1,o=new root.OffscreenCanvas(b*N,hh),k=o.getContext('2d');for(i=0;i<N;i++)k.drawImage(c,i*CW+l,t,b,hh,i*b,0,b,hh);
  aus[h]={bild:o.transferToImageBitmap(),cw:b,ch:hh,ax:AX-l,ay:AY-t,n:N,zeilen:1,dauer:KAMPF[h].d,treffer:KAMPF[h].treffer,weg:KAMPF[h].weg?Math.round(KAMPF[h].weg*mass*10)/10:undefined,bytes:b*N*hh*4};bytes+=aus[h].bytes});
 return{id:e.id,mass:mass,halt:aus,bytes:bytes}}
})(typeof self!=='undefined'?self:globalThis);
