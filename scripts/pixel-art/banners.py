"""Short scenes behind the page titles. Each takes a theme: 'dark' or 'light'.
The left half is kept quiet because the title sits on it."""
import math
import numpy as np
from px import *
from heroes import pine, pole, wire, branch

W, H = 480, 110
SKY = {
    'dark': ['#111938', '#18224a', '#212e5c', '#2f3d6e', '#4c5383', '#756a93'],
    'light': ['#b5d9ee', '#c5e0ec', '#d8e7e8', '#efe6d8', '#fde0c4', '#ffd2ab'],
}


def stars(p, n, y1, seed):
    r = np.random.default_rng(seed)
    out = [(int(r.random() * W), int(r.random() * y1), r.random()) for _ in range(n)]
    sky = p.im.copy()

    def draw(q, t):
        for x, y, k in out:
            if q.im.getpixel((x, y)) != sky.getpixel((x, y)):
                continue  # something is in front of this star
            tw = math.sin(2 * math.pi * (t * 2 + k * 9))
            q.dot(x, y, '#f4f1ff' if k > .85 and tw > -.3 else '#a9b3dc' if k > .5 or tw > .6 else '#5c689c')
    return draw


def birds(q, t, f, pts, c='#52667e'):
    for k, (bx, by) in enumerate(pts):
        x = bx + math.sin(2 * math.pi * t + k) * 3
        up = (f + k * 2) % 6 < 3
        for dx, dy in (((-2, -1), (-1, 0), (0, 1), (1, 0), (2, -1)) if up else ((-2, 1), (-1, 0), (0, 0), (1, 0), (2, 1))):
            q.dot(x + dx, by + dy, c)


def news(theme):
    """A local train leaves a tunnel and follows the sea wall."""
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    p = Px(W, H)
    p.sky(0, 62, SKY[theme])
    st = stars(p, 60, 48, 3) if D else None
    if D:
        p.disc(392, 22, 8, '#fff1cf'); p.disc(388, 20, 7, '#fff8e6')
    else:
        for cx, cy, w, h in [(300, 34, 66, 9), (420, 26, 80, 11), (90, 24, 60, 7)]:
            cloud(p, cx, cy, w, h, ['#f7cdb0', '#ffe6d0', '#fff6ea'], cx)
    # sea with an island
    p.sky(60, 90, c(['#565c8c', '#3c4a7c', '#2b3969', '#222f5a'], ['#cfe0e2', '#a9d2de', '#86bfd3', '#6caac4']))
    p.ridge(lambda x: 61 - 13 * math.exp(-((x - 330) / 26) ** 2) - 7 * math.exp(-((x - 366) / 18) ** 2) + wave(x, 6, 4), c('#39426f', '#8fb0b8'), 62, 280, 400)
    # land, tunnel, embankment
    hill = lambda x: 40 + ((x - 90) / 130) ** 2 * 26 + wave(x, 34, 6) * 5 if x < 236 else 200
    p.ridge(lambda x: hill(x) + 2, c('#1f2a4e', '#6f9a63'), None, 0, 236)
    cols = c(['#141c3c', '#1c2a4c', '#26405a', '#355a66', '#4b7a78'], ['#2c5247', '#3b6b50', '#558553', '#7fa65a', '#b9c46a'])
    r = np.random.default_rng(8)
    foliage(p, sorted([(r.random() * 232, 0, 9 + r.random() * 9, 6 + r.random() * 5) for _ in range(64)], key=lambda b: b[0]) and
            sorted([(x, hill(x) + 4 + r.random() * (74 - hill(x)), a, b) for x, _, a, b in [(r.random() * 226, 0, 9 + r.random() * 9, 6 + r.random() * 5) for _ in range(90)]], key=lambda b: b[1]), cols, 12, density=.8)
    p.rect(0, 88, W, H - 88, c('#2a3158', '#a9a08e'))
    p.rect(0, 88, W, 2, c('#59659a', '#e7dcc4'))
    for i in range(0, W, 14):
        p.rect(i, 90, 1, 20, c('#222848', '#93897a')); p.rect(i + 7, 97, 1, 13, c('#222848', '#93897a'))
    p.rect(0, 97, W, 1, c('#222848', '#93897a'))
    # portal
    p.rect(206, 58, 34, 30, c('#474f80', '#c9bfa9')); p.rect(204, 56, 38, 3, c('#6c76aa', '#e7dcc4'))
    p.rect(214, 66, 26, 22, c('#0d1229', '#3a3a44')); p.rect(217, 63, 22, 3, c('#0d1229', '#3a3a44'))
    # track
    for i in range(236, W, 5):
        p.rect(i, 87, 3, 1, c('#14172f', '#6d5f55'))
    p.rect(236, 86, W - 236, 1, c('#8d99c8', '#8b7d74'))
    ink = c('#141a3a', '#5a5a66')
    for x in (262, 340, 418, 496):
        pole(p, x, 36, 87, ink, ((3, 6),))
        wire(p, x - 78, 38, x, 38, 5, ink)
    front = Px(W, H)
    foliage(front, [(236 + i * 23, 111, 15, 7 + (i * 7) % 5) for i in range(12)], cols, 40, density=1)
    foliage(front, [(200, 92, 12, 9), (244, 98, 10, 8), (232, 106, 16, 8)], cols, 41)
    portal = p.im.crop((206, 56, 214, 88))
    N, frames = 110, []

    def car(q, x, first, last):
        q.rect(x, 66, 56, 19, c('#d9dbe8', '#f6efe0')); q.rect(x, 77, 56, 4, c('#c4573f', '#d9684a')); q.rect(x, 65, 56, 1, c('#8d99c8', '#cbbfa8'))
        q.rect(x + 2, 64, 52, 1, c('#6c76aa', '#a99e8c')); q.rect(x, 84, 56, 2, c('#23284c', '#5a5a66'))
        for i in range(4):
            wx = x + 5 + i * 12
            q.rect(wx, 69, 9, 6, c('#ffd98a', '#8fc4d8'))
            q.rect(wx, 69, 9, 1, c('#fff3cf', '#c5e6ee'))
            if (i * 5 + first) % 3 == 0:
                q.rect(wx + 3, 72, 3, 3, c('#5a3f4a', '#46606e')); q.rect(wx + 4, 70, 2, 2, c('#5a3f4a', '#46606e'))
        for i in (6, 11, 42, 47):
            q.rect(x + i, 85, 3, 2, '#1a1c30')
        if first:
            q.rect(x + 53, 68, 3, 7, c('#ffd98a', '#8fc4d8')); q.rect(x + 55, 78, 2, 2, '#fff8d8')
    for f in range(N):
        t = f / N
        q = p.copy()
        if st:
            st(q, t)
            for i in range(9):
                w = 3 + abs(math.sin(2 * math.pi * t * 2 + i)) * (10 - i)
                q.rect(390 - w / 2 + math.sin(2 * math.pi * t + i * 2) * 2, 62 + i * 3, w, 1, '#c9b8b0')
        else:
            birds(q, t, f, [(286, 48), (296, 53), (305, 47)])
        for i in range(26):
            x = 244 + hash1(i, 5) * 236
            y = 63 + hash1(i, 6) * 21
            if math.sin(2 * math.pi * (t * 3 + hash1(i, 7))) > 0:
                q.rect(x, y, 3 + hash1(i, 8) * 6, 1, c('#59659a', '#e4f1f0'))
        head = 214 + f * 5.4 - 56
        if head < W + 130:
            tr = Px(W, H)
            for k in range(3):
                car(tr, int(head) - k * 58, int(k == 0), int(k == 2))
                if k:
                    tr.rect(int(head) - k * 58 + 56, 80, 2, 3, '#23284c')
            a = np.array(tr.im); a[:, :214] = 0
            tr.set(a)
            q.paste(tr)
        for x in (262, 340, 418):
            pole(q, x, 36, 87, ink, ((3, 6),))
        q.paste(front)
        frames.append(q)
    return frames, 100


def lantern(q, x, y, sw, D):
    q.rect(x, y - 4, 1, 4, '#3a2b2b')
    x += sw
    q.rect(x - 2, y, 5, 1, '#3a2b2b'); q.rect(x - 3, y + 1, 7, 6, '#ff9a55' if D else '#d9573f'); q.rect(x - 2, y + 7, 5, 1, '#3a2b2b')
    q.rect(x - 1, y + 2, 2, 4, '#ffd98a' if D else '#ef8a6a'); q.dot(x, y + 8, '#c4573f')


CAT_WALK = [
    ["c.......cc.c", ".c......cccc", ".cccccccccec", ".cccccccccc.", ".ccccccccc..", ".c.c...c.c..", ".c..c.c..c.."],
    [".c......cc.c", "c.......cccc", ".cccccccccec", ".cccccccccc.", ".ccccccccc..", "..cc...cc...", "..cc...cc..."],
]


def tools(theme):
    """A lane of small workshops, each with a pictogram for its trade."""
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    p = Px(W, H)
    p.sky(0, 84, SKY[theme])
    st = stars(p, 70, 50, 5) if D else None
    if not D:
        for cx, cy, w, h in [(150, 30, 74, 9), (30, 40, 60, 7), (260, 22, 60, 8)]:
            cloud(p, cx, cy, w, h, ['#f7cdb0', '#ffe6d0', '#fff6ea'], cx)
    p.ridge(lambda x: 62 + wave(x, 60, 3) * 9 + wave(x, 14, 4) * 2, c('#333c6c', '#b9c6cf'))
    p.ridge(lambda x: 72 + wave(x, 38, 7) * 6 + wave(x, 7, 8) * 2, c('#28305a', '#93b0a8'))
    # quiet rooftops under the title
    x = -6
    i = 0
    while x < 226:
        w = 26 + int(hash1(i, 20) * 22); y = 76 + int(hash1(i, 21) * 12)
        wall = c(['#262d56', '#2b3360', '#222950'], ['#dccfb8', '#cfc6b6', '#e6d8bf'])[i % 3]
        p.rect(x, y, w, H - y, wall)
        p.poly([(x - 3, y), (x + 4, y - 7), (x + w - 4, y - 7), (x + w + 2, y)], c(['#3d4675', '#39406d', '#444c7e'], ['#8f9fae', '#a5846f', '#7f93a0'])[i % 3])
        for k in range(x, x + w, 4):
            p.rect(k, y - 6, 1, 5, c('#323a66', '#7b8894'))
        if D and hash1(i, 22) > .35:
            p.rect(x + 8, y + 6, 6, 6, '#ffc86e'); p.rect(x + 11, y + 6, 1, 6, '#8f5a48')
        elif not D:
            p.rect(x + 8, y + 6, 6, 6, '#7c9aa8'); p.rect(x + 11, y + 6, 1, 6, '#f3ead6')
        x += w + 2; i += 1
    # the shops
    icons = {
        'wrench': ["......##.", ".....##..", ".....##.#", ".....####", "....####.", "...###...", "..###....", ".###.....", ".##......"],
        'brush': [".......##", "......##.", ".....##..", "....##...", "..###....", ".####....", ".###.....", "###......", "#........"],
        'audio': ["..#####..", ".#.....#.", "#.......#", "#.......#", "##.....##", "##.....##", "##.....##", ".........", "........."],
        'chip': [".#.#.#.#.", "#########", ".#.....#.", "##.###.##", ".#.###.#.", "##.###.##", ".#.....#.", "#########", ".#.#.#.#."],
        'pen': [".......#.", "......###", ".....###.", "....###..", "...###...", "..###....", ".###.....", ".##......", "#........"],
    }
    shops = [(236, 46, 48, 'wrench', '#c4573f', '#f3e6cf'), (284, 52, 58, 'brush', '#2f8f8a', '#f3e6cf'), (338, 46, 50, 'audio', '#d99a3e', '#fff1cf'), (386, 48, 60, 'chip', '#7d4a74', '#f3e6cf'), (436, 48, 52, 'pen', '#4a6ea0', '#f3e6cf')]
    base = 102
    for k, (x, w, h, icon, awn, cream) in enumerate(shops):
        w = [46, 52, 46, 48, 48][k]
        top = base - h
        wall = c(['#4a3f5e', '#3c456f', '#564560', '#414a74', '#4b4468'], ['#ead9ba', '#d8dccb', '#f0ddc0', '#e2d4c4', '#dfe0d2'])[k]
        p.rect(x, top, w, h, wall)
        for yy in range(top + 3, base, 4):
            p.rect(x, yy, w, 1, mix(wall, '#000000', .08))
        p.rect(x - 2, top - 3, w + 4, 4, c('#6c76aa', '#7f8f9c')); p.rect(x - 2, top - 3, w + 4, 1, c('#98a4cf', '#b8c4cc'))
        # upstairs window
        p.rect(x + 6, top + 6, 13, 10, c('#ffcf7f', '#8fb8c8') if k != 2 else c('#2a3158', '#8fb8c8')); p.rect(x + 12, top + 6, 1, 10, c('#6a4a48', '#f3ead6')); p.rect(x + 5, top + 16, 15, 1, c('#8a96c4', '#a99e8c'))
        # pictogram board
        p.rect(x + w - 20, top + 3, 15, 15, mix(awn, '#000000', .35)); p.rect(x + w - 19, top + 4, 13, 13, awn)
        p.sprite(x + w - 17, top + 6, icons[icon], {'#': cream})
        # shop front
        fy = base - 24
        p.rect(x + 3, fy, w - 6, 24, c('#ffd98a', '#6f5646')); p.rect(x + 3, fy, w - 6, 4, c('#fff0c4', '#86695a'))
        for r_ in range(2):
            sy = fy + 11 + r_ * 6
            for i in range(x + 5, x + w - 18):
                if hash1(i // 2 + r_ * 50, 30 + k) > .3:
                    hh = 2 + int(hash1(i // 2 + r_ * 50, 31 + k) * 3)
                    p.rect(i, sy - hh, 1, hh, ['#c4573f', '#2f8f8a', '#8a5a3a', '#4a6ea0', '#e9b45a'][int(hash1(i // 2, 32 + k + r_) * 5)])
            p.rect(x + 4, sy, w - 20, 1, c('#a5673f', '#c9a37a'))
        p.rect(x + w - 15, fy + 2, 10, 22, c('#8a5a3a', '#4d3b33')); p.rect(x + w - 13, fy + 4, 6, 9, c('#ffe6b0', '#a8c6cc'))
        # striped awning
        for i in range(w + 2):
            p.rect(x - 1 + i, fy - 5, 1, 6 + (1 if (i // 5) % 2 == 0 else 0), awn if (i // 5) % 2 == 0 else cream)
        p.rect(x - 1, fy - 5, w + 2, 1, mix(awn, '#ffffff', .25))
    p.rect(0, base, W, H - base, c('#2a3158', '#cdbfa8')); p.rect(0, base, W, 1, c('#59659a', '#efe4cc'))
    for i in range(0, W, 11):
        p.rect(i + 4, base + 3, 6, 1, c('#39426f', '#b7a88f'))
    if D:
        for k, (x, *_r) in enumerate(shops):
            for y in range(base, H):
                for i in range(x + 2 - (y - base), x + 46 + (y - base)):
                    if (i + y) % 2 == 0 and hash1(i, y) > .1 * (y - base):
                        p.dot(i, y, '#b98a5e')
    # pots and an AC unit
    for x in (232, 330, 383, 431):
        foliage(p, [(x, 97, 5, 5)], c(['#17304a', '#25505a', '#3f7d74'], ['#2b5445', '#3f7049', '#8fb05a']), x)
        p.rect(x - 3, 100, 6, 3, '#a5673f')
    p.rect(329, 60, 11, 8, c('#aab5dc', '#f3ead6')); p.disc(333, 64, 2, c('#59659a', '#a99e8c'))
    ink = c('#141a3a', '#5a5a66')
    wire(p, -60, 52, 236, 34, 14, ink); wire(p, 236, 34, 500, 30, 8, ink)
    N, frames = 64, []
    smoke = [(300 + 2, 40), (452, 45)]
    p.rect(299, 38, 5, 6, c('#59659a', '#a5846f')); p.rect(450, 43, 5, 6, c('#59659a', '#a5846f'))
    for f in range(N):
        t = f / N
        q = p.copy()
        if st:
            st(q, t)
        else:
            birds(q, t, f, [(196, 24), (207, 29), (216, 23)])
        for sx, sy in smoke:
            for k in range(6):
                u = (t * 4 + k / 6) % 1
                y = sy - 3 - u * 28
                r = 1 + int(u * 2.4)
                if u < .92 - hash1(k, 3) * .2:
                    q.rect(sx + math.sin(u * 5 + k) * 2 + u * 7 - r / 2, y, r + 1, r, c(['#8d99c8', '#6b769f'], ['#ffffff', '#f3ead6'])[int(u > .5)])
        for k, x in enumerate((282, 336, 384, 434)):
            lantern(q, x, 80, round(math.sin(2 * math.pi * (t * 2 + k * .2)) * .8), D)
        # a cat strolls along the awnings' upper ledge and back
        u = t * 2 if t < .5 else 2 - t * 2
        x = int(388 + u * 34)
        q.sprite(x, 34, CAT_WALK[(f // 2) % 2], {'c': c('#e8e2ee', '#4a3f44'), 'e': '#d9a34a'}, flip=t >= .5)
        frames.append(q)
    return frames, 120


def papers(theme):
    """A hilltop observatory; shooting stars by night, paper planes by day."""
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    p = Px(W, H)
    p.sky(0, 92, SKY[theme])
    st = stars(p, 150, 80, 11) if D else None
    if D:
        # faint band of the galaxy
        yy, xx = np.mgrid[0:H, 0:W]
        d = np.abs((yy - 10) - (xx - 300) * .32 + np.sin(xx * .06) * 4)
        p.blend(np.clip(.42 - d / 40, 0, 1), '#6d6aa6', .4)
    else:
        for cx, cy, w, h in [(120, 28, 80, 10), (300, 20, 64, 8), (452, 38, 60, 9)]:
            cloud(p, cx, cy, w, h, ['#f7cdb0', '#ffe6d0', '#fff6ea'], cx)
    p.ridge(lambda x: 70 + wave(x, 80, 3) * 9 + wave(x, 18, 4) * 2, c('#39426f', '#b7c4d2'))
    p.ridge(lambda x: 80 + wave(x, 60, 7) * 7 + wave(x, 10, 8) * 1.5, c('#2c355f', '#94b0b0'))
    hill = lambda x: 98 - 34 * math.exp(-((x - 378) / 74) ** 2) + wave(x, 40, 9) * 1.6
    p.ridge(hill, c('#1f2a4e', '#8fb561'))
    for x in range(W):
        for y in range(int(hill(x)), H):
            v = wave(x + y * 7, 9, 13) + wave(x * .6 + y * 3, 20, 14) * .6
            if v > .6:
                p.dot(x, y, c('#2b3d62', '#b4cc6c'))
            elif v < -.7:
                p.dot(x, y, c('#19213f', '#719c55'))
    for i in range(34):
        x = int(hash1(i, 50) * W)
        if 332 < x < 424:
            continue
        pine(p, x, int(hill(x)) + 5, 14 + int(hash1(i, 51) * 15), c(['#141c3c', '#182346'], ['#2c5247', '#3b6b50'])[i % 2])
    # path
    for y in range(68, H):
        x = 366 - (y - 68) * .9 + math.sin((y - 68) * .16) * 9
        p.rect(x, y, 4 + (y - 68) * .12, 1, c('#59659a', '#e7dcc4'))
    # building
    y0 = 66
    wl, wm, ws = c(('#cdd6f0', '#98a4cf', '#6877aa'), ('#fffaf0', '#ece2d0', '#c9bda9'))
    p.rect(352, y0 - 15, 54, 18, wm); p.rect(352, y0 - 15, 17, 18, wl); p.rect(390, y0 - 15, 16, 18, ws); p.rect(349, y0 - 17, 60, 3, wl)
    p.rect(406, y0 - 9, 22, 12, wm); p.rect(420, y0 - 9, 8, 12, ws); p.rect(405, y0 - 11, 25, 2, wl)
    lit = c('#ffc86e', '#7c9aa8')
    p.rect(373, y0 - 7, 7, 10, c('#8a5a3a', '#8a5a3a')); p.rect(375, y0 - 5, 3, 4, lit)
    for x in (357, 363, 386, 395, 410, 417):
        p.rect(x, y0 - 9 if x < 405 else y0 - 5, 4, 5, lit)
    # dome
    cx, cy = 379, y0 - 17
    for y in range(-20, 1):
        half = math.sqrt(max(0, 21 ** 2 - y * y * 1.08))
        for x in range(int(-half), int(half) + 1):
            s = x / 21 + (y + 10) / 40
            p.dot(cx + x, cy + y, wl if s < -.28 + (BAYER[(cy + y) % 4, (cx + x) % 4] - .5) * .2 else wm if s < .38 + (BAYER[(cy + y) % 4, (cx + x) % 4] - .5) * .25 else ws)
    p.poly([(cx - 9, cy - 21), (cx - 2, cy - 22), (cx + 1, cy - 4), (cx - 7, cy - 4)], c('#141a3a', '#4a5568'))
    p.poly([(cx - 17, cy - 27), (cx - 12, cy - 30), (cx - 1, cy - 9), (cx - 6, cy - 7)], c('#8a96c4', '#d9684a')); p.line([(cx - 17, cy - 27), (cx - 12, cy - 30)], c('#fff3cf', '#ffe6d0'))
    p.rect(cx - 22, cy, 44, 2, ws)
    # reader on a bench under a lamp
    bx, by = 316, int(hill(316)) + 2
    p.rect(bx - 6, by - 6, 15, 1, '#8a5a3a'); p.rect(bx - 6, by - 10, 1, 9, '#8a5a3a'); p.rect(bx - 4, by - 5, 1, 5, '#5c4436'); p.rect(bx + 7, by - 5, 1, 5, '#5c4436')
    p.rect(bx - 3, by - 13, 5, 7, '#c4573f'); p.rect(bx - 3, by - 18, 5, 5, '#f0c096'); p.rect(bx - 4, by - 19, 6, 3, '#3a2b2b'); p.rect(bx - 4, by - 17, 2, 3, '#3a2b2b')
    p.rect(bx + 1, by - 8, 6, 2, '#2f4a6e'); p.rect(bx + 6, by - 7, 2, 7, '#2f4a6e'); p.rect(bx + 3, by - 13, 5, 5, '#fffaf0'); p.rect(bx + 4, by - 11, 3, 1, '#98a4cf'); p.rect(bx + 4, by - 9, 2, 1, '#98a4cf')
    ink = c('#141a3a', '#4a5568')
    p.rect(bx + 14, by - 27, 1, 28, ink); p.rect(bx + 9, by - 27, 6, 1, ink); p.rect(bx + 8, by - 26, 4, 2, c('#fff3cf', '#ece2d0'))
    if D:
        yy, xx = np.mgrid[0:H, 0:W]
        p.blend(((yy > by - 24) & (yy < by + 3) & (np.abs(xx - bx - 10) < (yy - by + 26) * .62)) * .42, '#ffd98a', .5)
    front = Px(W, H)
    N, frames = 72, []
    flies = [(250 + hash1(i, 80) * 220, 82 + hash1(i, 81) * 22, hash1(i, 82)) for i in range(16)]
    for f in range(N):
        t = f / N
        q = p.copy()
        if D:
            st(q, t)
            for start, x0, y0_ in ((8, 330, 6), (46, 452, 10)):
                k = f - start
                if 0 <= k < 9:
                    hx, hy = x0 - k * 11, y0_ + k * 4
                    for j in range(16):
                        x, y = hx + j * 1.4, hy - j * .5
                        if y < 60:
                            q.dot(x, y, ['#ffffff', '#cdd6f0', '#7f8bc0'][min(2, j // 5)])
            for x, y, r in flies:
                if math.sin(2 * math.pi * (t * 3 + r)) > .1:
                    q.dot(x + math.sin(2 * math.pi * (t + r)) * 5, y + math.cos(2 * math.pi * (t * 2 + r)) * 3, '#ffe08a')
        else:
            for k in range(3):
                u = (t + k / 3) % 1
                x = 200 + u * 300
                y = 58 - math.sin(u * 7 + k) * 9 - u * 22
                s = math.cos(u * 7 + k)
                q.poly([(x, y), (x + 11, y + 1 - s * 2), (x + 2, y + 4)], '#ffffff'); q.poly([(x + 2, y + 4), (x + 11, y + 1 - s * 2), (x + 4, y + 6)], '#a9b8cc')
            birds(q, t, f, [(420, 14), (430, 18)])
        ts = round(t * 24) / 24
        grass(q, 0, W, 110, 11, c(['#141c3c', '#1c2a4c', '#26405a', '#355a66'], ['#47763f', '#6b9648', '#a4b256', '#e0c878']), 60, ts * 2, .8, amp=1)
        frames.append(q)
    return frames, 110


def vault(theme):
    """A white-walled storehouse on a lake: where things are kept safe."""
    D = theme == 'dark'
    c = (lambda d, l: d if D else l)
    p = Px(W, H)
    shore = 78
    p.sky(0, 74, SKY[theme])
    st = stars(p, 60, 44, 21) if D else None
    if D:
        p.disc(292, 24, 9, '#fff1cf'); p.disc(289, 22, 7, '#fff8e6')
    else:
        for cx, cy, w, h in [(110, 26, 70, 9), (296, 30, 76, 9)]:
            cloud(p, cx, cy, w, h, ['#f7cdb0', '#ffe6d0', '#fff6ea'], cx)
    p.ridge(lambda x: 52 + wave(x, 90, 3) * 10 + wave(x, 20, 4) * 2, c('#39426f', '#b7c4d2'), shore + 1)
    p.ridge(lambda x: 64 + wave(x, 60, 7) * 7 + wave(x, 12, 8) * 2, c('#2c355f', '#94b0b0'), shore + 1)
    cols = c(['#141c3c', '#1c2a4c', '#26405a', '#355a66', '#4b7a78'], ['#2c5247', '#3b6b50', '#558553', '#7fa65a', '#b9c46a'])
    foliage(p, [(x, 73, 13, 7) for x in range(210, 480, 17)] + [(462, 54, 26, 24), (438, 62, 14, 14)], cols, 5)
    p.rect(200, shore - 3, W - 200, 4, c('#26304f', '#8fb561'))
    # storehouse
    x, w, top = 366, 58, 38
    wl, ws = c(('#cdd6f0', '#98a4cf'), ('#fffaf0', '#dccfbb'))
    p.rect(x, top, w, shore - top, wl); p.rect(x + w - 14, top, 14, shore - top, ws)
    for y in range(shore - 14, shore):
        for i in range(w):
            p.dot(x + i, y, c('#39406a', '#5a6470') if ((i + y) % 7 and (i - y) % 7) else c('#98a4cf', '#ece2d0'))
    p.poly([(x - 8, top + 2), (x + w // 2, top - 19), (x + w + 7, top + 2)], c('#39406a', '#5a6470'))
    for k in range(6):
        p.line([(x - 6 + k * 6, top), (x + w // 2 - 3 + k, top - 17 + k)], c('#525b8a', '#7f8f9c')); p.line([(x + w + 5 - k * 6, top), (x + w // 2 + 3 - k, top - 17 + k)], c('#2c3258', '#4a525c'))
    p.rect(x - 9, top + 2, w + 18, 2, c('#6c76aa', '#8b98a4')); p.rect(x + w // 2 - 5, top - 21, 11, 3, c('#6c76aa', '#8b98a4'))
    p.rect(x + 22, top + 8, 12, 9, c('#59659a', '#a99e8c')); p.rect(x + 24, top + 10, 8, 5, c('#ffc86e', '#46505c')); p.rect(x + 27, top + 10, 1, 5, '#5c4436')
    p.rect(x + 18, shore - 20, 20, 20, c('#59659a', '#8b98a4')); p.rect(x + 20, shore - 18, 16, 18, '#7a4a35'); p.rect(x + 27, shore - 18, 2, 18, '#4d2f2a'); p.rect(x + 25, shore - 10, 6, 4, '#e9b45a'); p.dot(x + 27, shore - 8, '#4d2f2a'); p.dot(x + 28, shore - 8, '#4d2f2a')
    # jetty lantern
    p.rect(340, shore - 16, 2, 17, '#5c4436'); p.rect(336, shore - 16, 6, 1, '#5c4436')
    # water: mirror the land with a ripple
    N, frames = 48, []
    deep = np.array(rgb(c('#1b2750', '#8fc0d0')))
    front = Px(W, H)
    bank = c(['#10162f', '#182346', '#22385a', '#2f5562'], ['#2b5445', '#3f7049', '#6f9849', '#b4bf5e'])
    foliage(front, [(i * 26, 112, 18, 6) for i in range(9)], bank, 9)
    boat = (262, 88)
    for f in range(N):
        t = f / N
        q = p.copy()
        if st:
            st(q, t)
        a = np.array(q.im)
        for y in range(shore + 1, H):
            d = y - shore
            sy = max(0, shore - int(d * 1.7))
            off = int(round(math.sin(2 * math.pi * t + y * .9) * (1 + d * .05)))
            row = np.roll(a[sy, :, :3], off, axis=0).astype(float)
            k = .42 + .3 * d / (H - shore)
            a[y, :, :3] = (row * (1 - k) + deep * k)
            a[y, :, 3] = 255
        q.set(a)
        for i in range(34):
            x_ = hash1(i, 5) * W; y = shore + 2 + hash1(i, 6) * 28
            if math.sin(2 * math.pi * (t * 2 + hash1(i, 7))) > .1:
                q.rect(x_, y, 4 + hash1(i, 8) * 12, 1, c('#59659a', '#e4f1f0'))
        if D:
            for i in range(10):
                w_ = 2 + abs(math.sin(2 * math.pi * t + i * 1.7)) * 9
                q.rect(291 - w_ / 2, shore + 2 + i * 3, w_, 1, '#d8c8c0')
                w2 = 1 + abs(math.sin(2 * math.pi * t + i * 2.3)) * 4
                q.rect(337 - w2 / 2, shore + 2 + i * 2, w2, 1, '#e08a4a')
        lantern(q, 337, shore - 12, round(math.sin(2 * math.pi * t) * .8), D)
        bob = round(math.sin(2 * math.pi * t))
        bx, by = boat[0], boat[1] + bob
        q.poly([(bx, by), (bx + 34, by), (bx + 28, by + 6), (bx + 5, by + 6)], '#7a4a35'); q.line([(bx, by), (bx + 34, by)], '#c08a5a'); q.rect(bx + 9, by + 1, 3, 2, '#4d2f2a'); q.rect(bx + 21, by + 1, 3, 2, '#4d2f2a'); q.rect(bx + 4, by + 7, 26, 1, c('#141a3a', '#5f93a6'))
        q.paste(front)
        ts = round(t * 12) / 12
        grass(q, 0, 236, 112, 22, bank, 70, ts, .5)
        grass(q, 424, 480, 112, 36, bank, 71, ts, 1.1)
        frames.append(q)
    return frames, 130
