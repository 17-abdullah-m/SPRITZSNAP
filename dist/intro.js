const oldSectionLink = window.location?.hash;
if (oldSectionLink === '#machines' || oldSectionLink === '#packaging') {
  window.location.replace(`collection.html${oldSectionLink}`);
}

const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const storefront = document.querySelector('.storefront');
const sceneControls = document.querySelector('.scene-controls');
const scenePlay = document.querySelector('#scene-play');
const scenes = [...document.querySelectorAll('.storefront-image')];
const sceneDots = [...sceneControls.querySelectorAll('.scene-dot')];
const sceneDuration = 5000;
let sceneIndex = 0;
let visibleStorefront = true;
let userPaused = false;
let sceneTimer;

function showScene(index) {
  sceneIndex = index;
  for (const [position, scene] of scenes.entries()) {
    const wasCurrent = scene.classList.contains('is-current');
    const isCurrent = position === sceneIndex;
    scene.classList.toggle('is-leaving', wasCurrent && !isCurrent);
    scene.classList.toggle('is-current', isCurrent);
    sceneDots[position].setAttribute('aria-pressed', String(isCurrent));
  }
}

function scheduleScene() {
  clearTimeout(sceneTimer);
  const canPlay = motion.matches && !userPaused && visibleStorefront && !document.hidden;
  storefront.classList.toggle('is-paused', !canPlay);
  scenePlay.hidden = !motion.matches;
  scenePlay.textContent = userPaused ? 'Play slideshow' : 'Pause slideshow';

  if (canPlay) {
    sceneTimer = setTimeout(() => {
      showScene((sceneIndex + 1) % scenes.length);
      scheduleScene();
    }, sceneDuration);
  }
}

for (const [index, dot] of sceneDots.entries()) {
  dot.addEventListener('click', () => {
    showScene(index);
    scheduleScene();
  });
}
scenePlay.addEventListener('click', () => {
  userPaused = !userPaused;
  scheduleScene();
});
motion.addEventListener('change', scheduleScene);
document.addEventListener('visibilitychange', scheduleScene);
if ('IntersectionObserver' in window) {
  const storefrontObserver = new IntersectionObserver(([entry]) => {
    visibleStorefront = entry.isIntersecting;
    scheduleScene();
  }, { threshold: .15 });
  storefrontObserver.observe(storefront);
}
sceneControls.hidden = false;
scheduleScene();
