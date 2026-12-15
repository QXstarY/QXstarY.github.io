'use strict';

const movie = document.querySelector('#movie');
const controls = document.querySelector('.controls');
const motion = document.querySelector('#motion');
const steps = [...document.querySelectorAll('.steps button')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 760px)');
const affiliations = document.querySelector('.affiliations');

function layout() {
  affiliations.open = !narrow.matches;
}
narrow.addEventListener('change', layout);
layout();

let paused = reduced.matches;
let inView = true;
let stageIndex = 0;

function setPlayButton() {
  motion.classList.toggle('playing', !movie.paused);
  motion.title = movie.paused ? 'Play animation' : 'Pause animation';
  motion.setAttribute('aria-label', motion.title);
}

function playIfVisible() {
  if (paused || !inView || document.hidden || document.querySelector('dialog[open]')) {
    movie.pause();
  } else if (movie.paused) {
    movie.play().catch(setPlayButton);
  }
}

// The final transition returns to the first stage 0.4 s before the loop ends.
function syncStage() {
  const current = movie.currentTime >= 16.6 ? 0 : movie.currentTime;
  const next = steps.reduce((last, step, i) => current >= Number(step.dataset.start) ? i : last, 0);
  if (next === stageIndex) return;
  steps[stageIndex].setAttribute('aria-pressed', 'false');
  steps[next].setAttribute('aria-pressed', 'true');
  document.querySelector('#number').textContent = String(next + 1).padStart(2, '0');
  document.querySelector('#stage').textContent = steps[next].getAttribute('aria-label');
  stageIndex = next;
}

steps.forEach(step => {
  step.addEventListener('click', () => {
    paused = true;
    movie.pause();
    movie.currentTime = Number(step.dataset.seek);
    syncStage();
  });
});
motion.addEventListener('click', () => {
  paused = !movie.paused;
  playIfVisible();
});
movie.addEventListener('timeupdate', syncStage);
movie.addEventListener('seeked', syncStage);
movie.addEventListener('play', setPlayButton);
movie.addEventListener('pause', setPlayButton);
movie.addEventListener('error', () => { controls.hidden = true; });
document.addEventListener('visibilitychange', playIfVisible);
reduced.addEventListener('change', () => {
  paused = reduced.matches;
  playIfVisible();
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    playIfVisible();
  }).observe(movie);
}
controls.hidden = Boolean(movie.error);
setPlayButton();

// Native anchors handle the abstract. The citation link opens a shareable dialog.
const dialogs = [...document.querySelectorAll('dialog')];
function showResource() {
  const target = dialogs.find(dialog => '#' + dialog.id === location.hash);
  for (const dialog of dialogs) {
    if (dialog.open && dialog !== target) dialog.close();
  }
  if (target && !target.open) {
    target.showModal();
    target.scrollTop = 0;
  }
  playIfVisible();
}
for (const dialog of dialogs) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (location.hash === '#' + dialog.id) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    playIfVisible();
  });
}
window.addEventListener('hashchange', showResource);
showResource();

const copy = document.querySelector('#copy');
let resetCopy;
copy.addEventListener('click', async () => {
  const citation = document.querySelector('#bibtex code');
  try {
    await navigator.clipboard.writeText(citation.textContent);
    copy.textContent = 'Copied';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(citation);
    copy.textContent = 'Text selected · copy manually';
  }
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 2200);
});
