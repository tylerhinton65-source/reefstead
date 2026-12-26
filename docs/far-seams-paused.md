# Far seams: paused, not live
Tyler, Dec 26 2026: don't spend much on far minerals yet, just make sure trains exist; the first hour comes first.
This branch holds a working first version: 12 rich seams, the seam drill, ore trains, starstone and the star core
(see "Rich seams and ore trains" in systems.md). It was combined with main as of PR 27.
- Everything passed the smoke test on PC and phone except the new `seam` step. Its first train left before any starstone
  had been dug. The step now waits for a load with starstone in it, but has not been run again.
- Before going live: bring in the newest main, run the smoke test, look at pictures of the drill and the train.
- Worth taking on its own: `repeat` in city.js, which joins a track's posts into four meshes so long lines draw cheaply.
- Not started: new kinds of far region. The ground within 402 of the middle must not change.
