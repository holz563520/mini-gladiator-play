// WAS DIE DATEI TUT: Antreten in fremden Arenen, Hauptkern (AT3 Schritt N18c5 Teil B). Der Weltkern (fremdarena.js, Teil A) lässt die eigenen Gladiatoren echt zur Town Arena
// einer Stadt reisen (ab Ortsgröße 5) und zurück, bucht Preisgeld, Ruf, Ruhm und Tote. Hier nur Oberfläche und Kampf:
// - Fenster „Away Fixture“ (aus der Stadtansicht, Kopf der Stadt oder Gebäude Town Arena): Stadt, Preisgeld je Zahl der Kämpfer, Ruf, Reisezeit, Auswahl 1–3 eigene
//   Gladiatoren, Vorschau der Gegner, „Send them“ → Befehl fremdKampf. Der Seed des Kampfs wird beim Öffnen gewürfelt, darum zeigt die Vorschau genau die Gegner des Kampfs.
// - Gegner: echte 1.0-Gladiatorfiguren (stadtfigur.js gladiator wie angriff.js kaempfer) aus Welt-Seed, Stadt und Kader-Nummer, ohne Math.random (gleicher Kampf auf jedem Gerät).
//   Werte nach Ortsgröße (Vorschlag Regel 11): Grundwert 40 + 8 × (Größe − 5), je Wert ± 10 fest aus der Nummer, Gladiatorenwaffen, Güte Größe − 4, Rüstung Leder/verstärkt/Metall.
// - Bei der Ankunft fragt das Spiel: ansehen (Kampffenster) oder nur Ergebnis (Kampfkern); nie zwei Fragen gleichzeitig (Weltuhr steht solange). Ergebnis → Befehl fremdErgebnis
//   (nur eigene Einheiten, Kader-Nummern der gestorbenen Stadtgladiatoren), Satz in die Infoleiste, Ruhm am Plantisch +3 bei Sieg (wie Teil A im Weltkern).
// AP6 (ARENAPARK_FAHRPLAN.md, 21.12.2026): Vom Ludus zu einem Arena-Park. Öffnet die Arenakarte (arenakarte.js) das Fenster, wählt man zuerst den Gegner: Hausschule an jedem Tag, oder
//  zu den nächsten Spielen, die man zu Fuß noch erreicht, Gastschule oder Haus bei doppeltem Preisgeld. Gegner kommen aus der gewählten Schule (Nummer s × 4096 + nr wie schulen.js) auf
//  der Stufe der Arena (arenastufe.js, lädt diese Datei selbst dazu). Herkunft und Besitzer kommen fertig aus dem Bildkern (Frage „arena“ kader, wie die Arenakarte). Bei der Ankunft nennt die
//  Kampfansage beide Seiten. Solange arenakarte.js noch STUFENKAMPF=false trägt, stellt karteStufen die offene Arenakarte auf Preisgeld und Regeln der Stufe um; danach tut es nichts.
//  Neue Texte stehen hier in NEU (f6.*). Notausschalter ?ap6=0 (auch ?ap=0): Fenster, Preise und Gegner wie vor AP6; schon laufende Züge kommen trotzdem an.
// AW4 (TURNIER_FAHRPLAN.md): In der neuen Arenakarte (AT3ARENAKARTE.vier) zeichnet malenPark4 statt malenPark: eigene Leute und Schulen als Gesichter, eine Schule antippen wählt sie, „Roster“ daneben zeigt den
//  Kader, roter Knopf schickt los (fragt bei fünf Totenköpfen einmal nach). Regeln, Preise und Befehl unverändert. Notausschalter ?aw4=0, ?aw=0.
// AP12: fordern(h) meldet die offene Herausforderung (herausforderung-ui.js), h = {id, k, gk, s, ort, name, n} oder null. In der Karte dieser Arena steht sie als erster Gegner in der Auswahl: genau n Mann,
//  anderthalbfaches Preisgeld, der Befehl trägt hf. Ohne offene Herausforderung ist alles wie vorher.
// AP8b: Hausregel der Arena (hausregel.js): D.zug.hr = Regel, mit der der Zug losging. Der Kampf rechnet mit Kopien nach der Regel, danach hat jeder eigene Mann seine Ausrüstung wieder. Die Frage bei der Ankunft nennt sie.
// Kosten: nichts je Bild oder Tick; Fenster und Gegner nur beim Öffnen, bei Auswahl und beim Kampf (höchstens 3 Figuren). Notausschalter ?n18c5=0 (kein Knopf, keine Frage).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n18c5=0/.test(root.location.search||''));
var AUSGU=!!(root.location&&/[?&]gu=0(?![0-9])/.test(root.location.search||''));      // GU4: keine neuen Gürtel
var SIEG_RUHM=3, BEI=12, KULTUREN=24, TAG=12000, NR0=900000;   // Vorschläge (Regel 11); NR0: Figurennummern der Stadtgladiatoren, abseits der Stadtleute
var WERTE=['strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will','aggression','tactics','teamwork','experience','morale'];
var WAFFEN=[['gladius','smallshield'],['gladius','scutum'],['spear','roundshield'],['trident',''],['short','buckler'],['axe','smallshield'],['mace','roundshield'],['long','']];   // Gladiatorenwaffen, keine Zivilknüppel
var STOFF=['leather','medium','metal'];
function req(f){if(typeof module!=='undefined'&&module.exports&&typeof require==='function')try{return require(f)}catch(e){}return null}
function FA(){return root.AT3FREMDARENA||req('./fremdarena.js')}
function SF(){return root.AT3STADTFIGUR||req('./stadtfigur.js')}
function HR(){return root.AT3HERRSCHER||req('./herrscher.js')}
function AZ(){return root.AT3ANGRIFFZUG||null}
function KAN(){return root.AT3Kampf||req('./kampfanschluss.js')}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
var AP6=!(root.location&&/[?&]ap6?=0(&|$)/.test(root.location.search||'')), BLOCK=4096, WX=614400, WARTE_MS=4000;
var SRC=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
var NEU={
 'f6.titel':'Choose Opponent','f6.stufe':'Level {n} of 5: {name}','f6.stufe0':'Level {n} of 5',
 'f6.wen':'Who shall bleed with them?','f6.immer':'any day','f6.tour':'any day · half of them on tour, the grumpy half stayed',
 'f6.spiele':'games {wann} · double purse','f6.gast':'visiting from {ort} · games {wann} · double purse','f6.sucht':'Asking who comes to the next games …','f6.keine':'Nobody can tell when the next games are.',
 'f6.wann.0':'today','f6.wann.1':'tomorrow','f6.wann.n':'in {n} days',
 'f6.reise':'From your gate to theirs, on foot: about {tage} days each way. They will not work at home meanwhile.','f6.reise1':'From your gate to theirs, on foot: about 1 day each way. They will not work at home meanwhile.',
 'f6.warten':'If they are early, they wait for the games. If they are late, the visitors have left and the house school fights them.',
 'f6.ruf':'Against this school: {s} won, {n} lost.','f6.ruf0':'You have never met this school. They are looking forward to it.',
 'f6.preis':'Purse for {n}: {gold} gold. Winners only.','f6.preis2':'Purse for {n}: {gold} gold, doubled for the games. Winners only.','f6.glueck':'If they happen to arrive on a games day, it doubles.',
 'f6.gegner0':'Pick your fighters to see who the school puts up against them. It sends as many as you do.','f6.gegner':'Waiting on the sand:','f6.wahl':'Who goes? Up to {n}.',
 'f6.gesendet':'{n} on the road to {arena}. Wave them goodbye; some of them mean it.',
 'f6.frage':'Your gladiators have reached {arena}.','f6.spaet':'Too late for the games. The visitors have gone home, the house school has not.','f6.dop':'Games day: the purse is doubled to {gold} gold.','f6.gold':'Purse: {gold} gold, winners only.',
 'f6.blau':'Your ludus, owned by you','f6.mann':'{name}, born in {ort}','f6.mann0':'{name}','f6.rot':'{schule}, {ort}','f6.rot0':'The house school of {ort}','f6.gegen':'against',
 'f6.titel.kampf':'Your ludus against {schule} at {arena}',
 'f6.sieg':'Victory at {arena}! {gold} gold in the purse and the crowd has learned your name, mostly to curse it.','f6.sieg2':'Victory at the games of {arena}! A double purse of {gold} gold, and the crowd has learned your name, mostly to curse it.',
 'f6.niederlage':'Defeat at {arena}. The judges were very fair to their nephews.','f6.offen':'Nobody won at {arena}. Everybody bled, nobody got paid.',
 'f6.hf.klein':'their challenge · {n} against {n} · purse and a half','f6.hf.zahl':'PICK EXACTLY {n}','f6.hf.satz':'They sent for {n}. They can count.','f6.hf.ansage':'You answered their challenge: purse and a half.',
 'f6.hf.sieg':'They asked for this. In writing.','f6.hf.niederlage':'They are having the letter framed.',
 'f6.kader':'Roster','f6.kader.lang':'Roster of {schule}','f6.kurz':'games {wann}',
 'f6.z.wartet':'{n} of yours are camping at the arena until the games {wann}.'};
var UI={T:null,L:null,laeuft:false,fertig:{},F:null,n:0,wartet:{},letztQ:''};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)s=NEU[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/fremdarena-en.json').then(function(d){UI.T=d.texte;return Promise.all([stufeLaden(),arsenalLaden()])},function(x){UI.L=null;throw x})}

// ── Schalter und Erkennung ──
function an(G){var F=FA();return !AUS&&!!F&&!F.AUS&&!!G&&!!G.fa&&!G.fa.aus}
function istArena(g){return !!g&&g.id==='town-arena'}
function hatArena(ORT){return !!ORT&&(ORT.g|0)>=5&&Array.isArray(ORT.geb)&&ORT.geb.some(istArena)}
function maxt(G){var F=FA();return (G&&G.fa&&G.fa.maxt)|0||(F&&F.MAXT)|0||3}
function maxz(G){var F=FA();return (G&&G.fa&&G.fa.maxz)|0||(F&&F.MAXZ)|0||3}
function preis(gr,n){var F=FA();return F&&F.preis?F.preis(gr|0,n|0)|0:100*(n|0)*Math.max(0,(gr|0)-4)}

// ── Gegner: Stadtgladiator Nummer nr der Stadt k (fest aus Welt-Seed, Stadt, Nummer) ──
function item(kind,def,q,mat,id){var o={id:id,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}};if(kind==='armor')o.material=mat||'leather';return o}
function kenn(ws,k,nr){return mix(mix(((k|0)+1)*0x9e3779b1^(ws>>>0))^mix((nr|0)+0x51ed27))}
function name(p,h){var H=HR(),b=H&&H.name?H.name(p):'Champion '+(p.nr-NR0),e=UI.T&&UI.T['fa.bei.'+(mix(h^0x66)%BEI)];return e?b+' '+e:b}
function kaempfer(k,ort,gr,nr,ws){var h=kenn(ws,k,nr),f=SF();gr=kl(gr|0,5,7);
 var p={k:k|0,nr:NR0+(nr|0),alter:19+h%14,stand:3,kultur:1+mix(h^0x11)%KULTUREN,vor:mix(h^0x22)%8,fam:mix(h^0x33)%6,zug:mix(h^0x44)%16,laster:mix(h^0x55)%12};
 var nm=name(p,h),g=f.gladiator(p,nm),b=40+8*(gr-5),s=0;
 WERTE.forEach(function(w,i){var v=kl(b+(mix(h^(i+1)*0x9e37)%21)-10,5,95);g.stats[w]=v;s+=v});
 var q=kl(gr-4,0,6),W=WAFFEN[mix(h^0x51)%WAFFEN.length],m=STOFF[gr-5];
 g.enemyGear={weapon:item('weapon',W[0],q,'',g.id+':w'),secondary:null,shield:W[1]?item('shield',W[1],q,'',g.id+':s'):null,armor:{chestplate:item('armor','chestplate',q,m,g.id+':a')}};
 if(gr>=6)g.enemyGear.armor.helm=item('armor','helm',q,m,g.id+':h');
 if(gr>=6&&!AUSGU)g.enemyGear.armor.belt=item('armor','belt',q,m,g.id+':b');      // GU4: Schulen ab Ortsgröße G6; arenastufe.js bringt ihn auf die Stufe der Arena
 g.role='Soldat';   // 1.0 kennt nur Soldat, Assassine, Fernkämpfer
 return{id:'f:'+nr,nr:nr|0,name:nm,art:'human',waffe:W[0],staerke:Math.round(s/WERTE.length),herkunft:{art:'stadt',ortId:k|0,name:String(ort||'')},geburtsort:{ortId:k|0,name:String(ort||'')},g:g}}
// ── AP6: Gegner einer Schule auf der Stufe der Arena ──
function ST(){return root.AT3ARENASTUFE||req('./arenastufe.js')}
function stufeLaden(){if(ST()||!SRC)return Promise.resolve(true);return UI.S||(UI.S=new Promise(function(gut){var s=root.document.createElement('script');s.src=SRC.replace('fremdarena-ui.js','arenastufe.js');
 s.onload=function(){gut(true)};s.onerror=function(){UI.S=null;gut(true)};root.document.head.appendChild(s)}))}
// Fremde tragen echte Gürtel: arenastufe.js würfelt die Modelle (NG9) nur, wenn arsenal.js da ist. Im Hauptkern lud das bisher nur angriff.js; ging man gleich in die Arena, trugen dort alle Grundstücke. Fehlt die Datei, bleibt es dabei
function arsenalLaden(){if(!SRC||/[?&]ng5?=0(?![0-9])/.test(root.location&&root.location.search||''))return Promise.resolve(true);
 return new Promise(function(gut){if(root.AT3ARSENAL)return gut();var s=root.document.createElement('script');s.src=SRC.replace('fremdarena-ui.js','arsenal.js');s.onload=s.onerror=function(){gut()};root.document.head.appendChild(s)}).then(function(){return root.AT3ARSENAL?root.AT3ARSENAL.laden():null})}
// Z = Zug mit s, gk, gort, stufe. Der Kämpfer ist derselbe wie in schulen.js (gleiche Rechnung aus Seed, Heimatstadt und Nummer), anwenden setzt Werte und Ausrüstung der Stufe
function ausSchule(Z,nr,ws,her){var K=kaempfer(Z.gk,Z.gort||Z.ort,Z.gr,Z.s*BLOCK+nr,ws),b=her&&her[nr];if(Z.stufe){if(!ST())throw new Error('no levels');K=ST().anwenden(K,Z.stufe)}if(b&&b.geb)K.geburtsort=b.geb;return K}
function klar(s){return String(s||'').replace(/\u0001[^\u0002]*\u0002([^\u0003]*)\u0003/g,'$1')}
// Frage an den Bildkern (weltkarte.js frage „arena“, gerechnet in arenakarte.js); ohne Karte oder nach WARTE_MS null, dann geht es ohne Herkunftszeilen weiter
function kartenFrage(d){var S=root.AT3SPIEL,M=S&&S.karte&&S.karte();if(!M||!M.frage)return Promise.resolve(null);
 return Promise.race([M.frage('arena',d).then(function(a){return a&&a.arena||null},function(){return null}),new Promise(function(gut){setTimeout(function(){gut(null)},WARTE_MS)})])}
// Herkunft der sechs einer Schule: {L: {nr: {z: Satz, geb: Geburtsort}}, bes: Besitzersatz} oder null
function herkunft(k,gk,s,G){return kartenFrage({was:'kader',k:k,hk:gk,s:s,tag:G&&G.heute|0,tot:G&&G.fa&&G.fa.tot||null}).then(function(d){if(!d||!d.L||!d.L.length)return null;var R={L:{},bes:klar(d.L[0].z[1])};
 d.L.forEach(function(m){var g=/\u0001o(\d+)\u0002([^\u0003]*)\u0003/.exec(m.z[0]);R.L[m.nr]={z:klar(m.z[0]),geb:g?{ortId:+g[1],name:g[2]}:null}});return R})}
// Aussehen eines Fremden fest aus seiner Kennung, dieselbe Rechnung wie ensureIdentity in data.js (1.0) mit leerer Herkunft (Test at3-tr2 vergleicht). Ohne das bricht das Kampffenster bis zum ersten Rechenschritt beim Zeichnen des Gegners ab, und seine Kleidfarbe fehlt den ganzen Kampf (Befund aus TR2). Auch arenaturnier-ui.js nimmt es
var HAUT=[['#edc9a4','#b88b69'],['#d9ac82','#9c7353'],['#c19169','#875e43'],['#a97851','#735036'],['#8d5b3f','#593d2e'],['#d3a08a','#a17561']],HAAR=['#201c1b','#443025','#6d4930','#a86e39','#d3b76e','#943f27','#b1a592','#d5d0ba','#2e2a33','#5a3b2b','#c4804a','#8f8a86'];
function aussehen(g){if(g.appearance)return g;var s=2166136261,id=String(g.id),i;for(i=0;i<id.length;i++)s=Math.imul(s^id.charCodeAt(i),16777619);function r(){s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}
 var h=HAUT[Math.floor(r()*HAUT.length)];g.appearance={skin:h[0],shade:h[1],hair:HAAR[Math.floor(r()*HAAR.length)],style:Math.floor(r()*12),beard:Math.floor(r()*8),voice:.82+r()*.4};if(g.tuch)g.appearance.cloth=g.tuch;return g}
function mitAussehen(K){aussehen(K.g);return K}
// D = {zug:{seed,k,ort,gr}, tot:[nr]}; n Gegner (so viele wie eigene)
function gegner(D,n,ws){var Z=D.zug,F=FA();if(!F||!Z)return[];if(Z.s!=null)return(F.gegnerNr(Z.seed>>>0,Z.gk|0,D.tot||[],kl(n|0,1,3))||[]).map(function(nr){return mitAussehen(ausSchule(Z,nr,ws,D.her))});var L=F.gegnerNr(Z.seed>>>0,Z.k|0,D.tot||[],kl(n|0,1,3))||[];
 return L.map(function(nr){return mitAussehen(kaempfer(Z.k,Z.ort,Z.gr,nr,ws))})}
function trupp(kd){if(AZ())return AZ().trupp(kd);return kd.map(function(k){var h=k.her&&k.her.name&&k.her.ortId!=null?k.her:{art:'schule',ortId:0,name:'The Ludus'},b=k.geb&&k.geb.name&&k.geb.ortId!=null?k.geb:{ortId:h.ortId,name:h.name};
 return{id:String(k.g.id),name:k.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:k.g}})}
function teams(D,ws){var B=trupp(D.kader);return{blau:B.map(function(k){return{kaempfer:k,reihe:'front'}}),rot:gegner(D,B.length,ws).map(function(k){return{kaempfer:k,reihe:'front'}})}}
// Ergebnis → Befehl fremdErgebnis: nur eigene Einheiten (Team 0), Kader-Nummern der gestorbenen Stadtgladiatoren
function ergebnisBefehl(D,erg){var E=(erg&&erg.einheiten)||[],F=FA(),mx=(F&&F.MAXT)|0||3;
 return{q:D.zug.q,sieger:erg.sieger==null?-1:kl(erg.sieger|0,-1,2),
  einheiten:E.filter(function(u){return u.team===0}).slice(0,mx).map(function(u){return{key:String(u.key),g:u.g||null,tot:!!u.tot,unten:!!u.unten,leben:+u.leben||0,verletzt:!!u.verletzt,schwer:!!u.schwer,verletzungen:Array.isArray(u.verletzungen)?u.verletzungen:[],ursache:typeof u.ursache==='string'?u.ursache.slice(0,120):'',toeter:String(u.toeter||'').slice(0,80),waffe:KAN().tod(erg,u).waffe,taten:u.taten,kopf:u.kopf?1:0}}),
  wk:{kills:KAN().kills({einheiten:E})},      // WS4
  koepfe:E.filter(function(u){return u.team===1&&u.kopf&&u.g}).map(function(u){return Object.assign({key:String(u.key),g:u.g,ursache:String(u.ursache||'').slice(0,120),verletzungen:u.verletzungen||[],taten:u.taten},KAN().tod(erg,u))}),      // MV13a: geköpfte Gegner mit Aussehen und Daten (koepfe.js)
  gtot:E.filter(function(u){return u.team===1&&u.tot&&/^f:\d+$/.test(String(u.key))}).map(function(u){return +String(u.key).slice(2)})}}
function satz(D,B){var Z=D.zug,n=D.kader.length,p6=Z.s!=null,s=p6?tx(B.sieger===0?(Z.dop?'f6.sieg2':'f6.sieg'):B.sieger===1?'f6.niederlage':'f6.offen',{arena:Z.arena||Z.ort,gold:Z.preis}):tx(B.sieger===0?'fa.sieg':B.sieger===1?'fa.niederlage':'fa.offen',{ort:Z.ort,gold:preis(Z.gr,n)}),nm={};if(Z.hf&&B.sieger<2&&B.sieger>=0)s+=' '+tx(B.sieger===0?'f6.hf.sieg':'f6.hf.niederlage');
 D.kader.forEach(function(k){if(k.g)nm[String(k.g.id)]=k.g.name});var tote=B.einheiten.filter(function(u){return u.tot}).map(function(u){return nm[u.key]||'?'});
 if(tote.length)s+=' '+tx('fa.tote',{namen:tote.join(', ')});if(B.gtot.length)s+=' '+tx('fa.gtot',{n:B.gtot.length});return s}

// KP6 (KAMPFPLATZ_FAHRPLAN.md): welche Arena man im Kampf sieht: Klasse nach Ortsgröße (G4–G7), Stufe, Baustil wie auf der Weltkarte, Kampftag voller. Nur Bild
function HRG(){return root.AT3HAUSREGEL||req('./hausregel.js')}
function regelVon(Z){var H=HRG();return Z&&Z.hr&&H&&H.gueltig(Z.hr)?Z.hr:0}
// P3: gekaufter Gegner (kampfkauf.js): D.zug.kf, gilt nach der Hausregel und nur an Kopien der Gegner
function KFK(){return root.AT3KAMPFKAUF||req('./kampfkauf.js')}
function kaufVon(Z){var K=KFK();return Z&&Z.kf&&Z.s!=null&&!Z.tr&&K&&!K.AUS&&K.ANGEBOTE[Z.kf.a]?Z.kf.a:0}
function gekauft(Z,T){var a=kaufVon(Z);return a?KFK().trupps(T,a):T}
function kaufZeile(t,es){var a=kaufVon(t),x=a&&KFK().text(a);return x?'<b>'+es(KFK().tx('bezahlt',{was:x.name}))+'</b><br><span class="leise">'+es(x.kurz)+(t.kf.f?' '+es(KFK().tx('spiele')):'')+'</span><br>':''}
function mitRegel(o,KA,D,T){var r=regelVon(D.zug),H=HRG(),w;if(!r)return Promise.resolve(T);w=H.tierWunsch(r,D.zug.stufe,D.zug.seed);return(w?KA.erzeuge(w,'',o.V):Promise.resolve(null)).then(function(t){return H.trupps(T,r,D.zug.stufe,t,D.zug.seed)})}
function platzVon(Z,ws,stil){return{klasse:kl((Z.gr|0)-3,1,4),stufe:Z.s==null?0:Z.stufe|0,stil:stil||'stein',spiele:Z.dop?1:0,seed:(ws^Math.imul((Z.k|0)+1,0x9e3779b1))>>>0}}
// VB9: gleich nach dem Kampf sichern. Wer die Seite in den nächsten zehn Sekunden schloss, stand sonst wieder vor demselben Kampf und Sieg oder Toter waren fort. Notausschalter ?vb9=0
function sichern(){if(/[?&]vb9=0(?![0-9])/.test(root.location&&root.location.search||''))return;setTimeout(function(){var S=root.AT3SPIEL,P=S&&S.spielstand&&S.spielstand();if(P&&P.platz)P.speichern()},400)}
function inDerGrube(t){return t.s!=null&&(t.gr|0)===4&&(t.stufe|0)===1&&!(root.location&&/[?&]kp1?=0(?![0-9])/.test(root.location.search||''))}
// 24.12.2026: dieselbe Siegchance wie auf „Kampf wählen“ für den Ansager (kampfquote.js): gleiche Rechnung, gleiche Männer, gleiche Stufe und Hausregel. Fehlt etwas, null (Ansager wie vorher). Notausschalter ?quote=0
function chanceLaden(){if(root.AT3CHANCE||!SRC||/[?&]quote=0(?![0-9])/.test(root.location&&root.location.search||''))return Promise.resolve(true);
 return new Promise(function(gut){var s=root.document.createElement('script');s.src=SRC.replace('fremdarena-ui.js','kampfchance.js');s.onload=s.onerror=function(){gut(true)};root.document.head.appendChild(s)})}
function chanceVon(D,G){var C=root.AT3CHANCE,Z=D.zug,per=G&&G.per||{},c;if(!C||C.AUS||Z.s==null||!Z.stufe||/[?&]quote=0(?![0-9])/.test(root.location&&root.location.search||''))return null;
 c=C.schaetze(D.kader.map(function(k){return{g:k.g,id:k.id!=null?k.id:k.pid,u:(per[k.id!=null?k.id:k.pid]||{}).u}}),Z.stufe,regelVon(Z),kaufVon(Z));return c.unbekannt?{unbekannt:1}:{sieg:c.sieg,wort:c.wort,skulls:c.skulls}}
// ── Kampf eines fälligen Zugs: o = {kern (befehl, glaDaten), anschluss(), json, V, pause, weiter, info(text), sprich(text), ruhm(n), wseed} ──
function kampf(o,q,modus){if(UI.laeuft)return Promise.resolve(null);UI.laeuft=true;var D=null,ws=0,KA=null;
 return laden(o.json).then(stufeLaden).then(modus==='kampf'?chanceLaden:null).then(function(){return Promise.all([o.anschluss(),o.kern.glaDaten({fremd:q})])}).then(function(r){KA=r[0];D=r[1];
  if(!D||!D.zug||!D.kader||!D.kader.length)throw new Error('no data');return Promise.all([D.zug.s==null?null:herkunft(D.zug.k,D.zug.gk,D.zug.s,root.AT3SPIEL&&root.AT3SPIEL.glad),kartenFrage({was:'platz',k:D.zug.k})])}).then(function(x){var H=x[0];D.stil=x[1]&&x[1].stil;if(H)D.her=H.L;ws=o.wseed!=null?o.wseed>>>0:0;return mitRegel(o,KA,D,teams(D,ws))}).then(function(T){T=gekauft(D.zug,T);if(!T.rot.length)throw new Error('nobody');
  var A=KA.auftrag(q,D.zug.seed,T,D.zug.s==null?tx('fa.titel.kampf',{ort:D.zug.ort}):tx('f6.titel.kampf',{schule:D.zug.schule||tx('f6.rot0',{ort:D.zug.ort}),arena:D.zug.arena||D.zug.ort})+(regelVon(D.zug)&&HRG().text(D.zug.hr)?' · '+HRG().text(D.zug.hr).name:''));A.platz=platzVon(D.zug,ws,D.stil);
  if(D.zug.s!=null&&D.zug.schule)A.spec.title=D.zug.schule;      // AP10: 1.0 zeigt spec.title als Namen der Gegner (rote Seite, „… triumphs“), nicht als Überschrift
  // VB9: auch ohne Schule (Stadtgladiatoren) ein Name statt des Titels, und das Kampffenster zeigt das Preisgeld, das es wirklich gibt
  A.rot=D.zug.schule||tx('f6.rot0',{ort:D.zug.ort});A.lohn={kasse:root.AT3SPIEL&&root.AT3SPIEL.gold?root.AT3SPIEL.gold():null,gold:D.zug.s==null?preis(D.zug.gr,D.kader.length):D.zug.preis|0,ruhm:SIEG_RUHM+(D.zug.hf?FA().HF_RUHM|0:0)};
  if(modus==='kampf'){var ch=chanceVon(D,root.AT3SPIEL&&root.AT3SPIEL.glad);if(ch)A.chance=ch}
  return modus==='kampf'?KA.fenster(A,{basis:'',v:o.V,pause:o.pause,weiter:o.weiter}):KA.rechne(A,'',o.V)}).then(function(erg){UI.laeuft=false;
  if(regelVon(D.zug))erg=HRG().zurueck(erg,D.kader,D.zug.hr);var B=ergebnisBefehl(D,erg);UI.fertig[q]=1;o.kern.befehl('fremdErgebnis',B);sichern();if(B.sieger===0&&o.ruhm)o.ruhm(SIEG_RUHM+(D.zug.hf?FA().HF_RUHM|0:0));
  var s=satz(D,B);o.info(s);if(o.sprich)o.sprich(s);return B},
  function(e){UI.laeuft=false;var x=e&&e.message||'';if(x!=='abgebrochen'&&x!=='closed'){if(root.console)console.warn('Away fixture:',e);o.info(tx('fa.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(x):x)}))}return null})}
function frageOffen(){var d=root.document;return !d||!!(d.getElementById('fremdFrage')||d.getElementById('turnierFrage')||d.getElementById('angriffFrage')||d.getElementById('arenaFrage'))}
// AP6: Kampfansage in der Frage bei der Ankunft: beide Seiten mit Herkunft und Besitzer. Steht sofort da, Namen und Geburtsorte kommen nach, sobald die Kerne geantwortet haben
function regelBrett(r){var H=HRG();if(!r||!H||!H.gueltig(r))return'';H.stil();return H.brett(SRC.replace(/[^\/]*$/,''),(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',r)}
function ansageKopf(t,es){return'<b>'+es(tx('f6.frage',{arena:t.arena||t.ort}))+'</b><br>'+(inDerGrube(t)?'<span class="leise">'+es(tx('fa.grube'))+'</span><br>':'')+(t.spaet?'<span class="leise">'+es(tx('f6.spaet'))+'</span><br>':'')+(t.hf?'<span class="leise">'+es(tx('f6.hf.ansage'))+'</span><br>':'')+regelBrett(t.hr)+kaufZeile(t,es)+'<div class="fa-ansage">'+ansageSeiten(t,null,null,es)+'</div><b>'+
 es(tx(t.dop?'f6.dop':'f6.gold',{gold:t.preis}))+'</b><br><span class="leise">'+es(tx('fa.frage.leise',{n:t.ids.length}))+'</span><br>'}
function mannZeile(n,ort,es){return'<li>'+es(tx(ort?'f6.mann':'f6.mann0',{name:n,ort:ort}))+'</li>'}
function ansageSeiten(t,D,R,es){var B=D?trupp(D.kader):[],rot=t.schule?tx('f6.rot',{schule:t.schule,ort:t.gort||t.ort}):tx('f6.rot0',{ort:t.ort});
 return'<p><b>'+es(tx('f6.blau'))+'</b></p><ul>'+B.map(function(k){return mannZeile(k.name,k.geburtsort&&k.geburtsort.name,es)}).join('')+'</ul><p class="leise">'+es(tx('f6.gegen'))+'</p><p><b>'+es(rot)+'</b>'+
  (R&&R.bes||t.bes?'<br><span class="leise">'+es(R&&R.bes||t.bes)+'</span>':'')+'</p><ul>'+(R?R.T:[]).map(function(k){return mannZeile(k.name,k.geburtsort&&k.geburtsort.name,es)}).join('')+'</ul>'}
function ansageFuellen(d,t,G,o){Promise.all([o.kern.glaDaten({fremd:t.q}),herkunft(t.k,t.gk,t.s,G)]).then(function(r){var D=r[0],H=r[1],a=d.querySelector('.fa-ansage');if(!D||!a)return;if(H)D.her=H.L;
 a.innerHTML=ansageSeiten(t,D,{T:gegner(D,D.kader.length,o.wseed>>>0),bes:H&&H.bes},o.esc)}).catch(function(e){if(root.console)console.warn('Away fixture:',e)})}
var STILL_NEIN={};function stillAn(o){var m=o.kern&&o.kern.zustand&&o.kern.zustand.manager;return !!(m&&m.still)&&!/[?&]ma[67]?=0(?![0-9])/.test(root.location&&root.location.search||'')}
// Frage bei der Ankunft; einmal je Zug, solange sie offen ist, steht die Weltuhr
function melden(G,o){if(!an(G))return;var t=null;(G.fa.zug||[]).forEach(function(x){if(x.zu===1&&!t&&!UI.fertig[x.q])t=x});if(!t||UI.laeuft||frageOffen())return;
 // MA7 „Just tell me how it went“ (z.ma.still, Schalter in What's On und auf dem Tageszettel): gewöhnliche Kämpfe ohne Frage im Kampfkern ausrechnen. Turniere kommen hier nie an (zu 3). Geht es schief, kommt für diesen Zug die Frage wie immer
 if(stillAn(o)&&!STILL_NEIN[t.q]){if(!root.document.getElementById('at3Kampffenster'))kampf(o,t.q,'ergebnis').then(function(B){if(!B)STILL_NEIN[t.q]=1});return}
 laden(o.json).then(function(){if(UI.laeuft||frageOffen()||UI.fertig[t.q])return;o.pause();var doc=root.document,d=doc.createElement('div'),es=o.esc;d.id='fremdFrage';d.className='arena-frage';
  if(t.s!=null)stil();d.innerHTML='<div class="arena-frage-box'+(t.s!=null?' fa-park':'')+'">'+(t.s!=null?ansageKopf(t,es):'<b>'+es(tx('fa.frage',{ort:t.ort}))+'</b><br><span class="leise">'+es(tx('fa.frage.leise',{n:t.ids.length}))+'</span><br>')+
   '<button class="knopf" data-wahl="kampf">'+es(tx('fa.ansehen'))+'</button> <button class="knopf" data-wahl="ergebnis">'+es(tx('fa.nurerg'))+'</button></div>';
  doc.body.appendChild(d);if(t.s!=null)ansageFuellen(d,t,G,o);if(o.sprich)o.sprich(t.s!=null?tx('f6.frage',{arena:t.arena||t.ort})+(inDerGrube(t)?' '+tx('fa.grube'):''):tx('fa.frage',{ort:t.ort}));
  [].forEach.call(d.querySelectorAll('[data-wahl]'),function(b){b.onclick=function(){d.remove();o.weiter();kampf(o,t.q,b.dataset.wahl)}})},function(e){if(root.console)console.warn('Away fixture:',e)})}

// ── Stadtansicht: Zeilen im Kopf, Auswahl, Befehl ──
function wann(n){return n<2?tx('f6.wann.'+Math.max(0,n)):tx('f6.wann.n',{n:n})}
function zeilen(G,k){var R=[];if(!an(G)||!UI.T)return R;karteStufen(k);var A=G.fa,r=A.ruf&&A.ruf[k],tick=(G.heute|0)*TAG;
 R.push(r&&(r[0]|0)+(r[1]|0)>0?tx('fa.z.ruf',{s:r[0]|0,n:r[1]|0}):tx('fa.z.ruf0'));
 (A.zug||[]).forEach(function(t){if(t.k!==k)return;R.push(t.zu===0&&t.sp!=null&&t.an<=tick&&t.sp>=(G.heute|0)?tx('f6.z.wartet',{n:t.ids.length,wann:wann(t.sp-(G.heute|0))}):t.zu===0?tx('fa.z.hin',{n:t.ids.length,tage:Math.max(0,Math.ceil((t.an-tick)/TAG))}):t.zu===1?tx('fa.z.da',{n:t.ids.length}):tx('fa.z.heim',{n:t.ids.length}))});
 var l=A.letzt;if(l&&l.k===k&&(l.sieger===0||l.sieger===1))R.push(tx(l.sieger===0?'fa.z.sieg':'fa.z.niederlage'));return R}
// Meldungen des Weltkerns zu fremden Arenen: letzte (fa.meld) und die Liste der Gladiatorenmeldung (m.fa)
function meldungen(G){var A=G&&G.fa,m=A&&A.meld,L=Array.isArray(m)?m.slice():m?[m]:[];((G&&G.meld)||[]).forEach(function(x){if(x&&x.fa&&L.indexOf(x)<0)L.push(x)});return L}
function aufraeumen(G){var jetzt=Date.now(),Z=(G&&G.fa&&G.fa.zug)||[],M=meldungen(G);Object.keys(UI.wartet).forEach(function(q){
 if(jetzt-UI.wartet[q].t>15000||Z.some(function(t){return t.q===q})||M.some(function(m){return m&&m.q===q}))delete UI.wartet[q]})}
// eigene Gladiatoren: frei, verletzt, in der Arena eingeplant, unterwegs (fremde Arena, Angriff, gerade geschickt)
function kader(G){if(!G||!G.per)return[];aufraeumen(G);var T=G.arena&&G.arena.termin,Z=[].concat((G.fa&&G.fa.zug)||[],(G.ang&&G.ang.zug)||[]),W=[],L=[];
 Object.keys(UI.wartet).forEach(function(q){W=W.concat(UI.wartet[q].ids)});
 Object.keys(G.per).map(Number).sort(function(a,b){return a-b}).forEach(function(id){var p=G.per[id],g='';
  if(W.indexOf(id)>=0||Z.some(function(t){return t.ids&&t.ids.indexOf(id)>=0})||p.weg||p.fort)g='fa.g.weg';else if(T&&T.ids&&T.ids.indexOf(id)>=0)g='fa.g.arena';else if(p.ruht)g='fa.g.ruht';else if(p.hilft)g='fa.g.schmied';else if(p.malt)g='fa.g.malt';else if(p.stiehlt)g='fa.g.stiehlt';
  L.push({id:id,name:p.name,grund:g,hp:p.hp==null?100:p.hp|0})});return L}
function befehlFuer(o,ids,seed,q){if(!o.punkt||!ids.length)return null;
 return{q:q,k:o.k|0,ort:String(o.ort||'').slice(0,80),gr:o.gr|0,x:o.punkt[0]|0,y:o.punkt[1]|0,ids:ids.slice(0,3),seed:seed>>>0}}
function wuerfel(){return(Math.random()*4294967296)>>>0}
function glad(o){return typeof o.glad==='function'?o.glad():o.glad}
var STIL=false;
function stil(){if(STIL||!root.document)return;STIL=true;var s=root.document.createElement('style');
 s.textContent='.fa .fa-wahl{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.fa .fa-wahl .knopf{min-width:9em;text-align:left}.fa .fa-wahl .knopf small{display:block}'+
  '.fa-park{max-height:86vh;overflow:auto}.arena-frage-box.fa-park>.knopf[data-wahl]{width:48%;min-width:0;padding-left:4px;padding-right:4px}.fa-park ul{list-style:none;margin:2px 0;padding:0}.fa-park p{margin:4px 0}'+
  '.fa .fa-wen .knopf{flex:1 1 100%}.fa .fa-wahl .knopf.an{background:var(--blut,#6a0c06);color:var(--papier,#e2cc9a)}.fa .fa-wahl .knopf.an small{color:var(--papier,#e2cc9a)}.fa ul{margin:4px 0 4px 18px;padding:0}.fa .fa-knoepfe{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}';
 root.document.head.appendChild(s)}
// Fenster „Away Fixture“ in el. o = {k, ort, gr, punkt [x,y], heim [x,y]|null, glad (Meldung oder Funktion), befehl(w), esc}
function zeigen(el,o){if(!el)return;stil();UI.F={el:el,o:o,sel:[],seed:o.halt&&o.halt.seed!=null?o.halt.seed:wuerfel(),meld:'',K:parkKarte(o.k),i:'',sp:null,her:{},h:'',frag:false,wort:'',fort:null,fehl:''};el.dataset.k=String(o.k);el.hidden=false;
 if(!el._fa){el._fa=1;el.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-fa]');if(!b||!UI.F||UI.F.el!==el)return;klick(b.dataset.fa,b.dataset.v)})}
 malen();if(!vier()&&el.scrollIntoView)try{el.scrollIntoView({block:'nearest'})}catch(x){}}
function zu(el){if(el){el.hidden=true;el.innerHTML=''}if(UI.F&&UI.F.el===el)UI.F=null}
function klick(a,v){var F=UI.F,o=F.o,G=glad(o);if(F.K&&vier()&&klick4(F,G,a,v))return;
 if(a==='zu')return zu(F.el);
 if(a==='g'){F.i=v;F.seed=wuerfel();return malen()}
 if(a==='w'){var id=+v,i=F.sel.indexOf(id);if(i>=0)F.sel.splice(i,1);else if(F.sel.length<maxt(G))F.sel.push(id);return malen()}
 if(a==='los'){if(!F.sel.length||!an(G)||!zahlStimmt(F))return;var q='fa'+Date.now().toString(36)+(UI.n++).toString(36),w=befehlFuer(o,F.sel,F.seed,q);if(!w)return;if(F.K&&!parkBefehl(F,w))return;
  o.befehl(w);UI.wartet[q]={ids:w.ids.slice(),t:Date.now()};UI.letztQ=q;if(F.K&&vier())unterwegs4(F);F.meld=F.K?tx('f6.gesendet',{n:w.ids.length,arena:w.arena}):tx('fa.gesendet',{n:w.ids.length,ort:w.ort});F.sel=[];F.seed=wuerfel();return malen()}}
function meldText(G){var q=UI.letztQ,M=meldungen(G),m=null;if(!q)return '';M.forEach(function(x){if(x&&x.q===q)m=x});if(!m)return '';
 if(m.ok)return tx('fa.m.ok');var s=tx('fa.m.'+m.grund);return s==='fa.m.'+m.grund?tx('fa.m.nein'):s}
function vorschau(o,G,n){if(!n)return[];var tot=(G.fa.tot&&G.fa.tot[o.k])||[];return gegner({zug:{seed:UI.F?UI.F.seed:0,k:o.k,ort:o.ort,gr:o.gr},tot:tot},n,G.wseed>>>0)}
// ── AP6: Fenster „Choose Opponent“ für einen Arena-Park. K = Daten der offenen Arenakarte (Name, Stufe, Schulen, Lage), sp = nächste erreichbare Spiele ──
function AK(){return AP6?root.AT3ARENAKARTE||null:null}
function parkKarte(k){var A=AK(),K=A&&A._ui&&A._ui.karte;return K&&K.k===k&&K.schulen&&K.schulen.length?K:null}
function goldJe(K){return K.stufe&&ST()?ST().preis(K.stufe,1):K.gold}
function reiseTage(F){var K=F.K,h=heimPunkt();return K.tage!=null?K.tage:AZ()&&h&&K.punkt?AZ().reise([h.x,h.y],K.punkt).ticks/TAG:1}
function heimPunkt(){var A=AK(),o=A&&A._ui&&A._ui.o;return o&&o.heim?o.heim():null}
// Nächste Spiele, die sicher zu schaffen sind (0,1 Tage Luft für Rundung und letzte Meile): eine Frage je Spieltag, die Antwort zeichnet neu
// (mit der Weltuhr genau, ohne sie vorsichtig der nächste volle Tag)
function spieleHolen(F,G){var heute=G.heute|0,tk=root.AT3SPIEL&&root.AT3SPIEL.tick,ab=Math.max(heute,typeof tk==='number'?Math.floor(tk/TAG+reiseTage(F)+.1):heute+Math.ceil(reiseTage(F)+.1));if(F.sp&&F.sp.heute===heute&&F.sp.ab===ab)return;var h=heimPunkt()||{x:0,y:0},alt=F.sp;F.sp={heute:heute,ab:ab,laedt:true,tag:alt?alt.tag:-1,gaeste:alt?alt.gaeste:[]};
 kartenFrage({was:'karte',k:F.K.k,x:h.x,y:h.y,tag:ab,tot:G.fa.tot||null}).then(function(d){if(UI.F!==F||F.sp.heute!==heute||F.sp.ab!==ab)return;F.sp={heute:heute,ab:ab,tag:d&&d.spiele&&d.spiele.in>=0?ab+d.spiele.in:-1,gaeste:d&&d.spiele?d.spiele.gaeste:[]};malen()})}
// Auswahl: {i, s, gk, ort, name, sp (Spieltag oder null), klein (Zeile darunter)}
function optionen(F){var K=F.K,L=[],P=F.sp,H=UI.hf;if(H&&H.k===K.k)L.push({i:'hf',hf:H.id,n:H.n,s:H.s,gk:H.gk,ort:H.ort,name:H.name,sp:null,klein:tx('f6.hf.klein',{n:H.n})});K.schulen.forEach(function(s){L.push({i:'h'+s.s,s:s.s,gk:K.k,ort:K.ort,name:s.name,sp:null,klein:tx(s.daheim===false?'f6.tour':'f6.immer')})});
 if(P&&P.tag>=0){var w=wann(P.tag-P.heute),h=K.schulen[0];P.gaeste.forEach(function(s){L.push({i:'g'+s.k+'.'+s.s,s:s.s,gk:s.k,ort:s.ort,name:s.name,sp:P.tag,klein:tx('f6.gast',{ort:s.ort,wann:w})})});
  L.push({i:'s0',s:h.s,gk:K.k,ort:K.ort,name:h.name,sp:P.tag,klein:tx('f6.spiele',{wann:w})})}return L}
function mal(w){return(w.hf?FA().HF_FAKTOR||1:1)*(w.sp!=null?2:1)}      // AP12
function zahlStimmt(F){var w=F.K?wahl(F):null;return !w||!w.hf||F.sel.length===w.n}
function fordern(h){var a=JSON.stringify(UI.hf||null),b=JSON.stringify(h||null);UI.hf=h||null;if(a!==b)neu()}
function wahl(F){var L=optionen(F);for(var i=0;i<L.length;i++)if(L[i].i===F.i)return L[i];F.i=L[0].i;return L[0]}
function herHolen(F,G,w){var q=w.gk+'.'+w.s;if(F.her[q]!==undefined)return F.her[q];F.her[q]=null;herkunft(F.K.k,w.gk,w.s,G).then(function(H){F.her[q]=H;if(H&&UI.F===F)malen()});return null}
function parkBefehl(F,b){var K=F.K,w=wahl(F),H=F.her[w.gk+'.'+w.s],l=K.lage;b.gr=K.gr;b.s=w.s;b.gk=w.gk;b.stufe=K.stufe|0;if(w.hf)b.hf=w.hf;if(K.regel)b.hr=K.regel;if(w.sp!=null)b.spieltag=w.sp;if(l)b.tor=[(((l.x+(l.w>>1))%WX)+WX)%WX,l.y+l.h];
 b.arena=String(K.name).slice(0,120);b.schule=String(w.name).slice(0,120);b.gort=String(w.ort).slice(0,120);b.bes=String(H&&H.bes||'').slice(0,120);b.hn=String(K.schulen[0].name).slice(0,120);return b}
function malenPark(F,G){if(vier())return malenPark4(F,G);var o=F.o,e=o.esc,K=F.K,A=AK(),h='';spieleHolen(F,G);var w=wahl(F),L=kader(G),Z=G.fa.zug||[],voll=Z.length>=maxz(G),r=G.fa.rs&&G.fa.rs[w.gk+'.'+w.s],t=reiseTage(F);
 F.sel=F.sel.filter(function(id){return L.some(function(k){return k.id===id&&!k.grund})});var n=F.sel.length,H=herHolen(F,G,w);
 h+='<h3>'+e(tx('f6.titel'))+'</h3>'+(K.stufe?'<p><b>'+e(tx(A?'f6.stufe':'f6.stufe0',{n:K.stufe,name:A?A.tx('as.name.'+K.stufe):''}))+'</b></p>':'')+'<p>'+e(tx('f6.wen'))+'</p><div class="fa-wahl fa-wen">';
 optionen(F).forEach(function(x){var s=x.i===w.i;h+='<button type="button" class="knopf klein'+(s?' an':'')+'" data-fa="g" data-v="'+e(x.i)+'" aria-pressed="'+s+'">'+e(x.name)+'<small>'+e(x.klein)+'</small></button>'});h+='</div>';
 if(F.sp.tag<0)h+='<p class="leise">'+e(tx(F.sp.laedt?'f6.sucht':'f6.keine'))+'</p>';
 h+='<p>'+e(r&&r[0]+r[1]>0?tx('f6.ruf',{s:r[0],n:r[1]}):tx('f6.ruf0'))+'</p>'+(H?'<p class="leise">'+e(H.bes)+'</p>':'');
 var tg=Math.max(.1,Math.round(t*10)/10);h+='<p class="leise">'+e(tg===1?tx('f6.reise1'):tx('f6.reise',{tage:tg}))+(w.sp!=null&&w.gk!==K.k?' '+e(tx('f6.warten')):'')+'</p>';
 if(!L.length)h+='<p>'+e(tx('fa.keiner'))+'</p>';
 else{h+='<p>'+e(tx('f6.wahl',{n:maxt(G)}))+'</p><div class="fa-wahl">';L.forEach(function(k){var s=F.sel.indexOf(k.id)>=0;
   h+='<button type="button" class="knopf klein'+(s?' an':'')+'" data-fa="w" data-v="'+k.id+'" aria-pressed="'+s+'"'+(k.grund?' disabled':'')+'>'+e(k.name||'?')+'<small>'+e(k.grund?tx(k.grund):tx('fa.g.frei',{hp:k.hp}))+'</small></button>'});h+='</div>'}
 if(!n)h+='<p class="leise">'+e(tx('f6.gegner0'))+'</p>';
 else{var tot=FA().totVon((G.fa.tot||{})[w.gk],w.s);h+='<p>'+e(tx('f6.gegner'))+'</p><ul>';
  gegner({zug:{seed:F.seed,k:K.k,ort:K.ort,gr:K.gr,s:w.s,gk:w.gk,gort:w.ort,stufe:K.stufe|0},tot:tot},n,G.wseed>>>0).forEach(function(x){var b=H&&H.L[x.nr%BLOCK];h+='<li><b>'+e(x.name)+'</b>'+(b?'<br><span class="leise">'+e(b.z)+'</span>':'')+'</li>'});
  h+='</ul><p><b>'+e(tx(w.sp!=null?'f6.preis2':'f6.preis',{n:n,gold:goldJe(K)*n*mal(w)}))+'</b>'+(w.sp==null?' <span class="leise">'+e(tx('f6.glueck'))+'</span>':'')+'</p>'}
 if(voll)h+='<p class="leise">'+e(tx('fa.voll'))+'</p>';var m=meldText(G)||F.meld;if(m)h+='<p class="leise" id="faMeld">'+e(m)+'</p>';
 h+='<div class="fa-knoepfe"><button type="button" class="knopf" data-fa="los"'+(n&&!voll&&o.punkt&&zahlStimmt(F)?'':' disabled')+'>'+e(zahlStimmt(F)?tx('fa.los'):tx('f6.hf.zahl',{n:w.n}))+'</button> <button type="button" class="knopf klein" data-fa="zu">'+e(tx('fa.zu'))+'</button></div>';
 if(F.h!==h){F.h=h;F.el.innerHTML=h}}
// ── AW4: dasselbe Fenster als Bilder ──
function vier(){var A=AK();return A&&A.vier&&A.vier.an?A.vier:null}
function sage4(F,k){F.wort=vier().kw(k);clearTimeout(F.uhr);F.uhr=setTimeout(function(){if(UI.F===F){F.wort='';malen()}},1800);malen()}
// Antippen, das hier anders ist als im alten Fenster (true = erledigt). Losschicken: erst hier fragen, dann der gewohnte Weg
function klick4(F,G,a,v){var V=vier(),c,i,m;if(a==='g'){F.i=v;if(F.o.halt)F.o.halt.i=v;F.frag=false;malen();return true}
 if(a==='w'){m=V.leute().filter(function(x){return x.id===+v})[0];i=F.sel.indexOf(+v);if(!m||m.grund||!m.g)return true;F.wort='';if(i>=0){if(F.sel.length<2)sage4(F,'einer');else{F.sel.splice(i,1);F.frag=false;malen()}}else if(F.sel.length>=maxt(G))sage4(F,'drei');else{F.sel.push(m.id);F.frag=false;malen()}return true}
 if(a==='los'){if(!F.sel.length||!zahlStimmt(F)||(G.fa.zug||[]).length>=maxz(G)||Date.now()<(F.sperre||0))return true;c=V.chance(F.K.stufe,F.K.regel);if(c&&!c.unbekannt&&c.skulls===5&&!F.frag){F.frag=true;F.sperre=Date.now()+300;malen();return true}}
 return false}
function unterwegs4(F){var V=vier(),M=V.gewaehlt(),w=wahl(F),KW=root.AT3KAMPFWAHL,c=V.chance(F.K.stufe,F.K.regel)||{},t=KW.tageHeim(F.K.tage,w.sp!=null?w.sp-F.sp.ab:0);F.frag=false;F.fehl='';
 F.fort={wer:M.length>1?V.kw('weg.n',{n:M.length}):V.kw('weg.1',{name:V.kurz(M[0].name)}),heim:V.kw(t<2?'heim.1':'heim.n',{n:t})+' '+V.kw(c.unbekannt?'heim.fremd':c.skulls<3?'heim.gut':c.skulls<4?'heim.halb':'heim.schlecht')}}
function figur(s,stufe,nr,ws){var k=ausSchule({s:s.s,gk:s.k,gort:s.ort,gr:5,stufe:stufe|0},nr,ws);return{key:'f'+s.k+'.'+k.nr,g:k.g,name:k.name}}
function malenPark4(F,G){var V=vier(),e=F.o.esc,K=F.K,L=V.leute(),el=F.el,h='',m=null,w,n,roll,alt,T=F.o.halt||{};spieleHolen(F,G);if(T.i&&!F.sp.laedt)F.i=T.i;T.seed=F.seed;w=wahl(F);
 if(F.fort)meldungen(G).forEach(function(x){if(x&&x.q===UI.letztQ&&!x.ok)m=x});if(m){F.fort=null;F.fehl=meldText(G);delete UI.wartet[UI.letztQ]}
 if(!F.fort)F.sel=V.waehle(F.sel.length?F.sel:V.gewaehlt().map(function(x){return x.id})).slice();
 if(!F.fort&&w.hf&&F.vor!==w.hf&&L.length){F.vor=w.hf;L.forEach(function(x){if(!x.grund&&x.g&&F.sel.length<w.n&&F.sel.indexOf(x.id)<0)F.sel.push(x.id)});F.sel=V.waehle(F.sel.slice(0,w.n)).slice()}      // AP12: gleich so viele, wie gefordert sind
 n=Math.max(1,F.sel.length);
 // dieselben Männer wie gegner(), jeder nur einmal gerechnet; z = nur die ersten z
 function gegen(x,z){var B=F.fig||(F.fig={});return(FA().gegnerNr(F.seed>>>0,x.gk|0,FA().totVon((G.fa.tot||{})[x.gk],x.s)||[],n)||[]).slice(0,z||3).map(function(nr){var q=x.gk+'.'+x.s+'.'+nr;return B[q]||(B[q]=figur({s:x.s,k:x.gk,ort:x.ort},K.stufe,nr,G.wseed>>>0))})}
 herHolen(F,G,w);
 if(F.fort)h='<div class="fa-fort" id="faMeld"><p>'+e(F.fort.wer)+'</p><p>'+e(F.fort.heim)+'</p></div><button type="button" class="fa-haupt lang" data-ak="ludus">'+e(V.kw('ludus'))+'</button>';
 else{V.duell(gegen(w),goldJe(K)*n*mal(w),K.stufe,F.wort,K.regel);
  h='<div class="fa-leute">';L.forEach(function(x){var s=F.sel.indexOf(x.id)>=0;h+='<button type="button" data-fa="w" data-v="'+x.id+'" aria-pressed="'+s+'"'+(x.grund||!x.g?' aria-disabled="true"':'')+' aria-label="'+e(x.name+(x.grund?', '+V.kw(x.grund):''))+'">'+V.gesicht(x.key,x.g,x.name)+'<span>'+e(x.grund?V.kw(x.grund):V.kurz(x.name))+'</span></button>'});h+='</div><div class="fa-schulen" role="group" aria-label="'+e(V.kw('schulen'))+'">';
  optionen(F).forEach(function(x){var f=gegen(x,1)[0]||{key:'leer'};h+='<div class="fa-schule"><button type="button" data-fa="g" data-v="'+e(x.i)+'" aria-pressed="'+(x.i===w.i)+'">'+V.gesicht(f.key,f.g,f.name)+'<span><b>'+e(x.name)+'</b><small>'+e((x.gk===K.k?'':x.ort+' · ')+(x.hf?x.klein:x.sp==null?tx('f6.immer'):tx('f6.kurz',{wann:wann(x.sp-F.sp.heute)})))+'</small></span>'+V.goldHtml(goldJe(K)*n*mal(x))+'</button>'+
   '<button type="button" class="fa-kader" data-ak="ziel" data-v="s'+x.gk+'.'+x.s+'" aria-label="'+e(tx('f6.kader.lang',{schule:x.name}))+'">'+e(tx('f6.kader'))+'</button></div>'});h+='</div>';
  if(F.fehl)h+='<p class="fa-fehl" id="faMeld">'+e(F.fehl)+'</p>';var Z=(G.fa.zug||[]).length,voll=Z>=maxz(G),da=V.gewaehlt(),falsch=!!da.length&&!zahlStimmt(F),
   s=voll?V.kw('voll'):!da.length?V.kw('keiner'):falsch?tx('f6.hf.zahl',{n:w.n}):F.frag?V.kw('sicher'):da.length>1?V.kw('los.n',{n:da.length}):V.kw('los.1',{name:V.kurz(da[0].name).toUpperCase()}),k=voll?V.kw('voll.satz',{n:Z}):!da.length?V.kw(L.length?'keiner.satz':'leer.satz'):falsch?tx('f6.hf.satz',{n:w.n}):F.frag?V.kw(da.length>1?'sicher.n':'sicher.1'):'';
  h+='<button type="button" class="fa-haupt'+(F.frag?' frag':'')+(s.length>14?' lang':'')+'" data-fa="los"'+(voll||!da.length||falsch?' aria-disabled="true"':'')+'>'+e(s)+(k?'<small>'+e(k)+'</small>':'')+'</button>'}
 if(F.h!==h){alt=el.querySelector('.fa-leute');roll=alt?alt.scrollLeft:0;F.h=h;el.innerHTML=h;alt=el.querySelector('.fa-leute');if(alt)alt.scrollLeft=roll}V.bilder()}
// Die offene Arenakarte auf Stufenregeln stellen: Knopf auch für kleine Arenen, Preisgeld der Stufe, veraltete Hinweise weg. arenakarte.js ruft zeilen() nach jedem Zeichnen der Karte
function karteStufen(k){var K=parkKarte(k),A=AK(),I=root.document&&root.document.getElementById('akInhalt');if(!K||!I||A.STUFENKAMPF||!K.stufe||!ST())return;
 var g=I.querySelector('#akGrund'),b=I.querySelector('[data-ak="wahl"]'),weg=[A.tx('ak.saison'),A.tx('ak.spiele.zusehen')],alt=A.tx('ak.gold',{gold:K.gold});
 if(g&&b&&g.textContent===A.tx('ak.zuklein')){b.disabled=false;g.remove()}
 [].forEach.call(I.querySelectorAll('p'),function(p){if(weg.indexOf(p.textContent)>=0)p.remove();else if(p.textContent===alt)p.textContent=A.tx('ak.gold',{gold:goldJe(K)})})}
function malen(){var F=UI.F;if(!F)return;var o=F.o,G=glad(o),e=o.esc,el=F.el,h='';if(!an(G)){zu(el);return}if(F.K)return malenPark(F,G);
 var gr=kl(o.gr|0,5,7),r=G.fa.ruf&&G.fa.ruf[o.k],K=kader(G),Z=G.fa.zug||[],voll=Z.length>=maxz(G);
 F.sel=F.sel.filter(function(id){return K.some(function(k){return k.id===id&&!k.grund})});
 h+='<h3>'+e(tx('fa.titel'))+'</h3><p><b>'+e(tx('fa.ort',{ort:o.ort,gr:tx('fa.gr.'+gr)}))+'</b></p><p class="leise">'+e(tx('fa.witz'))+'</p>';
 h+='<p>'+e(r&&(r[0]|0)+(r[1]|0)>0?tx('fa.ruf',{s:r[0]|0,n:r[1]|0}):tx('fa.ruf0'))+'</p>';
 var tage=AZ()&&o.heim&&o.punkt?AZ().reise(o.heim,o.punkt).tage:0;h+='<p class="leise">'+e(tage?tx('fa.reise',{tage:tage}):tx('fa.reise0'))+'</p>';
 h+='<p class="leise">'+e(tx('fa.preise',{a:preis(gr,1),b:preis(gr,2),c:preis(gr,3)}))+'</p>';
 if(!K.length)h+='<p>'+e(tx('fa.keiner'))+'</p>';
 else{h+='<p>'+e(tx('fa.wahl',{n:maxt(G)}))+'</p><div class="fa-wahl">';K.forEach(function(k){var s=F.sel.indexOf(k.id)>=0;
   h+='<button type="button" class="knopf klein'+(s?' an':'')+'" data-fa="w" data-v="'+k.id+'" aria-pressed="'+(s?'true':'false')+'"'+(k.grund?' disabled':'')+'>'+e(k.name||'?')+'<small>'+e(k.grund?tx(k.grund):tx('fa.g.frei',{hp:k.hp}))+'</small></button>'});h+='</div>'}
 var n=F.sel.length,V=vorschau(o,G,n);
 if(!n)h+='<p class="leise">'+e(tx('fa.gegner0'))+'</p>';
 else{h+='<p>'+e(tx('fa.gegner'))+'</p><ul>';V.forEach(function(x){h+='<li>'+e(tx('fa.gegner.zeile',{name:x.name,w:x.staerke,st:tx('fa.st.'+(x.staerke<45?0:x.staerke<55?1:2))}))+'</li>'});h+='</ul><p><b>'+e(tx('fa.preis',{n:n,gold:preis(gr,n)}))+'</b></p>'}
 if(voll)h+='<p class="leise">'+e(tx('fa.voll'))+'</p>';
 var m=meldText(G)||F.meld;if(m)h+='<p class="leise" id="faMeld">'+e(m)+'</p>';
 h+='<div class="fa-knoepfe"><button type="button" class="knopf" data-fa="los"'+(n&&!voll&&o.punkt?'':' disabled')+'>'+e(tx('fa.los'))+'</button> <button type="button" class="knopf klein" data-fa="zu">'+e(tx('fa.zu'))+'</button></div>';
 el.innerHTML=h}
// neue Gladiatorenmeldung: offenes Fenster nachziehen (nur wenn es offen ist)
function neu(){if(UI.F&&UI.F.el&&!UI.F.el.hidden)malen()}

var FU={AUS:AUS,SIEG_RUHM:SIEG_RUHM,WERTE:WERTE,WAFFEN:WAFFEN,an:an,istArena:istArena,hatArena:hatArena,preis:preis,kaempfer:kaempfer,aussehen:aussehen,gegner:gegner,trupp:trupp,teams:teams,ergebnisBefehl:ergebnisBefehl,satz:satz,
 kampf:kampf,platzVon:platzVon,inDerGrube:inDerGrube,melden:melden,zeilen:zeilen,kader:kader,befehlFuer:befehlFuer,zeigen:zeigen,zu:zu,neu:neu,fordern:fordern,herkunft:herkunft,karteStufen:karteStufen,figur:figur,NEU:NEU,AP6:AP6,laden:laden,tx:tx,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=FU;else root.AT3FREMDARENAUI=FU;
})(typeof self!=='undefined'?self:this);
