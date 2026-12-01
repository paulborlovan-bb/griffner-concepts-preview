/* Filme, die von selbst laufen, aber anzuhalten sind (WCAG 2.2.2 Pausieren, Beenden, Ausblenden). Für die v2 und v3 Seiten
   (2026-12-01). Läuft stumm, sobald der Film im Bild ist, und hält außerhalb an. Wer „weniger Bewegung“ eingestellt hat, sieht das
   Standbild und startet selbst. Hat jemand angehalten, startet nichts mehr von allein.
   btn: Knopf mit [data-fo2-play-l] (Text) und einem Zeichen; onTime(t): Filmzeit für Untertitel. */
import { reduce } from './core.js';

export function initVideo(v, btn, { onTime, threshold = .25 } = {}) {
  if (!v) return;
  let user = reduce ? 'paused' : '';           /* '' = Seite entscheidet, 'paused' / 'playing' = Wahl der Person */
  let inView = false;
  const lbl = btn && btn.querySelector('[data-fo2-play-l],[data-v3-play-l]');
  const show = () => {
    if (!btn) return;
    const playing = !v.paused;
    btn.classList.toggle('is-paused', !playing);
    if (lbl) lbl.textContent = playing ? 'Film anhalten' : 'Film abspielen';
  };
  const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => show()); };
  const sync = () => { if (inView && user !== 'paused') play(); else v.pause(); };
  v.addEventListener('play', show); v.addEventListener('pause', show);
  if (onTime) {
    v.addEventListener('timeupdate', () => onTime(v.currentTime));
    onTime(0);
  }
  if (btn) btn.addEventListener('click', () => {
    if (v.paused) { user = 'playing'; play(); } else { user = 'paused'; v.pause(); }
  });
  new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; sync(); }), { threshold }).observe(v);
  show();
}
