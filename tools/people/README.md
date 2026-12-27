# Making the people in `people/`

They come from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (MIT licence: fine in a game that is sold, as long as the notice ships with it, which is why it is at the top of every file in `people/`). Jerry is `Business_Male_07`, Nora `Female_Adult_15`.

Work in a folder of its own, outside the repo, with these beside each other:
- `pack.js` and `moves.js` from here, and the library's licence as `LICENSE.txt`;
- the avatar's `<Name>_facial.fbx` and the movements named in `moves.js`, from `Assets/Animations`, with `.max` dropped from the name;
- `b.js`, a bundle that puts `THREE` (r160) and `FBXLoader` on `window`;
- `n/`, where `paint.py` puts the repainted pictures (its paths are at the top).

Then `node pack.js jerry Business_Male_07_facial.fbx m_idle_neutral_01.fbx` writes `n/jerry.js` and `node moves.js` writes `n/moves.js`. Copy them to `people/` and raise `VERSION` in `js/game/cast.js`.

`pack.js` keeps the shape, 80 bones and eight changes of the face out of about 170: smile, sad, brows up, brows down, blink, and three open mouths. `moves.js` keeps about ten seconds of each movement, made to loop, for men (`m`) and women (`f`).
