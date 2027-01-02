# Effects, picture quality and surface kinds
Read this before adding a material, an effect, a surface kind or anything big to draw.

## Effects and loading
- Every different effect costs loading time. When plants or models differ only by a number, pass the number in as a uniform (like `uSway` in `wet`), don't write it into the effect.
- **Windows is slow at preparing effects**, and does it again after every update that changes `wet` in `graphics.js`. It once took 80 seconds. So:
  - Each `wet` material gets only the surface kinds it can show (`KINDS` in `graphics.js`). A new kind on an old material goes in that list, or it shows as plain paint. The smoke test says which one is missing ("plant lacks 26").
  - Don't call `fwidth` inside an `if`: use `dotO`, `dotW` and `dotU`, worked out once at the start.
  - Something needed at three spots (bumps) goes in a `for(i<uTri)` loop with one call, never three calls in a row.
- `loading.js` prepares every effect before the menu shows, then makes the build menu pictures one at a time. `FATHOM.ready` turns true when the menu is up.
- A material that first appears later in play belongs in `SPARE` in `loading.js`.

## High, Medium and Low
- **Picture quality** has three settings, High, Medium and Low (Tyler, Dec 27 2026: "build everything at 3 graphics levels"). In code `level` is 0, 2 and 3 (`LEVELS` and `STEPS` in `loading.js`); 1 is no longer used, and 4 is an emergency step for phones and chips built into the processor. Everything new needs a cheaper look for Medium and Low. On automatic the game drops a level when frames stay slow, climbs back when they are smooth, and starts fresh on a different graphics card (`tune`). Seconds spent building don't count: call `restTune()` when you build a lot at once. A real card keeps smooth edges on every level. The player can also pick one in the menu. New scenery should draw less at `level` 2 and up. `closer()` says how much sooner small parts should be left out. Aim for under 4.5 million triangles while diving at level 0, 3.5 million at level 2 and 2.6 million at level 3, the finished city included (level 3 is about 1 million in the home reef: `js/game/lean.js` makes everything plainer there by itself).

## Kits
- `Kit` stores corners once and lists triangles in `i`. Code that pushes straight into a Kit's buffers must fill `i` too.

## Surface kinds
Surface kinds: 0 paint, 1 panelled hull, 2 metal, 3 window with a fake lit room, 4 hazard stripes, 5 light, 7 sand, 8 rock, 15 wall panel, 16 wood, 17 fabric, 18 studded rubber, 19 leaf, 20 soil, 21 glossy paint, 22 turtle shell, 23 scaly skin, 24 smooth wet skin, 25 fern, 26 kelp leaf, 27 sea floor that turns to cliff where it is steep, 28 loose rock that matches the cliffs, 29 smooth furniture wood (16 has floor planks), 30 wet fur and 31 manatee hide (only on `mHide`). Tenths of 14 to 17 indoors are finishes for walls and floors, like 16.1 for zigzag wood (`floorOf` and `wallOf` in `graphics.js`).
