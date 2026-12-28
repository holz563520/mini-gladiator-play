// WAS DIE DATEI TUT: Gesang und Instrumente des Order of the Open Palm, der drei Mönche in der Halle der Toten (Phase MO, MOENCHE_FAHRPLAN.md): ruhiger dreistimmiger Gesang über einem liegenden Grundton,
//   dazu drei neue Instrumente: singende Kelche (gläsern, langsam anschwellend), Knochenorgel (weich, hauchig, wie Holzpfeifen) und die Glocke am Klingelbeutel. Kein Schlagzeug. self.AstraOrden = {singe, stimme, lies, setze}.
// Eigener Weg im Hintergrundkern, nur für Lieder mit der Melodie „orden-…“: gesang-worker.js lädt diese Datei und orden.json erst dann. Alle anderen Lieder rührt sie nicht an. Nie im Hauptkern laden.
// Auftrag: {lied:{melodie:'orden-<name>'}, seed}. Zum Messen: spur:'stimme' = nur die Sänger mit Worten, spur:'band' = alles andere (Instrumente, Summen, Geist), nur:'L' = ein Sänger allein und ohne Hall.
// orden.json, je Lied: bpm (56 bis 66), schlaege (Länge), ausklang (Sekunden), laut, wie = übernimmt alles Fehlende von einem anderen Lied, hall {sek, nass, dunkel, stimmen}, pegel {L, G, P, X, kelche, orgel, glocke},
//   zeilen: ab (Schlag ab 0), text, laut {wort: Lautschrift} und sinn bei Latein, atem (Schläge Luft davor), teile {L|G|P: [Noten, Lautstärke]}: alle Teile einer Zeile singen denselben Text; der erste Teil führt.
//     Noten „MIDI:Schläge …“, r = Pause, +MIDI = Bindung auf derselben Silbe.
//   summen {G|P: [[ab, Noten, Stärke], …]} = mit geschlossenem Mund, ohne Worte und ohne Mundbewegung. geist [[ab, Noten, Text, laut, Stärke], …] = eine ferne Stimme, nur im Hall.
//   kelche [[von, bis, MIDI, Stärke], …], weichen = so viel bleibt von den Kelchen, solange Worte gesungen werden · orgel [[von, bis, "MIDI MIDI …", Stärke], …] · glocke [[Schlag, Stärke], …] (klingt nur, wenn es um Geld geht).
//   orgelweichen = dasselbe für die Orgel, hallweichen = für den Hall, aber nur unter englischen Zeilen (er verwischt die Worte am meisten). Fehlen sie, bleibt alles ganz. vorn = Anteil der Höhen, die Worte tragen (1 = wie in der Probe).
// Ganze Lieder mit wechselnden Namen und Zahlen (MO4): Auftrag = Ergebnis von AT3ORDENTEXT.lied() ({lied:{melodie, ernst, strophen}, seed}). Hat das Lied in orden.json eine „vorlage“, wird der Text hineingesetzt (setze):
//   ablauf [[Teil, Stimmen?], …] = Reihenfolge der Teile, bei ernst:true gilt das Lied „<name>-ernst“. Teil „strophe“ nimmt jedes Mal die nächste Strophe; gibt es keine mehr, fällt er aus. Stimmen überschreibt, wer singt.
//   vorlage {Teil: {lang (Schläge), zeilen, kelche, orgel, geist}}, alle Schläge ab Beginn des Teils. Je Zeile: ab, dauer, atem, stark [Schläge mit Betonung], schluss (Schlag der letzten Betonung) und je Stimme eine Tonleiter
//   über der Zeit „MIDI@Schlag …“ (gilt bis zum nächsten Wert), oder fest {L|G|P: Noten} für Zeilen mit immer gleichem Text. Lucrus führt jede Zeile, wer sonst im Auftrag steht, kommt dazu.
//   Die Silben sucht sich verteile() selbst ihren Platz: Betontes auf starke Schläge, kurze Silben dazwischen, nie unter einem Viertelschlag. So passt jeder Name von ein bis fünf Silben, und das Lied bleibt gleich lang.
//   Die Glocke setzt sich selbst: leise auf das letzte Geldwort einer Zeile und auf das erste „Da“. Endet die Zeile mit dem Geldwort, klingt sie laut einen Schlag danach, damit die Pointe frei steht. Nie bei ernst.
// Lieder ohne Gesang (MO9d, Silentium): zeilen leer, dafür melodie [[ab, Schläge, MIDI, Stärke, Wurf], …] und auf Wunsch zweite (gleiches Format) = angestrichene Kelche: weich angehaucht, dann frei ausklingend, damit man das Echo hört.
//   Wurf = wie viel von diesem Ton ins Echo geht (0 bis 1). echo {schlaege (Abstand), mal (Wiederholungen), erst (Stärke der ersten), faktor (jede weitere), dunkel (Hz, jede Wiederkehr dumpfer)}.
//   orgelsanft = Sekunden, in denen die Orgel an- und abschwillt (ohne Angabe wie bisher). Das ganze Lied kommt als ein einziges stueck, kopf.zeilen ist leer, der Mund bleibt zu.
// Heraus wie bei allen Liedern: kopf, je Zeile ein stueck, fertig. Dazu kopf.orden = Einsätze je Instrument {K, O, B: [[Sekunde, Stärke], …]} und kopf.zeilen = [{von, bis, wer, text, sinn}].
// Die Stimmen sind frei gebaute Rollen aus Astra, kein Nachbau eines echten Sängers oder Chors. Melodie und Satz sind eigene Arbeit. Keine Aufnahmen. Gleicher Seed = gleicher Ton, höchstens 80 s, 32.000 Hz, 16 Bit.
// Benutzt aus dem Kern: SR, VOR, BLENDE, V, singbar, deckel, luft, weg, holeStil (Gewölbe aus stil/choral.js).
'use strict';
self.AstraOrden=(()=>{
 const TAU=2*Math.PI,weich=x=>x<=0?0:x>=1?1:x*x*(3-2*x),hz=m=>440*2**((m-69)/12);
 const zufall=seed=>{let s=seed>>>0;return()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;};
 const tief=f=>{const k=1-Math.exp(-TAU*f/SR);let a=0;return x=>a+=k*(x-a);},hoch=f=>{const t=tief(f);return x=>x-t(x);};
 let J=null;const hole=()=>J?Promise.resolve(J):fetch('orden.json?v='+V).then(r=>{if(!r.ok)throw Error('orden.json '+r.status);return r.json();}).then(j=>J=j);
 const lies=t=>t.trim().split(/\s+/).map(x=>{const [m,b]=x.split(':');return{kind:m==='r'?'rest':m[0]==='+'?'tie':'note',midi:m==='r'?50:+m.replace('+',''),b:+b};});

 // wie: alles Fehlende kommt vom genannten Lied, pegel wird je Wert übernommen
 function stueck(A,name,tiefe=0){const roh=Object.hasOwn(A.lieder,name)&&A.lieder[name];if(!roh||tiefe>4)return null;if(!roh.wie)return roh;const b=stueck(A,roh.wie,tiefe+1);return b&&{...b,...roh,pegel:{...b.pegel,...roh.pegel}};}

 // ---------- Vorlage und Text (MO4) ----------
 const SCHWACH=new Set('a an and as at be by can did do for from has he her him his i if in is it its me my no of on or our she so than that the their them there they this to us was we were will with would you your et est the’s'.split(' '));
 const GELD=/^(cheap|coins?|gold|pay|pays|paid|bill|fee|cost|costs|costly|price|prices|purse|silver|fortune|copper|charge|sold|rent)$/i;
 // Silben einer Zeile mit Gewicht: 3 betonte Silbe eines längeren Wortes, 2 kurzes wichtiges Wort, 1 kurzes Füllwort, 0 unbetont. nach = hier endet ein Satzteil
 function silben(z){
  const E=StimmeEN,akzent=E.accent,lexikon=E.getLexicon(),latein=!!z.laut,singer={role:'bote',accent:latein?'us':'uk',power:'normal'},text=singbar(z.text);
  E.setAccent(singer.accent);if(latein)E.setLexicon(z.laut);
  try{
   const G=AstraGesang.analyse({text,split:z.teilung||''},singer).groups,W=text.split(/\s+/).filter(w=>/[a-z]/i.test(w));
   return G.map((g,i)=>{const mehr=G.filter(q=>q.word===g.word).length>1,letzt=G[i+1]?.word!==g.word,w=(W[g.word]||'').replace(/[^A-Za-z']/g,'').toLowerCase(),st=g.units.some(u=>u.sy.stressed);
    return{wort:w,neu:G[i-1]?.word!==g.word,gewicht:mehr?(st?3:0):SCHWACH.has(w)?1:2,nach:letzt&&/[.,;:!?]$/.test(W[g.word]||'')};});
  }finally{E.setLexicon(lexikon);E.setAccent(akzent);}
 }
 // Bester Einsatz je Silbe auf dem Raster von Viertelschlägen (kleinste Kosten über alle Möglichkeiten)
 function verteile(S,q){
  const R=4,ende=Math.round(q.dauer*R),stark=new Set(q.stark.map(b=>Math.round(b*R))),schluss=Math.round(q.schluss*R),n=S.length;let hebung=n-1;while(hebung>0&&!S[hebung].gewicht)hebung--;
  const platz=(i,t)=>{const g=S[i].gewicht,halb=t%2===0;
   if(i===hebung)return Math.abs(t-schluss)*3;
   return g>=2?(stark.has(t)?0:halb?g*.7:g*2):g?(stark.has(t)?.35:halb?.1:.5):(stark.has(t)?1.1:halb?0:.25);};
  const luecke=(i,d)=>{const g=S[i].gewicht,x=d/R;let c=x<.5?(g>=2?1.8:g?.9:.6):x<=.5?0:x<=1?(g>=2?.1:.7)*(x-.5)*2:1+(x-1)*3;if(S[i].nach)c+=x<.5?1.5:x<.75?.35:0;return c;};
  let K=[];for(let t=0;t<ende;t++)K[t]=t>2*R?1e9:t*1.2+platz(0,t);const her=[];
  for(let i=1;i<n;i++){const N=Array(ende).fill(1e9),H=Array(ende).fill(-1);for(let t=1;t<ende;t++){const p=platz(i,t);for(let u=0;u<t;u++){const c=K[u]+luecke(i-1,t-u)+p;if(c<N[t]){N[t]=c;H[t]=u;}}}K=N;her[i]=H;}
  let t=-1;for(let u=0;u<ende;u++){const rest=(ende-u)/R;if(rest>=.5&&(t<0||K[u]<K[t]))t=u;}
  if(t<0||K[t]>=1e8)throw Error('Line does not fit');
  const T=[t];for(let i=n-1;i>0;i--)T.unshift(t=her[i][t]);return T.map(u=>u/R);
 }
 // Töne einer Stimme: „MIDI@Schlag …“ an jedem Einsatz ablesen
 const kurve=t=>t.trim().split(/\s+/).map(x=>x.split('@').map(Number)),noten=(k,T,dauer)=>{const K=kurve(k);let s=T[0]>0?'r:'+T[0]+' ':'';return s+T.map((t,i)=>{let m=K[0][0];for(const [x,b] of K)if(b<=t+1e-6)m=x;return m+':'+((T[i+1]??dauer)-t);}).join(' ');};
 // Vorlage + Text → Lied im Format der Datei
 function setze(S,lied){
  const V=S.vorlage,ernst=!!lied.ernst,vorrat={};for(const t of lied.strophen||[])(vorrat[t.teil]||(vorrat[t.teil]=[])).push(t);
  if(!vorrat.strophe||!vorrat.refrain)throw Error('Chant without words');
  const aus={...S,zeilen:[],kelche:[],orgel:[],geist:[],glocke:[],summen:null},nr={};let b=S.auftakt||0;
  for(const [name,stimmen] of S.ablauf){
   const T=V[name],art=T.text||name;let text=null;
   if(T.zeilen){const A=vorrat[art]||[],k=nr[art]=(nr[art]??-1)+1;text=art==='strophe'?A[k]:A[0];if(!text)continue;}
   if(text)T.zeilen.forEach((q,i)=>{const z=text.zeilen[i];if(!z)return;
    const wer=stimmen||'LGP'.split('').filter(w=>w==='L'||z.wer==='C'||z.wer.includes(w)).join(''),zeile={ab:b+q.ab,atem:q.atem,text:z.text,...(z.sinn?{sinn:z.sinn}:{}),...(z.laut?{laut:z.laut}:{}),...(z.teilung?{teilung:z.teilung}:{}),teile:{}},Si=silben(z);let E;
    if(q.fest){E=[];let t=0;for(const x of lies(q.fest.L)){if(x.kind==='note')E.push(t);t+=x.b;}if(E.length!==Si.length)throw Error('Notes do not fit: '+z.text);for(const w of wer)if(q.fest[w])zeile.teile[w]=[q.fest[w],1];}
    else{E=verteile(Si,q);for(const w of wer)if(q[w])zeile.teile[w]=[noten(q[w],E,q.dauer),1];}
    aus.zeilen.push(zeile);
    if(!ernst){let j=-1;if(z.laut){j=/^da\b/i.test(z.text)?0:-1;}else Si.forEach((x,i)=>{if(x.neu&&GELD.test(x.wort))j=i;});if(j>=0)aus.glocke.push(z.laut?[zeile.ab+E[j],.6]:j===Si.length-1?[zeile.ab+E[j]+1,1]:[zeile.ab+E[j],.6]);}
   });
   for(const [von,bis,...r] of T.kelche||[])aus.kelche.push([Math.max(0,b+von),b+bis,...r]);
   for(const [von,bis,...r] of T.orgel||[])aus.orgel.push([Math.max(0,b+von),b+bis,...r]);
   if(!S.stiller?.includes(name))for(const [ab,...r] of T.geist||[])aus.geist.push([b+ab,...r]);
   b+=T.lang;
  }
  aus.schlaege=b;return aus;
 }

 // ---------- Stimmen ----------
 // Lucrus führt hell und weich, Gravamen trägt ganz unten, Pius schwebt leise darüber, der Geist kommt von weit her. [Rolle aus Astra, Form, Art]
 // Art: kraft, cent = Tiefe des späten Schwingens, unten/oben = Grenzen in Hz, vorn = Anteil um 1.900 Hz (Worte), an = wie weit der erste Ton von unten kommt (Halbtöne)
 const GLATT={rough:.012,growl:0,creak:0,shake:0,slur:0,wild:0,fx:[1,1,1]};
 const MOENCH={
  L:['bote',{pitch:150,size:1.0,oq:.55,tilt:.66,breath:.07,presence:.8},{kraft:'normal',cent:13,unten:110,oben:8500,vorn:1.5,an:.4}],
  G:['richter',{pitch:88,size:1.15,oq:.52,tilt:.6,breath:.05,presence:.7},{kraft:'normal',cent:7,unten:60,oben:7000,vorn:1.2,an:.3}],
  P:['rekrut',{pitch:176,size:.93,oq:.6,tilt:.7,breath:.11,presence:.7},{kraft:'soft',cent:9,unten:150,oben:8000,vorn:.9,an:.25}],
  X:['hauptmann',{pitch:112,size:1.08,oq:.6,tilt:.7,breath:.16,presence:.6},{kraft:'soft',cent:16,unten:120,oben:2600,vorn:.4,an:.6}]};
 function stimme(z,bpm,w,noten,summt=false,vorn=1){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,[rolle,werte,art]=MOENCH[w],latein=!!z.laut&&!summt,singer={role:'orden',accent:latein?'us':'uk',power:art.kraft},seed=307+w.charCodeAt(0)*11,N=lies(noten);
  const akzent=E.accent,lexikon=E.getLexicon();let a;
  E.PRESETS.orden={...E.PRESETS[rolle],...GLATT,...werte,role:rolle};E.ORDER.push('orden');E.setAccent(singer.accent);if(latein)E.setLexicon(z.laut);
  X.shape=(T,rows,segs,f,voice)=>{
   form(T,rows,segs,{...f,vibrato:false},voice);
   for(const [j,q] of rows.entries())if(q.hz){
    const d=q.v1-q.v0,erst=!rows[j-1]?.hz,letzt=!rows[j+1]?.hz,a0=Math.max(0,Math.floor(q.t0*1000)),e=Math.min(T.n,Math.ceil(q.t1*1000)),ein=q.v0+Math.max(.38,d*.5),takt=4.9+.1*(seed%4);
    for(let i=a0;i<e;i++){const t=i/1000,u=(t-q.v0)/d;
     if(d>.8&&t>ein){const g=weich((t-ein)/.5)*weich((q.v1-t)/.14),s=Math.sin(TAU*takt*(t-ein));T.f0[i]=T.clockF0[i]*=2**(art.cent*g*s/1200);T.AV[i]*=1+.025*g*s;}   // lange Töne schwingen erst in der zweiten Hälfte, und nur wenig
     if(erst&&t<q.v0+.2)T.f0[i]=T.clockF0[i]*=2**(-art.an*Math.min(1,d/.7)*Math.exp(-Math.max(0,t-q.v0)/.04)/12);                                                // der erste Ton wird kurz von unten genommen
     if(d>.6&&u>0&&u<1){T.AV[i]*=.9+.16*Math.sin(Math.PI*Math.min(1,u*1.1));if(letzt)T.AV[i]*=1-.6*weich((u-.5)/.5);}                                  // anschwellen, am Zeilenende lang ausklingen
     T.F1[i]=Math.max(T.F1[i],1.03*T.f0[i]);}
   }};
  try{
   const text=summt?N.filter(q=>q.kind==='note').map(()=>'moo').join(' '):singbar(z.text),p=AstraGesang.analyse({text,split:summt?'':z.teilung||''},singer),t=b=>Math.round(b*480);
   if(p.groups.length!==N.filter(q=>q.kind==='note').length)throw Error('Notes do not fit: '+text+' ('+p.split+', '+w+')');
   const ev=N.map(q=>({kind:q.kind,midi:q.midi,ticks:t(q.b)}));if(z.atem&&!summt)ev.unshift({kind:'breath',midi:45,ticks:t(z.atem)});
   a=AstraGesang.phrase({bpm,transpose:0,singer},{text,split:p.split,chords:'',events:ev},p,0,{...X.defaults,person:{seed,i:w==='L'?1:2+'GPX'.indexOf(w),first:ev[0].kind==='note'?0:1,rand:E.core.rng(seed)}},false);
  }finally{X.shape=form;delete E.PRESETS.orden;E.ORDER.splice(E.ORDER.indexOf('orden'),1);E.setLexicon(lexikon);E.setAccent(akzent);}
  // Nur Klangfarbe und Ausgleich, keine Verzerrung. Summen: so dumpf, dass der Mund zu klingt
  const x=a.data,h=hoch(art.unten),mi=hoch(1900),ob=tief(summt?560:art.oben),ob2=tief(summt?900:art.oben*1.4),hu=tief(12);let e=0,c=0;
  for(let i=0;i<x.length;i++){let y=h(x[i]);y=ob2(ob(y+(summt?0:art.vorn*vorn)*mi(y)));const n=hu(Math.abs(y));x[i]=y/(.04+n)**.4;}
  for(const y of x)if(Math.abs(y)>.02){e+=y*y;c++;}a.g=c?.125/Math.sqrt(e/c):1;
  a.ab=Math.round((a.rows.find(r=>r.kind!=='breath')?.t0??a.lead??0)*SR);return a;       // ab: Abtastwert, an dem der erste Schlag der Noten liegt
 }

 // ---------- Instrumente ----------
 // Singender Kelch: fast reiner Ton mit wenig Obertönen, schwillt langsam an, der kreisende Finger lässt ihn leise schweben, am Rand reibt es kaum hörbar. Klingt nach, wenn der Finger geht.
 function kelch(x,a,e,m,v,z){
  const f=hz(m)*2**((z()-.5)*4/1200),n=x.length,an=SR*(.9+.5*z()),nach=SR*1.6,kreis=2.6+1.7*z(),p0=TAU*z(),p1=TAU*z(),bis=Math.min(n,e+Math.round(nach*2.4));let r=0,r2=0,ph=0;
  for(let i=Math.max(0,a);i<bis;i++){
   const t=(i-a)/SR,o=weich((i-a)/an)*(i<e?1:Math.exp(-(i-e)/(nach*.42))),schweb=1+.07*Math.sin(TAU*kreis*t+p0)+.03*Math.sin(TAU*.31*t+p1);
   ph+=f*(1+.0006*Math.sin(TAU*.23*t+p1))/SR;ph-=ph|0;const q=TAU*ph;r+=.5*(z()-.5-r);r2+=.08*(r-r2);
   x[i]+=v*o*schweb*(Math.sin(q)+.1*Math.sin(2*q+p0)+.035*Math.sin(3*q)+.02*o*Math.sin(2.71*q+p1)+(i<e?.5*(r-r2)*Math.sin(q+1):0));
  }
 }
 // Knochenorgel: gedeckte Holzpfeife. Grundton, dazu vor allem ungerade Obertöne, Luft rauscht im Rohr mit, beim Ansprechen ein kurzes Hauchen. Der Wind schwankt ein wenig.
 function pfeife(x,a,e,m,v,z,sanft=0){
  const f=hz(m),n=x.length,an=SR*(sanft?sanft*(.9+.2*z()):.1+.04*z()),ab=SR*(sanft||.22),p0=TAU*z(),bis=Math.min(n,e+Math.round(ab)),k=1-Math.exp(-TAU*f*1.6/SR);let ph=0,r=0,r2=0,r3=0;
  for(let i=Math.max(0,a);i<bis;i++){
   const t=(i-a)/SR,o=weich((i-a)/an)*weich((bis-i)/ab),wind=1+.03*Math.sin(TAU*.7*t+p0)+.012*Math.sin(TAU*5.3*t+p0);
   ph+=f/SR;ph-=ph|0;const q=TAU*ph;r+=k*(z()-.5-r);r2+=k*(r-r2);r3+=.02*(r2-r3);const hauch=(r2-r3)*(1.1+5*Math.exp(-t/.05));
   x[i]+=v*o*wind*(Math.sin(q)+.08*Math.sin(2*q)+.24*Math.sin(3*q+.4)+.07*Math.sin(5*q+.9)+hauch);
  }
 }
 // Angestrichener Kelch (MO9d): derselbe gläserne Ton, aber nur angehaucht. Schwillt in rund einer Viertelsekunde weich an und verklingt dann frei, die hellen Teiltöne zuerst. Kein Anschlag, kein Klick.
 function hauchkelch(x,a,dauer,m,v,z){
  const f=hz(m)*2**((z()-.5)*3/1200),an=SR*(.24+.05*z()),halt=an+SR*Math.min(.35,dauer*.25),kreis=3.1+1.1*z(),p0=TAU*z(),p1=TAU*z(),tau=SR*.8,bis=Math.min(x.length,a+Math.round(halt+tau*8)),{sin,exp}=Math,schritt=f/SR,w0=TAU*kreis/SR,w1=TAU*.27/SR,ab=exp(-1/tau),dumpf=exp(-1.3/tau);let ph=0,o1=1,hell=1;
  for(let i=Math.max(0,a);i<bis;i++){
   const u=i-a;if(u>halt){o1*=ab;hell*=dumpf;}
   ph+=schritt*(1+.0005*sin(w1*u+p1));ph-=ph|0;const q=TAU*ph;
   x[i]+=v*o1*(u<an?weich(u/an):1)*(1+.05*sin(w0*u+p0))*(sin(q)+hell*(.17*sin(2*q+p0)+.07*sin(3*q+p1)));
  }
 }
 // Echo: jede Wiederkehr leiser und dumpfer als die vorige
 function echo(x,E,bpm){
  const n=x.length,D=Math.round(E.schlaege*60/bpm*SR),aus=new Float32Array(n);let y=x,g=E.erst;
  for(let k=1;k<=E.mal;k++){const t=tief(E.dunkel),t2=tief(E.dunkel),w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=t2(t(y[i]));for(let i=k*D;i<n;i++)aus[i]+=g*w[i-k*D];y=w;g*=E.faktor;}
  return aus;
 }
 // Glocke am Klingelbeutel: klein und hell, Teiltöne einer gegossenen Glocke (Unterton, Schlagton, kleine Terz, Quinte, Oktave …), jeder verklingt für sich
 const TEILE=[[.5,.5,1.5],[1,1,1.1],[1.19,.45,.8],[1.5,.3,.6],[2,.4,.5],[2.51,.2,.32],[3.01,.16,.24],[4.07,.09,.16]];
 function glocke(x,a,m,v,z){
  const f=hz(m),n=x.length;
  for(const [mal,g,tau] of TEILE){const w=TAU*f*mal*(1+.0015*(z()-.5))/SR,d=Math.exp(-1/(SR*tau)),p=TAU*z();let o=v*g;for(let i=a;i<n&&o>1e-5;i++){x[i]+=o*Math.min(1,(i-a)/40)*Math.sin(w*(i-a)+p);o*=d;}}
  let r=0;for(let i=0;i<500&&a+i<n;i++){r+=.4*(z()-.5-r);x[a+i]+=v*.6*r*(1-i/500)**2;}      // der Klöppel
 }

 async function singe(d,M,t0){
  const {id}=d,seed=d.seed>>>0,name=String(d.melodie||d.lied.melodie).replace(/^orden-/,''),A=await hole();let S=stueck(A,d.lied?.ernst&&Object.hasOwn(A.lieder,name+'-ernst')?name+'-ernst':name);
  if(S?.vorlage)S=setze(S,d.lied||{});
  if(!S||!Array.isArray(S.zeilen)||!S.zeilen.length&&!S.melodie?.length)throw Error('Unknown chant: '+name);
  const bpm=S.bpm,at=b=>VOR+Math.round(b*60/bpm*SR),n=at(S.schlaege)+Math.round(SR*S.ausklang),P={L:1,G:1,P:1,X:1,kelche:1,orgel:1,glocke:1,...S.pegel},H=S.hall,z=zufall(Math.imul(seed,1540483477)+4201);
  if(n>SR*80)throw Error('Song longer than 80 s');
  const worte=!d.spur||d.spur==='stimme',rest=!d.spur||d.spur==='band',allein=d.nur||'',mix=new Float32Array(n),raum=new Float32Array(n),orden={K:[],O:[],B:[]},VORAUS=Math.round(SR*.05);
  // Etwas macht Platz, solange jemand Worte singt: Verlauf von 1 auf „bleibt“ und zurück
  const platzFuer=(bleibt,welche=()=>true,ein=.5)=>{const platz=new Float32Array(n).fill(1),r=SR*ein;
    if(bleibt<1)for(const q of S.zeilen.filter(welche)){const a=at(q.ab),e=at(q.ab+lies(Object.values(q.teile)[0][0]).reduce((s,x)=>s+x.b,0));for(let i=Math.max(0,a-r);i<Math.min(n,e+r);i++)platz[i]=Math.min(platz[i],1-(1-bleibt)*weich(Math.min(1,(i-a+r)/r,(e+r-i)/r)));}
    return platz;}
  // Instrumente
  if(rest&&!allein){
   const x=new Float32Array(n);for(const [von,bis,m,v=1] of S.kelche||[]){kelch(x,at(von),at(bis),m,v,z);orden.K.push([at(von)/SR,Math.min(1,v)]);}
   // Die Kelche machen Platz, solange jemand Worte singt (weichen = Rest ihrer Stärke), und blühen in den Pausen und im Ausklang wieder auf
   const platz=platzFuer(S.weichen??1);
   const f=tief(5200);for(let i=0;i<n;i++){const y=f(x[i])*.05*P.kelche*platz[i];mix[i]+=.55*y;raum[i]+=1.2*y;}
   await luft();if(weg.delete(id))return;
   const o=new Float32Array(n);for(const [von,bis,toene,v=1] of S.orgel||[]){String(toene).split(' ').forEach((m,i)=>pfeife(o,at(von)-800,at(bis),+m,v*(i?.8:1),z,S.orgelsanft));orden.O.push([at(von)/SR,Math.min(1,v)]);}
   const og=platzFuer(S.orgelweichen??1),g=tief(2400),g2=tief(3200);for(let i=0;i<n;i++){const y=g2(g(o[i]))*.045*P.orgel*og[i];mix[i]+=.8*y;raum[i]+=.9*y;}
   if(S.melodie){                                                                          // Kelchmelodie mit Echo (MO9d)
    const k=new Float32Array(n),wurf=new Float32Array(n);
    for(const [ab,lang,m,v=1,w=1] of [...S.melodie,...S.zweite||[]]){const a=at(ab),e=new Float32Array(Math.min(n-a,SR*8));hauchkelch(e,0,lang*60/bpm,m,v,z);for(let i=0;i<e.length;i++){k[a+i]+=e[i];wurf[a+i]+=w*e[i];}orden.K.push([a/SR,Math.min(1,v)]);}
    orden.K.sort((a,b)=>a[0]-b[0]);await luft();if(weg.delete(id))return;
    const w=S.echo?echo(wurf,S.echo,bpm):wurf.fill(0),g=.11*P.kelche;for(let i=0;i<n;i++){mix[i]+=g*(k[i]+w[i]);raum[i]+=g*(.8*k[i]+1.3*w[i]);}
   }
   const b=new Float32Array(n);for(const [ab,v=1] of S.glocke||[]){glocke(b,at(ab),S.glockenton||86,v,z);orden.B.push([at(ab)/SR,Math.min(1,v)]);}
   for(let i=0;i<n;i++){const y=b[i]*.035*P.glocke;mix[i]+=.7*y;raum[i]+=1.1*y;}
   await luft();if(weg.delete(id))return;
  }
  // Stimmen: jede Stimme jeder Zeile als eigene Partie; der erste Teil führt die Zeile (Silben, Sprechblase)
  const partien=[];S.zeilen.forEach((q,k)=>Object.entries(q.teile).forEach(([w,[noten,v=1]],i)=>partien.push({k,w,q,noten,v,haupt:!i})));
  for(const w of ['G','P'])for(const [ab,noten,v=1] of S.summen?.[w]||[])partien.push({k:-1,w,q:{ab},noten,v,summt:true});
  for(const [ab,noten,text,laut,v=1] of S.geist||[])partien.push({k:-1,w:'X',q:{ab,text,laut},noten,v,geist:true});
  const mundN=Math.ceil(n/SR/.02)+2,mund={L:new Uint8Array(mundN),G:new Uint8Array(mundN),P:new Uint8Array(mundN),X:new Uint8Array(mundN)},zu=new Map(),zeilen=[];
  for(const p of partien){
   const laut=p.summt||p.geist?rest:worte;if(allein?p.w!==allein||p.summt:!laut)continue;
   await luft();if(weg.delete(id))return;
   const a=stimme(p.q,bpm,p.w,p.noten,p.summt,p.geist?1:S.vorn),von=at(p.q.ab)-a.ab-VORAUS,g=a.g*p.v*P[p.w]*(p.summt?.3:p.geist?.5:1),nass=allein?0:p.geist?2.4:H.stimmen??1,trocken=p.geist?.12:1;
   for(let i=Math.max(0,-von);i<a.data.length&&von+i<n;i++){const x=g*a.data[i];mix[von+i]+=trocken*x;raum[von+i]+=nass*x;}
   if(p.summt)continue;
   for(const x of a.mouth){const j=Math.round((x.t+von/SR)/.02);if(j>=0&&j<mundN)mund[p.w][j]=Math.max(mund[p.w][j],Math.round(255*Math.max(0,Math.min(1,x.o))));}
   if(p.k<0)continue;
   const y=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+von/SR,r.t1+von/SR,r.txt,r.note]),e=zu.get(p.k)||zu.set(p.k,{lage:{},silben:null}).get(p.k);e.lage[p.w]=y.map(x=>x[3]);if(p.haupt)e.silben=y;
  }
  S.zeilen.forEach((q,k)=>{const L=lies(Object.values(q.teile)[0][0]),lang=L.reduce((s,x)=>s+x.b,0);zeilen.push({von:at(q.ab)/SR,bis:at(q.ab+lang)/SR,wer:Object.keys(q.teile).join(''),text:q.text,...(q.sinn?{sinn:q.sinn}:{})});});
  const base=S.zeilen.map(q=>at(q.ab)-VOR-(q.atem?Math.round(q.atem*60/bpm*SR):0)),anzahl=Math.max(1,S.zeilen.length),grenze=[0,...base.slice(1).map(b=>Math.max(0,b+VOR-BLENDE)),n];
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm,melodie:'orden-'+name,vor:VOR/SR,taktS:60/bpm,schlag:[],start:grenze.slice(0,-1).map(x=>x/SR),zeile0:S.zeilen.length?S.zeilen.map(q=>at(q.ab)/SR):[at(S.melodie[0][0])/SR],bandMs:performance.now()-t0,
   wer:S.zeilen.length?S.zeilen.map(q=>Object.keys(q.teile)):[[]],orden,zeilen,rollen:{L:MOENCH.L[0],G:MOENCH.G[0],P:MOENCH.P[0]}}});
  // Gewölbe über alles, dann in Stücke je Zeile
  const aus=new Float32Array(n),hall=allein?null:holeStil('choral').gewoelbe(SR,H.sek,H.dunkel??.6,H.vorlauf??.035)(raum),hw=hall&&platzFuer(S.hallweichen??1,q=>!q.laut,.3),ende=SR*Math.min(1.8,S.ausklang*.8);
  for(let i=0;i<n;i++)aus[i]=deckel(S.laut*(mix[i]+(hall?H.nass*hall[i]*hw[i]:0))*weich((n-1-i)/ende));
  for(let k=0;k<anzahl;k++){
   await luft();if(weg.delete(id))return;
   const t1=performance.now(),letzte=k===anzahl-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE,pcm=new Int16Array(bis-von);
   for(let i=0;i<pcm.length;i++){let x=aus[von+i];if(k&&i<BLENDE)x*=(i+.5)/BLENDE;if(!letzte&&pcm.length-i<=BLENDE)x*=(pcm.length-i-.5)/BLENDE;pcm[i]=Math.round(x*32767);}
   const j0=Math.floor((von+(k?BLENDE:0))/SR/.02),j1=Math.min(mundN,Math.ceil(bis/SR/.02)+1),muender={},alle=new Uint8Array(j1-j0);
   for(const w of ['L','G','P','X']){const m=mund[w].slice(j0,j1);if(m.some(y=>y>0)){muender[w]=m;m.forEach((y,i)=>{if(y>alle[i])alle[i]=y;});}}
   const q=zu.get(k)||{lage:{},silben:[]};
   self.postMessage({id,stueck:{k,pcm,mund:alle,stimmen:muender,mund0:j0*.02,silben:q.silben||[],lage:q.lage,ms:performance.now()-t1}},[pcm.buffer,alle.buffer,...Object.values(muender).map(x=>x.buffer)]);
  }
  self.postMessage({id,fertig:true,ms:performance.now()-t0});
 }
 return{singe,stimme,lies,setze:async lied=>{const A=await hole(),n=String(lied.melodie).replace(/^orden-/,'');return setze(stueck(A,lied.ernst?n+'-ernst':n),lied);}};
})();
