// WAS DIE DATEI TUT: Musterstück The House Line und The Grand Plan (AT3 Schritt MA13, MANAGER_FAHRPLAN.md): Richtung wählen, Männer einordnen, Gesamtplan mit einer Zeile je Mann. Nur Anzeige, rechnet und befiehlt nichts. window.AT3PLAN. Wartet auf Freigabe, vom Spiel noch nicht geladen (MA14).
//  richtung(ziel, daten, o) → {neu(daten), weg()}      daten = {richtung, gruppen: AT3SAISON.gruppen(z), entwuerfe: {protect, home, gold: AT3SAISON.entwurf(z,{richtung})}, gesperrt: Tag|0}
//  plan(ziel, daten, o)     → {neu(daten), mann(id), seite(n), weg()}      daten = {tag, gruppen, entwurf: AT3SAISON.entwurf(…), stand: AT3SAISON.stand(z)|null, bett:[id]}
//  o = {wurzel ('../' = Ordner at3/), v, wer(id) → {name, bild(art) → Element mit dem echten Gesicht}, termin(id) → {name (fertiger Text), tag, preis}, arena(k) → Name, tu(was, wert)}
//   was: 'zurueck' | 'zu' | 'richtung' (Name) | 'gruppe' ({id, gruppe}) | 'plan' | 'spaeter' | 'linie' | 'daheim' (id) | 'streichen' (Termin) | 'ja' | 'buch'
//   Nach 'richtung', 'gruppe', 'daheim' und 'streichen' rechnet der Aufrufer neu und ruft neu(daten): Versprechen und Rechnung kommen immer zusammen von dort.
// Übersicht: zwölf Tage je Blatt, Wertvollste oben, Wort und Farbe in jedem Balken. Ab neun Männern steht Trash in einer Zeile (antippen klappt auf), nichts wird kleiner geschrieben. Bis FEST Tage voraus Tinte, danach Bleistift (blasser, gestrichelt).
// Kosten: Aufbau einmal je Seite, danach keine Uhr, keine Bewegung, kein Zeichnen.
(function(root){
'use strict';
var Q=root.L4QUINTUS, _=Q._, el=_.el, dazu=_.dazu, t=_.t, kurz=_.kurz, zahl=_.zahl, knopf=_.knopf;
var GR=['super','talent','muell','offen'], RI=['protect','home','gold'], BLATT=12, FEST=6, VIELE=8;
function tote(E){var a=E.tote||{},s=(a.super||0)+(a.talent||0)+(a.muell||0),n=Math.round(s),g=GR.slice(0,3).sort(function(x,y){return(a[y]||0)-(a[x]||0)})[0];return{n:n,gr:t('gr.'+g),alle:s>0&&(a[g]||0)/s>.9}}
function kosten(E){var q=tote(E);return q.n<1?t('l.tot.0'):q.n===1?t('l.tot.gr1',{gr:q.gr}):t('l.tot.gr',{n:q.n,gr:q.gr})}

// ══════ The House Line ══════
function richtung(ziel,daten,o){var B=el('div'),S={d:daten,auf:null};ziel.appendChild(B);
 function wahl(id){var g=S.d.gruppen.filter(function(x){return x.id===id})[0],k=el('div','mp-wahl'),m=el('div','m');
  dazu(m,el('b','',t('l.wohin',{name:o.wer(id).name})),el('span','blass',t('l.nummer')));var r=el('div','k');
  GR.slice(0,3).forEach(function(n){var b=knopf('mq-k '+n,null,function(){S.auf=null;o.tu('gruppe',{id:id,gruppe:n})});b.setAttribute('aria-pressed',String(g.gruppe===n));r.appendChild(dazu(b,_.zeichen(n,16),el('span','',t('gr.'+n))))});return dazu(k,m,r)}
 function male(){var d=S.d,R=el('div','mq-rolle zwei'),li=el('div','mq-sp'),re=el('div','mq-sp'),p=el('div','mq-pap mp-gruppen'),fuss=el('div','mq-fuss'),roll=B.querySelector('.mq-rolle'),y=roll?roll.scrollTop:0;
  B.textContent='';B.className='mq mp-linie';S.satz=S.satz||Q.spruch('spieler');dazu(li,_.sagt(o,6,S.satz));
  var strich=false;GR.forEach(function(g){var L=d.gruppen.filter(function(x){return x.gruppe===g});if(g==='offen'&&!L.length)return;var z=el('div','mp-gr '+g),k=el('div','o'),f=el('div','f');
   dazu(k,_.zeichen(g),dazu(el('div','m'),el('b','',t('gr.'+g)),el('span','blass',L.length?t(g==='offen'?'l.offen':'l.'+g+'.'+d.richtung):t('l.niemand'))),L.length>4?el('span','n',String(L.length)):null);
   L.forEach(function(x){var v=x.von!=='spieler'&&g!=='offen',b=knopf('mp-kopf',null,function(){if(d.gesperrt)return;S.auf=S.auf===x.id?null:x.id;male()});if(v)strich=true;b.setAttribute('aria-label',o.wer(x.id).name+', '+t('gr.'+g));b.setAttribute('aria-expanded',String(S.auf===x.id));f.appendChild(dazu(b,_.gesicht(o,x.id,g,v),el('span','w',kurz(o.wer(x.id).name))))});
   if(L.length&&L.length<4)k.appendChild(f);else if(L.length)f.className='f unten';dazu(z,k,L.length>3?f:null);p.appendChild(z);if(L.some(function(x){return x.id===S.auf}))p.appendChild(wahl(S.auf))});
  p.appendChild(el('p','blass',d.gesperrt?t('l.fest',{n:d.gesperrt}):t('l.tipp')+(strich?' '+t('l.strich'):'')));li.appendChild(p);
  RI.forEach(function(r){var E=d.entwuerfe[r],an=d.richtung===r,b=knopf('mq-pap mp-weg'+(an?' an':''),null,function(){if(!an&&!d.gesperrt)o.tu('richtung',r)}),dl=el('div','z');b.setAttribute('aria-pressed',String(an));if(d.gesperrt&&!an)b.disabled=true;
   [['l.gewinn',t('l.'+r+'.g'),'gut'],['l.kosten',kosten(E),'rot'],['l.verzicht',t('l.'+r+'.v'),'blass']].forEach(function(q){dazu(dl,el('span',q[2],t(q[0])),el('span','',q[1]))});
   re.appendChild(dazu(b,dazu(el('div','o'),el('b','',t('l.'+r)),an?el('i','haken'):null),dl,el('div','mp-ca',t('l.rechnung',{n:_.rund(E.rechnung)}))))});
  dazu(fuss,knopf('mq-k',t('l.spaeter'),function(){o.tu('spaeter')}),knopf('mq-k rot',t('l.zeig'),function(){o.tu('plan')}));
  dazu(B,_.kopf(o,t('l.titel'),'',function(){o.tu('zurueck')}),dazu(R,li,re),fuss);R.scrollTop=y}
 male();return{blatt:B,neu:function(d){S.d=d;male()},weg:function(){if(B.parentNode)B.parentNode.removeChild(B)}}}

// ══════ The Grand Plan ══════
// Teile eines Manns im Blatt a–b: gleiche Nachbarn sind ein Balken, Kampftage stehen immer einzeln
function stuecke(E,z,a,b){var L=[],fest=E.von+FEST-1;z.teile.forEach(function(q){for(var i=Math.max(a,q.von);i<=Math.min(b,q.bis);i++){var v=L[L.length-1],tn=i<=fest;if(v&&q.art!=='fight'&&v.art===q.art&&v.bis===i-1&&v.tinte===tn)v.bis=i;else L.push({art:q.art,von:i,bis:i,tinte:tn})}});return L}
var WORT={train:2,rest:2,road:2,bed:1};
function zuege(E,id){return E.zuege.filter(function(u){return u.ids.indexOf(id)>=0&&u.tag>=E.von})}
function istTurnier(E,id,tag){return E.zuege.some(function(u){return u.termin&&u.tag===tag&&u.ids.indexOf(id)>=0})}
function wann(n,E){return n===E.von?t('p.heute'):t('tag',{n:n})}
function wohin(o,E,z,bett){var U=zuege(E,z.id),T=U.filter(function(u){return u.termin})[0],n=U[0],a=bett?t('p.bett')+' · ':'';
 if(z.gruppe==='offen')return t('p.medicus');if(E.ohne.indexOf(z.id)>=0)return t('p.sagst');if(!n)return bett?t('p.bett'):t(/medicus$/.test(z.wohin)?'p.medicus':'p.daheim');
 if(T)return a+t('p.turnier',{was:o.termin(T.termin).name,n:T.tag});
 if(n.ids.length>1&&n.ids[0]!==z.id&&!bett)return t('p.mit',{name:kurz(o.wer(n.ids[0]).name),n:wann(n.tag,E)});
 return a+(U.length===1?t('p.fahrt.1',{n:wann(n.tag,E)}):t('p.fahrt.n',{a:U.length,n:wann(n.tag,E)}))}
function balken(E,z,a){var b=a+BLATT-1,s=el('span','mp-band');stuecke(E,z,a,b).forEach(function(q){var n=q.bis-q.von+1,g=q.art==='fight'&&istTurnier(E,z.id,q.von),i=el('i',q.art+(q.tinte?'':' blei')+(g?' gross':''),q.art==='fight'?'×':n>=WORT[q.art]?t('art.'+q.art):'');i.style.left=(q.von-a)/BLATT*100+'%';i.style.width=n/BLATT*100+'%';s.appendChild(i)});return s}
function plan(ziel,daten,o){var B=el('div'),S={d:daten,a:0,auf:false,aendern:false,mann:null,roll:0};ziel.appendChild(B);
 function blaetter(){return Math.max(1,Math.ceil(S.d.entwurf.tage/BLATT))}
 function reihe(z,a){var E=S.d.entwurf,b=knopf('mp-zeile '+z.gruppe,null,function(){S.mann=z.id;S.satz2=null;male()}),w=o.wer(z.id),bett=(S.d.bett||[]).indexOf(z.id)>=0,g=S.d.gruppen.filter(function(x){return x.id===z.id})[0]||{};
  return dazu(b,_.gesicht(o,z.id,z.gruppe,g.von!=='spieler'&&z.gruppe!=='offen'),dazu(el('span','m'),dazu(el('span','n'),el('b','',kurz(w.name)),el('span','w',wohin(o,E,z,bett))),balken(E,z,a)))}
 function sammel(L,a){var E=S.d.entwurf,n=0,b=knopf('mp-zeile muell sammel',null,function(){S.auf=true;male()}),s=el('span','mp-band'),k=el('span','mp-stapel');
  E.zuege.forEach(function(u){if(u.tag>=E.von&&L.some(function(z){return u.ids.indexOf(z.id)>=0}))n++});
  L.slice(0,3).forEach(function(z){k.appendChild(o.wer(z.id).bild('mini'))});
  for(var i=a;i<a+BLATT&&i<=E.bis;i++){var c=0,r=0;L.forEach(function(z){var q=z.teile.filter(function(q){return q.von<=i&&q.bis>=i})[0];if(q&&q.art==='fight')c++;else if(q&&q.art==='road')r++});
   var e=el('i',(c?'fight':r?'road':'train')+(i<E.von+FEST?'':' blei'),c?String(c):'');e.style.left=(i-a)/BLATT*100+'%';e.style.width=100/BLATT+'%';s.appendChild(e)}
  return dazu(b,k,dazu(el('span','m'),dazu(el('span','n'),el('b','',t('p.zu',{n:L.length,a:n})),el('span','w',t('p.auf')+' ▾')),s))}
 function kasse(){var E=S.d.entwurf,st=S.d.stand,k=el('div','mp-kasse'),q=tote(E),a=el('div','wort'),b=el('div','rechnung');
  dazu(a,el('span','',t('p.verspricht')),_.gold(o,st?st.versprochen:E.versprochen,26));
  dazu(b,el('span','',st?t('p.stand',{a:st.tag-st.von+1,b:st.bis-st.von+1})+', '+t('p.gezahlt'):t('p.rechnung')),st?_.gold(o,st.gezahlt,26):el('b','','~'+_.rund(E.rechnung)));
  var gr=t(q.alle?'p.preis.alle':'p.preis.meist',{gr:q.gr});dazu(k,a,b,el('p','',q.n<1?t('p.preis.0'):q.n===1?t('p.preis.1',{gr:q.gr}):t('p.preis.n',{n:q.n,gr:gr})));if(st)b.className+=' ist';return k}
 function einzeln(id){var E=S.d.entwurf,z=E.zeilen.filter(function(x){return x.id===id})[0],g=S.d.gruppen.filter(function(x){return x.id===id})[0]||{},U=zuege(E,id),w=o.wer(id),K=el('div','mp-blatt'),kopf=el('div','o'),L=el('div','l'),daheim=E.ohne.indexOf(id)>=0;
  S.satz2=S.satz2||(z.gruppe==='offen'?t('l.offen'):Q.spruch('mann',{gruppe:z.gruppe,name:kurz(w.name)}));
  var zu=knopf('mq-k schmal','×',function(){S.mann=null;male()});zu.setAttribute('aria-label',t('zu'));
  dazu(kopf,dazu(el('div','mp-gross '+z.gruppe),w.bild('mini')),dazu(el('div','m'),el('b','',w.name),dazu(el('span','g'),_.zeichen(z.gruppe,16),el('span','',t('gr.'+z.gruppe))),el('p','s','“'+S.satz2+'”')),zu);
  if(!U.length)L.appendChild(el('p','blass',t(z.gruppe==='offen'?'m.medicus':'m.nichts')));
  U.forEach(function(u){var T=u.termin&&o.termin(u.termin),r=el('div','mp-fahrt'+(u.termin?' gross':'')+(u.fest?'':' blei')),mit=u.ids.filter(function(x){return x!==id}).map(function(x){return kurz(o.wer(x).name)}).join(', ');
   dazu(r,dazu(el('span','d'),el('small','',t('p.tag')),el('b','',String(u.tag))),dazu(el('span','m'),el('b','',T?T.name:o.arena(u.karte.k)),el('span','blass',t('m.sieg',{n:_.prozent(u.sieg)})+', '+t('m.tod',{n:_.prozent(u.tod)})+(mit?' · '+t('m.mit',{name:mit}):''))),
    u.termin&&!S.d.stand?knopf('mq-k',t('m.streichen'),function(){o.tu('streichen',u.termin)}):dazu(el('span','p'),_.gold(o,u.gold,16,1)));L.appendChild(r)});
  if(U.length)L.appendChild(el('p','blass',t('m.keller')));var F=el('div','k');
  if(!S.d.stand){var gr=el('div','mp-wahl');dazu(gr,el('span','blass',t('m.gruppe')));var k=el('div','k');GR.slice(0,3).forEach(function(n){var b=knopf('mq-k '+n,null,function(){S.satz2=null;o.tu('gruppe',{id:id,gruppe:n})});b.setAttribute('aria-pressed',String(z.gruppe===n));k.appendChild(dazu(b,_.zeichen(n,16),el('span','',t('gr.'+n))))});F=dazu(el('div'),dazu(gr,k),z.gruppe==='offen'?null:knopf('mq-k breit',t(daheim?'m.doch':'m.daheim'),function(){o.tu('daheim',id)}))}
  return dazu(K,kopf,L,F)}
 function male(){var d=S.d,E=d.entwurf,n=blaetter();S.a=Math.max(0,Math.min(n-1,S.a));var a=E.von+S.a*BLATT,R=el('div','mq-rolle'),alt=B.querySelector('.mq-rolle'),y=alt?alt.scrollTop:0,P=el('div','mq-pap mp-plan'),ax=el('div','mp-achse'),tg=el('div','tage'),fuss=el('div','mq-fuss'),i;
  B.textContent='';B.className='mq mp-seite'+(S.aendern?' aendern':'');
  var vz=knopf('mq-k schmal','‹',function(){S.a--;male()}),vv=knopf('mq-k schmal','›',function(){S.a++;male()});vz.setAttribute('aria-label',t('p.zurueck'));vv.setAttribute('aria-label',t('p.vor'));vz.disabled=S.a<1;vv.disabled=S.a>=n-1;
  for(i=a;i<a+BLATT;i++){var e=el('span',i===d.tag?'heute':i>E.bis?'aus':'',i>E.bis?'':String(i));if(E.zuege.some(function(u){return u.termin&&u.tag===i}))e.className+=' termin';tg.appendChild(e)}
  dazu(ax,dazu(el('div','nav'),vz,vv),dazu(el('div','r'),dazu(el('div','art'),S.a?el('span','b','✎ '+t('p.blei')):el('span','t','● '+t('p.tinte')),S.a?null:el('span','b','✎ '+t('p.blei'))),tg));P.appendChild(ax);
  GR.forEach(function(g){var L=E.zeilen.filter(function(z){return z.gruppe===g});if(!L.length)return;var viele=g==='muell'&&E.zeilen.length>VIELE,k=el('div','mp-titel '+g);dazu(k,_.zeichen(g),el('b','',t('gr.'+g)),el('span','blass',t(g==='muell'?(E.richtung==='protect'?'p.gr.muell.protect':'p.gr.muell'):'p.gr.'+g)));P.appendChild(k);
   if(viele&&!S.auf)return P.appendChild(sammel(L,a));L.forEach(function(z){P.appendChild(reihe(z,a))});if(viele)P.appendChild(knopf('mq-k breit',t('p.einklappen')+' ▴',function(){S.auf=false;male()}))});
  var lg=el('div','mp-legende');['train','rest','road','fight','gross','bed'].forEach(function(q){dazu(lg,dazu(el('span'),el('i',q==='gross'?'fight gross':q,q==='gross'||q==='fight'?'×':''),el('span','',t('art.'+q))))});P.appendChild(lg);
  if(S.aendern)R.appendChild(dazu(el('div','mq-pap mp-hin'),el('p','',t('p.hinweis')),knopf('mq-k',t('p.linie'),function(){o.tu('linie')})));R.appendChild(P);
  S.satz=S.satz||Q.spruch('versprechen.'+(d.stand?'laeuft':'wort'),{gold:zahl(E.versprochen)});S.zu=S.zu||E.versprochen;if(!d.stand&&S.zu!==E.versprochen){S.zu=E.versprochen;S.satz=Q.spruch('versprechen.wort',{gold:zahl(E.versprochen)})}R.appendChild(_.sagt(o,d.stand?1:4,S.satz));
  if(d.stand)dazu(fuss,knopf('mq-k',t('p.buch'),function(){o.tu('buch')}));else dazu(fuss,knopf('mq-k',t(S.aendern?'p.fertig':'p.aendern'),function(){S.aendern=!S.aendern;S.nachoben=S.aendern;male()}),knopf('mq-k rot',t('p.ja'),function(){o.tu('ja',{richtung:E.richtung,ohne:E.ohne,ausser:E.ausser})}));
  dazu(B,_.kopf(o,t('p.titel'),t('p.seite',{a:a,b:Math.min(E.bis,a+BLATT-1)}),function(){o.tu('zurueck')}),R,kasse(),fuss);R.scrollTop=S.nachoben?0:y;S.nachoben=false;
  if(S.mann&&E.zeilen.some(function(z){return z.id===S.mann})){var h=knopf('mp-dunkel',null,function(){S.mann=null;male()});h.setAttribute('aria-label',t('zu'));dazu(B,h,einzeln(S.mann))}}
 // seitlich wischen blättert
 var x0=null,y0=0;B.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});B.addEventListener('touchend',function(e){if(x0==null||S.mann)return;var q=e.changedTouches[0],dx=q.clientX-x0;x0=null;if(Math.abs(dx)>60&&Math.abs(q.clientY-y0)<40){var n=S.a+(dx<0?1:-1);if(n>=0&&n<blaetter()){S.a=n;male()}}},{passive:true});
 male();return{blatt:B,neu:function(d){S.d=d;male()},mann:function(id){S.mann=id;S.satz2=null;male()},seite:function(n){S.a=n;male()},auf:function(j){S.auf=j;male()},weg:function(){if(B.parentNode)B.parentNode.removeChild(B)}}}
root.AT3PLAN={richtung:richtung,plan:plan,_:{stuecke:stuecke,wohin:wohin,tote:tote,zuege:zuege}};
})(typeof self!=='undefined'?self:this);
