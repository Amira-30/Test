// Games carousel: moves the track with translateX, shows 3 / 2 / 1 cards depending on screen width
const track = document.getElementById('gamesTrack');
const items = track.querySelectorAll('.game-item');
const prevBtn = document.getElementById('prevGame');
const nextBtn = document.getElementById('nextGame');
let index = 0;

function perView() {
  if (window.innerWidth >= 992) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}
function update() {
  const maxIndex = items.length - perView();
  if (index > maxIndex) index = maxIndex;
  track.style.transform = `translateX(${-index * items[0].offsetWidth}px)`;
}
nextBtn.addEventListener('click', () => {
  const step = perView();
  const maxIndex = items.length - step;
  index = index + step <= maxIndex ? index + step : (index < maxIndex ? maxIndex : 0);
  update();
});
prevBtn.addEventListener('click', () => {
  const step = perView();
  const maxIndex = items.length - step;
  index = index - step >= 0 ? index - step : (index > 0 ? 0 : maxIndex);
  update();
});
window.addEventListener('resize', update);
update();

// close the mobile menu after clicking a link
document.querySelectorAll('#navMenu .nav-link').forEach(link => {
  link.addEventListener('click', () => {
    const menu = document.getElementById('navMenu');
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  });
});
