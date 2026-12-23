// WAS DIE DATEI TUT: Der gemeinsame Zeitplan zum Swing „Knock on Our Pole“ (BARDE_FAHRPLAN.md): jeder Schnabelhieb, jeder Ruf, jede Silbe des Huskys und jedes Ereignis der Szene, gezählt in Viertelschlägen ab der ersten Zeile. self.AT3POLESWING, reine Rechnung, auch in Node.
// Zwei Benutzer lesen dieselben Listen: der Klangstil (stil/poleswing.js, Hintergrundkern) macht daraus Ton, die Szene (ludus/barde-poleswing.js) Bild. Darum liegt jeder sichtbare Hieb auf einem hörbaren, bei jedem Tempo.
// Aufbau (Takte zu vier Schlägen): 6 Vorspiel (−24 bis 0) · 4 Zeilen Strophe (0–32) · 4 Zeilen Refrain (32–64) · Duell: 4 Takte Husky (64–80), 4 Takte Specht (80–96) · 4 Zeilen letzter Refrain (96–128) · 7 Takte böses Ende (128–156).
// HIEBE [Schlag, Stärke, hohl?] · KIX [Schlag, Ton] · HUSKY [Schlag, Dauer, Ton (geschrieben wie die Melodie, klingt eine Oktave über Tullius), Silbe, Stärke] · WORTE [von, bis, Text] für Untertitel und Blasen.
(function(root){
'use strict';
var S=.64;      // Swing: das zweite Achtel kommt spät
var E={anflug:-24,landung:-21.5,klopf:[-20,-19],blick:-18.4,zaehlt:-16,band:-12,galopp:-8.6,bremst:-4,steht:-2.4,duell:64,wirbel:80,letzter:96,bonk:128,wuff:132,hol:134.6,tritt:136,weg:140.6,plumps:141.4,stolz:138,zurueck:143.2,biss:147,los:149.3,nagel:149.6,kopf:152,tok:[153,154],kix:155,ende:156,flucht:126.15,schilder:[121,126.1],kippt:127.2};
var VORTAKTE=6,ZEILEN=12,DUELL=8,ENDE=7;
var HIEBE=[],KIX=[],HUSKY=[],WORTE=[];
function hieb(b,v,h){HIEBE.push([b,v,h?1:0])}
function wirbel(von,bis,je,v0,v1){var n=Math.round((bis-von)*je),i;for(i=0;i<n;i++)hieb(von+i/je,v0+(v1-v0)*i/Math.max(1,n-1)+(i%je===0?.12:0))}
function folge(ab,L){L.forEach(function(x){hieb(ab+x[0],x[1])})}
// Der Husky: L = [[Schlag, Dauer, Ton, Silbe, Stärke]], dazu eine Untertitelzeile
function scat(ab,L,text){L.forEach(function(x){HUSKY.push([ab+x[0],x[1],x[2],x[3],x[4]==null?.8:x[4]])});if(text)WORTE.push([ab+L[0][0],ab+L[L.length-1][0]+L[L.length-1][1],text])}

// ── Vorspiel ── zweimal klopfen, Stille, „Kix!“, dann zählt er ein
hieb(-20,1);hieb(-19,1);KIX.push([-17.4,72]);
[-16,-15,-14,-13].forEach(function(b){hieb(b,.8)});
folge(-12,[[0,.7],[1,.45],[1+S,.35],[2,.6],[3,.45],[3+S,.35],[4,.7],[5,.45],[5+S,.35],[6,.6],[7,.45],[7+S,.35],[8,.7],[9,.45]]);wirbel(-2,-1,3,.4,.8);hieb(-1,.95);
scat(-8,[[0,.5,64,'wa',.25],[1,.5,65,'wa',.32],[2,.5,67,'wa',.42],[3,.5,69,'wa',.55],[4,1.5,79,'whoa',.85]],'Wah-wah-wah-WHOOOA!');
scat(-1.36,[[0,.3,72,'ba',.8],[.36,.8,76,'dow',1]],'Ba-DOW!');
// ── Strophe ── leise mitlaufen, in den Lücken antworten
for(var z=0;z<4;z++){var a=z*8;folge(a,[[1,.34],[3,.34],[3+S,.2],[5,.34]]);
 if(z%2)wirbel(a+7,a+8,z===3?6:3,.45,.95);else{hieb(a+7,.7);hieb(a+7+S,.55)}}
KIX.push([6.5,72],[22.5,76]);
scat(0,[[6.2,.38,72,'a',.6],[6.64,1.2,76,'roo',.9]],'A-ROO!');
scat(8,[[0,.9,72,'ow',.7],[1,1.4,74,'wow',.75],[6.2,.36,71,'skoo',.8],[6.64,.32,74,'bee',.8],[7,.55,77,'dah',.9]],'Ow-WOW! Skoo-bee-DAH!');
scat(16,[[6.2,.38,72,'a',.6],[6.64,.34,76,'roo',.8],[7,.8,79,'roo',.95]],'A-roo-ROO!');
scat(24,[[0,.9,72,'ow',.7],[1,1.4,74,'wow',.75],[6.2,.36,74,'doo',.8],[6.64,.32,77,'bee',.8],[7,.7,79,'wow',1]],'Ow-WOW! Doo-bee-WOW!');
// ── Refrain ── Knock, knock, knock: drei Hiebe genau auf den Worten
function refrain(a,wild){
 folge(a,[[0,1],[1,1],[2,1]]);if(wild){hieb(a+S,.5);hieb(a+1+S,.5)}wirbel(a+5,a+6,wild?6:4,.4,.8);KIX.push([a+6.9,72]);
 folge(a+8,[[1,.4],[2,.5],[3,.4],[5,.4]]);wirbel(a+14.64-.64,a+15,wild?6:3,.5,.9);hieb(a+15,1);
 folge(a+16,[[0,.9],[1,.5],[3,.9],[3+S,.4]]);KIX.push([a+17.3,79],[a+20.5,72]);wirbel(a+21.5,a+22.5,wild?8:4,.4,.8);hieb(a+22.5,.9);
 folge(a+24,[[1,.4],[3,.5],[5,.5]]);if(!wild)wirbel(a+30,a+32,4,.35,1);
 scat(a,[[4,1.6,76,'roo',.6],[6.2,.36,72,'ba',.75],[6.64,.32,74,'doo',.75],[7,.5,76,'wap',.9]],'A-ROOO! Ba-doo-WAP!');
 scat(a+8,wild?[[6.2,.34,69,'skee',.8],[6.64,.3,72,'dee',.8],[7,.3,74,'dee',.85],[7.36,.5,77,'dow',.95]]:[[6.2,.36,74,'doo',.75],[6.64,.32,72,'bee',.75],[7,.6,69,'doo',.85]],wild?'Skee-dee-dee-DOW!':'Doo-bee-DOO!');
 scat(a+16,[[1,1.3,81,'yeee',.55],[4,1.4,64,'ruh',.7],[6.2,.36,67,'ba',.75],[6.64,.32,72,'da',.75],[7,.6,76,'bow',.9]],'Yeee! Ruuuh. Ba-da-BOW!');
 if(wild)scat(a+24,[[2,1.4,79,'ow',.65],[6,1.7,80,'roo',.8]],'Ow! A-ROOOOO!');else scat(a+24,[[2,1.4,79,'ow',.65],[6,.36,76,'yip',.8],[6.64,.3,79,'yip',.85],[7,.4,81,'yip',.9]],'Ow! Yip-yip-YIP!')}
refrain(32,false);refrain(96,true);
// ── Duell ── Husky: Achtel, dann dichter, Triolen, Sechzehntel und ein Jauler
scat(64,[[0,.6,67,'skoo'],[.64,.34,69,'bee'],[1,.62,72,'dah'],[2,.6,70,'ba'],[2.64,.34,69,'doo'],[3,.9,67,'wow',1]],'Skoo-bee-DAH! Ba-doo-WOW!');
scat(68,[[0,.6,69,'skee'],[.64,.34,73,'ba'],[1,.6,76,'doo'],[1.64,.34,73,'bee'],[2,.6,72,'dah'],[2.64,.34,69,'ba'],[3,.9,79,'yeah',1]],'Skee-ba-doo-bee-dah-ba-YEAH!');
scat(72,[74,72,69,72,74,77,74,72,69].map(function(m,i){return[i/3,.32,m,['ba','da','ba','do','be','do','ba','da','ba'][i],i%3?.72:.9]}).concat([[3,.95,81,'wow',1]]),'Ba-da-ba-do-be-do-ba-da-ba-WOW!');
scat(76,[71,74,77,79,77,74,71,74].map(function(m,i){return[i/4,.245,m,['da','ba'][i%2],i%4?.75:.95]}).concat([[2,.34,79,'a',.8],[2.36,1.6,83,'roo',1]]),'Dabba-dabba-dabba-dabba-a-ROOOOO!');
[65,67,69,71,73,75].forEach(function(b){hieb(b,.3)});
// Specht: dieselbe Leiter noch einmal, jeder Takt schneller als der vorige
folge(80,[[0,.9],[S,.6],[1,.9],[1+S,.6],[2,.9],[2+S,.6],[3,1]]);KIX.push([83.4,72]);
wirbel(84,87,3,.6,.95);hieb(87,1);KIX.push([87.4,76]);
wirbel(88,91,4,.6,.95);wirbel(91,92,6,.6,.9);
wirbel(92,95,8,.45,1);hieb(95,1);KIX.push([95.45,79]);
// ── Letzte Zeile ── Hiebe genau dort, wo der Nagel sitzt
wirbel(122,124,4,.6,.9);[125,125.5,126].forEach(function(b){hieb(b,1)});
// ── Böses Ende ──
scat(E.wuff,[[0,.45,67,'ruh',.75],[.9,.6,74,'wow',.85]],'Ruh? Wow!');
scat(E.tritt,[[.1,.5,84,'ai',1],[.62,.5,86,'yi',.95],[1.14,.5,84,'yi',.8],[1.66,.5,81,'yi',.6],[2.18,2.2,79,'yiii',.42]],'AI-YI-YI-YI-YIIII!');
scat(E.los,[[.2,.3,72,'ba',.95],[.54,.3,76,'doo',.9],[.87,.3,79,'bee',.85],[1.2,.3,76,'doo',.75],[1.54,.3,72,'ba',.62],[1.87,.3,74,'da',.5],[2.2,.3,76,'ba',.4],[2.54,.7,79,'wow',.32]],'Ba-doo-bee-doo-ba-da-ba-wow!');
hieb(E.tok[0],1,1);hieb(E.tok[1],1,1);KIX.push([E.kix,72]);WORTE.push([E.kix,E.ende,'Kix.']);WORTE.push([E.biss+.15,E.los,'YEEEOW!']);WORTE.push([-20,-18.4,'Knock, knock.'],[80,83.9,'Tok-tok-tok-tok! Kix!'],[84,87.9,'Trrrrrr-tok! Kix!'],[88,91.9,'TRRRRRRRRRR!'],[92,95.9,'TRRRRRRRRRRRRRRR! Kix!']);
function nachZeit(a,b){return a[0]-b[0]}
HIEBE.sort(nachZeit);HIEBE=HIEBE.filter(function(h,i){return!i||h[0]-HIEBE[i-1][0]>.06});HUSKY.sort(nachZeit);KIX.sort(nachZeit);WORTE.sort(nachZeit);
// Pfoten: Schläge der Galoppsprünge (je zwei kurze), lauter beim Kommen, leiser beim Gehen → [Schlag, Stärke]
var PFOTEN=[];function lauf(von,bis,v0,v1){for(var b=von;b<bis;b+=.62){var v=v0+(v1-v0)*(b-von)/(bis-von);PFOTEN.push([b,v],[b+.16,v*.8],[b+.3,v*.7])}}
lauf(E.galopp,E.bremst,.12,.8);lauf(E.zurueck,E.biss-.3,.06,1);lauf(E.los+.3,E.kopf+.6,.8,.05);
// Zahl der Einträge bis Schlag b (einschließlich), L nach der Zeit geordnet
function bis(L,b){var a=0,e=L.length,m;while(a<e){m=a+e>>1;if(L[m][0]<=b)a=m+1;else e=m}return a}
var R={S:S,E:E,VORTAKTE:VORTAKTE,ZEILEN:ZEILEN,DUELL:DUELL,ENDE:ENDE,HIEBE:HIEBE,KIX:KIX,HUSKY:HUSKY,WORTE:WORTE,PFOTEN:PFOTEN,bis:bis};
root.AT3POLESWING=R;if(typeof module!=='undefined'&&module.exports)module.exports=R;
})(typeof self!=='undefined'?self:globalThis);
