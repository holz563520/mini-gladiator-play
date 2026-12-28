// WAS DIE DATEI TUT: Die Seiten Man, Work und Body im Gladiatormenü (GLADIATORMENUE_FAHRPLAN.md, Schritt GM5): self.AT3MANNSEITEN. Rahmen, Bühne und Undo sind mann.js (GM2), geladen wird die Datei gleich danach.
// · Man: Gesicht, Gesundheit und Tätigkeitssatz wie bisher, dazu Rang, Kampfwert (ohne Ausrüstung, beides aus rangfolge.js), Talent (springt zur Seite Talent), Lieblingswaffe, Bilanz und Fortunas Spruch (buy-odds.js).
//   Wartet eine Frage des Medicus, steht hier ein roter Knopf zur Seite Body.
// · Work: Klasse als drei Bilder (Kacheln in klassenwahl.js, die Figuren malt mannbild im Kampfkern), Training als Knöpfe (einteilung.js), Aufgabe: nichts, Schmiede, Maler, Taschendieb mit den vorhandenen Befehlen
//   (schmiedHelfer, malerHin/malerWeg, diebHin/diebWeg/diebWie). Alles gilt sofort, Undo nimmt es zurück.
// · Body: Körperbild aus 1.0 (renderBody über den Kampfkern-Auftrag koerperbild) mit farbigen Stellen, Wunden, Bett und Dauer (krankenhaus.js), Fragen des Medicus mit Chancen aus eingriff.js (info). Operiert wird
//   weiter nur im Krankenhaus: Der Knopf springt an den richtigen Tisch (L4KHOP, L4KHTISCH). „Leave it“ gilt bis zum Neuladen oder bis sich die Stelle ändert, der Knopf bleibt.
// · Schnittstelle für GM6: fragen(pid) → Promise [{art, …}] echte, offene Fragen des Medicus. daten(blatt, pid, g) und blick(blatt, pid) ruft mann.js.
// · Ungeprüfte (Fragezeichen): nur „?“, nichts wird gerechnet, was das Talent verraten könnte.
// · Kosten: geschlossen nichts, offen nichts je Bild. Bilder und Einschätzung einmal je Mann und Änderung im Kampfkern und erst, wenn die Seite zu sehen ist. Nichts im Spielstand.
//   Notausschalter ?gm5=0 (Seiten wie GM2), ?gm=0. Texte ../sprache/gladiatormenue-en.json (gm5), dazu kh-betten-en.json, waffenbrief-en.json, einteilung-en.json, handel-en.json.
(function(root){
'use strict';
var D=root.document,GM=root.AT3MANN;if(!D||!GM||/[?&]gm5=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VS=V?'?v='+V:'';
var ROLLEN=['Soldat','Fernkämpfer','Assassine'],MAT={'Soldat':'metal','Fernkämpfer':'leather','Assassine':'medium'},PROBE={'Soldat':'gladius','Fernkämpfer':'bow','Assassine':'short'},TEILE=['helm','chestplate','leftarm','rightarm','leftleg','rightleg','leftshoulder','rightshoulder'],FRIST=8000,MERKE=6;
var ZWEIG={lua:['lfa','lh'],rua:['rfa','rh'],lfa:['lh'],rfa:['rh'],lt:['lsh','lf'],rt:['rsh','rf'],lsh:['lf'],rsh:['rf']};
var IC={frei:'M9 2h6v6H9zM7 10h10v5h-2v7h-2v-6h-2v6H9v-7H7z',schmiede:'M3 3h12v6h-4v13H7V9H3zM16 4h5v4h-5z',maler:'M17 2h4v4l-9 9-3-3zM8 13l3 3-2 4-6 2 2-6z',dieb:'M5 9h2V4h3v5h1V2h3v7h1V4h3v8h2v6l-4 4H9l-4-5z'};
var G=null,BETT=null,WAFFE=null,HANDEL=null,LADEN=null,KARTE=[],KBILD=[],KLB=[],TEIL='',LASS={},LAUFT=0,mess={klassenMs:0,koerperMs:0,fehler:''};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){return GM.t('gm5.'+k,w)}
function kt(k,w){var s=BETT&&BETT[k];if(Array.isArray(s))s=s[(w&&w.i|0)%s.length];return String(s==null?'':s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function spiel(){return root.AT3SPIEL||null}
function kern(){var s=spiel();return s&&s.kern?s.kern():null}
function per(id){var s=spiel();return s&&s.glad&&s.glad.per&&s.glad.per[id]||null}
function vor(p){return String(p&&p.name||'He').split(' ')[0]}
function gross(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
function warne(x){mess.fehler=String(x&&x.message||x);if(root.console)console.warn('GM5:',x)}
function kennt(id,pfad){var A=root.AT3ASSESS,p=per(id);return A?A.bekannt(id,pfad):!(p&&p.u)}
function lade(n){return root.fetch(BASIS+'../sprache/'+n+VS).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
function texte(){return LADEN||(LADEN=Promise.all([lade('kh-betten-en.json'),lade('waffenbrief-en.json'),spiel().kandidat.laden()]).then(function(r){BETT=r[0];WAFFE=r[1];HANDEL=spiel().kandidat.texte();return true},function(e){LADEN=null;throw e}))}
function merk(L,k,mach){var e=L.filter(function(x){return x.k===k})[0];if(e)return e.p;e={k:k,p:mach()};e.p.catch(function(){L.splice(L.indexOf(e),1)});L.push(e);if(L.length>MERKE){var a=L.shift();a.p.then(zu2,function(){})}return e.p}
function zu2(r){[].concat(r||[]).forEach(function(b){if(b&&b.bild&&b.bild.close)b.bild.close()})}
function da(b,pid){return !!(b&&b.isConnected&&G&&G.b===b&&G.pid===pid)}
function schl(g){return g.id+'|'+(per(G.pid)||{}).gv+'|'+g.role}

// ══════ Einhängen ══════
function platz(b,kl,seite){var e=b.querySelector('.'+kl);if(!e){e=D.createElement('div');e.className=kl;e.dataset.gms=seite;b.appendChild(e)}return e}
root.addEventListener('ludus4:gladiator',function(e){var d=e.detail;if(!d||!d.gm||!d.karte)return;stil();G={b:d.karte,pid:d.id,g:null};TEIL='';platz(d.karte,'gm5man','man');platz(d.karte,'gm5job','work').hidden=true;man();jobs()});
root.addEventListener('gm:seite',function(){if(G&&G.b.isConnected)sichtbar()});
function daten(b,pid,g){if(!G||G.b!==b||G.pid!==pid)return;G.g=g;man();sichtbar()}
function blick(b,pid){if(!da(b,pid)||LAUFT)return;var s=stand(pid);if(s!==G.stand){G.stand=s;jobs()}}
function sichtbar(){var s=GM.lage().seite;if(!G.g)return;if(s==='work')klassenbilder();else if(s==='body')koerper()}

// ══════ Man ══════
function einschaetzung(){var g=G.g;return merk(KARTE,schl(g),function(){return spiel().lf.anschluss().then(function(A){return A.karten({lot:[g],ohneBild:true},'',V||spiel().lf.V)}).then(function(x){return x.karten&&x.karten[0]})})}
function lieblings(g){var c=g.caps&&g.caps.weapons||{},m=0,w='';Object.keys(c).forEach(function(k){if(+c[k]>m&&WAFFE.stueck[k]){m=+c[k];w=k}});return w}
function kachel(k,titel,wert,unter,ziel){var h='<small>'+ESC(titel)+'</small><b>'+wert+'</b><small class="leise">'+ESC(unter)+'</small>';return ziel?'<button type="button" class="gm5k" data-gm5="'+ziel+'">'+h+'</button>':'<div class="gm5k">'+h+'</div>'}
function zeile(a,b){return '<div class="gmz"><span>'+ESC(a)+'</span><b>'+ESC(b)+'</b></div>'}
function man(){var b=G.b,pid=G.pid,g=G.g,e=b.querySelector('.gm5man'),K=kern();if(!e||!K)return;
 if(!g){return}
 var ganz=kennt(pid,'talent');Promise.all([K.glaDaten({rang:1}).catch(function(){return null}),texte(),ganz?einschaetzung().catch(function(x){warne(x);return null}):null]).then(function(r){if(!da(b,pid)||G.g!==g)return;var p=per(pid);if(!p)return;
  var R=r[0]&&r[0].leute||[],i=R.filter(function(x){return x.pid===pid})[0],k=r[2],offen=kennt(pid,'talent'),kw=i?i.kampfwert:offen&&k?k.kw:null,tal=offen?i&&i.talent!=null?i.talent:p.talent:null,o=offen&&k&&k.odds?spiel().kandidat.odds(k.odds):null,L=o&&HANDEL.odds.human[o.band];
  var w=kennt(pid,'weapons')&&offen?lieblings(g):'',n=(g.wins|0)+(g.losses|0),f=Math.max(n,g.fights|0);
  var h='<div class="gm5frage" data-gm5="frage" hidden></div><div class="gm5ks">'+(i?kachel('rang',t('rang'),ESC(t('von',{a:i.platz,b:R.length})),t(i.lieb?'rangLieb':'rangText')):'')+kachel('kw',t('kw'),kw==null?'?':Math.round(kw),t(i?'kwText':'kwText0'))+kachel('talent',t('talent'),tal==null?'?':Math.round(tal),t('talentText'),'talent')+'</div>'+
   zeile(t('geboren'),w?gross(WAFFE.stueck[w]):'?')+zeile(t('kaempfe'),f?t('bilanz',{s:g.wins|0,n:Math.max(g.losses|0,f-(g.wins|0))}):t('keine'))+
   '<p class="gm5fort">'+(L?ESC(HANDEL.odds.fortuna)+': “'+ESC(L[pid%L.length])+'”':ESC(t('fortunaU')))+'</p>';
  if(e._h!==h){e._h=h;e.innerHTML=h;[].forEach.call(e.querySelectorAll('[data-gm5=talent]'),function(x){x.onclick=function(){GM.geh({seite:'talent',unter:''})}})}
  frageKnopf(b,pid,g)}).catch(warne)}
function frageKnopf(b,pid,g){fragen(pid,g).then(function(F){if(!da(b,pid))return;var e=b.querySelector('.gm5frage');if(!e)return;e.hidden=!F.length;if(F.length&&!e.firstChild){e.innerHTML='<button type="button" class="knopf gm5rot">'+ESC(t('frage.knopf'))+'</button>';e.firstChild.onclick=function(){GM.geh({seite:'body',unter:''})}}}).catch(warne)}

// ══════ Body ══════
function wunde(g,id){var q=g.body[id],s='';if(!q)return null;if(q.missing)return{id:id,a:'fehlt',w:900};
 s=q.internal?'innen':q.fracture?'bruch':q.bleed>0?'blutet':q.hp<40?'schwer':q.hp<100-(q.chronic||0)?'leicht':q.chronic>0?'dauer':'';return s?{id:id,a:s,w:{innen:500,bruch:400,blutet:300,schwer:200,leicht:100,dauer:50}[s]+100-q.hp}:null}
function wunden(g){var L=[];Object.keys(g.body||{}).forEach(function(id){if(g.body[id].missing&&Object.keys(ZWEIG).some(function(z){return ZWEIG[z].indexOf(id)>=0&&g.body[z]&&g.body[z].missing}))return;var w=wunde(g,id);if(w)L.push(w)});return L.sort(function(a,b){return b.w-a.w})}
function teilText(g,id){var q=g.body[id],L=[];if(q.missing)return kt('w.fehlt');if(q.fracture)L.push(kt(q.fracture.skull?'w.schaedel':'w.bruch'));if(q.internal)L.push(kt('w.innen'));if(q.bleed>0)L.push(kt('w.blutet'));if(q.hp<100-(q.chronic||0))L.push(kt(q.hp<25?'w.schwer':q.hp<60?'w.tief':'w.kratzer',{h:Math.round(q.hp)}));if(q.chronic>0)L.push(kt('w.dauer',{d:Math.round(q.chronic)}));return L.length?L.map(function(x,i){return i?gross(x):x}).join(' '):t('teilHeil')}
function bettZeile(p){var b=p.bett;if(!b)return t(p.ruht?'liegt':'auf',{n:vor(p)});return kt('bett',{b:BETT.guete[b.guete],n:b.nr%24+1,e:3+Math.floor(b.nr/24)})+'. '+kt('grund.'+b.grund)}
function dauer(b){return b.tage<0?kt(b.grund==='limb'?'nie.limb':'nie.rest'):b.tage===1?kt('morgen'):kt('tage',{d:b.tage})}
function koerper(){var b=G.b,pid=G.pid,g=G.g,e=b.querySelector('.gmkoerper');if(!e||!g||!g.body)return;
 texte().then(function(){if(!da(b,pid)||G.g!==g)return;var p=per(pid),hp=p.hp==null?100:Math.round(p.hp),W=wunden(g),key=[pid,schl(g),hp,JSON.stringify(p.bett||0)].join();
  if(e._k!==key){e._k=key;if(!TEIL||!g.body[TEIL])TEIL=W.length?W[0].id:'';
   e.innerHTML='<div class="gmbalken gm5hp'+(hp<50?' weh':'')+'"><span>'+ESC(GM.t('gesund'))+'</span><i><u style="width:'+Math.max(0,Math.min(100,hp))+'%"></u></i><b>'+hp+'%</b></div><div class="gm5fr"></div>'+
    '<div class="gm5koe"><div class="gm5bild"><canvas width="240" height="336" aria-hidden="true"></canvas><svg viewBox="30 24 240 336" aria-hidden="true"></svg></div><div class="gm5ws"><p>'+ESC(bettZeile(p))+(p.bett?' <b>'+ESC(dauer(p.bett))+'</b>':'')+'</p>'+
    (W.length?W.map(function(w){return '<button type="button" class="gm5w" data-teil="'+w.id+'"><i class="'+w.a+'"></i><span>'+ESC(BETT.koerper[w.id])+'</span></button>'}).join(''):'<p class="leise">'+ESC(GM.t('body.heil'))+'</p>')+'</div></div><p class="gm5teil" role="status"></p><p class="gm5fort">'+ESC(p.bett?kt('doktor.'+p.bett.guete,{i:pid}):t('vonSelbst'))+'</p>';
   [].forEach.call(e.querySelectorAll('.gm5w'),function(x){x.onclick=function(){waehle(e,g,x.dataset.teil)}});waehle(e,g,TEIL);bild(e,b,pid,g)}
  frageKarten(e,b,pid,g);fabian(e,pid)}).catch(warne)}
// TS10: ein Knopf zu Fabians Arztplan (scoutmesser.js), Back führt genau hierher zurück. Ohne ihn (?ts10=0) steht nichts da
function fabian(e,pid){var F=root.AT3SCOUTMESSER,k=F&&F.knopf(),b=e.querySelector('.gm5fab');if(!k){if(b)b.remove();return}if(b)return;b=D.createElement('button');b.type='button';b.className='knopf gm5fab';b.textContent=k;b.onclick=function(){GM.zu();F.auf({pid:pid,heim:function(){GM.auf(pid,{seite:'body'})}}).then(function(ok){if(!ok)GM.auf(pid,{seite:'body'})})};e.appendChild(b)}
function waehle(e,g,id){TEIL=id;[].forEach.call(e.querySelectorAll('.gm5w'),function(x){x.setAttribute('aria-pressed',x.dataset.teil===id)});[].forEach.call(e.querySelectorAll('polygon'),function(x){x.classList.toggle('an',x.dataset.teil===id)});
 var q=e.querySelector('.gm5teil');q.innerHTML=id?'<b>'+ESC(BETT.koerper[id])+':</b> '+ESC(teilText(g,id)):ESC(t('tippen'))}
function bild(e,b,pid,g){var t0=root.performance.now();merk(KBILD,schl(g),function(){return GM.kampf('koerperbild',{g:g})}).then(function(r){mess.koerperMs=Math.max(mess.koerperMs,root.performance.now()-t0);if(!da(b,pid)||!e.isConnected||G.g!==g)return;var c=e.querySelector('.gm5bild canvas'),s=e.querySelector('.gm5bild svg');if(!c)return;c.getContext('2d').drawImage(r.bild,-30,-24);c.dataset.fertig=1;
  s.innerHTML=r.teile.map(function(x){var w=g.body[x.id]?wunde(g,x.id):null;return '<polygon data-teil="'+x.id+'" class="'+(w?w.a:'')+(x.id===TEIL?' an':'')+'" points="'+x.p.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ')+'"/>'}).join('');
  [].forEach.call(s.querySelectorAll('polygon'),function(x){x.onclick=function(){waehle(e,g,x.dataset.teil)}})}).catch(warne)}
// ── Fragen des Medicus ──
var EL=null;function eingriff(){if(root.AT3EINGRIFF)return Promise.resolve(root.AT3EINGRIFF);return EL||(EL=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../eingriff.js'+VS;s.onload=function(){ok(root.AT3EINGRIFF)};s.onerror=function(){EL=null;s.remove();no(new Error('eingriff.js'))};D.head.appendChild(s)}))}
var FR=[];
function moeglich(g){var B=g.body||{},o=[],k=Object.keys(B);if(k.some(function(i){return !B[i].missing&&B[i].chronic>0&&!(B[i].graft&&B[i].graft.kind==='crooked')}))o.push('operation');if(k.some(function(i){return B[i].missing}))o.push('annaehen');if(k.some(function(i){return !B[i].missing&&B[i].graft&&B[i].graft.kind==='crooked'}))o.push('nachnaehen');return o}
function alleFragen(pid,g){var A=moeglich(g),p=per(pid);if(!A.length||!p||/[?&](kh|kh1|kh3)=0(?![0-9])/.test(root.location.search||''))return Promise.resolve([]);
 return merk(FR,[pid,p.gv,p.hp,p.bett?1:0,Math.floor((kern().zustand.tick|0)/6000)].join(),function(){return eingriff().then(function(E){if(!E||E.AUS)return[];return A.reduce(function(v,a){return v.then(function(L){return E.info({art:a,pid:pid}).then(function(I){var f={art:a,info:I,grund:I.grund||'',stelle:'',n:0,echt:true};
  if(a==='operation'){if(!I.teile.length)return L;f.stelle=I.teile[0].teil;f.d=I.teile[0].dauer;f.n=I.teile.length-1}
  else{if(!I.stuecke.length)return L;f.stelle=I.stuecke[0].wurzel;f.n=I.stuecke.length-1;if(a==='annaehen'){var S={};I.stuecke.forEach(function(s){s.spender.forEach(function(d){if(!d.grund)S[d.pid]=1})});f.spender=Object.keys(S).length;f.echt=f.spender>0}else if(I.kosten>I.gold)f.grund=f.grund||'no_gold'}
  f.k=[pid,a,f.stelle,Math.round(f.d||0)].join();return L.concat(f)},function(x){if(String(x&&x.message)!=='gone')warne(x);return L})})},Promise.resolve([]))})})}
function fragen(pid,g){return(g?Promise.resolve(g):kern().glaDaten({person:pid}).then(function(r){return r&&r.g})).then(function(g){return g?alleFragen(pid,g):[]}).then(function(L){return L.filter(function(f){return f.echt&&!f.grund&&!LASS[f.k]})})}
function frageKarten(e,b,pid,g){alleFragen(pid,g).then(function(L){var z=e.querySelector('.gm5fr');if(!da(b,pid)||!z||G.g!==g)return;
 z.innerHTML=L.map(function(f,i){var c=f.info.chance||{},rot=f.echt&&!f.grund&&!LASS[f.k],w={t:BETT.koerper[f.stelle].toLowerCase(),d:Math.round(f.d||0),n:f.n,a:Math.round((c.ok||0)*100),b:Math.round((c.same||0)*100),c:Math.round((c.worse||0)*100),s:f.spender,k:(f.info.kosten|0).toLocaleString('en-US'),tage:f.info.tage,he:vor(per(pid))};
  return '<div class="gm5q'+(rot?' rot':'')+'"><p>'+ESC(t('frage.'+f.art,w)+(f.n?' '+t(f.n===1?'frage.mehr1':'frage.mehr',w):''))+'</p><p class="gm5klein">'+ESC(f.grund?t('grund.'+f.grund):f.art==='annaehen'&&!f.spender?t('frage.keinSpender'):t('frage.'+f.art+(f.spender===1?'Info1':'Info'),w))+'</p>'+
   (f.grund||!f.echt?'':'<div class="gm5qk"><button type="button" class="knopf" data-ja="'+i+'">'+ESC(t('frage.'+f.art+'Ja'))+'</button>'+(rot?'<button type="button" class="knopf" data-nein="'+i+'">'+ESC(t('frage.nein'))+'</button>':'')+'</div>')+'</div>'}).join('');
 [].forEach.call(z.querySelectorAll('[data-nein]'),function(x){x.onclick=function(){LASS[L[+x.dataset.nein].k]=1;frageKarten(e,b,pid,g);frageKnopf(b,pid,g)}});
 [].forEach.call(z.querySelectorAll('[data-ja]'),function(x){x.onclick=function(){zumTisch(pid,L[+x.dataset.ja].art)}})}).catch(warne)}
// Erst den Saal öffnen, dann den Tisch: Eine Karte, die schon beim Aufbau der Etage aufgeht, wird gleich wieder zugedeckt
function zumTisch(pid,art){var X=art==='operation'?root.L4KHOP:root.L4KHTISCH,Q=root.L4KRANKENHAUS,U=root.L4U,bis=root.performance.now()+FRIST;function nein(){GM.auf(pid,{seite:'body'});GM.melde(t('frage.zu'))}
 if(!X||!Q||!U){GM.melde(t('frage.zu'));return}GM.zu();if(!Q.gehe('hall')){nein();return}if(!Q.offen()&&!U.oeffne('krankenhaus')){nein();return}
 (function wart(){if(Q.instanz()&&Q.etage()==='hall'){root.setTimeout(function(){if(!X.oeffne(pid,art))nein()},60);return}if(root.performance.now()<bis)root.setTimeout(wart,60)})()}

// ══════ Work: Klassenbilder (Kacheln in klassenwahl.js) ══════
// Er selbst in der Tracht jeder Klasse (typische Waffe und Rüstung, damit man sie auf einen Blick erkennt); was er wirklich trägt, zeigt die Bühne
function stueck(kind,def,mat){return{id:'gm5'+def,kind:kind,def:def,q:2,material:mat,rolls:{},durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0}}}
function kleid(g,r){var n=JSON.parse(JSON.stringify(g)),A={},m=MAT[r],fern=r==='Fernkämpfer';delete n.equipment;n.role=r;TEILE.forEach(function(k){if(r==='Soldat'||k!=='helm')A[k]=stueck('armor',k,m)});
 n.enemyGear={weapon:fern?stueck('weapon',PROBE[r]):null,secondary:fern?null:stueck('weapon',PROBE[r]),shield:r==='Soldat'?stueck('shield','roundshield'):null,armor:A};return n}
function klassenbilder(){var b=G.b,pid=G.pid,g=G.g,C=[].slice.call(b.querySelectorAll('.klw canvas[data-rolle]')),t0=root.performance.now();if(!g||!C.length||!C.some(function(c){return c._k!==schl(g)}))return;
 merk(KLB,schl(g),function(){return ROLLEN.reduce(function(v,r){return v.then(function(L){return GM.kampf('mannbild',{g:kleid(g,r),hoch:3,pfeile:9}).then(function(x){x.rolle=r;return L.concat(x)})})},Promise.resolve([]))}).then(function(L){mess.klassenMs=Math.max(mess.klassenMs,root.performance.now()-t0);if(!da(b,pid)||G.g!==g)return;
  [].forEach.call(b.querySelectorAll('.klw canvas[data-rolle]'),function(c){var x=L.filter(function(y){return y.rolle===c.dataset.rolle})[0];if(!x)return;c.width=x.w;c.height=x.h;c.getContext('2d').drawImage(x.bild,0,0);c._k=schl(g);c.dataset.fertig=1})}).catch(warne)}

// ══════ Work: Aufgabe ══════
function jobVon(p){return p.hilft?'schmiede':p.malt?'maler':p.stiehlt?'dieb':'frei'}
function stand(pid){var p=per(pid)||{};return[jobVon(p),p.ruht,p.hp<50,JSON.stringify(p.tb||0),p.klasse].join()}
function lesen(){var K=kern();return Promise.all([K.schmiedDaten?K.schmiedDaten():null,K.malerDaten?K.malerDaten():null,K.diebeDaten?K.diebeDaten():null])}
var ANDERS={helping:1,painting:1,stealing:1};
function lage(pid,R){var S=R[0],M=R[1],T=R[2],J=jobVon(per(pid)),von=function(L){return(L||[]).filter(function(x){return x.pid===pid})[0]},o={jetzt:J,S:S,M:M,T:T,L:{}},m,s,d;
 function sperre(e,voll){var g=e?e.grund||'':'';return g&&!ANDERS[g]?g:voll?'voll':''}
 if(S&&S.helfer){s=von(S.leute)||von(S.helfer);o.L.schmiede={zu:J==='schmiede'?'':sperre(von(S.leute),S.helfer.length>=S.helferMax),t:!s?'':s.tage>=S.lehrzeit?t('job.gelernt'):t('job.tage',{a:s.tage|0,b:S.lehrzeit})}}
 if(M){m=von(M.leute);o.L.maler={zu:J==='maler'?'':sperre(m,M.S.every(function(x){return x.pid})),t:m&&m.bekannt?t('job.kann2',{a:m.k,b:m.p}):t('job.kannU')}}
 if(T){d=von(T.leute);o.L.dieb={zu:J==='dieb'?'':sperre(d,T.P.every(function(x){return x.pid})),t:d&&d.bekannt?t('job.kann',{a:d.k}):t('job.kannU')}}return o}
function jobs(text){var b=G.b,pid=G.pid,e=b.querySelector('.gm5job'),K=kern();if(!e||!K)return Promise.resolve();G.stand=stand(pid);
 return lesen().then(function(R){if(!da(b,pid)||!per(pid))return;var J=lage(pid,R),A=['schmiede','maler','dieb'].filter(function(k){return J.L[k]});e.hidden=!A.length;if(!A.length)return;b.classList.add('gm5hatjob');
  var zu=A.filter(function(k){return J.L[k].zu});e.innerHTML='<h5>'+ESC(t('job.kopf'))+'</h5><div class="gm5js" role="radiogroup" aria-label="'+ESC(t('job.kopf'))+'">'+['frei'].concat(A).map(function(k){var l=J.L[k],an=J.jetzt===k;return '<button type="button" class="knopf" role="radio" data-job="'+k+'" aria-checked="'+an+'"'+(l&&l.zu?' disabled':'')+'><svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges"><path d="'+IC[k]+'"/></svg><span>'+ESC(t('job.'+k))+'<small>'+ESC(!l?t('job.freiText'):l.zu?t('kurz.'+l.zu):l.t)+'</small></span></button>'}).join('')+'</div>'+
   '<p class="leise" role="status">'+ESC(text||t(J.jetzt==='frei'?zu.length===A.length&&J.L[zu[0]].zu!=='voll'?'grund.'+J.L[zu[0]].zu:'job.satzFrei':'job.satz'))+'</p>'+(J.jetzt==='maler'&&root.L4MALERKARTE||J.jetzt==='dieb'&&root.L4FUNDKARTE?'<button type="button" class="knopf gm5hin">'+ESC(t('job.hin.'+J.jetzt))+'</button>':'');
  [].forEach.call(e.querySelectorAll('[data-job]'),function(x){x.onclick=function(){if(x.getAttribute('aria-checked')!=='true')waehleJob(pid,x.dataset.job)}});
  var h=e.querySelector('.gm5hin');if(h)h.onclick=function(){GM.zu();if(J.jetzt==='dieb')root.L4FUNDKARTE.karte();else root.L4MALERKARTE.karte(J.M.S[0].pid===pid?0:1)}}).catch(warne)}
// Ein Befehl und seine Quittung aus der Meldung des jeweiligen Betriebs
function tu(art,w,feld){var K=kern(),q=function(){var m=K.zustand&&K.zustand[feld];return m&&m.q||null},a=q(),n0=a?a.n:0,bis=root.performance.now()+FRIST;K.befehl(art,w);
 return new Promise(function(ok){(function wart(){var x=q();if(x&&x.n!==n0&&x.art===art)return ok(x);if(root.performance.now()>bis)return ok({ok:0,grund:'zeit'});root.setTimeout(wart,60)})()})}
function hin(pid,job,J,alt){var p;function frei(P){if(alt&&alt.platz!=null&&P[alt.platz]&&!P[alt.platz].pid)return alt.platz;for(var i=0;i<P.length;i++)if(!P[i].pid)return i;return -1}
 if(job==='schmiede')return tu('schmiedHelfer',{pid:pid,an:1},'schmied');if(job==='maler')return(p=frei(J.M.S))<0?Promise.resolve({ok:0,grund:'voll'}):tu('malerHin',{platz:p,pid:pid},'maler');
 if(job==='dieb')return(p=frei(J.T.P))<0?Promise.resolve({ok:0,grund:'voll'}):tu('diebHin',{platz:p,pid:pid},'diebe').then(function(q){return q.ok&&alt&&alt.wie&&alt.wie!=='anyone'?tu('diebWie',{platz:p,wie:alt.wie},'diebe'):q});return Promise.resolve({ok:1})}
function weg(pid,J){var a={job:J.jetzt,platz:null,wie:'',bild:false};if(a.job==='maler'){J.M.S.forEach(function(s,i){if(s.pid===pid){a.platz=i;a.bild=!!s.auf}});return tu('malerWeg',{platz:a.platz},'maler').then(fertig)}
 if(a.job==='dieb'){J.T.P.forEach(function(s,i){if(s.pid===pid){a.platz=i;a.wie=s.wie}});return tu('diebWeg',{platz:a.platz},'diebe').then(fertig)}if(a.job==='schmiede')return tu('schmiedHelfer',{pid:pid,an:0},'schmied').then(fertig);return Promise.resolve({q:{ok:1},a:a});function fertig(q){return{q:q,a:a}}}
// Wechsel: erst weg, dann hin. Klappt das Neue nicht, kommt er an den alten Platz zurück
function setze(pid,job,alt){return lesen().then(function(R){var J=lage(pid,R);return weg(pid,J).then(function(w){if(!w.q.ok)return w;return lesen().then(function(R2){var J2=lage(pid,R2);return hin(pid,job,J2,alt).then(function(q){if(q.ok||w.a.job==='frei')return{q:q,a:w.a};return hin(pid,w.a.job,J2,w.a).then(function(){return{q:q,a:w.a}})})})})})}
function sperren(an){LAUFT=an?1:0;if(G)[].forEach.call(G.b.querySelectorAll('.gm5job button'),function(x){if(an)x.disabled=true})}
function waehleJob(pid,job){if(LAUFT)return;var p=per(pid),n=vor(p),v=GM.vorher(pid);sperren(true);
 setze(pid,job).then(function(r){sperren(false);if(!r.q.ok){if(G.pid===pid)jobs(t('grund.'+(r.q.grund||'gone')));return}
  GM.geaendert('job',v,{text:t('job.neu.'+job,{n:n})+(r.a.bild?' '+t('job.bildWeg'):''),zurueck:function(){return setze(pid,r.a.job,r.a).then(function(x){if(!x.q.ok)throw new Error(x.q.grund)})}});if(G.pid===pid)jobs()}).catch(function(x){sperren(false);warne(x);jobs(t('grund.zeit'))})}

// ══════ Stil (Rattenpergament) ══════
function stil(){if(D.getElementById('gm5Css'))return;var c=D.createElement('style');c.id='gm5Css';c.textContent=
 '#gm .gm5man{min-width:0}#gm .gm5ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));grid-auto-flow:column;gap:8px;margin:8px 0 4px}#gm .gm5k{font:inherit;color:var(--tinte);background:#c6ae7c;border:3px solid var(--rand);padding:7px 2px 5px;text-align:center;min-width:0;line-height:1.1}#gm button.gm5k{cursor:pointer;box-shadow:inset -3px -3px 0 #9c804c,inset 3px 3px 0 #ead9ae}#gm .gm5k small{display:block;font-size:17px}#gm .gm5k small.leise{font-size:16px}#gm .gm5k b{display:block;font-weight:normal;font-size:30px;line-height:1.15;color:var(--blut);white-space:nowrap}'+
 '#gm .gm5fort{color:var(--tinte2);margin:10px 0 0;line-height:1.25}#gm .gm5rot{width:100%;margin:6px 0 2px;min-height:48px;background:var(--blut);color:var(--knopf-an);box-shadow:inset -3px -3px 0 #2e0503,inset 3px 3px 0 #94302a,0 2px 0 var(--nacht)}'+
 // Work
 '#gm[data-seite=work] .gmleib:not(.zu){display:flex;flex-direction:column}#gm[data-seite=work] .gmleib>*{flex:none}#gm[data-seite=work] .gmleib>.klw{order:1}#gm[data-seite=work] .gmleib>.trn{order:2}#gm[data-seite=work] .gmleib>.gm5job{order:3}#gm[data-seite=work] .gmleib>*{order:4}#gm[data-seite=work] .gm5hatjob>:is(.ml4g,.td7gl){display:none!important}'+
 '#gm .gm5job{border:3px solid var(--rand);background:#c6ae7c;padding:8px 10px;margin:0 0 10px}#gm .gmleib h5{font:inherit;font-size:22px;color:var(--blut);margin:0 0 6px;line-height:1.1}#gm .gmleib :is(.klw,.trn,.gm5job) p{margin:8px 0 0;line-height:1.2}'+
 '#gm .gm5kl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#gm .gm5kl .knopf{margin:0;padding:4px 2px 7px;display:block;text-align:center;line-height:1.1;overflow:hidden;min-width:0}#gm .gm5kl canvas{display:block;height:92px;width:auto;aspect-ratio:116/80;margin:0 0 3px;position:relative;left:50%;transform:translateX(-46%);pointer-events:none}#gm .gm5kl small{display:block;font-size:16px;color:var(--tinte2);min-height:18px}#gm .gm5kl [aria-checked=true],#gm .gm5ch [aria-checked=true],#gm .gm5js [aria-checked=true]{background:var(--knopf-an);opacity:1;color:var(--tinte)}'+
 '#gm .gm5ch{display:flex;flex-wrap:wrap;gap:8px}#gm .gm5ch .knopf{margin:0;min-width:52px;padding:6px 10px}#gm .gm5nacht{margin:10px 0 6px!important;color:var(--blut)}'+
 '#gm .gm5js{display:grid;grid-template-columns:1fr 1fr;gap:8px}#gm .gm5js .knopf{margin:0;display:flex;align-items:center;gap:8px;text-align:left;padding:6px 8px;line-height:1.05;min-width:0}#gm .gm5js svg{flex:none;width:30px;height:30px;fill:var(--rand)}#gm .gm5js [aria-checked=true] svg{fill:var(--blut)}#gm .gm5js span{min-width:0}#gm .gm5js small{display:block;font-size:16px;color:var(--tinte2)}#gm .gm5js .knopf:disabled{opacity:.6}#gm .gm5hin{margin:8px 0 0}'+
 // Body
 '#gm .gm5hp{flex-wrap:nowrap}#gm .gm5hp i{order:0;flex:1}#gm .gm5hp b{margin:0}#gm .gm5koe{display:grid;grid-template-columns:minmax(0,46fr) minmax(0,54fr);gap:12px;margin:10px 0 0;align-items:start}#gm .gm5bild{position:relative;border:3px solid var(--rand);background:#172327;max-width:230px;line-height:0}#gm .gm5bild canvas{width:100%;height:auto;image-rendering:pixelated}#gm .gm5bild svg{position:absolute;inset:0;width:100%;height:100%}'+
 '#gm .gm5bild polygon{fill:transparent;stroke:none;stroke-width:3;cursor:pointer}#gm .gm5bild polygon:is(.fehlt,.innen,.schwer,.blutet){fill:#e0322466;stroke:#ff6a55}#gm .gm5bild polygon.bruch{fill:#e8892a66;stroke:#ffb45a}#gm .gm5bild polygon.leicht{fill:#e6c84a44;stroke:#ffe27a}#gm .gm5bild polygon.dauer{fill:#7fb4d844;stroke:#a9d6f2}#gm .gm5bild polygon.fehlt{stroke-dasharray:6 5}#gm .gm5bild polygon.an{stroke:#fff;stroke-width:4}'+
 '#gm .gm5ws p{margin:0 0 6px}#gm .gm5ws p b{font-weight:normal;color:var(--blut)}#gm .gm5w{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:4px 6px;font:inherit;text-align:left;color:var(--tinte);background:none;border:0;border-bottom:2px dotted var(--tinte2);cursor:pointer;line-height:1.1}#gm .gm5w[aria-pressed=true]{background:#c6ae7c}#gm .gm5w i{flex:none;width:16px;height:16px;border:2px solid var(--rand);box-sizing:border-box;background:#d8412f}#gm .gm5w i.bruch{background:#e8892a}#gm .gm5w i.leicht{background:#e6c84a}#gm .gm5w i.dauer{background:#7fb4d8}#gm .gm5w i.fehlt{background:var(--nacht)}'+
 '#gm .gm5fab{width:100%;min-height:48px;margin:12px 0 0}#gm .gm5teil{margin:10px 0 0;line-height:1.25}#gm .gm5teil b{font-weight:normal;color:var(--blut)}#gm .gm5q{border:3px solid var(--rand);background:#c6ae7c;padding:9px 11px;margin:10px 0 0}#gm .gm5q p{margin:0}#gm .gm5q .gm5klein{font-size:18px;margin:4px 0 0;color:var(--tinte2)}#gm .gm5q.rot{background:var(--blut);color:var(--knopf-an);border-color:#2e0503}#gm .gm5q.rot .gm5klein{color:#e3c9a0}#gm .gm5qk{display:flex;gap:8px;margin:9px 0 0}#gm .gm5qk .knopf{flex:1;margin:0;min-height:48px}';
 D.head.appendChild(c)}

root.AT3MANNSEITEN={daten:daten,blick:blick,fragen:fragen,einschaetzung:function(pid){return G&&G.pid===pid&&G.g?einschaetzung():null},klassenbilder:function(){if(G&&GM.lage().seite==='work')klassenbilder()},im:function(e){return !!(e&&e.closest&&e.closest('#gm'))},t:t,mess:mess};
})(typeof self!=='undefined'?self:this);
