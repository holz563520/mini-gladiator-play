// WAS DIE DATEI TUT: 3D-Musterfigur (nur Probeseite): die drei Mustermänner als gewöhnliche Gladiatordaten (makeGladiator) und das Abgreifen der Originalköpfe aus arena.js zum Vergleich.
(function(root){
'use strict';
var MUSTER=[
 {name:'Crixus Ferox',origin:'Gallien',potential:78,saat:11,height:188,weight:97,muscle:52,ap:{skin:'#d3a08a',shade:'#a17561',hair:'#943f27',style:11,beard:7}},
 {name:'Varro Nerva',origin:'Nubien',potential:84,saat:23,height:181,weight:84,muscle:47,ap:{skin:'#71462f',shade:'#4a3025',hair:'#201c1b',style:5,beard:5}},
 {name:'Felix Gallus',origin:'Rom',potential:44,saat:37,height:169,weight:78,muscle:36,ap:{skin:'#edc9a4',shade:'#b88b69',hair:'#6d4930',style:6,beard:4,faceSeed:'f1313'}}];
function mann(M,i){var m=MUSTER[i],alt=M.s.rng;M.s.rng=m.saat*7919;var g;try{g=M.makeGladiator(3)}finally{M.s.rng=alt}g.id='figur3d-'+i;delete g.appearance;M.ensureIdentity(g);g.name=m.name;g.origin=m.origin;g.potential=m.potential;g.height=m.height;g.weight=m.weight;g.muscle=m.muscle;Object.assign(g.appearance,m.ap);if(m.nase)g.nose=m.nase;
 g.fatigue=0;g.blood=100;g.stats.morale=50;return g}
// Zustand der Kampffigur, bei dem expression() die gewünschte Miene liefert
var LAGE={ruhig:{},wuetend:{wind:.01},angst:{surrendered:true},schmerz:{facePain:1},schrei:{shoutTimer:1},bewusstlos:{down:true},tot:{tot:true}};
// Kopf der Kampffigur aus arena.js, unverändert: layerTap meldet Anfang und Ende des Kopfs, dazwischen liegt nur er auf der Fläche
function arenaKopf(M,g,miene,o){o=o||{};var k=o.k||8,c=document.createElement('canvas');c.width=40*k;c.height=60*k;var x=c.getContext('2d',{willReadFrequently:true}),aus=null,alt=M.layerTap,L=Object.assign({},LAGE[miene]||{}),tot=g.dead,lage=null;
 if(L.tot){g.dead=true;L.down=true}M.layerTap=function(n){if(n==='head'&&!aus){x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.restore();lage=1}else if(!n&&lage===1){lage=2;aus=document.createElement('canvas');aus.width=c.width;aus.height=c.height;aus.getContext('2d').drawImage(c,0,0)}};
 var down=L.down;delete L.down;delete L.tot;
 try{x.translate(18*k,(g.height/180*1.14*66*.6+13)*k/.6/1);x.scale(k/.6/(g.height/180*1.14),k/.6/(g.height/180*1.14));// liegend wäre der Kopf gedreht: dann nur die Miene setzen
  var a=Object.assign({g:g,team:0,ammo:0,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:o.hinten?-Math.PI/2:0,down:false,fallSide:-1,id:g.id,cool:0,phase:0,moveSpeed:0,closeCombat:true,state:'guard',practice:true,armFront:false,eyesClosed:false},L);
  if(down){var n=M.natur;M.natur=Object.assign({},n,{angst:new Proxy({},{get:function(_,k){return function(){return k==='miene'?L0:null}}})});var L0=miene==='tot'?'dead':'unconscious';g.dead=tot;try{M.renderLudusActors(x,[a])}finally{M.natur=n}}
  else M.renderLudusActors(x,[a])}finally{M.layerTap=alt;g.dead=tot}
 return aus||c}
root.AT3FIGUR3D=Object.assign(root.AT3FIGUR3D||{},{maenner:{MUSTER:MUSTER,mann:mann,arenaKopf:arenaKopf}});
})(typeof window!=='undefined'?window:self);
