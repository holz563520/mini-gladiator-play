// WAS DIE DATEI TUT: Bedienung des Lieder-Editors (editor.html, BARDE_FAHRPLAN.md): Liederliste, Abspielen, Nahaufnahme, Text zum Antippen. Die drei spielen mit derselben Regie wie im Spiel
// (AT3AUFTRITT.vorfuehren), auf dem echten Spielfeld mit Boden und Markt. Neue Lieder im Liederbuch (barde-repertoire-en.json) stehen von selbst in der Liste, zweite Fassungen in FASSUNG, Kampflieder entstehen aus MELDUNG.
// Oben lässt sich zwischen den drei Bands umschalten (BAND). Lieder und Bühne der beiden anderen liefert editor-bands.js, ihr Ton kommt aus demselben AT3GESANG, ohne auftritt.js.
// Gerechnet wird vor dem Auftritt (AT3GESANG.bereite), solange warten die drei. Kein Spielstand, kein Weltkern.
(function(){
'use strict';
var V='14e0cb8b',Q='?v='+V,$=function(i){return document.getElementById(i)},SEED=7,W={T:'Tullius',G:'Gluttonius',D:'Dormius',M:'Medicus',P:'Passant'};
var THEMA={lanista:'Über den Lanista',freiheit:'Freiheit',hunger:'Hunger',schlaf:'Schlaf',pfahl:'Der Pfahl',geist:'Geisterballaden',arena:'Arena'};
var KLANG={spott:'Spottlied',trauer:'Trauerlied',marsch:'Siegesmarsch',klage:'Klage',freiheit:'Freiheitslied',wiege:'Schlaflied',seemann:'Shanty, flott','seemann-blau':'Shanty, betrunken','see-helm':'Shanty, Pfütze','see-wal':'Shanty, Waljagd','see-nixe':'Shanty, verliebt und betrunken','see-muschel':'Shanty, ruhig und ernst','see-tau':'Shanty, schwerer Zug',vogel:'Heldenlied mit Vogel',bowlblues:'Blues mit Mastino und Rabe',poleswing:'Swing mit Husky und Specht',sausagetango:'Tango mit Barsoi und Pfau','ballade-cold':'Rockballade mit Windspiel und Eule',western:'Western, langsam',westerngalopp:'Western, Galopp',choral:'Mönchsgesang mit Beat','choral-still':'Mönchsgesang ohne Beat','choral-loeffel':'Mönchslied, Klage','choral-gebote':'Mönchslied, prächtig','choral-fasten':'Mönchslied, düster','choral-wunder':'Mönchslied, ganz leise','choral-beichte':'Mönchslied, Prozession',
 'wild-techno':'Techno, hart','wild-techno-albern':'Techno, albern','wild-rock':'Rock','wild-metal':'Heavy Metal, hymnisch','wild-metal-hound':'Heavy Metal mit sehr dicker Bulldogge','wild-death':'Death Metal, gegrollt','wild-punk':'Punk','rap-battle':'Rap-Battle, lässig','rap-battle-albern':'Rap-Battle, albern','rap-star':'Hip-Hop, tiefer Bass','rap-tully':'Skandal-Rap, kaputte Spieluhr','rap-freestyle':'Freestyle des Medicus mit Breakdance','rap-gasse':'Rap-Battle auf dem Marktplatz, mit Beatbox','rap-prophet':'Der Rübenprophet, harter Rap mit Megabass','rap-crew':'Rauer Crew-Rap, dreckig und schwer','rap-sieg':'Hip-Hop, Sieg','rap-niederlage':'Hip-Hop, Niederlage','rap-alltag':'Hip-Hop, Alltag',blase:'Dudelsack aus einer Schweineblase',maul:'Maultrommel',fidel:'Klage mit einer Saite',wunsch:'Wunschlied, alle drei neuen Instrumente',tausch:'Tauschtanz',vinum:'Tavernenlied, lateinisch',quid:'Pompöser Marsch, lateinisch',via:'Ballade, lateinisch','satz-nord-wolves':'Nordisch, düster, dreistimmig','satz-nord-brother':'Nordisch, mit heulendem Wolf','satz-geist-lantern':'Geisterballade, dreistimmig','satz-luna':'Nachtlied, voller Klang','satz-luna-still':'Nachtlied, schlicht','satz-vox':'Chor, nur Stimmen','satz-vox-bordun':'Chor mit Bordun','satz-cras':'Tanzlied, sanfter Beginn','satz-cras-tanz':'Tanzlied, gleich voller Tanz','satz-synth-torchlight':'Synthesizer, träumerische Nachtfahrt','satz-reggae-nohurry':'Reggae, dreistimmig, mit Löwe'};
// Genre je Melodie, in dieser Reihenfolge in der Liste. Es gilt der erste Eintrag, dessen Muster passt; eine neue Melodie ohne Eintrag landet unter „Andere Klänge“
var GENRE=[['Hip-Hop & Rap',/^rap-/],['Techno',/^wild-techno/],['Synthesizer',/^satz-synth-/],['Reggae',/^satz-reggae-/],['Rock',/^(wild-rock|ballade-)/],['Punk',/^wild-punk/],['Metal',/^wild-(metal|death)/],['Blues, Swing & Tango',/^(bowlblues|poleswing|sausagetango)$/],['Western',/^western/],['Shantys',/^see/],
 ['Mönchsgesang',/^choral/],['Nordisch',/^satz-nord-/],['Geisterballaden',/^satz-geist-/],['Latein & Mittelalter',/^(satz-|(vinum|quid|via|vicit|victus|nuntius|epitaphium)$)/],['Spottlieder',/^(spott|vogel)$/],['Märsche',/^marsch$/],['Freiheitslieder',/^freiheit$/],['Schlaflieder',/^wiege$/],['Klagen & Trauerlieder',/^(klage|trauer|fidel)$/],['Seltsame Instrumente',/^(tausch|blase|maul|wunsch)$/],['Andere Klänge',/./]];
var STILGENRE={shanty:'Shantys',latein:'Latein & Mittelalter',techno:'Techno',moench:'Mönchsgesang',rap:'Hip-Hop & Rap'};
function genre(m){return GENRE.filter(function(g){return g[1].test(m||'-')})[0][0]}
// Zweite Fassungen: Lied → weitere Melodien
var FASSUNG={shanty:['seemann-blau'],longstare:['westerngalopp'],playagain:['wild-techno-albern'],battle:['rap-battle-albern'],turnip:['choral-still'],luna:['satz-luna-still'],voxmuro:['satz-vox-bordun'],saltabimus:['satz-cras-tanz']};
var INSTR={drehleier:'Drehleier',leier:'Leier',rahmentrommel:'Rahmentrommel',floete:'Knochenflöte',fidel:'Fidel mit einer Saite',maultrommel:'Maultrommel',dudelsack:'Dudelsack'};
// Beispielmeldungen in der Form des Weltkerns (barde.js), daraus dichten die Spielregeln dieselben Lieder wie im Spiel
var MELDUNG=[
  {"name":"Sieg","bericht":"Brutus besiegt Varro im Zweikampf (3 Totenköpfe) und schlägt ihm mit dem Schwert den Kopf ab.","seed":13,"m":{"nr":1,"id":"t-sieg","tag":1,"art":"arena","rang":1,"titel":"The Games","sieg":1,"sk":3,"wir":[["a","Brutus Ferox",0]],"die":[["b","Varro Lupus",1]],"taten":[["a","b","kopf","gladius"]],"w":{}}},
  {"name":"Großer Sieg","bericht":"Crixus und Felix gewinnen gegen drei Gegner, der Kampf hatte 5 Totenköpfe. Crixus erschlägt Drusus mit der Axt, auch die anderen beiden sterben.","seed":25,"m":{"nr":1,"id":"t-gross","tag":1,"art":"arena","rang":1,"titel":"The Games","sieg":1,"sk":5,"wir":[["a","Crixus Gallus",0],["c","Felix Rutilus",0]],"die":[["b","Drusus Macer",1],["d","Cato Nerva",1],["e","Titus Corvus",1]],"taten":[["a","b","kill","axe"]],"w":{}}},
  {"name":"Sieg mit Wunden","bericht":"Felix gewinnt gegen Crixus und schlägt ihm mit der Axt ein Glied ab. Crixus überlebt.","seed":5,"m":{"nr":1,"id":"c-wunden","tag":1,"art":"arena","rang":1,"titel":"The Games","sieg":1,"sk":3,"wir":[["a","Felix Rutilus",0]],"die":[["b","Crixus Gallus",0]],"taten":[["a","b","glied","axe"]],"w":{}}},
  {"name":"Niederlage","bericht":"Marcellus verliert gegen Aquila (2 Totenköpfe). Ein Speer kostet ihn ein Glied, er überlebt.","seed":8,"m":{"nr":1,"id":"t-nieder","tag":1,"art":"arena","rang":1,"titel":"The Games","sieg":0,"sk":2,"wir":[["a","Marcellus Nerva",0]],"die":[["b","Aquila Vindex",0]],"taten":[["b","a","glied","spear"]],"w":{}}},
  {"name":"Unentschieden","bericht":"Unentschieden: Flavius Varrus gegen Aelius Nerva.","seed":7,"m":{"nr":39,"id":"k39","tag":39,"art":"arena","rang":1,"titel":"","sieg":2,"sk":4,"wir":[["a0","Flavius Varrus",0]],"die":[["b0","Aelius Nerva",0]],"taten":[["b0","a0","umgehauen","club"]],"w":{"serie":0}}},
  {"name":"Eigener Gefallener","bericht":"Titus verliert gegen Drusus und stirbt.","seed":15,"m":{"nr":1,"id":"c-tot","tag":1,"art":"arena","rang":1,"titel":"The Games","sieg":0,"sk":3,"wir":[["a","Titus Gallus",1]],"die":[["b","Drusus Macer",0]],"taten":[["b","a","kill","spear"]],"w":{}}},
  {"name":"Tierfang geht schief","bericht":"Beim Tierfang verloren: Gaius Ferox (tot), Rufus Aurelius gegen zwei Grauwölfe.","seed":7,"m":{"nr":22,"id":"k22","tag":22,"art":"tierfang","rang":1,"titel":"","sieg":0,"sk":1,"wir":[["a0","Gaius Ferox",1],["a1","Rufus Aurelius",0]],"die":[["b0","Grey Wolf",0],["b1","Grey Wolf",0]],"taten":[["b1","a0","geteilt",""],["a1","b1","schaedel","long"]],"w":{"haushoch":1,"serie":-6}}},
  {"name":"Neuer Gladiator","bericht":"Kein Kampf: Ein neuer Gladiator kommt ins Haus, er heißt Rufus.","seed":1,"m":{"nr":1,"id":"t-neu","tag":1,"art":"rekrut","rang":1,"titel":"Rufus Fortis","sieg":null,"sk":0,"wir":[["a","Rufus Fortis",0]],"die":[],"taten":[],"w":{}}},
  {"name":"Waffe bekommt einen Namen","bericht":"Kein Kampf: Eine Waffe im Ludus bekommt ihren Namen.","seed":1,"m":{"nr":1,"id":"c-name","tag":1,"art":"waffenname","rang":1,"titel":"","sieg":null,"sk":0,"wir":[],"die":[],"taten":[],"w":{}}},
  {"name":"Nichts passiert","bericht":"Kein Kampf, keine Neuigkeit: Es ist nichts passiert.","seed":13,"m":{"nr":1,"id":"t-leer","tag":1,"art":"leer","rang":1,"titel":"","sieg":null,"sk":0,"wir":[],"die":[],"taten":[],"w":{}}}];
var STIL=[['lied','Lied des Dichters',function(l){return AT3REPERTOIRE.besetze(l,'TGD')}],['shanty','Shanty',function(l,m,s){return AT3REPERTOIRE.kampfshanty(l,m,s,true)}],['latein','Latein',function(l,m,s){return self.AT3KAMPFLATEIN&&AT3KAMPFLATEIN.lied(l,m,s)}],
 ['techno','Techno',function(l,m,s){return self.AT3KAMPFTECHNO&&AT3KAMPFTECHNO.lied(l,m,s)}],['moench','Mönchsgesang',function(l,m,s){return self.AT3KAMPFCHORAL&&AT3KAMPFCHORAL.lied(l,m,s)}],['rap','Hip-Hop',function(l,m,s){return self.AT3KAMPFRAP&&AT3KAMPFRAP.lied(l,m,s)}]];
var AN=false,ctx=null,L=[],AKT=-1,LIED=null,MEL=null,LAUFT=0,NR=0,ZEILE=-9,WUERFEL={},KAM='alle',FEHLER='',BAND='crew',CREW=null,GERECHNET='',WECHSEL=0,LAEDT=false;

// ── Laden ──
function skript(u){return new Promise(function(ok,nein){var s=document.createElement('script');s.src=u+Q;s.onload=ok;s.onerror=function(){nein(new Error(u))};document.head.appendChild(s)})}
function reihe(a){return a.reduce(function(p,u){return p.then(function(){return skript(u)})},Promise.resolve())}
self.AT3SPIEL={kern:function(){return null},wahl:function(){return{seed:SEED}},stimme:function(){return{istAn:function(){return AN}}},ton:function(){return ctx}};
function sag(s){$('stand').textContent=s;$('stand').hidden=!s}

// ── Kamera ── alle: so nah, dass die drei samt Pfahl in die Bühne passen
var NAH={alle:{x:891,y:1450,b:118,h:138},T:{x:872,y:1458,b:66,h:84},G:{x:915,y:1476,b:62,h:70},D:{x:905,y:1446,b:62,h:94},M:{x:868,y:1518,b:112,h:112},mit:{x:886,y:1482,b:150,h:206},vogel:{x:882,y:1433,b:120,h:176},blues:{x:869,y:1466,b:132,h:128},pole:{x:874,y:1438,b:124,h:184},tango:{x:870,y:1480,b:132,h:134},kalt:{x:889,y:1439,b:120,h:212},prophet:{x:876,y:1482,b:156,h:206},wolf:{x:868,y:1456,b:146,h:182},hound:{x:869,y:1466,b:134,h:130}},SZENE={noblebird:'vogel',bowlblues:'blues',poleswing:'pole',sausagetango:'tango',coldballad:'kalt',streetbattle:'mit',turnipprophet:'prophet',brotherwolf:'wolf',hailthehound:'hound'};      // kalt: samt Eule auf dem Schild und Windspiel davor für „Hold Me (I Am Cold)“, dort ist es Abend (nacht.js); tango: samt Tanzfläche davor; pole: mit Specht oben und Husky links für „Knock on Our Pole“; blues: samt Hund und Napf für „Empty Bowl Blues“; mit: alle, wenn der Medicus davor tanzt (BD25); vogel: samt Himmel über dem Pfahl für „Lovely, Noble Bird“
function kamera(k){if(k)KAM=k;var n=NAH[KAM==='alle'&&LIED?LIED.medicus?'mit':SZENE[LIED.id]||KAM:KAM],c=L4.kamera(),z;if(!c.cw)return;z=Math.min(c.zmax,c.cw/n.b,(c.ch-46)/n.h);L4.kamera({x:n.x,y:n.y+23/z,z:z});blasen();      // 46: Knopfleiste unten in der Bühne
 document.querySelectorAll('[data-nah]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.nah===KAM)})}

// In der Nahaufnahme passt keine Sprechblase ins Bild, der Text steht darunter
function blasen(){if(self.AT3AUFTRITT)AT3AUFTRITT.karte(!$('blasen').checked||KAM!=='alle')}

// ── Liste ──
function bauen(){var R=AT3REPERTOIRE.liste(),G={};
 R.forEach(function(x){var g=THEMA[x.thema]||x.thema,f=[x.melodie].concat(FASSUNG[x.id]||[]);f.forEach(function(m){(G[g]=G[g]||[]).push({id:x.id,titel:x.titel,mel:m,erst:m===x.melodie,wer:x.wer,unter:KLANG[m]||MEL[m]&&MEL[m].name||m})})});
 L=[];Object.keys(G).forEach(function(g){G[g].forEach(function(e){e.gruppe=g;e.genre=genre(e.mel);L.push(e)})});
 MELDUNG.forEach(function(k,i){var l=AT3DICHTER.lied(k.m,k.seed,[]);if(l)STIL.forEach(function(s){var x=s[2](l,k.m,k.seed);if(x)L.push({gruppe:'Über Kämpfe und Ereignisse: '+k.name,bericht:k.bericht,kampf:i,stil:s,titel:x.titel,wer:saenger(x),unter:s[1],genre:STILGENRE[s[0]]||genre(x.melodie)})})});
 ordnen()}
// Ordnen nach Genre oder Thema: REIHE hält die Nummern der Stücke, die Nummern selbst bleiben. In jedem Genre zuerst das Liederbuch nach Titel, dann die Kampflieder
var REIHE=[];
function nachGenre(){return BAND==='crew'&&$('ordnung').value==='genre'}
function gruppe(e){return nachGenre()?e.genre:e.gruppe}
function ordnen(){var n={},O=GENRE.map(function(g){return g[0]}),s=$('gruppe');REIHE=L.map(function(e,i){return i});
 if(nachGenre())REIHE.sort(function(a,b){var x=L[a],y=L[b];return O.indexOf(x.genre)-O.indexOf(y.genre)||(x.kampf!=null)-(y.kampf!=null)||(x.kampf==null?x.titel.localeCompare(y.titel,'en'):0)||a-b});
 L.forEach(function(e){n[gruppe(e)]=(n[gruppe(e)]||0)+1});s.length=1;s.options[0].text=nachGenre()?'Alle Genres':'Alle Themen';
 REIHE.forEach(function(i){var g=gruppe(L[i]);if(n[g]){s.add(new Option(g.replace('Über Kämpfe und Ereignisse: ','Kampf: ')+' ('+n[g]+')',g));n[g]=0}});malen()}
function saenger(l){return['T','G','D'].filter(function(k){return l.zeilen.some(function(z){return z.wer.indexOf(k)>=0})})}
function malen(){var el=$('liste'),s=BAND==='crew'?$('suche').value.trim().toLowerCase():'',g='',nur=BAND==='crew'?$('gruppe').value:'';el.textContent='';REIHE.forEach(function(i){var e=L[i];if(nur&&gruppe(e)!==nur||s&&(e.titel+' '+e.unter+' '+e.gruppe+' '+e.genre).toLowerCase().indexOf(s)<0)return;
 if(gruppe(e)!==g){g=gruppe(e);var h=document.createElement('h2');h.textContent=g;el.append(h);if(e.bericht&&!nachGenre()){var p=document.createElement('p');p.className='leise';p.textContent=e.bericht;el.append(p);var w=document.createElement('button');w.textContent='Neu würfeln';w.style.marginBottom='6px';w.onclick=(function(k){return function(){wuerfeln(k)}})(e.kampf);el.append(w)}}
 var b=document.createElement('button'),k=document.createElement('small');b.className='lied'+(i===AKT?' an':'');b.dataset.nr=i;b.textContent=e.titel;k.textContent=e.unter+' · '+(nachGenre()&&e.kampf!=null?'Kampf: '+MELDUNG[e.kampf].name+' · ':'')+(e.band?AT3EDITORBANDS.namen(e.band,e.wer):e.wer.map(function(x){return W[x]})).join(', ');if(!e.wer.length)k.textContent=e.unter;b.append(k);b.onclick=function(){waehle(i);start()};el.append(b)});
 if(!el.firstChild)el.textContent='Kein Lied mit diesem Namen.'}
// Andere Worte über denselben Kampf
function wuerfeln(k){WUERFEL[k]=(WUERFEL[k]||0)+1;var m=MELDUNG[k],seed=m.seed+WUERFEL[k]*101,l=AT3DICHTER.lied(m.m,seed,[]);L.forEach(function(e){if(e.kampf!==k)return;var x=e.stil[2](l,m.m,seed);if(x){e.titel=x.titel;e.seed=seed;e.wer=saenger(x);e.genre=STILGENRE[e.stil[0]]||genre(x.melodie)}});malen();if(AKT>=0&&L[AKT].kampf===k&&!LAUFT)waehle(AKT)}

// ── Das gewählte Lied mit den Einstellungen ──
function kopie(l){var n={},k;for(k in l)n[k]=l[k];return n}
function lied(e){var l,m,s;if(e.band)return e.lied;if(e.kampf!=null){m=MELDUNG[e.kampf];s=e.seed||m.seed;l=e.stil[2](AT3DICHTER.lied(m.m,s,[]),m.m,s)}else{l=AT3REPERTOIRE.lied(e.id,SEED);if(l&&!e.erst){l=kopie(l);l.melodie=e.mel;l.bpm=MEL[e.mel]&&MEL[e.mel].bpm||l.bpm}}
 if(!l)return null;var fest=/^(satz|wild|rap|ballade)-/.test(l.melodie),h=[];
 if($('band').value){if(fest)h.push('Dieses Lied ist fest für seine Sänger geschrieben, die Besetzung bleibt.');else{if(l.id)l=AT3REPERTOIRE.besetze(l,$('band').value);else l=besetze(l,$('band').value);if(saenger(l).join('')!==$('band').value)h.push('In diesem Lied hat nicht jeder Gewählte eine Zeile.')}}
 if($('instrumente').checked){m=AT3REPERTOIRE.wechsel(l,SEED,true);if(m)l=m;else h.push('Dieses Lied hat schon seinen eigenen Klang, die Instrumente bleiben.')}
 if(l&&$('gast').value){l=kopie(l);l.gast=$('gast').value;if(saenger(l).indexOf('T')<0)h.push('Tullius singt hier nicht: Der Gast singt nur in gemeinsamen Zeilen oder im Refrain mit.')}      // BG4: ein Boss singt, was sonst Tullius singt
 $('hinweis').textContent=h.join(' ');return l}
function name(k){return k==='P'&&LIED&&LIED.passantName||(k==='T'&&LIED&&LIED.gast?$('gast').selectedOptions[0].text:W[k])}
// Kampflieder haben schon Sänger: Zeilen eines Fehlenden übernimmt der Erste
function besetze(l,w){l=kopie(l);l.zeilen=l.zeilen.map(function(z){z=kopie(z);z.wer=z.wer.filter(function(k){return w.indexOf(k)>=0});if(!z.wer.length)z.wer=[w[0]];if(z.wer.length<2&&z.art==='zusammen')z.art='solo';return z});return l}
// Vorschaumix lebt nur im Editor. Erst beim Start geht ein Schnappschuss an den Worker.
var mischung={},bank=null;
var spuren={O:'Gravius · Schmiedeorgel',R:'Ruptura · Klinge',T:'Thud · Trommeln',F:'Gerald · Dudelsack',H:'Cordula · Harfe',B:'Tintina · Glocken',K:'Ossian · Rippen',Q:'Quietus · Krüge',M:'Summen & Vokale',V:'Wortgesang'};
function zeigeSpur(){
 var w=$('spur').value,p=mischung[w]||{},farben=bank[w],f=$('farbe');
 $('register').hidden=!farben;f.replaceChildren(new Option('Wie komponiert',''));
 Object.keys(farben||{}).forEach(function(n){f.add(new Option(n,n))});
 f.value=p.farbe||'';$('pegel').value=p.laut==null?100:Math.round(p.laut*100);
 $('prozent').textContent=$('pegel').value+' %';$('solo').checked=!!p.solo;$('stumm').checked=!!p.stumm;
 zeigeMix()
}
function zeigeMix(){
 $('auswahl').textContent=Object.keys(mischung).map(function(w){
  var p=mischung[w];return spuren[w].split(' · ')[0]+' '+(p.stumm?'stumm':(p.solo?'solo ':'')+(p.farbe||'')+' '+Math.round(p.laut*100)+' %')
 }).join(' / ')||'Originalkomposition'
}
function original(){mischung={};zeigeSpur()}
function mischer(e){
 $('mischer').hidden=!e.register;
 if(bank===e.register&&LIED&&e.id===LIED.id)return;
 bank=e.register;mischung={};if(!bank)return;
 $('spur').replaceChildren();Object.keys(spuren).forEach(function(w){if(bank[w]||w==='M'||w==='V')$('spur').add(new Option(spuren[w],w))});zeigeSpur()
}
$('spur').onchange=zeigeSpur;
['stumm','solo','pegel','farbe'].forEach(function(id){$(id).oninput=function(){
 if(this.checked&&id==='solo')$('stumm').checked=false;
 if(this.checked&&id==='stumm')$('solo').checked=false;
 var w=$('spur').value;
 mischung[w]={farbe:$('farbe').value,laut:+$('pegel').value/100,stumm:$('stumm').checked,solo:$('solo').checked};
 $('prozent').textContent=$('pegel').value+' %';zeigeMix()
}});
$('original').onclick=function(){var war=LAUFT;original();if(war)start()};
$('probeKlang').onclick=function(){start()};
function waehle(i){mischer(L[i]);var dok=!!(LIED&&LIED.medicus),vor=LIED&&LIED.id;AKT=i;LIED=lied(L[i]);if(dok!==!!(LIED&&LIED.medicus)){document.querySelector('[data-nah=M]').hidden=dok;kamera(KAM==='M'?'alle':KAM)}else if(KAM==='alle'&&vor!==(LIED&&LIED.id)&&(SZENE[vor]||LIED&&SZENE[LIED.id]))kamera();ZEILE=-9;$('titel').textContent=LIED?LIED.titel+' · '+L[i].unter:'Dieses Lied gibt es gerade nicht.';$('jetzt').textContent='';$('lauf').firstChild.style.width=0;var T=$('text');T.textContent='';
 if(LIED)LIED.zeilen.forEach(function(z,n){var b=document.createElement('button'),k=document.createElement('b');k.textContent=BAND==='crew'?z.wer.join('+'):AT3EDITORBANDS.namen(BAND,z.wer).join(', ');b.append(k,z.text);if(z.sinn){var s=document.createElement('i');s.textContent=z.sinn;b.append(s)}b.onclick=function(){start(n)};T.append(b)});
 document.querySelectorAll('.lied').forEach(function(b){b.classList.toggle('an',+b.dataset.nr===i)});knopf()}
function knopf(){var b=$('spielen');b.disabled=!self.AT3AUFTRITT||!LIED;b.textContent=LAUFT?'■ Aufhören':'▶ Abspielen'}

// ── Abspielen ── LAUFT: 0 still, 1 rechnet, 2 auf der Bühne
function still(){NR++;LAUFT=0;if(BAND==='crew')AT3AUFTRITT.schweig();else if(self.AT3GESANG)AT3GESANG.stopp(true);sag('');knopf()}
function warte(ms){return new Promise(function(f){setTimeout(f,ms)})}
function start(ab){if(!LIED||!self.AT3AUFTRITT)return;ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();if(BAND!=='crew')return startBand(ab|0);AN=true;
 var nr=++NR,l=LIED,t0=performance.now(),G=self.AT3GESANG;if(LAUFT===2)AT3AUFTRITT.schweig();LAUFT=1;FEHLER='';knopf();
 (G?Promise.resolve():skript('gesang.js')).then(function(){G=self.AT3GESANG;G.ein(ctx);
  var u=setInterval(function(){if(nr!==NR){clearInterval(u);return}sag('Das Lied wird gerechnet … '+Math.round((performance.now()-t0)/1000)+' s')},250);
  return G.bereite(l,SEED).then(function(){clearInterval(u)},function(e){clearInterval(u);if(e.grund==='ersetzt')throw e;FEHLER='Ohne Ton: '+({langsam:'Dieses Gerät rechnet zu langsam.',aus:'Der Gesang ist ausgeschaltet.'}[e.grund]||e.message)})}).then(function(){
  if(nr!==NR)return;blasen();
  var zu={};['T','G','D'].forEach(function(k){zu[k]=99});      // wer nicht singt, hört zu
  return(function los(){if(nr!==NR)return;if(!AT3AUFTRITT.vorfuehren(l,{ab:ab|0,sofort:ab>0,verschlafen:$('schlaf').checked,zu:zu}))return warte(200).then(los);LAUFT=2;sag(FEHLER||(G.zustand().nurTullius&&saenger(l).length>1?'Dieses Gerät ist zu langsam für alle drei: Tullius singt allein.':''));knopf()})()
 }).catch(function(e){if(nr!==NR)return;LAUFT=0;sag('Das ging nicht: '+(e&&e.message||e));knopf()})}
// Die beiden anderen Bands: nur der Ton, das Bild folgt ihm in editor-bands.js. Vor einem anderen Lied wird der Gesangskern geleert, zwei ihrer langen Lieder passen nicht zugleich in seinen Speicher
function startBand(ab){var nr=++NR,l=LIED,t0=performance.now(),G=self.AT3GESANG,u=setInterval(function(){if(nr!==NR||LAUFT!==1){clearInterval(u);return}sag('Das Lied wird gerechnet … '+Math.round((performance.now()-t0)/1000)+' s (kann eine Minute dauern)')},250);LAUFT=1;knopf();
 (G?Promise.resolve():skript('gesang.js')).then(function(){if(nr!==NR)return;G=self.AT3GESANG;G.stopp(true);if(GERECHNET!==l.melodie)G.aus();GERECHNET=l.melodie;G.ein(ctx);G.laut(1);
  return G.bereite(l,SEED,bank?{klang:JSON.parse(JSON.stringify(mischung))}:{}).then(function(){return(function los(){if(nr!==NR)return;if(!G.spiele(ab?l.zeilen[ab].stueck:0))return warte(200).then(los);LAUFT=2;sag('');knopf()})()})
 }).catch(function(e){if(nr!==NR)return;LAUFT=0;GERECHNET='';sag('Kein Ton: '+({langsam:'Dieses Gerät rechnet zu langsam.',aus:'Der Gesang ist ausgeschaltet.'}[e&&e.grund]||e&&e.message||e));knopf()})}
document.addEventListener('visibilitychange',function(){if(document.hidden&&BAND!=='crew'&&LAUFT)still()});
function anzeigeBand(){var l=LAUFT===2?AT3GESANG.lage():null,s=l&&AT3GESANG._stuecke(),z=-1;
 if(l&&l.ende){still();$('jetzt').textContent='';l=null;if($('folge').checked)weiter(1)}
 else if(l){LIED.zeilen.forEach(function(q,n){if(q.stueck<=l.zeile)z=n});$('lauf').firstChild.style.width=100*l.t/l.dauer+'%';
  if(z!==ZEILE){ZEILE=z;$('jetzt').textContent='';if(z>=0){var q=LIED.zeilen[z],b=document.createElement('b');b.textContent=q.wer.length?AT3EDITORBANDS.namen(BAND,q.wer).join(', ')+': ':'';$('jetzt').append(b,q.text)}Array.prototype.forEach.call($('text').children,function(b,n){b.classList.toggle('an',n===z)})}}
 AT3EDITORBANDS.bild(performance.now()/1000,l,s&&s.kopf)}
// ── Band wechseln ──
function band(k){if(k===BAND&&!LAEDT)return Promise.resolve();var w=++WECHSEL;LAEDT=true;if(LAUFT)still();if(k!=='crew')sag('Die Band kommt …');
 return(k==='crew'?Promise.resolve():AT3EDITORBANDS.lade(k)).then(function(){if(w!==WECHSEL)return;LAEDT=false;if(LAUFT)still();if(self.AT3GESANG)AT3GESANG.aus();GERECHNET='';BAND=k;document.body.dataset.band=k;AKT=-1;LIED=null;sag('');
  document.querySelectorAll('#bands button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.band===k)});
  AT3EDITORBANDS.oeffne(k==='crew'?null:k);L=k==='crew'?CREW:AT3EDITORBANDS.lieder(k);var i=k==='crew'?'':AT3EDITORBANDS.info(k),n=$('nahband');$('bandinfo').textContent=i;$('bandinfo').hidden=!i;n.hidden=k==='crew';n.textContent='';
  if(k!=='crew')[['alle','Alle']].concat(AT3EDITORBANDS.figuren(k)).forEach(function(f){var b=document.createElement('button');b.textContent=f[1];b.dataset.bandnah=f[0];b.setAttribute('aria-pressed',f[0]==='alle');b.onclick=function(){AT3EDITORBANDS.nah(f[0]);n.childNodes.forEach(function(x){x.setAttribute('aria-pressed',x===b)})};n.append(b)});
  ordnen();waehle(0);if(k==='crew')(function wieder(){if(BAND!=='crew')return;if(L4.kamera().cw<100)requestAnimationFrame(wieder);else kamera()})()}      // das Spielfeld misst sich nach dem Einblenden erst im nächsten Bild neu
).catch(function(e){if(w!==WECHSEL)return;LAEDT=false;console.error(e);sag('Die Band konnte nicht laden: '+(e&&e.message||e))})}
function weiter(d){var B=Array.prototype.map.call(document.querySelectorAll('.lied'),function(b){return+b.dataset.nr}),i=B.indexOf(AKT);if(!B.length)return;waehle(B[(i+d+B.length)%B.length]);start()}
// Anzeige: läuft nur mit, gespielt wird in auftritt.js
function anzeige(){if(BAND!=='crew')anzeigeBand();else if(LAUFT===2){var z=AT3AUFTRITT.zustand(),l=AT3AUFTRITT.lage(),i;
  if(l){if(l.zeile!==ZEILE){ZEILE=l.zeile;$('jetzt').textContent='';if(ZEILE>=0){var q=l.lied.zeilen[ZEILE],b=document.createElement('b');b.textContent=(l.wer||q.wer).map(name).join(', ')+': ';$('jetzt').append(b,q.text)}
    Array.prototype.forEach.call($('text').children,function(b,n){b.classList.toggle('an',n===ZEILE)})}
   i=z.ton&&AT3GESANG.lage();$('lauf').firstChild.style.width=(i?100*i.t/i.dauer:100*(ZEILE+1)/l.lied.zeilen.length)+'%'}
  else if(z.phase==='stimmen')$('jetzt').textContent='Sie stimmen die Instrumente …';
  else if(z.phase==='bogen'){$('jetzt').textContent='Applaus, bitte.';$('lauf').firstChild.style.width='100%'}
  else if(z.phase==='pause'){still();$('jetzt').textContent='';if($('folge').checked)weiter(1)}}
 requestAnimationFrame(anzeige)}

// ── Bedienung ──
$('spielen').onclick=function(){if(LAUFT)still();else start()};$('vor').onclick=function(){weiter(1)};$('zurueck').onclick=function(){weiter(-1)};$('suche').oninput=malen;
document.querySelectorAll('[data-nah]').forEach(function(b){b.onclick=function(){kamera(b.dataset.nah)}});
$('blasen').onchange=blasen;$('gruppe').onchange=malen;document.querySelectorAll('#bands button').forEach(function(b){b.onclick=function(){band(b.dataset.band)}});$('ordnung').onchange=function(){$('gruppe').value='';ordnen()};
document.querySelectorAll('#tabs button').forEach(function(b){b.onclick=function(){$('unten').dataset.tab=b.dataset.tab;document.querySelectorAll('#tabs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})}});
['band','gast','instrumente','schlaf'].forEach(function(n){$(n).onchange=function(){if(AKT<0)return;var war=LAUFT;waehle(AKT);if(war)start()}});
window.addEventListener('resize',function(){if(self.L4)kamera()});

var H='../ludus/';
reihe([H+'kern.js',H+'orte.js',H+'boden.js',H+'markt.js',H+'grund.js',H+'gespraeche.js',H+'tippen.js']).then(function(){L4.start({el:$('buehne'),titel:'Die Skeleton Crew am Pfahl',zmax:6});$('buehne').append($('stand'));kamera();
 self.L4GEB=self.L4GEB||{stunde:function(){return LIED&&LIED.id==='coldballad'?18.9:12},nacht:function(){return false}};
 return reihe([H+'nacht.js',H+'barde.js',H+'barde-trio.js',H+'barde-haende.js','dichter.js','repertoire.js'])}).then(function(){return Promise.all([L4BARDE.bereit,L4BARDETRIO.bereit,AT3REPERTOIRE.lade('../'),AT3DICHTER.lade('../'),fetch('melodien.json'+Q).then(function(r){return r.json()}).then(function(j){MEL=j.melodien}),
  fetch('../daten/beruechtigte.json'+Q).then(function(r){return r.json()}).then(function(j){j.liste.forEach(function(b){$('gast').add(new Option(b.name,b.id))})}).catch(function(e){console.warn('Bosse',e)})])}).then(function(a){
 if(!a[0]||!a[1])throw new Error('Die Figuren fehlen.');L4BARDE._nacht(false);L4BARDETRIO._nacht(false);L4BARDE.fuellung(80);return skript('auftritt.js')}).then(function(){AT3AUFTRITT.schweig();bauen();CREW=L;document.querySelectorAll('#bands button').forEach(function(b){b.disabled=false});kamera();sag('');waehle(0);anzeige();
 self.AT3LIEDEREDITOR={band:band,liste:function(){return L},waehle:waehle,lied:function(){return LIED},start:start,still:still,zustand:function(){return{band:BAND,lauft:LAUFT,nr:AKT,fehler:FEHLER}}};
 // Direktlink zur Kellerprobe. Der Ton startet erst beim Antippen.
 var ziel=new URLSearchParams(location.search).get('keller');
 if(ziel)band('keller').then(function(){if(BAND!=='keller'||LAEDT)return;var i=L.findIndex(function(e){return e.id===ziel});if(i>=0)waehle(i)})
 }).catch(function(e){console.error(e);sag('Der Editor konnte nicht laden: '+(e&&e.message||e))});
})();
