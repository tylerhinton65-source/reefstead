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
Six landmarks and 14 notes: Wreck of the Marigold, Lantern Cave, The Listening Ring, Painted Arch, Outpost 7, Old Grandfather. `PLACES.species` has 13 swaying plants and animals to use anywhere. Crates, blueprints and keepsakes lie around them, see `loot.js`.

## Finds, blueprints and the journal (`loot.js`)
30 crates, 17 blueprint pieces and 10 keepsakes, at the six old places (`IN`, spots in the place's own space) and out in the six regions (`OUT`, level spots picked the same way every time). Crates give iron, sand and copper straight to the stores. A blueprint (`BP`) needs all its pieces, then materials; making it changes the plain numbers in `LOOT.n` (`air swim bag use lamp cut scan`), which survival, player and hud read. New gear can add a line to `BP` and read its number, or change `LOOT.n` itself. The journal is J or the book button. Saved as `lt`; old saves simply start with nothing found.

## The wide sea (`wilds.js`)
The map reaches 402 from the middle; inside 96 is the home reef. Regions: Long Sands, The Tall Kelp, Turtle Meadows, Ember Ridge (iron, hot vents), The Quiet Deep (copper), Table Reefs. 31 flat clearings for building, ore everywhere, air plants by each clearing, and a map (M). Ground and plants are made in squares near the player. Tuning: `R`, `POOL`, `ORES`.

## The surface (`surface.js`)
Waves, sky, stars, gulls, a buoy. `SURFACE.air` is true when your head is out. `SURFACE.level(x,z,t)` gives the water height.

## Sound (`sound.js`)
Made in code. `SOUND.tick` and `SOUND.update` run each frame; `SOUND.play(name)` for one-off sounds. A volume slider in the menu would be a good addition.

## Arms (`arms.js`)
`ARMS.mk(k,{suit,trim,glove})` takes colors, so new dive suits can recolor them.

## History
Built December 24 2026 in several Claude chats, then combined here from game version 1798178959-4bd3 plus the bigger map, new sound and arms.
