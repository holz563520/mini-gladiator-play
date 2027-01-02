'use strict';
(()=>{
const $=id=>document.getElementById(id),edit=$('edit'),status=$('status'),copy=structuredClone;
const store='at3.studio.3',initial={version:'nae/3',text:examples[10],characterId:'',seed:1842,voice:'erzaehler',accent:'us',variant:'G',model:'mobile',mode:'speech',emotions:{fear:.6},physical:{},voiceDNA:{},keys:[],memory:.32,selfControl:.45,expression:1,choir:1,neuralInfluence:1,pitchMix:1,timeMix:1,energyMix:1,physics:1,singMix:1,musicMix:1,room:'Trocken',echo:0,lex:{},expressionFlags:{link:true,soft:true,slide:true,vibrato:true,air:true,short:false,late:true},tracks:['Stimme','Laute','Harfe','Rahmentrommel'].map(name=>({name,vol:.72,pan:0,interpret:true})),score:{title:'Last Watch',version:1,ppq:480,bpm:96,meter:4,unit:4,transpose:0,lines:['Hold the gate now','Stand by my side'].map((text,i)=>({text,chords:i?'Am Dm':'Dm C',split:'',events:(i?[57,55,52,50]:[50,53,52,48]).map(midi=>({midi,ticks:480,kind:'note'}))}))}};
let p=copy(initial),tab=0,line=0,cell=0,ctx,source,last,token=0,clipboard,blind,oldCurve,archive,history=[],future=[];
const variants={A:'A · Original',B:'B · Regeln',C:'C · Voice 1.0',D:'D · Hybrid 1.0',E:'E · Neuronale Prosodie',F:'F · Prosodie + Gefühle',G:'G · Hybrid 3.0'};
const levels={clean:'24 · gefiltert',tanh:'24 · Tanh',mobile:'24 · Mobile',standard:'64 / 32 · Standard',ultra:'96 / 64 / 24 · Ultra',subset:'64 / 32 · kleine Datenbasis'};
const modes={speech:'Sprechen',whisper:'Flüstern',shouting:'Rufen',laughing:'Lachen',crying:'Weinen*',breathing:'Atmen*',pain:'Schmerz*',singing:'Gesang',instrument:'Instrumente',music:'Gesamtmix'};
const voices={erzaehler:'Erzähler',moderator:'Arenasprecher',rabies:'Rabies',schmied:'Schmied',orontes:'Orontes',krassus:'Krassus',medicus:'Medicus',rekrut:'Rekrut',frau:'Frau'};
const map=a=>Object.fromEntries(a.map(x=>[x,x]));
function valid(o){
 if(o.version!=='nae/3'||!Array.isArray(o.tracks)||o.tracks.length!==4||!o.score?.lines?.length||!o.score.lines.every(l=>Array.isArray(l.events)&&l.events.length&&l.events.length<=64&&l.events.every(e=>Number.isInteger(e.ticks)&&e.ticks>0&&e.ticks<=3840))||!Array.isArray(o.keys)||!o.emotions||!o.physical||!o.voiceDNA||!o.tracks.every(t=>t&&typeof t==='object')||!o.score.lines.every(l=>l&&l.events.every(e=>Number.isInteger(e.midi)&&e.midi>=0&&e.midi<=127))||!o.keys.every(k=>k&&Number.isFinite(k.at)&&k.at>=0&&k.at<=1))throw Error('Projektstruktur prüfen');
 return o
}
try{p=valid(JSON.parse(localStorage.getItem(store)))}catch{}
function save(){try{localStorage.setItem(store,JSON.stringify(p))}catch{status.textContent='Lokale Sicherung fehlgeschlagen'}}
function change(fn,repaint=true){
 const before=copy(p);try{fn();valid(p)}catch(e){p=before;status.textContent=e.message;return}
 history.push(before);if(history.length>35)history.shift();future=[];save();if(repaint)draw();else{$('undo').disabled=false;$('redo').disabled=true}
}
function restore(from,to){if(!from.length)return;to.push(p);p=from.pop();save();draw()}
function el(tag,text,parent=edit){const n=document.createElement(tag);if(text!=null)n.textContent=text;parent.append(n);return n}
function btn(label,fn,parent){const n=el('button',label,parent);n.onclick=fn;return n}
function bar(){return el('div').className='bar',edit.lastChild}
function head(s){el('h2',s)}
function sel(name,items,value,fn,parent=edit){
 const l=el('label',name+' ',parent),n=el('select',null,l);
 for(const [k,v] of Object.entries(items))n.add(new Option(v,k));
 n.value=value;n.onchange=()=>fn(n.value);return n
}
function field(name,obj,key,area=false){
 const l=el('label',name+' '),n=el(area?'textarea':'input',null,l);n.value=obj[key]??'';
 n.onchange=()=>change(()=>obj[key]=n.value,false);return n
}
function slider(label,obj,k,min=0,max=1,step=.01,def=0,parent=edit){
 const row=el('div',null,parent);row.className='row';el('span',label,row);
 const a=el('input',null,row),b=el('input',null,row);
 for(const n of [a,b]){Object.assign(n,{type:n===a?'range':'number',min,max,step,value:obj[k]??def});n.setAttribute('aria-label',label);
 if(def===null&&obj[k]==null&&n===b)n.placeholder='Auto';n.oninput=()=>{(n===a?b:a).value=n.value};
 n.onchange=()=>change(()=>{obj[k]=Math.max(min,Math.min(max,Number(n.value)));b.value=a.value=obj[k]},false)}
 btn('↺',()=>change(()=>{if(def==null)delete obj[k];else obj[k]=def}),row)
}
function check(label,obj,k,parent){const l=el('label',null,parent),n=el('input',null,l);n.type='checkbox';n.checked=!!obj[k];n.onchange=()=>change(()=>obj[k]=n.checked,false);l.append(' '+label)}
function jsonField(label,obj,key){
 const d=el('details');el('summary',label,d);const n=el('textarea',null,d);n.value=JSON.stringify(obj[key],null,2);
 btn('Übernehmen',()=>change(()=>obj[key]=JSON.parse(n.value)),d)
}
function stop(){token++;if(source){source.onended=null;source.stop();source.disconnect();source=null}AudioEngine.stop();status.textContent='Gestoppt'}
function plot(r){
 const canvas=$('wave'),c=canvas.getContext('2d');c.clearRect(0,0,900,190);
 c.fillStyle='#594332';for(let i=0;i<900;i++){let x=0;for(let j=Math.floor(i*r.data.length/900);j<(i+1)*r.data.length/900;j+=9)x=Math.max(x,Math.abs(r.data[j]));c.fillRect(i,95-x*85,1,x*170)}
 function stroke(a,color,scale){if(!a?.length)return;c.beginPath();c.strokeStyle=color;c.lineWidth=2;a.forEach((v,i)=>c.lineTo(900*i/Math.max(1,a.length-1),180-scale*v));c.stroke()}
 const f=r.info?.f0||r.rows.map(x=>x.hz);
 stroke(oldCurve,'#806847',.45);stroke(f,'#ffcb73',.45);stroke(r.mouth?.map(m=>m.o),'#87c296',58);stroke(r.emotion.map(e=>e.fear),'#eb775c',130);oldCurve=f
}
async function play(list=[copy(p)],hide=false){
 stop();const id=token;
 try{
  ctx??=new AudioContext();await ctx.resume();
  for(const [i,q] of list.entries()){
   if(token!==id)return;
   $('request').textContent=hide?'Blindprobe':JSON.stringify(q,null,2);status.textContent='Berechne …';
   const r=await AudioEngine.render(q);if(id!==token)return;
   last=r;$('wav').disabled=false;
   const b=ctx.createBuffer(r.right?2:1,r.data.length,r.sr);b.copyToChannel(r.data,0);if(r.right)b.copyToChannel(r.right,1);
   source=ctx.createBufferSource();source.buffer=b;source.connect(ctx.destination);
   const name=hide?'Probe '+(i+1):modes[q.mode]+' · '+(['singing','instrument','music'].includes(q.mode)?Math.round(100*q.neuralInfluence)+' %':q.variant);
   status.textContent=name+' · '+r.dur.toFixed(2)+' s · '+(20*Math.log10(r.peak)).toFixed(1)+' dBFS'+(r.fallback?' · Ersatz ohne Netz '+r.fallback:'');
   const {data,right,...info}=r;
   $('info').textContent=hide?'Blindprobe':JSON.stringify({...AudioEngine.stats(),...info},null,1);
   plot(r);const times=$('times');times.replaceChildren();
   if(!hide){
    for(const ev of (r.rows||r.info.words).slice(0,200)){
     btn((ev.txt||'')+' '+(ev.note||'')+' · '+ev.t0.toFixed(2),()=>{
      stop();source=ctx.createBufferSource();source.buffer=b;source.connect(ctx.destination);source.start(0,ev.t0,Math.max(.07,ev.t1-ev.t0))
     },times)
    }
   }
   await new Promise(ok=>{source.onended=ok;source.start()});source=null
  }
 }catch(e){if(token===id)status.textContent=e.message}
}
function mode(){sel('Ausgabe',modes,p.mode,v=>change(()=>p.mode=v))}
function speech(){
 const b=bar();
 btn('★ Satz merken',()=>change(()=>p.favorites=[...new Set([...(p.favorites||[]),p.text])].slice(-30)),b);
 if(p.favorites?.length)sel('Favoriten',{'':'Wählen',...Object.fromEntries(p.favorites.map((t,i)=>[i,t]))},'',i=>{if(i!=='')change(()=>p.text=p.favorites[i])},b);
 mode();sel('Beispiele',Object.fromEntries(examples.map((t,i)=>[i,(i+1)+' · '+t])),examples.indexOf(p.text),i=>change(()=>p.text=examples[i]));
 field('Englischer Text',p,'text',true);
 el('p','Großbuchstaben betonen ein Wort. Regie mit [whisper], [angry] und [normal]. * Vereinfachte Lautskizzen.');
 sel('Stimme',voices,p.voice,v=>change(()=>p.voice=v));sel('Akzent',{us:'US',uk:'UK'},p.accent,v=>change(()=>p.accent=v));
 head('Steuerung');sel('Variante',variants,p.variant,v=>change(()=>p.variant=v));sel('Netz',levels,p.model,v=>change(()=>p.model=v));
 jsonField('Wörterbuch · Wort → Lautschrift',p,'lex')
}
function dna(){
 btn('Bossprofile aus dem Spiel laden',async e=>{
  const button=e.target;
  try{
   const [data,profiles]=await Promise.all(['../daten/beruechtigte.json','../barde/boss-stimmen.json'].map(url=>fetch(url).then(r=>r.json())));
   if(!button.isConnected)return;
   const box=el('div');button.replaceWith(box);
   sel('Vorlage',{'':'Bitte wählen',...Object.fromEntries(data.liste.map(b=>[b.id,b.name]))},'',id=>{
    if(profiles[id])change(()=>{const q=profiles[id];p.voice=Object.hasOwn(voices,q.role)?q.role:'erzaehler';p.characterId=id;p.voiceDNA={pitch:q.pitch,size:q.size};p.power=q.power||'normal'})
   },box)
  }catch{status.textContent='Profile nicht geladen'}
 });
 el('p','Profilkopie mit ID, Grundton und Größe. Für reine Astra-Rollen dient die Erzählerstimme als Basis.');
 field('Charakter-ID',p,'characterId');slider('Seed',p,'seed',0,999999,1,1842);
 btn('Neue Identität',()=>change(()=>{p.seed=crypto.getRandomValues(new Uint32Array(1))[0]%1000000;p.characterId='gladiator_'+p.seed;p.voiceDNA={}}));
 el('p','Eine leere ID nutzt die unveränderte Rolle. Werte unten überschreiben einzelne Merkmale. ↺ entfernt die Überschreibung.');
 for(const [k,name,a,b] of [['pitch','Grundton Hz',65,320],['size','Resonanz',.75,1.35],['range','Umfang',2,18],['speed','Tempo',.6,1.5],['rough','Rauigkeit',0,.8],['breath','Atem',0,.8],['oq','Öffnung',.3,.85],['tilt','Neigung',0,1],['nasal','Nasalität',0,.6],['creak','Knarren',0,.6],['slur','Verschleifung',0,.6],['lively','Lebendigkeit',.4,1.6]])slider(name,p.voiceDNA,k,a,b,.01,null)
}
function emotions(){
 el('p','F und G mischen die Gefühle regelbasiert. 1 entspricht 100 %. Verlauf ab Satzbeginn, Position 0 bis 1 über Silben.');
 slider('Kontrolle',p,'selfControl',0,1,.01,.45);slider('Trägheit',p,'memory',0,1,.01,.32);slider('Ausdruck',p,'expression',0,1,.01,1);
 const b=bar();btn('Angst wächst',()=>change(()=>{p.text=examples[10];p.emotions={fear:.1};p.keys=[{at:.48,fear:.3},{at:1,panic:1}];p.variant='G';p.mode='speech'}),b);
 btn('Abschied',()=>change(()=>{p.text=examples[20];p.emotions={hope:.8};p.keys=[{at:.6,despair:1},{at:1,resignation:1}];p.variant='G';p.mode='speech'}),b);
 btn('Neutral',()=>change(()=>{p.emotions={};p.keys=[]}),b);
 jsonField('Verlauf als Schlüsselbilder',p,'keys');
 for(const [k,[label]] of Object.entries(moods))slider(label,p.emotions,k)
}
function body(){el('p','Für F, G und Gesang. Null deaktiviert den jeweiligen Einfluss.');btn('Ausgeruht',()=>change(()=>p.physical={}));for(const [k,l] of Object.entries(bodyKeys))slider(l,p.physical,k)}
function score(){
 if(!['music','instrument','singing'].includes(p.mode))btn('Zum Gesamtmix wechseln',()=>change(()=>p.mode='music'));
 const s=p.score;line=Math.min(line,s.lines.length-1);const l=s.lines[line];cell=Math.min(cell,l.events.length-1);const e=l.events[cell];
 mode();field('Titel',s,'title');slider('BPM',s,'bpm',40,220,1,96);slider('Zähler',s,'meter',1,12,1,4);slider('Transposition',s,'transpose',-24,24,1,0);
 const b=bar();sel('Zeile',Object.fromEntries(s.lines.map((l,i)=>[i,(i+1)+' · '+l.text])),line,v=>{line=+v;cell=0;draw()},b);
 btn('Duplizieren',()=>change(()=>{if(s.lines.length<16){s.lines.splice(line+1,0,copy(l));line++}}),b);
 btn('Entfernen',()=>change(()=>{if(s.lines.length>1)s.lines.splice(line,1)}),b);
 field('Text',l,'text');field('Akkorde',l,'chords');field('Silbentrennung',l,'split');
 el('p','Eine Note je Silbe. Tippen ändert die Tonhöhe. Bindung verlängert die vorherige Silbe. Die Ereignisliste zeigt nach dem Anhören die Einsätze der Begleitung.');
 const canvas=el('canvas');canvas.id='roll';canvas.width=900;canvas.height=420;
 const c=canvas.getContext('2d'),total=l.events.reduce((a,e)=>a+e.ticks,0);
 for(let m=36;m<=76;m++){c.fillStyle=m%12?'#38291f':'#72553a';c.fillRect(0,(76-m)*10,900,9)}
 let x=0;const boundaries=[];
 l.events.forEach((q,i)=>{const w=q.ticks*900/total;c.fillStyle=i===cell?'#ffe59c':'#aed09d';c.fillRect(x,(76-q.midi)*10,w-2,10);c.fillText(q.kind+' '+q.midi,x+3,418);x+=w;boundaries.push(x)});
 canvas.onclick=a=>{const box=canvas.getBoundingClientRect();change(()=>{cell=Math.max(0,boundaries.findIndex(x=>x>(a.clientX-box.left)*900/box.width));l.events[cell].midi=Math.max(36,76-Math.floor((a.clientY-box.top)*42/box.height))})};
 const t=bar();sel('Feld',Object.fromEntries(l.events.map((q,i)=>[i,(i+1)+' · '+q.midi])),cell,v=>{cell=+v;draw()},t);
 sel('Art',{note:'Note',tie:'Bindung',rest:'Pause',breath:'Atem'},e.kind,v=>change(()=>e.kind=v),t);
 sel('Ticks',map([...new Set([120,240,360,480,720,960,1920,e.ticks])]),e.ticks,v=>change(()=>e.ticks=+v),t);
 btn('+ Note',()=>change(()=>{if(l.events.length<64)l.events.splice(++cell,0,copy(e))}),t);btn('− Note',()=>change(()=>{if(l.events.length>1)l.events.splice(cell,1)}),t);
 btn('Zeile kopieren',()=>{clipboard=copy(l);draw()},t);if(clipboard)btn('Einsetzen',()=>change(()=>s.lines[line]=copy(clipboard)),t);
 btn('Auf Achtel runden',()=>change(()=>l.events.forEach(e=>e.ticks=Math.max(240,Math.round(e.ticks/240)*240))),t);
 jsonField('Partitur v1 · Rohdaten',p,'score')
}
function mix(){
 mode();p.expressionFlags??=copy(initial.expressionFlags);
 sel('Kraft',{soft:'Leise',normal:'Normal',strong:'Kräftig'},p.power||'normal',v=>change(()=>p.power=v));
 const a=bar();
 for(const [k,l] of Object.entries({link:'Legato',soft:'Weicher Ansatz',slide:'Gleiten',vibrato:'Vibrato',air:'Luft',short:'Kurz',late:'Später Einsatz'}))check(l,p.expressionFlags,k,a);
 sel('Harmonie',{unison:'Einstimmig',above:'Oberstimme',below:'Unterstimme',both:'Dreistimmig'},p.harmony||'unison',v=>change(()=>{p.harmony=v;if(v!=='unison')p.choir=Math.max(p.choir,v==='both'?3:2)}));
 slider('Chorstimmen',p,'choir',1,8,1,1);
 sel('Raum',map(Object.keys(rooms)),p.room,v=>change(()=>p.room=v));slider('Echo · Viertel',p,'echo');
 slider('Entfernung',p,'distance');slider('Sättigung',p,'drive');slider('Kompression',p,'compress');slider('Stereobreite',p,'width',0,1.5,.01,1);
 el('p','Solo + WAV exportiert eine einzelne Spur. Gesamtmix oder Instrumente wählen, um die Begleitung zu hören.');
 for(const [i,t] of p.tracks.entries()){
  head(t.name);const row=bar();check('Solo',t,'solo',row);check('Stumm',t,'mute',row);if(i)check('Interpretation',t,'interpret',row);
  slider('Pegel',t,'vol',0,1.5,.01,.72);slider('Panorama',t,'pan',-1,1,.01,0)
 }
}
function compare(){
 mode();sel('Modell',levels,p.model,v=>change(()=>p.model=v));
 el('p','Direktproben ohne Raum und Echo, mit RMS-Abgleich und Spitzenbegrenzung. Die letzte Kurve bleibt braun sichtbar. Für Gesang und Musik wird 0 gegen 100 % verglichen.');
 const music=['singing','instrument','music'].includes(p.mode);
 const sample=v=>({...copy(p),match:true,room:'Trocken',echo:0,drive:0,compress:0,distance:0,width:1,...(music?{neuralInfluence:+v}:{variant:v})});
 const items=music?{'0':'Ohne Netz','1':'Mit Netz'}:variants,b=bar();
 for(const [v,l] of Object.entries(items))btn(l,()=>play([sample(v)]),b);
 head('Hörtest');const d=bar();btn('Alle nacheinander',()=>play(Object.keys(items).map(sample)),d);
 btn('Blindpaar',()=>{blind=music?['0','1']:['A','G'];if(crypto.getRandomValues(new Uint8Array(1))[0]%2)blind.reverse();play(blind.map(sample),true)},d);
 for(const n of [0,1])btn('Wahl '+(n+1),()=>{if(!blind){status.textContent='Zuerst Blindpaar abspielen';return}const result=items[blind[n]];change(()=>{p.ratings=[...(p.ratings||[]),{text:p.text,seed:p.seed,result}].slice(-50)});status.textContent='Gewählt · '+result;blind=null},d);
 for(const [k,l] of Object.entries({neuralInfluence:'Gesamt',pitchMix:'Tonhöhe',timeMix:'Rhythmus',energyMix:'Energie',physics:'Stimmphysik D/G',singMix:'Gesang',musicMix:'Instrumente'}))slider(l,p,k,0,1,.01,1);
 el('p',(p.ratings||[]).map(r=>r.result).join(' · '))
}
function scenes(){
 el('p','Isolierte Szenen. Alle Werte bleiben anschließend bearbeitbar.');
 for(const [name,i,emotions,physical={},selfControl=.5,mode='speech',choir=1,room='Trocken'] of [
 ['Einzug',18,{courage:.8}],['Todesangst',11,{terror:1},{},.05],['Verletzung',13,{pain:.9},{chest:.8}],['Sieg',15,{joy:1}],['Verlust',20,{sadness:1}],['Drohung',6,{threat:1}],['Gnade',11,{pleading:1}],['Erschöpft',13,{exhaustion:.7},{exhaustion:1}],['Verborgene Angst',10,{fear:1},{},.98],['Siegeslied',15,{joy:.8},{},.3,'singing'],['Erzähler',8,{determination:.7}],['Jubelruf',44,{cheer:1},{},.1,'shouting'],['Kellerprobe',8,{}, {},.5,'music',2,'Trainingskeller'],['Totenchor',8,{sadness:.6},{},.5,'singing',6,'Hall of the Dead']])
 btn(name,()=>{change(()=>Object.assign(p,{text:examples[i],emotions,physical,selfControl,mode,choir,room,keys:[],variant:'G'}));play()})
}
function projects(){
 const b=bar();for(const [name,data] of Object.entries({'Studio':p,'Partitur':p.score,'Stimme':{voice:p.voice,voiceDNA:p.voiceDNA,seed:p.seed,characterId:p.characterId,accent:p.accent},'Gefühle':{emotions:p.emotions,keys:p.keys,selfControl:p.selfControl}}))btn(name+' ↓',()=>download(name+'.json',JSON.stringify(data,null,2)),b);
 btn('MIDI ↓',()=>download('Melodie.mid',midi(p.score)),b);
 el('p','Nur eigene oder autorisierte MIDI-Dateien. Typ 0, einstimmig, eine Zeile. MIDI enthält nur die Melodie. Originale fremder Formate bleiben unverändert als Kopie verfügbar.');
 const file=el('input');file.type='file';file.accept='.json,.mid,.midi';file.onchange=async()=>{
  try{const f=file.files[0];if(!f||f.size>3000000)throw Error('Maximal 3 MB');
   const buf=await f.arrayBuffer();archive={name:f.name,buf};
   const o=/\.mid(i)?$/i.test(f.name)?readMidi(buf):JSON.parse(new TextDecoder().decode(buf));
   change(()=>{if(o.version==='nae/3')p=valid(o);else if(o.version===1&&o.ppq===480){p.score=o;p.mode='music'}else if(o.voiceDNA||o.emotions){for(const k of ['voice','voiceDNA','seed','characterId','accent','emotions','keys','selfControl'])if(k in o)p[k]=o[k]}else throw Error('Archivkopie · Format nur lesend')});draw()
  }catch(e){status.textContent=e.message}
 };
 if(archive)btn('Originalkopie ↓',()=>download(archive.name,archive.buf));
 head('Lokale Sicherung');for(let i=1;i<=3;i++){
  const k=store+'.'+i,d=bar();btn('Platz '+i+' sichern',()=>{localStorage.setItem(k,JSON.stringify(p));draw()},d);
  if(localStorage.getItem(k))btn('Laden · '+JSON.parse(localStorage.getItem(k)).score.title,()=>change(()=>p=valid(JSON.parse(localStorage.getItem(k)))),d)
 }
}
function band(){const f=el('iframe');f.title='Lieder, Besetzung und Bühne';f.onload=()=>integrateBand(f);f.src='../barde/editor.html'}
const views={'Sprache':speech,'Stimme':dna,'Emotionen':emotions,'Körper':body,'Partitur':score,'Chor & Mix':mix,'Band & Bühne':band,'Szenen':scenes,'Vergleich':compare,'Projekte':projects};
function draw(){
 if(!p.lex)p.lex={};
 edit.replaceChildren();$('tabs').replaceChildren();Object.entries(views).forEach(([name,fn],i)=>{const b=btn(name,()=>{if(tab===6||i===6)stop();tab=i;draw()},$('tabs'));b.setAttribute('aria-pressed',String(tab===i))});
 $('undo').disabled=!history.length;$('redo').disabled=!future.length;
 Object.values(views)[tab]()
}
$('undo').onclick=()=>restore(history,future);$('redo').onclick=()=>restore(future,history);$('reset').onclick=()=>change(()=>p=copy(initial));
$('play').onclick=()=>play();$('stop').onclick=stop;$('wav').onclick=()=>download('Arena.wav',wav(last));
draw()
})();
