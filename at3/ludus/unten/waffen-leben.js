// WAS DIE DATEI TUT: Leben in der Waffenkammer unter Tage (WAFFENKAMMER_FAHRPLAN.md, Schritt WK7): self.L4KLEBEN. Drei Teile:
// 1) Reine Rechnung (auch Node): fakten(s) macht aus einem Stück (Kurzform aus waffenkammer.js) die Werte für die Sprüche, sprueche(s) alle passenden Zeilen, unterschied(alt, neu, stand)
//    vergleicht zwei Bestände (L4REGALE.daten) und liefert, was wirklich passiert ist: rein (neu einsortiert), zurueck (vom Stand zurück), stand (zur Klappe), weg (ohne Stand fort),
//    holen/bringen/tausch (ein Gladiator nimmt oder bringt ein Stück, erkannt an u.raus mit pid), verwaist (Stück kommt ohne seinen Träger zurück). Grundregel wie TH4/TH7:
//    jede Zahl, jeder Name kommt aus dem Stück; fehlt ein Wert oder passt die Bedingung nicht (BED), fällt die Zeile weg. Texte sprache/waffen-leben-en.json (über 60 Zeilen zu echten Stücken).
// 2) Hauptkern, unten im Gewölbe: Numerius, Keeper of Edges (echte 1.0-Figur aus dem Kampfkern, KK.ludusbild; bis dahin Ersatzbild) steht hinter dem Pult. Ändert sich der Bestand,
//    trägt er Neues ins Regal, Verkauftes vom Regal zur Klappe (mit dem echten Waffenbild in der Hand, KK.waffenbild über L4KAMMER.frage) und sagt etwas dazu. Sonst geht er ab und zu an
//    ein Regal und spricht über ein echtes Stück, zählt am Pult oder wetzt (Wetzgeräusch als Blase). Gladiatoren (SF5-Bildstreifen, L4LEUTE.bild) kommen die Treppe herunter, wenn sie
//    laut Daten ein Stück genommen oder zurückgebracht haben, gehen zum Regal und wieder hinauf; höchstens zwei zugleich. Wege: Breitensuche auf der Gehkarte (wie kaserne.js), nie durch Regale.
//    Ratten huschen an zwei Wänden aus ihrem Loch, Staub tanzt im Licht und staubt auf, wenn etwas ins Regal kommt.
// 3) Blasen: höchstens zwei zugleich in der ganzen Kammer, auch mit anderen Teilen (gemeinsame Liste self.L4KBLASEN: belegen(id), frei(id), zahl()). Nur nah herangezoomt (ab Zoom 1).
// Kosten: je Figur ein drawImage, Blasen 4 Bilder je Sekunde, Ratten und Staub 8; Bestand wird einmal je Sekunde verglichen (eine kurze Kennung je Regal). Nichts im Spielstand, kein Spielzufall.
// Notausschalter ?wk7=0 (auch ?wk=0, ?wk2=0). Werkzeug tools/wk-leben.cjs (bilder, mess, lauf), Test tests/at3-wk7.cjs.
(function(root){
'use strict';
var D=root.document,KNOTEN=typeof module!=='undefined'&&module.exports,Q=!KNOTEN&&root.location&&root.location.search||'';
if(!KNOTEN&&/[?&](wk|wk2|wk7)=0(?![0-9])/.test(Q))return;
var TX=null,MAXBL=2,V_GEH=46,SCHR='"AT3 Text",monospace';
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function fuelle(t,w){var ok=true,s=t.replace(/\{(\w+)\}/g,function(m,k,i){var v=w[k];if(v==null||v===''){ok=false;return''}v=String(v);var vor=t.slice(0,i);return!vor||/[.?!]\s+$/.test(vor)?gross(v):v});return ok?s:null}

// ══════ 1) Rechnung ══════
var REGAL_VON=null;      // Sorte → Regal (aus L4KAMMER.REGALE oder für Node von außen gesetzt)
function regalVon(s){if(!s)return null;if(REGAL_VON)return REGAL_VON(s);var K2=root.L4KAMMER;return K2&&K2.regalVon?K2.regalVon(s):null}
function prozent(s){var z=s&&s.zustand!=null?+s.zustand:1;return Math.max(0,Math.min(100,Math.round(z<=1.0001?z*100:z)))}      // unten 0 bis 1 (waffen-regale.js), im Weltkern Prozent
function vorname(pid){if(pid==null||pid==='')return'';if(typeof pid==='string'&&!/^\d+$/.test(pid))return pid.split(' ')[0];var G=root.AT3SPIEL&&root.AT3SPIEL.glad,p=G&&G.per&&G.per[pid];return p&&p.name?String(p.name).split(' ')[0]:''}
function lebt(pid){var G=root.AT3SPIEL&&root.AT3SPIEL.glad;return !!(G&&G.per&&G.per[pid])}
// o: {rang: Platz an der Wand (0 = stärkstes), frei: freie Stücke im Regal}
function fakten(s,o){if(!s||!TX)return null;o=o||{};var rg=o.regal||regalVon(s),q=s.q|0,st=s.stufe|0;
 return{id:s.id,waffe:s.kind==='weapon',def:s.def,piece:TX.stueck[s.def]||'',shelf:rg&&TX.regal[rg]||'',regal:rg,q:q,grade:TX.guete[q]||'',power:s.power|0,cond:prozent(s),kills:s.kills|0,stufe:st,tier:st?TX.stufen[st]||'':'',
  name:s.name||'',loot:s.src==='loot',pid:s.pid||null,glad:s.pid?vorname(s.pid):'',rang:o.rang==null?-1:o.rang,frei:o.frei|0}}
// Wann eine Gruppe von Zeilen zu einem Stück passt (Bedingung = die Behauptung der Zeilen)
var BED={
 named:function(f){return !!f.name&&f.waffe},
 viele:function(f){return f.waffe&&f.kills>=10},
 kills:function(f){return f.waffe&&f.kills>=3&&f.kills<10},
 eins:function(f){return f.waffe&&f.kills===1},
 keine:function(f){return f.waffe&&f.kills===0&&!f.stufe},
 ruestung:function(f){return !f.waffe},
 beute:function(f){return f.loot},
 rost:function(f){return f.cond<25},
 abgenutzt:function(f){return f.cond>=25&&f.cond<60},
 scharf:function(f){return f.waffe&&f.cond>=90},
 hoch:function(f){return f.q>=4},
 niedrig:function(f){return f.q<=1},
 bester:function(f){return f.rang===0&&f.frei>1&&!f.pid},
 stufe:function(f){return f.waffe&&f.stufe>=2},
 getragen:function(f){return !!f.glad}
};
// Alle Zeilen über ein Stück: [{id, text}]
function sprueche(s,o){var f=fakten(s,o),aus=[];if(!f)return aus;Object.keys(BED).forEach(function(k){var L=TX.stueckZ[k];if(!L||!BED[k](f))return;L.forEach(function(t,i){var x=fuelle(t,f);if(x)aus.push({id:'s.'+k+'.'+i,text:x})})});return aus}
// Zeilen zu einem Ereignis: gruppe 'ereignis' | 'gladiator' | 'pult' | 'ratte'
function zeilen(gruppe,key,w){var L=TX&&TX[gruppe]&&TX[gruppe][key];if(!L)return[];var aus=[];L.forEach(function(t,i){var x=fuelle(t,w);if(x)aus.push({id:gruppe+'.'+key+'.'+i,text:x})});return aus}
// Auswahl ohne Wiederholung (je Sitzung), fest aus dem Zähler: kein Spielzufall
var GESAGT={};
function waehle(L,nr){if(!L||!L.length)return null;var f=L.filter(function(z){return!GESAGT[z.id]});if(!f.length){L.forEach(function(z){delete GESAGT[z.id]});f=L}var z=f[hash('w'+nr)%f.length];GESAGT[z.id]=1;return z.text}
// Werte für Ereigniszeilen
function werte(s,o){var f=s?fakten(s,o):{};if(!f)return null;o=o||{};var w={};for(var k in f)w[k]=f[k];if(o.n!=null)w.n=o.n;if(o.regal){w.shelf=TX.regal[o.regal]||w.shelf;w.regal=o.regal}if(o.glad)w.glad=o.glad;if(o.total!=null)w.total=o.total;
 if(o.alt)w.old=TX.stueck[o.alt.def]||'';if(o.neu)w['new']=TX.stueck[o.neu.def]||'';return w}
function ereignisZeile(e,nr){var w,L;switch(e.art){
 case'rein':w=werte(e.s,{n:e.n,regal:e.regal});L=e.s&&e.n===1?zeilen('ereignis',e.s.src==='loot'?'rein1beute':'rein1',w).filter(function(z){return z.id!=='ereignis.rein1.1'||!(e.s.kills|0)}):[];if(!L.length)L=zeilen('ereignis','rein',w);break;
 case'zurueck':L=zeilen('ereignis','zurueck',werte(null,{n:e.n,regal:e.regal}));break;
 case'stand':w=werte(e.s,{n:e.n,regal:e.regal});L=e.s&&e.n===1?zeilen('ereignis',(e.s.kills|0)>=3?'stand1kills':'stand1',w):zeilen('ereignis','stand',w);break;
 case'weg':L=zeilen('ereignis','weg',werte(null,{n:e.n,regal:e.regal}));break;
 case'holen':case'bringen':case'verwaist':L=zeilen('ereignis',e.art,werte(e.s,{glad:vorname(e.pid),regal:e.regal}));break;
 case'tausch':L=zeilen('ereignis','tausch',werte(e.neu,{glad:vorname(e.pid),alt:e.alt,neu:e.neu}));break;
 default:L=[]}
 return waehle(L,nr)}
function gladiatorZeile(e,nr){var w=e.art==='tausch'?werte(e.neu,{alt:e.alt,neu:e.neu}):werte(e.s);return waehle(zeilen('gladiator',e.art==='tausch'?'tausch':e.art==='bringen'?'bringen':'holen',w),nr)}
// Bestand vergleichen. A, B: {regale:{id:{n, frei, getragen, wand:[kurz], raus:[kurz]}}}; standDn: um wie viel der Stand seit A gewachsen ist (WK1-Meldung n)
function karte(d){var m={};(d&&d.wand||[]).concat(d&&d.raus||[]).forEach(function(s){if(s&&s.id!=null)m[s.id]=s});return m}
// TA, TB (wenn da): alle getragenen Stücke {id: kurz mit pid} vor und nach der Änderung (Seite 'getragen' je Regal aus waffenkammer.js). Ohne sie gilt u.raus (nur so viele, wie Haken frei sind)
function unterschied(A,B,standDn,TA,TB){var aus=[],rein=Math.max(0,standDn|0),raus=Math.max(0,-(standDn|0)),ids={},mitT=!!(TA&&TB);if(!A||!B||!B.regale)return aus;
 Object.keys(A.regale||{}).concat(Object.keys(B.regale)).forEach(function(i){ids[i]=1});
 var G={},dnV={};      // je Gladiator: was er bringt, was er holt
 function gl(pid){return G[pid]=G[pid]||{h:[],b:[]}}
 Object.keys(ids).sort().forEach(function(id){var a=(A.regale||{})[id]||{n:0},b=B.regale[id]||{n:0};dnV[id]=(b.n|0)-(a.n|0)});
 if(mitT){Object.keys(TB).sort().forEach(function(i){var s=TB[i],v=TA[i];if(!s||!s.pid||v&&v.pid==s.pid)return;var rg=regalVon(s);if(!v&&dnV[rg]>0)return;gl(s.pid).h.push({s:s,regal:rg})});
  Object.keys(TA).sort().forEach(function(i){var s=TA[i],v=TB[i];if(!s||!s.pid||v)return;var rg=regalVon(s);if(dnV[rg]<0)return;var f={};for(var k in s)f[k]=s[k];f.pid=null;gl(s.pid).b.push({s:f,regal:rg,alt:s})})}
 Object.keys(ids).sort().forEach(function(id){var a=(A.regale||{})[id]||{n:0,frei:0,getragen:0,wand:[],raus:[]},b=B.regale[id]||{n:0,frei:0,getragen:0,wand:[],raus:[]},ka=karte(a),kb=karte(b),dn=dnV[id];
  if(!mitT){
   (b.raus||[]).forEach(function(s){if(!s||!s.pid)return;var v=ka[s.id];if(v&&v.pid==s.pid)return;if(dn>0&&!v)return;gl(s.pid).h.push({s:s,regal:id})});
   (a.raus||[]).forEach(function(s){if(!s||!s.pid)return;var v=kb[s.id];if(!v||v.pid)return;gl(s.pid).b.push({s:v,regal:id,alt:s})})}
  if(dn>0){var neu=(b.wand||[]).filter(function(s){return s&&!s.pid&&!ka[s.id]&&!(mitT&&TA[s.id])});var z=Math.min(dn,raus);raus-=z;
   if(z)aus.push({art:'zurueck',regal:id,n:z,stuecke:neu.slice(0,z)});if(dn-z)aus.push({art:'rein',regal:id,n:dn-z,s:dn-z===1&&neu.length===1&&!z?neu[0]:null,stuecke:neu.slice(z)})}
  else if(dn<0){var weg=(a.wand||[]).filter(function(s){return s&&!s.pid&&!kb[s.id]&&!(mitT&&TB[s.id])}),k=Math.min(-dn,rein);rein-=k;
   if(k)aus.push({art:'stand',regal:id,n:k,s:k===1&&weg.length>=1?weg[0]:null,stuecke:weg.slice(0,k)});if(-dn-k)aus.push({art:'weg',regal:id,n:-dn-k})}});
 Object.keys(G).sort().forEach(function(pid){var g=G[pid];
  if(g.b.length&&g.h.length&&(lebt(pid)||!root.AT3SPIEL)){aus.push({art:'tausch',pid:pid,alt:g.b[0].alt,neu:g.h[0].s,regal:g.h[0].regal,zurueck:g.b[0].regal});g.b.shift();g.h.shift()}
  g.b.forEach(function(x){aus.push({art:lebt(pid)||!root.AT3SPIEL?'bringen':'verwaist',pid:pid,s:x.alt,regal:x.regal})});
  g.h.forEach(function(x){aus.push({art:'holen',pid:pid,s:x.s,regal:x.regal})})});
 return aus}
// Texte: a = waffen-leben-en.json (Sprüche), b = waffenbrief-en.json (Namen der Sorten, Regale, Güte, Stufen)
function baue(a,b){return{verwalter:a.verwalter,stueckZ:a.stueck,ereignis:a.ereignis,gladiator:a.gladiator,pult:a.pult,ratte:a.ratte,stueck:b.stueck,regal:b.regal,guete:b.guete,stufen:b.stufen}}
function kennung(d){if(!d||!d.regale)return'';var o=[];Object.keys(d.regale).sort().forEach(function(id){var r=d.regale[id];o.push(id+':'+(r.n|0)+':'+(r.getragen|0)+':'+(r.wand||[]).concat(['/'],r.raus||[]).map(function(s){return s?s.id+(s.pid?'@'+s.pid:''):'-'}).join(','))});return o.join(';')}
function summe(d){var n=0;if(d&&d.regale)for(var id in d.regale)n+=d.regale[id].n|0;return n}

var P={fakten:fakten,sprueche:sprueche,zeilen:zeilen,waehle:waehle,ereignisZeile:ereignisZeile,gladiatorZeile:gladiatorZeile,unterschied:unterschied,kennung:kennung,summe:summe,BED:BED,prozent:prozent,fuelle:fuelle,
 texte:function(a,b){if(a&&b)TX=baue(a,b);return TX},regalVon:function(f){REGAL_VON=f},_gesagt:function(){GESAGT={}}};
if(KNOTEN){module.exports=P;return}
root.L4KLEBEN=P;

// ══════ 2) Unten im Gewölbe ══════
var U=root.L4U;if(!U)return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var BL=root.L4KBLASEN||(root.L4KBLASEN={an:{},belegen:function(id){if(this.an[id])return true;if(this.zahl()>=MAXBL)return false;this.an[id]=1;return true},frei:function(id){delete this.an[id]},zahl:function(){return Object.keys(this.an).length}});
var M={taktN:0,taktSumme:0,taktMax:0,ereignisse:0,saetze:0,stumm:0,besuche:0,gaenge:0,maxBlasen:0,wege:0,keinWeg:0,fehler:'',zeilen:[]};
var K=null,H=null,LAUF=0,uhr=0,ALT=null,ALTK='',STANDN=null,STANDA=null,NR=0,AUFG=[],BES=[],WARTE=[],VW=null,BLASE=[],RAT=[],STAUB=[],WB={},WBL={},TAKTK=null,neuDaten=0,leerlauf=6,keeperBild=null,keeperLade=0;
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lade(p){return root.fetch(BASIS+'../../'+p+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
var bereit=root.fetch?Promise.all([lade('sprache/waffen-leben-en.json'),lade('sprache/waffenbrief-en.json')]).then(function(t){TX=baue(t[0],t[1]);return TX}).catch(function(e){M.fehler='texts: '+e}):Promise.reject(new Error('fetch'));

// ── Wege auf der Gehkarte (2 = gesperrt), wie kaserne.js ──
var VOR=null,SQ=null;
function offen(x,y){return K.gehkarte.wert(x,y)!==2}
function linie(ax,ay,bx,by){var n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/3));for(var i=0;i<=n;i++){var x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;if(!offen(x,y)||!offen(x-6,y)||!offen(x+6,y))return false}return true}
function weg(ax,ay,bx,by){var k=K.gehkarte,b=k.b,n=b*k.h,Z=k.zelle,d=k.d,von=Math.floor(ay/Z)*b+Math.floor(ax/Z),nach=Math.floor(by/Z)*b+Math.floor(bx/Z),a=0,e=0,i,c;M.wege++;if(d[von]===2||d[nach]===2)return null;
 if(!VOR||VOR.length!==n){VOR=new Int32Array(n);SQ=new Int32Array(n)}VOR.fill(-1);VOR[nach]=nach;SQ[e++]=nach;
 while(a<e&&VOR[von]<0){c=SQ[a++];var x=c%b;for(i=0;i<4;i++){var q=i===0?c-1:i===1?c+1:i===2?c-b:c+b;if(i===0&&!x||i===1&&x===b-1||q<0||q>=n||VOR[q]>=0||d[q]===2)continue;VOR[q]=c;SQ[e++]=q}}
 if(VOR[von]<0)return null;var P0=[[ax,ay]];c=von;while(c!==nach){c=VOR[c];P0.push([(c%b)*Z+Z/2,Math.floor(c/b)*Z+Z/2])}P0.push([bx,by]);
 var o=[P0[0]],j=0;while(j<P0.length-1){var z=j+1;for(i=Math.min(P0.length-1,j+60);i>j+1;i--)if(linie(P0[j][0],P0[j][1],P0[i][0],P0[i][1])){z=i;break}o.push(P0[z]);j=z}return o}
// Feste Punkte: hinter dem Pult, vor der Klappe, Fuß der Treppe, vor jedem Regal
var PKT={};
function punkte(){PKT={};var p=K.ortVon('wk-ding-pult'),k=K.ortVon('wk-ding-klappe'),t=K.ortVon('stairs');
 PKT.pult=p?[p.rect.x+p.rect.w/2,p.rect.y+p.rect.h-26]:[294,196];PKT.pultVor=p?[p.rect.x+p.rect.w+18,p.rect.y+p.rect.h+16]:[348,236];
 PKT.klappe=k?[k.rect.x+k.rect.w/2,k.rect.y+k.rect.h+20]:[1340,816];PKT.treppe=t?[t.rect.x+t.rect.w/2,t.rect.y+t.rect.h+22]:[168,162];PKT.oben=t?[t.rect.x+t.rect.w/2,t.rect.y+t.rect.h-28]:[168,112];
 // Pult: zur Seite hinaus, nie durch den Tisch (der Tisch ist in der Gehkarte gesperrt, hinter ihm ist frei)
 if(!offen(PKT.pult[0],PKT.pult[1]))PKT.pult[1]-=8}
function regalPunkt(id){if(PKT['r-'+id]!==undefined)return PKT['r-'+id];var q=H.REGALE.filter(function(r){return r.id===id})[0],L,i,best=null;if(!q)return null;var cx=q.x+q.w/2;
 L=[[cx,q.fy+12],[cx-30,q.fy+12],[cx+30,q.fy+12],[cx,q.fy+22],[q.x-12,q.fy+6],[q.x+q.w+12,q.fy+6],[q.x-12,q.fy-10],[q.x+q.w+12,q.fy-10]];
 for(i=0;i<L.length&&!best;i++)if(offen(L[i][0],L[i][1])&&offen(L[i][0]-6,L[i][1])&&offen(L[i][0]+6,L[i][1])&&weg(PKT.treppe[0],PKT.treppe[1],L[i][0],L[i][1]))best=L[i];
 return PKT['r-'+id]=best}
function route(von,nach){if(!von||!nach)return null;var w=weg(von[0],von[1],nach[0],nach[1]);if(!w)M.keinWeg++;return w}

// ── Figuren: Bildstreifen (gehen 0–7, stehen 8, umschauen 10–11; Zeile 0 nach rechts, 1 nach links) ──
var ERS=null;
function ersatz(){if(ERS)return ERS;var c=U.leinwand(16,50),g=c.getContext('2d');R(g,4,46,8,3,'rgba(0,0,0,.25)');R(g,5,30,2,16,'#5a4a38');R(g,9,30,2,16,'#5a4a38');R(g,4,14,8,17,'#5b4a36');R(g,4,28,8,3,'#3f3326');R(g,2,15,2,11,'#a07850');R(g,12,15,2,11,'#a07850');
 R(g,5,4,6,9,'#b58a5e');R(g,5,3,6,3,'#8f8a86');R(g,6,8,1,1,'#2a1a10');R(g,9,8,1,1,'#2a1a10');ERS=c;return c}
function figurNeu(id,o){var f={id:id,x:Math.round(o.x),y:Math.round(o.y),fy:Math.round(o.y),bw:46,bh:96,col:8,row:0,al:1,art:o.art||'gladiator',gladiator:!!o.gladiator,bildVon:o.bildVon,traegt:null,
  male:function(g){var b=f.bildVon&&f.bildVon(),k=b&&b.k||1;if(f.al<1)g.globalAlpha=Math.max(0,f.al);
   var tb=f.traegt&&f.tragVon&&f.tragVon(stilVon(f.traegt));if(tb&&tb.bild&&tb.haende){tragend(g,f,tb);if(f.al<1)g.globalAlpha=1;return}
   if(f.traegt&&f.row===1)traegtMalen(g,f);
   if(b&&b.bild)g.drawImage(b.bild,f.col*b.cw,f.row*b.ch,b.cw,b.ch,f.x-b.ax*k,f.fy-b.ay*k,b.cw*k,b.ch*k);else g.drawImage(ersatz(),f.x-8,f.fy-49);
   if(f.traegt&&f.row!==1)traegtMalen(g,f);
   if(f.funken&&(f.funken*7|0)%2)R(g,f.x+(f.row?-9:9),f.fy-37,1,1,'#ffe9a8');if(f.al<1)g.globalAlpha=1},
  tippen:o.tippen};K.figur(f);return f}
// ── Tragen (Rückmeldung Thomas 25.12.2026): eigene Haltung aus dem Kampfkern (KK.uebungsbild 'bringen' und 'schultern'), das Ding liegt wirklich in den Händen. Lange Waffen über der Schulter, Klingen flach auf beiden Händen,
//    Schild und Rüstung vor dem Leib, mehrere Stücke in der Kiste. Nach links wird alles zusammen gespiegelt. Bis der Streifen da ist (und mit ?trg=0) wie vorher ──
var TRG=!/[?&]trg=0(?![0-9])/.test(root.location&&root.location.search||''),LANG={spear:1,trident:1,halberd:1,greatsword:1,long:1,javelin:1},VTRAG={};
function stilVon(s){return s&&!(s.n>1)&&s.kind==='weapon'&&LANG[s.def]?'schultern':'bringen'}
// Hebt er gerade etwas auf oder legt er es ab? 10 = ans Regal reichen, 11 = bücken
function tragSpalte(f){return f.reicht>0?10:f.hebt>0?11:Math.min(9,f.col===10?9:f.col)}
function finger(g,x,y,haut){x=Math.round(x);y=Math.round(y);R(g,x-2,y-1,4,3,'#2a1c12');R(g,x-1,y-1,3,2,haut||'#b89066')}
function tragend(g,f,b){var c=tragSpalte(f),h=b.haende[c]||b.haende[8],k=b.k||1,s=f.traegt,t=s&&s.id!=null?WB[schl(s)]:null,mx=(h[0]+h[2])/2,my=(h[1]+h[3])/2;if(t&&!t.b)t=null;
 g.save();g.translate(f.x,f.fy);if(f.row===1)g.scale(-1,1);g.drawImage(b.bild,c*b.cw,0,b.cw,b.ch,-b.ax*k,-b.ay*k,b.cw*k,b.ch*k);
 function teil(x,y,w,ax,ay){g.save();g.translate(x,y);if(w)g.rotate(w);g.drawImage(t.b,t.x,t.y,t.w,t.h,-ax,-ay,t.w,t.h);g.restore()}
 if(s.n>1||!t){kiste(g,Math.round(mx),Math.round(my),t,teil,s)}
 else if(s.kind==='shield')teil(mx,my-3,0,t.w/2,t.h/2);
 else if(s.kind!=='weapon'||s.def==='net')teil(mx,my+2,0,t.w/2,t.h);
 else if(LANG[s.def]&&c<10)teil(h[0],h[1],1.77,t.ax,t.ay);
 else teil(mx,my-1,-Math.PI/2-.1,t.w/2,t.h/2);
 finger(g,h[0],h[1],b.haut);if(c>9||!LANG[s.def]||s.n>1||s.kind!=='weapon')finger(g,h[2],h[3],b.haut);g.restore()}
// Mehrere Stücke (oder das Bild fehlt noch): offene Kiste auf den Unterarmen, zwei Stücke schauen heraus
function kiste(g,x,y,t,teil,s){if(t){g.save();g.beginPath();g.rect(x-30,y-70,60,63);g.clip();if(s.kind==='weapon'){teil(x-4,y-13,.16,t.ax,t.ay);teil(x+4,y-12,-.14,t.ax,t.ay)}else{teil(x-3,y-4,-.1,t.w/2,t.h);teil(x+3,y-3,.12,t.w/2,t.h)}g.restore()}
 R(g,x-10,y-9,20,11,'#24170d');R(g,x-9,y-8,18,9,'#7c5530');R(g,x-9,y-8,18,1,'#a87848');R(g,x-9,y-4,18,1,'#4a2d16');R(g,x-7,y-8,2,9,'#5e3d20');R(g,x+5,y-8,2,9,'#5e3d20');if(!t)R(g,x-7,y-11,14,3,'#8a6e45')}
// Streifen des Verwalters: einmal geholt, frei mit der Karte
function tragLaden(){if(!TRG||VTRAG.lade)return;VTRAG.lade=1;var lauf=LAUF;frageKern('uebungsbild',{gs:['bringen','schultern'].map(function(u){return{id:'wk7'+u,g:gVon(),uebung:u,dir:0}})}).then(function(r){var L=r&&r.bilder||[];if(lauf!==LAUF){L.forEach(function(b){if(b&&b.bild&&b.bild.close)b.bild.close()});return}
  L.forEach(function(b){if(b)VTRAG[b.uebung]=b});if(K)K.neuZeichnen()},function(e){M.fehler='carry: '+e})}
function tragFrei(){['bringen','schultern'].forEach(function(u){var b=VTRAG[u];if(b&&b.bild&&b.bild.close)b.bild.close()});VTRAG={}}
// Gladiatoren: die Übungsstreifen aus leute.js, je Haltung ein Fach; jedes Bild nachgefragt, solange er da ist
function gladTrag(pid){return function(u){var LL=root.L4LEUTE;return TRG&&LL&&LL.uebung?LL.uebung(pid,u,0,u==='schultern'?2:1)||null:null}}
function gladFrei(pid){var LL=root.L4LEUTE;if(LL&&LL.uebungFrei){LL.uebungFrei(pid,1);LL.uebungFrei(pid,2)}}

// Bis dahin: das echte Waffenbild (wenn schon geholt), sonst ein Bündel in Sackleinen. Vor dem Körper in Gehrichtung
function traegtMalen(g,f){var s=f.traegt,t=s&&s.id!=null?WB[schl(s)]:null,dx=f.row?-7:7;
 if(t&&t.b){g.save();g.translate(f.x+dx,f.fy-36);g.rotate(f.row?-1.2:1.2);var k=Math.min(1,30/Math.max(t.w,t.h));g.drawImage(t.b,t.x,t.y,t.w,t.h,-t.ax*k,-t.ay*k,t.w*k,t.h*k);g.restore();return}
 var x=f.x+dx-5,y=f.fy-42;R(g,x,y,11,9,'#3a2a18');R(g,x+1,y+1,9,7,'#8a6e45');R(g,x+1,y+1,9,1,'#a8885a');R(g,x+5,y-1,1,3,'#5a4630');if(s&&s.n>1){R(g,x+3,y-3,6,3,'#3a2a18');R(g,x+4,y-2,4,1,'#9a7c50')}}
function schl(s){return H&&H.schluessel?H.schluessel(s):String(s.id)}
function bildHolen(L){if(!H||!H.frage)return;var neu=L.filter(function(s){return s&&s.id!=null&&WB[schl(s)]===undefined&&!WBL[schl(s)]}).slice(0,6);if(!neu.length)return;neu.forEach(function(s){WBL[schl(s)]=1});var lauf=LAUF;
 H.frage(neu,1).then(function(r){if(lauf!==LAUF||!r||!r.teile)return;for(var k in r.teile){var t=r.teile[k];t.b=r.bild;WB[k]=t}},function(){});}
// Gehen: Weg ablaufen, Bild und Richtung setzen; fertig → true
function gehe(f,dt){var w=f.weg;if(!w)return true;var a=w[f.i],z=w[f.i+1];if(!z){f.weg=null;f.col=8;return true}var l=Math.hypot(z[0]-a[0],z[1]-a[1])||1;f.d+=V_GEH*dt;f.s=(f.s||0)+V_GEH*dt;
 while(f.d>=l){f.d-=l;f.i++;a=w[f.i];z=w[f.i+1];if(!z){f.x=Math.round(a[0]);f.y=f.fy=Math.round(a[1]);f.weg=null;f.col=8;return true}l=Math.hypot(z[0]-a[0],z[1]-a[1])||1}
 if(z[0]-a[0]>2)f.row=0;else if(z[0]-a[0]<-2)f.row=1;f.col=Math.floor(f.s/4.2)&7;f.x=Math.round(a[0]+(z[0]-a[0])*f.d/l);f.y=f.fy=Math.round(a[1]+(z[1]-a[1])*f.d/l);return false}
function losgehen(f,nach){var w=route([f.x,f.fy],nach);if(!w){f.weg=null;return false}f.weg=w;f.i=0;f.d=0;M.gaenge++;return true}

// ── Numerius ──
function gVon(){var body={},st={};'head neck chest belly ls rs lua rua lfa rfa lh rh lt rt lsh rsh lf rf'.split(' ').forEach(function(b){body[b]={hp:100,max:100,strength:20,agility:20,robust:20,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});
 'strength stamina condition agility dexterity reflex precision block balance toughness pain will aggression tactics teamwork experience morale'.split(' ').forEach(function(s){st[s]=20});
 var leder=function(d){return{id:'wk7-'+d,kind:'armor',def:d,q:1,material:'leather',durability:70,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0},blood:0}};
 return{id:'wk7-numerius',name:'Numerius',age:61,height:166,weight:60,arm:74,leg:90,fat:16,muscle:18,armStrength:24,potential:20,fatigue:0,blood:100,fame:0,traits:[],skills:{},mastery:{},moves:{},stats:st,body:body,scars:[],
  equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:null,secondary:null,shield:null,armor:{leftarm:leder('leftarm'),rightarm:leder('rightarm')}},appearance:{skin:'#c99b72',shade:'#8a6448',hair:'#a9a49c',style:2,beard:2,cloth:'#4b3f31',voice:1}}}
P.numerius=gVon;      // GM7: dieselbe Figur auf der Seite „Numerius“
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}});
 if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:BASIS+'../../'});return KAp=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../../kampfanschluss.js'+(VS?'?v='+VS:'');s.onload=function(){ok({k:root.AT3Kampf,b:BASIS+'../../'})};s.onerror=function(){KAp=null;no(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
function frageKern(art,wunsch){return anschluss().then(function(a){var k=a.k.starteKern(a.b,VS);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:art,nr:nr,wunsch:wunsch})})})})}
function keeperLaden(){if(keeperBild||keeperLade)return;keeperLade=1;var lauf=LAUF;frageKern('ludusbild',{gs:[{id:'wk7',g:gVon()}]}).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(!b)throw new Error('ludusbild');if(lauf!==LAUF){if(b.bild&&b.bild.close)b.bild.close();keeperLade=0;return}keeperBild=b;M.keeperBild=1},function(e){keeperLade=0;M.fehler='keeper: '+e})}
function verwalterKarte(){var k=D.querySelector('.l4u .l4karte');if(!k||!TX)return;var t=TX.verwalter,s=pultZeile()||t.tipp[(NR++)%t.tipp.length];
 k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(t.name)+', '+ESC(t.sub)+'</b><p class="l4schild">“'+ESC(s)+'”</p>';var NS=root.AT3NUMERIUSSEITE;if(NS){var nb=D.createElement('button');nb.type='button';nb.className='knopf';nb.id='gm7Unten';nb.textContent='What he decides';nb.onclick=function(){NS.auf()};k.appendChild(nb)}/* GM7 */k.hidden=false;k.dataset.id='wk7-verwalter';sage(VW,s,'verwalter',true)}
function verwalterAn(){var p=PKT.pult;VW=figurNeu('wk7-verwalter',{x:p[0],y:p[1],art:'npc',bildVon:function(){return keeperBild},tippen:verwalterKarte});VW.wer='verwalter';VW.tragVon=function(u){return VTRAG[u]||null};tragLaden();VW.plan=[];VW.warte=0;keeperLaden()}

// ── Aufgaben des Verwalters: Schritte {geh:[x,y]}, {warte:s, sag:text, nimmt, legt, staub} ──
function plane(schritte){if(!VW)return;if(AUFG.length>=6)AUFG.shift();AUFG.push(schritte)}
function zuRegal(id){return regalPunkt(id)}
function aufgabeVon(e){var nr=++NR,p,s;M.ereignisse++;
 switch(e.art){
  case'rein':p=zuRegal(e.regal);if(!p)return;bildHolen(e.stuecke||[]);s={n:e.n,id:e.s?e.s.id:null};if(e.s)s=Object.assign({n:1},e.s);else{var st=e.stuecke&&e.stuecke[0]||(ALT&&ALT.regale[e.regal]&&ALT.regale[e.regal].wand||[]).filter(Boolean)[0];if(st){s=Object.assign({},st,{n:e.n,id:'buendel'});bildHolen([s])}}      /* die Kiste zeigt dieselbe Sorte, auch wenn die Stücke gleich in die Truhe gehen */
   plane([{geh:PKT.pult},{warte:.6,nimmt:s},{geh:p},{warte:2.4,sag:ereignisZeile(e,nr),legt:1,staub:p}]);break;
  case'zurueck':p=zuRegal(e.regal);if(!p)return;plane([{geh:PKT.klappe},{warte:.6,nimmt:Object.assign({n:e.n},e.stuecke&&e.stuecke[0]||{})},{geh:p},{warte:2.2,sag:ereignisZeile(e,nr),legt:1,staub:p}]);break;
  case'stand':p=zuRegal(e.regal);if(!p)return;bildHolen(e.stuecke||[]);s=e.s?Object.assign({n:1},e.s):Object.assign({n:e.n},e.stuecke&&e.stuecke[0]||{});
   plane([{geh:p},{warte:.8,nimmt:s,staub:p},{geh:PKT.klappe},{warte:2.4,sag:ereignisZeile(e,nr),legt:1}]);break;
  case'weg':p=zuRegal(e.regal);if(!p)return;plane([{geh:p},{warte:2.4,sag:ereignisZeile(e,nr)}]);break;
  case'verwaist':p=zuRegal(e.regal);if(!p)return;plane([{geh:p},{warte:2.6,sag:ereignisZeile(e,nr)}]);break;
  case'holen':case'bringen':case'tausch':besuch(e,nr);break}}
// Leerlauf am Pult: an ein Regal gehen und über ein echtes Stück reden, zählen oder wetzen
function pultZeile(){var d=ALT,n=summe(d);return waehle(n?zeilen('pult','zaehlen',{total:n}):zeilen('pult','leer',{}),++NR)}
function leerlaufen(){var nr=++NR,h=hash('ll'+nr)%10,d=ALT;
 if(h<5&&d){var L=[];Object.keys(d.regale).forEach(function(id){var r=d.regale[id];(r.wand||[]).forEach(function(s,i){if(s)L.push({s:s,regal:id,rang:i,frei:r.frei|0})});(r.raus||[]).forEach(function(s){if(s&&s.pid)L.push({s:s,regal:id,rang:-1,frei:r.frei|0})})});
  if(!L.length){var leer=Object.keys(d.regale).filter(function(id){return!(d.regale[id].n|0)});if(leer.length){var id=leer[hash('le'+nr)%leer.length],p=zuRegal(id);if(p)plane([{geh:p},{warte:2.4,sag:waehle(zeilen('ereignis','leer',werte(null,{regal:id})),nr)},{geh:PKT.pult}])}return}
  var x=L[hash('st'+nr)%L.length],p2=zuRegal(x.regal),t=waehle(sprueche(x.s,{regal:x.regal,rang:x.rang,frei:x.frei}),nr);
  var gross=d.regale[x.regal]&&d.regale[x.regal].n>=200&&hash('vo'+nr)%3===0;if(gross)t=waehle(zeilen('ereignis','voll',werte(null,{n:d.regale[x.regal].n,regal:x.regal})),nr)||t;
  if(p2&&t)plane([{geh:p2},{warte:2.8,sag:t},{geh:PKT.pult}]);return}
 if(h<7){plane([{geh:PKT.pult},{warte:2.2,sag:waehle(zeilen('pult','wetzen',{}),nr),wetzt:1}]);return}
 if(h<9){plane([{geh:PKT.pult},{warte:2.4,sag:pultZeile()}]);return}}
function verwalterTakt(dt){var f=VW;if(!f)return;if(f.weg){if(gehe(f,dt))f.schritt=null;return}
 if(f.warte>0){f.warte-=dt;f.hebt=Math.max(0,(f.hebt||0)-dt);f.reicht=f.akt&&f.akt.legt&&f.warte<.6?f.warte:0;f.funken=f.wetzt?(f.funken||0)+dt:0;if(f.warte<=0){f.wetzt=0;f.funken=0;f.col=8;f.hebt=f.reicht=0;var sch=f.akt;if(sch&&sch.legt){f.traegt=null;if(sch.staub)staub(sch.staub)}}return}
 if(!f.plan.length){if(AUFG.length){f.plan=AUFG.shift().slice()}else{var heim=Math.hypot(f.x-PKT.pult[0],f.fy-PKT.pult[1])>4;if(heim){losgehen(f,PKT.pult);return}
   leerlauf-=dt;if(leerlauf<=0){leerlauf=9+hash('lz'+NR)%8;leerlaufen()}f.col=(uhr%11)>9.6?10:8;f.row=0;return}}
 var s=f.plan.shift();f.akt=s;if(s.geh){if(!losgehen(f,s.geh))f.plan=[];return}
 if(s.nimmt){f.traegt=s.nimmt;f.hebt=.45;if(s.staub)staub(s.staub)}if(s.sag)sage(f,s.sag,'verwalter');f.wetzt=s.wetzt||0;f.warte=s.warte||1;if(s.nimmt)f.row=f.x<PKT.treppe[0]?0:f.row}

// ── Gladiatoren holen und bringen ──
function besuch(e,nr){if(!lebt(e.pid)&&root.AT3SPIEL)return;if(BES.length>=2){if(WARTE.length<6)WARTE.push([e,nr]);return}var LL=root.L4LEUTE,p=zuRegal(e.regal);if(!p)return;
 var a=[PKT.oben[0],PKT.oben[1]],f=figurNeu('wk7-glad-'+e.pid+'-'+nr,{x:a[0],y:a[1],gladiator:true,bildVon:function(){return LL&&LL.bild?LL.bild(e.pid):null},tippen:function(){var n=vorname(e.pid);if(n)U.hinweis(n+' · '+(e.art==='bringen'?'returning':'fetching')+' a '+(TX.stueck[(e.s||e.neu).def]||'piece'))}});
 f.e=e;f.nr=nr;f.st='runter';f.al=0;f.weg=[a,PKT.treppe];f.i=0;f.d=0;f.ziel=p;if(e.art==='bringen')f.traegt=e.s;else if(e.art==='tausch')f.traegt=e.alt;bildHolen([e.s,e.neu,e.alt].filter(Boolean));f.tragVon=gladTrag(e.pid);BES.push(f);M.besuche++}
function besuchTakt(dt){for(var i=BES.length-1;i>=0;i--){var f=BES[i];f.al=Math.min(1,Math.max(0,(f.fy-PKT.oben[1])/30));f.hebt=Math.max(0,(f.hebt||0)-dt);[f.e.s,f.e.alt,f.e.neu].forEach(function(s){if(s)f.tragVon(stilVon(s))});
  if(f.weg){if(!gehe(f,dt))continue;if(f.st==='runter'){f.st='hin';if(!losgehen(f,f.ziel)){f.st='heim';f.weg=[[f.x,f.fy],PKT.oben];f.i=0;f.d=0}}
   else if(f.st==='hin'){f.st='dort';f.t=2.8;f.row=f.x<f.ziel[0]?0:f.row;sage(f,gladiatorZeile(f.e,f.nr),'gladiator');
    f.tauscht=true;f.reicht=f.traegt?1:0;
    var z=ereignisZeile(f.e,f.nr+1);if(z)f.antwort=z}
   else if(f.st==='weg'){f.st='hoch';var w=route([f.x,f.fy],PKT.treppe);f.weg=(w||[[f.x,f.fy]]).concat([PKT.oben]);f.i=0;f.d=0}
   else if(f.st==='hoch'){K.entferne(f.id);BES.splice(i,1);if(!BES.some(function(x){return x.e.pid===f.e.pid}))gladFrei(f.e.pid);blaseLos(f);if(WARTE.length){var w2=WARTE.shift();besuch(w2[0],w2[1])}}continue}
  if(f.st==='dort'){f.t-=dt;if(f.tauscht&&f.t<2.1){f.tauscht=false;f.reicht=0;if(f.traegt)staub(f.ziel);f.traegt=null;if(f.e.art!=='bringen'){f.traegt=f.e.art==='tausch'?f.e.neu:f.e.s;f.hebt=.45}}      /* erst ablegen, dann das Neue nehmen */if(f.antwort&&f.t<1.6){if(VW)sage(VW,f.antwort,'verwalter');f.antwort=null}if(f.t<=0){f.st='weg';f.weg=[[f.x,f.fy],[f.x,f.fy]];f.i=0;f.d=0}}}}

// ── Blasen: zwei Plätze, gemeinsame Grenze mit anderen Teilen (L4KBLASEN) ──
// SPR4a: neue Blasen (L4U.ruf), der Zipfel geht mit Numerius, den Gladiatoren und der Ratte mit. Notausschalter ?spr4a=0
function kopfVon(f){return f._kopf||(f._kopf=f.rat?function(){return f.raus?{x:f.x+4,y:f.y-6,rx:4,ry:2}:null}:function(){return f.al>0?{x:f.x,y:f.fy-root.L4.MASS}:null})}
function blasenAn(){if(U.blaseNeu&&U.blaseNeu('spr4a')){BLASE=[0,1].map(function(i){return{nr:i,neu:true,h:null,rect:{x:-99,y:-99,w:0,h:0},f:null,bis:0}});return}
 BLASE=[0,1].map(function(i){var c=U.leinwand(330,90),b={nr:i,c:c,rect:{x:-99,y:-99,w:0,h:0},f:null,bis:0};b.l=K.leben({id:'wk7-blase-'+i,rect:b.rect,fps:4,ebene:'oben',male:function(g){var r=b.rect;if(r.w)g.drawImage(c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}});return b})}
function nah(f){var c=K.kamera();if(c.z<1)return false;var bw=c.cw/c.z/2,bh=c.ch/c.z/2;return Math.abs(f.x-c.x)<bw+40&&f.fy>c.y-bh-20&&f.fy-110<c.y+bh}
function sage(f,text,wer,immer){if(!f||!text||!BLASE.length)return false;if(!immer&&!nah(f)){M.stumm++;return false}
 var b=BLASE.filter(function(x){return x.f===f})[0]||BLASE.filter(function(x){return!x.f})[0];if(!b){M.stumm++;return false}
 if(!b.f&&!BL.belegen('wk7-'+b.nr)){M.stumm++;return false}
 if(b.neu){var sek=Math.min(5,2.1+String(text).length*.045);if(b.h)b.h.zu();b.f=f;b.h=U.ruf(kopfVon(f),String(text),{ms:sek*1000});b.bis=uhr+(b.h?Math.max(sek,b.h.dauer/1000):sek);M.saetze++;if(M.zeilen.length<400)M.zeilen.push({wer:wer,text:String(text)});M.maxBlasen=Math.max(M.maxBlasen,BL.zahl());return true}
 var g=b.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.font='18px '+SCHR;var z=[''],mx=0;String(text).split(' ').forEach(function(x){var v=z[z.length-1]?z[z.length-1]+' '+x:x;if(g.measureText(v).width>264&&z[z.length-1])z.push(x);else z[z.length-1]=v});z=z.slice(0,3);z.forEach(function(s){mx=Math.max(mx,g.measureText(s).width)});
 var w=Math.ceil(mx/2)+12,h=z.length*11+9;g.clearRect(0,0,b.c.width,b.c.height);g.fillStyle=wer==='gladiator'?'#5a2a1a':'#3a2616';g.fillRect(2,0,w*2-4,h*2);g.fillRect(0,2,w*2,h*2-4);g.fillStyle=wer==='gladiator'?'#f1dcc4':'#f3e2b8';g.fillRect(4,2,w*2-8,h*2-4);g.fillRect(2,4,w*2-4,h*2-8);
 var t=w;for(var s=0;s<4;s++){g.fillStyle=wer==='gladiator'?'#5a2a1a':'#3a2616';g.fillRect(t-(4-s)*2-2,h*2-2+s*2,(4-s)*4+4,2);g.fillStyle=wer==='gladiator'?'#f1dcc4':'#f3e2b8';if(s<3)g.fillRect(t-(4-s)*2+2,h*2-2+s*2,(4-s)*4-4,2)}
 g.textBaseline='top';g.textAlign='left';g.fillStyle='#2a1a10';z.forEach(function(s2,i){g.fillText(s2,12,8+i*22)});
 b.f=f;b.rect.w=w;b.rect.h=h+5;b.bis=uhr+Math.min(5,2.1+String(text).length*.045);blaseOrt(b);b.l._fi=-1;M.saetze++;if(M.zeilen.length<400)M.zeilen.push({wer:wer,text:String(text)});M.maxBlasen=Math.max(M.maxBlasen,BL.zahl());if(K)K.neuZeichnen();return true}
function blaseOrt(b){if(b.neu)return;var r=b.rect,f=b.f;r.x=Math.max(2,Math.min(K.W-r.w-2,Math.round(f.x-r.w/2)));r.y=Math.max(2,Math.round(f.fy-66-r.h))}
function blaseZu(b){if(!b.f)return;b.f=null;if(b.h){b.h.zu();b.h=null}b.rect.x=b.rect.y=-99;b.rect.w=b.rect.h=0;BL.frei('wk7-'+b.nr);if(K)K.neuZeichnen()}
function blaseLos(f){BLASE.forEach(function(b){if(b.f===f)blaseZu(b)})}
function blasenTakt(){BLASE.forEach(function(b){if(!b.f)return;if(uhr>=b.bis||!nah(b.f)&&b.f!==VW&&!b.f.rat){blaseZu(b);return}blaseOrt(b)})}

// ── Ratten und Staub ──
var LOCH=[{raum:'stairs',x0:372,x1:468},{raum:'outgoing',x0:1018,x1:1270}];
function rattenAn(){RAT=[];LOCH.forEach(function(o,i){var r=H.rect(o.raum),y=r.y+8;if(!offen(o.x0,y)||!offen(o.x1,y))y+=10;var a={nr:i,y:y,x0:o.x0,x1:o.x1,per:17+hash('rp'+i)%9,ph:hash('rph'+i)%10,x:o.x0,raus:false,rat:true,fy:y};
  a.l=K.leben({id:'wk7-ratte-'+i,rect:{x:o.x0-12,y:y-12,w:o.x1-o.x0+24,h:16},fps:8,ebene:'sortiert',fy:y+.5,male:function(g,t){ratteMalen(g,a)}});RAT.push(a)})}
function ratteMalen(g,a){R(g,a.x0-5,a.y-5,6,4,'#0b0806');R(g,a.x0-4,a.y-6,4,1,'#0b0806');if(!a.raus)return;var x=Math.round(a.x),y=a.y-6,l=a.dir<0,k=a.lauf;
 g.save();if(l){g.translate(x*2+9,0);g.scale(-1,1)}R(g,x+1,y+2,5,3,'#5e5650');R(g,x+2,y+2,3,1,'#6e665e');R(g,x+5,k===1?y+1:y+2,3,2,'#6e665e');R(g,x+8,k===1?y+2:y+3,1,1,'#c08080');R(g,x+7,k===1?y+1:y+2,1,1,'#111');
 R(g,x,y+4,1,1,'#8a7a72');R(g,k===2?x:x+1,y+5,k===2?2:1,1,'#8a7a72');if(k===2){R(g,x+2,y+5,1,1,'#4a4440');R(g,x+5,y+5,1,1,'#4a4440')}g.restore()}
function rattenTakt(){RAT.forEach(function(a){var p=(uhr+a.ph)%a.per,w=a.x1-a.x0,lauf=5;a.raus=p<lauf*2+3.2;if(!a.raus){a.x=a.x0;return}
  if(p<lauf){a.x=a.x0+w*p/lauf;a.dir=1;a.lauf=2}else if(p<lauf+3.2){a.x=a.x1;a.lauf=((p*3)|0)%3===0?1:0;a.dir=((p*.7)|0)%2?-1:1;if(p>lauf+1&&p<lauf+1+1/60*20&&!a.quiekte){a.quiekte=1;if(hash('q'+a.nr+(uhr|0))%3===0)sage(a,waehle(zeilen('ratte','quiek',{}),++NR),'ratte')}}
  else{a.x=a.x1-w*(p-lauf-3.2)/lauf;a.dir=-1;a.lauf=2;a.quiekte=0}a.fy=a.y+4;
  if(a.nr===0&&VW&&!VW.weg&&!VW.plan.length&&!AUFG.length&&a.raus&&p>lauf&&p<lauf+.05&&hash('rv'+(uhr|0))%2===0)sage(VW,waehle(zeilen('ratte','verwalter',{}),++NR),'verwalter')})}
function staub(p){if(!K||!p)return;var id='wk7-staub-'+(++NR),t0=uhr,x=p[0],y=p[1]-26;STAUB.push({id:id,bis:uhr+1.4});
 K.leben({id:id,rect:{x:x-16,y:y-22,w:32,h:30},fps:10,ebene:'oben',male:function(g){var u=Math.min(1,(uhr-t0)/1.4);for(var i=0;i<7;i++){var a=i*.9+1,r=4+u*12;g.globalAlpha=Math.max(0,.55-u*.5);R(g,Math.round(x+Math.cos(a)*r),Math.round(y-u*14+Math.sin(a)*r*.5),2,2,i%2?'#cfc3a6':'#a89c84')}g.globalAlpha=1}})}
function staubTakt(){for(var i=STAUB.length-1;i>=0;i--)if(uhr>=STAUB[i].bis){K.entferne(STAUB[i].id);STAUB.splice(i,1)}}
// Tanzender Staub im Licht über dem Pult und vor der Klappe (fest, sehr billig)
function lichtStaubAn(){[[PKT.pult[0]+18,PKT.pult[1]-60],[PKT.klappe[0]-30,PKT.klappe[1]-70],[736,PKT.treppe[1]+300]].forEach(function(q,j){K.leben({id:'wk7-licht-'+j,rect:{x:q[0]-24,y:q[1]-24,w:48,h:48},fps:6,ebene:'oben',male:function(g,t){for(var i=0;i<6;i++){var a=t*.35+i*1.7+j,x=q[0]+Math.sin(a)*18+Math.sin(a*2.3)*3,y=q[1]+Math.cos(a*.8)*18;g.globalAlpha=.35+.25*Math.sin(t*1.3+i);R(g,Math.round(x),Math.round(y),1,1,'#efe2bd')}g.globalAlpha=1}})})}

// ── Bestand beobachten: einmal je Sekunde (L4REGALE holt ihn alle 2 s und nach Stand und Schmied) ──
function stand(){if(STANDN!=null)return STANDN;var k=kern(),m=k&&k.zustand&&k.zustand.waffenstand;return m&&m.n!=null?m.n|0:0}      // Ware am Stand (WK1-Meldung); noch nie gemeldet = nichts am Stand
function kern(){var S=root.AT3SPIEL,k=S&&typeof S.kern==='function'&&S.kern();return k&&k.glaDaten?k:null}
function norm(s){if(!s)return null;var o={};for(var k in s)o[k]=s[k];o.zustand=(s.zustand==null?100:s.zustand)/100;o.pid=s.pid||null;return o}
// Getragenes je Regal aus dem Weltkern (Seite 'getragen', höchstens 60 je Regal); nur für Regale mit Getragenem oder geänderter Zahl, die übrigen bleiben aus dem letzten Stand
var TRAG=null,TRAGQ=null,HOLT=false;
function tragHolen(d,alt){var k=kern(),L=Object.keys(d.regale).filter(function(id){var r=d.regale[id],a=ALT&&ALT.regale[id];return(r.getragen|0)>0&&(!alt||!a||a.getragen!==r.getragen||a.n!==r.n)||alt&&a&&(a.getragen|0)>0&&a.getragen!==r.getragen});
 if(TRAGQ)return Promise.resolve(TRAGQ(d));if(!k)return Promise.resolve(null);var o={};if(alt)for(var i in alt){if(L.indexOf(regalVon(alt[i]))<0)o[i]=alt[i]}
 return Promise.all(L.map(function(id){return k.glaDaten({kammer:{was:'seite',regal:id,filter:'getragen',n:60}}).then(function(r){(r&&r.zeilen||[]).forEach(function(s){if(s&&s.pid)o[s.id]=norm(s)})})})).then(function(){return o},function(){return null})}
function datenTakt(){var RG=root.L4REGALE,d=RG&&RG.daten?RG.daten():null;if(HOLT||!d||!d.regale||d.muster)return;var k=kennung(d),sn=stand();if(k===ALTK){STANDA=sn;return}
 HOLT=true;var lauf=LAUF,a=ALT,ta=TRAG,sa=STANDA;return tragHolen(d,ALT?TRAG:null).then(function(tb){HOLT=false;if(lauf!==LAUF)return;
  if(a&&ALTK){var E=unterschied(a,d,sn!=null&&sa!=null?sn-sa:0,ta&&tb?ta:null,ta&&tb?tb:null);E.forEach(aufgabeVon)}ALT=d;ALTK=k;STANDA=sn;TRAG=tb})}
if(root.addEventListener)root.addEventListener('at3:waffenstand',function(ev){var m=ev&&ev.detail;if(m&&m.n!=null)STANDN=m.n|0});

// ── Ablauf ──
function takt(dt){if(!K||U.instanz()!==K)return;var t0=jetzt();uhr+=dt;if(uhr>=neuDaten){neuDaten=uhr+1;datenTakt()}var bew=!!(VW&&(VW.weg||VW.warte>0))||BES.length>0;
 verwalterTakt(dt);besuchTakt(dt);rattenTakt();staubTakt();blasenTakt();if(bew)K.neuZeichnen();var d=jetzt()-t0;M.taktN++;M.taktSumme+=d;if(d>M.taktMax)M.taktMax=d}
var jetzt=root.performance&&root.performance.now?function(){return root.performance.now()}:function(){return Date.now()};
function auf7(){var k=U.instanz();H=root.L4KAMMER;if(!k||!H||!TX)return;K=k;LAUF++;uhr=0;neuDaten=.5;ALT=null;ALTK='';TRAG=null;HOLT=false;STANDA=stand();AUFG=[];BES=[];WARTE=[];WB={};WBL={};STAUB=[];leerlauf=5;GESAGT={};
 punkte();verwalterAn();blasenAn();rattenAn();lichtStaubAn();if(TAKTK!==K){TAKTK=K;U.takt(takt)}M.offen=1}
function zu7(){LAUF++;tragFrei();BES.forEach(function(f){gladFrei(f.e.pid)});ERS=null;BLASE.forEach(function(b){BL.frei('wk7-'+b.nr)});K=TAKTK=VW=null;BLASE=[];RAT=[];BES=[];AUFG=[];WARTE=[];STAUB=[];WB={};WBL={};ALT=null;ALTK='';
 if(keeperBild&&keeperBild.bild&&keeperBild.bild.close)try{keeperBild.bild.close()}catch(x){}keeperBild=null;keeperLade=0;M.offen=0}
root.addEventListener('ludus4u:auf',function(ev){if(ev.detail&&ev.detail.id==='waffenkammer')bereit.then(function(){if(U.offen()==='waffenkammer'&&U.instanz()&&!K)auf7()})});
root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id==='waffenkammer')zu7()});
// Antippen bricht nichts ab; ist das Gewölbe schon offen, wenn die Datei kommt (Werkzeuge), gleich anfangen
bereit.then(function(){if(U.offen&&U.offen()==='waffenkammer'&&!K)auf7()});
P.bereit=bereit;P.mess=M;P._trag=function(){return VTRAG};P._holen=function(L){bildHolen(L);return L.every(function(s){return s.id==null||WB[schl(s)]})};P._male=function(g,s,c,row,alt){var b=VTRAG[stilVon(s)],f={x:0,fy:0,row:row,col:c,traegt:s},k=keeperBild;if(alt&&k){g.drawImage(k.bild,c*k.cw,row*k.ch,k.cw,k.ch,-k.ax,-k.ay,k.cw,k.ch);traegtMalen(g,f)}else if(b)tragend(g,f,b);return!!b};      // für tools/tragen-bilder.cjs
P.blasen=function(){return BLASE.filter(function(b){return b.f}).map(function(b){return{wer:b.f.wer||(b.f.rat?'ratte':'gladiator'),x:b.neu?b.f.x:b.rect.x,y:b.neu?b.f.fy:b.rect.y}})};
P.lage=function(){return{offen:!!K,verwalter:VW?{x:VW.x,fy:VW.fy,geht:!!VW.weg,traegt:VW.traegt?(VW.traegt.id!=null?VW.traegt.id:'buendel'):null,aufgaben:AUFG.length+(VW.plan.length?1:0),bild:!!keeperBild}:null,
 besucher:BES.map(function(f){return{pid:f.e.pid,art:f.e.art,st:f.st,x:f.x,fy:f.fy,traegt:f.traegt?f.traegt.id:null}}),warten:WARTE.length,ratten:RAT.map(function(a){return{raus:a.raus,x:Math.round(a.x)}}),blasen:BL.zahl(),uhr:uhr}};
P.punkte=function(){return PKT};P.regalPunkt=function(id){return K?regalPunkt(id):null};P.route=function(a,b){return K?route(a,b):null};P.offen=function(x,y){return K?offen(x,y):null};
P._takt=takt;P.tragQuelle=function(f){TRAGQ=f||null};P._daten=function(){return Promise.resolve(datenTakt())};P.aufgabe=function(e){aufgabeVon(e)};P.sage=function(wer,text){return sage(wer==='verwalter'?VW:BES[wer|0],text,wer==='verwalter'?'verwalter':'gladiator',true)};
P.speicher=function(){return(keeperBild&&keeperBild.bild?keeperBild.cw*keeperBild.ch*24*4:0)+(VTRAG.bringen?VTRAG.bringen.bytes:0)+(VTRAG.schultern?VTRAG.schultern.bytes:0)};
})(typeof self!=="undefined"?self:typeof globalThis!=="undefined"?globalThis:this);
