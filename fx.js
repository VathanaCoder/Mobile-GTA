// glowing particles, flash and sounds
const cv = $('fx'), cx = cv.getContext('2d');
let dots = [], audio;

function size() {
  cv.width = innerWidth; cv.height = innerHeight;
  dots = Array.from({length: 60}, () => ({x: Math.random() * cv.width, y: Math.random() * cv.height,
    r: Math.random() * 2.5 + .5, v: Math.random() * .7 + .2, c: Math.random() > .5 ? '#ff5fb0' : '#ffd36e'}));
}
addEventListener('resize', size);
size();

(function draw() {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (!$('movie').classList.contains('on')) for (const d of dots) {
    d.y -= d.v;
    if (d.y < -5) d.y = cv.height + 5;
    cx.fillStyle = d.c; cx.shadowColor = d.c; cx.shadowBlur = 10;
    cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 7); cx.fill();
  }
  requestAnimationFrame(draw);
})();

function beep(freq, len) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(.08, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + len);
  o.connect(g).connect(audio.destination);
  o.start(); o.stop(audio.currentTime + len);
}

function flash() {
  const f = $('flash');
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
}

$('play').addEventListener('click', () => {
  const A = window.AudioContext || window.webkitAudioContext;
  if (A) audio = audio || new A();
  flash(); beep(440, .5); setTimeout(() => beep(880, .6), 120);
});
new MutationObserver(() => beep(660, .1)).observe($('status'), {childList: true});
new MutationObserver(() => { if (!$('load').classList.contains('on')) flash(); })
  .observe($('load'), {attributes: true, attributeFilter: ['class']});

// fake FPS counter: mostly 58-60, sometimes a small drop
setInterval(() => {
  if (video.paused) return;
  const n = Math.random() < .08 ? 25 + Math.floor(Math.random() * 3) : 29 + Math.floor(Math.random() * 2);
  $('fps').textContent = n + ' FPS';
}, 500);
