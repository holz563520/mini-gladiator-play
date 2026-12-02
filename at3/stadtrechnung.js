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
var NS=6;

// Daten: SJ = stadtrechnung.json, VJ = vices.json, MD = markt.daten(), rez = rezepte.json
function daten(SJ,VJ,MD,rez){var gb={};
 function gruppe(x){var w=x.w||(x.oder&&x.oder[0]);if(w)return MD.wg[w]!=null?MD.wg[w]:-1;if(x.gruppe){var q=MD.gi[x.gruppe];if(q==null&&x.gruppe==='exotic')q=MD.gi.food;return q==null?-1:q}return -1}
 var ST=MD.stufen.slice(0,NS).map(function(s){return{key:s.key,name:s.name,grund:(s.grund||[]).map(gruppe).filter(function(g){return g>=0}),zusatz:(s.zusatz||[]).map(gruppe).filter(function(g){return g>=0})}});
 var aus={};((rez&&rez.rezepte)||[]).forEach(function(r){(aus[r.geb]||(aus[r.geb]=[])).push.apply(aus[r.geb],(r.aus||[]).map(function(a){return a.w}))});
 var V=((VJ&&VJ.vices)||[]).map(function(v){var W=[v.ware].concat(aus[v.anbau]||[]).filter(function(w,i,a){return a.indexOf(w)===i&&MD.W[w]});
  return{ware:v.ware,name:MD.W[v.ware]?MD.W[v.ware].name:v.ware,laune:+v.laune||0,tempo:+v.tempo||0,abh:+v.abhaengigkeit||1,fern:!!v.fern,waren:W}});
 var HV=[];V.forEach(function(v,i){if(!v.fern)HV.push(i)});
 return{SJ:SJ,MD:MD,ST:ST,V:V,NV:V.length,HV:HV,vg:MD.gi.vice==null?-1:MD.gi.vice}}

function neu(SD,n){var NV=SD.NV;return{n:n,NV:NV,je:new Float32Array(n*NS),hoch:new Uint8Array(n),g:new Uint8Array(n),ve:new Float32Array(n*NV),
 mob:new Float32Array(n*NS),lau:new Float32Array(n*NS),el:new Float32Array(n),abh:new Float32Array(n*NV),t:new Int32Array(n),ini:new Uint8Array(n)}}
// Ort k aus Ortsbilanz b und Strömen fl (markt.fluss) setzen, Zustand auf Tag 0
function setze(SD,S,k,b,fl){var o=k*NS,h=0;for(var s=0;s<NS;s++){var x=(b.stufen&&b.stufen[s])||0;S.je[o+s]=x;if(x>0)h=s+1;S.mob[o+s]=0;S.lau[o+s]=0}
 S.hoch[k]=h;S.g[k]=(b.roh&&b.roh.g)|0;S.el[k]=0;S.t[k]=0;S.ini[k]=0;
 var se=0;for(var v=0;v<SD.NV;v++){var e=0;SD.V[v].waren.forEach(function(w){var x=fl&&fl.waren&&fl.waren[w];if(x)e+=x.an});S.ve[k*SD.NV+v]=e;se+=e;S.abh[k*SD.NV+v]=0}
 // Ohne eigene Erzeugung: zwei Hausvices des Elendsviertels (fest aus der Ortszelle), Anteil hv[0] und hv[1] (Schmuggel und Hinterhof, bis N15e1 echte Ware bringt)
 if(!(se>0)&&SD.HV.length){var z=((b.roh&&b.roh.zelle)>>>0)*2654435761>>>0,a=SD.HV[z%SD.HV.length],c=SD.HV[((z>>>8)%(SD.HV.length-1)+1+z%SD.HV.length)%SD.HV.length],H=SD.SJ.vice.haus||[.7,.3];
  S.ve[k*SD.NV+a]=H[0];S.ve[k*SD.NV+c]+=H[1]}}

// Eingänge eines Orts aus dem heutigen Markt (je Aufruf einmal): Versorgung je Stand, Vice-Angebot
function eingang(SD,M,k){var MD=SD.MD,SJ=SD.SJ,G=M.NG,o=k*G,fa=M.f[k],dk=new Float64Array(G),gV=new Float64Array(NS),zV=new Float64Array(NS);
 for(var g=0;g<G;g++){var b=M.be[o+g]*fa;dk[g]=b>1e-9?Math.max(0,1-M.fehl[o+g]/b):1}
 function mittel(L,s){if(!L.length)return 1;var x=0;for(var i=0;i<L.length;i++){var q=L[i],p=M.p[o+q];x+=dk[q]*Math.min(1,SJ.kauf[s]/p)}return x/L.length}
 for(var s=0;s<NS;s++){gV[s]=mittel(SD.ST[s]?SD.ST[s].grund:[],s);zV[s]=mittel(SD.ST[s]?SD.ST[s].zusatz:[],s)}
 var vg=SD.vg,va=vg>=0?M.an[o+vg]*fa+M.v[o+vg]/(MD.MJ.sollTage||10):0;
 return{fa:fa,gV:gV,zV:zV,va:va}}

// Ein Tag für Ort k (Vice-Zugang: Markt + Schmuggel des Elendsviertels je Bewohner) mit den Eingängen E; L = Hilfsfeld (NS), R = Hilfsfeld für Rückgabe (optional, für info)
var L_=new Float64Array(NS),EF_=new Float64Array(NS);   // Hilfsfelder (keine Neuanlage je Tag)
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
 // Vices
 var VI=SJ.vice,NV=SD.NV,vo=k*NV,Bv=VI.elend*el,v;for(s=0;s<NS;s++)Bv+=VI.kopf[s]*eff[s];
 var zug=Bv>1e-9?Math.min(1,(E.va+VI.schmuggel*el)/Bv):0,se=0,nf=0;for(v=0;v<NV;v++){se+=S.ve[vo+v];if(!SD.V[v].fern)nf++}
 var bonus=0,tempo=0,entz=0,VR=R?[]:null;
 for(v=0;v<NV;v++){var X=SD.V[v],an=se>1e-9?S.ve[vo+v]/se:X.fern?0:1/nf,u=ein>0?Bv*an/VI.nutzerJe/ein:0;if(u>1)u=1;
  var z=an>0?zug:0,zi=100*u*z*X.abh/3,a=S.abh[vo+v];a=zi>a?a+(zi-a)*VI.auf*X.abh:a-(a-zi)*VI.abbau;if(a<1e-6)a=0;S.abh[vo+v]=a;
  var en=a*(1-z);bonus+=X.laune*z*u*VI.launeJe;tempo+=X.tempo*z*u*VI.tempoJe;entz+=en;
  if(VR&&(a>0.01||u*z>0.001))VR.push({ware:X.ware,name:X.name,abh:a,zug:z,nutzer:u,entzug:en})}
 // Laune je Stand
 for(s=0;s<NS;s++){var zl=100*(SJ.grund*E.gV[s]+SJ.zusatz*E.zV[s])+bonus-VI.entzugLaune*entz;zl=zl<0?0:zl>100?100:zl;
  S.lau[o+s]=S.ini[k]?S.lau[o+s]+(zl-S.lau[o+s])*SJ.launeDaempf:zl}
 S.ini[k]=1;
 if(R){R.eff=eff;R.ein=ein;R.vices=VR;R.bv=Bv;R.zug=zug;R.arbeit=Math.max(0,100+tempo-VI.entzugArbeit*entz);R.entzug=entz;R.elendZiel=ze}}

// Ort k bis zum Markttag des Orts nachholen (Haken aus markt.bis)
function bis(SD,S,M,k){var d=M.tag[k]-S.t[k];if(d<=0)return 0;var E=eingang(SD,M,k);for(var i=0;i<d;i++)tag(SD,S,k,E,null);S.t[k]=M.tag[k];return d}

// Auskunft für Ort k (rechnet keinen Tag weiter: der Tag wird auf einer Kopie nachgestellt, nur für die abgeleiteten Zahlen)
function info(SD,S,M,k){if(!S.ini[k])return null;var o=k*NS,NV=SD.NV;
 // Kopie: Ort k als Stelle 0 (veränderliche Felder kopiert, feste als Ausschnitt), damit die Auskunft den Zustand nicht weiterrechnet
 var K={je:S.je.subarray(o,o+NS),hoch:Uint8Array.of(S.hoch[k]),g:Uint8Array.of(S.g[k]),ve:S.ve.subarray(k*NV,k*NV+NV),mob:S.mob.slice(o,o+NS),lau:S.lau.slice(o,o+NS),
  el:Float32Array.of(S.el[k]),abh:S.abh.slice(k*NV,k*NV+NV),ini:Uint8Array.of(1)},R={},E=eingang(SD,M,k);
 tag(SD,K,0,E,R);
 var st=[],lsum=0;for(var s=0;s<S.hoch[k];s++){var e={key:SD.ST[s].key,name:SD.ST[s].name,leute:S.je[o+s]*E.fa,eff:R.eff[s],grund:E.gV[s],zusatz:E.zV[s],laune:S.lau[o+s],mob:S.mob[o+s]};st.push(e);lsum+=e.laune*e.eff}
 var EL=SD.SJ.elend,el=S.el[k];
 return{tag:S.t[k],staende:st,laune:R.ein>0?lsum/R.ein:0,arbeit:R.arbeit,
  elend:{n:el,ziel:R.elendZiel,tenements:el>0.5?Math.ceil(el/EL.tenement):0,art:S.g[k]>=EL.ab&&el>=EL.tenement?'rookery':el>0.5?'tenement':null},
  vices:R.vices.map(function(x){return{ware:x.ware,name:x.name,abh:x.abh,zug:x.zug,nutzer:x.nutzer,entzug:x.entzug}}),viceBedarf:R.bv,viceZug:R.zug,entzug:R.entzug}}

// Spielstand: nur der veränderliche Zustand (je, hoch, g, ve kommen beim Vorbereiten wieder aus Seed und Ortsbilanz). PK = {packen, auspacken} aus markt.js
var FELDER=[['mob',0],['lau',0],['el',0],['abh',0],['t',0],['ini',0]];
function sichern(S,PK){var o={n:S.n,NV:S.NV};FELDER.forEach(function(x){o[x[0]]=PK.packen(S[x[0]],x[1])});return o}
function laden(S,o,PK){if(!o||o.n!==S.n||o.NV!==S.NV)return false;var T={};
 for(var i=0;i<FELDER.length;i++){var f=FELDER[i][0],A=new S[f].constructor(S[f].length);if(!PK.auspacken(o[f],A))return false;T[f]=A}
 for(var f in T)S[f].set(T[f]);return true}
// Ohne gespeicherten Stand (alter Spielstand): Zustand ab dem geladenen Markttag frisch beginnen
function abHeute(S,M){for(var k=0;k<S.n;k++){S.t[k]=M.tag[k];S.ini[k]=0}}

var API={NS:NS,daten:daten,neu:neu,setze:setze,eingang:eingang,tag:tag,bis:bis,info:info,sichern:sichern,laden:laden,abHeute:abHeute};
root.AT3STADTR=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
