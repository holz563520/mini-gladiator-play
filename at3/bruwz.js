// WAS DIE DATEI TUT: Werkzeug „Bridge“ in der Bauleiste von Arena Theory 3.0 (Schritt N11b3b): Geisterstück mit Preis und Höhe, Richtung, hoch/eben/runter, Holz/Stein, ↶.
// Wie 2.0 welt-bruecke.js (T2, Brückenbau wie RollerCoaster Tycoon Classic): ein Feld antippen setzt den Anfang (am Boden, auf der höchsten Bodenecke), eine vorhandene
// Brücke antippen zeigt ihre Daten und setzt den Anfang an ihr Ende (weiterbauen). Das Geisterstück steht dort mit der gewählten Richtung, Steigung und dem Stoff;
// der Weltkern prüft es (bruPruefen, ändert nichts) und nennt Preis, Höhe über dem Boden, freie Stufen darunter und die Pfeiler. „✓ Build“ baut es (bruStueck),
// danach rückt das Geisterstück aufs nächste Feld (Ende des Stücks). Richtung wechseln am selben Feld = abbiegen (bruecke.js schließt Kante an Kante an). „↶ Undo“
// nimmt das zuletzt gebaute Stück mit vollem Geld zurück (bruZurueck) und stellt das Geisterstück dorthin.
// Bild: Umriss des Decks auf den echten Deckhöhen und Pfeilerlinien bis zum Boden (weltkarte.js gelRahmen mit pf), grün/rot wie beim Geländewerkzeug.
// Kerne: Hauptkern, nur Eingabe und ein paar Linien; gerechnet wird im Weltkern (Regel 13). Wird erst geladen, wenn das Werkzeug gewählt wird. Immer nur eine Frage zugleich.
// Empfehlung ohne Rückfrage (N11b3b): Form „tipp“ (eine Hand verschiebt die Karte weiter), Gruppe „Roads“, Grundstellung Holz, eben, Richtung ↘ (+x).
// Wiederverwendet: Muster und Auswahlrahmen aus terrainwz.js (N11a2), Befehle und Vorschau aus bruecke.js (N11b2), Bedienung aus 2.0 welt-bruecke.js.
(function(root){
'use strict';
var EIN=[[0,3],[0,1],[1,2],[3,2]], ZEILE=[0,1,3,2], PFEIL=['↘','↙','↖','↗'];   // Ecken 0 (x,y) 1 (x+1,y) 2 (x+1,y+1) 3 (x,y+1) → Rahmen-Zeilen 2 × 2
// Rahmen für das Geisterstück: hs/pf in Zeilenfolge (j*2+i)
function rahmenVon(w,e){var hs=[0,0,0,0],pf=null,c;for(c=0;c<4;c++)hs[ZEILE[c]]=EIN[w.dir].indexOf(c)>=0?w.h:w.h+w.s;
 if(e&&e.pf){pf=[0,0,0,0];for(c=0;c<4;c++)pf[ZEILE[c]]=e.pf[c]}return{x:w.x,y:w.y,w:2,h:2,hs:hs,pf:pf,ok:e?!!e.ok:null}}

// o = {kern, karte, t(key, werte), info(text)}
function neu(o){var mat=0,dir=0,s=0,cur=null,frage=null,laeuft=false,nr={},EL=null,Z={an:true,befehle:0,letzt:null,vorschau:null,meld:null};
 function t(k,w){return o.t(k,w)}
 function grund(g){var k='bru.grund.'+g,x=t(k);return x===k?t('bru.grund.sonst',{g:g}):x}
 function stueck(){return cur?{x:cur.x,y:cur.y,dir:dir,s:s,h:cur.h,mat:mat}:null}
 function vorschau(vor){var w=stueck();frage=w;Z.vor=vor||null;if(!w){o.karte.gelRahmen(null);return}o.karte.gelRahmen(rahmenVon(w,null));if(!laeuft)fragen()}
 function fragen(){var w=frage;if(!w)return;laeuft=true;
  o.kern.bruPruefen(w,null).then(function(d){laeuft=false;if(frage!==w){if(frage)fragen();return}var e=d&&d.erg;Z.vorschau=e;var vor=Z.vor;Z.vor=null;
   function info(x){o.info(vor?vor+' '+x:x)}
   if(!e){info(t('bru.aus'));o.karte.gelRahmen(rahmenVon(w,{ok:false}));return}
   o.karte.gelRahmen(rahmenVon(w,e));
   info(e.ok?t('bru.vorschau',{a:t('bru.mat.'+mat),g:e.preis,h:e.hoch,f:e.frei,r:PFEIL[dir]}):e.grund==='no_gold'?t('bru.grund.no_gold',{g:e.preis}):grund(e.grund))})}
 // Antippen eines Felds (spiel.js beiFeld): Anfang dort, auf einer Brücke an ihrem Ende
 function tipp(f){if(!f||f.x==null){o.info(t('bru.tippLand'));return}
  o.kern.bruPruefen(null,{x:f.x,y:f.y}).then(function(d){var a=d&&d.anfang;if(!a){o.info(grund('too_far'));return}
   cur={x:a.x,y:a.y,h:a.h};if(a.dir!=null)dir=a.dir;zeig();var p=d.stueck;
   vorschau(p?t('bru.stueck',{a:t('bru.mat.'+p.mat),h:p.hoch,f:p.frei,r:PFEIL[p.dir],g:p.preis}):null)})}
 function bauen(){var w=stueck();if(!w){o.info(t('bru.erstTippen'));return}var id=o.kern.befehl('bruStueck',w);nr[id]=1;Z.befehle++;Z.letzt=id}
 function zurueck(){var id=o.kern.befehl('bruZurueck',{});nr[id]=2;Z.befehle++;Z.letzt=id}
 // Ergebnisse vom Weltkern (Nachricht bruMeld)
 function beiBru(d){(d&&d.meld||[]).forEach(function(m){var a=nr[m.nr];if(!a)return;delete nr[m.nr];Z.meld=m;
   if(!m.ok){o.info(m.grund==='no_gold'?t('bru.grund.no_gold',{g:m.kosten||0}):grund(m.grund));return}
   if(m.weiter){cur={x:m.weiter.x,y:m.weiter.y,h:m.weiter.h};dir=m.weiter.dir;zeig()}
   vorschau(a===2?t('bru.zurueck',{g:m.zurueck||0}):t('bru.ok',{g:m.kosten||0,h:m.hoch||0}))})}
 // Knöpfe unter der Bauleiste
 function leiste(el){EL=el;var h='<div class="gelLeiste">';
  h+='<button class="knopf klein" data-bru="m0">'+t('bru.mat.0')+'</button><button class="knopf klein" data-bru="m1">'+t('bru.mat.1')+'</button> ';
  for(var i=0;i<4;i++)h+='<button class="knopf klein" data-bru="d'+i+'" aria-label="'+t('bru.richtung',{r:PFEIL[i]})+'">'+PFEIL[i]+'</button>';
  h+=' <button class="knopf klein" data-bru="s1">▲ '+t('bru.hoch')+'</button><button class="knopf klein" data-bru="s0">═ '+t('bru.eben')+'</button><button class="knopf klein" data-bru="s-1">▼ '+t('bru.runter')+'</button>';
  h+=' <button class="knopf klein" data-bru="bau">✓ '+t('bru.bauen')+'</button><button class="knopf klein" data-bru="zurueck">↶ '+t('bru.zurueckKnopf')+'</button></div>';
  el.innerHTML=h;[].forEach.call(el.querySelectorAll('[data-bru]'),function(b){b.onclick=function(){knopf(b.dataset.bru)}});zeig()}
 function zeig(){if(!EL)return;[].forEach.call(EL.querySelectorAll('[data-bru]'),function(b){var k=b.dataset.bru,an=k==='m'+mat||k==='d'+dir||k==='s'+s;if(/^[mds]/.test(k))b.setAttribute('aria-pressed',an?'true':'false')})}
 function knopf(k){if(k==='bau'){bauen();return}if(k==='zurueck'){zurueck();return}
  if(k[0]==='m')mat=+k.slice(1);else if(k[0]==='d')dir=+k.slice(1);else if(k[0]==='s')s=+k.slice(1);zeig();
  if(cur)vorschau();else o.info(t('bru.erstTippen'))}
 function aus(){frage=null;cur=null;o.karte.gelRahmen(null);if(EL)EL.innerHTML='';EL=null;Z.an=false}
 return{tipp:tipp,beiBru:beiBru,leiste:leiste,knopf:knopf,aus:aus,zustand:Z,stueck:stueck,
  wahl:function(){return{mat:mat,dir:dir,s:s,cur:cur?{x:cur.x,y:cur.y,h:cur.h}:null}}}}

var BW={neu:neu,rahmenVon:rahmenVon,PFEIL:PFEIL};
if(typeof module!=='undefined'&&module.exports)module.exports=BW;else root.AT3BRUWZ=BW;
})(typeof self!=='undefined'?self:this);
