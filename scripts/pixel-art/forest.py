"""Trees and small animals of the forest, shared by the About page and the Tools workshop,
and the About scene itself: a log cabin by a pond."""
import math
import numpy as np
from px import *


def fir(p, x, foot, h, w, cols, seed, light=-1, trunk=None, bare=.06):
    """A fir built from skirts of drooping boughs, drawn from the ground up so that each
    skirt lies over the one below. cols: dark to light. light: -1 from the left, 1 from the right."""
    n = len(cols)
    if trunk:
        tw = max(1, int(w / 13))
        p.rect(x - tw // 2, foot - h * .5, tw, h * .5, trunk)
    top = foot - h
    ys, y, k = [], top + 2.0, 0
    while y < foot - h * bare - 3:
        ys.append(y)
        u = (y - top) / h
        y += 2.4 + u * h / 15 + hash1(k, seed) * 2
        k += 1
    for i, y in reversed(list(enumerate(ys))):
        u = (y - top) / h
        half = max(1.2, w / 2 * (u ** .8) * (.74 + .42 * hash1(i, seed + 1)))
        thick = 3 + u * h / 9.5
        lean = (hash1(i, seed + 2) - .5) * half * .3
        # each skirt is a few boughs: the edge hangs in points, not in a straight line
        points = max(2, int(half / 3.2))
        for dx in range(-int(half) - 1, int(half) + 2):
            v = (dx - lean) / (half + .01)
            if abs(v) > 1:
                continue
            saw = abs(((v * points + hash1(i, seed + 5)) % 1) - .5) * 2     # 0 between boughs, 1 at a tip
            y0 = y + abs(v) ** 1.6 * thick * .8
            y1 = y0 + thick * (1.02 - .62 * abs(v)) * (.62 + .5 * saw) + hash1(dx * 3 + i * 97, seed + 3)
            for yy in range(int(y0), int(y1) + 1):
                q = (yy - y0) / max(1, y1 - y0)
                s = .1 + q * .42 + light * v * .3 + saw * .16 + (hash1((dx // 2) * 7 + yy * 131, seed + 4) - .5) * .3
                if yy >= int(y1) and q > .3:
                    s -= .22
                p.dot(x + dx, yy, cols[max(0, min(n - 1, int(s * n)))])
    p.rect(x, top, 1, 3, cols[n // 2])


def far_firs(p, base, tall, step, colour, seed, x0=0, x1=None, tip=None):
    """A row of distant firs, no more than ragged silhouettes."""
    x1 = p.w if x1 is None else x1
    x, i = x0 - 6, 0
    while x < x1 + 6:
        h = (tall(x) if callable(tall) else tall) * (.6 + .55 * hash1(i, seed)); w = h * (.26 + .1 * hash1(i, seed + 1))
        b = base(x) if callable(base) else base
        for k in range(int(h)):
            u = k / h
            half = w / 2 * u * (.62 + .38 * ((k * .23 + hash1(i, seed + 2)) % 1)) + hash1(k + i * 50, seed + 3) * .8
            p.rect(round(x - half), b - h + k, max(1, round(half * 2)), 1, colour)
            if tip and half > 1 and k % 3 == 0:
                p.dot(round(x - half), b - h + k, tip)
        x += step * (.55 + .9 * hash1(i, seed + 4)); i += 1


W, H = 480, 270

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

SQUIRREL = [
    "..ttt.......",
    ".ttTtt..a...",
    ".tTTTt..aaa.",
    ".tTTt..aaea.",
    ".tTT...aaaan",
    ".tTTt..aaww.",
    "..tTtaaaawk.",
    "..tTaaaaawk.",
    "...taaaaaw..",
    "....aaaaaaa.",
    "....aaaa.aa.",
]
SQUIRREL_RUN = [[
    "..ttt..........",
    ".tTTTtt.....a..",
    "tTTt.tTt..aaaa.",
    ".t....Taaaaaeaa",
    "......aaaaaaan.",
    ".....aaaawww...",
    "....aa......aa.",
], [
    "..ttt.......",
    ".tTTTt..a...",
    ".tTtTaaaaaa.",
    ".tT..aaaaaea",
    "..tTaaaaaaan",
    "...taaaaww..",
    "....aaaaa...",
    "....a.aa....",
]]
BIRD = [
    "..bbb..",
    ".bbbeb.",
    ".bbbbbk",
    "bbbrrr.",
    "bbbrrr.",
    "t.bww..",
    "...l...",
]
BIRD_FLY = [[
    "...b.....",
    "..bbb....",
    "...bbb.bb",
    "tbbbbbbeb",
    ".tbbrrrbk",
    "...wwr...",
], [
    ".........",
    "......bb.",
    "tbbbbbbeb",
    ".tbbbrrbk",
    "..bbbwr..",
    "..bbb....",
    "...b.....",
]]
DUCK = [
    "......ggg..",
    ".....gggeg.",
    ".....ggggoo",
    "......ww...",
    "b..bbbbrrr.",
    ".bbdddddrr.",
    "..bdddddb..",
]
DUCK_ASLEEP = [
    "...........",
    "...........",
    "....ggg....",
    "...oggggr..",
    "b..bbbgrrr.",
    ".bbdddddrr.",
    "..bdddddb..",
]
OWL = [
    "o.......o",
    "oo.....oo",
    "oooo.oooo",
    "offfoffff",
    "ofyyoyyff",
    "ofykokyff",
    "offfnffff",
    ".oofnfoo.",
    "ooswswsoo",
    "oowswswoo",
    "ooswswsoo",
    ".oowswoo.",
    "..oosoo..",
    "...l.l...",
]
SQUIRREL_COLOURS = dict(a='#b5652f', t='#c97a3a', T='#e8a862', w='#f7e3c4', e='#20161c', n='#5a2f24', k='#6d4432')


def turned(rows, up=True):
    """The same animal going straight up a trunk, or down it."""
    w = max(map(len, rows)); g = [r_.ljust(w, '.') for r_ in rows]
    out = [''.join(g[j][w - 1 - i] for j in range(len(g))) for i in range(w)]
    return out if up else out[::-1]


def cabin(p, D):
    """A log cabin with a shingle roof; its gable and porch face the pond."""
    c = (lambda d, l: d if D else l)
    log, logl, logd = c(('#6b4038', '#8f5a44', '#3f2830'), ('#a5603a', '#cf8a55', '#6d3d2a'))
    sh, shl, shd = c(('#5b618c', '#7c84b0', '#3f4468'), ('#a39a8c', '#c9c0ae', '#786f66'))
    # side wall, then the front under the gable
    p.rect(386, 154, 54, 28, log); p.rect(327, 150, 60, 34, log)
    for k in range(7):
        y = 155 + k * 4
        p.rect(386, y, 54, 1, logl); p.rect(386, y + 3, 54, 1, logd)
        p.rect(327, y + 1, 60, 1, logl); p.rect(327, y + 4, 60, 1, logd)
        p.rect(383, y, 5, 3, logl if k % 2 else log); p.rect(384, y + 1, 2, 1, logd)
    p.blend(((np.mgrid[0:H, 0:W][1] > 388) & (np.mgrid[0:H, 0:W][0] > 153) & (np.mgrid[0:H, 0:W][0] < 182) & (np.mgrid[0:H, 0:W][1] < 440)) * .55, '#1d1a33', .3)
    # chimney
    br, brl, brd = c(('#7a4350', '#9a5c60', '#52303f'), ('#a5553f', '#cf7a58', '#73392f'))
    p.rect(388, 101, 9, 26, br); p.rect(388, 101, 2, 26, brl); p.rect(395, 101, 2, 26, brd); p.rect(387, 99, 11, 3, brl)
    for y in range(104, 126, 3):
        p.rect(388, y, 9, 1, brd)
    # the long roof, in courses of shingles
    for j in range(40):
        u = j / 39
        xa = 351 + (386 - 351) * u; xb = 415 + (449 - 415) * u; y = 117 + j
        p.rect(xa, y, xb - xa, 1, sh)
        for x in range(int(xa), int(xb)):
            k = hash1(x // 3 + (j // 4) * 71, 5)
            if j % 4 == 3:
                p.dot(x, y, shd)
            elif k > .72:
                p.dot(x, y, shl)
            elif k < .2 or (x + (j // 4) * 2) % 5 == 0:
                p.dot(x, y, shd if j % 4 else sh)
    p.line([(351, 116), (415, 116)], shl); p.rect(386, 157, 64, 2, logd)
    for k in range(16):      # moss
        u = hash1(k, 8); p.rect(356 + u * 34 + hash1(k, 9) * 56, 120 + u * 34, 2 + hash1(k, 10) * 4, 1, c('#35566a', '#8fa35a'))
    # gable: dark inside, with a timber truss
    p.poly([(351, 119), (322, 157), (384, 157)], c('#2a1d2c', '#5a3626'))
    if D:
        p.blend(np.clip(1 - np.hypot(np.mgrid[0:H, 0:W][1] - 352, (np.mgrid[0:H, 0:W][0] - 158) * 1.3) / 30, 0, .8) * (np.mgrid[0:H, 0:W][0] < 157) * (np.mgrid[0:H, 0:W][0] > 126) * (np.abs(np.mgrid[0:H, 0:W][1] - 352) < 28), '#ffb765', .3)
    for a, b in (((352, 126), (352, 156)), ((334, 155), (352, 138)), ((370, 155), (352, 138))):
        p.line([a, b], logl, 2)
    p.rect(324, 154, 60, 3, logl); p.rect(324, 156, 60, 1, logd)
    for s, e in (((351, 114), (315, 160)), ((351, 114), (388, 160))):
        p.line([s, e], logl, 4); p.line([(s[0], s[1] + 3), (e[0], e[1] + 1)], logd)
    # door, window, porch
    p.rect(347, 160, 12, 24, logd); p.rect(348, 161, 10, 23, c('#a5673f', '#c98a4f')); p.rect(350, 163, 6, 8, c('#ffd98a', '#e8f0ea')); p.rect(356, 173, 1, 2, '#f4e6c4')
    p.rect(364, 160, 15, 12, logd); p.rect(365, 161, 13, 10, c('#ffd98a', '#9fb9c4')); p.rect(371, 161, 1, 10, logd); p.rect(365, 165, 13, 1, logd)
    if D:
        p.rect(366, 162, 4, 3, '#fff1c4')
    else:
        p.rect(366, 162, 3, 2, '#e6f2f4')
    p.rect(396, 162, 12, 10, logd); p.rect(397, 163, 10, 8, c('#ffc46e', '#8aa6b2')); p.rect(401, 163, 1, 8, logd)
    for x in (326, 344, 362, 384):
        p.rect(x, 157, 3, 28, logl); p.rect(x + 2, 157, 1, 28, logd)
    p.rect(326, 173, 19, 2, logl); p.rect(362, 173, 24, 2, logl)
    for x in range(329, 344, 4):
        p.rect(x, 175, 1, 9, log)
    for x in range(365, 384, 4):
        p.rect(x, 175, 1, 9, log)
    p.rect(320, 184, 70, 3, logl); p.rect(320, 186, 70, 1, logd); p.rect(346, 187, 16, 2, log); p.rect(344, 189, 20, 2, logd)
    if D:
        p.rect(341, 163, 3, 4, '#ffe9b0'); p.rect(341, 162, 3, 1, '#2b2145')


def forest(theme):
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    p = Px(W, H)
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.random.default_rng(17)

    # ── sky and the rows of firs, pale far off and dark close by ──
    p.sky(0, 200, c(['#0c1430', '#101b3d', '#16254c', '#1d325c', '#2a4a6e', '#3f6a80'], ['#cfe6ee', '#d9ecec', '#e5f1e2', '#f2f4d6', '#fdf3cc', '#fbeabd']))
    stars = [(int(r.random() * W), int(r.random() * 110), r.random()) for _ in range(110)]
    mx, my = 232, 95
    dip = lambda x: 1 - .62 * math.exp(-((x - 238) / 24) ** 2)      # a gap in the trees for the moon
    if D:
        p.blend(np.clip(1 - np.hypot(xx - mx, yy - my) / 70, 0, .8), '#8fb4c4', .24)
        p.disc(mx, my, 12, '#f7e6bd'); p.disc(mx - 1, my - 1, 11, '#fff6dc')
        for a, b, k in ((-4, -3, 2), (4, 3, 2), (-2, 6, 1), (5, -5, 1)):
            p.disc(mx + a, my + b, k, '#ecdcb4')
    else:
        p.blend(np.clip(1 - np.hypot((xx - 206) * .8, yy - 60) / 130, 0, .95), '#fffce6', .6)
    bare = np.ones((H, W), bool)      # where the sky is still open

    def row(base, tall, *rest):
        before = np.array(p.im)
        far_firs(p, base, lambda x: tall * dip(x), *rest)
        bare[(before != np.array(p.im)).any(2)] = False
    row(178, 128, 17, c('#1f3a5c', '#dbe8cf'), 81)
    p.blend(np.clip((yy - 90) / 100, 0, .8), c('#3a6478', '#f6f4d8'), .28)
    row(186, 122, 22, c('#19304f', '#c3d8b8'), 87)
    p.blend(np.clip((yy - 110) / 90, 0, .85), c('#2f5870', '#f3f2d0'), .3)
    row(194, 104, 26, c('#142744', '#a9c6a3'), 93, 0, 250)
    p.ridge(lambda x: 188 + wave(x, 19, 23) * 2.6 + wave(x, 6, 24) * 1.4, c('#142744', '#a9c6a3'))
    p.ridge(lambda x: 194 + wave(x, 15, 25) * 2 + wave(x, 5, 26), c('#11223c', '#7fa878'))
    sky_only = p.copy()
    near = c(['#0a1229', '#0d1b36', '#133047', '#1d4857', '#2f6468', '#4f8a80'], ['#1c3d34', '#275240', '#3b6d47', '#5d8d50', '#90b45c', '#d3dc7c'])
    dim = c(['#0b1630', '#102340', '#183852', '#235062', '#356a70', '#4c8480'], ['#38614c', '#487657', '#5f8f61', '#82a96c', '#abc67c', '#d6df96'])
    for x, foot, h, w, cols, li in ((-6, 200, 128, 52, dim, 1), (244, 194, 96, 40, dim, -1), (222, 198, 66, 30, dim, -1), (458, 190, 214, 72, dim, -1), (318, 188, 168, 58, dim, -1), (396, 180, 206, 74, dim, -1),
                                    (357, 180, 186, 66, near, -1), (288, 193, 146, 54, near, -1), (430, 184, 196, 70, near, -1), (482, 196, 224, 76, near, -1)):
        fir(p, x, foot, h, w, cols, int(x) + 40, light=li, trunk=c('#1d1a33', '#5a4030'))
    if not D:       # sun coming in over the pond
        for a, w in ((60, 26), (132, 34), (214, 24), (286, 20)):
            u = xx - a - (yy - 60) * .62
            p.blend(((u > 0) & (u < w) & (yy < 200)) * np.clip((yy - 10) / 60, 0, .5), '#fffbe0', .42)

    # ── the knoll, the cabin and what grows round it ──
    turf = c(['#0f2238', '#16324a', '#1f4a58', '#2f6664', '#4a8474'], ['#3c6a3c', '#5a8c42', '#84ad4a', '#b7cc5c', '#e6e385'])
    knoll = lambda x: 184 + max(0, (322 - x)) ** 1.25 * .055 + wave(x, 30, 12) * 1.6 if x > 214 else 199 + wave(x, 26, 13) * 1.5
    p.ridge(knoll, turf[1])
    for i in range(1500):
        x = r.random() * W; k0 = knoll(x); y = k0 + r.random() ** 1.3 * (214 - k0)
        p.rect(x, y, 1 + r.random() * 3, 1, turf[int(min(4, r.random() * 3.2 + (.9 if x > 250 and r.random() > .6 else 0)))])
    # path to the porch
    for k in range(26):
        u = k / 25
        a = 353 - u * u * 26 + math.sin(u * 4) * 3; w = 8 + u * 9
        p.rect(a - w / 2, 190 + k, w, 1, c('#3a4a6a', '#d9c08a')); p.dot(a - w / 2 + r.random() * w, 190 + k, c('#56698a', '#efdcae'))
    cabin(p, D)

    # ── meadow in the sun, and the pond ──
    shore = 203
    bank = lambda x: 226 + wave(x, 44, 31) * 5 + (max(0, x - 196) ** 1.5) * -.03 + max(0, 40 - x) * -.2
    meadow = Px(W, H)
    meadow.ridge(lambda x: 210 + wave(x, 50, 14) * 2, turf[2])
    for i in range(5200):
        x = r.random() * W; y = 210 + r.random() * 60
        lit = wave(x + y * 1.7, 58, 15) * .9 + wave(y * 3 + x * .2, 26, 16) * .5
        k = 2 + lit * 1.8 + (r.random() - .5) * 1.4
        meadow.rect(x, y, 2 + r.random() * 5, 1, turf[max(0, min(4, int(round(k))))])
    a = np.array(p.im); m = np.array(meadow.im); on = m[..., 3] > 0
    a[on] = m[on]; p.set(a)
    pond = np.zeros((H, W), bool)
    for x in range(24, 262):
        edge = min(1, (x - 24) / 24, (262 - x) / 20)
        y0 = shore + (1 - edge) * 8 + wave(x, 9, 18) * .8; y1 = bank(x) - (1 - edge) * 9
        if y1 > y0:
            pond[int(y0):int(y1), x] = True
    base = np.array(p.im)
    deep, glint = c('#122a48', '#4f7a72'), c('#8fb4c4', '#f3f3cf')
    wet = np.argwhere(pond)
    mirror = np.array(p.im)

    # reeds on the far shore, stones, a stump, a fallen log
    front = Px(W, H)
    for k in range(9):
        x = 30 + hash1(k, 41) * 225; y = shore + 1 + hash1(k, 42) * 2
        front.rect(x, y, 4 + hash1(k, 43) * 6, 2, c('#46557c', '#b3a994')); front.rect(x, y, 3 + hash1(k, 43) * 4, 1, c('#6d80a6', '#dcd3bd'))
    bark, barkl, barkd = c(('#4a3444', '#735060', '#2b1f30'), ('#7a5640', '#ac8058', '#4d3529'))
    front.rect(204, 229, 56, 8, bark); front.rect(204, 229, 56, 2, barkl); front.rect(204, 235, 56, 2, barkd)
    for x in range(208, 256, 7):
        front.rect(x, 232, 4, 1, barkd)
    front.disc(259, 232, 3, c('#a5806c', '#dcb784'), 4); front.disc(259, 232, 1, bark, 2); front.rect(222, 224, 2, 6, bark); front.rect(221, 223, 2, 2, barkl)
    for x in (212, 238, 246):
        front.rect(x, 228, 5, 1, c('#35566a', '#8fb04f'))

    # bushes and flowers under the porch
    green = c(['#0d1f35', '#143247', '#1f4c57', '#33706a', '#589080'], ['#2b5a3c', '#3f7844', '#629a4c', '#97bb58', '#d3da78'])
    bush = Px(W, H)
    foliage(bush, [(276, 200, 13, 8), (296, 199, 14, 9), (314, 196, 9, 9), (384, 196, 12, 8), (404, 192, 13, 9), (426, 192, 14, 10), (450, 194, 14, 10)], green, 71, density=1.0)
    fir(bush, 330, 200, 30, 17, near, 9, light=-1); fir(bush, 414, 196, 24, 14, near, 19, light=-1)
    spire = c(['#8a4a86', '#b567a5', '#6a3a74'], ['#d85a94', '#f08ab8', '#b8407c'])
    for k in range(40):       # fireweed
        x = 262 + hash1(k, 51) * 62; y = knoll(x) + 9 + hash1(k, 52) * 8; h = 8 + hash1(k, 53) * 7
        bush.rect(x, y - h, 1, h, green[2])
        for j in range(int(h * .6)):
            bush.dot(x + (j % 3) - 1, y - h + j, spire[int(hash1(k * 9 + j, 54) * 3)])
    for k in range(80):       # yarrow and daisies
        x = 268 + hash1(k, 55) * 196; y = knoll(x) + 12 + hash1(k, 56) * 14
        if not 330 < x < 366:
            bush.rect(x, y, 2, 1, c('#aebfd8', '#ffffff')); bush.dot(x, y + 1, c('#7f92b4', '#e6ead6'))
    bush = sway(bush, 0, 0)

    # the big trunk that frames the view, with a bough for the owl
    tree = Px(W, H)
    for y in range(H - 6):
        o = wave(y, 40, 91) * 1.5; w = 11 + max(0, y - 236) * .28
        tree.rect(462 + o - w / 2, y, w, 1, bark); tree.rect(462 + o - w / 2, y, 2, 1, barkl); tree.rect(462 + o + w / 2 - 3, y, 3, 1, barkd)
        if hash1(y, 92) > .5:
            tree.rect(459 + o + hash1(y, 93) * 5, y, 1, 3, barkd if y % 2 else barkl)
    tree.line([(458, 95), (446, 91), (430, 92)], barkd, 3); tree.line([(458, 94), (446, 90), (430, 91)], bark, 2); tree.line([(458, 93), (446, 89), (431, 90)], barkl)
    tree.line([(466, 60), (480, 54)], bark, 3)
    needles = Px(W, H)
    for cx, cy, n, s_ in ((428, 92, 16, -1), (442, 91, 12, -1), (474, 57, 14, 1), (452, 30, 26, -1), (474, 24, 24, 1), (440, 12, 24, -1), (470, 4, 30, 1), (420, 3, 18, -1)):
        for i in range(n * 5):
            u = hash1(i + cx * 7, 95); v = hash1(i + cx * 11, 96)
            x = cx + s_ * u * n * .8 - s_ * 3; y = cy + (v - .25) * n * .42 * (1 - u * .5) + u * n * .18
            needles.rect(x, y, 2 + hash1(i, 97) * 3, 1, near[max(0, min(5, int(1 + (1 - v) * 4)))])

    # his blanket, a flask and a bag
    rug, rugl, rugd = c(('#8f3f4a', '#b5605c', '#5f2c40'), ('#d2553f', '#f0896a', '#a33d30'))
    kit = Px(W, H)
    for k in range(9):
        a0, a1 = 270 - k * 1.1, 350 + k * 1.1
        kit.rect(a0, 239 + k, a1 - a0, 1, rug)
        for x in range(int(a0), int(a1)):
            if (x + k // 2) % 12 in (0, 1):
                kit.dot(x, 239 + k, rugl)
            elif k in (3, 4):
                kit.dot(x, 239 + k, c('#c9a06a', '#ffd98a') if x % 3 else rugl)
    kit.rect(261, 247, 98, 1, rugd)
    for x in range(261, 359, 3):
        kit.rect(x, 248, 1, 2, rugl)
    kit.rect(336, 228, 13, 14, c('#3f5a6e', '#5b8a8c')); kit.rect(336, 228, 13, 2, c('#5f8296', '#86b3ac')); kit.rect(338, 234, 9, 6, c('#2f4658', '#47726f')); kit.rect(340, 225, 5, 3, c('#2f4658', '#47726f')); kit.rect(341, 236, 3, 1, '#e9b45a')
    kit.rect(277, 233, 5, 9, c('#8d99b8', '#c9d3d6')); kit.rect(277, 233, 1, 9, '#ffffff'); kit.rect(277, 231, 5, 2, '#ff7a33')

    who = {'h': c('#241c33', '#2f2430'), 'H': c('#4a3d63', '#5c4a52'), 'c': '#ff7a33', 'C': c('#c4502a', '#d95f28'), 'f': c('#d79a7e', '#dba078'), 'g': c('#c9a9b4', '#bd8260'), 'e': '#241c33', 'n': c('#b57862', '#c4865f'), 'm': c('#8f4f4a', '#a5594a'),
           'j': c('#c99a4a', '#e9b13f'), 'J': c('#94692f', '#bf8428'), 'w': '#fff3dc', 'K': c('#7c86b4', '#8d97a5'), 'L': c('#aab3da', '#cdd5de'), '#': c('#2b2145', '#3a3350'), 'O': '#ff7a33',
           'p': c('#3f4a70', '#4f6488'), 'P': c('#2f3658', '#3c4d6c')}
    cx0, cy0 = 292, 246 - len(CODER)
    if D:
        glow = np.clip(1 - np.hypot(xx - 326, (yy - 240) * 1.7) / 58, 0, .85) * (yy > 206)
        kit_light = glow

    N, frames = 96, []
    red = dict(SQUIRREL_COLOURS) if not D else {k: mix(v, '#2b2f60', .25) for k, v in SQUIRREL_COLOURS.items()}
    robin = dict(b='#5f7fae', e='#1d1a28', k='#e9a53c', r='#ef8a4a', w='#fff3dc', t='#46608a', l='#7a5640')
    drake = dict(g='#2f7a5c', e='#ffffff', o='#f0a53c', w='#ffffff', b='#8d8478', d='#cfc7b8', r='#8a4f38') if not D else dict(g='#2c5a62', e='#dfe6fb', o='#b98a4a', w='#b9c3de', b='#5f647d', d='#8a92ac', r='#5a3f4a')
    owl = dict(o='#7a5c5a', f='#c9b094', y='#ffd24a', k='#1d1424', n='#e0a040', s='#5f4650', w='#a58d80', l='#c98a3a')
    for f in range(N):
        t = f / N
        q = p.copy()
        if D:
            for x, y, k in stars:
                if bare[y, x] and q.im.getpixel((x, y)) == sky_only.im.getpixel((x, y)) and math.hypot(x - mx, y - my) > 18:
                    tw = math.sin(2 * math.pi * (t * 2 + k * 9))
                    q.dot(x, y, '#f4f1ff' if k > .85 and tw > -.3 else '#a9b3dc' if k > .5 or tw > .6 else '#4f6494')
        # smoke from the chimney
        for k in range(16):
            u = (t * 2 + k / 16) % 1
            x = 392 - u * 26 + math.sin(u * 7 + k) * 3 * u; y = 97 - u * 46; s_ = 2 + u * 5
            if hash1(k, 61) > u * .8:
                q.disc(x, y, s_ / 2, c(mix('#8fa0c4', '#1d325c', u), mix('#ffffff', '#dfe9d8', u)))

        # water: the far bank upside down, broken up by slow ripples
        a = np.array(q.im)
        ys, xs = wet[:, 0], wet[:, 1]
        off = np.rint(np.sin(ys * 1.15 + 2 * math.pi * t * 2 + xs * .035) * (1 + (ys - shore) * .07)).astype(int)
        src = np.clip(shore - 1 - ((ys - shore) * 2.1).astype(int), 60, H - 1)
        col = mirror[src, np.clip(xs + off, 0, W - 1), :3].astype(float)
        depth = np.clip((ys - shore) / 26, 0, 1)[:, None]
        col = col * (1 - (.34 + .26 * depth)) + np.array(rgb(deep)) * (.34 + .26 * depth)
        a[ys, xs, :3] = (np.round(col / 8) * 8).clip(0, 255)
        lines = (np.sin(ys * 2.4 + np.sin(xs * .05 + ys) * 1.4 + 2 * math.pi * t) > .93) & (hash_grid(xs // 9, ys) > .55)
        a[ys[lines], xs[lines], :3] = (a[ys[lines], xs[lines], :3] * .5 + np.array(rgb(glint)) * .5)
        q.set(a)
        if D:
            for k in range(9):
                w = 9 - abs(k - 3) + math.sin(2 * math.pi * (t * 3 + k * .3)) * 3
                if pond[shore + 3 + k * 2, mx]:
                    q.rect(mx - w / 2, shore + 3 + k * 2, w, 1, '#d9dcc4' if k < 5 else '#8fa9b4')
        # reeds
        for k in range(46):
            x = 26 + hash1(k, 44) * 232; h = 5 + hash1(k, 45) * 9; y = shore + 2 if k % 3 else bank(x) + 1
            bend = math.sin(2 * math.pi * (t * 2) + x * .05) * 1.3
            for j in range(int(h)):
                q.dot(x + bend * (j / h) ** 2, y - j, green[3 if j > h * .5 else 2])
            if k % 4 == 0:
                q.rect(x + bend, y - h - 3, 2, 4, c('#5f4650', '#8a5a36'))

        # a duck goes for a swim and comes back
        u = f / 44 if f < 44 else 1 if f < 48 else 1 - (f - 48) / 44 if f < 92 else 0
        dx, dy = 118 + u * 70, 210 + math.sin(2 * math.pi * t * 4) * .6
        if D:
            dx = 150 + math.sin(2 * math.pi * t) * 4
        right = f < 46
        q.rect(dx - 2, 217, 15, 1, glint)
        if not D and 0 < u < 1:
            for k in range(3):
                b = dx - 4 - k * 5 if right else dx + 12 + k * 5
                q.rect(b, 216 + k, 3, 1, glint)
        q.sprite(dx, dy, DUCK_ASLEEP if D else DUCK, drake, flip=not right and not D)

        q.paste(sway(bush, t, .8, cycles=2))
        q.paste(front)
        if D:
            flick = .02 * math.sin(2 * math.pi * t * 6)
            for at in (.1, .34, .58):
                q.blend(np.clip((kit_light + flick - at) * 7, 0, 1), '#ffb765', .13)
        q.paste(kit)

        # the coder
        blink = f in (30, 31, 77, 78)
        rows = [s_.replace('e', 'g') if j == 7 else s_.replace('ee', 'ff') if j == 8 else s_ for j, s_ in enumerate(CODER)] if blink else CODER
        q.sprite(cx0, cy0, rows, who)
        k = f % 6
        if f % 48 < 38:
            q.rect(cx0 + 6, cy0 + 24 + (k < 3), 2, 2, who['f']); q.rect(cx0 + 21, cy0 + 24 + (k >= 3), 2, 2, who['f'])
        if D:
            for b in range(9, 20):
                q.dot(cx0 + b, cy0 + 18, mix(who['j'], '#bfe4ff', .5 if (f // 5) % 2 else .42))
            q.rect(cx0 + 9, cy0 + 19, 11, 1, '#e6f4ff')
            # a lamp in the grass
            q.rect(326, 235, 7, 8, '#ffd98a'); q.rect(328, 237, 3, 5, '#fff6d8'); q.rect(325, 234, 9, 1, '#2b2145'); q.rect(325, 243, 9, 2, '#2b2145'); q.rect(327, 231, 5, 1, '#2b2145'); q.dot(327, 232, '#2b2145'); q.dot(331, 232, '#2b2145'); q.dot(327, 233, '#2b2145'); q.dot(331, 233, '#2b2145')
        for k in range(4):      # something hot in the flask cup
            u = (t * 3 + k / 4) % 1
            q.dot(279 + math.sin(u * 8 + k) * 1.4, 229 - u * 10, c('#8d99c8', '#ffffff'))

        # one squirrel sits on the log with a nut
        nib = (f // 3) % 2 if f % 48 < 30 else 0
        flick = f % 24 in (10, 11, 14, 15)
        q.sprite(236 - flick, 218, [r_[:5] + '.' * 7 for r_ in SQUIRREL], red)      # the tail
        q.sprite(236, 218, ['.' * 5 + r_[5:] for r_ in SQUIRREL], red)
        q.rect(246, 224 - nib, 2, 2, '#7a4a2c')

        # the other runs down the trunk, over the grass to him, and home again
        q.paste(tree); q.paste(sway(needles, t, .8, cycles=2))
        run = SQUIRREL_RUN[(f // 2) % 2]
        if f < 20:
            y = 120 + f * 6
            q.sprite(451, y, turned(run, False), red)
        elif f < 34:
            u = (f - 20) / 14
            q.sprite(448 - u * 84, 247 + math.sin(u * math.pi) * 4 - abs(math.sin(u * math.pi * 4)) * 4, run, red, flip=True)
        elif f < 62:
            q.sprite(361, 240, SQUIRREL if f % 14 > 3 else [r_.replace('e', 'a') for r_ in SQUIRREL], red, flip=True)
        elif f < 76:
            u = (f - 62) / 14
            q.sprite(364 + u * 84, 247 + math.sin(u * math.pi) * 4 - abs(math.sin(u * math.pi * 4)) * 4, run, red)
        else:
            y = 236 - (f - 76) * 6
            q.sprite(451, y, turned(run, True), red)

        if D:
            q.sprite(436, 76, OWL if f % 32 not in (6, 7, 8) else [r_.replace('y', 'f').replace('k', 'f') for r_ in OWL], owl, flip=40 <= f < 70)
            for k in range(26):
                a_ = 2 * math.pi * (t * (1 + k % 2) + hash1(k, 71))
                x = 10 + hash1(k, 72) * 440 + math.sin(a_) * 11; y = 158 + hash1(k, 73) * 96 + math.sin(a_ * 2 + k) * 6
                on = math.sin(2 * math.pi * (t * 3 + hash1(k, 74)))
                if on > -.2:
                    q.dot(x, y, '#fff3a8' if on > .45 else '#b9d26a')
                    if on > .8:
                        for b, d_ in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                            q.dot(x + b, y + d_, '#7f9a5a')
        else:
            songbirds(q, f, t, robin, cx0, cy0)

        # tall grass closest to us
        grass(q, 0, W, 268, 15, turf[1:], 34, t=t * 2, every=.55, lean=.8, amp=1.3)
        for k in range(26):
            x = 6 + hash1(k, 57) * 468; o = math.sin(2 * math.pi * t * 2 + x * .06) * 1.2
            q.rect(x + o, 254 + hash1(k, 58) * 9, 2, 2, (c(['#aebfd8', '#b567a5', '#c9a06a'], ['#ffffff', '#f08ab8', '#ffd24a']))[k % 3])
        frames.append(q)
    return frames, 100


def hash_grid(a, b):
    h = (a.astype(np.int64) * 374761393 ^ b.astype(np.int64) * 668265263) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return ((h ^ (h >> 16)) & 0xffffffff) / 4294967296


def songbirds(q, f, t, coat, cx, cy):
    """By day: one bird takes a rest on his head, two chase each other past the cabin."""
    top = cy + 1 - len(BIRD)
    if f < 32:
        u = f / 32
        q.sprite(-12 + (cx + 23) * u, 146 + (top - 146) * u ** 1.6 - math.sin(u * math.pi) * 16, BIRD_FLY[(f // 2) % 2], coat)
    elif f < 64:
        hop = 1 if f % 12 in (5, 6) else 0
        q.sprite(cx + 11, top - hop, BIRD, coat, flip=(f // 12) % 2 == 1)
    elif f < 92:
        u = (f - 64) / 28
        q.sprite(cx + 11 + u * 196, top - u ** .8 * 236, BIRD_FLY[(f // 2) % 2], coat)
    for k in range(2):
        u = (t + .02 * k * 3 + .45) % 1
        if u < .5:
            v = u / .5
            q.sprite(486 - v * 506 + k * 4, 118 - math.sin(v * math.pi) * 34 + math.sin(v * 13 + k * 2) * 7, BIRD_FLY[(f // 2 + k) % 2], {**coat, 'b': '#c9a24a' if k else '#d9713f', 't': '#8a6a34'}, flip=True)
    for k, (bx, by) in enumerate([(206, 84), (217, 89), (226, 83), (238, 90)]):
        x = bx + math.sin(2 * math.pi * t + k) * 4; up = (f + k * 2) % 6 < 3
        for dx, dy in (((-2, -1), (-1, 0), (0, 1), (1, 0), (2, -1)) if up else ((-2, 1), (-1, 0), (0, 0), (1, 0), (2, 1))):
            q.dot(x + dx, by + dy, '#6f8f84')
