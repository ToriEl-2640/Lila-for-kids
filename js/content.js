// Structured content records. Add a lesson by adding a record; no UI code changes needed.
// Fields: id, title, emoji, world, minAge (index into AGES), premium, objective, type, reward, license.
export const AGES=[
 {id:'baby',label:'Baby',sub:'0–1 years',emoji:'👶',guide:'Parent-led: sit together, point, and name things.'},
 {id:'1-2',label:'1–2 years',sub:'Toddler',emoji:'🧸',guide:'Short, simple activities. Best with a grown-up.'},
 {id:'2-3',label:'2–3 years',sub:'Little explorer',emoji:'🎈',guide:''},
 {id:'3-4',label:'3–4 years',sub:'Curious learner',emoji:'🎨',guide:''},
 {id:'4-6',label:'4–6 years',sub:'Big learner',emoji:'📚',guide:''}];
export const INTERESTS=[['animals','🐾','Animals'],['music','🎵','Music'],['stories','📖','Stories'],['numbers','🔢','Numbers'],['letters','🔤','Letters'],['nature','🌿','Nature'],['art','🎨','Art'],['games','🧩','Games']];
export const WORLDS={
 garden:{name:"Lila's Learning Garden",char:'lila',color:'#B99AE8',bg:'linear-gradient(#e9dcff,#fff8ef)',blurb:'ABC, numbers, colours, shapes and daily challenges.'},
 nature:{name:"Kito's Nature World",char:'kito',color:'#8fcf8a',bg:'linear-gradient(#d6f0cf,#fff8ef)',blurb:'Animals, plants, weather and outdoor discovery.'},
 lab:{name:"Mina's Discovery Lab",char:'mina',color:'#A9DDF5',bg:'linear-gradient(#d2eefb,#fff8ef)',blurb:'Science, observation and "why?" questions.'},
 music:{name:"Zuri's Music Corner",char:'zuri',color:'#FFE7A3',bg:'linear-gradient(#fff0c4,#fff8ef)',blurb:'Songs, rhythm and creative play.'},
 story:{name:'Story Forest',char:'bunny',color:'#FFB39A',bg:'linear-gradient(#ffe0d2,#fff8ef)',blurb:'Bedtime and adventure stories.'}};

const P=s=>s.split(';').map(x=>{const [e,t,say]=x.split('|');return {e,t,say:say||t}});
const T=(id,title,emoji,world,minAge,premium,objective,items)=>({id,title,emoji,world,minAge,premium,objective,type:'tap-to-learn',reward:1,license:'Original Lila content',items:P(items)});

// Topics using the generic "tap to learn" + "listen and choose" templates.
export const TOPICS=[
 T('colours','Colours','🌈','garden',0,false,'Recognise and name basic colours.',
  '🍎|Red|Red, like an apple;🍊|Orange|Orange, like an orange;🍌|Yellow|Yellow, like a banana;🐸|Green|Green, like a frog;🐳|Blue|Blue, like a whale;🍇|Purple|Purple, like grapes;🌸|Pink|Pink, like a flower;🐻|Brown|Brown, like a bear'),
 T('shapes','Shapes','🔷','garden',1,false,'Name and spot simple shapes.',
  '⚪|Circle|Circle. A ball is a circle;🟦|Square|Square. A window can be a square;🔺|Triangle|Triangle. A slice of pizza is a triangle;▬|Rectangle|Rectangle. A door is a rectangle;⭐|Star|Star. Stars twinkle at night;❤️|Heart|Heart. A heart means love;🥚|Oval|Oval. An egg is an oval'),
 T('opposites','Opposites','↕️','garden',2,false,'Understand pairs of opposite words.',
  '🐘🐭|Big and small|Big and small;🔥🧊|Hot and cold|Hot and cold;⬆️⬇️|Up and down|Up and down;🐇🐢|Fast and slow|Fast and slow;📖📕|Open and closed|Open and closed;😊😢|Happy and sad|Happy and sad;☀️🌙|Day and night|Day and night'),
 T('animals','Animals','🦁','nature',0,false,'Name animals and the sounds they make.',
  '🐄|Cow|Cow. The cow says moo;🐑|Sheep|Sheep. The sheep says baa;🐶|Dog|Dog. The dog says woof;🐱|Cat|Cat. The cat says meow;🦆|Duck|Duck. The duck says quack;🐴|Horse|Horse. The horse says neigh;🦁|Lion|Lion. The lion says roar;🐘|Elephant|Elephant. Elephants have long trunks'),
 T('weather','Weather & Seasons','⛅','nature',1,false,'Describe the weather and the seasons.',
  '☀️|Sunny|Sunny. The sun is shining;🌧️|Rainy|Rainy. Time for puddles;❄️|Snowy|Snowy. Snow is cold and white;💨|Windy|Windy. The wind blows;🌈|Rainbow|Rainbow. Rain and sun make rainbows;🌸|Spring|Spring. Flowers grow;🍂|Autumn|Autumn. Leaves fall down'),
 T('body','My Body','🖐️','garden',0,false,'Name parts of the body.',
  '👀|Eyes|Eyes. We see with our eyes;👂|Ears|Ears. We hear with our ears;👃|Nose|Nose. We smell with our nose;👄|Mouth|Mouth. We eat and talk with our mouth;🖐️|Hands|Hands. We clap with our hands;🦶|Feet|Feet. We walk with our feet'),
 T('food','Fruit & Veg','🥕','nature',0,false,'Name healthy foods.',
  '🍎|Apple|Apple;🍌|Banana|Banana;🍓|Strawberry|Strawberry;🥕|Carrot|Carrot;🥦|Broccoli|Broccoli;🌽|Corn|Corn;🍉|Watermelon|Watermelon'),
 T('days','Days of the Week','📅','garden',3,false,'Learn the order of the days.',
  '1️⃣|Monday|Monday;2️⃣|Tuesday|Tuesday;3️⃣|Wednesday|Wednesday;4️⃣|Thursday|Thursday;5️⃣|Friday|Friday;🎈|Saturday|Saturday;🌤️|Sunday|Sunday'),
 T('habits','Good Habits','🧼','garden',1,false,'Build gentle daily routines and kindness.',
  '🧼|Wash hands|We wash our hands with soap. Scrub, scrub, scrub;🪥|Brush teeth|We brush our teeth in the morning and at night;👕|Get dressed|We can try getting dressed by ourselves;🧸|Tidy toys|We put our toys away together;🤝|Sharing|Sharing makes friends happy;🙏|Please and thank you|Please and thank you are kind words;🔄|Taking turns|We take turns, one by one;💛|Be kind|We can be kind with our words and hands'),
 // Lila Plus (premium) topics
 T('science','Science & Discovery','🔬','lab',2,true,'Observe and explain simple everyday science.',
  '🛟|Float or sink|Some things float on water and some sink. What do you think?;🔦|Light and shadow|When light is blocked, a shadow appears;🌱|Plants grow|Plants need sun, water and time to grow;🧲|Magnets|A magnet can pull some metal things. Ask a grown-up to help;🌗|Day and night|The sun gives us day. The moon shines at night;💧|Water cycle|Rain falls, rivers flow, and the sun lifts water up again'),
 T('feelings','Feelings','💞','garden',1,true,'Name feelings and what helps.',
  '😊|Happy|Happy. A smile feels good;😢|Sad|Sad. A hug can help;😠|Angry|Angry. Take three slow breaths;😨|Scared|Scared. Tell a grown-up you feel scared;😴|Sleepy|Sleepy. Time to rest;🤩|Excited|Excited. Wow!'),
 T('helpers','Community Helpers','🚒','garden',2,true,'Learn who helps in our community.',
  '👩‍⚕️|Doctor|Doctor. Doctors help us stay well;🧑‍🚒|Firefighter|Firefighter. Firefighters keep us safe;🧑‍🍳|Chef|Chef. Chefs cook yummy food;👩‍🏫|Teacher|Teacher. Teachers help us learn;📮|Post carrier|Post carrier. They bring letters;🧑‍🌾|Farmer|Farmer. Farmers grow our food'),
 T('vehicles','Things That Go','🚗','garden',1,true,'Name vehicles and how they move.',
  '🚗|Car|Car. Beep beep;🚌|Bus|Bus. The wheels on the bus go round;🚂|Train|Train. Choo choo;✈️|Aeroplane|Aeroplane. It flies in the sky;🚲|Bicycle|Bicycle. We pedal to make it go;⛵|Boat|Boat. It floats on water;🚜|Tractor|Tractor. It works on the farm'),
 T('ocean','Ocean Friends','🐠','nature',1,true,'Name sea animals.',
  '🐠|Fish|Fish. Fish swim with fins;🐙|Octopus|Octopus. It has eight arms;🐢|Turtle|Turtle. Turtles move slowly;🐬|Dolphin|Dolphin. Dolphins are clever swimmers;🦀|Crab|Crab. Crabs walk sideways;🐳|Whale|Whale. The biggest animal in the sea'),
 T('space','Space Explorers','🪐','lab',3,true,'Meet the sun, moon and planets.',
  '☀️|Sun|The sun is a big, hot star;🌙|Moon|The moon shines at night;🌍|Earth|Earth is our home planet;🪐|Saturn|Saturn has big rings;🚀|Rocket|A rocket goes up into space;⭐|Stars|Stars twinkle far away'),
 T('dinos','Dino Discovery','🦖','nature',2,true,'Meet friendly dinosaurs.',
  '🦖|T. rex|T. rex. A big dinosaur with a big roar;🦕|Long neck|A long-neck dinosaur ate leaves from tall trees;🥚|Dino egg|Baby dinosaurs hatched from eggs;🌿|Dino food|Many dinosaurs ate plants'),
 T('spanish','First Words: Spanish','🌍','garden',2,true,'Hear and say first words in Spanish.',
  '👋|Hola|Hola. That means hello;🙏|Gracias|Gracias. That means thank you;🐶|Perro|Perro. That means dog;🐱|Gato|Gato. That means cat;💧|Agua|Agua. That means water;🌞|Sol|Sol. That means sun'),
 T('calm','Calm Corner','🫧','story',0,true,'Practise slow breathing and settling for sleep.',
  '🫧|Breathe in|Breathe in slowly, like smelling a flower;🌬️|Breathe out|Breathe out slowly, like blowing a bubble;🤗|Big hug|Give yourself a gentle hug;🌙|Goodnight|Close your eyes. Goodnight, little one')];

export const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const LETTER_WORDS={A:['🍎','Apple'],B:['🐻','Bear'],C:['🐱','Cat'],D:['🐶','Dog'],E:['🐘','Elephant'],F:['🐸','Frog'],G:['🍇','Grapes'],H:['🏠','House'],I:['🍦','Ice cream'],J:['🧃','Juice'],K:['🪁','Kite'],L:['🦁','Lion'],M:['🌙','Moon'],N:['🪺','Nest'],O:['🐙','Octopus'],P:['🐧','Penguin'],Q:['👑','Queen'],R:['🌈','Rainbow'],S:['☀️','Sun'],T:['🐢','Turtle'],U:['☂️','Umbrella'],V:['🎻','Violin'],W:['🐳','Whale'],X:['🎹','Xylophone'],Y:['🧶','Yarn'],Z:['🦓','Zebra']};
export const COUNT_ITEMS=['🍎','⭐','🦆','🌸','🐞','🎈','🍓','🐟','🧸','🍪'];

export const BADGES=[
 {id:'explorer',name:'Curious Explorer',emoji:'🧭',how:'Try 3 different activities',test:p=>Object.keys(p.done).length>=3},
 {id:'alphabet',name:'Alphabet Star',emoji:'🔤',how:'Finish 5 letters',test:p=>Object.keys(p.done).filter(k=>k.startsWith('letter-')).length>=5},
 {id:'number',name:'Number Champion',emoji:'🔢',how:'Count 5 numbers',test:p=>Object.keys(p.done).filter(k=>k.startsWith('number-')).length>=5},
 {id:'nature',name:'Nature Friend',emoji:'🌿',how:'Finish the Animals quiz',test:p=>!!p.done['topic-animals']},
 {id:'kind',name:'Kind Heart',emoji:'💛',how:'Finish Good Habits',test:p=>!!p.done['topic-habits']},
 {id:'story',name:'Story Lover',emoji:'📖',how:'Finish 2 stories',test:p=>Object.keys(p.done).filter(k=>k.startsWith('story-')).length>=2},
 {id:'scientist',name:'Little Scientist',emoji:'🔬',how:'Finish Science & Discovery',test:p=>!!p.done['topic-science']},
 {id:'music',name:'Music Explorer',emoji:'🎵',how:'Sing along with a song',test:p=>Object.keys(p.done).some(k=>k.startsWith('song-'))},
 {id:'player',name:'Super Player',emoji:'🎮',how:'Finish 2 games',test:p=>Object.keys(p.done).filter(k=>k.startsWith('game-')).length>=2}];

export const STORIES=[
 {id:'turtle',title:"The Little Turtle's Journey",emoji:'🐢',cat:'Adventure',mins:3,age:1,premium:false,
  desc:'A small turtle takes one slow step at a time.',pages:['Tilly the little turtle woke up by the pond. "Today I will visit the big green hill," she said.','Tilly walked slowly. Step, step, step. A butterfly flew by. "You are slow!" it said. "That is okay," said Tilly.','She climbed the hill one step at a time. Up, up, up. Her legs felt tired, but she kept going.','At the top she saw the whole world. "I did it!" said Tilly. Slow and steady can reach far.']},
 {id:'kindness',title:'Kindness Counts',emoji:'💛',cat:'Friendship',mins:3,age:1,premium:false,
  desc:'One kind thing, then two, then three.',pages:['Lila had one apple. She saw Kito looking hungry. "Would you like to share?" she asked.','Kito smiled. "Thank you!" He helped Mina carry her books. That was two kind things.','Mina said, "Let us tidy up together." Zuri joined in too. Three kind things!','Kindness grows when we share it. Everyone felt warm and happy.']},
 {id:'bunny-bed',title:"Bunny's Bedtime",emoji:'🐰',cat:'Bedtime',mins:2,age:0,premium:false,
  desc:'A gentle goodnight for sleepy heads.',pages:['The sun went down and the sky turned lavender. Bunny yawned a big yawn.','Bunny brushed her teeth. Brush, brush, brush. Then she put on soft pyjamas.','Lila tucked Bunny in. "Goodnight, Bunny," she whispered.','The stars twinkled softly. Goodnight, moon. Goodnight, everyone.']},
 {id:'rainy',title:'Kito and the Rainy Day',emoji:'🌧️',cat:'Animal',mins:4,age:2,premium:true,
  desc:'Kito discovers who loves the rain.',pages:['Pitter patter, it was raining. Kito put on his green boots and went outside.','A frog hopped in a puddle. "Ribbit! I love rainy days," it said.','Kito saw worms, snails and a happy duck. The rain gave them all a drink.','Kito smiled. Rainy days are good for the plants and the animals too.']},
 {id:'shadow',title:"Mina's Shadow Puzzle",emoji:'🔦',cat:'Learning',mins:4,age:2,premium:true,
  desc:'Why does the shadow change size?',pages:['Mina held a torch and a toy rabbit. On the wall, a big shadow appeared. "Why?" she asked.','She moved the rabbit closer to the torch. The shadow grew bigger!','She moved it away. The shadow became small. "Aha!" said Mina.','Mina learned that light and distance change shadows. Asking questions is how we learn.']},
 {id:'drum',title:"Zuri's Rainbow Drum",emoji:'🥁',cat:'Everyday',mins:4,age:2,premium:true,
  desc:'Every colour makes a different sound.',pages:['Zuri found a drum. Boom, boom, boom! "I want to play a rainbow," she said.','Red was loud. Blue was soft. Yellow was quick. Green was slow.','Her friends joined in with shakers and bells. Together it sounded wonderful.','Zuri bowed and everyone clapped. Making music with friends is the best.']}];

export const SONGS=[
 {id:'hello',title:"Lila's Hello Song",emoji:'👋',cat:'Original Lila song',premium:false,lines:['Hello, hello, how are you today?','Hello, hello, come and play!','Clap your hands and wave hello,','Learning is fun, let us go, go, go!']},
 {id:'abc',title:'Alphabet Garden',emoji:'🔤',cat:'Alphabet song',premium:false,lines:['A is for apple, red and round,','B is for bear, making a sound,','C is for cat, soft and sweet,','Keep on singing, tap your feet!']},
 {id:'count',title:'Count With Me',emoji:'🔢',cat:'Counting song',premium:false,lines:['One little star shines in the sky,','Two little birds go flying by,','Three little flowers dance in the breeze,','Four little bees buzz in the trees!']},
 {id:'wash',title:'Wash, Wash, Wash',emoji:'🧼',cat:'Good-habit song',premium:false,lines:['Wash, wash, wash your hands,','Bubbles, bubbles, all over your hands,','Rinse, rinse, rinse them clean,','Now they are the cleanest hands you have seen!']},
 {id:'animals',title:'Animal Parade',emoji:'🐾',cat:'Animal song',premium:true,lines:['The cow goes moo and the sheep goes baa,','The duck goes quack and the lion goes raaa,','Stamp your feet in the animal parade,','Everyone sing, it is a happy day!']},
 {id:'drum',title:"Zuri's Drum Song",emoji:'🥁',cat:'Action song',premium:true,lines:['Boom boom, tap your knees,','Clap clap clap, one two three,','Shake your shoulders, spin around,','Zuri makes a happy sound!']}];

export const VIDEOS=[
 {id:'v-abc',title:'ABC Garden Walk',emoji:'🔤',cat:'ABC'},{id:'v-num',title:'Counting Stars',emoji:'🔢',cat:'Numbers'},
 {id:'v-ani',title:'Kito Meets the Farm',emoji:'🐮',cat:'Animals'},{id:'v-hab',title:'Brush Brush Brush',emoji:'🪥',cat:'Good habits'}];

export const CHALLENGES=[
 {t:'Find five animals!',e:'🐾',to:'/game/odd'},{t:'Count three stars!',e:'⭐',to:'/number/3'},
 {t:'Match the pairs!',e:'🃏',to:'/game/memory'},{t:'Find the letter A!',e:'🔤',to:'/letter/A'},
 {t:'Sort the colours!',e:'🌈',to:'/game/sort'},{t:'Take a quiz!',e:'❓',to:'/game/quiz'},{t:'Listen to a story!',e:'📖',to:'/story/kindness'}];

export const FRIENDS=[
 {id:'lila',name:'Lila',role:'Curious & Kind',world:'garden',tag:'Learn with Lila'},
 {id:'kito',name:'Kito',role:'Nature Explorer',world:'nature',tag:'Explore nature with Kito'},
 {id:'mina',name:'Mina',role:'Little Scientist',world:'lab',tag:'Discover science with Mina'},
 {id:'zuri',name:'Zuri',role:'Music & Dance',world:'music',tag:'Sing with Zuri'}];
