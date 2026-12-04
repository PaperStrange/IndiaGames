// Fixed-timestep loop: update() always gets the same dt, so gameplay is
// identical at 30, 60 or 144 Hz and tests can step it deterministically.
export function createLoop({ update, render, step = 1 / 60 }) {
  const clock = { time: 0, frame: 0, scale: 1, hitstop: 0, paused: false };
  let last = 0;
  let acc = 0;
  let raf = 0;

  function runStep() {
    update(step, clock);
    clock.time += step;
    clock.frame += 1;
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    let dt = Math.min((now - last) / 1000, 0.1); // clamp after tab switch
    last = now;
    if (clock.hitstop > 0) {
      clock.hitstop -= dt;
      dt = 0;
    }
    if (!clock.paused) {
      acc += dt * clock.scale;
      let guard = 0;
      while (acc >= step && guard++ < 8) {
        runStep();
        acc -= step;
      }
    }
    render(clock);
  }

  return {
    clock,
    start() {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(raf);
    },
    // Freeze the simulation briefly on impact. 0.04-0.1 s feels punchy.
    hitstop(seconds) {
      clock.hitstop = Math.max(clock.hitstop, seconds);
    },
    // Deterministic stepping for tests and bots: no wall clock involved.
    advance(frames = 1) {
      for (let i = 0; i < frames; i++) runStep();
      render(clock);
    },
  };
}
