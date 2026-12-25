// WAS DIE DATEI TUT: Corvos Wette in drei Runden (AT3 Schritt BO16, BOSSE_FAHRPLAN.md; window.AT3WETTISCH): der Tisch mit Hahn, Hund und Mann, der Einsatz, die drei Runden und die letzte Rettung für die Hand.
// Geladen von bossquest/ablauf.js, sobald ein Boss eine Kampfform art 'wette' hat. Regeln stehen im Weltkern (bossquest/haken.js), die Runden rechnet bosstier.js (BO4b), hier ist nur Seite und Auftrag.
// Texte: gang.wette in sprache/bossquest/haken-en.json. Die Kampfform bringt dazu mit: tiere:{tag, hunde, haehne} (eigene, geht = kann antreten), gold (statt der Hand), einsatz 'hand'|'gold', duell (Corvo im Duell um die Hand), duellBasis.
//  zeige(d, T)  T = Bausteine aus ablauf.js. Tisch (Tiere wechseln) → Mann wählen (seine Hand liegt auf dem Tisch) → bqKampf → bis zu drei Runden → verloren: letzte Rettung → bqErgebnis mit wahl {mann, was:'duell'|'gold'|'hand'}.
//  Letzte Rettung nur, wenn wirklich eine Hand droht (nicht mit Richter, nicht bei Geschützten, nicht ohne zwei gesunde Männer daneben): ein anderer kämpft sofort um die Hand (kein Gold) · auslösen (Gold, auch auf Pump) ·
//   die Hand hergeben (zweimal gefragt). Ein verlorenes Duell führt zur selben Frage zurück, ohne das Duell. Aus dieser Frage gibt es kein Zurück ins Buch, sonst könnte man die Runden noch einmal würfeln.
//  auftrag({K, mann, hahn, hund, welt, titel, platz, uhr}) → Promise<Wette für AT3BOSSTIER> · duell({K, mann, …}) → Promise<Auftrag> · befehl(w, erg, {q, k}, [Duell-Auftrag, Ergebnis]) → Daten für bqErgebnis
// Der Mann kämpft in der Kampfgrube mit Rängen (turnierbaum.js auftrag, arena-Klasse Pit), beim zweiten Anlauf auf der Ersatzkarte. In der Wette stirbt niemand: Tiere nach bosstier.js, die Männer tragen g.lebt3 nur im Kampf.
// Kosten: geschlossen nichts; offen nichts je Bild, Tiere und Gesicht als Standbilder. Nichts im Spielstand. Notausschalter ?bo16=0, ?bo=0 (Corvo kommt gar nicht).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,P={},ARENA={arena:1,pit:1,amphitheater:1};
function hash(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function TB(){return root.AT3BOSSTURNIER||(NODE?require('./turnierbaum.js'):null)}
// ══ Rechnung (auch in Node) ══
function mannAuftrag(o,sie,k,seed){var K=o.K;return TB().auftrag({K:{k:k,seed:seed,ort:K.ort,sie:[sie],zustand:K.zustand||{},schutz:[o.mann.pid],schonen:[],art:'duell',wir:{min:1,max:1}},kader:[o.mann],welt:o.welt,titel:o.titel||'',platz:ARENA[K.ort.id]?null:o.platz,per:function(){return null}}).then(function(a){if(!a.boss)a.lohn={gold:0,ruhm:0,kasse:o.kasse|0};return a})}
P.auftrag=function(o){var K=o.K,B=root.AT3BOSSTIER,boss=K.sie.filter(function(s){return s.boss})[0];
 return B.vonQuest(Object.assign({},K,{schutz:[],schonen:[o.mann.pid]}),{kader:[o.mann],tiere:{tag:K.tiere.tag,hunde:o.hund?[o.hund]:[],hahn:o.hahn||null},per:function(){return null},platz:o.platz,welt:o.welt})
 .then(function(w){return mannAuftrag(o,boss,K.k,hash(K.seed+':mann')||1).then(function(a){w.runden[2].auftrag=a;return w})})};
P.duell=function(o){return mannAuftrag(o,o.K.duell,o.K.k+':duell',hash(o.K.seed+':duell')||1)};
P.befehl=function(w,e,o,X){var r=e.runden.filter(function(r){return r.art==='mann'&&r.erg})[0],leer={q:o.q,k:o.k,wk:{kills:[]},einheiten:[]},b=r?TB().befehl(w.runden[2].auftrag,r.erg,o):leer;
 b.sieger=e.sieger;if(e.sieger!==0)delete b.boss;if(e.tiere&&e.tiere.length)b.tiere=e.tiere;if(X){var d=TB().befehl(X[0],X[1],o);b.einheiten=b.einheiten.concat(d.einheiten);b.wk={kills:b.wk.kills.concat(d.wk.kills)}}return b};
root.AT3WETTISCH=P;if(NODE){module.exports=P;return}

// ══ Seite ══
var CSS="#bgF .wt{flex:none;display:flex;flex-direction:column;gap:6px}#bgF .wr{display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:1px 10px;align-items:center;width:100%;min-height:78px;text-align:left;background:#e8d9b0;border:3px solid var(--p2);padding:4px 8px 4px 4px;line-height:1;font-size:19px;color:var(--i)}#bgF .wr canvas{width:92px;height:68px;grid-row:1/4;background:#b98a4e;object-fit:cover}#bgF .wr .dunkel{background:#1c1712}#bgF .wr small,#bgF .wr b{grid-column:2}#bgF .wr small{font-size:18px;color:var(--i2)}#bgF .wr b{font-weight:normal;font-size:25px;color:var(--b);overflow-wrap:anywhere}#bgF .wr em{grid-column:3;grid-row:1/4;font-style:normal;font-size:19px;color:var(--i2);border-bottom:2px solid var(--p2)}#bgF .wr.gut{border-color:#5f8a2c}#bgF .wr.gut b{color:#2f4a10}#bgF .wr.leer{border-style:dashed;background:#c4ae7e}#bgF div.wr em{border:0}#bgF .wr.leer b{font-size:20px}"+
 "#bgF .wtsatz{flex:none;font-size:20px;line-height:1.05;text-align:center;padding:0 4px}#bgF .leute .zwerg{background:#b98a4e}#bgF .frage .aus.rot{background:#5d0b07;border-color:#d9604a;color:#ffe6cf}#bgF .frage .aus.rot b{color:#ffd06a}#bgF .wl{flex:none;font-size:18px;text-align:center;color:var(--i2)}";
function stil(){if(D.getElementById('wtCss'))return;var s=D.createElement('style');s.id='wtCss';s.textContent=CSS;D.head.appendChild(s)}
P.zeige=function(d,T){var O=T.O,_=T._,el=_.el,dazu=_.dazu,W=T.G(d).wette,f1=T.f1,H=null,sel={},HAHN={},X=T.offen(),gelt=d.kampf.einsatz==='gold';
 function lib(f,g){return O.skript(f,g)}
 function frei(L){return L.filter(function(x){return x.geht})}
 stil();T.warten(T.TX.laedt);sel.hahn=frei(d.kampf.tiere.haehne)[0]||null;sel.hund=frei(d.kampf.tiere.hunde)[0]||null;
 return T.lib(d.kampf).then(function(){return Promise.all([lib('bossquest/turnierbaum.js','AT3BOSSTURNIER'),lib('beute.js','AT3BEUTE')])}).then(function(){var L=d.kampf.tiere.haehne;if(!L.length)return;      // Hähne zeichnen: hahn/handel.js, fehlt es, bleibt das Feld leer
   return lib('hahn/handel.js','AT3HAHNHANDEL').then(function(){H=root.AT3HAHNHANDEL;return H.bereit([])}).then(function(){L.forEach(function(h){HAHN[h.id]=root.AT3HAHN.voll(root.CF,h.hahn)});return H.bereit(L.map(function(h){return HAHN[h.id]}))}).catch(function(e){console.warn('BO16 rooster:',e);H=null})})
  .then(function(){return tisch(d)});

 function hahnBild(h){var c=_.leinwand(168,124),R=HAHN[h.id],g=c.getContext('2d');if(H&&R){g.imageSmoothingEnabled=false;g.drawImage(H.bild(R,{w:84,h:62,pose:H.pose(R,0)}),0,0,168,124)}return c}
 function hundBild(h){var c=_.leinwand(168,124);T.hundBild(c,h);return c}
 function klasse(art,h){var R=HAHN[h.id],n=art==='hahn'&&R&&R.skulls|0;return art==='hund'?T.f1(T.TX.hp,{n:Math.round(h.hp)}):n?f1(W.stufe,{n:n}):''}
 // Eine Zeile des Tischs
 function zeile(K,art){var h=sel[art],gegner=art==='mann'?null:K.sie.filter(function(s){return art==='hahn'?s.hahn:s.tier})[0],name=gegner&&(art==='hahn'?gegner.hahn.name:gegner.name),da=(K.geschenkt||[]).indexOf(art)>=0,viele=art!=='mann'&&!da&&frei(K.tiere[art==='hahn'?'haehne':'hunde']).length>1,e=el(viele?'button':'div','wr'),c;e.dataset.runde=art;
  if(art==='mann'){c=_.leinwand(124,92);c.className='dunkel';_.bossStand(c,d.id,_.ku(d));return dazu(e,c,el('small','',W.runde.mann),el('b','',W.kommt),el('small','',W.corvo))}
  if(da){e.classList.add('gut');c=_.leinwand(168,124);c.className='dunkel';var q=_.zeichen('affe'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(q,36,14,96,96);return dazu(e,c,el('small','',W.runde[art]),el('b','',W.dein),el('small','',f1(W.gegen,{name:name})))}
  if(!h){e.classList.add('leer');c=_.leinwand(168,124);return dazu(e,c,el('small','',W.runde[art]),el('b','',W.ohne[art]))}
  dazu(e,art==='hahn'?hahnBild(h):hundBild(h),el('small','',W.runde[art]),el('b','',h.name),el('small','',f1(W.gegen,{name:name})));if(viele){dazu(e,el('em','',W.wechseln));T.klick(e,function(){waehle(K,art)});e.setAttribute('aria-label',W.runde[art]+' '+h.name+'. '+W.wechseln)}return e}
 function tisch(){var K=d.kampf,B=T.seite(),r=el('div','rolle'),t=el('div','wt'),f=el('div','fuss'),h;dazu(B,T.kopf(W.titel,T.zumBuch),T.buehne(d,_.ortName(K.ort)),r);r.appendChild(el('p','wtsatz',W[K.text]));
  ['hahn','hund','mann'].forEach(function(a){t.appendChild(zeile(K,a))});r.appendChild(t);
  r.appendChild(el('p',gelt?'wtsatz':'warnz',W.einsatz+': '+f1(gelt?W.einsatzGold:W.einsatzHand,{gold:K.gold})));if(K.zustand&&K.zustand.rasend)r.appendChild(el('p','warnz',W.rasend));r.appendChild(el('p','wl',W.tiere));
  h=T.haupt(W.weiter,f1(gelt?W.weiterGold:W.weiterHand,{gold:K.gold}),function(){mann()});h.classList.add('ganz');h.dataset.los='mann';dazu(B,dazu(f,h));return new Promise(function(ja,nein){X.wtJa=ja;X.wtNein=nein})}
 function neu(){var ja=X.wtJa,nein=X.wtNein;tisch();X.wtJa=ja;X.wtNein=nein}      // dieselbe Seite noch einmal, das Versprechen bleibt
 function waehle(K,art){var B=T.seite(),r=el('div','rolle'),g=el('div','leute hunde');dazu(B,T.kopf(W.waehle[art],neu),T.buehne(d,''),r);K.tiere[art==='hahn'?'haehne':'hunde'].forEach(function(h){var e=el('button'),c=art==='hahn'?hahnBild(h):hundBild(h);if(art==='hahn')c.className='zwerg';e.dataset.tier=h.id;dazu(e,c,el('span','',h.name),el('small','',h.geht?klasse(art,h)||T.f1(T.TX.hp,{n:100}):T.TX['grund.'+h.grund]||W.ruht));e.setAttribute('aria-pressed',String(h===sel[art]));if(!h.geht)e.setAttribute('aria-disabled','true');T.klick(e,function(){sel[art]=h;neu()});g.appendChild(e)});r.appendChild(g)}
 function mann(){var K=d.kampf;T.aufstellung(d,{titel:gelt?W.mannGold:W.mann,satz:f1(gelt?W.mannSatzGold:W.mannSatz,{gold:K.gold}),warnung:gelt?'':f1(W.mannWarnung,{gold:K.gold}),gegner:W.mannGegner,los:W.los,max:1,basis:K.basis,wo:_.ortName(K.ort),halt:1}).then(function(r){if(!r)return neu();return spiele(r).then(X.wtJa)}).catch(function(e){X.wtNein(e)})}
 function bau(K,m,titel){return{K:K,mann:m,hahn:sel.hahn,hund:sel.hund,welt:T.welt(),kasse:O.gold(),titel:titel,platz:root.AT3BOSSKAMPF.platz(K.ort,{uhr:T.tick()})}}
 // Die Runden, dann die Folge
 function spiele(r){var m=r.kader[0],name=T.rufname(m.g.name),K,w,A=root.AT3BOSSTIER;T.warten(T.TX.laedt);
  return T.schicke('bqKampf',{k:d.kampf.k}).then(function(n){d=n;K=n.kampf;return P.auftrag(bau(K,m,f1(W.kampf,{name:name})))}).then(function(x){w=x;return T.fechte(A,w,r.sehen)}).then(function(e){
   return(e.sieger!==0&&droht(K,m)?rette(K,m,name,r.sehen):Promise.resolve({})).then(function(z){var b=P.befehl(w,e,{q:d.q,k:K.k},z.duell);b.wahl={mann:m.pid,was:z.was||''};return T.schicke('bqErgebnis',b)})}).then(T.ende)}
 // Droht wirklich eine Hand? Dieselbe Regel wie haken.js danach
 function droht(K,m){var b=m.g.body||{},G=O.glad().per,n=0,k;for(k in G)if(+k!==m.pid&&!G[k].ruht&&!G[k].fort)n++;return K.einsatz==='hand'&&(K.schutz||[]).indexOf(m.pid)<0&&n>=2&&!!(b.rh&&!b.rh.missing||b.lh&&!b.lh.missing)}
 // Seite ohne Zurück: [Kennung, [Name, Zeile], Gold, rot] → Kennung
 function frage(titel,satz,A,w,pid){return new Promise(function(ja){var B=T.seite(),b=el('div','buehne eng'),c=_.leinwand(320,208,'gesicht'),f=el('div','frage'),g=O.gold();_.mannStand(c,pid,1);dazu(B,T.kopf(_.name(d.id)),dazu(b,c),f);dazu(f,el('h2','',f1(titel,w)),el('p','',f1(satz,w)));
  A.forEach(function(a){var k=dazu(el('button','aus'+(a[3]?' rot':'')),el('b','',a[1][0]),el('span','',f1(a[1][1],w)));k.dataset.wahl=a[0];if(a[2]){var p=dazu(el('div','preis'),dazu(el('div'),_.bildchen('muenze')),el('div','',String(a[2])));if(g!=null&&g<a[2])p.appendChild(el('small','',f1(T.TX.borg,{n:a[2]-g})));k.appendChild(p)}f.appendChild(T.klick(k,function(){ja(a[0])}))})})}
 function rette(K,m,name,sehen){var X2=null,w={name:name},L=W.letzte;
  function letzte(){var A=[['pay',L.pay,K.gold],['hand',L.hand,0,1]];if(!X2)A.unshift(['duell',L.duell]);return frage(X2?L.titel2:L.titel,X2?L.satz2:L.satz,A,w,m.pid).then(function(a){return a==='pay'?{was:'gold',duell:X2}:a==='hand'?sicher():kampf()})}
  function sicher(){return frage(W.sicher.titel,W.sicher.satz,[['nein',W.sicher.nein],['ja',W.sicher.ja,0,1]],w,m.pid).then(function(a){return a==='ja'?{was:'hand',duell:X2}:letzte()})}
  function kampf(){return T.aufstellung(d,{titel:W.duellWahl,satz:W.duellSatz,gegner:_.name(d.id),los:W.duellLos,max:1,basis:K.duellBasis,wo:_.ortName(K.ort),halt:1,ohne:[m.pid],ohneText:W.amTisch}).then(function(r){if(!r)return letzte();T.warten(T.TX.laedt);
   return P.duell(bau(K,r.kader[0],f1(W.kampf,w))).then(function(a){return T.fechte(root.AT3BOSSKAMPF,a,r.sehen).then(function(e){X2=[a,e];return e.sieger===0?T.meldung([W.duellSieg[0],f1(W.duellSieg[1],w)],{knopf:T.TX.weiter}).then(function(){return{was:'duell',duell:X2}}):letzte()})})})}
  return letzte()}
};
})(typeof self!=='undefined'?self:globalThis);
