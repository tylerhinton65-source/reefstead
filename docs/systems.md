# Systems

## Submarines (`playersub.js`, `moresubs.js`, `game/subs.js`)
| Sub | Length | Deepest | Speed | Character |
|---|---|---|---|---|
| Tadpole | 3.2 | 68 m | 3.6, fast 4.8 | open to the water, so you use your own air |
| Minnow | 5.7 | 88 m | 6, fast 9 | dry cabin, sonar, arms |
| Manatee | 14.4 | 130 m | 4.6, fast 6.4 | bridge, cabin, workshop, moon pool to swim out of |

Built in that order at a sub dock. Depth is the only limit: too deep and the sub floats back up. The Quiet Deep goes to about 150 m, deeper than any sub.
- `PLAYERSUB.assemble(d,build)` makes one from its description; `PLAYERSUB.drive(s,input,dt,d.handling)` moves it.
- `d.walk` says where you can stand in the Manatee. The power and hull readouts are not connected to anything yet.
- Ideas: refill air inside, save at the bunk, craft at the workbench, wear the suits on the rack.

## Places (`places.js`)
Six landmarks and 14 notes: Wreck of the Marigold, Lantern Cave, The Listening Ring, Painted Arch, Outpost 7, Old Grandfather. `PLACES.species` has 13 swaying plants and animals to use anywhere. No loot there yet.

## The wide sea (`wilds.js`)
The map reaches 402 from the middle; inside 96 is the home reef. Regions: Long Sands, The Tall Kelp, Turtle Meadows, Ember Ridge (iron, hot vents), The Quiet Deep (copper), Table Reefs. 31 flat clearings for building, ore everywhere, air plants by each clearing, and a map (M). Ground and plants are made in squares near the player. Tuning: `R`, `POOL`, `ORES`.

## The surface (`surface.js`)
Waves, sky, stars, gulls, a buoy. `SURFACE.air` is true when your head is out. `SURFACE.level(x,z,t)` gives the water height.

## Sound (`sound.js`)
Made in code. `SOUND.tick` and `SOUND.update` run each frame; `SOUND.play(name)` for one-off sounds. A volume slider in the menu would be a good addition.

## Arms (`arms.js`)
`ARMS.mk(k,{suit,trim,glove})` takes colors, so new dive suits can recolor them.

## Saved games and pausing (`game/saves.js`)
Each game is one entry in browser storage and saves itself every 8 seconds, when paused and when leaving. "Save game" also makes a save point (`point:1`), which never changes: opening it carries on as a new game. Names and times are stored inside the save (`name`, `at`). A save that will not open is left alone.
Escape, P or the pause button pauses. Losing the mouse (Escape or switching windows while swimming) pauses too, unless the game called `document.exitPointerLock()` itself.

## History
Built December 24 2026 in several Claude chats, then combined here from game version 1798178959-4bd3 plus the bigger map, new sound and arms.
