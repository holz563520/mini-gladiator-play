// WAS DIE DATEI TUT: KD9c4-4 (KAMPF3D_FAHRPLAN.md): Vorarbeit, damit der erste abgetrennte Kopf nicht ruckt. Der Browser übersetzt Code erst beim Gebrauch, und die Hautpunkte sammelt der Mann erst, wenn er sie braucht. Beides geschieht hier vorher, in kleinen Stücken und unsichtbar.
// for(const _ of KD9VORARBEIT.probe(m,neu)); → trennt an Wegwerf-Fassungen von m Kopf und Arm ab und wirft sie weg. Der Mann selbst bleibt unberührt, gemalt wird nichts. neu(m) = so baut die Seite ihre KD9WUNDEN
// for(const _ of KD9VORARBEIT.haut(m)); → sammelt die Hautpunkte, die ein Hieb am Hals braucht. Bleibt am Mann, der Hieb findet sie fertig vor
// for(const _ of KD9VORARBEIT.uebe(m,neu)); → übt den Hieb am Hals danach noch ein paarmal in kleinen Teilen, solange nichts los ist
// Nach jedem yield darf der Aufrufer Pause machen (Uhr und Takt gehören ihm: dist/at3/kampf3d-feld.js). Kein Zufall, keine Uhr, der Kampf merkt nichts davon. Ohne diese Vorarbeit sieht alles gleich aus, es dauert nur länger.
(function(){'use strict';const{CY,add,mal}=F3,{T}=KD3PHYSIK,{KOPF,RUMPF}=KD9WUNDEN,STUECK=12/* so viele Dreiecke der Haut je Stück */;
const HIEB=[{art:'schnitt',t:T.brust,p:[-9,-7.6,.4],ri:[1,0,0],tief:12,kante:[0,0,2.3],wucht:200,nr:1,folgt:[]},{art:'schnitt',t:T.oberarmR,p:[-4,6,0],ri:[1,0,0],tief:12,kante:[0,0,3],wucht:200,nr:1,folgt:[]}];
const RITZ={art:'schnitt',t:T.brust,p:[3,-2,6],ri:[0,0,-1],tief:1.5,kante:[2,0,0],wucht:60,nr:9,folgt:[]};
function*raum(H,r){while(!H.sammle(r,STUECK))yield}
function*haut(m,R=[KOPF,RUMPF]){const H=KD9WUNDEN.hautVon(m);yield;for(const r of R)yield*raum(H,r);if(R.includes(KOPF)){KD9HALS.vorrat(H);yield;KD9HALS.halsrest(H);yield;const K=KD9HALS.WERTE.kopf;yield*KD9STUECK.vorrat(H,m,[0,K.unten,K.achse]);/* welche Punkte unter Haar, Helm oder Hemd liegen, rechnet kd9d1.js einmal je Körperteil */for(const r of[RUMPF,KOPF]){KD9WUNDEN.Wunden.prototype.zu.call({haut:H,m},H.punkte(r).L[0]);yield}}}
// Ruhige Haltung, aber in derselben Bauform, wie sie im Kampf vom Rechenkern kommt: Der Browser übersetzt für genau die Bauformen, die er gesehen hat, und fängt bei jeder neuen von vorn an
const ruhe=W=>{const L=W.lage({}),B=window.KD4SCHLACHT;if(!B)return L;const w=new Float32Array(B.ZAHLEN);let o=0;for(const n of B.GL)for(const r of L.R[n])for(const v of r)w[o++]=v;for(const n of B.GL){const p=n==='becken'?[0,-30,0]:n==='brust'?[0,CY,0]:[0,0,0];for(const v of add(L.O[n],mal(L.R[n],p)))w[o++]=v}return W.lage(B.auf(w,0))};
// Erst Kopf, dann Arm, dann noch ein Kopf: Beim ersten Mal lernt der Browser den Weg, beim zweiten Mal übersetzt er ihn. neu(m) = so baut die Seite ihre Wunden
function*probe(m,neu=KD9WUNDEN){yield*haut(m,[KOPF,RUMPF,T.oberarmR,T.unterarmR]);const[kopf,arm]=HIEB;
 for(const[s0,alt]of[[kopf,0],[arm,0],[kopf,1]]){const W=neu(m),s={...s0},L=ruhe(W),lauf=function*(n){for(let j=0;j<n;j++){W.schritt(1/60,L,null,W.L.map(()=>4));yield}};W.oeffne();yield;
  if(alt){/* mit einer älteren Wunde, wie meistens im Kampf */W.neu({...RITZ},L);yield;yield*lauf(8)}
  if(s0===kopf)W.kopf9=s;else(W.ab9??=new Map()).set(s,'rua');W.neu(s,L);yield;yield*lauf(4)}}
// Derselbe Hieb noch mehrmals, aber in Teilen, von denen jeder nur wenige Millisekunden braucht: Erst nach einigen Durchgängen übersetzt der Browser alles in seine schnellste Fassung
function*uebe(m,neu=KD9WUNDEN,mal=8){const H=KD9HALS;for(let i=0;i<mal;i++){const W=neu(m),s={...HIEB[0]},L=ruhe(W);W.lage9=L;W.oeffne();yield;
 const S=H.schnitt(W,s);W.offen=false;yield*H.kopfAb(W,S,L);yield;W.hals9=S;H.stumpf(W,s,{s,innen:[],rand:[],quellen:[],nr:W.L.length});yield;const q=W.stuecke[0],X=q.W.haut.punkte(KOPF);yield;X.G;yield;for(let j=0;j<3;j++){q.schritt(1/60);yield}}}
window.KD9VORARBEIT={haut,probe,uebe};
})();
