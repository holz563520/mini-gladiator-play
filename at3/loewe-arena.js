// WAS DIE DATEI TUT: Löwen als Gegner in der Arena von Arena Theory 3.0 (LOEWE_FAHRPLAN.md L3b2). Die Aufstellung aus 1.0 (aufstellung-core.js A.offers) bietet nur
// Menschen an; hier kommt in jede Liste der fünf Angebote ein Löwenangebot (wenn ein Löwe zur Gruppe passt) („A Lion“ oder ab zwei eigenen Kämpfern auch „Lion Pride“) auf einer der fünf Totenkopfstufen,
// gebaut mit den Löwen aus arena-challenges.js (CH.lion), Stärke und Ansage nach eigener Eichung der neuen Katze (LA.EICH), Kopfbild aus der neuen Katze (katze-mini.js, gleicher
// Löwe = gleiches Fell wie im Kampf, loewe-katze.js LK.katze), Kampfwert und Prämie nach dieser Eichung (A.describe mit der Formel der Aufstellung). Gekämpft wird wie L3b1.
// Umhüllt nur (1.0 unverändert): A.offers, A.kw (Löwen und Löwen-Darsteller im Kampf), AN.build (Kampfwert am Darsteller für A.tracker), ArenaArt.portrait (Kopfbild).
// Läuft im Kampffenster (Auswahl und Termin) und im Kampfkern („nur Ergebnis“). Notausschalter ?l3b2=0: keine Löwenangebote (gebuchte Löwen kämpfen trotzdem).
'use strict';
(function(G){
var LA=G.AT3LA={an:false,angebote:false,
 RUDEL:.4,          // Anteil „Lion Pride“ an den Löwenangeboten, sobald zwei oder mehr eigene Kämpfer antreten (Vorschlag, Regel 11)
 TOLERANZ:.15,     // größte Abweichung der Ansage von der Zielansage der Stufe
 // Eichung der neuen Katze gegen Menschen aus 1.0 (tests/loewe-l3b2.cjs eichung, 420 Kämpfe, 07.12.2026): Stärke eines Löwen = c·Wert^g, Siegchance 1/(1+(E_Löwen/E_Menschen)^k).
 // In 1.0 waren es c 7,5, g 1,2, k 2,2: der Löwe der neuen Katze war um das Zwei- bis Dreifache überschätzt, und Löwenkämpfe gehen viel eindeutiger aus (steiles k).
 // Ein Kämpfer ohne Waffe zählt gegen Löwen nur 0,4 (zwei Unbewaffnete verloren jeden Kampf, vier gewannen jeden).
 EICH:{c:2.8,g:1.2,k:6.75,nackt:.4},
 SALZ:0x4c494f4e,   // eigener Zufallsstrom: die Menschenangebote bleiben genau wie ohne Löwen
 stat:{listen:0,loewen:0,ohne:0}};
function pick(r,a){return a[Math.floor(r()*a.length)];}
function istLoewe(g){return !!g&&g.species==='loewe';}
LA.istLoewe=istLoewe;

// ---------- Löwenangebot auf Stufe i (0–4) bauen; null, wenn kein Löwe dieser Stärke sinnvoll ist (wie lionGroup in arena-challenges.js) ----------
function waffe(g){return !!((g.enemyGear&&g.enemyGear.weapon)||(g.equipment&&g.equipment.weapon));}
LA.eMensch=function(own){var CH=G.Challenges;return own.reduce(function(n,f){return n+CH.strength({kind:'human',g:f.g})*(waffe(f.g)?1:LA.EICH.nackt);},0);};
LA.eLoewe=function(L){return LA.EICH.c*Math.pow(G.Challenges.lionScore(L),LA.EICH.g);};
LA.kw=function(L){return G.Challenges.kwOf(LA.eLoewe(L));};      // Kampfwert auf der Skala der Menschen (gleich starker Mensch mit Waffe)
LA.pWin=function(own,lions){var e=lions.reduce(function(n,L){return n+LA.eLoewe(L);},0);return 1/(1+Math.pow(e/Math.max(1e-6,LA.eMensch(own)),LA.EICH.k));};
LA.angebot=function(own,seed,i,r,n){var A=G.Aufstellung,CH=G.Challenges,P=CH.P,Eo=LA.eMensch(own);
 if(!(Eo>0))return null;var p=A.SKULL_P[i],E=Eo*Math.pow((1-p)/p,1/LA.EICH.k),score=Math.pow(E/n/LA.EICH.c,1/LA.EICH.g);
 if(!(score>=.08&&score<=2.4))return null;
 var namen=[],enemy=[];
 for(var j=0;j<n;j++){var kind=score<.6?pick(r,['verletzt','alt','hunger']):score>1.25?pick(r,['koenig','menschen']):null,L=CH.lion(r,{kind:kind,score:score});
  for(var t=0;t<6&&namen.indexOf(L.name)>=0;t++)L.name=pick(r,['Sultan','Nubia','Septimus','Mago','Brutus','Leta','Hasdrubal','Atlas','Sabra','Juba','Ferox','Aurora']);
  namen.push(L.name);enemy.push({kind:'lion',key:'e'+j,row:'front',L:L,g:L,at3kw:LA.kw(L)});}
 var T=CH.TEMPLATES[n>1?'rudel':'loewe'],L0=enemy[0].L;
 var o=A.describe({kind:n>1?'rudel':'loewe',label:T.label+': '+(n>1?namen.join(' & '):L0.name+', '+L0.epithet),enemy:enemy,id:'o'+seed+'-'+i,level:i+1,loewe:n},own);
 // Ansage nach der Eichung oben, nicht nach der Menschenformel der Aufstellung; Risiko und Totenköpfe daraus wie A.describe
 var pA=LA.pWin(own,enemy.map(function(u){return u.L;}));
 if(Math.abs(pA-p)>LA.TOLERANZ)return null;      // schwächster oder stärkster Löwe passt nicht zur Stufe (Löwenwerte haben Grenzen)
 o.pA=pA;o.risk=Math.min(A.P.riskMax,Math.pow(2*(1-pA),A.P.riskExp));o.quote=1/Math.max(.02,pA);o.skulls=A.skulls(pA);
 return o;};

// ---------- Einschalten (einmal, sobald Aufstellung und Herausforderungen geladen sind) ----------
LA.start=function(opt){opt=opt||{};var A=G.Aufstellung,CH=G.Challenges,AN=G.AN;if(!A||!CH||!AN)return false;
 if(opt.angebote!==undefined)LA.angebote=!!opt.angebote;if(LA.an)return true;LA.an=true;
 var kw0=A.kw;A.kw=function(g){if(istLoewe(g))return LA.kw(g);if(g&&g.at3lkw!=null)return g.at3lkw;return kw0.apply(this,arguments);};
 var bau=AN.build;AN.build=function(){var b=bau.apply(this,arguments);
  (b&&b.actors||[]).forEach(function(a){if(a.unit&&a.unit.kind==='lion'&&a.unit.L&&a.g)a.g.at3lkw=LA.kw(a.unit.L);});return b;};   // A.tracker: Kampfwert des Löwen
 var of0=A.offers;A.offers=function(own,seed){var out=of0.apply(this,arguments);if(!LA.angebote||!own||!own.length)return out;
  LA.stat.listen++;var r=CH.rngOf(((seed>>>0)^LA.SALZ)>>>0),n=own.length>=2&&r()<LA.RUDEL?2:1,start=Math.floor(r()*out.length);
  for(var k=0;k<out.length;k++){var i=(start+k)%out.length,o=LA.angebot(own,seed,i,r,n)||(n>1?LA.angebot(own,seed,i,r,1):null);
   if(o){out[i]=o;LA.stat.loewen++;return out;}}
  LA.stat.ohne++;return out;};
 var ART=G.ArenaArt;if(ART&&ART.portrait){var por0=ART.portrait;ART.portrait=function(g){if(istLoewe(g)){var c=LA.kopf(g,80,100);if(c)return c;}return por0.apply(this,arguments);};}
 return true;};

// ---------- Kopfbild: die neue Katze dieses Löwen (Fell und Mähne wie im Kampf), einmal gezeichnet ----------
var KOEPFE={};
LA.kopf=function(L,w,h){var K=G.KATZE,LK=G.AT3LK,doc=G.document;if(!K||!K.mini||!LK||!doc||!L)return null;w=w||80;h=h||w;
 var key=(L.id||L.name)+':'+w+':'+h;if(KOEPFE[key])return KOEPFE[key];
 try{var D=LK.katze({id:L.id,name:L.name,stats:L.stats||{}}),m=K.mini(D,'head',Math.max(w,h)),c=doc.createElement('canvas');c.width=w;c.height=h;      // Kopf füllt das Bild, Schnauze bleibt drin (zeigt nach rechts)
  var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#1b1712';x.fillRect(0,0,w,h);x.drawImage(m,w-m.width,0);return KOEPFE[key]=c;}
 catch(e){return null;}};

if(typeof module!=='undefined'&&module.exports)module.exports=LA;
})(typeof self!=='undefined'?self:globalThis);
