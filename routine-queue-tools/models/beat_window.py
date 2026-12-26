import numpy as np

# 数值的来源（单位 ms）：
#   TAP_SD_*           REPP 论文 Experiment 3，166 人，与等间隔节拍之间误差的 SD
#   INTERVAL_SD_*      joint rushing 论文 Experiment 1，没有音乐训练的人，间隔 500 ms，节拍器停止之后的间隔 SD
#   OFFSET_MEAN        timekeeping 论文 Study 2，对照组平均提前 56 ms
#   OFFSET_SD          joint rushing 论文，没有音乐训练的人的 absolute asynchrony 的 SD，这里用作人与人之间提前量的 SD
#   DEVICE_DELAY       REPP 论文，浏览器里的误差 60 到 100 ms，取中间值
#   RUSH_PER_INTERVAL  joint rushing 论文，两人互相听见时，第一个 10 秒里每个间隔平均缩短 11 ms
TAP_SD_MEAN, TAP_SD_SPREAD = 40.68, 11.98
INTERVAL_SD_MEAN, INTERVAL_SD_SPREAD, INTERVAL_SD_AT = 34.0, 10.0, 500.0
OFFSET_MEAN, OFFSET_SD = -56.0, 35.0
DEVICE_DELAY = 80.0
RUSH_PER_INTERVAL = 11.0
SMALLEST_SD = 10.0

WINDOWS = [50, 100, 150, 200]
BEAT = 600.0
SILENT_BEATS = 8
PAIRS = 200_000
rng = np.random.default_rng(20261223)


def draw_players(count):
    tap_sd = np.maximum(SMALLEST_SD, rng.normal(TAP_SD_MEAN, TAP_SD_SPREAD, count))
    interval_sd = np.maximum(SMALLEST_SD, rng.normal(INTERVAL_SD_MEAN, INTERVAL_SD_SPREAD, count))
    offset = rng.normal(OFFSET_MEAN, OFFSET_SD, count)
    return tap_sd, interval_sd, offset


# 有声的一拍只有 tap_sd；连续第 n 个无声的拍再加上 n 个自己计时的间隔
def press_sd(tap_sd, interval_sd, beat, silent_in_a_row):
    return np.sqrt(tap_sd**2 + silent_in_a_row * (interval_sd * beat / INTERVAL_SD_AT) ** 2)


def pair_errors(silent_in_a_row, shift, beats=SILENT_BEATS, beat=BEAT, equal=False):
    tap_sd, interval_sd, offset = draw_players((PAIRS, 2))
    if equal:
        tap_sd[:], interval_sd[:] = TAP_SD_MEAN, INTERVAL_SD_MEAN
    centre = np.zeros((PAIRS, 2)) if shift is None else offset + shift
    spread = press_sd(tap_sd, interval_sd, beat, silent_in_a_row)
    return centre[:, :, None] + spread[:, :, None] * rng.standard_normal((PAIRS, 2, beats))


def print_shares(title, errors):
    print(title)
    for window in WINDOWS:
        counted = np.abs(errors) <= window
        points = counted.sum(axis=2)
        differ = (counted[:, 0] != counted[:, 1]).mean()
        decided = (points[:, 0] != points[:, 1]).mean()
        print(f"  +-{window:3d} ms  counted {counted.mean():6.1%}   players differ on a beat {differ:6.1%}   rounds of 8 with unequal points {decided:6.1%}")


print(f"A. Beat of {BEAT:.0f} ms, two strangers, {PAIRS} pairs")
for name, shift in [("own offset taken out", None), ("own offset left in", 0.0), ("own offset and device delay left in", DEVICE_DELAY)]:
    print_shares(f" sounding beat, {name}", pair_errors(0, shift))
    print_shares(f" one silent beat after sounding ones, {name}", pair_errors(1, shift))
print_shares(" one silent beat, two players with the same average spread, offset taken out", pair_errors(1, None, equal=True))

print("B. Average person: spread of a press in ms, and share counted at +-100 and +-150, for the n-th silent beat in a row")
for beat in [400.0, 500.0, 600.0, 800.0, 1000.0]:
    for silent in [0, 1, 2, 4]:
        spread = press_sd(TAP_SD_MEAN, INTERVAL_SD_MEAN, beat, silent)
        draws = np.abs(spread * rng.standard_normal(400_000))
        print(f"  beat {beat:5.0f} ms  silent {silent}  spread {spread:5.1f}  +-100 {np.mean(draws <= 100):6.1%}  +-150 {np.mean(draws <= 150):6.1%}  shared rush {silent * RUSH_PER_INTERVAL:3.0f} ms")

print("C. Share of all time that the window covers (a press at any moment counts with this chance)")
for beat in [500.0, 600.0, 800.0]:
    print(f"  beat {beat:.0f} ms: " + ", ".join(f"+-{w} {min(1.0, 2 * w / beat):.0%}" for w in WINDOWS))

print("D. Round of 60 s, bar of four beats of 600 ms, 25 silent beats, the last ten seconds hold 4 of them")
ROUND_BEATS, LAST_BEATS = 25, 4


def score(counted, rule):
    pairs, players, beats = counted.shape
    total = np.zeros((pairs, players))
    history = []
    run = np.zeros((pairs, players))
    locked = np.zeros((pairs, players), dtype=bool)
    for beat in range(beats):
        hit = counted[:, :, beat]
        if rule == "one point":
            total += hit
        elif rule == "run up to 4":
            run = np.where(hit, np.minimum(run + 1, 4), 0)
            total += run
        elif rule == "key off for one bar":
            hit = hit & ~locked
            total += hit
            locked = ~hit & ~locked
        elif rule == "point goes to the rival":
            total += hit
            total += ~hit[:, ::-1]
        elif rule == "tie broken, last four worth 2":
            total += hit * (2 if beat >= beats - LAST_BEATS else 1)
        history.append(total.copy())
    return history


for window in [100, 150]:
    counted = np.abs(pair_errors(1, None, beats=ROUND_BEATS)) <= window
    for rule in ["one point", "run up to 4", "key off for one bar", "tie broken, last four worth 2"]:
        history = score(counted, rule)
        lead = np.sign(history[-1 - LAST_BEATS][:, 0] - history[-1 - LAST_BEATS][:, 1])
        end = np.sign(history[-1][:, 0] - history[-1][:, 1])
        led = lead != 0
        turned = (led & (end != lead)).mean()
        gap = np.abs(history[-1][:, 0] - history[-1][:, 1]).mean()
        print(f"  +-{window} ms  {rule:30s} no leader at 50 s {1 - led.mean():6.1%}   leader at 50 s does not win {turned:6.1%} of rounds   draw at end {np.mean(end == 0):6.1%}   mean gap {gap:4.1f}")

# 每个无声的拍由误差更小的一方得到 1 分；误差相差不到 tie 毫秒的一拍没有人得分。
# cap 是领先的上限，像拔河的绳子一样，领先达到 cap 之后不再增加
def closer_press(tie, cap):
    size = np.abs(pair_errors(1, None, beats=ROUND_BEATS))
    size = np.where(size <= 150, size, np.inf)
    first, second = size[:, 0], size[:, 1]
    step = np.where(first + tie <= second, 1, np.where(second + tie <= first, -1, 0))
    step = np.where(np.isinf(first) & np.isinf(second), 0, step)
    lead = np.zeros(PAIRS)
    history = []
    for beat in range(ROUND_BEATS):
        lead = np.clip(lead + step[:, beat], -cap, cap)
        history.append(lead)
    return history


print("   The closer press inside +-150 ms takes the beat")
for tie, cap in [(1e-9, ROUND_BEATS), (20, ROUND_BEATS), (20, 5), (20, 3)]:
    history = closer_press(tie, cap)
    lead, end = np.sign(history[-1 - LAST_BEATS]), np.sign(history[-1])
    led = lead != 0
    print(f"  nobody scores below {tie:4.0f} ms apart, lead at most {cap:2d}   no leader at 50 s {1 - led.mean():6.1%}   leader at 50 s does not win {(led & (end != lead)).mean():6.1%} of rounds   draw at end {np.mean(end == 0):6.1%}   mean gap {np.abs(history[-1]).mean():4.1f}")

print("E. The closer press takes the beat (one silent beat, offset taken out)")
errors = np.abs(pair_errors(1, None))
difference = np.abs(errors[:, 0] - errors[:, 1])
for limit in [10, 20, 30]:
    print(f"  the two errors lie within {limit} ms of each other on {np.mean(difference <= limit):.1%} of beats")
both = (errors[:, 0] <= 150) & (errors[:, 1] <= 150)
print(f"  both within +-150 ms on {both.mean():.1%} of beats")

print("F. Sound in air at 343 m/s")
for metres in [0.5, 1, 3, 5, 10]:
    print(f"  {metres:4} m: {metres / 343 * 1000:4.1f} ms")
