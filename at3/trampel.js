// WAS DIE DATEI TUT: Trampelpfade aus Verkehr in Arena Theory 3.0 (Schritt N12a, AT3_WIRTSCHAFT.md 3.5 Punkt 2). Zählt grob, wie oft Arbeiter und Karren über ein
// freies Feld kommen; über der Schwelle entsteht von selbst ein Trampelpfad (bau.js trampelSetzen, ohne Bauarbeit und Kosten), ohne Verkehr wächst er nach
// 10 Spieltagen wieder zu. Gebaute Wege bleiben immer. Reine Rechnung ohne Bildschirm, nur ganze Zahlen.
// Zählung als lecker Eimer je Feld: Karren +5, Fuß +1, Leck 10 je Spieltag, Schwelle 100 (also rund 20 Karren oder 100 Arbeiter in 10 Spieltagen; Vorschlag, Regel 11).
// Gezählt wird nur in Kartenstücken, in denen schon etwas gebaut ist (Arena-Gelände; dort gewinnt der Park ohnehin vor den Orten, N7a4a1); Besucher zählen
// nicht (sie laufen auf ihren Wegen und Schlangen, Entscheidung im Schritt). Ausbau zum Kiesweg und besser macht später der Bauherr (W2d/N12).
// Zustand z.tp = {st: Map(Kartenstück → {n: Uint8Array(4096) Eimer, t: Uint16Array(4096) Spieltag+1 des letzten Verkehrs}), pr: Prüfliste, tag}.
// Zuwachsen: zu Beginn jedes Spieltags kommt jedes gezählte Kartenstück in die Prüfliste, je Tick wird eines geprüft (4.096 Felder).
// Kerne: nur Weltkern (Regel 13). Kosten je Schritt einer Figur ein Kartenstück-Nachschlag; je Tick höchstens ein Kartenstück; Speicher höchstens MAX_ST Kartenstücke
// zu 12 KB, nichts hängt von der Weltgröße ab (Regel 14). Notausschalter ?n12a=0 (keine Zählung, keine neuen Pfade, Karren wie G6a).
// Wiederverwendet: Wegschicht und Trampelpfad-Art aus G6a (bau.js), Bodenbild und Begehbarkeit lesen den Pfad wie jeden gebauten Trampelpfad.
(function(root){
'use strict';
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
var TAG=12000, KARREN=5, FUSS=1, LECK=10, SCHWELLE=100, ZU_TAGE=10, MAX_ST=512, FELDER=4096, STAND=1;
var AUS=!!(root.location&&/[?&]n12a=0/.test(root.location.search||''));
function neu(){return{st:new Map(),pr:[],tag:-1,neu:0,zu:0}}
function tagVon(z){return Math.floor(z.tick/TAG)}
function leer(){return{n:new Uint8Array(FELDER),t:new Uint16Array(FELDER)}}
// Eine Figur betritt das Feld X,Y (g = KARREN oder FUSS).
function tritt(z,X,Y,g){if(AUS||!z.bau)return;var B=BAU(),b=z.bau,k=(X>>6)*8192+(Y>>6),s=b.st.get(k);if(!s)return;
 var q=((Y&63)<<6)|(X&63);if(s.art[q])return;var w=s.weg[q];if(w&&w!==B.T_PFAD)return;
 if(!z.tp)z.tp=neu();var T=z.tp.st.get(k);if(!T){if(z.tp.st.size>=MAX_ST)return;T=leer();z.tp.st.set(k,T)}
 var d=tagVon(z),d1=(d&0xffff)+1;
 if(w){T.t[q]=d1;return}                                                    // Verkehr hält den Pfad offen
 var n=T.n[q];if(T.t[q]){var dt=(d1-T.t[q])&0xffff;n=dt*LECK>=n?0:n-dt*LECK}
 n+=g;T.t[q]=d1;
 if(n>=SCHWELLE){n=0;if(B.trampelSetzen(z,X,Y))z.tp.neu++}
 T.n[q]=n>255?255:n}
// Je Tick: neuer Spieltag → Prüfliste; ein Kartenstück prüfen (zuwachsen, leere Stücke vergessen).
function schritt(z){var p=z.tp;if(!p||AUS)return;var d=tagVon(z);
 if(d!==p.tag){p.tag=d;p.pr=schluessel(p.st)}
 if(!p.pr.length)return;var k=p.pr.shift(),T=p.st.get(k);if(!T)return;
 var b=z.bau,s=b?b.st.get(k):null,B=BAU(),d1=(d&0xffff)+1,X0=Math.floor(k/8192)*64,Y0=(k%8192)*64,lebt=false;
 for(var q=0;q<FELDER;q++){var t=T.t[q];if(!t)continue;var dt=(d1-t)&0xffff,pf=s&&s.weg[q]===B.T_PFAD;
  if(pf){if(dt>=ZU_TAGE){B.trampelWeg(z,X0+(q&63),Y0+(q>>6));T.t[q]=0;T.n[q]=0;p.zu++}else lebt=true;continue}
  if(dt*LECK>=T.n[q]){T.t[q]=0;T.n[q]=0}else lebt=true}
 if(!lebt)p.st.delete(k)}
function schluessel(M){var L=[];M.forEach(function(v,k){L.push(k)});L.sort(function(a,b){return a-b});return L}
function abdruck(p,f){f(p.tag);f(p.neu);f(p.zu);f(p.pr.length);for(var i=0;i<p.pr.length;i++)f(p.pr[i]);
 schluessel(p.st).forEach(function(k){var T=p.st.get(k);f(k);for(var q=0;q<FELDER;q++)if(T.t[q]){f(q);f(T.n[q]|(T.t[q]<<8))}})}
function stand(p){return{format:STAND,tag:p.tag,neu:p.neu,zu:p.zu,pr:p.pr.slice(),
 st:schluessel(p.st).map(function(k){var T=p.st.get(k),L=[];for(var q=0;q<FELDER;q++)if(T.t[q])L.push(q,T.n[q],T.t[q]);return[k,L]})}}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function ausStand(d){if(!d||d.format!==STAND||!G(d.tag,-1,2147483647)||!G(d.neu,0,2147483647)||!G(d.zu,0,2147483647)||!Array.isArray(d.pr)||!Array.isArray(d.st)||d.st.length>MAX_ST)return null;
 var p=neu();p.tag=d.tag;p.neu=d.neu;p.zu=d.zu;
 for(var i=0;i<d.pr.length;i++){if(!G(d.pr[i],0,9600*8192))return null;p.pr.push(d.pr[i])}
 for(i=0;i<d.st.length;i++){var e=d.st[i];if(!Array.isArray(e)||e.length!==2||!G(e[0],0,9600*8192)||p.st.has(e[0])||!Array.isArray(e[1])||e[1].length%3)return null;
  var T=leer(),L=e[1];for(var j=0;j<L.length;j+=3){if(!G(L[j],0,FELDER-1)||!G(L[j+1],0,255)||!G(L[j+2],1,65535))return null;T.n[L[j]]=L[j+1];T.t[L[j]]=L[j+2]}
  p.st.set(e[0],T)}
 return p}
// Auskunft für Tests und Editor: Eimer und letzter Verkehrstag eines Felds.
function feld(z,X,Y){var p=z.tp;if(!p)return null;var T=p.st.get((X>>6)*8192+(Y>>6));if(!T)return null;var q=((Y&63)<<6)|(X&63);return T.t[q]?{n:T.n[q],tag:T.t[q]-1}:null}
var TP={neu:neu,tritt:tritt,schritt:schritt,abdruck:abdruck,stand:stand,ausStand:ausStand,feld:feld,KARREN:KARREN,FUSS:FUSS,LECK:LECK,SCHWELLE:SCHWELLE,ZU_TAGE:ZU_TAGE,TAG:TAG,MAX_ST:MAX_ST,
 get AUS(){return AUS},aus:function(a){AUS=!!a}};
if(typeof module!=='undefined'&&module.exports)module.exports=TP;else root.AT3TRAMPEL=TP;
})(typeof self!=='undefined'?self:this);
