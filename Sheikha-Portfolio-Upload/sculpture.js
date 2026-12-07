const stage = document.querySelector('#sculpture');
const wordmark = stage.querySelector('.logo-wordmark');
const face = wordmark.querySelector('.logo-face');
const rotateButton = stage.querySelector('#rotate-sculpture');
const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let angle = 0;

const sides = document.createDocumentFragment();
for (let depth = 15; depth > 0; depth--) {
  const side = face.cloneNode(true);
  side.className = 'logo-side';
  side.style.setProperty('--logo-depth', depth);
  sides.append(side);
}
wordmark.prepend(sides);

rotateButton.addEventListener('click', () => {
  angle = (angle + 1) % 3;
  stage.dataset.angle = String(angle);
});
rotateButton.hidden = false;

stage.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !pointerMotion.matches) return;
  const { left, top, width, height } = stage.getBoundingClientRect();
  const horizontal = (event.clientX - left) / width - .5;
  const vertical = (event.clientY - top) / height - .5;
  stage.style.setProperty('--logo-pointer-y', `${horizontal * 14}deg`);
  stage.style.setProperty('--logo-pointer-x', `${-vertical * 12}deg`);
});

function resetPointer() {
  stage.style.removeProperty('--logo-pointer-x');
  stage.style.removeProperty('--logo-pointer-y');
}
stage.addEventListener('pointerleave', resetPointer);
pointerMotion.addEventListener('change', resetPointer);
