/* Everything PAM, the base computer, says. One global: LINES. The rules for when are in js/game/voice.js.
   To add a line, put it in a list. To add an occasion, add a list here and call VOICE.say('its name') where it happens.
   Each list is shuffled and used up before a line comes round again. Keep lines short, dry and kind, with no names or
   numbers that change, so that every one can be recorded. The computer teases, but it is on your side.
   Her name is PAM, Personal Aquatic Manager (Tyler, Dec 27 2026).
   Her voice (Tyler's pick, Dec 28 2026): a warm Englishwoman with a light computer sound. One sentence a thought: a pause follows each.
   After changing lines run tools/record-voice.py, which records the new ones into voice/. Until then the computer's own voice says them.
   FRIENDLY (Tyler, Dec 27 2026: "make PAM sound more friendly, and talk way less often"): she likes you and is glad you are here. She jokes about
   herself, the crab or the old office, never at your expense. A warning is calm, says what helps, and trusts you to do it.
   RULE (Tyler, Dec 26 2026): it must never sound like the computer in Subnautica. That one is cold, formal and reports facts.
   Ours is a person with a dry sense of humor who happens to be a building: it has opinions, feelings about crabs, and no arms.
   So never "welcome aboard" or "captain", not even as a joke (Tyler asked twice), and no "warning", "detecting" or "oxygen" as an opening, no survival tips.
   Tyler asked for air warnings at 30, 10 and 5 seconds and wrote the first ones (Dec 27 2026; no word before 30, Dec 28): the first two say the time first, then stay in character.
   A warning says what is wrong and what helps in everyday words, then makes the joke. */
const LINES={
/* coming home */
enter:[
  'Welcome home. You have zero meetings today. I checked twice, because it makes me happy.',
  'Oh good, it\'s you. I was hoping it was you.',
  'Welcome home. No messages, no missed calls. Just us and the fish.',
  'Hello, you. I kept everything dry while you were out.',
  'You\'re back. The place feels better with you in it.',
  'Welcome home. Put your feet up. Nobody here needs a status report.',
  'There you are. I told the crab you\'d be back.',
  'Welcome in. I\'d give you a hug, but I\'m mostly walls. Consider yourself surrounded.',
  'Welcome home. Today\'s forecast is water, with a good chance of snacks.',
  'Hello again. I practiced a warm greeting all morning. This is it.'
],
long:[
  'There you are. I missed you. The crab missed you too, in his way.',
  'Welcome back. That was a long trip. Sit down, have a drink, and tell me everything.'
],
night:[
  'You\'re up late. Sleep in tomorrow. There\'s no alarm clock for miles.',
  'Good evening. It\'s lovely and quiet down here tonight.'
],
nightdive:[ // Tyler's own words
  'Going on a night dive on your first day out of office? You really have gone off the deep end.'
],
gasp:[
  'Easy, you made it. Take a nice deep breath. There\'s plenty in here.',
  'That was a close one. I\'m very glad you\'re back. Let\'s turn around a little sooner next time.'
],
dark:[
  'Welcome home. Mind your step, the power is out. I\'m here, I\'m just hard to see.'
],
pod:[
  'Welcome back. It\'s a small pod, but it\'s our small pod.',
  'Back safe and sound. I kept your seat for you. It\'s the only seat.'
],
boat:[
  'Welcome back. The kettle and I were just talking about you. All good things.',
  'Good to see you up here. Grab a towel and dry off.',
  'You\'re back at the surface. The gulls say hello. Well, they say something.'
],
startboat:[
  'Hello, this is Pam, your Personal Aquatic Manager. Nice to meet you.'
],
start:[
  'Good morning, and welcome to your new home. No boss, no meetings, great view. I\'m Pam, and I\'ll help wherever I can.'
],
/* warnings: useful first, funny second */
air60:[
  'One minute of oxygen remaining. Head to the surface, or somewhere with oxygen.'
],
air:[ // her everyday voice: alarmed was too much and very relaxed too little (Tyler, Jan 1 2027); only the last warning may sound alarmed. No jokes about work
  'Thirty seconds of oxygen. Up is a lovely direction.',
  'Thirty seconds of oxygen. Whatever you\'re looking at, it\'ll wait.',
  'Thirty seconds of oxygen. Let\'s head up.',
  'Thirty seconds of oxygen. Time to go up for air.'
],
airlast:[
  'Ten seconds remaining.'
],
airend:[
  'Shall I prepare for your funeral?'
],
iron:[
  'Ten iron already? And you couldn\'t make ten slides for Jerry. You\'ve now done more today than the whole marketing department.'
],
seam:[
  'I can hear a seam coming loose. You have about a minute, so don\'t panic. Just tighten it up.',
  'One of the walls needs a little help. Could you tighten it, please?'
],
leak:[
  'We have a leak. Don\'t worry, it\'s fixable. Bring a patch, and I\'ll run the pumps.',
  'Some of the ocean got in. It happens to the best of us. A patch will sort it out.'
],
patched:[
  'Leak patched. Lovely work. I\'ll pump the rest out.',
  'Nicely done. The ocean is outside again, where we like it.'
],
fusewarn:[
  'A fuse box is throwing sparks. Please go and reset it. You\'ve got this.',
  'The lights are flickering. That\'s the fuse box, asking for a hand.'
],
fuse:[
  'The fuse blew, so it\'s a bit dark. Reset the fuse box, and we\'ll be fine.'
],
currentwarn:[
  'A strong current is on its way. Come inside, or hide behind something big. It pushes harder than you can swim.'
],
stormwarn:[
  'The pressure is dropping, and the fish have all left. That means a storm. Let\'s get you home.',
  'A storm is on its way. The sharks have gone deeper already, and they\'re rarely wrong.'
],
storm:[
  'Here it is. It\'s dark, cold and loud out there, so I\'d stay in. We\'re perfectly safe.',
  'That\'s the storm. The whole sea is rocking back and forth, and we\'re bolted down. Good choice, us.'
],
stormout:[
  'Here it is. The water\'s dark and freezing, and it\'ll throw you about. Get inside, please.'
],
stormpower:[
  'No sun means no solar. We\'re living on the batteries until this passes.'
],
stormover:[
  'That\'s the worst of it. Give the water a minute to clear.',
  'It\'s moving on. You can breathe out now. Then in again, please.'
],
stormfind:[
  'The storm moved a lot of sand. Something old is sticking out of it, not far from here.'
],
mended:[
  'All fixed. You\'re good at this.',
  'Working again. Thank you. The whole base feels better.'
],
battery:[
  'The batteries are nearly empty, so the lights will go out in about a minute. A bit more power would fix that.'
],
blackout:[
  'You passed out, so I reeled you in. You\'re safe. Take a minute.',
  'Hello, you\'re all right. You ran out of air, so I brought you home.'
],
waterlow:[
  'The water filter has stopped, and its tank is nearly empty. It needs power to make more.'
],
thirsty:[
  'You\'re getting thirsty. Make sure to get something to drink soon.'
],
hungry:[
  'That was either your stomach or a whale. Let\'s get you some food.',
  'You\'re getting hungry. You should probably eat something soon.'
],
hungrybread:[
  'That was either your stomach or a whale. Eat your loaf of bread. There are sea grapes outside too, until we grow our own food.'
],
hungrygrapes:[
  'You sound hungry. There are sea grapes on the reef outside. They\'ll keep you going until we grow our own food.'
],
nopower:[
  'The power is out. Don\'t worry. Build a little more of it, and the lights will come back.',
  'We\'re out of power. I\'m on my own little battery, and I\'m fine. Let\'s build a bit more.'
],
power:[
  'Power is back. Hello, lights.'
],
thin:[
  'This base is getting short of oxygen. One more generator, and everyone can breathe easy.',
  'We have more people than air at the moment. Another oxygen generator would do it.'
],
nofood:[
  'Your colonists are hungry, and the shelves are empty. Let\'s get something growing.'
],
/* things that happen */
colonists:[
  'Congratulations! Our first colonists have arrived.'
],
join:[
  'Somebody new has moved in. They picked us. I\'m very flattered.'
],
station:[
  'We have a train station. The best commute in the world, and nobody has to go to work.'
],
train:[
  'Here we go. Sit back and enjoy the fish.'
],
dock:[
  'The sub dock is open. Now the submarines have a home too.'
],
mine:[
  'The mine is running. It does the digging now, so you can put your feet up.'
],
alive:[
  'Congratulations! This base makes its own air, water and food. You are now self-sustainable.'
],
ripe:[
  'Something in the garden is ready to pick. It smells wonderful. I assume.'
],
sub:[
  'Your new submarine is ready. She\'s a beauty. Have fun out there.'
],
subdeep:[ // once for each kind of sub with a limit (js/game/subs.js)
  'Careful, this sub can\'t go much deeper. It won\'t break, but it will float back up if you push it.'
],
/* the first goals (js/game/guide.js). Tyler picked or wrote these: goal and the step's name */
moveit:[
  'If you don\'t like where something is, pick it up and move it.'
],
map:[
  'By the way, press M to open your map. It fills in as you explore.'
],
maptouch:[
  'By the way, the map button opens your map. It fills in as you explore.'
],
waypoint:[
  'You can put a waypoint on your map. Click the spot you want, and I\'ll show you the way there.'
],
waypointtouch:[
  'You can put a waypoint on your map. Tap the spot you want, and I\'ll show you the way there.'
],
coldzone:[
  'The water is colder here. Keep an eye on your warmth meter. When it runs low, swim back to the boat or a heated room.'
],
signal:[
  'There\'s a beacon out past the sand, and it has been calling for a very long time. Go and have a look. It might be a clue about Atlantis.'
],
// the survival rules: warmth, the first night, sharks that guard something, the fish trap and passing out
// the first time the water at home gets to you, before there is a wetsuit
chilly:[
  'See your warmth, up at the top? It\'s going down a little. The sea does that. A wetsuit from the workshop would keep you warm.'
],
cold:[
  'You\'re getting cold. Warm up on the boat, in a heated room, or beside a hot vent.',
  'That water is colder than it looks. Time for the boat, or a room with a heater.',
  'I felt that shiver from here. Come back to the boat or a heated room, and warm up.'
],
colder:[
  'You\'re very cold now. Please, get to the boat or a heated room.',
  'This is my serious voice. The boat, or a heated room. Right now, please.'
],
// the same two with your camp close by
coldcamp:[
  'You\'re getting cold. Your camp is close. Pop inside and warm up.'
],
coldercamp:[
  'You\'re very cold now. Please, get back to your camp and warm up.'
],
// the same two at the carrier, with the lava next door
coldlava:[
  'You\'re getting cold. The water over the lava is lovely and warm. Go and float there for a bit, then come back to the ship.'
],
colderlava:[
  'You\'re very cold now. Please, swim over to the lava and warm up.'
],
warmed:[
  'There we go. Nice and warm again.',
  'Much better. I was about to make you a scarf, and I have no arms.'
],
dusk:[
  'The sun goes down soon, and it\'s dark before nine. Nights out here are cold, and that\'s dangerous without the right gear. So keep an eye on the time.'
],
shark:[
  'Careful. That shark wants some space. Keep well away from it, and it\'ll leave you alone.',
  'That one is grumpy. I know the type, I\'ve read your office emails. Give it some room.'
],
sharkbump:[
  'Ouch. It bit you. Only a nip, by shark standards. Swim off a little way, and it\'ll forget all about you.'
],
trapfull:[
  'There\'s something in the fish trap. I\'d go and look, but I\'m attached to the building.',
  'The trap has caught something. I think that\'s dinner sorted.'
],
pony:[
  'You\'re on your spare tank now. Somebody planned ahead. Let\'s head up while it lasts.'
],
// a base with more rooms than its heaters can take (chillyBase in js/game/warm.js)
chillybase:[
  'It\'s getting a bit chilly in here. One heater is enough for about five rooms, and we have more than that now. We need another one.'
],
heatoff:[
  'No power means no heating, either. It\'ll get chilly in here, so let\'s get everything running again.'
],
hurt:[
  'You\'ve taken a few knocks. Use a first aid kit, and go gently for a while.'
],
fainted:[
  'Hello, you. You passed out, so now you\'re back in bed. You\'re all right. Only the crab and I know.'
],
dropped:[
  'You passed out, so I brought you home. Your things are still out there, right where you dropped them. I\'ve marked the spot for you.'
],
gotback:[
  'That\'s everything back. I told the fish not to touch it.'
],
goalcut:[
  'Right, let\'s build a base. First we need to gather materials. Ten each of iron, sand and copper, and your multitool does the hard part. Keep an eye on your oxygen. The surface refills it for free. I don\'t have a desk for you, or a laptop...I guess that\'s what you wanted, right?'
],
goalcrate:[
  'Go and open the supply crate, at the back of the boat. It has everything you need to get started. And a loaf of bread.'
],
goaldeck:[
  'Now for the good part. Hop in, off the back of the boat.'
],
goalbuilder:[
  'That\'s plenty to start with. Head back up to the boat, and make yourself a builder at the workshop. It\'s the bench on deck, next to the cabin door.'
],
goalfins:[
  'Next, swim fins and a wetsuit. Both need kelp, that\'s the tall plant waving at you. Pick enough for the two of them, and bring it back to the workshop. You won\'t need a form for it.'
],
goaltank:[
  'Your air tank is on the small side. No judgement. Make a bigger one at the workshop, and you can stay down a good deal longer.'
],
goalroom:[
  'You have everything you need. Take out your builder and choose a room. Any size you like, it\'s your home, and nobody has to approve it.'
],
goalroom2:[
  'Time for a place of your own. Take out your builder, and pick the dome. It\'s your home, and nobody has to approve it.'
],
goalwindow:[
  'A whole ocean out there, and no view. Pick a window in your builder, and put it on any wall. It\'s basically a corner office.'
],
windows:[
  'Remember, you don\'t have to live in a dark and depressing pod. Add some windows!'
],
goalfountain:[
  'The water is ready. It just has nowhere to come out. Put a drinking fountain inside, and have a drink on me.'
],
goalraft2:[
  'We\'re using more power than we used to. One more solar panel should do it. The sun works for free, and never asks for a raise.'
],
goalstore2:[
  'And a second battery to go with it. More sun by day, more power by night.'
],
goalfridge:[
  'You have a kitchen, so now you need a fridge. Put one next to it. All our food goes in there, and the kitchen only does the cooking. It needs a little power to stay cold.'
],
goalcanteen:[
  'Next, a canteen. Tables, chairs, and no birthday cake for people you\'ve never met. Once it stands, you can fill your water bottles at the sink.'
],
goalruinslate:[
  'There are ruins nearby, and I\'d love for you to have a look. But it\'s late, and the cold comes with the dark. Get some sleep, and go in the morning.'
],
goalmorning:[
  'Good morning. A fine day to see those ruins. Bring some food and water, and be back before dark.'
],
goalscooterstorm:[
  'You have the plans for a Commuter. And there\'s a storm coming, so get home first. You can build it at your workbench while the weather gets it out of its system.'
],
goaldoor:[
  'Lovely room. No way in, though. Pick a hatch in your builder and put it on one of the walls.'
],
goaloxygen:[
  'Lights are on. Now for something to breathe. Build an oxygen generator in the room or right beside it, and your base will fill your whole tank.'
],
goalwater:[
  'Next, a water filter. Clean water for you, and your plants will like it too.'
],
goalfood:[
  'Time to grow some lunch. Build a farm dome. It\'s a greenhouse, only wetter on the outside.'
],
goalplots:[
  'An empty greenhouse. It has potential. Place a plot in it, wherever you like, and then we can talk about seeds.'
],
goalplant:[
  'Fresh soil, and nothing in it yet. Plant some corn or wheat first. You\'ll thank me when there\'s bread.'
],
// the same steps with the survival rules (guide.js picks the one that ends in 2)
goalplots2:[
  'Time to grow something. Place two plots in the new dome. One for wheat, and one for tomatoes.'
],
goalplant2:[
  'Fresh soil, and nothing in it yet. Tomatoes and wheat will do nicely. A raw tomato is a snack. Soup is a plan.'
],
goalcook2:[
  'You can live on raw tomatoes, in theory. Please don\'t. Take what you picked to a kitchen and make something hot. It\'s cold out there.'
],
goalpack2:[
  'The base can manage without you for a bit. Don\'t take it personally. Fill your bottles at the sink, pack something warm, and let\'s see what\'s out there.'
],
goalbench:[
  'All this swimming back to the boat. Build a workbench in here, and you can work from home. And I mean full time. Not one of those hybrid situations, where you\'re on site four days a week.'
],
goallight:[
  'Now make a flashlight at your workbench. It gets very dark down here. It comes on by itself, and you can turn it off and on with the L key.'
],
goalreb:[
  'One more thing for your kit. A rebreather makes your air last longer. You\'ll want a little more kelp for it.'
],
goalpick:[
  'Something in the dome is ripe. Pick it yourself, it tastes better that way. So I\'m told.'
],
goalhome:[
  'That\'s a very good find. Bring it home, and let\'s have a proper look at it together.'
],
goalopen:[
  'Look at this place. Air, food, and room to spare. I love our little chats, but I think it\'s time we got you some help.'
],
goaljoin:[
  'The machines are doing the digging now. Let\'s give this place some room.'
],
goalbeds:[
  'Nobody moves in without a bed. Fair enough, really. Put a few beds in your rooms, one for each person.'
],
goalmore:[
  'One day, somebody is going to want to live here. They\'ll want a bed.'
],
// with the survival rules people are up to you: offered once, after the carrier (Tyler, Jan 1 2027)
company:[
  'You\'ve built all of this on your own. You can keep going solo, or invite some people to live here. If you\'d like company, build an arrivals dock. If not, I won\'t mention it again.'
],
goalfeed:[ // once the dock stands. True: GUIDE, company
  'Before anyone moves in, let\'s grow enough food for them. One full grow plot feeds three people, with some to spare.'
],
goaldock:[
  'Now build an arrivals dock near your base. People come down to it in a diving bell. It\'s much nicer than it sounds.'
],
goalpeople:[
  'When the base is ready, people will ask to move in. You decide who gets a yes. No interviews, no HR, just you.'
],
goalstore:[
  'Let\'s build a warehouse. A small one holds seventy-five more of each resource, and it stores whatever our mines dig up.'
],
goalpower:[
  'We have a room. It\'s dark, and there\'s nothing to breathe, but it\'s ours. Let\'s get it some power. A turbine will do it, or solar with a battery for the nights.'
],
goalmine:[
  'You\'re still gathering everything by hand. Place a mine on the iron deposit, and make sure it\'s connected to power. If it\'s too far away, place power pylons to connect the grid.'
],
minewire:[ // a mine no cable reaches, each time you place one
  'That mine isn\'t connected to our power yet. Place power pylons between it and the base, and it\'ll start digging.'
],
minesalso:[ // once the first one stands
  'You can also place mines on copper and sand nodes.'
],
/* the first steps of running a base, each said once (js/game/settle.js) */
sidelook:[
  'We have colonists now. Press T to see how the base is doing. If a tube is filled above the gold line, we make enough. If it isn\'t, I\'ve written down what to build.'
],
sidejobs:[
  'You can give people jobs on that same page. Start with farming. Anyone you leave out helps wherever they\'re needed, which is more than I can say for your old office.'
],
sideeat:[
  'They\'d love somewhere to eat together. A canteen would do it. At the moment it\'s all rather picnic.'
],
sidewash:[
  'Could we get them a bathroom? I have no nose, and I\'m still asking.'
],
sidefun:[
  'Everyone has a bed and a job. Now they need some fun. A bar or a gym would cheer the whole place up.'
],
sideshop:[
  'We could open a shop. It gives people something nice to look forward to, and they pay with things they find.'
],
sidekeep:[
  'A shop needs somebody behind the counter. Press T and put someone on shopkeeping.'
],
movein:[ // the first time somebody asks to live here: where to look (Tyler, Jan 2 2027)
  'Somebody would like to live here. Press T to meet them, or open your inventory and choose People. I\'ve made the button at the top right glow. I\'m not subtle.'
],
moveintouch:[
  'Somebody would like to live here. Tap the glowing people button at the top right to meet them. I\'m not subtle.'
],
goaljobs:[
  'Your first people have moved in. Press T to choose who does what. Congratulations, you\'re management now. Be better than Jerry.'
],
goaljobstouch:[
  'Your first people have moved in. Tap the people button to choose who does what. Congratulations, you\'re management now. Be better than Jerry.'
],
goalpowersun:[
  'We have a room. It\'s dark, and there\'s nothing to breathe, but it\'s ours. Let\'s get it some power. Build a solar panel, and a battery for the nights.'
],
goalnight:[
  'One solar panel won\'t get us through the night. Build another one, and a battery to keep what it makes. The sun has terrible working hours.'
],
goalheat:[
  'It gets cold down here in the evening. Build a heater, and put it anywhere you like. One is enough for about five rooms.'
],
goaltide:[
  'Time for some clean water. Build a water filter outside, on the sand. It does its work out there, and sends the water in to us.'
],
goalsink:[
  'The water is ready. It just has nowhere to come out. Put a sink inside, and have a drink on me.'
],
goalsleep:[
  'Somewhere to sleep would be nice. Build a bed, and put it inside. You\'ll want it before it gets dark.'
],
goaltrap:[
  'I\'ve been thinking about dinner. Build a fish trap, and put some kelp in it as bait. No spears, no chasing. The fish come to us.'
],
goalaid:[
  'Just in case, let\'s have a first aid station. It makes first aid kits out of kelp. I hope we never need it.'
],
goalfins2:[
  'See your warmth, up at the top? The sea is slowly cooling you down. A wetsuit fixes that, and swim fins make you faster. Both need kelp, the tall plant that\'s lit up. Pick twelve, and bring them to the workshop.'
],
goalsuit1:[
  'Now the wetsuit, at the same workshop. Then the cold is the ocean\'s problem.'
],
goalwear:[
  'They won\'t do much in your backpack. Open your inventory, and put on your wetsuit and your fins. I\'ll look at the seagulls.'
],
goalbed:[
  'It\'s getting dark, and a bit cold. That\'s enough for one day. Go to bed, and I\'ll keep an eye on things.'
],
goaltown:[
  'This is starting to feel like a little town. Let\'s help it grow.'
],
goaltower:[
  'You brought back plans for a tower. Up until now, we\'ve only gone sideways. Build your first floor, then put another on top. I\'d like a view.'
],
goalroomy:[
  'Before we grow anything, let\'s add a second dome, and join the two with a corridor. You don\'t want tomatoes growing next to your bed.'
],
goalspare:[
  'A tip before it gets dark. Solar stops working at night, like everyone sensible. Build enough batteries to get us through to morning.'
],
goalair:[
  'Everyone who lives here breathes. All day long. It\'s relentless. Make sure we make enough oxygen before more of them move in.'
],
goalcook:[
  'Raw corn is a snack. Grilled corn is a decision. Take what you picked to a kitchen and make yourself a proper meal.'
],
goalpack:[
  'The base can manage without you for a bit. Don\'t take it personally. Fill your bottles at the water filter, pack something to eat, and let\'s see what\'s out there.'
],
goalbath:[
  'Your people have a small request. They would love a shower. Build them a bathroom, would you? They\'re being terribly polite about it.'
],
goaleat:[
  'Everyone is eating wherever they happen to be, like it\'s a working lunch. We left all that behind. Give them a place to sit down and eat together.'
],
goalback:[
  'Look at this place. It can look after itself for a while. So go back to the galleon, and find the rest of what\'s down there. I\'ll keep the lights on.'
],
goalruins:[
  'There are ruins nearby. Very old, very quiet, no homeowners association. Bring some food and water. It\'s close, so don\'t worry too much. Just be back before dark.'
],
goalscooter:[
  'You found the plans for a scooter. Better than a company vehicle, although remember that time Sandra fell out of the golf cart at the company outing? Good times...anyway...back to work.'
],
// with the survival rules (Tyler, Dec 31 2026): a hum, not a clue about Atlantis
signalhum:[
  'I\'m detecting a strange hum. It\'s coming from a shipwreck nearby, and I think you should check it out. Remember to bring food and water, and don\'t stay out too late in the cold.'
],
signalride:[
  'Now that you have wheels, sort of, there\'s a beacon out past the sand, calling to nobody. Go and have a look. It might be a clue about Atlantis.'
],
goalsilk:[
  'Right, new plans. We can build a Tadpole, a small submarine. It needs kelp silk first, and there\'s none of it round here. Head for the Tall Kelp, and look for the golden ones.'
],
goalsilkminnow:[ // the same two for games where the Minnow is the first sub
  'Right, new plans. We can build the Minnow, a proper submarine. It needs kelp silk first, so head for the Tall Kelp, and look for the golden ones.'
],
goalminnow:[
  'That\'s the silk sorted. Build a sub dock, and then the Minnow. It carries four times what you can, and it never complains about its back.'
],
silkhome:[ // once, when you come near home with silk on you
  'Welcome back. Put that silk in a warehouse, and then we can build with it.'
],
oldplace:[ // once at home, after Ada talked about them: the second goal of js/game/secrets.js
  'Ada\'s right about those old places. They\'re all over the map, and most of them are hiding a plan for furniture. I\'ve marked one that\'s easy to reach. No rush, it isn\'t going anywhere.'
],
oldplacealone:[ // the same, in a game that is past Ada's word about them
  'Those strange old places you keep passing? They\'re all over the map, and most of them are hiding a plan for furniture. I\'ve marked one that\'s easy to reach. Have a proper look around, and touch things.'
],
planfound:[ // the first one
  'A furniture plan! Somebody hid that a very long time ago. There are more of them out there, and your journal keeps count.'
],
athome:[ // once, a few minutes after you come home from the second landmark
  'You know, you don\'t have to be out exploring all the time. We came here to build up a base too, and those wrecks aren\'t going anywhere.'
],
goaltadpole:[
  'That\'s the silk sorted. Build a sub dock, and make yourself a Tadpole. It carries twice what you can, and it never complains about its back.'
],
goalcarrier:[
  'Remember that other strange hum Ada told you about? I\'ve put it on your map. It\'s big, deep, and cold. Take food, water, and a camp to warm up in.'
],
/* the Magpie: arriving, the first of the ten finds, and the last (parts… is said by js/game/tech.js) */
goalrelic:[
  'A pirate galleon. Of course it is. Have a look around the ship, and see if you can find any ancient technology or blueprints.'
],
partsfirst:[
  'That\'s no pirate treasure. It\'s an ancient artifact, much older than the ship. The Lost Cities Society will want to see this. They\'re scientists who look for drowned cities, on a boat far out at sea. Bring them all ten, and they\'ll trade you blueprints for new technology.'
],
partsall:[
  'That\'s all ten. I\'m so impressed. Take them to the Lost Cities Society. I\'ve marked their boat, and it\'s a very long way out. So stop at home first. Eat, drink, fill your tank, and leave in the morning.'
],
/* her story, Tyler's own words (Dec 29 2026): change nothing here without asking. Told by js/lore.js, set up in js/game/galleon.js: swimming in, the two
   books of the captain's log (the same words are in js/galleon.js), and then the humming, which leads to the relic */
magpie:[
  'Wow. This ship has seen better days.'
],
// the storm is something you work out: after 5 artifacts and after 8 (Tyler, Dec 31 2026)
magpiestorm:[
  'Look at all this damage. It looks like it got hit by a storm.'
],
magpiesouls:[
  'Do you think any of them made it after the storm? There\'s no one left down here.'
],
// said before she reads the first of the two logs (Tyler, Jan 1 2027)
magpiefound:[
  'Check this out. It\'s from the captain\'s log.'
],
magpielog1:[
  'We found a treasure hidden in a cave in Crete, and a mysterious artifact with it. I have never seen anything like it. It just won\'t stop humming.'
],
magpielog2:[
  'We\'ve lost five men to disease, and we\'re limping home. Bad luck has followed us ever since we found that artifact. I have to go. There\'s a monster storm coming.'
],
magpiehum:[
  'That story will keep me up at night. Do you hear something? Humming?'
],
/* the aircraft carrier's story (Tyler's, Dec 29 2026: 6 and 7 are Tyler's own words, so don't change them without asking). When each is said: the end of
   js/game/carrier.js. fleetlog has the same words as the find in js/carrier.js */
fleet1:[
  '1943. The Allies were getting ready to land in Sicily, and this ship was part of the fleet.'
],
fleet2:[
  'The fleet picked up a strange humming noise. The admiral thought it was a hidden base, where Italian and German submarines set out to hunt Allied ships.'
],
fleet3:[
  'But when they got there, there was no base. Just humming, off the coast of North Africa. So they sent a team ashore.'
],
fleet4:[
  'In the ruins of an ancient city, the team found an artifact. They brought it back, and soon the whole crew was complaining about the humming. The admiral demanded to see it. Then they locked it away in here, all on its own.'
],
fleet5:[
  'That night the Luftwaffe came, and a submarine with them. The ship went down, and she took the artifact to the bottom with her.'
],
fleet6:[
  'All of these lives lost. Do you think they ever stood a chance? The humming gave away the location of the whole fleet.'
],
fleet7:[
  'A pirate ship lost to a storm. A fleet exposed at sea. Do you think we\'re next?'
],
// said before she reads the admiral's log (Tyler, Jan 2 2027)
fleetfound:[
  'I\'ve found another entry. This one is from the admiral\'s log.'
],
fleetlog:[
  'Had the thing brought to me at last. The men can\'t sleep for the humming. I\'ve ordered it locked in the cold room, away from everyone. If we can hear it through four decks of steel, I\'d like to know who else can.'
],
/* the relic from the galleon: taking it, and what the workbench makes of it */
relic:[
  'That hum has been going for a very long time. You\'re the first one to pick up. Nicely done.'
],
// Atlantis comes up out of the sand (js/game/veil.js). In the scene, so at most 8 seconds
atlantisrises:[
  'Is that... oh. Oh! It\'s Atlantis! It\'s actually Atlantis! I\'m a computer, I don\'t get excited. I am so excited!'
],
relichome:[
  'Your relic makes light forever, for free. Please don\'t tell the turbine. The turbine is sensitive.'
],
whale:[
  'Check out that whale. Sounds kind of like Barb from accounting after too many beers.'
],
/* now and then, while you are inside */
idle:[
  'Somewhere up there, it\'s a Monday. Not down here.',
  'Fun fact. You haven\'t been in a meeting since you moved here. I\'m so happy for you.',
  'A fish looked in the window. I waved. In my own way.',
  'You\'re doing really well, by the way. I don\'t think anybody said that at your old job.',
  'I wrote a little poem about bolts. It\'s about you, really. You hold this place together.',
  'I tried to order us a pizza. The driver had questions.',
  'The crab outside waved at me today. It may have been a threat, but I\'m choosing waved.'
]
};
// two names for the same step
LINES.goalbed2=LINES.goalsleep;
LINES.goalsecond=LINES.goalroomy;

/* What people say out loud in the opening at the office (js/game/intro.js). Recorded by the same script, each with a voice of their own
   (WHO in tools/record-voice.py). Change a line here and record it again; the words on screen follow by themselves.
   Politically neutral, and nobody real: the joke is always on the company, or on Jerry. */
const OFFICETALK={
jerry:{
  hey:'Hey, got a sec? Wanted to connect real quick.',
  deck:'So, your presentation. It was alright... but you didn\'t really capture what I was thinking.',
  cut:'Now, we\'re a family here. And after a lot of soul searching, the family is going to restructure.',
  pay:'You get two weeks of severance. They said one, but I fought for you. For almost a minute.',
  train:'But first, you\'ll train your replacement for a couple of months. It\'s a huge growth opportunity. For them.',
  bye:'Great talk. My door is always open.',
  shut:'I\'m in a meeting, can we talk in a bit?',
  oh:'What\'s going on? Keep it down, I\'m on a call with Karen from HR.',
  who:'Wait wait, we need you to train your replacement, keep your voice down!',
  sea:'Don\'t talk to me like that!',
  last:'So, is that a no on the presentation?'
},
nora:{
  quit:'Fourteen versions. I would have quit at three.',
  bye:'Send me a postcard!'
},
teller:{
  all:'All of it? Oh! Are you buying a house?',
  boat:'Honestly? Smarter.',
  fee:'There\'s a four dollar withdrawal fee. And a nine dollar fee for leaving with it.'
},
/* Ada, on the boat of the Lost Cities Society (js/game/society.js). Short, because Tyler cut the letters they used to send: "its too wordy" (Jan 1 2027).
   meet, then deal: the first visit. some, none, more: you come with a few, with nothing, or there is nothing left to bring. A pack is handed in with the
   landmark's own line and then next…: where to go after it */
ada:{
  meet:'You made it! Oh, I\'m so happy to see you. I\'m Ada, from the Lost Cities Society. We look for cities the sea took, and we think Atlantis is one of them.',
  deal:'Bring me any ancient artifacts you find, and I\'ll trade you blueprints for them.',
  some:'Ooh, that is old. Find me the rest of them, and the blueprints are yours.',
  none:'Hello again! Nothing old for me yet? No hurry. It\'s been waiting for three thousand years.',
  late:'It\'s late, and you\'re a long way from home. Take the guest bunk. I only snore in Latin.',
  more:'Hello again! Your artifacts are on the shelf inside. I say good morning to them.',
  galleon:'All ten! You found all ten! No pirate ever made these. I won\'t sleep for a week. Here are your blueprints.',
  wreck:'Ten more! Two of our professors stopped speaking over the last ones. Here are your blueprints.',
  atlantis:'Twenty artifacts, from Atlantis. I need to sit down. Here, take the blueprints. Take all of them.',
  harbor:'You found the harbor! These are wonderful. Here are your blueprints.',
  babylon:'Cuttings from the Hanging Gardens, and they\'re still alive! Here are your blueprints.',
  cave:'These glow all by themselves. I\'m keeping one as a night light. Here are your blueprints.',
  nextwreck:'And when your base is ready, there\'s another strange hum, far out on the sand. We\'ve been trying to get somebody to look into it for years.',
  nextring:'Do you hear that? They\'re humming. Five notes, and something far out in the east hums them back. It\'s on your map.',
  nextatlantis:'And we know where Atlantis is. It\'s real, and it\'s on your map. You quit your job for this. Go!',
  nextharbor:'Everyone who moved to Atlantis sailed from the same harbor. I\'ve put it on your map.',
  nextbabylon:'Here\'s an odd one. An old bill, for two hundred palm trees, shipped to a garden on a mountain. It\'s on your map.',
  oldplaces:'And keep your eyes open on the way. There are old places all over this sea, small ones, and most of them are hiding plans for furniture. Nobody has sat in any of it for three thousand years.',
  nextend:'That was the last lost city we know of. So the next one is all yours to find.'
},
/* Barnaby washes what came up this morning on the same boat, and looks after Mudlark, the robot. One line each time you talk. One of Ada's two professors */
barnaby:{
  hey:'I\'m Barnaby. Ada finds out what things are. I find out what\'s under the barnacles.',
  mudlark:'The yellow robot is Mudlark. I send him down for treasure. He brings me boots.',
  anchor:'See that anchor? It came up this morning. So somewhere out there is a ship that never learned to stop.',
  vase:'Two professors stopped speaking over a vase. I was one of them. Lovely vase, though.'
},
dealer:{
  hey:'Hey there! Let me guess. You just quit your job.',
  much:'Smart. So, how much have you got?',
  sold:'What a coincidence! That\'s exactly what she costs. She\'s all yours.'
},
you:{
  what:'You know what?',
  no:'No.',
  quit:'I quit. Train your own replacement.',
  sea:'I\'m going to find Atlantis.',
  jerry:'Jerry, you are terrible.',
  fire:'And this company is a dumpster fire.',
  all:'Everything. In cash.',
  boat:'At 8.23% and these prices? A boat.',
  savings:'My entire life savings.',
  hum:'A hum. Five million dollars. No meetings.'
},
radio:{
  hum:'And that strange hum is back. It comes from the deep sea, and nobody knows why.',
  prize:'There\'s five million dollars for whoever finds out.',
  colony:'They\'re also looking for volunteers to start a colony on the sea floor. No experience, no dress code, and no meetings.',
  ad:'This news was brought to you by the Expensive Mortgage Company. Get a great 8.36% rate today before they rise again. Remember, you can always refinance later!'
},
yell:{jerry:'JERRY!'}
};

/* Lines that name a key, and what PAM says instead when that key was changed or a controller is used (js/game/keyhints.js).
   Every second one is recorded like the rest (tools/record-voice.py). Change one, change the other. */
const KEYLESS={
  'We have colonists now. Press T to see how the base is doing. If a tube is filled above the gold line, we make enough. If it isn\'t, I\'ve written down what to build.':'We have colonists now. Open your inventory and choose People to see how the base is doing. If a tube is filled above the gold line, we make enough. If it isn\'t, I\'ve written down what to build.',
  'A shop needs somebody behind the counter. Press T and put someone on shopkeeping.':'A shop needs somebody behind the counter. Open your inventory, choose People, and put someone on shopkeeping.',
  'By the way, press M to open your map. It fills in as you explore.':'By the way, you have a map. It fills in as you explore.',
  'You can put a waypoint on your map. Click the spot you want, and I\'ll show you the way there.':'You can put a waypoint on your map. Pick the spot you want, and I\'ll show you the way there.',
  'Now make a flashlight at your workbench. It gets very dark down here. It comes on by itself, and you can turn it off and on with the L key.':'Now make a flashlight at your workbench. It gets very dark down here. It comes on by itself, and you can turn it off and on.',
  'Somebody would like to live here. Press T to meet them, or open your inventory and choose People. I\'ve made the button at the top right glow. I\'m not subtle.':'Somebody would like to live here. Open your inventory and choose People to meet them.',
  'Your first people have moved in. Press T to choose who does what. Congratulations, you\'re management now. Be better than Jerry.':'Your first people have moved in. Open your inventory and choose People to say who does what. Congratulations, you\'re management now. Be better than Jerry.'
};
