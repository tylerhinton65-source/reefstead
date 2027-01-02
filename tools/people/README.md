# Making the people in `people/`

They come from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (MIT licence: fine in a game that is sold, as long as the notice ships with it, which is why it is at the top of every file in `people/`). Jerry is `Business_Male_07`, Nora `Female_Adult_15`. Who the colonists, the bank teller and the boat dealer are is the list `WHO` at the top of `heads.py`.

Work in a folder of its own, outside the repo, with these beside each other:
- `pack.js` and `moves.js` from here, and the library's licence as `LICENSE.txt`;
- the avatar's `<Name>_facial.fbx` and the movements named in `moves.js`, from `Assets/Animations`, with `.max` dropped from the name;
- `b.js`, a bundle that puts `THREE` (r160) and `FBXLoader` on `window`;
- `n/`, where `paint.py` puts the repainted pictures (its paths are at the top).

Then `node pack.js jerry=Business_Male_07_facial.fbx` writes `n/jerry.js` and `node moves.js` writes `n/moves.js` (it also needs `m_idle_neutral_01.fbx` and `f_idle_neutral_01.fbx`, from the same folder). Copy them to `people/` and raise `VERSION` in `js/game/cast.js`.

**Colonists** are a head on a shared suit. Put each avatar's `.fbx` and pictures in `p/`, the pictures named `<Avatar>__head_color.png` and so on, and run `heads.py` (it needs numpy and Pillow): it repaints the heads, notes the skin colours in `n/skin.json`, and paints the one suit. How solid a dot on the suit's picture is says what it is: 1 as painted, .85 the suit's colour, .7 the trim, .55 skin. Then `node pack.js wren+suit=p/Business_Female_01.fbx` packs only the head (`+suit`), and `node pack.js suitm=p/Medical_Male_02.fbx suitf=p/Medical_Female_03.fbx` the two suits.

**Other clothes** (`tee`, `hood`, `bed`, `swim`, each with `m` or `f` behind it) work the same way: `clothes.py` paints them and notes which parts of a head's picture are skin, then `node pack.js teem=p/Male_Adult_06.fbx hoodm=p/Male_Adult_20.fbx bedm=p/Medical_Male_04.fbx swimm=p/Sports_Male_01.fbx teef=p/Female_Adult_08.fbx hoodf=p/Female_Adult_12.fbx bedf=p/Medical_Female_01.fbx swimf=p/Sports_Female_01.fbx`. They bring their own neck (`NECK`), so an open collar has skin under it whoever wears it. `swim.js` cuts the shorts out of a copy of the body and takes away what they cover; the women's tank top is from `Sports_Female_02`, whose files have to be in `p/` too.

**Swimwear:** `swimm` gets loose shorts from `swim.js`. `swimf` is a sporty two-piece painted straight onto the body (`swimsuit` in `clothes.py`), which needs to know where each dot of the picture sits: run `DUMP=1 node pack.js swimf=p/Sports_Female_01.fbx` once, then `clothes.py`, then pack it again.

**Everyday clothes** (`easy`: a T-shirt with leggings for women, `easyf=p/Sports_Female_01.fbx`, and with sweatpants for men, `easym=p/Male_Adult_16.fbx`, whose jeans are painted over and drawn in at the ankle) are made in the same way as the next ones. So are `logo` (the same two files, with the game's logo on the chest; `LOGO=` names the picture) and `active` (gym shorts: `activef=p/Sports_Female_01.fbx`, `activem=p/Male_Adult_16.fbx`, which borrows its legs from `Sports_Male_04`). Baseball hats are not in any file: `hat` in `js/game/cast.js` makes them to measure.

**Summer clothes** (`tank`: a tank top and shorts, `shorts`: a T-shirt and shorts, all with sneakers): `node pack.js tankm=p/Sports_Male_04.fbx shortsm=p/Male_Adult_01.fbx tankf=p/Sports_Female_01.fbx shortsf=p/Sports_Female_01.fbx`. The women's are put together from the legs of `Sports_Female_01`, a top (`Sports_Female_02` or `Female_Adult_17`), the sneakers of `Female_Adult_12` and shorts by `swim.js`, so all of those have to be in `p/`. The same goes for `gymf=p/Sports_Female_01.fbx` (a sports top with leggings) and `dressf=p/Sports_Female_01.fbx` (a dress, or a top with a skirt; the skirt is from `Female_Adult_02`, with shorts in the same cloth under it). There is no `gymm`: men wear `tankm` in other colors.

`pack.js` keeps the shape, 80 bones and eight changes of the face out of about 170: smile, sad, brows up, brows down, blink, and three open mouths. `moves.js` keeps about ten seconds of each movement, made to loop, for men (`m`) and women (`f`).

**Statues.** `node statues/make.js` stands Jerry and a diver in their poses inside the game and writes `people/statues.js` (it needs playwright). The poses are in `statues/pose.js`.

**Ada** (`ada`, on the boat of the Lost Cities Society) is a head from `node pack.js ada=Female_Adult_04_facial.fbx`, cut off with `onlyhead.py` and sewn onto `swimf`. The life jacket is made in code (`js/lifevest.js`). `blend.py neck` and `blend.py feet` then make the head run over into the body without an edge and soften the lines on the feet.

<<<<<<< HEAD
**Barnaby** (`barnaby`, the same boat) is made from `people/abel.js` by `blend.py barnaby`: gray hair and mustache, more sun. The clothes are `shortsm`.

**Detail on the women's clothes.** `SRC=folder/ OUT=people/ python3 tools/people/detail.py [names]` paints seams, folds, hems, pockets, a print, a watch and skin onto `tankf shortsf gymf dressf easyf logof activef teef hoodf bedf swimf`. Run it on the files as the steps above leave them (in git: the version before "People rest on things"), never on a file it has already painted. For `swimf` that is after `blend.py`. Raise `VERSION` in `js/game/cast.js` afterwards.
=======
**Barnaby** (`barnaby`, the same boat) is made from `people/abel.js` by `blend.py barnaby`: gray hair and mustache, more sun, and a neck that runs over into `swimm`. The life jacket is made in code, like Ada's.
>>>>>>> origin/main
