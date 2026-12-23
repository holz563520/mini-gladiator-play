// WAS DIE DATEI TUT: Fans und Souvenirs (AT3 Schritt MV6, MARKT_FAHRPLAN.md): AT3SOUVENIRS. Reisende mit einem Lieblingskämpfer aus dem Ludus suchen Stücke, die er wirklich in einen Kampf getragen hat.
// · Lieblingskämpfer: einer der eigenen Leute, die schon gekämpft haben (z.gla.per), oder ein Gefallener der letzten ALT Tage aus dem Totenbuch (z.tb). Gewicht nach Ruhm (Kämpfe, Siege, Kills, fame),
//   fest je Person und Monat aus dem Seed (liebling). Wer ein Fan ist, steht fest an der Person (istFan); marktreise.js schickt Fans als eigene Art 'fan', aber nur, solange es Kandidaten gibt (fanLos).
// · Echt heißt: der Kämpfer steht in story.owners des Stücks (waffengeschichte.js trägt dort nur ein, wer das Stück in einen Kampf trug; seit MV6 dazu f = Kämpfe, k = Kills mit ihm). Nichts wird erfunden.
// · Preis: waffenstand.js nimmt fanPreis statt des Schilds: Schild × 2 bis 4 (faktor: Kämpfe mit ihm, seine Kills damit, tot, frisch tot). Wer weniger hat, aber mindestens das Schild, zahlt, was er hat.
//   Gefeilscht wird wie überall über AT3FEILSCHEN (art 'fan'), nur vom höheren Schild aus.
// · Trauernde: stirbt ein Kämpfer, brechen in den ersten PLAN Tagen zusätzlich Fans auf (trauerPlan), und er wird in den ersten TRAUER Tagen viel öfter zum Liebling; der Preis steigt.
// · Schwindel: findet ein Fan nichts Echtes, verkauft Vera Falsa in SCHWINDEL von 100 Fällen eine fremde Waffe für das Anderthalbfache. Der Zettel verrät es (zt.sw, wahrer Träger durchgestrichen).
// · Echtheitszettel: zettel() hält beim Verkauf nur wahre Daten fest (Name, Kämpfe, Opfer, erster Tag, Tod), zeilen() und zettelHtml() machen den Text (sprache/souvenirs-en.json).
// · Kleinkram: aus echten Kills der Stücke in Kammer und am Stand (Sand mit Blut, Zahn, Fang, Locke, Splitter einer abgekämpften Klinge); jedes Ereignis gibt höchstens ein Stück, verkauft ist verkauft (kk).
//   Jeder Besucher schaut einmal (schritt, einmal je Spielstunde nach den Köpfen), Fans am liebsten Kram ihres Lieblings (doppeltes Schild). Gold in z.bau.gold, daheim vermerkt wie jeder Kauf.
// Spielstand z.fan (optional): {format, bes:[Besucher, die geschaut haben], kk:[verkaufte Kleinkram-Schlüssel], log:[Verkäufe, neueste zuerst], erl: Gold für Kleinkram, n, gold: Fanverkäufe von Waffen, v}.
// Kerne: Rechnung nur im Weltkern; zeilen, zettelHtml und ansicht auch im Hauptkern (ludus/staende.js lädt die Datei). Kosten: Kandidaten einmal je Spieltag, Vorrat höchstens einmal je Stunde und Verkauf, nur wenn jemand schaut.
// Kein Math.random. Alle Zahlen sind Vorschläge (Regel 11, Z unten). Notausschalter ?mv6=0 und ?mv=0: keine Fans, kein Kleinkram, Waffenstand wie nach MV12; z.fan bleibt gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',MOD={};
function mod(g,f){if(root[g])return root[g];if(MOD[g])return MOD[g];try{if(NODE)return MOD[g]=require('./'+f);if(typeof root.importScripts==='function'){root.importScripts(f+Q);return root[g]||null}}catch(e){if(root.console)console.warn('Souvenirs:',f,e)}return null}
function MR(){var m=mod('AT3MARKTREISE','marktreise.js');return m&&!m.AUS?m:null}
function FEI(){var f=mod('AT3FEILSCHEN','feilschen.js');return f&&!f.AUS?f:null}
function BAU(){return mod('AT3BAU','bau.js')}
function GES(){var g=mod('AT3GESCHICHTE','waffengeschichte.js');return g&&!g.AUS?g:null}
var AUS=/[?&]mv6?=0(?![0-9])/.test(Q);
var FORMAT=1,TAG=12000,M31=2147483647;
var Z={anteil:35,los:12,treue:30,alt:120,
 trauer:{tage:10,boost:4,plan:7,deckel:4},
 faktor:{grund:2,kaempfe:1,je:10,unbekannt:.3,kill:.1,kills:.5,tot:.5,frisch:.5,max:4},
 schwindel:{pct:35,faktor:1.5},
 klein:{max:40,zeigen:12,preis:{sand:6,zahn:9,fang:9,locke:12,splitter:15},stufe:.25,fan:2,kk:3000,
  kunden:{fan:80,sammler:35,witwe:25,soeldner:12,schule:10,ehemann:8,bauer:6,lump:0}},
 log:40};
var KILL={kill:1,first:1,beast:1,many:1};
var KN={sand:'Vial of arena sand',zahn:'Tooth',fang:'Fang',locke:'Lock of hair',splitter:'Blade splinter'};      // Name daheim (Weltkern ohne Texte)

function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'?s.slice(0,n):''}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(s,a,b){return mix((s>>>0)^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))}
function hs(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return mix(h)}
function seedVon(z){return(z.wg?z.wg.seed:z.seed)>>>0}
function tagVon(z){return Math.floor(z.tick/TAG)}
function neu(){return{bes:[],kk:[],log:[],erl:0,n:0,gold:0,v:0}}
function fanVon(z){return z.fan||(z.fan=neu())}

// ── Wer kann Liebling sein? Lebende mit Kämpfen und Gefallene der letzten ALT Tage. Je Spielstand und Tag einmal ──
var KC=typeof WeakMap==='function'?new WeakMap():null;
function ruhm(f,w,k,fame){return Math.max(1,Math.round(10*(1+(f|0)+3*(w|0)+2*(k|0)+(+fame||0)/5)))}
function kandidaten(z,d){var c=KC&&KC.get(z);if(c&&c.d===d&&c.n===(z.gla&&z.gla.zaehler))return c.L;var L=[],da={},per=z.gla&&z.gla.per||{},id;
 for(id in per){var r=per[id],g=r&&r.g;if(!g||g.dead||r.zustand&&r.zustand.tot||!((g.fights|0)>0))continue;da[+id]=1;L.push({id:+id,n:txt(String(g.name||'?'),80),tot:-1,f:g.fights|0,s:g.wins|0,w:ruhm(g.fights,g.wins,g.kills,g.fame)})}
 var T=z.tb&&z.tb.t||[];for(var i=T.length-1;i>=0;i--){var e=T[i];if(!e||e.t<d-Z.alt)break;if(!(e.p>0)||da[e.p]||!Array.isArray(e.z)||!(e.z[0]>0)||e.t>d)continue;da[e.p]=1;
  var a=d-e.t,w=ruhm(e.z[0],e.z[1],e.z[2],0)*(a<Z.trauer.tage?Z.trauer.boost:1)*Math.max(.2,1-a/Z.alt);L.push({id:e.p,n:txt(e.n,80),tot:e.t,f:e.z[0]|0,s:e.z[1]|0,w:Math.max(1,Math.round(w)),m:txt(e.m,80)})}
 L.sort(function(a,b){return a.id-b.id});if(KC)KC.set(z,{d:d,n:z.gla&&z.gla.zaehler,L:L});return L}
function finde(z,id,d){var L=kandidaten(z,d);for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
// Ist die Person ein Fan des Ludus? Fest je Person, aus Ort (O.ps) und Nummer
function istFan(O,p){return !AUS&&!!p&&p.alter>=14&&zz((O.ps>>>0)^0x46e1,p.nr,9)%100<Z.anteil}
// Liebling einer Person (Ort k, Nummer pid) am Tag d: {id, n, tot: Tag des Todes oder −1} oder null
function liebling(z,k,pid,d){if(AUS)return null;var L=kandidaten(z,d),s=0,i;if(!L.length)return null;L.forEach(function(c){s+=c.w});
 var x=zz(seedVon(z)^0x46414e,k,(pid|0)*31+Math.floor(d/Z.treue))%s;for(i=0;i<L.length-1&&x>=L[i].w;i++)x-=L[i].w;return{id:L[i].id,n:L[i].n,tot:L[i].tot}}
// Gewicht der Art Fan im Tagesplan (marktreise.js): nur, wenn es jemanden zum Bewundern gibt
function fanLos(z){return !AUS&&z.gla&&kandidaten(z,tagVon(z)).length?Z.los:0}
// Zusätzliche Aufbrüche heute: Trauernde um die Gefallenen der letzten PLAN Tage (berühmtere bringen mehr)
function trauerPlan(z,d){if(AUS)return 0;var n=0;kandidaten(z,d).forEach(function(c){if(c.tot>=0&&d-c.tot<Z.trauer.plan)n+=Math.min(3,1+(c.s>=3?1:0)+(c.f>=8?1:0))});return Math.min(Z.trauer.deckel,n)}

// ── Stücke und Preis ──
function owner(s,id){var h=s&&s.story,O=h&&h.owners;if(!O)return null;for(var i=0;i<O.length;i++)if(O[i]&&O[i].id===id)return O[i];return null}
function getragen(s,fav){return !AUS&&!!fav&&!!owner(s,fav.id)}
// Kills dieses Trägers mit dem Stück: gezählt (k) oder aus der Chronik
function killsVon(s,o){if(o.k!=null)return o.k|0;var n=0;(s.story.events||[]).forEach(function(e){var w=e.w||{};if(KILL[e.key]&&w.t===o.name)n+=e.key==='many'?w.n|0:1});return n}
function opferVon(s,o){var L=[];(s.story.events||[]).forEach(function(e){var w=e.w||{};if(KILL[e.key]&&w.t===o.name&&L.length<3)L.push(w.o||(w.a?'a '+w.a:w.n?w.n+'':''))});return L.filter(Boolean)}
// Träger eines Stücks für die Ansicht: [{id, n, f (null = unbekannt), k, tot}], letzte zuerst, höchstens 3
function traeger(s){var O=s&&s.story&&s.story.owners;if(AUS||!O||!O.length)return undefined;return O.slice(-3).reverse().map(function(o){return{id:o.id,n:o.name,f:o.f!=null?o.f:null,k:killsVon(s,o),tot:o.dead?o.dead|0:-1}})}
function faktor(z,s,fav,d){var o=owner(s,fav.id);if(!o)return 1;var F=Z.faktor,c=finde(z,fav.id,d),tot=c?c.tot:o.dead?o.dead|0:-1,
  teil=o.f!=null?Math.min(1,o.f/F.je):F.unbekannt,x=F.grund+F.kaempfe*teil+Math.min(F.kills,killsVon(s,o)*F.kill);
 if(tot>=0)x+=F.tot+(d-tot<Z.trauer.tage?F.frisch:0);return Math.round(Math.min(F.max,x)*100)/100}
// Schild für einen Fan: Schild × faktor. Fehlt ihm das, hat er aber mindestens das normale Schild, zahlt er, was er hat
function fanPreis(z,s,preis,k){var d=tagVon(z),v=Math.max(1,Math.floor(preis*faktor(z,s,k.fav,d)));if(k.beutel!=null&&v>k.beutel&&k.beutel>=preis)v=Math.max(1,k.beutel);return v}
// Vera schwindelt: eine fremde Waffe (am liebsten ohne jede Geschichte), die billigste, die er bezahlen kann. → {i, p, v} oder null
function schwindel(z,wv,k){if(AUS||!k.fav)return null;var d=tagVon(z);if(zz(seedVon(z)^0x5713d,d,hs(k.heim+':'+k.pid+':'+k.um))%100>=Z.schwindel.pct)return null;var B=null;
 wv.teile.forEach(function(p,i){var s=p.s;if(s.kind!=='weapon'||owner(s,k.fav.id))return;var v=Math.max(1,Math.floor(p.preis*Z.schwindel.faktor)),sauber=s.story&&s.story.owners&&s.story.owners.length?1:0;
  if(k.beutel!=null&&v>k.beutel)return;if(!B||sauber<B.sauber||sauber===B.sauber&&(v<B.v||v===B.v&&s.id<B.p.s.id))B={i:i,p:p,v:v,sauber:sauber}});return B}

// ── Echtheitszettel: nur, was wirklich war ──
function zettel(z,s,k,sw){var d=tagVon(z),f=k.fav,c=finde(z,f.id,d),o=owner(s,f.id),h=s.story||{},zt={fav:f.n,def:s.def,sn:h.name||'',tag:d,kz:hs(s.id+':'+k.pid)%1000};
 if(sw){zt.sw=1;var O=h.owners||[],w=O.length?O[O.length-1].name:'';if(w)zt.wahr=txt(w,80);return zt}
 if(o){if(o.f!=null)zt.f=o.f|0;zt.k=killsVon(s,o);var op=opferVon(s,o);if(op.length)zt.op=op;if(G(o.day,0,M31))zt.von=o.day}
 var tot=c?c.tot:o&&o.dead?o.dead|0:-1;if(tot>=0){zt.tot=tot;if(c&&c.m)zt.durch=c.m}return zt}
var TX=null;
function laden(json){if(TX)return Promise.resolve(TX);return json('sprache/souvenirs-en.json').then(function(j){TX=j;return j})}
function setzeTexte(T){TX=T}
function f_(T,key,w,n){var s=T&&T[key];if(Array.isArray(s))s=s[(n|0)%s.length];return String(s==null?'':s).replace(/\{(\w+)\}/g,function(m,k){return w&&w[k]!=null?w[k]:m})}
// Zeilen des Zettels: [{t, art}] mit art 'kopf', 'zeile', 'schwindel', 'schluss', 'unterschrift'
function zeilen(zt,T){T=T||TX;if(!zt||!T)return[];var was=zt.sn?'“'+zt.sn+'”':f_(T,'def.'+zt.def)||zt.def,w={was:was,fav:zt.fav,f:zt.f,k:zt.k,von:zt.von,tot:zt.tot,durch:zt.durch,wahr:zt.wahr,op:(zt.op||[]).join(', ')},L=[{t:f_(T,'zettel.kopf'),art:'kopf'},{t:f_(T,'zettel.was',w),art:'zeile'}];
 if(zt.sw){L.push({t:f_(T,zt.wahr?'zettel.sw.name':'zettel.sw.leer',w),art:'schwindel'});L.push({t:f_(T,'zettel.sw.kaempfe',w),art:'schwindel'});L.push({t:f_(T,'zettel.sw.tinte',w,zt.kz),art:'schwindel'});
  L.push({t:f_(T,'zettel.sw.unterschrift'),art:'unterschrift'});return L}
 if(zt.f!=null)L.push({t:f_(T,zt.f===1?'zettel.kampf1':'zettel.kaempfe',w),art:'zeile'});
 L.push({t:f_(T,zt.op?'zettel.opfer':zt.k?'zettel.kills':'zettel.nie',w,zt.kz),art:'zeile'});
 if(zt.von!=null)L.push({t:f_(T,'zettel.von',w),art:'zeile'});
 L.push({t:f_(T,zt.tot!=null?zt.durch?'zettel.tot.durch':'zettel.tot':'zettel.lebt',w),art:'zeile'});
 L.push({t:f_(T,'zettel.schluss',w,zt.kz>>>2),art:'schluss'});L.push({t:f_(T,'zettel.unterschrift'),art:'unterschrift'});return L}
function ein(w){return(/^[aeiou]/i.test(w)?'an ':'a ')+w}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function zettelHtml(zt,T){T=T||TX;return '<div class="mv6zettel'+(zt&&zt.sw?' mv6sw':'')+'">'+zeilen(zt,T).map(function(z){var t=esc(z.t);if(z.art==='schwindel'&&zt.wahr)t=t.replace(esc(zt.wahr),'<s>'+esc(zt.wahr)+'</s>');return '<p class="mv6'+z.art+'">'+t+'</p>'}).join('')+'</div>'}

// ── Kleinkram aus echten Kills ──
// Kein Merker je Tag: neue Ware und neue Kills zählen sofort, sonst käme nach dem Laden etwas anderes heraus. schritt() rechnet die Liste je Stunde einmal und nach jedem Verkauf neu
function verkauftSet(F){if(!F.kkS||F.kkS.n!==F.kk.length){F.kkS={n:F.kk.length,m:Object.create(null)};F.kk.forEach(function(k){F.kkS.m[k]=1})}return F.kkS.m}
function stufe(s){var H=GES();return H&&s.story?H.stufe(s.story.kills|0):0}
function vorrat(z){var F=z.fan,V=F?verkauftSet(F):{},L=[];
 function nimm(s){var h=s.story;if(!h||!h.events)return;var st=stufe(s);
  h.events.forEach(function(e){if(!KILL[e.key])return;var w=e.w||{},key=String(s.id+':'+e.day+':'+(w.o||w.a||w.n||'x')).slice(0,60);if(V[key])return;
   var A=e.key==='many'||!w.o&&!w.a?['sand']:w.a?['sand','fang']:['sand','zahn','locke'],art=A[hs(key)%A.length];
   L.push({key:key,art:art,t:txt(w.t||'',80),o:txt(w.o||'',80),a:txt(w.a||'',20),n:w.n|0,ort:txt(w.ort||'',80),tag:e.day|0,w:h.name||'',def:s.def,schild:Math.max(1,Math.round(Z.klein.preis[art]*(1+Z.klein.stufe*st)))})});
  if(s.kind==='weapon'&&(h.kills|0)>0&&s.durability/(s.maxDurability||1)<.25){var key=String(s.id+':chip').slice(0,60),o=h.owners&&h.owners.length?h.owners[h.owners.length-1]:null;
   if(!V[key])L.push({key:key,art:'splitter',t:o?txt(o.name,80):'',o:'',a:'',n:h.kills|0,ort:'',tag:h.events.length?h.events[0].day|0:0,w:h.name||'',def:s.def,schild:Math.max(1,Math.round(Z.klein.preis.splitter*(1+Z.klein.stufe*st)))})}}
 (z.wk&&z.wk.teile||[]).forEach(nimm);(z.wv&&z.wv.teile||[]).forEach(function(p){nimm(p.s)});
 L.sort(function(a,b){return b.tag-a.tag||(a.key<b.key?-1:a.key>b.key?1:0)});return L.slice(0,Z.klein.max)}
function kleinName(x,T){T=T||TX;return f_(T,'klein.'+x.art,{o:x.o,a:x.a,tier:x.o?x.o+' the '+x.a:'a '+x.a,t:x.t||f_(T,'jemand'),ort:x.ort||f_(T,'arena'),tag:x.tag,w:x.w?'“'+x.w+'”':'the '+(f_(T,'def.'+x.def)||x.def),n:x.n})}
// Ein Besucher schaut einmal nach dem Kleinkram, zu seiner Stunde (wie koepfe.js)
function kleinKauf(z,b,d,L){var F=z.fan;if(!L.length)return false;var fav=b.fav&&b.art==='fan'?b.fav.n:'',Q=L.map(function(x){return{x:x,v:x.schild*(fav&&x.t===fav?Z.klein.fan:1)}}).filter(function(q){return q.v<=b.beutel});if(!Q.length)return false;
 var eig=fav?Q.filter(function(q){return q.x.t===fav}):[],q=eig.length?eig[0]:Q[zz(seedVon(z)^0x6b1e,b.nr,d)%Q.length],gold=q.v,h=null,FE=FEI();
 if(FE){h=FE.handel({schild:q.v,seed:seedVon(z),tag:d,kunde:b.ort+':'+b.pid,stueck:'tr:'+q.x.key,art:b.art,beutel:b.beutel});if(h.ausgang==='geplatzt'||!G(h.preis,1,b.beutel))return false;gold=h.preis}
 if(!z.bau&&BAU())z.bau=BAU().neu();if(!z.bau)return false;
 F.kk.push(q.x.key);while(F.kk.length>Z.klein.kk)F.kk.shift();F.kkS=null;if(z.wv)z.wv.z++;z.bau.gold+=gold;z.bau.zaehler++;F.erl+=gold;
 MR().gekauft(z,b.nr,[{id:('trinket:'+q.x.key).slice(0,60),def:'trinket',q:0,gold:gold,name:KN[q.x.art]+(q.x.o?' of '+q.x.o:'')}]);
 logge(F,{tag:d,wer:txt(b.name,80),art:b.art,heim:b.ort,pid:b.pid,was:'klein',x:q.x,schild:q.v,gold:gold,fav:fav||undefined,handel:h||undefined});return true}
function logge(F,e){F.log.unshift(e);while(F.log.length>Z.log)F.log.pop();F.v++}
// Einmal je Spielstunde (kern.js, nach den Köpfen)
function schritt(z){var V=null,m=MR();if(AUS||!z.mr||!m||!z.wv)return;var F=z.fan,L=m.marktBesucher(z),da={},d=tagVon(z);if(!F&&!L.length)return;F=fanVon(z);
 L.forEach(function(b){da[b.nr]=1});F.bes=F.bes.filter(function(n){return da[n]});
 L.forEach(function(b){if(b.stand!==1||F.bes.indexOf(b.nr)>=0||!m.amMarkt(z,b.nr)||m.aufenthalt({k:b.ort,pid:b.pid},b.an).um>z.tick)return;F.bes.push(b.nr);
  if(zz(seedVon(z)^0x6b1f,b.nr,d)%100<(Z.klein.kunden[b.art]|0)&&kleinKauf(z,b,d,V||(V=vorrat(z)))){V=null;if(z.gla)z.gla.zaehler++}})}
// Aus waffenstand.js: ein Fan hat ein Stück gekauft (q = Zeile im Protokoll des Stands, zt = Zettel)
function verkauft(z,k,q,zt){var F=fanVon(z);F.n++;F.gold+=q.gold;logge(F,{tag:q.tag,wer:k.name,art:'fan',heim:k.heim,pid:k.pid,was:'stueck',id:q.id,def:q.def,sn:q.sn,schild:q.sch,normal:q.np,gold:q.gold,fav:k.fav.n,trauer:zt.tot!=null?1:undefined,sw:zt.sw||undefined,zt:zt,handel:k.handel?{ausgang:k.handel.ausgang,schild:k.handel.schild,preis:k.handel.preis}:undefined})}

// ── Auskunft (waffenstand.daten → kunden.js → ludus/staende.js) ──
function daten(z){if(AUS)return null;var F=z.fan,d=tagVon(z);return{klein:vorrat(z).slice(0,Z.klein.zeigen),log:F?kopie(F.log.slice(0,12)):[],erl:F?F.erl:0,n:F?F.n:0,gold:F?F.gold:0,
 helden:kandidaten(z,d).slice().sort(function(a,b){return b.w-a.w||a.id-b.id}).slice(0,5).map(function(c){return{id:c.id,n:c.n,tot:c.tot}})}}
// Abschnitt in der Ansicht Souvenirs (Hauptkern): Kleinkram und letzte Fanverkäufe mit Zettel. o = daten(), T = Texte
function ansicht(o,T){T=T||TX;if(!o||!T)return '';var h='';
 if(o.helden&&o.helden.length)h+='<p class="leise">'+esc(f_(T,'helden',{n:o.helden.map(function(c){return c.n+(c.tot>=0?' †':'')}).join(', ')}))+'</p>';
 h+='<h4>'+esc(f_(T,'klein.titel'))+'</h4>';
 if(!o.klein.length)h+='<p class="leise">'+esc(f_(T,'klein.leer'))+'</p>';else h+='<div class="mv4liste">'+o.klein.map(function(x){return '<div class="mv4w"><span>'+esc(kleinName(x,T))+'<br><span class="leise">'+esc(f_(T,'schild',{g:x.schild}))+'</span></span></div>'}).join('')+'</div>';
 if(o.log.length){h+='<h4>'+esc(f_(T,'log.titel'))+'</h4>';o.log.slice(0,6).forEach(function(e){var hd=e.was==='klein'?kleinName(e.x,T).replace(/[.!]+$/,''):e.sn?'“'+e.sn+'”':ein(f_(T,'def.'+e.def)||e.def);
  h+='<details class="mv6log"><summary>'+esc(f_(T,e.was==='klein'?'log.klein':e.sw?'log.sw':e.trauer?'log.trauer':'log.stueck',{tag:e.tag,wer:e.wer,was:hd,g:e.gold,s:e.schild,np:e.normal,fav:e.fav||''}))+'</summary>'+(e.zt?zettelHtml(e.zt,T):'')+'</details>'})}
 return h}
// Zeile je Stück am Stand: wer es trug (Kämpfe, †), und was Fans dafür zahlen würden
function traegerText(tr,T){T=T||TX;if(!tr||!tr.length||!T)return '';return f_(T,'getragen',{n:tr.map(function(o){return o.n+(o.f!=null?' ('+f_(T,o.f===1?'kampf1':'kaempfe',{n:o.f})+')':'')+(o.tot>=0?' †':'')}).join(', '),f:'',tot:''})+' · '+f_(T,'fanpreis',{n:tr[0].n,x:tr[0].tot>=0?Z.faktor.max:Math.min(Z.faktor.max,Z.faktor.grund+Z.faktor.kaempfe)})}
function stilEinmal(D){if(!D||D.getElementById('mv6stil'))return;var s=D.createElement('style');s.id='mv6stil';
 s.textContent='.mv6zettel{background:#efe2bf;color:#3a2410;border:1px solid #8a6a3a;padding:6px 8px;margin:4px 0;font-size:.92em;box-shadow:2px 2px 0 #0004;transform:rotate(-.6deg)}.mv6zettel p{margin:2px 0}.mv6kopf{font-weight:bold;text-align:center;letter-spacing:.06em}.mv6schluss{font-style:italic}.mv6unterschrift{text-align:right;font-family:cursive}.mv6sw .mv6schwindel{color:#8a1a1a}.mv6sw{transform:rotate(1.4deg)}.mv6log summary{cursor:pointer}';D.head.appendChild(s)}

// ── Fingerabdruck und Spielstand ──
function leer(F){return !F.kk.length&&!F.log.length&&!F.bes.length&&!F.erl&&!F.n}
function abdruck(F,f){if(leer(F))return;f(-7706);f(F.erl);f(F.n);f(F.gold);f(F.kk.length);F.kk.forEach(function(k){f(hs(k)|0)});f(F.bes.length);F.bes.forEach(f);f(F.log.length)}
function stand(F){return leer(F)?undefined:kopie({format:FORMAT,bes:F.bes,kk:F.kk,log:F.log,erl:F.erl,n:F.n,gold:F.gold})}
function ausStand(d){if(!d||d.format!==FORMAT)return null;var F=neu();if(Array.isArray(d.bes))F.bes=d.bes.filter(function(v){return G(v,1,M31)}).slice(0,200);
 if(Array.isArray(d.kk))F.kk=d.kk.filter(function(k){return typeof k==='string'&&k.length<=60}).slice(-Z.klein.kk);
 if(Array.isArray(d.log))F.log=kopie(d.log.filter(function(e){return !!e&&typeof e==='object'&&G(e.gold,0,M31)}).slice(0,Z.log));
 ['erl','n','gold'].forEach(function(k){if(G(d[k],0,1e15))F[k]=d[k]});return F}
function okFav(f){return f&&G(f.id,1,M31)&&typeof f.n==='string'&&G(f.tot,-1,M31)?{id:f.id,n:f.n.slice(0,80),tot:f.tot}:undefined}

var P={Z:Z,neu:neu,kandidaten:kandidaten,istFan:istFan,liebling:liebling,fanLos:fanLos,trauerPlan:trauerPlan,getragen:getragen,traeger:traeger,faktor:faktor,fanPreis:fanPreis,schwindel:schwindel,
 zettel:zettel,zeilen:zeilen,zettelHtml:zettelHtml,laden:laden,setzeTexte:setzeTexte,vorrat:vorrat,kleinName:kleinName,schritt:schritt,verkauft:verkauft,daten:daten,ansicht:ansicht,traegerText:traegerText,stilEinmal:stilEinmal,
 abdruck:abdruck,stand:stand,ausStand:ausStand,okFav:okFav,texte:function(){return TX},get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(NODE)module.exports=P;else root.AT3SOUVENIRS=P;
})(typeof self!=='undefined'?self:this);
