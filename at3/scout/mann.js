// WAS DIE DATEI TUT: TS1 (TALENTSCOUT_FAHRPLAN.md): die Seite eines Manns bei Fabian (AT3SCOUTUI.mann): lebendes Gesicht, Gruppe mit Begründung, die drei Klassen, was am meisten hilft und was sich nicht lohnt. Braucht scout/kader.js.
//  AT3SCOUTUI.mann(el, m, o) → {weg()}; m = AT3SCOUT.mann(z, id). o wie in kader.js, dazu nr {i, n, weiter: id des nächsten}. Eingriffe in m.hilft (stuhl, operation …) führen zum Arztplan, hier wird nichts geschnitten.
//  o.lesen (TS5): Jede Maßnahme und die vier Knöpfe unten führen an ihre Stelle im Gladiatormenü (los 'sprung'), umgesetzt wird hier nichts.
//  o.tun (TS9, zusammen mit lesen): unter den Maßnahmen steht „Do it, Fabian“ (los 'tun' {id}, öffnet die Liste für ihn; m.tun = ihre Zeilen, die gehen oder warten), darunter, was Fabian an ihm eingestellt hat (m.eigen = [{k, x}]), einzeln zurückzunehmen (los 'zurueck1' {id, e}).
//  Risiko steht in derselben Größe unter dem Gewinn. Der rote Knopf nennt die Nummern der Maßnahmen, die er ausführt; Eingriffe und Abgeratenes sind nie dabei.
// Kosten: ein lebendes Bild 320 × 208 über KA.nahbild, höchstens zehn je Sekunde, nur solange es zu sehen ist; bei „Bewegung reduzieren“ ein Standbild.
(function(root){
'use strict';
var U=root.AT3SCOUTUI,H=U._,el=H.el,dazu=H.dazu,satz=H.satz,TAKT=100;
var MED={stuhl:1,operation:1,annaehen:1,nachnaehen:1,tausch:1},R3=['Soldat','Assassine','Fernkämpfer'];

function lebend(P,o,p,f){var cv=el('canvas','ts-nah'),x,uhr=0,an=true,da=true,laeuft=false,t0=root.performance.now(),G=root.AT3GESICHT,g=G.knapp(p.g),L=G.leben(G.wesen(p.g)),io;cv.width=320;cv.height=208;cv.style.borderColor=f;x=cv.getContext('2d');x.fillStyle='#1c1712';x.fillRect(0,0,320,208);
 function schritt(){clearTimeout(uhr);if(!an||!da||laeuft||document.hidden)return;laeuft=true;var t=(root.performance.now()-t0)/1000,a=root.performance.now(),w={id:'ts1',g:g,gs4:1,mood:'calm',yaw:0,t:t};if(!H.ruhig())w.ge=L.schritt(t,false);
  o.nahbild(w).then(function(r){laeuft=false;if(!r||!r.bild)return;if(an){x.drawImage(r.bild,0,0);cv.dataset.n=(+cv.dataset.n||0)+1}r.bild.close();if(an&&!H.ruhig())uhr=setTimeout(schritt,Math.max(20,TAKT-(root.performance.now()-a)))},function(){laeuft=false})}
 document.addEventListener('visibilitychange',schritt);if(root.IntersectionObserver){io=new root.IntersectionObserver(function(E){da=E[E.length-1].isIntersecting;schritt()});io.observe(cv)}uhr=setTimeout(schritt,0);
 P.ende(function(){an=false;clearTimeout(uhr);document.removeEventListener('visibilitychange',schritt);if(io)io.disconnect();o.nahbild({id:'ts1',weg:1}).then(function(r){if(r&&r.bild)r.bild.close()},function(){})});return cv}

function wert(o,a,w){return satz(o,(a==='stuhl'?'wert.':'teil.')+String(w||'').split(':')[0])}
function titel(o,h){var w=h.w||{};return h.art==='waffe'?satz(o,'hilft.waffe',{w:H.mitWaffe(o,w.def)}):h.art==='klasse'?satz(o,'hilft.klasse',{k:H.ein(H.klasse(o,w.klasse))}):MED[h.art]?satz(o,'hilft.'+h.art,{t:wert(o,h.art,w.wahl)}):satz(o,'hilft.'+h.art)}
function unter(o,h){var w=h.w||{};if(MED[h.art])return satz(o,h.gold?'hilft.bettgold':'hilft.bett',h);
 return satz(o,'hilft.'+h.art+'.u',{g:w.s,w:H.mitWaffe(o,w.def),tage:h.tage,gold:h.gold,b:(w.bereiche||[]).map(function(b){return satz(o,'bereich.'+b)}).join(', ')})}

// Wohin eine Maßnahme im Gladiatormenü gehört, und die Knöpfe unten (nur Lesen)
var WO={waffe:'gear',gear:'gear',klasse:'klasse',training:'training'};
function sprung(o,m,s){o.los('sprung',{id:m.id,seite:s})}
function wege(P,o,m,L){L.forEach(function(s){var b=H.knopf(o,satz(o,'sprung.'+s),function(){sprung(o,m,s)});b.dataset.s=s;P.fuss.appendChild(b)})}

function mann(z,m,o){var N=o.nr,wt=null;if(N&&N.n>1){wt=H.knopf(o,satz(o,'mann.nr',N),function(){o.los('mann',N.weiter)},'r')}
 var P=H.seite(z,o,H.vor(m.name),wt),R=P.rolle,f=H.FARBE[m.gr],p=o.person(m.id),k=el('div','ts-pap ts-wer'),t=el('div','t'),s=el('b','ts-schild',satz(o,'gr.'+m.gr));s.style.backgroundColor=f;
 dazu(t,s,el('p','h',satz(o,'heisst.'+m.gr)),el('p','k',satz(o,m.gr==='offen'?'mann.personoffen':'mann.person',p)));dazu(k,lebend(P,o,p,f),t);if(m.gr!=='offen')k.appendChild(el('p','g',H.grund(o,m)));
 var Z=H.zustaende(o,m,o.tag);if(Z.length){var q=el('p','lage');Z.forEach(function(x){var b=el('span');dazu(b,H.zeichen(x[0],'#5d0b07'),document.createTextNode(x[2]));q.appendChild(b)});k.appendChild(q)}
 if(m.zeichen&&m.zeichen.anders)k.appendChild(el('p','k',satz(o,'zeichen.anders',{ist:satz(o,'zeichen.'+m.zeichen.ist),rat:satz(o,'zeichen.'+m.zeichen.rat)})));
 R.appendChild(k);
 if(m.gr==='offen'){var u=el('div','ts-pap');dazu(u,el('h2','',satz(o,'mann.offen')),el('p','',satz(o,'mann.offentext')));dazu(R,u,H.sagt(P,o,'offen'));R.classList.add('ts-voll');R.appendChild(H.fabian(P,o,1));if(o.lesen)wege(P,o,m,['talent','body']);else P.fuss.appendChild(H.knopf(o,satz(o,'mann.lass'),function(){o.los('lass',m.id)}));P.male();return{weg:P.weg}}
 var K=el('div','ts-pap ts-klassen');K.appendChild(el('h2','',satz(o,'mann.koennte')));
 m.klassen.slice().sort(function(a,b){return b.pot-a.pot||R3.indexOf(a.r)-R3.indexOf(b.r)}).forEach(function(c){var e=el('div','kl'+(c.r===m.best?' best':'')),v=el('span','v');dazu(v,el('b','',c.ist),document.createTextNode(' '+satz(o,'mann.von',c)));
  dazu(e,el('span','',H.klasse(o,c.r)),H.balken(c.ist,c.pot,c.r===m.best?f:'#8a7a5a','dick'),v,el('span','s',satz(o,'mann.siegt',{p:c.chance4,w:H.mitWaffe(o,c.w)})));K.appendChild(e)});
 K.appendChild(el('p','k',satz(o,'mann.fuss')));
 var M=el('div','ts-pap ts-hilft'),mk=el('div','zw');dazu(mk,el('h2','',satz(o,'mann.hilft')),el('span','k',satz(o,'mann.punkte')));M.appendChild(mk);var tu=[],nr=[];
 m.hilft.forEach(function(h,i){var med=MED[h.art],e=el(med||o.lesen?'button':'div','tat'+(h.rat?'':' nein')),c=el('span','c'),r=el('span','r'),x=Math.round(h.plus*(med?10:1))/(med?10:1),warte=h.w&&h.w.wann==='wait';
  if(o.lesen){e.type='button';e.onclick=function(){if(med&&o.messer)o.los('messer',m.id);else sprung(o,m,WO[h.art]||'body')}}else if(med){e.type='button';e.onclick=function(){o.los('messer',m.id)}}else if(h.rat){tu.push(h);nr.push(i+1)}
  dazu(c,el('b','',titel(o,h)),el('span','k',unter(o,h)));var nein=satz(o,h.w&&h.w.zu?'mann.gesperrt':warte?'mann.warten':h.art==='klasse'&&h.plus>0?'mann.zweiter':'mann.lohnt');if(!h.rat&&h.risiko>0)c.appendChild(el('span','n',nein));
  dazu(r,el('b',x>0?'plus':'minus','~'+H.zahl(x)),el('b',h.risiko>0?'minus':'ohne',h.risiko>0?satz(o,'risiko.'+h.art,{p:H.pz(h.risiko)}):h.rat?satz(o,'mann.ohne'):nein));if(med)r.appendChild(el('span','k',satz(o,'mann.knie')));
  dazu(e,el('b','nr',i+1),c,r);if(o.lesen)e.appendChild(el('b','hin','›'));M.appendChild(e)});
 if(!m.hilft.length)M.appendChild(el('p','k',satz(o,'mann.nichts')));
 dazu(R,K,M);
 if(o.tun){var W=m.tun||[],tk;if(W.length)M.appendChild(el('p','ts-tunwas',satz(o,'mann.tunwas',{was:W.map(function(x){return satz(o,'art.'+x.art).toLowerCase()+' '+H.wertWort(o,x.art,x.nach)}).join(', ')})));tk=H.knopf(o,satz(o,W.length?'mann.tun':'knopf.nichts'),function(){o.los('tun',{id:m.id})},'rot breit');tk.disabled=!W.length;tk.dataset.id='tun';M.appendChild(tk);
  if(m.eigen&&m.eigen.length){var E=el('div','ts-pap ts-eigen');E.appendChild(el('h2','',satz(o,'mann.meins')));m.eigen.forEach(function(e){var r=el('div','ei'),c=el('span','c'),kl=e.k==='klasse',b;dazu(c,el('span','a',satz(o,'art.'+e.k)),el('b','',H.wertWort(o,e.k,e.x)));r.appendChild(c);
   if(e.k!=='lieb'){b=H.knopf(o,satz(o,kl?'sprung.klasse':'mann.zurueck')+(kl?' ›':''),function(){if(kl)sprung(o,m,'klasse');else o.los('zurueck1',{id:m.id,e:e})});b.dataset.id='z'+e.k;r.appendChild(b)}E.appendChild(r)});R.appendChild(E)}}
 R.appendChild(H.sagt(P,o,m.gr));
 if(o.lesen){wege(P,o,m,['talent','klasse','training','body']);P.male();return{weg:P.weg}}
 P.fuss.appendChild(H.knopf(o,satz(o,'mann.lass'),function(){o.los('lass',m.id)}));
 var b=H.knopf(o,nr.length?satz(o,'mann.tu',{n:nr.join(satz(o,'mann.und'))}):satz(o,'knopf.nichts'),function(){o.los('tun',{id:m.id,hilft:tu})},'rot');b.disabled=!nr.length;P.fuss.appendChild(b);P.male();return{weg:P.weg}}
H.wert=wert;U.mann=mann;
})(self);
