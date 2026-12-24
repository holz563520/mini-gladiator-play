// WAS DIE DATEI TUT: Tutorial „Schmiede“ mit Grom, Schritt SL11 (SPIELFELD2_FAHRPLAN.md), nach dem Muster von sklavenmarkt.js: Daten für L4TUT.neu (../tutorial.js), dazu drei Herumtreiber als kurze Szene.
// · Start: beim ersten Antippen der Schmiede, statt dass gleich ihr Blatt aufgeht; Grom führt danach selbst hinein. Ist er gerade fort (KH9a) oder läuft ein anderes Tutorial, öffnet sie wie immer.
//   Testbrowser starten es nie von selbst, außer mit ?vb7=1 (Regel aus tutorial.js). Erklärt wird nur, was es seit WS9a/WS9b gibt: kein Kauf, nur Material. Mit ?ws9=0 (alter Laden) startet es nicht.
// · Grom ist die Originalfigur des Spielfelds (schmiede.js), er bleibt solange stehen (grom.halt). Die Herumtreiber (Anlass: 1.0 smith-wrath.js, hier ohne Kampf) sind 1.0-Figuren aus kunden.js (streifen):
//   je Mann ein drawImage, nur während der Szene da, danach freigegeben. Sie gehen im Takt des Tutorials (Funktion bei warte), es gibt keine eigene Bildschleife.
// Texte sprache/tut-schmiede-en.json. Notausschalter ?vb7=0.
(function(root){
'use strict';
var T=root.L4TUT;if(!T)return;
var ID='schmiede',GROM='figur:sf4-schmied',Q=root.location&&root.location.search||'',SELBST=/[?&]vb7=1(?![0-9])/.test(Q)||!(root.navigator&&root.navigator.webdriver);
var WER=[{art:'soeldner',name:'Drifter Bodo'},{art:'lump',name:'Drifter Pox'},{art:'bauer',name:'Drifter Lumbo'}],GEHT=62,RENNT=165;
var M=[],lauf=0,fehl=false,t0=0,warteT=0;

// ── Grom ──
function S(){return root.L4&&root.L4.schmiede}
function grom(){var s=S(),f=s&&s.grom&&root.L4.figuren().filter(function(x){return x.id==='sf4-schmied'})[0];return f&&!f.fremd&&!f.aus?f:null}
function halt(an){var s=S();if(s&&s.grom)s.grom.halt(an)}
function schau(x){var g=grom();if(g&&Math.abs(x-g.x)>3)g.dir=x<g.x?-1:1}

// ── Das Blatt der Schmiede (WS9a) ──
function L(){return root.L4SCHMIEDLADEN}
function neun(){var k=root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern(),z=k&&k.zustand&&k.zustand.schmied;return !!(z&&z.ws9&&L()&&L().bereit())}
function offen(){return !!(L()&&L().offen())}
function el(q){return root.document.querySelector('#ws5 '+q)}
function reiter(id){var b=el('.ws5reiter [data-id="'+id+'"]');if(b&&b.getAttribute('aria-selected')!=='true')b.click();var l=el('.ws5leib');if(l)l.scrollTop=0}
// sichtbarer Teil einer Stelle im Blatt (der Rest ist weggerollt)
function sicht(q){return function(){var e=el(q),l=el('.ws5leib');if(!e||!l)return null;var a=e.getBoundingClientRect(),b=l.getBoundingClientRect(),o=Math.max(a.top,b.top),u=Math.min(a.bottom,b.bottom);return a.width&&u-o>8?{x:a.left,y:o,w:a.width,h:u-o,bild:true}:null}}
function hol(q){return function(){reiter('frisch');var e=el(q),l=el('.ws5leib');if(e&&l){var a=e.getBoundingClientRect(),b=l.getBoundingClientRect(),f=el('.ws5fest');l.scrollTop+=Math.max(0,Math.min(a.bottom-b.bottom+6,a.top-b.top-(f?f.offsetHeight:0)-6))}}}
function blatt(name,o){o.name=name;o.zeige=o.zeige||name;o.seite=true;o.wenn=o.wenn||offen;o.braucht=offen;o.zurueck='komm';return o}

// ── Die Herumtreiber ──
function holen(){var K=root.AT3KUNDEN;fehl=!K||!K.streifen;if(fehl)return;var nr=++lauf;
 Promise.all(WER.map(function(w,i){return K.streifen({nr:-1-i,name:w.name,art:w.art,kauft:[]},null)})).then(function(B){if(nr===lauf)M=B.map(function(b,i){return{b:b,i:i,f:null,d:0,x:0,y:0,dir:0,geht:false}})},function(e){if(nr===lauf)fehl=true;if(root.console)console.warn('SL11:',e)})}
function weg(){lauf++;M.forEach(function(m){if(m.f)root.L4.entferne(m.f.id)});M=[]}
function sieht(x,y){var c=root.L4.kamera();return Math.abs(x-c.x)<c.cw/2/c.z+30&&y>c.y-c.ch/2/c.z-10&&y<c.y+c.ch/2/c.z+90}
function laenge(P){var l=0,i;for(i=1;i<P.length;i++)l+=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y);return l}
function auf(P,d){for(var i=1;i<P.length;i++){var n=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y);if(d<=n&&n){var u=Math.max(0,d)/n;return{x:P[i-1].x+(P[i].x-P[i-1].x)*u,y:P[i-1].y+(P[i].y-P[i-1].y)*u}}d-=n}return P[P.length-1]}
// Vom Tor über das Wegnetz vor die Schmiede; sie stehen vor Grom, wo immer er gerade ist
function auftritt(){var g=grom(),o=root.L4.ortVon('forge'),x=o.tuer.x,y=Math.max(486,g?g.fy+32:0),W=(root.L4.weg('gate',{x:x,y:y})||[]).slice(0,-1).filter(function(p){return p.y>y+14}),nah;
 M.forEach(function(m){m.P=W.concat([{x:x+[0,-36,34][m.i],y:y+[8,0,2][m.i]}]);m.len=laenge(m.P)});
 nah=M[0].len;while(nah>0){var p=auf(M[0].P,nah);if(!sieht(p.x,p.y))break;nah-=12}
 M.forEach(function(m){m.d=Math.max(0,nah-m.i*34);m.warte=m.i*.5;var p=auf(m.P,m.d);m.x=p.x;m.y=p.y;m.geht=true;
  m.f=root.L4.figur({id:'sl11-'+m.i,art:'szene',x:Math.round(p.x),y:Math.round(p.y),fy:Math.round(p.y),bw:36,bh:92,unten:6,male:function(c){var b=m.b,s=m.geht?Math.floor(m.d/(m.flieht?8:5.5))&7:8;c.drawImage(b.bild,s*b.cw,m.dir*b.ch,b.cw,b.ch,m.f.x-b.ax,m.f.fy-b.ay,b.cw,b.ch)}})})}
function dt(){var n=root.performance.now(),d=t0?Math.min(.1,(n-t0)/1000):0;t0=n;warteT+=d;return d}
function setze(m){var p=auf(m.P,m.flieht?m.len-m.d:m.d),dx=p.x-m.x;if(Math.abs(dx)>.05)m.dir=dx<0?1:0;m.x=p.x;m.y=p.y;m.f.x=Math.round(p.x);m.f.y=m.f.fy=Math.round(p.y)}
// true, sobald alle vor Grom stehen; kommen ihre Bilder nicht, fällt die Szene weg
function kommen(){var d=dt(),da=true;if(fehl)return true;if(!M.length){if(warteT>8)fehl=true;return fehl}if(!M[0].f)auftritt();
 M.forEach(function(m){if(m.warte>0){m.warte-=d;da=false;return}m.d=Math.min(m.len,m.d+GEHT*d);m.geht=m.d<m.len;setze(m);if(m.geht)da=false;else{var g=grom();m.dir=g&&g.x<m.x?1:0}});schau(M[0].x);return da&&warteT>2.5}
function fliehen(){var d=dt(),alle=true;M.forEach(function(m){if(!m.f)return;if(!m.flieht){m.flieht=true;m.d=0;m.geht=true;m.warte=[.35,0,.15][m.i]}if((m.warte-=d)>0){alle=false;return}m.d=Math.min(m.len,m.d+RENNT*d);setze(m);if(m.d>=m.len||!sieht(m.x,m.y)){root.L4.entferne(m.f.id);m.f=null}else alle=false});return alle&&warteT>1.8}
function stehen(){return M.length>0&&!!M[0].f}
function buehne(){return[GROM,{x:root.L4.ortVon('forge').tuer.x-58,y:410,w:114,h:Math.max(88,(stehen()?M[0].P[M[0].P.length-1].y:494)-404)}]}
function szene(name,o){o.name=name;o.zeige=name;o.hell=buehne;o.zoom=1.45;o.wenn=o.wenn||stehen;return o}
function amboss(){var a=S()&&S().teile().filter(function(t){return t.id==='amboss'})[0];return a?{x:a.cx-24,y:a.fy-a.h-12,w:48,h:a.h+18}:null}

// ── Erstes Betreten ──
if(root.addEventListener){
 // tippen.js ruft beim Antippen der Schmiede zeige() ohne Angaben auf; nur dieses eine Mal spricht vorher Grom. Knöpfe (sofort) und alles andere gehen unverändert durch
 if(L()&&L().zeige){var zeige=L().zeige;L().zeige=function(o){if(o||!SELBST||offen()||T.laeuft()||T.gesehen(ID)||!grom()||!neun())return zeige.apply(this,arguments);T.starte(ID).catch(function(x){if(root.console)console.warn('SL11:',x);zeige()});return true}}
 root.addEventListener('at3:tutorial',function(e){var d=e.detail||{};if(d.id===ID&&(d.art==='ende'||d.art==='skip')){halt(false);weg()}})}

T.neu({figur:{h:'sl11-0'},id:ID,ort:'forge',titel:'Grom explains the forge',kopf:'sf4-schmied',
 bedingung:function(){return false},      // nie von selbst, erst beim Antippen (oben)
 anfang:function(){weg();t0=0;warteT=0;var g=grom();if(g){halt(true);g.haltung='stand';holen()}},
 schritte:[
  {name:'weg',wer:'schild',wenn:function(){return !grom()},hell:'forge',zoom:1,zeige:'weg'},
  {name:'hallo',wenn:grom,hell:GROM,zoom:1.9,zeige:'hallo'},
  {name:'ich',wenn:grom,hell:GROM,zoom:1.9,zeige:'ich'},
  {name:'regel',wenn:grom,hell:GROM,zoom:1.9,zeige:'regel'},
  {name:'material',wenn:grom,hell:GROM,zoom:1.9,zeige:'material'},
  szene('ruf',{wer:'h',wenn:function(){return !!grom()&&!fehl},tu:function(){t0=0;warteT=0},warte:kommen}),
  szene('gratis',{wer:'h'}),
  szene('antwort',{}),
  szene('nichts',{wer:'h'}),
  szene('leder',{}),
  szene('flucht',{wer:'h',tu:function(){t0=0;warteT=0},warte:fliehen}),
  {name:'jede',wenn:function(){return !!grom()&&M.length>0},tu:weg,hell:GROM,zoom:1.9,zeige:'jede'},
  {name:'komm',sicher:true,wenn:function(){return !!grom()&&neun()},hell:'forge',zoom:1,zeige:'komm',hinweis:'kommH',warte:'tap:forge'},
  blatt('drin',{hell:'dom:#ws5 .ws5blatt'}),
  blatt('heute',{tu:hol('.ws9karte'),hell:sicht('.ws9karte')}),
  blatt('feuer',{wenn:function(){return offen()&&!!el('[data-ws5="feuer"]')},tu:hol('.ws9karte'),hell:sicht('[data-ws5="feuer"]')}),
  blatt('numerius',{wenn:function(){return offen()&&!!el('[data-ws5="numerius"]')},tu:hol('.ws9karte'),hell:sicht('[data-ws5="numerius"]')}),      // GM8: der Schalter steht bei Numerius (mit ?gm=0 noch hier)
  blatt('stuecke',{wenn:function(){return offen()&&!!el('.ws5z')},tu:hol('.ws5z'),hell:sicht('.ws5z')}),
  blatt('helfer',{wenn:function(){return offen()&&!!el('.ws5reiter [data-id="helfer"]')},tu:function(){reiter('helfer')},hell:sicht('.ws5inhalt'),marke:'dom:#ws5 .ws5reiter [data-id="helfer"]'}),
  blatt('bank',{tu:function(){reiter('bank')},hell:sicht('.ws5inhalt'),marke:'dom:#ws5 .ws5reiter [data-id="bank"]'}),
  blatt('rezepte',{tu:function(){reiter('rezepte')},hell:sicht('.ws5inhalt'),marke:'dom:#ws5 .ws5reiter [data-id="rezepte"]'}),
  {name:'zu',seite:true,offen:true,wenn:offen,hell:'dom:#ws5 .ws5zu',zeige:'zu',hinweis:'zuH',warte:function(){return !offen()}},
  {name:'teile',wenn:function(){return !!grom()&&!!amboss()},hell:amboss,zoom:1.7,zeige:'teile'},
  {name:'kammer',wenn:grom,hell:'armoury',zoom:1,zeige:'kammer'},
  {name:'schluss',wenn:grom,hell:GROM,zoom:1.7,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
