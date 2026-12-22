// WAS DIE DATEI TUT: Die Waffe des Tages (AT3 Schritt WS7, WAFFEN_FAHRPLAN.md): Vor dem Kampf stellt der Ansager genau eine Waffe vor, die mit dem höchsten Rang beider Seiten.
// Läuft nur im Kampffenster. Karte, Bild, Stimme und Knöpfe kommen unverändert aus moderator.js (1.0); kampf-en.js reicht dessen fertige Kartenliste beim Öffnen hier durch.
// karten(b, K, M) → Kartenliste: Waffenkarten von 1.0 heraus, höchstens eine eigene hinein. Rang, Namen und Stufen aus waffengeschichte.js; Schwelle wie 1.0 (5 Kills oder 2 Träger).
// Nie länger: Die Karte hat einen Satz, dafür entfallen Nebensätze (Quoten, Narben …) anderer Karten, bis die Vorstellung höchstens so lange dauert wie ganz ohne Waffenkarte.
// Der erste Satz jedes Mannes und der Startruf bleiben. Reicht der Platz nicht, entfällt die Waffenkarte.
// schulwaffe(g, id) → Waffe eines Stadtgladiators („f:…“) auf Arenastufe 4 oder 5 mit fester Geschichte aus Ort, Nummer und Name, sonst null. Nur Anzeige: Das Stück im Kampf bleibt, wie es
// ist, ohne Geschichte und ohne Bonus, darum gelten die Siegquoten aus AP11. Die Stufe steht nicht im Kampfauftrag, sie wird an der Ausrüstung aus arenastufe.js erkannt (Test at3-ws7).
// Kein Zufall und kein Eingriff in Kampf oder Figuren: Der Kampf geht mit und ohne Karte gleich aus. Kosten: einmal vor dem Kampf, nichts je Bild. Zahlen sind Vorschläge (Regel 11).
// NG8 (ARSENAL_FAHRPLAN.md): Stücke des Arsenals nennt der Ansager beim Namen, mit Seltenheit und ihrem Satz. arsenal([Nummern]) holt beides vor dem Kampf (kampffenster.js), ohne Arsenal-Stück
// wird nichts geladen. Legendäres und Turnierpreise gehen jeder Waffe mit Geschichte vor, alles andere kommt nur, wenn keine Geschichte da ist. ?ng8=0, ?ng=0: wie vorher.
// Texte: sprache/waffe-des-tages-en.json. Notausschalter ?ws7=0 oder ?ws=0 (Karte wie in 1.0).
(function(root){
'use strict';
function schalter(q){return /[?&]ws7?=0(?![0-9])/.test(q||'')}
var AUS=(function(){var q='';try{q=root.location&&root.location.search||''}catch(e){}try{if(root.parent&&root.parent!==root)q+='&'+String(root.parent.location.search||'').slice(1)}catch(e){}return schalter(q)})();
var AB=5, KETTE=3, LANG=36, SATZ=96, GRUPPEN=['erbe','weiter','allein','leer','schule','kurz'];
// Schulwaffen je Arenastufe: Kills von … bis, Zahl der toten Vorbesitzer von … bis
var SCHULE={4:{kills:[12,45],vor:[1,3]},5:{kills:[30,110],vor:[2,4]}};
var TX=null,TG=null,ZAHL={},NG={},BU=null;
function H(){return root.AT3GESCHICHTE||(typeof module!=='undefined'&&module.exports?require('./waffengeschichte.js'):null)}
function setzeTexte(T,G){TX=T;TG=G;ZAHL={};for(var k in T){var m=/^(s\.\w+|vor)\.\d+$/.exec(k);if(m)ZAHL[m[1]]=(ZAHL[m[1]]|0)+1}}
function hash(t){for(var h=2166136261,i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function art(s){return TG['def.'+s.def]||TG['def.x']}

// ── Schulwaffe ──
function stufeVon(g){var E=g&&g.enemyGear,w=E&&E.weapon,A=E&&E.armor;if(!w||!A||!A.leftleg||!A.rightleg||A.leftleg.material!=='metal')return 0;var arme=!!(A.leftarm&&A.rightarm);return w.q===2&&!arme?4:w.q===3&&arme?5:0}
function zwischen(R,h){return R[0]+h%(R[1]-R[0]+1)}
function schulwaffe(g,id){var s=/^f:\d+$/.test(String(id))?stufeVon(g):0,G=H();if(!s||!TX||!G||g.enemyGear.weapon.def==='net')return null;
 var w=g.enemyGear.weapon,k=String(g.id)+':'+g.name+':'+w.def,R=SCHULE[s],kills=zwischen(R.kills,hash(k+':k')),z=zwischen(R.vor,hash(k+':z')),o=[],i,p=hash(k+':v')%ZAHL.vor;
 for(i=0;i<z;i++)o.push({id:-1-i,name:TX['vor.'+((p+i*7)%ZAHL.vor+1)],dead:true});o.push({id:String(g.id),name:g.name});
 var n={id:w.id,kind:'weapon',def:w.def,q:w.q,story:{owners:o,owner:String(g.id),kills:kills,fights:kills+Math.ceil(kills*(30+hash(k+':f')%60)/100),wins:0,stage:0,name:null,events:[]}};
 n.story.name=G.name(n,hash(k));return n}

// ── NG8: Name, Stufe und Satz der Arsenal-Stücke in diesem Kampf ──
function setzeArsenal(N,buch){NG=N||{};BU=buch||null}
function arsenal(L){var b=root.AT3ARSENALBUCH;L=(L||[]).filter(function(n){return n[1]==='w'});if(AUS||!L.length||!b||b.AUS)return Promise.resolve();var h=function(f){return fetch('arsenal/'+f+'.json?v='+v).then(function(r){if(!r.ok)throw Error(f+' '+r.status);return r.json()})};
 return Promise.all([h('katalog'),h('index'),b.laden]).then(function(r){var N={};L.forEach(function(n){var e=r[0][n];if(e)N[n]=[e.name,e.stufe,r[1].satz&&r[1].satz[n]||'']});if(r[2])setzeArsenal(N,b)}).catch(function(e){console.warn('NG8',e)})}
function ngVon(i){return BU&&i&&i.modell&&NG[i.modell]||null}

// ── Auswahl ──
function mensch(a){return !!a&&!!a.g&&!a.rex&&!a.hahn&&!a.lion&&!a.dog}
// {a = Träger, item = Stück im Kampf (Bild), s = Stück mit Geschichte, schule}
function beste(b,M){var G=H(),B=null,r0=0,N=null,n0=99;if(!G)return null;
 b.actors.forEach(function(a){if(!mensch(a))return;['weapon','secondary'].forEach(function(p){var i=M.gear(a.g,p);if(!i)return;
  var ng=ngVon(i),nr=ng?BU.rang(ng[1]):99;if(nr<n0){n0=nr;N={a:a,item:i,s:i,ng:ng}}
  var x=p==='weapon'?schulwaffe(a.g,a.unitKey):null,s=x||i,h=s.story;if(!h||(h.kills|0)+(h.vor|0)<AB&&(h.owners||[]).length<2)return;var r=G.rang(s);if(r>r0){r0=r;B={a:a,item:i,s:s,schule:!!x,ng:x?null:ng}}})});
 return N&&(!B||n0<4&&B.item!==N.item)?N:B}      // Rang unter 4: Legendäres oder Turnierpreis
// Trägerliste mit dem Mann, der sie heute trägt: Vor seinem ersten Kampf mit ihr steht er noch nicht darin (WS4). Kennungen sind dort andere, darum über den Namen; ein Toter ist nie derselbe.
function traeger(s,name){var L=(s.story.owners||[]).slice(),i;for(i=L.length-1;i>=0;i--)if(L[i].name===name&&!L[i].dead){L.push(L.splice(i,1)[0]);return L}L.push({name:name});return L}

// ── Karte ──
function saetze(gr,w){var L=[];for(var i=1;i<=(ZAHL['s.'+gr]|0);i++)L.push(gross(TX['s.'+gr+'.'+i].replace(/\{(\w+)\}/g,function(_,k){return w[k]})).replace(/([.!?] )([a-z])/g,function(_,a,c){return a+c.toUpperCase()}));return L}
function ngKarte(B){var h=B.s.story||{},w={t:B.a.g.name,w:B.ng[0],s:B.ng[2]},f=function(k){return BU.t(k,w)},S=(B.ng[2]?[f('ansager')]:[]).concat(f('ansager.kurz')),k=S.filter(function(x){return x.length<=SATZ});
 return{karte:{type:'weapon',a:B.a,item:B.item,team:B.a.team,eyebrow:TX.kopf,name:B.ng[0],sub:[gross(art(B.s)),BU.selten(B.ng[1])].join(' · '),stats:[[(h.kills|0)+(h.vor|0),TX['z.kills']],[h.fights|0,TX['z.kaempfe']],[Math.max(1,(h.owners||[]).length+(h.alt|0)),TX['z.traeger']]],say:[]},saetze:k.length?k:S.slice(-1)}}
function karte(B){if(B.ng&&(!B.s.story||(B.s.story.kills|0)+(B.s.story.vor|0)<AB&&(B.s.story.owners||[]).length<2))return ngKarte(B);var h=B.s.story,name=B.a.g.name,L=traeger(B.s,name),alt=h.alt|0,kills=(h.kills|0)+(h.vor|0),vor=L[L.length-2],st=B.schule?0:H().stufe(h.kills|0),
  w={t:name,w:h.name||(B.ng?B.ng[0]:'the '+art(B.s)),n:kills===1?TX['opfer.1']:TX['opfer.n'].replace('{n}',kills),prev:vor&&vor.name,z:L.length+alt},
  zeig=function(m){return(alt||L.length>m?'… → ':'')+L.slice(-m).map(function(o){return o.name+(o.dead?' †':'')}).join(' → ')},kette=zeig(KETTE);
 if(kette.length>LANG)kette=zeig(2);      // lange Namen: sonst verdeckt die Schrift im Querformat die Waffe
 var gr=!kills?'leer':!vor?'allein':vor.dead?(B.schule?'schule':'erbe'):'weiter',S=saetze(gr,w),k=S.filter(function(x){return x.length<=SATZ}),i;      // vier Zeilen im Querformat
 S=k.length?k:kills?saetze('kurz',w):S;i=hash(B.s.id+':'+kills+':'+(h.fights|0)+':'+name)%S.length;
 return{karte:{type:'weapon',a:B.a,item:B.item,team:B.a.team,eyebrow:TX.kopf,name:h.name||B.ng&&B.ng[0]||TX['ohne.name'].replace('{w}',art(B.s)),sub:[gross(art(B.s)),B.ng?(h.name?B.ng[0]+', ':'')+BU.selten(B.ng[1]):st?H().STUFEN[st].name:'',kette].filter(Boolean).join(' · '),
   stats:[[kills,TX['z.kills']],[h.fights|0,TX['z.kaempfe']],[L.length+alt,TX['z.traeger']]],say:[]},
  // erst der ausgeloste Satz, dann die übrigen von lang nach kurz, zuletzt der ganz kurze
  saetze:[S[i]].concat(S.filter(function(_,j){return j!==i}).sort(function(a,b){return b.length-a.length}),kills?saetze('kurz',w):[])}}

// ── Dauer: dieselbe Rechnung wie sentence() in moderator.js ──
function satzDauer(t){return Math.max(4,2.4+t.length*.055)}
function dauer(K){return K.reduce(function(s,c){return s+c.say.reduce(function(x,t){return x+satzDauer(t)},0)},0)}
// Macht Platz für einen Satz: nimmt möglichst wenige Nebensätze heraus (am liebsten einen, der gerade reicht). Vom Mann nur den letzten, nie den ersten; vom Start nie den Startruf.
function platz(K,satz){var N=K.map(function(c){var d={},k;for(k in c)d[k]=c[k];d.say=c.say.slice();return d}),zeit=satzDauer(satz),z=satz.length;
 while(zeit>1e-9||z>0){var W=null;N.forEach(function(c){if(c.say.length<2)return;var i=c.type==='start'?0:c.say.length-1,t=satzDauer(c.say[i]),l=c.say[i].length,reicht=t>=zeit-1e-9&&l>=z;
   if(!W||(reicht!==W.reicht?reicht:reicht?l<W.l:l>W.l))W={c:c,i:i,t:t,l:l,reicht:reicht}});
  if(!W)return null;W.c.say.splice(W.i,1);zeit-=W.t;z-=W.l}
 return N}
function karten(b,K,M){if(AUS||!TX||!TG||!b||!b.actors)return K;
 try{M=M||root.MG;var ohne=K.filter(function(c){return c.type!=='weapon'}),B=beste(b,M),N=null,i;if(!B)return ohne;
  var w=karte(B);for(i=0;i<w.saetze.length&&!N;i++)if((N=platz(ohne,w.saetze[i])))w.karte.say=[w.saetze[i]];
  if(!N)return ohne;
  for(i=0;i<N.length&&N[i].a!==B.a;)i++;if(i===N.length){for(i=0;i<N.length&&N[i].type!=='start';)i++;i--}
  N.splice(i+1,0,w.karte);return N}catch(e){if(root.console)console.warn('WS7',e);return K}}

// ── Laden im Kampffenster: Texte und waffengeschichte.js, scheitert nie (dann bleiben die Karten von 1.0) ──
var bereit=null,doc=root.document,v='';
if(doc&&!AUS){v=(/[?&]v=([^&]*)/.exec(doc.currentScript&&doc.currentScript.src||'')||[])[1]||'';var json=function(f){return fetch('sprache/'+f+'-en.json?v='+v).then(function(r){if(!r.ok)throw Error(f+' '+r.status);return r.json()})};
 bereit=Promise.all([json('waffe-des-tages'),json('waffengeschichte'),root.AT3GESCHICHTE?0:new Promise(function(ok,no){var s=doc.createElement('script');s.src='waffengeschichte.js?v='+v;s.onload=ok;s.onerror=function(){no(Error('waffengeschichte'))};doc.head.appendChild(s)})])
  .then(function(r){setzeTexte(r[0].texte,r[1].texte)}).catch(function(e){console.warn('WS7',e)})}

var P={karten:karten,schulwaffe:schulwaffe,beste:beste,dauer:dauer,setzeTexte:setzeTexte,setzeArsenal:setzeArsenal,arsenal:arsenal,schalter:schalter,GRUPPEN:GRUPPEN,SCHULE:SCHULE,bereit:bereit,aus:function(x){if(x!=null)AUS=!!x;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3WDT=P;
})(typeof self!=='undefined'?self:this);
