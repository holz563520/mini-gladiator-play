// WAS DIE DATEI TUT: Handlung „Angreifen“ von „Deal with it“ (AT3 Schritt N10b1, Neuausrichtung 9). Eigene Datei, meldet sich beim Handlungskern an (AT3HANDLUNG.erweitere, wie N10c).
// Plan: Trupp eigener Gladiatoren, Reisezeit vom Heimatort zum Ziel (Weg in Tagen), Preis (Grundbetrag, je Kämpfer, je Kämpfer und Reisetag), Gegner aus dem Profil
// (die Zielperson, Mitglieder einer Gruppe, Leibwache für hohe Stände, Wachen einer Karawane oder eines Außenpostens). Jeder Gegner wird eine echte 1.0-Gladiatorfigur
// (stadtfigur.js gladiator) mit Werten und Ausrüstung aus Stand, Zweig, Alter und Muskeln (Vorschläge, Regel 11) und kommt aus dem Zielort (Herkunft ist Pflicht).
// Kampf: kampfTeams baut die zwei Teams für kampfanschluss.js KA.auftrag; gerechnet wird im Kampfkern (G9, unverändert). Folgen aus dem fertigen Ergebnis:
// Tote (mit Nachfolger über den Handlungskern und nachfolge.js), Verletzte verlieren Ruf, Angegriffene halten weniger vom Ludus, besiegte Ziele verlieren Ruf,
// der Ort ist eine Weile verstimmt. Spielerschutz (E15): nie gegen eigene Personen oder Spielerbesitz, keine Feindschaft gegen den Spieler, niemand schlägt zurück.
// Eigene Gladiatoren tragen ihr Risiko wie in der Arena: ihre Daten schreibt KA.zurueckschreiben genau einmal zurück, nicht diese Datei.
// WS8: Manche Außenposten und Karawanen führt ein Berüchtigter aus 1.0 (beruechtigte.js): beim Vorschlag als obj.boss ans Ziel gehängt, angekündigt, im Kampf vorn dabei. Notausschalter ?ws8=0.
// NG5: Gegner tragen Arsenal-Modelle (arsenal.js wuerfle, je Stück und Träger fest): nur das Feld modell, also nur das Bild. Die Werte bleiben die der bisherigen Waffe, der Kampf geht gleich aus;
// erst als Beute bekommt das Stück seine Werte (beute.js, dort derselbe Wurf). Die eigene Waffe eines Berüchtigten nie. Gürtel nur als Zwischenstufe (GU9, ?gu9=0). Notausschalter ?ng5=0, ?ng=0.
// Bessere Wachen (Rückmeldung zu NG9, ARSENAL_FAHRPLAN.md): Wachen an Betrieben und Karawanen tragen alle Nahkampfwaffen (ausruestung.wacheBunt), Güte je nach Bewachung (betriebe.js, Feld guete am Ziel). Wer eine Truhe hütet,
// bringt Mindestzahl und Güte seiner Wachen selbst mit (beruechtigte.json, boss.T.wachen und wguete); alte Abzüge ohne diese Felder kämpfen wie angekündigt. Leibwachen in der Stadt bleiben wie bisher. Notausschalter ?wachen=0.
// Kerne: reine Rechnung ohne Bildschirm und ohne Zufall (gleiche Daten = gleiche Gegner); Kosten je Ziel und seinen Gegnern (höchstens gegnerMax), nie je Weltgröße.
// Jetzt im Master-Editor (Menü „Deal with it“, echter Kampf im Kampfkern) und in Tests; im Spiel mit N10b2 (Reise und Kampf im Weltkern). Notausschalter ?n10b=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n10b=0/.test(root.location.search||''));
var AUSGU=!!(root.location&&/[?&]gu=0(?![0-9])/.test(root.location.search||''));      // GU4: keine neuen Gürtel
var AUS5=!!(root.location&&/[?&]ng5?=0(?![0-9])/.test(root.location.search||''));      // NG5: keine neuen Arsenal-Stücke
var AUSW=!!(root.location&&/[?&]wachen=0(?![0-9])/.test(root.location.search||''));      // Bessere Wachen
function SF(){return root.AT3STADTFIGUR||(typeof module!=='undefined'&&module.exports?require('./stadtfigur.js'):null)}
function BR(){return root.AT3BERUECHTIGT||(typeof module!=='undefined'&&module.exports?require('./beruechtigte.js'):null)}      // WS8
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function lebt(p,tag){return !!p&&!(p.tot>0&&p.tot<=tag)}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return h>>>0}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function A(H){return H.angreifen||{}}
var HDR=null;function HDK(){return HDR||root.AT3HANDLUNG}
var WERTE=['strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will','aggression','tactics','teamwork','experience','morale'];

// ---------- Profil: Stand und Zweig (Stadtleute haben beides; Prüfwelt-Personen bekommen es aus Vermögen und Ämtern)
function standVon(W,p){if(p.stand>0)return kl(p.stand|0,1,6);var v=p.vermoegen|0;return v<100?2:v<600?3:v<1500?4:5}
function zweigVon(W,p){if(p.wache)return 'wache';if(p.zweig)return String(p.zweig).split('/')[0];
 return liste(W.aemter).some(function(a){return a.inhaber===p.id&&/truppen|militaer|military/i.test(a.kette||'')})?'military':''}

// ---------- Gegner als 1.0-Gladiator. p: Person, ort: {id, name}. Ergebnis: Kämpfer für KA.auftrag
function item(kind,def,q,mat,id){var o={id:id,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}};if(kind==='armor')o.material=mat||'leather';return o}
function ARS(){if(!root.AT3ARSENAL&&typeof module!=='undefined'&&module.exports)return require('./arsenal.js');if(!root.AT3ARSENAL&&typeof root.importScripts==='function'){try{root.importScripts('arsenal.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ARSENAL||null}      // NG5
function modelle(k){var A=AUS5?null:ARS(),g=k&&k.g,e=g&&g.enemyGear;if(!A||!e)return k;[e.weapon,e.secondary,e.shield].concat(Object.keys(e.armor||{}).map(function(n){return e.armor[n]})).forEach(function(i){if(!i||i.modell||i.rolls||i.src==='boss')return;
 var nr=A.wuerfle({id:i.id+'|'+g.name,kind:i.kind,def:i.def,q:i.q,material:i.material},0,'gegner');if(nr)i.modell=nr});return k}
function kaempfer(H,W,p,ort){return modelle(roh(H,W,p,ort))}
function roh(H,W,p,ort){if(p.boss){if(!BR())throw new Error('beruechtigte.js');return BR().kaempfer(p.boss,p,ort,SF())}      // WS8: lieber die Meldung „could not be fought“ als ein Kampf ohne den Angekündigten
 var C=A(H),Wt=C.werte||{},st=standVon(W,p),zw=zweigVon(W,p),h=hash(p.id),f=SF();
 var shim={k:p.k!=null?p.k|0:hash(ort.id)%100000,nr:p.nr!=null?p.nr|0:h%1000000,alter:p.alter|0||30,stand:st,kultur:p.kultur|0||1,vor:p.vor|0,fam:p.fam|0,zug:p.zug|0,laster:p.laster|0};
 var g=f.gladiator(shim,p.name||'');
 var a=shim.alter,b=(Wt.grund|0)+((Wt.zweig||{})[zw]|0)+(zw==='wache'?Wt.wache|0:0)+(a<18?Wt.jung|0:0)-Math.min(Wt.altMax|0,Math.max(0,a-(Wt.altAb|0||200))*(Wt.altJe|0))+Math.round((g.muscle-40)*(Wt.muskel|0)/100);
 WERTE.forEach(function(k,i){g.stats[k]=kl(b+(mix(h^(i+1)*0x9e37)%(2*(Wt.streu|0)+1))-(Wt.streu|0),5,95)});
 var R=(C.ausruestung||{}),L=p.bunt&&liste(R.wacheBunt).length?R.wacheBunt:liste(R[zw]).length?R[zw]:liste(R.zivil),w=L.length?L[mix(h^0x51)%L.length]:['',''],q=p.guete!=null?kl(p.guete|0,0,6):kl(st-2+(zw==='military'||zw==='wache'?1:0),0,6),
  ru=(C.ruestung||{})[zw];
 g.enemyGear={weapon:w[0]?item('weapon',w[0],q,'',g.id+':w'):null,secondary:null,shield:w[1]?item('shield',w[1],q,'',g.id+':s'):null,armor:{}};
 if(ru)g.enemyGear.armor.chestplate=item('armor','chestplate',q,ru,g.id+':a');
 if(ru&&!AUSGU&&(zw==='military'||zw==='wache'))g.enemyGear.armor.belt=item('armor','belt',q,ru,g.id+':b');      // GU4: Soldaten und Wachen immer, im Stoff ihrer Rüstung
 g.role='Soldat';
 return{id:'r:'+p.id,name:p.name||'',art:'human',person:p.wache?'':p.id,wache:!!p.wache,stand:st,zweig:zw,waffe:w[0]||'',
  herkunft:{art:'stadt',ortId:ort.id,name:ort.name},geburtsort:{ortId:ort.id,name:ort.name},g:g}}

// ---------- Gegnerliste je Ziel (Spieler und eigene Personen nie)
// G (nur Betriebe und Karawanen): Güten, aus denen jede Wache fest eine bekommt, dazu alle Nahkampfwaffen
function wachen(H,W,l,n,G){var C=A(H).leibwache||{},L=[];for(var i=1;i<=n;i++){var p={id:(l?l.id:'x')+':w'+i,name:(A(H).wacheName||'Hired Guard')+' '+i,alter:C.alter|0||30,stand:C.stand|0||2,wache:true,nr:(hash((l?l.id:'x')+i)%1000000)};if(G){p.bunt=1;p.guete=G[mix(hash(p.id+':bw'))%G.length]}L.push(p)}return L}
// WS8: Anführer ans Ziel hängen. Nur vor dem Aufbruch (nie aus einem fertigen Kampf); danach gilt, was im Abzug steht, alte Abzüge ohne Feld haben keinen. Ohne Beute auch kein Anführer.
function chef(W,r){var B=BR(),o=r.obj,L=root.AT3BEUTE;if(!B||!o||o.boss!==undefined||(r.art!=='aussenposten'&&r.art!=='karawane')||(L&&L.AUS))return;var b=B.fuer(W.seed,r.art,r.id,B.gefallene());if(b)o.boss=b}
function ruesten(r){var o=r.obj;if(!AUSW&&o&&!o.guete&&(r.art==='aussenposten'||r.art==='karawane'))o.guete=[1]}      // vor dem Aufbruch wie chef; Karawanen kennen keine Stufen, darum Güte 1
function gegner(H,W,r){var C=A(H),tag=W.tag|0,max=C.gegnerMax|0||6,L=[],LW=C.leibwache||{};
 if(r.art==='person'||r.art==='gruppe'){var M=r.art==='person'?[r.obj]:r.mitglieder;M.forEach(function(p){if(p&&lebt(p,tag)&&!p.spieler)L.push(p)});
  var l=r.leiter;if(l&&lebt(l,tag)&&standVon(W,l)>=(LW.abStand|0||9))L=L.concat(wachen(H,W,l,LW.n|0))}
 else if(r.obj){L=L.concat(liste(r.obj.leute).map(function(id){return ids(W.personen)[id]}).filter(function(p){return p&&lebt(p,tag)&&!p.spieler}));
  var T=r.obj.boss&&r.obj.boss.T||{},mind=T.wachen|0,nW=Math.max(mind,r.obj.wachen|0);if(mind){max=Math.max(max,10);L=L.slice(0,max-1-nW)}      // Truhe: nie mit weniger Wachen, als sein Rang verlangt; bei vollem Trupp bleiben Arbeiter daheim
  L=L.concat(wachen(H,W,{id:r.obj.id},nW,mind?T.wguete:r.obj.guete));if(r.obj.boss)L.unshift({id:r.obj.id+':boss',name:r.obj.boss.name,wache:true,boss:r.obj.boss})}      // WS8: vorn, bei vollem Trupp bleibt eine Wache daheim
 return L.slice(0,max)}
function ortVon(W,r){var o=ids(W.orte)[r.ort]||(r.obj&&r.obj.ort&&ids(W.orte)[r.obj.ort]);return o?{id:o.id,name:o.name,x:o.x,y:o.y}:{id:r.ort||r.id||'?',name:r.name||'?'}}
// Reise in Tagen: gerade Entfernung Heim → Ziel durch das Tempo (Felder je Tag), mindestens 1; ohne Lage der Standardwert
function reise(H,W,r){if(W.reiseTage>0)return W.reiseTage|0;   // N10b2: im Spiel echte Reisetage aus angriffzug.js (Park → Ort)
 var C=A(H),o=ortVon(W,r),h=(W.spieler||{}).heim;if(!h||o.x==null||h.x==null)return C.reiseStandard|0||1;
 var d=Math.sqrt((o.x-h.x)*(o.x-h.x)+(o.y-h.y)*(o.y-h.y));return Math.max(1,Math.ceil(d/Math.max(1,C.tempo|0)))}
function anzahl(H,auf){var t=auf.trupp;return t==null?A(H).truppStandard|0:Array.isArray(t)?t.length:t|0}

// ---------- Anschluss an den Handlungskern
function preis(H,K,W,ctx,auf,r){var C=A(H),n=anzahl(H,auf);return (C.grund|0)+n*(C.jeKaempfer|0)+n*reise(H,W,r)*(C.jeTag|0)}
function grund(H,K,W,ctx,auf,r){if(AUS||!(ctx&&ctx.kampf))return 'kommt';var n=anzahl(H,auf),C=A(H);
 if(n<1||n>(C.truppMax|0||5))return 'trupp';if(!auf.ergebnis){chef(W,r);ruesten(r)}if(!gegner(H,W,r).length)return 'keine Gegner';return ''}
var GRUND={trupp:'Pick between one and five gladiators. Heroes travel in small numbers.','keine Gegner':'Nobody left to hit. Somebody got there first.',
 kampf:'The fight has not happened yet. Patience, then blood.'};
function bereit(H,auf){var e=auf.ergebnis;return e&&Array.isArray(e.einheiten)?'':'kampf'}
function gegnerText(G,verdeckt){var w=G.filter(function(x){return x.wache&&!x.boss}).length,p=G.filter(function(x){return !x.wache||x.boss}).map(function(x){return x.name});
 if(verdeckt)return p.concat('possibly guards').join(', ');      // RZ0: Wachen zählt man erst vor Ort
 return p.join(', ')+(w?(p.length?' and ':'')+w+' guard'+(w>1?'s':''):'')}
// Satz für die Vorschau: eigene Platzhalter hier gefüllt, {name} und {preis} füllt der Handlungskern
function vorschauSatz(H,K,W,ctx,auf,r,hilfe,p){var C=A(H),G=gegner(H,W,r),e=auf.ergebnis,t=C.en,w={n:anzahl(H,auf),tage:reise(H,W,r),ort:ortVon(W,r).name,gegner:gegnerText(G,r.obj&&r.obj.verdeckt)};
 if(e&&Array.isArray(e.einheiten)){t=e.sieger===0?C.en_sieg:e.sieger===1?C.en_niederlage:C.en_offen;w.tote=e.einheiten.filter(function(u){return u.team===1&&u.tot}).length}
 else if(r.obj&&r.obj.boss)t=String(t||'')+' '+BR().satz(r.obj.boss);      // WS8: Ankündigung
 return{dauer:w.tage,text:String(t||'').replace(/\{(n|tage|ort|gegner|tote)\}/g,function(m,k){return w[k]})}}
// Plan für die Anzeige und für den Kampfauftrag
function plan(H,K,W,ctx,auf){var HD=HDK(),r=HD.ziel(W,auf.ziel),o=ortVon(W,r);return{ort:o,tage:reise(H,W,r),n:anzahl(H,auf),
 gegner:gegner(H,W,r).map(function(p){var k=kaempfer(H,W,p,o);return{id:k.id,name:k.name,person:k.person,wache:k.wache,stand:k.stand,zweig:k.zweig,waffe:k.waffe}})}}
// Teams für KA.auftrag: blau = Trupp (Kämpfer mit Herkunft, vom Aufrufer), rot = Gegner aus dem Profil
function kampfTeams(H,W,auf,trupp){var HD=HDK(),r=HD.ziel(W,auf.ziel),o=ortVon(W,r);
 return{blau:liste(trupp).map(function(k){return{kaempfer:k,reihe:'front'}}),rot:gegner(H,W,r).map(function(p){var k=kaempfer(H,W,p,o);return{kaempfer:k,reihe:k.reihe||'front'}})}}
// Folgen aus dem fertigen Kampfergebnis (ohne Ergebnis: keine, nur der Preis)
function folgen(H,K,W,ctx,auf,r){var e=auf.ergebnis,C=A(H),Fo=C.folgen||{},F=[],tag=W.tag|0,P=ids(W.personen);if(!e||!Array.isArray(e.einheiten))return F;
 var rot={};e.einheiten.forEach(function(u){if(u.team===1&&/^r:/.test(u.key))rot[u.key.slice(2)]=u});
 gegner(H,W,r).forEach(function(p){if(p.wache)return;var u=rot[p.id],q=P[p.id];if(!u||!q||q.spieler)return;
  if(u.tot){F.push({art:'tod',ziel:p.id,verursacher:'spieler'});return}
  if(u.verletzt||u.schwer)F.push({art:'ruf',ziel:p.id,wert:Fo.rufVerletzt|0});
  if(Fo.haltungOpfer)F.push({art:'haltung',ziel:p.id,wert:Fo.haltungOpfer|0})});
 var l=r.leiter;if(e.sieger===0&&l&&P[l.id]&&!(rot[l.id]&&rot[l.id].tot)&&Fo.rufBesiegt)F.push({art:'ruf',ziel:l.id,wert:Fo.rufBesiegt|0});
 var o=ortVon(W,r);if(ids(W.orte)[o.id]&&Fo.stimmung)F.push({art:'ortsbilanz',ziel:o.id,feld:'stimmung',wert:Fo.stimmung|0,bis:tag+(Fo.tage|0)});
 return F}
// Ereignis: Fehde beginnt, der Spieler ist Verursacher (erlaubt), das Ziel Opfer; ohne Person kein Ereignis
function ereignis(H,auf,r,q,tag){var l=r.leiter;if(!l)return null;return{id:'e:'+q,art:A(H).ereignis,tag:tag,beteiligte:[{person:'spieler',rolle:'verursacher'},{person:l.id,rolle:'opfer'}]}}
function pruefen(H,K,ctx,f,Hw){var C=A(H),E=ids(K&&K.ereignisarten);if(!C.en||!C.en_sieg||!C.en_niederlage)f('text','angreifen','Texte fehlen');
 if(!E[C.ereignis])f('verweis','angreifen','Ereignisart fehlt in politik.json: '+C.ereignis);
 if(!(C.truppMax>=1&&C.truppMax<=5))f('wert','angreifen:truppMax','Trupp 1–5 (Handy, ein Kampf)');if(!(C.gegnerMax>=1&&C.gegnerMax<=10))f('wert','angreifen:gegnerMax','höchstens 10 Gegner (1.0)');
 if(!(C.tempo>0))f('wert','angreifen:tempo','Tempo > 0');var Fo=C.folgen||{};if((Fo.haltungOpfer|0)>0)f('wert','angreifen:haltung','Angriff darf die Haltung nicht heben');
 if(!liste((C.ausruestung||{}).zivil).length)f('liste','angreifen:ausruestung','Ausrüstung für Zivilisten fehlt')}
var X={AUS:AUS,grund:grund,preis:preis,folgen:folgen,vorschauSatz:vorschauSatz,ereignis:ereignis,ausfuehrbar:bereit,grundEn:GRUND,pruefen:pruefen};

// ---------- Prüfwelt mit Lage der Orte und Profilen, Prüffall mit festen Kampfergebnissen (ohne Kampfkern)
function welt(HD,H,N,K,ctx){var B=A(H).beispiel||{},W=HD.welt(H,N,K,ctx),P=ids(W.personen),O=ids(W.orte);
 liste(B.personen).forEach(function(o){var p=P[o.id];if(p)Object.keys(o).forEach(function(k){if(k!=='id')p[k]=o[k]})});
 liste(B.orte).forEach(function(o){var x=O[o.id];if(x){x.x=o.x;x.y=o.y}});if(B.heim)W.spieler.heim={x:B.heim.x,y:B.heim.y};if(B.gold!=null)W.spieler.gold=B.gold|0;return W}
function pruefeBeispiel(HD,H,N,K,ctx){var W=welt(HD,H,N,K,ctx),W0=W,E=[],F=[],c=Object.assign({},ctx,{kampf:true});
 liste((A(H).beispiel||{}).auftraege).forEach(function(a){var R=HD.ausfuehren(H,N,K,W,c,a),ist=R.ok?'ok':R.grund;E.push({id:a.id,ist:ist,erwartet:a.erwartet,satz:R.satz,folgen:R.folgen,preis:R.preis|0});
  if(ist!==a.erwartet)F.push({art:'beispiel',id:a.id,text:'erwartet '+a.erwartet+', ist '+ist});if(R.ok)W=R.welt});
 F=F.concat(HD.pruefeSchutz(H,W0,W));return{fehler:F,ergebnisse:E,welt:W,start:W0}}

var AG={ausW:function(x){if(x!=null)AUSW=!!x;return AUSW},AUS:AUS,X:X,kaempfer:kaempfer,gegner:gegner,reise:reise,plan:plan,kampfTeams:kampfTeams,welt:welt,pruefeBeispiel:pruefeBeispiel,standVon:standVon,zweigVon:zweigVon,
 anmelden:function(HD){HDR=HD;if(HD&&!AUS)HD.erweitere('angreifen',X);return HD}};
if(root.AT3HANDLUNG&&root.AT3HANDLUNG.erweitere&&!AUS)AG.anmelden(root.AT3HANDLUNG);
if(!AUS&&root.document&&root.document.currentScript&&!root.AT3BERUECHTIGT){var sw=root.document.createElement('script');sw.src=root.document.currentScript.src.replace(/angriff\.js/,'beruechtigte.js');root.document.head.appendChild(sw)}      // WS8
// NG5: Im Hauptkern das Arsenal gleich mitladen; Katalog und Verzeichnis liegen dann schon im Browserspeicher, wenn arsenal.js sie holt
if(!AUS&&!AUS5&&root.document&&root.document.currentScript&&!root.AT3ARSENAL){var sa=root.document.createElement('script'),ba=root.document.currentScript.src.replace(/angriff\.js.*$/,'');sa.src=root.document.currentScript.src.replace(/angriff\.js/,'arsenal.js');root.document.head.appendChild(sa);
 if(root.fetch)['katalog','index'].forEach(function(f){root.fetch(ba+'arsenal/'+f+'.json'+(root.location.search||'')).catch(function(){})})}
if(typeof module!=='undefined'&&module.exports)module.exports=AG;else root.AT3ANGRIFF=AG;
})(typeof self!=='undefined'?self:this);
