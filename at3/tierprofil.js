// WAS DIE DATEI TUT: Tierprofil von Arena Theory 3.0 (Schritt T1b, 28.11.2026): baut aus den Profildaten des Weltkerns (wildsicht.js / tiere.js profil) die Karte
// beim Antippen eines Wildtiers, aufgebaut wie die Gladiatorkarte (Name fett, Kurzzeile leise, Herkunft, Werte): Art, Geschlecht, Alter, Rasse, Leittier und Rudel,
// Zustand (gesund, verletzt mit Heilzeit, erlegt oder gefangen mit Nachwachsen), Werte, Herkunft mit Biom und Fundort als Verweise (springen auf der Karte hin),
// Beute, Wert lebend, Gefahr und die Beschreibung aus der Kartei (kartei/text-en.json tier-*). Nur Text, reine Rechnung auf dem Hauptkern beim Antippen.
// Texte englisch aus sprache/en.json (tier.p.*). Wiederverwendet: Aufbau und Stil der Personen- und Gladiatorkarte (spiel.js personKarte, glad.*), Biomnamen welt.bio.*.
(function(){
'use strict';
var WERTE=['kraft','tempo','ausdauer','wild','gehorsam'];
function tage(P){var d=P.bis>P.tick?Math.ceil((P.bis-P.tick)/(P.tag||12000)):0;return d<1?1:d}
function gross(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s}
// P = Profil, o = {t(schluessel, werte), esc, txt (Kartei-Texte), hat(schluessel)}. Liefert {html, sprich}.
function karte(P,o){var t=o.t,esc=o.esc,X=o.txt||{},name=X[P.kartei+'.name']||P.name,info=X[P.kartei+'.info']||P.info||'';
 var kurz=t(P.alter<1?'tier.p.kurz0':P.alter===1?'tier.p.kurz1':'tier.p.kurz',{s:t('tier.p.sex.'+(P.weib?1:0)),a:P.alter}),zeilen=[];
 if(P.rasse)zeilen.push(t('tier.p.rasse',{r:o.hat('tier.rasse.'+P.rasse)?t('tier.rasse.'+P.rasse):gross(P.rasse)}));
 zeilen.push(P.leit?t('tier.p.leit',{n:P.herde}):P.herde>1?t(P.leitArt?'tier.p.rudel':'tier.p.herde',{n:P.herde}):t('tier.p.allein'));
 var zu=P.zustand===3?t('tier.p.zust.3',{h:P.hp,d:tage(P)}):P.zustand===1||P.zustand===2?t('tier.p.zust.'+P.zustand,{d:tage(P)}):t('tier.p.zust.0');
 var W=P.werte||{},wz=t('tier.p.werte',{k:W.kraft,t:W.tempo,a:W.ausdauer,w:W.wild,g:W.gehorsam});
 var H=P.herkunft||{},bio=t('welt.bio.'+H.biom);
 var her=esc(t('tier.p.her1'))+' <a href="#" data-geh="'+H.x+','+H.y+'">'+esc(bio)+'</a> '+esc(t('tier.p.her2',{cx:H.cx,cy:H.cy}))+' <a href="#" data-geh="'+P.x+','+P.y+'">'+esc(t('tier.p.fund',{x:P.x,y:P.y}))+'</a>';
 var beute=(P.beute||[]).map(function(b){return b.n+' '+(o.hat('tier.ware.'+b.ware)?t('tier.ware.'+b.ware):b.ware)}).join(' · ');
 var h='<b>'+esc(name)+'</b> <span class="leise">'+esc(kurz)+'</span>';
 for(var i=0;i<zeilen.length;i++)h+='<br>'+esc(zeilen[i]);
 h+='<br><span class="'+(P.zustand?'schlecht':'leise')+'">'+esc(zu)+'</span><br>'+esc(wz)+'<br><span class="leise">'+her+'</span>';
 if(beute)h+='<br>'+esc(t('tier.p.beute',{l:beute}));
 h+='<br>'+esc(t('tier.p.wert',{n:P.lebend}))+' · '+esc(t('tier.p.gefahr.'+Math.max(0,Math.min(5,(P.gefahr|0)+(P.quelle&&P.quelle.datei==='stier.js'&&!/[?&]tf(13)?=0(?![0-9])/.test(location.search)?1:0)))));
 if(info)h+='<br><span class="leise">'+esc(info)+'</span>';
 return{html:h,sprich:name+'. '+zu}}
window.AT3TIERPROFIL={karte:karte,WERTE:WERTE};
})();
