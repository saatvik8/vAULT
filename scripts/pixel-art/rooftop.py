"""The About page: a rooftop in Delhi. Someone is building a website on a charpai, with help.
Night has string lights, the metro and a moth; morning has kites and pigeons."""
import math
import numpy as np
from px import *
from banners import birds
from cats import COATS, STAND, WALK, SIT, CURL, JUMP

W, H = 480, 270
BACK, WALL = 228, 205          # where the floor meets the parapet, and the parapet's top

# Facing us, cross-legged, laptop on his knees. c headphones, f skin, g skin lit or shaded,
# j hoodie, L laptop lid, # its mark, p trousers
CODER = [
    "...........hhhhhhh...........",
    ".........hhhhhhhhhhh.........",
    "........hhhhhhhhhhhhh........",
    ".......chhhhhHhhhhhhhc.......",
    "......cchhhhHhhhhhhhhcc......",
    "......cchhfhhfhhhffhhcc......",
    "......CchffffffffffffcC......",
    "......CcffeeffffffeefcC......",
    "......CcffeeffffffeefcC......",
    ".......cffffffnffffffc.......",
    "........gffffffffffgg........",
    ".........gfffmmmffgg.........",
    "..........gggfffggg..........",
    "...........jgggggj...........",
    "........jjjJjgggjJjjj........",
    "......jjjjjjJjjjJjjjjjj......",
    ".....jjjjjjjjwjwjjjjjjjj.....",
    ".....jjjjjjjjwjwjjjjjjjj.....",
    "....jjjjjjjjjjjjjjjjjjjjj....",
    "....jjjjKLLLLLLLLLLLKjjjj....",
    "....jjj.KLLLLLLLLLLLK.jjj....",
    "....jjj.KLL#LLLLLLLLK.jjj....",
    "....Jjj.KLLL#LLLLLLLK.jjJ....",
    "....Jjj.KLL#L.OOOLLLK.jjJ....",
    ".....JffKLLLLLLLLLLLKffJ.....",
    "..ppppffKLLLLLLLLLLLKffpppp..",
    ".pppppppKKKKKKKKKKKKKppppppp.",
    "pppppPppppppPPPPPPpppppPppppp",
    "pppPPwwwwppppppppppwwwwPPpppp",
    ".PP..wwwwPPPPPPPPPPwwwwp.PPP.",
]


def dome(p, x, y, r, c, light=None):
    """An onion dome standing on y, with a finial."""
    p.rect(x - r + 1, y - 3, r * 2 - 1, 3, c)
    for k in range(int(r * 1.5)):
        u = k / (r * 1.5)
        half = r * (1.06 * math.cos(u * 1.42) ** .8) if u < .8 else max(.5, r * .34 * (1 - u) * 3)
        p.rect(round(x - half), y - 4 - k, max(1, round(half * 2)), 1, c)
        if light and half > 2:
            p.rect(round(x - half) + 1, y - 4 - k, max(1, round(half * .5)), 1, light)
    top = y - 4 - int(r * 1.5)
    p.rect(x, top - 4, 1, 5, c)
    p.dot(x - 1, top - 2, c); p.dot(x + 1, top - 2, c)


def minar(p, x, top, foot, w0, w1, c, light=None, rings=4):
    """A tapering tower with balconies."""
    n = foot - top
    for k in range(n):
        half = (w1 + (w0 - w1) * k / n) / 2
        p.rect(round(x - half), top + k, max(1, round(half * 2)), 1, c)
        if light:
            p.rect(round(x - half), top + k, 1 + (w0 > 6), 1, light)
    for i in range(rings):
        k = int(n * (.13 + .24 * i))
        half = (w1 + (w0 - w1) * k / n) / 2 + 1.6
        p.rect(round(x - half), top + k, round(half * 2), 2, c)
    p.rect(x - 1, top - 3, 2, 3, c); p.rect(x, top - 6, 1, 3, c)


def kite(q, x, y, s, c1, c2, tail, wob):
    """A paper fighter kite: a diamond with a small fin."""
    x, y = int(x), int(y)
    for k in range(-s, s + 1):
        half = s - abs(k)
        q.rect(x - half, y + k, half * 2 + 1, 1, c1)
        if half > 0:
            q.rect(x, y + k, half + 1, 1, c2)
    q.rect(x - 1, y + s, 3, 2, c1)
    for k in range(tail):
        q.dot(x + round(math.sin(k * .8 + wob) * 1.2), y + s + 2 + k, c1 if k % 3 else c2)


def rooftop(theme):
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    p = Px(W, H)
    yy, xx = np.mgrid[0:H, 0:W]

    # ── sky ──────────────────────────────────────────────────────────────────────
    p.sky(0, 200, c(['#0e1534', '#141c44', '#1b2654', '#273263', '#3b3c70', '#5b4a7c', '#875f84', '#b77f84', '#dfa184'],
                    ['#8cc2e6', '#a3cfea', '#bcdceb', '#d5e5e6', '#ebe6d6', '#fbe0bf', '#ffd4a4', '#ffc592']))
    rng = np.random.default_rng(21)
    stars = [(int(rng.random() * W), int(rng.random() ** 1.4 * 128), rng.random()) for _ in range(130)]
    mx, my = 352, 52
    if D:
        p.blend(np.clip(1 - np.hypot(xx - mx, yy - my) / 62, 0, .8), '#8d99c8', .22)
        p.disc(mx, my, 14, '#f7e6bd'); p.disc(mx - 1, my - 1, 13, '#fff4d6')
        for a, b, r in ((-5, -3, 3), (4, 4, 2), (-2, 7, 2), (6, -5, 2)):
            p.disc(mx + a, my + b, r, '#ecd9ac')
    else:
        p.blend(np.clip(1 - np.hypot(xx - 292, (yy - 140) * 1.1) / 96, 0, .9), '#fff1c9', .6)
        p.disc(292, 140, 14, '#fff8e2')
        for cx, cy, w, h in [(98, 74, 96, 13), (236, 58, 74, 10), (400, 44, 100, 15), (452, 92, 70, 9), (20, 112, 60, 8)]:
            cloud(p, cx, cy, w, h, ['#f9d3b4', '#fff0de', '#ffffff'], cx)
    streaks = [(120, 120, 64), (262, 104, 54), (430, 116, 60), (40, 142, 40), (318, 128, 36)] if D else []

    # ── the city, far to near ────────────────────────────────────────────────────
    far, farl = c(('#494a7c', '#5d5a8c'), ('#d9c3b4', '#ead6c4'))
    x, i = -4, 0
    while x < W:
        w = 12 + int(hash1(i, 70) * 20); h = 12 + int(hash1(i, 71) ** 2 * 34)
        if not 214 < x + w / 2 < 350:
            p.rect(x, 184 - h, w, 40, far); p.rect(x, 184 - h, 2, 40, farl)
            for k in range(int(w * h / 26)):
                a, b = x + 3 + int(hash1(k, i + 200) * (w - 5)), 187 - h + int(hash1(k, i + 300) * (h - 4))
                p.dot(a // 2 * 2, b // 3 * 3, c('#ffcf87', '#c7aea0'))
        x += w + 1 + int(hash1(i, 72) * 7); i += 1
    # the great tower, and a tomb with its domes
    minar(p, 228, 116, 190, 13, 5, far, farl)
    old, oldl = c(('#3d3f70', '#514f84'), ('#cba893', '#e2c3aa'))
    dome(p, 300, 164, 15, old, oldl)
    p.rect(276, 164, 48, 26, old); p.rect(276, 164, 48, 1, oldl); p.rect(292, 158, 16, 32, old); p.rect(292, 158, 16, 1, oldl)
    for a in (281, 319):
        dome(p, a, 162, 4, old, oldl)
    for a in (264, 336):
        minar(p, a, 138, 190, 5, 4, old, None, 3)
    for a, b, w in ((296, 172, 8), (281, 176, 5), (314, 176, 5)):
        p.rect(a, b, w, 16, c('#2b2d58', '#a5836f')); p.dot(a, b, old); p.dot(a + w - 1, b, old)
        if D:
            p.rect(a + 1, b + 5, w - 2, 9, '#ffb765')
    # haze, then trees
    p.blend(np.clip((yy - 158) / 40, 0, .8) * (yy < 200), c('#8a6a8c', '#ffe3c2'), c(.38, .5))
    p.ridge(lambda x: 184 + wave(x, 22, 31) * 5 + wave(x, 6, 32) * 2.5, c('#2f3364', '#a9b48f'), 206)
    p.ridge(lambda x: 189 + wave(x, 17, 33) * 4 + wave(x, 5, 34) * 2.5, c('#272b58', '#8ea37d'), 210)

    # the metro runs on a viaduct behind the houses
    via = Px(W, H)
    via.rect(0, 187, W, 3, c('#5a5c8e', '#d6cbbd')); via.rect(0, 190, W, 1, c('#33366a', '#a99c8c'))
    for a in range(12, W, 38):
        via.rect(a, 191, 4, 20, c('#474a7c', '#c1b5a5')); via.rect(a + 3, 191, 1, 20, c('#33366a', '#a99c8c'))

    # ── roofs across the lane ────────────────────────────────────────────────────
    mid = Px(W, H)
    walls = c(['#2e3465', '#282e5b', '#343a6d', '#2b2f60'], ['#e9cfa9', '#d8ab86', '#cbd6cd', '#ecdcc2', '#d99c7c'])
    washing = []
    x, i = -8, 0
    while x < W:
        w = 34 + int(hash1(i, 80) * 30); y = 193 + int(hash1(i, 81) * 9); cc = walls[int(hash1(i, 82) * len(walls))]
        hi, lo = mix(cc, '#ffffff', c(.18, .45)), mix(cc, '#1a1433', c(.3, .22))
        mid.rect(x, y, w, 60, cc); mid.rect(x, y, w, 2, hi); mid.rect(x + w - 2, y, 2, 60, lo)
        for a in range(x + 5, x + w - 7, 11):
            if y + 7 < WALL - 1:
                lit = hash1(a, 83) > .45
                mid.rect(a, y + 6, 5, 6, ('#ffc86e' if lit else '#1f2450') if D else '#7f8f96'); mid.rect(a + 2, y + 6, 1, 6, lo)
        kind = i % 4
        if kind == 0:        # water tank
            mid.rect(x + 7, y - 9, 10, 9, c('#191c3c', '#474b52')); mid.rect(x + 8, y - 10, 8, 1, c('#191c3c', '#474b52')); mid.rect(x + 8, y - 8, 1, 7, c('#3a3f74', '#7c828a')); mid.rect(x + 7, y - 5, 10, 1, c('#2a2e5a', '#5f646c'))
        elif kind == 1:      # stair room and aerial
            mid.rect(x + 6, y - 12, 15, 12, cc); mid.rect(x + 5, y - 13, 17, 2, hi); mid.rect(x + 10, y - 8, 5, 8, lo)
            mid.rect(x + 27, y - 15, 1, 15, lo)
            for k in range(3):
                mid.rect(x + 24 + k, y - 14 + k * 3, 7 - k * 2, 1, lo)
        elif kind == 2:      # washing line
            mid.rect(x + 4, y - 11, 1, 11, lo); mid.rect(x + 30, y - 11, 1, 11, lo); mid.line([(x + 4, y - 10), (x + 17, y - 8), (x + 30, y - 10)], c('#8d99c8', '#8a7a6c'))
            washing.append((x + 7, y - 9))
        else:                # dish
            mid.disc(x + 12, y - 6, 4, c('#8088b8', '#f4eee2')); mid.disc(x + 13, y - 7, 3, c('#5f689c', '#d2c8b8')); mid.rect(x + 11, y - 3, 1, 3, lo)
        x += w + 1; i += 1

    # ── our roof ─────────────────────────────────────────────────────────────────
    roof = Px(W, H)
    floor, floorl, floord = c(('#3b3b69', '#4a4a7c', '#2d2d55'), ('#dfb58a', '#efcda4', '#c69468'))
    roof.rect(0, BACK, W, H - BACK, floor)
    for k, y in enumerate((BACK + 6, BACK + 15, BACK + 28)):
        roof.rect(0, y, W, 1, floord)
        step = 26 + k * 12
        for a in range(-60 + k * 7, W + 60, step):
            roof.line([(a + (a - 240) * .02 * k, y), (a + (a - 240) * .03 * (k + 1.6), (BACK + 15, BACK + 28, H)[k])], floord)
    roof.rect(0, BACK, W, 1, floord)
    for a in range(70):
        roof.rect(hash1(a, 90) * W, BACK + 2 + hash1(a, 91) * 40, 2 + hash1(a, 92) * 3, 1, floorl if hash1(a, 93) > .5 else floord)
    # parapet with a brick lattice
    br, brl, brd = c(('#5b4168', '#7a5a7c', '#3d2c50'), ('#cf7f58', '#e8a77c', '#a55c40'))
    roof.rect(0, WALL, W, BACK - WALL, br)
    for r_ in range(1, 5):
        y = WALL + 3 + r_ * 4
        roof.rect(0, y, W, 1, brd)
        for a in range((r_ % 2) * 5, W, 10):
            roof.rect(a, y - 3, 1, 3, brd)
    hole = c('#262b58', '#e9cfa9')
    for a in range(8, 404, 40):
        roof.rect(a, WALL + 6, 22, 13, brd)
        for r_ in range(3):
            for k in range(5):
                b = a + 1 + k * 4 + (r_ % 2) * 2
                if b + 2 < a + 22:
                    roof.rect(b, WALL + 7 + r_ * 4, 2, 3, hole)
    roof.rect(0, WALL - 1, W, 4, brl); roof.rect(0, WALL - 1, W, 1, mix(brl, '#ffffff', c(.18, .4))); roof.rect(0, WALL + 3, W, 1, brd)

    # stair room on the right, with the tank on top
    sx = 410
    plaster, pl, pd = c(('#4a5088', '#626aa4', '#343966'), ('#f3e0bd', '#fff3d9', '#d3b48a'))
    roof.rect(sx, 128, W - sx, BACK - 128, plaster); roof.rect(sx, 128, 2, BACK - 128, pl)
    for k in range(26):
        roof.rect(sx + 4 + hash1(k, 95) * 60, 140 + hash1(k, 96) * 80, 3 + hash1(k, 97) * 6, 1, pd if k % 2 else pl)
    roof.rect(sx - 5, 122, W, 7, pl); roof.rect(sx - 5, 128, W, 2, pd); roof.rect(sx - 5, 121, W, 1, mix(pl, '#ffffff', .4))
    door, doorl, doord = c(('#1f6f78', '#2f8f8a', '#174f5c'), ('#2f9088', '#4fb3a5', '#1f6a66'))
    roof.rect(sx + 17, 164, 34, BACK - 164, pd); roof.rect(sx + 20, 167, 28, BACK - 167, c('#ffcf86', '#6a4a3c'))
    if D:
        roof.rect(sx + 20, 167, 28, 6, '#ffe6b3'); roof.rect(sx + 20, 180, 28, 1, '#f2b96c')
    else:
        roof.rect(sx + 20, 167, 28, 5, '#5a3e34'); roof.rect(sx + 20, 180, 28, 1, '#7d5a48')
    for k in range(5):
        roof.rect(sx + 20, 203 + k * 5, 28, 3, c('#e8a862', '#8d6248')); roof.rect(sx + 20, 203 + k * 5, 28, 1, c('#ffe0a3', '#b08468')); roof.rect(sx + 20, 206 + k * 5, 28, 2, c('#b06f42', '#543a30'))
    for a, w in ((sx + 11, 9), (sx + 48, 9)):
        roof.rect(a, 166, w, BACK - 166, door); roof.rect(a, 166, 1, BACK - 166, doorl); roof.rect(a + w - 1, 166, 1, BACK - 166, doord)
        for b in (171, 192, 211):
            roof.rect(a + 2, b, w - 4, 13 if b < 200 else 11, doord); roof.rect(a + 2, b, w - 4, 1, doorl)
    roof.rect(sx + 18, 160, 32, 3, pl); roof.rect(sx + 18, 163, 32, 1, pd)
    # tank
    tx, ty = 440, 87
    tank, tankl = c(('#14172f', '#3c427c'), ('#3b4048', '#868d97'))
    roof.rect(tx - 2, 117, 36, 4, pd)
    roof.rect(tx, ty + 3, 32, 31, tank); roof.rect(tx + 3, ty, 26, 3, tank); roof.rect(tx + 10, ty - 3, 12, 3, tank)
    for k in range(4):
        roof.rect(tx, ty + 9 + k * 7, 32, 1, mix(tank, tankl, .5))
    roof.rect(tx + 3, ty + 4, 2, 29, tankl)
    # pole for the lights
    roof.rect(196, 118, 3, BACK - 118, c('#2b2145', '#7a5238')); roof.rect(196, 118, 1, BACK - 118, c('#5a4a7c', '#b07f58')); roof.rect(193, 224, 9, 4, c('#2b2145', '#7a5238'))
    # pots along the wall, and the tulsi in its own planter
    clay, clayl, clayd = c(('#8f4f4a', '#b56a56', '#64364a'), ('#c4683f', '#e39163', '#94482c'))
    pots = [(18, 9, 8), (34, 7, 7), (150, 9, 9), (168, 7, 7), (180, 8, 8), (392, 9, 9)]
    for a, w, h in pots:
        roof.rect(a - 1, BACK + 6 - h, w + 2, 2, clayl); roof.rect(a, BACK + 8 - h, w, h - 2, clay); roof.rect(a + w - 2, BACK + 8 - h, 2, h - 2, clayd)
    px0 = 70
    roof.rect(px0 - 3, BACK + 8, 34, 5, c('#8d7aa6', '#f3ead6')); roof.rect(px0, BACK - 12, 28, 20, c('#c98a6a', '#fbf3e2')); roof.rect(px0 - 2, BACK - 14, 32, 3, c('#e8b48a', '#ffffff')); roof.rect(px0 + 26, BACK - 11, 2, 19, c('#94607a', '#d9c4a5'))
    roof.rect(px0 + 9, BACK - 6, 10, 11, c('#6d3f58', '#e07a4f')); roof.rect(px0 + 10, BACK - 7, 8, 1, c('#6d3f58', '#e07a4f'))
    for a in (px0 + 4, px0 + 22):
        roof.rect(a, BACK - 4, 2, 2, '#e0633f'); roof.rect(a, BACK, 2, 2, '#e9a63c')
    # stool with a glass of chai
    roof.rect(249, 240, 17, 3, c('#a5673f', '#c98a52')); roof.rect(249, 240, 17, 1, c('#d99a5e', '#efc08a')); roof.rect(251, 243, 2, 11, c('#6d4436', '#8f5a36')); roof.rect(262, 243, 2, 11, c('#6d4436', '#8f5a36')); roof.rect(252, 248, 11, 1, c('#6d4436', '#8f5a36'))
    roof.rect(254, 233, 7, 7, c('#c97f4a', '#c97a45')); roof.rect(253, 232, 9, 2, c('#e8a86c', '#e8a36c')); roof.rect(259, 235, 2, 5, c('#935437', '#9c552f'))

    # charpai: turned legs, a frame and woven rope
    ch = Px(W, H)
    wood, woodl, woodd = c(('#8a5444', '#bd7c56', '#54323c'), ('#a5673f', '#d99a62', '#70432a'))
    rope, ropel, roped = c(('#b79a86', '#d8bda0', '#7f6576'), ('#f0dcb4', '#fff3d6', '#cda878'))
    bx0, bx1, by = 276, 396, 236
    for k in range(9):
        ch.rect(bx0 + 4 - k // 3, by + k, bx1 - bx0 - 8 + 2 * (k // 3), 1, rope)
    for a in range(bx0 + 3, bx1 - 3):
        for k in range(9):
            if (a + k * 2) % 8 == 0 or (a - k * 2) % 8 == 0:
                ch.dot(a, by + k, roped)
            elif (a + k * 2) % 8 == 1:
                ch.dot(a, by + k, ropel)
    ch.rect(bx0 + 2, by - 1, bx1 - bx0 - 4, 1, woodd)
    ch.rect(bx0 - 2, by + 9, bx1 - bx0 + 4, 4, wood); ch.rect(bx0 - 2, by + 9, bx1 - bx0 + 4, 1, woodl); ch.rect(bx0 - 2, by + 12, bx1 - bx0 + 4, 1, woodd)
    for a in (bx0 - 3, bx1 - 2):
        ch.rect(a, by + 4, 6, 4, woodl); ch.rect(a, by + 7, 6, 8, wood); ch.rect(a + 1, by + 15, 4, 3, woodd); ch.rect(a, by + 18, 6, 3, wood); ch.rect(a + 1, by + 21, 4, 4, wood); ch.rect(a, by + 4, 1, 20, woodl); ch.rect(a + 5, by + 6, 1, 15, woodd)
    # bolster and a folded blanket
    ch.rect(374, by - 7, 17, 9, c('#b5493f', '#d9573f')); ch.rect(373, by - 6, 19, 7, c('#b5493f', '#d9573f')); ch.rect(374, by - 7, 17, 1, c('#e07a5c', '#f7a07c'))
    for a in (378, 385):
        ch.rect(a, by - 7, 2, 9, c('#e9b45a', '#ffd98a'))
    if D:
        shade = (yy > BACK) & (yy < H)
        roof.blend(np.clip(1 - np.hypot((xx - 336) * .8, (yy - 256) * 2.2) / 62, 0, .8) * shade, '#1f1d40', .5)
    else:
        roof.blend(np.clip(1 - np.hypot((xx - 330) * .8, (yy - 260) * 3) / 62, 0, .9), '#a5704a', .4)

    green = c(['#152a3c', '#1f4048', '#2c5a54', '#4a7f62', '#82a869'], ['#2c5a48', '#3f7a52', '#5f9a54', '#93b957', '#d3d977'])
    plants = Px(W, H)
    foliage(plants, [(22, 217, 10, 9), (27, 210, 7, 6), (38, 220, 7, 7), (154, 217, 9, 9), (171, 221, 6, 6), (184, 218, 9, 9), (396, 216, 9, 10)], green, 51, density=1.1)
    foliage(plants, [(84, 204, 13, 11), (77, 198, 8, 7), (92, 199, 8, 7), (84, 193, 8, 6)], green, 52, density=1.1)
    for k, (a, b) in enumerate([(150, 212), (157, 215), (153, 219), (160, 210), (181, 214), (188, 216), (185, 210), (190, 220), (19, 211), (26, 214), (30, 208)]):
        plants.rect(a, b, 2, 2, ['#f0a53c', '#ff7a33', '#ffd24a'][k % 3])
    # bougainvillea falling over the stair room
    vine = Px(W, H)
    foliage(vine, [(474, 122, 13, 9), (462, 128, 12, 8), (476, 140, 9, 12), (468, 146, 6, 9), (450, 126, 8, 5), (478, 158, 6, 9)], green, 53, density=1.0)
    r = np.random.default_rng(5)
    for _ in range(120):
        a, b = 438 + r.random() * 42, 114 + r.random() * 52
        if vine.im.getpixel((min(W - 1, int(a)), int(b)))[3]:
            vine.rect(a, b, 2, 2, c(['#a3417c', '#c95a92', '#7d2f68'], ['#d9468a', '#f279ad', '#b5306f'])[int(r.random() * 3)])

    # string lights
    def bulb_at(k, n=15):
        u = k / n
        return 198 + (sx - 6 - 198) * u, 121 + 8 * u + 15 * 4 * u * (1 - u) * .62
    warm = ['#ffd98a', '#ffb765', '#ffe9b8', '#ff9a6a']

    hair = {'h': c('#241c33', '#2f2430'), 'H': c('#4a3d63', '#5c4a52')}
    who = {**hair, 'c': '#ff7a33', 'C': c('#c4502a', '#d95f28'), 'f': c('#d79a7e', '#dba078'), 'g': c('#c9a9b4', '#bd8260'), 'e': '#241c33', 'n': c('#b57862', '#c4865f'), 'm': c('#8f4f4a', '#a5594a'),
           'j': c('#2f6f78', '#3a8f8a'), 'J': c('#235560', '#2b726f'), 'w': '#fff3dc', 'K': c('#7c86b4', '#8d97a5'), 'L': c('#aab3da', '#cdd5de'), '#': c('#2b2145', '#3a3350'), 'O': '#ff7a33', '.': None,
           'p': c('#4a4470', '#5b6b8c'), 'P': c('#363158', '#45536f')}
    who.pop('.')
    coder_x, coder_y = 304, by + 6 - len(CODER)

    N, frames = 96, []
    twinkle = [(int(hash1(k, 301) * W), k) for k in range(26)]
    for f in range(N):
        t = f / N
        q = p.copy()
        if D:
            for x, y, k in stars:
                if math.hypot(x - mx, y - my) < 17:
                    continue
                tw = math.sin(2 * math.pi * (t * 2 + k * 9))
                q.dot(x, y, '#f4f1ff' if k > .85 and tw > -.3 else '#a9b3dc' if k > .5 or tw > .6 else '#5c689c')
            for k, (cx, cy, ln) in enumerate(streaks):
                o = round(math.sin(2 * math.pi * (t + k * .2)) * 3)
                for j in range(3):
                    l = ln * (1 - j * .28)
                    q.rect(cx - l / 2 + j * 5 + o, cy + j, l, 1, ['#5b5486', '#75628f', '#8f7098'][j] if cy > 110 else ['#3f4577', '#4d4f82', '#5d5a8c'][j])
            # a plane crosses, blinking
            ax = 480 - t * 520
            ay = 34 + t * 16
            q.rect(ax, ay, 3, 1, '#a9b3dc')
            if f % 8 < 2:
                q.dot(ax - 1, ay, '#ff6a5a')
            elif 4 <= f % 8 < 6:
                q.dot(ax + 3, ay, '#ffffff')
        else:
            birds(q, t, f, [(214, 96), (224, 101), (232, 95), (243, 100)], '#7d8a94')
            # kites on their strings, all clear of the headline
            for k, (x, y, s, c1, c2, tail, sx1) in enumerate([(262, 40, 6, '#e0463c', '#ffd24a', 7, 250), (330, 74, 5, '#2f8fb0', '#f7f0dc', 5, 344), (386, 30, 7, '#7d4a9a', '#ff9ab0', 8, 402), (300, 100, 3, '#2f9a5f', '#d3ef8a', 3, 312), (424, 84, 4, '#ff7a33', '#fff3dc', 4, 398), (206, 52, 4, '#f0a53c', '#e0463c', 4, 226)]):
                a = 2 * math.pi * (t + k * .17)
                kx = x + math.sin(a) * (5 + k % 3) + math.sin(a * 3 + k) * 1.4; ky = y + math.cos(a * 2 + k) * 2.6
                pts = [(kx + (sx1 - kx) * u, ky + (194 - ky) * u + math.sin(u * math.pi) * 9) for u in np.linspace(0, 1, 14)]
                for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                    for g in range(int(y1 - y0) + 1):
                        y = y0 + g
                        if y < 104 or (y < 132 and int(y) % 2 == 0) or (y < 152 and int(y) % 4 == 0):
                            q.dot(x0 + (x1 - x0) * g / max(1, y1 - y0), y, '#cfc6bd' if y < 104 else '#dccbb6')
                kite(q, kx, ky, s, c1, c2, tail, a * 4)
        # metro
        q.paste(via)
        u = (f - 14) / 52
        if 0 <= u <= 1:
            tx0 = -86 + u * (W + 90)
            for k in range(4):
                a = tx0 + k * 21
                q.rect(a, 180, 20, 7, c('#aab3da', '#e6e9ec')); q.rect(a, 180, 20, 1, c('#d6dcf4', '#ffffff')); q.rect(a, 185, 20, 1, c('#ff9a6a', '#e0463c'))
                for j in range(4):
                    q.rect(a + 2 + j * 5, 182, 3, 2, c('#ffe6a8', '#6f8794'))
                if k < 3:
                    q.rect(a + 20, 182, 1, 4, c('#33366a', '#8a94a0'))
            if D:
                q.rect(tx0 + 84, 184, 3, 1, '#fff6d8')
        q.paste(mid)
        for k, (a, b) in enumerate(washing):
            for j, cc in enumerate(['#d9573f', '#f7f0dc', '#e9b45a', '#4a86b0']):
                h = 7 + (j * 3 + k) % 4
                for z in range(h):
                    o = round(math.sin(2 * math.pi * (t * 3 + j * .2 + k * .3) - z * .5) * z * .16)
                    q.rect(a + j * 6 + o, b + z + (1 if j in (1, 2) else 0), 4, 1, mix(cc, '#2b2f60', .45) if D else cc)
        if D:
            # a few windows go dark and light again
            for x, k in twinkle:
                y = 194 + int(hash1(k, 302) * 8)
                if q.im.getpixel((x, y))[:3] == rgb('#ffc86e') and (t * 3 + hash1(k, 303)) % 1 < .3:
                    q.rect(x // 1, y, 1, 1, '#d9995a')
        q.paste(roof)
        q.paste(sway(plants, t, .8, cycles=2))

        # the cat on the wall goes for a walk, and stops to look at us
        go = f / 40 if f < 40 else 1 if f < 48 else 1 - (f - 48) / 40 if f < 88 else 0
        walking = 0 < go < 1
        wx = 366 - go * 150
        if walking:
            q.sprite(wx, WALL - 12, WALK[(f // 3) % 2], COATS['brown'], flip=f < 44)
        else:
            q.sprite(wx + 3, WALL - 14, SIT if f % 48 not in (43, 44) else [s.replace('e', 'b') for s in SIT], COATS['brown'])
        # another keeps watch from the tank
        q.sprite(tx + 11, ty - 3 - 13, SIT if f % 40 not in (12, 13) else [s.replace('e', 'b') for s in SIT], COATS['black' if not D else 'grey'])

        # string lights
        prev = None
        for k in range(0, 16):
            bx, byy = bulb_at(k)
            byy += math.sin(2 * math.pi * (t * 2) + k * .7) * .7
            if prev:
                q.line([prev, (bx, byy)], c('#2b2145', '#6d5140'))
            prev = (bx, byy)
        for k in range(1, 15):
            bx, byy = bulb_at(k)
            byy += math.sin(2 * math.pi * (t * 2) + k * .7) * .7
            bx, byy = int(bx), int(byy)
            if D:
                cc = warm[k % 4]
                on = math.sin(2 * math.pi * (t * 4 + hash1(k, 7))) > -.75
                q.rect(bx - 1, byy + 2, 3, 3, cc if on else mix(cc, '#2b2145', .45)); q.dot(bx, byy + 1, '#2b2145')
                if on:
                    q.dot(bx, byy + 3, '#ffffff'); q.dot(bx - 2, byy + 3, mix(cc, '#273263', .55)); q.dot(bx + 2, byy + 3, mix(cc, '#273263', .55)); q.dot(bx, byy + 5, mix(cc, '#273263', .55))
            else:
                q.rect(bx - 1, byy + 2, 3, 3, ['#ffb765', '#e8745a', '#ffd98a', '#f29a7a'][k % 4]); q.dot(bx - 1, byy + 2, '#fff3dc'); q.dot(bx, byy + 1, '#6d5140')

        # tulsi lamps
        for k, a in enumerate((px0 + 1, px0 + 12, px0 + 23)):
            q.rect(a, BACK - 16, 5, 2, c('#8f4f4a', '#c4683f'))
            if D:
                fl = 2 + (math.sin(2 * math.pi * (t * 9 + k * .37)) > 0)
                q.rect(a + 2, BACK - 16 - fl, 1, fl, '#fff3b0'); q.dot(a + 2 + (1 if (f // 3 + k) % 4 == 0 else 0), BACK - 17 - fl, '#ff9a4a')

        # charpai, the coder and company
        q.paste(ch)
        breathe = 1 if math.sin(2 * math.pi * t * 4) > .2 else 0
        rows = CODER
        blink = f in (30, 31, 77, 78)
        if blink:
            rows = [s.replace('e', 'g') if j == 7 else s.replace('ee', 'ff') if j == 8 else s for j, s in enumerate(rows)]
        q.sprite(coder_x, coder_y, rows, who)
        # hands on the keys show as small shifts at the laptop's edges
        k = f % 6
        if f % 48 < 38:
            q.rect(coder_x + 6, coder_y + 24 + (k < 3), 2, 2, who['f']); q.rect(coder_x + 21, coder_y + 24 + (k >= 3), 2, 2, who['f'])
        if D:
            # the screen lights his collar and the edge of the lid
            for a in range(9, 20):
                q.dot(coder_x + a, coder_y + 18, mix(who['j'], '#bfe4ff', .5 if (f // 5) % 2 else .42))
            q.rect(coder_x + 9, coder_y + 19, 11, 1, '#e6f4ff')
        # asleep against his knee
        cy = by + 5 - len(CURL)
        rows = CURL
        q.sprite(coder_x + 31, cy - (0 if not breathe else 0), rows, COATS['ginger'])
        if breathe:
            q.rect(coder_x + 38, cy - 1, 4, 1, COATS['ginger']['a'])
        for k in range(2):
            u = (t * 2 + k / 2) % 1
            if u < .8:
                zx, zy, z = coder_x + 45 + u * 7, cy - 3 - u * 14, 3 if u < .4 else 4
                zc = c('#cdd6f0', '#fffaf0')
                q.rect(zx, zy, z, 1, zc); q.rect(zx, zy + z - 1, z, 1, zc)
                for j in range(z):
                    q.dot(zx + z - 1 - j, zy + j, zc)
        # one wants to help with the typing
        tap = 1 if (f // 6) % 4 == 1 else 0
        q.sprite(coder_x - 11, by + 6 - 14, STAND, COATS['white'])
        q.rect(coder_x - 2, by + 6 - 9 + tap, 8, 2, COATS['white']['a']); q.rect(coder_x + 5, by + 6 - 9 + tap, 3, 2, COATS['white']['w'])

        # steam from the chai
        for k in range(5):
            u = (t * 3 + k / 5) % 1
            q.dot(257 + math.sin(u * 8 + k) * 1.6, 230 - u * 13, c('#cdd6f0', '#ffffff') if u < .55 else c('#8d99c8', '#f3e2cf'))

        # chasing something by the plants: a moth at night, a butterfly by day
        a = 2 * math.pi * t * 2
        fx1, fy1 = 128 + math.sin(a) * 15, 214 + math.sin(a * 2 + 1) * 7 - 5
        beat = f % 24
        air = 6 <= beat < 16
        lift = int(round(12 * math.sin(math.pi * (beat - 6) / 10))) if air else 0
        q.sprite(112 + (1 if f % 48 > 23 else 0) * 8, BACK + 14 - (12 if air else 9) - lift, JUMP[0] if air else JUMP[1], COATS['cream'], flip=f % 48 > 23)
        wing = c('#fff1cf', '#ff9a4a') if f % 4 < 2 else c('#cbb68a', '#ffd24a')
        q.dot(fx1, fy1, c('#8f7a5a', '#5a3a34')); q.dot(fx1 - 1, fy1 - (f % 4 < 2), wing); q.dot(fx1 + 1, fy1 - (f % 4 < 2), wing); q.dot(fx1 - 2, fy1 - 1, wing); q.dot(fx1 + 2, fy1 - 1, wing)

        q.paste(sway(vine, t, .8, cycles=2))
        # bulb over the door
        if D:
            q.rect(sx + 33, 152, 1, 4, '#2b2145'); q.rect(sx + 32, 156, 3, 3, '#fff3c4')
            glow = np.clip(1 - np.hypot(xx - (sx + 33), yy - 158) / 30, 0, .8) * (xx > sx)
            q.blend(glow, '#ffcf87', .26)
        frames.append(q)
    return frames, 100
