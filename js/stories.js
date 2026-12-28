/* ---------- What the colonists say: who they were, what they wish for, and what they talk about ----------
   One global: TALES. Only words live here; when they are said is decided in js/game/stories.js.
   PEOPLE[id], id as in PEOPLE.WHO and PEOPLE.MORE (js/people.js). Somebody without an entry gets PLAIN, so a new person works right away:
     was    what they did before, for their page
     hi     small talk of their own. SMALL is for everybody
     tale   their story in four parts, told one at a time as they get to know you
     wish   [what, name, ask, thanks, people]  things they would love. people: only once this many live here
   What a wish asks for:
     it:a,b      any of these pieces (ITEMS)          does:bar   a working place for it (TOWN.DOES, or eat)
     crop:corn   something growing                    seen:arch  a place you have visited (PLACES.list)
     bring:iron,6  hand it over when you talk to them   tell:otto  pass something on. The answer comes sixth
   Each wish comes up once. FAVORS are for afterwards and can come round again; {f} is somebody else who lives here.
   BONDS: why two people get on, the two ids in the order of the alphabet. Anybody else gets one from WHY. {a} and {b} are their names.
   CHATS: what you overhear when you stand near two people talking. With `who`, only between those two, in that order.
   RULE: kind and dry, nobody real, politically neutral. The joke is on the old jobs, never on the person. Nobody complains about you.
   These lines are not recorded. They show on screen. */
const TALES=(()=>{
const PEOPLE={
wren:{
  was:'Project manager, of projects about other projects',
  hi:['No agenda today. I checked. Twice.','I made a list of things to do. It says "fish."','If you need me, I am not in a meeting.'],
  tale:[
    'I used to manage projects. If you asked me what they were for, I would set up a meeting about it.',
    'My calendar was so full that I had to book time to eat. One day somebody invited me to a meeting during it. The subject was "wellness."',
    'I still wake up at 6:10 and reach for my phone. Then I see a fish, and I remember.',
    'I counted once. Eleven years, four thousand meetings. I remember three of them. I remember every single day down here.'
  ],
  wish:[
    ['it:plantp,monst,snake,palm,fern,cactus','a houseplant','Could we get a houseplant? The one in my old office was plastic. I watered it for two years.','It\'s real! I checked with my finger. It\'s a real plant!'],
    ['it:clock','a porthole clock','I\'d like a clock. Not to be on time. To watch it and not care.','Look at it go. Tick, tick, and nobody is late for anything.'],
    ['seen:arch','a visit to the Painted Arch','Somebody told me about an arch covered in every color of coral. Would you go and see if it\'s real?','So it is real! I\'d put it on the calendar, if I still had one.'],
    ['does:gym','a gym','I had a gym membership for nine years. I went once, to cancel it. I\'d like to try a real one.','I ran for ten minutes and nobody asked me for an update. Wonderful.']
  ]},
juno:{
  was:'Customer support, eight years on the phone',
  hi:['How can I help you today? Sorry. Reflex.','Your talk is important to me. No, really, this time it is.','It\'s so quiet. I love it. Say something, though.'],
  tale:[
    'I answered phones for a company that sold printers. Nobody has ever called about a printer because they were happy.',
    'The hold music was one song. Eight years, one song. I know every note, and I will take it to my grave.',
    'My last call was a sweet old man. He didn\'t have a printer. He just wanted to talk. We got in trouble for going over four minutes.',
    'I called him back the day I quit. We talked for two hours. He\'s the one who told me about the ad for this place.'
  ],
  wish:[
    ['it:juke','a jukebox','Could we have some music? Anything at all, as long as it isn\'t a pan flute playing the same eleven seconds.','More than one song! You have no idea what that means to me.'],
    ['tell:otto','a message for Otto','Would you tell Otto that the soup was very good? I\'d say it myself, but then he gets shy and does the dishes twice.','He did the dishes twice, didn\'t he? I knew it.',0,'She liked the soup? Well. It was only soup. I should go and wash something.'],
    ['does:bar','a bar','You know what this place needs? A bar. Eight years I listened to other people\'s problems without one.','Cheers! If anyone brings up a printer, I\'m leaving.'],
    ['it:sofa,sofa2,sofal,armch','a soft place to sit','My old chair had one arm. Could we get something soft to sit on?','Two arms! And it doesn\'t squeak. I may never stand up again.']
  ]},
otto:{
  was:'Accountant for 31 years',
  hi:['The numbers are good today. I didn\'t check. It just feels that way.','I brought my own mug. A man needs his own mug.','Slow down. The sea isn\'t going anywhere.'],
  tale:[
    'I did the books at one company for 31 years. When I left they gave me a pen. It was one of our own pens.',
    'In 1998 I found a mistake of eleven cents. I looked for it for three weeks. It was the best three weeks of that job.',
    'My daughter said, "Dad, do something for yourself for once." I believe she meant golf.',
    'She came to see me off at the dock. She cried a little, then she laughed at my flippers. I keep that pen in my drawer. It never did write.'
  ],
  wish:[
    ['it:coffee','a coffee table','I\'d like a coffee table. For 31 years I had my coffee standing up, next to a printer.','A table, just for coffee. Now that is money well spent.'],
    ['bring:copper,6','6 copper','Could you spare six pieces of copper? I\'m making a little something. It isn\'t a pen.','It\'s a spoon for everyone, with their name on it. Yours says "Boss." I\'m sorry. I\'ll change it.'],
    ['crop:tomato','tomatoes','Would you grow some tomatoes? My grandmother\'s soup starts with tomatoes. It also ends with them.','Now we\'re talking. Soup is at six. Or whenever. There is no whenever in accounting, you know.'],
    ['it:tank','a fish tank','This is silly, but could we have a fish tank? I know there\'s a whole sea out there. I\'d like a few I can keep track of.','Four fish. I counted. Then I counted again, for fun.']
  ]},
mara:{
  was:'Wrote terms and conditions',
  hi:['By talking to me you agree to a nice chat.','I read the label on everything. Somebody has to.','No small print down here. It would only get wet.'],
  tale:[
    'You know the text you scroll past before you click "I agree"? I wrote that. You\'re welcome.',
    'Nobody ever read it. So on page 40 I put my aunt\'s recipe for peanut stew. That was six years ago.',
    'Two people wrote in about the stew. One said it needed more ginger. We\'re still in touch.',
    'My last contract was my own resignation. One page, no small print. It just said, "I would like to go and see the sea."'
  ],
  wish:[
    ['it:shelf','a bookshelf','Could we get a bookshelf? I\'d like to read something with a plot.','Books! With stories in them! The butler did it, and he never once asked for my consent.'],
    ['tell:samir','a message for Samir','Please tell Samir that I do forgive him for the trust fall. He\'ll know.','Good. That\'s settled, then. I\'d still catch him, you know. Next time I\'ll put my cup down first.',0,'She forgives me? She\'s the one who dropped me! ... Tell her I said thank you.'],
    ['does:eat','a table for everyone','I wish we all had one big table to eat at. I\'ll make the stew. Page 40.','Everyone in one room, and nobody has to sign anything. There\'s more ginger in it now.'],
    ['does:shop','some shops','I miss shopping. Not buying things. Just walking around touching sweaters.','I touched every sweater. Then I bought one. Terms and conditions did not apply.',5]
  ]},
theo:{
  was:'IT help desk',
  hi:['Have you tried turning it off and on again? No reason. I just miss saying it.','Everything works down here. I keep checking.','If something beeps, that\'s fine. If it stops beeping, call me.'],
  tale:[
    'I worked at the IT desk. Nine out of ten times, it wasn\'t plugged in. The tenth time it was plugged into itself.',
    'A director once called me at 3 a.m. because his screen was black. He was wearing a sleep mask.',
    'People were only ever happy to see me for about four seconds. Right when the thing worked again. I lived for those four seconds.',
    'Yesterday someone smiled at me and nothing had been broken. I didn\'t know what to do. I think I said "ticket closed."'
  ],
  wish:[
    ['it:desk','a desk','Could I have a desk? I know, I know. But this one would be mine, and nobody would leave a laptop on it.','My own desk. I put one thing on it. A shell. It has never once crashed.'],
    ['does:gym','a gym','I carried printers up stairs for six years. I\'d love to lift something that wants to be lifted.','Ten reps! And not one of them was jammed.'],
    ['it:radar','a radar dish outside','A radar dish would look so good outside. Do we need one? No. Would it make me happy? Enormously.','Look at it turn! I don\'t know what it\'s looking for, but I support it.',4],
    ['bring:iron,8','8 iron','You know Gerald, my robot? He doesn\'t do anything. Got eight pieces of iron? I\'d like to build him an arm, so he can not do things with it.','Gerald has an arm now. He hasn\'t used it once. I\'m so proud.']
  ]},
ines:{
  was:'Designed airplane seats',
  hi:['Is that comfortable? You\'d tell me, wouldn\'t you?','Look at all this legroom.','I sat on every chair in this base. For science.'],
  tale:[
    'I designed seats for airplanes. Every year they asked me to take out one more inch. I\'m the reason your knees hurt. I\'m sorry.',
    'I once drew a seat you could really sleep in. They loved it. They put it in the lobby, for the shareholders.',
    'Then I took a flight in one of my own seats. Eleven hours. The man next to me asked who would do such a thing. I said, "No idea."',
    'I keep a drawing in my locker. It\'s a chair for down here, big and round, where you can watch the fish all day. No inches missing.'
  ],
  wish:[
    ['it:armch,sofal','an armchair or a corner couch','May I ask for one really good chair? With room for my knees. With room for everyone\'s knees.','I measured it. Forty inches of legroom. I had to sit down, and then I did.'],
    ['does:film','a movie theater','A movie theater would be lovely. I\'d like to watch a whole film without somebody leaning their seat back into me.','I cried at the end. The film was sad, but mostly it was the seats.',5],
    ['it:rug,rug2,rugstar','a rug','The floor is a little cold. Could we get a rug?','My feet say thank you. The rest of me agrees.'],
    ['tell:kofi','a message for Kofi','Tell Kofi his headset is on my chair again. It\'s fine. I just want him to know that I know.','He came to get it, and he brought me a cookie. I may hide it myself next time.',0,'Again? Oh no. I\'ll bring a cookie. Where do we keep the cookies?']
  ]},
kofi:{
  was:'Traffic reporter in a helicopter',
  hi:['Traffic in the hallway is light, with a slow crab near the hatch.','Clear skies! Well. Clear water.','You\'re making good time today.'],
  tale:[
    'I did the traffic from a helicopter. Nine years of watching people go nowhere, and telling them about it.',
    'Every morning, the same red car in the same jam. I started to say hello to it on the radio. One day it flashed its lights.',
    'I found out later she was a nurse on her way home from the night shift. She said I was the first voice she heard every day that wasn\'t in pain.',
    'She writes to me. The boat brings the letters. Her new job is close to home, so she walks. No traffic. I read that one twice.'
  ],
  wish:[
    ['it:sofa,sofa2,sofal','a sofa','We need a sofa. I spent nine years strapped into a helicopter. I\'d like to lie down on something that stays put.','Update from the sofa: no delays, no movement of any kind. Beautiful.'],
    ['it:tv','a television','Could we get a television? I want to see what the weather is like up there, and then feel smug.','It\'s raining up there! Fifty minutes to get downtown! Oh, this is the best show in the world.'],
    ['seen:outpost','a visit to Outpost 7','Have you been out to Outpost 7? They say people lived there before us. Go and look, and give me a full report.','People really lived there! And they left the kettle for whoever came next? I like them already.'],
    ['does:bar','a bar','I say this as a professional: all lanes lead to a bar, and we don\'t have a bar.','The bar is open in both directions! Drive safely. I mean walk.']
  ]},
yuki:{
  was:'Tested keyboards. Mostly the letter J',
  hi:['Hm? Oh. Hello.','I like it here. Nothing clicks.','I named the crab. I won\'t tell you what. It\'s private.'],
  tale:[
    'I tested keyboards. There was a team. I had the letter J.',
    'Ten million presses, then a new keyboard, then ten million more. Jjjjj. My dreams had no vowels.',
    'The colleague who had the space bar got a promotion. You could say there was space for growth. I waited two years to tell somebody that joke.',
    'I\'m writing a book now. It\'s about a woman who lives in the sea. It has all the letters in it. I use J only when I want to.'
  ],
  wish:[
    ['it:desk','a desk','I would like a small desk, please. I\'m writing something. Don\'t ask.','Thank you. I wrote a whole page. You may ask now. No, wait. Not yet.'],
    ['it:lampf,everin','a warm lamp','A warm lamp would be nice, for the evenings. The office had the kind of light that hums.','It doesn\'t hum. I sat and listened to it not hum.'],
    ['seen:cave','a visit to Lantern Cave','There\'s a cave that makes its own light. Will you go and see it? I need to know what color it is. It\'s for chapter six.','Thank you. That is much better than what I made up. I\'ll need to write chapter six again. Happily.'],
    ['does:shop','some shops','A shop with books would be nice. Mine isn\'t done yet, so other people\'s will have to do.','They have an empty spot on the shelf, between I and K. I asked them to keep it.',5]
  ]},
samir:{
  was:'Ran team building events',
  hi:['Quick icebreaker! No? Okay. Me neither.','Two truths and a lie: I live in the sea, I\'m happy, and I miss the office.','High five? No pressure. It\'s optional now. Everything is optional now!'],
  tale:[
    'I ran team building events. Escape rooms, rope courses, trust falls. I\'ve been dropped 41 times.',
    'The worst was the raft. Twelve managers, six barrels, one rope. They held a vote on who was captain while they sank.',
    'Do you want to know when people really become a team? When the coffee machine breaks. I could never put that in a brochure.',
    'Last week we all fixed that pipe together, and nobody had a name tag on. I stood there with a wet sock and thought, well, there it is.'
  ],
  wish:[
    ['it:ltable','a long table','Could we have one long table? The best team building I ever saw was lunch.','Everybody sat down and just ate. No sticky notes! I didn\'t have to do a thing.'],
    ['does:pool','a pool','A swimming pool! Yes, I know. We live in the sea. But the sea doesn\'t have a shallow end.','I did a cannonball. Nobody had to share what they learned from it.',5],
    ['bring:sand,8','8 sand','Can I have eight pieces of sand? I know we\'re surrounded by it. That sand is wet.','It\'s a tiny dry beach, in a tray. I put my finger in it when I need a vacation.'],
    ['tell:bo','a message for Bo','Tell Bo it\'s his turn to pick the game tonight. And please, not the one where he lifts us.','He picked the one where he lifts us.',0,'My turn? Great! I know exactly which one.']
  ]},
freya:{
  was:'School bus driver for 26 years',
  hi:['Sit down while we\'re moving, please. Oh, we\'re not moving. Habit.','I can hear you running. I can always hear running.','Sharks don\'t worry me. Sharks are quiet.'],
  tale:[
    'I drove a school bus for 26 years. Sixty children, one road, and a recorder on Tuesdays. Nothing in this sea scares me.',
    'A boy left a frog on my dashboard once. I drove the whole route with it. It was better behaved than the back row.',
    'On my last day, a policeman stopped the bus. He was the frog boy, all grown up. He just wanted to say goodbye.',
    'He gave me a little wooden frog. It\'s on the shelf by my bed. It still behaves better than the back row.'
  ],
  wish:[
    ['it:nights','a nightstand','A nightstand by the bed would be nice. I have a small frog who needs a place to sit.','The frog has a very good view now. He says thank you. He doesn\'t say much.'],
    ['crop:sun','sunflowers','Could you grow sunflowers? There was a field of them on my route. The bus always went quiet there.','Oh, look at them. You see? Everyone went quiet.'],
    ['it:gbed,gpot','a garden outside','I\'d love a garden bed outside the window. Something to wave at in the morning.','I waved. Something with fins waved back. Good morning to you, too.'],
    ['seen:bones','a visit to Old Grandfather','There\'s a very old whale resting out there. They call him Old Grandfather. Would you go and say hello from me?','Thank you, dear. Somebody should say hello to him now and then.']
  ]},
bo:{
  was:'Moved other people\'s pianos',
  hi:['Need something lifted? Anything? I could move that table a bit.','I\'m careful with small things. Big things look after themselves.','I think a shrimp likes me.'],
  tale:[
    'I moved pianos. Up stairs, down stairs, through windows. I can\'t play a note. I just know how much they weigh.',
    'I dropped one once. Third floor. It played the most beautiful chord on the way down. Nobody was under it. I still hum it.',
    'I knit. There, I said it. The guys on the truck laughed, until winter. Then they all wanted a hat.',
    'I\'m on hat number nine now. It\'s one for everybody here. Yours is almost done. It has a crab on it. Act surprised.'
  ],
  wish:[
    ['it:artw,artc,artm,art','a picture for the wall','The wall looks a bit bare. Could we hang a picture? I\'ll hold it straight. For as long as it takes.','That\'s lovely. I held it up for an hour. Then somebody told me about the nail.'],
    ['crop:pumpkin','pumpkins','Can we grow a pumpkin? A big one? I\'d like to pick it up.','What a pumpkin! I carried it around the whole base. Everybody got to see it.'],
    ['does:shop','some shops','Shops would be nice. One with flowers. I like flowers, and I don\'t care who knows it.','I bought a tulip. It weighs nothing at all. I was very careful.',5],
    ['tell:yuki','a message for Yuki','Would you tell Yuki that the hat is ready? It\'s the blue one with the little letter on it. I hope J is all right.','She put it on right away! She didn\'t say anything, but she put it on right away.',0,'A hat? With a J? ... I need a moment. It\'s a good moment.']
  ]},
mason:{
  was:'Intern. At four companies. For free',
  hi:['Do you want a coffee? I can stop getting people coffee any time I want.','I have a bed AND lunch. This is the best job I\'ve ever had.','Is this a permanent position? It feels permanent. I love it.'],
  tale:[
    'I did four internships in a row. The ad for the last one asked for five years of experience, and my own chair.',
    'They paid me in exposure. I tried to buy a sandwich with it. The sandwich place also paid in exposure.',
    'My mom asked what I do now. I said, "I help build a city under the sea." She said, "But is it paid?" I said, "Mom. There\'s a whale."',
    'I looked at our list of people the other day. It just said "Mason." Not "Intern (temp)." I took a picture of it.'
  ],
  wish:[
    ['it:cactus,snake,plantp','a small plant','Could I look after a plant? At my last job I was only allowed to look after the stapler.','I water it, I talk to it, and it\'s bigger already. I think this counts as experience.'],
    ['does:film','a movie theater','What if we had a movie theater? I\'d do the popcorn. As a volunteer! Not as an intern.','I watched the whole film! Nobody sent me out for coffee in the middle!',5],
    ['tell:freya','a message for Freya','Could you tell Freya I wasn\'t running? I was walking with enthusiasm.','She said I can walk with enthusiasm on the straight parts. I\'ll take it.',0,'Enthusiasm. That\'s what they all call it. Fine. But only on the straight parts.'],
    ['does:gym','a gym','A gym would be so good. Carrying eleven coffees at once only works the one arm.','I did both arms today. I feel so even.']
  ]},
hailey:{
  was:'Ran the social media of a mustard',
  hi:['The light in here is amazing. I\'m not going to post it. I\'m just going to look at it. Growth!','No signal, no notifications, no mustard. Heaven.','That jellyfish has better branding than anyone I ever worked with.'],
  tale:[
    'I ran the social media of a mustard. Yes, the mustard had an account. It was friends with a ketchup. That was also me.',
    'One night I posted, "Honestly, who even needs mustard?" from the wrong account. It was our best week ever.',
    'After that they asked me to be sad on purpose. As a mustard. On a schedule.',
    'I made a real photo album down here, on paper. Eleven pictures and nobody has liked them. But Bo looked through it twice, and he said "hm" in a really nice way.'
  ],
  wish:[
    ['it:artp','a photo wall','Could we get a photo wall? Real pictures. The kind that doesn\'t count how many people looked.','It has us on it! Zero likes. I love it so much.'],
    ['seen:ring','a visit to the Listening Ring','Have you heard of the Listening Ring? It hums. Go and hear it, and don\'t film it. Just tell me what it was like.','You just told me about it, with words, and I could see all of it. Why did we ever stop doing that?'],
    ['it:lampo,lampp,flood,everout','lights outside','Can we have a light outside? The coral at night deserves better lighting. Trust me, I\'m a professional.','Oh, that is so pretty. That fish has no idea how good it looks right now.'],
    ['does:pool','a pool','Hear me out. A pool. With loungers. Under the sea.','I floated for an hour and thought about nothing. Not one single condiment.',5]
  ]},
paige:{
  was:'Barista with a degree in architecture',
  hi:['That wall is holding up the roof. That one is just showing off. I like it.','Name for the order? Sorry. Habit.','I keep looking up. Who gets to have a ceiling like that?'],
  tale:[
    'I studied architecture for six years. Then I made coffee for architects. They never once asked what I thought of the building.',
    'It was a bad building, by the way. The door opened into a wall. I drew a better one on a cup every morning, and served it to them.',
    'One day a cup came back. Somebody had written "This would work" under my drawing. I kept the cup. I never found out who.',
    'I walk around here at night and touch the walls. I helped with that one. It\'s a real wall, in a real city. I brought the cup, by the way.'
  ],
  wish:[
    ['it:kisl,kcount,kfrid,kitchen,food1,food7','a proper kitchen','Could we have a proper kitchen? I miss making coffee. Just not for people who snap their fingers.','One oat latte for the sea! There\'s no oat. There\'s no latte. It\'s kelp. But there\'s a heart on it.'],
    ['it:round,long,oval,twist,spire,wide,grand','a tower','I\'ve drawn it so many times. A tower, right here, with lights in every window. Would you build one?','It\'s standing! It\'s really standing! And the door opens into a room!',4],
    ['tell:theo','a message for Theo','Please tell Theo that his robot is the best-designed thing in this base. Form, function, and zero emails.','He blushed? I meant it. That robot has excellent proportions.',0,'She said that about Gerald? He\'s going to be impossible to live with now. He\'ll just sit there.'],
    ['bring:copper,8','8 copper','May I have eight pieces of copper? It\'s for a model. A small one of the whole city, with everybody in it.','You\'re in it, too. You\'re the one at the front, pointing at something.']
  ]},
diego:{
  was:'Delivered food by bike. 4.9 stars',
  hi:['Five stars for this hallway. No hills.','You hungry? I\'m always asking. It\'s how I say hello.','No doorbells down here. I miss nothing about doorbells.'],
  tale:[
    'I delivered food by bike. I had 4.9 stars. Somebody took off the rest because it was raining. As if I brought the rain.',
    'One Christmas Eve I had a soup for the ninth floor. No elevator. An old lady opened the door and said, "It\'s for you. Sit down."',
    'After that I went up there every Sunday, off the clock. She taught me her soup. She rated it out of ten, and I never got past an eight.',
    'I made the soup for everyone here last night. Nobody said a word, they just held out their bowls again. I think that was a nine.'
  ],
  wish:[
    ['crop:pepper','peppers','Can you grow peppers? The food here is great. It\'s also very, very polite.','Now it has something to say! Careful, though. Otto went red. He says he likes it.'],
    ['does:eat','a table for everyone','We need a big table. I carried ten thousand dinners to people eating alone. I\'d like to see the other kind.','Look at that. Everybody at one table. That\'s the best delivery I ever made.'],
    ['it:tread','a treadmill','Could we get a treadmill? My legs keep waking up at six and asking where the bike is.','Five miles, and I didn\'t get anywhere, and nobody\'s fries got cold. Perfect.'],
    ['tell:hailey','a message for Hailey','Tell Hailey I found some mustard at the back of the pantry. Don\'t say why it\'s funny. Just watch her face.','She screamed? Yes! Five stars!',0,'He found WHAT? No. No! ... Okay, that\'s a little bit funny.']
  ]}
};

const PLAIN={
  was:'Had a desk, and a chair that squeaked',
  hi:['Another day with no emails.','I like it here.','The fish are in a good mood today.'],
  tale:[
    'I had a desk by a window. The window looked out on another office. We used to wave.',
    'One day they moved my desk away from the window, to help me focus. I focused on leaving.',
    'I saw the ad for this place on a Monday. By Tuesday I had packed.',
    'I sent my old colleagues a postcard with a whale on it. Two of them have asked if there\'s room.'
  ],
  wish:[
    ['it:plantp,monst,snake,palm,fern,cactus','a houseplant','Could we get a plant? Something green, and not on a screen saver.','Look at that. A leaf! I missed leaves.'],
    ['does:bar','a bar','A bar would be nice. Somewhere to end the day, now that the days end.','Cheers. To the end of the day!']
  ]
};

const FAVORS=[
  ['bring:iron,5','5 iron','Could you spare five pieces of iron? My locker door fell off. It was a small door. It was my fault.','Fixed! It squeaks now. I think it\'s singing.'],
  ['bring:sand,5','5 sand','May I have five pieces of sand? I\'m making a tiny window for a tiny friend. He\'s a crab.','He looks out of it all day. He\'s so nosy.'],
  ['bring:copper,5','5 copper','Do you have five pieces of copper? I promised to fix something, and now I have to learn how.','It works! I have two screws left over, but it works!'],
  ['tell:{f}','a message for {f}','Would you tell {f} that dinner is at seven? Then tell me what {f} says. It\'s never just "okay."','Hm. That means yes. Thank you!',0,'Seven? I\'ll be there at six. I\'ll say I got lost.'],
  ['tell:{f}','a message for {f}','Could you tell {f} I found the missing sock? The striped one. We don\'t have to talk about where.','Good, that\'s one mystery less. We\'re down to four.',0,'My sock! Where was it? ... No. You\'re right. Let\'s not.'],
  ['tell:{f}','a message for {f}','Tell {f} I said good morning. I walked past earlier and only thought it.','Oh, good. I\'ve been worrying about that all day.',0,'Aw! I thought it back.'],
  ['tell:{f}','a message for {f}','Please tell {f} that it\'s my turn to do the dishes, and that I mean it this time.','We\'re doing them together now. That\'s even better.',0,'Oh no. Last time we lost a plate and a half. Tell them I\'ll help.']
];

const BONDS={
  'bo+yuki':'{a} is teaching {b} to knit. So far they have one very long sock.',
  'freya+otto':'They both think everybody else walks too fast.',
  'juno+otto':'It started with soup. It is still mostly soup.',
  'ines+kofi':'They share a chair. Not at the same time. There is a schedule.',
  'mara+samir':'One trust fall, one cup of tea, no hard feelings.',
  'paige+theo':'They both talk to Gerald. Gerald is a robot. He doesn\'t do anything.',
  'diego+hailey':'It started with a joke about mustard.',
  'freya+mason':'She told him to stop running. He walks next to her now.',
  'bo+diego':'{b} cooks it, {a} carries it.',
  'mason+wren':'{b} taught him to say no to a meeting. He practices on everyone.',
  'juno+kofi':'Two people with radio voices. Nobody else gets a word in.',
  'ines+paige':'They spend hours talking about where a wall should go.',
  'theo+wren':'He fixed her alarm clock. It never rings now. She\'s delighted.',
  'mara+yuki':'{a} reads everything {b} writes. Even the small print.',
  'bo+hailey':'He looked at her photo album twice, and said "hm" in a nice way.',
  'kofi+samir':'They invented a game with a spoon. The rules change a lot.',
  'diego+otto':'They are arguing about soup. They look forward to it all day.'
};
const WHY=[
  'They found out they once hated the same elevator music.',
  'They both save the last cookie for somebody else.',
  'They laughed at the same fish.',
  'They like the same quiet corner, and neither of them minds.',
  'They got stuck in a long story, and neither wanted it to end.',
  'They both pretend to understand the filter.',
  'They have a handshake now. It takes a while.',
  'They compared their worst bosses. It was a tie.'
];
// small talk anybody might make, in between their own
const SMALL=[
  'Did you see that fish? You missed it. It was that way. No, that way.',
  'I slept eight hours. In a row! I didn\'t know they came in a row.',
  'I haven\'t said "circle back" in weeks. Doesn\'t it show?',
  'You look well. It might be the light. No, it\'s you.',
  'I was going to complain about something, but I forgot what.',
  'Somebody hums at night. It\'s either the pipes or it\'s a whale. I like both.',
  'My shoes have been dry for a whole day. New record.',
  'I drew a smile on the air filter. It works better now. I can\'t prove it.',
  'Lunch was good. I had it at lunchtime, too. Imagine that.',
  'I waved at a turtle. It took its time, but it waved back.'
];
// what somebody says about a friend
const PALS=[
  '{f} saved me the good seat today.',
  'Have you met {f}? Of course you have. Isn\'t {f} great?',
  '{f} and I didn\'t say a word for an hour. Best talk I\'ve had in years.',
  'If you see {f}, I have a joke ready.',
  '{f} laughs at things before they\'re funny. It saves time.'
];

const CHATS=[
  {who:['otto','juno'],say:['In my day, the coffee machine hated you.','Otto, that\'s every day. That\'s every coffee machine.']},
  {who:['otto','freya'],say:['Did you hear somebody run?','I did. I\'m going to look disappointed when they come by.','Good. I\'ll shake my head.']},
  {who:['bo','yuki'],say:['Is that the end of the sock?','I don\'t think so.','It\'s four feet long.','I like how it\'s going.']},
  {who:['theo','paige'],say:['Gerald didn\'t do anything again today.','He\'s so consistent. You don\'t see that anymore.']},
  {who:['mara','samir'],say:['Would you like to try the trust fall again?','You\'re holding a cup of tea.','I\'d put it down. Probably.']},
  {who:['kofi','ines'],say:['Heavy traffic at the kitchen this morning.','That was me. I was standing there with a sandwich.','Yes. I reported it.']},
  {who:['mason','freya'],say:['I wasn\'t running.','I didn\'t say anything.','You looked something.']},
  {who:['diego','otto'],say:['It needs more pepper.','It needs time.','It needs pepper AND time.','Now you sound like my wife.']},
  {who:['diego','hailey'],say:['What goes well with fish?','Don\'t.','Something yellow, maybe?','I will leave this room.']},
  {who:['wren','mason'],say:['Say it again.','"I can\'t make that meeting."','And how did it feel?','Dangerous.']},
  {who:['hailey','bo'],say:['Smile! Oh, you are smiling.','This is just my face.','It\'s a really good face.']},
  {who:['yuki','mara'],say:['How is the book?','She got lost in a cave.','Is there small print?','There is now.']},
  {say:['What day is it?','I don\'t know.','Isn\'t that great?']},
  {say:['I had the dream again. The one with the spreadsheet.','Did it have tabs?','So many tabs.']},
  {say:['My old boss used to say, "We\'re all in the same boat."','And?','He had his own boat.']},
  {say:['Do you think the fish know it\'s the weekend?','I don\'t know it\'s the weekend.','Is it the weekend?']},
  {say:['A shrimp looked at me today.','How did it look?','Impressed, I think.']},
  {say:['I used to have 9,000 unread emails.','What did you do with them?','I moved to the bottom of the sea.']},
  {say:['Somebody ate my lunch.','Was your name on it?','It was a carrot.']},
  {say:['Do you ever miss the sun?','The sun, yes. The parking lot under it, no.']},
  {say:['The computer told me I left a light on.','Did you?','It\'s a base. We left all of them on.']},
  {say:['Want to hear something quiet?','Sure.','...','Oh, that\'s nice.']},
  {say:['They once gave us pizza instead of a raise.','Was it good pizza?','It was one pizza.']},
  {say:['I think that grouper is judging me.','It looks at everyone like that.','It looked at you like that?','... No.']},
  {say:['My last review said I "meet expectations."','Ouch.','I framed it. Then I left the frame there.']},
  {say:['How was your day?','I grew a tomato.','You win.']},
  {say:['I still say "per my last email" in my sleep.','I know. We can all hear it.']},
  {say:['Our office had a ping-pong table.','Was it fun?','Nobody dared to touch it. It was a test.']}
];
// everybody after the first fifteen has their words in js/neighbors.js
const of=id=>PEOPLE[id]||(NEIGHBORS[id]?{wish:[],...NEIGHBORS[id]}:PLAIN);
return{of,PEOPLE,PLAIN,FAVORS,BONDS,WHY,SMALL,PALS,CHATS}
})();
