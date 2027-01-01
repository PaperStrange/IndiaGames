import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path('/home/user/IndiaGames/.scratch/step-back-2')
LOOKS = ['loud-slant', 'negative', 'house-lights']


def channel(value):
    share = value / 255
    return share / 12.92 if share <= 0.04045 else ((share + 0.055) / 1.055) ** 2.4


def luminance(color):
    red, green, blue = (channel(value) for value in color)
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def contrast(one, other):
    high, low = sorted((luminance(one), luminance(other)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def lab(color):
    red, green, blue = (channel(value) for value in color)
    x = (0.4124 * red + 0.3576 * green + 0.1805 * blue) / 0.95047
    y = 0.2126 * red + 0.7152 * green + 0.0722 * blue
    z = (0.0193 * red + 0.1192 * green + 0.9505 * blue) / 1.08883
    fx, fy, fz = (value ** (1 / 3) if value > 0.008856 else 7.787 * value + 16 / 116 for value in (x, y, z))
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def chroma(color):
    _, a, b = lab(color)
    return (a * a + b * b) ** 0.5


def count_colors(image, box):
    part = image.crop(tuple(value * 2 for value in box))
    return {color: count for count, color in part.getcolors(part.width * part.height)}


def share_of(colors, test):
    return sum(count for color, count in colors.items() if test(color)) / sum(colors.values())


for look in LOOKS:
    image = Image.open(ROOT / f'frames/look-shop-{look}-waiting-second-12-2x-1280x720.png').convert('RGB')
    whole = count_colors(image, (0, 0, 1280, 720))
    wall = count_colors(image, (0, 232, 248, 476))
    wall_color = max(wall, key=wall.get)
    # 一个人的脸在 seat - 136 到 seat + 8 之间，y 308 到 380；左边的一半是没有光的一半
    face = count_colors(image, (278, 308, 380, 380))
    dead = count_colors(image, (286, 352, 316, 372))
    dead_color = max(dead, key=dead.get)
    bright = max(whole, key=lambda color: luminance(color) if look != 'negative' else -luminance(color))
    print(look, 'wall', wall_color, 'unlit half of the face', dead_color, 'contrast', round(contrast(wall_color, dead_color), 2), 'difference in Lab', round(sum((a - b) ** 2 for a, b in zip(lab(wall_color), lab(dead_color))) ** 0.5))
    print('  strong colour in the whole picture', round(share_of(whole, lambda color: chroma(color) >= 40), 3), 'on the wall without a person', round(share_of(wall, lambda color: chroma(color) >= 40), 3))
    print('  colours that fill 1% or more of the face', sum(count / sum(face.values()) >= 0.01 for count in face.values()), 'text and eye colour in the face', round(share_of(face, lambda color: max(abs(a - b) for a, b in zip(color, bright)) < 12), 3), bright)

# Small Hours：纸条上的字落在 amber 上
page = Image.open(ROOT / 'frames/look-page-small-hours-2x-1440x780.png').convert('RGB')
note = count_colors(page, (800, 671, 945, 719))
print('small hours note, five largest colours', sorted(((count, color) for color, count in note.items()), reverse=True)[:5])
print('  cream on amber', round(contrast((255, 241, 201), (240, 178, 64)), 2))

# 脸上的标记与两只眼睛的大小，单位是 4 x 4 的方块，由 people.js 读出
source = (ROOT / 'src/open-after-ten/src/people.js').read_text()
for column, row, rows in re.findall(r"mark: \{ column: (\d+), row: (\d+), rows: (\[[^\]]*\]) \}", source):
    lines = json.loads(rows.replace("'", '"'))
    print('mark at column', column, 'row', row, 'light blocks', sum(line.count('c') for line in lines))
