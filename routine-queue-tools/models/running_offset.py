import contextlib
import io

import numpy as np

with contextlib.redirect_stdout(io.StringIO()):
    import beat_window as model

# 一局 25 个小节，每个小节 3 个有声的拍和 1 个无声的拍（600 ms 一拍）。
# offset 取玩家最近 12 次有声的拍的误差的中间值；第 4 个小节的无声的拍之前正好有 12 次，
# 所以前 3 个小节的无声的拍不产生分数。
BARS, SOUNDING_IN_BAR, MEASURED_PRESSES, MEASURING_BARS = 25, 3, 12, 3
WINDOW, CLOSE = 150, 20
PAIRS = model.PAIRS

tap_sd, interval_sd, offset = model.draw_players((PAIRS, 2))
usual = offset + model.DEVICE_DELAY
silent_sd = model.press_sd(tap_sd, interval_sd, model.BEAT, 1)
sounding = usual[:, :, None] + tap_sd[:, :, None] * model.rng.standard_normal((PAIRS, 2, BARS * SOUNDING_IN_BAR))
silent = usual[:, :, None] + silent_sd[:, :, None] * model.rng.standard_normal((PAIRS, 2, BARS))

distances = []
offset_errors = []
for bar in range(MEASURING_BARS, BARS):
    presses_so_far = (bar + 1) * SOUNDING_IN_BAR
    measured = np.median(sounding[:, :, presses_so_far - MEASURED_PRESSES:presses_so_far], axis=2)
    offset_errors.append(usual - measured)
    distances.append(np.abs(silent[:, :, bar] - measured))
distance = np.stack(distances, axis=2)

counted = distance <= WINDOW
size = np.where(counted, distance, np.inf)
step = np.where(size[:, 0] < size[:, 1], 1, np.where(size[:, 1] < size[:, 0], -1, 0))
close = np.abs(distance[:, 0] - distance[:, 1]) < CLOSE
step = np.where(close, 0, step)

print(f"scored silent beats {distance.shape[2]}, first one at {(MEASURING_BARS * 4 + SOUNDING_IN_BAR) * model.BEAT / 1000:.1f} s")
print(f"error of the measured offset {np.std(offset_errors):.1f} ms, presses within +-{WINDOW} ms {counted.mean():.1%}, beats without a step because of {CLOSE} ms {close.mean():.1%}")
pulled = step != 0
for scored_beats in [1, 2, 3]:
    second = ((MEASURING_BARS + scored_beats - 1) * 4 + SOUNDING_IN_BAR) * model.BEAT / 1000
    print(f"  first step by second {second:.1f}: {pulled[:, :scored_beats].any(axis=1).mean():.1%} of rounds")
scored_seconds = distance.shape[2] * 2 * WINDOW / 1000
print(f"  presses on scored silent beats count during {scored_seconds:.1f} s, {scored_seconds / (BARS * 4 * model.BEAT / 1000):.1%} of the round")
for limit in [3, 5, distance.shape[2]]:
    lead = np.zeros(PAIRS)
    history = []
    for beat in range(distance.shape[2]):
        lead = np.clip(lead + step[:, beat], -limit, limit)
        history.append(lead)
    before, end = np.sign(history[-1 - model.LAST_BEATS]), np.sign(history[-1])
    led = before != 0
    print(f"  lead at most {limit:2d}: no leader at 50 s {1 - led.mean():.1%}, leader at 50 s does not win {(led & (end != before)).mean():.1%} of rounds, draw at the end {np.mean(end == 0):.1%}")
