// WAS DIE DATEI TUT: Die Gladiatorenturniere im gemeinsamen Terminkalender (AT3 Schritt MA2, MANAGER_FAHRPLAN.md): meldet die Phase TR bei AT3TERMINE an. Nur Rechnung, kein Spielstand.
// Alles kommt aus turnierkalender.js und arenaturnier.js, beide bleiben unverändert: Tag, Ort, Stufe, Weg und Ansage sind KAL.naechstes, Preise, Größe des Felds und Einladung ARTEN_T und geladen.
//  Tinte (fest 1): Das Schild hängt (z.tr.plan) oder die Männer sind schon gemeldet (z.tr.t). Ort und Stufe stehen dann, auch wenn der beste Mann stärker wird.
//  Bleistift (fest 0): alle anderen Tage. Gerechnet für die Stufe, auf der das Schild heute hinge (schildStufe des besten Lebenden); der Ort kann bis zur Ansage noch wechseln.
//  name 'tr.name.<art>' (sand, lastman, coffins, funeral, leftovers, challenge) · tage 2 beim großen Turnier · los = letzter Tag, an dem der Weg noch reicht (wie trMeld 'late')
//  preis = alles, was der Sieger mitnimmt (Summe der Rundenpreise) · einlass 'tr.einlass.kaempfe' (noch keine drei Arenakämpfe, es hängt nie ein Schild) · 'tr.einlass.einladung' (großes Turnier ohne Einladung)
// Offene Herausforderung (herausforderung.js): kein Startplatz, steht als Brief 'TR:hf<Nummer>' an ihrem letzten Losschicktag (briefe). min = max = verlangte Männer.
// wesen: alle lebenden Männer; Gründe aus AT3TERMINE.frei für die Zeit vom letzten Losschicktag bis zur Heimkehr, dazu 'hurt' unter GESUND Leben, wenn heute schon der letzte Tag ist, und 'unfit', solange sein Kampfwert „?“ ist.
// chance: kampfchance.js je Runde auf der Stufe der Gegner (kampfrat.js chance rechnet die Übungstage ein). sieg = alle Runden gewinnen, tod = Todesgefahr je Mann über die Runden, die er erreicht,
//  Totenköpfe und Wort aus kampfchance.js reihe für diese Siegchance. Mehrere eigene Plätze: sieg = einer von ihnen gewinnt, tod = Mittel. Wunden, die im Turnier bleiben, sind nicht eingerechnet (eher zu günstig).
// ueben: kampfrat.js wann; bereiche [] = Auto, die Übungskämpfe im Keller, für die die Vorhersage eingemessen ist. null, wenn Üben bis zum Losschicken unter fünf Punkte bringt.
// meldeAn: baut den vorhandenen Befehl (trMeld, bei der Herausforderung fremdKampf mit hf) und gibt ihn an arenaturnier.js oder fremdarena.js. Ort, Größe, Punkt der Stadt und Name der Arena rechnet der Weltkern
//  selbst; das Tor der Arena kennt nur der Bildkern (wahlweise Feld tor, sonst endet der Weg am Punkt der Stadt). Seed fest aus q, Welt und Tag. Erst wenn das Schild hängt, sonst grund 'early'.
// stand: aus dem Zug in fremdarena.js; Ergebnis aus z.tr.letzt (nur das jüngste Turnier) oder der Kampfliste (Feld q, höchstens zwölf Kämpfe und acht Tage). kaempfe = gebuchte Kämpfe dieses Zugs im Buch von
//  fremdarena.js, jeder steht dort genau einmal. platz: Baum = Plätze, die mit ihm ausschieden, + 1; Leiter = Plätze − Siege; Doppel 1 bis 4 nach Siegen. ruhm = RUHM_SIEG je Sieg (+ HF_RUHM).
// Kerne: Weltkern oder Node, kein Zufall. Kosten: KAL.naechstes je Tag und Stufe einmal gemerkt (reine Formel aus Seed, Heimatort, Tag und Stufe), danach nur Nachschlagen.
// Notausschalter ?tr=0 (aus termine-liste.js und in turnierkalender.js), ?ma=0, ?ma2=0. Vorschlag (Regel 11): GESUND 70 wie kampfrat.js.
(function(root){
'use strict';
var TAG=12000, WX=614400, GESUND=70, MIN_GEWINN=.05, NODE=typeof module!=='undefined'&&!!module.exports;
var MOD={};
function lade(g,f){if(root[g])return root[g];if(NODE){try{return MOD[g]||(MOD[g]=require('./'+f))}catch(e){return null}}
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}}return root[g]||null}
function T(){return lade('AT3TERMINE','termine.js')}
function KAL(){return lade('AT3TURNIERKAL','turnierkalender.js')}
function AT(){return lade('AT3ARENATURNIER','arenaturnier.js')}
function FA(){return lade('AT3FREMDARENA','fremdarena.js')}
function AS(){return lade('AT3ARENASTUFE','arenastufe.js')}
function AP(){return lade('AT3ARENAPARK','arenapark.js')}
function SU(){return lade('AT3SCHULE','schulen.js')}
function CH(){return lade('AT3CHANCE','kampfchance.js')}
function KR(){return lade('AT3KAMPFRAT','kampfrat.js')}
function HF(){return lade('AT3FORDERUNG','herausforderung.js')}
function WG(){return root.AT3WG||(NODE?lade('AT3WG','weltgen.js'):null)}
function GLA(){return root.AT3GLAD||(NODE?lade('AT3GLAD','gladiatoren.js'):null)}
function ASSESS(){return root.AT3ASSESS||(NODE?lade('AT3ASSESS','assessment.js'):null)}
function heute(z){return Math.floor((z.tick||0)/TAG)}
function pidVon(w){var m=/^m:(\d+)$/.exec(String(w));return m?+m[1]:null}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function welt(z){return z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
// wie arenaturnier.js heimat, besteStufe und bekannt (dort nicht nach außen gegeben)
function heimat(z){var F=FA(),a=z.gla,p=F&&F._parkKn?F._parkKn(z,a):null;if(!p)return null;var G=GLA(),h=G&&G.ludTor&&G.ludTor(z)||[a.sx,a.sy],d=Math.abs(h[0]-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:F.meile(Math.max(d,Math.abs(h[1]-p.y)))}}
function besteStufe(z){var P=z.gla.per,r=1,id;for(id in P){var p=P[id];if(p&&p.g&&!p.g.dead)r=Math.max(r,AT().schildStufe(p.g))}return r}
function bekannt(z){var a=z.gla,n=0;[a.fa,a.ar].forEach(function(b){if(b&&b.buch&&b.buch.erledigt)n+=Object.keys(b.buch.erledigt).length});return n>=AT().AB_KAEMPFE}

// ── Kalender: je Heimatort, Tag und Stufe einmal gerechnet ──
var MERK={q:'',A:null,K:{},n:0,N:{}};
function merk(w,h){var q=w.seed+'|'+h.k+'|'+h.m;if(MERK.q!==q||MERK.A!==w.A||MERK.n>200)MERK={q:q,A:w.A,K:{},n:0,N:{}};return MERK}
function kal(w,h,tag,stufe){var M=merk(w,h),key=tag+'.'+stufe;if(!(key in M.K)){M.K[key]=KAL().naechstes(w,h,tag,stufe)||null;M.n++}return M.K[key]}
function namen(w,h,k){var M=merk(w,h);if(M.N[k])return M.N[k];var o='',v=null;try{lade('AT3ORTSNAMEN','ortsnamen.js');o=SU().ortName(w,k)}catch(e){}try{v=AP().von(w,k)}catch(e){}
 return M.N[k]={ort:String(o||'').slice(0,80),arena:String(v&&v.name||'').slice(0,120),gr:v?v.gr|0:0}}
function runden(R){return R.form==='leiter'?R.plaetze-1:R.form==='doppel'?3:Math.round(Math.log(R.plaetze)/Math.LN2)}
function gesamt(R,stufe){var S=AS().STUFEN[stufe],p=S?S.preis:0,P=R.preis,g=0,r;if(R.form==='doppel')return Math.round(p*P[0])*2+Math.round(p*P[2]);for(r=0;r<P.length;r++)g+=Math.round(p*P[r]);return g}
function losTag(tag,weg){return Math.max(0,Math.floor(((tag+1)*TAG-weg-1)/TAG))}
function termin(z,tag){var A=AT(),K0=KAL();if(!A||A.AUS||!K0||K0.AUS||!z.gla||!z.gla.per)return null;var w=welt(z),h=w&&heimat(z);if(!h)return null;
 var M=z.tr,fest=0,st;if(M&&M.t&&M.t.tag===tag){fest=1;st=M.t.ws}else if(M&&M.plan&&M.plan.tag===tag){fest=1;st=M.plan.stufe}else st=besteStufe(z);
 var K=kal(w,h,tag,st),R=K&&A.ARTEN_T[K.art];if(!K||K.tag!==tag||!R||!R.an)return null;var N=namen(w,h,K.k);
 return{name:'tr.name.'+K.art,tag:tag,tage:R.nacht?2:1,k:K.k,ort:N.ort,arena:N.arena,stufe:K.stufe,weg:K.weg,los:Math.min(tag,losTag(tag,K.weg)),ansage:Math.min(tag,K.ansage),fest:fest,min:1,max:R.eigene,preis:gesamt(R,K.stufe),zug:1,
  einlass:!bekannt(z)?'tr.einlass.kaempfe':R.karte&&!(M&&A.geladen(M,tag))?'tr.einlass.einladung':null}}

// ── Offene Herausforderung als Brief ──
function offen(z){var H=HF(),o=z.hf&&z.hf.offen;return H&&!H.AUS&&o&&!o.st&&heute(z)<=o.frist&&o.stufe>=1&&o.stufe<=5?o:null}
function hfVon(z,t){var m=t&&/^TR:hf(\d+)$/.exec(String(t.id)),o=m?offen(z):null;return o&&o.id===+m[1]?o:null}
function wegZu(w,h,k,weit){var L=KAL().umkreis(w,h,weit),i;for(i=0;i<L.length;i++)if(L[i].k===k)return L[i].t;return 0}
function briefe(z){var o=z.gla?offen(z):null,w=o&&welt(z),h=w&&heimat(z);if(!h||!KAL())return[];var N=namen(w,h,o.k);
 return[{id:'TR:hf'+o.id,name:'tr.name.challenge',tag:o.frist,tage:1,k:o.k,ort:N.ort,arena:N.arena,stufe:o.stufe,weg:wegZu(w,h,o.k,HF().WEIT||2),los:o.frist,ansage:Math.min(o.frist,o.tag|0),fest:1,min:o.n,max:o.n,preis:o.preis|0,zug:1,einlass:null}]}

// ── Wer könnte? ──
function wesen(z,t){var a=z.gla,C=T(),A=ASSESS(),d=heute(z),von=Math.max(d,t.los),bis=t.tag+t.tage-1+Math.ceil(t.weg/TAG),L=[],id;
 for(id in a.per){var p=a.per[id],w='m:'+id;if(!p||!p.g||p.g.dead||(p.zustand&&p.zustand.tot))continue;var f=C.frei(z,w,von,bis);
  if(!f.ok)L.push({id:w,ok:0,grund:f.grund,bis:f.bis});else if(von<=d&&p.hp!=null&&p.hp<GESUND)L.push({id:w,ok:0,grund:'hurt',bis:null});
  else if(A&&A.bekannt&&!A.bekannt(+id,'kampfwert',z))L.push({id:w,ok:0,grund:'unfit',bis:null});else L.push({id:w,ok:1})}
 return L}

// ── Chance ──
function leute(z,ids){var a=z.gla,A=ASSESS(),L=[],i,pid,p;if(!Array.isArray(ids)||ids.length<1||ids.length>3)return null;
 for(i=0;i<ids.length;i++){pid=pidVon(ids[i]);p=pid==null?null:a.per[pid];if(!p||!p.g||p.g.dead||(A&&A.bekannt&&!A.bekannt(pid,'kampfwert',z)))return null;L.push(p.g)}return L}
function eine(gs,stufe,plus){var K=KR();return plus>0&&K&&K.chance?K.chance(gs,stufe,plus):CH().schaetze(gs,stufe)}
function artVon(t){var m=/^tr\.name\.(\w+)$/.exec(String(t&&t.name));return m?m[1]:''}
function chance(z,t,ids,plus){var un={unbekannt:1},C=CH(),gs=C&&z.gla?leute(z,ids):null,o=hfVon(z,t);if(!gs)return un;if(o||artVon(t)==='challenge')return o&&o.n===gs.length?eine(gs,o.stufe,plus):un;
 var R=AT()&&AT().ARTEN_T[artVon(t)],n,sieg=1,tod=0,i;if(!R||gs.length>R.eigene)return un;n=runden(R);
 function platz(g){var p=1,lebt=1,r,c;for(r=0;r<n;r++){c=eine(g,R.stufen?R.stufen[Math.min(r,R.stufen.length-1)]:t.stufe,plus);if(!c||c.unbekannt)return null;lebt*=1-p*c.tod;p*=c.sieg}return{sieg:p,tod:1-lebt}}
 var P=R.je>1?[platz(gs)]:gs.map(function(g){return platz([g])});if(P.some(function(x){return !x}))return un;
 for(i=0;i<P.length;i++){sieg*=1-P[i].sieg;tod+=P[i].tod/P.length}sieg=1-sieg;var r=C.reihe(sieg);return{sieg:sieg,tod:tod,wort:r[2],skulls:r[1]}}
function ueben(z,t,id){var K=KR(),o=hfVon(z,t);if(!K||!K.wann||K.AUS)return null;var w=K.wann(z,{stufe:o?o.stufe:t.stufe,los:t.los},[id]);
 return w&&!w.heute.unbekannt&&!w.danach.unbekannt&&w.tage>0&&w.danach.sieg-w.heute.sieg>=MIN_GEWINN?{bereiche:[],tage:w.tage,satz:'tr.ueben.auto'}:null}

// ── Anmelden: der vorhandene Befehl ──
function saat(q,w,tag){var h=0x811c9dc5,i;for(i=0;i<q.length;i++)h=Math.imul(h^q.charCodeAt(i),0x01000193);return mix(h^w.seed^Math.imul(tag+1,0x9e3779b1))}
function meldeAn(z,o){var t=o.termin,w=welt(z),h=w&&heimat(z),G=WG(),ids=o.ids.map(pidVon),hf=hfVon(z,t),a=z.gla,m;if(!h||!G||!G.ortPunkt||ids.some(function(i){return i==null}))return{ok:0,grund:'world'};
 var N=namen(w,h,t.k),c=w.A.orte[t.k]&0xffffff,p=G.ortPunkt(w.seed,w.A,c%G.GW,(c/G.GW)|0),b={q:o.q,k:t.k,ort:N.ort,gr:N.gr,x:((p[0]|0)%WX+WX)%WX,y:p[1]|0,ids:ids,seed:saat(o.q,w,t.tag),arena:N.arena};
 if(Array.isArray(o.tor)&&o.tor.length===2)b.tor=[o.tor[0],o.tor[1]];
 if(hf){b.s=hf.s;b.gk=hf.gk;b.hf=hf.id;if(!FA().ARTEN.fremdKampf(b))return{ok:0,grund:'invalid'};FA().befehl(z,'fremdKampf',b);m=a.fa&&a.fa.meld;return m&&m.q===o.q&&m.ok?{ok:1}:{ok:0,grund:m&&m.q===o.q&&m.grund||'invalid'}}
 if(artVon(t)==='challenge')return{ok:0,grund:'gone'};
 var A=AT(),M=z.tr;if(!M||!M.plan||M.plan.tag!==t.tag)return{ok:0,grund:M&&M.t&&M.t.tag===t.tag?'busy':'early'};
 b.tag=t.tag;b.hoch=o.hoch?1:0;if(!A.ARTEN.trMeld(b))return{ok:0,grund:'invalid'};A.befehl(z,'trMeld',b);m=z.tr.meld;return m&&m.q===o.q&&m.ok?{ok:1}:{ok:0,grund:m&&m.q===o.q&&m.grund||'invalid'}}

// ── Stand und Ergebnis ──
function gebucht(z,q){var B=z.gla.fa&&z.gla.fa.buch&&z.gla.fa.buch.erledigt,n=0,k;for(k in B||{})if(k===q||k.indexOf(q+'#')===0)n++;return n}
function platzVon(L,R){if(L.eigen)return 1;var raus=0;(L.F||[]).forEach(function(S){if(S&&S.e)raus=Math.max(raus,S.raus|0)});
 return R.form==='leiter'?Math.max(2,R.plaetze-(L.siege|0)):R.form==='doppel'?Math.max(2,4-Math.min(2,L.siege|0)):Math.max(2,Math.floor(R.plaetze/Math.pow(2,Math.max(1,raus)))+1)}
function ergVon(z,q){var F=FA(),M=z.tr,L=M&&M.letzt,R,G=z.gla.fa&&z.gla.fa.log||[],i,e,n=gebucht(z,q),s;
 if(L&&L.q===q&&(R=AT().ARTEN_T[L.art])){s=L.siege|0;return{q:q,sieg:L.eigen?1:0,platz:platzVon(L,R),kaempfe:Math.max(n,s),siege:s,gold:L.gold|0,ruhm:s*F.RUHM_SIEG,tot:[],schwer:[]}}
 for(i=G.length-1;i>=0;i--){e=G[i];if(e&&e.q===q){s=e.sieger===0?1:0;return{q:q,sieg:s,platz:s?1:2,kaempfe:1,siege:s,gold:e.preis|0,ruhm:s?F.RUHM_SIEG+(e.hf?F.HF_RUHM:0):0,tot:[],schwer:[]}}}
 return null}
function stand(z,q){var a=z.gla,F=a&&a.fa,t=F&&F.zug?F.zug.filter(function(x){return x&&x.q===q})[0]:null,M=z.tr,d=heute(z),e;if(!a)return null;
 if(t){if(t.bs||!(t.zu===0||t.zu===1||t.zu===2)||!(t.an>0))return null;var weg=Math.max(0,(t.an|0)-(t.ab|0)),mt=M&&M.t&&M.t.q===q?M.t:null,R=mt&&AT().ARTEN_T[mt.art];
  return{zu:t.zu===0?'hin':t.zu===1?'da':'heim',heim:t.zu===2?Math.max(d,Math.floor(t.heim/TAG)):Math.max(d,mt?mt.tag+(R&&R.nacht?1:0)+Math.ceil(weg/TAG):Math.floor(((t.an|0)+weg)/TAG)),erg:t.zu===2?ergVon(z,q):null}}
 e=ergVon(z,q);return e?{zu:'fertig',heim:d,erg:e}:null}

var P={id:'TR',termin:termin,wesen:wesen,chance:chance,ueben:ueben,meldeAn:meldeAn,stand:stand,briefe:briefe};
var K=T(),M0=K&&K.melde?K.melde(P):null;
if(NODE)module.exports={phase:P,gemeldet:M0,_heimat:heimat,_besteStufe:besteStufe,_gesamt:gesamt,_losTag:losTag};
})(typeof self!=='undefined'?self:this);
