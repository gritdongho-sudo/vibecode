const scenes = [...document.querySelectorAll('.scene')];
const partButtons = [...document.querySelectorAll('.bar nav button')];
const counter = document.querySelector('.bar output');
let now = 0;

// 학습내용마다 마지막 화면에 END 표시를 단다. 내용이 다 나오면 보인다(style.css의 .endmark)
scenes.forEach((s, i) => {
  const { part } = s.dataset;
  if (['start', 'end', scenes[i + 1]?.dataset.part].includes(part)) return;
  s.classList.add('last');
  s.insertAdjacentHTML('beforeend', '<p class="endmark">END</p>');
});

const steps = () => [...scenes[now].querySelectorAll('[data-step]')];
const changed = () => scenes[now].dispatchEvent(new CustomEvent('steps', {
  detail: steps().filter(s => s.classList.contains('on')).length
}));

function show(index, allSteps = false) {
  now = Math.max(0, Math.min(scenes.length - 1, index));
  scenes.forEach((s, i) => s.classList.toggle('on', i === now));
  steps().forEach(s => s.classList.toggle('on', allSteps));
  partButtons.forEach(b => b.dataset.part === scenes[now].dataset.part
    ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  const part = document.querySelector('.bar nav [aria-current]');
  if (part) part.parentElement.scrollLeft = part.offsetLeft - part.parentElement.offsetLeft - 16;
  counter.textContent = `${now + 1} / ${scenes.length}`;
  document.querySelector('main').scrollTop = 0;
  if (location.hash !== `#${now + 1}`) history.replaceState(null, '', `#${now + 1}`);
  changed();
}
function next() {
  const waiting = steps().find(s => !s.classList.contains('on'));
  if (waiting) { waiting.classList.add('on'); changed(); }
  else if (now < scenes.length - 1) show(now + 1);
}
function prev() {
  const shown = steps().filter(s => s.classList.contains('on')).pop();
  if (shown) { shown.classList.remove('on'); changed(); }
  else if (now > 0) show(now - 1, true);
}
function resetSteps() {
  steps().forEach(s => s.classList.remove('on'));
  changed();
}
function fullscreen() {
  const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  p?.catch(() => {});
}
function onKey(key) {
  if (['ArrowRight', 'PageDown', ' '].includes(key)) next();
  else if (['ArrowLeft', 'PageUp'].includes(key)) prev();
  else if (key === 'Home') show(0);
  else if (key === 'End') show(scenes.length - 1);
  else if (key.toLowerCase() === 'f' || key === 'ㄹ') fullscreen();
  else return false;
  return true;
}

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,select,textarea')) return;
  if (e.key === ' ' && e.target.closest('button,a')) return;
  if (onKey(e.key)) e.preventDefault();
});
addEventListener('message', e => {
  if ([...document.querySelectorAll('iframe')].some(f => f.contentWindow === e.source) && typeof e.data?.lessonKey === 'string') onKey(e.data.lessonKey);
});
addEventListener('hashchange', () => show((parseInt(location.hash.slice(1)) || 1) - 1));
document.querySelectorAll('.pick').forEach(p => p.addEventListener('click', () => { p.classList.add('on'); changed(); }));
partButtons.forEach(b => b.addEventListener('click', () => show(scenes.findIndex(s => s.dataset.part === b.dataset.part))));
document.querySelector('#prev').addEventListener('click', prev);
document.querySelector('#next').addEventListener('click', next);
document.querySelector('#full').addEventListener('click', fullscreen);
document.querySelector('.bar').addEventListener('click', e => { if (e.detail) document.activeElement.blur(); });
addEventListener('DOMContentLoaded', () => show((parseInt(location.hash.slice(1)) || 1) - 1));
