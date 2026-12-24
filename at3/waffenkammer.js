// WAS DIE DATEI TUT: Ordnung in der Waffenkammer (AT3 Schritt WK0, WAFFENKAMMER_FAHRPLAN.md): 29 Regale in sechs Räumen, Reihenfolge nach Stärke und anderen Sortierungen,
// Filter, Seiten zu höchstens 60 Zeilen, Waffenbrief, die 12 Vitrinen und die Sammelauswahl fürs Ausmisten. Reine Auskunft über z.wk (waffen.js), ändert nichts.
// Rente (z.wk.ruhe, Befehl waffeRuhe) liegt in waffen.js, weil die Automatik sie kennen muss. Anfrage im Spiel: glaDaten({kammer:{was:'uebersicht'|'seite'|'brief'|'auswahl', …}}).
// „Stärke“ ist wert() aus waffen.js, nach dem die Automatik ausrüstet; Reihenfolge bei Gleichstand nach Kennung wie dort (vor()). Power: „Simple“ (q 1) in gutem Zustand = 100.
// Kosten: eine Übersicht oder Seite geht einmal über alle Stücke (10.000: wenige ms in Node), Seiten liefern höchstens 60 Zeilen. Kein Zufall, nur Weltkern (Regel 13).
// WK4 (ludus/waffenliste.js, ludus/waffenbrief.js): Zeilen einer Seite tragen dazu gold (Schätzung am Stand) und wer (Name des Trägers); Waffenbrief mit story für die Chronik (Texte lädt der
// Hauptkern), weg (Träger unterwegs oder gleich im Kampf); Anfragen 'leute' (wem darf ich es geben) und 'summe' (was die markierten Stücke bringen, welche inzwischen fort oder vergeben sind).
// Zahlen sind Vorschläge (Regel 11): 8 an der Wand, 12 Vitrinen ab Stufe 1, Schätzpreis 45 % (Mitte von 35–55 %) mit Aufschlag für Geschichte, bis WK1 (AT3STAND.schaetze) da ist.
// GU3 (GUERTEL_FAHRPLAN.md): Regal belt; Waffenbrief eines Gürtels mit guertel {schutz, glance, hold} (Formeln wie 1.0 data.js itemStats, beltGlance, beltHold);
// Anfragen für die Ausrüstungspuppe (ludus/ausruesten.js): 'mann' (was er an jedem Platz trägt, was dafür frei wäre) und 'platz' (freie passende Stücke, stärkstes zuerst, höchstens 60).
// NG8 (ARSENAL_FAHRPLAN.md): Arsenal-Stücke tragen ng [Name, Stufe] (Waffenbrief und Ehrenplatz dazu den Satz). Legendäre und Turnierpreise stehen in der Übersicht unter ehre (eine Rüstung = ein
// Eintrag, stk Teile), nicht an der Wand oder in den Vitrinen; je Regal zählt ehre die freien davon. Anfrage 'arsenal': Verzeichnis (ludus/arsenalbuch.js). ?ng8=0 aus.
// GM3 (ludus/mann-gear.js): Anfrage 'gear' {pid, platz, sort talent|stark, viel 0|1, zuerst Kennung} = 'mann' und dazu die Liste für einen Platz, auch was andere tragen (wer, weg, haelt), mit seinem Talent je Waffenart.
// BG7 (ludus/unten/kerker-rede.js): Anfrage 'boss' {id, namen} = wo die Waffe eines Berüchtigten jetzt ist. Nur was belegt ist, sonst wo:'unbekannt'.
// Notausschalter ?wk=0 oder ?wk0=0: keine Auskunft, Rente wirkt nicht (waffen.js).
(function(root){
'use strict';
var W0=null,H0=null;      // einmal geholt: require je Stück kostet bei 10.000 Stücken zu viel
function WAF(){return W0||(W0=root.AT3WAFFEN||(typeof module!=='undefined'&&module.exports?require('./waffen.js'):null))}
var S0=null;function STD(){var S=root.AT3STAND||S0;if(!S&&typeof module!=='undefined'&&module.exports&&!STD.n++){try{S=S0=require('./waffenstand.js')}catch(e){}}return S&&!S.AUS?S:null}STD.n=0;      // WK1, wenn da
function GES(){return H0||(H0=root.AT3GESCHICHTE||(typeof module!=='undefined'&&module.exports?require('./waffengeschichte.js'):null))}
var N0=null;function BUCH(){if(!root.AT3ARSENALBUCH&&!N0&&typeof root.importScripts==='function'){N0=1;try{root.importScripts('ludus/arsenalbuch.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ARSENALBUCH||(typeof module!=='undefined'&&module.exports?require('./ludus/arsenalbuch.js'):null)}      // NG8
var AUS=!!(root.location&&/[?&]wk0?=0\b/.test(root.location.search||''));
var WAND=8,VITRINEN=12,SEITE=60,SCHAETZ=45,AUFSCHLAG=[1,1.2,1.6,2.5,4,8];

// ── Räume und Regale (fest, Reihenfolge = Lageplan) ──
var RAEUME=['blades','axes','polearms','bows','shields','armour'];
var REGALE=[['dagger','blades',['dagger']],['short','blades',['short']],['gladius','blades',['gladius']],['long','blades',['long']],['greatsword','blades',['greatsword']],
 ['axe','axes',['axe']],['doubleaxe','axes',['doubleaxe']],['throwaxe','axes',['throwaxe']],['club','axes',['club']],['mace','axes',['mace']],['hammer','axes',['hammer']],
 ['spear','polearms',['spear']],['trident','polearms',['trident']],['halberd','polearms',['halberd']],['javelin','polearms',['javelin']],['net','polearms',['net']],
 ['bow','bows',['bow']],['crossbow','bows',['crossbow']],
 ['buckler','shields',['buckler']],['smallshield','shields',['smallshield']],['roundshield','shields',['roundshield']],['scutum','shields',['scutum']],['tower','shields',['tower']],
 ['helm','armour',['helm']],['chestplate','armour',['chestplate']],['arms','armour',['leftarm','rightarm']],['legs','armour',['leftleg','rightleg']],['shoulders','armour',['leftshoulder','rightshoulder']],['belt','armour',['belt']]
].map(function(r){return{id:r[0],raum:r[1],sorten:r[2]}});
var VON={},NR={};REGALE.forEach(function(r,i){NR[r.id]=i;r.sorten.forEach(function(d){VON[d]=r.id})});
function regalVon(s){return s&&VON[s.def]||''}

// ── Werte je Stück ──
function stufe(s){var H=GES();return H&&s.kind==='weapon'&&s.story?H.stufe(s.story.kills|0):0}
function kills(s){return s.story?s.story.kills|0:0}
function power(s){var W=WAF(),d=W.DEF[s.kind]&&W.DEF[s.kind][s.def];if(!d)return 0;return Math.round(W.wert(s)/((s.kind==='weapon'?10:d[0])*1000)*100)}
// Was es am Stand ungefähr bringt: Schätzung des Marktstands (WK1, waffenstand.js schaetzung), ohne ihn dieselbe Rechnung hier
function schaetze(s){var St=STD();if(St&&typeof St.schaetzung==='function')return St.schaetzung(s);var W=WAF();
 return Math.max(1,Math.floor(W.preis(s)*W.zustand(s)*(1+(s.forgeQuality||0))*AUFSCHLAG[stufe(s)]*SCHAETZ/100))}      // WK4: auf das Goldstück gleich wie zahl() dort (der Stand wird erst beim ersten Verkauf geladen)
function vitrinenfaehig(s){return s.src==='boss'||(s.kind==='weapon'&&kills(s)>=WAF().STUFE1)}
// Lage aller Stücke einmal je Aufruf: Träger, Vitrinen
function lage(z){var W=WAF(),wk=z.wk,T=W.traeger(z),K=[],i,s;for(i=0;i<wk.teile.length;i++){s=wk.teile[i];if(vitrinenfaehig(s)&&!W.ehre(s))K.push({s:s,i:i})}
 K.sort(function(a,b){return kills(b.s)-kills(a.s)||(GES()?GES().rang(b.s)-GES().rang(a.s):0)||W.wert(b.s)-W.wert(a.s)||(a.s.id<b.s.id?-1:a.s.id>b.s.id?1:0)});
 var V={},L=K.slice(0,VITRINEN).map(function(e){V[e.s.id]=1;return e.s});return{T:T,V:V,L:L}}
// marke: f = festgehalten, r = in Rente, v = in der Vitrine, s = geschützt (Sammelknöpfe lassen es aus)
function marke(z,s,lg){var W=WAF(),m='';if(z.wk.fest[s.id])m+='f';if(W.ruht(z,s.id))m+='r';if(lg.V[s.id])m+='v';if(lg.V[s.id]||W.geschuetzt(z,s))m+='s';return m}
function kurz(z,s,lg){var t=lg.T[s.id],r={id:s.id,def:s.def,kind:s.kind,q:s.q,mat:s.kind==='armor'?s.material||'leather':'',power:power(s),zustand:Math.round(WAF().zustand(s)*100),
 kills:kills(s),stufe:stufe(s),name:s.story&&s.story.name||'',src:s.src||'',pid:t?t[0]:0,marke:marke(z,s,lg)};if(s.lb!=null)r.lb=s.lb;if(s.modell){r.modell=s.modell;var g=WAF().schild(s);if(g)r.ng=[g[0],g[1]]}return r}
// NG8: Ehrenplatz. Je Modell ein Eintrag; bei Rüstung steht der Helm für den Satz
function ehrenplatz(z,M,lg){var B=BUCH();return Object.keys(M).map(function(k){var L=M[k],s=L[0];L.forEach(function(x){if(x.def==='helm'&&s.def!=='helm'||x.def===s.def&&lg.T[s.id]&&!lg.T[x.id])s=x});var r=kurz(z,s,lg),g=WAF().schild(s);if(!g)return null;
 r.ng=g;r.stk=L.length;if(r.pid)r.wer=wer(z,r.pid);return r}).filter(Boolean).sort(function(a,b){return B?B.rang(a.ng[1])-B.rang(b.ng[1])||(a.modell<b.modell?-1:1):0})}
// Stärkste zuerst, bei Gleichstand die kleinere Kennung (wie die Automatik). Für schnelles Sortieren bekommt jede Kennung einmal ihren Rang (r), neu nur, wenn Stücke kommen oder gehen
var RANG=typeof WeakMap==='function'?new WeakMap():null;
function raenge(wk){var c=RANG&&RANG.get(wk),k=wk.nr+':'+wk.teile.length;if(c&&c.k===k)return c.m;var I=wk.teile.map(function(s){return s.id}).sort(),m=new Map();
 for(var i=0;i<I.length;i++)m.set(I[i],i);if(RANG)RANG.set(wk,{k:k,m:m});return m}
function vor(a,b){return b.w-a.w||(a.r!=null&&b.r!=null?a.r-b.r:a.s.id<b.s.id?-1:a.s.id>b.s.id?1:0)}

// ── Übersicht: alles, was der Raum zum Zeichnen braucht ──
// je Regal {id, raum, n, frei, getragen, wand:[kurz × 8]}; an der Wand hängen die stärksten Stücke in der Kammer, ohne Getragenes und ohne die in den Vitrinen
// raus (WK3): die stärksten getragenen Stücke, nur so viele, wie an der Wand Haken frei sind (heller Umriss „Out with …“)
function uebersicht(z){var W=WAF();if(!z.wk)return{regale:REGALE.map(function(r){return{id:r.id,raum:r.raum,n:0,frei:0,getragen:0,wand:[],raus:[]}}),vitrinen:[],n:0,frei:0};
 var lg=lage(z),R=REGALE.map(function(r){return{id:r.id,raum:r.raum,n:0,frei:0,getragen:0,ehre:0,b:[],t:[]}}),n=0,fr=0,E={};
 z.wk.teile.forEach(function(s){var k=NR[regalVon(s)];if(k==null)return;var r=R[k];r.n++;n++;var tr=!!lg.T[s.id];if(tr)r.getragen++;else{r.frei++;fr++}if(W.ehre(s)&&W.schild(s)){(E[s.modell]||(E[s.modell]=[])).push(s);if(!tr)r.ehre++;return}if(lg.V[s.id])return;
  var e={s:s,w:W.wert(s)},B=tr?r.t:r.b,i=B.length;if(i===WAND&&vor(e,B[i-1])>=0)return;while(i>0&&vor(e,B[i-1])<0)i--;B.splice(i,0,e);if(B.length>WAND)B.pop()});
 return{ehre:ehrenplatz(z,E,lg),regale:R.map(function(r){return{id:r.id,raum:r.raum,n:r.n,frei:r.frei,getragen:r.getragen,ehre:r.ehre,wand:r.b.map(function(e){return kurz(z,e.s,lg)}),raus:r.t.slice(0,WAND-r.b.length).map(function(e){return kurz(z,e.s,lg)})}}),
  vitrinen:lg.L.map(function(s){return kurz(z,s,lg)}),verloren:(z.wk.leg||[]).map(function(e){return{id:e.id,name:e.name,def:e.def,q:e.q,kills:e.kills,tag:e.tag,wer:e.wer,durch:e.durch}}),n:n,frei:fr}}      // verloren (WK6): Legenden, die beim Feind blieben

// ── Liste eines Regals ──
var SORT={stark:1,kills:1,neu:1,zustand:1,preis:1},FILTER={alle:1,frei:1,getragen:1,beute:1};
// Liefert die Stücke des Regals in Reihenfolge, als Liste von Stellen in wk.teile. Schlüssel liegen in festen Zahlenfeldern (kein Objekt je Stück), damit 10.000 schnell gehen.
var BUF=null;
function felder(n){if(!BUF||BUF.n<n){var m=Math.max(n,1024);BUF={n:m,k:new Float64Array(m),w:new Float64Array(m),r:new Int32Array(m)}}return BUF}
function sortiert(z,regal,sort,filter,lg){var W=WAF(),wk=z.wk;if(!wk)return new Int32Array(0);var RG=raenge(wk),T=wk.teile,F=felder(T.length),K=F.k,Wn=F.w,R=F.r,L=[];
 for(var i=0;i<T.length;i++){var s=T[i];if(regalVon(s)!==regal)continue;var t=!!lg.T[s.id];
  if(filter==='frei'&&t||filter==='getragen'&&!t||filter==='beute'&&s.src!=='loot')continue;L.push(i);
  if(sort==='neu')continue;Wn[i]=-W.wert(s);R[i]=RG.get(s.id);K[i]=sort==='kills'?-kills(s):sort==='zustand'?W.zustand(s):sort==='preis'?-schaetze(s):0}
 var I=Int32Array.from(L);I.sort(sort==='neu'?function(a,b){return b-a}:function(a,b){return K[a]-K[b]||Wn[a]-Wn[b]||R[a]-R[b]});return I}
// WK4: Zeile der Liste = Kurzform, dazu Schätzpreis und Name des Trägers (auch wer gerade unterwegs ist)
function wer(z,pid){var p=WAF().person(z,pid);return p&&p.g&&String(p.g.name||'')||''}
function zeile(z,s,lg){var r=kurz(z,s,lg);r.gold=schaetze(s);if(r.pid)r.wer=wer(z,r.pid);return r}
// {regal, sort, filter, ab, n} → {regal, sort, filter, ab, gesamt, zeilen:[kurz]} mit höchstens 60 Zeilen
function seite(z,w){w=w||{};var regal=NR[w.regal]!=null?w.regal:REGALE[0].id,sort=SORT[w.sort]?w.sort:'stark',filter=FILTER[w.filter]?w.filter:'alle',lg=z.wk?lage(z):null;
 var E=lg?sortiert(z,regal,sort,filter,lg):[],ab=Math.max(0,Math.min(E.length,Math.floor(+w.ab)||0)),n=Math.max(1,Math.min(SEITE,Math.floor(+w.n)||SEITE)),Z=[];
 for(var i=ab;i<Math.min(E.length,ab+n);i++)Z.push(zeile(z,z.wk.teile[E[i]],lg));return{regal:regal,sort:sort,filter:filter,ab:ab,gesamt:E.length,zeilen:Z}}

// ── GU3: Werte eines Gürtels, Puppe, Auswahl für einen Platz ──
function klemm(v,a,b){return Math.max(a,Math.min(b,v))}
function guertel(s){var W=WAF(),d=W.DEF.armor.belt,m=s.material||'leather',q=klemm(s.q|0,0,6),r=s.rolls||{},b=s.refinement&&s.refinement.bonus||0;
 return{schutz:d[0]*(m==='leather'?.65:m==='medium'?.82:1)*(q?Math.pow(4,(q-1)/5):.78)*(.55+.45*W.zustand(s))*(r.protection==null?1:r.protection)*(1+klemm(s.forgeQuality||0,-.1,.1)+klemm(b,0,.1)),
  glance:klemm(3+q+(r.glance||0),0,11),hold:klemm((m==='leather'?3:m==='medium'?2.5:2)+.5*q+(r.hold||0),0,10)}}
// Darf er dieses freie Stück jetzt nehmen? Nichts Getragenes, nichts in Rente, nichts, was für einen anderen festgehalten wird
function frei(z,s,lg,pid,g){var W=WAF(),f=z.wk.fest[s.id];return !lg.T[s.id]&&!W.ruht(z,s.id)&&(!f||f===pid)&&W.passt(g,s)}
function mannVon(z,pid){var p=z.gla&&z.gla.per[pid];return p&&p.g&&!p.g.dead?p.g:null}
function mann(z,pid){var W=WAF(),g=mannVon(z,pid),lg,T,N={},L=[],id;if(!z.wk||!z.gla)return null;for(id in z.gla.per)if(mannVon(z,id))L.push(+id);L.sort(function(a,b){return a-b});if(!g)return{pid:0,leute:L};
 lg=lage(z);T=z.wk.trag[pid]||{};z.wk.teile.forEach(function(s){if(frei(z,s,lg,pid,g)){var p=W.platzVon(s);N[p]=(N[p]|0)+1}});
 return{aus:z.wk.gm&&z.wk.gm.aus&&WAF().NUM()&&!WAF().NUM().AUS?1:0,/* GM7 */pid:pid,name:String(g.name||''),rolle:g.role||'Soldat',weg:W.gesperrt(z,pid)?1:0,leute:L,plaetze:W.PLATZ.map(function(p){var s=T[p]&&W.stueck(z,T[p]);return{p:p,hat:s?kurz(z,s,lg):null,frei:N[p]|0,leer:W.istLeer(z,pid,p)?1:0}})}}
function platz(z,pid,p){var W=WAF(),g=mannVon(z,pid),lg,L=[],T,h;if(!z.wk||!g||W.PLATZ.indexOf(p)<0)return null;lg=lage(z);T=z.wk.trag[pid];h=T&&T[p]&&W.stueck(z,T[p]);
 z.wk.teile.forEach(function(s){if(W.platzVon(s)===p&&frei(z,s,lg,pid,g))L.push({s:s,w:W.wert(s)})});L.sort(vor);
 return{pid:pid,name:String(g.name||''),platz:p,weg:W.gesperrt(z,pid)?1:0,leer:W.istLeer(z,pid,p)?1:0,hat:h?platzZeile(z,h,lg):null,gesamt:L.length,zeilen:L.slice(0,SEITE).map(function(e){return platzZeile(z,e.s,lg)})}}
function platzZeile(z,s,lg){var r=kurz(z,s,lg);if(s.def==='belt')r.guertel=guertel(s);return r}

// GM3: Seite Gear. Alles, was er an diesem Platz tragen darf, auch von anderen Leuten (nur nichts in Rente). Nach Talent (Soll je Waffenart, „?“ ganz unten, untereinander nach Stärke) oder nach Stärke.
// Ohne viel: je Waffenart die JE stärksten (Stärke: die KURZ stärksten), sonst höchstens VIEL. Was er trägt, ist immer dabei. haelt = für wen es festgehalten wird
var JE=4,KURZ=40,VIEL=300;
function gear(z,w){var W=WAF(),pid=+w.pid|0,p=w.platz,g=mannVon(z,pid),r=mann(z,pid),lg,L=[],K={},N={},E,A,h;if(!r||!g)return r;A=z.wk.gm&&z.wk.gm.a[pid]||{};r.art={};for(var a in A)r.art[a]=A[a];
 if(W.PLATZ.indexOf(p)<0)return r;lg=lage(z);h=(z.wk.trag[pid]||{})[p];
 function talent(s){if(s.kind!=='weapon')return null;if(K[s.def]===undefined)K[s.def]=unbek(z,pid,s)?'?':Math.round(klemm(+(g.caps&&g.caps.weapons&&g.caps.weapons[s.def])||0,0,100));return K[s.def]}
 var nachT=w.sort!=='stark'&&p!=='shield'&&!W.DEF.armor[p];
 z.wk.teile.forEach(function(s){if(W.platzVon(s)!==p||W.ruht(z,s.id)||!W.passt(g,s))return;var k=nachT?talent(s):0;L.push({s:s,w:W.wert(s),k:k==='?'?-1:k})});
 L.sort(function(x,y){return y.k-x.k||(nachT&&x.s.def!==y.s.def?x.k<0?vor(x,y):x.s.def<y.s.def?-1:1:0)||vor(x,y)});
 E=w.viel?L.slice(0,VIEL):nachT?L.filter(function(e){var d=e.s.def;N[d]=(N[d]|0)+1;return N[d]<=JE||e.s.id===h}):L.slice(0,KURZ);
 if(w.zuerst&&typeof w.zuerst==='string')L.forEach(function(e){if(e.s.id===w.zuerst)E=[e].concat(E.filter(function(x){return x!==e}))});      // GM8: aus dem Waffenbrief gewählt
 if(h&&!E.some(function(e){return e.s.id===h}))L.forEach(function(e){if(e.s.id===h)E.push(e)});
 r.platz=p;r.gesamt=L.length;r.zeilen=E.map(function(e){var s=e.s,q=platzZeile(z,s,lg),f=z.wk.fest[s.id];q.k=talent(s);if(q.pid){q.wer=wer(z,q.pid);q.weg=q.pid!==pid&&W.gesperrt(z,q.pid)?1:0}if(f){q.haelt=f;if(f!==pid)q.haeltName=wer(z,f)}return q});return r}

// ── Waffenbrief ──
function brief(z,id){var W=WAF(),H=GES(),s=z.wk&&W.stueck(z,id);if(!s)return null;var lg=lage(z),r=kurz(z,s,lg),h=s.story||null,st=r.stufe,S=H&&H.STUFEN;
 if(r.ng)r.ng=W.schild(s);if(W.ehrenpreis(s))r.unver=1;r.regal=regalVon(s);r.raum=REGALE[NR[r.regal]].raum;r.listenpreis=W.preis(s);r.schaetzung=schaetze(s);r.arbeit=s.forgeQuality||0;r.maker=s.maker||'';r.forgedDay=s.forgedDay!=null?s.forgedDay:null;
 r.fest=z.wk.fest[s.id]||0;r.ruhe=W.ruht(z,s.id)?1:0;r.vitrine=lg.V[s.id]?1:0;
 if(h){r.kaempfe=h.fights|0;r.siege=h.wins|0;r.vor=h.vor|0;r.seit=h.acquired|0;r.traeger=(h.owners||[]).map(function(o){return Object.assign({},o)});r.rang=H?H.rang(s):0;r.chronik=H?H.chronik(s):[]}
 else{r.kaempfe=0;r.siege=0;r.vor=0;r.traeger=[];r.rang=0;r.chronik=[]}
 r.gold=r.schaetzung;r.ort=s.ort||'';r.von=s.von||'';if(h)r.story=JSON.parse(JSON.stringify(h));if(r.pid){r.wer=wer(z,r.pid);r.weg=W.gesperrt(z,r.pid)?1:0}
 if(S&&s.kind==='weapon'&&st<5)r.naechste={stufe:st+1,name:S[st+1].name,ab:S[st+1].ab,fehlt:S[st+1].ab-r.kills};
 if(s.modell&&s.q===6&&W.arsenal()){var mm=W.arsenal().merkmale(s);if(mm.length)r.mm=mm}      // NG10: Unterschied zum gewöhnlichen Legendary, aus denselben rolls wie im Kampf
 if(H&&s.kind==='weapon')r.boni=H.boni(s);if(s.def==='belt')r.guertel=guertel(s);return r}

// ── Sammelauswahl fürs Ausmisten ──
// {regal, art:'schwaecher'|'beste'|'beute', id, n} → Kennungen. Nie: Getragenes, Geschütztes (ab Stufe 1, Boss, festgehalten, in Rente), Vitrinen.
// schwaecher: alles im Regal von id, was in „Strongest“ hinter id steht · beste: im Regal alles außer den n stärksten Stücken in der Kammer · beute: alle Beutestücke (im Regal oder überall)
// Ist der Marktstand (WK1) da, rechnet er: dieselbe Regel für Vorschau und Befehl standHin. Sonst dieselbe Regel hier.
var SAMMEL={schwaecher:1,beste:1,beute:1};
function auswahlIds(z,w){var W=WAF(),St=STD();w=w||{};if(!z.wk||!SAMMEL[w.art])return[];if(w.regal!=null&&NR[w.regal]==null)return[];
 if(St&&typeof St.auswahl==='function'){var q={art:w.art,regal:w.regal,id:w.id,n:w.art==='beste'?Math.max(0,Math.floor(+w.n)||0):w.n};return St.auswahl(z,q).ids.slice()}var lg=lage(z),art=w.art,regal=w.regal,s0=null;
 if(art==='schwaecher'){s0=W.stueck(z,w.id);if(!s0)return[];regal=regalVon(s0)}
 if(art!=='beute'&&NR[regal]==null)return[];if(art==='beute'&&regal!=null&&NR[regal]==null)return[];
 function weg(s){return !lg.T[s.id]&&!lg.V[s.id]&&!W.geschuetzt(z,s)}
 if(art==='beute'){var R=[];z.wk.teile.forEach(function(s){if(s.src==='loot'&&(regal==null||regalVon(s)===regal)&&weg(s))R.push(s.id)});return R}
 var I=sortiert(z,regal,'stark','frei',lg),T=z.wk.teile,E=[],k=0,i;for(i=0;i<I.length;i++)E.push(T[I[i]]);
 if(art==='schwaecher'){var e0={s:s0,w:W.wert(s0)};E=E.filter(function(s){return W.wert(s)<e0.w})}      // WK4: gleich Starkes bleibt, wie am Stand
 else if(art==='beste'){k=Math.max(0,Math.floor(+w.n)||0);E=E.slice(k)}else return[];
 return E.filter(weg).map(function(s){return s.id})}
function auswahl(z,w){var W=WAF(),I=auswahlIds(z,w),g=0;I.forEach(function(id){g+=schaetze(W.stueck(z,id))});return{ids:I,n:I.length,gold:g}}
// ── WK4: Wem darf ich es geben? Nur wer es tragen kann (Klassenregeln wie die Automatik); weg = unterwegs oder gleich im Kampf; hat = was er an diesem Platz trägt ──
// KH2: Wer dafür noch Fragezeichen hat, steht mit „?“ da und zählt beim Sortieren nicht mit
function unbek(z,pid,s){var A=root.AT3ASSESS||(typeof module!=='undefined'&&module.exports?require('./assessment.js'):null);return !!(A&&s.kind==='weapon'&&!A.bekannt(pid,'weapons:'+s.def,z))}
function leute(z,id){var W=WAF(),s=z.wk&&W.stueck(z,id),a=z.gla,L=[];if(!s||!a)return null;var lg=lage(z),pl=W.platzVon(s);
 for(var pid in a.per){var g=a.per[pid]&&a.per[pid].g;if(!g||g.dead||!W.passt(g,s))continue;var T=z.wk.trag[pid],h=T&&T[pl]&&W.stueck(z,T[pl]);
  L.push({pid:+pid,name:String(g.name||''),rolle:g.role||'Soldat',k:unbek(z,pid,s)?'?':s.kind==='weapon'?Math.round(Math.max(0,Math.min(100,g.caps&&g.caps.weapons&&+g.caps.weapons[s.def]||0))):null,weg:W.gesperrt(z,pid)?1:0,hat:h?kurz(z,h,lg):null,er:h&&h.id===id?1:0})}
 L.sort(function(x,y){return x.weg-y.weg||(+y.k||0)-(+x.k||0)||x.pid-y.pid});return{id:id,ruhe:W.ruht(z,id)?1:0,leute:L}}
// WK4: Markierte Stücke nachzählen. ids = markiert, an = davon bewusst auch vom Mann genommen. Zurück: n und gold nur der Stücke, die wirklich gehen;
// fort = gibt es nicht mehr, vergeben = trägt inzwischen jemand (nicht bewusst markiert), weg = Träger ist nicht zu Hause
function summe(z,w){var W=WAF(),R={n:0,gold:0,fort:[],vergeben:[],weg:[]},an={},da={};if(!z.wk||!w||!Array.isArray(w.ids))return R;var T=W.traeger(z);(Array.isArray(w.an)?w.an:[]).forEach(function(id){an[id]=1});
 w.ids.slice(0,W.MAX).forEach(function(id){if(typeof id!=='string'||da[id])return;da[id]=1;var s=W.stueck(z,id),t=T[id];if(!s){R.fort.push(id);return}if(t&&!an[id]){R.vergeben.push(id);return}if(t&&W.gesperrt(z,t[0])){R.weg.push(id);return}R.n++;R.gold+=schaetze(s)});return R}
// Für den Marktstand (waffenstand.js kurz): ein Stück in der Kurzform, auch eines, das gerade am Stand liegt (dann ohne Träger)
function kurzVon(s,wk){var z={wk:wk||{teile:[],trag:{},fest:{}}};return kurz(z,s,{T:wk?WAF().traeger(z):{},V:{}})}

// ── BG7: Wo ist die Waffe dieses Berüchtigten? ──
// {wo:'hand' wer | 'vitrine' | 'wand' | 'kammer' | 'stand' gold | 'heimweg' | 'verkauft' tag?, wer?, gold? | 'verloren' wer? | 'unbekannt', name?, def?, ruhe?}. namen = seine drei Waffennamen (Protokoll des Stands und Legenden kennen nur den Namen)
function bossWaffe(z,id,namen){var W=WAF(),wk=z.wk,N=Array.isArray(namen)?namen:[],i,s,L,a=z.gla,r=null;function mein(s){return !!s&&s.src==='boss'&&s.boss===id}function aus(wo,s,o){return Object.assign({wo:wo,name:s.story&&s.story.name||s.name||s.sn||'',def:s.def||''},o||{})}
 for(i=0;i<wk.teile.length;i++)if(mein(wk.teile[i])){s=wk.teile[i];var t=W.traeger(z)[s.id],n=t?wer(z,t[0]):'',o=W.ruht(z,s.id)?{ruhe:1}:{};if(t)return aus('hand',s,{wer:n});
   var u=uebersicht(z);return aus(u.vitrinen.some(function(q){return q.id===s.id})?'vitrine':u.regale.some(function(g){return g.wand.some(function(q){return q.id===s.id})})?'wand':'kammer',s,o)}
 L=z.wv&&z.wv.teile||[];for(i=0;i<L.length;i++)if(mein(L[i].s))return aus('stand',L[i].s,{gold:L[i].preis|0});
 (a&&a.ang&&a.ang.zug||[]).forEach(function(t){(t.beute||[]).forEach(function(q){if(mein(q))r=q})});(a&&a.rz&&a.rz.b&&a.rz.b.stue||[]).forEach(function(q){if(mein(q))r=q});if(r)return aus('heimweg',r);
 var A=null;(z.wv&&z.wv.auf||[]).forEach(function(e){if(mein(e[1]))A=e});L=(z.wv&&z.wv.log||[]).filter(function(q){return A?q.id===A[1].id&&q.tag===A[0]:!!q.sn&&N.indexOf(q.sn)>=0})[0];
 if(A||L)return aus('verkauft',A?A[1]:L,Object.assign({tag:A?A[0]:L.tag},L?{wer:String(L.name||''),gold:L.gold|0}:{}));
 L=(wk.leg||[]).filter(function(e){return e.name&&N.indexOf(e.name)>=0})[0];if(L)return aus('verloren',L,{wer:L.wer||''});return{wo:'unbekannt'}}

// ── An das Spiel (gladiatoren.js daten {kammer:{was,…}}) ──
function daten(z,w){if(AUS||!z.wk)return null;w=w&&typeof w==='object'?w:{was:'uebersicht'};
 if(w.was==='boss')return typeof w.id==='string'?bossWaffe(z,w.id,w.namen):null;
 if(w.was==='arsenal'){var N=BUCH();return N?N.daten(z):null}if(w.was==='seite')return seite(z,w);if(w.was==='brief')return typeof w.id==='string'?brief(z,w.id):null;if(w.was==='auswahl')return auswahl(z,w);if(w.was==='leute')return typeof w.id==='string'?leute(z,w.id):null;if(w.was==='summe')return summe(z,w);if(w.was==='mann')return mann(z,+w.pid|0);if(w.was==='gear')return gear(z,w);if(w.was==='numerius'){var NU=WAF().NUM();return NU?NU.daten(z):null}/* GM7 */if(w.was==='platz')return platz(z,+w.pid|0,w.platz);return uebersicht(z)}

var A={REGALE:REGALE,RAEUME:RAEUME,WAND:WAND,VITRINEN:VITRINEN,SEITE:SEITE,AUFSCHLAG:AUFSCHLAG,regalVon:regalVon,power:power,schaetze:schaetze,uebersicht:uebersicht,seite:seite,brief:brief,
 auswahl:auswahl,auswahlIds:auswahlIds,leute:leute,summe:summe,guertel:guertel,kurz:kurzVon,daten:daten,get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.AT3KAMMER=A;
})(typeof self!=='undefined'?self:this);
