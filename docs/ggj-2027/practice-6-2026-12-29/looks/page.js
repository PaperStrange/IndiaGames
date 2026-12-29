const list = document.querySelector('#looks');
const toggle = document.querySelector('#toggle');

const contexts = LOOKS.map(({ name, line }, index) => {
  const section = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = `${index + 1}. ${name}`;
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  canvas.id = `look-${index + 1}`;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `${name}: one figure flies through the wall of the lit room, one warms up at the fire, two legs stick out of the snow.`);
  const paragraph = document.createElement('p');
  paragraph.textContent = line;
  section.append(heading, canvas, paragraph);
  list.append(section);
  return canvas.getContext('2d');
});

let isPlaying = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let startMilliseconds = null;

function drawAll(state) {
  LOOKS.forEach((look, index) => {
    drawnTexts = [];
    look.draw(contexts[index], state);
  });
}

function tick(milliseconds) {
  if (!isPlaying) return;
  startMilliseconds ??= milliseconds;
  drawAll(stateAt((milliseconds - startMilliseconds) / 1000));
  requestAnimationFrame(tick);
}

function show() {
  toggle.textContent = isPlaying ? 'Hold the moment' : 'Let it move';
  if (isPlaying) {
    startMilliseconds = null;
    requestAnimationFrame(tick);
  } else drawAll(MOMENT);
}

toggle.addEventListener('click', () => {
  isPlaying = !isPlaying;
  show();
});

show();
