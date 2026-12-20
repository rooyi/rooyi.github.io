const themeToggle = document.getElementById('theme-toggle');

import { playhtml } from "https://unpkg.com/playhtml";

// Assign each visitor a cursor color in the blue/gray range, persisted across visits.
function getCursorColor() {
  const stored = localStorage.getItem('cursor-color');
  if (stored) return stored;

  // 50/50 chance of a blue or a gray; pick a random shade within that band.
  const isBlue = Math.random() < 0.5;
  const hue = 210 + Math.floor(Math.random() * 20);      // 210–230 (blue)
  const saturation = isBlue ? 55 + Math.floor(Math.random() * 25) // 55–80%
                            : 5 + Math.floor(Math.random() * 10);  // 5–15% (gray)
  const lightness = 45 + Math.floor(Math.random() * 20);  // 45–65%
  const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;

  localStorage.setItem('cursor-color', color);
  return color;
}

playhtml.init({
  cursors: {
    enabled: true,
    room: "domain",
    playerIdentity: {
      publicKey: crypto.randomUUID(),
      playerStyle: { colorPalette: [getCursorColor()] }
    }
  }
});

// Hero gallery videos preload and show their real first frame (no poster), so a
// single click anywhere on the video starts playback. After it has started, the
// native controls take over.
document.querySelectorAll('video.gallery-hero').forEach((video) => {
  const startPlayback = () => {
    video.play();
    video.removeEventListener('click', startPlayback);
  };
  video.addEventListener('click', startPlayback);
});

// Reflect the saved theme onto <html>. The <head> init script does this before
// first paint on a fresh load; pageshow also covers back/forward-cache restores,
// which skip that script and would otherwise show a stale theme.
function applyStoredTheme() {
    let dark = false;
    try {
        dark = localStorage.getItem('theme') === 'dark';
    } catch (e) {}
    const root = document.documentElement;
    if (dark) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
}

window.addEventListener('pageshow', applyStoredTheme);

themeToggle.addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (next === 'dark') {
        root.setAttribute('data-theme', 'dark');
    } else {
        root.removeAttribute('data-theme');
    }
    try {
        localStorage.setItem('theme', next);
    } catch (e) {}
});

// Creative object images are large PNGs; fade each one in once it has decoded
// so pieces appear cleanly instead of streaming in top-down.
document.querySelectorAll('.object-img').forEach((img) => {
    const reveal = () => img.classList.add('is-loaded');
    const decodeThenReveal = () => img.decode().then(reveal).catch(reveal);
    if (img.complete) {
        decodeThenReveal();
    } else {
        img.addEventListener('load', decodeThenReveal, { once: true });
        img.addEventListener('error', reveal, { once: true });
    }
});
