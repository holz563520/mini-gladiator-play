// WAS DIE DATEI TUT: KD9c2-2 (KAMPF3D_FAHRPLAN.md, „Echte Wunden“ W1 bis W10): Unterschenkel oder ganzes Bein ist halb abgetrennt. Der Knochen ist durch, das Stück hängt noch an Haut und Muskel, knickt beim Sturz weg und schleift beim Kriechen nach.
// Wann, sagt allein die Rechnung (innen.js): Schnitt am Bein, dieses Glied nicht abgetrennt (I.ab), Knochen gebrochen (Stufe 2), tiefer als die halbe Dicke. Das schaffen nur schwere Klingen (Doppelaxt, Großschwert, Hellebarde). Kein Schaden, kein Zufall, keine Uhr. Die Bewegung des Manns bleibt, wie sie ist.
// Hier stehen nur die Angaben zum Bein. Bauen, Brücke, zweite Schnittfläche und Bewegung macht kd9c1-2.js (KD9HAENGT.GLIED), die Schnittflächen kommen aus kd9c2.js (KD9STUMPF.TEILE t, sh), ganz abgetrennt wird über kd9c4.js.
// So geht es: Unter dem Schnitt trägt der Knochen des Fußes im Bild das Stück. Am Unterschenkel sind das Schienbein und Fuß zusammen. Am Oberschenkel trägt er den Rest des Schenkels, der Fuß geht mit dem Unterschenkel, damit das Knie locker bleibt. Der Fuß behält die Stellung, in der ihn der Hieb traf.
// Läuft von selbst mit W.schritt(dt,L,I). Ohne laufenden Kampf: W.halbAb(I) vor W.neu(Spur,L). W.haengt wie in kd9c1-2.js, kurz = 'rsh', 'lt' …
(function(){'use strict';const{sub,dot,len}=F3,{TEIL}=KD3PHYSIK,M=KD9HAENGT,HD=15.2/* Knie bis Sprunggelenk, Hüfte bis Knie */;
// ══════ Zahlen ══════ Vorschläge, in Figurenpunkten und Sekunden. leicht: 1 / Gewicht je Massenpunkt (Rand, Rand, gegenüber, Knie oder Knöchel …), das Schwere sitzt unten · fern: dort sitzt es am Unterschenkel · zehe: Punkt am Fuß · sand: so stark bremst der Boden · liegtAn: so stark bremst, was es sonst berührt · traeg: so viel einer kleinen Drehung geht je Bild durch · klappt: so weit klappt es höchstens zurück (Kosinus) · teile: kleine Schritte je Schritt · hebt: höchstens so weit hebt das Bild den Fuß aus dem Sand · sohle: Punkte darunter · rock: so dick liegt das Tuch über dem Schenkel · faltet: näher kommt der Knöchel dem Schnitt nicht
const BEIN={bein:1,frei:'fuss',HD,boden:KD3WERTE.welt.boden,sand:40,liegtAn:50,teile:6,traeg:.25,klappt:.35,rock:1.2,hebt:4,sohle:[[0,3,-3.5],[0,3,3],[0,3,7.8]]};
M.GLIED.sh={...BEIN,fern:16,mit:['fuss'],leicht:[1,1,1,.3]};
M.GLIED.t={...BEIN,unten:'wade',lang:HD,mit:['wade','fuss'],leicht:[1,1,1,.35,.35,.4,.7],zehe:[0,1.5,5],beugt:-1,faltet:6};
Object.assign(M.faden,{sh:2.4,t:3});
// Wo das Stück nirgends hindurch darf: Kugeln an Schenkel, Knie, Wade und Fuß. oben und unten rechnen einen Ort in Anteile der Massenpunkte um
const SOHLE=[[[0,1.5,-2.3],1.5],[[0,1.5,2.6],1.5],[[0,1.9,6.8],1.1]];
const kugeln=(G,da,oben,unten,fuss,r)=>{const cy=G.S.C[1],stelle=(f,p,d)=>G.kugeln.push([f(p),d,0]),wade=unten||oben;
 if(unten){da(cy+(HD-cy)*.4,Math.min(r,3.4));da(HD,3);stelle(unten,[0,4.5,-.4],3)}else if(cy<8)da(cy+2,Math.min(r,2.9));
 stelle(wade,[0,9.5,0],2.5);stelle(wade,[0,14.2,0],2);for(const[p,d]of SOHLE)stelle(wade,fuss(p),d);};
M.GLIED.sh.kugeln=M.GLIED.t.kugeln=kugeln;
// ══════ Wann? ══════ gebrochen ist der Knochen über oder unter dem Knie, auch wenn der Hieb am Nachbarteil gemeldet wird
M.finde=(W,I,i)=>{const s=I.spuren[i],n=TEIL[s.t];if(!/^(schenkel|wade)/.test(n))return null;const S=n.slice(-1),v=S==='L'?'l':'r';let k=null;
 for(const w of I.wunden){if(w.spur!==i)continue;if(w.kind==='sever')return null;if(w.x>=M.stufe)if(w.struktur==='schenkel'+S)k='t';else if(w.struktur==='wade'+S)k??='sh'}
 return k&&!I.ab.includes(v+k)&&(s.durch||s.tief>=M.tief*M.dicke(W,I,s,true)/* so dick, wie die Rechnung das Bein kennt: Am Schienbein reichte sonst schon der Gladius */)?v+k:null};
// Der Treffer am Knie oder Fuß gilt dem Glied, an dem der Schnitt sitzt (kd9c2.js)
M.glied=(s,kurz,L)=>/^[lr](t|sh|f)$/.test(kurz)?KD9BEIN.zuGlied(s,kurz,L):s;
})();
