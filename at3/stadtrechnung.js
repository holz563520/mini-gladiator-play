// WAS DIE DATEI TUT: Stufen, Elendsviertel und Vices als Rechnung der Städte (AT3 N15c, AT3_WIRTSCHAFT.md 4 und 6.2). Je Ort und Spieltag aus dem Markt (markt.js):
// Versorgung je Stand (Grund- und Zusatzwaren aus stufen.json: Deckung der Warengruppe × Leistbarkeit nach Preis und Kaufkraft des Stands), Laune je Stand,
// Auf- und Abstieg zwischen den Ständen (Anteil, langsam), Elendsviertel (Wretches ohne Auskommen, Enge durch Wachstum; ab Marktflecken, im Dorf höchstens ein
// Tenement), Vices: Nachfrage der Stände und des Elendsviertels, Zugang aus der Gruppe „vice“ des Markts (eigene Erzeugung und Vorrat), Abhängigkeit je Vice
// (Prozent der Einwohner, 0–100), Entzug ohne Nachschub, Arbeitstempo des Orts. Alle Zahlen Vorschläge in daten/stadtrechnung.json (Regel 11).
// Rückwirkung auf den Markt gibt es noch keine (Vices als echte Nachfrage im Handel: N15e1). Läuft im Marktkern (marktkern.js) über den Haken M.nach in
// markt.bis: nach jedem Markttag bzw. Ruhesprung holt der Ort seine Tage nach (Eingänge je Aufruf einmal gerechnet, je Tag rund 0,2 µs). Ergebnis hängt nur vom
// Markt ab, gleich ob Tag für Tag oder in einem Zug. Speicher je Ort rund 0,15 KB, Spielstand mit dem Marktstand. Notausschalter ?n15c=0 (Marktkern hängt nichts an).
(function(root){
'use strict';
var NS=6,NR=7,VLN=8,VLW=7,TOT_=0;   // N15e5: Verlauf je Ort 8 Wochenwerte (VLW Tage), TOT_ = Abhängige des letzten Tags in % (Summe der Vices)   // Zeilen der Sucht: sechs Stände (Wretches ohne Elendsviertel) und das Elendsviertel

// Daten: SJ = stadtrechnung.json, VJ = vices.json, MD = markt.daten(), rez = rezepte.json
function daten(SJ,VJ,MD,rez){var gb={};
 function gruppe(x){var w=x.w||(x.oder&&x.oder[0]);if(w)return MD.wg[w]!=null?MD.wg[w]:-1;if(x.gruppe){var q=MD.gi[x.gruppe];if(q==null&&x.gruppe==='exotic')q=MD.gi.food;return q==null?-1:q}return -1}
 var ST=MD.stufen.slice(0,NS).map(function(s){return{key:s.key,name:s.name,grund:(s.grund||[]).map(gruppe).filter(function(g){return g>=0}),zusatz:(s.zusatz||[]).map(gruppe).filter(function(g){return g>=0})}});
 var aus={};((rez&&rez.rezepte)||[]).forEach(function(r){(aus[r.geb]||(aus[r.geb]=[])).push.apply(aus[r.geb],(r.aus||[]).map(function(a){return a.w}))});
 var V=((VJ&&VJ.vices)||[]).map(function(v){var W=[v.ware].concat(aus[v.anbau]||[]).filter(function(w,i,a){return a.indexOf(w)===i&&MD.W[w]});
  return{ware:v.ware,name:MD.W[v.ware]?MD.W[v.ware].name:v.ware,laune:+v.laune||0,tempo:+v.tempo||0,abh:+v.abhaengigkeit||1,fern:!!v.fern,echt:!!v.echt,waren:W}}).filter(function(v){return v.waren.length});
 var HV=[];V.forEach(function(v,i){if(!v.fern)HV.push(i)});
 return{SJ:SJ,MD:MD,ST:ST,V:V,NV:V.length,HV:HV,vg:MD.gi.vice==null?-1:MD.gi.vice,mk:!!(MD.VW&&MD.VW.length&&MD.MJ.vice)}}   // mk: Markt trägt die Vice-Nachfrage (N15e1a)

function neu(SD,n){var NV=SD.NV;return{n:n,NV:NV,je:new Float32Array(n*NS),hoch:new Uint8Array(n),g:new Uint8Array(n),ve:new Float32Array(n*NV),
 mob:new Float32Array(n*NS),lau:new Float32Array(n*NS),el:new Float32Array(n),abh:new Float32Array(n*NR*NV),pw:new Float32Array(n*NV),t:new Int32Array(n),ini:new Uint8Array(n),
 ban:new Uint8Array(n*NV),bh:new Uint16Array(n*NV),bs:new Float32Array(n),vl:new Uint8Array(n*VLN),hv:new Uint8Array(n),pk:new Float32Array(n*NV*2),bg:new Uint16Array(n*NV)}}   // bg: N16d Bann gekippt (Resttage, Bit 15 = war von vornherein)
   // pk: N15e4a Stammkunden des Spielers je Ort und Vice (aus Proben, aus dem Elendsviertel)   // vl, hv: N15e5   // N15e2a: Bann je Ort und Vice (verbote.js), Tage, beschlagnahmt
// Ort k aus Ortsbilanz b und Strömen fl (markt.fluss) setzen, Zustand auf Tag 0
function setze(SD,S,k,b,fl){var o=k*NS,h=0;for(var s=0;s<NS;s++){var x=(b.stufen&&b.stufen[s])||0;S.je[o+s]=x;if(x>0)h=s+1;S.mob[o+s]=0;S.lau[o+s]=0}
 S.hoch[k]=h;S.hv[k]=0;S.g[k]=(b.roh&&b.roh.g)|0;S.el[k]=0;S.t[k]=0;S.ini[k]=0;
 var se=0;for(var v=0;v<SD.NV;v++){var e=0;SD.V[v].waren.forEach(function(w){var x=fl&&fl.waren&&fl.waren[w];if(x)e+=x.an});S.ve[k*SD.NV+v]=e;se+=e;S.pw[k*SD.NV+v]=0}S.abh.fill(0,k*NR*SD.NV,(k+1)*NR*SD.NV);S.ban.fill(0,k*SD.NV,(k+1)*SD.NV);S.bh.fill(0,k*SD.NV,(k+1)*SD.NV);S.bs[k]=0;if(S.bg)S.bg.fill(0,k*SD.NV,(k+1)*SD.NV);if(S.pk)S.pk.fill(0,k*SD.NV*2,(k+1)*SD.NV*2);   // N15e2a, N15e4a
 // Ohne eigene Erzeugung: zwei Hausvices des Elendsviertels (fest aus der Ortszelle), Anteil hv[0] und hv[1] (Schmuggel und Hinterhof, bis N15e1 echte Ware bringt)
 if(!(se>0)&&SD.HV.length){var z=((b.roh&&b.roh.zelle)>>>0)*2654435761>>>0,a=SD.HV[z%SD.HV.length],c=SD.HV[((z>>>8)%(SD.HV.length-1)+1+z%SD.HV.length)%SD.HV.length],H=SD.SJ.vice.haus||[.7,.3];
  S.ve[k*SD.NV+a]=H[0];S.ve[k*SD.NV+c]+=H[1];S.hv[k]=1}}   // hv: nur Hausvices, kein eigener Anbau (N15e5 Lieferanten)

// Eingänge eines Orts aus dem heutigen Markt (je Aufruf einmal): Versorgung je Stand, Vice-Angebot
function eingang(SD,M,k){var MD=SD.MD,SJ=SD.SJ,G=M.NG,o=k*G,fa=M.f[k],dk=new Float64Array(G),gV=new Float64Array(NS),zV=new Float64Array(NS);
 for(var g=0;g<G;g++){var b=M.be[o+g]*fa;dk[g]=b>1e-9?Math.max(0,1-M.fehl[o+g]/b):1}
 function mittel(L,s){if(!L.length)return 1;var x=0;for(var i=0;i<L.length;i++){var q=L[i],p=M.p[o+q];x+=dk[q]*Math.min(1,SJ.kauf[s]/p)}return x/L.length}
 for(var s=0;s<NS;s++){gV[s]=mittel(SD.ST[s]?SD.ST[s].grund:[],s);zV[s]=mittel(SD.ST[s]?SD.ST[s].zusatz:[],s)}
 var vg=SD.vg,va=vg>=0?M.an[o+vg]*fa+M.v[o+vg]/(MD.MJ.sollTage||10):0,zr=null;
 // N15e1a: trägt der Markt die Vice-Nachfrage, ist der Zugang je Stand die Deckung der Gruppe „vice“ mal Leistbarkeit; das Elendsviertel hat dazu den Schmuggel
 if(SD.mk&&vg>=0){zr=new Float64Array(NR);for(s=0;s<NS;s++)zr[s]=dk[vg]*Math.min(1,SJ.kauf[s]/M.p[o+vg]);zr[NS]=Math.min(1,zr[0]+(SJ.vice.schmuggelAnteil||0))}
 // N15e2a: gebannte Vices nur über Schmuggler und Hehler: Leistbarkeit mit Schwarzmarktpreis (× aufschlag), Anteil zugang; Elendsviertel behält seinen Schmuggel
 var VB=SD.VB,zb=null;if(VB&&zr){zb=new Float64Array(NR);for(s=0;s<NS;s++)zb[s]=dk[vg]*Math.min(1,SJ.kauf[s]/(M.p[o+vg]*VB.aufschlag))*VB.zugang;zb[NS]=Math.min(1,zb[0]+(SJ.vice.schmuggelAnteil||0))}
 return{fa:fa,gV:gV,zV:zV,va:va,zr:zr,zb:zb}}

// Ein Tag für Ort k (Vice-Zugang: Markt + Schmuggel des Elendsviertels je Bewohner) mit den Eingängen E; L = Hilfsfeld (NS), R = Hilfsfeld für Rückgabe (optional, für info)
var L_=new Float64Array(NS),EF_=new Float64Array(NS),LR_=new Float64Array(NR),BO_=new Float64Array(NR),EZ_=new Float64Array(NR);   // Hilfsfelder (keine Neuanlage je Tag)
function tag(SD,S,k,E,R){var SJ=SD.SJ,o=k*NS,h=S.hoch[k],L=L_,eff=R?new Float64Array(NS):EF_,s,ein=0;
 for(s=0;s<NS;s++){L[s]=S.je[o+s]*E.fa;eff[s]=L[s]}
 for(s=0;s<NS;s++){var m=S.mob[o+s];if(m>0&&s+1<h){eff[s]-=m*L[s];eff[s+1]+=m*L[s]}else if(m<0&&s>0){eff[s]+=m*L[s];eff[s-1]-=m*L[s]}}
 for(s=0;s<NS;s++)ein+=eff[s];
 // Auf- und Abstieg
 var A=SJ.auf,B=SJ.ab;for(s=0;s<h;s++){var mo=S.mob[o+s];
  if(E.gV[s]>=A.grund&&E.zV[s]>=A.zusatz&&s+1<h)mo=Math.min(A.max,mo+A.rate);else if(E.gV[s]<B.grund&&s>0)mo=Math.max(-B.max,mo-B.rate);
  else mo=mo>0?Math.max(0,mo-SJ.zurueck):Math.min(0,mo+SJ.zurueck);S.mob[o+s]=mo}
 // Elendsviertel
 var EL=SJ.elend,g=S.g[k],w=eff[0],zr=Math.min(1,EL.basis+EL.armut*(1-E.gV[0])+EL.enge*Math.max(0,E.fa-1)),ze=g>=EL.ab?w*zr:g===EL.ab-1?Math.min(EL.dorfMax,w*zr):0;
 var el=S.ini[k]?S.el[k]+(ze-S.el[k])*EL.daempf:ze;S.el[k]=el;
 // Vices je Zeile (Stand bzw. Elendsviertel) und Vice: Nutzeranteil u, Zugang z, Abhängigkeit a (Prozent der Zeile), Entzug a × (1 − z)
 var VI=SJ.vice,NV=SD.NV,vo=k*NV,ao=k*NR*NV,v,r,lr=LR_,bo=BO_,ez=EZ_,Bv=0,se=0,nf=0;bo.fill(0);ez.fill(0);
 for(r=0;r<NS;r++)lr[r]=eff[r];lr[0]=Math.max(0,eff[0]-el);lr[NS]=Math.min(el,eff[0]);
 for(r=0;r<NR;r++)Bv+=(r<NS?VI.kopf[r]:VI.elend)*lr[r];
 var zg=E.zr?0:Bv>1e-9?Math.min(1,(E.va+VI.schmuggel*el)/Bv):0;for(v=0;v<NV;v++){se+=S.ve[vo+v];if(!SD.V[v].fern)nf++}
 TOT_=0;var tempo=0,entz=0,VR=R?[]:null,RA=R?new Float64Array(NR):null,PW=SJ.problem,VB=SD.VB&&S.ban?SD.VB:null;   // N15e2a: Verbote
 for(v=0;v<NV;v++){var X=SD.V[v],an=se>1e-9?S.ve[vo+v]/se:X.fern?0:1/nf,sa=0,sen=0,su=0,sz=0,st=0;
  var bn=VB?S.ban[vo+v]:0;   // N15e2a: gebannt → Zugang über Schmuggler und Hehler
  var pg=S.pk?S.pk[(vo+v)*2]:0,pe=S.pk?S.pk[(vo+v)*2+1]:0;   // N15e4a: Stammkunden des Spielers (versorgt, abhängig)
  for(r=0;r<NR;r++){var u=Math.min(1,(r<NS?VI.kopf[r]:VI.elend)*an/VI.nutzerJe),z=an>0?(bn?(E.zb?E.zb[r]:(r<NS?zg*VB.zugang:zg)):E.zr?E.zr[r]:zg):0,zi=100*u*z*X.abh/3,i=ao+r*NV+v,a=S.abh[i];
   if(pg>0||pe>0){var xp=spieler(pg,pe,r,lr,ein);if(xp>0){zi=Math.min(100,zi+100*xp);z=Math.min(1,z+xp)}}
   a=zi>a?a+(zi-a)*VI.auf*X.abh:a-(a-zi)*VI.abbau;if(a<1e-6)a=0;S.abh[i]=a;var en=a*(1-z),l=lr[r];
   bo[r]+=X.laune*z*u*VI.launeJe;ez[r]+=en;sa+=a*l;sen+=en*l;su+=u*l;sz+=z*l;st+=X.tempo*z*u*VI.tempoJe*l;if(RA)RA[r]+=a}
  var ia=ein>0?sa/ein:0,ie=ein>0?sen/ein:0,it=ein>0?st/ein:0;tempo+=it;TOT_+=ia;entz+=ie;
  // Problemwert je Vice (0–100): Abhängige, Entzug, Arbeitsausfall; gedämpft (N15e2 bannt danach)
  var pz=PW?Math.min(100,PW.abh*ia+PW.entzug*ie+PW.arbeit*Math.max(0,-it)):0,pi=vo+v;S.pw[pi]=S.ini[k]&&PW?S.pw[pi]+(pz-S.pw[pi])*PW.daempf:pz;if(VB)VB.f.tag(VB,S,pi,S.pw[pi]);   // N15e2a: Bann nach Problemwert
  if(VR&&(ia>0.01||su>0.001*ein||bn))VR.push({ware:X.ware,name:X.name,echt:X.echt,abh:ia,zug:ein>0?sz/ein:0,nutzer:ein>0?su/ein:0,entzug:ie,problem:S.pw[pi],ban:VB?S.ban[pi]:0,bt:VB?S.bh[pi]:0})}
 // Laune je Stand (Wretches: ohne Elendsviertel)
 for(s=0;s<NS;s++){var zl=100*(SJ.grund*E.gV[s]+SJ.zusatz*E.zV[s])+bo[s]-VI.entzugLaune*ez[s];zl=zl<0?0:zl>100?100:zl;
  S.lau[o+s]=S.ini[k]?S.lau[o+s]+(zl-S.lau[o+s])*SJ.launeDaempf:zl}
 S.ini[k]=1;
 if(R){R.eff=eff;R.ein=ein;R.vices=VR;R.bv=Bv;R.zug=zg;R.zeilen=RA;R.lr=lr.slice();R.arbeit=Math.max(0,100+tempo-VI.entzugArbeit*entz);R.entzug=entz;R.elendZiel=ze}}

// N15e4a: Anteil der Zeile r, den der Spieler versorgt: Proben-Kunden über alle Zeilen nach Köpfen, Elendsware im Elendsviertel (ohne Viertel bei den Wretches)
function spieler(pg,pe,r,lr,ein){var x=ein>0?pg/ein:0,re=lr[NS]>0.5?NS:0;if(pe>0&&r===re&&lr[re]>0.5)x+=pe/lr[re];return x>1?1:x}
// N15e4a: Druck aus der Apotheke setzen (Marktkern-Nachricht anfix): Stammkunden je Ort und Vice, schwinden um ab je Tag, bis die nächste Meldung kommt
// N16d: Bann gekippt (Marktkern-Nachricht anfix mit kip): Ort k, Vice v ist noch t Tage frei; vorab = es war ein Bann von vornherein (kommt danach zurück)
function kippen(SD,S,k,v,t,vorab){if(!S.bg||!SD.VB||k<0||k>=S.n||v<0||v>=SD.NV)return false;var i=k*SD.NV+v,alt=S.bg[i],w=(alt&0x8000)||S.ban[i]===SD.VB.f.BANN_VORAB||vorab?0x8000:0;
 S.bg[i]=w|Math.max(1,Math.min(0x7fff,t|0));S.ban[i]=0;S.bh[i]=0;return true}
function anfix(SD,S,k,v,g,e){if(!S.pk||k<0||k>=S.n||v<0||v>=SD.NV)return false;var i=(k*SD.NV+v)*2;S.pk[i]=Math.max(0,Math.min(1e6,+g||0));S.pk[i+1]=Math.max(0,Math.min(1e6,+e||0));return true}
var PK_AB=0.97;
// Ort k bis zum Markttag des Orts nachholen (Haken aus markt.bis)
function bis(SD,S,M,k){var d=M.tag[k]-S.t[k];if(d<=0)return 0;var E=eingang(SD,M,k);var pk=S.pk,po=k*SD.NV*2,pn=pk?SD.NV*2:0;for(var i=0;i<d;i++){tag(SD,S,k,E,null);for(var j=0;j<pn;j++)if(pk[po+j]>0){pk[po+j]*=PK_AB;if(pk[po+j]<0.05)pk[po+j]=0}   // N15e4a
 var dt=S.t[k]+i+1;if(dt%VLW===0)S.vl[k*VLN+((dt/VLW)|0)%VLN]=1+Math.round(Math.min(100,TOT_)*2.5)}S.t[k]=M.tag[k];   // N15e5: Wochenwert
 if(SD.VB)beschlag(SD,S,M,k,d);return d}
// N15e2a: Wachen und Zoll fangen den gebannten Anteil der täglichen Vice-Lieferung ab (Anteil je Vice wie im Tag: eigene Erzeugung, sonst gleich auf die
// Hausvices) und zählen ihn; keine Rückwirkung auf den Markt (Preisanstieg = Schwarzmarktpreis × aufschlag im Zugang der gebannten Vice)
function beschlag(SD,S,M,k,d){var NV=SD.NV,vo=k*NV,vg=SD.vg,se=0,nf=0,sh=0,v;if(vg<0)return;for(v=0;v<NV;v++){if(S.ban[vo+v])sh=1;se+=S.ve[vo+v];if(!SD.V[v].fern)nf++}if(!sh)return;sh=0;
 for(v=0;v<NV;v++)if(S.ban[vo+v])sh+=se>1e-9?S.ve[vo+v]/se:SD.V[v].fern?0:1/nf;
 var i=k*M.NG+vg,va=M.an[i]*M.f[k]+M.v[i]/(SD.MD.MJ.sollTage||10);S.bs[k]+=SD.VB.f.beschlag(SD.VB,sh,va,d)}

// Auskunft für Ort k (rechnet keinen Tag weiter: der Tag wird auf einer Kopie nachgestellt, nur für die abgeleiteten Zahlen)
function info(SD,S,M,k){if(!S.ini[k])return null;var o=k*NS,NV=SD.NV;
 // Kopie: Ort k als Stelle 0 (veränderliche Felder kopiert, feste als Ausschnitt), damit die Auskunft den Zustand nicht weiterrechnet
 var K={je:S.je.subarray(o,o+NS),hoch:Uint8Array.of(S.hoch[k]),g:Uint8Array.of(S.g[k]),ve:S.ve.subarray(k*NV,k*NV+NV),mob:S.mob.slice(o,o+NS),lau:S.lau.slice(o,o+NS),
  el:Float32Array.of(S.el[k]),abh:S.abh.slice(k*NR*NV,(k+1)*NR*NV),pw:S.pw.slice(k*NV,k*NV+NV),ini:Uint8Array.of(1),ban:S.ban.slice(k*NV,k*NV+NV),bh:S.bh.slice(k*NV,k*NV+NV),bg:S.bg?S.bg.slice(k*NV,k*NV+NV):null,pk:S.pk?S.pk.slice(k*NV*2,(k+1)*NV*2):null},R={},E=eingang(SD,M,k);
 tag(SD,K,0,E,R);
 var st=[],lsum=0;for(var s=0;s<S.hoch[k];s++){var e={key:SD.ST[s].key,name:SD.ST[s].name,leute:S.je[o+s]*E.fa,eff:R.eff[s],grund:E.gV[s],zusatz:E.zV[s],laune:S.lau[o+s],mob:S.mob[o+s],abh:Math.min(100,R.zeilen[s])};st.push(e);lsum+=e.laune*e.eff}
 var EL=SD.SJ.elend,el=S.el[k];
 return{tag:S.t[k],staende:st,laune:R.ein>0?lsum/R.ein:0,arbeit:R.arbeit,
  elend:{n:el,ziel:R.elendZiel,tenements:el>0.5?Math.ceil(el/EL.tenement):0,art:S.g[k]>=EL.ab&&el>=EL.tenement?'rookery':el>0.5?'tenement':null,abh:el>0.5?Math.min(100,R.zeilen[NS]):0},
  vices:R.vices.map(function(x){return{ware:x.ware,name:x.name,echt:x.echt,abh:x.abh,zug:x.zug,nutzer:x.nutzer,entzug:x.entzug,problem:x.problem,ban:x.ban,bt:x.bt}}),viceBedarf:R.bv,viceZug:R.zug,entzug:R.entzug,
  verbote:SD.VB?verbote(SD,S,k):null,beschlag:SD.VB?S.bs[k]:0,sucht:N15E5?sucht(SD,S,M,k):null,verlauf:N15E5?verlauf(S,k):null}}   // N15e5
// N15e2a: alle Banne eines Orts (auch Vices ohne Nutzer), art problem/vorab, Tage seit dem Bann (nur Problem-Bann), Schwarzmarktfaktor
function verbote(SD,S,k){var L=[],NV=SD.NV;for(var v=0;v<NV;v++){var b=S.ban[k*NV+v];if(b)L.push({ware:SD.V[v].ware,name:SD.V[v].name,echt:SD.V[v].echt,art:b===2?'vorab':'problem',tage:b===1?S.bh[k*NV+v]:0,aufschlag:SD.VB.aufschlag})}return L}

// Spielstand: nur der veränderliche Zustand (je, hoch, g, ve kommen beim Vorbereiten wieder aus Seed und Ortsbilanz). PK = {packen, auspacken} aus markt.js
var FELDER=[['mob',0],['lau',0],['el',0],['abh',0],['pw',0],['t',0],['ini',0]];
var FELDER2=[['ban',0],['bh',0],['bs',0],['vl',0],['pk',0],['bg',0]];   // bg: N16d
   // pk: N15e4a   // vl: N15e5 Verlauf   // N15e2a: Verbote (optional beim Laden)
function sichern(S,PK){var o={n:S.n,NV:S.NV};FELDER.concat(FELDER2).forEach(function(x){o[x[0]]=PK.packen(S[x[0]],x[1])});return o}
function laden(S,o,PK){if(!o||o.n!==S.n||o.NV!==S.NV)return false;var T={};
 for(var i=0;i<FELDER.length;i++){var f=FELDER[i][0],A=new S[f].constructor(S[f].length);if(!PK.auspacken(o[f],A))return false;T[f]=A}
 for(i=0;i<FELDER2.length;i++){f=FELDER2[i][0];A=new S[f].constructor(S[f].length);if(o[f]==null)continue;if(!PK.auspacken(o[f],A))return false;T[f]=A}   // N15e2a: alte Stände ohne Bann behalten die Vorab-Banne
 for(var f in T)S[f].set(T[f]);return true}
// Ohne gespeicherten Stand (alter Spielstand): Zustand ab dem geladenen Markttag frisch beginnen
function abHeute(S,M){for(var k=0;k<S.n;k++){S.t[k]=M.tag[k];S.ini[k]=0}}

// ── N15e5 Sucht sichtbar und Statistik (Thomas 23.11.2026). Nur lesen, rechnet keinen Tag weiter, kein Einfluss auf Markt und Stadtrechnung. Notausschalter ?n15e5=0 ──
var N15E5=!(root.location&&/[?&]n15e5=0/.test(root.location.search||''));
// Leute je Zeile (sechs Stände ohne Auf- und Abstieg, Elendsviertel aus den Wretches), für Auskunft und Statistik
function zeilenLeute(S,M,k){var o=k*NS,fa=M.f[k]||1,L=new Float64Array(NR);for(var s=0;s<NS;s++)L[s]=S.je[o+s]*fa;var el=Math.min(S.el[k],L[0]);L[0]-=el;L[NS]=el;return L}
// Abhängige (Prozent der Zeile) und Entzug je Zeile und Vice wie in tag(), Zugang z aus den heutigen Eingängen. Rückgabe Felder NR × NV
function matrix(SD,S,M,k,L){var NV=SD.NV,E=eingang(SD,M,k),VI=SD.SJ.vice,ao=k*NR*NV,vo=k*NV,se=0,nf=0,Bv=0,v,r,A=new Float64Array(NR*NV),N=new Float64Array(NR*NV);
 for(v=0;v<NV;v++){se+=S.ve[vo+v];if(!SD.V[v].fern)nf++}for(r=0;r<NR;r++)Bv+=(r<NS?VI.kopf[r]:VI.elend)*L[r];
 var zg=E.zr?0:Bv>1e-9?Math.min(1,(E.va+VI.schmuggel*S.el[k])/Bv):0;
 var VB=SD.VB&&S.ban?SD.VB:null;   // gebannt (N15e2a): Zugang wie in tag() über Schmuggler und Hehler
 var ein=0;for(r=0;r<NR;r++)ein+=L[r];
 for(v=0;v<NV;v++){var an=se>1e-9?S.ve[vo+v]/se:SD.V[v].fern?0:1/(nf||1),bn=VB?S.ban[vo+v]:0,pg=S.pk?S.pk[(vo+v)*2]:0,pe=S.pk?S.pk[(vo+v)*2+1]:0;for(r=0;r<NR;r++){var z=an>0?(bn?(E.zb?E.zb[r]:(r<NS?zg*VB.zugang:zg)):E.zr?E.zr[r]:zg):0,a=S.abh[ao+r*NV+v];if(pg>0||pe>0)z=Math.min(1,z+spieler(pg,pe,r,L,ein));A[r*NV+v]=a;N[r*NV+v]=a*(1-z)}}   // N15e4a
 return{A:A,N:N}}
function r2(x){return Math.round(x*100)/100}
// Ort k für die Profile (sucht.js zieht daraus fest je Person): Abhängige und Entzug je Zeile und Vice, eigener Anbau, Schmuggel im Elendsviertel
function sucht(SD,S,M,k){if(!S.ini[k])return null;var NV=SD.NV,L=zeilenLeute(S,M,k),X=matrix(SD,S,M,k,L),vo=k*NV;
 return{tag:S.t[k],NR:NR,NV:NV,vices:SD.V.map(function(x,v){return{ware:x.ware,name:x.name,echt:x.echt,lokal:!S.hv[k]&&S.ve[vo+v]>0,ban:S.ban?S.ban[vo+v]:0}}),
  abh:Array.prototype.map.call(X.A,r2),en:Array.prototype.map.call(X.N,r2),elend:L[NS]>0.5}}
// Verlauf des Orts: VLN Wochenwerte, älteste zuerst, Abhängige in % (null = noch nicht gemessen)
function verlauf(S,k){var w=Math.floor(S.t[k]/VLW),L=[],da=0;for(var j=VLN-1;j>=0;j--){var q=w-j,x=q>0?S.vl[k*VLN+q%VLN]:0;if(x)da++;L.push(x?(x-1)/2.5:null)}return da?L:null}
// Statistik über eine Liste von Orten (Herrschaft) oder alle (Welt): Anteil Abhängiger gesamt, je Vice und Stand, Entzug, Verlauf, Problemorte, Hauptlieferanten (eigener Anbau)
function stat(SD,S,M,ks,nameVon){var NV=SD.NV,R={orte:0,einw:0,hooked:0,entzug:0},HV=new Float64Array(NV),EV=new Float64Array(NV),PM=new Float64Array(NV),PO=new Int32Array(NV),
  RL=new Float64Array(NR),BO=new Int32Array(NV),RH=new Float64Array(NR),VS=new Float64Array(VLN),VW=new Float64Array(VLN),G=[],i,v,r;
 var n=ks?ks.length:S.n;for(i=0;i<n;i++){var k=ks?ks[i]|0:i;if(k<0||k>=S.n||!S.ini[k])continue;var L=zeilenLeute(S,M,k),X=matrix(SD,S,M,k,L),tot=0;R.orte++;
  for(r=0;r<NR;r++){tot+=L[r];RL[r]+=L[r];for(v=0;v<NV;v++){var h=X.A[r*NV+v]/100*L[r],e=X.N[r*NV+v]/100*L[r];HV[v]+=h;EV[v]+=e;RH[r]+=h}}
  R.einw+=tot;var vo=k*NV;for(v=0;v<NV;v++){var p=S.pw[vo+v];if(p>PM[v])PM[v]=p;if(p>=50)PO[v]++;if(S.ban&&S.ban[vo+v])BO[v]++;if(!S.hv[k]&&S.ve[vo+v]>0)G.push([S.ve[vo+v],k,v])}
  var V=verlauf(S,k);if(V)for(var j=0;j<VLN;j++)if(V[j]!=null){VS[j]+=V[j]*tot;VW[j]+=tot}}
 for(v=0;v<NV;v++){R.hooked+=HV[v];R.entzug+=EV[v]}
 G.sort(function(a,b){return b[0]-a[0]});
 R.vices=SD.V.map(function(x,v){return{ware:x.ware,name:x.name,echt:x.echt,hooked:HV[v],entzug:EV[v],problem:PM[v],problemOrte:PO[v]}}).filter(function(x){return x.hooked>0.5||x.problem>0});
 R.vices.sort(function(a,b){return b.hooked-a.hooked});
 R.staende=[];for(r=0;r<NR;r++)if(RL[r]>0.5)R.staende.push({key:r<NS?SD.ST[r].key:'slum',name:r<NS?SD.ST[r].name:null,leute:RL[r],hooked:RH[r]});
 R.verlauf=[];var da=0;for(j=0;j<VLN;j++){R.verlauf.push(VW[j]>0?VS[j]/VW[j]:null);if(VW[j]>0)da++}if(!da)R.verlauf=null;
 R.lieferanten=G.slice(0,5).map(function(g){return{k:g[1],name:nameVon?nameVon(g[1]):String(g[1]),ware:SD.V[g[2]].ware,vice:SD.V[g[2]].name,menge:g[0]}});
 R.anbauOrte=G.length;R.verbote=[];for(v=0;v<NV;v++)if(BO[v])R.verbote.push({ware:SD.V[v].ware,name:SD.V[v].name,orte:BO[v]});R.verbote.sort(function(a,b){return b.orte-a.orte});   // Banne je Vice (N15e2a): in wie vielen Orten
 return R}
// Schild der Weltkarte (Schalter „Addiction“): Abhängige in % und häufigstes Vice
function schild(SD,S,M,k){if(!S.ini[k])return null;var NV=SD.NV,L=zeilenLeute(S,M,k),ao=k*NR*NV,tot=0,h=new Float64Array(NV),r,v,b=-1,bh=0,H=0;
 for(r=0;r<NR;r++){tot+=L[r];for(v=0;v<NV;v++)h[v]+=S.abh[ao+r*NV+v]/100*L[r]}for(v=0;v<NV;v++){H+=h[v];if(h[v]>bh){bh=h[v];b=v}}
 return{p:tot>0?Math.min(100,100*H/tot):0,v:b,name:b>=0?SD.V[b].name:null}}

var API={NS:NS,NR:NR,anfix:anfix,kippen:kippen,spieler:spieler,sucht:sucht,stat:stat,schild:schild,verlauf:verlauf,daten:daten,neu:neu,setze:setze,eingang:eingang,tag:tag,bis:bis,info:info,sichern:sichern,laden:laden,abHeute:abHeute};
root.AT3STADTR=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
