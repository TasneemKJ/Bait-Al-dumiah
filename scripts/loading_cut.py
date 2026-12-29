"""Cuts the two pictures of scripts/loading_pictures.mjs for the loading screen: public/loading/house.webp, the house with
its lamps out, and lit.webp, its four rooms with their lamps lit and soft edges. Both have the same size and place.
And the iPhone's own launch picture (LaunchHouse), the dark house at the size src/loading.css draws it."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter
SRC, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'public' / 'loading'
BOX, WIDE = (186, 712, 1454, 1722), 1120         # of the 1640 x 2200 picture; width of what is kept
EMPTY = 165                                      # the empty canvas under the lens, and the air round the garden's lanterns
DARK = (.36, .34, .50)                           # an evening room without its lamp: dim, a little violet
# The four rooms, by the inner corners of their frames, in the same picture.
ROOMS = [[(366, 1292), (774, 1302), (774, 1574), (366, 1552)], [(794, 1302), (1197, 1318), (1197, 1602), (794, 1578)],
         [(366, 1000), (774, 1000), (774, 1282), (366, 1262)], [(794, 1000), (1197, 1012), (1197, 1308), (794, 1284)]]


def cut(name):
    im = Image.open(SRC / f'{name}.png').convert('RGBA')
    whole = im.getchannel('A').point(lambda v: round(max(0, v - EMPTY) * 255 / (255 - EMPTY)))
    return im.convert('RGB'), whole


out, alpha = cut('out')
lit, _ = cut('lit')
dark = Image.merge('RGB', [c.point(lambda v, k=k: round(v * k)) for c, k in zip(out.split(), DARK)])
dark.putalpha(alpha)
soft = Image.new('L', out.size, 0)
for room in ROOMS:
    ImageDraw.Draw(soft).polygon(room, fill=255)
lit.putalpha(ImageChops.multiply(soft.filter(ImageFilter.GaussianBlur(7)), alpha))
OUT.mkdir(parents=True, exist_ok=True)
tall = round(WIDE * (BOX[3] - BOX[1]) / (BOX[2] - BOX[0]))
for name, im in (('house', dark), ('lit', lit)):
    im.crop(BOX).resize((WIDE, tall), Image.LANCZOS).save(OUT / f'{name}.webp', quality=82, method=6)
    print(name, (WIDE, tall), (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')
# On the iPhone the same dark house stands there from the first touch, before the page can draw (docs/UI.md 1).
SET = OUT.parent.parent / 'ios' / 'BaitAlDumiah' / 'Assets.xcassets' / 'LaunchHouse.imageset'
SET.mkdir(exist_ok=True)
images = []
for idiom, points, scale in (('iphone', 336, 2), ('iphone', 336, 3), ('ipad', 560, 2)):
    file = f'{idiom}-{scale}x.png'
    wide = points * scale
    dark.crop(BOX).resize((wide, round(wide * tall / WIDE)), Image.LANCZOS).save(SET / file, optimize=True)
    images.append({'idiom': idiom, 'scale': f'{scale}x', 'filename': file})
    print(file, (SET / file).stat().st_size // 1024, 'KB')
(SET / 'Contents.json').write_text(json.dumps({'images': images, 'info': {'author': 'xcode', 'version': 1}}, indent=2) + '\n')
