# Systems
How each part of the game works, one section each. Read only the ones you need: `grep -n '^##' docs/systems.md` lists them. Where a number here and in the code differ, the code is right: please fix it here.

## Submarines (`playersub.js`, `moresubs.js`, `game/subs.js`, `game/aboard.js`)
| Sub | Length | Deepest | Speed | Character |
|---|---|---|---|---|
| Tadpole | 3.2 | 68 m | 6.7, fast 8 | open to the water, with 150 s of spare air |
| Minnow | 5.7 | no limit | 10, fast 14 | dry cabin, sonar, arms |
| Manatee | 14.4 | 130 m | 8, fast 11 | bridge, cabin, workshop, moon pool to swim out of |

Built in that order at a sub dock. Too deep and the sub floats back up. The Quiet Deep goes to about 150 m, deeper than any sub.
- `PLAYERSUB.assemble(d,build)` makes one from its description; `PLAYERSUB.drive(s,input,dt,d.handling)` moves it.
- `d.walk` says where you can stand in the Manatee. `near(x,z)` names what is in reach: helm, pool or bunk.
- After a turn the sub glides out of it and stays there: `PLAYERSUB.coast` works out how far it still swings, and `pilot` lets the view swing along. The view, outside and at the helm, stays right behind the nose. Holding the right button looks around (`free`, `D.fy`), and letting go brings it back.
- **Speeds** of swimming and every sub are in one table, `PACE` in `js/game/moves.js`, with the old numbers beside it. Survival swims at 4, fast 5, and with the dive scooter at 4.6, fast 5.8; dev mode and the sandbox swim at 8.5, fast 11. Swimming fast makes no sound, only subs do (`speed` in `main.js`). Every sub's normal speed should stay above fast swimming.
- **Life aboard** (`aboard.js`, survival only, numbers at the top in `FIT`): within about 45 of the pod, a base or a building a sub mends and charges. The Minnow drives 15 minutes on a battery and the Manatee 40; fast driving uses 1.7 times as much. The Tadpole has pedals and never runs out.
- Batteries charge in 40 s near anything with power, or in 6 minutes just drifting. Empty means about half speed, never stranded. Hard bumps and pushing at the depth limit wear the hull; under 30% there is no fast speed, and it mends by itself.
- Each sub's numbers are `e.kit`, saved after its place in `subs`. Saves without them load full. The Manatee's bunk sleeps until morning.
- A bar along the bottom (`keyHint` in `aboard.js`) shows the keys while you are in a sub, taken from `subLabel()`, so E always says what it will do. Phones have buttons instead.
- **Dev mode** lends the Minnow and the Manatee if you haven't built them, parked by the pod, and never the Tadpole, which is too close to the hand scooter; one you built yourself stays (`ABOARD.lend`, `e.loan`) and lets the subs go faster (`PACE.dev`; the Tadpole only a little). Turning dev mode off takes back only the loaned ones.
- A parked sub more than 14 away doesn't redraw its screens (`still`), and its cabin and small parts go sooner at lower quality.
- Ideas: craft at the workbench, wear the suits on the rack, cook in the galley.

## Power (`js/power.js` models, `js/game/power.js` rules)
Survival only. The grid grows with the base: every room, building, battery and outdoor item reaches 36 further, and anything placed inside that reach joins by itself, with a seafloor cable. Monorail tracks carry power any distance.
- A **base** (`q.hb`) is everything joined without counting tracks, called Base 1, Base 2 in the order they were built. A **grid** (`q.pg`) is what shares power, so two bases joined by a track share one grid but keep their own oxygen.
- While you place something, a dotted line on the sea floor (`reach`) shows how far the base reaches, and the card says what the piece does to the base's power (`plan`, `planText`).
| Makes | Power |
|---|---|
| Current turbine | 8 to 16, steady, depending on the current at that spot |
| Solar raft | up to 14 by day, 0 at night |
| Solar array | up to 48 by day, 0 at night. Its panels turn to the sun (`float`) |
| Geothermal plant | 60, day and night, but only over a hot vent |
| Power pylon | nothing. It passes power on up to 60 away |
| Battery | stores 70 kWh of spare power, about one night for a small base |
| Battery bank | stores 350 kWh. Outside only |

What everything uses is one list, `USE` in `power.js`: a corridor 1, rooms 2 to 5, most machines 1 or 2, a sub dock 4, a station 6. Anything new that needs power gets an entry there. `makes` says what turbines and rafts give.
- Too little power never breaks anything: rooms go dark and only fill half a tank of air, trains wait at the platform, the dock can't build subs, plants grow at a third of the speed.
- Saves from before power (no `pw` in the save) give each old room, station and dock its own supply, `q.old`, so old bases stay lit.
- One power is 1 kW. `HOLDS` is what each battery holds, `SUN` what each raft makes at noon, counted in hours of the game's own day (`HOUR`, 17.5 seconds).
- The base's part of the top bar (`#pwr`, `show()`) is the base you are at, or else the nearest: power, battery, and its oxygen level with how many people it supports. The numbers never count the piece in your hand; the striped part and the note do. Yellow means running on battery, red needs you. Trouble (another base without power, too little for tonight) hangs under the bar in `#under`.
- A **power pylon** (item `pylon`, `FAR`) joins anything within 60 with a cable hung from its arm. It carries power only, like a track, so a far room is its own base with its own oxygen. The cable goes to the nearest room; a corridor only gets it when it is over 25 nearer (`CLOSER`). `top` feels for the real roof from above, so new shapes of building work by themselves.
- Every turbine faces `POWER.HEAD`, into the one current, whatever way it was turned when saved.
- Cables plug into each building at the places in `PORT` (`socket`). A new building that uses or makes power should get a line there.
- `POWER.on(thing)` says if a room, item or building has power. A battery keeps its charge in `q.age`, and all batteries in a grid are equally full. An item part with `gauge` (its bottom height) is stretched to show the charge.
- Going dark: `dress` swaps each material for its dark twin in `OFF` (hull, glass, indoor plants, track lines). A new material that glows with `uGlow`, `uRoom` or `uHome` on something that uses power needs a twin there.

## Monorails and bases (`js/station.js` models, `js/game/mono.js` rules)
Survival only. A station is a building you walk into, made of two base pieces: `stop`, the two-storey hall (1 by 3 squares) that rooms and corridors join like any room, and `plat`, the glass platform on top. You only ever place, move or take apart the `stop`; `MONO.fit` keeps the platform with it, and `MONO.whole(m)` turns a platform into its hall. Any code that looks at `base.m` meets both.
- Tracks, power and saves still work with a building in `city.b`: `b.m` is the hall and `m.b` the building, and `link` keeps the two together. Skip buildings with `b.m` when you check what is in the way, because the pieces already are.
- The upper half of the hall is in `cm` as a stub with `todo` and `of`, so nothing can be built or walked there. `clash` keeps tall rooms out of the way of the trains; low rooms and corridors may pass under the track.
- The elevator is `D.climb` with its own time `T` and an `end`. No furniture and no wall changes on the platform.
- **What stands in a station** is `HALLKIT` (`js/concourse.js`): each entry of `PARTS` is a piece with its `box` on the floor. They stand between the places where doors can come. A piece hides itself where the player has furniture (`tidy`). `SIT` lists the seats.
- **Timetables** (`js/game/boards.js`, `BOARDS`): the hanging boards, the clocks over the platform doors and the screen in the passenger car are parts of one drawn picture, shown in the nearest station only. `MONO.eta` works out when a train comes by driving a copy of it ahead with the same rules (`trainGo` in `city.js`), so change the way trains move only there.
- **A train within ten seconds** (Tyler, Dec 27 2026): stepping into the elevator up, or asking for a ride, runs `MONO.call`. The nearest train hurries (`l.rush`) and waits 12 to 14 seconds. On a long line it starts at most 110 m out.
- Tracks are laid by hand from the platform (E at the doors, or Tracks on the card). `PRICE` is iron and sand per metre; the track remembers what was paid (`l.paid`) and gives it back.
- A track runs along one side of the platform and out past one end: there are four places for one (`slots`), `berth` gives the points, `TRACK.pick` (`js/game/track.js`) does the rest. Trains stop with their middle at the doors. When two tracks share a side, the second train waits outside (`held`).
- **Calm to ride** (Tyler, Dec 26 2026: "not too much of a roller coaster"). `TRACK.pick` tries straights and wide arcs between all four places at both stations, then searches round buildings and steep hills. `rise` hangs the track like a taut string, so it climbs once or twice instead of over every bump, and 6 m over another track it has to cross. A NEW track may climb 8 m in 100 m at most (`STEEP`): `lay` refuses a steeper one before taking anything. Tracks in saves, moved stations and the finished city are never refused. Trains slow down for curves (`pace`, `fast`), also when you drive. Only the stations and places are saved, so a change here changes the tracks in old saves too.
- **The look** (`js/monorail.js`, `RAILKIT`): pearl, silver and mint like the towers. The skin of the train is one function (`skin(angle, z)`), and glass, pearl and lines are pieces of it (`patch`, `line`), so change the shape there. `beam` and `pylon` build a track, and the station uses the same `beam`. `TRACK.pylons` picks where they stand: not on rooms or other tracks. Use `rod` rather than `k.pipe` for long thin parts: a pipe has many times the triangles. Faces only show from one side, so anything you can see from inside or below needs a lining (`patch` with the side turned round). Two beams of the same size in one place blink on a real graphics card: `beam`'s `slim` makes the station's own beam, and a second track along the same platform side, a bit smaller.
- A track never runs over itself (`loops`) when there is any other way.
- Rides end on the platform, or in the water beside a station nobody can get out of.
- Stations from older saves become halls where they stand, with a hatch (`adopt`), and keep their tracks for free.
- Stations are named after the base they are part of: `MONO.name(b)`.

## Driving a train (`js/traincab.js` cab, `js/game/train.js` rules)
**Just riding** (Tyler, Dec 27 2026): E at the platform doors makes you a passenger (`TRAIN.c.sit`) in `CABKIT.coach`, which stands in for the middle car. The train goes back and forth until you get off: E asks for the next stop, E again hops out into the water. A and D change seats, F takes the driver's seat and gives it back.

In the driver's seat (`MONO.board(b,l,true)`, or F) you are in a cab that stands in for the front car. The train drives itself (`moveTrain` in `city.js`) until you hold W or S or the arrows on the screen; then `TRAIN.drive` moves it instead.
- The lever stays where you leave it: up to 17 m/s forward, slower backward. The train always slows down in time for the end of the track or for a train that holds the platform (`room`), so nothing can go wrong.
- Every way onto a train ends inside it: `MONO.board` from a platform as a passenger, `MONO.hop` in the cab when you click a train. Never call `startRide(l,'train')` alone, it leaves you following from outside.
- Fish swim round trains (`bulks` in `fish.js`).
- V is the outside view, H the horn (`SOUND.play('horn')`), X stops, E or Escape gets off: onto the platform at a station, into the water anywhere else.
- `TRAIN.c` is the ride, or null. `TRAIN.end` runs inside `stopRide`, so ending a ride any other way is safe too.

## Sub docks (`js/quay.js` model, `js/game/quay.js` rules)
Survival only. A dock is one base piece, `quay`: a control room of 3 by 1 squares that corridors and rooms join, and a harbour of 3 by 2 squares in front of it. `r` runs from 0 to 3 and points the way the harbour looks.
- Like stations, it has a building in `city.b` (`t:'dock'`, `b.m` is the piece). The middle of the building is the middle of the harbour. `QUAY.link` keeps them together.
- The harbour is stubs in `cm` with `todo` and `of`, so nothing can be built there. `QUAY.own(q,m)` tells whether a stub or a platform belongs to a piece; use it instead of comparing pieces when something is being moved.
- E at the console opens the sub yard. Subs park nose out (`park`). In the harbour, slow enough, leaving a sub puts you in the room (`at`, `ashore`).
- What you walk round indoors and bump into outside are the lists `THINGS` and `BLOCKS` in the kit. If you move something in the model, change them too.
- Docks from older saves get a room (`adopt`). Where none fits, the old dock stays and still works.

## Mines (`js/mine.js` model, `js/deposits.js` where, `js/game/mines.js` rules)
Survival only. Mines only go on the big deposits in `js/deposits.js`: sand 64 from the pod, copper 75 and iron 76, so the ground round home stays free. Each has three spots, listed in `DEPOSITS.L`, and never runs out. A mine digs one piece in 45 seconds, three times faster with power (it uses 2), twice as fast with a worker. What it digs goes straight into `G.res`. Numbers are in `TUNE`.
- The deposits' lumps are in `decor` with `ore:true`: solid when big, hidden under a building. Other plants and small ore lumps stay off them. The compass points to them while you hold a mine, and until you have one. Mines from older saves that stand elsewhere keep digging.
- `b.p` is what it digs, `b.part` how far along the next piece is. A worker keeps `b.busy` above 0 and stands at `MINEKIT.STAND`. Old saves had a bin (`mn`); it is added to the stores on load.
- Two sea drones per mine, eight at most, carry the ore home (`js/game/drones.js`, drawn with `bots`). They are for show; the ore is already in the stores. The tractors (`moveRovers`) only drive in the hidden city.
- They bring it to a **collection box** beside a hatch. It comes by itself with the first mine, is never saved, and `free` picks another side or door when something is in its way. Without a hatch they use the nearest roof, or the pod.
- Only one drone fits on a pad (`pad.q`): the others line up beside it, at most three for one box (`line`), and the rest wait at their mine. `holds` says whose turn it is, and `apart` keeps any two from touching. They fly over rooms (`height`) and round thin tall things such as masts, turbines and solar cables (`round`).
- `NEAR` (top of `mines.js`) is for anything in the sea you use with E: push a function that returns `{v,n,f}` onto `NEAR.L`.

## Building goes up right away
Everything you place is there at once, paid from the stores (Tyler, Dec 25 2026). For a while it started as an outline that somebody had to build; `oldOutlines` in `controls.js` turns those in old saves into the real thing.

## Colonists (`js/people.js` shapes, `js/game/folk.js` paint and movement, `js/game/colony.js` what they do)
How they look comes from ready-made people (The cast, below). `people.js` and the paint in `folk.js` make their diving gear, and whole people only when those files can't be loaded.

Survival only. The first three, Wren, Juno and Otto, come down in the diving bell (below) by day, 12 seconds after a base has a hatch, power, a running oxygen generator, a running water filter (`COLONY.ready`) and a landing pad. Until then `COLONY.soon` puts what is missing on screen as the goal. They look after themselves (below) and can't be hurt. Numbers are in `TUNE`.
- By day each takes the best task from `COLONY.JOBS`: `farm` (pick what is ripe, plant again), `mine` (one person per mine, twice as fast), `dig` (lumps of ore by hand, only while you have 30 or less of that kind, never beside the pod or next to you). What they get goes straight into `G.res`.
- A new building offers work with `COLONY.JOBS.push({id,n,t,room,find(c)})`. The top of `colony.js` says what `find` returns.
- `js/game/crew.js` is the panel (T, or the people button): plus and minus for how many people each job must have, kept in `COLONY.want` through `COLONY.assign`. Everyone else helps where they are needed most, and so does someone whose own job has no work right now. A new entry in `JOBS` gets its own row.
- **Air, water and food** (`js/game/care.js`, `CARE`): each has three bars, shown in the panel. When one gets low they see to it before any job. They eat and drink in a kitchen with power if there is one (a drink there also needs a water filter with power), else at the filter, straight from a ripe bed or from the stores, else at the pod, which is free but only fills them to 60%. A meal costs one food, and they leave the last two for you. Air drops in the sea and fills in rooms with power, as far as yours would. Bars never do harm. Saved in `co.nd`.
- At night they sleep in a free bed, or sit on the floor. Indoors they find a way with `seek`, which shares a set number of looks a frame between everyone (`LOOKS`), because `canStand` is slow in a big base, outside they swim over rooms and round buildings.
- **Room for each other** (`js/game/manners.js`, `MANNERS`): nobody picks a spot where someone else stands or is heading (`standBy` asks `MANNERS.free`). While walking they lean out of their way to pass someone, both to the same hand, keep behind whoever walks ahead, and wait up to 2.5 seconds where it is too narrow. They still follow the way they found, so nobody gets lost. An elevator takes one person at a time, whoever called it first.
- The bodies are made a few thousandths of a second at a time (`FOLK.made`), the far version first, before anyone shows. They add no lights, and only show within 75 m (45 on a phone). Saved as `co`.
- Each body is one mesh with 19 joints inside (`BONES`), plus one mesh for the diving gear and the helmet glass: 1 draw call indoors, 3 in the water. Past 7.5 m (6 on a phone, 5 at low quality) a version with a quarter of the triangles takes over.
- Everything flat on the suit and face is painted by the effect in `folk.js` (`PAINT`), worked out from the place on the body, so it stays sharp. Colours and builds are in `WHO`. If you change `LINE`, `EYE`, `SH`, `ARM`, `POLE` or `lids` in `people.js` the paint follows by itself; other shapes (belt, knee pads, boots, the mouth, the curves of the eyelids in `LID`) are written in both files.
- **Faces** are carved on a grid that is finer round the eyes and mouth (`lines` in `faceKit`). The eyelids and lips are modelled, and a painted lid behind them comes down to blink. Skin under hair or a collar is left out.
- **Faces that move** (`js/game/feel.js`, `FEEL`): `FEEL.face` sets `uFeel` (smile, eyebrows up, frown, lids) and how far the mouth is open, from what someone is doing and small changes every few seconds. `feel` in `folk.js` (GLSL, in `BEND`) moves the corners of the face, before the joints do. The shape is modelled at rest with part of the smile (`REST` in `people.js`). The mouth line is in `head()`, `PAINT` and `BEND`: change all three.
- **Chats:** people standing or sitting idle within 2.3 m of each other pair up (`FEEL.mate`, kept in `c.mate`, never saved), turn to each other and take turns talking with their hands. When they have nothing to do they often go and stand by someone.
- **Ways of moving:** `FEEL.way` gives each person their own arm swing, bounce, hips and slouch. Slow poses ease like springs, quick ones (`quick` over 12) follow at once.
- **Realistic people** (`js/real.js`, `REAL`): anyone with `real:1` gets true human proportions, bare hands and everyday clothes (`cut:4`: shirt, tie, slacks). `cut:5` is a knitted sweater with an open neck, and slacks. So far there are two, neither in `WHO` or `MORE`: `PEOPLE.JERRY`, the boss in the opening, and `PEOPLE.NORA`, who isn't in the game yet. `fem:1` gives a finer skull and brow and a bare neck, and `eye` and `mouth` on a person lay out their own face. `eyeOf` and `mouthOf` say where the features sit (`uEye`, `uMouth` in the paint), so one effect draws both kinds. `age` lines the face, `thin` bares the crown, `shadow` is stubble, `neck` its thickness. The soft shadow in the folds of the face is worked out once in `faceKit` and kept in the colour of each corner, so it costs nothing while playing. Up close Jerry is about 100,000 triangles: make it lighter before giving it to everyone.
- **Clothes:** `cut` in `WHO` picks the suit (`uCut` in `PAINT`: 0 bib, 1 stripes, 2 coloured shoulders, 3 padded vest), `has` something of their own (`extraKit`: glasses, goggles, beanie, headset, kerchief, earrings). Their cloth is kind 48 (`knit`): 40 to 48 exist only on people, so the list in `KINDS` stays short.
- **Hair and beards** are one solid shape each (`cap` and `solid` in `hairKit`), thin at the hairline, with a few big loose locks. The strands are painted: they fan out from `POLE`, a point on the head for each style (`strands` in `folk.js`).
- **Suits**: `sew` paints a stitched seam, `cord` a piped edge, `ribs` ribbed rubber. They also write a height (`gH`), which becomes real relief in the light. Give them distances in metres.
- `PEOPLE.MORE` holds nine more people for when others move in. Saves name people by their place in the list, so only add to its end. A hair style is a branch in `hairKit`, picked with `style`. The detailed version of a person is only made once you are close.
- A new pose is one more branch in `FOLK.pose`: name the angles you want and the rest stay relaxed. They blink, look at you when you are near, and wave the first time in a while.

## Rooms for your people (`js/venues.js` models, `js/game/town.js` rules)
Survival only. The dorm, bathroom, canteen, bar, gym, movie theater (`cinema`), pool (`swim`) and shops are ordinary rooms (`shell` in `PIECES` says which size) that come furnished: `kit` lists the furniture, `TOWN.furnish` puts it in. The price is the empty room plus every piece, and `refund` gives back the empty room, so taking everything apart pays back exactly what it cost. All of it can also be built piece by piece, and works the same.
- **Using things:** `uses` on an item lists the places people use it: `[x, height, z, turn, pose, hips]`. `does` says what for (`TOWN.DOES`): being clean, having fun, or a treat from the shops. `eat` is a table to eat at. `TOWN.use` walks somebody there, onto it, and off again (`c.back` is where they get off). A new pose goes in `pose()` in `folk.js`.
- **Leave the doorways free** in a `kit`: nothing within 0.8 of the middle of a wall square.
- **Happiness** (`TOWN.happy`) is 0 to 1: a bed, being clean, fun and meals at a table. Being unhappy has no cost: nobody leaves or works less. The panel shows a word for it, and one line on what would help next.
- **Movie theater, pool, shops** (`js/game/shows.js`, `SHOWS`): the film is drawn in code, 48 seconds round, 12 pictures a second and only while you are near. The pool's water is two sliding sheets of one drawn pattern. Neither has an effect of its own. A film is the most fun; the pool is fun and gets people clean; the shops give a treat, which comes on top (`TUNE.nice`) and makes up for something missing. Shoppers pay one piece of whatever you have least of (`bought`) and walk off with a bag (`c.bag`).
- **Bar and shops that are part of the building** (`js/shops.js`, `SHOPS`): one item with its own back wall, sides, lowered ceiling, lights and name over the front. `KINDS` lists them: names ending in `1` are for square rooms, in `7` curved to a round tower, `bar3` is narrow. The bar (The Deep End), clothes (Dry Goods), books and toys (Shelf Life), flowers (Coral Arrangements) and the canteen (Kelp Yourself, `food1` and `food7`, the kitchen people eat from: `front` is where they are served). `store` draws what every shop shares (floor, bays, show windows, till, name); a new shop is a function that calls it with its colors and shelves and fills the bays, plus two `twin` lines. A `leaf` shows one side only: `both` draws the two. Everything is drawn straight, front to +z, and `run`, `line` and `put` curl it when `o.R` is set, so one drawing serves both. `solid` says where you can't walk, as boxes on the straight drawing. The item gets `built` (no soft shadow under it), `arc` (what is solid) and `pts` (its real outline, for placing). Piers in the back wall hide the tower's columns. Towers that get slimmer use `SLIM` in `js/game/skyline.js`. From the sea the back shows as warm lit panels. The older counter and stalls (`barc`, `shclo` and so on) can still be built.
- **What fills the theater and the pool** (`js/leisure.js`, `LEISURE`): `cbig` is the big screen between curtains for wide floors (`cscreen` is the small one), `snack1` and `snack7` the snack bar (Buttered Buoys), `wet1` and `wet7` the pool bar (The Wet Bar: the same `bar` with other colors, through `look`). They are registered with `SHOPS.enlist`, like the shops. Standing free: `ticket ropes carpet reels` and `hottub cabana parasol guard floats`. An item's `screen` says where a film plays and `tub` where round water goes; `js/game/shows.js` puts both in. The layouts are in `THEME` in `js/game/skyline.js`: `THEATER` gives the seats and what goes in the other places, and a pool on a wide floor has its own `mid` and `ring`.
- `dark` on a room in `PIECES` leaves out the skylight and dims its ceiling lamps.
- **New people:** by day, when the average is over 0.7, you can call the diving bell for the next ones from `PEOPLE.MORE`: as many as there are free beds and oxygen for, three at most, once a day (`TOWN.room`). Nobody comes without being called, except the first three.

## The diving bell (`js/bell.js` models, `js/game/bell.js` rules, `BELL`)
How people arrive (Tyler, Dec 26 2026: "Diving bell is perfect build it!"). A landing pad (`pad`, an item outside, open from the start) gets a visit from a boat, which lowers a bell on a cable. The door slides round, and up to three people walk out under the arch with suitcases, then swim to the nearest hatch.
- `BELL.come(pad,n,first)` starts a trip. `trip.at` goes come, down, wait, open, shut, up, go. The way in is the clearest of sixteen directions (`heading`). Speeds are in `TUNE`.
- The people exist only from the moment the door opens (`COLONY.land`). Walking out is an ordinary task (`task` in `hello`). So a trip is never saved, and closing the game halfway loses nobody.
- `blocked` says where a pad can't go: shallow water, under something, too near your boat. It is asked again before each trip, because you may have built over the pad.
- A pad that is moved or taken apart sends the bell back up.
- In dev mode the bell comes whenever you call it, also when everyone is here already.
- An item can have its own `verb`, `use`, `text` and `clear` (where it can't stand), as the pad does. `base.js` asks for them, so a new thing to use needs no lines there.

## Swimming and the dive scooter (`js/game/hands.js`)
A new survival game starts with bare hands: one holds the multitool, the other swims, at 4, or 5 with Shift. Made, it is a tool in the quick slots: its key takes it out and puts it away (`scooterOut()`), saved as `o` in `inv`. The dive scooter is a blueprint (`scooter` in `loot.js`, both pieces at Outpost 7) and goes 4.6, fast 5.8; every sub is quicker. `hasScooter()` says if you have it. The sandbox, dev mode and saves from before Dec 25 2026 always do (`lt.v` marks newer saves).

## Air, water and food for a base (`js/life.js` models, `js/game/life.js` rules)
- The first tank holds 5 minutes (`AIR` in `survival.js`), with warnings at 1:30, 30 and 10 seconds. Outside, it refills only within 2 m (`AIRBY`) of the pod or a room, close to a running oxygen generator that stands by one, at the surface, or in the sea's own air vents. Turbines, stations and docks give none.
- The multitool reaches 3 m (`TOOLREACH`). A picked building or an open card never stops it: cutting closes them. Holding the button with nothing in reach (`G.fire`, `miss` in `survival.js`) still shows the beam and says why, and cuts as soon as ore comes in reach.
Survival only. One small room, an oxygen generator, a water filter and a farm dome use 8 power together, which is what a turbine makes in the calmest water. The three cost 13 iron, 11 sand and 8 copper.
- **Oxygen generator** (`oxygen`): each one with power supports 6 people in its own base (`OXYGEN`), however many rooms it has. You and the colonists (at the first base) count. The base's oxygen level climbs slowly while it runs (`breathe`, `FILL`), dips when you add a room, and sinks over 4 minutes without power. Rooms fill half a tank at 0% and the whole tank at 100%. The level is kept per room in `m.o2`, saved in `pw.o`. Outside, it fills your tank within 7. A turbine or solar raft on its own fills half.
- **Water filter** (`filter`): drinking water, and every bed on the same power grows three times faster.
- **Farm dome** (`farmdome`): a 2 by 2 room with tall windows and a glass roof, so nothing can be built on top. `SUPPORT.furnish` gives it four big quarter-round beds (`domebedbig`), with paths between them, planted and 40% grown. They are part of the dome: free, and can't be moved or removed. `yield` on an item multiplies its harvest.
- **Big farm dome** (`bigdome`): 3 by 3, three times the food for 14 iron, 18 sand and 5 copper, and 4 kW. The same four beds in the middle, eight long ones (`archbedbig`, `archbedbig2` is its mirror image) in a ring, and a fruit tree in each corner. `kit` in `js/game/life.js` lists what a dome comes with. Ask `DOME(t)` if something is a dome, never the name.
- **Bigger beds (Dec 27 2026).** The beds have about twice the ground they had and give 3 times a normal harvest instead of 2. The small ones (`domebed`, `archbed`, `archbed2`) stay in the code for old saves. `SUPPORT.upgrade` swaps them on loading, in place, and keeps the crop and its age. A dome where the player's furniture stands in the way keeps its small beds until there is room. `BIG` and `SMALL` in `js/life.js` hold where each size goes.
- Crops: corn and peppers joined the list. Big plants (`wide`) use every second place in a long bed.
- None of this can hurt you. A base without them stays dry and safe.
- `SUPPORT.goal` sets the goals after the first room and turbine: air, water, food. The water and food line in the power panel is `SUPPORT.status`. When all three run, the game says so once (`G.life`).
- **Fish farm** (`js/game/fishfarm.js`, `FISHFARM`): a round net pen for the sea floor outside, 2 power. A batch of fish takes 7 minutes with power and three times as long without, then waits until you or a colonist on the Farm job brings it in: 10 food into `base.food`, and the next batch starts by itself. How grown it is sits in the item's `age`. All pens share one mesh of fish. `round` on an item makes it solid as a circle, `legs` is how uneven the ground under it may be.
- Saves from before this (no `ox` in the save) with a base already built keep full air for free: `G.easy`.

## Hunger, thirst and tools (`js/game/needs.js`)
Survival only. Tyler: "it can kill you but i want it to be very forgiving". Every number is in `TUNE` at the top of the file.
- A full stomach lasts 30 minutes, a full drink 20. Neither drops in the first 15 minutes, in the pod, or in a room with power.
- Warnings at a quarter left, at empty (you swim slower for 5 minutes) and for the last 2 minutes. Then you wake in the pod with everything you had.
- The pod fills both bars to half, free, forever. A water filter with power fills water. Food comes from grow beds and wild sea grapes, and counts double from a kitchen with power. Fish come from the fish farm, never from hunting.
- Q (or the button in the dive pack) eats and drinks what you need. Leaving home well fed gives 25 more seconds of air.
- The multitool comes with the pod and cuts ore from the start. It is in your hand (`js/game/hands.js`), or on the scooter's nose once you have one, and shows its parts (`PART`). The blade (cuts sea grapes) and claw (one more piece per lump) are made in the build list under Tools, with the water flask (two drinks) and lunch tin (three meals). The cutter head and lamp head are blueprints in `loot.js`.
- How designs unlock (Tyler agreed, Dec 25 2026): simple things from the start, better gear from blueprint pieces found exploring, the best from the story. No scanning.
- `NEEDS.has('blade')` says if you have a part; dev mode counts as having all. `NEEDS.podDrink()`, `podEat()` and `bench()` are for the fittings inside the pod.
- Saved as `nd`; saves without it start with both bars full.

## Inventory and quick slots (`js/game/inventory.js`, bar in `js/game/toolbar.js`)
Eight slots along the bottom, keys 1 to 8. A new game has the multitool in 1 and the builder in 2. I, or the backpack button, opens the inventory.
- Everything the player can carry is a line in `THINGS`. Tools stay in the hand; flask, lunch tin and sea grapes are used at once. A new thing takes the first empty slot by itself, once. A slot whose thing ran out stays, dimmed.
- "Empty hands" (`none`) puts the tools away: two open hands, no beam. Its key again, ore or sea grapes bring the multitool back. It shows in the inventory and takes a slot by itself, also in older saves.
- In the window: pick a thing, then a slot, or drag it, or press 1 to 8. Building materials are in the shared stores, so the window only shows them. Gear and keepsakes are shown too (`LOOT.gear()`, `LOOT.kept()`).
- `TOOLBAR.builderKey()` gives the key for hints on screen, because the builder can be moved. B always works.
- Saved as `inv`; saves without it start with the two tools and whatever was made. The sandbox has no inventory, only the builder.

## The bar along the top (`css/topbar.css`)
One bar for everything you keep an eye on: your air, water and food, the shared supplies, then the base, or the sub you are in. Don't add another readout to the screen, add a cell: the top of `css/topbar.css` says how. Anything hanging under it uses `--bar`, the height where it ends. Two or three rows on a phone. Each cell is a round gauge with its picture in the middle: `dial(cell, how full, what would be added)` in `hud.js` fills it. The picture and color come from the cell's class (`--i`, `--c`). A cell is as wide as its words, so text can't overlap; on smaller windows the least needed words go first, then the base moves to a second row.

## The small map (`js/game/minimap.js`)
A round map under the top bar while you swim or drive a sub, 115 m in each direction, north up. It shows the sea floor, bases, places you have found, your subs, and home, which stays on the rim when it is out of sight. Tap it (or press M) for the big map. It hides inside the pod and on phones held sideways. The floor picture is painted half a millisecond a frame and only again after 30 m.

## Travelling in dev mode (`js/game/travel.js`, `TRAVEL`)
In dev mode the big map has a list beside it: back to base, the boat or the pod, every landmark, the next coral garden (the home ones, then one of each kind from the far sea), the next find in the sands and the next hot vent. Tapping a landmark's dot works too. Normal games never show it. A new place in `PLACES` gets a button by itself, and new entries in `GARDENS` and `VENTS` join their buttons. `stand` finds an open spot that looks at the place; `FACE` can name the best side (an angle from the middle of the place). A big place can name its own spot instead, with `arrive:{at:[x,y,z],to:[x,y,z]}` on its entry in `PLACES`: where you swim and what you look at, in the place's own directions, with y above its floor.

## Unstuck (`js/game/unstuck.js`, `UNSTUCK`)
The "Unstuck" button on the pause menu. At a landmark (`EDGE` metres round it) it uses `TRAVEL.go`, so a new landmark works by itself. In your rooms you stand at the nearest hatch, aboard you are back in the cabin, and anywhere else it finds the nearest open water with nothing overhead. A sub you are driving is put in open water with you in it. Works in every game, not only in dev mode.

## Finding pieces in the build list (`js/game/catalog.js`, `CATALOG`)
Seven big tabs, and under each a few short lists, so there is little to scroll. "Find a piece" searches every name, plus everyday words in `ALSO` ("electricity" finds the turbine).
- `TABS` (in `base.js`, with lines from `furniture.js`, `venues.js` and `yard.js`) holds the short lists. `GROUPS` says which big tab each is in: a new short list must be added there, and the `build list` smoke step checks that nothing is left out.
- Keep a short list to two rows, about 16 pieces. Split it when it grows past that.

## The builder (`js/game/toolbar.js`)
- Taking the builder out opens the build list. Pick a piece, aim, click to place, or right click to go back to the list. With nothing picked, a click or right click opens the list again; Escape, clicking the sea, the Back button or a right click anywhere closes it (`leave`). A right click, B or Back always goes one step back: piece, list, sea. The list only shows while it is open (`D.menu`).
- Cutting ore or sea grapes brings the multitool back by itself. `TOOLBAR.out()` says if the builder is in hand. It takes the dive scooter's place on screen, and shows indoors too.
- The supply crate in the pod holds `KIT`: a small room, a turbine and an oxygen generator. The player gathers the rest. It opens once (`G.kit`, saved as `kit`); older saves get it too.
- It shows in the view from above too, and the sandbox has the builder alone. Its slot glows until you use it or have a room.
- **One pool:** `G.res` is the only place iron, sand and copper are kept. Everything gathered or dug goes straight in from anywhere, and building spends from it (`pay`). Nobody carries ore (Tyler, Dec 26 2026). `load` in `main.js` moves what old saves had in a bag or a sub's hold into it.
- First goals: `GUIDE`, below. Games from before it get the crate, a small room and power from `goal` here, then the ones in `needs.js` and `power.js`.

## The first ten minutes (`js/game/guide.js`, `GUIDE`)
One goal at a time for a new game, in the goal line that was always there: on the boat, first room, power air and water, company, a strange signal that leads to the galleon. Then the usual goals take over (`storyGoal` in `survival.js`).
- `STEPS` is the whole tutorial: `done` looks at the game, not at how you got there, so steps skip themselves and nothing is ever locked. `wait` lets a step pass by itself. To change the order or words, change that list. Only ask for things that are open from the start.
- `want` names a piece: the build list opens on its shelf and it glows until it is built.
- The signal is a purple mark on the heading strip, the small map and the big map (`GUIDE.signal()`). After a while the usual goals show at home, so nobody has to go.
- Leaks, trouble, hunger and thirst go before it. It works in dev mode too.
- The steps before the signal are only on show within 140 m of home (`near` in `storyGoal`), so they don't follow you round a wreck. They come back when you do.
- Tips on what to build next only show near home (`GUIDE.home`), and with nothing to suggest the goal line goes away. How to ride a train is said once (`MONO.hinted`).
- Saved as `gd`, only while there are steps left. Saves without it never see it; new games get it from `START_STORY`.

## Inside the rooms (`js/shell.js` shapes, `SHELLFX` in `js/game/graphics.js` light)
The look every room and new building shares: pearl white frames, panels with real edges, a dark blue skirting, warm oak floors, thin aqua and warm white light lines. Orange only as a small accent.
- `SHELL.wall(k,type,w,zi)` dresses a wall, `frame` goes round a window, `ceiling` and `column` do one square. Nearly all of it is `k.fine`, so it isn't drawn from far away. Between .9 and 2.4 high keep it flatter than .06, because pictures hang .07 in front of the wall.
- `SHELL.slab` makes a floor or ceiling of one 5 by 5 square that knows its walls and its lamp (a code in the uv). The surface effect uses that for dark edges, the border in the wood, and lamps and windows mirrored in the floor (`mirror`). It is worked out per dot, with no extra lights or pictures. Anything else keeps the plain look. It only works for squares on the building grid.
- `uRoom` is the room's soft light. It comes from the middle of each square, so things have a bright and a dark side. The one real lamp (`lampR`) hangs at 2.1 and barely touches ceilings, or they turn white.
- Skylights are open: the ceiling has a hole and you see the water. Indoors, sunbeams within 5 m of you are left out and lamp glows are smaller, because walls cut them into hard streaks.
- `HOME.fit` puts a soft shadow under every piece of furniture that stands on the floor.

## Furniture (`js/furniture.js` models, `js/game/home.js` television)
- Every piece is a line in `ITEMS`, and its place in the build list (`TABS`) and price (`COST`) are at the end of `furniture.js`. **Never change the name or floor size (`w`, `d`) of a piece that players already have**, or saved bases end up with things inside each other. `bunk` is the full bed, `bunks` the bunk bed.
- Marks on a piece: `beds` lists where people lie (a bunk bed has two places), `seat` where you sit, `cook` means meals can be made there, `wall` hangs on a wall, `flat` can be walked on, `tree` holds a fruit tree. Use the marks, not the names.
- **Kitchen pieces** are .75 wide, which is a whole number of placing steps (.125), so they line up on their own. Wall cupboards (`row`) all hang at one height (`at`).
- **Fruit tree** (`ftree`): apples, oranges or lemons. After picking, a tree goes back to `back` in `CROPS` instead of to a seedling, so it bears again without planting.
- **Television:** all sets share one drawn picture, 12 times a second, only with somebody near. E turns one off (saved as age 1).
- Shapes to build with: `soft` (cushions), `cloth` (blankets that hang over an edge), `board` (soft-edged planks), `trim` (door frames; `ring` costs ten times as much).
- Finer shapes, exported by `FURNITURE` and used by `js/venues.js` too: `tube` (round pipes, also thin ones), `slabOf` (any outline with soft edges), `facet` (crisp flat faces), `kernel` and `tub` (popcorn), `canopy` (a striped cloth roof that sags). Avoid `k.rb` for big bodies: its edges are cut off wide and look plain. Use `board` or `soft`.
- **Shine:** indoors, metal (2, and the BRASS and STEEL colors on their own), glossy (21), paint (0) and varnished wood (29) mirror a made-up room (`around` in `js/game/graphics.js`). Use 21 for ceramic, enamel and lacquer. Pale things close to a lamp are held back, so they no longer glare.
- **Clear glass** (`k.gl`) nearly vanishes when you look straight at it. Give it a solid rim and base, and let what is inside touch the wall (`drink` in `js/venues.js`). Labels and stripes need 2 mm of air or they flicker from afar.
- Small parts disappear beyond 14 (7 on a phone) and cast no shadow, and furniture is not drawn beyond 48 (28). Lower picture quality shortens both (`closer()` in `loading.js`). Keep a piece under about 10,000 triangles.
- Fittings on solid walls stay out of the band from .9 to 2.4 high, where pictures and cupboards hang.

### Fill this room (`js/game/furnish.js`, `FURNISH`)
For players who don't want to decorate every corner. "Fill this room" is a button on a room's card and the first picture in the Furniture tab. Pick a style, and the pieces go in one by one, paid for like any other. Then: Keep it, Try another look, Another style, or Take it all back for a full refund.
- A style in `STYLES` is a list of steps for a room of n squares: a group against a wall (`SETS`: a bed with a nightstand, a kitchen row, a television with a couch facing it), a single piece, a rug, a pot or a picture. New furniture only shows up here if you add it to a style, `POTS` or `PICS`.
- What is already in the room stays. Doors, stairs, people and the way between them stay clear: `reach` floods the floor to check. Tall things avoid windows, and pictures and wall cupboards need a solid wall.
- If materials run out, the rest is left out and the card says how many.
- `FURNISH.plan(m,style,seed)` only makes the list. The same seed gives the same room.


### Name signs (`js/game/signs.js`, `SIGNS`)
A sign costs 1 copper, hangs on a solid wall or above a door or hatch, and opens a card to write on as soon as it is placed (up to 20 letters, with a first idea taken from the furniture in the room). E writes on it again. The words are `name` on the piece, the optional tenth value of a piece in a save, and moving a sign keeps them. While you type, the text box keeps every key from the game.

## Hot vents (`js/vents.js` shapes, `js/game/vents.js` lava, smoke and rules, `SMOKERS`)
- `VENTS` in `core.js` says where they are. Three looks are shared by all of them; only the hot ground is made for each vent, because it follows the sand.
- Two small effects: `mLava` (seams in the ground and on the chimneys) and `mSmoke` (smoke and sparks). The graphics card moves everything, nothing is worked out per frame.
- Chimneys are solid for the player (`SMOKERS.solid`). `WILDS.hot` keeps grass off the hot ground.

- A geothermal plant (`geo`, `vent:1` in `TYPES`) stands over a vent without hiding it. `SMOKERS.open()` lists the free vents, `where()` is the hint with distance and direction, `marks()` puts them on the compass while you hold a plant. `vent`, the old city's power plant, does hide the vent.

## Ship's lights
`k.beacon(x,y,z,color,glow,size)` is the caged light on roofs, docks, stations, turbines and antennas: green on one side, red on the other. Its glow breathes (a size below 0 in `k.lamps`, read by `mHalo`). `k.lamp` is still the plain small ball.

## Things for the outside (`js/yard.js` shapes, `js/ads.js` ads, `js/game/outside.js` lights and screens)
- Path light, sea lamp, floodlight, garden bed, round planter, radar dish, billboard, screen tower and TV tower, in the Outside tab. The marks each one can have are listed at the top of `yard.js`.
- **Where:** the sea floor, a foundation, or the flat roof of a room (`roofAt`, saved as `out` 2). What stands on a roof moves, rises and is taken apart with its room, shares its power, and stops a room being put on top.
- **Lamps are not real lights.** Their bright patches and beams are one mesh for the whole base, drawn at night only. The one real light that lights rooms while you are inside is lent to the lamp nearest you outside (`OUTSIDE.lend`), so the number of lights never changes.
- **Screens** share one picture, drawn once, and one effect that moves the ads. Add an ad as a line in `ADS.L`. Made-up brands only.
- Click a lamp with the builder to change its color, a billboard to change its ad. The choice is saved as the item's age.
- Lamps and garden beds need no power (`free`). The rest use 1 or 2 kW and stop or go dark without it. A piece marked `gap` can be swum under or around higher up.

## Fitting pieces together, moving and taking apart (`js/game/fix.js`, aiming in `js/game/base.js`)
- **One height:** `LEVEL.plan` finds a height that suits a new piece and everything it touches. If the sea floor is too high for it, or it joins two bases at different heights, the bases move (up to 5) with everything and everyone in them. A new piece within 8 squares of a base starts at that base's height when it can.
- **Height:** E and Q (or Raise and Lower on the card, or the wheel for pieces that don't turn) put a new piece a metre higher or lower. If it joins a base, the whole base comes along. The card of a room or foundation has the same two buttons. Legs are up to 40 long (`LEVEL.legs`).
- **Aiming:** point at a side of a room and the new piece goes on that side; point at the roof and it goes on top (`pointAt`). Spots that touch your rooms win over spots that leave a gap.
- **Move something, Take something apart:** two buttons on top of the build list, once there is something built. The next click on a piece does it (`FIX.start`, `FIX.go`).
- **Move and take apart:** with the builder out, aim at a room, furniture or building. While you place something, the mouse wheel or R turns it (`spin`). R moves a finished piece, holding X takes it apart and gives everything back. A click opens the same choices as buttons, which is how it works on a phone. A room moves with its walls, furniture and plants (`FIX.carry`), and R turns it. Doors are placed by the player (Tyler, Dec 26 2026): a set of joined rooms with no hatch is `FIX.sealed`, the goal line says so, and with the builder in hand you get a hatch to place as soon as the room is ready (`FIX.door`). Hatches and solid walls are free.
- Buildings are light gray (`HUL` in `models.js`); vehicles and furniture keep the brighter white.
- **Light indoors:** `uRoom` in the shader lights everything dry while you are inside, more at night, so it needs no extra lamps. Rooms without power use `mDark` and stay dark.

## Towers, the grand dome and the elevator (`js/skyline.js` and `js/spires.js` models, `js/game/skyline.js` rules, `SKY`)
- The look for new buildings: smooth and futuristic, pearl white, big glass, thin light lines, wood floors and plants. Everything can be walked in.
- `PIECES[t].sky` marks them: `round` (3 by 3 squares), `long` (4 by 3) and `grand` (5 by 5 without corners). The outline is a circle of radius `R`, pulled apart by `a` along its length.
- **Inside a new round building**, call `SKYKIT.dry(k,s,L,cuts,up,dn,o)`: oak floor, ceiling, dark skirting, pearl sill and light lines for any outline, with holes for stairs and elevators and an open middle (`o.mid`). `SKYKIT.post` is a column. The floor carries its distance to the wall in the uv (600 and up), which the surface effect uses for the dark edge, the laid border and the sea mirrored in the floor (`mirrorRound`). List the points of a `band` from top to bottom if it should face into the room.
- `js/spires.js` has the other shapes: `wide` (5 by 5 without corners, a base with a roof garden), `twist` (an oval that turns a bit on every floor) and `spire` (slimmer on every floor, with a glowing needle). What makes a tower look like itself is in `SKYKIT.STYLE` (`frame`, `roof`, `line`). A shape that is not round has `sky.rad(angle, floor)`; `rho` bends its glass out to every door, so doorways always meet the next piece. `rim` in `SKY` is the same line for walking.
- A tower goes up floor by floor. Each floor is a piece of its own. Any tower stands on any other that is as big or bigger, as long as the elevators are in line (`SKY.fits`, `pit`). With one in hand, aim at the upper half of the top floor to go on top, lower to go beside it (`SKY.above`). `HIGH` is 10 floors.
- Where a smaller tower leaves part of a roof free there is a garden terrace; same squares but another shape gives a white ledge (`SKY.spec` tells the model what stands above and below).
- "Add a floor on top" is on the card of every tower and on the elevator's (`SKY.raise`). You pick what the floor is, with the full price, or an empty one. The use is kept in `m.use` (last in the saved piece, optional) and names the elevator's buttons.
- The dome is one building of three floors: `grand1` and `grand2` (the balconies), the great tree, the hanging plants and its elevator come and go with it (`SKY.fit`). Never save or sell those apart.
- **The great tree** (`js/greattree.js`, `GREATTREE`): `LIMBS` and `TIPS` are its shape, and leaves, blossom, lanterns, moss garden and petals all follow from them. While you are within 15 metres you see the full one (about 140,000 triangles), else a light one (11,000), which phones and low picture quality always use. `fit` swaps them; any item can have a `fit(g)` that runs when it is made.
- Doors are only where `SKY.ports` says: the middle of each side. They line up with rooms and corridors at every floor, so corridors can run between towers. One held by a building within four pieces gets no legs.
- The elevator (`lift`, or `lift0`, which comes with a building) serves every floor straight above it: `SKY.spans` sets `lo` and `hi`. Without power it still goes down. Colonists wait for the cab and ride (`seek` in `colony.js`, `SKY.ride`).
- "Fill this floor" (`THEME`, `MARKET`, `VIEW`) places furniture in four corners seen from the elevator, skips what does not fit, and costs the normal price. A wide floor has eight more corners, and the third entry of a theme can plan bigger floors its own way (`THEATER`).
- While you aim one, it keeps its place and says "Back up a little" if you are in the way.
- `U.uHome` lights dry surfaces warmly when seen from outside at night. It is off indoors and in a base without power.
- Cost: a furnished dome, a three floor tower and a two floor tower together draw 5.1 to 5.4 million triangles with the reef at the best quality.

## The apartment tower, windows and skybridges
- `oval` (`js/spires.js`): "Apartment tower", 7 by 5 squares without corners, a long soft oval with balconies in waves. `sky.X` is how far out the doors at its long ends are; `sky.same` says every floor has the same outline. Its "Apartments" are the plan `suites` (`js/homes.js`): four bigger homes whose quarters are mirrored, not turned (`mirror`).
- **Windows** on a tower floor's card (`SKY.windows`): `m.glass` is `clear`, `frost`, `tall` (light gray panels just outside the glass, with tall windows frosted up to your chest) or `port` (the same with portholes), saved last in the piece, optional and free. "Homes" floors start frosted. A floor with inner walls keeps its own mix until you pick something else. Models: `HOMEKIT.frost`, `HOMEKIT.portholes`.
- **Skybridge** (`js/bridge.js`, `js/game/bridge.js`, `BRIDGE`): a kind of corridor (`HALL`) of one square per piece that joins only at its two ends and turns by itself. Put one on a building with another straight across, up to 9 squares, and the whole bridge comes at once (`reach`, `finish`). Each piece knows its place in the bridge (`sp.run`), so the arches run on. A piece with something right above it has no arch.

## Apartments: inner walls on a floor (`js/homes.js` shapes, `HOMEKIT`; `js/game/homes.js` rules, `HOMES`)
- The first sample, for Tyler to walk through before there are more: "Apartments" for a Terrace tower floor, four homes round the elevator, each with a front door, kitchen, living room, bathroom and two bedrooms.
- `HOMEKIT.PLANS.flats` holds one quarter: walls with their doors, frosted glass (`milk`) and tiled floors. The other three are the same quarter, turned. `HOME` in `js/game/homes.js` lists the furniture the same way. A new plan needs both, a name in `THEME` and a line in `HOMES.fits`.
- The walls belong to the floor: `m.plan`, saved after `m.use`, optional. They come free with "Apartments", only on an empty floor.
- `HOMES.hit` keeps you, the colonists and furniture out of the walls (`SKY.stand`, `SKY.holds`). `HOMES.between` stops a colonist from using a bed through the wall from the room next door (`standBy`).
- Doors open for you and the colonists and never block the way. Only the 26 leaves closest to you are drawn.
- Leave at least 60 cm between furniture, or colonists can't find the way: the smoke test walks to every bed.

## Furniture and buildings seen from far off (`js/game/faraway.js`, `FARAWAY`)
- Every room also has one shape with all its furniture in it, with about a tenth of the triangles, which takes over 30 m out (13 m on a floor you are not on, 8 m for one with inner walls) and shows up to 230 m (90 on a phone). It is one draw for a whole floor. New furniture needs nothing extra: `thin` joins corners that lie close together.
- The richer buildings (over 9,000 triangles: tower floors, stations, docks, farm domes) get a light version the same way, made a little at a time.
- Anything that adds, drops or moves things indoors without `addItem`, `dropItem` or `refreshBase` must call `FARAWAY.stale()`.

## The finished city (`js/game/showcase.js`, `SHOWCASE`)
Dev mode only: "Open the finished city" in the pause menu starts a new game called Finished city, for pictures and film. It is made of ordinary pieces with the ordinary functions: `TOWNS` is the plan in squares, `FILL` what each floor is for, `PANES` the windows of some floors, `SAND` the things around it. Heights are measured when it opens, so it still fits after the ground changes. Its rooms bring their own power (`old`). It never touches another save.
- **It keeps itself up to date.** A city remembers its plan and what stood in it (`G.show`, saved as `city`). After you change the plan, a city nobody built on is made anew in the same save the next time it is opened, and keeps what the player found and carried. One with changes is left alone, and a line offers the newest. There is no version number to raise: `PLAN` is worked out from the plan itself.

## Stairs and ladders
Aim at the floor of an upper room and they go down to the room below; anywhere else they go up. The spiral stairs end in a landing over the last gap (`stepH`, `STEPOFF`), and the rail leaves that side open. `railing` keeps you and the colonists from walking through the rails; you get on below `STEPON` and off past `STEPOFF`.

## Sloping corridors
- **Blinking** (two surfaces at exactly the same place): keep every face at least 3 mm off its neighbours. The outside of a room's wall stands 6 mm in front of its floor and ceiling edges, a corridor's hoops lie on the floor strip, and the yellow treads go between them. `k.pipe` closes both ends by itself, but a pipe on a wall should still go into something (`socket` in `rooms.js`).
`ramp` is two squares long and joins one level to the next. It starts at a side of your base (`aimRamp`); the wheel or R switches between up and down. It fills both squares on both levels in `cm` and opens only at its ends: use `portOf`, `mateOf`, `joined`, `sideY` and `onRamp` rather than comparing levels yourself. Levels run from `LOW` (-3) to `HIGH` (4), so a base can go below where it started; it rises by itself to make room. A room with nothing under it gets legs down to the sand (`below`).

## Corridors
A corridor square takes its shape from what it joins (`hallShape` in `rooms.js`): a straight tube, a round bend, or a crossing where three or four meet. A closed end is round, with a porthole, plate or hatch (`cap`). `turn` is a corridor that always bends; R picks which way (saved in `r`). Use `HALL(t)` for both kinds, `facesOf` for the sides that can hold a hatch or window, and `hatchOff` for where a hatch stands.

## Walls
New rooms start with solid walls, so things fit against them; windows go in one wall at a time from Walls and windows in the Base tab, or by clicking a wall. Domes start with tall windows and corridors with glass (`first` in `base.js`). A wall with nothing saved is a window (`plain`), which keeps rooms from older saves as they were.

## The hidden city
`SOLO=true` in `js/game/survival.js` hides the sandbox town and every city building except `KEEP` (station, dock, turbine, solar raft). Set it to `false` to bring the whole city back. City buildings in old saves stay where they are. Rooms now make the air tank bigger, as city buildings did.

## Places (`places.js`)
Landmarks and notes: The Cold Comfort (an aircraft carrier, own section below; it replaced a small steamer, the Marigold, in Dec 2026 and kept its id `wreck`), Lantern Cave, The Listening Ring, Painted Arch, Outpost 7, Old Grandfather. Only Outpost 7 is near home; the others are 500 to 1000 out, nearest first: Old Grandfather (Turtle Meadows, north), Painted Arch (Table Reefs, south-east), The Cold Comfort (level sand by Ember Ridge, north-east), Lantern Cave (south-west, by the kelp), The Listening Ring (edge of the Quiet Deep, east, 112 m down). Move one by changing its `at`; past 402 the ground under it levels itself. Reaching Outpost 7 gives you the neighbors' chart, which marks the rest with a ? on the map. A place farther than 230 away is not drawn. `PLACES.species` has 13 swaying plants and animals to use anywhere. Crates, blueprints and keepsakes lie around them, see `loot.js`. The Lantern Cave has no crates (their balloons went through its roof); they are marked `off` in `js/loot.js` so the finds after them keep their numbers in old saves.

## Atlantis (`js/atlantis.js` shapes, `js/game/atlantis.js` looks and light)
The ruins stand on a flat rock in a round chasm at (1150, -60), past The Listening Ring, floor 100 m down. `ATLANTIS.PLAN` holds the layout; everything is in the city's own space (0,0 is the temple, y 0 the ground, the avenue runs along +z), and `toWorld`/`toLocal` go between. Two terraces, the temple with the crystal heart, the giant with the trident, the avenue with a broken gate, a second fallen giant (head and hand), aqueducts, 28 towers, about 130 houses, an arena (`arena`) and an observatory with a turning golden globe (`observatory`). A royal palace and a great library stand on rocks of their own at the far corners (`js/palace.js`, `js/library.js`), each with a causeway from the first terrace. No finds, blueprints or story yet, on purpose. Tyler: this was the last time the city grows (Dec 26 2026).
- **Going in:** the hall under the temple (`hall`, doors on both sides of the upper terrace, or down through the round opening under the crystal), four houses by the avenue (`villa`, places in `PLAN.villas`), the arena, the observatory, and every room of the palace and the library. No finds in them yet. Spots left empty for relics, each a bare stand in a ring of light: the palace strongroom, the library's hall of inventions and the rare books behind the bronze gate, and the stand in the archive. The round bronze door in the archive has never been opened.
- **The palace** (`PALACE`): cellar and boathouse, great rooms, private rooms and a roof garden, one function for each room. A round shaft in the king's study drops into the strongroom.
- **The library** (`LIBRARY`): a round hall with three galleries under one dome, four wings with two floors and a roof terrace each, and the archive below, down the well of light. The sky machine in the middle turns (`part.turn`). Scrolls and books are only here and in the king's study, not in the temple (Tyler).
- **Building with stone:** `js/masonry.js` (`MASONRY`) has walls with doors and windows, floors with holes, domes, stairs, shelves and furniture, and each also stops the player. `ATLANTIS.kit.within(k,F,f)` makes everything inside `f` count in a building's own space `F`, solids, lamps and plants too. A building adds its maker to `ATLANTIS.more`. Rooms are drawn within 48 m and cast no shadow (`part.dark`). `inside` takes daylight away, so lamps show
- **What stands inside:** `things` places it all: throne, model of the city, chests, busts and golden dolphins in the hall; busts, dolphins and a ring of light round the crystal; a shell chariot in the arena; a spyglass and planets in the observatory. Small fish circle in the hall (`fish.low`). The dolphin statues (`dolphinG`) are the living dolphin from `creatures.js`, bent into a leap, so they follow if it changes. Keep new things off the lines and out of the doorways.
- **Lines of light:** `light` draws a ribbon that can fade in and out, `way` a paved side way with one down the middle. They all lead to the temple: from the sand up the avenue and both stairs, with branches to each door you can go through (`ROADS`). A line never stops at a step: give `way` a `lead`, the points from inside the building down to the paving, and put a `chute` or small ramp under it. `lie` is the height of the line on the paving, `wayAt` keeps plants and rubble off.
- **Finding it:** it is `secret`, so the neighbors' chart does not mark it. In dev mode the map (M) can take you there (`js/game/travel.js`).
- **Making it:** nothing exists until you are within 460 m. Then `ATLANTIS.parts` is a generator that makes one piece at a time, 4 ms a frame (9 when close). The giants are made from distance formulas by `skinOf`. Phones get fewer houses and coarser statues. Houses are joined into 16 slices of the city, so there are few things to draw.
- **Look:** one effect, `mRuin`, with its own surface kinds: 40 blocks, 41 fluted column, 42 key pattern, 43 old gold, 44 mosaic floor, 45 line of light, 46 crystal, 47 statue stone, 48 window, 49 round picture, 58 painted shelves of books, for phones (`uv` in metres, one whole number of `v` for each shelf), 59 real books and scrolls (`volumes` in `masonry.js` says what its `uv` means). Crystal light is worked out in that effect for the nearest few lamps (`lampsStep`), so no real lights are added. A lamp with `reach:0` is only a soft halo and costs none of those places.
- **Water and ground:** `ATLANTIS.calm` makes the water clearer and sunnier there, `ground` shapes the rock, `near` colours it and `street` keeps wild plants off the avenue. `wilds.js` calls these. Walls are simple shapes in `ATLANTIS.solid`, asked by `solidAt` in `player.js`: a new building needs its `block` or `bar` too.

## The Greedy Magpie, a pirate galleon (`js/galleon.js` shapes, `js/game/galleon.js` looks, light and relic)
A 90 m galleon with a hole in her side, on the Long Sands at (-292, 507), about 585 m from home. Everything is in the ship's own space (x across, the hole is on +x; y up from the keel; z along, the bow is +z), tilted against the sea: use `GALLEON.toShip` and `toWorld`. She was sunk by greed: the crew kept a shiny thing that hummed.
- **Inside:** hold with treasure, vault, brig, gun deck, four cabins, chart room, crew's hammocks, galley, long room, captain's cabin, bedroom. Each is a function; the decks are at `PLAN.hold gun main quarter poop fore`. Stairs and hatches join them all; the middle window of the captain's cabin is missing, so you can also swim in from behind.
- **Walls:** `solid` is a net of small cells noted down by `block`, `note` and `bar` while the ship is made. A new wall needs one of them. `wall` and `side` do it for you and take doors.
- **Making it:** like Atlantis, one piece at a time, within 330 m, drawn within 265 m. `PLACES.list.galleon` has `own`, `ground` and `reach`, so `wilds.js` lets her shape her own sand. Don't change `ground` much: saves may have bases near.
- **Look:** Atlantis's effect with four more kinds: 50 old planks, 51 coins, 52 old gold, 53 leaded window. Indoor wood has a glow below 0: that much daylight is taken away. Lamps go through `RUINS.shine`; the first is the relic's. Sails are cloth with holes that sways (`cloth`). Slower levels get fewer corals and fish and fewer shadows.
- **No blinking:** never end a board exactly level with a deck: both would be drawn in the same place and flicker. `wallShelf` puts a shelf against the leaning side. The flag is moved per corner each frame by `wave`, only within 170 m.
- **Hull:** `boards` lays real overlapping planks outside, `skin` is the smooth inside. The raised decks lean, so anything on their front edge goes at `z + shift(z, y)` (see `FRONT` in `topside`). The flag's skull is worked out per spot of cloth by `roger` in `js/game/galleon.js`.
- **The relic** is a find (`t:'relic'` in `loot.js`, saved as `galleon6`), humming until taken. `MAGPIE.bench()`, asked first by the workbench, adds `everlight` to `LOOT.made`. That opens every piece marked `relic:'everlight'` in `ITEMS` (`MAGPIE.known`, asked by the build list).
- **The reward**, in `js/game/everlight.js`: an indoor lamp and an outdoor post that shine without power. Change the pieces there to change the reward. A next relic would need its own place, find and mark; the build list already understands any mark.
- **Dev mode:** the list beside the map takes you there (`MAGPIE.go`).

## The Cold Comfort, an aircraft carrier (`js/carrier.js` and `js/warbirds.js` shapes, `js/game/carrier.js` looks and light)
A sunken WWII carrier at 525,-470, about 150 m long, with ten plane wrecks round her (fighters, bombers, two little scouts and a flying boat you can swim into) and a submarine, the Small Fry, beside her (Tyler, Dec 27 2026). Respectful and calm on purpose: everybody got off, no real ship's name, no enemies. The name, the hull number 12B and the notes are Claude's picks. No relic yet (Tyler wants those later); the cold room and the bridge have room for one.
- Rooms, low to high: engines, boilers (behind the hole in her side), magazine, stores, cold room; sick bay and barber, mess with an ice cream machine, bunks, ready room, parachute loft; the hangar; on the flight deck the tower with plot room, radio room, the captain's cabin behind it, bridge and an open top. Ways in: the hole, four roller doors, two lift wells, the hole in the flight deck, the tower door. The submarine has four rooms: torpedoes, a room to eat and sleep, control, engines. The bomb store has the Big Nope, an atomic bomb that is empty and full of teacups. The planes have a yellow star on the wings and an ice cream cone on the sides (`badge`), never a real country's mark: Tyler asked for that.
- `CARRIER.PLAN` holds where she lies and the height of each deck. Shapes are in the ship's own space: bow +z, port and the hole +x, tower -x. `toWorld`, `toShip`, `fromSub` turn between the two. `placed` gives a spot for `loot.js`.
- `solid` answers from the same shapes that draw her, plus a list of blocks (`slab`, `block`, `thing`) noted while she is made. Add one beside anything big you add.
- Floors and walls in `solid` are at least .45 thick on purpose. The diver is checked at seven spots about .45 apart, and could get stuck inside anything thinner.
- `loft` and `lathe` in `warbirds.js` turn every shape the right way out by themselves; use `in` for one that is seen from inside. Planes and bombs were once drawn inside out. A `sheet` without `ci` can only be seen from one side.
- The hull is narrower than the hangar towards both ends, so `hangar` adds floor out to the walls. End walls made by `across` with a width `w` stand upright; without one they lean with the bow and stern.
- `ladder` stairs are solid. Keep two metres clear past every landing: a mast leg once blocked the top one. The top must meet the edge of a hatch, and the fifth number of a `HATCH` says which end is open for it.
- Real plates lie on the floors and boards on the flight deck, and walls have beams on both faces. Phones leave the plates and boards out.
- The ground: `ground` levels the sand, and inside the hull keeps it just under the lowest floor. `lawn` keeps grass out of her, and `tone` makes the sand near her pale and dark indoors (`wilds.js` asks both).
- She is made a few milliseconds a frame once you are within 370 m (`FLATTOP.step`) and shown within 300. Keep each piece in `parts` small, because one piece is made in one frame.
- Paint: kinds 54 riveted steel, 55 rusty metal, 56 dark glass and 57 dazzle paint are in the same effect as Atlantis (`game/atlantis.js`). `dark` in `carrier.js` says how dim each spot is indoors and is stored in the colours, so there are no extra lights.
- Speed, measured without a graphics card: up to 3.3 million triangles at best quality, 2.0 at low.

## Ancient tech: what starts locked (`js/game/tech.js`, `TECH`)
New games start with the basics, and exploring opens the bigger buildings. It is only a start: the rest of the tree is not decided (Tyler, Dec 26 2026).
- **Only games with `tree:1` in the save** (`START_STORY`) have locks. Older saves, the finished city, the sandbox and dev mode have everything.
- **Locked:** every tower, the grand dome, geothermal, the monorail station, the sub dock, all subs and the Everlights. Everything else is open, so nobody can get stuck without power, air, water, food or a base. Never lock those.
- **The choice:** each relic taken to the workbench opens one of `PICKS`: the first tower (`round`, up to `FLOORS` floors), Everlights, or the Tadpole with its dock. The choice is kept in `LOOT.made`; relics found minus choices made is what is left (`TECH.left`), so a second relic simply gives a second choice.
- **`LATER`** has no way to open yet, because no other landmark gives tech. Its text says so. When one does, add a `relic` find and move pieces from `LATER` to `PICKS`.
- Ask `TECH.no(id)` before offering a piece or a sub: it gives the reason it is locked, or ''. The build list shows locked pieces dimmed. Moving something already built never asks.
- In older saves the relic gives the Everlights straight away, as before.

## Finds, blueprints and the journal (`loot.js`)
58 crates, 17 blueprint pieces, 11 keepsakes and a relic, at the seven old places (`IN`, spots in the place's own space) and out in the six regions (`OUT`, level spots picked the same way every time). Every other region find lies within 375 of home and the rest are far out, with 18 richer crates (`FAROUT`). Add new finds at the end of a list, because saves remember them by number. Crates give iron, sand and copper straight to the stores. A blueprint (`BP`) needs all its pieces, then materials; making it changes the plain numbers in `LOOT.n` (`air swim bag use lamp cut scan`), which survival, player and hud read. New gear can add a line to `BP` and read its number, or change `LOOT.n` itself. The journal is J or the book button. Saved as `lt`; old saves simply start with nothing found.

## The wide sea (`wilds.js`)
The sea reaches 1400 from the middle (`EDGE`); inside 96 is the home reef. Out to 402 (`CORE`, the old edge) the ground must not go up, because saved bases stand on it. It may go down if older saves are brought along: in Dec 2026 the ring of hills round the home reef was lowered to give room to build (`LOWER` in `wilds.js`; the peaks to the north-east stay as a view). Rooms kept their height on longer legs, buildings find the ground by themselves, and `settleItems` in `main.js` brings down what stood on the sand in saves without the `wl.low` mark, using `groundBefore`. Past that, `swirl` mixes the regions into a patchwork and `swell` adds long hills. Regions: Long Sands, The Tall Kelp, Turtle Meadows, Ember Ridge (iron, hot vents), The Quiet Deep (copper), Table Reefs. About 470 flat clearings for building, each with an air plant (the nearest 16 are drawn), and ore everywhere. The map (M) opens around the player; the button or mouse wheel shows the whole sea. Ground and plants are made in squares near the player. Tuning: `R`, `POOL`, `ORES`.

## Cliffs, rocks and grass (`cliffs.js`, `wilds.js`, `game/reef.js`)
- The sea floor is one surface kind, 27. It turns from sand to layered rock by itself where it is steep (`cliff` and `crag` in `graphics.js`), so cliff detail costs no model points. Rocks and ledges use kind 28, which carries the same layers on.
- **Glow at night:** lamps, windows and signs follow `U.uGlow`, which rises at night. Plants, corals, crystals and ore follow `U.uWild`, which falls, so they show softly without lighting up the sea. Give a new plant or resource material `wild:1` in `wet`, and use `mHaloWild` for its soft light.
- `uv` on kind 27 holds how much Ember Ridge and Quiet Deep is there: glowing veins in one, small lights in the other.
- `CLIFFS.WALL` and `CLIFFS.FOOT` list what grows on steep walls and lies below them, by region. `cliff()` in `wilds.js` places it near the player, the home reef included. Looks only: the ground itself keeps its shape.
- The drawn edge of a sharp drop is rounded slightly downward to avoid saw teeth. Collisions still use the exact height.
- Squares of ground are made a few rows per frame (`ground` is a generator, `dig` runs it).
- Grass, ferns and shells (`carpet` in `reef.js`) are split into patches, and `carpetStep` draws only those in view with something growing. This cut the points drawn by a third to nearly three quarters (Dec 25 2026).
- Sand (`ripples`, `pebble`, `sandy` in `graphics.js`) is painted per dot: swells far off, ripples nearer, small ripples and pebbles up close. Each fades out before it can shimmer. The modelled shells gather on the same pebbly ground.
- Grass keeps clear of rooms by their square shape (`onFeet` in `base.js`). The pictures it is read from have a dot every 1.6, so stay at least that far off or it leans in through a corner.
- Grass grows in thick patches with bare sand between (`grass` in `wilds.js`). `turf` tints the ground green under them, so a patch still shows past the last blades. Lower quality draws fewer, wider blades.
- All grass is one even field (`game/pasture.js`), about 110 far. Clumps thin out little by little with distance and the ones left get wider (`kp` and `big` in `CARPET`, `kept` in `pasture.js`: keep the two sums the same). Nothing special is drawn close by, apart from rounder blades in the same places. Close squares read the fine height picture, far ones a coarse one that follows the player. Height above the ground counts as distance too. Blades are lit like the ground and lose their dark roots as they get further away (`kd(6.)` in `graphics.js`), otherwise they read as dark specks.
- Rocks of the home reef carry corals, barnacles, weed and loose stones (`game/rocklife.js`, table `KINDS`). Each sits on a real spot of the rock's surface, so if a rock's shape or place changes they follow by themselves. A base over the rock hides them with it. Grain, cracks and pale crusts on stone are painted in `graphics.js` and only show up close.
- Crabs, eels and lumps of ore (`ores.look`) out of view are not drawn. Skipping them pays for what grows on the rocks.
- Black dots or dashes along far edges mean a color fell below zero or broke. On a thin edge the card guesses past the end of the shape, so any value passed to a fragment effect can leave its range there. Clamp it before `pow` and at the end of the effect. The last picture step (`co` in `graphics.js`) also gives a broken dot the color of its neighbors. Test with `broken()`, which reads the raw bits: a graphics driver may throw away `isnan`. In dev mode F4 turns picture steps off one at a time, and the last one paints broken dots pink. F3 shows the version and which test is on.
- `MOOD` in `wilds.js` gives each region its water color, sunbeams and drifting specks. It costs nothing to draw, so change it freely.

## Coral gardens (`js/game/gardens.js`, `GARDENS` in `game/reef.js`)
- Six places in the home reef where coral grows thick, with calm sand and grass between. Each has three colors that go together and one that stands out. `PLAN` says what grows where.
- Half of the single corals in `reef.js` were taken out to pay for them (the last number in each `scatter`).
- `gardenBare` keeps grass out of them. Everything in them is ordinary decor, so a base built over one hides it. Only the big rocks are solid.
- **In the far sea** (`js/game/oases.js`): twelve kinds, two for each region, in about 135 places from 158 out to the edge. `PLOTS` lists the big thing in the middle, what grows round it and two sets of colors. `spotOf(a,b)` gives the garden of a block of 4 by 4 plant squares, or null: only on ground that is level, not in a clearing (those are for bases), and away from landmarks and vents. `wilds.js` keeps its own plants (`WILDS.plot`) and grass (`WILDS.bare`) out of them, and calls `WILDS.dress` when it makes a square, so a garden is only there near you.
- To add a kind, put it in `PLOTS`. Names that start with `c_` are models from `gardens.js` with a detailed one near you; any other plant of `wilds.js` or `places.js` works too.

## The Long Sands (`js/game/sands.js`, `SANDLIFE`)
- Every plant square of sand is one kind of small place (`PATCH`): garden eels that sink as you come near, a shell bank, sea pens and tube anemones, a small coral island, rope sponges with urchins, or nothing, so it stays calm. About one in eight is empty on purpose.
- `FINDS` are the big ones, at most one in every 3 by 3 squares, about 58 in all: whale bones, an old boat, spilled jars, columns from Atlantis with a line of light that still works, and a coral tower (`rad` is its shape, and also where its corals sit). Each is one model. `balls` are the round shapes you bump into. Only scenery: nothing can be taken.
- They keep off the level ground for bases, and away from landmarks and gardens. `WILDS.dress` (in `oases.js`) calls this file for every new square, and `OASES` has the tools both share.

## Light in the water (`SEA` and `ry2` in `game/graphics.js`, dome in `game/reef.js`, `game/drift.js`)
- `uBeam` is one small blotchy pattern made at the start. `beam(p,t)` reads it along the sun's direction, so the beams, the bright pools on the sand and the glitter on the waves overhead line up.
- The beams are drawn in the quarter-size glow pass, 14 short steps a pixel, stopped by the depth picture so hills and buildings cut them. Phones have no depth picture, so theirs reach less far and are fainter. Light close to you is left out, or your hands turn milky. In that loop use `textureLod`: Windows gets slow to prepare plain texture reads in loops.
- `haze(fog,n)` is the color of far water in a direction: brighter up and toward the sun, deeper below. The dome and every wet material share it, so far hills melt into the water. Red fades with distance first.
- `sunbeams(c)` tints them by hour and region (`MOOD`), with cool moonbeams at night. By day they are at .6 of their sunrise strength, and `ry2` ends with a soft cap, so beams on top of each other never add up to white.
- No effects and no drawing passes were added: the 13 flat sunbeam sheets made room for it.
- `specks` (`drift.js`) is everything that floats: fine dust, slow flakes (some are alive and hop), bubbles from small springs in the ground (`springs` picks the nearest ten) and sand you stir up when you swim low. It is one draw, and the graphics card moves all of it. Half of the flakes glow at night. Counts are at the top, for PC and phone; lower picture quality draws fewer. `MOOD` tints it.

## Far ground and the things on it (`wilds.js`)
- Far squares of ground have fewer corners, which cuts the tops off peaks. `sink(x,z)` says how much lower the ground you see is, and `settle` puts rocks and plants back on it whenever a square changes, so nothing hangs in the water.
- Glowing trees are `glowtree`: `lumen` is a plain one, `lumenfine` the detailed one that takes its place within 40 m.
- In effects, ask for `dFdx` and `fwidth` outside any `if`. Inside one, some graphics cards answer 0: that made the black dashes on far ridges.

## Fish (`game/fish.js`)
Each school leaves a trail and every fish follows it a little behind the first. `fi` on each fish tells the graphics card where its tail is in the stroke, how hard it swims and how far it bends. Schools and jellyfish out of view are not drawn.

The dolphin, rays, turtles and fish have fins that start inside the body (`root` in `fin`, `creatures.js`), so nothing shows a gap when they move.

Crabs (`crab` in `creatures.js`, `scuttle` in `reef.js`): `lg` on the model says which points are legs, claws and moving fingers, and `cw` on each crab says where it is in its walk, how big its steps are and how alarmed it is. The graphics card does the rest (`CRAB` in `graphics.js`). One turns to face you with its claws up inside 5.5 m and runs inside 2.3 m.

A humpback and her calf (`game/whale.js`, `whale` in `creatures.js`) pass 14 to 23 m from the player, the first time after 75 seconds, then every 3 to 6 minutes. They come and go beyond where the water hides them, cost one draw and nothing at all in between, and call twice on the way in, one long low cry each time (Tyler, Dec 26 2026: "just have them call out once or twice"). `WHALE.come()` in the console brings them now. The calls are in `sound.js` (`WCALL`); a faint one is also heard every three to five minutes.

Dolphins, hammerheads and blacktip reef sharks live in `game/swimmers.js` (`dolphin` and `shark` in `creatures.js`), and all are friendly. Each has a goal and swims the way it points: `go` turns it, bends it in the turn and beats the tail faster with speed. The dolphins play around a diver for about 33 of every 95 seconds and sometimes roll over. The sharks wander 18 to 58 m away, and every 45 to 95 seconds one glides past about five metres to the side (`SWIMMERS.visit()` in the console sends one now). They follow the player across the map: one left far behind comes back from where you are not looking. Up close they use a detailed mesh and further off a light one, so each kind costs one or two draws, and those out of view cost none. The whale, dolphins and sharks share one swimming effect (`WHALEBEND` in `graphics.js`); size and the way the tail beats are the numbers in `uSwim`.

The manta rays (`manta` in `creatures.js`) beat their wings in the `FLAP` effect (`graphics.js`), and now and then one near a diver turns a slow loop backward (`rayLoop` in `main.js`).

One octopus and three lionfish (two on phones) live in `game/shy.js` (models in `creatures.js`). The octopus takes the colour of the ground and sits on open sand 12 to 30 m away, turns up again within seconds near you, and swims to a new place every 20 to 40 seconds (Tyler, Dec 27 2026, had never met it: it used to sit in the grass, which is taller than it is. `SHY.sandy` keeps it out). Inside 12 m it reddens, inside 2.7 m it leaves ink and jets to a new spot. Sitting, its body slumps backward; swimming (`octo.swim` goes to 1) it straightens into a long smooth bag that leads the way, with waves running down the arms (Tyler thought it flattened itself out before). Its arms are chains of points bent on the processor (about 0.3 ms, only within 45 m), so they lie along the ground and trail in the water. The lionfish are meant to be found (Tyler, Dec 26 2026: "doesnt need to be rare i want to see it!"): each hangs over its own coral or stone 9 to 34 m from you, or over open sand where there is none, shows you its side, and turns up again within seconds near you after you swim away. `SHY.octo.near()` and `SHY.lion.near()` in the console bring one in front of you.

Three lobsters (one on phones; `game/lobsters.js`, `lobster` in `creatures.js`) live on open sand near corals and stones 8 to 26 m away, and one in four is blue. Inside 5 m one turns to you with its claws up, inside 1.75 m it curls its tail and shoots away backward in three snaps. They wear the crab effect: `lg` 1.3 is a leg that steps forward, 4 the tail, 5 the feelers, and `cw.y` below 0 curls the tail. `LOBSTERS.near(blue)` in the console brings one.

Groupers (`game/groupers.js`, `grouper` in `creatures.js`) are the big, slow, grumpy ones (Tyler, Dec 27 2026). Two (one on phones) hover beside corals 14 to 38 m away and move along once you are 55 m off (closer since Tyler asked for "a little more often"), and the biggest and oldest lives in the galleon, or in the carrier's hangar if you are there, and swims round through the hole in her side. Each turns to stare at a diver, and one crowded for a second opens its mouth, thumps (`SOUND.grunt`) and swims off, at most every 14 seconds. The lower jaw is a second mesh that turns on `GAPE`, so the mouth needs no effect of its own. The body is modelled narrow and made a third wider in the game, because the fish effect waves whatever sticks out sideways. Give the old one another wreck with one line in `WRECKS`: the way round must be clear of walls. `GROUPERS.near()` in the console brings one.

Jellyfish (`game/jellies.js`, effect in `reef.js`) swim by squeezing: each stroke pushes one the way its bell points, then it glides, and once high enough it rests and sinks. `jw` tells the graphics card where each is in its stroke and which way its tentacles drag. They edge away from a diver, stay near their own spot, and keep out of landmarks and the galleon with its masts (`JELLIES.shut`). There are 14 (9 on phones) and two turtles, fewer than before, so other animals stand out (Tyler, Dec 26 2026).

Big animals call `big()` once a frame to say where they are, and jellyfish drift aside for them (`giveWay`). Patterns on anything that moves must not use the `vO` offset in `wet`: it follows the place, so the pattern would slide over the body.

Sea life goes round the pod, rooms, city buildings and parked subs. `bulks()` lists them as domes once a frame, `partWays` bends the path of small fish and jellies smoothly round and over them, and `hold1` keeps rays, turtles and dolphins outside. Landmarks are left out, so small fish still swim through wrecks and arches.

Big animals also steer round thin and tall things (`AROUND` in `game/fish.js`): solar cables, the boat's hull, dive line and anchor rope, the buoy's rope, towers, corals, rocks, monorail tracks and the ruins of Atlantis. `AROUND.lines` lists the ropes, once a second: a new rope needs a line there. `AROUND.top` says how high corals, rocks, tracks and ruins reach, so animals pass over them. `AROUND.course` picks the nearest free heading a few times a second (the whale looks 75 m ahead, because she turns slowly), and `AROUND.slip` is a slow slide when that was not enough. Dolphins and sharks also stop short of the walls of Atlantis, the palace and the library, and rise over them (`go` in `swimmers.js`), and none comes to a diver who is under a roof (`AROUND.indoors`). Where it is narrow the calf falls in line behind its mother. Kelp does not count, and small fish still go through ropes.

## The surface (`surface.js`)
Waves, sky, stars, gulls, a buoy. `SURFACE.air` is true when your head is out. `SURFACE.level(x,z,t)` gives the water height.

## The cast (`js/game/cast.js`): Jerry, Nora, the teller, the dealer and the eleven colonists
Ready-made people from the Microsoft Rocketbox library (MIT, the notice is in every file in `people/`), repainted. Tyler picked them over the ones made in code, which only step in when a file can't be loaded.
- `people/jerry.js`, `nora.js`, `teller.js` and `dealer.js` hold a body, its skeleton and its pictures (0.6 to 1.6 MB), `people/moves.js` ten seconds each of standing, talking, talking big, walking and sitting, for men and women. The pictures are inside the `.js` files because the Windows app opens the game from disk, where a loose picture can't go on a model. `tools/people/README.md` says how to make more.
- They are fetched the first time `CAST.get(id)` is called: 0 while loading, 1 when there, -1 if it failed. Then the one from `people.js` steps in, except for Nora: the office goes on without her.
- `CAST.pose(c,dt,clock)` takes the same `c` as `FOLK.pose`. The recordings fade into each other (`r.wt`). `c.says` brings in the talking hands, raised brows in `c.mood` the bigger ones. A walk follows `c.stride`, so the feet don't slide. On top of that: the head turns to `c.you`, the eyes get there first, blinking, a wave, and the mouth and moods from `feel.js`.
- **Colonists** (`CAST.SUITED`): `people/<name>.js` is only a head (0.2 to 0.6 MB). The body is one of two suits everybody shares, `suitm` and `suitf`, sewn on when they load (`sew`) and dyed in the person's `suit`, `trim` and skin colour by the effect. `FOLK` still decides everything they do: `FOLK.rig` puts its joints where this body has them (`CAST.place`), and after `FOLK.pose` has turned them `CAST.follow` carries the angles over to the bones, bends the fingers and pins helmet, tank, fins, bowl, mug and tools back on. So a new pose is still one branch in `FOLK.pose`. Standing, talking and walking indoors are recordings instead, with a wave from `FOLK` on top. Only the diving gear is still made in code (`PEOPLE.gearOnly`); the helmet is a little smaller for heads of real size (`DOME`), and hair is kept inside the glass by the effect (`uDome`).
- One effect for everything (`paint`), ready before play through `CAST.spare()`. Raise `VERSION` when a file in `people/` changes, or browsers keep the old one.
- They are 6,700 to 9,800 triangles each, against about 100,000 for the Jerry made in code. Moving one costs about 0.1 ms.

## The opening at the office (`js/office.js` and `js/errands.js` shapes, `js/game/intro.js` the story, `INTRO`)
Tyler's idea (Dec 26 2026), instead of an intro video: a cubicle, Jerry's talk, an anger bar that always runs out, the rage quit, "JERRY!", quitting, the elevator. Then black, the bank (all your savings), black, the boat dealer's pier, and the radio in the dark on the way out: the hum, the five million dollars, the volunteers. No street (Tyler, Dec 26 2026). The office takes about 80 seconds and the rest about 55; keep the whole opening near two minutes and politically neutral.
- **The story** is `play()`, one long function from top to bottom. `yield` waits a frame, `yield*wait(s)`, `yield*until(f)`, `yield*says(line)` wait for longer. Add a step by adding a line.
- **Places:** `stage(name)` shows `office`, `bank` or `pier`, builds it the first time, and sets its light. The boat at the pier is the real one, copied from `SHIP.model`. The news in the bank is drawn again a few times a second.
- **People** are in `ROLES`, one line each, `real` for the ready-made ones: change the line to give someone another face. They get ready one after the other while you play.
- **A scene of its own.** While `INTRO.on`, `frame()` in `main.js` runs `INTRO.step` instead of the sea, and `fx.of` is the scene to draw. It has copies of all the lights of the sea, so no effect is prepared twice: if a light is added to the game it is copied by itself. It stands at y = 100, above the water, so nothing grows algae.
- **When it plays:** a save with `of:1` (`START_STORY`), until it is over. The game underneath is ready on the boat and nothing in it moves. Closing the game halfway starts the office again.
- **Skipping:** never before you have quit on Jerry once (`reefstead-office`, per device), then with X or a button. Dev mode has "Play the office again" in the pause menu. "Play the office" on the main menu plays it without touching any game and goes back to the menu (`begin(back)`).
- **Everybody here** is ready-made (The cast, above). Nora stands by the water, comes over when you start breaking things, and has a word for you on your way out (Claude's idea). They are moved by a few fields only the office uses: `you` (who is being talked to), `says` (talking hands), `mood` (a fixed face). Jerry is not in `COLONY.L`.
- **Your own body** is `LIMBS.body` in `js/limbs.js`: two arms and a leg, each three stiff pieces pulled into place from the shoulder or hip to the hand or foot. `grab` smashes the keyboard, `kick` is the chair and Jerry's door, `reach` presses or takes something, `hold` is what the right hand carries. The moment of the hit comes back as a call, so sound and damage follow the picture. Clicking faster than your arms go is remembered once (`go.again`).
- **Out of the windows** is `DOWNTOWN` (`js/downtown.js`): the city, the harbor and the sky as one mesh with one small effect of its own, plus a billboard and a blimp. The office sun stands low outside and only comes in through the windows, so the ceiling there throws a shadow (it doesn't in the bank).
- **Words** are `OFFICETALK` in `js/lines.js`. Jerry, Nora, the teller and Hank are recorded by `tools/record-people.py`, a voice tool that acts; Tyler picked Jerry's voice from samples. One clip a person in `tools/voices/` keeps new lines in the same voice. The radio (Tyler likes it as it is) and the yell come from `tools/record-voice.py --office`. Without a recording the words stay on screen long enough to read.
- Keys and touches are heard here first (`take`) and never reach the game. Tests: `INTRO.from('bank')` jumps to a later part, `INTRO.use()` is a click, `INTRO.K` the keys, `INTRO.me` you.

## The starting boat (`js/boat.js` model, `js/game/boat.js` rules)
`BOAT` is the model, `SHIP` what it does. New games start in its cabin, at the surface over the home reef (`AT`), and it does everything the pod did: air, food, water, sleep, workbench, supply crate, charging subs, feeding colonists. Saves with `boat:1` have it; older ones keep the pod.
- **Its own directions:** +z is the bow, +x the left side facing the bow, y = 0 the waterline. You walk in these (`SHIP.me`), so the swell carries you along. `BOAT.floor` says where you can stand and how high, `BOAT.spots` where things are used, `BOAT.solid` what stops a diver. If you move furniture, update them.
- **The look** (Tyler, Dec 26 2026: like a real cabin cruiser): dark blue hull with a red line, white cabin, wheelhouse with big dark windows, steel bow rail, kayak on the roof. The dark glass (`shade` in `js/boat.js`) is only drawn from the outside, so from the wheel and from the cabin you see out. The wheelhouse roof is `shelter`, its lean `RAKE` and `REAR`.
- **In and out:** `dive()` and `climb()` glide you along a curve at the ladder. A lamp-lit line runs from there down to the reef.
- **The sea** leaves a hole where the hull is and foams along it (`hullW` in `surface.js`, which must match `hull` in `js/boat.js`).
- **Light:** `SHIP.shade()` turns the sunlight to where the sun stands in the sky and draws small sharp shadows round the boat, on every other frame. The shadow box stops just under the water, so the reef costs nothing.
- A thing that has to look clean near the waterline goes in `dry()`, or the hull paint grows algae on it.

## Sound (`sound.js`)
Made in code. `SOUND.tick` and `SOUND.update` run each frame; `SOUND.play(name)` for one-off sounds. 

Music is made up in `js/sound.js`: `MODE` moods that wander, and written `SONGS`. A new song goes in `SONGS` and `TRACKS`. By itself the game shuffles: a random first song, then every one for about two and a half minutes (`TURN`) before any repeats. The player in the pause menu (`js/game/jukebox.js`) lists `TRACKS`. While it plays, only the music runs (`SOUND.listen`) and the game stays paused. The chosen song is kept under `reefstead-track` and its volume under `reefstead-music`, per device.

Hatches, footsteps, building, switching tools, power going out and coming back, machines nearby and submarine engines are in `js/game/noises.js`, which watches the game each frame and calls `SOUND.play` or `SOUND.near`. A new machine that hums goes in `KIND` there. Leaks, passing trains, the dock crane and the station lift are measured there too, in `machines` and `step`. Tests can't hear, so check loudness by rendering through `SOUND._offline`: small sounds peak around 0.05 to 0.2, the sea with music around 0.4.

## The base computer's voice (`js/lines.js` what it says, `js/game/voice.js` when)
A dry, kind computer that greets you when you come in, warns about air, power, hunger and thirst, and now and then says something. It watches the game itself, so most things need no hook. To add an occasion: a list in `LINES`, a row in `WHEN` (rank and seconds before it may come up again), then `VOICE.say('name')` where it happens. Every line is recorded in `voice/` (one small mp3 file a line, 3 MB, British woman, Kokoro, Apache 2.0). After adding or changing lines, run `tools/record-voice.py`, which records only the new ones; its first lines say how. She pauses between thoughts, longest before the last one (`BEAT`, `JOKE`, and `HURRY` for warnings, in that file); each full stop in a line is a pause, so write with that in mind. Until then the voice built into Windows, the browser or the phone says them. The rule at the top of `js/lines.js` keeps it from sounding like Subnautica's computer. The words also show on screen. The pause menu switches between on, words only and off (`reefstead-voice`, per device). Its hello is saved as `hello`.

## Arms (`arms.js`)
`ARMS.mk(k,{suit,trim,glove})` takes colors, so new dive suits can recolor them.

## Saved games and pausing (`game/saves.js`)
Each game is one entry in browser storage and saves itself every 8 seconds, when paused and when leaving. A small "Saved" sign shows about once a minute (`SAVES.auto`), and every time if a save fails. "Save game" also makes a save point (`point:1`), which never changes: opening it carries on as a new game. Names and times are stored inside the save (`name`, `at`). A save that will not open is left alone. "Back up to a file" puts every game in one `.json` file and "Open a backup" adds those games beside the ones already there.
Escape, P or the pause button pauses. Losing the mouse (Escape or switching windows while swimming) pauses too, unless the game called `document.exitPointerLock()` itself.

## History
Built December 24 2026 in several Claude chats, then combined here from game version 1798178959-4bd3 plus the bigger map, new sound and arms.

## Leaks and bulkhead doors
`js/game/leaks.js` (`LEAKS`), all numbers in `TUNE`. Danger hits the base, never the diver, and it is rare: from four pieces on, the first after 15 minutes of play, then every 25 to 45. Never in dev mode, and only while the player is near the base and not in a sub or the pod.
- **Warning:** a seam in an outside wall of a room drips for 75 seconds, with the base voice, a message and a goal line that says which room and which way. E tightens it, and that is all.
- **Leak:** water rises to .7 m at most. It evens out through open doorways and runs down stairs, ladders and sloping corridors, never up. No water is lost on the way, so a big base fills slowly. A room deeper than `wet` has no lights and its machines stop (`LEAKS.wet`, asked in `power.js` and `life.js`); wading is slower.
- **Repair:** E, two seconds, free. Then every room dries by itself. After 45 seconds the nearest colonist comes if you are not there. Nobody is hurt and nothing is ever lost.
- **Bulkhead door** (`ITEMS.bulkhead`, Rooms tab): place it by looking at a doorway from inside. It is an item in `base.it` with `gate:1`. It stands open, shuts by itself while there is a leak or water, slides open for people and always blocks water. If its doorway goes away, you get its price back.
- Saved as `lk`, optional. For a test: `FATHOM.LEAKS.start()` for the warning, `start(true)` for the leak.

## Trouble: fuses, clogs and currents
`js/game/trouble.js` (`TROUBLE`), numbers in `TUNE`. The other dangers, on the same clock as the leaks (`LEAKS.TUNE.first` and `every`), so only one thing goes wrong at a time and never the same kind twice in a row (`turn`). A warning first (E puts it right for free), then trouble (E, two seconds), and after 45 seconds the nearest colonist does it. Nobody is hurt, no building is lost.
- **fuse:** a box on a solid room wall sparks and that room's lights flicker. When it blows, its whole grid is off (`cut`, asked in `flowOf`) until it is reset.
- **clog:** an oxygen generator stops (`off`), so the base's oxygen sinks over four minutes. A base at 0% still fills half a tank.
- **current:** aims at a turbine, solar raft or mine. Tied down in time (`held`), it only blows past. Otherwise that building is `broken` until mended for 2 iron (solar raft: and 1 sand), or whatever is left of that.
- Batteries about to run empty get a warning a minute before (`batteries`).
- Saved as `tr`, optional. For a test: `FATHOM.TROUBLE.start('fuse')` for the warning, `start('fuse',true)` for the trouble.
