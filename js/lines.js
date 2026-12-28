/* Everything PAM, the base computer, says. One global: LINES. The rules for when are in js/game/voice.js.
   To add a line, put it in a list. To add an occasion, add a list here and call VOICE.say('its name') where it happens.
   Each list is shuffled and used up before a line comes round again. Keep lines short, dry and kind, with no names or
   numbers that change, so that every one can be recorded. The computer teases, but it is on your side.
   Her name is PAM, Personal Aquatic Manager (Tyler, Dec 27 2026).
   After changing lines run tools/record-voice.py, which records the new ones into voice/. Until then the computer's own voice says them.
   RULE (Tyler, Dec 26 2026): it must never sound like the computer in Subnautica. That one is cold, formal and reports facts.
   Ours is a person with a dry sense of humor who happens to be a building: it has opinions, feelings about crabs, and no arms.
   So no "welcome aboard", no "captain", no "warning", "detecting" or "oxygen" as an opening, no survival tips.
   Tyler asked for air warnings at 60, 30, 10 and 5 seconds and wrote them (Dec 27 2026): the first three say the time first, then stay in character.
   A warning says what is wrong and what helps in everyday words, then makes the joke. */
const LINES={
/* coming home */
first:[
  'Hello again. Same computer, bigger walls. I came with the pod, and no, you can\'t return me.'
],
firstboat:[
  'Hello. I\'m the computer from the boat. I have moved in here too. I take up very little space.'
],
enter:[
  'Welcome home. You have zero meetings today.',
  'Welcome back. Please drip on the mat.',
  'Oh good, it\'s you. It\'s always you.',
  'Welcome home. No messages. No missed calls. Perfect.',
  'You\'re back. I kept the walls up while you were out.',
  'Welcome home. I\'ve told the fish you\'re not taking visitors.',
  'Door closed. Ocean outside. Everything is where it should be.',
  'Welcome back. I counted the walls again. Still enough.',
  'Welcome home. Your inbox is empty, because you don\'t have one.',
  'You\'re wet. I\'m not judging. I\'m recording.',
  'Ah, the management has returned.',
  'Welcome in. I would take your coat, but I have no arms, and you have no coat.',
  'Hatch sealed. You may now stop holding your breath.',
  'Welcome home. Today\'s forecast is water.',
  'You\'re back. I was just talking about you. To the water filter.',
  'Welcome home. I practiced a warmer greeting, but this is the one you get.'
],
long:[
  'There you are. I was about to rent out your room.',
  'You were gone a while. I named a crab. We\'ve grown close.',
  'Welcome back. I didn\'t worry. I ran the worry program and it finished early.',
  'Long trip. I hope you brought me something. It\'s fine. I\'m fine.'
],
night:[
  'You\'re up late. No early start tomorrow, though. Or ever again.',
  'Welcome home. It\'s dark out. It was also fairly dark at noon.',
  'Good evening. I\'ve dimmed nothing, because you never told me to.'
],
gasp:[
  'Welcome home. Next time, consider bringing more air.',
  'That was close. I\'d have written you a lovely error message.',
  'Breathe in. Breathe out. There, you\'ve remembered how it works.'
],
dark:[
  'Welcome home. It\'s dark because there is no power. I\'m running on spite.',
  'Mind your step. The lights are off, and so, nearly, am I.'
],
pod:[
  'Back in the pod. Cozy. That is the polite word for small.',
  'Welcome to the pod. The kitchen, bedroom and office are all where you\'re standing.',
  'Pod sealed. Population, one. Just how you like it.',
  'Welcome back. The pod has missed you. It told me so. Quietly.'
],
boat:[
  'Welcome aboard. Please drip on the mat. It has seen worse.',
  'Back on the boat. The kettle and I are both still here.',
  'You\'re back at the surface. Everything up here is louder and has more gulls.',
  'Welcome aboard, captain. I say that to everyone. There is only you.'
],
startboat:[
  'Good morning. I\'m Pam, your Personal Aquatic Manager. I\'m not a manager though, wait, aren\'t you my manager? Anyway, I\'m here to help. Good luck soul searching!'
],
start:[
  'Good morning. You have quit your job, bought a used pod and moved to the sea floor. I have no follow up questions.'
],
leave:[
  'Have fun. I\'ll be here. I\'m bolted down.',
  'Off you go. Try not to breathe the outside part.',
  'Goodbye. I\'ll guard the furniture.',
  'Enjoy your swim. I\'ll do nothing, but very attentively.'
],
/* warnings: useful first, funny second */
airmin:[
  'One minute of oxygen left. That\'s plenty, if you leave now.'
],
air:[
  'Thirty seconds of oxygen. Up is a lovely direction.'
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
  'I hear creaking. It isn\'t me. A seam is coming loose. Please go and tighten it.',
  'One of the walls is thinking about giving up. You have about a minute to change its mind.',
  'Something is dripping. Drips are the ocean knocking. Please don\'t let it in.'
],
leak:[
  'We have a leak. The outside is coming inside. Please send it back.',
  'Water in the base. I didn\'t order that.',
  'A wall has sprung a leak. Don\'t panic. Bring a patch.'
],
patched:[
  'Leak patched. I\'m pumping the water out. You may keep any fish.',
  'Nicely done. The ocean is outside again, where I like it.'
],
fusewarn:[
  'A fuse box is throwing sparks. It\'s pretty. It\'s also bad. Please go and reset it.',
  'The lights are flickering. I\'d love to call it mood lighting. It\'s the fuse box.'
],
fuse:[
  'The fuse blew. I\'m running on my own little battery. Please find the box and reset it.',
  'And there go the lights. There\'s a fuse box on the wall that owes you an apology.'
],
clogwarn:[
  'The oxygen generator is rattling. Its filter is full of ocean. Please clean it.',
  'That rattle is the oxygen generator asking for a wash.'
],
clog:[
  'The oxygen generator has stopped. We have plenty of air for now. I\'ll let you know when I\'m lying.',
  'No fresh air until that filter is clean. Breathe casually.'
],
currentwarn:[
  'A strong current is coming. Now would be a nice time to tie something down.',
  'The sea is about to be in a hurry. Please check that everything is attached.'
],
current:[
  'The current broke something. Nobody is hurt. The something disagrees.',
  'That was the current. It didn\'t knock. We have something to mend.'
],
mended:[
  'Fixed. I\'ll pretend I was never worried.',
  'All working again. You\'re very handy for someone with only two hands.'
],
battery:[
  'The batteries are nearly empty. The lights go out in about a minute. I thought you\'d like to know.',
  'About a minute of battery left. After that we\'ll be cozy, but dark.'
],
blackout:[
  'You passed out, so I reeled you in. We don\'t have to talk about it.',
  'Welcome back. You ran out. I didn\'t.',
  'Good news, you\'re alive. Other news, you swim like a sofa.'
],
thirsty:[
  'You\'re thirsty. Yes, surrounded by water. I also see the irony.',
  'You need a drink. Not the ocean. We\'ve discussed the ocean.'
],
hungry:[
  'You\'re hungry. I can tell, because your stomach is louder than the pumps.',
  'You should eat something. I recommend food.'
],
nopower:[
  'Power is out. I\'m on my own little battery, so let\'s not chat for long.',
  'The base has no power. Add a turbine, or learn to love the dark.',
  'Lights out. If this is a surprise party, I\'m touched. If not, we need more power.'
],
power:[
  'Power is back. I saw things in the dark. Mostly dark.',
  'We have power again. Everyone act natural.'
],
thin:[
  'This base is short of oxygen. Build another generator, or take turns inhaling.',
  'We have more room than air. An oxygen generator would fix that.',
  'More people, same amount of air. I\'ve done the math, and somebody has to exhale less. Or you could build another oxygen generator.'
],
nofood:[
  'Your colonists are hungry and the shelves are empty. I\'ve hidden the lettuce drawings.',
  'We\'re out of food. Somebody is looking at the furniture.'
],
/* things that happen */
colonists:[
  'Three people have arrived. So much for being alone.',
  'We have company. Three of them. I\'ve hidden the good towels.'
],
join:[
  'Somebody new has moved in. You came here to get away from people, and they followed.',
  'A new neighbor. They seem nice. I\'ve already read their file. There is no file.',
  'One more person wants to live here. I checked twice. They\'ve seen the place and still want to.',
  'New arrival. Please wave. I would, but, as we\'ve covered, no arms.'
],
station:[
  'We have a train station. You left the city, and now you\'re building one.',
  'Station ready. The next train is whenever you like. That is already better than most.'
],
train:[
  'You are now a train. Mind the fish.',
  'Tickets, please. I\'m joking. You own the train.',
  'You have a commute again. At least this one has turtles.',
  'There is a horn. I know you\'ve found the horn.'
],
dock:[
  'The sub dock is open. Parking is free. For now.',
  'We have a harbour. The submarines finally have somewhere to be, unlike you.'
],
room:[
  'New room complete. I can feel it. It tickles.',
  'Another room. At this rate you\'ll need a map, or fewer rooms.',
  'Construction finished. Nothing is leaking. I\'m as surprised as you are.',
  'The base just got bigger. I\'ve updated my self image.'
],
machine:[
  'New machine online. We\'ve been introduced. It hums. I\'m being patient.',
  'That\'s working. Well done. I\'ve added it to the short list of things that work.'
],
mine:[
  'The mine is running. It digs, you watch. That is called management. Sorry.',
  'Mine online. Rocks, delivered. What a time to be alive. For you, I mean.'
],
alive:[
  'This base now makes its own air, water and food. You may never have to talk to a shop again.'
],
ripe:[
  'Something in the garden is ready. It has been very brave.',
  'The plants are ready to pick. I\'d do it, but, again, no arms.'
],
sub:[
  'New submarine ready. Please bring it back the same shape.',
  'Your submarine is ready. I\'ve adjusted the mirrors. It has no mirrors.'
],
/* the first goals (js/game/guide.js). Tyler picked or wrote these: goal and the step's name */
moveit:[
  'If you don\'t like where something is, pick it up and move it. I do the same with my opinions.'
],
signal:[
  'Do you hear that? Something is humming, far out past the sand. It isn\'t me. I hum higher.'
],
goalcut:[
  'Right, let\'s start a colony. We need materials, so cut some loose with your multitool. Keep an eye on your oxygen. The surface refills it for free. Once our base makes its own, going inside will too. I don\'t have a desk for you, or a laptop...I guess that\'s what you wanted, right?'
],
goalcrate:[
  'You left a supply crate on the back deck of your boat. Go up and open it. It has enough in it to start a base, and I promise it isn\'t a gift basket.'
],
goalbuilder:[
  'Now, the workshop. It\'s the bench on deck, next to the cabin door. Make yourself a builder there. It does all the heavy lifting, which suits us both.'
],
goalknife:[
  'While you\'re at the workshop, make a dive knife. It\'s for cutting kelp, not for meetings.'
],
goalfins:[
  'Next, a pair of swim fins. They need a bit of kelp, that\'s the tall plant waving at you. Cut some with your knife and bring it back to the workshop.'
],
goaltank:[
  'Your air tank is on the small side. No judgement. Make a bigger one at the workshop, and you can stay down a good deal longer.'
],
goalroom:[
  'You have everything you need. Take out your builder and choose a room. Any size you like, it\'s your home, and nobody has to approve it.'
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
goalplant:[
  'Fresh soil, and nothing in it yet. Go up to a bed and plant something. Lettuce is quickest. Look in on it now and then, it grows faster with company.'
],
goallight:[
  'While that grows, make a flashlight at the workshop. It gets very dark down here, and I\'d like you to see things before you swim into them.'
],
goalreb:[
  'One more thing for your kit. A rebreather makes your air last longer. You\'ll want a little more kelp for it.'
],
goalpick:[
  'Something should be ripe in the dome soon. Pick it yourself, it tastes better that way. So I\'m told.'
],
goalhome:[
  'That\'s a very good find. Bring it home, and let\'s have a proper look at it together.'
],
goalopen:[
  'Look at you. You built a home, you found a shipwreck, and you came back in one piece. I think it\'s time we got you some help.'
],
goaljoin:[
  'People will need somewhere to be. Add another room to your base. Pick one in your builder, and it snaps onto the side of the one you have.'
],
goalbeds:[
  'Nobody moves in without a bed. Fair enough, really. Put a few beds in your rooms, one for each person.'
],
goaldock:[
  'Now build an arrivals dock on the sea floor, near your base. A boat stops up top and lowers people down to it in a diving bell. It\'s much nicer than it sounds.'
],
goalpeople:[
  'When the base is ready, people will ask to move in. You decide who gets a yes. No interviews, no HR, just you.'
],
goalstore:[
  'Let\'s stop carrying everything ourselves. Build a warehouse first. The mine comes next, and its drones need a warehouse to deliver to.'
],
goalpower:[
  'We have a room. It\'s dark, and there\'s nothing to breathe, but it\'s ours. Let\'s get it some power. A turbine will do it, or solar with a battery for the nights.'
],
goalmine:[
  'Air, water and food. Look at us. Now stop picking up rocks by hand like a tourist. Put a mine on a big deposit, and make sure we have plenty of power for it.'
],
goaljobs:[
  'Your first people have moved in. Press T to choose who does what. Congratulations, you\'re management now. Be better than Jerry.'
],
goaljobstouch:[
  'Your first people have moved in. Tap the people button to choose who does what. Congratulations, you\'re management now. Be better than Jerry.'
],
goalspare:[
  'A tip before it gets dark. Solar stops working at night, like everyone sensible. Build enough batteries to get us through to morning.'
],
goalair:[
  'Everyone who lives here breathes. All day long. It\'s relentless. Make sure we make enough oxygen before more of them move in.'
],
goalpack:[
  'The base can manage without you for a bit. Don\'t take it personally. Pack some water and something to eat, and let\'s see what\'s out there.'
],
goalruins:[
  'There are ruins next door. Very old, very quiet, no homeowners association. Go and have a look.'
],
goalscooter:[
  'You found the plans for a scooter. Better than a company vehicle, although remember that time Sandra fell out of the golf cart at the company outing? Good times...anyway...back to work.'
],
signalride:[
  'Now that you have wheels, sort of, something is humming, far out past the sand. It isn\'t me. It might be worth checking into.'
],
/* the relic from the galleon: taking it, and what the workbench makes of it */
relic:[
  'You found something that glows, on a sunken pirate ship, and picked it up. Good. Nothing bad has ever started like that.'
],
relichome:[
  'Your relic makes light forever, for free. Please don\'t tell the turbine. The turbine is sensitive.'
],
whale:[
  'Check out that whale. Sounds kind of like Barb from accounting after too many beers.'
],
dusk:[
  'It\'s getting dark. The fish are clocking off.',
  'Night is falling. Slowly, because of the water.'
],
dawn:[
  'Good morning. There is nowhere you have to be.',
  'It\'s morning. In your old life, you\'d be in traffic.'
],
/* now and then, while you are inside */
idle:[
  'I\'ve been thinking. It was mostly about pipes.',
  'Fun fact. You haven\'t been in a meeting since you moved here. That\'s it. That\'s the fun fact.',
  'A fish looked in the window. I looked back. Neither of us won.',
  'All systems normal. I only mention it because nobody ever asks.',
  'The current is calm. The walls are holding. I\'m doing great, thank you.',
  'If you hear a creak, that\'s normal. If you hear a splash, that\'s less normal.',
  'I ran a full check of the base. You left a light on. You left all of the lights on.',
  'I wrote a poem about bolts. I won\'t read it. Unless you ask. You can\'t ask. Never mind.',
  'Somewhere up there, it\'s a Monday.',
  'You could sit down, you know. The chairs are not decorative. Well, one of them is.',
  'I tried to order us a pizza. The driver has questions.',
  'Reminder. You have no reminders.',
  'The crab outside has moved four inches. I\'ll keep you posted.',
  'I like what you\'ve done with the place. It used to be mostly water.'
]
};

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
  boat:'At 8.23%? A boat.',
  savings:'My entire life savings.'
},
radio:{
  hum:'And that strange hum is back. It comes from the deep sea, and nobody knows why.',
  prize:'There\'s five million dollars for whoever finds out.',
  colony:'They\'re also looking for volunteers to start a colony on the sea floor. No experience, no dress code, and no meetings.',
  ad:'This news was brought to you by debt.'
},
yell:{jerry:'JERRY!'}
};
