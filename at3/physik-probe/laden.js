// WAS DIE DATEI TUT: Physik-Probe (physik-probe.html), gemeinsame Teile für Hauptkern und Zeichenkerne: Liste der Spieldateien, Bilduhr, Testkämpfe, Mengen von 1000 und 10000 je Seite.
// Nur Testseite: Das Spiel lädt diese Datei nie. arena.js und alle Bewegungsdateien laufen hier unverändert.
'use strict';
(function(G){
var P=G.PPROBE={};
P.DATEIEN=['data','household','management','scout','sim','benchmark','school','weapon-art','schild-art','guertel-art','arena','block-contact','hit-contact','reach-ai','lion','hahn-engine','hahn-arena','hund','todes-fx','sturz-fx','gangarten','koennen-stufen','koennen/aufstehen','koennen/tritt','koennen/schildstoss','koennen/abstechen','koennen/kampfschritt','koennen-spiel'];
// Reihenfolge wie im Kampffenster (kampffenster.js mit ?fs=1)
P.NATUR=['ebenen','kern','koennen','mut','schwerkraft','fallen','liegen','aufstehen','schwert','kurz','zweihand','axt','speer','hellebarde','bogen','wucht','schild','parade','faust-gerade','faust-abwehr','faust-treffer','faust-tief','faust-haken','faust','haltung','treffer','gleichgewicht','drohen','ende','angst','gruppe'].map(function(n){return 'natur/'+n});
P.liste=function(neu){return P.DATEIEN.concat(neu?P.NATUR:[])};
// Die Spielschleife aus arena.js wird nicht losgelassen, sondern abgefangen: Hier zählt nur ihre Uhr. Steht der Kampf und ist battleView verborgen, stellt sie bloß die Figurenuhr weiter.
P.fange=function(){var alt=G.requestAnimationFrame;P.schleife=null;G.requestAnimationFrame=function(f){P.schleife=f;return 0};return function(){G.requestAnimationFrame=alt}};
P.uhr=function(t){var b=G.MG.s.battle,p=b.paused,r=G.requestAnimationFrame;b.paused=true;G.requestAnimationFrame=function(f){P.schleife=f;return 0};try{P.schleife(t)}finally{G.requestAnimationFrame=r;b.paused=p}};
P.regler=function(){return{actor:null,none:false,arena:true,effects:true,uncapped:true,stage:'',liveFps:15,liveCopy:'bitmap',simpleWounded:false,simplePose:false}};
P.einrichten=function(){var M=G.MG,S=M.s;M.renderTest=P.regler();M.benchmarkFinale=false;S.options.speed=1;S.options.closeups='off';S.options.shake=false;var alt=M.endBenchmark;P.fertig=false;P.schluss=function(){if(S.battle&&S.battle.benchmark)try{alt(-1,'Physik-Probe')}catch(e){}S.battle=null;P.fertig=false};M.endBenchmark=function(){P.fertig=true;return null}};
P.kampf=function(n0,n1,saat,mehr){var M=G.MG;P.schluss();var e=M.startBenchmark(Object.assign({count:Math.max(n0,n1),count0:n0,count1:n1,role0:'mixed',role1:'mixed',weapon0:'class',weapon1:'class',shield0:'auto',shield1:'auto',armor0:'auto',armor1:'auto',quality0:2,quality1:2,seed:saat||4711,league:0},mehr||{}));if(e)throw Error(e);M.setZoom(1);return M.s.battle};
// Übertragung: alles, was die Zeichnung vom Kampf braucht. Was sie selbst je Bild neu anlegt (Lagen der Zeichenfläche), bleibt weg.
var WEG={g:1,_wpM:1,_wpBase:1,_decorM:1,_decorBase:1,_P:1,_anch:1,_limbL:1,_vK:1,_aK:1,_tipW:1,_handLocal:1,_tipLocal:1,_paintCtx:1,_paintBase:1,_paintAt:1,_fsBoden:1};
var GTEIL=['blood','dead','fatigue','body','enemyGear','equipment','bisected','scars','gone'];
// Jeder Kern bekommt nur seine Leute und wen sie gerade angehen. mit: Kennungen vom letzten Bild dieses Kerns; wer neu dazukommt, wird samt Wunden und Ausrüstung geschickt.
var BEZUG=['target','engagedWith','grabbedBy','draggedBy','lastAttackerId','comboTarget','flankTarget'];
P.schlank=function(b,takt,ids,mit){var A=b.actors,ix=b._ix;if(!ix){ix=new Map(A.map(function(a,i){return[a.id,i]}));Object.defineProperty(b,'_ix',{value:ix,enumerable:false})}
 var will=new Set(ids);ids.forEach(function(id){var a=A[ix.get(id)];BEZUG.forEach(function(k){var v=a[k];if(typeof v==='string'&&ix.has(v))will.add(v)})});var aus=[];
 will.forEach(function(id){var i=ix.get(id),a=A[i],o={},k,v,g=a.g;for(k in a){if(WEG[k])continue;v=a[k];if(typeof v==='function'||v===undefined)continue;o[k]=v}
  var s=(g.dead?1:0)+'|'+(a.hitsTaken||0)+'|'+(a.falls||0)+'|'+(g.bisected?1:0)+'|'+!!a.aid+!!a.selfAid,q={blood:g.blood,dead:g.dead};if(mit.get(id)!==s||(takt+i)%20===0)GTEIL.forEach(function(n){if(g[n]!==undefined)q[n]=g[n]});mit.set(id,s);aus.push([i,o,q])});
 mit.forEach(function(_,id){if(!will.has(id))mit.delete(id)});return aus};
P.rest=function(b){return{time:b.time,cinematic:null,leaders:[]}};
// Fehlende Werte werden auf undefined gesetzt statt gelöscht: Gelöschtes macht die Kämpfer für den Rechner deutlich langsamer.
P.uebernimm=function(b,L){for(var i=0;i<L.length;i++){var o=L[i][1],a=b.actors[L[i][0]],alt=b._von[L[i][0]],k;if(alt)for(k in alt)if(!(k in o))a[k]=undefined;for(k in o)a[k]=o[k];Object.assign(a.g,L[i][2]);b._von[L[i][0]]=o}};
P.schnell=function(o){function F(){}F.prototype=o;new F();return o};
// Aufteilen auf Zeichenkerne: nach Tiefe sortiert in Streifen. Der hintere Streifen wird zuerst aufgelegt, damit stimmt Drunter und Drüber ohne Sonderregel.
// Geschnitten wird dort, wo hintereinander stehende Leute am weitesten auseinander sind, damit Kämpfende möglichst auf demselben Kern liegen.
// Wer zuschlägt, wird jedes Bild neu gemalt, wer ruhig steht nur 15-mal je Sekunde, Liegende fast nie: Danach wird die Arbeit gewogen.
var RUHIG={idle:1,move:1,guard:1,wait:1,circle:1,retreat:1};
P.last=function(a){return a.g.dead||a.down?.25:a.swing>0||!RUHIG[a.state]?1:.45};
P.streifen=function(A,n){var L=A.filter(function(a){return !(a.g&&a.g.gone)}).slice().sort(function(a,b){return a.y-b.y}),S=[0],aus=[],von=0,i,k;L.forEach(function(a,i){S.push(S[i]+P.last(a))});var ges=S[L.length];
 for(k=1;k<n;k++){var ziel=ges*k/n,sp=ges/n*.15,best=-1,gb=-1;for(i=von+1;i<L.length;i++){if(Math.abs(S[i]-ziel)>sp){if(best<0&&S[i]>ziel){best=i;break}continue}var d=L[i].y-L[i-1].y+Math.min(60,Math.abs(L[i].x-L[i-1].x))*.2;if(d>gb){gb=d;best=i}}if(best<0)best=L.length;aus.push(L.slice(von,best).map(function(a){return a.id}));von=best}
 aus.push(L.slice(von).map(function(a){return a.id}));return aus};
// Mengenprobe: kein Kampf, nur Zeichnen. Alle laufen und schlagen, mit 40 echten Kämpfern als Vorlage. teil/teile: nur diesen Streifen anlegen.
P.menge=function(jeSeite,teil,teile){var M=G.MG,b=P.kampf(20,20,4711),V=b.actors,ges=jeSeite*2,spalten=Math.ceil(Math.sqrt(ges*1.9)),zeilen=Math.ceil(ges/spalten),f=Math.max(1,spalten*46/1040,zeilen*56/720),z0=Math.floor(zeilen*teil/teile),z1=Math.floor(zeilen*(teil+1)/teile),A=[];
 b.width=1040*f;b.height=720*f;b.view=1;b.obstacles=[];b.paused=false;
 for(var z=z0;z<z1;z++)for(var s=0;s<spalten;s++){var i=z*spalten+s;if(i>=ges)break;var team=s<spalten/2?0:1,q=V[(i*7)%20+team*20]||V[i%40],a=Object.assign({},q);a.id='m'+i;a.team=team;a.x=(s+.7)*b.width/(spalten+.4);a.y=(z+1.6)*b.height/(zeilen+1.2);a.a=team?Math.PI:0;a._i=i;a.phase=i*.7;A.push(a)}
 b.actors=A;b._ges=ges;return b};
P.mengeSchritt=function(b,t){for(var i=0;i<b.actors.length;i++){var a=b.actors[i],u=(t*.9+a._i*.137)%1.6;if(u<.5){a.state='attack';a.swingKind='slash';a.swingMax=.5;a.swing=.5-u;a.wind=0;a.moveSpeed=0}else{a.state='move';a.swing=0;a.moveSpeed=a.gaitSpeed=60;a.phase=a._i*.7+t*6}}};
})(typeof self!=='undefined'?self:globalThis);
