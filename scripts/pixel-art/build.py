"""Render every scene to public/art as looping lossless WebP, plus a still of each for
people who prefer reduced motion, and the cut-outs that go back over the big clock.

    pip install numpy pillow
    python scripts/pixel-art/build.py            # everything
    python scripts/pixel-art/build.py news-dark  # just some
"""
import os
import sys
from multiprocessing import Pool

import banners
import heroes
import places
import px
import rooftop
import workshop

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'art')
SCENES = {'hero-dark': (heroes.dusk,), 'hero-light': (heroes.sunrise,), 'login': (places.veranda,)}
CUTOUTS = {'hero-dark-front': heroes.summit_front, 'hero-light-front': heroes.leaves_front}
for theme in ('dark', 'light'):
    SCENES[f'lane-{theme}'] = (places.lane, theme)
    SCENES[f'tools-{theme}'] = (workshop.tools, theme)
    SCENES[f'about-{theme}'] = (rooftop.rooftop, theme)
    for page in ('news', 'papers', 'vault'):
        SCENES[f'{page}-{theme}'] = (getattr(banners, page), theme)


def render(name):
    if name in CUTOUTS:
        px.save_cutout(name, CUTOUTS[name](), OUT)
        return name
    fn, *args = SCENES[name]
    frames, ms = fn(*args)
    px.save(name, frames, ms, OUT)
    return name


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        for done in pool.imap_unordered(render, sys.argv[1:] or [*SCENES, *CUTOUTS]):
            print('rendered', done, flush=True)
