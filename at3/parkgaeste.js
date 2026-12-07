// WAS DIE DATEI TUT: Parkgäste als Figuren (AT3 Schritt SB1b, Blocker aus dem Spielbarkeits-Durchlauf 1). Die Gäste des Parkbetriebs (parkbetrieb.js, SB1a)
// laufen sichtbar: vom Parkeingang über Ring und Nebenwege (nie über den Dienstweg) zur Attraktion, stehen dort in der Warteschlange (Queue Path vom
// Eingangshäuschen zum Tor), verschwinden zur Vorstellung im Gebäude und kommen am Ausgangshäuschen wieder heraus, gehen zu Gruel Cart, Beer Tent und Latrine,
// schlendern dazwischen und gehen zum Eingang zurück, wenn der Betrieb sie entlässt. Die Rechnung (Gäste, Gold, Schlange, Beschwerden) bleibt ganz in
// parkbetrieb.js; diese Datei liest nur z.pbt und z.kb und ändert nichts davon: kein Spielstand, kein Fingerabdruck, kein Gameplay.
// Gezeichnet werden die Gäste wie die Arena-Zuschauer (besucher.js AR2b): gleiche Meldung je Takt (9 Zahlen je Figur, Kennung ab KENNUNG), gleiche Kartenblätter
// der 60 Besuchertypen, gleiches Gleiten, Gehen und Stehen, Antippen und First Person in weltkarte.js; der Weltkern hängt sie an die Zuschauer-Meldung an.
// Laufen wie besucher.js laufen(): Feld für Feld, 1 Feld/s (je Gast 0,8–1,25), 4 Nachbarn. Wege: je Ziel EINE Abstandskarte über die Wegfelder des Parks
// (fertig, ohne Dienstweg, Queue Path nur zum Anstehen), einmal je Parkstand gerechnet, höchstens ein Ziel je Takt neu; jeder Gast folgt ihr Schritt für Schritt.
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): je Takt fest je Gast (höchstens MAX Figuren), Abstandskarten nur über die Parkwege; gemeldet werden nur Gäste
// in den Kartenstücken des Fensters um den Blick (z.wg.stuecke, 7 × 7), gezeichnet nur, wer im Bild ist (weltkarte.js). Nichts wächst mit der Welt.
// Vorschläge (Regel 11, nur Darstellung): Tempo, STEH (Bude 3 s), DRIN (Vorstellung 15 s im Gebäude), 6 Schlenderpunkte. Notausschalter ?sb1b=0.
(function(root){
'use strict';
var RAUS=4800, ST=64, WX=ST*9600, WY=ST*4800, KENNUNG=0x40000000, MAX=1536, MELD=9, TPF=20, STEH=60, DRIN=300, BUMMEL=6, SEK=20;
var B_HIN=1, B_SCHLANGE=2;      // Zustände wie besucher.js (gehen bzw. stehen; drinnen und Sitzen gibt es hier nicht)
var GEH=0, ANSTEHEN=1, IM_HAUS=2, STEHT=3, GEHT_HEIM=4, IM_THEATER=5;      // N12i1b: im Theater sichtbar (theatergaeste.js)
var D_ESSEN=1, D_TRINKEN=2, D_LATRINE=4, D_ATTR=8, D_MEHR=16;      // B8: D_MEHR weitere Bude (budenbetrieb.js)
function BUD(){return root.AT3BUDEN||(typeof module!=='undefined'&&module.exports?require('./budenbetrieb.js'):null)}
var AUS=!!(root.location&&/[?&]sb1b=0/.test(root.location.search||''));
// BW2 (BEWEGUNG_FAHRPLAN.md): Gemüt, Gangart mit echtem Tempo, Pausen (stehen, umschauen, ausruhen, staunen, warten), kleine Umwege. Nur Darstellung des Parkbetriebs wie der Rest
// dieser Datei: z.pbt wird nur gelesen, nichts gespeichert. Gemüt nach den Regeln von crowdledger.js (Murren → grantig/wütend, Schlange → ungeduldig, Vorstellung gesehen → froh),
// dazu müde gegen Ende, berauscht nach Beer Tent oder Vice Tent, kurz begeistert nach der Vorstellung. Gangwort in Feld 7 der Meldung (dir | wort << 4, gang.js wort).
// Zahlen Vorschläge (Regel 11). Notausschalter ?bw2=0 (aus auch mit ?bw0=0, ohne Gangbaukasten keine Gangarten).
var BW2AUS=!!(root.location&&/[?&]bw[02]=0/.test(root.location.search||''));
var PAUSE=6, ABSCHNITT=6, MUEDE_AB=70, MUEDE_P=45, BEGEISTERT_P=25, BEGEISTERT_T=600, RAUSCH_P=30, RAUSCH_VON=1200, RAUSCH_BIS=2400, VICE_P=60, UMWEG_P=12, UMWEG_TORKEL=35, RAND=64;
var GGM=null;function GG(){if(GGM)return GGM;if(root.AT3GANG)return GGM=root.AT3GANG;if(typeof module!=='undefined'&&module.exports)return GGM=require('./gang.js');try{importScripts('gang.js'+((root.location&&root.location.search)||''))}catch(e){return null}return GGM=root.AT3GANG||null}
function bw2(){return !BW2AUS&&!!GG()}
var SB23=!(root.location&&/[?&]sb23b=0/.test(root.location.search||''));      // SB23b (zweite Fassung, 07.12.2026): Eingang nach Erreichbarkeit, Figuren ohne Gast nach RAUS Ticks weg, Platz für neue Gäste
var DX=[1,0,-1,0], DY=[0,1,0,-1];
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
// N12i1b: Theatergäste gehen sichtbar zu ihrem Platz (theatergaeste.js, nur Weltkern). hinein() statt IM_HAUS; Notausschalter ?n12i1b=0
function TG(){if(root.AT3THEATERGAESTE)return root.AT3THEATERGAESTE;if(typeof module!=='undefined'&&module.exports)return require('./theatergaeste.js');try{importScripts('theatergaeste.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3THEATERGAESTE||null}
// N12k2c1: Zuschauer der Rennbahn gehen sichtbar zu ihrem Stehplatz (rennbahngaeste.js, gleicher Ablauf wie das Theater, v.dm merkt die Datei). Notausschalter ?n12k2c=0
function RBG(){if(root.AT3RENNBAHNGAESTE)return root.AT3RENNBAHNGAESTE;if(typeof module!=='undefined'&&module.exports)return require('./rennbahngaeste.js');try{importScripts('rennbahngaeste.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3RENNBAHNGAESTE||null}
function DM(v){return v.dm||TG()}
function hinein(z,v){var b=z.kb.bauten[v.a],T=b&&b.id==='park-theatre'?TG():b&&b.id==='racetrack'?RBG():b&&b.id==='fighting-pit'?KGG():b&&b.id==='hall-of-dead'?TFG():b&&b.id==='slave-market'?SMG():b&&(b.id==='arena-bath'||b.id==='massage')?BDG():b&&(b.id==='menagerie'||b.id==='beastrium')?TSG():null;if(T&&T.start(z,v,b,v.a)){v.mode=IM_THEATER;v.dm=T;return}v.mode=IM_HAUS;v.bis=z.tick+DRIN}
// N12k5c: Hall of the Fallen: Trauernde und Neugierige gehen zu den Gräbern, Priester am Altar (totenhalle-gaeste.js, v.dm merkt die Datei). Notausschalter ?n12k5c=0
function TFG(){if(root.AT3TOTENHALLEGAESTE)return root.AT3TOTENHALLEGAESTE;if(typeof module!=='undefined'&&module.exports)return require('./totenhalle-gaeste.js');try{importScripts('totenhalle-gaeste.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3TOTENHALLEGAESTE||null}
// N12k6: Sklavenmarkt: Zuschauer vor der Bühne, Händler auf der Bühne (sklavenmarkt-gaeste.js). Notausschalter ?n12k6=0
function SMG(){if(root.AT3SKLAVENMARKTGAESTE)return root.AT3SKLAVENMARKTGAESTE;if(typeof module!=='undefined'&&module.exports)return require('./sklavenmarkt-gaeste.js');try{importScripts('sklavenmarkt-gaeste.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3SKLAVENMARKTGAESTE||null}
function smHaendler(z){var M=SMG();return M&&M.hatMarkt(z)?M.haendler(z):[]}
// N12k4c1: Arena Baths und Oil & Massage: Gäste im Becken, auf den Bänken und Massagebänken, Personal (bad-gaeste.js, v.dm merkt die Datei). Notausschalter ?n12k4c=0
function BDG(){if(root.AT3BADGAESTE)return root.AT3BADGAESTE;if(typeof module!=='undefined'&&module.exports)return require('./bad-gaeste.js');try{importScripts('bad-gaeste.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3BADGAESTE||null}
// N12k3c2: Menagerie und Beastrium: Gaffer an den Schaupunkten, Tierpfleger (Gäste-Teil von tierschau.js, v.dm merkt ihn). Notausschalter ?n12k3c=0
var TSM=null;function TSG(){var T=TSM||root.AT3TIERSCHAU;if(!T){if(typeof module!=='undefined'&&module.exports)T=require('./tierschau.js');else{try{importScripts('tierschau.js'+((root.location&&root.location.search)||''))}catch(e){return null}T=root.AT3TIERSCHAU}}TSM=T||null;return T&&!T.cAus()?T.gaeste:null}
function hatTierschau(z){var B=z&&z.kb&&z.kb.bauten;if(B)for(var i=0;i<B.length;i++)if(B[i].fertig&&(B[i].id==='menagerie'||B[i].id==='beastrium'))return true;return false}
function hatBad(z){var B=z&&z.kb&&z.kb.bauten;if(B)for(var i=0;i<B.length;i++)if(B[i].fertig&&(B[i].id==='arena-bath'||B[i].id==='massage'))return true;return false}
function hatHalle(z){var B=z&&z.kb&&z.kb.bauten;if(B)for(var i=0;i<B.length;i++)if(B[i].fertig&&B[i].id==='hall-of-dead')return true;return false}
// N12k1c: Kampfgrube: stehende Zuschauer (kampfgrube-gaeste.js), gleicher Ablauf wie das Theater (v.dm merkt die Datei). Notausschalter ?n12k1c=0
function KGG(){if(root.AT3KAMPFGRUBEGAESTE)return root.AT3KAMPFGRUBEGAESTE;if(typeof module!=='undefined'&&module.exports)return require('./kampfgrube-gaeste.js');try{importScripts('kampfgrube-gaeste.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3KAMPFGRUBEGAESTE||null}
function PBT(){return root.AT3PARKBETRIEB||(typeof module!=='undefined'&&module.exports?require('./parkbetrieb.js'):null)}
function um(X){X%=WX;return X<0?X+WX:X}
function dx1(a,b){var d=b-a;return d>1?d-WX:d<-1?d+WX:d}
function richtung(dx,dy){return dx>0?0:dx<0?3:dy>0?1:2}
function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}      // wie parkbetrieb.js
function key(X,Y){return Y*WX+X}
function neu(){return{sig:'',n:0,FX:null,FY:null,Q:null,NB:null,M:null,poi:[],dist:[],tor:-1,attr:{},bude:{},bummel:[],fig:new Map(),tick:-1,gi:null,giT:-1,ms:0,nah:null}}
var S=neu();

// ── Wegnetz des Parks: fertige Wegfelder des Komplettbaus ohne Dienstweg (Klasse 3); Queue Path (Belag 5) gesondert ──
function signatur(z){var k=z.kb,f=0;k.bauten.forEach(function(b){if(b.fertig)f++});return k.stufe+':'+k.x0+':'+k.y0+':'+k.wege.length+':'+k.offen+':'+f+':'+k.bauten.length}
function netz(z){var k=z.kb,B=BAU(),L=k.wege,M=new Map(),FX=[],FY=[],Q=[],i;
 for(i=0;i+1<L.length;i+=2){var X=L[i],Y=L[i+1],K=key(X,Y);if(M.has(K))continue;var wv=B.wegAt(z,X,Y);if(!wv||((wv>>4)&3)!==3||((wv>>6)&3)===3)continue;M.set(K,FX.length);FX.push(X);FY.push(Y);Q.push((wv&7)===5?1:0)}
 var n=FX.length,NB=new Int32Array(n*4).fill(-1);
 for(i=0;i<n;i++)for(var d=0;d<4;d++){var j=M.get(key(um(FX[i]+DX[d]),FY[i]+DY[d]));if(j!=null)NB[i*4+d]=j}
 S.n=n;S.FX=Int32Array.from(FX);S.FY=Int32Array.from(FY);S.Q=Uint8Array.from(Q);S.NB=NB;S.M=M}
// Wegfeld neben einem Rechteck (Häuschen 1 × 1, Bude w × h), nicht Queue Path, falls möglich; sonst irgendeins; -1 keins
function neben(x,y,w,h,qOk){var best=-1;for(var yy=y-1;yy<=y+h;yy++)for(var xx=x-1;xx<=x+w;xx++){var rand=xx===x-1||xx===x+w||yy===y-1||yy===y+h;if(!rand)continue;
  if((xx===x-1||xx===x+w)&&(yy===y-1||yy===y+h))continue;var j=S.M.get(key(um(xx),yy));if(j==null)continue;if(!S.Q[j])return j;if(qOk&&best<0)best=j}return best}
function poi(f){if(f<0)return -1;var i=S.poi.indexOf(f);if(i>=0)return i;S.poi.push(f);S.dist.push(null);return S.poi.length-1}
// SB23: Wegstücke (Zusammenhang ohne Queue Path) je Feld, dann je Kandidat: erreichbare Attraktionseingänge (Wegfeld neben dem Eingangshäuschen), dann Größe des Stücks
function besterEingang(z,kand,P){var k=z.kb,C=new Int32Array(S.n).fill(-1),gr=[],i,c,d,q=[];
 for(i=0;i<S.n;i++){if(S.Q[i]||C[i]>=0)continue;var nr=gr.length,m=0;C[i]=nr;q.length=0;q.push(i);for(var a=0;a<q.length;a++){c=q[a];m++;for(d=0;d<4;d++){var nb=S.NB[c*4+d];if(nb>=0&&C[nb]<0&&!S.Q[nb]){C[nb]=nr;q.push(nb)}}}gr.push(m)}
 var att=new Int32Array(gr.length);P.attr.forEach(function(a){var b=k.bauten[a];if(!b||!b.ein)return;var e=neben(um(k.x0+b.ein[0]),k.y0+b.ein[1],1,1,true);if(e>=0&&C[e]>=0)att[C[e]]++});
 var best=-1,bw=-1;kand.forEach(function(f){var g=C[f],w=att[g]*1e6+gr[g];if(w>bw){bw=w;best=f}});
 // erreicht kein Kandidat eine Attraktion, ein anderes Stück aber schon: dessen erstes Feld (wie früher ohne Kandidaten das erste Feld der Parkwege)
 var gb=-1,gw=0;for(i=0;i<gr.length;i++)if(att[i]*1e6+gr[i]>gw&&att[i]){gw=att[i]*1e6+gr[i];gb=i}
 if(gb>=0&&(best<0||!att[C[best]]))for(i=0;i<S.n;i++)if(C[i]===gb)return i;return best}
function ziele(z){var k=z.kb,B=BAU(),P=PBT().park(z),i,j;S.poi=[];S.dist=[];S.attr={};S.bude={essen:[],trinken:[],latrine:[]};S.mehr={};S.bummel=[];S.tor=-1;
 // Parkeingang: Parkweg, der an einen fremden begehbaren Weg (Anschluss, Straße) grenzt; sonst das erste Feld der Parkwege
 // SB23: alle solchen Felder sind Kandidaten; genommen wird der, dessen Wegstück (ohne Queue Path) die meisten Attraktionen und Felder erreicht (vorher: der erste
 // in der Bauliste, oft ein abgetrenntes Stück an einem eigenen Anschluss, dann wurden die Gäste zu jedem Ziel „hingestellt“). Notausschalter ?sb23b=0
 var kand=[];for(i=0;i<S.n&&(SB23||!kand.length);i++){if(S.Q[i])continue;for(var d=0;d<4;d++){var X=um(S.FX[i]+DX[d]),Y=S.FY[i]+DY[d];if(S.M.has(key(X,Y)))continue;var wv=B.wegAt(z,X,Y);
   if(B.wegTyp(z,X,Y)>0&&!(wv&&((wv>>6)&3)===3)&&!(wv&&(wv&7)===5)){kand.push(i);break}}}
 if(SB23)S.tor=besterEingang(z,kand,P);else if(kand.length)S.tor=kand[0];
 if(S.tor<0&&S.n){var K0=S.M.get(key(k.wege[0],k.wege[1]));S.tor=K0!=null?K0:0}
 S.tor=poi(S.tor);
 P.attr.forEach(function(a){var b=k.bauten[a];if(!b||!b.ein)return;var ex=um(k.x0+b.ein[0]),ey=k.y0+b.ein[1],e=neben(ex,ey,1,1,true),o=b.aus?neben(um(k.x0+b.aus[0]),k.y0+b.aus[1],1,1,true):e;
  if(e<0)e=neben(um(k.x0+b.x),k.y0+b.y,b.w,b.h,true);if(e<0)return;if(o<0)o=e;
  // Warteschlange: Queue-Path-Felder vom Eingangshäuschen aus, vorn = am weitesten weg (am Tor)
  var lin=[],seen=new Set(),q=[];for(var yy=ey-1;yy<=ey+1;yy++)for(var xx=ex-1;xx<=ex+1;xx++){if((xx===ex)===(yy===ey))continue;var s=S.M.get(key(um(xx),yy));if(s!=null&&S.Q[s]&&!seen.has(s)){seen.add(s);q.push(s)}}
  while(q.length&&lin.length<256){var c=q.shift();lin.push(c);for(var d2=0;d2<4;d2++){var nb=S.NB[c*4+d2];if(nb>=0&&S.Q[nb]&&!seen.has(nb)){seen.add(nb);q.push(nb)}}}
  lin.reverse();S.attr[a]={ein:poi(e),aus:poi(o),lin:lin}});
 ['essen','trinken','latrine'].forEach(function(g){P.bud[g].forEach(function(a){var b=k.bauten[a];var f=neben(um(k.x0+b.x),k.y0+b.y,b.w,b.h,false);if(f>=0)S.bude[g].push(poi(f))})});
 (P.mehr||[]).forEach(function(a){var b=k.bauten[a],f=neben(um(k.x0+b.x),k.y0+b.y,b.w,b.h,false);if(f>=0)S.mehr[a]=poi(f)});      // B8: Andenken, Wahrsagerin, Quacksalber, Wettbude
 var frei=[];for(i=0;i<S.n;i++)if(!S.Q[i])frei.push(i);
 for(j=0;j<BUMMEL&&frei.length;j++)S.bummel.push(poi(frei[h100(z.seed>>>0,j,'pg')%frei.length]));
 // BW2: Wegfelder bis 2 Felder um eine Attraktion: wer dort pausiert, staunt (einmal je Parkstand, Kosten nach Gebäudefläche)
 S.nah=new Uint8Array(S.n);P.attr.forEach(function(a){var b=k.bauten[a];if(!b)return;for(var yy=b.y-2;yy<b.y+b.h+2;yy++)for(var xx=b.x-2;xx<b.x+b.w+2;xx++){var q=S.M.get(key(um(k.x0+xx),k.y0+yy));if(q!=null&&!S.Q[q])S.nah[q]=1}})}
// Abstandskarte zu einem Ziel (Breitensuche über die Parkwege ohne Queue Path), erst wenn ein Gast sie braucht, höchstens eine neue je Takt
var neuDiesenTakt=0;
function dist(p){var D=S.dist[p];if(D)return D;if(neuDiesenTakt>0)return null;neuDiesenTakt++;
 var n=S.n,f=S.poi[p];D=new Int16Array(n).fill(-1);D[f]=0;var q=new Int32Array(n),a=0,e=0;q[e++]=f;
 while(a<e){var c=q[a++];for(var d=0;d<4;d++){var nb=S.NB[c*4+d];if(nb>=0&&D[nb]<0&&(!S.Q[nb]||nb===f)){D[nb]=Math.min(32000,D[c]+1);q[e++]=nb}}}
 S.dist[p]=D;return D}
function pruefen(z){var sig=signatur(z);if(sig===S.sig)return;var alt=S.FX?{FX:S.FX,FY:S.FY}:null;S.sig=sig;netz(z);ziele(z);
 // Figuren auf das neue Netz: Feld behalten, wo es noch da ist; sonst zum Eingang (fällt kaum auf: neue Wege einer Stufe)
 S.fig.forEach(function(v){var f=alt&&v.f>=0?S.M.get(key(alt.FX[v.f],alt.FY[v.f])):null;v.f=f!=null?f:S.poi[S.tor];v.n=-1;v.ziel=-1})}

// ── Gäste abgleichen und laufen lassen (ein Takt) ──
function gaeste(z){var t=z.pbt,M=new Map(),V=7;if(t)for(var i=0;i<t.v.length;i+=V)M.set(t.v[i],i);return M}
function neuFigur(z,t,o){var id=t.v[o],alt=z.tick-t.v[o+1]>40,s=h100(z.seed>>>0,id,'pf');
 var f=alt&&S.bummel.length?S.poi[S.bummel[s%S.bummel.length]]:S.poi[S.tor];
 var v={id:id,typ:t.v[o+4],f:f,n:-1,t:z.tick,tp:16+s%9,ziel:-1,mode:GEH,bis:0,erl:0,k:0,a:-1,dir:1,rot:(s>>>8)&3,
  gm:0,pz:0,ga:-1,tat:0,tq:16+s%9,w:0,ab:0,uw:0,rz:0,bg:0,bd:0,sd:3,tl:60,hs:0};
 var G=GG();if(G){var kn=KENNUNG+(id&0x3fffffff),h=G.streu(kn,77,0);v.sd=G.STAND_TYP[((v.typ*3+id%3)%60)%20];v.tl=h%100;v.hs=(h>>>10)%100}      // Stand und Talent wie die Karte (gang.js gangVon), damit Tempo und Bild zusammenpassen
 return v}
// ── BW2: Gemüt (0–7 wie gang.js) aus den Merkbits des Betriebs, Gangart und Tempo; nur ganze Zahlen, gleich auf jedem Gerät ──
function murren(f){var n=0;f=(f>>8)&255;while(f){n+=f&1;f>>=1}return n}      // wie crowdledger.js bits
function gemuet(z,v,t,o){if(o==null)return v.gm;var f=t.v[o+3],m=murren(f),seed=z.seed>>>0,ab=t.v[o+1],p=(z.tick-ab)*100/Math.max(1,t.v[o+2]-ab);
 if(m>=2)return 5;if(m===1)return 4;
 if(v.rz>z.tick||((f&64)&&h100(seed,v.id,'vz')%100<VICE_P))return 7;      // Vice Tent (parkbetrieb F_VZ): was dort verkauft wird, steht nicht auf dem Schild
 if(t.v[o+5]>=0)return 3;
 if(v.bg>z.tick)return 2;
 if(p>=MUEDE_AB&&h100(seed,v.id,'mu')%100<MUEDE_P)return 6;
 return(f&16)?1:0}
function gangart(v){var G=GG(),g=G.gangWahl({stand:v.sd,talent:v.tl,alter:30,hp:100,gm:v.gm,rausch:v.gm===7});return g===0&&!v.gm&&v.hs<45?1:g}      // ruhige Gäste schlendern teils (wie die Karte)
function tempo(v){var G=GG();v.ga=gangart(v);v.tq=Math.max(8,Math.round(v.tp*100/G.GANG[v.ga].tempo))}
function wahl(z,v,t,o){var seed=z.seed>>>0,g3=t.v[o+3],a=t.v[o+5],ab=t.v[o+1],p=(z.tick-ab)*100/Math.max(1,t.v[o+2]-ab),Pb=PBT();
 if(a>=0&&S.attr[a]){v.a=a;return S.attr[a].ein}
 if(!(v.erl&D_ATTR)&&(g3&16)&&v.a>=0&&S.attr[v.a])return S.attr[v.a].ein;      // Vorstellung lief, bevor er ankam: trotzdem hinein
 function bud(gr,bit,s,pz,P){if(v.erl&bit||p<pz||!S.bude[gr].length)return -1;if(h100(seed,v.id,s)%100>=P){v.erl|=bit;return -1}return S.bude[gr][v.id%S.bude[gr].length]}
 var b=bud('essen',D_ESSEN,'h',40,35);if(b>=0)return b;b=bud('trinken',D_TRINKEN,'u',55,45);if(b>=0)return b;b=bud('latrine',D_LATRINE,'l',75,30);if(b>=0)return b;
 if(p>=70&&!(v.erl&D_MEHR)){var BX=BUD(),xa=BX&&Pb?BX.wahl(z,Pb.park(z),v.id):-1;if(xa>=0&&S.mehr&&S.mehr[xa]!=null){v.xa=xa;return S.mehr[xa]}v.erl|=D_MEHR}      // B8: weitere Bude, dieselbe Wahl wie die Rechnung
 return S.bummel.length?S.bummel[h100(seed,v.id,'b'+v.k)%S.bummel.length]:S.tor}
function ankommen(z,v,t,o){var f=v.f;
 if(v.mode===GEHT_HEIM){v.mode=-1;return}
 if(!t||o==null)return;var a=t.v[o+5];
 for(var k in S.attr){var A=S.attr[k];if(S.poi[A.ein]!==f)continue;
  if(a>=0&&+k===a){v.mode=ANSTEHEN;v.a=a;return}
  if((t.v[o+3]&16)&&!(v.erl&D_ATTR)&&v.a===+k){v.erl|=D_ATTR;hinein(z,v);return}}
 ['essen','trinken','latrine'].forEach(function(gr,i){if(v.mode!==GEH)return;var bit=[D_ESSEN,D_TRINKEN,D_LATRINE][i];if(!(v.erl&bit)&&S.bude[gr].some(function(p){return S.poi[p]===f})){v.erl|=bit;v.mode=STEHT;v.bis=z.tick+STEH;
   v.pz=5;v.bd=[7,8,6][i];if(i===1&&bw2()&&h100(z.seed>>>0,v.id,'rz')%100<RAUSCH_P)v.rz=z.tick+STEH+RAUSCH_VON+h100(z.seed>>>0,v.id,'rd')%(RAUSCH_BIS-RAUSCH_VON)}});      // BW2: warten an der Theke (essen, trinken, Latrine: anstehen), Bier wirkt nach
 if(v.mode===GEH&&v.xa>=0&&!(v.erl&D_MEHR)&&S.mehr&&S.poi[S.mehr[v.xa]]===f){v.erl|=D_MEHR;v.mode=STEHT;v.bis=z.tick+STEH;v.pz=5;v.bd=0}      // B8
 if(v.mode===GEH){v.ziel=-1;v.k++;if(S.bummel.indexOf(S.poi.indexOf(f))>=0){v.mode=STEHT;v.bis=z.tick+40+h100(z.seed>>>0,v.id,'s'+v.k)%160;v.bd=0;v.pz=v.gm===6?3:S.nah&&S.nah[f]?4:2}}}      // am Schlenderpunkt kurz stehen · BW2: umschauen, Müde setzen sich, an der Attraktion staunen
function ausDerVorstellung(z,v){if(bw2()&&h100(z.seed>>>0,v.id,'bg')%100<BEGEISTERT_P)v.bg=z.tick+BEGEISTERT_T}      // BW2: einer von vieren kommt begeistert heraus. Der Rest hat Blut gesehen und will jetzt Grütze
function takt(z,v,t,o){
 if(SB23){if(o!=null)v.raus=0;else if(!v.raus)v.raus=z.tick;else if(z.tick-v.raus>RAUS){v.mode=-1;return}}      // SB23: vom Betrieb entlassen und nach RAUS Ticks noch im Park (hängt in einem Gebäude, Heimweg ohne Ende): weg, Platz frei
 if(v.mode===IM_THEATER){if(!DM(v)||DM(v).schritt(z,v,o==null)){v.mode=GEH;v.f=S.poi[S.attr[v.a]?S.attr[v.a].aus:S.tor];v.n=-1;v.ziel=-1;v.a=-1;ausDerVorstellung(z,v)}else return}      // N12i1b: zurück am Tor = Ausgangshäuschen
 if(o==null&&v.mode!==GEHT_HEIM){v.mode=GEHT_HEIM;v.ziel=S.tor;v.pz=0;v.bd=0}      // vom Betrieb entlassen: zum Eingang und weg
 if(v.mode===ANSTEHEN){var a=t.v[o+5];if(a>=0)return;if(t.v[o+3]&16&&!(v.erl&D_ATTR)){v.erl|=D_ATTR;hinein(z,v);return}v.mode=GEH;v.ziel=-1;v.f=S.poi[S.attr[v.a]?S.attr[v.a].ein:S.tor]}
 if(v.mode===IM_HAUS){if(z.tick<v.bis)return;v.mode=GEH;v.f=S.poi[S.attr[v.a]?S.attr[v.a].aus:S.tor];v.n=-1;v.ziel=-1;v.a=-1;ausDerVorstellung(z,v)}
 if(v.mode===STEHT){if(z.tick<v.bis)return;v.mode=GEH;v.ziel=-1;v.pz=0;v.bd=0}
 if(v.mode===PAUSE){if(z.tick<v.bis&&!ruft(v,t,o))return;v.mode=GEH;v.pz=0}      // BW2: Pause vorbei, oder die Schlange ruft (dann sofort weiter, niemand verpasst etwas)
 if(v.mode===GEH&&o!=null&&!(z.tick%SEK)){var a2=t.v[o+5];if(a2>=0&&S.attr[a2]&&v.ziel!==S.attr[a2].ein){v.ziel=S.attr[a2].ein;v.a=a2}}      // umlenken, sobald er ansteht
 var neuF=false;if(v.n>=0){if(z.tick-v.t<v.tq)return;v.f=v.n;v.n=-1;v.t=z.tick;neuF=true}
 if(v.ziel<0)v.ziel=wahl(z,v,t,o);if(v.ziel<0)return;
 var D=dist(v.ziel);if(!D)return;if(D[v.f]<0){v.f=S.poi[v.ziel]}      // nicht erreichbar (abgeschnitten): hingestellt
 if(v.f===S.poi[v.ziel]){ankommen(z,v,t,o);return}
 var B2=bw2();if(B2){v.gm=gemuet(z,v,t,o);tempo(v);if(neuF&&pause(z,v,t,o))return}else v.tq=v.tp
 for(var k=0;k<4;k++){var d=(k+v.rot)&3,nb=S.NB[v.f*4+d];if(nb>=0&&D[nb]>=0&&D[nb]===D[v.f]-1){if(B2)nb=umweg(z,v,D,nb);v.n=nb;v.t=z.tick;v.dir=richtung(dx1(S.FX[v.f],S.FX[nb]),S.FY[nb]-S.FY[v.f]);return}}
 v.f=S.poi[v.ziel]}
// BW2: ruft ihn etwas? (Schlange seiner Attraktion, Vorstellung lief und er war noch nicht drin, oder er ist entlassen.) Dann keine Pause
function ruft(v,t,o){return o==null||t.v[o+5]>=0||((t.v[o+3]&16)&&!(v.erl&D_ATTR)&&v.a>=0&&!!S.attr[v.a])}
// BW2: Pause je Wegabschnitt (ABSCHNITT Felder) über gang.js pauseWahl. Neben einer Attraktion wird aus Stehen und Umschauen Staunen; Staunen fern jeder Attraktion wird Umschauen
function pause(z,v,t,o){if(v.mode!==GEH||++v.w<ABSCHNITT)return false;v.w=0;v.ab++;v.uw=0;if(ruft(v,t,o))return false;
 var r=GG().pauseWahl(z.seed>>>0,v.id,v.ab,v.gm,v.sd),p=r.pz;if(!p)return false;var nah=S.nah&&S.nah[v.f];
 if(nah&&(p===1||p===2))p=4;else if(!nah&&p===4)p=2;v.mode=PAUSE;v.pz=p;v.bis=z.tick+r.dauer;return true}
// BW2: kleiner Umweg beim Schlendern, Schlurfen und Torkeln: höchstens einer je Abschnitt, erst seitlich (gleich weit), sonst ein Feld zurück; nur über Parkwege ohne Queue Path
function umweg(z,v,D,nb){var ga=v.ga;if(v.uw||!(ga===1||ga===5||ga===8)||D[v.f]<4)return nb;v.uw=1;
 if(h100(z.seed>>>0,v.id,'uw'+v.ab)%100>=(ga===8?UMWEG_TORKEL:UMWEG_P))return nb;var sei=-1,zur=-1;
 for(var d=0;d<4;d++){var q=S.NB[v.f*4+d];if(q<0||D[q]<0||S.Q[q])continue;if(D[q]===D[v.f]&&sei<0)sei=q;else if(D[q]===D[v.f]+1&&zur<0)zur=q}
 return sei>=0?sei:zur>=0?zur:nb}
function schritt(z){if(AUS||!z||!z.kb||!z.kb.stufe||!z.pbt||!PBT()||!BAU()||!z.bau){if(S.fig.size)S.fig.clear();return}
 if(S.tick===z.tick)return;var t0=Date.now();pruefen(z);if(!S.n){S.fig.clear();return}
 var spring=S.tick<0||z.tick<S.tick||z.tick-S.tick>200;S.tick=z.tick;neuDiesenTakt=0;
 var t=z.pbt;if(!S.gi||S.giT!==t.v.length+':'+t.n+':'+(z.tick/SEK|0)){S.gi=gaeste(z);S.giT=t.v.length+':'+t.n+':'+(z.tick/SEK|0)}
 if(SB23&&S.fig.size>=MAX){var frei=0;S.gi.forEach(function(o,id){if(!S.fig.has(id))frei++});if(frei){var ab=[];S.fig.forEach(function(v,id){if(ab.length<frei&&!S.gi.has(id)&&v.mode!==IM_THEATER&&!imFenster(z,S.FX[v.f],S.FY[v.f]))ab.push(id)});ab.forEach(function(id){S.fig.delete(id)})}}      // SB23: alle Plätze belegt: entlassene Gäste außerhalb des Bilds machen Platz
 S.gi.forEach(function(o,id){if(!S.fig.has(id)&&S.fig.size<MAX)S.fig.set(id,neuFigur(z,t,o))});
 var weg=[];S.fig.forEach(function(v,id){var o=S.gi.get(id);if(spring&&v.n>=0){v.f=v.n;v.n=-1}takt(z,v,t,o);if(v.mode===-1)weg.push(id)});
 weg.forEach(function(id){S.fig.delete(id)});S.ms=Date.now()-t0}

// ── Meldung: an die Zuschauer-Meldung (besucher.js meld) angehängt, nur Gäste im Fenster um den Blick ──
function imFenster(z,X,Y){var w=z.wg;if(!w||!w.stuecke||!w.stuecke.size)return true;return w.stuecke.has((X>>6)*8192+(Y>>6))}
function lage(z,v){if(v.mode===IM_THEATER&&v.th)return DM(v).lage(z,v);      // N12i1b: [x, y, Zustand 11/12, Richtung, Höhe]
 var X=S.FX[v.f],Y=S.FY[v.f],px=X*256+128,py=Y*256+128,dir=v.dir,st=B_SCHLANGE;
 if(v.mode===ANSTEHEN&&S.attr[v.a]){var A=S.attr[v.a],Q=z.pbt.q[v.a]||[],qi=Q.indexOf(v.id),L=A.lin;
  if(qi>=0&&L.length&&(qi>>1)<L.length){var c=L[qi>>1],nx=(qi>>1)+1<L.length?L[(qi>>1)+1]:c;px=S.FX[c]*256+128+(qi&1)*dx1(S.FX[c],S.FX[nx])*128;py=S.FY[c]*256+128+(qi&1)*(S.FY[nx]-S.FY[c])*128;
   var pv=(qi>>1)>0?L[(qi>>1)-1]:c;if(pv!==c)dir=richtung(dx1(S.FX[c],S.FX[pv]),S.FY[pv]-S.FY[c])}}
 else if(v.n>=0){var f=Math.min(256,Math.floor((z.tick-v.t)*256/(v.tq||v.tp)));px+=dx1(X,S.FX[v.n])*f;py+=(S.FY[v.n]-Y)*f;st=B_HIN}
 else if(v.mode===PAUSE&&v.pz===3){for(var d=0;d<4;d++){var dd=(d+v.rot)&3;if(S.NB[v.f*4+dd]<0){px+=DX[dd]*RAND;py+=DY[dd]*RAND;break}}}      // BW2: wer ausruht, setzt sich an den Wegrand (Seite ohne Weg), nicht mitten in den Strom
 if(px<0)px+=WX*256;else if(px>=WX*256)px-=WX*256;return[px,py,st,dir]}
function meld(z,A){var n0=A&&A.length?A[0]|0:0,PR=(!AUS&&hatHalle(z)&&TFG()?TFG().priester(z):[]).concat(AUS?[]:smHaendler(z)).filter(function(p){return imFenster(z,p.x>>8,p.y>>8)});if(!AUS&&hatBad(z)&&BDG())PR=PR.concat(BDG().personal(z).filter(function(p){return imFenster(z,p.x>>8,p.y>>8)}));if(!AUS&&hatTierschau(z)&&TSG())PR=PR.concat(TSG().pfleger(z).filter(function(p){return imFenster(z,p.x>>8,p.y>>8)}));if(AUS||(!S.fig.size&&!PR.length))return A;var L=[];      // N12k5c: PR = Priester · N12k6: und Händler des Sklavenmarkts      // N12k4c1: dazu das Personal von Bad und Massage      // N12k3c2: und die Tierpfleger
 S.fig.forEach(function(v){if(v.mode===IM_HAUS||v.f<0)return;if(v.mode===IM_THEATER&&!(v.th&&DM(v).sicht(v)))return;if(!imFenster(z,S.FX[v.f],S.FY[v.f]))return;L.push(v)});
 if(!L.length&&!PR.length)return A;var R=new Int32Array(1+(n0+L.length+PR.length)*MELD);if(n0)R.set(A.subarray(1,1+n0*MELD),1);R[0]=n0+L.length+PR.length;
 var W2=bw2();
 for(var i=0;i<L.length;i++){var v=L[i],o=1+(n0+i)*MELD,p=lage(z,v);R[o]=KENNUNG+(v.id&0x3fffffff);R[o+1]=p[0];R[o+2]=p[1];R[o+3]=p[2];R[o+4]=(v.typ*3+v.id%3)%60;R[o+5]=-1;R[o+6]=p[4]|0;R[o+7]=p[3]|(W2?wortVon(v)<<4:0);R[o+8]=p[5]!=null?p[5]:-1}      // N12k5c: Feld 8 = Rolle in der Halle
 for(var j=0;j<PR.length;j++){var q=PR[j],o2=1+(n0+L.length+j)*MELD;R[o2]=q.id;R[o2+1]=q.x;R[o2+2]=q.y;R[o2+3]=q.st;R[o2+4]=q.typ;R[o2+5]=-1;R[o2+6]=q.hoehe|0;R[o2+7]=q.dir;R[o2+8]=q.sp}
 return R}
// BW2: Gangwort je Gast (gang.js wort: Gemüt, Pause, Gangart, Tätigkeit; 0 bei Gästen in Theater und Co., die melden ihre Lage selbst)
function wortVon(v){var G=GG(),m=v.mode;if(m===IM_THEATER||m===IM_HAUS)return 0;
 if(m===ANSTEHEN)return G.wort(v.gm===4||v.gm===5?v.gm:3,5,v.ga,6);      // in der Schlange ist jeder ungeduldig, außer er war vorher schon sauer
 if(m===STEHT||m===PAUSE)return G.wort(v.gm,v.pz,v.ga,v.bd);
 return G.wort(v.gm,0,v.ga,m===GEHT_HEIM?11:0)}
function zaehlen(){var c={alle:S.fig.size,gehen:0,schlange:0,drin:0,stehen:0,heim:0};S.fig.forEach(function(v){if(v.mode===ANSTEHEN)c.schlange++;else if(v.mode===IM_HAUS)c.drin++;else if(v.mode===IM_THEATER&&v.th&&v.th.tf){c.halle=(c.halle|0)+1;if(v.th.ph===1)c.stehenHalle=(c.stehenHalle|0)+1}else if(v.mode===IM_THEATER&&v.th&&v.th.bd){c.bad=(c.bad|0)+1;if(v.th.ph===1)c.sitzenBad=(c.sitzenBad|0)+1}else if(v.mode===IM_THEATER&&v.th&&v.th.ts){c.tierschau=(c.tierschau|0)+1;if(v.th.ph===1)c.stehenTierschau=(c.stehenTierschau|0)+1}else if(v.mode===IM_THEATER&&v.th&&v.th.kg){c.grube=(c.grube|0)+1;if(v.th.ph===1)c.stehenGrube=(c.stehenGrube|0)+1}else if(v.mode===IM_THEATER){c.theater=(c.theater|0)+1;if(v.th&&v.th.ph===1)c.sitzen=(c.sitzen|0)+1}else if(v.mode===STEHT)c.stehen++;else if(v.mode===PAUSE){c.pause=(c.pause|0)+1;c['pz'+v.pz]=(c['pz'+v.pz]|0)+1}else if(v.mode===GEHT_HEIM)c.heim++;else c.gehen++});return c}
// SB23: Befund für Tests (Weltkern-Frage 'parkgaeste'): Wegnetz, Ziele, Erreichbarkeit vom Eingang, Zustände der Figuren. Nur lesen, rechnet eine Breitensuche.
function diagnose(z){if(!S.n)return{n:0,fig:S.fig.size};var D=new Int32Array(S.n).fill(-1),q=[],t=S.tor>=0?S.poi[S.tor]:-1,i,c,d;if(t>=0){D[t]=0;q.push(t)}
 for(i=0;i<q.length;i++){c=q[i];for(d=0;d<4;d++){var nb=S.NB[c*4+d];if(nb>=0&&D[nb]<0&&!S.Q[nb]){D[nb]=D[c]+1;q.push(nb)}}}
 function f(p){var x=S.poi[p];return x==null||x<0?null:[S.FX[x],S.FY[x],D[x]]}var A={},k=z&&z.kb,m={},nq=0;for(i=0;i<S.n;i++)if(S.Q[i])nq++;
 for(var a in S.attr){var e=S.attr[a];A[a]={id:k&&k.bauten[a]&&k.bauten[a].id,ein:f(e.ein),aus:f(e.aus),lin:e.lin.length}}
 S.fig.forEach(function(v){m[v.mode]=(m[v.mode]|0)+1});var t2=z&&z.pbt,an=0,ziel={};if(t2)for(i=0;i<t2.v.length;i+=7)if(t2.v[i+5]>=0){an++;ziel[t2.v[i+5]]=(ziel[t2.v[i+5]]|0)+1}
 var grenz={},B=BAU(),kart=null;if(B&&z.bau){var x0=1e9,y0=1e9,x1=-1,y1=-1;for(i=0;i<S.n;i++){x0=Math.min(x0,S.FX[i]);x1=Math.max(x1,S.FX[i]);y0=Math.min(y0,S.FY[i]);y1=Math.max(y1,S.FY[i])}
  if(x1-x0<200&&y1-y0<200){kart=[];for(var yy=y0-1;yy<=y1+1;yy++){var zl='';for(var xx=x0-1;xx<=x1+1;xx++){var j=S.M.get(key(um(xx),yy)),wv=B.wegAt(z,um(xx),yy);
   zl+=j!=null?(S.Q[j]?'q':D[j]>=0?'o':'x'):wv?(((wv>>4)&3)!==3?'b':((wv>>6)&3)===3?'d':'w'):B.wegTyp(z,um(xx),yy)>0?'s':'.'}kart.push(zl)}}}
 return{n:S.n,queue:nq,erreichbar:q.length,karte:kart,tor:f(S.tor),attr:A,bude:{essen:S.bude.essen.map(f),trinken:S.bude.trinken.map(f),latrine:S.bude.latrine.map(f)},bummel:S.bummel.map(f),
  fig:S.fig.size,modi:m,gaeste:t2?t2.v.length/7:0,anstehen:an,ziel:ziel,x0:k&&k.x0,y0:k&&k.y0,ms:S.ms}}
function figur(id){return S.fig.get(id)||null}
function lageFeld(v){return v&&v.f>=0?[S.FX[v.f],S.FY[v.f]]:null}
var PG={KENNUNG:KENNUNG,MELD:MELD,diagnose:diagnose,schritt:schritt,meld:meld,zaehlen:zaehlen,figur:figur,lageFeld:lageFeld,ist:function(id){return id>=KENNUNG},
 netz:function(){return{n:S.n,tor:S.tor>=0?S.poi[S.tor]:-1,attr:S.attr,bude:S.bude,bummel:S.bummel.length,ms:S.ms}},feld:function(i){return[S.FX[i],S.FY[i],S.Q[i]]},
 neu:function(){S=neu();var T=root.AT3THEATERGAESTE;if(T)T.neu();if(root.AT3RENNBAHNGAESTE)root.AT3RENNBAHNGAESTE.neu();if(root.AT3KAMPFGRUBEGAESTE)root.AT3KAMPFGRUBEGAESTE.neu();if(root.AT3TOTENHALLEGAESTE)root.AT3TOTENHALLEGAESTE.neu();if(root.AT3SKLAVENMARKTGAESTE)root.AT3SKLAVENMARKTGAESTE.neu();if(root.AT3BADGAESTE)root.AT3BADGAESTE.neu();var TS=TSM||root.AT3TIERSCHAU;if(TS)TS.gaeste.neu()},an:function(x){AUS=!x},bw2:function(x){BW2AUS=!x},PAUSE:PAUSE,sb23:function(x){SB23=!!x},RAUS:RAUS,MAX:MAX};      // BW2: bw2(false) wie ?bw2=0 (für Tests)
if(typeof module!=='undefined'&&module.exports)module.exports=PG;else root.AT3PARKGAESTE=PG;
})(typeof self!=='undefined'?self:this);
