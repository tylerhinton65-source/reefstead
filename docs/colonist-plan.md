# First colonist: plan (paused Dec 26 2026, no code written yet)

Paused because base building comes first. Check the hooks below again before starting: the base code will have changed.
Goal: one colonist, to find out if watching and helping a base at work is fun. Survival only.

## What the player sees
- With a bed in a room that has power, someone knocks at the hatch in daytime. You let them in, or not yet.
- By day they swim out, dig up to 6 ore and bring it to the stores. You can pick which ore, or let them choose what is short.
- At night they sleep in the bed. Between trips they walk about the room and sit down.
- They need you now and then, and never die:
  - Air hose caught on a trip: a compass mark, swim over, press E. They free themselves after 3 minutes, and no ore is lost.
  - Hungry: they eat one food a day from the stores but leave the last 2. With none left they work slower.
  - Dark base: they wait inside until the power is back.

## How to build it
- New file `js/game/colony.js` with one global, `COLONY`: a list of people, limited to one for now.
- A detailed diver with moving arms and legs, built only when needed, casting no shadow and hidden far away. No new lights or materials.
- Indoors: find a path with `canStand` and `floorAt`, spread over several frames. Ladders are not walkable this way.
- Outdoors: fly over rooms, use `push` and `WILDS.push`, and move them on if they get stuck. `ores.L` holds far ore only near the player, so far bases need a fallback.
- Hooks: `step` in `main.js`, `dump`/`load` (an optional `co` field), `act`, `baseAim` and `dive` for the E key, `gather` (helping wins over digging), `hudDraw` marks, `storyGoal`.
- Add smoke tests for arrival, a full ore trip, being helped, saving, and old saves.

Not confirmed by Tyler: all the numbers, and that the colonist also quit and followed the player down.
