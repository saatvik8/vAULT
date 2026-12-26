"""Three suits of sci-fi armour for the workshop on the Tools page. Each is drawn front on,
51 to 62 pixels tall, standing on `foot` with its middle at `x`.

h highlight, m plate, d shade, k the dark suit underneath, G light, v and V visor."""
from px import *

# ── 1. Explorer: smooth white shells over a dark suit ──
A_HELM = [
    "....hhhmmm....",
    "..hhhhmmmmmd..",
    ".hhhmmmmmmmdd.",
    "hhhmmmmmmmmddd",
    "hhvvvvvvvvvvdd",
    "hvvVVVVvvvvvvd",
    "hvvVVvvvvvvvvd",
    "hvvvvvvvvvGGvd",
    "hhvvvvvvvvvvdd",
    ".hhmmmmmmmmdd.",
    ".hhmmkkkkmddd.",
    "..hmmkkkkmdd..",
    "....kkkkkk....",
]
A_BODY = [
    "....hhmmmmmmdd....",
    "..hhhmmmmmmmmddd..",
    ".hhhmmmmmmmmmmddd.",
    ".hhmGmGmGmmmmmddd.",
    ".hhmGmGmGmmmmmmdd.",
    ".hhmmmmmmmmmmmddd.",
    "..hhmmmmmmmmmddd..",
    "..kkhhmmmmmmddkk..",
    "...kkkkkkkkkkkk...",
    "...hhmmmkkmmmdd...",
    "...hmmmmkkmmmdd...",
    "....kkkkkkkkkk....",
    "...hhmmmmmmmmdd...",
    "....kkmmmmmdkk....",
]
A_SHOULDER = [
    "..hhhmm..",
    ".hhmmmmd.",
    "hhmmmmmdd",
    "hhmmmmmdd",
    "GGGGGGGGG",
    "hmmmmmddd",
    ".kmmmddk.",
    "..kkkkk..",
]
A_ARM = [
    ".kkkkk.",
    ".hhmdd.",
    "hhmmddd",
    "hhmmddd",
    ".kkkkk.",
    "hhmmddd",
    "hhmmmdd",
    "hhGmmdd",
    "hhGmmdd",
    "hhGmmdd",
    ".hmmdd.",
    ".kkkkk.",
    "hhmmmdd",
    "hkmkmkd",
    ".k.k.k.",
]
A_LEG = [
    ".kkkkkkk.",
    "hhhmmmmdd",
    "hhmmmmmdd",
    "hhmmmmmdd",
    "hhmmmmddd",
    ".hhmmmdd.",
    ".kkkkkkk.",
    "hhhmmmddd",
    "hhGGGGGdd",
    ".hhmmmdd.",
    ".kkkkkkk.",
    ".hhhmmdd.",
    ".hhmmmdd.",
    ".hhmmmdd.",
    ".hhmmmdd.",
    ".hhGmmdd.",
    ".hhGmmdd.",
    ".hhmmmdd.",
    ".hhmmddd.",
    "..kkkkk..",
    ".hhmmmdd.",
    "hhhmmmmdd",
    "hhmmmmmdd",
    "kkkkkkkkk",
]

# ── 2. Night guard: dark angular plates, light in the seams ──
B_HELM = [
    "......hd......",
    "....hhhddd....",
    "..hhmmhdmmdd..",
    ".hhmmmhdmmmdd.",
    ".hmmmmhdmmmmd.",
    "hhmmmmhdmmmmdd",
    "hGGGmmhdmmGGGd",
    "hkkGGGGGGGGkkd",
    "hmmkkkkkkkkmmd",
    ".hhmmkhdkmmdd.",
    "..hmmmhdmmdd..",
    "...hmGhdGmd...",
    ".....kkkk.....",
]
B_BODY = [
    "..hhmmmmhdmmmmdd..",
    "hhhmmmmmhdmmmmmddd",
    "hhGmmmmmhdmmmmmGdd",
    "hhmGmmmmhdmmmmGmdd",
    ".hmmGmmmhdmmmGmmd.",
    ".hmmmGmmhdmmGmmdd.",
    "..hmmmGmhdmGmmmd..",
    "..khmmmGGGGmmmdk..",
    "...khmmmhdmmmdk...",
    "...kkhmmhdmmdkk...",
    "....khmmhdmmdk....",
    "...hhmmmGGmmmdd...",
    "..hhmmmmhdmmmmdd..",
    "...kkmmmhdmmmkk...",
]
B_SHOULDER = [
    "hh.......",
    "hhhmm....",
    ".hhmmmmd.",
    ".hhmmmmdd",
    "hhmmmmmdd",
    ".GGGGGGGG",
    "..hmmmdd.",
    "...kkkk..",
]
B_ARM = [
    ".kkkkk.",
    "hhmmdd.",
    "hhmmddd",
    ".hmmdd.",
    ".kkkkk.",
    "hhmmdddh",
    "hhmGddh.",
    "hhmGdd..",
    ".hmGdd..",
    ".hmGdd..",
    ".hhmdd..",
    ".kkkkk..",
    "hhmmddd.",
    "hkmkdkd.",
    ".k.k.k..",
]
B_LEG = [
    ".kkkkkkk.",
    "hhhmmmddd",
    "hhmmmmddd",
    "hhmmmGmdd",
    ".hmmGmdd.",
    ".hmGmmdd.",
    ".hhmmddd.",
    "hhhhmdddd",
    ".hhGGGdd.",
    "..hGGGd..",
    "...hmd...",
    ".kkkkkkk.",
    ".hhhmddd.",
    ".hhmmmdd.",
    ".hhmGmdd.",
    ".hhmGmdd.",
    ".hhmGmdd.",
    ".hhmmddd.",
    "..hmmdd..",
    "..kkkkk..",
    ".hhmmmdd.",
    "hhhmmmddd",
    "hhGGGGGdd",
    "kkkkkkkkk",
]

SUITS = {
    'explorer': dict(h='#ffffff', m='#dfe5ea', d='#a3aebc', k='#3a4252', G='#35d6c8', v='#17303f', V='#8ff0e6'),
    'guard': dict(h='#7d86a0', m='#4d556d', d='#333a50', k='#171a28', G='#ff8a2e', v='#1a1d2c', V='#ffb765'),
    'mech': dict(h='#ffe08a', m='#f2b52f', d='#c07f1e', k='#2d3040', G='#7fe9ff', v='#24475c', V='#bff4ff'),
}


def shade(pal, D):
    """The same paint by lantern light. Dark paint is lifted instead, or it would be lost in the trees."""
    if not D:
        return dict(pal)
    if sum(rgb(pal['m'])) < 300:
        return {k: (v if k in 'GV' else mix(v, '#9fb0e6', .24 if k in 'hm' else .1)) for k, v in pal.items()}
    return {k: (v if k in 'GV' else mix(v, '#3b3a78', .22 if k in 'hm' else .32)) for k, v in pal.items()}


def body(p, kind, x, foot, pal):
    """Everything but the left shoulder plate, which the armourer is still shaping."""
    if kind == 'mech':
        return mech(p, x, foot, pal)
    helm, torso, shoulder, arm, leg = (A_HELM, A_BODY, A_SHOULDER, A_ARM, A_LEG) if kind == 'explorer' else (B_HELM, B_BODY, B_SHOULDER, B_ARM, B_LEG)
    top = foot - 51
    # what he wears on his back
    if kind == 'explorer':
        p.rect(x - 9, top + 9, 18, 14, pal['d']); p.rect(x - 9, top + 9, 18, 1, pal['m'])
        p.rect(x + 6, top - 4, 1, 14, pal['k']); p.rect(x + 5, top - 5, 3, 2, pal['G'])
    p.sprite(x - 9, foot - 24, leg, pal); p.sprite(x, foot - 24, leg, pal)
    p.sprite(x - 14, top + 18, arm, pal); p.sprite(x + 8, top + 18, arm, pal)
    p.sprite(x - 9, top + 13, torso, pal)
    p.sprite(x + 6, top + 12, shoulder, pal, flip=kind == 'guard')
    p.sprite(x - 7, top, helm, pal)
    return dict(plate=shoulder, at=(x - 15, top + 12), visor=(x - 3, top + 5), top=top)


def mech(p, x, foot, pal):
    """A one-person work walker: round cab, stout legs, a grab for a hand."""
    h, m, d, k, G, v, V = (pal[c] for c in 'hmdkGvV')
    top = foot - 63
    # legs: thigh, piston, shin, foot
    for s in (-1, 1):
        a = x + s * 9
        p.rect(a - 5, foot - 25, 10, 9, m); p.rect(a - 5, foot - 25, 2, 9, h); p.rect(a + 3, foot - 25, 2, 9, d)
        p.rect(a - 2, foot - 16, 4, 4, k); p.rect(a - 4, foot - 15, 1, 5, d)
        p.rect(a - 6, foot - 12, 12, 8, m); p.rect(a - 6, foot - 12, 3, 8, h); p.rect(a + 4, foot - 12, 2, 8, d); p.rect(a - 6, foot - 12, 12, 1, h)
        p.rect(a - 1, foot - 9, 3, 2, G)
        p.rect(a - 8, foot - 4, 16, 3, k); p.rect(a - 8, foot - 4, 16, 1, d); p.rect(a - 8, foot - 1, 16, 1, '#15161f')
    p.rect(x - 9, foot - 28, 18, 4, k); p.rect(x - 7, foot - 27, 14, 1, d)
    # exhausts
    for a in (x + 9, x + 13):
        p.rect(a, top + 1, 3, 10, k); p.rect(a, top + 1, 1, 10, d); p.rect(a - 1, top, 5, 1, d)
    # cab
    for j in range(34):
        u = (j - 16) / 18
        half = round(17 * (1 - abs(u) ** 2.6 * .42))
        y = top + 4 + j
        p.rect(x - half, y, half * 2, 1, m); p.rect(x - half, y, 3 if j > 2 else 6, 1, h); p.rect(x + half - 4, y, 4, 1, d)
    p.rect(x - 11, top + 4, 20, 1, h)
    # glass
    for j in range(16):
        half = [6, 9, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 11, 10, 8, 5][j]
        p.rect(x - half - 1, top + 8 + j, half * 2 + 2, 1, k); p.rect(x - half, top + 8 + j, half * 2, 1, v)
    for j in range(6):
        p.rect(x - 9 + (5 - j), top + 10 + j, 3, 1, V)
    p.rect(x - 1, top + 11, 1, 10, mix(v, V, .3)); p.rect(x + 3, top + 17, 6, 4, k); p.rect(x + 4, top + 18, 2, 1, G); p.rect(x + 7, top + 18, 1, 1, '#ff8a5a')
    # lamps, stripes and a number
    for a in (x - 14, x + 10):
        p.rect(a, top + 27, 5, 4, k); p.rect(a + 1, top + 28, 3, 2, '#fff6d8')
    for a in range(x - 8, x + 8):
        for j in range(3):
            p.dot(a, top + 32 + j, k if (a - x + j) % 6 < 3 else h)
    # right arm: shoulder, forearm and grab
    p.rect(x + 15, top + 16, 8, 8, m); p.rect(x + 15, top + 16, 8, 2, h); p.rect(x + 21, top + 16, 2, 8, d); p.rect(x + 16, top + 21, 5, 1, G)
    p.rect(x + 17, top + 24, 4, 4, k); p.rect(x + 16, top + 28, 7, 11, m); p.rect(x + 16, top + 28, 2, 11, h); p.rect(x + 21, top + 28, 2, 11, d)
    p.rect(x + 16, top + 39, 7, 2, k); p.rect(x + 15, top + 41, 2, 5, d); p.rect(x + 22, top + 41, 2, 5, d); p.rect(x + 16, top + 46, 2, 1, d); p.rect(x + 21, top + 46, 2, 1, d)
    # left arm, waiting for its cover
    p.rect(x - 21, top + 18, 5, 8, k); p.rect(x - 20, top + 26, 3, 5, d); p.rect(x - 23, top + 30, 7, 9, m); p.rect(x - 23, top + 30, 2, 9, h); p.rect(x - 18, top + 30, 2, 9, d)
    p.rect(x - 23, top + 39, 7, 2, k); p.rect(x - 24, top + 41, 2, 5, d); p.rect(x - 17, top + 41, 2, 5, d); p.rect(x - 23, top + 46, 2, 1, d); p.rect(x - 18, top + 46, 2, 1, d)
    plate = [".hhhmmm.", "hhhmmmmd", "hhmmmmdd", "hhmmmmdd", "GGGGGGGG", "hhmmmddd", "hmmmmddd", ".dddddd."]
    return dict(plate=plate, at=(x - 23, top + 16), visor=(x + 7, top + 12), top=top)


PLAN = {
    'explorer': ["....###....", "...#...#...", "...#####...", ".#########.", "##.#...#.##", "#..#...#..#", "#..#####..#", "##.#...#.##", "...##.##...", "...#.#.#...", "...###.##..", "...#.#.#...", "...###.##..", "..##.#.##.."],
    'guard': [".....#.....", "....###....", "...#.#.#...", "##.#####.##", "##.##.##.##", "#..#.#.#..#", "#...###...#", "##.##.##.##", "...#.#.#...", "...##.##...", "....#.#....", "...##.##...", "...#...#...", "..##...##.."],
    'mech': ["...#####...", "..#.....#..", "###.....###", "#.#.....#.#", "#.#######.#", "#.#.#.#.#.#", "#.#######.#", "#...#.#...#", "##.##.##.##", "...#...#...", "..##...##..", "..#.#.#.#..", "..###.###..", "..###.###.."],
}
