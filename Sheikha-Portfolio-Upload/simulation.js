const simulation = document.querySelector('#simulation');
const controls = simulation.querySelector('.simulation-controls');
const slider = simulation.querySelector('#vehicle-position');
const vehicle = simulation.querySelector('#approaching-vehicle');
const toggle = simulation.querySelector('#toggle-warning');
const play = simulation.querySelector('#play-warning-demo');
const playLabel = play.querySelector('[data-play-label]');
const pauseLabel = play.querySelector('[data-pause-label]');
const stateCopy = simulation.querySelectorAll('[data-warning-copy]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let position = slider.valueAsNumber;
let limit;
let frame;
let lastFrame;

function renderVehicle() {
  const x = 88 + 7.2 * position;
  const opacity = frame === undefined ? 1 : Math.min(1, position / 5, (limit - position) / 5);
  vehicle.setAttribute('transform', `translate(${x.toFixed(1)} 139)`);
  vehicle.setAttribute('opacity', opacity.toFixed(2));
  const step = Math.round(position);
  if (slider.valueAsNumber !== step) slider.value = String(step);
}

function updateWarning(state) {
  simulation.dataset.warningState = state;
  limit = state === 'active' ? 68 : 100;
  slider.max = String(limit);
  if (position > limit) position = frame === undefined ? limit : 0;
  for (const text of stateCopy) text.hidden = text.dataset.warningCopy !== state;
  renderVehicle();
}

function advance(now) {
  const elapsed = lastFrame === undefined ? 0 : Math.min((now - lastFrame) / 1000, .06);
  lastFrame = now;
  const isWarning = simulation.dataset.warningState === 'active';
  const slowdown = isWarning ? Math.max(0, Math.min(1, (position - 22) / 16)) : 0;
  position = (position + elapsed * (22 - 12 * slowdown)) % limit;
  renderVehicle();
  frame = requestAnimationFrame(advance);
}

function pause() {
  if (frame !== undefined) cancelAnimationFrame(frame);
  frame = undefined;
  lastFrame = undefined;
  playLabel.hidden = false;
  pauseLabel.hidden = true;
  renderVehicle();
}

play.addEventListener('click', () => {
  if (frame !== undefined) {
    pause();
    return;
  }
  if (position >= limit) position = 0;
  playLabel.hidden = true;
  pauseLabel.hidden = false;
  frame = requestAnimationFrame(advance);
});

slider.addEventListener('input', () => {
  position = slider.valueAsNumber;
  pause();
});
toggle.addEventListener('click', () => {
  updateWarning(simulation.dataset.warningState === 'active' ? 'normal' : 'active');
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

updateWarning(simulation.dataset.warningState);
controls.hidden = false;
