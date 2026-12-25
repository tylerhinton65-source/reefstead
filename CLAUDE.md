# Reefstead

A cozy 3D game: Subnautica meets an underwater city builder. You start in a small pod, gather iron, sand and copper, build rooms and a city, and explore in three submarines. Made by Tyler, who doesn't write code: explain things in plain words. It was called Fathom City; the city inside the game still is.

**Newest direction (Tyler, Dec 24 2026):** "This is going to be more of a solo survival builder." No townspeople with requests. New work should reward the player directly: gear, supplies, places and a base of your own. The city side is hidden, not deleted (Tyler, Dec 25 2026): `SOLO` in `js/game/survival.js` is the switch. Monorails stay buildable in survival, and bases run on electricity (`docs/systems.md`, Power).

**Always:** nothing is ever lost, little to balance, rich detail in plants, places and vehicles. Not many domes; monorails and subs instead. PC first, maybe Steam later, and it must keep working on a phone.

## Run and test
- No build step. Open `index.html` through any web server, for example `python3 -m http.server`.
- `node tests/smoke.js shots` plays the PC and phone versions without a graphics card and fails on any error. Run it before every push, and look at the pictures it saves in `shots/`.  Add `pc` or `phone` at the end to run just one; the two can run side by side.
- GitHub Pages serves the `main` branch, so whatever is on `main` is live.

## Working at the same time as other agents
1. Start from the newest `main`, on your own branch, named for the area: `world/kelp-caves`, `subs/dock-unlock`.
2. Stay in your area's files (below). If you need a change in someone else's, keep it to a few lines and say so in the pull request.
3. Put new things in a new file with one global, like `js/wilds.js`, and hook it in with a line or two.
4. Before merging: bring in the newest `main`, run the smoke test, then merge. Small merges, often.
5. If you change how something works, update this file or `docs/systems.md` in the same change.

| Area | Files |
|---|---|
| World | `js/places.js js/loot.js js/wilds.js js/surface.js js/creatures.js js/game/reef.js` |
| Building and survival | `js/rooms.js js/power.js js/game/base.js js/game/power.js js/game/survival.js js/game/city.js js/game/hud.js` |
| Vehicles | `js/playersub.js js/moresubs.js js/game/subs.js` |
| Player and controls | `js/arms.js js/game/player.js js/game/controls.js js/game/moves.js` |
| Sound | `js/sound.js` |
| Shared: change with care, one agent at a time | `index.html css/style.css js/models.js js/game/core.js js/game/graphics.js js/game/main.js` |

## How the code fits together
- Plain scripts, loaded in the order listed in `index.html`. The order matters: a file can use what earlier files define while it loads, and anything at all once the game is running.
- Files in `js/` each make one global (`MODELS ROOMS CREATURES PLACES POWERKIT SURFACE WILDS ARMS PLAYERSUB MORESUBS SOUND LOOT`).
- Files in `js/game/` used to be one script and share their top-level names, so a name can only be declared once across all of them.
- `saves.js` (`SAVES`) holds saved games, the main menu and pausing. The game is paused whenever `#menu` is open, so a new menu button only has to hide `#menu` to carry on. To start or switch a game use `SAVES.fresh(data)` or `SAVES.open(key)`, never `load()` alone, or it will save over another game.
- `main.js` holds `step(dt)`, which runs everything each frame, plus saving and the day cycle. `window.FATHOM` is the handle for tests and the console.
- `moves.js` holds the key latch (a tap always lasts one frame), the indoor jump and dev mode. `G.dev` means free building, everything unlocked, the whole map showing and air that stays full: respect it in anything new that costs or runs out. It is remembered per device under `reefstead-dev`, not in saves.
- If a desktop app wrapper sets `window.desktop` (`full()`, `quit()`), the menu shows Full screen and Save and quit.
- three.js r160 is in `lib/`. Keep it local so the game works offline.

## Rules that protect players
- Never rename the save keys `fathom-city-1`, `fathom-story-1`, `fathom-game-…` or `fathom-sound`, or saves are lost. Old saves must still load: add new fields as optional.
- Everything is modelled in code. No image or model files for the world.
- Watch the cost on phones: hide fine detail at a distance (`k.fine`) and build big things only when needed.

## Models
`MODELS.Kit` builds everything. `k.cy k.bx k.rb k.sp k.to k.cap k.la k.pipe k.st` add cylinder, box, rounded box, sphere, ring, capsule, lathe, pipe, strut. `k.gl(geometry,matrix)` is clear glass, `k.lamp(x,y,z,color,size)` a light, `k.at(x,y,z,ry,()=>{})` a group, `k.indoor=true` a dry interior.
Surface kinds: 0 paint, 1 panelled hull, 2 metal, 3 window with a fake lit room, 4 hazard stripes, 5 light, 7 sand, 8 rock, 15 wall panel, 16 wood, 17 fabric, 18 studded rubber, 19 leaf, 20 soil, 21 glossy paint, 22 turtle shell, 23 scaly skin, 24 smooth wet skin, 25 fern, 26 kelp leaf.
Vehicles face +z. One unit is about a metre. The player's eye is 1.62 above the floor. Sea level is y = 62; depth is 62 minus y.
