// WAS DIE DATEI TUT: Fragezeichen und Assessment Center (MEDICUS_FAHRPLAN.md, Schritt KH2): neu gekaufte Gladiatoren sind unbekannt, gehen von selbst zur Prüfung und sind nach einer Spielstunde bekannt. self.AT3ASSESS.
// Weltkern (rechnet nur, solange jemand Fragezeichen hat, dann alle 100 Ticks):
// · melden(z, pid, pfade): macht Werte unbekannt und stellt ihn an. Ohne pfade alles (Kauf, Entführte, Hirnschaden), sonst nur diese Pfade, dazu immer talent, klassen und kampfwert,
//   weil man den neuen Wert sonst ausrechnen könnte (Stuhl, KH3).
// · schritt(z): schickt jeden los, der nicht liegt (ruht, bettruhe aus krankenhaus.js) und nicht unterwegs ist, und deckt nach einer Spielstunde (500 Ticks) auf. Wird er vorher krank oder geht fort,
//   beginnt die Stunde später neu. An den Werten ändert sich nie etwas. offen(z): Schlange [{pid, seit, rest, was}].
// · Spielstand z.kh (gemeinsam mit krankenhaus.js und eingriff.js, fremde Felder bleiben unberührt): u {pid: 1 | [Pfad …]} noch unbekannt, a {pid: Tick} seit wann in der Prüfung,
//   g [[pid, Spieltag, 1 alles | 2 einzelne Werte]] geprüft, für den Tagesbericht. Fehlt u, ist jeder bekannt: Wer vor KH2 da war, gilt als geprüft.
// Beide Kerne: bekannt(pid, pfad[, z]) fragt jede Anzeige von Soll, Talent, Kampfwert und Klassen (Hauptkern liest AT3SPIEL.glad.per[pid].u). Pfade wie beim Lernen: stats:strength, moves:kick, weapons:bow,
//   body:lh.strength, boxing:gerade, dazu talent, klassen, kampfwert; „body“, „moves“, „weapons“, „boxing“ stehen für die ganze Gruppe. Tote sind bekannt (die Leichenschau war gründlich).
// · STATIONEN [{id, werte}]: jeder Wert aus 1.0 gehört zu genau einer Station. lauf(g, seed) → je Station {id, gut 0–1, ausgang gut|maessig|peinlich, spruch} nur aus echten Werten und Seed (KH7, KH8).
// Hauptkern: Zeile „Assessment“ auf der Karte eines eigenen Gladiators (Ereignis ludus4:gladiator) und Ergebniskarte mit allen Werten Ist → Soll, Talentstufe, Klassen, Seltenheit und Einordnung aus 1.0
//   (sortierung.js: Trash, Talent, Supertalent; Befehl glaSorte). Gerechnet erst beim Öffnen im Kampfkern (KA.karten). Nichts je Bild. Texte sprache/assessment-en.json. Notausschalter ?kh=0, ?kh2=0.
(function(root){
'use strict';
var AUS=/[?&](kh|kh2)=0\b/.test(root.location&&root.location.search||''),TAG=12000,DAUER=500,TAKT=100,MAXG=64;
var ABGELEITET=['talent','klassen','kampfwert'],GRUPPEN=['body','moves','weapons','boxing'];
var STATIONEN=[{id:'weights',werte:['body']},{id:'coffin',werte:['stats:strength','stats:stamina','stats:condition']},{id:'corridor',werte:['stats:agility','stats:reflex','stats:balance']},
 {id:'stool',werte:['stats:toughness','stats:pain','stats:will']},{id:'exam',werte:['stats:tactics','stats:teamwork','stats:aggression','stats:morale','stats:experience']},
 {id:'catch',werte:['stats:block','stats:precision','stats:dexterity']},{id:'pick',werte:['weapons','moves','boxing']},{id:'verdict',werte:ABGELEITET.slice()}];
function pfadOk(p){return typeof p==='string'&&p.length<=40&&(ABGELEITET.indexOf(p)>=0||/^(stats|body|moves|weapons|boxing)(:[A-Za-z0-9_.-]+)?$/.test(p))}
// u: undefined = alles bekannt, 1 = nichts, Liste = nur diese Pfade unbekannt. Gruppe und Teil treffen sich in beide Richtungen: Das Mittel „body:strength“ verriete sonst das neue Glied.
function kennt(u,pfad){if(!u)return true;if(!Array.isArray(u))return false;var gr=String(pfad).split(':')[0];
 return !u.some(function(p){return p===pfad||p===gr||p.split(':')[0]===pfad||gr==='body'&&p.indexOf('body:')===0&&koerper(p.slice(5).split('.'),pfad.slice(5).split('.'))})}
var ARTEN3=['strength','agility','robust'];
function koerper(P,Q){if(Q.length===1&&ARTEN3.indexOf(Q[0])>=0)return P.length===1||P[1]===Q[0];return P[0]===Q[0]&&(P.length===1||Q.length===1||P[1]===Q[1])}      // P unbekannt (Glied oder Glied.Wert), Q gefragt (auch das Mittel über alle Glieder)
function unb(z,pid){return !AUS&&z&&z.kh&&z.kh.u&&z.kh.u[pid]||0}
function bekannt(pid,pfad,z){if(AUS)return true;if(z)return kennt(unb(z,pid),pfad);var G=root.AT3SPIEL&&root.AT3SPIEL.glad,p=G&&G.per&&G.per[pid];return !p||kennt(p.u,pfad)}

// ══════ Weltkern ══════
var LIB={};function lib(g,d){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports){if(!(g in LIB))try{LIB[g]=require(d)}catch(e){LIB[g]=null}return LIB[g]}return null}
function GL(){return lib('AT3GLAD','./gladiatoren.js')}
function frei(z,pid){var p=z.gla&&z.gla.per[pid],G=GL(),K=lib('AT3KH','./krankenhaus.js');if(!p||!p.g||p.g.dead||p.ruht)return false;if(K&&(K.bettruhe(z,+pid)>0||K.imBett(z,pid)>=0))return false;return !(G&&G.unterwegs&&G.unterwegs(z,+pid))}
function melden(z,pid,pfade){pid=+pid;var a=z&&z.gla;if(AUS||!a||!a.per[pid])return false;var H=z.kh||(z.kh={}),U=H.u||(H.u={}),alt=U[pid];
 if(pfade==null||alt===1)U[pid]=1;else{var L=(alt||[]).concat(pfade.filter(pfadOk));if(!L.length)return false;U[pid]=L.concat(ABGELEITET).filter(function(p,i,A){return A.indexOf(p)===i}).sort()}
 if(H.a)delete H.a[pid];if(frei(z,pid))(H.a||(H.a={}))[pid]=z.tick;a.zaehler++;return true}
// Eigene Leute, die gerade in einem anderen Park wohnen oder dorthin gehen (parkreise.js), behalten ihre Fragezeichen
function verreist(z,pid){var R=z.prk&&z.prk.gr,da=function(L){return (L||[]).some(function(e){return e&&e.id===pid})};if(!R)return false;if((R.zug||[]).some(function(t){return da(t.L)}))return true;for(var k in R.bei||{})if(da(R.bei[k]))return true;return false}
function schritt(z){var H=z.kh,a=z.gla;if(AUS||!H||!H.u||!a||z.tick%TAKT)return 0;var n=0,neu=0;
 for(var id in H.u){n++;var A=H.a||(H.a={}),seit=A[id];
  if(!a.per[id]){if(!verreist(z,+id))delete H.u[id];delete A[id];continue}
  if(!frei(z,id)){if(seit!=null){delete A[id];neu=1}continue}
  if(seit==null){A[id]=z.tick;neu=1;continue}
  if(z.tick-seit<DAUER)continue;
  var G=H.g||(H.g=[]);G.push([+id,Math.floor(z.tick/TAG),H.u[id]===1?1:2]);if(G.length>MAXG)G.splice(0,G.length-MAXG);delete H.u[id];delete A[id];neu=1}
 if(!n)delete H.a;if(neu)a.zaehler++;return n}
function offen(z){var H=z&&z.kh,L=[];if(AUS||!H||!H.u)return L;for(var id in H.u){var s=H.a&&H.a[id];L.push({pid:+id,seit:s==null?null:s,rest:s==null?null:Math.max(0,DAUER-(z.tick-s)),was:H.u[id]})}
 return L.sort(function(p,q){return(p.seit==null?1e12:p.seit)-(q.seit==null?1e12:q.seit)||p.pid-q.pid})}
// Übersicht für den Hauptkern (gladiatoren.js kurz): Unbekanntes verlässt den Weltkern dort gar nicht erst
function meldung(z,pid,k){var u=unb(z,pid),w;if(!u)return k;k.u=u===1?1:u.slice();if(z.gla&&z.gla.per[pid])k.gid=String(z.gla.per[pid].g.id);      /* Kennung im Kampffenster */if(z.kh.a&&z.kh.a[pid]!=null)k.ua=1;verdecke(k,u);return k}
var KURZ={str:'strength',sta:'stamina',agi:'agility',dex:'dexterity'};
function verdecke(k,u){if(!kennt(u,'talent'))k.talent=null;for(var w in k.werte)if(KURZ[w]&&!kennt(u,'stats:'+KURZ[w]))k.werte[w]=null;return k}
function fuerBericht(z,t){return(z&&z.kh&&z.kh.g||[]).filter(function(e){return e[1]===t}).map(function(e){return[e[0],e[2]]})}
function ganz(v){return typeof v==='number'&&v===Math.floor(v)&&v>=0&&v<2147483647}
function abdruck(H,f){var ids=Object.keys(H.u||{}).map(Number).sort(function(a,b){return a-b});if(ids.length){f(-7801);f(ids.length);ids.forEach(function(id){f(id);var u=H.u[id];if(u===1)f(1);else u.forEach(function(p){for(var i=0;i<p.length;i++)f(p.charCodeAt(i));f(-1)});f(H.a&&H.a[id]!=null?H.a[id]:-1)})}
 if(H.g&&H.g.length){f(-7802);H.g.forEach(function(e){f(e[0]);f(e[1]);f(e[2])})}}
// Kaputte eigene Teile fallen allein weg (dann gilt derjenige als geprüft), fremde Felder von z.kh bleiben
function ausStand(d){var H=JSON.parse(JSON.stringify(d)),k,o;if(H.u&&typeof H.u==='object'&&!Array.isArray(H.u)){o={};for(k in H.u){var u=H.u[k];if(/^\d+$/.test(k)&&(u===1||Array.isArray(u)&&u.length&&u.length<=200&&u.every(pfadOk)))o[k]=u}H.u=o}else delete H.u;
 if(H.u&&H.a&&typeof H.a==='object'){o={};for(k in H.a)if(H.u[k]&&ganz(H.a[k]))o[k]=H.a[k];H.a=o}else delete H.a;
 if(Array.isArray(H.g))H.g=H.g.filter(function(e){return Array.isArray(e)&&e.length===3&&e.every(ganz)}).slice(-MAXG);else delete H.g;return H}

// ══════ Rundgang (reine Rechnung aus echten Werten) ══════
function misch(a,b){var h=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B);h^=h>>>15;h=Math.imul(h^(b|0),0xC2B2AE35);h^=h>>>13;h=Math.imul(h,0x165667B1);return(h^(h>>>16))>>>0}
function gruppeVon(g,gr){return gr==='weapons'?g.mastery:g[gr]}
// Alle Werte einer Station: [[pfad, ist, soll]]; Verlorene Glieder und Werte, die es bei ihm nicht gibt, fehlen
function werte(g,st){var L=[],C=g.caps||{};st.werte.forEach(function(p){if(ABGELEITET.indexOf(p)>=0)return;var q=p.split(':'),gr=q[0],k;
  function dazu(k,i,s){if(typeof i==='number'&&i===i)L.push([gr+':'+k,i,typeof s==='number'&&s===s?s:null])}
  if(gr==='body'){for(k in g.body||{})if(!g.body[k].missing)['strength','agility','robust'].forEach(function(e){dazu(k+'.'+e,g.body[k][e],((C.body||{})[k]||{})[e])});return}
  var o=gruppeVon(g,gr)||{};if(q[1])dazu(q[1],o[q[1]],(C[gr]||{})[q[1]]);else for(k in o)dazu(k,o[k],(C[gr]||{})[k])});return L}
// gut: 60 % Können von heute, 40 % Anlage, damit man auch bei Anfängern etwas sieht; Station 8 nur nach Talent. Zahlen sind Vorschläge (Regel 11)
function lauf(g,seed){return STATIONEN.map(function(st,i){var W=werte(g,st),h=misch(seed|0,i+1),n=W.length,v;
  if(st.id==='verdict')v=((+g.potential||0)-40)/55;else v=n?(W.reduce(function(s,w){return s+.6*w[1]+.4*(w[2]==null?w[1]:w[2])},0)/n-20)/55:0;
  v=Math.max(0,Math.min(1,v+((h%1000)/999-.5)*.12));return{id:st.id,gut:Math.round(v*1000)/1000,ausgang:v<.33?'peinlich':v<.52?'maessig':'gut',spruch:(h>>>10)%1024}})}
var SORTEN=['muell','talent','super'];
function vorschlag(stufe){return stufe>=8?'super':stufe>=5?'talent':'muell'}      // Stufen aus 1.0 barracks.js: ab 8 Ausnahmetalent, ab 5 begabt

var A={AUS:AUS,DAUER:DAUER,STATIONEN:STATIONEN,SORTEN:SORTEN,melden:melden,schritt:schritt,offen:offen,bekannt:bekannt,kennt:kennt,unbekannt:unb,meldung:meldung,verdecke:verdecke,fuerBericht:fuerBericht,
 abdruck:abdruck,ausStand:ausStand,werte:werte,lauf:lauf,vorschlag:vorschlag,aus:function(v){if(v!=null)A.AUS=AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.AT3ASSESS=A;

// ══════ Hauptkern: Zeile und Ergebniskarte ══════
var D=root.document;if(!D||AUS)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'');
var TX=null,laedt=null,VOR=null,ZEILE=null,NR=0,stat=A.stat={neu:0,neuMs:0,karten:0,karteMs:0,rechneMs:0};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w,i){var o=TX;k.split('.').forEach(function(x){o=o&&o[x]});if(Array.isArray(o))o=o[(i|0)%o.length];o=o==null?k:String(o);for(var n in w||{})o=o.split('{'+n+'}').join(w[n]);return o}
function texte(){return laedt||(laedt=root.fetch(BASIS+'sprache/assessment-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){return TX=j},function(e){laedt=null;throw e}))}
function S(){return root.AT3SPIEL||null}
function per(id){var G=S()&&S().glad;return G&&G.per&&G.per[id]||null}
function vor(p){return String(p.name).split(' ')[0]}
function karteEl(){return D.querySelector('#ludus4 .l4karte')}
function css(){if(D.getElementById('kh2Css'))return;var e=D.createElement('style');e.id='kh2Css';
 e.textContent='#ludus4 .l4karte{max-height:calc(100% - 16px);overflow:auto}#ludus4 .asz{border-top:1px dotted var(--rand);margin-top:6px;padding-top:4px}#ludus4 .asz p{margin:4px 0}#ludus4 .aszz{display:flex;justify-content:space-between;align-items:center;gap:8px}#ludus4 .aszz .knopf{flex:none;min-height:44px}'+
  '#ludus4 .asst{border-top:1px dotted var(--rand)}#ludus4 .asst summary{cursor:pointer;min-height:44px;padding:6px 0;box-sizing:border-box;line-height:1.15}#ludus4 .asst summary small{display:block;font-size:16px;color:var(--tinte2)}'+
  '#ludus4 .asw{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dotted var(--papier2);padding:1px 0}#ludus4 .asw span:last-child{white-space:nowrap}#ludus4 .assk{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#ludus4 .assk .knopf{min-height:44px}'+
  '#ludus4 .assk .knopf[aria-pressed=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}#ludus4 .ask .knopf{min-height:44px}#ludus4 .ask .mk-bild{width:80px;height:100px}';D.head.appendChild(e)}
function lage(p){return p.u?p.ua?'dran':p.ruht||p.bett?'bett':'wartet':'fertig'}
function zeile(id,karte){var p=per(id);if(!p)return Promise.resolve();return texte().then(function(){p=per(id);var L=root.L4LEUTE;if(!p||!karte||karte.hidden||karte.dataset.id!==''||L&&L.mess&&L.mess.karte!==id)return;css();
  var e=karte.querySelector('.asz');if(!e){e=D.createElement('div');e.className='asz';var q=karte.querySelector('p');if(q&&q.parentNode===karte)karte.insertBefore(e,q.nextSibling);else karte.appendChild(e)}
  var l=lage(p);ZEILE={id:id,l:l,k:karte};e.innerHTML='<div class="aszz"><span>'+esc(t('zeile.'+(p.u&&p.u!==1?'teil':l==='fertig'?'fertig':'alles')))+'</span>'+(p.u===1?'':'<button class="knopf klein" data-as="auf">'+esc(t('zeigen'))+'</button>')+'</div>'+
   (p.u?'<p class="leise" role="status">'+esc(t('lage.'+l,{n:vor(p)},id))+'</p>':'');var b=e.querySelector('[data-as]');if(b)b.onclick=function(){var GM=root.AT3MANN;if(!GM||!GM.unter('ergebnis'))ergebnis(id)}},function(x){if(root.console)console.warn('KH2 texts:',x)})}
function zahl(v){return(Math.round(v*10)/10).toFixed(1).replace(/\.0$/,'')}
function wertName(pf){var B=root.AT3BERICHT;return B&&B.wertName?B.wertName(pf):pf.slice(pf.indexOf(':')+1)}
function reihe(n,i,s,an){return'<div class="asw"><span>'+esc(n)+'</span><span>'+(an?zahl(i)+' → <b>'+(s==null?'–':zahl(s))+'</b>':'? → <b>?</b>')+'</span></div>'}
function stationHtml(g,st,l,u,n){var W=werte(g,st),h='',zu=!W.some(function(w){return kennt(u,w[0])})&&W.length||st.id==='verdict'&&!kennt(u,'talent');
 if(st.id==='weights'){var T={};W.forEach(function(w){var q=w[0].slice(5).split('.');(T[q[0]]=T[q[0]]||{})[q[1]]=w});      // je Körperteil eine Zeile: Kraft, Beweglichkeit, Robustheit
  h='<p class="leise">'+esc(t('koerperKopf'))+'</p>';for(var k in T)h+='<div class="asw"><span>'+esc(t('koerper.'+k))+'</span><span>'+['strength','agility','robust'].map(function(e){var w=T[k][e];return!w?'–':kennt(u,w[0])?Math.round(w[1])+'→<b>'+(w[2]==null?'–':Math.round(w[2]))+'</b>':'?→<b>?</b>'}).join(' · ')+'</span></div>'}
 else h=W.map(function(w){return reihe(wertName(w[0]),w[1],w[2],kennt(u,w[0]))}).join('');
 return'<details class="asst"><summary>'+(n+1)+'. <b>'+esc(t('station.'+st.id+'.name'))+'</b><small>'+esc(zu?t('stationZu'):t('station.'+st.id+'.'+l.ausgang,null,l.spruch))+'</small></summary>'+(h||'<p class="leise">'+esc(t('station.'+st.id+'.text'))+'</p>')+'</details>'}
function html(p,g,k,id){var K=S().kandidat,H=K.texte(),u=p.u,an=kennt(u,'talent'),kl=kennt(u,'klassen'),L=lauf(g,id),o=k.odds&&an?K.odds(k.odds):null,R=H.haendler.reveal[k.stufe]||[],nichts='<span>'+esc(H.karte.nichts)+'</span>';
 var tr=[].concat(k.traits.map(function(x){return'<span>'+esc(K.wort(x))+'</span>'}),an&&kl?k.plus.map(function(x){return'<span class="gut">＋ '+esc(K.analyse(x))+'</span>'}).concat(k.minus.map(function(x){return'<span class="schlecht">− '+esc(K.analyse(x))+'</span>'})):[]).join('')||nichts;
 return'<button class="l4zu" aria-label="Close">×</button><div class="ask"><b class="leise">'+esc(t('titel'))+'</b>'+K.kopf(k,null,an&&kl&&kennt(u,'kampfwert'))+'<p class="mk-traits">'+tr+'</p>'+
  (o?'<p class="mk-quote"><b>'+esc(H.haendler.name)+':</b> “'+esc((R[id%R.length]||'').split('{N}').join(vor(p)))+'”</p><div class="mk-odds mk-b'+o.band+'"><b>'+esc(H.odds.kopf.replace('{name}',o.name).replace('{t}',k.talent).replace('{n}',o.ein))+'</b><br><i>'+esc(H.odds.fortuna)+': “'+esc(H.odds.human[o.band][id%H.odds.human[o.band].length])+'”</i></div>':'')+
  (u?'<p class="schlecht">'+esc(t('lage.'+lage(p),{n:vor(p)},id))+'</p>':'')+
  STATIONEN.map(function(st,i){return stationHtml(g,st,L[i],u,i)}).join('')+
  '<div class="asst"><p>'+esc(t('sorte.frage'))+(an?' <span class="leise">'+esc(t('sorte.rat',{s:t('sorte.'+vorschlag(k.stufe))}))+'</span>':'')+'</p><div class="assk">'+SORTEN.map(function(s){return'<button class="knopf klein" data-sorte="'+s+'" aria-pressed="'+(p.so===s)+'">'+esc(t('sorte.'+s))+'</button>'}).join('')+'</div><p class="leise" role="status" data-asl></p></div>'+
  '<button class="knopf klein" data-as="zurueck">'+esc(t('zurueck'))+'</button></div>'}
function sorten(e,id){[].forEach.call(e.querySelectorAll('[data-sorte]'),function(b){b.onclick=function(){var s=b.getAttribute('aria-pressed')==='true'?'':b.dataset.sorte;S().kern().befehl('glaSorte',{pid:id,sorte:s});
  [].forEach.call(e.querySelectorAll('[data-sorte]'),function(x){x.setAttribute('aria-pressed',x.dataset.sorte===s)});e.querySelector('[data-asl]').textContent=t('sorte.danke.'+(s||'keine'),null,NR++)}})}
// o (KH8, Karte am Ende des Rundgangs): el = Karte unter Tage, offen = der Rundgang hat alles aufgedeckt, kopf(k) = HTML darüber
function ergebnis(id,o){o=o||{};var s=S(),e=o.el||karteEl(),p=per(id),K=s&&s.kern&&s.kern();if(!e||!p||p.u===1&&!o.offen||!K||!s.kandidat||!s.lf)return Promise.resolve(false);var nr=++NR,t0=root.performance.now();css();ZEILE=null;
 e.dataset.id='assessment';e.hidden=false;e.innerHTML='<button class="l4zu" aria-label="Close">×</button><p class="leise">'+esc(t('laedt'))+'</p>';
 return Promise.all([K.glaDaten({person:id}),s.kandidat.laden(),s.lf.anschluss(),texte()]).then(function(r){var g=r[0]&&r[0].g;if(!g)throw new Error('gone');var t1=root.performance.now();
  return r[2].karten({lot:[g],ohneBild:s.GS4},'',s.lf.V).then(function(x){stat.rechneMs=root.performance.now()-t1;var b=x.bilder&&x.bilder[0],q=per(id);if(q&&o.offen)q=Object.assign({},q,{u:0});if(!q||e.dataset.id!=='assessment'||nr!==NR){if(b&&b.close)b.close();return false}
   e.innerHTML=html(q,g,x.karten[0],id);if(o.kopf)e.querySelector('.ask').insertAdjacentHTML('afterbegin',o.kopf(x.karten[0]));e.scrollTop=0;var c=e.querySelector('canvas');if(c&&s.GS4)s.gesicht(c,g,q.u,'untersuchung');else if(c){var y=c.getContext('2d');y.fillStyle='#202d2f';y.fillRect(0,0,c.width,c.height);if(b)y.drawImage(b,0,0)}if(b&&b.close)b.close();
   sorten(e,id);e.querySelector('[data-as="zurueck"]').onclick=function(){if(o.el){e.hidden=true;return}if(root.L4LEUTE&&root.L4LEUTE.karte)root.L4LEUTE.karte(id)};stat.karten++;stat.karteMs=root.performance.now()-t0;return true})})
  .catch(function(x){if(root.console)console.warn('KH2 card:',x);if(nr===NR&&e.dataset.id==='assessment')e.innerHTML='<button class="l4zu" aria-label="Close">×</button><p class="leise">'+esc(TX?t('fehler'):'…')+'</p>';return false})}
// GM4 (ludus/talent.js): die Akte auf der Seite Talent: Auffälliges, Werte Ist → Soll zum Aufklappen, Einordnung. Waffen, Talent und Seltenheit stehen dort schon größer. k = Karte aus KA.karten, offen = der Rundgang hat alles aufgedeckt
function akte(e,id,g,k,offen){var p=per(id),K=S()&&S().kandidat;if(!p||!K)return Promise.resolve(false);return Promise.all([texte(),K.laden()]).then(function(){css();var u=offen?0:p.u,L=lauf(g,id),frei=kennt(u,'talent')&&kennt(u,'klassen'),i=STATIONEN.length-1,h,auf=[].map.call(e.querySelectorAll('details'),function(d){return d.open});
  var tr=k.traits.map(function(x){return'<span>'+esc(K.wort(x))+'</span>'}).concat(frei?k.plus.map(function(x){return'<span class="gut">＋ '+esc(K.analyse(x))+'</span>'}).concat(k.minus.map(function(x){return'<span class="schlecht">− '+esc(K.analyse(x))+'</span>'})):[]).join('');
  h=(tr?'<p class="mk-traits">'+tr+'</p>':'')+STATIONEN.slice(0,i).map(function(st,n){return stationHtml(g,st.id==='pick'?{id:st.id,werte:['moves','boxing']}:st,L[n],u,n)}).join('')+
   '<div class="asst gm4sorte"><p>'+esc(t('sorte.frage'))+(frei?' <span class="leise">'+esc(t('sorte.rat',{s:t('sorte.'+vorschlag(k.stufe))}))+' '+esc(t('station.verdict.'+L[i].ausgang,null,L[i].spruch))+'</span>':'')+'</p><div class="assk">'+SORTEN.map(function(s){return'<button type="button" class="knopf klein" data-sorte="'+s+'" aria-pressed="'+(p.so===s)+'">'+esc(t('sorte.'+s))+'</button>'}).join('')+'</div><p class="leise" role="status" data-asl></p></div>';
  if(e._h===h)return true;e._h=h;e.innerHTML=h;[].forEach.call(e.querySelectorAll('details'),function(d,n){if(auf[n])d.open=true});sorten(e,id);return true})}
// Neue Meldung vom Weltkern (spiel.js beiGladiatoren, nur bei Änderung): wer fertig wurde, bekommt eine Blase am Medicus; eine offene Karte zieht nach
function neu(G){var t0=root.performance.now(),P=G&&G.per||{},J={},id,f=[];for(id in P)if(P[id].u)J[id]=1;if(VOR)for(id in VOR)if(!J[id]&&P[id])f.push(+id);VOR=J;stat.neu++;
 var e=ZEILE&&(ZEILE.k||karteEl()),p=ZEILE&&per(ZEILE.id);if(p&&e&&!e.hidden&&e.querySelector('.asz')&&lage(p)!==ZEILE.l)zeile(ZEILE.id,e);stat.neuMs=root.performance.now()-t0;
 if(f.length)texte().then(function(){var L4=root.L4,q=per(f[0]);if(q&&L4&&L4.zeige&&L4.laeuft&&L4.laeuft())L4.zeige('medicus',f.length>1?t('blase.viele',{n:f.length},f[0]):t('blase.einer',{n:vor(q)},f[0]),{ms:7000})},function(){})}
root.addEventListener('ludus4:gladiator',function(e){var d=e.detail;if(d&&S()&&S().glad){ZEILE=null;zeile(d.id,d.karte)}});
A.zeile=zeile;A.ergebnis=ergebnis;A.akte=akte;A.neu=neu;A.html=html;A.texte=function(j){if(j)TX=j;return TX};
})(typeof self!=='undefined'?self:this);
