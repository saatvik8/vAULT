"""Small pixel-art toolkit used by scenes.py. Everything is drawn at real pixel size
(no scaling, no antialiasing) from fixed seeds, so a scene always renders the same."""
import math
import numpy as np
from PIL import Image, ImageDraw

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 + 1 / 32


def rgb(h):
    if isinstance(h, tuple):
        return h
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def ramp(*hs):
    return [rgb(h) for h in hs]


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return tuple(int(round(x + (y - x) * t)) for x, y in zip(a, b))


def hash1(i, seed):
    h = (int(i) * 374761393 ^ int(seed) * 668265263) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return ((h ^ (h >> 16)) & 0xffffffff) / 4294967296


def wave(x, scale, seed):
    """Smooth 1D noise in [-1, 1]."""
    u = x / scale + 64
    i = math.floor(u)
    t = u - i
    s = t * t * (3 - 2 * t)
    return (hash1(i, seed) * (1 - s) + hash1(i + 1, seed) * s) * 2 - 1


def bayer(h, w):
    return np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]


class Px:
    """An RGBA picture you draw on with hard-edged pixels."""

    def __init__(self, w, h, fill=None):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0) if fill is None else rgb(fill) + (255,))
        self.d = ImageDraw.Draw(self.im)

    def copy(self):
        c = Px(self.w, self.h)
        c.im.paste(self.im)
        return c

    def rect(self, x, y, w, h, c):
        x, y, w, h = (int(math.floor(v)) for v in (x, y, w, h))
        if w > 0 and h > 0:
            self.d.rectangle([x, y, x + w - 1, y + h - 1], fill=rgb(c))

    def dot(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h:
            self.im.putpixel((x, y), rgb(c) + (255,))

    def line(self, pts, c, w=1):
        self.d.line([(int(x), int(y)) for x, y in pts], fill=rgb(c), width=w)

    def poly(self, pts, c):
        self.d.polygon([(int(x), int(y)) for x, y in pts], fill=rgb(c))

    def disc(self, cx, cy, rx, c, ry=None):
        ry = rx if ry is None else ry
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        self.mask(((xx - cx) / (rx + .3)) ** 2 + ((yy - cy) / (ry + .3)) ** 2 <= 1, c)

    def mask(self, m, c):
        a = np.array(self.im)
        a[m] = rgb(c) + (255,)
        self.set(a)

    def set(self, a):
        self.im = Image.fromarray(a.astype('uint8'), 'RGBA') if a.dtype != np.uint8 else Image.fromarray(a)
        self.d = ImageDraw.Draw(self.im)

    def paste(self, other, x=0, y=0):
        im = other.im if isinstance(other, Px) else other
        self.im.paste(im, (int(x), int(y)), im)

    def blend(self, m, c, amount=1.0, steps=None):
        """Mix colour c in where m (0..1 per pixel) beats the dither pattern."""
        a = np.array(self.im)
        on = (m > bayer(self.h, self.w)) & (a[..., 3] > 0)
        a[on, :3] = (a[on, :3] * (1 - amount) + np.array(rgb(c)) * amount).round()
        self.set(a)

    def sky(self, y0, y1, colours, x0=0, x1=None):
        """Vertical bands blended with an ordered dither."""
        x1 = self.w if x1 is None else x1
        a = np.array(self.im)
        b = bayer(self.h, self.w)
        cs = np.array([rgb(c) for c in colours])
        n = len(cs) - 1
        for y in range(max(0, y0), min(self.h, y1)):
            u = (y - y0) / max(1, y1 - y0 - 1) * n
            i = min(int(u), n - 1)
            t = min(1, max(0, (u - i - .5) * 1.7 + .5))
            a[y, x0:x1, :3] = np.where((b[y, x0:x1] < t)[:, None], cs[i + 1], cs[i])
            a[y, x0:x1, 3] = 255
        self.set(a)

    def ridge(self, fn, c, bottom=None, x0=0, x1=None):
        for x in range(x0, self.w if x1 is None else x1):
            y = int(round(fn(x)))
            self.d.line([(x, y), (x, (bottom or self.h) - 1)], fill=rgb(c))

    def sprite(self, x, y, rows, pal, flip=False):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row[::-1] if flip else row):
                if ch in pal:
                    self.dot(x + i, y + j, pal[ch])


LEAVES = [
    [(0, 0), (1, 0), (-1, 1), (0, 1), (1, 1), (0, 2)],
    [(0, 0), (1, 0), (2, 0), (0, 1), (1, 1), (-1, 1)],
    [(0, -1), (0, 0), (1, 0), (-1, 0), (1, 1), (2, 1)],
    [(0, 0), (1, 1), (0, 1), (-1, 1), (-2, 2), (-1, 2), (0, 2)],
    [(0, 0), (1, 0), (0, 1)],
]


def foliage(p, blobs, cols, seed, light=(-.55, -.8), density=1.0):
    """Leafy masses. blobs: (cx, cy, rx, ry). cols: dark to light.
    Each blob gets a ragged dark body, then leaves that get lighter towards the light."""
    rng = np.random.default_rng(seed)
    n = len(cols)
    for cx, cy, rx, ry in blobs:
        area = rx * ry
        p.poly([(cx + math.cos(a) * rx * .8, cy + math.sin(a) * ry * .8) for a in np.linspace(0, 6.28, 14)], cols[0])
        for level in range(n):
            count = int(area * density * (.34 if level == 0 else .30 - .035 * level))
            for _ in range(count):
                a = rng.random() * 6.283
                r = math.sqrt(rng.random())
                if level == 0:
                    r = .72 + .3 * rng.random()
                ux, uy = math.cos(a) * r, math.sin(a) * r
                lit = ux * light[0] + uy * light[1] + rng.normal(0, .22)
                if level and lit < -.75 + level * (1.45 / n):
                    continue
                shape = LEAVES[rng.integers(len(LEAVES))]
                s = -1 if rng.random() < .5 else 1
                for dx, dy in shape:
                    x, y = int(cx + ux * rx + dx * s), int(cy + uy * ry + dy)
                    if 0 <= x < p.w and 0 <= y < p.h:
                        p.im.putpixel((x, y), rgb(cols[level]) + (255,))


def sway(layer, t, amount=1.0, scale=(.045, .07), cycles=1, fixed_below=None):
    """Shift patches of a layer sideways by a pixel or so; t in [0, 1) loops."""
    a = np.array(layer.im)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    ph = np.sin(xx * scale[0] + np.sin(yy * .05) * 1.3) * 2.2 + yy * scale[1]
    amp = np.full((h, w), amount, float)
    if fixed_below is not None:
        amp *= np.clip((fixed_below - yy) / 14, 0, 1)
    off = np.rint(np.sin(2 * math.pi * t * cycles + ph) * amp).astype(int)
    out = Px(w, h)
    out.set(a[yy, np.clip(xx + off, 0, w - 1)])
    return out


def cloud(p, cx, cy, w, h, cols, seed):
    """Flat-bottomed cumulus. cols: shade, body, light."""
    rng = np.random.default_rng(seed)
    puffs = []
    for i in range(int(w / 7) + 3):
        u = rng.random() * 2 - 1
        r = h * (.28 + .5 * (1 - u * u)) * (.7 + .5 * rng.random())
        puffs.append((cx + u * w / 2, cy - r * .55, r))
    yy, xx = np.mgrid[0:p.h, 0:p.w]
    a = np.array(p.im)
    for k, c in enumerate(cols):
        m = np.zeros((p.h, p.w), bool)
        for x, y, r in puffs:
            rr = r * (1 - .2 * k)
            m |= ((xx - x + k * r * .16) ** 2 + ((yy - y + k * r * .24) * 1.15) ** 2) <= rr * rr
        m &= yy <= cy - k * h * .1
        a[m] = rgb(c) + (255,)
    p.set(a)


def volcano(p, cx, py, base, spread, cols, seed, snow=.55, light=-1, flat=5):
    """A lone snow-capped mountain with gullies that fan out from the summit.
    cols: snow light, snow mid, snow shade, rock light, rock mid, rock dark."""
    a = np.array(p.im)
    H = base - py
    for y in range(py, min(p.h, base)):
        d = (y - py) / H
        half = flat + spread * (d ** 1.45 * .72 + d * .28)
        for x in range(int(cx - half - 3), int(cx + half + 4)):
            if not 0 <= x < p.w:
                continue
            edge = half + wave(y * 3 + (x > cx) * 900, 9, seed) * 1.2
            if abs(x - cx) > edge:
                continue
            u = (x - cx) / (half + 1)
            wob = wave(y, 13, seed + 9) * .035
            g = wave((u + wob) * 100, 10, seed + 1) * .65 + wave((u + wob) * 100, 4.2, seed + 2) * .35 * (d + .3)
            g2 = wave((u + wob) * 100 + 1.8, 10, seed + 1) * .65 + wave((u + wob) * 100 + 1.8, 4.2, seed + 2) * .35 * (d + .3)
            slope = (g2 - g) * 4 * light * -1 - u * .55 * -light * -1
            line = snow + g * .30 + wave(x, 5, seed + 3) * .035
            j = BAYER[y % 4, x % 4] - .5
            if d < line:
                k = 0 if slope + j * .35 > .22 else 1 if slope + j * .35 > -.22 else 2
            else:
                k = 3 if slope + j * .3 > .35 else 4 if slope + j * .3 > -.25 else 5
            a[y, x] = rgb(cols[k]) + (255,)
    p.set(a)


def grass(p, x0, x1, base, tall, cols, seed, t=0.0, every=1.0, lean=1.0, amp=1.4):
    """Blades that bend with the wind; cols: dark to light."""
    n = int((x1 - x0) * every)
    for i in range(n):
        r = [hash1(i * 7 + k, seed) for k in range(6)]
        x = x0 + (i + r[0]) / every
        y = base(x) if callable(base) else base
        y += r[1] * 6
        h = tall * (.4 + .6 * r[2])
        bend = (r[3] - .35) * h * .35 * lean + math.sin(2 * math.pi * t + x * .06) * amp * h / tall
        c = cols[min(len(cols) - 1, int(r[4] * len(cols)))]
        for k in range(int(h)):
            u = k / h
            p.dot(round(x + bend * u * u), round(y - k), c)


def cut(layer, bottom, right=None):
    """Keep only the part of a layer above and to the left of these edges."""
    a = np.array(layer.im)
    a[bottom:] = 0
    if right is not None:
        a[:, right:] = 0
    q = Px(layer.w, layer.h)
    q.set(a)
    return q


def save_cutout(name, layer, out):
    layer.im.save(f'{out}/{name}.webp', lossless=True, quality=100, method=6)


def save(name, frames, ms, out):
    ims = [f.im.convert('RGB') for f in frames]
    ims[0].save(f'{out}/{name}.webp', save_all=True, append_images=ims[1:], duration=ms, loop=0, lossless=True, quality=100, method=6, minimize_size=True)
    ims[0].save(f'{out}/{name}-still.webp', lossless=True, quality=100, method=6)
