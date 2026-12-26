import math
import random
from dataclasses import dataclass, replace
from statistics import NormalDist

ROUND_SECONDS = 60.0
ROUNDS_PER_CELL = 2000
FIRST_MOMENT_LIMIT_SECONDS = 15.0

# Welchman 2010, Data analysis：6.8% 的 trial 低于 100 ms，3.5% 高于 500 ms。
# 由这两个 quantile 求出 lognormal 的参数，median 应接近文中的 207 ms。
FASTEST_REACTION_MS = 100.0
SLOWEST_REACTION_MS = 500.0
Z_LOW = NormalDist().inv_cdf(0.068)
Z_HIGH = NormalDist().inv_cdf(1 - 0.035)
SIMPLE_LOG_SIGMA = math.log(SLOWEST_REACTION_MS / FASTEST_REACTION_MS) / (Z_HIGH - Z_LOW)
SIMPLE_LOG_MEDIAN = math.log(FASTEST_REACTION_MS) - Z_LOW * SIMPLE_LOG_SIGMA

# Kunde 2011, Experiment 1：分辨两种图像并按 keyboard 的平均时间与错误率。
READ_MEAN_MS = 326.0
READ_ERROR_ON_STRIKE = 0.011
READ_ERROR_ON_FEINT = 0.047

# 以下为本 model 的假设，来源中没有数值。
READ_SPREAD_MS = 70.0
DEVICE_DELAY_MS = 50.0
MEAN_PAUSE_SECONDS = 1.5
SHORTEST_PAUSE_SECONDS = 0.3
STRIKE_RECOVERY_SECONDS = 1.0
ANSWER_RECOVERY_SECONDS = 0.6


@dataclass(frozen=True)
class Rules:
    raise_seconds: float      # 举手到真假可分辨的时间
    fall_seconds: float       # 真假可分辨到命中的时间
    hit_points: float
    dodge_points: float
    flinch_points: float
    ignored_feint_points: float
    mean_pause_seconds: float = MEAN_PAUSE_SECONDS
    read_mean_ms: float = READ_MEAN_MS
    feint_recovery_seconds: float = 0.0


@dataclass(frozen=True)
class Plan:
    name: str
    raises: bool
    strike_share: float
    answer: str               # "never" / "guess" / "read"
    guess_share: float


def simple_reaction_seconds(rng):
    while True:
        reaction_ms = rng.lognormvariate(SIMPLE_LOG_MEDIAN, SIMPLE_LOG_SIGMA)
        if FASTEST_REACTION_MS <= reaction_ms <= SLOWEST_REACTION_MS:
            return (reaction_ms + DEVICE_DELAY_MS) / 1000


def read_reaction_seconds(rng, rules):
    reaction_ms = max(FASTEST_REACTION_MS, rng.gauss(rules.read_mean_ms, READ_SPREAD_MS))
    return (reaction_ms + DEVICE_DELAY_MS) / 1000


def answer_delay(plan, is_strike, rules, rng):
    # 返回从举手开始到回应生效的秒数；None 表示没有回应。
    if plan.answer == "guess" and rng.random() < plan.guess_share:
        return simple_reaction_seconds(rng)
    if plan.answer == "read":
        error_share = READ_ERROR_ON_STRIKE if is_strike else READ_ERROR_ON_FEINT
        sees_strike = is_strike != (rng.random() < error_share)
        if sees_strike:
            return rules.raise_seconds + read_reaction_seconds(rng, rules)
    return None


def next_pause(rng, rules):
    return SHORTEST_PAUSE_SECONDS + rng.expovariate(1 / (rules.mean_pause_seconds - SHORTEST_PAUSE_SECONDS))


def play_round(plans, rules, rng):
    scores = [0.0, 0.0]
    flinch_times = []
    double_raises = 0
    landing_seconds = rules.raise_seconds + rules.fall_seconds
    next_raise = [next_pause(rng, rules) if plan.raises else math.inf for plan in plans]
    while True:
        actor = 0 if next_raise[0] <= next_raise[1] else 1
        other = 1 - actor
        start = next_raise[actor]
        if start + landing_seconds > ROUND_SECONDS:
            return scores, flinch_times, double_raises
        # 对手在看见举手之前也举手：两人的手互相挡住，双方都不得分。
        if next_raise[other] - start < simple_reaction_seconds(rng):
            double_raises += 1
            for player in (actor, other):
                next_raise[player] = start + landing_seconds + STRIKE_RECOVERY_SECONDS + next_pause(rng, rules)
            continue
        is_strike = rng.random() < plans[actor].strike_share
        delay = answer_delay(plans[other], is_strike, rules, rng)
        answered_in_time = delay is not None and delay <= landing_seconds
        actor_free = start + landing_seconds + (STRIKE_RECOVERY_SECONDS if is_strike else rules.feint_recovery_seconds)
        if is_strike:
            if answered_in_time:
                scores[other] += rules.dodge_points
            else:
                scores[actor] += rules.hit_points
        elif answered_in_time:
            scores[actor] += rules.flinch_points
            flinch_times.append(start + delay)
        else:
            scores[actor] += rules.ignored_feint_points
        next_raise[actor] = actor_free + next_pause(rng, rules)
        if plans[other].raises:
            other_free = start + landing_seconds
            if delay is not None:
                other_free += ANSWER_RECOVERY_SECONDS
            next_raise[other] = max(next_raise[other], other_free + SHORTEST_PAUSE_SECONDS)


def compare(row, column, rules, seed):
    rng = random.Random(seed)
    row_wins = column_wins = 0
    flinches = doubles = early = 0
    for _ in range(ROUNDS_PER_CELL):
        scores, flinch_times, double_raises = play_round((row, column), rules, rng)
        row_wins += scores[0] > scores[1]
        column_wins += scores[1] > scores[0]
        flinches += len(flinch_times)
        doubles += double_raises
        early += any(moment <= FIRST_MOMENT_LIMIT_SECONDS for moment in flinch_times)
    share = 100 / ROUNDS_PER_CELL
    return row_wins * share, column_wins * share, flinches / ROUNDS_PER_CELL, doubles / ROUNDS_PER_CELL, early * share


def balanced_plan(rules):
    # 2x2 zero-sum matrix 的 mixed plan；hit = 1。
    b, c, f = rules.dodge_points, rules.flinch_points, -rules.ignored_feint_points
    total = 1 + b + c + f
    return (c + f) / total, (1 + f) / total, (c - f * b) / total


def print_reaction_tables():
    rng = random.Random(1)
    samples = 40000
    print(f"simple reaction: median {math.exp(SIMPLE_LOG_MEDIAN):.0f} ms, log sigma {SIMPLE_LOG_SIGMA:.3f}")
    guesses = [simple_reaction_seconds(rng) for _ in range(samples)]
    base = Rules(0.4, 0.2, 1, 1, 1, 0)
    reads = [read_reaction_seconds(rng, base) for _ in range(samples)]
    print("seconds available | answers at first sight in time % | answers after telling apart in time %")
    for window_ms in range(100, 701, 50):
        in_time = [100 * sum(value <= window_ms / 1000 for value in values) / samples for values in (guesses, reads)]
        print(f"{window_ms / 1000:.2f} | {in_time[0]:.1f} | {in_time[1]:.1f}")


def main():
    print_reaction_tables()
    base = Rules(0.4, 0.2, 1, 1, 1, 0)
    strike_share, guess_share, value = balanced_plan(base)
    print(f"\nbalanced plan: strikes {strike_share:.3f}, answers {guess_share:.3f}, gain for each raise {value:.3f}")
    act = Plan("Act", True, strike_share, "guess", guess_share)
    wait_still = Plan("Wait, stands still", False, 0, "never", 0)
    wait_answers = Plan("Wait, answers each raise", False, 0, "guess", 1)
    wait_reads = Plan("Wait, tells apart", False, 0, "read", 0)
    only_strikes = replace(act, name="Only strikes", strike_share=1.0)
    only_feints = replace(act, name="Only feints", strike_share=0.0)
    print("\nact against | act wins % | other wins % | flinches a round | both raise a round | first flinch within 15 s %")
    for column in (act, wait_still, wait_answers, wait_reads, only_strikes, only_feints):
        print(column.name, *(f"{number:.1f}" for number in compare(act, column, base, 11)), sep=" | ")

    print("\nprice of a flinch 0: act against a player who answers each raise")
    free_flinch = replace(base, flinch_points=0)
    for share in (0.1, strike_share, 0.5, 1.0):
        plan = replace(act, strike_share=share)
        print(f"strikes {share:.2f}", *(f"{number:.1f}" for number in compare(plan, wait_answers, free_flinch, 12)), sep=" | ")

    print("\nseconds from the visible difference to the hit: act against a player who waits and tells apart")
    for read_mean_ms in (READ_MEAN_MS - 50, READ_MEAN_MS, READ_MEAN_MS + 100):
        print(f"mean time to tell apart {read_mean_ms:.0f} ms")
        for fall_ms in range(200, 601, 50):
            rules = replace(base, fall_seconds=fall_ms / 1000, read_mean_ms=read_mean_ms)
            print(f"{fall_ms / 1000:.2f}", *(f"{number:.1f}" for number in compare(act, wait_reads, rules, 13)[:2]), sep=" | ")

    print("\nmean pause between raises: act against act")
    for pause in (0.8, 1.0, 1.25, 1.5, 2.0, 3.0):
        rules = replace(base, mean_pause_seconds=pause)
        print(f"{pause:.2f}", *(f"{number:.1f}" for number in compare(act, act, rules, 14)), sep=" | ")

    print("\na feint ties the hand as long as a strike; dodge 1; act plays the balanced plan of each flinch price")
    for flinch_points in (1.0, 0.5, 0.25):
        rules = replace(base, flinch_points=flinch_points, feint_recovery_seconds=STRIKE_RECOVERY_SECONDS,
                        mean_pause_seconds=1.0)
        strikes, answers, gain = balanced_plan(rules)
        fair_act = Plan("Act", True, strikes, "guess", answers)
        print(f"flinch {flinch_points}: strikes {strikes:.3f}, answers {answers:.3f}, gain {gain:.3f}")
        for column in (fair_act, wait_still, wait_answers, wait_reads,
                       replace(fair_act, name="Only strikes", strike_share=1.0),
                       replace(fair_act, name="Only feints", strike_share=0.0)):
            print(column.name, *(f"{number:.1f}" for number in compare(fair_act, column, rules, 15)), sep=" | ")

    chosen = replace(base, flinch_points=0.5, feint_recovery_seconds=STRIKE_RECOVERY_SECONDS, mean_pause_seconds=1.0)
    strikes, answers, _ = balanced_plan(chosen)
    chosen_act = Plan("Act", True, strikes, "guess", answers)
    print("\nchosen rule (flinch 0.5): visible difference before the hit, act against a player who waits and tells apart")
    for read_mean_ms in (READ_MEAN_MS - 50, READ_MEAN_MS, READ_MEAN_MS + 100):
        for fall_ms in range(200, 501, 50):
            rules = replace(chosen, fall_seconds=fall_ms / 1000, read_mean_ms=read_mean_ms)
            print(f"mean {read_mean_ms:.0f} ms", f"{fall_ms / 1000:.2f} s",
                  *(f"{number:.1f}" for number in compare(chosen_act, wait_reads, rules, 16)[:2]), sep=" | ")
    print("\nchosen rule with a free flinch: act against a player who answers each raise")
    for share in (0.1, strikes, 0.5, 1.0):
        plan = replace(chosen_act, strike_share=share)
        result = compare(plan, wait_answers, replace(chosen, flinch_points=0), 17)
        print(f"strikes {share:.2f}", *(f"{number:.1f}" for number in result), sep=" | ")

    print("\ngain for each raise: dodge b, flinch c, ignored feint f")
    for b, c, f in ((1, 1, 0), (1, 1, 0.5), (1, 1, 1), (2, 1, 0.5), (1, 0.5, 0), (3, 1, 0), (1, 2, 0)):
        result = balanced_plan(Rules(0.4, 0.2, 1, b, c, -f))
        print(f"b {b} c {c} f {f}", *(f"{number:.3f}" for number in result), sep=" | ")


main()
