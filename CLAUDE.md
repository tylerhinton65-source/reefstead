# The Wild Below

A calm, first-person 3D city builder under the sea. You swim, build rooms piece by piece and walk around inside them, colonists move in and help, trains and three submarines connect it all, and there is a wide sea to explore. Made by Tyler, who doesn't write code: explain things in plain words. The name players see is **The Wild Below** (Tyler, Dec 30 2026), with the tagline "Survive. Build. Explore." under it. It was called Fathom City, then Reefstead, Gone to Atlantis and Oceanova: the repo, web address, Windows app folder, save keys and file names keep the old names so nothing is lost. Keep the name out of new code and file names: it is written once, as the `<title>` in `index.html`, and the scripts use `GAMENAME` (`js/boot.js`).

**Where it is going (Tyler, Dec 26 2026).** This replaces older notes about a solo survival game.
- **A futuristic skyline is the goal:** smooth, tall, beautiful, "the screenshot or video that sells this game". Build up as well as out, but not one giant tower. Big glass domes and buildings of several floors are welcome.
- **Everything can be walked inside**, "since this is a first person builder". No building that is only a shell.
- **Calmer than Subnautica.** Building comes first; gathering is light. "Kind of planetbase but you get to help your colonists as needed." No chores from the sea: nothing at the base needs tying down, patching or mending (Tyler, Jan 1 2027; leaks, currents and fuses are switched off). Storms, the cold and running out of power stay.
- **The story:** you left corporate life on a small boat to find Atlantis, which is really out there and has designs for your colony. New games open at the office, where you rage quit on your boss Jerry, then buy your boat with all your savings (`docs/story.md`, The opening at the office), then start on the boat (The starting boat); old saves keep the pod. Atlantis and taller buildings are being made now: check the newest `main` for what is there. Other story details are not settled.
- **The living sea is the charm.** Improve it bit by bit, with rare, special animals. Don't crowd it. The fish are the bar for all graphics.
- **Survival craft (Tyler, Dec 29 2026):** "now its clear we need to lean into survival craft more, even tho we are still a colony sim", but "still pretty cozy, so not hardcore survival". Warmth, health, quicker food and water, sleep, first aid: only in games that begin with `G.craft`. `CRAFT.mode` in `js/game/warm.js` is the switch, with `'off'` as the way back (`docs/survival.md`, Warmth, health and sleep).
- The old sandbox town is hidden, not deleted: `SOLO` in `js/game/survival.js` is the switch.

**Always:** nothing is ever lost, little to balance, rich detail in plants, places and vehicles. Speed comes before new detail. PC first, maybe Steam later. Phones are no longer tested (Tyler, Dec 30 2026: "too advanced for phones now"): leave the phone code as it is, but don't spend time on it.

**Save tokens:**
- `docs/` explains every system, in one file per area. `docs/systems.md` is the short list of what is where: read that, then only the section you need (`grep -n '^## ' docs/people.md`, `sed -n`). Never read a whole file there.
- Find the function first (`grep -n`), then read only that part of a file. Your base is in five files, in `js/game/`: `base.js` (pieces, and building rooms again), `standing.js` (where you stand and walk), `using.js` (the action button, cards, taking apart), `placing.js` (aiming and placing), `buildlist.js` (the build menu's list and pictures).
- Never open or search `lib/three.min.js` or `desktop/offline/three.min.js`. They are the same 3D library, both copies are needed, and each is bigger than all the game code. Search with `grep -r --exclude='*.min.js'`.
- In `js/` and `tests/steps/` some lines are very long, so cut them (`| cut -c1-300`).
- While you work, run only the smoke test steps that touch your change. Run all of it once, before merging.

## Run and test
- No build step. Open `index.html` through any web server, for example `python3 -m http.server`.
- `node tests/smoke.js shots` plays the PC version without a graphics card and fails on any error. The steps are in `tests/steps/`, one file per area, and several files play at the same time. Run it before every merge, and look at the pictures it saves in `shots/`. A word after `pc` runs only the steps with it in their name (`node tests/smoke.js shots pc life`). Don't run the phone version (Tyler, Dec 30 2026); it only runs if you write `phone` instead of `pc`.
- `node tests/kinds.js` measures every model without a browser, for the kinds of mistakes Tyler kept finding: torn corners, shapes that are inside out, blinking, loose parts, see-through backs. Run it on your part after any change to a model (`node tests/kinds.js items only=sofa`; the parts are listed at its top). Something wrong on purpose: `accept`, after looking.
- `node tests/live.js [home|galleon|city…]` plays the game and lists what only shows while it runs: animals in walls or in the ground, colonists in furniture, messages that flash, flicker or repeat. It is a list to look at, it never fails. Run it on your part after changing how animals or people move, or what the screen says.
- Look at anything new on Low as well as on High, on the PC.
- GitHub Pages serves the `main` branch, so whatever is on `main` is live.

## Working at the same time as other agents
1. Start from the newest `main`, on your own branch, named for the area: `world/kelp-caves`, `subs/dock-unlock`.
2. Stay in your area's files (`docs/files.md`). If you need a change in someone else's, keep it to a few lines and say so in the pull request.
3. Put new things in a new file with one global, like `js/wilds.js`, and hook it in with a line or two. Don't add to the base files when a new one will do. Its test goes in the file of its area in `tests/steps/`.
4. Before merging: bring in the newest `main`, run the smoke test, then merge. Small merges, often.
5. A new file goes in `index.html` and in the table in `docs/files.md`.
6. If you change how something works, update this file or the one in `docs/` in the same change.

The table of areas and their files is `docs/files.md`: look a file up with `grep -n "name.js" docs/files.md`. Shared files (`index.html`, `css/`, `js/boot.js`, `js/models.js`, and in `js/game/` `core.js graphics.js thrift.js undercoat.js loading.js hush.js lobby.js main.js`) are changed with care, one agent at a time.

## Keep edits easy to combine
In `js/game/`, write one statement per line and keep lines under about 150 characters where you can. Agents clash when they change the same line.

## How the code fits together
- Plain scripts, loaded in the order listed in `index.html`. The order matters: a file can use what earlier files define while it loads, and anything at all once the game is running.
- Files in `js/` each make one global (the names are in `docs/files.md`).
- Files in `js/game/` used to be one script and share their top-level names, so a name can only be declared once across all of them.
- `saves.js` (`SAVES`) holds saved games, the main menu and pausing. The game is paused whenever `#menu` is open, so a new menu button only has to hide `#menu` to carry on. To start or switch a game use `SAVES.fresh(data)` or `SAVES.open(key)`, never `load()` alone, or it will save over another game.
- `main.js` holds `step(dt)`, which runs everything each frame, plus saving and the day cycle. `window.FATHOM` is the handle for tests and the console.
- `moves.js` holds the key latch (a tap always lasts one frame), the indoor jump and dev mode. `G.dev` means free building, everything unlocked, the whole map showing and air that stays full: respect it in anything new that costs or runs out. It is remembered per device under `reefstead-dev`, not in saves.
- New games build round domes instead of square rooms (`G.domes`, `docs/building.md`, Domes). Older games keep the square ones, so new things must fit both.
- New games have the boat instead of a pod, so never look for a pod directly: `podB()` gives whichever home there is and `podWord()` its name (`survival.js`). `D.in` is true aboard as well, `D.boat` says it is the boat, `D.deck` that you are on the open deck. `D.in` is also true in the inflatable camp, where `D.camp` says it is not home, and on the boat of the Lost Cities Society (`VISIT.on`), where `D.camp` is `'visit'`.
- If a desktop app wrapper sets `window.desktop` (`full()`, `quit()`), the menu shows Full screen and Save and quit. `js/game/discord.js` picks the line friends see on Discord. A new landmark gets the line for a strange place by itself; if it is a shipwreck, add it to `SHIPS` there. No line may give away Atlantis or another surprise.
- Nobody has a graphics card when testing, so say so when speed or looks still need Tyler's eyes. Never run the game in the browser on Tyler's PC: it froze the Claude app.
- Never commit test pictures: the Windows app downloaded ten of them on every update, and gave up. `.gitignore` now skips `*.png` outside `icon/`.
- **A game can grow to 60 colonists** (Tyler, Dec 27 2026: "easy to support like 50+"), so whatever runs for each of them must be cheap: try it in the finished city, which starts with all 60 (`docs/people.md`, Sixty people).
- `canStand` checks every piece of furniture, so it is slow in a big base (while colonists move, `SPOTS` gives it only the furniture close by). Colonists share a set number of looks a frame (`LOOKS` in `colony.js`). Spread anything that calls it a lot over several frames too.
- **Before you add a material, effect or surface kind, or anything big to draw, read `docs/graphics.md`.** In short: everything new needs a cheaper look on Medium and Low (`level` 2 and 3; High is 0). Aim for under 4.5 million triangles while diving on High, 3.5 on Medium, 2.6 on Low. Pass numbers in as uniforms instead of making another effect. A new surface kind on an old material goes in its list in `KINDS` (`graphics.js`), a material that first shows later in play in `SPARE` (`loading.js`).
- **The main menu and loading screen** have settled looks and rules (nothing given away, no sticky notes, no emails): `docs/screen.md`, The main menu and loading screen.
- Keep the number of lights in the scene the same while playing. Adding, removing or hiding one makes every effect get prepared again, which freezes the game. Set its `intensity` to 0 instead.
- three.js r160 is in `lib/`. Keep it local so the game works offline.

## Menus and panels
`css/metal.css` is the shared look: a smooth steel frame around deep glass, with a thin gold line under titles. Give a new panel `class="metal"` with a `<div class="plate"><h2>` title, or `class="metal small"` for something that stays on screen. Buttons inside are styled already (`.go .on .bad`). Use the color names at the top of that file, not your own. Anything the player can't have yet gets `LOCKS.mark` (`js/game/locks.js`), never its own look. Every new piece gets a line in `js/blurbs.js`. The pause menu is the exception (`css/pause.css`): bare words over the blurred sea, no boxes. The inventory fills the screen over the same blur too (`css/inventory.css`). So does Saved games, a wall of portholes (`css/saves.css`). No cards with a colored strip along one edge, anywhere (Tyler, Jan 1 2027). The build menu is picture shelves over it (`css/build.css`): a new short list of pieces needs its key in `GROUPS` (`js/game/catalog.js`). Keys 1 to 8 are the quick slots, I the inventory, B the builder. Keys can be changed and a controller works everywhere: read "Keys, controllers and subtitles" in the docs before adding a key, a hint that names one, or a menu that isn't made of `<button>`s.

## People
Everybody is a ready-made person (`people/`, `js/game/cast.js`; `docs/people.md`, The cast). `js/game/folk.js` decides how colonists move and `js/people.js` makes their diving gear; the people in there only step in when a file can't be loaded. People are the only things in the game with joints inside one mesh, so they have their own effect.

## Rules that protect players
- Never rename the save keys `fathom-city-1`, `fathom-story-1`, `fathom-game-…` or `fathom-sound`, or saves are lost. Old saves must still load: add new fields as optional.
- Everything is modelled in code. No image or model files for the world. The one exception, chosen by Tyler, is people (`people/`, `js/game/cast.js`), your own hands included (`people/hands.js`, `js/handkit.js`). Keep the licence at the top of those files.
- Watch the cost on phones: hide fine detail at a distance (`k.fine`) and build big things only when needed.

## Models
`MODELS.Kit` builds everything. `k.cy k.bx k.rb k.sp k.to k.cap k.la k.pipe k.st` add cylinder, box, rounded box, sphere, ring, capsule, lathe, pipe, strut. `k.gl(geometry,matrix)` is clear glass, `k.lamp(x,y,z,color,size)` a light, `k.at(x,y,z,ry,()=>{})` a group, `k.indoor=true` a dry interior.
Surface kinds (0 paint, 2 metal, 16 wood, and so on) are listed in `docs/graphics.md`, Surface kinds.
Vehicles face +z. One unit is about a metre. The player's eye is 1.62 above the floor. Sea level is y = 62; depth is 62 minus y.
