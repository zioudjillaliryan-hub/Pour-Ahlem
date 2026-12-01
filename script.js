const canvas = document.querySelector('#sky');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let stars = [];
let animationFrame;

function resizeSky() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  stars = Array.from({ length: Math.min(95, Math.floor(width / 13)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.5 + 0.3,
    speed: Math.random() * 0.23 + 0.04,
    phase: Math.random() * Math.PI * 2,
    heart: Math.random() > 0.86
  }));
}

function drawSky(time = 0) {
  ctx.clearRect(0, 0, width, height);
  for (const star of stars) {
    const shimmer = 0.24 + (Math.sin(time * 0.001 + star.phase) + 1) * 0.27;
    star.y -= star.speed;
    if (star.y < -8) { star.y = height + 8; star.x = Math.random() * width; }
    ctx.globalAlpha = shimmer;
    ctx.fillStyle = star.heart ? '#ff7894' : '#f5d7e2';
    if (star.heart) {
      ctx.font = `${star.radius * 8 + 4}px serif`;
      ctx.fillText('♥', star.x, star.y);
    } else {
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  animationFrame = requestAnimationFrame(drawSky);
}

resizeSky();
drawSky();
window.addEventListener('resize', resizeSky, { passive: true });

const note = document.querySelector('#loveNote');
const noteCard = document.querySelector('.note-card');
const revealButton = document.querySelector('#revealButton');
const observer = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) noteCard.classList.add('is-visible');
}, { threshold: 0.18 });
observer.observe(note);

revealButton.addEventListener('click', () => {
  revealButton.setAttribute('aria-expanded', 'true');
  note.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Optional tiny chime, generated locally with Web Audio (no audio file or network needed).
let audioContext;
let soundOn = false;
const soundToggle = document.querySelector('#soundToggle');
function playChime() {
  if (!soundOn) return;
  audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
  const now = audioContext.currentTime;
  [659.25, 783.99, 987.77].forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now + index * 0.13);
    gain.gain.exponentialRampToValueAtTime(0.045, now + index * 0.13 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.13 + 0.55);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now + index * 0.13);
    oscillator.stop(now + index * 0.13 + 0.58);
  });
}
soundToggle.setAttribute('aria-pressed', 'false');
soundToggle.addEventListener('click', async () => {
  soundOn = !soundOn;
  soundToggle.setAttribute('aria-pressed', String(soundOn));
  soundToggle.setAttribute('aria-label', soundOn ? 'Désactiver les petits sons du cœur' : 'Activer les petits sons du cœur');
  if (soundOn) {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();
    playChime();
  }
});
revealButton.addEventListener('click', playChime);

window.addEventListener('pagehide', () => cancelAnimationFrame(animationFrame));
