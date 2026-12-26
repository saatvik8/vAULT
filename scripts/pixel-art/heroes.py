"""The two Today heroes: a mountain town at dusk (dark) and an oak at sunrise (light)."""
import math
import numpy as np
from px import *

W, H = 480, 270

WALK = [
    ["..hh..", ".hhhh.", ".ffhh.", "..ff..", ".jjjb.", "jjjjbb", "jjjjbb", "jjjjbb", ".jjjb.", ".jjj..", ".ppp..", ".p.pp.", "pp..p.", "p...pp"],
    ["......", "..hh..", ".hhhh.", ".ffhh.", "..ff..", ".jjjb.", "jjjjbb", "jjjjbb", "jjjjbb", ".jjjb.", ".jjj..", ".ppp..", ".pp...", ".pp..."],
]


def pine(p, x, y, h, c, snow=None, seed=1):
    for k in range(h):
        u = k / h
        half = (u * h * .30) * (.55 + .45 * ((k % 5) / 4)) + .5
        p.rect(round(x - half), y - h + k, max(1, round(half * 2)), 1, c)
        if snow and k % 5 == 3 and k > 2:
            for i in range(int(half * 2)):
                if hash1(i + k * 31, seed) > .4:
                    p.dot(x - half + i, y - h + k, snow)


def pole(p, x, top, foot, c, arms=((4, 9), (10, 7))):
    p.rect(x, top, 2, foot - top, c)
    for dy, half in arms:
        p.rect(x - half, top + dy, half * 2 + 2, 1, c)
        for k in (-half, -half // 2, half // 2 + 1, half + 1):
            p.rect(x + k, top + dy - 2, 1, 2, c)


def wire(p, x0, y0, x1, y1, sag, c):
    pts = []
    for x in range(min(x0, x1), max(x0, x1) + 1):
        u = (x - x0) / (x1 - x0)
        pts.append((x, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)))
    p.line(pts, c)


# The vAult mark, >_, as it hangs over the shop door.
MARK = ["###....", ".###...", "..###..", "...###.", "....###", "...###.", "..###..", ".###...", "###...."]


def shop(p, x, y, w):
    """A small corner shop, lit from inside. y is the ground line."""
    top = y - 50
    # building shell, roof with snow, plain two-colour sign band
    p.rect(x, top + 8, w, 42, '#39406a')
    p.rect(x - 3, top + 3, w + 6, 6, '#525b8a')
    p.rect(x - 3, top + 1, w + 6, 2, '#c3cbe6')
    for i in range(x - 3, x + w + 3):
        if hash1(i, 5) > .55:
            p.dot(i, top, '#d9e0f4')
        if hash1(i // 3, 8) > .7:
            p.dot(i, top + 3, '#c3cbe6')
    p.rect(x, top + 9, w, 9, '#f3e6cf')
    p.rect(x, top + 10, w, 7, '#7d4a74')
    for i in range(9, w // 2 - 16, 9):
        p.rect(x + w // 2 - 14 - i, top + 13, 2, 1, '#f3e6cf'); p.rect(x + w // 2 + 12 + i, top + 13, 2, 1, '#f3e6cf')
    # signboard: just the mark, standing still
    sx, sy = x + w // 2 - 13, top + 5
    p.rect(sx - 1, sy - 1, 28, 15, '#c3cbe6'); p.rect(sx, sy, 26, 13, '#12152c')
    p.sprite(sx + 5, sy + 2, MARK, {'#': '#fff6e2'}); p.rect(sx + 13, sy + 9, 8, 2, '#ff7a33')
    p.rect(x, top + 18, w, 1, '#22284a')
    # windows
    gy, gh = top + 20, 28
    p.rect(x + 3, gy, w - 6, gh, '#ffe2a3')
    p.rect(x + 3, gy, w - 6, 3, '#fff7dc')
    p.rect(x + 3, gy + 3, w - 6, 5, '#ffeebf')
    goods = ['#d9573f', '#3f8f7a', '#f0a53c', '#4a72b0', '#f7f0dc', '#b5487a', '#7fae4a']
    for row in range(3):
        sy = gy + 10 + row * 6
        for i in range(x + 5, x + w - 6):
            if hash1(i // 2 + row * 97, 12) > .18:
                hh = 2 + int(hash1(i // 2 + row * 97, 13) * 2.6)
                p.rect(i, sy + 4 - hh, 1, hh, goods[int(hash1(i // 2 + row * 97, 14) * 7)])
        p.rect(x + 4, sy + 4, w - 8, 1, '#b97f45')
    # counter and clerk on the right
    cx = x + w - 38
    p.rect(cx, gy + 3, 32, gh - 3, '#ffe9b4')
    p.rect(cx + 2, gy + 5, 12, 5, '#7a4a35'); p.rect(cx + 17, gy + 5, 12, 5, '#e07a4f')
    p.rect(cx + 3, gy + 6, 3, 1, '#ffe2a3'); p.rect(cx + 8, gy + 7, 4, 1, '#ffe2a3'); p.rect(cx + 19, gy + 7, 7, 1, '#ffe2a3')
    p.rect(cx + 12, gy + 12, 5, 2, '#2f8f8a'); p.rect(cx + 12, gy + 14, 5, 4, '#f0c096'); p.rect(cx + 11, gy + 18, 7, 5, '#2f8f8a')
    p.rect(cx + 1, gy + 22, 31, 6, '#a5673f'); p.rect(cx, gy + 21, 33, 1, '#d99a5e'); p.rect(cx + 22, gy + 16, 6, 5, '#4a5078')
    # doors and mullions
    dx = x + w // 2 - 14
    p.rect(dx, gy, 28, gh, '#ffedba')
    p.rect(dx + 3, gy + 13, 9, 9, '#f7c766'); p.rect(dx + 16, gy + 13, 9, 9, '#f7c766')
    for mx in [x + 2, x + 24, x + 46, dx - 1, dx + 13, dx + 14, dx + 28, cx - 1, x + w - 4]:
        p.rect(mx, gy, 2, gh, '#4b5280')
    p.rect(x + 2, gy - 1, w - 4, 1, '#4b5280')
    p.rect(x, y - 2, w, 2, '#262c50')
    # posters
    for i, c in enumerate(['#e07a4f', '#f7f0dc', '#2f8f8a']):
        p.rect(x + 6 + i * 12, gy + 20, 9, 7, c); p.rect(x + 8 + i * 12, gy + 22, 5, 1, '#3a3350')


def mountain(p):
    volcano(p, 322, 74, 206, 236, ['#cdd6f0', '#98a4cf', '#6877aa', '#4a5585', '#384270', '#2c3560'], 7, snow=.46, light=-1, flat=7)


def dusk():
    p = Px(W, H)
    p.sky(0, 200, ['#111938', '#18224a', '#212e5c', '#2f3d6e', '#46507f', '#646290', '#8b7698', '#b98c94', '#dfa58e'])
    rng = np.random.default_rng(4)
    stars = [(int(rng.random() * W), int(rng.random() ** 1.3 * 118), rng.random()) for _ in range(120)]
    # thin evening cloud streaks
    for cx, cy, ln in [(96, 150, 70), (150, 156, 46), (455, 128, 44), (430, 134, 30), (30, 166, 40)]:
        for k in range(3):
            l = ln * (1 - k * .28)
            p.rect(cx - l / 2 + k * 5, cy + k, l, 1, ['#8b7698', '#a98598', '#c89996'][k])
    mountain(p)
    # haze where the mountain meets the town
    yy = np.mgrid[0:H, 0:W][0]
    p.blend(np.clip((yy - 160) / 52, 0, .85) * (yy < 208), '#7d6f9a', .55)
    # hills, forest edge and houses
    p.ridge(lambda x: 190 + wave(x, 70, 3) * 6 + wave(x, 17, 4) * 2, '#2b3160')
    p.ridge(lambda x: 197 + wave(x, 40, 5) * 4 + wave(x, 5, 6) * 2.4, '#20264e')
    for i in range(70):
        x = int(hash1(i, 40) * W)
        pine(p, x, 210, 11 + int(hash1(i, 41) * 13), '#1b2146', None)

    def house(x, y, w, h, wall, roof, lit):
        p.rect(x, y - h, w, h, wall)
        p.poly([(x - 4, y - h), (x + 3, y - h - 7), (x + w - 3, y - h - 7), (x + w + 3, y - h)], roof)
        p.line([(x + 2, y - h - 7), (x + w - 3, y - h - 7)], '#c3cbe6'); p.line([(x - 1, y - h - 4), (x + w, y - h - 4)], '#9aa5cf')
        for lx in lit:
            p.rect(x + lx, y - h + 4, 5, 5, '#ffc86e'); p.rect(x + lx + 2, y - h + 4, 1, 5, '#8f5a48')
    house(16, 222, 46, 19, '#303866', '#7d89b8', (6, 28))
    house(76, 218, 32, 15, '#2b3260', '#6877aa', (18,))
    house(126, 223, 52, 21, '#343c6c', '#8a96c4', (8, 34))
    house(440, 222, 50, 22, '#303866', '#7d89b8', (7, 22))
    # snowy ground
    p.rect(0, 222, W, H - 222, '#59659a')
    p.sky(222, H, ['#7884b6', '#6370a4', '#4d598e', '#3a4478'])
    for i in range(240):
        x, y = hash1(i, 60) * W, 226 + hash1(i, 61) * 44
        p.rect(x, y, 2 + hash1(i, 62) * 7, 1, ['#8d99c8', '#55619a', '#a3aed8'][int(hash1(i, 63) * 3)])
    # hedge with snow along the lot
    for x in range(0, W):
        if 226 < x < 424:
            continue
        hh = 9 + wave(x, 9, 70) * 3
        p.rect(x, 226 - hh, 1, hh + 1, '#1d2347')
        p.rect(x, 226 - hh, 1, 2 + int(hash1(x, 71) * 2), '#aab5dc')
        if hash1(x, 72) > .6:
            p.dot(x, 226 - hh + 4 + hash1(x, 73) * 4, '#5d6aa0')
    for x, h in [(206, 44), (214, 30), (196, 27), (432, 50), (446, 36), (468, 42)]:
        pine(p, x, 228, h, '#161c3e', '#9aa6d2', x)
    shop(p, 236, 232, 184)
    # vending machine and bicycle outside the shop
    p.rect(222, 209, 12, 23, '#d9573f'); p.rect(224, 211, 8, 11, '#fff3cf'); p.rect(224, 224, 8, 2, '#7a2f35'); p.rect(222, 208, 12, 1, '#dfe5f6')
    for k in range(6):
        p.rect(225 + (k % 3) * 2, 212 + (k // 3) * 5, 1, 3, ['#3f8f7a', '#4a72b0', '#f0a53c'][k % 3])
    # warm light on the snow
    a = np.array(p.im)
    yy, xx = np.mgrid[0:H, 0:W]
    for (x0, x1, st) in [(240, 416, 1.0)]:
        depth = (yy - 232) / 30
        m = (yy >= 232) & (depth < 1) & (xx > x0 - (yy - 232) * .9) & (xx < x1 + (yy - 232) * .9)
        v = np.where(m, (1 - depth) * .95, 0)
        p.blend(v, '#ffc27a', .62); p.blend(v - .45, '#ffe6b0', .5)
    for mx in [259, 282, 313, 327, 341, 380]:
        for k in range(16):
            x = mx + (mx - 328) * k / 60
            if (k + mx) % 2:
                p.dot(x, 233 + k, '#8f7a9c')
    p.rect(236, 232, 184, 1, '#3a4478')
    # poles and wires
    ink = '#141a3a'
    pole(p, 112, 118, 226, ink); pole(p, 452, 108, 226, ink)
    for dy in (4, 10):
        wire(p, 112, 118 + dy, 452, 108 + dy, 16, ink); wire(p, -90, 124 + dy, 112, 118 + dy, 12, ink); wire(p, 452, 108 + dy, 640, 116 + dy, 10, ink)
    base = p
    flakes = [(rng.random() * W, rng.random() * H, 1 + int(rng.random() * 2), rng.random()) for _ in range(80)]
    N = 72
    frames = []
    for f in range(N):
        t = f / N
        q = base.copy()
        for x, y, r in stars:
            if q.im.getpixel((x, y))[2] > 150 or (322 - 90 < x < 322 + 90 and y > 70):
                continue
            tw = math.sin(2 * math.pi * (t * 2 + r * 9))
            q.dot(x, y, '#f4f1ff' if r > .82 and tw > -.3 else '#a9b3dc' if r > .5 or tw > .6 else '#5c689c')
            if r > .95 and tw > .2:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q.dot(x + dx, y + dy, '#7f8bc0')
        # someone leaves the shop and heads home
        px = 326 + f * (160 / N)
        fr = WALK[(f // 3) % 2]
        q.sprite(int(px), 224, fr, {'h': '#1a1c36', 'f': '#d8a184', 'j': '#23284c', 'b': '#a5503f', 'p': '#14172f'}, flip=True)
        q.rect(int(px) - 1, 238, 9, 1, '#4d4b78')
        for x, y, s, r in flakes:
            yy_ = (y + t * H * s) % H
            xx_ = (x + math.sin(2 * math.pi * (t * s + r)) * 5 + t * 0) % W
            q.dot(xx_, yy_, '#eef1ff' if r > .4 else '#aeb9e2')
        # one shop light with a tired tube
        if f in (31, 33, 34):
            q.rect(262, 202, 19, 3, '#ffeebf')
        frames.append(q)
    return frames, 110


def branch(p, pts, w0, w1, dark, mid, light):
    n = 40
    out = []
    for i in range(n + 1):
        u = i / n * (len(pts) - 1)
        k = min(int(u), len(pts) - 2)
        s = u - k
        p0 = pts[max(k - 1, 0)]; p1 = pts[k]; p2 = pts[k + 1]; p3 = pts[min(k + 2, len(pts) - 1)]
        c = [.5 * (2 * p1[a] + (p2[a] - p0[a]) * s + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * s * s + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * s ** 3) for a in (0, 1)]
        out.append((c[0], c[1], w0 + (w1 - w0) * i / n))
    for x, y, w in out:
        p.d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=rgb(dark))
    for x, y, w in out:
        if w > 2.5:
            p.d.ellipse([x - w / 2, y - w / 2, x + w * .12, y + w * .25], fill=rgb(mid))
        if w > 5:
            p.d.line([(x - w * .36, y - 1), (x - w * .36, y + 1)], fill=rgb(light))


def oak_tree():
    """The oak in two layers: the wood, and the leaves that sway."""
    tree = Px(W, H)
    bark = ('#3a2b2b', '#5c4436', '#a87850')
    branch(tree, [(404, 222), (400, 190), (402, 160), (398, 134)], 21, 15, *bark)
    branch(tree, [(392, 226), (398, 214), (402, 200)], 10, 14, *bark)
    branch(tree, [(420, 226), (410, 214), (405, 200)], 10, 14, *bark)
    branch(tree, [(399, 146), (372, 110), (330, 78), (284, 62), (246, 50)], 12, 2, *bark)
    branch(tree, [(402, 146), (418, 104), (446, 66), (480, 44)], 13, 5, *bark)
    branch(tree, [(400, 140), (394, 100), (380, 56), (366, 10)], 11, 4, *bark)
    branch(tree, [(350, 92), (320, 96), (290, 92)], 5, 1, *bark)
    branch(tree, [(425, 92), (452, 98), (480, 94)], 6, 3, *bark)
    for pts in ([(330, 80), (300, 78), (276, 76), (256, 64)], [(340, 92), (320, 100), (300, 92)], [(372, 112), (356, 110), (344, 106)], [(284, 62), (256, 48), (226, 32)]):
        branch(tree, pts, 3, 1, *bark)
    leaves = Px(W, H)
    oak = ['#1f3d3a', '#2b5445', '#3f7049', '#62914f', '#9ab257', '#e2c873']
    rng = np.random.default_rng(9)
    blobs = []
    for i in range(86):
        u = rng.random()
        x = 246 + u * 250
        low = 34 + 62 * min(1, u * 1.5) ** .8
        y = rng.random() * low - 6
        blobs.append((x, y, 13 + rng.random() * 13, 8 + rng.random() * 8))
    blobs += [(238, 44, 13, 8), (222, 30, 14, 7), (250, 58, 9, 6), (292, 90, 14, 8), (318, 98, 12, 7), (276, 74, 12, 8), (456, 104, 16, 9), (474, 100, 14, 10), (346, 104, 9, 6)]
    blobs.sort(key=lambda b: b[1])
    foliage(leaves, blobs, oak, 33, light=(-.7, -.1), density=.85)
    return tree, leaves


def sunrise():
    p = Px(W, H)
    p.sky(0, 146, ['#a9d4ee', '#bddcee', '#d3e5ea', '#ebe6dc', '#fbe0c6', '#ffd2ab', '#ffc295'])
    yy, xx = np.mgrid[0:H, 0:W]
    sun = (252, 128)
    dist = np.hypot(xx - sun[0], (yy - sun[1]) * 1.2)
    p.blend(np.clip(1.05 - dist / 105, 0, 1) * (yy < 150), '#ffe9bf', .6)
    p.disc(*sun, 11, '#fff8e2')
    for cx, cy, w, h in [(70, 118, 74, 9), (182, 108, 54, 7), (330, 112, 70, 8)]:
        cloud(p, cx, cy, w, h, ['#f7cdb0', '#ffe6d0', '#fff6ea'], cx)
    # distant downs in mist
    p.ridge(lambda x: 134 + wave(x, 120, 2) * 5 + wave(x, 30, 3) * 1.5, '#b7bfd4')
    p.ridge(lambda x: 142 + wave(x, 90, 5) * 5 + wave(x, 22, 6) * 1.5, '#9db2c4')
    p.blend(np.clip((yy - 140) / 14, 0, .8) * (yy < 158), '#f6dcc8', .55)
    p.ridge(lambda x: 154 + wave(x, 60, 8) * 4, '#86a996')
    # fairway hills with mown bands of light
    h1 = lambda x: 160 - 13 * math.exp(-((x - 120) / 75) ** 2) + wave(x, 70, 9) * 2
    p.ridge(h1, '#8fb561')
    for x in range(W):
        for y in range(int(h1(x)), 200):
            v = math.sin((y - h1(x)) * .55 + x * .035) + wave(x + y * 3, 24, 10) * .5
            if v > .55:
                p.dot(x, y, '#b4cc6c')
            elif v < -.75:
                p.dot(x, y, '#719c55')
    greens = ['#2c5247', '#3b6b50', '#558553', '#7fa65a', '#b9c46a']
    trees = [(16, 160, 26, 17), (52, 166, 17, 11), (180, 158, 15, 11), (210, 160, 22, 15), (246, 158, 26, 18), (284, 160, 24, 16), (318, 157, 28, 19), (356, 158, 26, 18), (398, 156, 30, 20), (440, 158, 28, 20), (474, 156, 22, 22)]
    foliage(p, trees, greens, 21, light=(-.35, -.75))
    for x, y, r in [(104, 176, 6), (118, 178, 8), (132, 177, 6)]:
        p.rect(x, y, 1, 9, '#4d4637')
        foliage(p, [(x, y - 3, r, r + 1)], greens[1:], x)
    # near lawn
    h2 = lambda x: 182 + wave(x, 110, 12) * 4 - (x - 240) * .012
    p.ridge(h2, '#86ab52')
    for x in range(W):
        for y in range(int(h2(x)), H):
            v = wave(x * .6 + y * 4.1, 16, 13) + wave(x + y * 9, 7, 14) * .6
            d = (y - h2(x)) / 80
            c = '#a7c259' if v > .45 else '#6f9849' if v < -.45 else None
            if v > .95 - d * .2:
                c = '#d6cf72'
            if c:
                p.dot(x, y, c)
    for i in range(9):
        foliage(p, [(300 + i * 13, 185 + (i % 2), 8, 5)], greens[:4], 50 + i)
    # long tree shadow across the grass
    m = (yy > 214) & (np.abs((xx - 402) + (yy - 214) * 3.1) < 10 + (yy - 214) * 1.1)
    p.blend(m * .85, '#4b7a48', .55)
    m = (yy > 206) & (np.abs(xx - 410) < 60) & (np.abs(yy - 218) < 8 - np.abs(xx - 410) * .1)
    p.blend(m * .8, '#4b7a48', .5)

    tree, leaves = oak_tree()
    rngf = np.random.default_rng(77)
    flowers = [(int(rngf.random() * W), 226 + int(rngf.random() * 34), rngf.random()) for _ in range(74)]
    N = 24
    seeds = [(rngf.random() * W, 150 + rngf.random() * 90, rngf.random()) for _ in range(16)]
    frames = []
    for f in range(N):
        t = f / N
        q = p.copy()
        # birds, far off
        for k, (bx, by) in enumerate([(70, 84), (82, 90), (93, 82), (104, 95)]):
            x = bx + math.sin(2 * math.pi * t + k) * 3
            up = (f + k * 2) % 6 < 3
            for dx, dy in (((-2, -1), (-1, 0), (0, 1), (1, 0), (2, -1)) if up else ((-2, 1), (-1, 0), (0, 0), (1, 0), (2, 1))):
                q.dot(x + dx, by + dy, '#52667e')
        q.paste(tree)
        q.paste(sway(leaves, round(t * 6) / 6, .8))
        ts = round(t * 12) / 12
        grass(q, 372, 436, 226, 15, ['#4b7a48', '#5d8a44', '#86a84e', '#b9bf62'], 103, ts, 2.2)
        grass(q, 0, W, 246, 20, ['#5d8a44', '#86a84e', '#b9bf62', '#e0c878'], 101, ts, .9)
        grass(q, 0, W, 262, 26, ['#47763f', '#6b9648', '#a4b256', '#ecd58a', '#d9a765'], 102, ts, 1.1)
        for x, y, r in flowers:
            s = round(math.sin(2 * math.pi * ts + x * .06) * .9)
            q.rect(x + s - 1, y, 3, 1, '#ffffff'); q.dot(x + s, y - 1, '#ffffff'); q.dot(x + s, y, '#ffe08a' if r > .5 else '#d7e3f5'); q.rect(x, y + 1, 1, 4, '#5d8a44')
        for x, y, r in seeds:
            q.dot((x + t * W * (1 if r > .3 else 1)) % W if False else x + math.sin(2 * math.pi * (t + r)) * 7, y + math.cos(2 * math.pi * (t + r)) * 5, '#fff6d8')
        frames.append(q)
    return frames, 150


# On the signed-in homepage one clock stands behind the scenery. These are the pieces that go
# back over it: pixel for pixel the pictures above, and no larger than the digits can reach.
def summit_front():
    q = Px(W, H)
    mountain(q)
    return cut(q, bottom=117)


def leaves_front():
    q = Px(W, H)
    tree, leaves = oak_tree()
    q.paste(tree)
    q.paste(sway(leaves, 0, .8))
    return cut(q, bottom=205, right=330)
