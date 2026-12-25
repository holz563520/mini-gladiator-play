// WAS DIE DATEI TUT: Mit den gefangenen Bossen reden (AT3 Schritt BG7, GEFAENGNIS_FAHRPLAN.md): self.L4KERKERREDE. Drei Teile in einer Datei:
// 1) Reine Rechnung (auch Node): antwort(o) baut ein Gespräch, karte(…) die Tatsachen, orte(…) den Verbleib seiner Waffe. Gesagt wird nur, was im Kerkerbuch (kerker.js, BG2) und in der Waffenkammer
//    (waffenkammer.js, Anfrage 'boss') steht; die Sätze kommen aus bossrede.js (BG5), dazu Knöpfe, Karte und grantige Sätze aus sprache/kerker-rede-en.json. Fehlt etwas, fällt der Satz weg.
//    · Passend zur Lage: Seine Waffe nennt er nur beim Namen, solange du sie hast; „on a wall“ nur, wenn sie dort hängt. Nachbar ist nur, wer wirklich im selben Flügel in seiner Zelle sitzt.
//    · Zorn: ab dem fünften Antippen in 25 s ist er grantig, ab dem siebten droht er, beim neunten macht er für 15 s die Augen zu und schweigt. Danach ist alles vergessen. Themenknöpfe machen ihn nicht wütend.
// 2) Kampfkern: AT3VERBANDKERN malt Verbände (blutig, dann trocken) und Narben in die Nahaufnahme, geladen von gesicht.js, sobald g.verband da ist. Rumpf unter dem Kopf, Kopf unter Hut und Maske.
// 3) Hauptkern: Zelle antippen (ludus4u:tap, kerker-zelle-<Kennung>) öffnet die Karte: sprechendes Gesicht der Originalfigur (nahaufnahme.js, gemalt im Kampfkern, Kennzeichen aus 1.0 darüber wie in
//    schuldenbuch.js), vor der Zellenwand (kulisse.js 'kerker') und hinter Gitterstäben, Satz, Knöpfe, Tatsachen. Mit Voice spricht jeder in seiner Lage (Höhe und Statur aus barde/boss-stimmen.json, BG4).
//    „Send him to the bards“ und „Back to the cell“ sind die Befehle kerkerPfahl und kerkerZelle aus BG2; dort singt er (BG9, barde/boss-auftritt.js).
// Was er schon gesagt hat, steht nur im Browser (localStorage at3-kerker-rede), nicht im Spielstand. Kein Spielzufall, keine Wirkung auf Werte.
// Kosten: nichts, solange keine Karte offen ist; dann eine Nahaufnahme (höchstens 12 Bilder je Sekunde, gemalt im Hintergrund). Notausschalter ?bg7=0, ?bg=0: die Karte aus BG3 mit seinem Gegenstand.
(function(root){
'use strict';
var KNOTEN=typeof module!=='undefined'&&module.exports,D=root.document,IMKERN=!KNOTEN&&typeof root.importScripts==='function';
var TAG=12000,FENSTER=25000,GRANTIG=5,DROHT=7,WAND=9,STUMM=15000,MERKE=48;

// ══════ 2) Kampfkern: Verbände. V = {W:[[Körperteil, Art]], heil 0|1|2} ══════
var TON=['#d8cdaa','#f0e4c3','#a89a76','#6f6450'],BLUT=['#8e3226','#c04a38'],ALT=['#8f6a4c','#a98262'],NARBE=['#dda997','#8a5648'];
function blutig(art){return art==='cut'||art==='stab'||art==='wound'}
function suche(V,k){for(var i=0;i<(V&&V.W||[]).length;i++)if(V.W[i][0]===k)return V.W[i][1];return''}
function fleck(T,x,y,b,h,V,art){if(!blutig(art))return;var F=V.heil===0?BLUT:ALT,d;for(d=-h;d<=h;d++){var w=Math.round(b*Math.sqrt(1-d*d/((h+.5)*(h+.5))));T.r(x-w,y+d,2*w+1,1,F[0])}T.r(x-b/2,y-h/2,b*.8,Math.max(1,h*.7),F[1])}
// Binde von Punkt zu Punkt: Streifen quer zur Richtung, drei Lagen
function binde(T,x0,y0,x1,y1,br){var n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));for(var i=0;i<=n;i++){var u=i/n,x=Math.round(x0+(x1-x0)*u),y=Math.round(y0+(y1-y0)*u);for(var j=-1;j<=br;j++){T.r(x,y+j,1,1,j<0||j===br?TON[3]:(j+(i>>3))%4===3?TON[2]:j%4===0?TON[1]:TON[0])}}}
function naht(T,x,y,l,s){for(var i=0;i<l;i++){T.r(x+i,y+i*s,1,2,NARBE[0]);T.r(x+i,y+i*s+2,1,1,NARBE[1]);if(i%3===1)T.r(x+i,y+i*s-1,1,4,NARBE[1])}}
var KERN={rumpf:function(T,V,yaw,wuchs){var m=80+Math.round(yaw*3),b={sumo:1.5,giant:1.3,dwarf:1.2}[wuchs]||1,h=V.heil,a;
  if((a=suche(V,'chest'))){if(h<2){binde(T,m-78*b,97,m+78*b,97,8);fleck(T,m-14,101,8,3,V,a)}else if(blutig(a))naht(T,m-22,97,15,.35)}
  [['rs',-1],['ls',1]].forEach(function(q){if(!(a=suche(V,q[0])))return;var s=q[1];if(h<2){binde(T,m+s*20*b,82,m+s*60*b,98,9);binde(T,m+s*34*b,84,m+s*42*b,104,8);fleck(T,m+s*42*b,94,6,3,V,a)}else if(blutig(a))naht(T,m+s*40*b-6,93,13,.4*s)});
  [['rua',-1],['lua',1]].forEach(function(q){if(!(a=suche(V,q[0])))return;var x=m+q[1]*66*b;if(Math.abs(x-80)>76)x=80+q[1]*72;if(h<2){binde(T,x-13,95,x+13,95,9);fleck(T,x,99,4,2,V,a)}else if(blutig(a))naht(T,x-5,97,10,.3)})},
 // m = Kopfmaße aus gesicht.js (X, Y in Kopfkoordinaten von 1.0)
 kopf:function(T,V,m){var h=V.heil,a,x,l,r;
  if((a=suche(V,'neck'))){if(h<2){l=Math.round(m.X(-15,1));r=Math.round(m.X(15,1));binde(T,l,m.Y(66),r,m.Y(67),8);fleck(T,m.X(7,1),m.Y(66)+4,4,2,V,a)}else if(blutig(a))naht(T,m.X(-9,1),m.Y(69),12,.15)}
  if((a=suche(V,'head'))){if(h<2){l=Math.round(m.X(-27,1));r=Math.round(m.X(29,1));for(x=l;x<=r;x++){var u=(x-l)/(r-l)*2-1,y=Math.round(m.Y(4)+u*u*2-u*1.5);for(var j=-1;j<=10;j++)T.r(x,y+j,1,1,j<0||j===10?TON[3]:j===3||j===6?TON[2]:j===0||j===4||j===7?TON[1]:TON[0])}
    for(x=0;x<12;x++)T.r(m.X(-19,1)+x*1.6,m.Y(5)+x*.62,2,1,TON[2]);T.r(r-1,m.Y(8),5,5,TON[3]);T.r(r,m.Y(8)+1,3,3,TON[1]);T.r(r+1,m.Y(8)+5,3,8,TON[3]);T.r(r+1,m.Y(8)+5,2,7,TON[0]);fleck(T,m.X(-12,1),m.Y(9),6,3,V,a)}
   else if(blutig(a))naht(T,m.X(-8,1),m.Y(7),13,.45)}}};
if(IMKERN){root.AT3VERBANDKERN=KERN;return}

// ══════ 1) Reine Rechnung ══════
var R=null,TX=null,LISTE={},NAMEN={};      // R = AT3BOSSREDE; LISTE: daten/beruechtigte.json je Kennung; NAMEN: {name, sie}
function hash(s){s=String(s);for(var h=0x811c9dc5,i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}
function wort(x){return typeof x==='string'&&x.trim()?x.trim():null}
function artikel(w){return(/^[aeiou]/i.test(w)?'an ':'a ')+w}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function fuelle(t,w){var ok=true,s=String(t).replace(/\{(\w+)\}/g,function(m,k,i){var v=w[k];if(v==null||v===''){ok=false;return''}return !i||/[.?!…]\s+$/.test(t.slice(0,i))?gross(String(v)):String(v)});return ok?s:null}
function texte(o){if(o.rede)R=o.rede;if(o.tx)TX=o.tx;if(o.liste)o.liste.forEach(function(b,i){LISTE[b.id]=Object.assign({nr:i},b)});if(o.namen)NAMEN=o.namen}
function name(id){return LISTE[id]?LISTE[id].name:''}
function sie(id){return !!(NAMEN[id]&&NAMEN[id][1])}
var MEIN={hand:1,vitrine:1,wand:1,kammer:1};      // hier hast du sie wirklich
function hast(w){return !!w&&!!MEIN[w.wo]}
// Eintrag für bossrede.js: Dort ist waffe der Name seiner eigenen Waffe, im Kerkerbuch die Waffenart dessen, der ihn niederschlug
function eintrag(e,w){return{id:e.id,wer:wort(e.wer),ort:wort(e.ort),waffe:hast(w)?wort(w.name):null,tage:typeof e.tage==='number'?e.tage:null,wunden:Array.isArray(e.wunden)?e.wunden:[]}}
// Sätze, die etwas behaupten, was gerade nicht stimmt
function passt(s,o){var t=s.text;if(/:paar:/.test(s.kennung)&&!o.paar)return false;if(/\bon a wall\b/i.test(t)&&!(o.w&&(o.w.wo==='wand'||o.w.wo==='vitrine')))return false;if(/^keep the\b/i.test(t)&&!hast(o.w))return false;if(/down here a lot/i.test(t)&&!(o.besuche>=4))return false;return true}
function satz(id,thema,e,lage,G,o){var X=G.slice(),i,s;for(i=0;i<40;i++){s=R.satz(id,thema,e,lage,X);if(!s||!s.text)return null;if(passt(s,o))return s;if(X[X.length-1]===s.kennung)return null;X=X.filter(function(k){return k!==s.kennung});X.push(s.kennung)}return null}
function eigene(id){return TX.eigen&&TX.eigen[id]||null}
// Aus einer eigenen Liste: erst Ungesagtes, dann das Älteste
function aus(id,art,L,w,G,saat){var K=L.map(function(t){var s=fuelle(t,w||{});return s&&{text:LISTE[id]&&id==='zahnlos'&&art!=='wand'?R.lispel(s):s,kennung:id+':'+art+':'+hash(t).toString(36)}}).filter(Boolean),F=K.filter(function(x){return G.indexOf(x.kennung)<0});
 if(F.length)return F[hash(saat)%F.length];return K.sort(function(a,b){return G.lastIndexOf(a.kennung)-G.lastIndexOf(b.kennung)})[0]||null}
// g = Gedächtnis je Boss {i:[Kennungen], b:Besuche}, Z = Zorn {t:[Zeiten], bis} (nur im Speicher)
function merk(g,k){g.i=g.i.filter(function(x){return x!==k});g.i.push(k);if(g.i.length>MERKE)g.i.splice(0,g.i.length-MERKE)}
function zorn(Z,jetzt,zaehlt){if(Z.bis&&jetzt<Z.bis)return 3;if(Z.bis){Z.bis=0;Z.t=[]}Z.t=Z.t.filter(function(t){return jetzt-t<FENSTER});if(!zaehlt)return 0;Z.t.push(jetzt);var n=Z.t.length;if(n>=WAND){Z.bis=jetzt+STUMM;return 3}return n>=DROHT?2:n>=GRANTIG?1:0}
// Wer sitzt wirklich da? L = Kerkerbuch, pfahl = bei den Barden. Nächster im selben Flügel zuerst
function nachbarn(id,L,pfahl){var b=LISTE[id];return L.filter(function(e){return e.id!==id&&LISTE[e.id]&&(pfahl||[]).indexOf(e.id)<0&&LISTE[e.id].stufe===b.stufe}).map(function(e){return e.id}).sort(function(x,y){return Math.abs(LISTE[x].nr-b.nr)-Math.abs(LISTE[y].nr-b.nr)||LISTE[x].nr-LISTE[y].nr})}
// o = {id, knopf: 'antippen'|'reden'|'kampf'|'waffe'|'nachbar'|'pfahl'|'zurueck', L, pfahl, unterwegs, w (Verbleib seiner Waffe oder null), mem: {Kennung: Gedächtnis}, Z, jetzt (ms), saat}
// → {schritte:[{id, text, kennung, erz?}], laune: 'normal'|'grantig'|'droht'|'wand', thema}
function antwort(o){var id=o.id,e0=o.L.filter(function(e){return e.id===id})[0];if(!R||!TX||!e0||!LISTE[id])return null;
 function mem(k){return o.mem[k]||(o.mem[k]={i:[],b:0})}
 var g=mem(id),k=o.knopf,tipp=k==='antippen'||k==='reden',z=zorn(o.Z,o.jetzt,tipp),saat=id+'|'+k+'|'+(o.saat||0)+'|'+g.i.length,S=[],th,s,e=eintrag(e0,o.w),lage={saat:hash(saat)},opt={w:o.w,besuche:g.b},W={waffe:o.w&&wort(o.w.name),gold:o.w&&o.w.gold>0?o.w.gold:null},f=sie(id);
 function fertig(l,t){S.forEach(function(x){if(!x.erz&&x.kennung)merk(mem(x.id),x.kennung)});return{schritte:S,laune:l,thema:t}}
 function sag(x,wer){if(x)S.push({id:wer||id,text:x.text,kennung:x.kennung});return !!x}
 if(z===3&&k!=='pfahl'&&k!=='zurueck'){s=aus(id,'wand',TX.wand,{Er:f?'She':'He',er:f?'she':'he',ihm:f?'her':'him',sein:f?'her':'his'},g.i,saat);S.push({id:id,text:s.text,kennung:s.kennung,erz:1});merk(g,s.kennung);return fertig('wand','wand')}
 if(z===1||z===2){sag(aus(id,'grantig'+z,(eigene(id)||TX.grantig)[z-1],W,g.i,saat));return fertig(z===1?'grantig':'droht','grantig')}
 if(tipp){g.b++;opt.besuche=g.b}
 var N=nachbarn(id,o.L,o.pfahl);
 if(k==='waffe'){th='waffe';if(o.w&&!eigene(id)&&(o.w.wo==='verkauft'||o.w.wo==='stand')){var L=TX[o.w.wo],x=aus(id,o.w.wo,L,W,g.i,saat);if(x&&g.i.indexOf(x.kennung)<0)sag(x)}if(!S.length)sag(satz(id,'waffe',e,lage,g.i,opt))}
 else if(k==='nachbar'){th='nachbar';var P=R.kenntSich(id).filter(function(q){return N.indexOf(q)>=0}),p=P.filter(function(q){return R.paar(id,q).some(function(r){return mem(r.id).i.indexOf(r.kennung)<0})})[0];
  if(p){R.paar(id,p).forEach(function(r){S.push({id:r.id,text:r.text,kennung:r.kennung})})}
  else if(!N.length&&o.L.length===1&&!(o.unterwegs||[]).length&&!eigene(id))sag(aus(id,'allein',TX.allein,W,g.i,saat));
  else{if(N.length)lage.nachbar=N[hash(saat+'n')%Math.min(2,N.length)];sag(satz(id,'nachbar',e,lage,g.i,opt))}}
 else if(k==='kampf'||k==='pfahl'||k==='zurueck'){th=k;sag(satz(id,k,e,lage,g.i,opt))}
 else{th=hash(saat+'t')%3===0?'zelle':'reden';sag(satz(id,th,e,lage,g.i,opt));
  if(N.length&&hash(saat+'z')%4===0){var q=N[0],eq=o.L.filter(function(y){return y.id===q})[0];sag(satz(q,'nachbar',eintrag(eq,null),{saat:lage.saat,nachbar:id},mem(q).i,{besuche:0}),q)}}      // der Nachbar mischt sich ein
 if(!S.length)sag(satz(id,'reden',e,lage,g.i,opt));return fertig('normal',th)}

// ── Tatsachen der Karte ──
function orte(id,w){var A=TX.wo,b=LISTE[id],i,s=null,n;if(!w||!A[w.wo])return null;n=wort(w.name)||fuelle(A.sein[sie(id)?1:0],{waffe:TX.arten&&TX.arten[b.waffe]||'weapon'});
 for(i=0;i<A[w.wo].length&&s==null;i++)s=fuelle(A[w.wo][i],{wer:wort(w.wer),tag:typeof w.tag==='number'?w.tag+1:null,gold:w.gold>0?w.gold:null});if(s==null)return null;return n+', '+s+(w.ruhe&&w.wo!=='hand'?' '+A.ruhe:'')}
function karte(e,w){var K=TX.karte,b=LISTE[e.id],T=[],x,W;if(e.tick>0)T.push(fuelle(K.tag,{tag:Math.floor(e.tick/TAG)+1}));if((x=wort(e.ort)))T.push(fuelle(K.ort,{ort:x}));if((x=wort(e.wer)))T.push(fuelle(K.wer,{wer:x}));if((x=TX.arten&&TX.arten[e.waffe]))T.push(fuelle(K.womit,{womit:artikel(x)}));
 W=(Array.isArray(e.wunden)?e.wunden:[]).map(function(q){return q&&K.art[q[1]]&&TX.teile[q[0]]?fuelle(K.art[q[1]],{teil:TX.teile[q[0]]}):null}).filter(Boolean);
 return{name:b.name,stufe:b.stufe,bande:fuelle(K.bande,{bande:b.bande}),gefangen:T.length?gross(T.join(', '))+'.':K.nichts,waffe:orte(e.id,w),wunden:W.length?fuelle(K.heil[e.heil===0||e.heil===1?e.heil:2],{L:gross(W.join(', '))}):null}}

// ── Stimme: Höhe und Rachen des Bosses (BG4), Klang nach seiner Rolle, Werte wie die englischen Stimmen in stimme-en.js ──
var KLANG={rauh:{range:6.5,speed:1,oq:.45,tilt:.6,breath:.08,rough:.18,creak:.3,growl:.28,slur:.18,lively:1.1,presence:.6},tief:{range:6,speed:.92,oq:.5,tilt:.52,breath:.1,rough:.14,creak:.45,growl:.12,slur:.1,lively:.9,presence:.6},hell:{range:11,speed:1.05,oq:.56,tilt:.62,breath:.1,rough:.04,creak:.04,slur:.1,lively:1.15},
 schrill:{range:14,speed:1.04,oq:.56,tilt:.64,breath:.12,rough:.1,creak:.1,shake:.12,nasal:.12,wild:.4,lively:1.3,slur:.08},fein:{range:7,speed:1.05,oq:.5,tilt:.66,breath:.06,rough:.03,creak:.12,nasal:.18,slur:.04,lively:.95,presence:.65},ruhig:{range:8.5,speed:.94,oq:.54,tilt:.56,breath:.14,rough:.05,creak:.3,slur:.1,lively:.95},frau:{range:11,speed:1.02,oq:.62,tilt:.52,breath:.18,rough:.02,creak:.02,slur:.08,lively:1.15,air:.1}};
var ROLLE={schmied:'rauh',wirt:'rauh',hauptmann:'tief',richter:'tief',moderator:'ruhig',erzaehler:'ruhig',priester:'ruhig',rekrut:'hell',spaeher:'hell',orontes:'schrill',schreiber:'fein'};
function stimme(b,frau){if(!b||!(b.pitch>0))return'erzaehler';var k=KLANG[frau?'frau':ROLLE[b.role]||'ruhig'],v={style:undefined,presence:undefined,comp:undefined,air:undefined,fx:undefined,growl:undefined,nasal:undefined,wild:undefined,tvar:undefined,accent:undefined,shake:0,room:.16},n;for(n in k)v[n]=k[n];
 v.pitch=Math.max(62,b.pitch);v.size=frau?Math.min(.96,b.size):Math.min(1.24,b.size);if(b.power==='soft'){v.breath+=.16;v.speed*=.92}if(b.power==='strong')v.presence=.75;return v}

var P={texte:texte,antwort:antwort,karte:karte,orte:orte,nachbarn:nachbarn,passt:passt,eintrag:eintrag,stimme:stimme,zorn:zorn,sie:sie,KERN:KERN,GRANTIG:GRANTIG,DROHT:DROHT,WAND:WAND,STUMM:STUMM,FENSTER:FENSTER};
if(KNOTEN){module.exports=P;return}

// ══════ 3) Hauptkern ══════
var U=root.L4U,X=root.L4KERKER,F=root.L4KERKERLEUTE;if(!U||!X||!F||!D||/[?&]bg7?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),AT3=BASIS+'../../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',Q=V?'?v='+V:'';
var AKT=null,WACHT=0,ZORN={},GED=null,STIMMEN=null,DA=null,FIG={},ALTW={},MESS={gespraeche:0,fehler:'',satz:'',bilder:0},UHR=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function jetzt(){return UHR?UHR():Date.now()}
function fehler(e){MESS.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('BG7:',e)}
function S(){return root.AT3SPIEL||{}}
function kern(){var A=S();return A.kern&&A.kern()||null}
var LADER={};function skript(n,glob){if(root[glob])return Promise.resolve(root[glob]);return LADER[n]||(LADER[n]=new Promise(function(ok,no){var s=D.createElement('script');s.src=AT3+n+Q;s.onload=function(){root[glob]?ok(root[glob]):no(new Error(n))};s.onerror=function(){delete LADER[n];no(new Error(n))};D.head.appendChild(s)}))}
function holen(f){return root.fetch(AT3+f+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
// Texte, Namen, Stimmen: erst wenn der Kerker aufgeht, damit die erste Karte gleich spricht
var LADE=null;function laden(){return LADE||(LADE=Promise.all([skript('bossrede.js','AT3BOSSREDE').then(function(B){return B.laden().then(function(ok){if(!ok)throw new Error('bossrede');return B})}),holen('sprache/kerker-rede-en.json'),holen('daten/beruechtigte.json'),holen('ludus/unten/kerker-leute.json'),holen('sprache/bossrede-en.json'),holen('sprache/geister-en.json'),holen('barde/boss-stimmen.json').catch(function(){return{}})]).then(function(a){
 DA=a[2];a[1].teile=a[4].teile;a[1].arten=a[5].waffen;texte({rede:a[0],tx:a[1],liste:DA.liste,namen:a[3].w});STIMMEN=a[6];return true}).catch(function(e){LADE=null;throw e}))}
function ged(){if(GED)return GED;GED={};try{var x=JSON.parse(root.localStorage.getItem('at3-kerker-rede')||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))Object.keys(x).forEach(function(k){var g=x[k];if(LISTE[k]&&g&&Array.isArray(g.i))GED[k]={i:g.i.filter(function(s){return typeof s==='string'}).slice(-MERKE),b:g.b|0}})}catch(e){}return GED}
function sichern(){try{root.localStorage.setItem('at3-kerker-rede',JSON.stringify(GED))}catch(e){}}

// ── Buch: was der Kerker gerade zeigt (auch wenn ein Werkzeug ihn gestellt hat) ──
function buch(){var k=kern(),Z=k&&k.zustand&&k.zustand.kerker;return P._buch||(Z&&Array.isArray(Z.L)?Z:null)}
function drin(d){var w=d.unterwegs||[];return d.L.filter(function(e){return LISTE[e.id]&&w.indexOf(e.id)<0})}
function waffeHolen(id){var k=kern();if(P._waffe)return Promise.resolve(P._waffe(id));if(!k||!k.glaDaten)return Promise.resolve(null);return k.glaDaten({kammer:{was:'boss',id:id,namen:LISTE[id].waffen}}).catch(function(){return null})}

// ── Figur und Gesicht ──
function quelle(){var A=S().anschluss||S().lf&&S().lf.anschluss;if(A){var v=S().lf&&S().lf.V||V;return function(w){return A().then(function(k){return k.nahbild(w,'',v)})}}return root.AT3Kampf&&root.AT3Kampf.nahbild?function(w){return root.AT3Kampf.nahbild(w,AT3,V)}:null}
// Zeichnungen aus 1.0 in einem eigenen leeren MG, wie in schuldenbuch.js (nichts davon meldet sich im Spiel an)
function alt(st){return ALTW[st]||(ALTW[st]=['outside-notorious','relics','relic-masks','bosses-'+st].reduce(function(p,f){return p.then(function(W){return root.fetch(AT3+'../'+f+'.js'+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.text()}).then(function(s){new Function('window','document','MG',s)(W,D,W.MG);return W})})},Promise.resolve({MG:{weaponDefs:[]},crypto:root.crypto})).catch(function(e){delete ALTW[st];throw e}))}
function figur(id){return FIG[id]||(FIG[id]=Promise.all([skript('stadtfigur.js','AT3STADTFIGUR'),skript('beruechtigte.js','AT3BERUECHTIGT'),skript('nahaufnahme.js','AT3NAH').then(function(N){return N.gesten()}),alt(LISTE[id].stufe)]).then(function(r){
 var e=LISTE[id],B={id:e.id,stufe:e.stufe,name:e.name,def:e.waffe,waffe:e.waffen[0],vor:5,fq:0,figur:e.figur,T:DA.stufen[e.stufe],staerken:e.staerken,koerper:e.koerper,fehlt:e.fehlt,ohneHelm:1,einhand:e.einhand},g=root.AT3BERUECHTIGT.kaempfer(B,{id:0},{id:0,name:''},root.AT3STADTFIGUR).g,k;
 g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};k=root.AT3GESICHT?root.AT3GESICHT.knapp(g,[]):null;if(!k)throw new Error('gesicht.js');k.id='bg7-'+id;var M=r[3].MG;r[3].DebtNotorious.registerFace(g);return{g:k,voll:g,male:M.faceOverlays&&M.faceOverlays[g.id],farbe:((r[3].DebtNotorious.typeOf(g)||{}).relic||{}).art==='paint'||id==='verbrannt'}}).catch(function(e){delete FIG[id];throw e}))}
// Kennzeichen über das fertige Gesicht (Hut und Maske also auch über den Verband), davor die Gitterstäbe
function darueber(f,w,b){var c=new root.OffscreenCanvas(320,208),k=c.getContext('2d'),p=w.ge?root.AT3GESICHT.pose(w.ge,w.t||0):{yaw:0,sink:0,tilt:0},ya=Math.round(((w.yaw||0)+(p.yaw||0))*4),si=p.sink||0;k.imageSmoothingEnabled=false;k.drawImage(b,0,0);b.close();
 if(f.male){k.save();if(p.tilt){k.translate(160,(70+si)*2);k.rotate(p.tilt);k.translate(-160,-(70+si)*2)}if(f.farbe&&f.g.verband&&f.g.verband.heil<2&&suche(f.g.verband,'head')){k.beginPath();k.rect(-40,(24+si)*2,400,400);k.clip()}      // Farbe und Brandnarben auf der Haut liegen unter dem Verband, nicht darauf
  f.male(k,{s:2,to:function(x,y){return{x:(80+x+ya)*2,y:(70+y+si)*2}}},w.t||0,{g:f.voll,mood:w.mood||'calm',yaw:w.yaw||0,talk:w.talk||0});k.restore()}
 [18,290].forEach(function(x){[[0,12,'#101114'],[2,8,'#3c3d45'],[2,3,'#6e7079'],[3,1,'#a3a6af']].forEach(function(s){k.fillStyle=s[2];k.fillRect(x-6+s[0],0,s[1],208)})});[[0,8,'#101114'],[2,4,'#3c3d45'],[2,1,'#8b8d96']].forEach(function(s){k.fillStyle=s[2];k.fillRect(0,196+s[0],320,s[1])});
 MESS.bilder++;return c.transferToImageBitmap()}
var MUT=['confident','grin','calm','determined'];
function mimik(a,w){var h=a.e.heil,l=a.laune,s=w.t||0,ich=a.spricht;if(l==='droht')return s%3<1.1&&!ich?'pain':'determined';if(l==='grantig')return'determined';if(!ich)return h===0&&s%6<2.4?'pain':a.hoert?'determined':'calm';
 if(a.thema==='kampf')return h===0?'nervous':'determined';if(a.thema==='waffe')return a.w&&!hast(a.w)?'plead':'calm';if(a.thema==='nachbar')return'confident';return MUT[hash(a.id)%4]}

// ── Karte ──
function stil(){if(D.getElementById('bg7Stil'))return;var s=D.createElement('style');s.id='bg7Stil';s.textContent='#ludus4 .l4karte.bg7{max-height:calc(100% - 16px);overflow:auto;padding-right:10px;box-sizing:border-box}#ludus4 .bg7 .bg7Kopf{margin:0 38px 4px 0;line-height:1.2}#ludus4 .bg7 .bg7Kopf img{width:15px;height:15px;image-rendering:pixelated;vertical-align:-2px;margin-left:1px}#ludus4 .bg7 .bg7Kopf span{font-size:.86em}'+
 '#ludus4 .bg7Rede{display:flex;gap:9px;align-items:flex-start;margin:0 0 6px}#ludus4 .bg7Nah{flex:none;display:block;width:47%;max-width:196px;padding:0;border:2px solid #3b2a1e;background:#15110e;cursor:pointer}#ludus4 .bg7Nah canvas{display:block;width:100%;height:auto;image-rendering:pixelated}#ludus4 .bg7Text{flex:1;min-width:0;min-height:7.3em;font-size:.92em;line-height:1.2}'+
 '#ludus4 .bg7Text b{display:block;font-size:.86em;color:var(--tinte2)}#ludus4 .bg7Text b:empty{display:none}#ludus4 .bg7Text p{margin:0;font-style:italic;overflow-wrap:break-word}#ludus4 .bg7Text p.erz{font-style:normal}#ludus4 .bg7Text .kommt{opacity:.25}#ludus4 .bg7Text p:not(.erz):not(:empty)::before{content:"“"}#ludus4 .bg7Text p:not(.erz):not(:empty)::after{content:"”"}#ludus4 .bg7Knoepfe{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin:0 0 6px}#ludus4 .bg7Knoepfe .knopf{margin:0;grid-column:span 2;padding:7px 2px;font-size:.88em;min-width:0;min-height:38px;line-height:1.05}#ludus4 .bg7Knoepfe .knopf:nth-child(n+4){grid-column:span 3}#ludus4 .bg7Knoepfe .knopf:only-child{grid-column:span 6}'+
 '#ludus4 .bg7 dl{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;margin:0;font-size:.84em;line-height:1.2}#ludus4 .bg7 dt{color:var(--tinte2)}#ludus4 .bg7 dd{margin:0}@media (max-width:360px){#ludus4 .l4karte.bg7{left:2px;right:2px;bottom:2px;max-height:calc(100% - 4px);padding:4px 6px 5px 7px}#ludus4 .bg7 .bg7Kopf{margin-bottom:2px;font-size:.9em;line-height:1.1}#ludus4 .bg7Rede{gap:6px;margin-bottom:4px}#ludus4 .bg7Nah{width:41%}#ludus4 .bg7Text{font-size:.79em;line-height:1.14;min-height:7em}#ludus4 .bg7Knoepfe{gap:3px;margin-bottom:4px}#ludus4 .bg7Knoepfe .knopf{font-size:.76em;padding:4px 1px;min-height:32px}#ludus4 .bg7 dl{font-size:.74em;line-height:1.12;gap:1px 5px}}';D.head.appendChild(s)}
function el(){return D.querySelector('#ludus4 .l4u .l4karte')}
function offen(){var k=el();return !!AKT&&!!k&&!k.hidden&&k.classList.contains('bg7')&&k.dataset.id==='kerker-zelle-'+AKT.id}
function stimmeAn(){var A=S(),s=A.stimme&&A.stimme();return s&&s.istAn&&s.istAn()?s:null}
function stoppNah(){var N=root.AT3NAH,z=N&&N.zustand();if(z&&AKT&&z.id==='bg7-'+AKT.id)N.stopp()}
function schweig(){var s=stimmeAn(),l=s&&s.lage&&s.lage();if(l&&AKT&&l.text===AKT.satz)s.still()}
function zu(){if(!AKT)return;clearTimeout(AKT.uhr);schweig();stoppNah();var k=el();AKT=null;clearInterval(WACHT);WACHT=0;if(k)k.classList.remove('bg7')}
function wachen(){if(!WACHT)WACHT=setInterval(function(){if(AKT&&!offen())zu()},250)}
function tatsachen(a){var K=karte(a.e,a.w),T=TX.karte;return '<dl><dt>'+esc(T.gefangen)+'</dt><dd>'+esc(K.gefangen)+'</dd>'+(K.waffe?'<dt>'+esc(T.waffe)+'</dt><dd class="bg7Waffe">'+esc(K.waffe)+'</dd>':'')+(K.wunden?'<dt>'+esc(T.wunden)+'</dt><dd>'+esc(K.wunden)+'</dd>':'')+'</dl>'}
function bauen(a){var k=el(),b=LISTE[a.id],T=TX.knopf,h='',i,f=sie(a.id)?1:0;if(!k)return false;stil();for(i=0;i<b.stufe;i++)h+='<img src="'+AT3+'kampfwahl/schaedel.png'+Q+'" alt="">';
 k.className='l4karte bg7';k.dataset.id='kerker-zelle-'+a.id;
 k.innerHTML='<button class="l4zu" aria-label="Close">×</button><p class="bg7Kopf"><b>'+esc(b.name)+'</b> <i role="img" aria-label="'+esc(fuelle(TX.karte.schaedel,{n:b.stufe}))+'">'+h+'</i><br><span>'+esc(gross(karte(a.e,null).bande))+'</span></p>'+
  (a.fort?'<div class="bg7Rede"><div class="bg7Text"><b></b><p aria-live="polite"></p></div></div>':'<div class="bg7Rede"><button type="button" class="bg7Nah" aria-label="'+esc(T.nah)+'"><canvas width="320" height="208"></canvas></button><div class="bg7Text"><b></b><p aria-live="polite"></p></div></div>')+
  '<div class="bg7Knoepfe">'+(a.fort?[['zelle',T.zelle]]:[['reden',T.reden],['kampf',T.kampf],['waffe',T.waffe],['nachbar',T.nachbar]].concat(kern()&&kern().befehl?[['pfahl',T.pfahl[f]]]:[])).map(function(q){return '<button type="button" class="knopf klein" data-bg7="'+q[0]+'">'+esc(q[1])+'</button>'}).join('')+'</div><div class="bg7Fakten">'+tatsachen(a)+'</div>';
 k.hidden=false;k.scrollTop=0;var n=k.querySelector('.bg7Nah');if(n)n.onclick=function(){rede('antippen')};Array.prototype.forEach.call(k.querySelectorAll('[data-bg7]'),function(x){x.onclick=function(){druck(x.dataset.bg7)}});return true}
function fakten(){var k=offen()&&el().querySelector('.bg7Fakten');if(k)k.innerHTML=tatsachen(AKT)}

// ── Reden: ein Gespräch hat einen oder mehrere Schritte (Nachbarn antworten); jeder Schritt wartet, bis der vorige gesagt ist ──
function rede(knopf){var a=AKT,d=buch();if(!a||!d||a.fort&&knopf!=='pfahl')return;var r=antwort({id:a.id,knopf:knopf,L:drin(d),pfahl:d.pfahl,unterwegs:d.unterwegs,w:a.w,mem:ged(),Z:ZORN[a.id]||(ZORN[a.id]={t:[]}),jetzt:jetzt(),saat:Math.floor(jetzt()/1000)});if(!r||!r.schritte.length)return;
 sichern();MESS.gespraeche++;clearTimeout(a.uhr);a.r=r;a.laune=r.laune;a.thema=r.thema;schritt(a,0)}
function schritt(a,i){if(AKT!==a||!offen())return;var s=a.r.schritte[i],k=el(),p=k.querySelector('.bg7Text p'),wer=k.querySelector('.bg7Text b'),ich=s.id===a.id&&!s.erz,St=stimmeAn(),lauf=a.lauf=(a.lauf|0)+1,t0=root.performance.now(),Nz=root.AT3NAH&&root.AT3NAH.zustand();if(Nz&&(ich||Nz.spricht||s.erz))stoppNah();      // zuerst anhalten: Die Nahaufnahme schreibt sonst noch in den alten Satz
 a.satz=MESS.satz=s.text;a.spricht=ich;a.hoert=!ich&&!s.erz;wer.textContent=a.r.schritte.length>1?name(s.id)+':':'';p.className=s.erz?'erz':'';p.textContent=s.text;if((!ich||a.fort)&&!s.erz&&root.L4TONSCHRIFT)root.L4TONSCHRIFT.zeig(p,s.text);if(St){      // SPR7: auch der Nachbar hat seinen Tonfall
  if(s.erz)St.sag(s.text);else St.sag(s.text,{stimme:stimme(STIMMEN[s.id],sie(s.id))})}
 if(!a.fort)gesicht(a,s,ich,lauf,p);
 if(!a.r.schritte[i+1])return;var N=root.AT3NAH,lang=s.text.length*58+1500,gehoert=false;(function warte(){a.uhr=setTimeout(function(){if(AKT!==a||a.lauf!==lauf)return;var t=root.performance.now()-t0,St2=stimmeAn(),l=St2&&St2.lage&&St2.lage();if(l&&l.text===s.text)gehoert=true;if(t<(N?N.plan(s.text).ende+1500:lang)||l&&l.text===s.text||St2&&!gehoert&&t<9000)return warte();schritt(a,i+1)},200)})()}
function gesicht(a,s,ich,lauf,p){var q=quelle(),k=el(),n=k.querySelector('.bg7Nah'),cv=n&&n.querySelector('canvas');if(!q||!cv){if(n)n.hidden=true;return}
 var N0=root.AT3NAH,z=N0&&N0.zustand();if(!ich&&z&&z.id==='bg7-'+a.id&&z.bilder){if(z.spricht)stoppNah();else return}      // er hört zu: das Gesicht läuft einfach weiter
 Promise.all([skript('nahaufnahme.js','AT3NAH'),figur(a.id)]).then(function(r){if(AKT!==a||a.lauf!==lauf||!offen())return;var N=r[0],f=r[1],alt0=a.bilder?D.createElement('canvas'):null;if(N.AUS){n.hidden=true;return}
  if(alt0){alt0.width=cv.width;alt0.height=cv.height;alt0.getContext('2d').drawImage(cv,0,0)}
  f.g.verband=a.e.wunden&&a.e.wunden.length?{W:a.e.wunden,heil:a.e.heil===0||a.e.heil===1?a.e.heil:2}:undefined;if(ich)p.textContent='';
  N.zeige({cv:cv,satz:ich?p:null,text:ich?s.text:'',g:f.g,p:{zug:hash(a.id)%16},wesen:{hand:'',verletzt:a.e.heil<2&&(a.e.wunden||[]).length>0,muede:a.e.heil===0,feige:false,aggressiv:a.laune!=='normal'},ku:function(){return'kerker'},
   fertig:function(){a.bilder=1},fehler:function(x){fehler(x);if(AKT===a&&offen()){n.hidden=true;if(a.satz===s.text&&ich)p.textContent=s.text}},
   bild:function(w){var St=stimmeAn(),l=St&&St.lage&&St.lage();if(l&&a.spricht&&l.text===a.satz)w.talk=l.mund;else if(!a.spricht)w.talk=0;w.mood=a.laune==='wand'?'out':mimik(a,w);if(a.laune==='wand'){w.yaw*=.3;w.talk=0;delete w.ge}
    if(w.ge&&root.AT3GESICHT.pose(w.ge,w.t||0).hand)delete w.ge;return q(w).then(function(r){if(r&&r.bild)r.bild=darueber(f,w,r.bild);return r})}});
  if(alt0)cv.getContext('2d').drawImage(alt0,0,0)}).catch(function(x){fehler(x);if(AKT===a&&offen()){n.hidden=true;p.textContent=a.satz}})}

function druck(k){var a=AKT,K=kern();if(!a)return;if(k==='pfahl'){if(!K)return;a.will='pfahl';K.befehl('kerkerPfahl',{id:a.id});return}if(k==='zelle'){if(!K)return;a.will='zurueck';K.befehl('kerkerZelle',{id:a.id});return}
 if(k==='waffe'){waffeHolen(a.id).then(function(w){if(AKT!==a)return;a.w=w;fakten();rede('waffe')});return}rede(k)}
function oeffnen(id,will){var d=buch(),e=d&&drin(d).filter(function(x){return x.id===id})[0];if(!e)return false;zu();var a=AKT={id:id,e:e,w:null,fort:(d.pfahl||[]).indexOf(id)>=0,laune:'normal',thema:'reden'};if(!bauen(a)){AKT=null;return false}wachen();
 waffeHolen(id).then(function(w){if(AKT!==a||!offen())return;a.w=w;fakten();if(!a.fort)rede(will||'antippen');else if(will)rede(will);else{var p=el().querySelector('.bg7Text p');p.className='erz';p.textContent=TX.draussen[hash(id+Math.floor(jetzt()/60000))%TX.draussen.length]}}).catch(fehler);return true}
root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{},m=/^kerker-zelle-([a-z]+)$/.exec(d.id||'');if(d.karte!=='kerker'||!m)return;var id=m[1],z=X.zelle(id);if(!z||!z.belegt)return;
 if(AKT&&AKT.id===id&&offen()){if(ev.preventDefault)ev.preventDefault();rede('antippen');return}
 if(TX&&R){if(oeffnen(id)&&ev.preventDefault)ev.preventDefault();return}laden().then(function(){var k=el();if(k&&!k.hidden&&k.dataset.id===d.id&&U.offen()==='kerker')oeffnen(id)}).catch(fehler)});
// Neues aus dem Kerkerbuch: hin zu den Barden, zurück in die Zelle, neuer Tag
root.addEventListener('at3:kerker',function(){var a=AKT,d=buch();if(!a||!offen()||!d)return;var e=drin(d).filter(function(x){return x.id===a.id})[0],fort=(d.pfahl||[]).indexOf(a.id)>=0;if(!e){zu();return}if(fort!==a.fort){oeffnen(a.id,a.will);return}a.e=e;fakten()});
root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id==='kerker')laden().catch(fehler)});
root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='kerker'){zu();FIG={};ZORN={}}});

P.laden=laden;P.oeffnen=oeffnen;P.rede=rede;P.mess=MESS;P.figur=figur;P._darueber=darueber;P._quelle=quelle;P.uhr=function(f){UHR=f};P.vergiss=function(){GED={};ZORN={};sichern()};
P.stand=function(){return AKT?{id:AKT.id,laune:AKT.laune,thema:AKT.thema,satz:AKT.satz,fort:AKT.fort,w:AKT.w,schritte:AKT.r?AKT.r.schritte.length:0,offen:offen()}:null};
root.L4KERKERREDE=P;
})(typeof self!=='undefined'?self:this);
