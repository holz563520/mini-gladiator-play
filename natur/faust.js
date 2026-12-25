// WAS DIE DATEI TUT: FS10 (NATUERLICH_FAHRPLAN.md): macht aus den Faustschlägen (FS5 bis FS9) eine Prügelei. Abstand nur im Bild, Schlagen in jeder Lage, ein Arm fehlt, mehrere gegen einen. Nur Bild, eingeschaltet, aus mit ?fs10=0 (nur dieser Teil) oder ?fs=0 (alles).
// Abstand: Der Kampf trifft auch, wenn der andere weiter weg oder tiefer im Feld steht, als ein Arm reicht. Dann macht der Schläger im Bild einen Schritt auf ihn zu, gerade so weit wie nötig, und geht nach dem Schlag wieder zurück.
//   Wo er im Kampf steht, ändert sich nicht. Den Versatz rechnet naeher(), gehen und halten tut ihn der Bewegungskern (kern.js, Stellen FS10), die Füße treten dabei wirklich. Liegt das Ziel tief (Bein, Liegender), geht er in die Knie. Auf einen Liegenden schlägt er dorthin, was vor ihm liegt (liegend).
// Lage: Kommt der Schlag mitten im Ansturm, beim Augenwischen oder in einem Ausweichschritt, zeigt er trotzdem den neuen Schlag (LAGEN). Der eigene Schlag geht kurz vor dem Treffer dem Ausweichen vor (vorAbwehr).
// Arme: Fehlt oder bricht ein Arm, schlägt immer der andere (hand), und die Deckung rückt mit der gesunden Faust vor das Kinn (einarmig).
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur,F=N&&N.faust;if(!F||!N.kern||N.pruegeln)return;const Z=N.kern.zuege;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};

// ══════ Abstand nur im Bild ══════ Alles im Figurenmaß, vom Schläger aus: tx,ty Trefferstelle · sx,sy Schulter · bx,by wo der andere steht · reich so weit kommt die Faust · liegt er, darf der Schläger dicht an ihn heran
const ENG=33,WEIT=46;       // so nah kommen sich zwei höchstens · weiter geht keiner
// Gibt [nach vorn, in die Tiefe, tiefer in die Knie]. p = Anteil des Wegs zum Gegner, der kleinste, bei dem die Faust ankommt
function naeher(tx,ty,sx,sy,bx,by,reich,liegt){
 const hx=Math.abs(tx)>Math.abs(bx)?tx:bx/* wer gerade weggestoßen wird, ist im Bild weiter weg als im Kampf */,ex=liegt?Math.max(0,tx-sx):Math.max(0,Math.abs(hx)-ENG*.8)*(Math.sign(hx)||1),ey=by*.94,weg=p=>Math.hypot(tx-sx-p*ex,ty-sy-p*ey),eng=p=>!liegt&&Math.hypot(bx-p*ex,(by-p*ey)*1.9)<ENG;
 let p=0;if(weg(0)>reich){let a=0,b=1;const L=Math.hypot(ex,ey);if(L>WEIT)b=WEIT/L;if(eng(b)&&!eng(0)){let u=0,v=b;for(let i=0;i<9;i++){const m=(u+v)/2;eng(m)?v=m:u=m}b=u}if(eng(0))b=0;
  if(weg(b)<reich){for(let i=0;i<9;i++){const m=(a+b)/2;weg(m)>reich?a=m:b=m}}p=b}
 const rest=weg(p)-reich,tief=rest>0&&ty>-46?Math.min(10,rest*.7):0;return[p*ex,p*ey,tief]}
N.kern.naeher=naeher;
// Der andere liegt: Oft liegt die getroffene Stelle unter oder hinter dem Schläger. Rückwärts schlagen sieht falsch aus, darum geht die Faust auf das nächste Stück Körper, das vor ihm liegt. Einmal je Schlag gewählt
const STUECKE=['chest','belly','head','lt','rt','lsh','rsh'],VORN=22;
N.kern.liegend=(v,s,g,weit)=>{if(s.l10===undefined){s.l10=null;if(weit(g)<12){let b=1e9;for(const id of STUECKE){const q=N.kern.stelle(v,id),x=q?weit(q):-99,e=Math.abs(x-VORN)+(x<6?40:0);if(e<b){b=e;s.l10=id}}}}return s.l10&&N.kern.stelle(v,s.l10)||g};

// ══════ Schlagen in jeder Lage ══════
const LAGEN=['charge','execute','wipeTimer','sandKick','dodgeTimer','jumpTimer','postKickPose'];
const SCHLAEGE=['faust-gerade','faust-haken','faust-tief'],nahDran=s=>!!s&&(s.traf?s.nach<.28:s.bis<.3);
const inLage=a=>a.state==='charge'||a.state==='execute'||a.wipeTimer>0||a.sandKick>0||a.dodgeTimer>0||a.jumpTimer>0||a.postKickPose>0;
for(const id of SCHLAEGE){const q=Z.get(id);if(!q)continue;const g=q.gilt;q.trotz=(q.trotz||[]).concat(LAGEN);q.gilt=z=>inLage(z.a)&&!nahDran(z.schlag)?false:g(z)}
{const q=Z.get('faust-abwehr');if(q){const g=q.gilt;q.gilt=z=>{const s=z.schlag;/* vorAbwehr */if(s&&s.wen!=null&&(s.traf?s.nach<.12:s.bis<.16))return false;return g(z)}}}

// ══════ Ein Arm fehlt oder ist krank ══════
F.gesund=(z,hand)=>z.arm[hand]||!z.arm[hand==='r'?'l':'r']?hand:hand==='r'?'l':'r';
{const q=Z.get('faust-deckung');if(q){const h=q.haltung;q.haltung=z=>{const p=h(z);if(!p||z.arm.r===z.arm.l)return p;const o=Object.assign({},p),k=z.arm.r?'m':'o',s=z.koennen?z.koennen.r.s:.5,u=zw(.45,.8,s);
 // Die gesunde Faust deckt allein: höher und näher am Kinn, die gesunde Seite steht vorn, der Kopf geht dahinter
 o[k]=[zw(p[k][0],21,u),zw(p[k][1],-61,u)];if(p.k)o.k=[p.k[0]+.05*u,p.k[1]-1.2*u,p.k[2]+1.4*u];o.t=(p.t||0)+1.2*u;if(!z.arm.r)o.s=(p.s||0)+4*u;return o}}}
// ══════ Ringe und Zeichen am Boden gehen mit ══════ Nur für die Dauer des Malens an der gemalten Stelle, danach steht jeder wieder da, wo er kämpft
{const u0=M.battleUnderlay;M.battleUnderlay=function(g,b){if(!u0)return;const L=[];if(b)for(const a of b.actors){const q=N.kern.von(a);if(q&&(q.vx||q.vy)){L.push(a,a.x,a.y);a.x+=q.vx;a.y+=q.vy}}try{return u0.apply(this,arguments)}finally{for(let i=0;i<L.length;i+=3){L[i].x=L[i+1];L[i].y=L[i+2]}}}}
N.pruegeln={naeher,LAGEN,ENG,WEIT};
})();
