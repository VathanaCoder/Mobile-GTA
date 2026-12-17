const $ = id => document.getElementById(id);
const video = $('video');
const LOAD_MS = 30000;
const END_AT = 6 * 60 + 48; // video stops at 6:48
const tips = ['Tip: Switch between Jason and Lucia during missions.', 'Tip: Keep your phone charged for long sessions.',
  'Tip: Police remember faces. Lay low.', 'Tip: Headphones give the best experience.'];
const steps = ['Checking for files', 'Finding GTA 6 files', 'GTA 6 files found', 'Verifying game data',
  'Unpacking Vice City', 'Loading Jason', 'Loading Lucia', 'Loading cars', 'Loading textures',
  'Compiling shaders', 'Connecting to Leonida', 'Starting game'];

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
}

const mode = () => document.querySelector('[name=mode]:checked').value;
try {
  const saved = localStorage.getItem('mode');
  if (saved) document.querySelector(`[value="${saved}"]`).checked = true;
} catch (e) {}
$('panel').onchange = () => {
  try { localStorage.setItem('mode', mode()); } catch (e) {}
  if (mode() === 'chrome' && document.fullscreenElement) document.exitFullscreen();
};
$('gear').onclick = () => $('panel').hidden = !$('panel').hidden;

$('play').onclick = async () => {
  // unlock sound while we still have the tap
  video.muted = true;
  video.play().then(() => { video.pause(); video.currentTime = 0; video.muted = false; }).catch(() => {});
  if (mode() === 'full') try {
    await document.documentElement.requestFullscreen();
    await screen.orientation.lock('landscape');
  } catch (e) {}
  load();
};

function load() {
  show('load');
  $('log').innerHTML = '';
  const start = Date.now();
  let last = -1;
  const timer = setInterval(() => {
    const x = Math.min((Date.now() - start) / LOAD_MS, 1);
    const t = x + Math.sin(x * Math.PI * 8) / 35; // speeds up and stalls like a real loader
    $('size').textContent = (t * 118.4).toFixed(1) + ' / 118.4 GB';
    $('fill').style.width = t * 100 + '%';
    $('pct').textContent = Math.floor(t * 100) + '%';
    $('tip').textContent = tips[Math.floor(t * 7.99) % tips.length];
    const i = Math.min(Math.floor(t * steps.length), steps.length - 1);
    if (i !== last) {
      if (last >= 0) {
        const li = document.createElement('li');
        li.textContent = '✓ ' + steps[last];
        $('log').append(li);
        if ($('log').children.length > 3) $('log').firstChild.remove();
      }
      $('status').textContent = steps[i] + '…';
      last = i;
    }
    if (x === 1) {
      clearInterval(timer);
      show('rotate');
      setTimeout(playMovie, 4000);
    }
  }, 100);
}

function fit() {
  document.body.style.setProperty('--w', innerWidth + 'px');
  document.body.style.setProperty('--h', innerHeight + 'px');
  $('movie').classList.toggle('turned', innerHeight > innerWidth);
}
addEventListener('resize', fit);

function playMovie() {
  show('movie');
  fit();
  $('end').hidden = true;
  video.currentTime = 0;
  video.muted = false;
  if (video.error) return video.onerror();
  video.play().catch(() => $('tap').hidden = false);
}

$('tap').onclick = () => { $('tap').hidden = true; video.play(); };
const finish = () => { video.pause(); $('end').hidden = false; };
video.onended = finish;
video.ontimeupdate = () => { if (video.currentTime >= END_AT && $('end').hidden) finish(); };
video.onerror = () => { $('tap').hidden = false; $('tap').textContent = 'Video missing: video/gta6.mp4'; };
$('again').onclick = playMovie;

// keep playback alive
video.onpause = () => {
  if (video.ended || video.currentTime >= END_AT || !$('end').hidden) return;
  $('tap').textContent = 'Tap to continue';
  $('tap').hidden = false;
};
video.onplaying = () => $('tap').hidden = true;
video.onclick = () => video.play().catch(() => {});
let seen = -1, stuck = 0;
setInterval(() => {
  stuck = !video.paused && video.currentTime === seen ? stuck + 1 : 0;
  seen = video.currentTime;
  if (stuck >= 3) { stuck = 0; video.currentTime = seen + 0.1; video.play().catch(() => {}); }
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && $('movie').classList.contains('on') && $('end').hidden) video.play().catch(() => {});
});
