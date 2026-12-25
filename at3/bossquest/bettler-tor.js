// WAS DIE DATEI TUT: Crispins Bettler vor dem Tor (AT3 Schritt BO11, BOSSE_FAHRPLAN.md; window.L4BETTLER). Erst sitzt einer da, jeden Tag einer mehr, und niemand erklärt es. Reine Darstellung von daten(z).tor (bossquest.js).
// Geladen von ludus/schuldenbuch.js mit der ersten Meldung, in der tor steht. meld(d, O): zeigt genau die Bettler dieser Meldung, räumt die übrigen weg.
// Figuren: echte Leute vom Stand „Bettler“, wie die Besucher am Markt (stadtfigur.js, 1.0-Zeichner im Kampfkern, Auftrag ludusbild), auf dem Boden unter einer Decke. Jeder der zwölf Namen aus raetsel.js ist immer dieselbe Person,
//  am Tor wie im Rätsel (kopf(id, w, h) = sprechende Nahaufnahme als Standbild für ludus/raetsel-tafel.js). Antippen: ein Spruch als Sprechblase, reihum, nie zweimal derselbe hintereinander. Nach dem Sieg über die Krone (tor.treu) andere Sprüche.
// Kosten: je Bettler ein kleines, einmal vorgezeichnetes Bild (35 × 60), keine Bewegung, nichts je Bild außer einem drawImage, höchstens fünf. Nichts im Spielstand. Texte: Feld tor in sprache/bossquest/bettelkoenig-en.json.
// Notausschalter ?bo11=0, ?bo=0.
(function(root){
'use strict';
var D=root.document,Q=root.location&&root.location.search||'';if(!D||/[?&]bo(11)?=0(?![0-9])/.test(Q))return;
// Name → Person: Alter und Kultur, Nummer = Reihenfolge. Fest, damit jeder immer gleich aussieht
var WER={lefty:[41,1],mumbles:[63,2],oldpia:[71,3],crumb:[34,1],soot:[29,4],knuckle:[47,5],gristle:[55,2],nettie:[38,6],wheeze:[66,1],barnaby:[52,3],twig:[22,5],dregs:[59,4]},NAMEN=Object.keys(WER);
var PLATZ=[[616,1402],[576,1398],[536,1403],[496,1399],[456,1403]],B=40,H=62;
// Links vom Schild der Gastsänger (ludus/boss-pfahl.js, x 640 bis 778), auf der Wiese zwischen Mauer (Fuß 1360) und Dach von Arms (ab 1417)
var O=null,TX=null,LADT=null,DA={},BILD={},LETZT=-1,M=null,FEHLER='';
function person(id){var n=NAMEN.indexOf(id);if(n<0)return null;var S=root.AT3STADTFIGUR;return S.gladiator({k:911,nr:n+1,vor:n,fam:n,alter:WER[id][0],stand:1,kultur:WER[id][1],zug:n,laster:n%4},TX&&TX.namen&&TX.namen[id]||id)}
function lade(){return LADT||(LADT=Promise.all([O.json('sprache/bossquest/bettelkoenig-en.json'),O.json('sprache/raetsel-en.json'),O.skript('stadtfigur.js','AT3STADTFIGUR')]).then(function(r){TX=Object.assign({namen:r[1].bettler.namen},r[0].tor)},function(e){LADT=null;throw e}))}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
// Sitzende Figur, Lumpendecke und Schale: einmal gemalt
function male(id,voll,links){return root.L4MARKT.werk.frage('ludusbild',{gs:[{id:'bo11'+id,g:person(id),leute:true}],schmal:1}).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(!b)throw new Error('figure');var c=leinwand(B,H),g=c.getContext('2d'),fx=20,fy=H-6;
  // Sie sitzen auf dem Boden: Oberkörper des Stehbilds bis zur Hüfte, die Beine liegen unter der Decke
  var hu=b.ay-15,ab=fy-9-hu,dk=[['#5a4d3a','#6d5e47','#3f3527'],['#57483f','#6b5a4e','#3c312a'],['#4e5142','#62654f','#373a2e']][NAMEN.indexOf(id)%3];R(g,3,fy-1,35,3,'rgba(20,16,10,.35)');
  g.save();if(links){g.translate(B,0);g.scale(-1,1)}g.drawImage(b.bild,8*b.cw,0,b.cw,hu,fx-b.ax,ab,b.cw,hu);if(b.bild.close)b.bild.close();
  var F=[[13,14,-12],[10,20,-11],[8,24,-10],[6,28,-9],[5,30,-8],[4,32,-7],[4,33,-6],[3,34,-5],[3,34,-4],[3,34,-3],[4,33,-2],[5,31,-1]];F.forEach(function(z){R(g,z[0]-1,fy+z[2],z[1]+2,1,'#24140a')});F.forEach(function(z,i){R(g,z[0],fy+z[2],z[1],1,dk[0]);if(i<4)R(g,z[0]+2,fy+z[2],Math.round(z[1]*.6),1,dk[1])});R(g,13,fy-13,14,1,'#24140a');
  R(g,20,fy-9,1,7,dk[2]);R(g,11,fy-6,1,5,dk[2]);R(g,28,fy-7,1,5,dk[2]);R(g,14,fy-4,4,3,dk[2]);R(g,15,fy-4,3,2,'#8b8578');g.restore();for(var i=0;i<30;i+=6)R(g,5+i,fy,3,1+(i*7+NAMEN.indexOf(id))%2,dk[2]);
  // Schale vor den Füßen
  R(g,26,fy-3,11,6,'#24140a');R(g,27,fy-3,9,4,'#7a4a24');R(g,28,fy+1,7,1,'#4a2b14');R(g,27,fy-3,9,1,voll?'#e0b23c':'#2f1c0e');if(voll){R(g,28,fy-5,3,2,'#e0b23c');R(g,32,fy-4,3,1,'#f2d27a')}return c})}
function sprich(id){if(!DA[id])return;var L=TX[M&&M.treu?'treu':M&&M.n<5?'stumm':'alle']||[],i=0;if(!L.length)return;do{i=Math.floor(Math.random()*L.length)}while(L.length>1&&L[i]===LETZT);LETZT=L[i];var f=DA[id];if(f.blase&&f.blase.zu)f.blase.zu();
 if(root.L4BLASE)f.blase=root.L4BLASE.sag({x:f.x,y:f.y-44},L[i],{ms:2600,ruf:true});else if(root.L4.zeige)root.L4.zeige({x:f.x,y:f.y-50},'“'+L[i]+'”',{ms:3800})}      // ohne SPR1 (?spr=0) die alte Blase
function weg(id){var f=DA[id];if(!f)return;delete DA[id];if(f.blase&&f.blase.zu)f.blase.zu();if(root.L4)root.L4.entferne('bo11-'+id)}
function meld(d,o){if(o)O=o;M=d&&d.tor||null;var W=M?M.wer:[];Object.keys(DA).forEach(function(id){if(W.indexOf(id)<0)weg(id)});if(!W.length||!O)return Promise.resolve(false);
 return lade().then(function(){if(!root.L4||!root.L4MARKT||!root.L4.figur)return false;return W.reduce(function(p,id,i){return p.then(function(){if(!M||M.wer.indexOf(id)!==i)return;var v=M.voll&&M.voll[i]?1:0,k=id+':'+i+':'+v,P=PLATZ[i];if(!P||DA[id]&&DA[id].k===k)return;
   return(BILD[k]?Promise.resolve(BILD[k]):male(id,v,i%2)).then(function(c){BILD[k]=c;if(!M||M.wer.indexOf(id)!==i)return;weg(id);DA[id]={k:k,x:P[0],y:P[1]};
    root.L4.figur({id:'bo11-'+id,art:'bettler',x:P[0],y:P[1],fy:P[1],bw:B,bh:H,tw:18,th:46,kopf:40,dir:0,col:0,male:function(g){g.drawImage(c,P[0]-20,P[1]-H+6)},tippen:function(){sprich(id);return null}})})})},Promise.resolve())}).then(function(){return true}).catch(function(e){FEHLER=String(e&&e.message||e);console.warn('BO11 beggars:',e);return false})}
// Kopf für die Rätseltafel: dieselbe Person, Nahaufnahme als Standbild
function kopf(id,w,h){return lade().then(function(){return O.nah()}).then(function(N){return Promise.all([O.anschluss(),N.gesten()])}).then(function(r){var g=person(id);return r[0].nahbild({id:g.id,g:g,gs4:1,t:0,yaw:0,eng:1,ku:'stadt',mood:'calm'},'',O.v)}).then(function(r){if(!r||!r.bild)return null;var c=leinwand(w||96,h||84),g=c.getContext('2d'),q=Math.min(320,208*c.width/c.height);g.imageSmoothingEnabled=false;g.drawImage(r.bild,(320-q)/2,0,q,208,0,0,c.width,c.height);r.bild.close();return c})}
// Zeile im Tagesbericht: nur eine Zahl, keine Erklärung
function bericht(d){var n=d&&d.tor&&!d.tor.treu&&d.st===0?d.tor.n:0;return n&&TX&&TX.bericht?TX.bericht[Math.min(n,TX.bericht.length)-1]:''}
root.L4BETTLER={meld:meld,kopf:kopf,bericht:bericht,person:person,zustand:function(){return{da:Object.keys(DA),fehler:FEHLER}},PLATZ:PLATZ};
})(typeof self!=='undefined'?self:this);
