from fractions import Fraction
from math import comb

LEVEL = Fraction(1, 20)


def one_sided_p(first, second, size):
    # Fisher 的单侧检验：在合计不变时，第一组得到 first 次或更多次的概率
    total = first + second
    ways = sum(comb(size, k) * comb(size, total - k) for k in range(first, min(size, total) + 1) if total - k <= size)
    return Fraction(ways, comb(2 * size, total))


def probability(count, size, share):
    return comb(size, count) * share**count * (1 - share) ** (size - count)


def power(size, awarded_share, other_share):
    found = Fraction(0)
    for first in range(size + 1):
        for second in range(size + 1):
            if one_sided_p(first, second, size) <= LEVEL:
                found += probability(first, size, awarded_share) * probability(second, size, other_share)
    return float(found)


half, fifth = Fraction(1, 2), Fraction(1, 5)
for size in (6, 12, 15, 18, 19, 20, 21, 22):
    print(size, round(100 * power(size, half, fifth), 1))

# 22 December 的记录：九个 pitch 里有八个高于 "weak"，每个 theme 三个 pitch 互不影响
above_weak = Fraction(8, 9)
one_theme = 1 - (1 - above_weak) ** 3
print('all three themes', round(100 * float(one_theme**3), 1), 'both themes', round(100 * float(one_theme**2), 1))
