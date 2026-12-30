"""Makes people/hands.js: the two hands you see as your own, one bare and one in a glove (js/handkit.js puts them on your arms).
They come from Godot XR Tools (https://github.com/GodotVR/godot-xr-tools, addons/godot-xr-tools/hands), made with MakeHuman for looking at up close,
and are in the public domain (CC0), so they may be sold with the game.
    python3 tools/hands/pack.py <that hands folder>"""
import base64, io, json, struct, sys
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'people/hands.js'
FINGERS = [('Index', 'Proximal Intermediate Distal'), ('Middle', 'Proximal Intermediate Distal'), ('Ring', 'Proximal Intermediate Distal'),
           ('Little', 'Proximal Intermediate Distal'), ('Thumb', 'Metacarpal Proximal Distal')]
BONES = {'Wrist_L': 0, 'Palm_L': 0}  # which of the 16 bones in handkit.js each joint moves
for i, (f, parts) in enumerate(FINGERS):
    BONES[f + '_Metacarpal_L'] = 0
    for j, p in enumerate(parts.split()):
        BONES[f'{f}_{p}_L'] = 1 + i * 3 + j
    BONES[f + '_Tip_L'] = 3 + i * 3


def rot(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def shape(name):
    g = json.load(open(f'{SRC}/model/{name}.gltf'))
    raw = [base64.b64decode(b['uri'].split(',')[1]) for b in g['buffers']]

    def get(i):
        a = g['accessors'][i]
        v = g['bufferViews'][a['bufferView']]
        kind = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]
        wide = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        return np.frombuffer(raw[v['buffer']], kind, a['count'] * wide, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, wide)

    p = g['meshes'][0]['primitives'][0]
    at = {k: get(i) for k, i in p['attributes'].items()}
    skin = g['skins'][0]
    names = [g['nodes'][j]['name'] for j in skin['joints']]
    # where each joint is while the hand lies as it was modelled
    bind = [np.linalg.inv(m.reshape(4, 4).T)[:3, 3] for m in get(skin['inverseBindMatrices']).astype(float)]
    w = np.zeros((len(at['POSITION']), 16))
    for e in range(4):
        for i, (j, k) in enumerate(zip(at['JOINTS_0'][:, e], at['WEIGHTS_0'][:, e])):
            w[i, BONES[names[j]]] += k
    (at['POSITION'], at['NORMAL'], at['TEXCOORD_0'], w), ix = cut(at['POSITION'][:, 2], [at['POSITION'], at['NORMAL'], at['TEXCOORD_0'], w], get(p['indices']).ravel())
    # the thumb must not pull at the edge an arm grows from
    k = np.clip((.009 - at['POSITION'][:, 2:3]) / .034, 0, 1)
    k = k * k * (3 - 2 * k)
    w[:, 0] += (w[:, 1:] * (1 - k)).sum(1)
    w[:, 1:] *= k
    order = np.argsort(-w, 1)[:, :4]
    top = np.take_along_axis(w, order, 1)
    top = np.round(top / top.sum(1, keepdims=True) * 255).astype(int)
    top[:, 0] += 255 - top.sum(1)
    uv = at['TEXCOORD_0'].copy()
    uv[:, 1] = 1 - uv[:, 1]
    parts = [np.round(at['POSITION'] * 100000).astype('<i2'), np.round(at['NORMAL'] * 127).astype('i1'), uv.astype('<f4'),
             order.astype('u1'), top.astype('u1'), ix.astype('<u2')]
    data = b''.join(b + b'\0' * (-len(b) % 4) for b in (q.tobytes() for q in parts))
    joints = {n[:-2]: [round(float(x), 5) for x in b] for n, b in zip(names, bind)}
    return {'n': len(uv), 'i': len(ix), 'j': joints, 'd': base64.b64encode(data).decode()}


def cut(z, at, ix, end=.009):
    """the wrist is closed with a lid: everything behind `end` goes, with a clean round edge for an arm to grow from"""
    out, new, made = [], [[*map(np.copy, v)] for v in zip(*at)], {}

    def between(a, b):
        k = (min(a, b), max(a, b))
        if k not in made:
            t = (end - z[k[0]]) / (z[k[1]] - z[k[0]])
            made[k] = len(new)
            new.append([x + (y - x) * t for x, y in zip(new[k[0]], new[k[1]])])
        return made[k]
    for t in ix.reshape(-1, 3):
        t = [int(i) for i in t]
        keep = [z[i] <= end for i in t]
        if not any(keep):
            continue
        ring = []
        for j in range(3):
            a, b = t[j], t[(j + 1) % 3]
            if keep[j]:
                ring.append(a)
            if keep[j] != keep[(j + 1) % 3]:
                ring.append(between(a, b))
        for j in range(1, len(ring) - 1):
            out += [ring[0], ring[j], ring[j + 1]]
    used = sorted(set(out))
    to = {i: j for j, i in enumerate(used)}
    return [np.array([new[i][e] for i in used]) for e in range(len(at))], np.array([to[i] for i in out])


def picture(im, q):
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


tex = lambda n: np.asarray(Image.open(f'{SRC}/textures/{n}.png').convert('RGB')).astype(np.float32) / 255
soft = lambda a, k: (1 - k + k * a)[..., None]
skin = tex('caucasian_realistic_baseColor') * soft(tex('hands_occlusionRoughnessMetallic')[..., 0], .5)
# less orange and a little darker, to go with the light in the game
gray = skin.mean(2, keepdims=True)
skin = (gray + (skin - gray) * .74) * np.array([.8, .8, .82])
# the glove is only its folds: handkit.js gives it its colors
AO = tex('glove_occlusionRoughnessMetallic')[..., 0]
n = tex('glove_normal')
fold = np.clip(.86 + (n[..., 1] - .5) * .35 + (n[..., 0] - .5) * .12, .5, 1) * (.35 + .65 * AO)
# neoprene, one square of 12 cm that repeats: a fine knit over soft creases
N = 512
rng = np.random.default_rng(4)
fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N)


def noise(lo, hi, sx=1., sy=1.):
    r = np.hypot(fx * sx, fy * sy)
    f = np.fft.fft2(rng.standard_normal((N, N))) * np.exp(-((r - (lo + hi) / 2) / (hi - lo)) ** 2 * 2)
    a = np.fft.ifft2(f).real
    return a / a.std()


u, v = np.meshgrid(np.arange(N) / N, np.arange(N) / N)
knit = np.abs(np.sin(np.pi * 64 * u)) ** .7 * (.6 + .4 * np.sin(2 * np.pi * (64 * v + .5 * np.floor(64 * u))))
crease = noise(1, 5, 1.6, .8)
high = crease * 2.2 + noise(8, 24) * .35 + knit * .9
dx, dy = np.roll(high, -1, 1) - np.roll(high, 1, 1), np.roll(high, -1, 0) - np.roll(high, 1, 0)
w = np.stack([-dx * .55, dy * .55, np.ones_like(dx)], 2)
w /= np.linalg.norm(w, axis=2, keepdims=True)
weave = np.clip(.84 + knit * .1 + crease * .025, 0, 1)
# the skin of a bare arm, where the picture has a right hand nobody uses: from the back of it (left) to the inside, from the wrist down
X0, X1, Y0, Y1 = 660, 1010, 280, 980
back, inner = skin[560:640, 390:440].mean((0, 1)), skin[590:625, 540:590].mean((0, 1))
gx, gy = np.meshgrid(np.linspace(0, 1, X1 - X0), np.linspace(0, 1, Y1 - Y0))
pick = lambda a: np.tile(a, (2, 1))[:Y1 - Y0, :X1 - X0]
soft_, fine = pick(noise(2, 9)), pick(noise(60, 170))
veins = np.zeros_like(gx)
for x0, k, f in ((.62, .05, 2.1), (.8, .04, 3.3), (.7, .07, 1.4)):
    veins += np.exp(-((gx - x0 - k * np.sin(gy * 6.28 * f + x0 * 9)) / .012) ** 2) * np.clip(1.25 - gy * 1.6, 0, 1)
side = np.clip((gx - .35) / .5, 0, 1)[..., None]
side = side * side * (3 - 2 * side)
# it starts as red as the back of the hand and pales on the way up
knuckle, fade = skin[540:700, 200:330].mean((0, 1)), np.clip(1 - gy / .2, 0, 1)[..., None] ** 1.5
arm = back + (knuckle - back) * fade
arm = arm + (inner - arm) * side
arm = arm * (1 + .022 * soft_ + .02 * fine)[..., None] * (1 - veins[..., None] * np.array([.05, .02, .005]))
spots = pick(noise(20, 50)) > 3.1
arm *= np.where(spots, .9, 1)[..., None]
skin[Y0:Y1, X0:X1] = arm
skinN = tex('hands_normal')
h = fine * .2 + veins * .5 + soft_ * .25
ax, ay = np.gradient(h, axis=1), np.gradient(h, axis=0)
a = np.stack([-ax * .9, ay * .9, np.ones_like(ax)], 2)
skinN[Y0:Y1, X0:X1] = a / np.linalg.norm(a, axis=2, keepdims=True) * .5 + .5
im = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
pics = {'skin': picture(im(skin), 84), 'skinN': picture(im(skinN), 84),
        'glove': picture(im(np.repeat(fold[..., None], 3, 2)), 80), 'gloveN': picture(im(n), 88),
        'weave': picture(im(np.repeat(weave[..., None], 3, 2)), 70), 'weaveN': picture(im(w * .5 + .5), 82)}
js = '''/* Your own hands, from Godot XR Tools (https://github.com/GodotVR/godot-xr-tools), made with MakeHuman, in the public domain:
   CC0 1.0 Universal, https://creativecommons.org/publicdomain/zero/1.0/. Made by tools/hands/pack.py; js/handkit.js brings them to life. */
HANDKIT.got(''' + json.dumps({'bare': shape('hand_l'), 'glove': shape('Hand_Glove_L'), 'pics': pics}, separators=(',', ':')) + ')\n'
open(OUT, 'w').write(js)
print(len(js) // 1024, 'KB', {k: len(v) // 1024 for k, v in pics.items()})
