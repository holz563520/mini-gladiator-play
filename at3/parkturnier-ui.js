// WAS DIE DATEI TUT: N18c4 Teil B, Turniere und Gastspiele zwischen den eigenen Parks, Hauptkern (Oberfläche und Kampf). Der Weltkern (parkturnier.js, Teil A) lässt die
// Champions echt anreisen, bucht Torgeld, Siegprämie, Gage, Tote und Ehrentafel. Hier nur:
// - ab zwei Parks in „My Places“ die Knöpfe „Hold a tournament“ und „Send on tour“ (parks-ui.js knopfNeu ruft knoepfe(box, L, P); Dialog #prkDlg von parks-ui mitbenutzt).
// - Fenster „The Family Feud“: Austragungspark, je Park ein Champion (vorausgewählt der Stärkste: Summe der Werte, sonst der erste) oder auslassen, Torgeld und Siegprämie,
//   „Let them bleed“ → Befehl parkTurnier {gast, L:[[park,id]…], seed}. Laufendes Turnier (Stand, raus, tot, Ankunft) und Ehrentafel.
// - Fenster „Roadshow“: aus welchem Park, bis zu maxg (die Besten vorausgewählt), wohin, Gage → Befehl parkGast {von, nach, ids}. Laufende Gastspiele mit Stand.
// - Frage bei fälligem Turnierkampf (Element 'turnierFrage', nie neben einer anderen Frage): ansehen (KA.fenster) oder nur Ergebnis (KA.rechne); die Wahl gilt für alle
//   Kämpfe dieses Turniers, Folgekämpfe ohne neue Frage. Ergebnis → Befehl parkTurnierKampf {q, n, sieger, einheiten (beide Seiten)}, Satz in die Infoleiste.
// Kosten: nichts je Bild; Fenster nur beim Öffnen und Antippen, Kampf höchstens 1 gegen 1. Notausschalter ?n18c4=0 (keine Knöpfe, keine Frage).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n18c4=0/.test(root.location.search||''));
var TAG=12000;
var UI={T:null,L:null,P:null,F:null,laeuft:false,modus:{},fertig:{},letzt:null,kn:null,tk:''};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/parkturnier-en.json').then(function(d){UI.T=d.texte;return true},function(x){UI.L=null;throw x})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function zahl(n){return String(Math.max(0,Math.round(n||0))).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function an(tu){return !AUS&&!!tu&&!tu.aus}
function wuerfel(){return(Math.random()*4294967296)>>>0}
function AZ(){return root.AT3ANGRIFFZUG||null}
function liste(){return UI.P&&UI.P.liste?UI.P.liste():root.AT3PARKSUI&&root.AT3PARKSUI.liste?root.AT3PARKSUI.liste():null}
function pname(i){var L=liste(),p=L&&L.n&&L.n[i];if(p&&UI.P&&UI.P.parkName)return UI.P.parkName(p);if(p&&p.name)return p.name;return tx(i===0?'park.erster':'park.n',{n:i})}
function tage(an,L){return L&&L.tick!=null?Math.max(0,Math.ceil((an-L.tick)/TAG)):null}

// ── Wer verfügbar ist: Park 0 aus GLAD.per (L.gr.frei), Park i aus L.gr.bei[i] ohne Verletzte; nicht wer schon im Turnier oder auf Tour ist ──
function staerke(e){var s=0,w=e.w||{};for(var k in w)s+=+w[k]||0;return s}
function besetzt(tu){var B={};if(!tu)return B;if(tu.t&&tu.t.zu!==2)(tu.t.L||[]).forEach(function(e){B[e.p+':'+e.id]=1});
 (tu.gs||[]).forEach(function(g){(g.ids||[]).forEach(function(id){B[g.von+':'+id]=1})});return B}
function leute(L,G,pid){var R=L&&L.gr||{},B=besetzt(L&&L.tu),P=G&&G.per||{},A;
 if(pid===0)A=(R.frei||[]).map(function(id){var p=P[id];return p&&!p.ruht?{id:id,name:p.name,hp:p.hp==null?100:p.hp,w:p.werte}:null}).filter(Boolean);
 else A=(R.bei&&R.bei[pid]||[]).filter(function(e){return !e.ruht}).map(function(e){return{id:e.id,name:e.name,hp:e.hp==null?100:e.hp,w:e.werte}});
 return A.filter(function(e){return !B[pid+':'+e.id]}).map(function(e){e.s=staerke(e);return e})}
function bester(A){var b=null;A.forEach(function(e){if(!b||e.s>b.s)b=e});return b}
function beste(A,n){return A.map(function(e,i){return[e,i]}).sort(function(x,y){return y[0].s-x[0].s||x[1]-y[1]}).slice(0,n).map(function(x){return x[0].id})}

// ── Knöpfe in „My Places“ (von parks-ui.js knopfNeu bei jeder neuen Liste gerufen) ──
function knoepfe(box,L,P){if(P)UI.P=P;if(!box||!root.document)return;var zeig=an(L&&L.tu)&&!!L.n&&L.n.length>1;
 if(!UI.kn){if(!zeig||!P)return;var d=root.document,a=d.createElement('button'),b=d.createElement('button');a.id='ptTurnier';b.id='ptGast';a.className=b.className='knopf';
  a.onclick=function(){turnierAuf()};b.onclick=function(){gastAuf()};a.hidden=b.hidden=true;var vor=box.querySelector&&box.querySelector('#mpZu');box.insertBefore(a,vor||null);box.insertBefore(b,vor||null);UI.kn=[a,b];
  laden(P.json).then(function(){a.textContent=tx('knopf.turnier');b.textContent=tx('knopf.gast');a.hidden=b.hidden=!UI.zeig},function(e){if(root.console)console.warn('Park tournament:',e)})}
 UI.zeig=zeig;if(UI.T)UI.kn[0].hidden=UI.kn[1].hidden=!zeig}

// ── Fenster (im Dialog #prkDlg von parks-ui) ──
function fenster(art){var P=UI.P;if(!P)return;var box=P.box();UI.F={art:art,box:box,meld:'',gast:-1,wahl:null,seed:wuerfel(),von:-1,nach:-1,ids:null};
 box.onclick=function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('[data-pt]');if(b)klick(b.dataset.pt,b.dataset.v)};
 box.innerHTML='<p>'+esc(tx('zaehlt'))+'</p>';laden(P.json).then(function(){P.holen(function(){malen()})})}
function turnierAuf(){fenster('turnier')}
function gastAuf(){fenster('gast')}
function malen(){var F=UI.F,L=liste();if(!F||!L||!L.n)return;if(F.art==='turnier')turnierMalen(F,L);else gastMalen(F,L)}
function G(){return UI.P&&UI.P.glad?UI.P.glad():null}
function reihe(k,id,ohne,L,zu){return'<div class="prk-bud">'+L.n.filter(function(p){return p.id!==ohne}).map(function(p){return'<button class="knopf klein" data-pt="'+k+'" data-v="'+p.id+'" aria-pressed="'+(p.id===id)+'">'+esc(pname(p.id)+(zu?zu(p):''))+'</button>'}).join('')+'</div>'}
function meldText(m){return m?tx('m.'+m)===('m.'+m)?tx('m.invalid'):tx('m.'+m):''}
// Turnier: Vorauswahl je Park der Stärkste, höchstens maxt Parks
function turnierWahl(L,Gl){var W={},mx=L.tu.maxt||8,z=0;L.n.forEach(function(p){var b=bester(leute(L,Gl,p.id));W[p.id]=b&&z<mx?(z++,b.id):-1});return W}
function turnierBefehl(F,L){var R=[];L.n.forEach(function(p){var id=F.wahl[p.id];if(id!=null&&id!==-1)R.push([p.id,id])});
 return R.length>=2&&R.length<=(L.tu.maxt||8)&&F.gast>=0?{gast:F.gast,L:R,seed:F.seed>>>0}:null}
function standTurnier(T,L){var h='<p><b>'+esc(tx('t.laeuft',{gast:pname(T.gast)}))+'</b></p>',d=tage(T.an,L);
 h+='<p class="prk-unter">'+esc(T.zu===0?(d!=null?tx('t.anreise',{d:d}):tx('t.anreise0')):T.zu===1?tx('t.sand'):tx('t.heim'))+'</p>';
 if(T.zu===1&&T.n>=0&&T.a>=0&&T.b>=0&&T.L[T.a]&&T.L[T.b])h+='<p>'+esc(tx('t.jetzt',{a:T.L[T.a].name,b:T.L[T.b].name}))+'</p>';
 h+='<ul>'+T.L.map(function(e){return'<li>'+esc(tx('t.zeile',{name:e.name,park:pname(e.p),st:tx(e.tot?'t.st.tot':e.raus?'t.st.raus':'t.st.drin'),hp:e.hp==null?100:e.hp}))+'</li>'}).join('')+'</ul>';return h}
function ehrentafel(tu){var E=(tu.ehre||[]).slice(-5).reverse();if(!E.length)return'<p class="prk-unter">'+esc(tx('t.ehre0'))+'</p>';
 return'<p>'+esc(tx('t.ehre'))+'</p><ul>'+E.map(function(e){return'<li>'+esc(tx('t.ehre.zeile',{tag:e.tag,name:e.name,park:pname(e.park),gast:pname(e.gast)}))+'</li>'}).join('')+'</ul>'}
function turnierMalen(F,L){var tu=L.tu,Gl=G(),h='<h2>'+esc(tx('t.titel'))+'</h2><p class="prk-brief">'+esc(tx('t.brief'))+'</p>';
 if(!an(tu)){F.box.innerHTML=h+'<p class="prk-grund">'+esc(tx('m.aus'))+'</p>'+zuKnopf();return}
 if(F.meld)h+='<p>'+esc(F.meld)+'</p>';var los=null;
 if(tu.t)h+=standTurnier(tu.t,L)+'<p class="prk-unter">'+esc(tx('t.einer'))+'</p>';
 else{if(F.gast<0||!L.n[F.gast]){var a=null;L.n.forEach(function(p){if(p.akt)a=p});F.gast=a?a.id:0}if(!F.wahl)F.wahl=turnierWahl(L,Gl);
  h+='<p>'+esc(tx('t.ort'))+'</p>'+reihe('gast',F.gast,-1,L);
  h+='<p>'+esc(tx('t.wahl',{n:tu.maxt||8}))+'</p>';
  L.n.forEach(function(p){var A=leute(L,Gl,p.id),w=F.wahl[p.id];if(w!==-1&&!A.some(function(e){return e.id===w}))w=F.wahl[p.id]=-1;
   h+='<p class="prk-unter">'+esc(pname(p.id))+'</p><div class="prk-bud">';
   if(!A.length)h+='<span class="prk-unter">'+esc(tx('t.keiner'))+'</span>';
   A.forEach(function(e){h+='<button class="knopf klein" data-pt="c" data-v="'+p.id+':'+e.id+'" aria-pressed="'+(w===e.id)+'">'+esc(e.name+(e.hp<100?' ('+e.hp+'%)':''))+'</button>'});
   if(A.length)h+='<button class="knopf klein" data-pt="c" data-v="'+p.id+':-1" aria-pressed="'+(w===-1)+'">'+esc(tx('t.aus'))+'</button>';h+='</div>'});
  var n=0;for(var k in F.wahl)if(F.wahl[k]!==-1)n++;
  h+='<p>'+esc(tx('t.geld',{tor:zahl((tu.tor|0)*n),n:n,preis:zahl(tu.preis|0)}))+'</p>';
  los=turnierBefehl(F,L);if(!los)h+='<p class="prk-grund">'+esc(n>(tu.maxt||8)?tx('t.zuviel',{n:tu.maxt||8}):tx('t.zuwenig'))+'</p>'}
 if(tu.letzt&&tu.letzt.art==='turnier')h+='<p class="prk-unter">'+esc(endSatz(tu.letzt))+'</p>';
 h+=ehrentafel(tu)+'<div class="prk-knoepfe">'+(los?'<button class="knopf" data-pt="los">'+esc(tx('t.los'))+'</button>':'')+zuKnopf(1);F.box.innerHTML=h}
function zuKnopf(ohne){return(ohne?'':'<div class="prk-knoepfe">')+'<button class="knopf" data-pt="zu">'+esc(tx('zu'))+'</button></div>'}
// Gastspiel: aus welchem Park, die Besten vorausgewählt, wohin
function gastBefehl(F,L){var mx=L.tu.maxg||4;return F.ids&&F.ids.length&&F.ids.length<=mx&&F.von>=0&&F.nach>=0&&F.von!==F.nach&&L.n[F.nach]?{von:F.von,nach:F.nach,ids:F.ids.slice()}:null}
function gastMalen(F,L){var tu=L.tu,Gl=G(),mx=tu&&tu.maxg||4,h='<h2>'+esc(tx('g.titel'))+'</h2><p class="prk-brief">'+esc(tx('g.brief'))+'</p>';
 if(!an(tu)){F.box.innerHTML=h+'<p class="prk-grund">'+esc(tx('m.aus'))+'</p>'+zuKnopf();return}
 if(F.meld)h+='<p>'+esc(F.meld)+'</p>';
 if(F.von<0||!L.n[F.von]){var a=null;L.n.forEach(function(p){if(p.akt)a=p});F.von=a?a.id:0}if(F.nach===F.von||!L.n[F.nach])F.nach=L.n[F.von===0?1:0].id;
 var A=leute(L,Gl,F.von);if(!F.ids)F.ids=beste(A,mx);F.ids=F.ids.filter(function(id){return A.some(function(e){return e.id===id})});
 h+='<p>'+esc(tx('g.von'))+'</p>'+reihe('von',F.von,-1,L)+'<p>'+esc(tx('g.wer',{n:mx}))+'</p>';
 if(A.length)h+='<div class="prk-bud">'+A.map(function(e){return'<button class="knopf klein" data-pt="w" data-v="'+e.id+'" aria-pressed="'+(F.ids.indexOf(e.id)>=0)+'">'+esc(e.name+(e.hp<100?' ('+e.hp+'%)':''))+'</button>'}).join('')+'</div>';
 else h+='<p class="prk-grund">'+esc(tx('g.leer'))+'</p>';
 h+='<p>'+esc(tx('g.nach'))+'</p>'+reihe('nach',F.nach,F.von,L);
 var n=F.ids.length;if(n)h+='<p>'+esc(tx('g.gage',{gold:zahl((tu.tage|0)*(tu.gage|0)*n),tage:tu.tage|0,n:n}))+'</p>';
 if(tu.gs&&tu.gs.length){h+='<p>'+esc(tx('g.laeuft'))+'</p>';tu.gs.forEach(function(g){var d=tage(g.zu===1?g.bis:g.zu===2?g.heim:g.an,L);
  h+='<p class="prk-unter">'+esc(tx('g.z.'+(g.zu|0),{namen:(g.namen||[]).join(', '),von:pname(g.von),nach:pname(g.nach),d:d==null?'?':d}))+'</p>'})}
 if(tu.letzt&&tu.letzt.art==='gast')h+='<p class="prk-unter">'+esc(endSatz(tu.letzt))+'</p>';
 var voll=(tu.gs||[]).length>=(tu.gz||2),los=voll?null:gastBefehl(F,L);if(voll)h+='<p class="prk-grund">'+esc(tx('g.voll',{n:tu.gz||2}))+'</p>';h+='<div class="prk-knoepfe">'+(los?'<button class="knopf" data-pt="los">'+esc(tx('g.los',{n:n}))+'</button>':'')+zuKnopf(1);F.box.innerHTML=h}
function klick(a,v){var F=UI.F,L=liste(),P=UI.P;if(!F||!L)return;
 if(a==='zu'){if(P.zu)P.zu();UI.F=null;return}
 if(a==='gast')F.gast=+v;
 else if(a==='c'){var x=String(v).split(':');F.wahl[+x[0]]=+x[1]}
 else if(a==='von'){F.von=+v;F.ids=null}
 else if(a==='nach')F.nach=+v;
 else if(a==='w'){var id=+v,i=F.ids.indexOf(id);if(i>=0)F.ids.splice(i,1);else if(F.ids.length<(L.tu.maxg||4))F.ids.push(id)}
 else if(a==='los'){var t=F.art==='turnier',w=t?turnierBefehl(F,L):gastBefehl(F,L);if(!w)return;P.kern().befehl(t?'parkTurnier':'parkGast',w);
  F.seed=wuerfel();F.wahl=null;F.ids=null;F.meld=tx('m.warte');malen();
  setTimeout(function(){if(UI.F!==F)return;P.holen(function(r){var m=r&&r.tu&&r.tu.meld;F.meld=m==='sent'?tx(t?'t.gesendet':'g.gesendet',{gast:pname(w.gast!=null?w.gast:w.nach)}):meldText(m||'invalid');malen()})},500);return}
 malen()}

// ── Kampf: o = {kern (befehl, glaDaten), anschluss(), json, V, pause, weiter, esc, info(text), sprich(text)} ──
function trupp(k){if(AZ()&&AZ().trupp)return AZ().trupp([k])[0];var h=k.her&&k.her.name&&k.her.ortId!=null?k.her:{art:'schule',ortId:0,name:'The Ludus'},b=k.geb&&k.geb.name&&k.geb.ortId!=null?k.geb:{ortId:h.ortId,name:h.name};
 return{id:String(k.g.id),name:k.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:k.g}}
function teams(D){return{blau:[{kaempfer:trupp(D.a),reihe:'front'}],rot:[{kaempfer:trupp(D.b),reihe:'front'}]}}
function einheit(u){return{key:String(u.key),g:u.g||null,tot:!!u.tot,unten:!!u.unten,leben:+u.leben||0,verletzt:!!u.verletzt,schwer:!!u.schwer,verletzungen:Array.isArray(u.verletzungen)?u.verletzungen:[],ursache:typeof u.ursache==='string'?u.ursache.slice(0,120):'',taten:u.taten,kopf:u.kopf?1:0}}      // MV13a: kopf
function KAN(){return root.AT3Kampf||(typeof module!=='undefined'&&module.exports?require('./kampfanschluss.js'):null)}
function ergebnisBefehl(D,erg){var E=(erg&&erg.einheiten)||[],ka=String(D.a.g.id),kb=String(D.b.g.id),s=erg&&erg.sieger;
 return{q:D.q,n:D.n|0,sieger:s===0||s===1?s:-1,einheiten:E.filter(function(u){return(u.team===0&&String(u.key)===ka)||(u.team===1&&String(u.key)===kb)}).slice(0,2).map(function(u){return Object.assign(einheit(u),KAN().tod(erg,u))})}}      // TH0: Mörder und Waffe fürs Totenbuch
function satz(D,B){var a=D.a.g.name,b=D.b.g.name,s=B.sieger===0?tx('k.sieg',{w:a,l:b}):B.sieger===1?tx('k.sieg',{w:b,l:a}):tx('k.offen',{a:a,b:b}),nm={};nm[String(D.a.g.id)]=a;nm[String(D.b.g.id)]=b;
 var tote=B.einheiten.filter(function(u){return u.tot}).map(function(u){return nm[u.key]||'?'});if(tote.length)s+=' '+tx('k.tot',{namen:tote.join(', ')});return s}
function endSatz(l){var s;if(l.art==='gast')s=tx('e.gast',{park:pname(l.park),gast:pname(l.gast),gold:zahl(l.gold)});
 else s=l.name?tx('e.turnier',{name:l.name,park:pname(l.park),gast:pname(l.gast),gold:zahl(l.gold)}):tx('e.turnier0',{gast:pname(l.gast)});
 if(l.tote&&l.tote.length)s+=' '+tx('e.tote',{namen:l.tote.join(', ')});return s}
function kampf(o,T,modus){if(UI.laeuft)return Promise.resolve(null);UI.laeuft=true;var D=null;
 return laden(o.json).then(function(){return Promise.all([o.anschluss(),o.kern.glaDaten({turnier:T.q})])}).then(function(r){var KA=r[0];D=r[1];
  if(!D||!D.a||!D.b||!D.a.g||!D.b.g)throw new Error('no data');
  var A=KA.auftrag(D.q+'#'+D.n,D.seed>>>0,teams(D),tx('k.titel',{gast:D.gastName||pname(D.gast)}));var Gl=root.AT3SPIEL&&root.AT3SPIEL.glad;if(KA.eigenPlatz)A.platz=KA.eigenPlatz(Gl,(Gl&&Gl.wseed>>>0)+(D.gast|0));      // KP6
  return modus==='kampf'?KA.fenster(A,{basis:'',v:o.V,pause:o.pause,weiter:o.weiter}):KA.rechne(A,'',o.V)}).then(function(erg){UI.laeuft=false;
  var B=ergebnisBefehl(D,erg);UI.fertig[D.q+'#'+D.n]=1;o.kern.befehl('parkTurnierKampf',B);var s=satz(D,B);o.info(s);if(o.sprich)o.sprich(s);return B},
  function(e){UI.laeuft=false;delete UI.modus[T.q];var x=e&&e.message||'';if(x!=='abgebrochen'&&x!=='closed'){if(root.console)console.warn('Park tournament:',e);o.info(tx('k.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(x):x)}))}return null})}
function frageOffen(){var d=root.document;return !d||!!(d.getElementById('turnierFrage')||d.getElementById('fremdFrage')||d.getElementById('angriffFrage')||d.getElementById('arenaFrage'))}
// Bei jeder neuen Gladiatorenmeldung: Ende melden, fälligen Kampf fragen oder (Art schon gewählt) gleich austragen
function melden(Gl,o){var tu=Gl&&Gl.tu;if(!an(tu))return;
 var lk=tu.letzt?JSON.stringify(tu.letzt):'';if(UI.letzt===null)UI.letzt=lk;else if(lk!==UI.letzt){UI.letzt=lk;if(lk)laden(o.json).then(function(){var s=endSatz(tu.letzt);o.info(s);if(o.sprich)o.sprich(s)})}
 var tk=JSON.stringify(tu);if(tk!==UI.tk){UI.tk=tk;if(UI.F&&UI.P&&UI.P.holen)UI.P.holen(function(){malen()})}      // offenes Fenster nur bei neuem Stand nachziehen
 var T=tu.t;if(!T||T.zu!==1||!(T.n>=0)||UI.fertig[T.q+'#'+T.n]||UI.laeuft||frageOffen())return;
 if(UI.modus[T.q]){kampf(o,T,UI.modus[T.q]);return}
 laden(o.json).then(function(){if(UI.laeuft||frageOffen()||UI.fertig[T.q+'#'+T.n])return;o.pause();var doc=root.document,d=doc.createElement('div'),es=o.esc||esc,a=T.L[T.a],b=T.L[T.b];
  d.id='turnierFrage';d.className='arena-frage';
  d.innerHTML='<div class="arena-frage-box"><b>'+es(tx('f.frage',{gast:pname(T.gast)}))+'</b><br><span class="leise">'+es(a&&b?tx('f.leise',{a:a.name,b:b.name,n:T.L.length}):tx('f.leise0'))+'</span><br>'+
   '<button class="knopf" data-wahl="kampf">'+es(tx('f.ansehen'))+'</button> <button class="knopf" data-wahl="ergebnis">'+es(tx('f.nurerg'))+'</button></div>';
  doc.body.appendChild(d);if(o.sprich)o.sprich(tx('f.frage',{gast:pname(T.gast)}));
  [].forEach.call(d.querySelectorAll('[data-wahl]'),function(b){b.onclick=function(){d.remove();o.weiter();UI.modus[T.q]=b.dataset.wahl;kampf(o,T,b.dataset.wahl)}})},function(e){if(root.console)console.warn('Park tournament:',e)})}

var PU={AUS:AUS,an:an,laden:laden,tx:tx,knoepfe:knoepfe,turnierAuf:turnierAuf,gastAuf:gastAuf,leute:leute,bester:bester,beste:beste,turnierWahl:turnierWahl,turnierBefehl:turnierBefehl,gastBefehl:gastBefehl,
 teams:teams,trupp:trupp,ergebnisBefehl:ergebnisBefehl,satz:satz,endSatz:endSatz,kampf:kampf,melden:melden,frageOffen:frageOffen,klick:klick,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=PU;else root.AT3PARKTURNIERUI=PU;
})(typeof self!=='undefined'?self:this);
