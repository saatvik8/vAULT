"""Behind the Tools title: in a workshop in the forest, a man finishes a suit of sci-fi armour
with a crew of cats. Some of them help. The rest are being cats."""
import math
import numpy as np
from px import *
import suits
from banners import W, H, SKY, stars, birds, lantern
from cats import COATS, STAND, WALK, SIT, LICK, PEEK, JUMP
from forest import fir, far_firs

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

SPANNER = ["s.s", "s.s", "sss", ".s.", ".s.", ".s.", ".s.", "sss"]
HAMMER_SIGN = [".sssss.", ".sssss.", ".sssss.", "...w...", "...w...", "...w...", "...w...", "...w..."]


def tools(theme, suit='explorer'):
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    p = Px(W, H)
    yy, xx = np.mgrid[0:H, 0:W]

    # the forest: haze between the rows, darker towards us
    p.sky(0, 100, c(['#0f1a38', '#142347', '#1b3056', '#254264', '#34566f'], ['#cfe7ea', '#d9ecdf', '#e6f0d6', '#f3f2d2', '#fbf1cf']))
    st = stars(p, 46, 30, 5) if D else None
    if D:
        p.blend(np.clip(1 - np.hypot(xx - 330, (yy - 62) * 1.3) / 96, 0, .8), '#5d8798', .3)
    else:
        p.blend(np.clip(1 - np.hypot(xx - 318, (yy - 44) * 1.2) / 110, 0, .9), '#fffbe0', .5)
    far_firs(p, 88, 74, 15, c('#1c3254', '#c3d9bd'), 41)
    p.blend(np.clip((yy - 40) / 60, 0, .7), c('#355a72', '#eef0d2'), .3)
    far_firs(p, 94, 70, 21, c('#172a4a', '#9dbd9c'), 47)
    p.blend(np.clip((yy - 52) / 56, 0, .7), c('#2c4e66', '#e3ebc6'), .3)
    near = c(['#0b1530', '#0f1f3c', '#15304a', '#1f4458', '#2f5f68', '#4c8480'], ['#23483c', '#2f5d44', '#44774b', '#669353', '#97b660', '#cdd67c'])
    r = np.random.default_rng(14)
    for tx, foot, h, w in ((-4, 104, 92, 44), (62, 101, 74, 34), (104, 103, 88, 40), (150, 100, 66, 30), (190, 104, 96, 42), (226, 99, 82, 34), (264, 100, 96, 40), (300, 98, 78, 30), (341, 100, 98, 46), (381, 99, 80, 36), (424, 100, 90, 38)):
        fir(p, tx, foot, h, w, near, int(tx) + 60, light=1 if tx < 318 else -1, trunk=c('#1d1a33', '#5a4030'))
    if not D:       # morning light slants in between the trunks
        for a, w in ((40, 16), (128, 22), (236, 18), (300, 26), (400, 20)):
            u = xx - a - (yy - 20) * .55
            p.blend(((u > 0) & (u < w) & (yy < 96)) * .5, '#fff8d4', .34)
    # undergrowth
    p.ridge(lambda x: 95 + wave(x, 16, 21) * 2.4 + wave(x, 5, 22) * 1.6, c('#10233a', '#4f7f45'))
    for i in range(330):
        a = r.random() * W; b = 93 + r.random() * 8; cc = near[2 + int(r.random() * 4)]
        p.rect(a, b, 1 + r.random() * 2, 1, cc); p.dot(a, b - 1, cc)

    # the workshop, open at the front and at the back
    x0, top = 206, 25
    wood, woodl, woodd = c(('#6b4540', '#8f6250', '#472e38'), ('#8f5f40', '#b98458', '#6a4431'))
    wall, walld = c(('#4a3548', '#38283c'), ('#c99a68', '#a97c50'))
    p.rect(x0, 84, W - x0, FLOOR - 84, wall); p.rect(x0, 83, W - x0, 2, woodl); p.rect(x0, 85, W - x0, 1, woodd)
    for x in range(x0 + 8, W, 9):
        p.rect(x, 86, 1, FLOOR - 86, walld)
    if D:
        for lx in (268, 338, 386):
            p.blend(np.clip(1 - np.hypot(xx - lx, (yy - 42) * 1.1) / 36, 0, .8) * (xx >= x0) * (yy > top), '#ffd98a', .1)
        p.blend(np.clip(1 - np.hypot(xx - 447, (yy - 82) * 1.1) / 80, 0, .9) * (xx >= x0) * (yy > top), '#ff9a4a', .13)
    p.rect(x0, top + 7, W - x0, 4, wood); p.rect(x0, top + 7, W - x0, 1, woodl); p.rect(x0, top + 11, W - x0, 1, c('#2c2136', '#7a5236'))
    for x in (x0, 392, 474):
        p.rect(x, top, 5, FLOOR - top, wood); p.rect(x, top, 1, FLOOR - top, woodl); p.rect(x + 4, top, 1, FLOOR - top, woodd)
        for s_ in (-1, 1):
            if x + s_ * 9 > x0 - 4:
                p.line([(x + 2, top + 21), (x + 2 + s_ * 10, top + 11)], wood, 2)
    # the plan of the suit, on a screen hung from the beam
    pal = suits.shade(suits.SUITS[suit], D)
    coats = {**COATS, 'black': dict(a='#5a5878', b='#3a3856', w='#f3ead6', p='#e88a80', e='#ffd24a')} if D else COATS
    ink = suits.SUITS[suit]['G']
    for a in (267, 283):
        p.rect(a, top + 11, 1, 9, c('#2b2145', '#5a4030'))
    p.rect(263, 45, 24, 27, '#1a2234'); p.rect(263, 45, 24, 1, '#4a566e'); p.rect(263, 45, 1, 27, '#4a566e'); p.rect(265, 47, 20, 23, mix('#101a2c', ink, .14))
    p.sprite(269, 49, suits.PLAN[suit], {'#': ink})
    p.rect(267, 66, 7, 1, mix('#101a2c', ink, .55)); p.rect(276, 66, 6, 1, mix('#101a2c', ink, .55)); p.rect(267, 68, 11, 1, mix('#101a2c', ink, .55))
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
    # shelf on ropes
    sx, sy = 361, 57
    for a in (sx, sx + 21):
        p.rect(a, top + 11, 1, sy - top - 11, c('#8d7a96', '#a9875c'))
    p.rect(sx - 3, sy, 28, 2, woodl); p.rect(sx - 3, sy + 2, 28, 1, woodd)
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
    p.rect(0, FLOOR + 1, x0, 9, c('#16294a', '#86a65a')); p.rect(0, FLOOR + 1, x0, 1, c('#2c5560', '#c3cf78'))
    p.rect(x0, FLOOR + 3, W - x0, 7, c('#2f2742', '#b9a184'))
    for i in range(0, W, 11):
        if i > x0:
            p.rect(i + 4, FLOOR + 5, 6, 1, c('#3b3050', '#a58d70'))
    grass(p, 0, x0 - 2, FLOOR + 2, 7, near[1:5], 33, every=.9)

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

    # the suit, plugged in; one shoulder is still to come
    ax = 318
    if suit != 'mech':
        p.rect(ax - 1, FLOOR - 60, 2, 60, c('#3a3f5c', '#5f6b78')); p.rect(ax - 1, top + 11, 1, 20, c('#3a3f5c', '#5f6b78'))
        p.rect(ax - 12, FLOOR - 2, 24, 2, c('#4a5070', '#7f8b98')); p.rect(ax - 12, FLOOR - 2, 24, 1, c('#6d759c', '#b3bec8'))
    cable = c('#1d1a33', '#3a3f4c')
    p.line([(ax + 2, top + 12), (ax + 9, top + 18), (ax + 11, top + 26), (ax + 6, top + 34)], cable)
    kit = suits.body(p, suit, ax, FLOOR - (0 if suit == 'mech' else 2), pal)
    lit = np.array(p.im)
    lamps = np.argwhere((lit[..., :3] == np.array(rgb(ink))).all(2) & (xx > ax - 28) & (xx < ax + 28) & (yy > 34))

    # light from the forge
    if D:
        p.blend(np.clip(1 - np.hypot(xx - (fx + 19), (yy - 82) * 1.15) / 46, 0, .85) * (yy > 60), '#ff9a4a', .28)
    else:
        p.blend(np.clip(1 - np.hypot(xx - (fx + 19), yy - 82) / 34, 0, .8), '#ffb36b', .3)

    # roof over the front edge
    front = Px(W, H)
    rl, rm, rd = c(('#6d6a94', '#47446c', '#343154'), ('#c39a6c', '#94694a', '#734e38'))
    front.poly([(x0 - 14, top), (x0 - 4, top - 13), (W, top - 13), (W, top)], rm)
    for x in range(x0 - 12, W, 6):
        front.line([(x, top - 1), (x + 8 if x < x0 - 6 else x + 2, top - 12)], rd)
    front.rect(x0 - 5, top - 14, W, 2, rl); front.rect(x0 - 15, top, W, 3, rl); front.rect(x0 - 15, top + 3, W, 1, rd)
    # moss
    for k in range(64):
        a = x0 + hash1(k, 61) * (W - x0); b = top - 11 + hash1(k, 62) ** 2 * 9
        front.rect(a, b, 2 + hash1(k, 63) * 5, 1, near[2 + int(hash1(k, 64) * 3)])
    # shop sign
    front.rect(221, top + 4, 1, 3, '#2b2230'); front.rect(233, top + 4, 1, 3, '#2b2230'); front.rect(219, top + 7, 17, 13, c('#2b2145', '#3a2a38')); front.rect(220, top + 8, 15, 11, '#c4573f')
    front.sprite(224, top + 10, HAMMER_SIGN, {'s': '#fff1cf', 'w': '#fff1cf'})

    spark = np.random.default_rng(12)
    sparks = [(spark.random() * 2.6 - 2.1, -1.2 - spark.random() * 2.0, spark.random()) for _ in range(12)]
    embers = [(spark.random(), spark.random(), spark.random()) for _ in range(14)]
    px_, py_ = kit['at']
    N, frames = 96, []
    for f in range(N):
        t = f / N
        q = p.copy()
        if st:
            st(q, t)
        else:
            birds(q, t, f, [(150, 22), (161, 27), (170, 21)], '#4f6f68')

        # fireflies among the trees
        if D:
            for k in range(13):
                a = 2 * math.pi * (t * (1 + k % 2) + hash1(k, 71))
                x = 14 + hash1(k, 72) * 176 + math.sin(a) * 9; y = 62 + hash1(k, 73) * 36 + math.sin(a * 2 + k) * 4
                on = math.sin(2 * math.pi * (t * 3 + hash1(k, 74)))
                if on > -.2:
                    q.dot(x, y, '#fff3a8' if on > .5 else '#a9c46a')

        # the suit's lights breathe, and a line runs down the plan
        glow = .5 + .5 * math.sin(2 * math.pi * t * 4)
        cc = mix(ink, '#ffffff', .22 * glow) if glow > .3 else mix(ink, pal['k'], .22)
        for b, a in lamps:
            q.dot(a, b, cc)
        q.rect(265, 47 + (f // 2) % 23, 20, 1, mix('#101a2c', ink, .5))
        q.sprite(269, 49, suits.PLAN[suit], {'#': ink})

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
        q.sprite(bx + 7, by - len(cat) - lift, cat, coats['black'])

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
            q.rect(217 + a, 78 + j, b, 1, pal['m'] if j != 1 else ink); q.dot(217 + a, 78 + j, pal['h']); q.dot(217 + a + b - 1, 78 + j, pal['d'])
        if not awake:
            for k in range(2):
                u = (t * 2 + k / 2) % 1
                if u < .8:
                    zx, zy, z = 229 + u * 8, 71 - u * 13, 3 if u < .4 else 4
                    zc = c('#cdd6f0', '#7a5a48')
                    q.rect(zx, zy, z, 1, zc); q.rect(zx, zy + z - 1, z, 1, zc)
                    for j in range(z):
                        q.dot(zx + z - 1 - j, zy + j, zc)
        q.sprite(233, 79, ["hmmdd", "GGGGG", "hmmdd", "hmmmd", "k.k.k"], pal)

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
            gx, gy = kit['visor']
            q.rect(gx - g, gy, g * 2 + 1, 1, '#ffffff'); q.rect(gx, gy - g, 1, g * 2 + 1, '#ffffff')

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
        q.line([(mx + 21, my + 15), (px_ + 4, py_ + 6)], steel); q.line([(mx + 21, my + 17), (px_ + 4, py_ + 8)], steeld)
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
        hot = {**pal, 'h': mix(pal['h'], '#ffe9a8', heat), 'm': mix(pal['m'], '#ff9a4a', heat), 'd': mix(pal['d'], '#c4482f', heat)}
        q.sprite(px_, py_, kit['plate'], hot)
        if hit and 9 <= k < 15:
            n = k - 9
            if n == 0:
                q.rect(px_ - 4, py_ + 1, 5, 5, '#fff8d8'); q.rect(px_ - 6, py_ + 3, 9, 1, '#fff8d8'); q.rect(px_ - 2, py_ - 1, 1, 9, '#fff8d8')
            for vx, vy, r in sparks:
                s = n + .6
                if n < 3 + r * 3:
                    q.dot(px_ - 2 + vx * s, py_ + 3 + vy * s + .42 * s * s, '#fff3b0' if n < 2 else '#ffb347' if n < 4 else '#e8602f')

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
