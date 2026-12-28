// WAS DIE DATEI TUT: Hunde fangen (AT3 Schritt N10c2b2c, Regel 24: Tiere nur fangen, nie kaufen). Hundefang aus 1.0 (hundefang.js, nur gelesen und übernommen):
// Septimus Rabies, der Hundsgraf, steht mit seinem Karren am Zwinger. Täglich fünf Gerüchte mit 1–5 Totenköpfen, ein Fang je Spieltag. Trupp aus den eigenen
// Gladiatoren: ein unbewaffneter Lockvogel (wird vorgeschickt) und bis zu zwei Kämpfer. Hundebuch mit Rasse und Werten aus der 1.0-Erzeugung (Kampfkern).
// Gekämpft wird im Kampfkern (unveränderte 1.0-Logik, Mann gegen Hund wie die Hatz); Wunden und Tod der Gladiatoren zählen wie im Arenakampf.
// Fang wie 1.0: liegt der Hund am Ende tot, ist er mit Glück nur bewusstlos (stumpf 75 %, sonst 40 %, verblutet 20 %); unterwirft er sich, hält ihn ein Netz sicher,
// sonst reißt er sich zur Hälfte los. Gefangene Hunde kommen in den Zwinger (z.dwi.zw, höchstens 6) und laufen danach in der Hatz mit.
// Zwei Teile in einer Datei wie hatzzug.js:
// 1) Weltkern (über gladiatoren.js, Spielstand z.gla.fang): Aufträge des Tags (fest aus Welt-Seed und Spieltag, nichts gespeichert), Befehl „fangErgebnis“
//    (genau einmal je Spieltag: Datenstand gv muss passen, Zwinger steht, Meute daheim, Gladiatoren nicht unterwegs; Wunden zurück wie arena.js, Hund in den Zwinger).
// 2) Hauptkern: Karren am Zwinger (Auftragsbrett, Hundebuch, Trupp, Kampf „nur Ergebnis“, Bericht). Texte englisch (sprache/hundefang-en.json).
// Kosten: nur auf Knopfdruck (ein Kampf mit höchstens 3 Menschen und 1 Hund), Weltkern rechnet die fünf Aufträge in µs; nichts je Tick, nichts je Weltgröße.
// Notausschalter ?n10c2b2c=0 (kein Karren, kein Befehl); ?n10c2b2=0 schaltet mit dem Zwinger auch den Fang ab.
// TF9 (TIERFANG_FAHRPLAN.md): „Take a look first“ öffnet das Kampffenster mit Fernrohr und Kampf (fangkampf.js) auf dem Platz des Gerüchts (Gasse, Markt, Dorf, Hof, Friedhof). Wer den Hund laufen
// lässt, behält den Tagesfang. „Just the result“ rechnet wie vorher. Geladen wird erst beim Antippen. Notausschalter ?tf9=0 (auch ?tf=0, ?tf1=0, ?tf2=0, ?tf4=0, ?tf4b=0): nur Ergebnis.
(function(root){
'use strict';
function SMH(z,id){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilft(z,id)}      // WS9b: wer Grom in der Schmiede hilft, ist nicht frei
var AUS=!!(root.location&&/[?&](n10c2b2c|n10c2b2|n10c2b|n10c2|hundeHetzen)=0/.test(root.location.search||''));
var TF9=!!root.location&&!/[?&]tf([129]|4b?)?=0(?![0-9])/.test(root.location.search||'');
var STAND=1, TAG=12000, MAXH=6, JOBS=5, MANN=2, BUCH=20, GERUECHTE=4, MAXTXT=8;
// Totenköpfe → Stufe des Hunds (Kampfkern: Kampfwert 33 + 14 × Stufe). Grenzen aus 1.0 DOG.SKULLS (Soll 38/50/60/70 → Stufe 0,1 / 1,8 / 3,1 / 4,5)
var STUFE=[[0],[1],[2,3],[4],[5,6]];
// Fang wie 1.0 hundefang.js (koCheck, finish)
var KO_BLUT=0.2, KO_STUMPF=0.75, KO_SONST=0.4, LOS=0.5;
var AUSGANG=['fang','tot','flucht','niederlage','totmann','zeit'];
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(s){var x=(s>>>0)||1;return function(){x=(x+0x6D2B79F5)>>>0;var t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

// ── Aufträge des Tags (in beiden Kernen gleich). orte: [ortId, art, x, y, name] (gladiatoren.js orteUm) ──
function auftraege(seed,tag,orte){var L=[];orte=orte||[];
 for(var k=0;k<JOBS;k++){var h=mix((seed>>>0)^mix(Math.imul((tag|0)+1,0x9e3779b1)^Math.imul(k+1,0x85ebca6b)^0x4f61)),S=STUFE[k],o=orte.length?orte[(h>>>8)%orte.length]:null;
  L.push({j:k,skulls:k+1,stufe:S[h%S.length],seed:mix(h^0x5eed)||1,t:(h>>>20)%GERUECHTE,ort:o?{ortId:o[0],art:o[1],x:o[2],y:o[3],name:String(o[4]||'')}:null})}
 return L}
function weltSeed(z){return z.wg?z.wg.seed>>>0:z.seed>>>0}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}

// ── 1) Weltkern ──
function GLM(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
function PERS(){return root.AT3PERS||(typeof module!=='undefined'&&module.exports?require('./personen.js'):null)}
function KA(){return root.AT3Kampf||(typeof module!=='undefined'&&module.exports?require('./kampfanschluss.js'):null)}
function ANG(){var a=root.AT3ANGRIFFZUG||(typeof module!=='undefined'&&module.exports?require('./angriffzug.js'):null);return a&&!a.AUS?a:null}
function TOB(){return root.AT3TOTENBUCH||(typeof module!=='undefined'&&module.exports?require('./totenbuch.js'):null)}      // TH0: Totenbuch, im Weltkern lädt es kern.js mit den Gladiatoren
function todVon(erg,u){return KA().tod(erg,u)}      // in jagd heißt KA schon das Anschluss-Objekt
function zwEintrag(e){return Array.isArray(e)&&e.length===6&&txt(e[0],24)&&!!e[0]&&txt(e[1],40)&&ganz(e[2],1,4294967295)&&ganz(e[3],0,6)&&ganz(e[4],0,1e6)&&ganz(e[5],0,1e6)}
function istG(g){var G=GLM();return G&&G.istG?G.istG(g):!!g&&typeof g==='object'&&typeof g.name==='string'&&!!g.stats}
var ARTEN={fangErgebnis:function(w){return !AUS&&!!w&&txt(w.q,40)&&!!w.q&&ganz(w.tag,0,1e9)&&ganz(w.j,0,JOBS-1)&&AUSGANG.indexOf(w.ausgang)>=0&&
 Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=1+MANN&&w.ids.every(function(v){return ganz(v,1,1e9)})&&w.ids[0]===w.bait&&
 Array.isArray(w.gv)&&w.gv.length===w.ids.length&&w.gv.every(function(v){return ganz(v,0,1e9)})&&
 (w.hund===null||zwEintrag(w.hund))&&(w.hund===null)===(w.ausgang!=='fang')&&(w.start===null||(Array.isArray(w.start)&&w.start.length<=MAXH&&w.start.every(zwEintrag)))&&
 Array.isArray(w.einheiten)&&w.einheiten.length===w.ids.length&&w.einheiten.every(function(e){return !!e&&txt(e.key,24)&&istG(e.g)})&&
 Array.isArray(w.text)&&w.text.length<=MAXTXT&&w.text.every(function(s){return txt(s,240)})}};
function neu(){return{used:-1,n:0,buch:{erledigt:{}},letzt:null}}
function melde(a,m){if(!a.meld)a.meld=[];m.hf=1;a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++}
function weg(z,a,id){if(SMH(z,id)||(ANG()&&ANG().weg(z,id))||RUHT(z,id))return true;var t=a.ar&&a.ar.termin;return !!t&&t.ids.indexOf(id)>=0}
function RUHT(z,id){var k=root.AT3KH||(typeof module!=='undefined'&&module.exports?require('./krankenhaus.js'):null);return !!k&&k.bettruhe(z,id)>0}      // KH3: Bettruhe nach einem Eingriff, auch nicht als Köder
function ALB(){return root.AT3TIERALBUM||(typeof module!=='undefined'&&module.exports?require('./tieralbum.js'):null)}      // CE1: Tieralbum, im Weltkern lädt es gladiatoren.js
function zwinger(z){return z.dwi&&z.dwi.zw?z.dwi.zw:null}
function grundVon(z,a,F,tag){if(!a.zg)return 'no_kennels';if(F.used===tag)return 'used';if(a.hz&&a.hz.zug&&a.hz.zug.length)return 'pack';return ''}
function befehl(z,art,w){if(art==='hundVerkauf'){verkauf(z,w);return}      // N10c2b2b
 var a=z.gla;if(AUS||art!=='fangErgebnis'||!a||!a.platz)return;var F=a.fang||(a.fang=neu()),tag=tagVon(z);
 if(w.tag!==tag){melde(a,{tick:z.tick,ok:0,grund:'late',q:w.q});return}
 var g=grundVon(z,a,F,tag);if(g){melde(a,{tick:z.tick,ok:0,grund:g,q:w.q});return}
 var J=auftraege(weltSeed(z),tag,a.orte)[w.j];
 if(w.hund&&(w.hund[2]!==J.seed||w.hund[3]!==J.stufe)){melde(a,{tick:z.tick,ok:0,grund:'job',q:w.q});return}
 var P=PERS(),k={},i;for(i=0;i<w.ids.length;i++){var id=w.ids[i],p=a.per[id];
  if(!p||!p.g||p.g.dead||(p.gv|0)!==w.gv[i]||weg(z,a,id)||!(z.per&&P.finde(z.per,id))||w.ids.indexOf(id)!==i||(i>0&&p.ruht)){melde(a,{tick:z.tick,ok:0,grund:'changed',q:w.q});return}
  k['g:'+id]=p}
 var erg={auftrag:w.q,sieger:w.ausgang==='fang'||w.ausgang==='tot'?0:1,zeit:0,einheiten:w.einheiten.map(function(e){var g=JSON.parse(JSON.stringify(e.g));delete g.enemyGear;delete g.hfBait;
  return{key:e.key,g:g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen.slice(0,40):[],ursache:txt(e.ursache,120)?e.ursache:''}})};
 if(!KA().zurueckschreiben(F.buch,{id:w.q,ch:{z:z,art:'hundefang',aus:w.ausgang,tier:'Stray Dog',gg:w.hund?[w.hund[1]]:null,w:w.einheiten,tag:tag,kampf:'Dog catching'+(J.ort?' near '+J.ort.name:''),skulls:J.skulls,sieg:erg.sieger===0}},erg,k))return;
 var ks=Object.keys(F.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete F.buch.erledigt[x]});
 // Folgen wie arena.js folgen: Tote verlassen den Ludus, Lebende bekommen Gesundheit und „ruht“ (schwer verletzt)
 var tote=[];w.ids.forEach(function(id){var p=a.per[id],zs=p.zustand||{};p.gv=(p.gv|0)+1;
  if(zs.tot||p.g.dead){if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:id,e:w.einheiten.filter(function(e){return e.key==='g:'+id})[0],ursache:zs.ursache,ort:J.ort?J.ort.name:'the wilds',kampf:'Dog catching'+(J.ort?' near '+J.ort.name:''),skulls:J.skulls});      // TH0: bisher nirgends eingetragen
   if(z.per&&P.finde(z.per,id))P.weg(z,id);delete a.per[id];tote.push(String(p.g.name||'?').slice(0,80));return}
  var hp=Math.round(+zs.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=zs.schwer?1:0});
 var rein=0;if(w.hund){var Z=zwinger(z)||(w.start||[]).map(function(e){return e.slice()});
  if(Z.length<MAXH&&!Z.some(function(e){return e[0]===w.hund[0]})){Z.push(w.hund.slice());rein=1;if(ALB())ALB().eintragen(z,Object.assign({klasse:'hund'},ALB().hund(w.hund[2],w.hund[3])))}
  if(!z.dwi){var DW=root.AT3DWI||(typeof module!=='undefined'&&module.exports?require('./dealwithit.js'):null);z.dwi=DW&&DW.neu?DW.neu():{format:1,o:{},log:[],n:0}}
  z.dwi.zw=Z}
 F.used=tag;F.n++;F.letzt={q:w.q,tag:tag,j:w.j,skulls:J.skulls,ausgang:w.ausgang,hund:w.hund?w.hund[1]:'',rein:rein,ort:J.ort?J.ort.name:'',tote:tote,text:w.text.slice(0,MAXTXT)};
 melde(a,{tick:z.tick,ok:1,q:w.q,ausgang:w.ausgang,rein:rein})}
// ── N10c2b2b Hunde verkaufen (Regel 24: Tiere nur fangen und verkaufen, nie kaufen): Septimus Rabies kauft am Zwinger an wie in 1.0 (hundefang.js Tierhandel).
// Preis wie 1.0 dogValue (Kampfwert^1,6 / 4 + 8 je Sieg, auf 5 gerundet): Kampfwert der Stufe aus dem Kampfkern (33 + 14 × Stufe), Siege = Hatzen des Hunds;
// Gesundheit kennt der Zwinger noch nicht (= 100 %). Grundpreise je Stufe fest als Tabelle (keine Gleitkommarechnung im Weltkern). Vorschlag (Regel 11).
// Befehl hundVerkauf {id, start}: Zwinger steht, Meute daheim, Hund im Zwinger (start = Startmeute aus dem Seed, solange der Spielstand noch keinen Zwinger hat);
// Hund verlässt den Zwinger (z.dwi.zw), Gold in die Kasse (z.bau.gold). Notausschalter ?n10c2b2b=0 (auch an den Weltkern).
var HV_AUS=!!(root.location&&/[?&]n10c2b2b=0/.test(root.location.search||'')), HV_GRUND=[65,120,180,250,330,415,510], HV_SIEG=8;
function hvPreis(stufe,hatz){var p=HV_GRUND[Math.max(0,Math.min(6,stufe|0))]+HV_SIEG*(hatz|0);return Math.max(5,Math.round(p/5)*5)}
ARTEN.hundVerkauf=function(w){return !AUS&&!HV_AUS&&!!w&&txt(w.id,24)&&!!w.id&&(w.start===null||(Array.isArray(w.start)&&w.start.length<=MAXH&&w.start.every(zwEintrag)))};
// TK8: im Turnierplan verplant oder heute schon geübt? Ohne Plan nie gefragt, im Weltkern lädt es kern.js
function TKD(z,id){var S=z.tks||z.tkt||root.AT3EINSATZ?root.AT3TIERSTALL||(typeof module!=='undefined'&&module.exports?require('./tierstall.js'):null):null;return !!(S&&S.dran(z,id))}
// HR3: heute im Rad, auf Rennreise oder am Start? Ohne Rennstall nie gefragt, im Weltkern lädt es kern.js
function HRF(z,id){var S=z.hr||z.hrt||root.AT3EINSATZ?root.AT3RENNSTALL||(typeof module!=='undefined'&&module.exports?require('./rennstall.js'):null):null;return !!(S&&S.fort&&S.fort(z,id))}
function verkauf(z,w){var a=z.gla;if(AUS||HV_AUS||!a||!a.platz)return;var m={tick:z.tick,hv:1,ok:0,id:w.id};
 if(!a.zg){m.grund='no_kennels';melde(a,m);return}if(a.hz&&a.hz.zug&&a.hz.zug.length){m.grund='pack';melde(a,m);return}
 var Z=zwinger(z)||(w.start||[]).map(function(e){return e.slice()}),i=-1;for(var j=0;j<Z.length;j++)if(Z[j][0]===w.id){i=j;break}
 if(i<0){m.grund='gone';melde(a,m);return}
 if(TKD(z,'h:'+w.id)){m.grund='away';melde(a,m);return}
 if(HRF(z,'h:'+w.id)){m.grund='away';melde(a,m);return}
 var e=Z[i],p=hvPreis(e[3],e[4]);Z.splice(i,1);
 if(!z.dwi){var DW=root.AT3DWI||(typeof module!=='undefined'&&module.exports?require('./dealwithit.js'):null);z.dwi=DW&&DW.neu?DW.neu():{format:1,o:{},log:[],n:0}}
 z.dwi.zw=Z;if(ALB())ALB().fort(z,e);if(z.bau){z.bau.gold+=p;z.bau.zaehler=(z.bau.zaehler|0)+1}
 m.ok=1;m.name=e[1];m.preis=p;melde(a,m)}
// volle Daten für den Karren (nur auf Nachfrage): Aufträge, Trupp-Kandidaten mit 1.0-Daten, Zwinger, Sperren
function daten(z){var a=z.gla;if(!a)return null;var F=a.fang||neu(),tag=tagVon(z),K=[];
 for(var id in a.per){var p=a.per[id];if(!p||!p.g||p.g.dead)continue;K.push({pid:+id,gv:p.gv|0,g:p.g,her:p.her,geb:p.geb,hp:p.hp==null?100:p.hp,ruht:p.ruht|0,weg:weg(z,a,+id)?1:0})}
 return JSON.parse(JSON.stringify({tag:tag,jobs:auftraege(weltSeed(z),tag,a.orte),kader:K,zw:zwinger(z),grund:grundVon(z,a,F,tag),letzt:F.letzt,max:MAXH,mann:MANN}))}
function abdruck(F,f){f(F.used);f(F.n)}
function stand(F){return F?JSON.parse(JSON.stringify({format:STAND,used:F.used,n:F.n,buch:F.buch,letzt:F.letzt})):null}
function ausStand(d){if(d==null)return null;if(!d||d.format!==STAND||!ganz(d.used,-1,1e9)||!d.buch||typeof d.buch.erledigt!=='object')return false;
 return{used:d.used,n:d.n|0,buch:{erledigt:JSON.parse(JSON.stringify(d.buch.erledigt||{}))},letzt:d.letzt&&typeof d.letzt==='object'?JSON.parse(JSON.stringify(d.letzt)):null}}

// ── Ausgang wie 1.0 (finish/koCheck), ohne Zufall: gleicher Kampf = gleicher Ausgang ──
// erg: Ergebnis des Kampfkerns (einheiten mit key, team, tot, unten, ursache), dogKey, keys (alle Menschen mit Lockvogel), net/stumpf aus der Bewaffnung der Kämpfer
function ausgang(erg,dogKey,keys,o){var r=rng(hash(o.q)),E={};erg.einheiten.forEach(function(u){E[u.key]=u});var d=E[dogKey]||{},hs=keys.map(function(k){return E[k]||{}});
 if(erg.sieger===0){
  if(d.tot){var p=/Verblutet|verendet|bled/i.test(d.ursache||'')?KO_BLUT:o.stumpf?KO_STUMPF:KO_SONST;return r()<p?{a:'fang',ko:1}:{a:'tot'}}
  return !o.net&&r()<LOS?{a:'flucht'}:{a:'fang',ko:0}}
 if(erg.sieger===1)return{a:hs.every(function(h){return h.tot})?'totmann':'niederlage'};
 return{a:'zeit'}}
var STUMPF=['club','mace','hammer'];
function waffe(g,slot){var i=g&&g.enemyGear?g.enemyGear[slot]:null;return i&&(i.def||i.id||i)||null}
function bewaffnung(men){var stumpf=!men.length||men.some(function(g){var w=waffe(g,'secondary')||waffe(g,'weapon');return !w||STUMPF.indexOf(w)>=0}),
  net=men.some(function(g){return waffe(g,'weapon')==='net'||waffe(g,'secondary')==='net'});return{stumpf:stumpf,net:net}}

// ── 2) Hauptkern ──
var UI={T:null,G:null,L:null,laeuft:false,sel:-1,bait:0,men:[],buch:{},D:null};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/hundefang-en.json').then(function(d){UI.T=d.texte;UI.G=d.geruechte;UI.X=d.ausgang;UI.P=d.plaetze;UI.V2=d.verkauf||[];return true},function(x){UI.L=null;throw x})}
function zeile(L,salt){return L&&L.length?L[(salt>>>0)%L.length]:''}
function geruecht(J){var L=UI.G&&UI.G[String(J.skulls)]||[];return String(L[J.t%Math.max(1,L.length)]||'').split('{ort}').join(J.ort?J.ort.name:tx('hf.wildnis'))}
// TF9: Schauplatz des Gerüchts, das Rabies gerade erzählt (sprache/hundefang-en.json plaetze, gleiche Reihenfolge wie geruechte)
function platzArt(J){var L=UI.P&&UI.P[String(J.skulls)]||[];return L[J.t%Math.max(1,L.length)]||'gasse'}
function totenkoepfe(n){return new Array(n+1).join('☠')}
// Lockvogel-Auswahl wie 1.0: Schwerverletzte und Schwache stehen oben
function kandidaten(D){var K=D.kader.filter(function(k){return !k.weg});
 return{bait:K.slice().sort(function(x,y){return (y.ruht-x.ruht)||(x.hp-y.hp)||(x.pid-y.pid)}),men:K.filter(function(k){return !k.ruht}).sort(function(x,y){return (y.hp-x.hp)||(x.pid-y.pid)})}}
function wildnis(J){var o=J.ort;return o?{h:{art:'wildnis',ortId:o.ortId,name:o.name},b:{ortId:o.ortId,name:o.name,x:o.x,y:o.y}}:{h:{art:'wildnis',ortId:0,name:'the wilds'},b:{ortId:0,name:'the wilds'}}}
function hundWunsch(J){return{seed:J.seed>>>0,teams:{blau:{art:'dog',n:1,stufe:J.stufe},rot:{art:'human',n:1,stufe:0}}}}
function hundVon(o,J){var key=J.seed+':'+J.stufe;if(UI.buch[key])return Promise.resolve(UI.buch[key]);
 return o.anschluss().then(function(KA){return KA.erzeuge(hundWunsch(J),'',o.V)}).then(function(T){var k=T&&T.blau&&T.blau[0]&&T.blau[0].kaempfer;if(k)UI.buch[key]=k;return k})}
var WERTE=[['biss','hf.w.biss'],['kraft','hf.w.kraft'],['tempo','hf.w.tempo'],['ausdauer','hf.w.ausdauer'],['zaeh','hf.w.zaeh'],['wild','hf.w.wild'],['mut','hf.w.mut']];
function buchHtml(k,esc){if(!k||!k.g)return '<span class="leise">'+esc(tx('hf.buch.rechnet'))+'</span>';var g=k.g,st=g.stats||{};
 return '<b>'+esc(tx('hf.buch.titel'))+'</b><br>'+esc(tx('hf.buch.art',{rasse:g.breedName||g.breed||'?',alter:g.ageYears!=null?g.ageYears:'?',sex:g.sex==='f'||g.sex==='Hündin'?tx('hf.f'):tx('hf.m'),kg:g.weight!=null?Math.round(g.weight):'?'}))+'<br>'+
  esc(WERTE.filter(function(w){return st[w[0]]!=null}).map(function(w){return tx(w[1])+' '+Math.round(st[w[0]])}).join(' · '))+'<br><span class="leise">'+esc(tx('hf.buch.kw',{kw:k.kw!=null?k.kw:'?'}))+'</span>'}
function gName(g){return String(g&&g.name||'?')}
// o = {el, kern, anschluss(), V, esc, sprich, info, zwinger() (Liste wie dealwithit.js zwinger), zurueck(), angetippt(tip)}
function karren(o){var e=o.el,esc=o.esc;if(AUS)return Promise.resolve(false);o.angetippt('fang');
 return laden(o.json).then(function(){return o.kern.glaDaten({fang:1})}).then(function(D){if(!o.angetippt()||o.angetippt()!=='fang')return false;if(!D){e.textContent=tx('hf.fehler');return false}
  UI.D=D;if(UI.sel<0||UI.sel>=D.jobs.length)UI.sel=-1;malen(o);o.sprich(tx('hf.titel')+'. '+tx('hf.gruss'));return true})}
function grundText(D,zwN){if(D.grund)return tx('hf.grund.'+D.grund);if(zwN>=D.max)return tx('hf.grund.full',{max:D.max});return ''}
// TF6: Knopf „Send a search party“ über den Gerüchten, alles Weitere in fangbrett.js. Notausschalter ?tf6=0, ?tf=0
function suchKnopf(o){if(!root.document||/[?&]tf(6|3a?)?=0(?![0-9])/.test(root.location.search))return;var F=function(){if(root.AT3FANGBRETT)root.AT3FANGBRETT.knopf(o,function(){karren(o)})};if(root.AT3FANGBRETT){F();return}
 var s=document.createElement('script');s.src='fangbrett.js?v='+(o.V||'');s.onload=F;document.head.appendChild(s)}
function malen(o){var e=o.el,esc=o.esc,D=UI.D,zw=o.zwinger(),gr=grundText(D,zw.length),C=kandidaten(D),h='<b>'+esc(tx('hf.titel'))+'</b><br><span class="leise">'+esc(tx('hf.gruss'))+'</span><br>';
 h+=esc(tx('hf.zwinger',{n:zw.length,max:D.max}))+'<br>';
 if(D.letzt&&D.letzt.tag===D.tag)h+='<span class="leise">'+esc(tx('hf.heute',{s:totenkoepfe(D.letzt.skulls),ort:D.letzt.ort||tx('hf.wildnis'),a:tx('hf.a.'+D.letzt.ausgang)}))+'</span><br>';
 if(gr)h+='<span class="schlecht">'+esc(gr)+'</span><br>';
 if(UI.sel<0){D.jobs.forEach(function(J,i){h+='<button class="knopf klein" data-hf="'+i+'">'+esc(totenkoepfe(J.skulls)+' · '+(J.ort?J.ort.name:tx('hf.wildnis')))+'</button> <span class="leise">'+esc(geruecht(J))+'</span><br>'});
  h+='<span class="leise">'+esc(tx('hf.regel'))+'</span><br><button class="knopf klein" id="hfZu">'+esc(tx('hf.zurueck'))+'</button>';e.innerHTML=h;
  Array.prototype.forEach.call(e.querySelectorAll('[data-hf]'),function(b){b.onclick=function(){UI.sel=+b.getAttribute('data-hf');UI.bait=0;UI.men=[];malen(o)}});
  e.querySelector('#hfZu').onclick=function(){UI.sel=-1;o.zurueck()};suchKnopf(o);return}
 var J=D.jobs[UI.sel];h+='<b>'+esc(totenkoepfe(J.skulls)+' · '+(J.ort?J.ort.name:tx('hf.wildnis')))+'</b><br>'+esc(geruecht(J))+(TF9?'<br><span class="leise">'+esc(tx('hf.platz.'+platzArt(J)))+'</span>':'')+'<br><span id="hfBuch"><span class="leise">'+esc(tx('hf.buch.rechnet'))+'</span></span><br>';
 if(!UI.bait||!C.bait.some(function(k){return k.pid===UI.bait}))UI.bait=C.bait.length?C.bait[0].pid:0;
 UI.men=UI.men.filter(function(p){return p!==UI.bait&&C.men.some(function(k){return k.pid===p})});
 h+='<b>'+esc(tx('hf.lockvogel'))+'</b> <span class="leise">'+esc(tx('hf.lockvogel.info'))+'</span><br>';
 if(!C.bait.length)h+='<span class="leise">'+esc(tx('hf.niemand'))+'</span><br>';
 C.bait.forEach(function(k){h+='<button class="knopf klein'+(k.pid===UI.bait?' an':'')+'" data-bait="'+k.pid+'">'+(k.pid===UI.bait?'🍖 ':'')+esc(tx('hf.mann',{name:gName(k.g),hp:k.hp}))+(k.ruht?' · '+esc(tx('hf.ruht')):'')+'</button> '});
 h+='<br><b>'+esc(tx('hf.kaempfer',{n:D.mann}))+'</b><br>';
 C.men.filter(function(k){return k.pid!==UI.bait}).forEach(function(k){var an=UI.men.indexOf(k.pid)>=0;h+='<button class="knopf klein'+(an?' an':'')+'" data-mann="'+k.pid+'">'+(an?'⚔ ':'')+esc(tx('hf.mann',{name:gName(k.g),hp:k.hp}))+'</button> '});
 var los=!gr&&UI.bait&&zw.length<D.max&&!UI.laeuft;
 h+='<br><span class="leise">'+esc(UI.men.length?tx('hf.urteil.mit'):tx('hf.urteil.ohne'))+'</span><br>'+(TF9?'<button class="knopf" id="hfSehen"'+(los?'':' disabled')+'>'+esc(tx(UI.laeuft?'hf.laeuft':'hf.sehen'))+'</button> <button class="knopf klein" id="hfLos"'+(los?'':' disabled')+'>'+esc(tx('hf.nur'))+'</button><br><span class="leise">'+esc(tx('hf.sehen.info'))+'</span><br>':
  '<button class="knopf" id="hfLos"'+(los?'':' disabled')+'>'+esc(tx(UI.laeuft?'hf.laeuft':'hf.los'))+'</button> ')+'<button class="knopf klein" id="hfBrett">'+esc(tx('hf.brett'))+'</button>';
 e.innerHTML=h;
 Array.prototype.forEach.call(e.querySelectorAll('[data-bait]'),function(b){b.onclick=function(){UI.bait=+b.getAttribute('data-bait');malen(o)}});
 Array.prototype.forEach.call(e.querySelectorAll('[data-mann]'),function(b){b.onclick=function(){var p=+b.getAttribute('data-mann'),i=UI.men.indexOf(p);if(i>=0)UI.men.splice(i,1);else if(UI.men.length<D.mann)UI.men.push(p);malen(o)}});
 e.querySelector('#hfBrett').onclick=function(){UI.sel=-1;malen(o)};
 e.querySelector('#hfLos').onclick=function(){if(los)jagd(o,J)};if(TF9)e.querySelector('#hfSehen').onclick=function(){if(los)jagd(o,J,true)};
 hundVon(o,J).then(function(k){var b=o.el.querySelector('#hfBuch');if(b&&UI.D===D&&UI.sel===J.j)b.innerHTML=buchHtml(k,esc)},function(x){console.warn('Hundebuch:',x)})}
function zwTupel(L){return L.slice(0,MAXH).map(function(d){return[String(d.id).slice(0,24),String(d.name).slice(0,40),d.seed>>>0||1,Math.max(0,Math.min(6,d.stufe|0)),d.hatz|0,d.biss|0]})}
// TF9: Fernrohr und Kampf ansehen. Liefert das Ergebnis samt ausgang (fangkampf.js) oder nur wahl 'weiter'|'heim'. Die Kampfkarte muss vor dem Auftrag da sein, sonst nimmt fangkampf.js die alte
function hol(src,glob){if(root[glob])return Promise.resolve();return new Promise(function(ja,nein){var s=root.document.createElement('script');s.src=HSRC.replace(/[^\/]*$/,src)+(HSRC.match(/\?.*$/)||[''])[0];s.onload=ja;s.onerror=function(){nein(new Error(src))};root.document.head.appendChild(s)})}
function ansehen(o,J,q,blau,dog){return Promise.all([hol('fangplatz.js','AT3FANGPLATZ'),hol('fangtier.js','AT3FANGTIER'),hol('fangkampf.js','AT3FANGKAMPF'),hol('kampfkarte.js','AT3KAMPFKARTE').catch(function(){})]).then(function(){
  var FP=root.AT3FANGPLATZ,b=FP.ort(platzArt(J),root.AT3SPIEL&&root.AT3SPIEL.tick||0,J.seed),K=root.AT3KAMPFKARTE;return Promise.resolve(b.g>1&&K?K.lade(FP.datei(b)):0).catch(function(){}).then(function(){
   dog.klasse='hund';dog.skulls=J.skulls;var F=root.AT3FANGKAMPF;return F.oeffne(F.auftrag({id:q,seed:hash(q),trupp:blau.map(function(x){return x.kaempfer}),tiere:[dog],platz:b,titel:'Dog catching'}),{v:o.V,pause:o.pause,weiter:o.weiter})})})}
// Kampf (sehen: Fernrohr und Kampffenster, sonst „nur Ergebnis“ im Kampfkern), Ausgang, Befehl fangErgebnis, Bericht
function jagd(o,J,sehen){var D=UI.D,KA=null,dog=null,bait=UI.bait,men=UI.men.slice(),q='hf:'+D.tag+':'+J.j,P={};D.kader.forEach(function(k){P[k.pid]=k});
 if(UI.laeuft||!P[bait])return Promise.resolve(null);UI.laeuft=true;malen(o);o.info(tx(sehen?'hf.schleicht':'hf.laeuft'));
 return o.anschluss().then(function(x){KA=x;return hundVon(o,J)}).then(function(k){if(!k)throw new Error('no dog');var W=wildnis(J);
  dog=JSON.parse(JSON.stringify(k));dog.id='d:'+J.j;dog.name=dog.g.name||dog.name;dog.herkunft=W.h;dog.geburtsort=W.b;
  var mk=function(pid,lock){var K=P[pid],g=JSON.parse(JSON.stringify(K.g));if(lock){g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};g.hfBait=true}
   return{kaempfer:{id:'g:'+pid,name:gName(g),art:'human',herkunft:K.her,geburtsort:K.geb,g:g},reihe:'front'}};
  if(sehen)return ansehen(o,J,q,[mk(bait,0)].concat(men.map(function(p){return mk(p,0)})),dog);      // den Lockvogel entwaffnet fangkampf.js
  var blau=[mk(bait,1)].concat(men.map(function(p){return mk(p,0)})),A=KA.auftrag(q,hash(q),{blau:blau,rot:[{kaempfer:dog,reihe:'front'}]},'Dog catching');
  UI.bw=bewaffnung(men.map(function(p){return P[p].g}));return KA.rechne(A,'',o.V)})
 .then(function(erg){if(sehen&&erg.wahl!=='angriff'){UI.laeuft=false;UI.sel=-1;o.info(tx('hf.gelassen'));o.sprich(tx('hf.gelassen'));if(o.angetippt()==='fang'){if(erg.wahl==='heim')o.zurueck();else malen(o)}return null}      // laufen gelassen: nichts gebucht, der Tagesfang bleibt
  var ids=[bait].concat(men),keys=ids.map(function(p){return 'g:'+p}),X=sehen?{a:erg.ausgang.a,ko:(erg.ausgang.tiere[0]||{}).ko|0}:ausgang(erg,'d:'+J.j,keys,{q:q,stumpf:UI.bw.stumpf,net:UI.bw.net}),
   E={};erg.einheiten.forEach(function(u){E[u.key]=u});var du=E['d:'+J.j]||{},name=String(dog.name||'?').slice(0,40),zw=o.zwinger();
   var hund=X.a==='fang'?[('f'+D.tag+'-'+J.j).slice(0,24),name,J.seed>>>0||1,J.stufe,0,0]:null,salt=hash(q),bt=E['g:'+bait]||{};
   var text=[tx('hf.a.'+X.a)+': '+zeile(UI.X&&UI.X[erg.rueckzug?'rueckzug':X.a],salt).split('{hund}').join(name)];
   if(X.a==='fang'&&X.ko)text.push(zeile(UI.X&&UI.X.ko,salt>>>3).split('{hund}').join(name));
   if(X.a==='fang'&&zw.length>=D.max)text.push(tx('hf.voll'));
   if(bt.tot&&X.a!=='totmann')text.push(zeile(UI.X&&UI.X.lockTot,salt>>>5).split('{name}').join(gName(P[bait].g)));else if(!bt.tot&&(X.a==='fang'||X.a==='tot'))text.push(zeile(UI.X&&UI.X.lockLebt,salt>>>5).split('{name}').join(gName(P[bait].g)));
   var B={q:q,tag:D.tag,j:J.j,bait:bait,ids:ids,gv:ids.map(function(p){return P[p].gv|0}),ausgang:X.a,hund:hund,start:D.zw?null:zwTupel(zw),
    einheiten:keys.map(function(k){var u=E[k]||{},td=todVon(erg,u);return{key:k,toeter:td.toeter,waffe:td.waffe,g:u.g||P[+k.slice(2)].g,tot:!!u.tot,unten:!!u.unten,leben:+u.leben||0,verletzt:!!u.verletzt,schwer:!!u.schwer,verletzungen:u.verletzungen||[],ursache:u.ursache||'',taten:u.taten}}),
    text:text.map(function(s){return String(s).slice(0,240)})};
   o.kern.befehl('fangErgebnis',B);UI.laeuft=false;UI.sel=-1;
   var R={J:J,X:X,name:name,du:du,men:keys.map(function(k,i){var u=E[k]||{};return{name:gName(P[ids[i]].g),lock:i===0,tot:!!u.tot,schwer:!!u.schwer,verletzt:!!u.verletzt,leben:Math.round(+u.leben||0),kills:u.kills|0}}),text:text,zeit:Math.round(+erg.zeit||0)};
   bericht(o,R);o.info(text[0]);o.sprich(text[0]);return R},
  function(x){UI.laeuft=false;if(sehen&&x&&/^(closed|abgebrochen)$/.test(x.message))o.info(tx('hf.gelassen'));else{console.warn('Hundefang:',x);o.info(tx('hf.fehler'))}if(o.angetippt()==='fang')malen(o);return null})}
function bericht(o,R){var e=o.el,esc=o.esc;if(o.angetippt()!=='fang')return;
 var h='<b>'+esc(tx('hf.bericht',{s:totenkoepfe(R.J.skulls),ort:R.J.ort?R.J.ort.name:tx('hf.wildnis')}))+'</b><br>';
 R.text.forEach(function(s){h+=esc(s)+'<br>'});
 R.men.forEach(function(m){var z=m.tot?tx('hf.z.tot'):m.schwer?tx('hf.z.schwer'):m.verletzt?tx('hf.z.leicht'):tx('hf.z.heil');
  h+='<span class="'+(m.tot||m.schwer?'schlecht':'leise')+'">'+esc(m.name+(m.lock?' 🍖':'')+': '+z+(m.kills?' · '+tx('hf.z.kills',{k:m.kills}):''))+'</span><br>'});
 h+='<span class="leise">'+esc(tx('hf.z.hund',{name:R.name,z:R.X.a==='fang'?(R.X.ko?tx('hf.h.ko'):tx('hf.h.unterworfen')):R.X.a==='tot'?tx('hf.h.tot'):R.X.a==='flucht'?tx('hf.h.weg'):tx('hf.h.frei'),t:R.zeit}))+'</span><br>';
 h+='<button class="knopf klein" id="hfWeiter">'+esc(tx(R.X.a==='fang'?'hf.inzwinger':'hf.brett'))+'</button>';e.innerHTML=h;
 e.querySelector('#hfWeiter').onclick=function(){if(R.X.a==='fang')o.zurueck();else karren(o)}}

// ── N10c2b2b Hauptkern: Rabies kauft an (wie 1.0 Tierhandel: erst „Sell · Preis“, dann „Really sell?“). o wie karren(o), dazu gespeichert() (Zwinger im Spielstand?)
// und weg() (Kennungen der Hunde, die mit der Meute unterwegs sind). Kein Kauf von Hunden (Regel 24).
var HVU={arm:'',letzt:null},HU6=!(root.location&&/[?&]hu[236]?=0(?![0-9])/.test(root.location.search||'')),HSRC=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
function hahnHandel(){return root.AT3HAHNHANDEL?Promise.resolve(root.AT3HAHNHANDEL):new Promise(function(ok,no){var s=root.document.createElement('script');s.src=HSRC.replace(/[^\/]*$/,'hahn/handel.js'+(HSRC.match(/\?.*$/)||[''])[0]);s.onload=function(){ok(root.AT3HAHNHANDEL)};s.onerror=function(){no(new Error('hahn/handel.js'))};root.document.head.appendChild(s)})}
function verkaufen(o){var e=o.el,esc=o.esc;if(AUS||HV_AUS)return Promise.resolve(false);o.angetippt('verkauf');
 return laden(o.json).then(function(){if(o.angetippt()!=='verkauf')return false;var zw=o.zwinger(),weg=o.weg?o.weg():{},pack=Object.keys(weg).length>0,h='<b>'+esc(tx('hv.titel'))+'</b><br>';
  h+='<span class="leise">'+esc(zw.length?tx('hv.gruss'):tx('hv.leer'))+'</span><br>';
  if(HVU.letzt)h+=esc(HVU.letzt)+'<br>';if(pack)h+='<span class="schlecht">'+esc(tx('hv.pack'))+'</span><br>';
  zw.forEach(function(d){var p=hvPreis(d.stufe,d.hatz),an=HVU.arm===d.id;h+=esc(tx('hv.hund',{name:d.name,stufe:d.stufe|0,hatz:d.hatz|0,biss:d.biss|0}))+' <button class="knopf klein'+(an?' an':'')+'" data-hv="'+esc(d.id)+'"'+(pack?' disabled':'')+'>'+esc(tx(an?'hv.wirklich':'hv.verkaufen',{p:p}))+'</button><br>'});
  if(HU6)h+='<button class="knopf klein" id="hvHahn">'+esc(tx('hv.haehne'))+'</button><br>';      // HU6c: Hähne verkaufen (hahn/handel.js)
  h+='<span class="leise">'+esc(tx('hv.regel'))+'</span><br><button class="knopf klein" id="hvZu">'+esc(tx('hf.zurueck'))+'</button>';e.innerHTML=h;
  if(HU6)e.querySelector('#hvHahn').onclick=function(){hahnHandel().then(function(H){return H.verkaufen()}).catch(function(x){console.warn('HU6',x);o.info(tx('hf.fehler'))})};
  e.querySelector('#hvZu').onclick=function(){HVU.arm='';HVU.letzt=null;o.zurueck()};
  Array.prototype.forEach.call(e.querySelectorAll('[data-hv]'),function(b){b.onclick=function(){var id=b.getAttribute('data-hv'),d=zw.filter(function(x){return x.id===id})[0];if(!d)return;
   if(HVU.arm!==id){HVU.arm=id;verkaufen(o);return}HVU.arm='';var p=hvPreis(d.stufe,d.hatz),L=UI.V2||[],s=L.length?L[hash(id)%L.length]:'';
   o.kern.befehl('hundVerkauf',{id:id,start:o.gespeichert()?null:zwTupel(zw)});HVU.letzt=tx('hv.verkauft',{name:d.name,p:p})+(s?' “'+s+'”':'');o.info(HVU.letzt);o.sprich(HVU.letzt);
   o.weiter(function(){if(o.angetippt()==='verkauf')verkaufen(o)})}});
  return true})}
var HF={AUS:AUS,TF9:TF9,platzArt:platzArt,HV_AUS:HV_AUS,hvPreis:hvPreis,verkaufen:verkaufen,_hv:HVU,STAND:STAND,MAXH:MAXH,JOBS:JOBS,MANN:MANN,STUFE:STUFE,KO_BLUT:KO_BLUT,KO_STUMPF:KO_STUMPF,KO_SONST:KO_SONST,LOS:LOS,ARTEN:ARTEN,auftraege:auftraege,neu:neu,befehl:befehl,daten:daten,
 abdruck:abdruck,stand:stand,ausStand:ausStand,ausgang:ausgang,bewaffnung:bewaffnung,hash:hash,laden:laden,tx:tx,geruecht:geruecht,kandidaten:kandidaten,hundWunsch:hundWunsch,
 karren:karren,jagd:jagd,zwTupel:zwTupel,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=HF;else root.AT3HUNDFANG=HF;
})(typeof self!=='undefined'?self:this);
