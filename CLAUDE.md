# Gone to Atlantis

A calm, first-person 3D city builder under the sea. You swim, build rooms piece by piece and walk around inside them, colonists move in and help, trains and three submarines connect it all, and there is a wide sea to explore. Made by Tyler, who doesn't write code: explain things in plain words. The name players see is **Gone to Atlantis** (Tyler, Dec 26 2026), with "An Underwater Colony Builder" under it (Tyler's pick). It was called Fathom City, then Reefstead: the repo, web address, Windows app folder, save keys and file names keep the old names so nothing is lost. Keep the name out of new code and file names.

**Where it is going (Tyler, Dec 26 2026).** This replaces older notes about a solo survival game.
- **A futuristic skyline is the goal:** smooth, tall, beautiful, "the screenshot or video that sells this game". Build up as well as out, but not one giant tower. Big glass domes and buildings of several floors are welcome.
- **Everything can be walked inside**, "since this is a first person builder". No building that is only a shell.
- **Calmer than Subnautica.** Building comes first; gathering is light. "Kind of planetbase but you get to help your colonists as needed." Trouble hits the base, never the diver, always with a warning, and is quick to fix.
- **The story:** you left corporate life on a small boat to find Atlantis, which is really out there and has designs for your colony. New games open at the office, where you rage quit on your boss Jerry, then buy your boat with all your savings (`docs/systems.md`, The opening at the office), then start on the boat (The starting boat); old saves keep the pod. Atlantis and taller buildings are being made now: check the newest `main` for what is there. Other story details are not settled.
- **The living sea is the charm.** Improve it bit by bit, with rare, special animals. Don't crowd it. The fish are the bar for all graphics.
- The old sandbox town is hidden, not deleted: `SOLO` in `js/game/survival.js` is the switch.

**Always:** nothing is ever lost, little to balance, rich detail in plants, places and vehicles. Speed comes before new detail. PC first, maybe Steam later, and it must keep working on a phone.

**Save tokens:**
- `docs/systems.md` explains every system and is long. Don't read it whole: list the headings with `grep -n '^##' docs/systems.md`, then read the sections you need with `sed -n`.
- Find the function first (`grep -n`), then read only that part of a file. The longest are `js/game/base.js` and `js/places.js`.
- Never open or search `lib/three.min.js` or `desktop/offline/three.min.js`. They are the same 3D library, both copies are needed, and each is bigger than all the game code. Search with `grep -r --exclude='*.min.js'`.
- In `js/` and `tests/smoke.js` some lines are very long, so cut them (`| cut -c1-300`).
- While you work, run only the smoke test steps that touch your change. Run all of it once, before merging.

## Run and test
- No build step. Open `index.html` through any web server, for example `python3 -m http.server`.
- `node tests/smoke.js shots` plays the PC and phone versions without a graphics card and fails on any error. Run it before every merge, and look at the pictures it saves in `shots/`. Add `pc` or `phone` at the end to run just one; the two can run side by side. A word after that runs only the steps with it in their name (`node tests/smoke.js shots pc life`).
- GitHub Pages serves the `main` branch, so whatever is on `main` is live.

## Working at the same time as other agents
1. Start from the newest `main`, on your own branch, named for the area: `world/kelp-caves`, `subs/dock-unlock`.
2. Stay in your area's files (below). If you need a change in someone else's, keep it to a few lines and say so in the pull request.
3. Put new things in a new file with one global, like `js/wilds.js`, and hook it in with a line or two. Don't add to `js/game/base.js` when a new file will do.
4. Before merging: bring in the newest `main`, run the smoke test, then merge. Small merges, often.
5. A new file goes in `index.html` and in the table below.
6. If you change how something works, update this file or `docs/systems.md` in the same change.

| Area | Files |
|---|---|
| World | `js/places.js js/hanging.js js/babylon.js js/ishtar.js js/babylonrooms.js js/canalpark.js js/game/babylon.js js/game/canal.js js/game/edenfinds.js js/mushrooms.js js/atlantis.js js/masonry.js js/palace.js js/library.js js/painted.js js/game/painted.js js/bones.js js/game/bones.js js/deepcave.js js/game/under.js js/game/deeplife.js js/game/deepfinds.js js/chimes.js js/game/chimes.js js/game/atlantis.js js/harbor.js js/pharos.js js/colossus.js js/oldships.js js/game/harbor.js js/galleon.js js/game/galleon.js js/warbirds.js js/carrier.js js/game/carrier.js js/game/tech.js js/game/travel.js js/loot.js js/parts.js js/cliffs.js js/wilds.js js/flats.js js/game/hollow.js js/game/embers.js js/game/mesas.js js/game/scrub.js js/surface.js js/vents.js js/game/vents.js js/creatures.js js/sealife.js js/localfish.js js/game/reef.js js/game/drift.js js/game/gardens.js js/game/oases.js js/game/sands.js js/game/seabed.js js/game/rocklife.js js/game/pasture.js js/game/closeby.js js/game/fish.js js/game/whale.js js/game/swimmers.js js/game/shy.js js/game/jellies.js js/game/groupers.js js/game/lobsters.js js/game/gathering.js js/game/sealife.js js/game/localfish.js` |
| Building and survival | `js/game/gear.js js/shell.js js/rooms.js js/planting.js js/skyline.js js/domes.js js/greattree.js js/spires.js js/game/skyline.js js/game/domes.js js/machines.js js/game/crowd.js js/game/spots.js js/game/ways.js js/bridge.js js/game/bridge.js js/homes.js js/game/homes.js js/game/faraway.js js/game/showcase.js js/life.js js/station.js js/concourse.js js/quay.js js/monorail.js js/traincab.js js/pod.js js/boat.js js/game/boat.js js/office.js js/cubicle.js js/marina.js js/toucan.js js/limbs.js js/sleeves.js js/errands.js js/game/intro.js js/game/jerry.js js/game/drive.js js/power.js js/mine.js js/deposits.js js/fireglass.js js/haul.js js/depot.js js/workshop.js js/real.js js/neighbors.js js/people.js js/stories.js js/game/stories.js js/game/life.js js/game/fishfarm.js js/game/farming.js js/game/mines.js js/game/fireglass.js js/game/haul.js js/game/clams.js js/game/silk.js js/game/drones.js js/game/depot.js js/game/track.js js/game/mono.js js/game/boards.js js/game/quay.js js/game/train.js js/game/shove.js js/bell.js js/game/bell.js js/game/guests.js js/venues.js js/reels.js js/shops.js js/leisure.js js/game/town.js js/game/morale.js js/game/goods.js js/game/care.js js/game/colony.js js/game/crowd.js js/game/spots.js js/game/ways.js js/game/manners.js js/game/feel.js js/game/folk.js js/game/cast.js js/game/wardrobe.js js/game/crew.js js/game/leaks.js js/game/trouble.js js/game/podwalk.js js/game/base.js js/game/fix.js js/game/power.js js/game/needs.js js/game/survival.js js/game/toolbar.js js/game/catalog.js js/game/inventory.js js/game/city.js js/game/saves.js js/game/report.js js/game/planner.js js/game/discord.js js/game/hud.js js/game/minimap.js js/furniture.js js/game/home.js js/game/shows.js js/game/studio.js js/yard.js js/ads.js js/monuments.js js/game/monuments.js js/game/outside.js js/game/furnish.js js/game/signs.js js/game/everlight.js js/game/guide.js` |
| Vehicles | `js/playersub.js js/moresubs.js js/game/subs.js js/game/berths.js js/game/aboard.js js/game/wake.js` |
| Player and controls | `js/game/gear.js js/arms.js js/game/player.js js/game/hands.js js/game/controls.js js/game/moves.js js/game/unstuck.js js/game/film.js js/game/flyby.js js/game/storm.js js/game/shots.js js/game/stills.js` |
| Sound | `js/sound.js js/lines.js js/game/voice.js js/game/noises.js js/game/jukebox.js` and the recordings in `voice/` |
| Shared: change with care, one agent at a time | `index.html js/boot.js css/boot.css css/notes.css css/style.css css/metal.css css/topbar.css css/office.css css/planner.css css/stills.css js/models.js js/game/core.js js/game/graphics.js js/game/loading.js js/game/lobby.js js/game/main.js` |

## Keep edits easy to combine
In `js/game/`, write one statement per line and keep lines under about 150 characters where you can. Agents clash when they change the same line.

## How the code fits together
- Plain scripts, loaded in the order listed in `index.html`. The order matters: a file can use what earlier files define while it loads, and anything at all once the game is running.
- Files in `js/` each make one global (`REAL MODELS SHELL ROOMS CREATURES SEAKIT FISHKIT CLIFFS MUSHROOMS PLACES POWERKIT MINEKIT LIFEKIT SURFACE WILDS ARMS PLAYERSUB MORESUBS SOUND LINES PARTS LOOT POD PEOPLE FIREGLASS HAULKIT DEPOSITS FURNITURE VENUES REELS SHOPS LEISURE STATIONKIT HALLKIT QUAYKIT BELLKIT CABKIT YARD ADS VENTKIT PLANTING SKYKIT GREATTREE SPIRES DOMEKIT HOMEKIT BRIDGEKIT BOAT ATLANTIS MASONRY PALACE LIBRARY HARBOR PHAROS COLOSSUS OLDSHIPS FLATS GALLEON WARBIRDS CARRIER RAILKIT OFFICE CUBICLE MARINA TOUCAN LIMBS SLEEVES ERRANDS DEPOTKIT MONUMENTKIT WORKKIT PAINTEDKIT BONEKIT DEEPKIT CHIMEKIT TALES NEIGHBORS HANGKIT BABYLON ISHTAR CANALPARK`).
- Files in `js/game/` used to be one script and share their top-level names, so a name can only be declared once across all of them.
- `saves.js` (`SAVES`) holds saved games, the main menu and pausing. The game is paused whenever `#menu` is open, so a new menu button only has to hide `#menu` to carry on. To start or switch a game use `SAVES.fresh(data)` or `SAVES.open(key)`, never `load()` alone, or it will save over another game.
- `main.js` holds `step(dt)`, which runs everything each frame, plus saving and the day cycle. `window.FATHOM` is the handle for tests and the console.
- `moves.js` holds the key latch (a tap always lasts one frame), the indoor jump and dev mode. `G.dev` means free building, everything unlocked, the whole map showing and air that stays full: respect it in anything new that costs or runs out. It is remembered per device under `reefstead-dev`, not in saves.
- The survival pod is modelled in `js/pod.js` and walked in `js/game/podwalk.js`. `D.in` is true the whole time you are inside. Its lamplight is painted into the colours (`lamplight`), so it needs no real lights. Things to use are in `podUse`, their places in `POD.spots`, and where you can stand is `POD.free`. If you move furniture, update both.
- New games build round domes instead of square rooms (`G.domes`, `docs/systems.md`, Domes). Older games keep the square ones, so new things must fit both.
- New games have the boat instead of a pod, so never look for a pod directly: `podB()` gives whichever home there is and `podWord()` its name (`survival.js`). `D.in` is true aboard as well, `D.boat` says it is the boat, `D.deck` that you are on the open deck.
- If a desktop app wrapper sets `window.desktop` (`full()`, `quit()`), the menu shows Full screen and Save and quit. `js/game/discord.js` picks the line friends see on Discord: a new landmark can have its own there.
- Nobody has a graphics card when testing, so say so when speed or looks still need Tyler's eyes. Never run the game in the browser on Tyler's PC: it froze the Claude app.
- Never commit test pictures: the Windows app downloaded ten of them on every update, and gave up. `.gitignore` now skips `*.png` outside `icon/`.
- `js/fresh.js` shows the version in the menus and makes sure the web version is the newest one: it fetches every file again after an update, and offers "Save and update" to a tab left open.
- **The main menu and loading screen** (`css/notes.css`): the note logo and glass buttons with a lit rim over a living city (`js/game/lobby.js`, `LOBBY`; `docs/systems.md`, The living menu). Tyler, Dec 27: the note stays in the logo, but the menu is about the sea and building, so no sticky notes for buttons, and no emails on the loading screen. Loading shows four places of the game (`art/load-*.webp`, `BEST` in `js/boot.js`), another one first at each start, with only the logo and a slim bar. `LOOK` in `js/boot.js` is the switch: `'notes'`, or `'reef'` for the look before it, which the next point describes. "Options" on the main menu is the pause menu without what belongs to a game in progress. `art/city-night.webp` is the still menu for computers that don't show the living one, `art/logo.webp` the logo; `art/caveat.woff2` is the handwriting (SIL Open Font License), in a file so it works offline. A new button on the main menu goes in `#bootRow`.
- `js/boot.js` and `css/boot.css` are the loading screen, in the `'reef'` look a bar over the reef, with the Minnow passing by. The bar follows real progress (`boot(k,text)`), slides between steps and never goes back. A smaller line (`bootNote`) says when a start takes longer because the version is new. The three pictures in `art/` were taken in the game with the screen cleared (170 KB together, keep it near that); take them again if the reef or the Minnow changes a lot. The faint giant from Atlantis on the right of `reef.webp` was rendered by itself and blended in behind the hills. Only whole boxes move, with `transform` and `opacity`, because those keep going while the game is busy.
- Every different effect costs loading time. When plants or models differ only by a number, pass the number in as a uniform (like `uSway` in `wet`), don't write it into the effect.
- **Windows is slow at preparing effects**, and does it again after every update that changes `wet` in `graphics.js`. It once took 80 seconds. So:
  - Each `wet` material gets only the surface kinds it can show (`KINDS` in `graphics.js`). A new kind on an old material goes in that list, or it shows as plain paint. The smoke test says which one is missing ("plant lacks 26").
  - Don't call `fwidth` inside an `if`: use `dotO`, `dotW` and `dotU`, worked out once at the start.
  - Something needed at three spots (bumps) goes in a `for(i<uTri)` loop with one call, never three calls in a row.
- `loading.js` prepares every effect before the menu shows, then makes the build menu pictures one at a time. `FATHOM.ready` turns true when the menu is up.
- **Picture quality** has three settings, High, Medium and Low (Tyler, Dec 27 2026: "build everything at 3 graphics levels"). In code `level` is 0, 2 and 3 (`LEVELS` and `STEPS` in `loading.js`); 1 is no longer used, and 4 is an emergency step for phones and chips built into the processor. Everything new needs a cheaper look for Medium and Low. On automatic the game drops a level when frames stay slow, climbs back when they are smooth, and starts fresh on a different graphics card (`tune`). Seconds spent building don't count: call `restTune()` when you build a lot at once. A real card keeps smooth edges on every level. The player can also pick one in the menu. New scenery should draw less at `level` 2 and up. `closer()` says how much sooner small parts should be left out. Aim for under 4.5 million triangles while diving at level 0, 3.5 million at level 2 and 3.2 million at level 3, the finished city included.
- `Kit` stores corners once and lists triangles in `i`. Code that pushes straight into a Kit's buffers must fill `i` too.
- **A game can grow to 60 colonists** (Tyler, Dec 27 2026: "easy to support like 50+"), so whatever runs for each of them must be cheap: try it in the finished city, which starts with all 60 (`docs/systems.md`, Sixty people).
- `canStand` checks every piece of furniture, so it is slow in a big base (while colonists move, `SPOTS` gives it only the furniture close by). Colonists share a set number of looks a frame (`LOOKS` in `colony.js`). Spread anything that calls it a lot over several frames too.
- Keep the number of lights in the scene the same while playing. Adding, removing or hiding one makes every effect get prepared again, which freezes the game. Set its `intensity` to 0 instead.
- A material that first appears later in play belongs in `SPARE` in `loading.js`.
- three.js r160 is in `lib/`. Keep it local so the game works offline.

## Menus and panels
`css/metal.css` is the shared look: a smooth steel frame around deep glass, with a thin gold line under titles. Give a new panel `class="metal"` with a `<div class="plate"><h2>` title, or `class="metal small"` for something that stays on screen. Buttons inside are styled already (`.go .on .bad`). Use the color names at the top of that file, not your own. Keys 1 to 8 are the quick slots, I the inventory, B the builder.

## People
Everybody is a ready-made person (`people/`, `js/game/cast.js`; `docs/systems.md`, The cast). `js/game/folk.js` decides how colonists move and `js/people.js` makes their diving gear; the people in there only step in when a file can't be loaded. People are the only things in the game with joints inside one mesh, so they have their own effect.

## Rules that protect players
- Never rename the save keys `fathom-city-1`, `fathom-story-1`, `fathom-game-…` or `fathom-sound`, or saves are lost. Old saves must still load: add new fields as optional.
- Everything is modelled in code. No image or model files for the world. The one exception, chosen by Tyler, is people (`people/`, `js/game/cast.js`). Keep the licence at the top of those files.
- Watch the cost on phones: hide fine detail at a distance (`k.fine`) and build big things only when needed.

## Models
`MODELS.Kit` builds everything. `k.cy k.bx k.rb k.sp k.to k.cap k.la k.pipe k.st` add cylinder, box, rounded box, sphere, ring, capsule, lathe, pipe, strut. `k.gl(geometry,matrix)` is clear glass, `k.lamp(x,y,z,color,size)` a light, `k.at(x,y,z,ry,()=>{})` a group, `k.indoor=true` a dry interior.
Surface kinds: 0 paint, 1 panelled hull, 2 metal, 3 window with a fake lit room, 4 hazard stripes, 5 light, 7 sand, 8 rock, 15 wall panel, 16 wood, 17 fabric, 18 studded rubber, 19 leaf, 20 soil, 21 glossy paint, 22 turtle shell, 23 scaly skin, 24 smooth wet skin, 25 fern, 26 kelp leaf, 27 sea floor that turns to cliff where it is steep, 28 loose rock that matches the cliffs, 29 smooth furniture wood (16 has floor planks).
Vehicles face +z. One unit is about a metre. The player's eye is 1.62 above the floor. Sea level is y = 62; depth is 62 minus y.
