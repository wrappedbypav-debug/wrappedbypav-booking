const menu = document.querySelector('.menu');
const nav = document.querySelector('#primary');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
function updateHeader() {
  document.querySelector('header').classList.toggle('scrolled', scrollY > 24);
}
function updateNavigation() {
  for (const link of nav.querySelectorAll('a')) {
    if (link.getAttribute('href') === location.pathname + location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
updateHeader();
updateNavigation();
addEventListener('scroll', updateHeader, {passive:true});
addEventListener('hashchange', updateNavigation);

const comparison = document.querySelector('.comparison');
if (comparison) {
  const slider = comparison.querySelector('input');
  slider.addEventListener('input', () => comparison.style.setProperty('--position', slider.value + '%'));
  function moveDivider(event) {
    const bounds = comparison.getBoundingClientRect();
    slider.value = Math.max(0, Math.min(100, (event.clientX - bounds.left) / bounds.width * 100));
    slider.dispatchEvent(new Event('input'));
  }
  slider.addEventListener('pointerdown', event => {
    event.preventDefault();
    slider.focus({preventScroll:true});
    slider.setPointerCapture(event.pointerId);
    moveDivider(event);
  });
  slider.addEventListener('pointermove', event => {
    if (slider.hasPointerCapture(event.pointerId)) moveDivider(event);
  });
}

const filters = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('.project')];
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    for (const project of projects) project.hidden = filter.dataset.filter !== 'all' && !project.dataset.services.split(' ').includes(filter.dataset.filter);
  });
}
const viewer = document.querySelector('dialog');
if (viewer) {
  let index = 0;
  let visible = [];
  let startX;
  function showProject(offset) {
    index = (index + offset + visible.length) % visible.length;
    const project = visible[index];
    const title = project.querySelector('h3').textContent;
    const image = viewer.querySelector('img');
    image.src = project.querySelector('button').dataset.image;
    image.alt = title;
    viewer.querySelector('h3').textContent = title;
    viewer.querySelector('.viewer-description').textContent = project.querySelector('.project-caption').innerText.replace(title, '').trim();
    for (const button of viewer.querySelectorAll('[data-prev],[data-next]')) button.disabled = visible.length < 2;
  }
  for (const project of projects) {
    project.querySelector('button').addEventListener('click', () => {
      visible = projects.filter(item => !item.hidden);
      index = visible.indexOf(project);
      showProject(0);
      viewer.showModal();
    });
  }
  viewer.querySelector('[data-close]').onclick = () => viewer.close();
  viewer.querySelector('[data-prev]').onclick = () => showProject(-1);
  viewer.querySelector('[data-next]').onclick = () => showProject(1);
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showProject(-1);
    if (event.key === 'ArrowRight') showProject(1);
  });
  viewer.addEventListener('touchstart', event => { startX = event.changedTouches[0].clientX; }, {passive:true});
  viewer.addEventListener('touchend', event => {
    const distance = event.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 55) showProject(distance > 0 ? -1 : 1);
  }, {passive:true});
}

