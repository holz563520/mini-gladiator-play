// WAS DIE DATEI TUT: Ortsnamen für Arena Theory 3.0 (Schritt W1b, N5b). Gleicher Seed und gleiche Zelle ergeben immer denselben Namen, es wird nichts
// gespeichert. N5b (Thomas 20.11.2026: ganz ersetzen): jeder Ort klingt nach der Kultur seines Volks (Silben aus daten/kulturen.json, Feld „klang“, hier als
// Tafel KLANG, muss dazu passen, tests/at3-n5b.cjs), dazu Mittelsilben und ab und zu Upper, Old, New … Ohne Volk (Niemandsland, ?n4b=0) und mit dem
// Notausschalter ?n5b=0 die englischen Silbennamen aus W1b. Der satirische Zusatz („… the Tipsy“) kommt aus orte.js, nur in der Ortskarte.
// Kerne: reine Rechnung, wenige Mikrosekunden je Name; geladen erst beim ersten Antippen eines Orts (Weltansicht, Bildkern), später vom Spiel bei Bedarf.
// Eindeutige Namen (Rückmeldung zu GK53a, 24.12.2026): In neuen Welten heißt kein Ort wie ein anderer. Je Namen behält ein Ort (Städte zuerst) den alten, die
// übrigen bekommen einen satirischen aus der Tafel WITZ ihrer Kultur. Ob eine Welt das will, steht in der Erde selbst (Netzkopf, Zahl 4, ab Bit 8, gesetzt von
// weltstrom.js); so gilt es in allen Kernen gleich, und alte Spielstände ohne Vermerk behalten ihre Namen. Notausschalter ?namen=0 (im Weltkern).
// Hinweis Regel 10: Die Namen sind Eigennamen und bleiben in jeder Sprache gleich; die Silbenlisten stehen deshalb hier und nicht in der Sprachdatei.
(function(root){
'use strict';
var VORN=['Ash','Black','Bleak','Bone','Carrion','Cinder','Crow','Dire','Dust','Fen','Gallow','Grave','Grim','Hollow','Iron','Lame','Mire','Mold','Mud','Nettle','Pale','Pox','Rat','Raven','Red','Rot','Rust',
 'Salt','Scab','Sour','Stone','Thorn','Wane','Weep','Wither','Wolf','Worm','Old','Low','High','Long','Cold','Gray','Oak','Elm','Barley','Goat','Ox','Mill','King','Bishop','Widow','Tanner','Hang','Dead','Lost'];
var DORF=['ford','wick','ham','stead','thorpe','by','ton','field','well','brook','moor','ley','den','combe','hurst','cross','gate','end','rest','pit','hollow','marsh'];
var STADT=['bury','chester','minster','market','bridge','castle','borough','wall','court','hold'];
var HAFEN=['mouth','haven','port','quay','sands','hook','ness','wharf','reach','bay'];
var LAGE=['Upper ','Lower ','Great ','Little ','Old ','New ','East ','West ','North ','South '];
var WESSEN=["Hangman's","Widow's","Beggar's","Leper's","Gravedigger's","Taxman's","Drowned Man's","Last Man's","Nobody's","Butcher's"];
var WAS=[' Rest',' End',' Ford',' Cross',' Reach',' Folly',' Hope',' Luck'];
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
// seed = Weltseed, zelle = Nummer der Erdzelle, art = 1 Dorf, 2 Stadt, 3 Hafendorf, 4 Hafenstadt
function name0(seed,zelle,art){var h=mix((seed>>>0)^Math.imul(zelle+1,0x9e3779b1)),a=h%VORN.length,b=mix(h+1),c=mix(h+2),E=art>=3?HAFEN:art===2?STADT:DORF;
 if(art!==2&&art!==4&&c%11===0)return WESSEN[b%WESSEN.length]+WAS[(b>>>8)%WAS.length];
 return(c%4===0?LAGE[(c>>>4)%LAGE.length]:'')+VORN[a]+E[b%E.length]}
// N5b: Silben je Kultur 1–24: Vorsilben | Dorf | Stadt | Hafen
var AUS=!!(root.location&&/[?&]n5b=0/.test(root.location.search||''));
var KLANG=[
 'Vel,Aurel,Cassi,Maxen,Tullar,Sever|ium,ana,etum|aria,opolis,um Magnum|ia Portus,ostia',
 'Thal,Mari,Perid,Coral,Nauk,Salen|ea,os,is|assa,ion,amos|ira,eon,anchor',
 'Soph,Logi,Theor,Dial,Axi,Paradox|ia,on,eum|opolis,eia,ikon|ia Limen,os Bay',
 'Zer,Qum,Sabb,Duner,Tolm,Karr|eth,ah,un|abad,esh,ar|eth Wharf,uq',
 'Amm,Ossa,Wel,Palm,Shim,Rash|erash,ir,aun|eret,oth,assim|ir Quay',
 'Neh,Sobe,Ankh,Mer,Tef,Kheb|et,ut,ep|opet,enhet,eru|et Landing,ut Ferry',
 'Karv,Tor,Ulg,Bator,Hask,Yur|an,ul,ek|anar,ugai,ak|an Ford',
 'Ulm,Dar,Ost,Ravel,Kesh,Bann|or,ak,in|orath,ekh,anor|or Crossing',
 'Hald,Barl,Corn,Wheat,Sheaf,Ambr|mere,stead,field|crown,bury,hold|mere Quay,haven',
 'Brenn,Moot,Hurd,Kine,Dall,Torr|ock,ley,by|ock Moot,wick,garth|ock Strand',
 'Wend,Oak,Ashen,Bram,Hazel,Thorn|el,holt,wood|eldom,hall,grove|el Landing',
 'Gorr,Hog,Mast,Swill,Rook,Tusk|ow,den,mire|ow Keep,hold|ow Wharf',
 'Skarn,Pine,Ulf,Hrim,Brenn,Tjal|holt,vik,ard|hold,gard,stead|vik,fjord',
 'Vostr,Sabl,Ermin,Kovr,Lynx,Petr|el,ovo,ka|elgrad,ansk,ovar|el Pier',
 'Ilv,Frost,Rime,Taig,Sno,Hael|ar,um,ik|arheim,ost|ar Floe,ik Bay',
 'Ice,Glac,Wyrm,Hoar,Brum,Sleet|mark,post|watch|floe',
 'Sarr,Kopje,Thorn,Lion,Acac,Umber|ow,kral,ane|owgate,ane Royal|ow Strand',
 'Tamar,Herd,Bova,Dunn,Rath,Calv|el,ow,ane|elhold|el Ford',
 'Olo,Verd,Quell,Zigg,Ixa,Pyr|th,al,ep|othec,alam|oth Steps',
 'Pell,Dye,Indi,Carm,Lacq,Vermi|ucar,ia,oso|ucara,ana|ucar Docks,ia Moor',
 'Fen,Bog,Murk,Leech,Wall,Slough|wallow,mire,sump|wallow Hall|wallow Jetty',
 'Call,Root,Brack,Tidal,Keel,Snag|oo,ey,ock|oo Free|oo,ey Cove,anchorage',
 'Durr,Slate,Gran,Basalt,Ore,Krag|ak,ar,um|akhold,arak,undeep|ak Gorge',
 'Hesk,Nimb,Cirr,Peak,Vapor,Alt|spire,ar|eskar,ima|esk Ledge'

].map(function(s){return s.split('|').map(function(g){return g.split(',')})});
var MITTE=['an','ar','el','en','is','on','or','ul','ad','em','ir','ot'], BIND=['l','n','r','v','t','d','s','m'], VOKAL=['a','e','i','o','u','a','e','o'], SILBE=['la','ri','to','ma','ne','sa','vo','di'], ZWISCHEN=['lar','ven','dor','mis','tel','ran','sol','mer'];   // Zwischensilbe vor Endungen mit Selbstlaut (jeder 3. Name)   // Mittelsilbe nach Mitlaut, Bindelaut nach Selbstlaut, Selbstlaut zwischen zwei Mitlauten
// Kultur 1–24 des Volks in der Zelle (vk wie weltgen.js vkSicht), 0 = keines
function kultur(vk,zelle){if(!vk)return 0;var v=vk.vol[zelle];return v?vk.tab[v-1]>>>24:0}
function kulturName(seed,zelle,art,c){var K=KLANG[c-1],h=mix((seed>>>0)^Math.imul(zelle+1,0x9e3779b1)^0x5b5b),b=mix(h+1),d=mix(h+2),V=K[0][h%K[0].length],E=art===4?K[3].concat(K[2]):art===3?K[3].concat(K[1]):art===2?K[2]:K[1],e=E[b%E.length];   // Häfen: Hafen- oder Orts-Endung
 var vo=/^[aeiouy]/.test(e),zw=vo&&(d>>>20)%3===0?ZWISCHEN[(d>>>24)%ZWISCHEN.length]:'',vv=!zw&&/[aeiouy]$/.test(V),m;   // vv: endet das Stück vor der Mitte auf Selbstlaut
 if(vo)m=vv?BIND[(d>>>4)%BIND.length]:d%4?MITTE[(d>>>4)%MITTE.length]:'';
 else m=d%3?(vv?SILBE[(d>>>4)%SILBE.length]:VOKAL[(d>>>4)%VOKAL.length]+(d%7<3?BIND[(d>>>12)%BIND.length]:'')):'';
 return(d%4===0?LAGE[(d>>>8)%LAGE.length]:'')+V+zw+m+e}
// Satirische Namen je Kultur 1–24, zuletzt Niemandsland: Stämme | Endung Dorf | Stadt | Hafen | erstes Wort | zweites Wort Dorf | Stadt | Hafen.
// Der Witz zielt auf Amt, Handel, Wetter und Laster der Kultur (Sprüche in kulturen.json), nie auf Herkunft oder Aussehen der Leute.
var WITZ=[
 'Taxat,Censor,Audit,Tribut,Fraud,Brib,Pomp,Bureaucr,Toll,Decim,Penalt,Edict,Bust,Togat,Extort,Stamp,Embezzl,Arrear,Formal,Bombast|ium,ana,etum|aria,opolis,um Magnum|ia Portus,ostia|Unpaid,Lost,Crooked,Dented,Emperor\'s,Senator\'s,Taxman\'s,Audited,Overdue,Noseless,Triplicate,Confiscated,Second-Best,Pompous|Milestone,Column,Toga,Detour,Road,Receipt,Statue,Legion|Forum,Basilica,Triumph,Senate|Galley,Customs,Harbour,Lighthouse',
 'Barter,Haggl,Profit,Usur,Discount,Rent,Leas,Barnacl,Bilg,Mutin,Kelp,Squid,Lobst,Surcharg,Insur,Refund,Monopol,Tariff,Invoic,Overcharg|ea,os,is|assa,ion,amos|ira,eon,anchor|Rented,Sunken,Insured,Overpriced,Broker\'s,Leaky,Prepaid,Discounted,Merchant\'s,Barnacled,Mortgaged,Two-Penny,Repossessed,Hidden|Wave,Net,Amphora,Fee,Herring,Beach,Contract,Tide|Counting-House,Exchange,Market,Vault|Boat,Mooring,Anchor,Pier,Bay',
 'Ponder,Quibbl,Rhetor,Footnot,Digress,Pedant,Syllog,Debat,Doubt,Tautolog,Rambl,Hypothes,Conundr,Skept,Apor,Cynic,Dilemm,Smug,Verbos,Monolog|ia,on,eum|opolis,eia,ikon|ia Limen,os Bay|Alleged,Disputed,Possible,Refuted,Philosopher\'s,Unproven,Theoretical,So-Called,Interrupted,Endless,Circular,Contrary,Probable,Undefined|Olive,Bench,Beard,Footnote,Premise,Doubt,Argument,Village|Academy,Agora,Lecture,Conclusion|Shore,Voyage,Harbour,Boat',
 'Toll,Haggl,Camel,Mirag,Cousin,Sandal,Thirst,Barg,Rebat,Blister,Pepper,Hump,Receipt,Detour,Grit,Sandstorm,Donk,Markup,Parch,Bazaar,Levy,Overpric,Commiss,Sunburn|eth,ah,un|abad,esh,ar|eth Wharf,uq|Cousin\'s,Second Cousin\'s,Uncle\'s,Shifting,Toll,Honest,Bargain,Exact Change,Wandering,Missing,Overloaded,Stubborn,Final Offer,Lost,Dusty,Twice-Taxed|Dune,Booth,Donkey,Well,Tent,Camel,Mirage,Shade,Sandal|Bazaar,Gate,Tollhouse,Caravan|Ferry,Wharf,Raft,Jetty',
 'Drip,Sip,Puddl,Gulp,Tith,Ladl,Bucket,Droplet,Goblet,Damp,Quench,Cistern,Flask,Trickl,Refill,Spout,Splash,Chalic,Sermon,Incens,Dribbl,Moist,Bless,Thimbl,Surcharg,Guzzl|erash,ir,aun,imm|eret,oth,assim|ir Quay,oth Quay|Holy,Holier,Metered,Blessed,Evaporated,Priest\'s,Half-Full,Half-Empty,Sacred,Diluted,Thirsty,Leaking,Rationed,Donated,Single,Lukewarm|Cup,Bucket,Puddle,Palm,Drop,Tithe,Well,Sip,Fig,Ladle|Font,Temple,Cistern,Collection|Quay,Raft,Spring,Basin,Shallows',
 'Crocod,Flood,Mudd,Ibis,Scrib,Papyr,Snout,Silt,Barg,Beetl,Embalm,Jackal,Reed,Damp,Gaug,Purr,Whisk,Paddl,Soak,Overflow|et,ut,ep|opet,enhet,eru|et Landing,ut Ferry|Flooded,Innocent,Guilty,Scribe\'s,Crocodile\'s,Measured,Remeasured,Soggy,Sacred,Smug,Unfinished,Sunken,Annual,Suspicious|Cat,Crocodile,Reed,Ibis,Beetle,Step,Mud,Barley|Pyramid,Floodgate,Granary,Shrine|Barge,Ferry,Landing,Sandbank',
 'Gallop,Saddl,Stirrup,Canter,Trot,Whinn,Hoof,Blister,Rump,Bolt,Vamoos,Skedaddl,Dodg,Tent,Snort,Colt,Debt,Flit,Bareback,Gidd,Bridl,Hast,Stampeed,Gon|an,ul,ek|anar,ugai,ak|an Ford|Departed,Unpaid,Packed,Runaway,Borrowed,Galloping,Saddle-Sore,Already Gone,Creditor\'s,Restless,Windblown,Escaping,Folded,Portable|Tent,Saddle,Horse,Stirrup,Debt,Arrow,Hoof,Campfire|Camp,Horde,Stable,Racetrack|Ford,Crossing,Shallows,Raft',
 'Grudg,Feud,Spit,Sulk,Banner,Heir,Vendett,Scowl,Duell,Slight,Bicker,Pennant,Squabbl,Brood,Rancor,Seeth,Glower,Usurp,Snubb,Insult,Reveng,Mutter|or,ak,in|orath,ekh,anor|or Crossing|Remembered,Unforgiven,Disputed,Seventh Heir\'s,Insulted,Bitter,Ancient,Hereditary,Uninvited,Third Son\'s,Sulking,Disinherited,Forgotten,Stepbrother\'s|Grudge,Banner,Horse,Insult,Feud,Tent,Heirloom,Cousin|Throne,Succession,Claim,Court|Crossing,Ferry,Bridge,Ford',
 'Crumb,Loaf,Crust,Porridge,Dough,Chaff,Ale,Hop,Scarecrow,Belch,Turnip,Husk,Bun,Gravy,Stubble,Yeast,Muffin,Weevil,Pudding,Hangover,Oat,Dumpling,Soggy,Flail,Gruel,Overdraft|mere,stead,field|crown,bury,hold|mere Quay,haven|Deposed,Burnt,Half-Baked,King\'s,Soggy,Mouldy,Unbuttered,Stale,Reaped,Former King\'s,Trampled,Tipsy,Overbaked,Well-Fed|Loaf,Barley,Crown,Scarecrow,Turnip,Harvest,Haystack,Crust|Brewery,Bakery,Coronation,Banquet|Barge,Quay,Millpond,Jetty',
 'Cud,Udder,Cowpat,Rump,Bell,Curd,Heifer,Butter,Quorum,Ballot,Dung,Recount,Abstain,Churn,Bull,Whey,Hoof,Milk,Chew,Rind,Gavel,Motion,Tallow,Cheddar|ock,ley,by|ock Moot,wick,garth|ock Strand|Undecided,Outvoted,Chewing,Recounted,Abstaining,Seconded,Stubborn,Unanimous,Mooing,Elected,Vetoed,Curdled,Grazing,Tied|Cow,Heifer,Ballot,Cheese,Bull,Pasture,Fence,Bell|Assembly,Recount,Majority,Moot|Strand,Ford,Paddle,Trough',
 'Acorn,Twig,Writ,Bark,Plaintiff,Splinter,Moss,Squirrel,Stump,Appeal,Lawsuit,Sap,Knot,Verdict,Owl,Root,Toadstool,Fern,Badger,Counsel,Overrul,Oath,Leaflet,Bough|el,holt,wood|eldom,hall,grove|el Landing|Litigious,Whispering,Offended,Barrister\'s,Appealed,Notarised,Mossy,Suing,Sworn,Plaintiff\'s,Acquitted,Indignant,Knotty,Pending|Oak,Acorn,Squirrel,Beech,Hedge,Stump,Twig,Sapling|Verdict,Tribunal,Courtroom,Appeal|Driftwood,Landing,Raft,Log',
 'Grunt,Snout,Bacon,Trough,Oink,Lard,Ham,Trotter,Truff,Banger,Grist,Swag,Loot,Ransom,Toll,Pork,Squeal,Rasher,Mudd,Belch,Chop,Brawn,Crackling,Slop|ow,den,mire|ow Keep,hold|ow Wharf|Greased,Robber\'s,Baron\'s,Ransomed,Muddy,Squealing,Taxed,Overfed,Plundered,Escaped,Smoked,Contented,Extorted,Snoring|Pig,Boar,Trough,Sausage,Acorn,Sow,Bacon,Toll|Keep,Dungeon,Ransom,Smokehouse|Wharf,Plank,Slipway,Puddle',
 'Grumble,Shiver,Chilblain,Herring,Snore,Mope,Beard,Soup,Sneeze,Numb,Sulk,Moan,Mead,Gripe,Icicle,Woe,Drizzle,Porridge,Sock,Dandruff,Lament,Slush,Blubber,Hangover,Grouch,Whinge,Thaw,Mitten,Pickle,Codliver,Drear,Stew,Frostnip,Huff,Saga,Groan,Turnip,Yawn,Mutter,Snowplough|holt,vik,ard,dal,nes,toft|hold,gard,stead,hall|vik,fjord,sund,havn|Grumpy,Leaky,Burnt,Endless,Smoky,Soggy,Grandfather\'s,Beardless,Frozen,Half-Built,Drunken,Sleepless,Overdue,Lukewarm,Borrowed,Mournful,Toothless,Unheated,Draughty,Creaky,Second-Best,Snoring,Complaining,Uncle\'s|Longhouse,Pine,Axe,Winter,Hearth,Woodpile,Mitten,Elk,Barrel,Blanket,Stove|Mead-Hall,Throne,Feast,Chimney,Palisade|Longboat,Fjord,Oar,Herring,Net,Landing',
 'Mink,Pelt,Trapp,Snar,Moth,Stoat,Skunk,Weasel,Contract,Claus,Mang,Fuzz,Ferret,Itch,Scruff,Marmot,Molt,Whisker,Tuft,Swindl,Haggl,Badger,Bald,Hamster,Fineprint,Smuggl,Sniffl,Tann,Bristl,Fluff,Signatur,Lapdog|el,ovo,ka,ino,insk|elgrad,ansk,ovar|el Pier,ovo Pier|Moth-Eaten,Itchy,Signed,Mangy,Fineprint,Hairless,Prepaid,Second-Hand,Shifty,Fluffy,Sealed,Moulting,Escaped,Ill-Fitting,Overstuffed,Counterfeit,Notarised,Shedding|Mink,Trap,Mantle,Pelt,Contract,Hat,Stoat,Clause,Mitten,Weasel|Syndicate,Auction,Warehouse,Signature|Pier,Sledge,Barge,Crate,Raft',
 'Ballot,Thaw,Quor,Shiver,Numb,Abstent,Herring,Blizzard,Recount,Snowdrift,Filibust,Reind,Frostbit,Candl,Icicl,Chatter,Walrus,Halibut,Stalemat,Motion,Caucus,Defrost,Slush,Speech,Drift,Adjourn,Nosedrip,Turnout,Mandat,Sniffl,Mumbl,Dissent|ar,um,ik,en,or|arheim,ost,um Senate|ar Floe,ik Bay,ost Bay|Abstaining,Frozen,Thawed,Unelected,Adjourned,Postponed,Recounted,Shivering,Outvoted,Half-Thawed,Numb,Absent,Undecided,Re-Elected,Snowed-In,Deadlocked,Unopposed,Filibustered|Ballot,Senator,Quorum,Reindeer,Sledge,Candle,Motion,Mitten,Speech,Seat|Senate,Election,Recount,Committee|Herring,Floe,Bay,Halibut,Ice Hole',
 'Nobody,Nothing,Yawn,Boredom,Blink,Nap,Edge,Lonely,Snooze,Vigil,Numb,Alarm,Doze,Shrug,Empty,Whiteout,Squint,Forgot,Idle,Relief|mark,post|watch,guard|floe,mark Floe|Pointless,Unmanned,Sleeping,Nobody\'s,Unrelieved,Snowblind,Forgotten,Bored,Deserted,Uninvaded,Yawning,Overcautious|Post,Beacon,Sentry,Lookout,Snowdrift,Alarm,Horizon|Garrison,Watchtower,Barracks,Wall|Floe,Iceberg,Ice Hole,Raft',
 'Roar,Maul,Fang,Thorn,Snarl,Tusk,Crunch,Whisker,Export,Refund,Complaint,Gnash,Snack,Gazell,Growl,Limp,Scratch,Muzzl,Warthog,Lunch,Crat,Stamped,Bitemark,Nibbl,Invoic,Pounc|ow,kral,ane|owgate,ane Royal|ow Strand,ane Strand|Unfed,Sold-Out,Returned,Nervous,Toothless,Escaped,Overfed,Crated,Missing,Half-Eaten,Loose,Limping,Insured,Exported,Purring,Refunded,Unsold,Yawning|Lion,Crate,Keeper,Fence,Thornbush,Hyena,Whisker,Lunch,Rhino,Cage|Menagerie,Arena,Export,Kingdom|Strand,Shipment,Hippo,Cargo,Ferry',
 'Lawsuit,Summon,Udder,Appeal,Bull,Calf,Plaint,Heifer,Cudd,Verdict,Damag,Objection,Settl,Cowbell,Dung,Hoof,Rustl,Bail,Brib,Stamped,Witness,Grievanc,Perjur,Bellow,Compensat,Countersu|el,ow,ane|elhold,ane Court|el Ford,ow Ford|Disputed,Borrowed,Contested,Stolen,Sworn,Guilty,Countersued,Innocent,Seventh,Overruled,Litigious,Strayed,Appealed,Impounded,Cross-Examined,Rebranded|Cow,Calf,Bull,Heifer,Verdict,Herd,Pasture,Witness,Udder,Waterhole|Tribunal,Settlement,Cattle Court,Stampede|Ford,Wallow,Shallows,Riverbank',
 'Climb,Step,Stair,Puff,Pant,Wheez,Gasp,Blister,Litter,Sweat,Moss,Drizzl,Peacock,Incens,Kneel,Ascend,Parrot,Ankl,Mildew,Orchid,Stumbl,Handrail,Exert,Swoon|oth,al,ep|othec,alam|oth Steps|Wheezing,Breathless,Missing,Steeper,Mossy,Carried,Sweaty,Final,Penultimate,Endless,Dripping,Aching,Slippery,Three Hundredth|Step,Stair,Knee,Priest,Landing,Litter,Peacock,Altar,Handrail|Ziggurat,Summit,Temple,Procession|Steps,Canoe,Riverbank,Ferry',
 'Brib,Stain,Splotch,Smudg,Fadd,Varnish,Purpl,Mauv,Gild,Forg,Palett,Blotch,Drippl,Tint,Kickback,Gloss,Crims,Magent,Envelop,Lacquer,Ink,Smear,Rins,Splatter|ucar,ia,oso|ucara,ana|ucar Docks,ia Moor|Purple,Faded,Bribed,Runny,Varnished,Stained,Blue-Handed,Overpainted,Guildmaster\'s,Discreet,Unwashed,Glossy,Two-Tone,Mauve|Vat,Brush,Apron,Envelope,Thumb,Bribe,Ledger,Palette,Rag|Guildhall,Dyeworks,Commission,Gallery|Dock,Plank,Mooring,Drip',
 'Cough,Sneeze,Fever,Phlegm,Ague,Itch,Toad,Gnat,Sniffle,Puddle,Squelch,Ooze,Rash,Wart,Damp,Poultice,Midge,Newt,Shiver,Gurgle,Placebo,Drool,Croak,Hiccup|wallow,mire,sump|wallow Hall,mire Hall|wallow Jetty,mire Jetty|Contagious,Feverish,Soggy,Quack\'s,Relapsed,Doubtful,Sweating,Incurable,Damp,Sunken,Itching,Baron\'s,Expired,Bottled|Cure,Leech,Plank,Remedy,Toad,Poultice,Puddle,Symptom|Infirmary,Apothecary,Quarantine,Manor|Jetty,Punt,Ferry,Tollbridge',
 'Pickpock,Barnacl,Swindl,Bilg,Stow,Rumm,Plank,Smuggl,Cutpurs,Crabb,Oyst,Parrot,Bootleg,Rigg,Tangl,Limpet,Flots,Jetsam,Scurv,Knott,Lighter,Pilfer,Contraband,Moonlight|oo,ey,ock|oo Free,ey Free|oo,ey Cove,anchorage|Lighter,Empty,Unlocked,Borrowed,Sunken,Anyone\'s,Pickpocket\'s,Missing,Duty-Free,Leaking,Unattended,Tangled,Friendly,No Questions|Purse,Root,Rope,Oyster,Crab,Hull,Wallet,Knot|Free Port,Tavern,Black Market,Amnesty|Anchor,Cargo,Mooring,Cove,Landing',
 'Rubbl,Grit,Pebbl,Dent,Gravel,Bould,Dust,Shovel,Pickax,Crumbl,Chisel,Landslid,Blunt,Thudd,Backach,Shaft,Clunk,Slag,Stubb,Lump,Hammer,Cavein,Overburd,Wobbl|ak,ar,um|akhold,arak,undeep|ak Gorge,um Gorge|Collapsed,Moved,Borrowed,Blunt,Missing,Hollow,Second-Hand,Subsiding,Dusty,Unstable,Deeper,Stubborn,Misplaced,Uninformed|Mountain,Shovel,Boulder,Tunnel,Pickaxe,Pebble,Shaft,Ledge|Quarry,Hall,Foundation,Cave-In|Gorge,Rapids,Barge,Slipway',
 'Dizzy,Hush,Goat,Nosebleed,Lofty,Chant,Hermit,Aloof,Sermon,Fog,Smug,Abbot,Gong,Vow,Silent,Gust,Pious,Prayer,Vertigo,Humble,Incense,Thinair,Mumble,Ledge|spire,mount,peak|eskar,minster,cloister|esk Ledge,ledge|Silent,Dizzy,Breathless,Complaining,Unanswered,Holier,Windswept,Muttering,Tilting,Smug,Humblest,Echoing,Overheard,Fasting|Prayer,Abbot,Goat,Candle,Cloud,Bell,Hermit,Vow|Cloister,Staircase,Abbey,Choir|Ledge,Rope Bridge,Cataract,Basket',
 'Nobody,Nowhere,Muddle,Mishap,Regret,Detour,Blunder,Oops,Shortcut,Bramble,Squabble,Doubt,Puddle,Bother,Mislaid,Unmapped|ton,wick,ham,ford|bury,market,borough|mouth,haven,quay|Unclaimed,Nobody\'s,Misplaced,Accidental,Unmapped,Disowned,Wrong,Spare,Leftover,Uncollected|Turning,Ditch,Signpost,Village,Field,Shortcut|Town,Market,Junction|Landing,Quay,Beach'
].map(function(s){return s.split('|').map(function(g){return g.split(',')})});
var ERD_KOPF=10*600*300, NEUE=new WeakMap();   // Netzkopf der Erde (weltgen.js ERD_ZELLEN = 10 Byte × 600 × 300 Zellen): Orte, Kanten, Landmassen, Dichte | Namensfassung << 8; dahinter die Orte
// alle Namen einer Kultur für ein Dorf (0), eine Stadt (1) oder einen Hafen (2), gemischt nach Seed
function vorrat(seed,c,g){var K=WITZ[c?c-1:24],L=[],i,j,t,h=mix((seed>>>0)^Math.imul(c*3+g+1,0x9e3779b1)^0x4e32);
 K[0].forEach(function(a){K[1+g].forEach(function(b){if(a.slice(-1)!==b.charAt(0)&&!(/l$/.test(a)&&/^el/.test(b)))L.push(a+b)})});K[4].forEach(function(a){K[5+g].forEach(function(b){if(a!==b)L.push(a+' '+b)})});
 for(i=L.length-1;i>0;i--){h=mix(h+i);j=h%(i+1);t=L[i];L[i]=L[j];L[j]=t}return L}
// Tafel Zelle → neuer Name, einmal je Erde und Kern (dichte Welt rund 10 ms); Welten ohne Vermerk: null
function neueNamen(seed,vk){var B=vk.tab&&vk.tab.buffer;if(!B)return null;var T=NEUE.get(B);if(T!==undefined&&(!T||T.seed===seed))return T&&T.m;
 T=null;if(B.byteLength>=ERD_KOPF+16){var H=new Uint32Array(B,ERD_KOPF,4),n=H[0];if(H[3]>>>8===2&&B.byteLength>=ERD_KOPF+16+n*4){
  var O=new Uint32Array(B,ERD_KOPF+16,n),da=new Set(),fehl=[],V={},r,k;T={seed:seed,m:new Map()};
  for(r=0;r<2;r++)for(k=0;k<n;k++){var a=O[k]>>>24;if((a===2||a===4)!==!r)continue;var z=O[k]&0xffffff,s=alt(seed,z,a,vk);if(da.has(s))fehl.push(k);else da.add(s)}   // Städte zuerst
  fehl.forEach(function(k){var z=O[k]&0xffffff,a=O[k]>>>24,c=kultur(vk,z),g=a>=3?2:a===2?1:0,q=c*3+g,S=V[q]||(V[q]={L:vorrat(seed,c,g),i:0}),s,l;
   do{l=S.L.length;var u=Math.floor(S.i/l);s=S.L[S.i%l];if(u)s=u<=LAGE.length?LAGE[(u-1+S.i)%LAGE.length]+s:s+' '+(u-LAGE.length+1);S.i++}while(da.has(s));   // reicht der Vorrat nicht: Upper, Old …, zuletzt Nummern
   da.add(s);T.m.set(z,s)})}}
 NEUE.set(B,T);return T&&T.m}
// vk (optional, N5b): Völker der Erde; ohne vk oder mit ?n5b=0 der Name aus W1b
function alt(seed,zelle,art,vk){var c=AUS?0:kultur(vk,zelle);return c?kulturName(seed,zelle,art,c):name0(seed,zelle,art)}
function name(seed,zelle,art,vk){if(vk&&!AUS){var m=neueNamen(seed>>>0,vk),s=m&&m.get(zelle);if(s)return s}return alt(seed,zelle,art,vk)}
var ON={name:name,alt:alt,vorrat:vorrat,WITZ:WITZ,name0:name0,kultur:kultur,KLANG:KLANG,AUS:AUS};
if(typeof module!=='undefined'&&module.exports)module.exports=ON;else root.AT3ORTSNAMEN=ON;
})(typeof self!=='undefined'?self:this);
