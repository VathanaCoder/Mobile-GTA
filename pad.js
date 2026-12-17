// password gate (only the scrambled value is stored)
(() => {
  const h = s => { let x = 2166136261; for (let r = 0; r < 4000; r++) for (const c of s + 'vc' + r) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  const KEY = 2179512525, lock = $('lock');
  try { if (localStorage.getItem('ok') == KEY) lock.hidden = true; } catch (e) {}
  const go = () => {
    if (h($('pw').value) === KEY) {
      lock.hidden = true;
      try { localStorage.setItem('ok', KEY); } catch (e) {}
    } else { $('msg').textContent = 'Wrong password'; $('pw').value = ''; }
  };
  $('unlock').onclick = go;
  $('pw').onkeydown = e => { if (e.key === 'Enter') go(); };
})();

// joystick setting
const joy = $('joy');
try { joy.checked = localStorage.getItem('joy') === '1'; } catch (e) {}
const usePad = () => {
  $('pad').hidden = !joy.checked;
  try { localStorage.setItem('joy', joy.checked ? '1' : '0'); } catch (e) {}
};
joy.addEventListener('change', usePad);
usePad();

// draggable thumb sticks
document.querySelectorAll('.stick').forEach(s => {
  const k = s.firstElementChild;
  let id = null, sx, sy;
  s.onpointerdown = e => { id = e.pointerId; sx = e.clientX; sy = e.clientY; s.setPointerCapture(id); };
  s.onpointermove = e => {
    if (e.pointerId !== id) return;
    let x = e.clientX - sx, y = e.clientY - sy;
    if ($('movie').classList.contains('turned')) [x, y] = [y, -x];
    const m = Math.min(1, 34 / (Math.hypot(x, y) || 1));
    k.style.transform = `translate(${x * m}px,${y * m}px)`;
  };
  s.onpointerup = s.onpointercancel = () => { id = null; k.style.transform = ''; };
});
document.querySelectorAll('#pad button').forEach(b => b.addEventListener('pointerdown', () => navigator.vibrate && navigator.vibrate(20)));
