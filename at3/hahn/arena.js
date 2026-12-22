// WAS DIE DATEI TUT: Hahnenkämpfe starten (AT3 Schritt HU8, HUEHNER_FAHRPLAN.md), self.AT3HAHNARENA. Notausschalter ?hu=0, ?hu3=0, ?hu8=0.
// Auf der Spielseite: oeffne({kern, anschluss, V, pause, weiter, wahl:[ids]}) → Promise. Fragt den Hahnenhof (kern.haehne), öffnet das Kampffenster im Modus 'hahn' und bucht das Ergebnis mit huErgebnis
//   (hahnhof.js, je Kampf genau einmal). Ergebnis {sieg, preis, haehne:[{id, name, tot}], gebucht: Quittung oder null}; ohne Kampf geschlossen: abgelehnt mit „closed“, nichts gebucht.
// Im Kampffenster: start(auftrag, K). Auswahl (ein bis drei kampffähige Hähne), fünf Angebote mit 1–5 Totenköpfen aus arena-challenges.js wie 1.0 (selten Gladiatoren, Löwen oder gemischt), dann
//   ansehen oder nur Ergebnis. Eins gegen eins Hahn gegen Hahn: Dorfplatz (dorfplatz.js), alles andere: Arena aus 1.0. Prämie: Challenges.payout wie 1.0. Danach eine Ergebnisseite.
// Gegnerische Hähne haben eigene Rassen (rassen.js), je höher das Angebot, desto eher eine starke. Werte und Stärke stellt weiter arena-challenges.js ein.
// Angebote und Kampf hängen fest an Tag, Auswahl und Kampfzahl: Verlassen und neu öffnen bringt dieselben Gegner und denselben Kampf.
// Kerne: Spielseite nur Aufruf und Buchung; Auswahl und Dorfplatz im Kampffenster; „nur Ergebnis“ der Arena im Kampfkern. Ohne Aufruf wird nichts geladen, nichts je Bild oder Tick.
(function(G){
'use strict';
var D=G.document,VORRAT=84,A={VERSION:1,MAX:3},Q=G.location&&G.location.search||'';A.an=!/[?&]hu[38]?=0(?![0-9])/.test(Q);
function streu(s){var h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x85ebca6b);return(h^h>>>13)>>>0}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ---------- Spielseite ----------
var NR=0;
A.oeffne=function(o){if(!A.an)return Promise.reject(new Error('off'));var id='hk-'+Date.now().toString(36)+'-'+(++NR),d;
 return Promise.all([o.kern.haehne(),o.anschluss()]).then(function(x){d=x[0];if(!d)throw new Error('off');
  return x[1].fenster({id:id,modus:'hahn',tag:d.tag,gold:d.gold,wahl:o.wahl||[],haehne:d.haehne.map(function(h){return{id:h.id,hahn:h.hahn,fit:h.fit}})},{basis:'',v:o.V||'',pause:o.pause,weiter:o.weiter})}).then(function(erg){
   var h=erg.hahn,q=id+'-q',wert={q:q,k:id,sieg:h.sieg,preis:h.preis,tag:d.tag,haehne:h.haehne.map(function(x){return{id:x.id,hahn:x.hahn,kills:x.kills}})};
   return new Promise(function(ja){var z=setTimeout(function(){raus(null)},8000);function raus(m){clearTimeout(z);G.removeEventListener('at3:haehne',hoer);ja({sieg:h.sieg,preis:h.preis,haehne:h.haehne.map(function(x){return{id:x.id,name:x.name,tot:x.tot}}),gebucht:m})}
    function hoer(e){var m=e.detail&&e.detail.meld;if(m&&m.q===q)raus(m)}G.addEventListener('at3:haehne',hoer);o.kern.befehl('huErgebnis',wert)})})};

// ---------- Angebote (Kampffenster, Node-Test) ----------
A.einheit=function(h){return{kind:'rooster',key:String(h.id),row:'front',R:h.R}};
A.saat=function(eigen,tag){return streu([tag].concat(eigen.map(function(h){return h.id+':'+(h.R.fights|0)}).sort()).join('|'))||1};
A.kampfsaat=function(eigen,tag,c){return streu(A.saat(eigen,tag)+c.id)||1};
A.angebote=function(eigen,tag,saat){var CH=G.Challenges,CF=G.CF,H=G.AT3HAHN,M=G.MG,S=M.s,own=eigen.map(A.einheit),L=[],alt=CF.createRooster,zufall=Math.random,rng=S.rng,z=saat>>>0;saat=saat||A.saat(eigen,tag);z=saat;
 Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 try{CH.LEVELS.forEach(function(lv,i){var sk=i+1;S.rng=(saat+i*977)>>>0||1;
  // 1.0 würfelt je Angebot Hunderte Hähne und wirft fast alle weg: hier reihum aus einem Vorrat (so stehen nie zwei gleiche in einer Gruppe bis vier Mann), gleiches Ergebnis in einem Bruchteil der Zeit
  var vorrat=[],pos=0;function neu(seed,w){return H.neu(CF,seed>>>0,{rasse:H.waehle(seed>>>0,{min:Math.max(1,sk-1),max:Math.min(5,sk+1)}),minQuality:w.minQuality,maxQuality:w.maxQuality,tag:tag})}
  CF.createRooster=function(w){w=w||{};CF.createRooster=alt;try{var lo=w.minQuality||1,hi=w.maxQuality||9,R=null;
    for(var n=0;n<VORRAT&&!R;n++){var j=pos++%VORRAT;vorrat[j]=vorrat[j]||neu(saat+i*1009+j*7717,{});if(vorrat[j].quality.tier>=lo&&vorrat[j].quality.tier<=hi)R=vorrat[j]}
    if(!R)R=neu(w.seed,w);return Object.assign({},R,{stats:Object.assign({},R.stats),moves:Object.assign({},R.moves),caps:{stats:Object.assign({},R.caps.stats),moves:Object.assign({},R.caps.moves)}})}finally{CF.createRooster=ersatz}};var ersatz=CF.createRooster;
  var c=CH.make(own,'beast',(saat+i*7919)>>>0||1,[lv],{previous:L[i-1]})[0];c.id='hk'+(i+1);c.skulls=sk;c.enemy=kopie(c.enemy);L.push(c)})}
 finally{CF.createRooster=alt;Math.random=zufall;S.rng=rng}return L};
A.dorf=function(own,c){return own.length===1&&c.enemy.length===1&&c.enemy[0].kind==='rooster'};
// Prämie und Buchung aus einem Ergebnis (Dorfplatz oder Kampfkern/Kampffenster)
A.abrechnen=function(c,eigen,erg){var sieg=erg.sieger===0?1:0,preis=Math.max(0,Math.round(G.Challenges.payout(c,{winner:erg.sieger,units:erg.einheiten.map(function(u){return{key:u.key,team:u.team,loss:u.verlust||0}})})||0));
 return{sieg:sieg,preis:preis,haehne:eigen.map(function(h){var u=erg.einheiten.filter(function(x){return x.team===0&&String(x.key)===String(h.id)})[0];return{id:h.id,name:u.g.name,hahn:G.AT3HAHN.schlank(u.g,G.CF),kills:u.kills|0,tot:!!u.tot,u:u,vor:h.R}})}};

// ---------- Kampffenster ----------
var CSS='@font-face{font-family:"AT3 Text";src:url(fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'.hk{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;--nacht:#0e0c0b;--gut:#3b5517;position:fixed;inset:0;z-index:9700;background:var(--nacht);overflow-y:auto;padding:calc(8px + env(safe-area-inset-top)) 8px 0;font:18px/1.2 "AT3 Text",ui-monospace,monospace;color:var(--tinte);-webkit-font-smoothing:none;text-shadow:none;letter-spacing:0}'+
'.hk *{box-sizing:border-box}.hk-b{width:100%;max-width:640px;margin:0 auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:12px 12px 0;min-height:calc(100vh - 8px);display:flex;flex-direction:column}.hk p{margin:0}.hk .hk-e{color:var(--tinte2)}.hk h2{margin:0 0 2px;font:normal 30px/1.05 "AT3 Text",ui-monospace,monospace;color:var(--blut);text-transform:none}'+
'.hk-l{display:grid;gap:6px;margin:8px 0;flex:1;align-content:start}.hk button{font:20px/1.1 "AT3 Text",ui-monospace,monospace;min-height:48px;padding:8px 12px;border:0;border-radius:0;background:var(--papier2);color:var(--tinte);cursor:pointer;text-transform:none;letter-spacing:0;box-shadow:inset -3px -3px 0 var(--tinte2),inset 3px 3px 0 var(--knopf-an),0 2px 0 var(--nacht)}.hk button.haupt{background:var(--knopf)}.hk button:disabled{color:var(--tinte2);cursor:default;box-shadow:inset 0 0 0 3px var(--tinte2)}'+
'.hk button.hk-z{display:flex;gap:10px;align-items:center;text-align:left;font-size:18px;padding:6px 10px;width:100%}.hk button.hk-z.an{background:var(--knopf-an);box-shadow:inset 0 0 0 4px var(--blut)}.hk-z canvas,.hk-r canvas{flex:none;background:var(--tinte2);border:2px solid var(--rand);image-rendering:pixelated;width:72px;height:60px}.hk-z>span{flex:1;min-width:0}.hk-n{display:block;font-size:22px;color:var(--blut);overflow-wrap:anywhere}.hk-k{display:block;color:var(--tinte2)}.hk-sk{color:var(--blut);letter-spacing:.08em}'+
'.hk button.hk-o{flex-direction:column;align-items:stretch;gap:4px}.hk-o .hk-g{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.hk-o .hk-t{display:flex;justify-content:space-between;gap:8px}.hk-f{border:3px solid var(--rand);background:var(--papier2);padding:6px 8px}.hk-r{display:flex;gap:10px;border:3px solid var(--rand);background:var(--papier2);padding:8px}.hk-r>div{flex:1;min-width:0}.hk-gold{font-size:24px}'+
'.hk-a{position:sticky;bottom:0;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin:8px -9px 0;padding:8px 9px calc(12px + env(safe-area-inset-bottom));background:var(--papier);border-top:3px solid var(--papier2)}.hk-a button{flex:1 1 auto}';
var TX=null,W=null;
function T(k,w){var s=TX.t[k];if(s==null)return k;for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function skulls(n){return'<span class="hk-sk" aria-label="'+n+' of 5 skulls">'+'☠'.repeat(n)+'</span>'}
// Bildchen nacheinander, höchstens eines je Bild der Anzeige
var MAL=[],maelt=false;
function male(cv,u){MAL.push([cv,u]);if(!maelt){maelt=true;requestAnimationFrame(naechstes)}}
function naechstes(){var x=MAL.shift();if(!x){maelt=false;return}requestAnimationFrame(naechstes);if(!x[0].isConnected)return;var g=x[0].getContext('2d'),w=x[0].width,h=x[0].height,u=x[1],ART=G.ArenaArt;g.imageSmoothingEnabled=false;
 try{if(u.kind==='rooster')ART.rooster(g,u.R,{t:.3,mood:'idle',w:w,h:h,size:h*.8,x:w/2,y:h*.96,face:u.face||1});else if(u.kind==='human'){var p=ART.portrait(u.g),k=Math.min(w/p.width,h/p.height);g.drawImage(p,(w-p.width*k)/2,h-p.height*k,p.width*k,p.height*k)}else if(u.kind==='dog')G.DOG.portrait(g,u.D,{t:.3,x:w/2,y:h*.92,w:w*.9});else ART.lion(g,u.L,{t:.3,mood:'idle',x:w*.52,y:h*.94,scale:Math.min(w/150,h/95)})}catch(e){if(G.console)console.warn('HU8 Bild',e)}}
function seite(html){if(W.v)W.v.remove();MAL=[];var v=W.v=D.createElement('div');v.className='hk';v.innerHTML='<div class="hk-b">'+html+'</div>';D.body.appendChild(v);return v}
function wer(R){return esc(G.AT3HAHNDORF.rasse(R))}
function zustand(R){return T('zustand',{g:Math.round(G.CF.health(R)),b:Math.round(R.blood),e:Math.round(R.fatigue)})}
function kasten(u){var n={rooster:0,human:0,dog:0,lion:0};u.forEach(function(x){n[x.kind]++});return Object.keys(n).filter(function(k){return n[k]}).map(function(k){return n[k]+' '+T(k+(n[k]===1?'1':'n'))}).join(' · ')}

A.start=function(a,K){
 W={a:a,K:K,v:null,wahl:{},c:null,L:null};var st=D.createElement('style');st.textContent=CSS+G.AT3HAHNDORF.CSS;D.head.appendChild(st);
 return Promise.all([fetch('sprache/hahnkampf-en.json?v='+K.v).then(function(r){return r.json()}),G.AT3HAHNAN.sprache(),G.AT3HAHNAN.bereit(G,[])]).then(function(x){TX=x[0];
  W.H=a.haehne.map(function(h){var R=G.AT3HAHN.voll(G.CF,h.hahn);return{id:String(h.id),R:R,fit:G.CF.fitForFight(R),kw:G.AT3HAHNAN.kw(R)}}).sort(function(p,q){return(q.fit-p.fit)||q.kw-p.kw});
  (a.wahl||[]).forEach(function(id){var h=W.H.filter(function(h){return h.id===String(id)&&h.fit})[0];if(h&&Object.keys(W.wahl).length<A.MAX)W.wahl[h.id]=1});
  return G.AT3HAHNAN.bereit(G,W.H.map(function(h){return h.R}))}).then(function(){var b=D.getElementById('kfBoot');if(b)b.remove();auswahl()})};
function eigene(){return W.H.filter(function(h){return W.wahl[h.id]})}
function auswahl(){var v=seite('<p class="hk-e">'+T('tag',{n:W.a.tag})+'</p><h2>'+T('titel')+'</h2><p>'+T(W.H.some(function(h){return h.fit})?'wer':'keiner')+'</p><div class="hk-l">'+W.H.map(function(h){var R=h.R;
   return'<button type="button" class="hk-z" data-id="'+esc(h.id)+'"'+(h.fit?'':' disabled')+'><canvas width="96" height="80"></canvas><span><span class="hk-n">'+esc(R.name)+'</span>'+wer(R)+' '+skulls(R.skulls||1)+'<span class="hk-k">'+T('kw',{n:h.kw})+' · '+T('bilanz',{k:R.fights|0,s:R.wins|0,t:R.kills|0})+'</span><span class="hk-k">'+(h.fit?zustand(R):T('unfit'))+'</span></span></button>'}).join('')+'</div>'+
  '<div class="hk-a"><button type="button" data-a="zu">'+T('zu')+'</button><button type="button" class="haupt" data-a="los"></button></div>');
 function neu(){var n=eigene().length,b=v.querySelector('[data-a=los]');b.disabled=!n;b.textContent=n?T(n===1?'los1':'losn',{n:n}):T('los0');v.querySelectorAll('[data-id]').forEach(function(e){var an=!!W.wahl[e.dataset.id];e.classList.toggle('an',an);e.setAttribute('aria-pressed',an)})}
 v.querySelectorAll('[data-id]').forEach(function(e,i){male(e.querySelector('canvas'),{kind:'rooster',R:W.H[i].R});e.onclick=function(){var id=e.dataset.id;if(W.wahl[id])delete W.wahl[id];else if(eigene().length<A.MAX)W.wahl[id]=1;neu()}});
 v.querySelector('[data-a=zu]').onclick=function(){W.K.melde({art:'abbruch',text:'closed'})};v.querySelector('[data-a=los]').onclick=function(){this.disabled=true;this.textContent=T('sucht');setTimeout(angebote,40)};neu()}
function angebote(){var E=eigene();W.L=A.angebote(E,W.a.tag);W.c=null;var R=[],da={},nr=A.saat(E,W.a.tag);
 W.L.forEach(function(c){if(da[c.name]&&c.tpl==='haehne'){var N=TX.namen;for(var k=0;k<N.length&&da[c.name];k++)c.name=N[(nr+k)%N.length]}da[c.name]=1});
 W.L.forEach(function(c){c.enemy.forEach(function(u){if(u.kind==='rooster')R.push(u.R)})});
 return G.AT3HAHNAN.bereit(G,R).then(function(){var ow=E.map(A.einheit),v=seite('<p class="hk-e">'+esc(E.map(function(h){return h.R.name}).join(', '))+' · '+T('kw',{n:G.Challenges.teamKW(ow)})+'</p><h2>'+T('gegner')+'</h2><div class="hk-l">'+W.L.map(function(c,i){
   var namen=c.enemy.slice(0,3).map(function(u){return u.kind==='rooster'?esc(u.R.name)+' ('+wer(u.R)+')':esc(u.kind==='human'?u.g.name:(u.D||u.L).name)});if(c.enemy.length>3)namen.push(T('mehr',{n:c.enemy.length-3}));
   return'<button type="button" class="hk-z hk-o" data-o="'+i+'"><span class="hk-t"><span class="hk-n">'+esc(c.name)+'</span>'+skulls(c.skulls)+'</span><span class="hk-g">'+c.enemy.slice(0,3).map(function(){return'<canvas width="96" height="80"></canvas>'}).join('')+'<span>'+kasten(c.enemy)+'<span class="hk-k">'+T('kw',{n:c.enemyKW})+'</span></span></span><span class="hk-k">'+namen.join(', ')+'</span><span class="hk-t"><span>'+T('chance',{n:Math.max(1,Math.min(99,Math.round(c.p*100)))})+'</span><span>'+T('praemie',{n:c.gold.win})+'</span></span><span class="hk-k">'+T(A.dorf(ow,c)?'ortDorf':'ortArena')+'</span></button>'}).join('')+'</div>'+
  '<div class="hk-a"><button type="button" data-a="zurueck">'+T('zurueck')+'</button><button type="button" data-a="nur" disabled>'+T('nur')+'</button><button type="button" class="haupt" data-a="sehen" disabled>'+T('sehen')+'</button></div>');
  v.querySelectorAll('[data-o]').forEach(function(e){var c=W.L[+e.dataset.o];e.querySelectorAll('canvas').forEach(function(cv,j){male(cv,Object.assign({face:-1},c.enemy[j]))});e.onclick=function(){W.c=c;v.querySelectorAll('[data-o]').forEach(function(x){x.classList.toggle('an',x===e);x.setAttribute('aria-pressed',x===e)});v.querySelectorAll('[data-a]').forEach(function(b){b.disabled=false})}});
  v.querySelector('[data-a=zurueck]').onclick=auswahl;v.querySelector('[data-a=nur]').onclick=function(){kampf(false)};v.querySelector('[data-a=sehen]').onclick=function(){kampf(true)}})}
function kampf(sehen){var c=W.c,E=eigene(),own=E.map(A.einheit),seed;if(!c||W.laeuft)return;seed=A.kampfsaat(E,W.a.tag,c);W.laeuft=true;W.v.querySelectorAll('button').forEach(function(b){b.disabled=true});
 if(A.dorf(own,c)){var o={seed:seed,id:'at3:'+W.a.id,tag:W.a.tag,titel:c.name,tx:T,keys:[own[0].key,c.enemy[0].key]},erg=G.AT3HAHNDORF.rechne(G.CF,own[0].R,c.enemy[0].R,o);
  if(!sehen){nach(erg);return}W.v.remove();G.AT3HAHNDORF.zeigen(own[0].R,c.enemy[0].R,o).then(function(r){if(r.fertig)nach(erg);else{W.laeuft=false;angebote()}});return}
 var spec=kopie({title:c.name,blue:own,red:c.enemy}),auf={id:W.a.id,seed:seed,titel:c.name,spec:spec,tag:W.a.tag,hahn:1};
 if(sehen){W.v.remove();W.K.starte(auf);return}
 W.v.querySelector('[data-a=nur]').textContent=T('rechnet');W.K.rechne(auf).then(nach,function(e){W.laeuft=false;if(G.console)console.warn('HU8',e);angebote()})}
// Nach dem Kampf: Prämie, Zustand, Gelerntes; „Back“ meldet genau einmal
function nach(erg){var e=A.abrechnen(W.c,eigene(),erg),en=G.AT3HAHNAN.en;W.e=e;
 var v=seite('<p class="hk-e">'+esc(W.c.name)+' '+skulls(W.c.skulls)+'</p><h2>'+T(e.sieg?'sieg':'niederlage')+'</h2><p class="hk-gold">'+T(e.preis?e.sieg?'gewinn':'antritt':'nichts',{n:e.preis})+'</p>'+(erg.grund?'<p>'+T('grund-'+erg.grund,{r:erg.runden})+'</p>':'')+'<div class="hk-l">'+e.haehne.map(function(h){var u=h.u,R=u.g,L=[],w=0;
   ['stats','moves'].forEach(function(g){for(var k in R[g]){var d=R[g][k]-h.vor[g][k];if(d>=.05)L.push([d,TX.werte[k]+' +'+d.toFixed(1)])}});L.sort(function(x,y){return y[0]-x[0]});var W1=[];for(var p in R.body)if(R.body[p].grade>=2&&R.body[p].grade>h.vor.body[p].grade)W1.push(en(G.CF.partName(p))+': '+(R.body[p].injury?en(R.body[p].injury):T('grad'+R.body[p].grade)));
   return'<div class="hk-r"><canvas width="96" height="80"></canvas><div><span class="hk-n">'+esc(R.name)+'</span>'+T(h.tot?'tot':u.unten?'unten':u.geflohen?'geflohen':'steht')+(h.tot?'<span class="hk-k">'+esc(en(R.cause))+'</span>':'<span class="hk-k">'+zustand(R)+'</span>'+(W1.length?'<span class="hk-k">'+esc(W1.join(', '))+'</span>':'')+'<span class="hk-k">'+(L.length?T('gelernt',{l:L.slice(0,4).map(function(x){return x[1]}).join(', ')}):T('ungelernt'))+'</span>')+(h.kills?'<span class="hk-k">'+T('getoetet',{n:h.kills})+'</span>':'')+'</div></div>'}).join('')+'</div>'+
  '<div class="hk-a"><button type="button" class="haupt" data-a="welt">'+T('welt')+'</button></div>');
 v.querySelectorAll('.hk-r canvas').forEach(function(cv,i){male(cv,{kind:'rooster',R:e.haehne[i].u.g})});var weg=false;
 v.querySelector('[data-a=welt]').onclick=function(){if(weg)return;weg=true;W.K.melde({art:'ergebnis',ergebnis:{auftrag:W.a.id,sieger:erg.sieger,zeit:erg.zeit,hahn:{sieg:e.sieg,preis:e.preis,haehne:e.haehne.map(function(h){return{id:h.id,name:h.name,hahn:h.hahn,kills:h.kills,tot:h.tot}})}}})}}
A.nach=nach;A.T=T;A.w=function(){return W};
G.AT3HAHNARENA=A;if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
