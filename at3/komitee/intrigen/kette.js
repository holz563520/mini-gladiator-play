// WAS DIE DATEI TUT: Der Kettenkern des Intrigenplaners Cassian Voss (AT3 Schritt PM3, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMKETTE). Führt die Glieder eines Ziels nacheinander aus. Weltkern und Node. Heute lädt sie niemand, das tut PM7.
// Drei Zusagen: Eine Kette bleibt nie hängen, behält nie einen Mann, und sie erreicht ihre Kernwirkung oder endet als hinfällig mit Grund.
// Anmelden: glied(G) · strategie(S), Felder wie im Fahrplan („Dateien und innere Schnittstelle“). Dazu gilt für Glieder:
//  c = das c der Kette, darüber die Angaben des Kettenplatzes (['E17', {a:'krieg'}] → c.a), dazu c.ziel und c.ids = nur noch lebende, gebundene Männer. Eine Kopie: merken geht nur in s (höchstens 600 Zeichen).
//  an → Aufträge fürs Auftragsbuch, [] = keine, null = geht nicht mehr (Ziel weg, Trupp verreist). nr vergibt die Kette: Platz × 100 + laufende Nummer, beim Ersatz + 50; so ist jede Kennung auch bei zweimal demselben Glied eindeutig.
//  antwort(z, c, s, a) → a = {kennung, glied, art, antwort} aus dem Auftragsbuch, genau einmal, auch noch nach 'fertig'.
//  tag → 'laeuft' | 'wartet' | 'fertig' | 'gescheitert', das erste Mal am Tag nach an (bei tage() = 0 noch am selben). 'fertig' heißt: die Wirkung dieses Glieds steht. Beute und Verlust ändern daran nichts.
//  zeile → {satz, spieler}. Solange spieler dasteht, ruft das Komitee tag nicht auf, der Tag zählt nicht. Darum muss spieler null werden, sobald es etwas zu tun gibt: er hat entschieden, das Ziel ist weg, der Trupp ist tot. (Tot und Antwort da prüft auch die Kette.)
//  ab(z, c, s, wie) → genau einmal je begonnenem Glied: sofort mit 'gescheitert', sonst am Ende mit 'fertig' | 'abgenommen' | 'hinfaellig'. Holt Männer heim. Muss auch gehen, wenn das Ziel nicht mehr im Auftragsbuch steht.
//  Freiwillig: nach(z, c, s) einmal je Tag für ein fertiges Glied, bis die Kette endet, gibt nichts oder neue Aufträge wie an (E10: Vorrat freigeben) · frei:1 (am Glied oder am Kettenplatz) = Beifang, scheitert es, geht es ohne weiter (E29) · ersatz darf eine Liste sein, der erste mögliche zählt; ein Kettenplatz darf ersatz überschreiben.
// Für die Phase (PM7) und Fremde:
//  pruefe(z, kette, c) → {ok, grund, preis, tage, maenner}. preis und tage schließen jeden Ersatz ein, tage dazu einen Tag Anlauf und einen je Glied mit Männern. Der Weg braucht mindestens diese Tage.
//  start(z, ziel, {s, w, c} | {kette, c}) → {ok, grund}: prüft noch einmal, bucht den ganzen gezeigten Preis (q preis, Quelle pm), bindet die Männer. Das erste Glied beginnt um Mitternacht, damit ein abgelehnter Start nichts hinterlässt.
//  fuer(z, zielId, kette, c) → dasselbe für ein fremdes Ziel (LH): Preis und Männer hat dessen Phase schon gebucht. Es ruft danach selbst tag, stand und ende auf.
//  tag(z, ziel) → '' | 'fertig' | 'hinfaellig', je Spieltag nur einmal wirksam · stand(z, ziel) → {teil, schritt, spieler}, ändert nichts · ende(z, ziel, wie) → Protokoll, räumt auf, auch mit ?pm3=0
//  schritt(z) → einmal je Tag aus themen: räumt Ketten auf, deren Ziel ohne ende verschwunden ist (mit ?pm=0 abgenommen, z.ko kaputt) · protokoll(z, id) → [[Tag, Glied, was]]
// Gründe: vor dem Start off, glied, net, days, price, gold, men, busy, book, size, target oder der des Glieds; unterwegs target, order, men, late, lost, error, size, glied, core (alles getan, Wirkung blieb aus), book und state (Spielstand kaputt).
//  Sätze dazu: pm.k.ready, pm.k.rest, pm.k.watch, pm.k.done, pm.k.hin.<Grund>. Die Texte legt PM7 an.
// Frist: Jedes Glied darf so lange laufen, dass Ersatz und alle übrigen Glieder samt Ersatz noch hineinpassen. Danach gilt es als gescheitert (late). Gezählt werden nur gearbeitete Tage (ziel.n), Warten auf den Spieler nie.
// Spielstand: z.pm.k {zielId: {v, s, w, c, kette, t:[[Tage, Ersatztage, [Ersatz]]], i, g:[{i, g, e, s, st, nr}], d, r, aus, p}}, höchstens 3.000 Zeichen je Kette. Neben z.pm.z, nicht darin: So überlebt der Zettel ein kaputtes Auftragsbuch, und die Männer kommen trotzdem heim.
// Kosten: einmal je Spieltag, nichts je Bild. Notausschalter ?pm=0, ?pm3=0 (auch ?ko=0): alles ruht und bleibt gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm3?=0(?![0-9])/.test(Q);
var TAG=12000,V=1,MAX_G=8,MAX_S=600,MAX_C=700,MAX_K=3000,MAX_P=24,ENDE={fertig:1,abgenommen:1,hinfaellig:1};
var glieder={},strategien={},fehler=[];
function hol(g,f){if(root[g])return root[g];if(NODE)return require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function KO(){var K=hol('AT3KOMITEE','komitee.js');return K&&!K.AUS?K:null}
function BU(){var B=hol('AT3PMBUCH','komitee/intrigen/buch.js');return B&&!B.AUS?B:null}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function lang(x){return JSON.stringify(x).length}
function heute(z){return Math.floor(z.tick/TAG)}
function merke(wo,x){fehler.push(wo+': '+String(x&&x.message||x).slice(0,160));if(fehler.length>40)fehler.shift()}
function G(id){return eigen(glieder,id)?glieder[id]:null}

// ── Anmelden ──
function glied(g){if(!obj(g)||!txt(g.id,12)||!/^[A-Za-z0-9_-]+$/.test(g.id)||!ganz(g.maenner,0,64)||['geht','preis','tage','an','antwort','tag','zeile','ab'].some(function(f){return typeof g[f]!=='function'})){merke('glied',g&&g.id);return false}if(eigen(glieder,g.id))return false;glieder[g.id]=g;return true}
function strategie(s){if(!obj(s)||!txt(s.id,12)||!Array.isArray(s.wege)||typeof s.kern!=='function'||eigen(strategien,s.id)){merke('strategie',s&&s.id);return false}strategien[s.id]=s;return true}

// ── Was ein Glied zu sehen bekommt ──
function mannDa(z,p){var m=z.gla&&z.gla.per&&z.gla.per[p];return !!(m&&m.g&&!m.g.dead&&!(m.zustand&&m.zustand.tot))}
function cVon(z,id,c,platz){var r=kopie(c),o=platz[1]||{},k;for(k in o)if(k!=='ersatz'&&k!=='frei')r[k]=kopie(o[k]);r.ziel=id;r.ids=(c.ids||[]).filter(function(p){return mannDa(z,p)});return r}
function frei(g,platz){return !!(g&&g.frei||platz[1]&&platz[1].frei)}

// ── Prüfen: ändert nichts ──
function ketteOk(L){return Array.isArray(L)&&L.length>0&&L.length<=MAX_G&&L.every(function(e){return Array.isArray(e)&&txt(e[0],12)&&(e[1]==null||obj(e[1]))})}
function rechne(z,id,kette,c){var R={ok:0,grund:'',preis:0,tage:1,maenner:0,t:[]},i;function nein(g){R.grund=g;return R}
 if(!ketteOk(kette)||!obj(c)||!ganz(c.k,0,1048575))return nein('target');if(lang(c)>MAX_C||lang(kette)>MAX_C)return nein('size');
 function eins(g,cc){var w=g.geht(z,cc),p,t;if(w)return{w:String(w).slice(0,60)};p=Math.ceil(+g.preis(z,cc)||0);t=Math.ceil(+g.tage(z,cc)||0);return p>=0&&ganz(t,0,30)?{p:p,t:t}:{w:'error'}}
 try{for(i=0;i<kette.length;i++){var e=kette[i],g=G(e[0]),cc=cVon(z,id,c,e),X,E,L=[],ep=0,et=0;if(!g)return nein('glied');X=eins(g,cc);if(X.w)return nein(X.w);
  E=e[1]&&e[1].ersatz!==undefined?e[1].ersatz:g.ersatz;E=E==null?[]:Array.isArray(E)?E:[E];
  E.slice(0,3).forEach(function(n){var h=G(n),Y=h&&h.maenner===0?eins(h,cc):{w:1};if(!Y.w){L.push(n);ep=Math.max(ep,Y.p);et=Math.max(et,Y.t)}});      // Ersatz sind immer Angeheuerte
  if(g.maenner>0&&!L.length&&!frei(g,e))return nein('net');
  R.preis+=X.p+ep;R.t.push([X.t+(g.maenner>0?1:0),et,L]);R.tage+=X.t+(g.maenner>0?1:0)+et;R.maenner=Math.max(R.maenner,g.maenner)}}
 catch(x){merke('pruefe',x);return nein('error')}
 R.ok=1;return R}
function pruefe(z,kette,c){if(AUS||!z)return{ok:0,grund:'off',preis:0,tage:0,maenner:0};var R=rechne(z,'',kette,c);delete R.t;return R}

// ── Spielstand ──
function zettel(z){return z&&obj(z.pm)&&obj(z.pm.k)?z.pm.k:null}
function gut(k){return obj(k)&&k.v===V&&typeof k.s==='string'&&typeof k.w==='string'&&obj(k.c)&&ganz(k.c.k,0,1048575)&&(k.c.ids==null||Array.isArray(k.c.ids))&&ketteOk(k.kette)&&Array.isArray(k.t)&&k.t.length===k.kette.length&&
 k.t.every(function(t){return Array.isArray(t)&&ganz(t[0],0,31)&&ganz(t[1],0,30)&&Array.isArray(t[2])})&&ganz(k.i,0,k.kette.length)&&Array.isArray(k.g)&&k.g.length<=MAX_G*2&&k.g.every(function(e){return obj(e)&&ganz(e.i,0,k.kette.length-1)&&txt(e.g,12)&&ganz(e.e,0,1)&&obj(e.s)&&ganz(e.st,0,2)&&ganz(e.nr,0,49)})&&
 ganz(k.d,-1,2147483647)&&typeof k.aus==='string'&&(k.r===''||k.r==='fertig'||k.r==='hinfaellig')&&Array.isArray(k.p)}
function von(z,id){var L=zettel(z),k=L&&eigen(L,id)?L[id]:null;return gut(k)?k:null}
function notiz(z,k,g,was){k.p.push([heute(z),g,was]);if(k.p.length>MAX_P)k.p.splice(1,1)}
// st: 0 läuft, 1 fertig, 2 vorbei (aufgeräumt)
function laeuft(k){var e=k.g[k.g.length-1];return e&&e.st===0?e:null}

// ── Beginnen ──
function orteVon(c){return[c.k,c.zk].filter(function(k){return ganz(k,0,1048575)})}
function besetzt(z,id,c){var L=zettel(z)||{},O=orteVon(c);return Object.keys(L).some(function(n){return n!==id&&gut(L[n])&&orteVon(L[n].c).some(function(k){return O.indexOf(k)>=0})})}
function goldVon(Z){return(Z.preis||[]).reduce(function(s,p){return s+(p.e==='gold'&&p.n>0?Math.floor(p.n):0)},0)}
function anlegen(z,Z,o,fremd){var K=KO(),B=BU(),S=o&&o.s?eigen(strategien,o.s)?strategien[o.s]:0:null,kette=o&&o.kette,R,W,preis,M;function nein(g){return{ok:0,grund:g}}
 if(AUS||!K||!B)return nein('off');if(!obj(o)||!obj(Z)||!txt(Z.id,12)||S===0)return nein('glied');if(S){W=S.wege.filter(function(w){return w.id===o.w})[0];if(!W)return nein('way');kette=W.kette}
 schritt(z);if(von(z,Z.id))return nein('busy');R=rechne(z,Z.id,kette,o.c);if(!R.ok)return nein(R.grund);if(besetzt(z,Z.id,o.c))return nein('busy');if(Z.tage-(Z.n||0)<R.tage)return nein('days');
 if(!B.deckel(z,Z.id))return nein('book');      // legt das Ziel im Auftragsbuch an
 var c=kopie(o.c);c.ids=[];
 if(fremd){if(K.gebucht(z,Z.id).aus<R.preis)return nein('price');if(R.maenner){c.ids=(o.c.ids||[]).filter(function(p){return K.gebunden(z,p)===Z.id&&mannDa(z,p)});if(c.ids.length<R.maenner)return nein('men')}}
 else{preis=goldVon(Z);if(R.preis>preis)return nein('price');if(preis&&!K.buche(z,Z.id,'preis',-preis,'pm'))return nein('gold');
  if(R.maenner){M=K.binde(z,Z.id,o.c.ids||[]);if(M.length<R.maenner)return nein('men');c.ids=M}}
 if(!zettel(z))z.pm.k={};z.pm.k[Z.id]={v:V,s:S?S.id:'',w:S?W.id:'',c:c,kette:kopie(kette).map(function(e){return e[1]?e:[e[0],{}]}),t:R.t,i:0,g:[],d:-1,r:'',aus:'',p:[]};return{ok:1}}
function start(z,Z,o){return anlegen(z,Z,o,0)}
function fuer(z,id,kette,c){var K=KO(),Z=K&&K.offen(z).filter(function(e){return e.id===id})[0];return Z?anlegen(z,Z,{kette:kette,c:c},1):{ok:0,grund:K?'target':'off'}}

// ── Ein Glied beginnt, endet, scheitert ──
function abEins(z,id,k,e,wie){if(e.st===2)return;var g=G(e.g),s;s=e.s;e.st=2;e.s={};if(!g)return;try{g.ab(z,cVon(z,id,k.c,k.kette[e.i]),s,wie)}catch(x){merke(e.g+'.ab',x)}}
function beginne(z,id,k,n,ersatz){var g=G(n),B=BU(),e,c,A,i;if(!g)return'glied';c=cVon(z,id,k.c,k.kette[k.i]);if(g.maenner>0&&!c.ids.length)return'men';
 e={i:k.i,g:n,e:ersatz,s:{},st:0,nr:0};k.g.push(e);notiz(z,k,n,ersatz?'ersatz':'an');function nein(w){abEins(z,id,k,e,'gescheitert');notiz(z,k,n,'x '+w);return w}
 try{A=g.an(z,c,e.s)}catch(x){merke(n+'.an',x);return nein('error')}
 if(A===null)return nein('target');if(!Array.isArray(A)||A.length>12)return nein('error');
 for(i=0;i<A.length;i++)if(!auftrag(z,id,k,e,A[i]))return nein('order');
 return eng(k,e)?nein('size'):''}
function auftrag(z,id,k,e,a){if(!obj(a)||e.nr>=49)return null;return BU().auf(z,id,e.g,{kern:a.kern,art:a.art,d:a.d,nr:(e.i+1)*100+(e.e?50:0)+(++e.nr)})}
function eng(k,e){return lang(e.s)>MAX_S||lang(k)>MAX_K}
function kern(z,Z,k){if(!k.s)return k.i>=k.kette.length?1:0;var S=eigen(strategien,k.s)?strategien[k.s]:null;try{return S&&S.kern(z,Z)?1:0}catch(x){merke(k.s+'.kern',x);return 0}}
// Gescheitert: Ersatz, sonst weglassen (Beifang), sonst Schluss. '' = es geht weiter, sonst der Grund
function scheitert(z,id,k,e,grund){var platz=k.kette[k.i],g=G(platz[0]),L=e&&e.e?[]:k.t[k.i][2],i;if(e&&e.st===0){abEins(z,id,k,e,'gescheitert');notiz(z,k,e.g,'x '+grund)}else if(!e)notiz(z,k,platz[0],'x '+grund);
 for(i=0;i<L.length;i++)if(!beginne(z,id,k,L[i],1))return'';
 if(frei(g,platz)){k.i++;return''}return grund}
function schluss(k,r,grund){k.r=r;k.aus=grund||'';return r}

// ── Antworten aus dem Auftragsbuch: an das Glied, das gefragt hat ──
function antworten(z,id,k){BU().hole(z,id).forEach(function(a){var nr=+a.kennung.slice(a.kennung.lastIndexOf('.')+1),i=Math.floor(nr/100)-1,ers=nr%100>50?1:0,e=k.g.filter(function(x){return x.i===i&&x.e===ers&&x.g===a.glied&&x.st<2})[0],g=e&&G(e.g);if(!g)return;      // schon aufgeräumt: niemand fragt mehr danach
 try{g.antwort(z,cVon(z,id,k.c,k.kette[i]),e.s,a)}catch(x){merke(e.g+'.antwort',x);if(e.st===0)e.x=1}})}

// ── Ein Tag ──
function tag(z,Z){if(AUS||!KO()||!BU())return'';schritt(z);var id=Z.id,k=von(z,id),t=heute(z),N=(Z.n|0)+1,T=Z.tage,e,g,r,w,rest,j,runden=0,neu;
 if(!k)return'hinfaellig';if(k.r||k.d===t)return k.r;if(!BU().hat(z,id))return schluss(k,'hinfaellig','book');k.d=t;
 antworten(z,id,k);
 k.g.forEach(function(x){var h=G(x.g);if(x.st===1&&h&&h.nach)try{var A=h.nach(z,cVon(z,id,k.c,k.kette[x.i]),x.s);if(Array.isArray(A))A.slice(0,4).forEach(function(a){auftrag(z,id,k,x,a)})}catch(y){merke(x.g+'.nach',y)}});
 while(k.i<k.kette.length&&runden++<MAX_G*4){e=laeuft(k);neu=0;w='';
  if(!e){w=beginne(z,id,k,k.kette[k.i][0],0);neu=1;if(!w)e=laeuft(k);else e=null}
  if(!w&&(!neu||k.t[k.i][0]===0)){g=G(e.g);
   if(!g)w='glied';else if(e.x)w='error';else{try{r=g.tag(z,cVon(z,id,k.c,k.kette[k.i]),e.s)}catch(x){merke(e.g+'.tag',x);r=null;w='error'}
    if(!w&&r==='gescheitert')w='lost';else if(!w&&eng(k,e))w='size';else if(!w&&r==='fertig'){e.st=1;notiz(z,k,e.g,'fertig');k.i++;continue}}}
  // Läuft weiter: passt morgen noch alles hinein, auch wenn es dann erst scheitert?
  if(!w){for(rest=e.e?0:k.t[k.i][1],j=k.i+1;j<k.t.length;j++)rest+=k.t[j][0]+k.t[j][1];if(N+1+rest>T)w='late';else return''}
  j=k.i;w=scheitert(z,id,k,e,w);if(w)return kern(z,Z,k)?schluss(k,'fertig'):schluss(k,'hinfaellig',w);
  if(k.i===j){for(rest=0,j=k.i+1;j<k.t.length;j++)rest+=k.t[j][0]+k.t[j][1];if(N+1+rest<=T)return''}}      // Ersatz ist unterwegs
 if(k.i>=k.kette.length&&kern(z,Z,k))return schluss(k,'fertig');
 return N>=T?schluss(k,'hinfaellig',k.i>=k.kette.length?'core':'late'):''}      // alles getan, die Wirkung wächst noch: beobachten bis zum letzten Tag

// ── Stand: ändert nichts ──
function wartendeAntwort(z,id){var S=z.pm&&z.pm.z&&z.pm.z[id];return !!(S&&S.buch.some(function(e){return e.st===2}))}
function stand(z,Z){var k=von(z,Z.id),e,g,c,X=null,s=null,n;
 if(AUS||!KO()||!BU())return{teil:k?k.i/k.kette.length:0,schritt:['pm.k.rest',{}],spieler:{k:'pm.k.rest',wohin:''}};      // ausgeschaltet: hält an wie Warten auf den Spieler
 if(!k)return{teil:0,schritt:[Z.n||Z.pause?'pm.k.hin.state':'pm.k.ready',{}],spieler:null};n=k.i/k.kette.length;
 if(k.r)return{teil:k.r==='fertig'?1:n,schritt:[k.r==='fertig'?'pm.k.done':'pm.k.hin.'+k.aus,{}],spieler:null};
 if(k.i>=k.kette.length)return{teil:n,schritt:['pm.k.watch',{}],spieler:null};
 e=laeuft(k);g=e&&G(e.g);if(!g)return{teil:n,schritt:['pm.k.ready',{}],spieler:null};
 c=cVon(z,Z.id,k.c,k.kette[k.i]);try{X=g.zeile(z,c,kopie(e.s))}catch(x){merke(e.g+'.zeile',x)}
 if(X&&obj(X.spieler)&&!wartendeAntwort(z,Z.id)&&BU().hat(z,Z.id)&&(g.maenner===0||c.ids.length))s=X.spieler;
 return{teil:n,schritt:X&&Array.isArray(X.satz)?X.satz:['pm.k.ready',{}],spieler:s}}

// ── Ende: jedes begonnene Glied räumt genau einmal auf, das letzte zuerst. Geht auch ausgeschaltet, denn es holt nur heim ──
function ende(z,Z,wie){var id=obj(Z)?Z.id:Z,k=von(z,id),L=zettel(z),i;wie=ENDE[wie]?wie:'abgenommen';if(k){for(i=k.g.length-1;i>=0;i--)abEins(z,id,k,k.g[i],wie);notiz(z,k,'',wie+(k.aus?' '+k.aus:''))}
 if(L){delete L[id];if(!Object.keys(L).length)delete z.pm.k}return k?k.p:[]}
function schritt(z){var K=KO(),L=zettel(z),da={};if(AUS||!K||!L||!z.ko)return;K.offen(z).forEach(function(e){da[e.id]=1});Object.keys(L).forEach(function(id){if(!da[id])ende(z,id,'abgenommen')})}
function protokoll(z,id){var k=von(z,id);return k?kopie(k.p):[]}

var API={AUS:AUS,glied:glied,strategie:strategie,strategien:function(){return Object.keys(strategien).map(function(k){return strategien[k]})},gliedVon:G,pruefe:pruefe,start:start,fuer:fuer,tag:tag,stand:stand,ende:ende,schritt:schritt,protokoll:protokoll,
 pruef:function(){return fehler.slice()}};      // nur für Tests und Werkzeuge
if(NODE)module.exports=API;root.AT3PMKETTE=API;
})(typeof self!=='undefined'?self:globalThis);
