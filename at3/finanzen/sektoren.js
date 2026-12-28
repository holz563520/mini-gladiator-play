// WAS DIE DATEI TUT: FI2 (FINANZEN_FAHRPLAN.md): The Trades (Geldfluss, Rest je Sektor), Seite eines Sektors und Cut or Feed, angehängt an L4FINANZBUCH.seiten (finanzen/buch.js).
// · Vier Schaubilder: Geldfluss (Breite = Gold), Balken mit Nulllinie, Doppelbalken gegen den Zeitraum davor, Treppe bis zur Rückzahlung. Alle Zahlen aus AT3FINANZRAT.sektoren und .fluss, Räte aus AT3FINANZTIPP.rat (FI12).
// · Geldfluss: höchstens fünf Ströme links, vier rechts, keiner dünner als drei Punkte; Zahlen stehen immer dabei, Beschriftungen weichen einander aus. Kennungen neben Sektoren und Quellen: klein = Small change, truhe = From the chest, bleibt = Kept (wie in finanzrat.js).
(function(root){
'use strict';
var API=root.L4FINANZBUCH;if(!API)return;
var ART={klein:'small',truhe:'fromChest',bleibt:'kept'};
function wer(S,id){var a=ART[id];return a?S.T[a]:S.D.texte.sektoren[id]?S.D.texte.sektoren[id][0]:S.name(id)}
function weich(t){return t*t*(3-2*t)}
// ── Geldfluss ──
function fluss(S,F){var W=360,z=S.z,o='',L=F.links.filter(function(e){return e.gold>0}),R=F.rechts.filter(function(e){return e.gold>0}),su=L.reduce(function(s,e){return s+e.gold},0),MIN=3,ZE=36,H,mitte;
 if(!su)return'<p style="margin-top:6px">'+S.T.nothingIn+'</p>';
 var breit=function(A,h){var frei=h-A.length*MIN;return A.map(function(e){return MIN+frei*e.gold/su})};mitte=Math.max(120,Math.min(168,96+L.length*14));
 // Beschriftung braucht je Strom eine Zeile von 34 Punkten (Name und Zahl); dünne Ströme rücken auseinander
 var stell=function(A,B){var y=0,P=[];A.forEach(function(e,i){var p=Math.max(B[i],ZE);P.push({y:y+(p-B[i])/2,h:B[i],m:y+p/2});y+=p+5});P.hoch=y-5;return P};
 var BL=breit(L,mitte),BR=breit(R,mitte),PL=stell(L,BL),PR=stell(R,BR);H=Math.max(PL.hoch,PR.hoch,mitte+30)+6;var dl=(H-PL.hoch)/2,dr=(H-PR.hoch)/2,ty=Math.round((H-mitte)/2/2)*2,KX=162,KB=40,x1=104,x2=262;
 var TON=['#a8661f','#c08a4a','#8f5316','#cf9c5c','#b57430'],TOA=['#1f5f94','#3f7fb2','#174a75','#5a94c4'];
 var strom=function(xa,xb,ya,yb,h,f){var s='',n=Math.round((xb-xa)/4);for(var q=0;q<n;q++){var y=Math.round((ya+(yb-ya)*weich(q/(n-1)))/2)*2;s+='<rect x="'+(xa+q*4)+'" y="'+y+'" width="4" height="'+Math.max(MIN,Math.round(h))+'"/>';}
  var g='<g class="q"><g fill="'+f+'">'+s+'</g>';if(h>7){var m='';for(q=0;q<n;q++){y=Math.round((ya+(yb-ya)*weich(q/(n-1)))/2)*2;m+='<rect x="'+(xa+q*4)+'" y="'+y+'" width="4" height="2" fill="#ffe48a" opacity=".45"/><rect x="'+(xa+q*4)+'" y="'+(y+Math.round(h)-2)+'" width="4" height="2" fill="#24140a" opacity=".3"/>'}
   // Münzen treiben im Strom: feste Punkte, nichts bewegt sich hinter Text
   for(var k=0;k<h*n/70;k++){var u=(k*.37+.13)%1,v=(k*.61+.2)%1;q=Math.floor(u*(n-1));y=Math.round((ya+(yb-ya)*weich(q/(n-1)))/2)*2+3+Math.round(v*(h-9)/2)*2;m+='<rect x="'+(xa+q*4)+'" y="'+y+'" width="4" height="3" fill="#ffe48a" opacity=".6"/><rect x="'+(xa+q*4)+'" y="'+(y+3)+'" width="4" height="1" fill="#24140a" opacity=".35"/>'}g+=m}return g+'</g>'};
 var y=ty;L.forEach(function(e,i){var p=PL[i],f=ART[e.id]==='fromChest'?'#7a5a3a':TON[i%5];o+=strom(x1,KX,p.y+dl,y,BL[i],f)+'<rect x="'+(x1-5)+'" y="'+Math.round(p.y+dl)+'" width="5" height="'+Math.max(MIN,Math.round(BL[i]))+'" fill="#24140a"/><text class="d" x="0" y="'+(p.m+dl-2)+'">'+S.esc(wer(S,e.id))+'</text><text x="0" y="'+(p.m+dl+14)+'">'+z(e.gold)+'</text>';y+=BL[i]});
 y=ty;R.forEach(function(e,i){var p=PR[i],k=ART[e.id]==='kept',f=k?'#6d7a2a':TOA[i%4];o+=strom(KX+KB,x2,y,p.y+dr,BR[i],f)+'<rect x="'+x2+'" y="'+Math.round(p.y+dr)+'" width="5" height="'+Math.max(MIN,Math.round(BR[i]))+'" fill="#24140a"/><text class="'+(k?'f':'d')+'" x="'+(x2+11)+'" y="'+(p.m+dr-2)+'">'+S.esc(wer(S,e.id))+'</text><text x="'+(x2+11)+'" y="'+(p.m+dr+14)+'">'+z(e.gold)+'</text>';y+=BR[i]});
 // die Truhe in der Mitte: Bohlen, Eisenbänder, Schloss, oben quillt es heraus
 var t='<rect x="'+(KX-3)+'" y="'+(ty-9)+'" width="'+(KB+6)+'" height="'+(mitte+14)+'" fill="#24140a"/>';for(var i=0;i<4;i++)t+='<rect x="'+(KX+i*KB/4)+'" y="'+(ty-6)+'" width="'+(KB/4-1)+'" height="'+(mitte+8)+'" fill="'+['#6d4a2a','#83603a','#75502e','#5d3f23'][i]+'"/>';for(i=0;i<16;i++)t+='<rect x="'+(KX+2+(i*13%34))+'" y="'+(ty+4+(i*29%(mitte-14)))+'" width="2" height="'+(5+i%3*3)+'" fill="'+(i%2?'#4e331b':'#a07c4c')+'"/>';
 [ty+8,ty+mitte-16].forEach(function(b){t+='<rect x="'+(KX-3)+'" y="'+b+'" width="'+(KB+6)+'" height="9" fill="#24140a"/><rect x="'+(KX-1)+'" y="'+(b+1)+'" width="'+(KB+2)+'" height="6" fill="#77797a"/><rect x="'+(KX-1)+'" y="'+(b+1)+'" width="'+(KB+2)+'" height="2" fill="#c9c9bb"/>'});
 var sy=ty+mitte/2-13;t+='<rect x="'+(KX+9)+'" y="'+sy+'" width="22" height="26" fill="#24140a"/><rect x="'+(KX+11)+'" y="'+(sy+2)+'" width="18" height="22" fill="#d8b04a"/><rect x="'+(KX+11)+'" y="'+(sy+2)+'" width="18" height="3" fill="#ffe48a"/><rect x="'+(KX+17)+'" y="'+(sy+8)+'" width="6" height="6" fill="#24140a"/><rect x="'+(KX+19)+'" y="'+(sy+13)+'" width="2" height="6" fill="#24140a"/>';
 for(i=0;i<7;i++)t+='<rect x="'+(KX-1+i*6)+'" y="'+(ty-14-(i*5%3)*3)+'" width="9" height="8" fill="#24140a"/><rect x="'+(KX+i*6)+'" y="'+(ty-13-(i*5%3)*3)+'" width="7" height="3" fill="#ffe48a"/><rect x="'+(KX+i*6)+'" y="'+(ty-10-(i*5%3)*3)+'" width="7" height="3" fill="#c8922c"/>';
 return'<svg class="fi-bild" viewBox="0 0 '+W+' '+Math.ceil(H)+'" aria-hidden="true">'+o+t+'</svg>'+S.tabelle([S.T.source,S.T.gold],L.map(function(e){return[S.T['in']+': '+wer(S,e.id),z(e.gold)]}).concat(R.map(function(e){return[(ART[e.id]==='kept'?'':S.T.out+': ')+wer(S,e.id),z(e.gold)]})))}
// ── Treppe: Gold unter null, bis es sich trägt ──
function treppe(S,tp,ab,wort){var W=340,H=104,li=38,P=tp,d0=P[0][0],d1=Math.max(1,P[P.length-1][0]-d0),lo=Math.min.apply(0,P.map(function(e){return e[1]}).concat([0])),hi=Math.max.apply(0,P.map(function(e){return e[1]}).concat([1])),x=function(d){return Math.round((li+(W-li-8)*(d-d0)/d1)/2)*2},y=function(v){return Math.round((8+(hi-v)/(hi-lo)*(H-36))/2)*2},o='',n=y(0);
 for(var i=0;i<P.length-1;i++){var a=x(P[i][0]),e=x(P[i+1][0]),h=y(P[i][1]),neg=P[i][1]<0;o+='<rect x="'+a+'" y="'+Math.min(h,n)+'" width="'+(e-a)+'" height="'+Math.abs(h-n)+'" fill="'+(neg?'var(--aus)':'var(--rest)')+'" opacity=".3"/>';for(var q=a;q<e;q+=8)o+='<rect x="'+q+'" y="'+(h-1)+'" width="'+Math.min(5,e-q)+'" height="3" fill="'+(neg?'var(--aus)':'var(--rest)')+'"/>';var h2=y(P[i+1][1]);if(i<P.length-2)o+='<rect x="'+(e-1)+'" y="'+Math.min(h,h2)+'" width="3" height="'+Math.abs(h2-h)+'" fill="var(--rest)"/>'}
 o+='<rect x="'+li+'" y="'+n+'" width="'+(W-li)+'" height="2" fill="#24140a"/><text x="'+(li-6)+'" y="'+(n+5)+'" text-anchor="end">0</text><text x="'+(li-6)+'" y="'+(y(lo)+5)+'" text-anchor="end">−'+S.z(lo)+'</text>';if(wort)o+='<text x="'+(li+8)+'" y="'+(y(lo)-n>18?n+17:n-7)+'">'+S.esc(wort)+'</text>';if(d0)o+='<text x="'+li+'" y="'+(H-3)+'">'+S.fuell(S.T.day,{d:d0})+'</text>';/* FI12: Tage wie im Spiel, darum auch der Anfang */
 if(ab!=null){var xa=x(ab);o+='<rect x="'+(xa-1)+'" y="'+(n-6)+'" width="3" height="'+(H-n-12)+'" fill="#24140a"/><text class="f" x="'+Math.min(W-2,xa+34)+'" y="'+(H-3)+'" text-anchor="end">'+S.fuell(S.T.day,{d:'~'+ab})+'</text>'}
 return'<svg class="fi-bild" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+o+'</svg>'+S.tabelle([S.T.day.replace('{d}',''),S.T.gold],P.map(function(e){return[e[0],(e[1]<0?'−':'')+S.z(e[1])]}))}
API.fluss=fluss;API.treppe=treppe;

// ── The Trades ──
API.seiten.trades=function(S){return function(){var T=S.T,b=S.bild(),L=S.D.rat.sektoren(b),n=S.gezaehlt(),mp=1,mn=0;L.forEach(function(e){mp=Math.max(mp,e.rest);mn=Math.max(mn,-e.rest)});
 // Nulllinie so weit rechts, wie der größte Verlust braucht, derselbe Maßstab nach beiden Seiten
 var nl=mn?Math.max(6,Math.min(70,100*mn/(mp+mn))):0,sk=mn?Math.min((100-nl)/mp,nl/mn):100/mp,h=S.karte(S.kopf(S.fuell(T.flow,{n:n}),S.stempel('booked'))+fluss(S,S.D.rat.fluss(b))+'<div class="fi-klein" style="margin-top:4px">'+T.flowNote+'</div>');
 h+='<div class="fi-zwei" style="align-items:center;justify-content:space-between;color:#e8d6a8"><span class="fi-klein" style="color:#c9b483;padding-left:6px">'+(S.D.tage.length<S.spanne()?S.fuell(T.since,{d:b.seit}):S.lang(n))+'</span><div style="flex:none">'+S.seg()+'</div></div>';
 h+=S.karte(S.kopf(T.net,'<span class="fi-klein">'+T.netNote+'</span>')+L.map(function(e){var w=Math.max(.8,Math.abs(e.rest)*sk),neg=e.rest<0;return'<button class="fi-reihe" data-geh="sektor" data-id="'+e.id+'">'+S.zeichen(e.id,e.id)+'<span>'+wer(S,e.id)+'<span class="fi-balken" aria-hidden="true"><i class="'+(neg?'aus':'')+'" style="width:'+w.toFixed(1)+'%;left:'+(neg?nl-w:nl).toFixed(1)+'%;transform-origin:'+(neg?'right':'left')+'"></i>'+(mn?'<u style="left:'+nl.toFixed(1)+'%"></u>':'')+'</span></span><b>'+(neg?'−':'+')+S.knapp(e.rest)+'</b><span class="fi-re">'+S.trend(e.trend,e.gleich)+'</span><span class="fi-klein" aria-hidden="true">›</span></button>'}).join(''));
 if(S.D.tipps)h+='<div class="fi-knoepfe"><button class="fi-k rot" data-geh="cutfeed">'+T.cutfeedBtn+' ›</button></div>';      // FI4: ohne Räte (FI12) kein Knopf
 return{t:T.trades,b:{ort:'chair',satz:S.D.texte.sprueche_seite.trades,folge:'daumen'},h:h}}};

// ── Ein Sektor ──
API.seiten.sektor=function(S){return function(id){var T=S.T,b=S.bild(),n=S.gezaehlt(),X=S.D.texte.sektoren[id]||S.D.texte.sektoren.sonst,e=S.D.rat.sektoren(b).filter(function(q){return q.id===id})[0]||{id:id,ein:0,aus:0,rest:0,trend:null,quellen:[]},ta=S.D.tage,vor=ta.length>=n*2?ta.slice(-n*2,-n):null,
  alt=e.vor?[e.vor[0],e.vor[1]]:vor&&e.quellen.reduce(function(s,q){vor.forEach(function(t){var w=t.q[q];if(w){s[0]+=w[0];s[1]+=w[1]}});return s},[0,0]),m=Math.max(1,e.ein,e.aus,alt?alt[0]:0,alt?alt[1]:0),
  balken=function(g,aus){return'<div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;margin:4px 0"><span class="fi-balken" style="background:none;box-shadow:none" aria-hidden="true"><i class="'+(aus?'aus':'')+'" style="width:'+(100*g/m).toFixed(1)+'%"></i></span><span style="min-width:128px"><b>'+S.z(g)+'</b> <span class="fi-klein">'+(aus?T.wentOut:T.cameIn)+'</span></span></div>'},paar=function(t,a){return'<div style="display:grid;grid-template-columns:56px 1fr;gap:6px;align-items:center;margin-top:8px"><span>'+t+'</span><div>'+balken(a[0],0)+balken(a[1],1)+'</div></div>'};
 var h=S.karte('<div class="fi-zeile"><span><b style="font-size:30px">'+(e.rest<0?'−':'+')+S.z(e.rest)+'</b> '+S.fuell(T.inDays,{n:n})+'</span>'+S.stempel('booked')+'</div>'+paar(T.thisWeek,[e.ein,e.aus])+(alt?paar(T.lastWeek,alt):'')+'<div class="fi-klein fi-strich">'+X[3]+'</div>');
 var qs=e.quellen.map(function(q){return S.quelle(b,q)}),mx=1;qs.forEach(function(q){mx=Math.max(mx,q.ein,q.aus)});
 h+=S.karte(S.kopf(T.who)+qs.map(function(q){var a=q.aus>q.ein;return S.reihe({geh:'quelle',id:q.id,name:S.name(q.id),gold:a?q.aus:q.ein,aus:a,max:mx,trend:S.trend(q.trend,q.gleich)})}).join(''));
 h+=S.karte(S.kopf(T.verdict)+'<div class="fi-urteil">'+X[2]+'</div>','dunkel');
 h+='<div class="fi-knoepfe"><button class="fi-k" data-geh="trades">'+T.allTrades+'</button>'+(S.D.tipps?'<button class="fi-k rot" data-geh="cutfeed">'+T.cutfeedBtn+' ›</button>':'')+'</div>';
 var ort={sand:'arena',eisen:'stand',raubgut:'diebe',kunst:'maler',reste:'tote',vieh:'tiere'}[id]||'chair';return{t:X[0],b:{ort:ort,satz:X[1],folge:e.rest<0?'stirn':'reden'},h:h}}};

// ── Cut or Feed (FI12) ── höchstens zwei Cut, zwei Feed, eine Leave alone. Räte, Akte und Lage kommen fertig aus dem Weltkern (finanztipp.js), hier wird nichts gerechnet.
// Jede Karte: Warum, was es kostet, Risiko, Sprung. Gebuchtes steht genau da, Geschätztes mit ~. D.texte.rat = sprache/finanzen-tipps-en.json, D.tippLage = AT3FINANZTIPP.lage
API.seiten.cutfeed=function(S){return function(){var T=S.T,R=S.D.texte.rat,t=R.seite,A=S.D.tipps?S.D.tipps():[],G=S.D.tippLage||{tag:S.D.tage[S.D.tage.length-1].tag,tage:S.D.tage.length,gold:S.D.kasse.gold},h='',b=S.bild(7),jung=G.tage<5,arm=!G.reich&&G.gold<=500,X,
 zahlen=function(o){var r={},k;for(k in o)r[k]=typeof o[k]!=='number'?o[k]:(o[k]<0?'−':'')+(o[k]%1?Math.abs(o[k]).toFixed(1):S.z(o[k]));return r},
 teiler=function(f,a,n){return'<div class="fi-teiler"><i class="fi-farbe" style="width:15px;height:15px;margin:0;background:var(--'+f+')"></i><b>'+a+'</b><span>'+n+'</span></div>'},
 leer=function(s){return S.karte('<div>“'+s+'”</div>','dunkel')},
 karte=function(r){var cut=r.art==='cut',par=zahlen(r.warum[1]);
  if(r.art==='leave'){var q=r.id.slice(5);par.satz=R.lass[q]||'';return'<section class="fi-pap dunkel fi-karte leave" data-rat="'+S.esc(r.id)+'"><div class="fi-zeile"><h2>'+S.zeichen(q,S.sektor(q))+' '+S.name(q)+'</h2><span class="fi-klein">'+T.leaveAlone+'</span></div><div style="margin-top:3px">'+S.fuell(R.warum.lass,par)+'</div></section>'}
  X=R.raete[r.id];if(r.id==='eisen')par.preis=S.z(S.rund(r.preis));
  var gross=r.ab!=null&&r.gold==null?S.fuell(t.paysOn,{d:r.ab}):S.fuell(T.aWeek,{g:(r.gold<0?'−':'+')+S.z(S.rund(r.gold))});
  return'<section class="fi-pap fi-karte '+(cut?'cut':'feed')+'" data-rat="'+r.id+'"><h2>'+S.zeichen(X.z,r.sektor)+' '+X.t+'</h2><div class="fi-zeile" style="align-items:center;margin-top:3px"><b style="font-size:23px">'+gross+'</b>'+S.stempel('guess')+'</div><dl><dt>'+T.why+'</dt><dd>'+S.fuell(R.warum[r.warum[0]],par)+'</dd><dt'+(cut?' class="r"':'')+'>'+(cut?T.hurts:T.costs)+'</dt><dd>'+S.fuell(X.w,par)+'</dd><dt class="r">'+t.risk+'</dt><dd>'+S.fuell(R.risiko[r.risiko]||X.r,par)+'</dd></dl>'+
   (r.treppe?treppe(S,r.treppe,r.ab,X.s):'')+'<div style="display:flex;gap:8px;margin-top:9px"><button class="fi-k" data-los="tippWeg" data-id="'+r.id+'">'+T.wave+'</button><button class="fi-k rot" style="flex:1" data-los="sprung" data-sprung="'+S.esc(r.wohin)+'" data-id="'+r.id+'">'+X.k+' ›</button></div></section>'};
 if(jung)h=S.karte('<div class="fi-urteil">“'+t.noTips+'”</div><div class="fi-klein" style="margin-top:5px">'+S.fuell(t.noTipsWhen,{n:G.tage,d:G.tag+5-G.tage})+'</div>','dunkel');
 else{var C=A.filter(function(r){return r.art==='cut'}).slice(0,2),F=A.filter(function(r){return r.art==='feed'}).slice(0,2),L=A.filter(function(r){return r.art==='leave'}).slice(0,1);
  h+=teiler('aus',T.cut,T.cutNote)+(C.length?C.map(karte).join(''):leer(G.voll?t.richCut:arm?t.poorCut:t.okCut))+teiler('rest',T.feed,T.feedNote)+(F.length?F.map(karte).join(''):leer(arm?t.poorFeed:t.okFeed));
  if(L.length)h+='<div style="height:4px"></div>'+karte(L[0])}
 var K=S.D.akte||[];if(K.length)h+=S.karte(S.kopf(T.record,K.some(function(a){return a.war!=null})?S.stempel('measured'):'')+K.slice(-10).reverse().map(function(a){var X=R.raete[a.id],offen=a.war==null;return'<div data-akte="'+a.id+'" style="border-top:2px dotted #c4aa74;padding:7px 0 5px;margin-top:5px"><div class="fi-zeile"><span>'+(X?X.t:a.id)+'</span><span class="fi-klein">'+(offen?S.fuell(t.until,{a:a.tag,b:a.bis}):a.tot?t.died:S.fuell(t.done,{b:a.bis}))+'</span></div><b>'+S.fuell(offen?T.recordOpen:T.recordLine,{a:(a.gesagt<0?'−':'')+S.z(a.gesagt),b:offen?'':(a.war<0?'−':'')+S.z(a.war)})+'</b></div>'}).join(''));
 if(!jung)h+='<p style="color:#c9b483;padding:9px 14px 0;font-size:18px">'+t.guess+'</p>';
 var wo=G.totHeute?'todestag':jung?'jung':G.leben===0?'keiner':b.ein===0&&b.aus>0?'nurAus':G.voll?'reich':arm?'arm':'mittel';
 return{t:T.cutfeed,b:{ort:'chair',satz:S.D.gewischt?'“'+t.waved+'”':R.buehne[wo],folge:({todestag:'weinen',jung:'reden',keiner:'weinen',nurAus:'stirn',reich:'riechen',arm:'stirn'})[wo]||'mantel'},h:h}}};

// ══════ Räte im Spiel (FI12) ══════ hängt Räte, Akte und Sprünge an die Seite. finanzstand.js ruft nur anRat(D, Antwort auf {was:'tipps'}, {frage, kern, buch, zu, auf}).
// „Not now“ = fiTipp folgen 0, der Sprung = fiTipp folgen 1. Silvius tut selbst nichts: Der Knopf führt nur hin. Draußen wartet oben neben dem Menü ein Knopf zurück zu dieser Seite; unter Tage macht er der Kopfzeile Platz.
var NR=0,ZURUECK=null;
function weg(){if(ZURUECK&&ZURUECK.parentNode)ZURUECK.parentNode.removeChild(ZURUECK);ZURUECK=null}
function spielfeld(){var V=root.AT3VB;if(V&&V.an&&V.ansicht!=='ludus')V.zeige('ludus')}
// wie ein Tipp auf den Ort (ludus/ziele.js ort)
function tippe(id){var L=root.L4,o=L&&L.ortVon&&L.ortVon(id),e;if(!o)return false;spielfeld();L.fokus(id,1);if(o.tippen){o.tippen();return true}e=new root.CustomEvent('ludus4:tap',{detail:{id:id},cancelable:true});root.dispatchEvent(e);if(!e.defaultPrevented&&L.karte)L.karte(id);return true}
var ZIEL={markt:function(){return tippe('slave-market')},kammer:function(){return tippe('armoury')},keller:function(){return tippe('training-cellar')},karte:function(){var V=root.AT3VB;if(V&&V.an){V.zeige('welt');return true}var w=root.document.getElementById('welt');if(!w)return false;w.scrollIntoView({block:'start'});return true},komitee:function(){var U=root.L4U;spielfeld();return !!(U&&U.oeffne&&U.oeffne('komitee'))}};
function knopfZurueck(text,f){weg();var b=ZURUECK=root.document.createElement('button');b.className='knopf fi12-zurueck';b.textContent='‹ '+text;b.style.cssText='position:fixed;left:64px;top:calc(8px + env(safe-area-inset-top,0px));z-index:44;min-height:44px;padding:6px 12px;font:19px/1.1 "AT3 Text",monospace;color:#24140a;background:#efe0b6;border:3px solid;border-color:#f6ecd0 #5f3d23 #5f3d23 #f6ecd0;box-shadow:0 0 0 2px #24140a;border-radius:0;cursor:pointer';b.onclick=function(){weg();f()};root.document.body.appendChild(b)}
function anRat(D,R,H){weg();if(!R||!Array.isArray(R.rat))return false;var alt=D.los,setze=function(R){D._rat=R.rat;D.akte=R.akte||[];D.tippLage=R.lage};setze(R);D.tipps=function(){return D._rat};
 var sende=function(id,f){var k=H.kern();if(k)k.befehl('fiTipp',{q:'t'+Date.now().toString(36)+(NR++),id:id,folgen:f})};
 D.los=function(was,o){var b=H.buch();
  if(was==='tippWeg'){sende(o.id,0);D._rat=D._rat.filter(function(r){return r.id!==o.id});D.gewischt=1;if(b){b.neu();var e=b.el.querySelector('.fi-blase');if(e)e.textContent='“'+D.texte.rat.seite.waved+'”'}
   // der nächste Rat rückt nach, sobald der Weltkern geantwortet hat
   root.setTimeout(function(){H.frage({was:'tipps'}).then(function(R){if(R&&R.rat&&H.buch()===b&&b&&/^cutfeed/.test(b.pfad().slice(-1)[0])){setze(R);b.neu()}})},150);return}
  if(was==='sprung'){sende(o.id,1);var z=String(o.sprung||'');if(z.indexOf('quelle:')===0){if(b)b.geh('quelle',z.slice(7));return}
   if(!ZIEL[z])return;H.zu();root.setTimeout(function(){var ok=false;try{ok=ZIEL[z]()}catch(x){if(root.console)root.console.warn('FI12:',x)}
    if(!ok){H.auf();return}knopfZurueck(D.texte.rat.seite.back,function(){if(root.L4&&root.L4.karteZu)root.L4.karteZu();var U=root.L4U;if(U&&U.offen&&U.offen())U.zu({sofort:true});if(!(root.AT3VB&&root.AT3VB.an&&root.AT3VB.ansicht==='welt'))return H.auf();
     // die Weltkarte räumt ihren Eintrag im Verlauf selbst weg (vollbild.js): erst danach öffnen, sonst blättert ihr Zurück diese Seite um
     var auf=0,los=function(){if(auf++)return;root.removeEventListener('popstate',los);root.setTimeout(H.auf,60)};root.addEventListener('popstate',los);root.setTimeout(los,1200);spielfeld()})},80);return}
  if(alt)alt(was,o)};return true}
root.addEventListener('ludus4u:auf',function(){if(ZURUECK)ZURUECK.style.display='none'});root.addEventListener('ludus4u:zu',function(){if(ZURUECK)ZURUECK.style.display=''});
API.anRat=anRat;API.ziele=function(){return Object.keys(ZIEL)};
})(typeof self!=='undefined'?self:this);
