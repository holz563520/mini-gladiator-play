// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, SF5 Nachtrag Gespräche, Wunsch Thomas 14.12.2026): 150 englische Gespräche mit schwarzem Humor
// für die Gladiatoren (self.L4GESPRAECHE), eigene Texte nach dem Vorbild von village-life.js in 1.0. leute.js nimmt sie, wenn vorhanden, sonst seine alten 22 Sprüche.
// · Jedes Gespräch: {wo, t, z}. wo = Lage, in der es passt: 'alle' (überall) oder 'sparren', 'bank', 'olive', 'schmied', 'verletzt', 'nacht' (gesetzt von plan.js).
//   t = Thema (nur zur Abwechslung und Prüfung), z = 2 bis 4 Zeilen im Wechsel (erste Zeile sagt, wer anfängt), je Zeile höchstens 45 Zeichen
//   (passt in die Sprechblase mit bis zu 3 Zeilen). Nur ASCII und typografische Anführungszeichen (’ “ ”).
// · Satirisch, nie herabsetzend gegen echte Gruppen, keine echten Personen, alle Götter erfunden (Grumbo, Snorr, Ossilda, Velvetia, Murk).
// · Auswahl als reine Rechnung: L4GESPRAECHE.nimm(seed, wo, k) gibt das k-te Gespräch aus dem Topf wo. Je Runde (so viele Gespräche, wie der Topf hat)
//   eine Mischung aus Seed, Topf und Runde; so kommt keins doppelt, bevor alle des Topfs einmal dran waren, und an der Rundengrenze nie zweimal dasselbe hintereinander.
// · L4GESPRAECHE.topf(wo) → Nummern der Gespräche dieses Topfs. Kosten: Mischung einmal je Topf und Runde (150 Zahlen), sonst ein Feldzugriff.
// Geprüft in tests/at3-sf5.cjs (Anzahl, Zeichen, Zeilenlänge, keine Doppelten, Reihenfolge) und tests/at3-sf5-browser.cjs gespraeche.
(function(root){
'use strict';
var L=[
// ── Sparren (beim Üben auf dem Hof) ──
{wo:'sparren',t:'training',z:['Hit me like you mean it.','I always mean it. I just miss.']},
{wo:'sparren',t:'training',z:['You left your left side open.','I was saving it for the crowd.']},
{wo:'sparren',t:'training',z:['Was that a feint?','It was a sneeze with a sword in it.']},
{wo:'sparren',t:'essen',z:['Slower! I want to live till lunch.','Lunch is the stew. Choose wisely.']},
{wo:'sparren',t:'training',z:['Why do you always aim for my knees?','Long-term planning.']},
{wo:'sparren',t:'training',z:['Ow! That was my ear!','You have two. Budget accordingly.']},
{wo:'sparren',t:'lanista',z:['The Lanista is watching us.','Then bleed a little. He likes effort.']},
{wo:'sparren',t:'training',z:['Your footwork is terrible.','My feet are terrible. I work with them.']},
{wo:'sparren',t:'training',z:['Do you yield?','I yield, I kneel, I file a complaint.']},
{wo:'sparren',t:'training',z:['Again. From the top.','Which top? I can’t see straight.']},
{wo:'sparren',t:'familie',z:['You fight like my grandmother.','She won four bouts in this yard.','Of course she did.']},
{wo:'sparren',t:'training',z:['Wooden swords don’t really hurt.','Tell that to my teeth.','Which ones?','Exactly.']},
// ── Bank (zwei nebeneinander) ──
{wo:'bank',t:'alltag',z:['This bench is the best part of my day.','It’s the only part that holds still.']},
{wo:'bank',t:'alltag',z:['Move over.','I can’t. I’ve taken root.']},
{wo:'bank',t:'alltag',z:['Sitting is lying down with ambition.','Then I’m lying down. Officially.']},
{wo:'bank',t:'halle',z:['Someone carved a name in this bench.','Lucius. Dead in spring.','Nice carving, though.']},
{wo:'bank',t:'totengraeber',z:['Who built this bench?','The gravedigger. From spare lids.','Comfy.']},
{wo:'bank',t:'totengraeber',z:['I could sit here forever.','The gravedigger can arrange that.']},
{wo:'bank',t:'alltag',z:['My legs hurt.','Mine too. Want to swap?','Only if yours still bend.']},
{wo:'bank',t:'halle',z:['Why is the bench warm?','The last man sat here all morning.','Where is he now?','Hall of the Dead. Still warm, though.']},
{wo:'bank',t:'alltag',z:['Splinter in my backside.','Leave it in. Keeps you alert.']},
{wo:'bank',t:'alltag',z:['Let’s just sit and say nothing.','...','...','Best chat I’ve had all week.']},
{wo:'bank',t:'alltag',z:['The pigeons sit here too.','They have better contracts than us.']},
{wo:'bank',t:'essen',z:['If I sit still, maybe they forget me.','That worked for Gaius.','Really?','They forgot to feed him.']},
// ── Olivenbaum ──
{wo:'olive',t:'alltag',z:['This tree is older than the Ludus.','And it never fought once.','Smart tree.']},
{wo:'olive',t:'arena',z:['Nobody picks these olives.','The last picker fell. On a trident.']},
{wo:'olive',t:'alltag',z:['I like the shade here.','It’s the only free thing in the Ludus.']},
{wo:'olive',t:'totengraeber',z:['If I die, bury me under this tree.','The gravedigger charges extra for shade.']},
{wo:'olive',t:'training',z:['Do trees feel pain?','This one has watched us train.','So yes.']},
{wo:'olive',t:'medicus',z:['I talk to this tree sometimes.','Does it answer?','More than the Medicus does.']},
{wo:'olive',t:'alltag',z:['An olive fell on my head.','Careful. That’s how legends start.','And end.']},
{wo:'olive',t:'sklavenmarkt',z:['A slave planted this tree, they say.','He’s still here. Under it.']},
{wo:'olive',t:'freiheit',z:['Olives, oil, bread. That’s peace.','Peace is a rumour from outside.']},
{wo:'olive',t:'sklavenmarkt',z:['This tree has more roots than I do.','You were sold three times.','Exactly. No roots.']},
// ── Beim Schmied zuschauen ──
{wo:'schmied',t:'schmied',z:['The smith says my helmet is fine.','It has a dent shaped like a hammer.','His hammer. He’s proud of it.']},
{wo:'schmied',t:'lanista',z:['Why does he hit it so hard?','He pictures the Lanista.']},
{wo:'schmied',t:'sklavenmarkt',z:['Can he fix my sword?','He can melt it into a better one.','Better at what?','Being sold.']},
{wo:'schmied',t:'arena',z:['Hot in there.','Like the arena at noon. Minus the lions.']},
{wo:'schmied',t:'beastrium',z:['He made a shield for a lion once.','Why?','The lion asked nicely.']},
{wo:'schmied',t:'schmied',z:['Pretty sparks.','Felix said that. Then his beard went up.']},
{wo:'schmied',t:'schmied',z:['How much for a new blade?','More than you. Less than the scabbard.']},
{wo:'schmied',t:'arena',z:['The smith never comes to the fights.','His work comes back. In pieces.']},
{wo:'schmied',t:'arena',z:['He sharpened my sword for free!','He’s betting against your opponent.']},
{wo:'schmied',t:'schmied',z:['I asked for armour that stops spears.','And?','He said “Stand behind a wall.”']},
{wo:'schmied',t:'medicus',z:['Smell that? Hot iron.','Smells like payday for the Medicus.']},
{wo:'schmied',t:'schmied',z:['One day I’ll be a smith.','You can’t even hold a spoon right.','Spoons don’t fight back.']},
// ── Verletzte (einer im Paar unter 70 Gesundheit) ──
{wo:'verletzt',t:'medicus',z:['How’s the arm?','Still attached. Mostly ornamental.']},
{wo:'verletzt',t:'medicus',z:['The Medicus used a saw on me.','That’s his bread knife.','Ah. Explains the crumbs.']},
{wo:'verletzt',t:'medicus',z:['I can’t feel my leg.','Good. It looks terrible.']},
{wo:'verletzt',t:'medicus',z:['How many stitches?','Thirty. He ran out of thread at twenty.','And the rest?','Hope and horse hair.']},
{wo:'verletzt',t:'medicus',z:['Does it hurt when I do this?','Yes!','Interesting.']},
{wo:'verletzt',t:'lanista',z:['The Medicus said rest it.','And?','The Lanista said “fight with it”.']},
{wo:'verletzt',t:'arena',z:['You look awful.','Better than the other man.','He’s dead.','Then I’m winning.']},
{wo:'verletzt',t:'freiheit',z:['My ribs make a whistling noise.','Learn a tune. Busk for freedom.']},
{wo:'verletzt',t:'huehnerfrau',z:['I lost a tooth today.','The chicken woman will want it.','For what?','Don’t ever ask her that.']},
{wo:'verletzt',t:'training',z:['Pain is weakness leaving the body.','Then I’m very weak.','Very.']},
{wo:'verletzt',t:'medicus',z:['The Medicus gave me wine for the pain.','Did it work?','I still hurt. I just don’t mind.']},
{wo:'verletzt',t:'alltag',z:['Black and blue suits you.','It matches my future.']},
// ── Nachts (spät abends auf dem Hof) ──
{wo:'nacht',t:'halle',z:['Can’t sleep?','The man in the next bunk snores.','He died yesterday.','Then who is snoring?']},
{wo:'nacht',t:'halle',z:['Look at all those stars.','More than the names in the Hall.','For now.']},
{wo:'nacht',t:'beastrium',z:['Did you hear that howl?','The bear. He has dreams.','Bad ones?','For us.']},
{wo:'nacht',t:'arena',z:['The torches are going out.','Good. Darkness hides the stains.']},
{wo:'nacht',t:'alltag',z:['What do you dream of?','A bed with no straw and no lice.','Dream smaller. Lice are loyal.']},
{wo:'nacht',t:'training',z:['The moon looks like a shield.','Everything looks like a shield to you.','Or a wound.']},
{wo:'nacht',t:'totengraeber',z:['Quiet night.','Too quiet. The gravedigger is digging.','For whom?','He won’t say. He just winks.']},
{wo:'nacht',t:'freiheit',z:['If we ran now, who would notice?','The dogs. They never sleep.','Now neither will I. Thanks.']},
{wo:'nacht',t:'arena',z:['Tell me a story.','Once there was a gladiator. He died.','Lovely. Again.']},
{wo:'nacht',t:'wetter',z:['The night smells of rain.','And of the latrine.','Nature’s two seasons.']},
{wo:'nacht',t:'huehnerfrau',z:['I hear the chickens muttering.','They’re planning something.','Good. Someone should.']},
{wo:'nacht',t:'arena',z:['Tomorrow I fight.','Then sleep.','Sleep feels like practice for later.']},
// ── Überall: Medicus ──
{wo:'alle',t:'medicus',z:['The Medicus washed his hands today.','Who died?','Nobody. Yet. He’s practising.']},
{wo:'alle',t:'medicus',z:['What cures a cold, says the Medicus?','The arena. Nobody dies of a cold there.']},
{wo:'alle',t:'medicus',z:['The Medicus has a new knife.','Where’s the old one?','In Titus. He calls it healing.']},
{wo:'alle',t:'medicus',z:['I asked the Medicus for a second opinion.','And?','He said “You’re also ugly.”']},
{wo:'alle',t:'medicus',z:['The Medicus studied in the East.','East of what?','East of the stables.']},
// ── Totengräber ──
{wo:'alle',t:'totengraeber',z:['The gravedigger asked my height.','Did you tell him?','I added a hand. For legroom.']},
{wo:'alle',t:'totengraeber',z:['Why does the gravedigger whistle?','Job security.']},
{wo:'alle',t:'totengraeber',z:['The gravedigger is always on time.','Unlike his customers.','They’re always early.']},
{wo:'alle',t:'totengraeber',z:['He dug a fresh hole this morning.','For who?','He said “Surprise.”']},
{wo:'alle',t:'totengraeber',z:['The gravedigger offered me a discount.','Two for one?','If I bring a friend.','Stop looking at me.']},
{wo:'alle',t:'totengraeber',z:['Has the gravedigger ever fought?','No. He just waits. He always wins.']},
// ── Halle der Toten ──
{wo:'alle',t:'halle',z:['The Hall of the Dead is full again.','They should add a floor.','Or fewer fights.','Ha. Floor it is.']},
{wo:'alle',t:'halle',z:['Who cleans the Hall of the Dead?','Nobody. The guests don’t complain.']},
{wo:'alle',t:'halle',z:['My name goes up in the Hall one day.','Spelled right, if you’re lucky.']},
{wo:'alle',t:'halle',z:['They lit a candle for Quintus.','Nice.','Then used it to find his sandals.']},
{wo:'alle',t:'halle',z:['I visited the Hall of the Dead.','How was it?','Roomy. Lots of old friends.','Did they say hello?']},
// ── Training ──
{wo:'alle',t:'training',z:['A hundred push-ups before breakfast.','There is no breakfast.','Then two hundred.']},
{wo:'alle',t:'training',z:['The trainer says pain is a teacher.','Then I’m very well educated.']},
{wo:'alle',t:'training',z:['I ran ten laps today.','Where to?','The gate is locked. So, in circles.']},
{wo:'alle',t:'training',z:['Why train with the heavy shields?','So the light ones feel like freedom.']},
{wo:'alle',t:'training',z:['The straw dummy beat me again.','It’s been here longer. It has experience.']},
{wo:'alle',t:'training',z:['The trainer says I have potential.','He said that to the dummy too.']},
// ── Sklavenmarkt ──
{wo:'alle',t:'sklavenmarkt',z:['How much did they pay for you?','Three sacks of grain.','I went for one goat.','Was it a good goat?']},
{wo:'alle',t:'sklavenmarkt',z:['At the market they checked my teeth.','Like a horse?','The horse got a blanket.']},
{wo:'alle',t:'sklavenmarkt',z:['The trader said I was “gently used”.','Used, yes. Gently, no.']},
{wo:'alle',t:'sklavenmarkt',z:['I was sold with a free bucket.','Where’s the bucket?','Worth more. They kept it.']},
{wo:'alle',t:'sklavenmarkt',z:['A new lot came in from the market.','Any good?','One can read. They’ll fix that.']},
{wo:'alle',t:'sklavenmarkt',z:['The market man called me a bargain.','You were on sale for a reason.','Which?','You talk.']},
// ── Lanista ──
{wo:'alle',t:'lanista',z:['The Lanista bought new sandals.','From our winnings?','From our funeral fund.']},
{wo:'alle',t:'lanista',z:['The Lanista says we’re family.','Then I want my inheritance.','You are the inheritance.']},
{wo:'alle',t:'lanista',z:['The Lanista smiled at me.','He’s selling you.','How do you know?','He never smiles for free.']},
{wo:'alle',t:'lanista',z:['Did the Lanista ever fight?','A tax collector, once.','Who won?','We pay more taxes now.']},
{wo:'alle',t:'lanista',z:['The Lanista wants more blood next show.','His or ours?','Guess.']},
{wo:'alle',t:'lanista',z:['The Lanista gave a speech on loyalty.','Moving?','He moved the exits, yes.']},
// ── Essen ──
{wo:'alle',t:'essen',z:['What’s in the porridge?','Oats. Mostly.','And the rest?','Character.']},
{wo:'alle',t:'essen',z:['Barley again.','We’re barley men, they say.','I want meat.','Then win. Or become meat.']},
{wo:'alle',t:'essen',z:['The cook says it’s chicken.','The chicken woman is crying.','So yes. It’s chicken.']},
{wo:'alle',t:'essen',z:['I found a tooth in my bread.','Yours?','Not yet.']},
{wo:'alle',t:'essen',z:['Is the water clean?','The Medicus drinks it.','He drinks wine.','Exactly.']},
{wo:'alle',t:'essen',z:['They put salt in the stew!','Someone must have died rich.']},
// ── Freiheit ──
{wo:'alle',t:'freiheit',z:['When I’m free I’ll open a tavern.','Called what?','Death’s Door. Easy to remember.']},
{wo:'alle',t:'freiheit',z:['Freedom costs a thousand coins.','How much do you have?','Four. And a button.']},
{wo:'alle',t:'freiheit',z:['What would you do if you were free?','Sleep past dawn.','That’s it?','Twice.']},
{wo:'alle',t:'freiheit',z:['The wooden sword means freedom.','I have a wooden sword.','That’s for training, fool.']},
{wo:'alle',t:'freiheit',z:['Freedom is out there somewhere.','So are the lions. That’s the problem.']},
{wo:'alle',t:'freiheit',z:['Old Rufus won his freedom.','Good for him!','He tripped on the way out.','Free in the Hall of the Dead now.']},
// ── Arena und Publikum ──
{wo:'alle',t:'arena',z:['The crowd chanted my name!','They chanted “Next!”','Close enough.']},
{wo:'alle',t:'arena',z:['Why do they throw flowers?','Cheaper than coins. Softer than rocks.']},
{wo:'alle',t:'arena',z:['I waved to the crowd.','Did they wave back?','One threw a cabbage.','Fresh?']},
{wo:'alle',t:'arena',z:['They put fresh sand in the arena.','The old sand saw too much.']},
{wo:'alle',t:'arena',z:['Thumbs up means live, right?','Depends on the mood. And the lunch.']},
{wo:'alle',t:'arena',z:['The crowd loves an underdog.','Briefly. Then they go for snacks.']},
// ── Tiere im Beastrium ──
{wo:'alle',t:'beastrium',z:['The bear looked at me funny.','That’s his menu face.']},
{wo:'alle',t:'beastrium',z:['They fed the lion a whole goat.','Was the goat a gladiator?','Not officially.']},
{wo:'alle',t:'beastrium',z:['I named the bull Gentle.','Did he like it?','He stomped on the sign.']},
{wo:'alle',t:'beastrium',z:['The dogs follow me everywhere.','They’re scouting. For later.']},
{wo:'alle',t:'beastrium',z:['Who feeds the Beastrium on holidays?','Volunteers.','Do they come back?','Some parts.']},
{wo:'alle',t:'beastrium',z:['The cat sleeps on my bunk.','Cats know where the warmth leaves first.']},
// ── Hühnerfrau ──
{wo:'alle',t:'huehnerfrau',z:['The chicken woman gave me an egg.','What did she want?','My name. For the list.','What list?']},
{wo:'alle',t:'huehnerfrau',z:['The chicken woman reads the future.','How?','In chicken guts. Mine looked busy.']},
{wo:'alle',t:'huehnerfrau',z:['The rooster crows at the gravedigger.','He knows a regular customer.']},
{wo:'alle',t:'huehnerfrau',z:['The chicken woman says I’m too thin.','She says that to the chickens too.','Before or after?']},
{wo:'alle',t:'huehnerfrau',z:['A hen escaped today.','Lucky hen.','They caught her by noon.','Stew by evening.']},
// ── Schmied ──
{wo:'alle',t:'schmied',z:['The smith has burns up to the elbow.','Proof he works. Unlike the Lanista.']},
{wo:'alle',t:'schmied',z:['The smith says iron has a soul.','Better than mine. Mine’s rusty.']},
{wo:'alle',t:'schmied',z:['Why is the smith always grumpy?','He fixes the swords we break.','And then?','We break.']},
// ── Götter (alle erfunden) ──
{wo:'alle',t:'goetter',z:['I prayed to Grumbo, god of hinges.','Why him?','Doors are my only way out.']},
{wo:'alle',t:'goetter',z:['Snorr, god of naps, never fails me.','Because you’re always lying down.']},
{wo:'alle',t:'goetter',z:['I offered Ossilda a chicken bone.','Goddess of bones?','She likes the classics.']},
{wo:'alle',t:'goetter',z:['Velvetia guards soft landings.','Pray to her before the bull.','I did. I landed on the gravedigger.']},
{wo:'alle',t:'goetter',z:['Does Murk, god of fog, answer prayers?','Vaguely.']},
// ── Familie ──
{wo:'alle',t:'familie',z:['My mother wanted me to be a baker.','You do make dough. For the Lanista.']},
{wo:'alle',t:'familie',z:['My brother is a soldier.','Does he write?','Once a year. To check I’m dead.']},
{wo:'alle',t:'familie',z:['My father said I’d end in a cage.','Smart man.','He’s in the next cage.']},
{wo:'alle',t:'familie',z:['I miss my wife.','Does she miss you?','She sold me. So probably not.']},
{wo:'alle',t:'familie',z:['My son wants to be a gladiator.','Tell him the truth.','I did. Now he wants it more.']},
// ── Wetter und Alltag ──
{wo:'alle',t:'wetter',z:['Rain again.','Good. Washes the sand.','And the blood.','And our hopes.']},
{wo:'alle',t:'wetter',z:['It’s hot enough to cook an egg.','Don’t tell the cook.','Too late. Lunch is on the bench.']},
{wo:'alle',t:'wetter',z:['Lovely day for it.','For what?','Anything but dying.','So, not lovely.']},
{wo:'alle',t:'wetter',z:['Wind’s from the stables today.','Smells like victory.','Victory smells of horse?','Ours does.']}
];
var WO=['alle','sparren','bank','olive','schmied','verletzt','nacht'],T={},misch={};
WO.forEach(function(w){T[w]=[]});L.forEach(function(g,i){(T[g.wo]||(T[g.wo]=[])).push(i)});
function streu(a,b,c){var h=Math.imul((a|0)^0x9E3779B9,0x85EBCA6B);h^=h>>>15;h=Math.imul(h^(b|0),0xC2B2AE35);h^=h>>>13;h=Math.imul(h^(c|0),0x27D4EB2F);h^=h>>>16;h=Math.imul(h,0x165667B1);return(h^(h>>>15))>>>0}
function woNr(w){var n=0;for(var i=0;i<w.length;i++)n=n*31+w.charCodeAt(i)|0;return n}
// Mischung der Runde r im Topf w (Fisher-Yates aus Seed, Topf und Runde); die erste Nummer nie gleich der letzten der Vorrunde
function runde(seed,w,r){var k=seed+'|'+w+'|'+r;if(misch[k])return misch[k];var A=T[w].slice(),n=A.length,i,j,t;
 for(i=n-1;i>0;i--){j=streu(seed,woNr(w)+r*7919,i)%(i+1);t=A[i];A[i]=A[j];A[j]=t}
 if(r>0&&n>1){var v=runde(seed,w,r-1);if(A[0]===v[n-1]){t=A[0];A[0]=A[1];A[1]=t}}
 var z=0;for(var q in misch)z++;if(z>64)misch={};return misch[k]=A}
function nimm(seed,w,k){if(!T[w]||!T[w].length)w='alle';var n=T[w].length;k=Math.max(0,k|0);return L[runde(seed|0,w,Math.floor(k/n))[k%n]]}
var A={LISTE:L,WO:WO,topf:function(w){return(T[w]||[]).slice()},nimm:nimm};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.L4GESPRAECHE=A;
})(typeof self!=='undefined'?self:this);
