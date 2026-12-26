"""Behind the Tools title: an armourer finishes a suit of armour with a crew of cats.
Some of them help. The rest are being cats."""
import math
import numpy as np
from px import *
from banners import W, H, SKY, stars, birds, lantern
from cats import COATS, STAND, WALK, SIT, LICK, PEEK, JUMP

FLOOR = 101

MAN = [
    "...hhhhhh....",
    "..hhhhhhhh...",
    "..rrrrrrrrr..",
    ".rhhffffffff.",
    ".rhffeffeff..",
    "...ffffffffn.",
    "...bbffbbbb..",
    "...bbbbbbbb..",
    "....bbbbbb...",
    "...sslbbls...",
    "..ssslllsss..",
    "..sslllllss..",
    "..sslllllds..",
    "..sslllllds..",
    "..sslllllds..",
    "...slllldd...",
    "...kkkykkk...",
    "...lllllld...",
    "...lllllld...",
    "...lllllld...",
    "...lllllld...",
    "...plllldp...",
    "...ppp.ppp...",
    "...ppp.ppp...",
    "...ppp.ppp...",
    "...ooo.ooo...",
    "...ooo.oooo..",
    "...ooo.oooo..",
]
MAN_COLOURS = {'h': '#3a2630', 'r': '#c4573f', 'f': '#e8b088', 'n': '#d8956e', 'e': '#2b2230', 'b': '#8a5236', 's': '#e9dfc8', 'l': '#9a6238', 'd': '#74462c',
               'k': '#3a2630', 'y': '#e9b45a', 'p': '#33426e', 'o': '#2e2230'}

# Armour, drawn piece by piece. h highlight, m metal, d shade, k dark, B and b brass
HELM = [
    "....hhmm....",
    "..hhhmmmmd..",
    ".hhhmmmmmdd.",
    ".hhmmmmmmdd.",
    ".BBBBBBBBBb.",
    ".hmmmmmmmdd.",
    ".kkkkkkkkkk.",
    ".kkkkkkkkkk.",
    ".hhmmkkmmdd.",
    ".hmmmkkmmdd.",
    "..mmmkkmdd..",
    "..dmmkkmdd..",
]
BREAST = [
    "...dmmmmmmd...",
    ".hhmmmmmmmmdd.",
    "hhhmmmmhmmmmdd",
    "hhmmmmhhmmmmdd",
    "hhmmmmhhmmmddd",
    "hmmmmmhhmmmddd",
    ".hmmmmhhmmmdd.",
    ".hmmmmhhmmddd.",
    "..mmmmhhmmdd..",
    "..mmmmmhmddd..",
    "..BBBBBBBBbb..",
]
SKIRT = [
    ".hhmmmmmmmmdd.",
    ".hmmmmmmmmmdd.",
    ".dddddddddddd.",
    "hhmmmmmmmmmmdd",
    "hmmmmmmmmmmmdd",
    "dddddddddddddd",
    "hhmmmd..hhmmmd",
    "hhmmmd..hhmmmd",
    "hmmmmd..hmmmmd",
    "hmmmdd..hmmmdd",
    "BBBBBb..BBBBBb",
    ".hmmd....hmmd.",
    ".hmmd....hmmd.",
    ".hmmd....hmmd.",
]
PAULDRON = [
    "..hhmm..",
    ".hhmmmd.",
    "hhmmmmdd",
    "hmmmmddd",
    "BBBBBBBb",
    ".hmmmdd.",
    "..mmdd..",
]
ARM = [
    "hmmd.",
    "hmmd.",
    "BBBb.",
    "hmmd.",
    "hmmd.",
    "hmmd.",
    "BBBBb",
    "hmmdd",
    "hmdmd",
    "d.d.d",
]
LEG = [
    "hhmmd.",
    "hmmmd.",
    "hmmdd.",
    "BBBBb.",
    "hBBbd.",
    ".hmd..",
    ".hmmd.",
    ".hmmd.",
    ".hmmd.",
    ".mmdd.",
    "BBBBb.",
    "hhmmmd",
]
SPANNER = ["s.s", "s.s", "sss", ".s.", ".s.", ".s.", ".s.", "sss"]
HAMMER_SIGN = [".sssss.", ".sssss.", ".sssss.", "...w...", "...w...", "...w...", "...w...", "...w..."]


def tools(theme):
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    p = Px(W, H)
    yy, xx = np.mgrid[0:H, 0:W]

    # outside: sky, hills and quiet rooftops under the title
    p.sky(0, 84, SKY[theme])
    st = stars(p, 70, 50, 5) if D else None
    if not D:
        for cx, cy, w, h in [(128, 32, 74, 9), (28, 42, 60, 7)]:
            cloud(p, cx, cy, w, h, ['#f7cdb0', '#ffe6d0', '#fff6ea'], cx)
    p.ridge(lambda x: 62 + wave(x, 60, 3) * 9 + wave(x, 14, 4) * 2, c('#333c6c', '#b9c6cf'))
    p.ridge(lambda x: 72 + wave(x, 38, 7) * 6 + wave(x, 7, 8) * 2, c('#28305a', '#93b0a8'))
    x = -6
    i = 0
    while x < 200:
        w = 26 + int(hash1(i, 20) * 22); y = 76 + int(hash1(i, 21) * 12)
        p.rect(x, y, w, H - y, c(['#262d56', '#2b3360', '#222950'], ['#dccfb8', '#cfc6b6', '#e6d8bf'])[i % 3])
        p.poly([(x - 3, y), (x + 4, y - 7), (x + w - 4, y - 7), (x + w + 2, y)], c(['#3d4675', '#39406d', '#444c7e'], ['#8f9fae', '#a5846f', '#7f93a0'])[i % 3])
        for k in range(x, x + w, 4):
            p.rect(k, y - 6, 1, 5, c('#323a66', '#7b8894'))
        # windows; none is lit at night, because the page's words sit on top of them
        p.rect(x + 8, y + 6, 6, 6, c('#1b2146', '#7c9aa8')); p.rect(x + 11, y + 6, 1, 6, c('#333c6c', '#f3ead6'))
        x += w + 2; i += 1

    # the workshop, open at the front
    x0, top = 206, 25
    wall = c('#40324c', '#d2ab7b')
    p.rect(x0, top, W - x0, FLOOR - top, wall)
    for x in range(x0 + 7, W, 9):
        p.rect(x, top, 1, FLOOR - top, c('#352940', '#bd9365'))
        for k in range(3):
            p.rect(x - 5 + hash1(x, k) * 3, top + 8 + hash1(x + k, 3) * 60, 1, 4 + hash1(x, 5 + k) * 6, c('#3a2d46', '#c79f6e'))
    if D:
        for lx in (268, 338, 386):
            p.blend(np.clip(1 - np.hypot(xx - lx, (yy - 42) * 1.1) / 36, 0, .8) * (xx >= x0) * (yy > top), '#ffd98a', .16)
        p.blend(np.clip(1 - np.hypot(xx - 447, (yy - 82) * 1.1) / 80, 0, .9) * (xx >= x0) * (yy > top), '#ff9a4a', .22)
    wood, woodl, woodd = c(('#6b4540', '#8f6250', '#472e38'), ('#8f5f40', '#b98458', '#6a4431'))
    p.rect(x0, top + 7, W - x0, 4, wood); p.rect(x0, top + 7, W - x0, 1, woodl); p.rect(x0, top + 11, W - x0, 1, c('#2c2136', '#a87f54'))
    for x in (x0, 392, 474):
        p.rect(x, top, 5, FLOOR - top, wood); p.rect(x, top, 1, FLOOR - top, woodl); p.rect(x + 4, top, 1, FLOOR - top, woodd)
    # round window
    wx, wy = 247, 55
    p.disc(wx, wy, 11, woodd); p.disc(wx, wy, 10, woodl); p.disc(wx, wy, 8, c('#22305f', '#a9d4ee'))
    if D:
        p.disc(wx + 2, wy - 2, 4, '#fff1cf'); p.disc(wx + 4, wy - 3, 3, '#22305f'); p.dot(wx - 4, wy + 3, '#cdd6f0'); p.dot(wx - 5, wy - 3, '#8d99c8')
    else:
        p.rect(wx - 5, wy + 1, 7, 2, '#ffffff'); p.rect(wx - 3, wy, 4, 1, '#ffffff')
    p.rect(wx, wy - 8, 1, 17, woodl); p.rect(wx - 8, wy, 17, 1, woodl)
    # plan of the armour, pinned up
    p.rect(265, 45, 20, 26, c('#3f62ad', '#3f6fb5')); p.rect(265, 45, 20, 1, '#8fb0e6'); p.rect(273, 43, 4, 3, '#d9573f')
    line = '#dbe8ff'
    p.sprite(269, 48, ["......#....", ".....###...", "....###....", "...#####...", "...#...#...", "...##.##...", "..#######..", ".##.###.##.", ".#..###..#.", ".#..###..#.", ".#.#####.#.", "...##.##...", "...#...#...", "...#...#...", "...#...#...", "..##...##.."], {'#': line})
    p.rect(267, 66, 7, 1, '#8fb0e6'); p.rect(276, 66, 5, 1, '#8fb0e6'); p.rect(267, 68, 10, 1, '#8fb0e6')
    # tools on the beam
    steel, steeld = c('#a9b3dc', '#a9b8c2'), c('#6877aa', '#687a88')
    for x, kind in ((400, 'tongs'), (408, 'saw'), (416, 'hammer'), (425, 'chain')):
        y = top + 12
        if kind == 'tongs':
            p.line([(x, y), (x + 2, y + 9)], steeld); p.line([(x + 4, y), (x + 2, y + 9)], steel); p.rect(x + 1, y + 9, 1, 4, steeld); p.rect(x + 3, y + 9, 1, 4, steel)
        elif kind == 'saw':
            p.rect(x, y, 4, 3, woodl); p.rect(x + 1, y + 3, 3, 10, steel); p.rect(x + 4, y + 3, 1, 10, steeld)
        elif kind == 'hammer':
            p.rect(x + 2, y, 1, 9, woodl); p.rect(x, y + 9, 5, 4, steeld); p.rect(x, y + 9, 5, 1, steel)
        else:
            for k in range(5):
                p.rect(x + k % 2, y + k * 2, 1, 2, steeld if k % 2 else steel)
    # shelf with things on it
    sx, sy = 361, 57
    p.rect(sx - 3, sy, 28, 2, woodl); p.rect(sx - 3, sy + 2, 28, 1, woodd); p.rect(sx, sy + 3, 1, 4, woodd); p.rect(sx + 21, sy + 3, 1, 4, woodd)
    # forge: brick hearth and hood
    fx = 428
    brick, bricks = c(('#7a4350', '#5a3244'), ('#c07a5c', '#9d5f49'))
    p.poly([(fx + 10, top + 12), (fx + 30, top + 12), (fx + 42, 66), (fx - 2, 66)], brick)
    p.rect(fx - 4, 66, 48, 4, bricks); p.rect(fx - 4, 66, 48, 1, mix(brick, '#ffffff', .25))
    p.rect(fx - 2, 70, 44, FLOOR - 70, brick)
    for r_ in range(16):
        y = top + 13 + r_ * 4
        if y >= FLOOR:
            break
        for x in range(fx - 2 + (r_ % 2) * 4, fx + 42, 8):
            if p.im.getpixel((x, min(y, H - 1)))[:3] == rgb(brick):
                p.rect(x, y, 1, 4, bricks)
        for x in range(fx - 2, fx + 42):
            if p.im.getpixel((x, y))[:3] == rgb(brick):
                p.dot(x, y, bricks)
    p.rect(fx + 4, 73, 30, 17, '#1d1424'); p.rect(fx + 6, 72, 26, 1, '#1d1424')
    p.rect(fx, 90, 38, 3, c('#8d6a72', '#e0c4a8'))
    # floor
    p.rect(x0, FLOOR, W - x0, 2, woodl); p.rect(x0, FLOOR + 2, W - x0, 1, woodd)
    p.rect(0, FLOOR + 1, x0, 9, c('#2a3158', '#cdbfa8')); p.rect(0, FLOOR + 1, x0, 1, c('#59659a', '#efe4cc'))
    p.rect(x0, FLOOR + 3, W - x0, 7, c('#2f2742', '#b9a184'))
    for i in range(0, W, 11):
        p.rect(i + 4, FLOOR + 5, 6, 1, c('#39426f' if i < x0 else '#3b3050', '#b7a88f' if i < x0 else '#a58d70'))

    # workbench with a vice and the finished gauntlet
    p.rect(213, 84, 42, 3, woodl); p.rect(213, 87, 42, 1, woodd); p.rect(216, 88, 3, 13, wood); p.rect(249, 88, 3, 13, wood); p.rect(216, 95, 36, 2, woodd)
    p.rect(240, 79, 9, 5, steeld); p.rect(240, 79, 9, 1, steel); p.rect(249, 80, 4, 1, steel); p.rect(252, 78, 1, 5, steel)
    p.rect(222, 97, 8, 4, c('#8a5a3a', '#a5673f')); p.rect(234, 96, 10, 5, c('#4a5b7a', '#7f93a0')); p.rect(234, 96, 10, 1, steel)
    # crates the armourer stands on
    for y in (85, 93):
        p.rect(277, y, 21, 8, c('#8a5a40', '#b67a4c')); p.rect(277, y, 21, 1, c('#b98058', '#dba873')); p.rect(277, y + 7, 21, 1, c('#5a3a34', '#85552f')); p.rect(279, y + 1, 2, 6, c('#a06c4a', '#c98e5a')); p.rect(294, y + 1, 2, 6, c('#a06c4a', '#c98e5a'))
    # ladder for the polisher
    for a, b, cc in ((337, 332, woodl), (346, 353, wood)):
        p.line([(a, 64), (b, FLOOR - 1)], cc, 2)
    for y in range(70, 100, 7):
        u = (y - 64) / 36
        p.rect(337 - 5 * u + 1, y, 10 + 12 * u, 1, woodl)
    p.rect(333, 62, 17, 2, woodl); p.rect(333, 64, 17, 1, woodd)
    # anvil on a stump
    p.rect(366, 93, 12, 8, wood); p.rect(366, 93, 12, 1, woodl); p.rect(368, 96, 1, 5, woodd); p.rect(373, 95, 1, 6, woodd)
    p.rect(362, 86, 18, 3, steeld); p.rect(362, 86, 18, 1, steel); p.rect(380, 86, 4, 2, steeld); p.rect(368, 89, 8, 2, c('#4a5585', '#7f8f9c')); p.rect(366, 91, 12, 2, steeld)

    # armour on its stand; the left arm is still to come
    tone = {'h': c('#dfe6fb', '#ffffff'), 'm': c('#9aa9d4', '#c9d6e0'), 'd': c('#5f6fa6', '#8fa3b5'), 'k': '#1c1b30', 'B': '#efbf62', 'b': '#b98235'}
    ax, ay = 318, 50
    p.rect(ax - 1, ay + 24, 2, FLOOR - ay - 26, woodd); p.rect(ax - 9, FLOOR - 2, 18, 2, wood); p.rect(ax - 17, ay + 16, 14, 2, wood)
    plume = [(ax, ay + 1), (ax - 2, ay - 5), (ax + 2, ay - 8), (ax + 9, ay - 7), (ax + 13, ay - 1), (ax + 13, ay + 6), (ax + 10, ay + 1), (ax + 5, ay - 1)]
    p.poly(plume, '#b5493f'); p.line([(ax, ay - 1), (ax, ay - 5), (ax + 3, ay - 7), (ax + 8, ay - 6), (ax + 11, ay - 2)], '#e8745a')
    p.sprite(ax - 7, ay + 39 - 0, LEG, tone); p.sprite(ax + 1, ay + 39, LEG, tone)
    p.rect(ax - 3, ay + 12, 6, 3, tone['d'])
    p.sprite(ax + 8, ay + 21, ARM, tone)
    p.sprite(ax - 7, ay + 14 + 0, BREAST, tone)
    p.sprite(ax - 7, ay + 25, SKIRT, tone)
    p.sprite(ax + 5, ay + 14, PAULDRON, tone)
    p.sprite(ax - 6, ay, HELM, tone)

    # light: the fire at night, sun through the open front by day
    if D:
        p.blend(np.clip(1 - np.hypot(xx - (fx + 19), (yy - 82) * 1.15) / 46, 0, .85) * (yy > 60), '#ff9a4a', .28)
    else:
        beam = (yy - (top + 12)) - (xx - 214) * .62
        p.blend(((beam > 0) & (beam < 26) & (xx > x0 + 5) & (xx < 330) & (yy < FLOOR) & (yy > top + 11)) * .5, '#fff3cc', .38)
        p.blend(np.clip(1 - np.hypot(xx - (fx + 19), yy - 82) / 34, 0, .8), '#ffb36b', .3)

    # roof over the front edge
    front = Px(W, H)
    rl, rm, rd = c(('#7884b6', '#4c5688', '#39406d'), ('#b9c6cc', '#7f93a0', '#647886'))
    front.poly([(x0 - 14, top), (x0 - 4, top - 13), (W, top - 13), (W, top)], rm)
    for x in range(x0 - 12, W, 6):
        front.line([(x, top - 1), (x + 8 if x < x0 - 6 else x + 2, top - 12)], rd)
    front.rect(x0 - 5, top - 14, W, 2, rl); front.rect(x0 - 15, top, W, 3, rl); front.rect(x0 - 15, top + 3, W, 1, rd)
    # shop sign
    front.rect(221, top + 4, 1, 3, '#2b2230'); front.rect(233, top + 4, 1, 3, '#2b2230'); front.rect(219, top + 7, 17, 13, c('#2b2145', '#3a2a38')); front.rect(220, top + 8, 15, 11, '#c4573f')
    front.sprite(224, top + 10, HAMMER_SIGN, {'s': '#fff1cf', 'w': '#fff1cf'})

    spark = np.random.default_rng(12)
    sparks = [(spark.random() * 2.6 - 2.1, -1.2 - spark.random() * 2.0, spark.random()) for _ in range(12)]
    embers = [(spark.random(), spark.random(), spark.random()) for _ in range(14)]
    N, frames = 96, []
    for f in range(N):
        t = f / N
        q = p.copy()
        if st:
            st(q, t)
        else:
            birds(q, t, f, [(150, 22), (161, 27), (170, 21)])

        # the black cat works the bellows; every landing feeds the fire
        beat = f % 24
        air = 5 <= beat < 15
        lift = int(round(9 * math.sin(math.pi * (beat - 5) / 10))) if air else 0
        press = 3 if beat < 5 else 0 if beat < 20 else 1
        gust = max(0, 1 - beat / 11) if beat < 11 else 0
        bx = 404
        q.rect(bx, 97, 26, 2, c('#d3a06c', '#8f5f40')); q.rect(bx + 25, 95, 4, 2, steeld)
        for k in range(9 - press * 2):
            q.rect(bx + 2 + (k % 2), 96 - k, 21 - (k % 2) * 2, 1, c('#8a4a44', '#a0583f') if k % 2 else c('#c07a5a', '#c47a55'))
        by = 97 - (9 - press * 2) - 1
        q.rect(bx, by, 25, 2, c('#d3a06c', '#b98458')); q.rect(bx, by + 1, 25, 1, c('#8f6250', '#8f5f40'))
        cat = JUMP[0] if air else JUMP[1]
        q.sprite(bx + 7, by - len(cat) - lift, cat, COATS['black'])

        # fire
        for k in range(26):
            cx = fx + 6 + k
            base = 5 + 5 * math.sin(math.pi * k / 25) * (1 + gust * .6)
            hgt = base + math.sin(2 * math.pi * (t * 12 + k * .23)) * 2 + math.sin(2 * math.pi * (t * 20 + k * .61)) * 1.6 + gust * 3
            hgt = max(2, min(15, hgt))
            for j in range(int(hgt)):
                u = j / hgt
                q.dot(cx, 89 - j, '#fff3b0' if u < .25 else '#ffc34d' if u < .5 else '#ff8a34' if u < .8 else '#d9482f')
            q.dot(cx, 89, '#ffe08a' if hash1(k + f // 3, 4) > .5 else '#e8602f')
        for a, b, k in embers:
            u = (t * (3 if k > .5 else 2) + a) % 1
            if u < .55 + gust * .3:
                q.dot(fx + 10 + b * 18 + math.sin(u * 9 + k * 6) * 2, 74 - u * 34, '#ffd27a' if u < .3 else '#ff8a4a')

        # a cup edges along the shelf until it is off the shelf
        push = 0 if f < 16 else 3 if f < 34 else 6 if f < 52 else 9
        mug_x = sx + 16 + push
        fall = max(0, f - 53)
        reach = f in (15, 16, 17, 33, 34, 35, 51, 52, 53)
        coat = COATS['brown']
        rows = SIT if f % 40 not in (8, 9) else [r.replace('e', 'b') for r in SIT]
        q.sprite(sx + 1, sy - 13, rows, coat)
        q.rect(sx + 8, sy - 6, (mug_x - sx - 8) if reach else 3, 2, coat['a'])
        if reach:
            q.rect(mug_x - 2, sy - 6, 2, 2, coat['w'])
        mug_y = sy - 5 + (.45 * fall * fall)
        if mug_y < FLOOR - 6:
            q.rect(mug_x, mug_y, 5, 5, '#4a86b0'); q.rect(mug_x, mug_y, 5, 1, '#a9d4ee'); q.rect(mug_x + 5, mug_y + 1, 1, 3, '#4a86b0')
        elif fall < 40:
            d = fall - 14
            for k, (ox, sh) in enumerate(((-4, 1), (0, 2), (4, 1), (7, 1))):
                q.rect(mug_x + ox + (ox * .1 * min(d, 4)), FLOOR - 1 - max(0, 3 - abs(d - 3)) * (k % 2), 2, sh, '#4a86b0' if k % 2 else '#a9d4ee')
            if d < 4:
                q.rect(mug_x - 5 - d, FLOOR - 3 - d, 2, 1, '#eef4fb'); q.rect(mug_x + 7 + d, FLOOR - 4 - d, 2, 1, '#eef4fb')

        # asleep in a helmet on the bench; one loud blow gets a look
        awake = 40 <= f < 50
        q.sprite(219, 73, PEEK[1 if awake else 0], COATS['grey'])
        for j, (a, b) in enumerate(((0, 12), (0, 12), (1, 10), (1, 10), (2, 8), (3, 6))):
            q.rect(217 + a, 78 + j, b, 1, tone['m'] if j else '#efbf62'); q.dot(217 + a, 78 + j, tone['h']); q.dot(217 + a + b - 1, 78 + j, tone['d'])
        if not awake:
            for k in range(2):
                u = (t * 2 + k / 2) % 1
                if u < .8:
                    zx, zy, z = 229 + u * 8, 71 - u * 13, 3 if u < .4 else 4
                    zc = c('#cdd6f0', '#7a5a48')
                    q.rect(zx, zy, z, 1, zc); q.rect(zx, zy + z - 1, z, 1, zc)
                    for j in range(z):
                        q.dot(zx + z - 1 - j, zy + j, zc)
        q.sprite(233, 79, ["hmmdd", "BBBBb", "hmmdd", "hmmmd", "d.d.d"], tone)

        # washing on the anvil, with a break now and then
        lk = 365, 86 - 13
        q.sprite(*lk, LICK[(f // 5) % 2] if f < 60 else SIT if f not in (74, 75) else [r.replace('e', 'b') for r in SIT], COATS['cream'])

        # passes up a spanner
        up = 1 if (f // 12) % 2 else 0
        q.sprite(261, FLOOR - 14, STAND, COATS['ginger'])
        q.sprite(270, FLOOR - 17 - up, SPANNER, {'s': steel})
        q.rect(270, FLOOR - 9 - up, 3, 2, COATS['ginger']['a'])

        # polishes the helmet from the ladder
        rub = [0, 1, 2, 1][(f // 3) % 4]
        q.sprite(330, 48, STAND, COATS['white'], flip=True)
        q.rect(326, 53 + rub, 6, 2, COATS['white']['a']); q.rect(323, 51 + rub, 4, 5, '#f7e9a8'); q.rect(323, 55 + rub, 4, 1, '#d9b85e')
        if f % 32 in (6, 7, 8, 9):
            g = [1, 2, 2, 1][f % 32 - 6]
            q.rect(ax - 3 - g, ay + 3, g * 2 + 1, 1, '#ffffff'); q.rect(ax - 3, ay + 3 - g, 1, g * 2 + 1, '#ffffff')

        # the armourer: raise, hold, strike, bounce
        k = f % 16
        mx, my = 281, 85 - len(MAN)
        hit = f < 80
        if not hit:
            k = 15
        pose = 0 if k < 2 else 1 if k < 4 else 2 if k < 8 else 1 if k == 8 else 3 if k < 11 else 4
        sleeve, skin, shaft = MAN_COLOURS['s'], MAN_COLOURS['f'], '#b07a4c'
        # one hand holds the plate steady with tongs
        q.line([(mx + 9, my + 13), (mx + 14, my + 17)], sleeve, 3); q.rect(mx + 14, my + 16, 5, 2, skin); q.rect(mx + 18, my + 15, 3, 4, skin)
        q.line([(mx + 21, my + 15), (ax - 8, ay + 20)], steel); q.line([(mx + 21, my + 17), (ax - 8, ay + 22)], steeld)
        q.sprite(mx, my, MAN, MAN_COLOURS)
        if not hit and f % 8 < 4:
            q.rect(mx + 5, my + 4, 1, 1, skin); q.rect(mx + 8, my + 4, 1, 1, skin)
        sh = (mx + 4, my + 12)
        elbow, hand, head, flat = [((mx + 7, my + 15), (mx + 12, my + 12), (mx + 17, my + 5), 0),
                                   ((mx + 8, my + 9), (mx + 12, my + 5), (mx + 16, my - 3), 0),
                                   ((mx + 2, my + 7), (mx + 1, my + 1), (mx - 4, my - 6), 0),
                                   ((mx + 8, my + 12), (mx + 13, my + 10), (mx + 21, my + 9), 1),
                                   ((mx + 8, my + 13), (mx + 12, my + 11), (mx + 18, my + 5), 0)][pose]
        q.line([sh, elbow], sleeve, 4); q.line([elbow, hand], skin, 3)
        q.line([hand, head], shaft, 2)
        if flat:
            q.rect(head[0] - 2, head[1] - 4, 4, 8, steeld); q.rect(head[0] - 2, head[1] - 4, 1, 8, steel)
        else:
            q.rect(head[0] - 3, head[1] - 2, 8, 4, steeld); q.rect(head[0] - 3, head[1] - 2, 8, 1, steel)
        q.rect(hand[0] - 1, hand[1] - 1, 3, 3, skin)
        # the shoulder plate he is shaping, hot from the forge
        heat = max(0, 1 - (k - 9) / 7) if hit and k >= 9 else 0
        hot = {'h': mix(tone['h'], '#ffe9a8', heat), 'm': mix(tone['m'], '#ff9a4a', heat), 'd': mix(tone['d'], '#c4482f', heat), 'B': tone['B'], 'b': tone['b']}
        q.sprite(ax - 13, ay + 14, PAULDRON, hot)
        if hit and 9 <= k < 15:
            n = k - 9
            if n == 0:
                q.rect(ax - 17, ay + 15, 5, 5, '#fff8d8'); q.rect(ax - 19, ay + 17, 9, 1, '#fff8d8'); q.rect(ax - 15, ay + 13, 1, 9, '#fff8d8')
            for vx, vy, r in sparks:
                s = n + .6
                if n < 3 + r * 3:
                    q.dot(ax - 15 + vx * s, ay + 17 + vy * s + .42 * s * s, '#fff3b0' if n < 2 else '#ffb347' if n < 4 else '#e8602f')

        # carries a nut over, goes back for another
        go = f / 40 if f < 40 else 1 if f < 48 else 1 - (f - 48) / 40 if f < 88 else 0
        x = 372 - go * 82
        moving = 0 < go < 1
        left = f < 48
        q.sprite(x, 98, WALK[(f // 3) % 2 if moving else 1], {**COATS['grey'], 'a': '#d9d3c4', 'b': '#c4703a'}, flip=left)
        if f < 44:
            q.rect(x + 2, 103, 4, 3, '#e9b45a'); q.rect(x + 3, 104, 2, 1, '#5a3a24')
        q.rect(287, 105, 11, 5, c('#7a5236', '#a5673f')); q.rect(287, 105, 11, 1, c('#a5744c', '#d3a06c'))
        for i in range(4):
            q.rect(288 + i * 2 + (i == 3), 104 - (i % 2), 2, 1, '#e9b45a')

        q.paste(front)
        for k, x in enumerate((268, 338, 386)):
            o = round(math.sin(2 * math.pi * (t * 2 + k * .3)) * .8)
            lantern(q, x, top + 8, o, D)
        frames.append(q)
    return frames, 100
