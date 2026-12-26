"""Two larger scenes with cats: the login veranda and the homepage back lane."""
import math
import numpy as np
from px import *
from heroes import pine, pole, wire, branch
from banners import SKY, lantern, birds

# A cat curled up asleep. o outline, a coat, b stripe, w white, p pink, d shade
SLEEP = [
    "...........................oo...oo",
    "........ooooooooo.........oaoo.oao",
    ".....ooobabbabbaaooo.....oapaoaapo",
    "....oaababbabbaabaaaoo..ooaaaaaaao",
    "...oaaabaabbabbaabaaaaoooaabababao",
    "..oaaababaabaabbaabaaaaoaaababaaao",
    ".oaaaabaabaabaabaabaaaaoaaaaaaaaao",
    ".oaaaaabaabaabaabaaaaaaoaoooaooowo",
    "oaaaaaabaaabaaaaaaaaaaaoaawwpwwwo.",
    "oaaaaaaaaaaaaaaaaaaaaaaaowwwwwwoo.",
    "oaadaaaaaaaaaaaaaaaaaaaaaoooooo...",
    "oaaddaaaaaaaaaaadaaaawwwaaoaaao...",
    ".oaaddddaaaaaaaddaawwwwwwwoawwo...",
    "..ooaaddddddddddaawwwwwwwooooo....",
    "....oooooooooooooooooooooo........",
]
TAIL = [["ooo......", "oaaoo....", ".obaaoo..", "..oobaaoo", "....ooooo"], [".........", "oooo.....", "oaaaooo..", ".oobaaaoo", "...oooooo"]]
SIT = [
    "..oo....oo..",
    ".oaoo..ooao.",
    ".oapaooaapo.",
    ".oaaaaaaaao.",
    "oaaaaaaaaaao",
    "oaeaaaaaeaao",
    "oaeaapaaeaao",
    ".oaawwwwaao.",
    "..oowwwwoo..",
    "..oaaaaaao..",
    ".oaaawwaaao.",
    ".oaaawwaaao.",
    "oaaaawwaaaao",
    "oaaaawwaaaao",
    "oaadaaaadaao",
    "oaadaaaadaao",
    "oaadaoaodaao",
    "oawwwoawwwao",
    ".oooooooooo.",
]


LOOK_UP = SIT[:4] + ["oaeaaaaaeaao", "oaeaapaaeaao", "oaaawwwwaaao"] + SIT[7:]


def firefly(q, x, y, glow):
    """A firefly and its light; glow runs from 0 (dark) to 1."""
    if glow < .18:
        return
    x, y = int(round(x)), int(round(y))
    ring = lambda pts, a: [q.dot(x + i, y + j, mix(q.im.getpixel((x + i, y + j))[:3], '#d9f26a', a)) for i, j in pts if 0 <= x + i < q.w and 0 <= y + j < q.h]
    if glow > .75:
        ring([(-3, 0), (3, 0), (0, -3), (0, 3), (-2, -2), (2, 2), (-2, 2), (2, -2)], .16)
        ring([(-2, 0), (2, 0), (0, -2), (0, 2), (-1, -1), (1, 1), (-1, 1), (1, -1)], .34)
    if glow > .45:
        ring([(-1, 0), (1, 0), (0, -1), (0, 1)], .62 if glow > .75 else .4)
    q.dot(x, y, '#fbffd0' if glow > .75 else '#e4f58a' if glow > .45 else '#9db356')


def pot(p, x, y, w, h, c):
    p.rect(x, y, w, h, c); p.rect(x - 1, y, w + 2, 2, mix(c, '#ffffff', .2)); p.rect(x + w - 2, y + 2, 2, h - 2, mix(c, '#000000', .25)); p.rect(x + 1, y + h - 1, w - 2, 1, mix(c, '#000000', .3))


def veranda():
    """Login: a ginger cat asleep on a veranda facing the mountains. The left third stays calm for the form."""
    W, H = 480, 270
    p = Px(W, H)
    p.sky(0, 150, ['#5fa9b8', '#7fbcc2', '#a6cfc8', '#cfdec6', '#f3e2bd', '#ffd3a0'])
    for cx, cy, w, h in [(250, 66, 110, 18), (330, 92, 70, 9), (200, 98, 50, 7), (420, 52, 60, 10)]:
        cloud(p, cx, cy, w, h, ['#e9c9ab', '#fbe5c8', '#fff7e4'], cx)
    # mountains, back to front, with mist lying between the ranges
    yy, xx = np.mgrid[0:H, 0:W]
    volcano(p, 236, 74, 190, 210, ['#f7f3ea', '#cfe0e2', '#a3c4cc', '#8db4bf', '#7ba6b4', '#6c98a8'], 41, snow=.36, light=-1, flat=4)
    p.blend(np.clip((yy - 118) / 50, 0, .9) * (yy < 176), '#e9dcc0', .6)
    p.ridge(lambda x: 138 - 26 * abs(wave(x, 58, 2)) + wave(x, 15, 3) * 4, '#7fb0b6')
    p.blend(np.clip((yy - 132) / 40, 0, .75) * (yy < 176), '#d9dcc4', .5)
    p.ridge(lambda x: 160 - 30 * abs(wave(x, 47, 15)) + wave(x, 11, 6) * 3, '#5a979c')
    p.blend(np.clip((yy - 150) / 40, 0, .7) * (yy < 190), '#b9d3bf', .45)
    p.ridge(lambda x: 182 - 28 * abs(wave(x, 40, 8)) + wave(x, 8, 9) * 2.4, '#3f7d80')
    p.blend(np.clip((yy - 172) / 40, 0, .6), '#7fb79f', .4)
    # conifers along the nearest ridge
    for i in range(80):
        x = int(hash1(i, 90) * W)
        pine(p, x, int(182 - 28 * abs(wave(x, 40, 8)) + wave(x, 8, 9) * 2.4) + 5 + int(hash1(i, 92) * 16), 8 + int(hash1(i, 91) * 9), ['#2f686c', '#255a60', '#37747a'][i % 3])
    teal = ['#12383f', '#1d5358', '#2b7470', '#46a08a', '#7cc7a0', '#c6e3ae']
    far = Px(W, H)
    r = np.random.default_rng(3)
    foliage(far, sorted([(r.random() * 200 - 10, 176 + r.random() * 60, 18 + r.random() * 14, 13 + r.random() * 9) for _ in range(34)], key=lambda b: b[1]), teal[:5], 4, density=.8)
    foliage(far, sorted([(170 + r.random() * 320, 206 + r.random() * 26, 18 + r.random() * 12, 11 + r.random() * 6) for _ in range(24)], key=lambda b: b[1]), teal[:5], 5, density=.8)
    # deck
    deck = Px(W, H)
    dy = 222
    wood = ramp('#5a3a34', '#8a5a44', '#b07a54', '#d3a06c')
    for x in range(150, W):
        deck.rect(x, dy, 1, 13, wood[2])
    for k, y in enumerate((dy, dy + 3, dy + 7)):
        deck.rect(150, y, W - 150, 1, wood[3] if k == 0 else wood[1])
        for i in range(14):
            deck.rect(150 + hash1(i, 60 + k) * 330, y + 2, 6 + hash1(i, 61 + k) * 20, 1, wood[1] if hash1(i, 62) > .5 else wood[3])
    deck.rect(150, dy + 12, W - 150, 4, wood[1]); deck.rect(150, dy + 16, W - 150, 3, wood[0])
    for x in (170, 262, 354, 446):
        deck.rect(x, dy + 19, 9, H, wood[1]); deck.rect(x + 6, dy + 19, 3, H, wood[0])
    deck.rect(150, dy + 19, W - 150, 2, '#2b2230')
    # railing at the back of the deck
    for x in range(156, 372, 12):
        deck.rect(x, 194, 2, 28, wood[1]); deck.rect(x, 194, 1, 28, wood[2])
    deck.rect(150, 190, 226, 4, wood[2]); deck.rect(150, 190, 226, 1, wood[3]); deck.rect(150, 193, 226, 1, wood[0])
    deck.rect(150, 214, 226, 2, wood[1])
    # house wall with an open sliding screen, post and eaves
    deck.rect(376, 40, W - 376, dy - 40, '#6d4a48')
    deck.rect(384, 78, W - 384, dy - 78, '#3a2a38')
    for x0 in (424,):
        deck.rect(x0, 78, 56, dy - 78, '#f6e6c4'); deck.rect(x0 + 34, 78, 22, dy - 78, '#ffd9a0')
        for yy in range(78, dy, 24):
            deck.rect(x0, yy, 56, 2, '#8a5a44')
        for xx in range(x0, W, 18):
            deck.rect(xx, 78, 2, dy - 78, '#8a5a44')
        deck.rect(x0, dy - 30, 56, 30, '#a5673f'); deck.rect(x0 + 3, dy - 27, 52, 24, '#b97f4f')
    # inside: a shelf and a lamp
    deck.rect(386, 146, 36, 3, '#8a5a44')
    for i, (h, cc) in enumerate([(13, '#c4573f'), (15, '#e9b45a'), (11, '#2f8f8a'), (14, '#f0dfbf'), (12, '#4a6ea0'), (15, '#c4573f'), (10, '#7d4a74')]):
        deck.rect(388 + i * 4, 146 - h, 3, h, cc)
    deck.rect(386, 184, 36, 3, '#8a5a44'); deck.rect(394, 176, 9, 8, '#2f8f8a'); deck.rect(396, 174, 5, 2, '#2f8f8a'); deck.rect(410, 178, 7, 6, '#f0dfbf')
    deck.rect(376, 40, 8, dy - 40, wood[1]); deck.rect(376, 40, 2, dy - 40, wood[3]); deck.rect(382, 40, 2, dy - 40, wood[0])
    # eaves
    deck.poly([(236, 0), (W, 0), (W, 46), (290, 30)], '#4a3034')
    deck.poly([(236, 0), (290, 30), (W, 46), (W, 50), (288, 34), (230, 0)], wood[1])
    for i in range(12):
        x = 262 + i * 20
        deck.line([(x, 0), (x + 18, 32 + i * 1.2)], '#6d4a48', 2)
    deck.line([(290, 30), (W, 46)], wood[3])
    # AC unit beside the screen
    deck.rect(338, 200, 34, 22, '#dcd3bd'); deck.rect(338, 200, 34, 2, '#f7efdb'); deck.rect(368, 202, 4, 20, '#b3a68f'); deck.rect(341, 221, 4, 2, '#4a3a3a'); deck.rect(364, 221, 4, 2, '#4a3a3a')
    deck.disc(351, 211, 8, '#5a5560'); deck.disc(351, 211, 7, '#77707a')
    # plants on the deck
    for x, y, w, h, cc in [(178, 213, 10, 9, '#4a7f8a'), (450, 206, 16, 16, '#b5634a')]:
        pot(deck, x, y, w, h, cc)
    # cushion, tea tray
    deck.rect(228, 217, 62, 5, '#3f6f86'); deck.rect(226, 218, 66, 3, '#3f6f86'); deck.rect(230, 216, 58, 1, '#6fa3b3'); deck.rect(228, 221, 62, 1, '#28495e')
    deck.rect(196, 219, 24, 2, '#5a3a34'); deck.rect(200, 212, 10, 7, '#3a4a52'); deck.rect(199, 214, 12, 3, '#3a4a52'); deck.rect(202, 210, 6, 2, '#53666f'); deck.rect(204, 209, 2, 1, '#53666f'); deck.rect(211, 213, 3, 2, '#3a4a52'); deck.rect(214, 215, 5, 4, '#f0dfbf')
    plants = Px(W, H)
    foliage(plants, [(183, 208, 7, 6)], ['#2b5445', '#558553', '#9ab257', '#e2c873'], 15)
    foliage(plants, [(458, 194, 14, 14), (450, 186, 9, 8), (466, 182, 9, 9)], teal[1:], 16)
    near = Px(W, H)
    foliage(near, sorted([(r.random() * 190 - 14, 226 + r.random() * 50, 20 + r.random() * 12, 14 + r.random() * 9) for _ in range(26)] + [(180 + r.random() * 300, 262 + r.random() * 12, 20 + r.random() * 10, 9 + r.random() * 5) for _ in range(18)], key=lambda b: b[1]), teal, 6, density=.85)
    foliage(near, [(142, 218, 16, 11), (204, 252, 16, 12), (232, 262, 16, 10), (420, 256, 18, 10), (462, 248, 20, 14)], teal, 7)
    # hanging branch over the top left
    top = Px(W, H)
    branch(top, [(-6, 24), (50, 30), (104, 22), (156, 34)], 6, 1, '#2b2230', '#5a3a34', '#8a5a44')
    foliage(top, [(8, 14, 26, 16), (38, 18, 22, 12), (66, 20, 18, 10), (92, 18, 16, 9), (118, 24, 13, 8), (140, 30, 10, 6), (156, 36, 7, 5), (52, 36, 12, 7), (22, 34, 15, 9)], teal, 8)
    coat = {'o': '#5a2f28', 'a': '#e8944a', 'b': '#c06a34', 'w': '#fff3dc', 'p': '#e88a80', 'd': '#cf7a3c'}
    N, frames = 48, []
    petals = [(r.random() * W, r.random() * H, r.random()) for _ in range(20)]
    for f in range(N):
        t = f / N
        q = p.copy()
        birds(q, t, f, [(206, 60), (217, 66), (228, 58)], '#3f6f78')
        s = round(t * 8) / 8
        q.paste(sway(far, s + .3, .7))
        q.paste(deck)
        # fan blades turning
        for k in range(3):
            a = 2 * math.pi * (f / 9 + k / 3)
            q.line([(351, 211), (351 + math.cos(a) * 6, 211 + math.sin(a) * 6)], '#c9c2b0')
        q.dot(351, 211, '#f7efdb')
        for yy in (207, 211, 215):
            q.rect(344, yy, 15, 1, '#5a5560')
        q.paste(sway(plants, s, .7))
        # cat: breathing lifts the back by a pixel
        br = 1 if math.sin(2 * math.pi * t * 2) > .15 else 0
        cx, cy = 240, 203
        if br:
            rows = SLEEP[:]
            rows = [''.join(ch if i < 23 else '.' for i, ch in enumerate(rw)) for rw in SLEEP]
            q.sprite(cx, cy - 1, rows, coat)
            q.sprite(cx, cy, [('.' * 23 + rw[23:]) if j < 9 else rw for j, rw in enumerate(SLEEP)], coat)
        else:
            q.sprite(cx, cy, SLEEP, coat)
        tl = TAIL[1 if f % 24 in (6, 7, 8, 14, 15) else 0]
        q.sprite(cx - 6, cy + 9, tl, coat)
        if f % 24 == 19:
            q.rect(cx + 32, cy, 1, 2, '#5a2f28')
        for k in range(3):
            u = (t + k / 3) % 1
            if u < .85:
                zx, zy, z = cx + 36 + u * 12 + math.sin(u * 9) * 2, cy - 2 - u * 24, 3 if u < .45 else 4
                q.rect(zx, zy, z, 1, '#fff7e4'); q.rect(zx, zy + z - 1, z, 1, '#fff7e4')
                for j in range(z):
                    q.dot(zx + z - 1 - j, zy + j, '#fff7e4')
        # steam from the cup
        for k in range(4):
            u = (t * 2 + k / 4) % 1
            q.dot(216 + math.sin(u * 8 + k) * 1.5, 213 - u * 11, '#fff7e4' if u < .5 else '#e5dcc4')
        # wind chime and lantern
        w1 = math.sin(2 * math.pi * t * 2)
        q.rect(318, 34, 1, 10, '#3a2b2b'); q.rect(314, 44, 9, 1, '#d8f0ea'); q.rect(313, 45, 11, 5, '#9fd6d2'); q.rect(315, 46, 3, 2, '#e8fbf5'); q.rect(320, 47, 2, 2, '#e88a80'); q.rect(318, 50, 1, 6, '#3a2b2b')
        o = round(w1 * 2)
        q.poly([(316 + o // 2, 56), (321 + o // 2, 56), (321 + o, 68), (316 + o, 68)], '#fff3dc'); q.rect(317 + o, 60, 3, 1, '#c4573f'); q.rect(317 + o, 63, 3, 1, '#c4573f')
        lx = 400 + round(math.sin(2 * math.pi * t))
        q.rect(400, 44, 1, 12, '#2b2230'); q.rect(lx - 4, 56, 9, 2, '#3a2b2b'); q.rect(lx - 7, 58, 15, 16, '#e0633f'); q.rect(lx - 5, 58, 5, 16, '#f28a55'); q.rect(lx - 4, 74, 9, 2, '#3a2b2b'); q.rect(lx, 76, 1, 5, '#c4573f')
        for yy in range(61, 74, 4):
            q.rect(lx - 7, yy, 15, 1, '#b5492f')
        q.paste(sway(near, s, .8))
        q.paste(sway(top, s + .5, .8))
        for x, y, k in petals:
            yy = (y + t * H) % H
            xx = (x + math.sin(2 * math.pi * (t + k)) * 9) % W
            q.rect(xx, yy, 2 if (f + int(k * 9)) % 6 < 3 else 1, 1, '#ffd9cf' if k > .4 else '#c6e3ae')
        frames.append(q)
    return frames, 130


def lane(theme):
    """Homepage: a cat by a vending machine. A still night with fireflies, or a sunny day."""
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    W, H = 288, 216
    p = Px(W, H)
    p.sky(0, 110, c(['#0f1532', '#16204a', '#202c5a', '#303c6c'], ['#9fd0ea', '#b9dcea', '#d6e6e4', '#f6e2c8']))
    ground = 178
    if D:
        yy, xx = np.mgrid[0:H, 0:W]
        far = np.hypot(xx - 134, yy - 25)
        p.blend(np.clip(1 - far / 46, 0, .5), '#5a6aa6', .5)
        p.blend(np.clip(1 - far / 24, 0, .7), '#93a0d2', .5)
        p.disc(134, 25, 10, '#ffeec4'); p.disc(131, 23, 8, '#fffbe9')
        for x, y, w, h in ((137, 20, 3, 2), (129, 28, 4, 2), (139, 28, 2, 3), (133, 23, 2, 1)):
            p.rect(x, y, w, h, '#ead9b4')
        clear = p.im.copy()
    else:
        cloud(p, 122, 34, 74, 13, ['#e9d3bd', '#fbeede', '#ffffff'], 5)
    # buildings at the end of the lane
    for x, y, w, cc in [(84, 62, 34, c('#242d58', '#c9d3d2')), (112, 78, 30, c('#1d254c', '#e3d5bd')), (136, 54, 30, c('#29325f', '#b9c7cb'))]:
        p.rect(x, y, w, ground - y, cc); p.rect(x - 1, y - 2, w + 2, 3, mix(cc, '#ffffff', .2))
        for yy in range(y + 7, 130, 12):
            for xx in range(x + 5, x + w - 6, 9):
                lit = hash1(xx * 3 + yy, 9) > .55
                p.rect(xx, yy, 5, 6, c('#ffc86e' if lit else '#18204a', '#7ea7b5'))
    p.rect(160, 60, 16, ground - 60, c('#222a54', '#c4b79f')); p.rect(160, 60, 16, 2, c('#59659a', '#e7dcc4'))
    # steps climbing away between the houses
    for k in range(13):
        y = ground - 4 - k * 5
        half = 34 - k * 1.6
        p.rect(126 - half, y, half * 2, 5, c(mix('#4d598e', '#202a55', k / 14), mix('#d8cdb8', '#b9ae9b', k / 14))); p.rect(126 - half, y, half * 2, 1, c('#7884b6', '#f6eedc'))
    p.rect(125, 104, 2, 72, c('#8a96c4', '#7c7f88')); p.rect(124, 103, 4, 2, c('#aab5dc', '#a0a4ac'))
    # left house: plaster, timber, window, AC
    wall = c('#3b3f6a', '#ecdcbc')
    p.rect(0, 38, 92, ground - 38, wall)
    p.rect(0, 122, 92, ground - 122, c('#4a3a4e', '#a5764f'))
    for x in range(0, 92, 6):
        p.rect(x, 122, 1, ground - 122, c('#362b40', '#845a3c'))
    p.rect(0, 120, 94, 3, c('#251f38', '#6d4a38')); p.rect(88, 38, 5, ground - 38, c('#251f38', '#6d4a38'))
    p.poly([(0, 26), (92, 32), (102, 42), (0, 42)], c('#525b8a', '#5f7480'))
    for x in range(2, 100, 7):
        p.line([(x, 28), (x + 2, 41)], c('#39406a', '#465862'))
    p.rect(0, 41, 103, 3, c('#7884b6', '#93a5ad'))
    p.rect(14, 58, 40, 34, c('#251f38', '#6d4a38')); p.rect(17, 61, 34, 28, c('#ffcf7f', '#8fb8c8'))
    p.rect(33, 61, 2, 28, c('#6a4a48', '#f3ead6')); p.rect(17, 74, 34, 1, c('#c98f55', '#f3ead6'))
    if D:
        p.rect(37, 66, 6, 8, '#b06a4a'); p.rect(36, 74, 8, 15, '#8a4f48')
    else:
        p.line([(20, 70), (28, 62)], '#d5edf2'); p.line([(20, 74), (31, 63)], '#d5edf2')
    p.rect(11, 92, 46, 3, c('#6a4a48', '#8a5a44'))
    for x in (15, 27, 39):
        pot(p, x, 86, 9, 6, '#b5634a')
    p.rect(64, 96, 24, 17, c('#98a4cf', '#f0e8d6')); p.rect(84, 98, 4, 15, c('#6877aa', '#c9bda9')); p.disc(73, 104, 6, c('#39406a', '#8d8a8c')); p.rect(62, 113, 28, 2, c('#251f38', '#6d4a38')); p.rect(70, 115, 2, 63, c('#59659a', '#c9bda9'))
    # right house: a closed shutter, noren doorway
    p.rect(176, 26, W - 176, ground - 26, c('#453a5c', '#dfd7c2')); p.rect(174, 26, 4, ground - 26, c('#251f38', '#6d4a38'))
    for y in range(30, 104, 5):
        p.rect(178, y, W, 1, c('#3a3150', '#cdc4ad'))
    p.poly([(168, 20), (W, 10), (W, 28), (166, 28)], c('#525b8a', '#5f7480')); p.rect(164, 27, W, 3, c('#7884b6', '#93a5ad'))
    p.rect(196, 44, 30, 26, c('#251f38', '#6d4a38')); p.rect(199, 47, 24, 20, c('#2a3560', '#8fb8c8')); p.rect(210, 47, 2, 20, c('#59659a', '#f3ead6'))
    p.rect(246, 44, 30, 26, c('#251f38', '#6d4a38')); p.rect(249, 47, 24, 20, c('#ffcf7f', '#8fb8c8')); p.rect(260, 47, 2, 20, c('#6a4a48', '#f3ead6'))
    awn = '#b5493f'
    for i in range(W - 170):
        k = (i // 9) % 2
        p.rect(170 + i, 94, 1, 12 + (2 if k else 0), c(mix(awn, '#1d1740', .35), awn) if k else c('#9c93a8', '#f6ead0'))
    p.rect(168, 92, W, 3, c('#251f38', '#6d4a38'))
    # doorway
    p.rect(238, 112, 40, ground - 112, c('#251f38', '#4d3b33')); p.rect(242, 114, 32, ground - 114, c('#f0a85a', '#6f5646')); p.rect(257, 114, 2, ground - 114, c('#8a5a3a', '#4d3b33'))
    for y in range(126, ground, 13):
        p.rect(242, y, 32, 1, c('#c98048', '#5a463a'))
    for k in range(3):
        p.rect(241 + k * 12, 113, 11, 17, c('#2f4a86', '#33578f')); p.rect(245 + k * 12, 118, 3, 5, '#e8e2d2')
    # vending machine
    vx, vy = 188, 118
    p.rect(vx, vy, 36, ground - vy, c('#d9e2ec', '#e9efe9')); p.rect(vx + 32, vy, 4, ground - vy, c('#8fa0c0', '#b7c4c2')); p.rect(vx, vy, 36, 5, '#2f8f8a'); p.rect(vx, vy + 5, 36, 1, '#1f6a68')
    p.rect(vx + 3, vy + 8, 27, 26, c('#fffbe6', '#cfe0e2'))
    for r_ in range(3):
        for i in range(6):
            cc = ['#d9573f', '#2f8f8a', '#e9a03c', '#4a72b0', '#7fae4a', '#b5487a'][(i * 2 + r_ * 3) % 6]
            p.rect(vx + 5 + i * 4, vy + 10 + r_ * 8, 3, 5, cc); p.dot(vx + 5 + i * 4, vy + 10 + r_ * 8, '#ffffff'); p.rect(vx + 5 + i * 4, vy + 16 + r_ * 8, 3, 1, '#c4573f' if (i + r_) % 4 else '#7ad69b')
    p.rect(vx + 3, vy + 38, 10, 7, '#2f8f8a'); p.rect(vx + 22, vy + 38, 7, 9, '#3a4460'); p.rect(vx + 24, vy + 40, 3, 1, '#ff9a55'); p.rect(vx + 5, vy + 49, 23, 7, '#3a4460'); p.rect(vx + 6, vy + 50, 21, 2, '#59659a')
    # crates and a bin
    p.rect(228, 164, 9, 14, c('#59659a', '#8d9aa0')); p.rect(227, 162, 11, 3, c('#8a96c4', '#b7c4c2')); p.disc(232, 169, 2, '#1a1c30')
    # ground
    p.sky(ground, H, c(['#39426f', '#2c3560', '#222a50'], ['#d9ccb2', '#cbbd9f', '#b9aa8c']))
    p.rect(0, ground, W, 1, c('#6c76aa', '#f2e7cf'))
    for i in range(80):
        x, y = hash1(i, 90) * W, ground + 3 + hash1(i, 91) * 34
        p.rect(x, y, 3 + hash1(i, 92) * 12, 1, c('#4a548a', '#a99a7d') if hash1(i, 93) > .4 else c('#222a50', '#e6dabf'))
    if not D:
        # hard afternoon shadow from the awning and wall
        yy, xx = np.mgrid[0:H, 0:W]
        p.blend(((yy > ground) & (xx > 180) & (xx > 180 + (yy - ground) * .9)) * 1.0, '#6d6a8a', .32)
        p.blend(((yy > 106) & (yy < 114) & (xx > 178)) * 1.0, '#6d6a8a', .3)
    # crate for the cat
    p.rect(146, 164, 34, 14, '#a5673f'); p.rect(146, 164, 34, 2, '#d3a06c'); p.rect(146, 170, 34, 1, '#6d4432'); p.rect(148, 164, 3, 14, '#8a5236'); p.rect(175, 164, 3, 14, '#8a5236')
    teal = c(['#0f2138', '#17344a', '#22525c', '#37786f', '#62a588'], ['#1c4a48', '#2b6a5c', '#43906e', '#7fbb7c', '#cbdc8c'])
    ivy = Px(W, H)
    foliage(ivy, [(78, 46, 18, 9), (92, 54, 12, 10), (94, 68, 8, 9), (60, 42, 14, 6), (92, 82, 6, 7)], teal, 31)
    foliage(ivy, [(19, 82, 6, 6), (31, 83, 6, 5), (43, 82, 6, 6)], teal[1:], 32)
    foliage(ivy, [(180, 24, 14, 8), (196, 18, 12, 6), (172, 34, 7, 7)], teal, 33)
    foliage(ivy, [(10, 168, 18, 15), (34, 174, 15, 10), (54, 178, 11, 7), (-2, 150, 13, 13)], teal, 34)
    foliage(ivy, [(284, 172, 10, 12), (278, 180, 9, 6)], teal, 35)
    foliage(ivy, [(96, 116, 12, 10), (92, 100, 9, 9), (100, 132, 10, 8), (162, 108, 12, 10), (166, 124, 11, 10), (164, 92, 9, 8)], teal, 36)
    ink = c('#0c1230', '#4a5560')
    wire(p, 0, 12, 176, 34, 8, ink); wire(p, 60, 30, 288, 6, 12, ink); wire(p, 92, 46, 178, 40, 5, ink)
    # street lamp
    p.rect(100, 52, 2, ground - 52, ink); p.rect(100, 52, 14, 1, ink); p.rect(110, 53, 7, 3, c('#fff3cf', '#e3ddcd'))
    if D:
        yy, xx = np.mgrid[0:H, 0:W]
        p.blend(np.clip(1 - np.hypot(xx - 113, (yy - 58)) / 26, 0, .8), '#ffe2a3', .45)
        p.blend(np.clip(1 - np.hypot(xx - 204, (yy - 140) * .9) / 58, 0, .6) * (yy < ground), '#cfeee6', .28)
        # light lying on the dry stone: lamp, vending machine, doorway
        down = yy - ground
        p.blend(np.clip(1 - np.hypot((xx - 112) / 42, (down - 11) / 13), 0, .75) * (down > 0), '#e0bf8c', .42)
        for x0, x1, reach, cc, a in ((189, 223, 26, '#bfe6e0', .4), (242, 274, 32, '#ffc27a', .55)):
            inside = (down > 0) & (down < reach) & (xx > x0 - down * .55) & (xx < x1 + down * .55)
            p.blend(np.where(inside, 1 - down / reach, 0), cc, a)
    coat = {'o': c('#20244a', '#6a5a5a'), 'a': c('#dfe2f2', '#fffaf0'), 'w': '#ffffff', 'p': '#e88a80', 'd': c('#a9b3dc', '#e0d3c0'), 'e': c('#ffc86e', '#3a6a5a')}
    r = np.random.default_rng(6)
    petals = [(r.random() * W, r.random() * H, r.random()) for _ in range(12)]
    stars = [(int(r.random() * W), int(r.random() * 58), r.random()) for _ in range(90)]
    # Fireflies wander in closed loops, so the picture repeats without a jump.
    flies = [(8 + r.random() * (W - 16), 84 + r.random() * 116, 9 + r.random() * 20, 5 + r.random() * 12, 1 + int(r.random() * 2), 1 + int(r.random() * 3), r.random(), 2 + int(r.random() * 3)) for _ in range(20)]
    if D:
        stars = [st for st in stars if p.im.getpixel(st[:2]) == clear.getpixel(st[:2]) and math.hypot(st[0] - 134, st[1] - 25) > 13]
    N, frames = 96 if D else 48, []
    for f in range(N):
        t = f / N
        q = p.copy()
        if D:
            for x, y, k in stars:
                tw = math.sin(2 * math.pi * (t * 2 + k * 9))
                q.dot(x, y, '#f4f1ff' if k > .85 and tw > -.3 else '#a9b3dc' if k > .5 or tw > .6 else '#5c689c')
            # upstairs neighbours: one light goes out, another comes on
            if f >= 30:
                q.rect(141, 73, 5, 6, '#18204a')
            if f >= 52:
                q.rect(150, 85, 5, 6, '#ffc86e')
        s = round(t * 8) / 8 if not D else round(t * 16) / 16
        q.paste(sway(ivy, s, .8, cycles=2 if D else 1))
        for k, (x, y) in enumerate([(182, 108), (232, 108)]):
            o = round(math.sin(2 * math.pi * (t * 2 + k * .3)))
            q.rect(x, y - 2, 1, 3, '#2b2230'); q.rect(x + o - 3, y + 1, 7, 1, '#2b2230'); q.rect(x + o - 4, y + 2, 9, 10, c('#ff8a4a', '#d9573f')); q.rect(x + o - 3, y + 2, 3, 10, c('#ffd98a', '#ef8a6a')); q.rect(x + o - 3, y + 12, 7, 1, '#2b2230')
        # cat on the crate: blink and tail; at night it looks up when a firefly comes by
        cx, cy = 156, 145
        up = D and 34 <= f < 66
        rows = LOOK_UP if up else SIT
        if f in ((12, 13, 46, 84, 85) if D else (20, 21, 40)):
            rows = [rw.replace('e', 'a') if j == (4 if up else 5) else rw.replace('e', 'o') for j, rw in enumerate(rows)]
        q.sprite(cx, cy, rows, coat)
        o = [0, 1, 2, 2, 1, 0][(f // (6 if D else 4)) % 6]
        q.line([(cx + 11, cy + 16), (cx + 16, cy + 16), (cx + 19, cy + 13 - o), (cx + 19, cy + 9 - o)], coat['o'], 3)
        q.line([(cx + 11, cy + 16), (cx + 16, cy + 16), (cx + 19, cy + 13 - o), (cx + 19, cy + 10 - o)], coat['a'])
        if D:
            # moths around the street lamp
            for k in range(2):
                a = 2 * math.pi * (t * (3 + k) + k * .5)
                q.dot(113 + math.cos(a) * (6 + k * 3), 57 + math.sin(a * 2) * 3 + k, '#f3ead6')
            for x, y, ax, ay, nx, ny, k, nb in flies:
                x += math.sin(2 * math.pi * (t * nx + k)) * ax
                y += math.sin(2 * math.pi * (t * ny + k * 3.7)) * ay
                firefly(q, x, y, .5 + .5 * math.sin(2 * math.pi * (t * nb + k * 5)))
            # this one comes to say hello to the cat
            u = min(1, max(0, (f - 22) / 56))
            firefly(q, 214 - 96 * u, 132 - 14 * math.sin(math.pi * u) + math.sin(2 * math.pi * u * 3) * 3, min(1, u * 9, (1 - u) * 9) * (.7 + .3 * math.sin(2 * math.pi * u * 5)))
        else:
            birds(q, t, f, [(124, 22), (134, 27), (144, 20)])
            for x, y, k in petals:
                yy = (y + t * H) % H
                q.rect((x + math.sin(2 * math.pi * (t + k)) * 8) % W, yy, 2 if (f + int(k * 9)) % 6 < 3 else 1, 1, '#ffb9b0' if k > .4 else '#fff0e6')
        frames.append(q)
    return frames, 110
