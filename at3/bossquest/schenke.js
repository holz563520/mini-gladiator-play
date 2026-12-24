// WAS DIE DATEI TUT: Bertas Spuren auf dem Spielfeld (AT3 Schritt BO12, BOSSE_FAHRPLAN.md; window.L4SCHENKE): der betrunkene Heimkehrer hinter dem Tor und das Wirtshausschild „No Refunds“ an der Mauer. Reine Darstellung von daten(z) (bossquest.js).
// Geladen von ludus/schuldenbuch.js, sobald daten.heim da ist oder Berta auf dem geraden Weg besiegt wurde. meld(d, O) zeigt genau das, was diese Meldung sagt, und räumt den Rest weg.
// Heimkehrer: der echte Gladiator (heim.pid, volle 1.0-Figur aus dem Kampfkern, Auftrag ludusbild), von 22 bis 6 Uhr. Er schwankt auf der Stelle und singt einmal beim Kommen, danach auf Antippen (Sprechblase im Ton „betrunken“, ludus/sprechblase.js).
//  Seine gewöhnliche Figur (leute.js) ist so lange unsichtbar: niemand steht zweimal da.
// Schild: einmal gemalt, hängt an zwei Haken an der Mauer, Antippen sagt einen Satz.
// Kosten: je ein kleines vorgezeichnetes Bild und ein drawImage, sonst nichts. Nichts im Spielstand. Texte: heim und schild in sprache/bossquest/wirtin-en.json. Notausschalter ?bo12=0, ?bo=0.
(function(root){
'use strict';
var D=root.document,Q=root.location&&root.location.search||'';if(!D||/[?&]bo(12)?=0(?![0-9])/.test(Q))return;
var MANN=[600,1286],TAFEL=[597,1300,54,47],O=null,TX=null,LADT=null,H=null,S=0,BILD=null,LETZT={},FEHLER='',BLASE=null;
function lade(){return LADT||(LADT=O.json('sprache/bossquest/wirtin-en.json').then(function(t){TX=t},function(e){LADT=null;throw e}))}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function sag(P,k,L,ton){var i=0;if(!L||!L.length)return;do{i=Math.floor(Math.random()*L.length)}while(L.length>1&&i===LETZT[k]);LETZT[k]=i;if(BLASE&&BLASE.zu)BLASE.zu();BLASE=null;
 if(root.L4BLASE)BLASE=root.L4BLASE.sag({x:P[0],y:P[1]},L[i],ton?{ton:ton,ms:2800}:{ms:2600});else if(root.L4.zeige)root.L4.zeige({x:P[0],y:P[1]-6},'“'+L[i]+'”',{ms:3800})}

// ── Der Heimkehrer ──
// Seine gewöhnliche Figur auf dem Platz (leute.js) malt so lange nichts und lässt sich nicht antippen
var STILL=null;
function verstecke(pid){var N=root.L4LEUTE,L=N&&N.liste?N.liste():[],F,i,f;for(i=0;i<L.length;i++)if(+L[i].id===pid)f=L[i].figId;if(!f)return;for(F=root.L4.figuren(),i=0;i<F.length;i++)if(F[i].id===f){if(STILL&&STILL.f===F[i])return;zeige();STILL={f:F[i],male:F[i].male,tw:F[i].tw,th:F[i].th};F[i].male=function(){};F[i].tw=F[i].th=.01;return}}
function zeige(){var X=STILL;if(!X)return;STILL=null;X.f.male=X.male;X.f.tw=X.tw;X.f.th=X.th}
function singe(){if(H)sag([MANN[0],MANN[1]-62],'lied',TX.heim.lieder,'betrunken')}
function weg(){zeige();H=null;BILD=null;root.L4.entferne('bo12-heim')}
function mann(h){var k=h.pid+':'+h.n;if(H&&H.k===k)return Promise.resolve();weg();var X=H={k:k,pid:h.pid};
 return O.kern().glaDaten({person:h.pid}).then(function(r){if(!r||!r.g||H!==X)return null;return root.L4MARKT.werk.frage('ludusbild',{gs:[{id:'bo12'+h.pid,g:r.g}],schmal:1})}).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(!b||H!==X)return;
  // Stehbild (Spalte 8), einmal ausgeschnitten; der Krug steht neben ihm
  var c=leinwand(b.cw,b.ch||b.bild.height);c.getContext('2d').drawImage(b.bild,8*b.cw,0,b.cw,c.height,0,0,b.cw,c.height);if(b.bild.close)b.bild.close();BILD={c:c,ax:b.ax,ay:b.ay};var geprueft=0;verstecke(h.pid);
  root.L4.figur({id:'bo12-heim',name:TX.heim.name,art:'heimkehrer',x:MANN[0],y:MANN[1],fy:MANN[1],bw:80,bh:90,unten:8,tw:30,th:62,kopf:60,dir:0,col:0,male:function(g){var B=BILD,t=root.performance.now();if(!B)return;if(t-geprueft>1000){geprueft=t;verstecke(X.pid)}
    var s=Math.floor(t/125)/8,w=Math.sin(s*1.7)*.085+Math.sin(s*.61)*.05,x=Math.round(Math.sin(s*.85)*4);R(g,MANN[0]-13+x,MANN[1]-2,26,4,'rgba(20,16,10,.35)');krug(g,MANN[0]+20,MANN[1]+2);
    g.save();g.translate(MANN[0]+x,MANN[1]);g.rotate(w);g.drawImage(B.c,-B.ax,-B.ay);g.restore()},tippen:function(){singe();return null}});
  root.setTimeout(function(){if(H===X&&!D.querySelector('#sbF,#sbK,#bgF'))singe()},900)})}
function krug(g,x,y){R(g,x-1,y-10,10,11,'#24140a');R(g,x,y-9,8,9,'#8a5a30');R(g,x+1,y-9,2,9,'#a9743f');R(g,x,y-6,8,1,'#4a3220');R(g,x,y-2,8,1,'#4a3220');R(g,x+8,y-8,3,1,'#24140a');R(g,x+10,y-7,1,4,'#24140a');R(g,x+8,y-3,3,1,'#24140a');R(g,x+1,y-11,6,2,'#efe6cc');R(g,x+5,y-1,7,2,'rgba(200,160,70,.55)')}

// ── Das Schild ── Buchstaben 4 × 5
var ZEI={N:['#..#','##.#','#.##','#..#','#..#'],O:['.##.','#..#','#..#','#..#','.##.'],R:['###.','#..#','###.','#.#.','#..#'],E:['####','#...','###.','#...','####'],F:['####','#...','###.','#...','#...'],U:['#..#','#..#','#..#','#..#','.##.'],D:['###.','#..#','#..#','#..#','###.'],S:['.###','#...','.##.','...#','###.']};
function schrift(g,s,x,y,k,f){for(var i=0;i<s.length;i++)(ZEI[s[i]]||[]).forEach(function(z,j){for(var q=0;q<4;q++)if(z[q]==='#')R(g,x+(i*5+q)*k,y+j*k,k,k,f)})}
function tafelBild(){var c=leinwand(TAFEL[2],TAFEL[3]),g=c.getContext('2d'),i,x,y;[9,43].forEach(function(x){R(g,x-1,0,4,3,'#24140a');R(g,x,1,2,1,'#9b9ca2');for(i=3;i<12;i+=2){R(g,x,i,2,1,'#24140a');R(g,x+(i%4===3?0:1),i+1,1,1,'#8d989c')}});
 // Brett mit ungleichen Kanten, etwas schief gewachsen
 for(x=0;x<54;x++){var o=12+(x%13===5?1:0)+(x>47?1:0),u=45-(x%11===3?1:0)-(x<4?1:0);R(g,x,o,1,u-o,x<1||x>52?'#24140a':'#7d5834');R(g,x,o,1,1,'#24140a');R(g,x,u-1,1,1,'#24140a');R(g,x,o+1,1,1,'#a97b4a')}
 for(y=18;y<43;y+=6)for(x=2+y%5;x<50;x+=9)R(g,x,y,5,1,'#6b4a2c');[[3,15],[49,15],[3,41],[49,41]].forEach(function(p){R(g,p[0],p[1],2,2,'#3a2414')});
 schrift(g,'NO',18,16,2,'#24140a');schrift(g,'NO',17,15,2,'#f3e6bf');schrift(g,'REFUNDS',10,31,1,'#24140a');schrift(g,'REFUNDS',10,30,1,'#f0c777');
 // drei Axtkerben und ein Zahn
 [[40,16,1],[43,20,1],[7,24,-1]].forEach(function(p){for(i=0;i<6;i++)R(g,p[0]+(p[2]>0?i:-i*.5|0),p[1]+i,2,1,i%5?'#3a2414':'#24140a')});R(g,44,38,3,3,'#f3e6bf');R(g,44,41,1,1,'#f3e6bf');R(g,46,41,1,1,'#f3e6bf');return c}
function schild(an){if(!an){if(S){S=0;root.L4.entferne('bo12-schild')}return}if(S)return;S=1;var c=tafelBild(),x=TAFEL[0]+TAFEL[2]/2,y=1361;
 root.L4.figur({id:'bo12-schild',name:'No Refunds',art:'schild',x:x,y:y,fy:y,bw:TAFEL[2]+8,bh:y-TAFEL[1]+4,tw:TAFEL[2],th:y-TAFEL[1],kopf:y-TAFEL[1],dir:0,col:0,male:function(g){g.drawImage(c,TAFEL[0],TAFEL[1])},tippen:function(){sag([x,TAFEL[1]+8],'schild',TX.schild);return null}})}

function meld(d,o){if(o)O=o;var h=d&&d.heim&&d.heim.nacht?d.heim:null,s=!!d&&(d.fertig||[]).some(function(f){return f.id==='wirtin'&&f.weg==='straight'});if(!O||!root.L4||!root.L4.figur)return Promise.resolve(false);if(!h&&H)weg();if(!h&&!s){schild(false);return Promise.resolve(true)}
 return lade().then(function(){schild(s);if(h&&root.L4MARKT)return mann(h)}).then(function(){return true}).catch(function(e){FEHLER=String(e&&e.message||e);H=null;console.warn('BO12 homecomer:',e);return false})}
root.L4SCHENKE={meld:meld,singe:singe,MANN:MANN,TAFEL:TAFEL,zustand:function(){return{mann:H&&BILD?H.pid:0,schild:S,fehler:FEHLER}}};
})(typeof self!=='undefined'?self:this);
