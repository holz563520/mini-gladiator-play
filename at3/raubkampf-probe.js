// WAS DIE DATEI TUT: Bedienung der Probeseite raubkampf-probe.html (RAUBZUG_FAHRPLAN.md RZ5): sucht zu Betrieb, Bewachung und Anführer einen echten Posten der Testwelt (betriebe.js), holt einen Trupp aus dem Kampfkern,
// baut den Auftrag mit raubkampf.js und zeigt das Ergebnis. Auch für tools/rz-kampf.cjs und tests/at3-rz5-browser.cjs. Kein Spielstand.
'use strict';
(function(){
var K=window.AT3RAUBKAMPF,FP=window.AT3FANGPLATZ,BP=window.AT3BETRIEBPLATZ,BE=window.AT3BETRIEBE,$=function(i){return document.getElementById(i)},V='5750d378',SEED=563520,saat=1;
var NAME={2:'Strand',3:'Wüste',4:'Steppe',5:'Wald',6:'Sumpf',7:'Tundra',8:'Gebirge',9:'Schnee',13:'Grasland',14:'Savanne',15:'Mittelmeer-Busch',16:'Regenwald',17:'Mangroven'};
var HEIM={'iron-mine':8,'copper-mine':8,'tin-mine':7,'silver-mine':8,'gold-wash':13,'sulphur-pit':3,quarry:4,'marble-quarry':15,woodcutter:5,'resin-tapper':5,charcoal:5,fisher:13,'sea-fishery':2,'reed-cutter':6,'peat-cut':6,'salt-pan':2,hunter:5,trapper:9,'olive-grove':15,vineyard:15,'sheep-farm':4,'cattle-ranch':14};
function gross(id){return id.split('-').map(function(w){return w[0].toUpperCase()+w.slice(1)}).join(' ')}
function posten(id,stufe,boss){for(var zelle=saat*1000,i=0;i<200000;i++,zelle++){var p={id:id,nr:1,zelle:zelle,arb:1+zelle%6,x:0,y:0};if(BE.wachen(SEED,p).stufe===stufe&&BE.hatBoss(SEED,p)===boss)return p}throw new Error('kein Posten')}
function auftrag(o){for(var k in o||{})if(k==='saat')saat=o[k];else $(k).value=o[k];var id=$('betrieb').value,st=+$('stufe').value,nacht=$('zeit').value==='nacht',ort=$('ort').value==='pass'?HEIM[id]||13:+$('ort').value,m=+$('mann').value;
 return Promise.all([BE.bereit,window.AT3BERUECHTIGT.bereit]).then(function(){return window.AT3Kampf.erzeuge({seed:saat*7+m,teams:{blau:{art:'human',n:m,stufe:+$('guete').value},rot:{art:'human',n:1,stufe:1}}},'',V)}).then(function(T){
  var z=BE.ziel(SEED,posten(id,st,st>0&&$('boss').value==='ja'),4,{id:'o4',name:'Mootitby'},{name:'Old Marlo '+gross(id),tag:3,nacht:nacht,gefallen:[]});
  return K.auftrag({id:'probe:'+id+':'+st+':'+saat+':'+m,trupp:T.blau.map(function(e){return{g:e.kaempfer.g}}),ziel:z,welt:SEED,platz:{biom:ort,wasser:0,strasse:0,wald:ort===5||ort===16?2:1,fels:ort===8?2:1,schnee:ort===9?1:0,zeit:$('zeit').value,seed:saat*7919,neben:0,g:FP.GROSS}})})}
function zeig(a,e){var w=K.befehl(a,e,{q:'probe',k:1,tag:3});$('aus').textContent={sieg:'Gewonnen',verloren:'Verloren',rueckzug:'Zurückgezogen',leer:'Niemand da, kein Kampf'}[e.ausgang]+' · '+e.zeit+' s'+(e.rechenMs?' · gerechnet in '+Math.round(e.rechenMs)+' ms':'')+' · '+w.beute.length+' Stück Beute\n'+e.einheiten.map(function(u){return(u.team?'  ':'▸ ')+u.name+': '+(u.tot?'tot':u.unten?'am Boden':'steht')+', '+u.leben+' %'}).join('\n')}
function lauf(f,t){$('aus').textContent=t;return auftrag().then(function(a){return f(a).then(function(e){zeig(a,e);return e})}).catch(function(e){$('aus').textContent='Fehler: '+(e&&e.message||e)})}
$('los').onclick=function(){lauf(function(a){return K.oeffne(a,{v:V})},'…')};$('nur').onclick=function(){lauf(function(a){return K.nur(a,V)},'rechnet …')};
$('naechste').onclick=function(){var s=$('betrieb');s.selectedIndex=(s.selectedIndex+1)%s.options.length;$('aus').textContent=gross(s.value)};$('neu').onclick=function(){saat++;$('aus').textContent='Ort '+saat};
BP.LISTE.forEach(function(id){$('betrieb').add(new Option(gross(id),id))});$('ort').add(new Option('passend zum Betrieb','pass'));FP.BIOME.forEach(function(k){$('ort').add(new Option(NAME[k]||k,k))});
window.RK_PROBE={auftrag:auftrag}})();
