// WAS DIE DATEI TUT: Figuren auf der Bühne des Theaters (AT3 Schritt N12i2b, Hauptkern): Während der Vorstellungen aus theatershow.js (N12i2a) spielen echte 1.0-Figuren
// (Gladiatorenoptik, Regel 22) das Stück: The Execution (Ausrufer, Henker, Verurteilter), Volunteer Execution (Freiwilliger kommt aus der Orchestra herauf), Tragedy with Real
// Knives (drei Schauspieler mit Dolchen), Comedy (zwei Komödianten, eine Keule). Danach Verbeugung beim Applaus oder Ducken und Flucht vor faulem Obst; wer liegen bleibt, wird
// von Bühnenknechten hinausgezogen. Seit der Rückmeldung von Thomas (07.12.2026, „immer anders, ultra brutal, schwarzer Humor“): Jede Wiederholung eines Stücks
// spielt eine andere Fassung (fassung: Nummer der Vorstellung % 3), Blut aus wenigen vorgezeichneten Bildern (Tropfen im Flug, Spritzer, Lache, Schleifspur),
// Enthauptung mit fliegendem Kopf (aus dem Blatt der Figur geschnitten) bei den Hinrichtungen; je Fassung rollt der Kopf in die Orchestra, bleibt liegen oder wird
// ins Publikum getreten. Komödie: in jeder dritten Fassung ist die Keule zu viel. Tragödie: in zwei von drei Fassungen stirbt auch der Rächer. Notausschalter Blut ?blut=0.
// Bilder: Blätter vom Kampfkern wie die Gladiatoren (figurbild.js über KA.kfiguren und KA.knah, unverändert), Grundhaltung und Posen aus BW1 (aufrecht, gebeugt, trottelig;
// umschauen, ausruhen = knien und verbeugen), Liegen = das Standbild um 90° gedreht. Obst: drei kleine vorgezeichnete Früchte und ihre Flecken.
// Lage: reine Rechnung aus Weltuhr, Stück und Nummer der Vorstellung (szene), kein Spielstand, kein Fingerabdruck, keine Wirkung. Stück und Reaktion kommen aus der Frage
// „show“ an den Weltkern: einmal je Sekunde, solange eine Bühne im Bild ist, sonst alle 5 s.
// Leistung (Regel 14, 20): nur Theater im Bild; je Theater höchstens 6 Figuren und 14 Früchte; ein Blattauftrag unterwegs, bis dahin Kartenblatt statt Nahblatt bzw. Ersatzfigur.
// Karte: in den Lagen mit Tor zum Betrachter verdeckt das Bühnenhaus die Bühne (wie bei den Gästen, theatergaeste.js verdeckt); in First Person sieht man sie immer.
// Notausschalter ?n12i2b=0 (leere Bühne wie bisher); ohne Shows (?n12i2=0) ebenfalls leer.
// N12i2c1: Länge je Stück (SHOW_S wie theatershow.js), Volunteer Execution als lange Nummer aus einem Ablauf (ABLAUF, langBuch) mit Sprechzeilen (rede) aus
// sprache/theaterbuehne-en.json, feste satirische Namen; Sprechblasen im Rattenpergament auf Karte, First Person (fpBlasen, eigene Leinwand) und in der Bühnen-Probe,
// je Zeile einmal vorgezeichnet und gemerkt (höchstens 40), nur über Sprechenden, die zu sehen sind. Notausschalter Blasen ?blasen=0.
// B19 Teil B: Ist der Freiwillige angeworben und überlebt er (theatershow.js meldet fw.ueb), endet die Volunteer Execution anders: das Beil ist aus Holz, er fällt in Ohnmacht,
// das Publikum lacht, er torkelt mit Freibier ab (Zeilen holzbeil, freibier). Bei echtem Tod und ohne angeworbenen Freiwilligen alles wie N12i2c2.
// N12i2c3: Auch The Execution, Tragedy und Comedy sind lange Nummern (228 s) mit Dialog aus ABLAUF (gleiche Form wie Volunteer, dazu kurz und finale). Der Dialog reicht bis
// 1,5 s vor dem Finale; das Finale ist das alte 18-s-Regiebuch STUECK ab Sekunde kurz, um V = tS − 18 verschoben (Tod, Kopf, Streiftreffer mit). Wer nach dem Dialog woanders
// steht, geht hin; wer im Finale noch nicht da ist, geht zur nächsten Tür ab. finale = Sprechzeilen während des Finales. Ohne Ablauf oder Texte spielt das kurze Buch am Ende
// der 228 s (Rückfallebene). Pausen ohne fest-Schritt ab dem ersten Schritt von mitte. Notausschalter ?n12i2c3=0: die drei Stücke wieder 18 s ohne Dialog (c3(an) für Tests).
(function(root){
'use strict';
var AUS=/[?&](n12i2b|n12i2)=0/.test(root.location&&root.location.search||'');
var BZ=14, OZ=2, CA=6, CB=5.6, VORN=5.75, TUER=6.88;      // Bühne und Orchestra in Kartenpunkten, Mitte des Halbrunds, Bühnenrand und Türschwelle (tools/at3-theater.py STAGE, SCAENA)
var T_SHOW=18, T_REAKT=23, T_ENDE=28;      // Sekunden ab Vorhang auf (theatershow.js EINLASS, SHOW_ENDE, REAKT_ENDE, PERIODE) für die kurzen Stücke
// N12i2c1: Länge der Show je Stück wie theatershow.js LANG (Volunteer Execution 228 s), Reaktion und Auslass je 5 s danach
var SHOW_S={execution:228,volunteer:228,tragedy:228,comedy:228}, C3=true;      // N12i2c3: alle Stücke lang (vorher 18/228/18/18)
function tS(st){return SHOW_S[st]||T_SHOW}
function vS(st){return tS(st)-T_SHOW}      // N12i2c3: Verschiebung des kurzen Regiebuchs ans Ende der langen Show
// N12i2c3: Notausschalter ?n12i2c3=0 und c3(an) (Tests): execution, tragedy, comedy wieder 18 s ohne Dialog (wie theatershow.js c3)
function c3(an){C3=!!an;['execution','tragedy','comedy'].forEach(function(x){SHOW_S[x]=C3?228:T_SHOW});BUCH={};BUCH_N=0;return C3}
c3(!/[?&]n12i2c3=0/.test(root.location&&root.location.search||''));
function tR(st){return tS(st)+5}
function tE(st){return tS(st)+10}
var BLASEN_AUS=/[?&]blasen=0/.test(root.location&&root.location.search||'');      // N12i2c1: Notausschalter Sprechblasen
var OBST_MAX=14, FLUG=.9, BLUT_AUS=/[?&]blut=0/.test(root.location&&root.location.search||'');
// ── Besetzung: h Haltung aus BW1 (1 aufrecht, 2 gebeugt, 3 trottelig), Waffe, Kleid; v = Zahl der Gesichter (Verurteilte und Freiwillige kommen nie zweimal hintereinander) ──
var ROLLEN={
 henker:{h:1,v:1,gr:198,kg:118,alter:44,tuch:'#2b2422',waffe:'axe',helm:1,bart:5},
 ausrufer:{h:1,v:1,gr:178,kg:84,alter:48,tuch:'#7a3f8c',bart:0},
 verurteilter:{h:2,v:4,gr:172,kg:62,alter:38,tuch:'#8a8370',bart:6},
 freiwilliger:{h:3,v:4,gr:170,kg:88,alter:29,tuch:'#6d6a3a',bart:0},
 koenig:{h:1,v:1,gr:186,kg:86,alter:52,tuch:'#a32f2a',waffe:'dagger',bart:6},
 rivale:{h:0,v:1,gr:180,kg:74,alter:27,tuch:'#3f6f8f',waffe:'dagger',bart:0},
 raecher:{h:1,v:1,gr:174,kg:68,alter:31,tuch:'#f1ead8',waffe:'dagger',bart:2},
 dicker:{h:3,v:1,gr:164,kg:126,alter:45,tuch:'#c27a2e',bart:0},
 duenner:{h:3,v:1,gr:190,kg:60,alter:33,tuch:'#4f8a6a',waffe:'club',bart:1},
 knecht:{h:2,v:1,gr:170,kg:70,alter:57,tuch:'#665a4a',bart:4}};
var HAUT=[['#d9ac82','#9c7353'],['#c19169','#875e43'],['#edc9a4','#b88b69'],['#8d5b3f','#593d2e'],['#a97851','#735036']],HAAR=['#443025','#201c1b','#a86e39','#b1a592','#6d4930'];
var TEILE=['head','neck','chest','belly','ls','rs','lua','rua','lfa','rfa','lh','rh','lt','rt','lsh','rsh','lf','rf'];      // data.js parts
function ding(kind,def,q,mat){var d={id:'buehne-'+def,kind:kind,def:def,q:q,durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0}};if(mat)d.material=mat;return d}
// Echte 1.0-Figur einer Rolle (Felder wie stadtfigur.js gladiator), jedes Mal gleich
function figur(rolle,v){var R=ROLLEN[rolle],k=(Object.keys(ROLLEN).indexOf(rolle)+v*2)%HAUT.length,body={},st={},arm={};
 TEILE.forEach(function(t){body[t]={hp:100,max:100,strength:35,agility:35,robust:35,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});
 ['strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will','aggression','tactics','teamwork','experience','morale'].forEach(function(w){st[w]=40});
 if(R.helm)arm.helm=ding('armor','helm',0,'medium');var w=R.waffe?ding('weapon',R.waffe,R.waffe==='club'?0:1):null;
 return{id:'at3-buehne-'+rolle+'-'+v,name:rolle,age:R.alter,height:R.gr-v*3,weight:R.kg+v*4,arm:77,leg:88,fat:R.kg>100?30:14,muscle:rolle==='henker'?58:36,origin:'',build:R.kg>100?'Kräftig':'Sehnig',quality:0,traits:[],stats:st,potential:60,
  body:body,scars:[],history:[],wins:0,losses:0,kills:0,fights:0,fame:0,highest:0,fatigue:0,blood:100,role:'Soldat',equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:w,secondary:null,shield:null,armor:arm},
  skills:{},mastery:{},moves:{charge:10,backstep:10,thrust:8,spin:6,sand:4},dead:false,retired:false,healing:null,created:1,
  appearance:{skin:HAUT[k][0],shade:HAUT[k][1],hair:HAAR[(k+v)%HAAR.length],style:[1,3,2,6][v&3],beard:R.bart,voice:1,cloth:R.tuch}}}
// ── Regiebuch ── je Figur Stationen [Sekunde, quer a, tief b, Pose, Blick]. Von Station zu Station wird gegangen, wenn sich der Ort ändert (Pose 'l' wird gezogen, 's!' = Ausfallschritt ohne Gehbild);
// Posen: s steht · u schaut sich um · h kniet · w schlägt zu · j hüpft · l liegt · x nicht da. Blick: 1/-1 quer (+a/−a), 0 zum Publikum
var STUECK={
 execution:[
  {r:'ausrufer',s:[[0,6,TUER,'s',0],[2,3.7,5.95,'u',0],[5,3.7,5.95,'s',1],[6.6,3.7,5.95,'u',0],[9,3.7,5.95,'s',1]]},
  {r:'verurteilter',tot:1,s:[[0,6,TUER,'x',0],[1.6,6,TUER,'s',-1],[4.2,5.1,6.1,'u',0],[7,5.1,6.1,'h',-1],[9.2,5.1,6.1,'j',-1],[9.8,5.1,6.1,'h',-1],[12.2,5.1,6.1,'l',-1]]},
  {r:'henker',s:[[0,6,TUER,'x',0],[3.2,6,TUER,'s',-1],[5,5.8,6.15,'s',-1],[7.6,5.8,6.15,'u',0],[9,5.8,6.15,'w',-1],[9.6,5.8,6.15,'s',-1],[11.8,5.8,6.15,'w',-1],[12.4,5.8,6.15,'s',-1],[14.2,5.8,6.15,'s',0],[15.2,5.8,6.15,'h',0],[16.2,5.8,6.15,'s',0]]}],
 volunteer:[
  {r:'ausrufer',s:[[0,6,TUER,'s',0],[1.8,4.1,5.95,'u',0],[4.6,4.1,5.95,'s',1],[8,4.1,5.95,'s',1],[8.6,5.3,5.85,'s',1],[9.6,4.1,5.95,'s',1]]},
  {r:'freiwilliger',tot:1,s:[[0,6,4.3,'x',0],[2.2,6,4.3,'j',0],[3,6,4.3,'s',0],[4.6,6,VORN,'s',-1],[5.4,5.1,6.1,'j',0],[6.6,5.1,6.1,'u',0],[7.6,5.1,6.1,'s',1],[8.4,5.8,5.8,'u',0],[9.2,5.8,5.8,'s',-1],[10,5.1,6.1,'h',-1],[12.8,5.1,6.1,'l',-1]]},
  {r:'henker',s:[[0,6,TUER,'x',0],[5.4,6,TUER,'s',-1],[6.6,6.1,6.35,'s',-1],[9.6,6.1,6.35,'s',-1],[10.2,5.8,6.15,'s',-1],[12.4,5.8,6.15,'w',-1],[13,5.8,6.15,'s',-1],[14.6,5.8,6.15,'s',0],[15.4,5.8,6.15,'h',0],[16.4,5.8,6.15,'s',0]]}],
 tragedy:[
  {r:'koenig',tot:1,s:[[0,3,TUER,'s',0],[1.6,4.1,6.1,'u',0],[3.6,4.1,6.1,'s',1],[6,4.1,6.1,'s!',1],[6.25,4.75,6.1,'s!',1],[6.6,4.1,6.1,'s',1],[8.6,4.1,6.1,'s!',1],[8.85,4.85,6.1,'s!',1],[9.2,4.2,6.1,'s',1],[10,4.2,6.1,'j',0],[11,4.2,6.1,'s',1],[12.3,4.2,6.1,'h',1],[12.7,4.2,6.1,'l',1]]},
  {r:'rivale',tot:1,s:[[0,6,TUER,'x',0],[.6,6,TUER,'s',0],[2.4,5.4,6.1,'s',-1],[3.6,5.4,6.1,'u',0],[5.2,5.4,6.1,'s',-1],[7.2,5.4,6.1,'s!',-1],[7.45,4.75,6.1,'s!',-1],[7.8,5.4,6.1,'s',-1],[8.9,5.4,6.1,'h',-1],[9.4,5.4,6.1,'l',-1]]},
  {r:'raecher',s:[[0,6,TUER,'x',0],[9.6,6,TUER,'s',-1],[10.6,5.5,5.85,'j',-1],[11.4,5.5,5.85,'s',-1],[12,4.9,5.95,'s!',-1],[12.2,4.6,6,'s!',-1],[12.6,5,5.95,'s',-1],[13.4,5,5.95,'u',0],[15.6,5,5.95,'h',0],[16.3,5,5.95,'l',-1]]}],
 comedy:[
  {r:'dicker',s:[[0,3,TUER,'s',0],[1.6,4.6,6,'u',0],[4.4,4.6,6,'s',-1],[5,4.6,6,'j',-1],[5.7,4.6,6,'s',1],[6.2,4.6,6,'u',0],[8.4,4.6,6,'s',-1],[9,4.6,6,'j',1],[9.6,4.6,6,'s',1],[10.1,4.6,6,'s',1],[11.2,6.6,6.4,'s',-1],[12.3,4.4,6.45,'s',1],[13.4,6,VORN,'s',0],[13.9,6,5.1,'l',0],[15.8,6,5.1,'u',0],[16.4,6,5.1,'s',0],[17.2,5.4,6,'s',0]]},
  {r:'duenner',s:[[0,6,TUER,'x',0],[2,6,TUER,'s',-1],[3.8,5.4,6.1,'s',-1],[4.75,5.4,6.1,'s!',-1],[4.95,5,6.05,'s!',-1],[5.3,5.4,6.1,'u',0],[7.6,5.4,6.1,'s',-1],[8.75,5.4,6.1,'s!',-1],[8.95,5,6.05,'s!',-1],[9.3,5.4,6.1,'u',-1],[9.8,5.4,6.1,'s',1],[10.8,7.1,6.2,'s',-1],[12,5,6.5,'s',-1],[12.7,4,6.2,'h',1],[14,4,6.2,'u',0],[15.2,4,6.2,'j',0],[17,4,6.2,'s',0]]}]};
var TUEREN=[3,6];
function tuer(a){return Math.abs(a-TUEREN[0])<Math.abs(a-TUEREN[1])?TUEREN[0]:TUEREN[1]}
// Stationen nach der Show: erg 1 Applaus (zwei Verbeugungen), 2 Obst (ducken, weg), sonst ratlos stehen; Auslass: alle ab, Liegende werden gezogen. ab = Abstand zum Ausgang, damit niemand ineinander läuft
function schluss(F,erg,i,st){var T_SHOW=tS(st),T_REAKT=tR(st),S=F.s,l=S[S.length-1],a=l[1],b=l[2],L=[];
 if(F.ohn){var dd=tuer(a);return[[T_SHOW,a,b,'l',l[4]],[T_SHOW+2.4,a,b,'h',0],[T_SHOW+3.2,a,b,'s',0],[T_SHOW+3.4,a,b,'j',0],[T_REAKT-.4,a,b,'s',0],
  [T_REAKT+.6,a+(dd-a)*.35,b-.3,'s',0],[T_REAKT+1.6,a+(dd-a)*.7,b+.15,'s',0],[T_REAKT+2.8,dd,TUER,'s',0],[T_REAKT+3.2,dd,TUER,'x',0]]}      // B19: wacht auf, hüpft vor Freude, torkelt im Zickzack ab
 if(F.tot){var d=tuer(a),z=T_REAKT+1.2+i*.3;return[[T_SHOW,a,b,'l',l[4]],[z,a,b,'l',l[4]],[z+1.8,d,TUER,'x',0]]}
 var lag=l[3]==='l',t=tuer(a),x=i*.35;
 if(erg===1)L=[[T_SHOW+.2,a,b,lag?'h':'s',0],[T_SHOW+1.2+x/2,a,b,'h',0],[T_SHOW+2.1+x/2,a,b,'s',0],[T_SHOW+3.2+x/2,a,b,'h',0],[T_SHOW+4.1+x/2,a,b,'s',0],[T_REAKT+x,a,b,'s',0],[T_REAKT+2+x,t,TUER,'x',0]];
 else if(erg===2)L=[[T_SHOW+.2,a,b,lag?'l':'u',0],[T_SHOW+1.6+x/2,a,b,'h',0],[T_SHOW+2.6+x,a,b,'j',0],[T_SHOW+3+x,a,b,'s',0],[T_SHOW+3.8+x,t,TUER,'x',0]];
 else L=[[T_SHOW+.2,a,b,lag?'l':'s',0],[T_SHOW+1.4,a,b,'u',0],[T_REAKT+x,a,b,'s',0],[T_REAKT+2+x,t,TUER,'x',0]];
 return L}
// Bühnenknecht je Liegendem: kommt aus der Tür, geht hin, zieht ihn rückwärts hinaus
function knecht(F,i,st){var T_REAKT=tR(st),l=F.s[F.s.length-1],d=tuer(l[1]),z=T_REAKT+1.2+i*.3,v=l[1]>d?-.45:.45;return{r:'knecht',s:[[0,d,TUER,'x',0],[T_REAKT-.4+i*.3,d,TUER,'s',0],[z-.2,l[1]+v,l[2],'s',-v*9],[z,l[1]+v,l[2],'s',-v*9],[z+1.8,d+v*.2,TUER,'x',0]]}}
var BUCH={},BUCH_N=0;
// N12i2c3 Rückfallebene: ohne Ablauf oder Texte spielt das kurze Regiebuch am Ende der langen Show (um V verschoben, vorher leere Bühne)
function kurzSpaet(st){var S=STUECK[st],V=vS(st);if(!S||!V)return S;return S.map(function(F){var Z={r:F.r,s:[[0,F.s[0][1],F.s[0][2],'x',0]].concat(F.s.map(function(e){var x=e.slice();x[0]+=V;return x}))};if(F.tot)Z.tot=1;return Z})}
// Fassung je Vorstellung: wiederholt sich ein Stück (alle 4 Vorstellungen), ist die Fassung eine andere
function fassung(nr){return(((nr|0)%3)+3)%3}
// Wer wie stirbt (art kopf = Enthauptung, stich, keule), je Stück und Fassung
var TOD={execution:{verurteilter:'kopf'},volunteer:{freiwilliger:'kopf'},tragedy:{koenig:'stich',rivale:'stich',raecher:'stich'},comedy:{dicker:'keule'}};
function stirbt(st,F,va){if(st==='comedy')return F.r==='dicker'&&va===0;if(st==='tragedy'&&F.r==='raecher')return va>0;return !!F.tot}
function buch(st,erg,va,nr,a){va=va|0;var A=ablauf(st),G=A&&st==='volunteer'?gastInfo(a,nr|0):null,k=st+erg+':'+va+(A?':'+(nr|0)+(G?':'+G.sig:''):'');if(BUCH[k])return BUCH[k];var LB=A?langBuch(st,nr|0,G,va):null,S=LB?LB.F:kurzSpaet(st);if(!S)return[];      // N12i2c3: Ablauf nur, wenn nutzbar (ablauf), sonst kurzes Buch am Ende      // N12i2c2: Buch erst bauen, wenn nicht gemerkt; je echtem Gast eigenes Buch
 if(LB&&++BUCH_N>24){BUCH={};BUCH_N=0}      // lange Stücke: je Vorstellung ein Buch, höchstens 24 gemerkt
 var S2=S.map(function(F){if(!stirbt(st,F,va)||F.tot)return F;var i=0;while(i<F.s.length&&F.s[i][3]!=='l')i++;return{r:F.r,v:F.v,tot:1,s:F.s.slice(0,i+1)}});      // die Keule war zu viel / der Rächer steht nicht mehr auf
 var L=S2.map(function(F,i){var Z={r:F.r,v:F.v,s:F.s.concat(schluss(F,erg,i,st))};if(F.ohn)Z.ohn=1;if(F.tot){var j=0;while(j<F.s.length&&F.s[j][3]!=='l')j++;var q=F.s[j]||F.s[F.s.length-1];
   Z.tod={t:q[0],a:q[1],b:q[2],art:TOD[st]&&TOD[st][F.r]||'stich',blick:q[4]}}return Z}),n=0;S2.forEach(function(F){if(F.tot)L.push(knecht(F,n++,st))});L.rede=LB?LB.R:[];return BUCH[k]=L}
function hoehe(b){return b>=CB?BZ:b<=CB-.5?OZ:OZ+(BZ-OZ)*(b-CB+.5)/.5}
// Alle Figuren zur Sekunde t: [{r, v, a, b, z, pose, f, da, db, geht}]; nr = Nummer der Vorstellung (Gesicht), erg = Reaktion (0 noch unbekannt)
function szene(st,t,erg,nr,a){var aus=[],T_SHOW=tS(st),T_REAKT=tR(st);if(!(t>=0&&t<tE(st)))return aus;buch(st,t>=T_SHOW?erg|0:0,fassung(nr),nr,a).forEach(function(F,n){var S=F.s,i=0;while(i<S.length-1&&S[i+1][0]<=t)i++;var p=S[i],q=S[i+1],pose=p[3],a=p[1],b=p[2],hz=null,da=p[4]>0?1:p[4]<0?-1:0,db=da?0:-1,geht=false,f=0,hop=0,zeit=t-p[0];if(pose==='x')return;
  if(p[5]!=null)hz=p[5];if(q&&(q[1]!==a||q[2]!==b)){var g=(t-p[0])/(q[0]-p[0]),dx=q[1]-a,dy=q[2]-b,weg=Math.hypot(dx,dy);if(p[5]!=null||q[5]!=null){var z0=p[5]!=null?p[5]:hoehe(b),z1=q[5]!=null?q[5]:hoehe(q[2]);hz=z0+(z1-z0)*g}a+=dx*g;b+=dy*g;      // N12i2c2: Höhe auf den Rängen aus dem Weg des Gasts
   if(pose!=='l'&&pose!=='s!'){geht=true;da=dx/weg;db=dy/weg;f=Math.floor(g*weg/.11)&7;pose='g';if(F.r==='knecht'&&t>T_REAKT+1.1&&q[3]==='x'){da=-da;db=-db}}}      // der Knecht zieht rückwärts
  if(pose==='s!')pose='s';if(pose==='u')f=zeit%1.8<.6?0:zeit%1.8<.9?-1:zeit%1.8<1.5?1:-1;if(pose==='w')f=Math.min(3,Math.floor(zeit/.15));if(pose==='j'){hop=Math.abs(Math.sin(zeit*9))*5;pose='s'}
  if(pose==='u'&&f<0){pose='s';f=0}
  if(pose==='l'&&zeit<.22&&i&&S[i-1][3]!=='l'&&t<T_SHOW){pose='h'}      // erst in die Knie, dann flach
  var kl=!BLUT_AUS&&F.tod&&F.tod.art==='kopf'&&t>=F.tod.t&&pose==='l';      // ohne Kopf
  aus.push({kl:kl?1:0,r:F.r,v:F.v!=null?F.v:ROLLEN[F.r].v>1?((nr%ROLLEN[F.r].v)+ROLLEN[F.r].v)%ROLLEN[F.r].v:0,n:n,a:a,b:b,z:(hz!=null?hz:hoehe(b))+hop,pose:pose,f:f,da:da,db:db,geht:geht||hop>0})});return aus}
// ── N12i2c1 Lange Nummern mit Dialog (Rückmeldung Thomas 07.12.2026): Ablauf aus Schritten [wer, Zeile, {auf, zu, pose}], daraus Stationen je Figur und Sprechzeilen.
// auf = erscheint dort (vorher nicht da), zu = geht dorthin, pose = Haltung beim Sprechen (u gestikuliert, j hüpft, h kniet und bleibt knien, w holt aus); ohne pose gestikuliert,
// wer spricht, die anderen schauen zu ihm. Zeilen aus sprache/theaterbuehne-en.json (texte), je Vorstellung eine Fassung jeder Zeile (fest aus der Nummer, immer anders).
// Länge je Zeile aus dem Text, Pausen dazwischen so, dass die Nummer genau bis zur Hinrichtung reicht; die letzten SCHLUSS Sekunden sind die Hinrichtung wie N12i2b-R.
// N12i2c2 Drehbuch: vor (bis zum Ruf, ohne Pausen) · mitte (der Gast steht ab AUF auf seinem Platz auf, kommt durch die Orchestra herauf, glaubt an ein Gewinnspiel, man erklärt
// ihm Schritt für Schritt, was kommt) · bloecke (Ausreden, Verhandeln, Bestechung, Flucht über den Bühnenrand; Reihenfolge je Vorstellung gewürfelt) · ende (letzte Worte).
// Je Abschnitt ein Topf von Zeilen (sprache/theaterbuehne-en.json), je Vorstellung fest aus der Nummer gezogen, ohne Wiederholung. Rolle publikum = Lachen und Jubel von den Rängen
// (keine Figur, Blase über den Rängen). opt = fällt weg, wenn die Nummer sonst nicht bis zum Schlag reicht. pfad = vom Platz des Gasts (theatershow.js kurz fw) zur Orchestra.
// Schritte [wer, Zeile, {auf, zu, pose, fest, pfad, lauf (rennt), mit (geht mit, der andere wird gezogen), opt}]
var TX=null, SCHLUSS=8, TEMPO=1.6, AUF=18;      // Felder je Sekunde beim Gehen; AUF = Sekunde, zu der der Gast aufsteht (wie theatershow.js FW_AUF)
var ABLAUF={volunteer:{rollen:['ausrufer','freiwilliger','henker'],tot:'freiwilliger',start:{ausrufer:[6,TUER],freiwilliger:[6,4.3],henker:[6,TUER]},
 vor:[['ausrufer',null,{auf:1,zu:[4.1,5.95]}],['ausrufer','ansage'],['ausrufer','ruf']],
 mitte:[['freiwilliger',null,{auf:1,pose:'j',fest:1}],['freiwilliger','freude',{pose:'j'}],['publikum','jubel',{opt:1}],['freiwilliger',null,{pfad:1}],
  ['freiwilliger',null,{zu:[6,VORN]}],['freiwilliger',null,{zu:[5.1,6.1]}],['freiwilliger','oben'],['ausrufer','willkommen'],
  ['freiwilliger','preisFrage'],['ausrufer','preisAntwort'],['freiwilliger','preisFrage',{opt:1}],['ausrufer','preisAntwort',{opt:1}],
  ['henker',null,{auf:1,zu:[6.4,6.35]}],['ausrufer','henkerVor'],['henker','henkerGruss'],['freiwilliger','naiv',{pose:'j'}],
  ['henker','schritt1'],['freiwilliger','naiv'],['ausrufer','schritt2'],['freiwilliger','naiv',{opt:1}],['henker','schritt3',{pose:'w'}],
  ['freiwilliger','begreifen1',{pose:'s'}],['ausrufer','bestaetigen'],['publikum','lachen'],['freiwilliger',null,{zu:[4.7,6.0]}],['freiwilliger','begreifen2']],
 bloecke:[
  [['freiwilliger','ausrede'],['henker','konter'],['freiwilliger','ausrede',{opt:1}],['ausrufer','konter',{opt:1}]],
  [['freiwilliger','verhandeln'],['henker','verhandelnKonter']],
  [['freiwilliger','bestechung'],['henker','bestechungKonter'],['publikum','lachen',{opt:1}]],
  [['freiwilliger','flucht',{pose:'u'}],['freiwilliger',null,{zu:[4.0,5.0],lauf:1}],['publikum','lachen'],['henker',null,{zu:[4.6,5.1]}],['henker','fang'],
   ['freiwilliger',null,{zu:[4.7,6.0],mit:'henker'}],['ausrufer','fangKonter'],['henker',null,{zu:[6.4,6.35]}]]],
 ende:[['ausrufer','letzteFrage'],['freiwilliger',null,{zu:[5.1,6.1]}],['freiwilliger','letzteWorte',{pose:'h'}],['henker','bereit']]}};
// N12i2c3: Abläufe der übrigen Stücke, Form wie Volunteer, dazu kurz (Sekunde im kurzen Regiebuch STUECK, ab der das Finale gespielt wird) und finale (Sprechzeilen im Finale,
// [sek im kurzen Buch, rolle, zeile, {va:[Fassungen]}]). rollen = genau die Rollen aus STUECK. Zwischen den Markern steht je Stück ein Drehbuch (vorerst Platzhalter).
// N12i2c3 ABLAUF execution ANFANG
ABLAUF.execution={rollen:['ausrufer','verurteilter','henker'],kurz:5,start:{ausrufer:[6,TUER],verurteilter:[6,TUER],henker:[3,TUER]},
 vor:[['ausrufer',null,{auf:1,zu:[4.1,5.95]}],['ausrufer','exAnsage'],['ausrufer','exHerein']],
 mitte:[['verurteilter',null,{auf:1,zu:[5.1,6.1]}],['verurteilter','exProtest'],['publikum','exBuh'],['ausrufer','exAnklage'],
  ['ausrufer','exAnklage',{opt:1}],['verurteilter','exPlaedoyer'],['publikum','exLachen'],
  ['henker',null,{auf:1,zu:[6.4,6.35]}],['ausrufer','exHenkerVor'],['henker','exHenkerGruss'],['verurteilter','exNacken',{pose:'s'}],
  ['henker','exFach']],
 bloecke:[
  [['verurteilter','exGnade'],['ausrufer','exAbstimmung'],['publikum','exBuh']],
  [['verurteilter','exMahl'],['ausrufer','exWerbung']],
  [['verurteilter','exArt'],['henker','exArtKonter'],['verurteilter','exArt'],['henker','exArtKonter',{opt:1}]],
  [['verurteilter','exFlucht'],['verurteilter',null,{zu:[4.0,5.0],lauf:1}],['publikum','exLachen'],['henker',null,{zu:[4.6,5.1]}],['henker','exFang'],
   ['verurteilter',null,{zu:[5.1,6.1],mit:'henker'}],['publikum','exLachen',{opt:1}],['henker',null,{zu:[6.4,6.35]}]]],
 ende:[['ausrufer','exLetzteFrage'],['verurteilter','exLetzteWorte',{pose:'h'}],['publikum','exBuh',{opt:1}],
  ['henker',null,{zu:[5.8,6.15]}],['henker','exBereit']],
 finale:[[6.6,'ausrufer','exTrommel'],[9.9,'henker','exProbe'],[13.3,'ausrufer','exRollt',{va:[0]}],[13.3,'henker','exLiegt',{va:[1]}],[13.3,'henker','exTritt',{va:[2]}]]};
// N12i2c3 ABLAUF execution ENDE
// N12i2c3 ABLAUF tragedy ANFANG
ABLAUF.tragedy={rollen:['koenig','rivale','raecher'],kurz:3.6,start:{koenig:[3,TUER],rivale:[6,TUER],raecher:[6,TUER]},
 vor:[['raecher',null,{auf:1,zu:[5.6,5.9]}],['raecher','trProlog'],['raecher','trProlog'],['raecher','trAbgang'],['raecher',null,{zu:[6,6.75],ab:1}]],
 mitte:[['koenig',null,{auf:1,zu:[4.1,6.1]}],['koenig','trKrone'],['publikum','trZwischenruf',{opt:1}],['rivale',null,{auf:1,zu:[5.4,6.1]}],
  ['rivale','trBeiseite'],['rivale','trTreue'],['koenig','trZweifel'],['koenig','trKrone']],
 bloecke:[
  [['rivale','trGiftAngebot'],['koenig','trGiftAntwort'],['rivale','trGiftAusrede'],['publikum','trLachen'],['koenig','trGiftAntwort',{opt:1}]],
  [['koenig',null,{zu:[4.5,5.9]}],['koenig','trKrone'],['rivale','trBeiseite'],['koenig','trKrone'],['publikum','trSchluchzen'],['koenig',null,{zu:[4.1,6.1]}]],
  [['rivale','trEcht'],['koenig','trEchtKonter'],['publikum','trZwischenruf']],
  [['rivale',null,{zu:[4.75,5.95]}],['rivale','trTreue',{pose:'h'}],['koenig','trZweifel'],['rivale',null,{zu:[5.4,6.1]}],['rivale','trBeiseite',{opt:1}]]],
 ende:[['koenig','trBrief'],['rivale','trEntlarvt'],['koenig','trZiehen',{pose:'w'}],['publikum','trRaunen'],['rivale','trZiehen',{pose:'w'}]],
 finale:[[3.7,'rivale','trFinaleDuell'],[7.0,'koenig','trFinaleDuell'],[10.3,'koenig','trFinaleTriumph'],
  [13.6,'raecher','trFinaleSieg',{va:[0]}],[13.6,'raecher','trFinaleWunde',{va:[1,2]}]]};
// N12i2c3 ABLAUF tragedy ENDE
// N12i2c3 ABLAUF comedy ANFANG
ABLAUF.comedy={rollen:['dicker','duenner'],kurz:4.4,start:{dicker:[3,TUER],duenner:[6,TUER]},
 vor:[['dicker',null,{auf:1,zu:[4.6,6.0]}],['dicker','coBegruessung'],['duenner',null,{auf:1,zu:[5.4,6.1]}],['duenner','coVorstellung']],
 mitte:[['dicker','coWitz'],['publikum','coStoehnen'],['duenner','coReaktion'],['dicker','coKeuleFrage'],['duenner','coKeuleAntwort'],
  ['dicker','coWitz'],['publikum','coStoehnen',{opt:1}]],
 bloecke:[
  [['duenner','coDick'],['publikum','coLachen'],['dicker','coDuenn'],['duenner','coDick',{opt:1}],['dicker','coDuenn',{opt:1}]],
  [['duenner','coWitzDuenn'],['publikum','coStoehnen'],['dicker','coReaktion'],['duenner','coWitzDuenn',{opt:1}]],
  [['dicker','coSlapAn'],['dicker',null,{zu:[4.1,5.95]}],['dicker','coSlapAu',{pose:'h'}],['publikum','coLachen'],['duenner','coReaktion'],['dicker',null,{zu:[4.6,6.0]}]],
  [['publikum','coZwischenruf'],['duenner','coZwiKonter'],['publikum','coLachen',{opt:1}]],
  [['duenner','coGladiator',{pose:'j'}],['dicker',null,{zu:[4.3,5.0],lauf:1}],['duenner',null,{zu:[5.0,5.1],lauf:1}],['publikum','coLachen'],
   ['dicker',null,{zu:[4.6,6.0],lauf:1}],['duenner',null,{zu:[5.4,6.1],lauf:1}],['dicker','coReaktion']]],
 ende:[['duenner','coKeuleHolen'],['duenner',null,{zu:[6.0,6.45]}],['dicker','coObst'],['duenner',null,{zu:[5.4,6.1]}],
  ['dicker','coKeuleFrage'],['duenner','coKeuleAntwort'],['dicker','coLetzterWitz'],['duenner','coAusholen',{pose:'w'}]],
 finale:[[5.1,'dicker','coAu'],[9.3,'duenner','coJagdRuf'],[12.7,'duenner','coKante',{va:[1,2]}],[14.2,'duenner','coTot',{va:[0]}],[16.1,'dicker','coLebt',{va:[1,2]}]]};
// N12i2c3 ABLAUF comedy ENDE
// N12i2c3: Ablauf eines Stücks, wenn er gespielt wird (Volunteer immer; die anderen nur mit kurz, Texten und ohne ?n12i2c3=0), sonst null (kurzes Buch)
function ablauf(st){var A=ABLAUF[st];if(!A)return null;if(st==='volunteer')return A;return C3&&A.kurz!=null&&TX&&TX.zeilen?A:null}
// Bis wann der Dialog reichen soll (T0) und wann das Finale beginnt (Volunteer: Hinrichtung, Rückfall: Anfang des verschobenen kurzen Buchs)
function dialogEnde(st){var A=ABLAUF[st];return A&&A.kurz!=null?A.kurz+vS(st)-1.5:tS(st)-SCHLUSS}
function finaleBeginn(st){var A=ablauf(st);return !A?vS(st):A.kurz!=null?A.kurz+vS(st):tS(st)-SCHLUSS}
function texte(J){TX=J||null;BUCH={};BUCH_N=0;BLASEN.clear()}
function zeilen(k){return TX&&TX.zeilen&&TX.zeilen[k]||null}
function sek(txt){return Math.max(2.4,Math.min(7,1.4+.06*txt.length))}      // Lesezeit einer Zeile
function sekK(k,nr){var Z=zeilen(k);return Z?Math.min(3.2,sek(Z[wahl(k,nr,0)])):3}      // B19: Schlusszeilen höchstens 3,2 s (die Show endet 8 s nach dem Schlag)
function hs(s){var h=7;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h%9973}
// c-te Zeile aus dem Topf k in Vorstellung nr: je Vorstellung eine feste Reihenfolge des Topfs, darum ohne Wiederholung
function wahl(k,nr,c){var Z=zeilen(k),n=Z?Z.length:3,q=hs(k),I=[];for(var i=0;i<n;i++)I.push(i);I.sort(function(x,y){return zz(nr,x,q)-zz(nr,y,q)||x-y});return I[(c|0)%n]}
// Schritte der Vorstellung nr: Blöcke in gewürfelter Reihenfolge; ohne die ersten weg Wahlschritte (von hinten), damit die Nummer passt
function schritte(st,nr,weg){var A=ABLAUF[st],B=A.bloecke.map(function(b,i){return[zz(nr,i,40),b]});B.sort(function(x,y){return x[0]-y[0]});
 var L=A.vor.concat(A.mitte);B.forEach(function(b){L=L.concat(b[1])});L=L.concat(A.ende);
 if(weg)for(var i=L.length-1;i>=0&&weg>0;i--)if(L[i][2]&&L[i][2].opt){L.splice(i,1);weg--}return L}
// Erst ohne Pausen bauen (Dauer von Zeilen und Wegen), dann den Rest bis zur Hinrichtung gleichmäßig als Pausen nach den Zeilen ab AUF verteilen
function langBuch(st,nr,G,va){var A=ABLAUF[st],T0=dialogEnde(st),nopt=0;A.mitte.concat.apply(A.mitte,A.bloecke).concat(A.ende).forEach(function(q){if(q[2]&&q[2].opt)nopt++});
 for(var weg=0;weg<=nopt;weg++){var S=schritte(st,nr,weg),B0=langBau(st,nr,0,G,S,va,1);if(B0.t+.3*B0.z<=T0-.6||weg===nopt)return langBau(st,nr,Math.max(.3,Math.min(6,(T0-.6-B0.t)/Math.max(1,B0.z))),G,S,va)}}
function langBau(st,nr,pause,G,SCH,va,probe){var A=ABLAUF[st],R=[],W={},T0=dialogEnde(st),t=0,zz2=0,nach=false,C={},ohneFest=!SCH.some(function(q){return q[2]&&q[2].fest});      // N12i2c3: probe = nur Dauer messen
 A.rollen.forEach(function(r,n){var p=r==='freiwilliger'&&G&&G.pfad?G.pfad[0]:A.start[r];W[r]={n:n,a:p[0],b:p[1],z:p.length>2?p[2]:null,da:0,s:[],h:0};W[r].s.push(ort5(W[r],0,'x',0))});
 function ort5(w,tt,pose,blick){var e=[tt,w.a,w.b,pose,blick];if(w.z!=null)e.push(w.z);return e}
 function stelle(w,tt,pose,blick){var S=w.s,l=S[S.length-1];if(l[0]===tt&&l[1]===w.a&&l[2]===w.b&&l[5]===(w.z==null?undefined:w.z)){l[3]=pose;l[4]=blick}else S.push(ort5(w,tt,pose,blick))}
 function grund(w){return w.h?'h':'s'}
 function blickZu(w,r){var o=W[r];return o.a>w.a+.05?1:o.a<w.a-.05?-1:w.da||0}
 function geh(w,a,b,z,v){w.h=0;var d=Math.hypot(a-w.a,b-w.b),dt=Math.max(v>TEMPO?.4:.25,d/v);stelle(w,t,'s',w.da);w.a=a;w.b=b;w.z=z;stelle(w,t+dt,'s',w.da);t+=dt}
 SCH.forEach(function(q){var o=q[2]||{},w=W[q[0]];
  if(o.fest){t=Math.max(t,AUF);nach=true}
  if(ohneFest&&!nach&&A.mitte.indexOf(q)>=0)nach=true;      // N12i2c3: ohne fest-Schritt Pausen ab dem ersten Schritt von mitte
  if(w&&o.auf){stelle(w,t,o.pose||'s',0);w.da=0;t+=.6}
  if(w&&o.pfad&&G&&G.pfad){for(var i=1;i<G.pfad.length;i++){var p=G.pfad[i];geh(w,p[0],p[1],p.length>2?p[2]:null,TEMPO)}w.z=null}
  if(w&&o.zu&&!o.mit)geh(w,o.zu[0],o.zu[1],null,o.lauf?TEMPO*2.2:TEMPO);
  if(w&&o.ab){stelle(w,t,'x',0);w.da=0}      // N12i2c3: geht ab (Vendetto nach dem Prolog), erscheint erst wieder im Finale
  if(w&&o.mit){var x=W[o.mit],xa=o.zu[0]+.6,xb=o.zu[1]+.05,d=Math.max(Math.hypot(o.zu[0]-w.a,o.zu[1]-w.b),Math.hypot(xa-x.a,xb-x.b)),dt=Math.max(.5,d/TEMPO);
   stelle(w,t,'s!',-1);stelle(x,t,'s',-1);w.a=o.zu[0];w.b=o.zu[1];x.a=xa;x.b=xb;stelle(w,t+dt,'s',1);stelle(x,t+dt,'s',-1);w.da=1;x.da=-1;t+=dt}
  if(!q[1])return;var c=C[q[1]]|0;C[q[1]]=c+1;var Z=zeilen(q[1]),i=wahl(q[1],nr,c),d2=Z?sek(Z[i]):4.5,pose=o.pose||'u';
  if(!w){R.push([t,t+d2,-1,q[1],i]);t+=d2;if(nach){t+=pause;zz2++}return}      // publikum: keine Figur
  if(pose==='h')w.h=1;
  stelle(w,t,pose,pose==='w'?w.da||-1:0);A.rollen.forEach(function(r){var x=W[r];if(x===w||x.s[x.s.length-1][3]==='x')return;var b=blickZu(x,q[0]);if(b!==x.da){x.da=b;stelle(x,t,grund(x),b)}});
  R.push([t,t+d2,w.n,q[1],i]);t+=d2;stelle(w,t,grund(w),w.da);if(nach){t+=pause;zz2++}});
 var tl=t;
 if(A.kurz!=null)return probe?{t:tl,z:zz2}:finale(st,nr,va,A,W,R,tl,zz2,C);      // N12i2c3: Finale aus dem kurzen Regiebuch
 // Hinrichtung wie N12i2b-R (Volunteer): der Henker tritt heran, holt aus, der Kopf fällt, Verbeugung des Henkers vor dem Publikum
 var f=T0,H=W.henker,V=W[A.tot],X=W.ausrufer;if(t>f-.5)f=t+.5;
 stelle(H,f,'s',-1);H.a=V.a+.7;H.b=V.b+.05;stelle(H,f+1.6,'s',-1);stelle(H,f+2.2,'w',-1);stelle(H,f+2.8,'s',-1);stelle(V,f+2.6,'l',V.da||-1);
 stelle(X,f+2.6,'u',0);stelle(X,f+3.6,'s',0);stelle(H,f+4.4,'s',0);stelle(H,f+5.2,'h',0);stelle(H,f+6.2,'s',0);
 var ueb=!!(G&&G.ueb);if(ueb){R.push([f+2.8,f+2.8+sekK('holzbeil',nr),H.n,'holzbeil',wahl('holzbeil',nr,0)]);R.push([f+4.6,f+4.6+sekK('freibier',nr),X.n,'freibier',wahl('freibier',nr,0)])}      // B19: Holzbeil, Ohnmacht, Freibier
 var F=A.rollen.map(function(r){var x={r:r,s:W[r].s};if(r===A.tot){if(ueb)x.ohn=1;else x.tot=1}if(r==='freiwilliger'&&G&&G.typ!=null)x.v=100+G.typ;return x});return{F:F,R:R,ende:f,t:tl,z:zz2}}
// N12i2c3: Finale der langen Stücke = kurzes Regiebuch STUECK ab Sekunde E = kurz, um V verschoben (Beginn f = E + V). Je Rolle: Stationen des Dialogs bis zum Aufbruch,
// Gang (TEMPO) vom Ort nach dem Dialog zum Ort im kurzen Buch bei E (Ankunft genau bei f; ist die Rolle dann nicht da, zur nächsten Tür und weg; kam sie nie, bleibt sie weg),
// dann die Stationen des kurzen Buchs nach E. Sprechzeilen über f hinaus werden bei f abgeschnitten; finale [[sek (kurzes Buch), rolle, zeile, {va}]] höchstens 3,2 s, bis tS.
function lage(S,t){var i=0;while(i<S.length-1&&S[i+1][0]<=t)i++;var p=S[i],q=S[i+1];if(p[3]==='x')return[p[1],p[2],'x',0];if(q&&(q[1]!==p[1]||q[2]!==p[2])){var g=(t-p[0])/(q[0]-p[0]);return[p[1]+(q[1]-p[1])*g,p[2]+(q[2]-p[2])*g,p[3],p[4]]}return[p[1],p[2],p[3],p[4]]}
function finale(st,nr,va,A,W,R,tl,zz2,C){var E=A.kurz,V=vS(st),f=E+V,ende=tS(st),K=STUECK[st]||[],O=A.rollen.slice(),F;
 K.forEach(function(k){if(O.indexOf(k.r)<0)O.push(k.r)});
 R=R.filter(function(q){return q[0]<f-.05}).map(function(q){return q[1]>f?[q[0],f,q[2],q[3],q[4]]:q});
 F=O.map(function(r){var k=K.filter(function(x){return x.r===r})[0],w=W[r],S=w?w.s.slice():[[0,k.s[0][1],k.s[0][2],'x',0]],z=k?lage(k.s,E):null,P=wo(S,f),ziel,d,dt,cut,P1;
  if(z&&z[2]==='x')z=null;
  if(P){ziel=z||[tuer(P[0]),TUER,'x',0];d=Math.hypot(ziel[0]-P[0],ziel[1]-P[1]);dt=d>.01?Math.max(.25,d/TEMPO):0;cut=f-dt;P1=wo(S,cut)||P;
   S=S.filter(function(e){return e[0]<cut});if(dt)S.push([cut,P1[0],P1[1],'s',ziel[0]>P1[0]?1:-1]);S.push([f,ziel[0],ziel[1],ziel[2],ziel[3]])}
  else if(z){var dr=tuer(z[0]);d=Math.hypot(z[0]-dr,z[1]-TUER);dt=d>.01?Math.max(.25,d/TEMPO):0;cut=f-dt;S=S.filter(function(e){return e[0]<cut});
   if(dt){S.push([cut,dr,TUER,'x',0]);S.push([cut,dr,TUER,'s',z[0]>dr?1:-1])}S.push([f,z[0],z[1],z[2],z[3]])}
  if(!S.length)S.push([0,k?k.s[0][1]:CA,k?k.s[0][2]:TUER,'x',0]);
  if(k)k.s.forEach(function(e){if(e[0]>E){var x=e.slice();x[0]+=V;S.push(x)}});
  var Z={r:r,s:S};if(k&&k.tot)Z.tot=1;return Z});
 (A.finale||[]).forEach(function(q){var o=q[3]||{},t0=q[0]+V,n=q[1]==='publikum'?-1:O.indexOf(q[1]);if(t0>=ende||(o.va&&o.va.indexOf(va)<0)||n<-1)return;
  var c=C[q[2]]|0;C[q[2]]=c+1;var Z=zeilen(q[2]),i=wahl(q[2],nr,c),d2=Z?Math.min(3.2,sek(Z[i])):3;R.push([t0,Math.min(ende,t0+d2),n,q[2],i])});
 return{F:F,R:R,ende:f,t:tl,z:zz2}}
// Sprechzeilen zur Sekunde t: [{n Figur (−1 = Publikum), r Rolle, k Zeile, i Fassung, t0, t1}]; nach der Show spricht niemand mehr
function rede(st,t,erg,nr,a){if(!ablauf(st)||!(t>=0&&t<tS(st)))return[];var B=buch(st,0,fassung(nr),nr,a),R=B.rede||[],L=[];
 for(var j=0;j<R.length;j++){var q=R[j];if(t>=q[0]&&t<q[1])L.push({n:q[2],r:q[2]<0?'publikum':B[q[2]].r,k:q[3],i:q[4],t0:q[0],t1:q[1]})}return L}
// N12i2c2: Publikum lacht oder jubelt: Blase über den Rängen (Mitte des Halbrunds, PUB_B tief, PUB_Z hoch), keine Figur
var PUB_B=2.6, PUB_Z=36, LEER={w:1,h:1,ax:0,ay:0,px:new Uint8Array([255]),k:'thbpub'};
function PUB(ort){var o=ort({a:CA,b:PUB_B,z:PUB_Z});return{o:o,top:o[1],sicht:1}}
// N12i2c2: der echte Gast der Vorstellung (aus der Antwort des Weltkerns, fragen): GI[a:nr] = {typ, pfad [[a, b, z] vom Platz zur Orchestra], sig}; Name und Herkunft in GAST
var GAST={}, GI={}, GNAME={};
function gastInfo(a,nr){return a==null?null:GI[a+':'+nr]||null}
function gast(a,nr){var g=GAST[a+':'+nr];if(g)return g;var V=TX&&TX.gast,v=V?V.vor[Math.floor(zz(nr,a|0,30)*V.vor.length)]:'Gaius',o=V?V.ort[Math.floor(zz(nr,a|0,31)*V.ort.length)]:'Mudwick';return{name:v,ort:o}}
function text(z,a,nr){var Z=zeilen(z.k);if(!Z)return null;var G=gast(a,nr),N=TX.namen||{},K=TX.kurz||{},s=Z[z.i%Z.length];
 s=s.replace(/\{(\w+)\}/g,function(m,k){return k==='name'?G.name:k==='ort'?G.ort:N[k]!=null?N[k]:K[k.replace(/Kurz$/,'')]!=null&&/Kurz$/.test(k)?K[k.replace(/Kurz$/,'')]:m});
 return{kopf:z.r==='freiwilliger'?G.name:K[z.r]||z.r,s:s}}
// ── Sprechblasen (Rattenpergament wie spiel.css .papier, Schrift AT3 Text): je Zeile einmal vorgezeichnet und gemerkt (Regel 20), nie je Bild neu gesetzt ──
var BLASEN=new Map(), SCHRIFT=0, BLASE_MAX=40, PAP={papier:'#d8c499',papier2:'#b49c6c',tinte:'#24140a',blut:'#5d0b07',rand:'#412614'}, MESS_B={neu:0,ms:0};
function schriftDa(){var F=typeof document!=='undefined'&&document.fonts;if(!F||SCHRIFT===2)return true;if(F.check('16px "AT3 Text"')){SCHRIFT=2;return true}
 if(!SCHRIFT){SCHRIFT=1;F.load('16px "AT3 Text"').then(function(){SCHRIFT=2},function(){SCHRIFT=2})}return false}
function umbruch(g,s,max){var W=s.split(' '),L=[],z='';W.forEach(function(w){var t=z?z+' '+w:w;if(z&&g.measureText(t).width>max){L.push(z);z=w}else z=t});if(z)L.push(z);return L}
// Blase für Text T (kopf, s) in Schriftgröße px; die Spitze ist ein eigenes kleines Bild (spitze), das beim Malen über den Sprechenden kommt
function blase(T,px){var key=px+'|'+T.kopf+'|'+T.s,B=BLASEN.get(key);if(B){BLASEN.delete(key);BLASEN.set(key,B);return B}if(!schriftDa())return null;var t0=performance.now();
 var c=document.createElement('canvas'),g=c.getContext('2d'),u=Math.max(1,Math.round(px/8)),fo=px+'px "AT3 Text",ui-monospace,monospace';g.font=fo;
 var L=umbruch(g,T.s,px*10.5),bw=0;L.forEach(function(z){bw=Math.max(bw,g.measureText(z).width)});g.font=fo;bw=Math.max(bw,g.measureText(T.kopf+':').width);
 var lh=Math.round(px*1.02),pad=u*4,w=Math.ceil(bw)+pad*2,h=lh*(L.length+1)+pad*2-u;c.width=w;c.height=h;g=c.getContext('2d');g.imageSmoothingEnabled=false;
 var hs=0;for(var i=0;i<key.length;i++)hs=(hs*31+key.charCodeAt(i))>>>0;
 g.fillStyle=PAP.rand;g.fillRect(u,0,w-2*u,h);g.fillRect(0,u,w,h-2*u);      // Rand mit abgestoßenen Ecken
 g.fillStyle=PAP.papier2;g.fillRect(u,u,w-2*u,h-2*u);g.fillStyle=PAP.papier;g.fillRect(2*u,2*u,w-4*u,h-4*u);
 var bx=4*u+hs%Math.max(1,w-10*u);g.fillStyle=PAP.rand;g.fillRect(bx,0,2*u,u);g.fillRect(bx+u,u,u,u);      // Rattenbiss oben
 g.font=fo;g.textBaseline='top';g.fillStyle=PAP.blut;g.fillText(T.kopf+':',pad,pad-u);g.fillStyle=PAP.tinte;L.forEach(function(z,j){g.fillText(z,pad,pad-u+lh*(j+1))});
 B={c:c,w:c.width,h:c.height,u:u,sp:spitze(px)};BLASEN.set(key,B);while(BLASEN.size>BLASE_MAX)BLASEN.delete(BLASEN.keys().next().value);MESS_B.neu++;MESS_B.ms+=performance.now()-t0;return B}
// Blase über dem Kopf (Bildschirmpunkt x, y = Scheitel) in die Leinwand g der Größe W × H, nicht über den Rand
var SPITZE={};
function spitze(px){if(SPITZE[px])return SPITZE[px];var u=Math.max(1,Math.round(px/8)),th=u*5,w=th*1.2+3*u,c=document.createElement('canvas'),g;c.width=Math.ceil(w);c.height=th+u;g=c.getContext('2d');
 for(var i=0;i<=th;i+=u){var bb=Math.max(u,Math.round((th-i)*1.2));g.fillStyle=PAP.rand;g.fillRect(0,i,bb+2*u,u);g.fillStyle=PAP.papier;if(i<th)g.fillRect(u,i,bb,u)}
 return SPITZE[px]={c:c,w:c.width,h:c.height,u:u}}
// Spitze zeigt auf den Sprechenden (x), die Blase bleibt im Bild
function blaseMalen(g,B,x,y,W,H){var S=B.sp,bx=Math.round(Math.max(2,Math.min(W-B.w-2,x-S.w))),by=Math.round(Math.max(2,y-B.h-S.h+S.u)),sx=Math.round(Math.max(bx+2*B.u,Math.min(bx+B.w-S.w-2*B.u,x-S.u)));
 g.drawImage(B.c,bx,by);g.drawImage(S.c,sx,by+B.h-2*S.u);return{x:bx,y:by,w:B.w,h:B.h+S.h-2*S.u,spitze:sx}}
// Wie schnell läuft die Bühne gerade (Weltuhr gegen echte Uhr)? Damit erscheinen die Worte auch bei doppelter Geschwindigkeit rechtzeitig
function tempoMessen(t,a,nr,n){var k=a+':'+nr;if(!TEMPT||TEMPT.k!==k||n-TEMPT.n>3000||t<TEMPT.t)TEMPT={k:k,t:t,n:n};else if(n-TEMPT.n>700){var v=(t-TEMPT.t)*1000/(n-TEMPT.n);if(v>.05)TEMPO=Math.max(.5,Math.min(8,v));TEMPT={k:k,t:t,n:n}}}
function pxKarte(g){var c=g.canvas,f=c&&c.clientWidth?c.width/c.clientWidth:1;return Math.round(17*Math.max(1,Math.min(3,f)))}
// ── SPR7 (SPRECHBLASEN_FAHRPLAN.md): dieselben Zeilen als L4BLASE (ludus/sprechblase.js) über der Weltkarte: Umriss mit Zipfel am Kopf, Tonfall aus der Tonliste. Der Name steht golden darin.
// Weltpunkte der Blase = Kartenpunkte vor dem Zoom (Z = 1), so rechnen Karte und Blase mit derselben Kamera. Eine Zeile bleibt, bis die Bühne sie wegnimmt, auch wenn die Weltuhr steht.
// Notausschalter ?spr7=0, ?spr=0: Pergament wie bisher. First Person bleibt unverändert (Regel 26).
var NEUAUS=/[?&]spr7?=0(?![0-9])/.test(root.location&&root.location.search||''),NF=null,NZ={},NS_=0,TEMPO=1,TEMPT=null;
var TONFEST={'jubel.4':'schrei','coTot.0':'angst'};      // nur aus Namen gebaut, die Tonliste kann sie nicht nachschlagen (SPR5h)
function neuDa(cv){if(NEUAUS||!root.L4BLASE||!root.L4BLASE.flaeche||!cv||!cv.parentNode)return null;if(!NF||NF._cv()!==cv)NF=root.L4BLASE.flaeche(cv,{hindernis:'#vbMenuKnopf,#vbLudusKnopf:not([hidden]),#vbMenu:not([hidden]),#vbKarte:not([hidden])'});return NF}
// Scheitel im gemalten Bild: höchster Punkt der Pose, gemerkt je Blatt; bei Liegenden das Kopfende
function scheitel(B,M,sp,re){var K=B.sch||(B.sch={}),k=re+':'+sp;if(K[k])return K[k];for(var y=0;y<M.h;y++){var a=-1,b=-1;for(var x=0;x<M.w;x++)if(B.p64[(re*M.h+y)*B.w+sp*M.w+x]!==255){if(a<0)a=x;b=x}if(a>=0)return K[k]=[(a+b)/2+.5-M.ax,y-M.ay]}return K[k]=[0,-M.ay]}
function kopfOrt(e){var B=blatt(e.r,e.v,1),M=MASS[1];if(!B||!M)return[0,-20,4,4];if(e.pose==='l'){var re=e.re|0,l=scheitel(B,M,M.P.stehen,re);return[(re?1:-1)*(-l[1]-5),-9,5,4]}var s=scheitel(B,M,spalte(M.P,e),e.re|0);return[s[0],s[1],4,4]}
function neuRede(F,z,o,T,a,S){var key=a+':'+z.n,id=S.nr+'|'+z.k+'|'+z.i+'|'+z.t0,q=NZ[key];if(!q||q.id!==id){if(q&&q.h)q.h.zu();
  q=NZ[key]={id:id,o:o,h:null};var i=z.i,Z=zeilen(z.k),ton=TONFEST[z.k+'.'+(Z?i%Z.length:i)];q.h=root.L4BLASE.sag(function(){return q.o},T.s,{wo:F,ruf:true,halt:true,weit:true,unten:z.n<0,name:T.kopf,breit:300,ton:ton,ms:Math.max(600,(z.t1-Math.max(z.t0,S.t))*1000/TEMPO)})}
 q.o=o;q.da=NS_}
function neuEnde(alle){for(var k in NZ)if(alle||NZ[k].da!==NS_){if(NZ[k].h)NZ[k].h.zu();delete NZ[k]}}
// ── Faules Obst: Sorte, Abwurf auf den Rängen, Ziel auf der Bühne, fest aus der Nummer der Vorstellung ──
function zz(nr,i,q){var h=Math.imul((nr+1)|0,0x9e3779b1)^Math.imul(i+1,0x85ebca77)^Math.imul(q+1,0x51ed27);h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);return((h^h>>>15)>>>0)/4294967296}
function obst(t,erg,nr,n,st){var T_SHOW=tS(st),L=[];if(erg!==2||t<T_SHOW+1||t>=tE(st)-1.5)return L;var m=Math.min(OBST_MAX,3+(n>>2));
 for(var i=0;i<m;i++){var ab=T_SHOW+1+i*.2+zz(nr,i,0)*.15;if(t<ab)continue;var g=(t-ab)/FLUG,wi=(.15+zz(nr,i,1)*.7)*Math.PI,r=2.8+zz(nr,i,2)*2.2,za=3.6+zz(nr,i,3)*3.4,zb=5.72+zz(nr,i,4)*.75,s=i%3;
  if(g>=1){L.push({i:i,s:s,fleck:1,a:za,b:zb,z:BZ});continue}
  var a0=CA+Math.cos(wi)*r,b0=CB-Math.sin(wi)*r,z0=34+(r-2.6)/.215*6;L.push({i:i,s:s,fleck:0,a:a0+(za-a0)*g,b:b0+(zb-b0)*g,z:z0+(BZ-z0)*g+4*38*g*(1-g)})}
 return L}
// ── Blut (Rückmeldung Thomas 07.12.2026): je Toter Spritzer im Flug, die liegen bleiben, eine wachsende Lache, beim Hinausziehen eine Schleifspur; bei der Enthauptung
// fliegt der Kopf (Fassung 0 rollt er über den Bühnenrand in die Orchestra, 1 bleibt er liegen, 2 tritt ihn der Henker ins Publikum, das ihn behält). Fest aus Nummer der Vorstellung.
// Rückgabe [{g: tropfen|fleck|lache|schmier|kopf, a, b, z, s (Bildnummer), dreh (Kopf 0–3), r, v (Kopf: Rolle und Gesicht), boden (liegt flach)}]
function wo(S,t){var i=0;while(i<S.length-1&&S[i+1][0]<=t)i++;var p=S[i],q=S[i+1];if(p[3]==='x')return null;if(q&&(q[1]!==p[1]||q[2]!==p[2])){var g=(t-p[0])/(q[0]-p[0]);return[p[1]+(q[1]-p[1])*g,p[2]+(q[2]-p[2])*g]}return[p[1],p[2]]}
var TREFFER={execution:[['verurteilter',9.15]],comedy:[['dicker',5],['dicker',9]],tragedy:[['koenig',8.95],['rivale',6.35]]};      // Streiftreffer vor dem Ende: Probeschlag, Keule, Dolch
function blut(st,t,erg,nr,a){var L=[],T_SHOW=tS(st);if(BLUT_AUS||!(t>=0&&t<tE(st)))return L;var va=fassung(nr),B0=buch(st,t>=T_SHOW?erg|0:0,va,nr,a);
 (TREFFER[st]||[]).forEach(function(T,h){var th=T[1]+vS(st),F=B0.filter(function(x){return x.r===T[0]})[0],dt=t-th;if(!F||dt<0)return;var P=wo(F.s,th);      // N12i2c3: um V verschobenif(!P)return;
  for(var j=0;j<6;j++){var u=(dt-j*.04)/.4;if(u<0)continue;var w=zz(nr,h*9+j,15)*Math.PI*2,r=.15+zz(nr,h*9+j,16)*.5,za=P[0]+Math.cos(w)*r,zb=Math.min(TUER-.1,P[1]+Math.sin(w)*r*.55),z0=hoehe(P[1])+16;
   if(u>=1)L.push({g:'fleck',a:za,b:zb,z:hoehe(zb),s:(j+h)%3,boden:1});else L.push({g:'tropfen',a:P[0]+(za-P[0])*u,b:P[1]+(zb-P[1])*u,z:z0+(hoehe(zb)-z0)*u+12*4*u*(1-u),s:0})}});
 B0.forEach(function(F,n){var D=F.tod;if(!D||t<D.t-.05)return;var dt=t-D.t,kopf=D.art==='kopf',m=(kopf?18:10)+Math.floor(zz(nr,n,5)*10);
  for(var j=0;j<m;j++){var ab=j*.035,u=(dt-ab)/.45;if(u<0)continue;var w=zz(nr,n*40+j,6)*Math.PI*2,r=.2+zz(nr,n*40+j,7)*(kopf?1.5:1),za=D.a+Math.cos(w)*r,zb=Math.min(TUER-.1,D.b+Math.sin(w)*r*.55),
    z0=hoehe(D.b)+(kopf?12:8);if(u>=1){L.push({g:'fleck',a:za,b:zb,z:hoehe(zb),s:j%3,boden:1});continue}
   L.push({g:'tropfen',a:D.a+(za-D.a)*u,b:D.b+(zb-D.b)*u,z:z0+(hoehe(zb)-z0)*u+(14+zz(nr,n*40+j,8)*22)*4*u*(1-u),s:0})}
  if(dt>.2){var gr=dt<1.2?0:dt<3?1:(kopf||zz(nr,n,9)>.4?2:1);L.push({g:'lache',a:D.a,b:D.b,z:hoehe(D.b),s:gr,boden:1})}
  var P=wo(F.s,t);if(P&&Math.hypot(P[0]-D.a,P[1]-D.b)>.2){var d=Math.hypot(P[0]-D.a,P[1]-D.b),k=Math.floor(d/.22);for(var i=1;i<=k;i++){var f=i/(k+1);L.push({g:'schmier',a:D.a+(P[0]-D.a)*f,b:D.b+(P[1]-D.b)*f,z:hoehe(D.b+(P[1]-D.b)*f),s:i%2,boden:1})}}
  if(kopf){var v=F.v!=null?F.v:ROLLEN[F.r].v>1?((nr%ROLLEN[F.r].v)+ROLLEN[F.r].v)%ROLLEN[F.r].v:0,sd=zz(nr,n,10)<.5?-1:1,ka=D.a+sd*(.45+zz(nr,n,11)*.5),kb=Math.min(6.6,D.b+(zz(nr,n,12)-.5)*.35),K={g:'kopf',r:F.r,v:v};
   var u2=Math.min(1,dt/.55);if(u2<1){K.a=D.a+(ka-D.a)*u2;K.b=D.b+(kb-D.b)*u2;K.z=hoehe(D.b)+12+(hoehe(kb)-hoehe(D.b)-12)*u2+22*4*u2*(1-u2);K.dreh=Math.floor(dt/.12)&3;L.push(K);return}
   K.a=ka;K.b=kb;K.z=hoehe(kb);K.dreh=sd>0?1:3;
   if(va===0&&dt>1.6){var u3=Math.min(1,(dt-1.6)/1.4),b3=kb+(4.9-kb)*u3;K.a=ka+(CA-ka)*.15*u3;K.b=b3;K.z=hoehe(b3);K.dreh=Math.floor(u3*7)&3}      // rollt über den Bühnenrand in die Orchestra
   else if(va===2&&t>T_SHOW-3){var u4=(t-(T_SHOW-3))/1.1,wi=(.25+zz(nr,n,13)*.5)*Math.PI,rr=3+zz(nr,n,14)*2.3,ta=CA+Math.cos(wi)*rr,tb=CB-Math.sin(wi)*rr,tz=34+(rr-2.6)/.215*6;
    if(u4>=2)return;if(u4>=1){K.a=ta;K.b=tb;K.z=tz;K.dreh=0}else{K.a=ka+(ta-ka)*u4;K.b=kb+(tb-kb)*u4;K.z=hoehe(kb)+(tz-hoehe(kb))*u4+60*4*u4*(1-u4);K.dreh=Math.floor(u4*9)&3}}      // ins Publikum getreten; nach einer Sekunde hat es jemand eingesteckt
   L.push(K)}});
 return L}
// ── Lage im Bild: Bauplan (quer a, tief b, Tor bei b = 9) → Felder der Lage (wie theatergaeste.js feldLokal) ──
function lokal(d,a,b){return d===0?[a,b]:d===1?[b,a]:d===2?[a,9-b]:[9-b,a]}
function dreh(d,da,db){return d===0?[da,db]:d===1?[db,da]:d===2?[da,-db]:[-db,da]}
// Karte: vorn (d 0, 1) verdeckt das Bühnenhaus, hinten (d 2, 3) die rechten Ränge und die Außenwand: Sichtstrahl (je Feld 32 Kartenpunkte höher) gegen den Bauplan
function verdeckt(d,a,b,z){var vb=d<2?1:-1;for(var t=.15;t<3.4;t+=.15){var A=a+t,B=b+vb*t,h=z+6+32*t;if(d<2){if(B>=6.6&&B<=8.85&&A>=.2&&A<=11.8&&h<112)return true}
  else if(B<CB){var r=Math.hypot(A-CA,B-CB),o=r>5.6?0:r>=5.3?92:r>2.6?16+Math.floor((r-2.6)/.215)*6:4;if(h<o)return true}}return false}
// ── Hauptkern: Frage, Blätter, Zeichnen ──
var O=null, LA=null, D=null, DNR={}, sichtT=0, fragt=false, letzt=0, BL=new Map(), WUNSCH={}, WART=false, fehler=0, MASS={}, FR=null, LISTE=[], mess={ms:0,max:0,auftraege:0};
function TS(){return root.AT3THEATERSHOW}
function bauten(){var S=root.AT3SPIEL,k=S&&S.komplett,L=[];if(k&&k.bauten)k.bauten.forEach(function(b,a){if(b.id==='park-theatre'&&b.fertig&&L.length<4)L.push({b:b,a:a,x:k.x0+b.x,y:k.y0+b.y,d:b.dreh&3})});return L}
function fragen(){if(fragt||!O.kern||!O.kern.leute)return;fragt=true;letzt=Date.now();
 O.skript('theatershow.js','AT3THEATERSHOW').then(function(){return(root.AT3SPIEL.showFrage||O.kern.leute)({frage:'show'})}).then(function(d){fragt=false;D={};if(d&&d.show&&d.show.seed!=null)SEED=d.show.seed>>>0;(d&&d.show&&d.show.th||[]).forEach(function(x){var wn=x.nr;if(LA)x.nr=TS().lauf(LA.tick(),x.a,x.o).nr;D[x.a]=x;if(x.fw&&wn!=null)gastAuf(x.a,wn,x.fw)});if(LA)LA.plan()},function(e){fragt=false;console.warn('Bühne:',e)})}
// N12i2c2: echter Gast als Freiwilliger. Weg vom Platz (1/16 Feld der Lage, theatergaeste.js) in den Bauplan der Bühne (quer a, tief b) umrechnen; dort, wo die Karte den Gast zeigte
// (Bauplan wie die Sitzplätze aus tools/at3-theater.py; GAST_VERSATZ = ½ Feld wie die Karte die Gäste zeichnet, 0 = genau auf dem Platz im Bild). Name und Herkunft wie beim Antippen des Gasts (Crowd Ledger, crowdledger.js teil 'gast'; herrscher.js Namen).
var SEED=null, GAST_VERSATZ=0;
function zurueck(d,X,Y){return d===0?[X,Y]:d===1?[Y,X]:d===2?[X,9-Y]:[Y,9-X]}
function gastAuf(a,nr,fw){var key=a+':'+nr,alt=GI[key];if(alt&&alt.kenn===fw.kenn)return;var T=bauten().filter(function(x){return x.a===a})[0],d=fw.d!=null?fw.d:T?T.d:0;
 var ux=T&&GAST_VERSATZ&&!(T.b.w&1)?.5:0,uy=T&&GAST_VERSATZ&&!(T.b.h&1)?.5:0,P=(fw.W||[]).map(function(p){var q=zurueck(d,p[0]/16-ux,p[1]/16-uy);return[q[0],q[1],p[2]]});if(P.length)P[P.length-1][2]=OZ;
 GI[key]={kenn:fw.kenn,typ:SEED!=null&&fw.typ!=null?fw.typ:null,pfad:P.length>1?P:null,sig:fw.kenn+'/'+(fw.s|0)+(fw.ueb?'/u':''),ueb:fw.ueb?1:0};      // B19: ueb = überlebt (Holzbeil)var K=Object.keys(GI);if(K.length>8)delete GI[K[0]];
 if(fw.name){GAST[key]={name:fw.name,ort:fw.ort||gast(a,nr).ort};return}
 if(!O||!O.kern||!O.kern.leute)return;if(!GNAME[fw.kenn]){GNAME[fw.kenn]=Promise.all([O.skript?O.skript('herrscher.js','AT3HERRSCHER').catch(function(){return null}):null,O.kern.leute({frage:'ledger',teil:'gast',kenn:fw.kenn})]).then(function(r){
   var g=r[1]&&r[1].gast,H=root.AT3HERRSCHER;return g&&g.p&&H&&H.name?{name:H.name(g.p),ort:g.ort||''}:null}).catch(function(){return null});var GK=Object.keys(GNAME);if(GK.length>16)delete GNAME[GK[0]]}
 GNAME[fw.kenn].then(function(n){if(n&&GI[key]&&GI[key].kenn===fw.kenn){GAST[key]={name:n.name,ort:n.ort||gast(a,nr).ort};if(LA)LA.plan()}})}
function takt(){if(AUS)return;if(Date.now()-sichtT>2500)neuEnde(true);if(!bauten().length){D=null;return}var nah=Date.now()-sichtT<6000;if(Date.now()-letzt>=(nah?950:4950))fragen();if(nah&&LA&&D&&bauten().some(function(T){return stand(T,LA.tick())}))LA.plan()}
// Stand eines Theaters zur Weltuhr: {st, t, erg, nr, n} oder null (Einlass, Pause). Reaktion nur aus einer Antwort derselben Phase
function stand(T,tick){var S=TS(),x=D&&D[T.a];if(!S||!x)return null;var L=S.lauf(tick,T.a,x.o);if(L.ph<S.EINLASS)return null;var M=DNR[T.a];
 if(!M||M.nr!==L.nr)M=DNR[T.a]={nr:L.nr,st:null,n:0,erg:0};      // neue Vorstellung: nichts von der letzten übernehmen
 if(x.nr==null||x.nr===L.nr){M.st=x.st;M.n=x.n;if(x.erg&&L.ph>=S.EINLASS+tS(x.st)*20)M.erg=x.erg}      // nur Antworten, die in dieser Vorstellung kamen
 var t=(L.ph-S.EINLASS)/20;return M.st&&t<tE(M.st)?{st:M.st,t:t,erg:M.erg,nr:L.nr,n:M.n,a:T.a}:null}
function farben(){var S=root.AT3_64;return S.PALETTEN[S.PALETTE].farben.map(function(f){return S.farbe(f)})}
function leinwand(w,h,px){var P=farben(),c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
 for(var i=0;i<px.length;i++){var n=px[i];if(n===255)continue;d[i*4]=P[n][0];d[i*4+1]=P[n][1];d[i*4+2]=P[n][2];d[i*4+3]=255}x.putImageData(im,0,0);return c}
// Blätter: Schlüssel rolle:gesicht:stufe (1, 2, 4). Fehlende kommen einzeln je Stufe vom Kampfkern, erst das Kartenblatt
function blatt(r,v,s){var k=r+':'+v+':'+s,B=BL.get(k);if(B){B.zu=Date.now();return B}if(!WUNSCH[k])WUNSCH[k]=1;return null}
function bestellen(){if(WART||fehler>=3||!O||!O.anschluss)return;var K=Object.keys(WUNSCH);if(!K.length)return;K.sort(function(x,y){return x.split(':')[2]-y.split(':')[2]});var s=+K[0].split(':')[2],n=s===1?6:s===2?2:1;
 K=K.filter(function(k){return +k.split(':')[2]===s});var BT=K.filter(function(k){return +k.split(':')[1]>=100});      // N12i2c2: Gast als Freiwilliger = Blatt seines Besuchertyps (wie auf der Karte, figurbild.js btypen)
 if(BT.length&&SEED==null){BT.forEach(function(k){delete WUNSCH[k]});K=K.filter(function(k){return +k.split(':')[1]<100});BT=[]}if(!K.length)return;
 K=(BT.length?BT:K.filter(function(k){return +k.split(':')[1]<100})).slice(0,n);WART=true;mess.auftraege++;var bt=BT.length>0;
 var gs=bt?null:K.map(function(k,i){var q=k.split(':');return{pid:i,g:figur(q[0],+q[1]),haltung:ROLLEN[q[0]].h}}),ty=bt?K.map(function(k){return +k.split(':')[1]-100}):null;
 O.anschluss().then(function(KA){var w=bt?{btypen:ty,bseed:SEED,lasten:false}:{gs:gs,lasten:false};if(s>1)w.stufe=s;return s===1?KA.kfiguren(w,'',O.V):KA.knah(w,'',O.V)}).then(function(R){var P={};R.posen.forEach(function(p){P[p.id]=p.ab});var M={w:R.fw,h:R.fh,ax:R.ax,ay:R.ay,P:P};if(!bt||!MASS[s])MASS[s]=M;else if(MASS[s].w!==M.w||MASS[s].h!==M.h)mess.massFehler=(mess.massFehler|0)+1;
  R.blaetter.forEach(function(b){var k=bt?K[ty.indexOf(b.pid)]:K[b.pid];if(!k)return;delete WUNSCH[k];BL.set(k,{w:b.w,p64:b.p64,c:leinwand(b.w,b.h,b.p64),zu:Date.now(),lie:{},fp:{}})});raeumen();fehler=0},function(e){fehler++;console.warn('Bühnenfiguren:',e)}).then(function(){WART=false;if(LA)LA.plan();if(Object.keys(WUNSCH).length)setTimeout(bestellen,60)})}
// Speicher: höchstens 12 Nahblätter (2×) und 6 (4×); raus kommt, was am längsten nicht im Bild war
function raeumen(){[[2,12],[4,6],[1,24]].forEach(function(q){var L=[];BL.forEach(function(B,k){if(k.slice(-1)===String(q[0]))L.push([B.zu,k])});L.sort(function(a,b){return a[0]-b[0]});while(L.length>q[1])BL.delete(L.shift()[1])})}
function spalte(P,e){return e.pose==='g'?P.gehen+e.f:e.pose==='w'?P.arbeiten+e.f:e.pose==='u'&&P.umschauen!=null?P.umschauen+e.f:e.pose==='h'&&P.ausruhen!=null?P.ausruhen:P.stehen}
function ausschnitt(B,M,sp,re){var px=new Uint8Array(M.w*M.h);for(var y=0;y<M.h;y++)for(var x=0;x<M.w;x++)px[y*M.w+x]=B.p64[(re*M.h+y)*B.w+sp*M.w+x];return px}
// Liegend: Standbild um 90° auf den Rücken gedreht, Anker = Mitte der Unterkante
function liegt(B,M,re,kl){var lk=re+(kl?'k':'');if(B.lie[lk])return B.lie[lk];var q=ausschnitt(B,M,M.P.stehen,re),w=M.h,h=M.w,px=new Uint8Array(w*h).fill(255),u=0,KQ=kl?kopfMass(B,M,re):null,rot=kl?blutBilder().N.d:0;
 for(var y=0;y<M.h;y++)for(var x=0;x<M.w;x++){var n=q[y*M.w+x];if(n===255)continue;if(KQ){if(y<=KQ.top+KQ.hr)continue;if(y===KQ.top+KQ.hr+1)n=rot}var X=re?M.h-1-y:y,Y=re?x:M.w-1-x;px[Y*w+X]=n;if(Y>u)u=Y}      // Reihe 0 (Blick rechts) fällt mit dem Kopf nach links
 return B.lie[lk]={w:w,h:h,ax:w>>1,ay:u,px:px,c:leinwand(w,h,px)}}
// ── Obstbilder: Apfel, Kohlkopf, Feige, je mit Fleck (kleine Zeichnung, ein Zeichen = ein Bildpunkt) ──
var OB={a:'#b8332a',A:'#e0654a',b:'#5f7f35',B:'#9db85a',c:'#4a2c52',C:'#7d5288',k:'#4a3018',m:'#d9c37a'};
var OZEICH=[[['..k..','.aAa.','aAaaa','aaaaa','.aaa.'],['..a.m...','.aAaaa.a','a.aamaa.','..aa.a..']],[['.bBb.','bBBbb','BbBBb','bBbbb','.bbb.'],['..B.b...','bBbbBb.b','.bBmbbB.','b..bb...']],[['.k..','.cC.','cCcc','cccc','.cc.'],['...c....','.cCmcc.c','c.cccmc.','...cc...']]];
function fruechte(){if(FR)return FR;var S=root.AT3_64,N={};Object.keys(OB).forEach(function(k){var h=OB[k];N[k]=S.naechste(parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),S.PALETTE)});
 return FR=OZEICH.map(function(P,s){return P.map(function(Z,f){var w=Z[0].length,h=Z.length,px=new Uint8Array(w*h).fill(255);Z.forEach(function(z,y){for(var x=0;x<w;x++)if(N[z[x]]!=null)px[y*w+x]=N[z[x]]});return{w:w,h:h,ax:w>>1,ay:f?h>>1:h-1,px:px,k:'thobst'+s+f,c:leinwand(w,h,px)}})})}
// ── Blutbilder (vorgezeichnet, AT3-Palette): Tropfen, 3 Spritzer, 2 Schleifspuren, 3 Lachen mit ausgefranstem Rand (fest gewürfelt), dunkel innen, hell am Glanzpunkt ──
var BF={d:'#4a0c0c',m:'#7e1714',h:'#b02a22',l:'#d0483a'},BB=null;
var BZEICH={tropfen:[['h','m']],fleck:[['.m.','mdm'],['m.m','.dm'],['dm.','.mh']],schmier:[['mmd.','.mmm'],['.dmm','mm..']]};
function lacheZ(w,h,sd){var Z=[];for(var y=0;y<h;y++){var z='';for(var x=0;x<w;x++){var dx=(x-(w-1)/2)/(w/2),dy=(y-(h-1)/2)/(h/2),r=dx*dx+dy*dy,q=zz(sd,x,y);
  z+=r<.35?(x===((w/3)|0)&&y===((h/3)|0)?'l':'d'):r<.75+q*.3?(q<.2?'h':'m'):r<1.15&&q>.55?'m':'.'}Z.push(z)}return Z}
function blutBilder(){if(BB)return BB;var S=root.AT3_64,N={};Object.keys(BF).forEach(function(k){var h=BF[k];N[k]=S.naechste(parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),S.PALETTE)});
 var Z=Object.assign({lache:[lacheZ(7,3,1),lacheZ(12,5,2),lacheZ(17,7,3)]},BZEICH);BB={};
 Object.keys(Z).forEach(function(g){BB[g]=Z[g].map(function(P,s){var w=P[0].length,h=P.length,px=new Uint8Array(w*h).fill(255);P.forEach(function(z,y){for(var x=0;x<w;x++)if(N[z[x]]!=null)px[y*w+x]=N[z[x]]});
  return{w:w,h:h,ax:w>>1,ay:g==='tropfen'?h-1:h>>1,px:px,k:'throt'+g+s,c:leinwand(w,h,px)}})});BB.N=N;return BB}
// Kopf aus dem Standbild geschnitten (oberste ~17 % der Figur, Halsschnitt rot), in vier Drehungen; ohne Kopf: dieselben Zeilen fehlen im liegenden Bild
function kopfMass(B,M,re){var k='km'+re;if(B[k])return B[k];var q=ausschnitt(B,M,M.P.stehen,re),top=M.h;for(var y=0;y<M.h&&top===M.h;y++)for(var x=0;x<M.w;x++)if(q[y*M.w+x]!==255){top=y;break}
 return B[k]={q:q,top:top,hr:Math.max(2,Math.round((M.ay-top)*.17))}}
function kopf(B,M,re,dr){var K=B.kopf||(B.kopf={}),k=re+':'+dr;if(K[k])return K[k];var Q=kopfMass(B,M,re),x0=M.w,x1=-1,blut=blutBilder().N.m;
 for(var y=Q.top;y<=Q.top+Q.hr;y++)for(var x=0;x<M.w;x++)if(Q.q[y*M.w+x]!==255){if(x<x0)x0=x;if(x>x1)x1=x}
 var w=Math.max(1,x1-x0+1),h=Q.hr+1,px=new Uint8Array(w*h).fill(255);for(y=0;y<h;y++)for(x=0;x<w;x++){var n=Q.q[(Q.top+y)*M.w+x0+x];if(n!==255)px[y*w+x]=y===h-1?blut:n}
 for(var i=0;i<dr;i++){var p2=new Uint8Array(w*h);for(y=0;y<h;y++)for(x=0;x<w;x++)p2[x*h+(h-1-y)]=px[y*w+x];px=p2;var t=w;w=h;h=t}      // je 90° im Uhrzeigersinn
 return K[k]={w:w,h:h,ax:w>>1,ay:h-1,px:px,k:'thkopf'+re+dr,c:leinwand(w,h,px)}}
// Karte (weltkarte.js je Bild): true = auf einer Bühne im Bild bewegt sich etwas
function malen(A,CX,CY,Z,W,H){LA=A;LISTE=[];if(AUS||!D||!TS()){neuEnde(true);return false}NS_++;var NB=BLASEN_AUS?null:neuDa(A.cv||A.g.canvas),t0=performance.now(),cam=A.cam(),tk=A.tick(),g=A.g,geht=false,nS=cam.nah&&cam.lod===0?(cam.nah===2?4:2):1;
 bauten().forEach(function(T){var m=lokal(T.d,CA,CB),X=T.x+m[0],Y=T.y+m[1];X+=Math.round((cam.x-X)/A.WX)*A.WX;var bx=((X-Y)*32-CX)/Z+W/2,by=((X+Y)*16-cam.z*8-CY)/Z+H/2,rr=260/Z;if(bx<-rr||bx>W+rr||by<-rr||by>H+rr)return;      // Bühne nicht im Bild: nichts rechnen
  sichtT=Date.now();var S=stand(T,tk);if(!S)return;geht=true;var T0a=T.a;var hb=A.hoeheBei(A.umX(Math.floor(T.x+(T.b.w>>1))),Math.floor(T.y+(T.b.h>>1)));if(hb==null)hb=cam.z;
  var ux=T.b.w&1?0:.5,uy=T.b.h&1?0:.5;      // das Ganzbild steht auf der Mitte seines Ankerfelds: bei gerader Breite ½ Feld weiter (wie rennhunde.js)
  function ort(e){var l=lokal(T.d,e.a,e.b),x=T.x+l[0]+ux,y=T.y+l[1]+uy;x+=Math.round((cam.x-x)/A.WX)*A.WX;return[((x-y)*32-CX)/Z+W/2,((x+y)*16-hb*8-e.z-CY)/Z+H/2,x+y]}
  var L=obst(S.t,S.erg,S.nr,S.n,S.st).map(function(e){e.ob=1;return e}).concat(blut(S.st,S.t,S.erg,S.nr,S.a).map(function(e){e.bl=1;return e}),szene(S.st,S.t,S.erg,S.nr,S.a));
  L.forEach(function(e){e.o=ort(e);e.q=e.bl?(e.boden?-2e6+(e.g==='lache'?0:e.g==='schmier'?1e5:2e5)+e.o[2]:e.o[2]+1):e.ob?(e.fleck?-1e6:e.o[2]+2):e.pose==='l'?e.o[2]-5:e.o[2]});L.sort(function(p,q){return p.q-q.q});
  L.forEach(function(e){if(verdeckt(T.d,e.a,e.b,e.z))return;      // N12i2c2: auch auf den Rängen: hinter dem Rand der Cavea nicht zu sehen (wie im Bild)
  var sx=e.o[0],sy=e.o[1];if(sx<-60||sx>W+60||sy<-60||sy>H+90)return;
   if(e.bl&&e.g!=='kopf'){var I2=blutBilder()[e.g][e.s];g.drawImage(I2.c,Math.round(sx-I2.ax/Z),Math.round(sy-I2.ay/Z),Math.max(1,Math.round(I2.w/Z)),Math.max(1,Math.round(I2.h/Z)));LISTE.push({blut:e.g,sx:sx,sy:sy});return}
   if(e.bl){var KB=blatt(e.r,e.v,1),Kh=KB&&MASS[1]?kopf(KB,MASS[1],0,e.dreh|0):null;LISTE.push({kopf:e.r,sx:sx,sy:sy});if(Kh)g.drawImage(Kh.c,Math.round(sx-Kh.ax/Z),Math.round(sy-Kh.ay/Z),Math.max(1,Math.round(Kh.w/Z)),Math.max(1,Math.round(Kh.h/Z)));return}
   if(e.ob){var F=fruechte()[e.s][e.fleck];g.drawImage(F.c,Math.round(sx-F.ax/Z),Math.round(sy-F.ay/Z),Math.max(1,Math.round(F.w/Z)),Math.max(1,Math.round(F.h/Z)));LISTE.push({obst:e.s,fleck:e.fleck,sx:sx,sy:sy});return}
   var h=dreh(T.d,e.da,e.db),re=h[0]-h[1]>=0?0:1,B1=blatt(e.r,e.v,1),s=1,B=B1;if(nS>1&&B1){var Q=blatt(e.r,e.v,nS);if(Q){B=Q;s=nS}else if(nS===4&&(Q=BL.get(e.r+':'+e.v+':2'))){B=Q;s=2}}
   e.re=re;LISTE.push({r:e.r,v:e.v,pose:e.pose,sx:sx,sy:sy,a:e.a,b:e.b,s:B?s:0});
   e.top=sy-(B?MASS[s].ay*(s===1?1/Z:1/(Z*s)):20/Z);e.sicht=1;      // N12i2c1: Scheitel für die Sprechblase
   if(!B){g.fillStyle='#3e3934';g.fillRect(Math.round(sx-3/Z),Math.round(sy-(e.pose==='l'?5:20)/Z),Math.max(2,Math.round(6/Z)),Math.max(2,Math.round((e.pose==='l'?5:20)/Z)));return}
   var M=MASS[s],k=s===1?1/Z:1/(Z*s);      // Nahblatt: ein Blattpunkt = ein Bildpunkt bei 2× bzw. 4×
   if(e.pose==='l'){var I=liegt(B,M,re,e.kl);g.drawImage(I.c,Math.round(sx-I.ax*k),Math.round(sy-(I.ay-2*s)*k),Math.max(1,Math.round(I.w*k)),Math.max(1,Math.round(I.h*k)));return}
   g.drawImage(B.c,spalte(M.P,e)*M.w,re*M.h,M.w,M.h,Math.round(sx-M.ax*k),Math.round(sy-M.ay*k),Math.max(1,Math.round(M.w*k)),Math.max(1,Math.round(M.h*k)))});
  if(NB){tempoMessen(S.t,T.a,S.nr,t0);if(!BLASEN_AUS)rede(S.st,S.t,S.erg,S.nr,S.a).forEach(function(z){var e=z.n<0?null:L.filter(function(x){return x.r&&!x.bl&&!x.ob&&x.n===z.n&&x.sicht})[0],T1=(e||z.n<0)&&text(z,T0a,S.nr);if(!T1)return;
    var p=e?e.o:PUB(ort).o,q=e?kopfOrt(e):[0,-6,14,5];neuRede(NB,z,{x:(p[0]-W/2)*Z+CX+q[0],y:(p[1]-H/2)*Z+CY+q[1],welt:true,rx:q[2],ry:q[3]},T1,T0a,S);LISTE.push({blase:z.k,sprecher:z.r,i:z.i,text:T1.s,sx:p[0],sy:p[1],neu:1})});return}
  // N12i2c1: Sprechblasen über den Sprechenden, nur wenn die Figur zu sehen ist (verdeckt das Bühnenhaus sie, auch die Blase)
  if(!BLASEN_AUS)rede(S.st,S.t,S.erg,S.nr,S.a).forEach(function(z){var e=z.n<0?PUB(ort):L.filter(function(x){return x.r&&!x.bl&&!x.ob&&x.n===z.n&&x.sicht})[0],T=e&&text(z,T0a,S.nr);if(!T)return;
   var Bl=blase(T,A.blasePx||pxKarte(g));if(Bl){var r=blaseMalen(g,Bl,e.o[0],e.top-2/Z,W,H);LISTE.push({blase:z.k,sprecher:z.r,i:z.i,text:T.s,sx:r.x,sy:r.y,w:r.w,h:r.h})}})});
 if(NB){neuEnde();var fak=NB._cv(),dp=W/(fak&&fak.clientWidth||W);NB.bild(t0,{ox:W/2-CX/Z,oy:H/2-CY/Z,s:1/Z,dpr:dp,cw:W/dp,ch:H/dp})}
 bestellen();mess.ms=performance.now()-t0;if(mess.ms>mess.max)mess.max=mess.ms;return geht}
// First Person (weltkarte.js bewegte → fpspiel.js): je Figur und Frucht Ort, Höhe in Feldern über dem Grund und nb(Kamera, x, y) = Bild in Farbnummern
function fp(A){LA=A;var aus=[];if(AUS||!D||!TS())return aus;var tk=A.tick();bauten().forEach(function(T){sichtT=Date.now();var S=stand(T,tk);if(!S)return;var K={art:['theater-vorn','theater-vorn-i','theater-hinten','theater-hinten-i'][T.d],info:{kb:1,id:'park-theatre'}};
  var RD={};if(!BLASEN_AUS)rede(S.st,S.t,S.erg,S.nr,S.a).forEach(function(z){var tx=text(z,T.a,S.nr);if(tx)RD[z.n]={k:z.k,i:z.i,T:tx}});      // N12i2c1: wer spricht, trägt seine Zeile mit (fpBlasen)
  szene(S.st,S.t,S.erg,S.nr,S.a).forEach(function(e){var l=lokal(T.d,e.a,e.b),h=dreh(T.d,e.da,e.db);aus.push({art:'besucher',typ:'buehne',id:T.a+':'+e.n,x:T.x+l[0],y:T.y+l[1],dir:0,geht:true,dz:e.z/32,hx:h[0],hy:h[1],karte:K,rede:RD[e.n]||null,nb:function(c){return fpBild(e,h,c)}})});
  if(RD[-1]){var lp=lokal(T.d,CA,PUB_B);aus.push({art:'besucher',typ:'buehne',id:T.a+':pub',x:T.x+lp[0],y:T.y+lp[1],dir:0,geht:false,dz:PUB_Z/32,hx:1,hy:0,karte:K,rede:RD[-1],nb:function(){return LEER}})}      // N12i2c2: Lachen von den Rängen
  blut(S.st,S.t,S.erg,S.nr,S.a).forEach(function(e,i){var l=lokal(T.d,e.a,e.b);aus.push({art:'besucher',typ:'buehne',id:T.a+':b'+i,x:T.x+l[0],y:T.y+l[1],dir:0,geht:!e.boden,dz:e.z/32,hx:1,hy:0,karte:K,nb:function(){if(e.g!=='kopf')return blutBilder()[e.g][e.s];var KB=blatt(e.r,e.v,1);return KB&&MASS[1]?kopf(KB,MASS[1],0,e.dreh|0):null}})});
  obst(S.t,S.erg,S.nr,S.n,S.st).forEach(function(e){var l=lokal(T.d,e.a,e.b);aus.push({art:'besucher',typ:'buehne',id:T.a+':o'+e.i,x:T.x+l[0],y:T.y+l[1],dir:0,geht:true,dz:e.z/32,hx:1,hy:0,karte:K,nb:function(){return fruechte()[e.s][e.fleck]}})})});bestellen();return aus}
function fpBild(e,h,c){var B=blatt(e.r,e.v,1),M=MASS[1];if(!B||!M)return null;var re=-h[0]*Math.sin(c.a)+h[1]*Math.cos(c.a)>=0?0:1,sp=e.pose==='l'?-1:spalte(M.P,e),k=re+':'+sp;if(B.fp[k])return B.fp[k];
 if(sp<0){var I=liegt(B,M,re,e.kl);k+=e.kl?'k':'';return B.fp[k]||(B.fp[k]={w:I.w,h:I.h,ax:I.ax,ay:I.ay,px:I.px,k:'thb'+e.r+e.v+k})}
 return B.fp[k]={w:M.w,h:M.h,ax:M.ax,ay:M.ay,px:ausschnitt(B,M,sp,re),k:'thb'+e.r+e.v+k}}
function start(o){if(AUS||O)return;O=o;if(typeof fetch==='function')fetch('sprache/theaterbuehne-en.json?v='+(o.V||'')).then(function(r){return r.json()}).then(texte,function(e){console.warn('Bühne Texte:',e)});if(o.karte&&o.karte.buehne)o.karte.buehne({malen:malen,fp:fp});setInterval(takt,1000);takt()}      // N12i2c1: Texte der Sprechblasen
// First Person (fpspiel.js nach jedem Bild): Blasen auf einer eigenen Leinwand über dem kleinen Bild (cv), in Bildschirmauflösung, nur über Sprechenden, die zu sehen sind (treffer)
var FPL=null, FPLISTE=[];
function fpBlasen(cv,treffer){FPLISTE=[];var R=(treffer||[]).filter(function(t){return t.o&&t.o.rede});if(!R.length&&!FPL)return;
 if(!FPL){FPL=document.createElement('canvas');FPL.style.cssText='position:absolute;pointer-events:none;image-rendering:pixelated;z-index:2';var P=cv.parentNode;if(getComputedStyle(P).position==='static')P.style.position='relative';P.appendChild(FPL)}
 var cw=cv.clientWidth,ch=cv.clientHeight,dp=Math.min(3,root.devicePixelRatio||1),W=Math.round(cw*dp),H=Math.round(ch*dp);FPL.style.left=cv.offsetLeft+'px';FPL.style.top=cv.offsetTop+'px';FPL.style.width=cw+'px';FPL.style.height=ch+'px';
 if(FPL.width!==W||FPL.height!==H){FPL.width=W;FPL.height=H}var g=FPL.getContext('2d');g.clearRect(0,0,W,H);if(!R.length||!cw)return;var fx=W/cv.width,fy=H/cv.height,px=Math.round(17*dp);
 R.sort(function(a,b){return b.d-a.d}).forEach(function(t){var B=blase(t.o.rede.T,px);if(!B)return;var r=blaseMalen(g,B,(t.x0+t.x1)/2*fx,t.y0*fy-2*dp,W,H);FPLISTE.push({blase:t.o.rede.k,text:t.o.rede.T.s,x:r.x/W,y:r.y/H,w:r.w/W,h:r.h/H})})}
var API={gastAuf:gastAuf,GI:GI,AUF:AUF,schritte:schritte,wahl:wahl,PUB_B:PUB_B,seed:function(x){if(x!==undefined)SEED=x;return SEED},rede:rede,texte:texte,text:text,gast:gast,GAST:GAST,ABLAUF:ABLAUF,SHOW_S:SHOW_S,c3:c3,V:vS,ablauf:ablauf,dialogEnde:dialogEnde,finaleBeginn:finaleBeginn,kurzSpaet:kurzSpaet,tS:tS,tE:tE,SCHLUSS:SCHLUSS,fpBlasen:fpBlasen,start:start,szene:szene,obst:obst,blut:blut,fassung:fassung,verdeckt:verdeckt,lokal:lokal,figur:figur,stand:stand,buch:buch,ROLLEN:ROLLEN,STUECK:STUECK,T_SHOW:T_SHOW,T_REAKT:T_REAKT,T_ENDE:T_ENDE,OBST_MAX:OBST_MAX,TUER:TUER,
 aus:function(){return AUS},zustand:function(){return{fpListe:FPLISTE,blasen:BLASEN.size,messBlasen:MESS_B,texte:!!TX,d:D,liste:LISTE,blaetter:Array.from(BL.keys()),wunsch:Object.keys(WUNSCH),fehler:fehler,mess:mess}}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3THEATERBUEHNE=API;
})(typeof self!=='undefined'?self:this);
