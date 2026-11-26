// === 1. Sambutan Confetti Pastel ===
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');

const pastelColors = [
  '#f472b6', // pink pastel cerah
  '#fbcfe8', // baby pink
  '#c084fc', // lavender
  '#e9d5ff', // soft lilac
  '#60a5fa', // sky blue
  '#bae6fd', // baby blue
  '#6ee7b7', // mint
  '#fde047'  // butter yellow
];

let confettiPieces = [];
let confettiAnimId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function launchConfetti(count = 160) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * (canvas.height * 0.35),
      vx: Math.cos(angle) * (speed * 0.45),
      vy: 2.5 + Math.random() * 4.5,
      size: 7 + Math.random() * 8,
      color: pastelColors[Math.floor(Math.random() * pastelColors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      shape: Math.random() > 0.35 ? 'rect' : 'circle',
      opacity: 1
    });
  }

  if (!confettiAnimId) {
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  confettiPieces = confettiPieces.filter((p) => p.y < canvas.height + 40 && p.opacity > 0.05);

  for (const p of confettiPieces) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04; // gravitasi lembut
    p.vx *= 0.99;
    p.rotation += p.rotSpeed;

    if (p.y > canvas.height * 0.78) {
      p.opacity -= 0.015;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.opacity);
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;

    if (p.shape === 'rect') {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (confettiPieces.length > 0) {
    confettiAnimId = requestAnimationFrame(animateConfetti);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiAnimId = null;
  }
}

// Jalankan sambutan confetti otomatis saat website dibuka
window.addEventListener('DOMContentLoaded', () => {
  launchConfetti(190);
  setTimeout(() => launchConfetti(90), 600);

  // Auto-hide toast sambutan setelah 6.5 detik
  const toast = document.getElementById('welcome-toast');
  const toastClose = document.getElementById('toast-close');
  const hideToast = () => toast.classList.add('hidden');

  toastClose.addEventListener('click', hideToast);
  setTimeout(hideToast, 6500);

  // Buat bintang-bintang pastel berkedip di background
  const sparklesLayer = document.getElementById('sparkles-layer');
  const symbols = ['✨', '⭐', '🌸', '💖'];
  for (let i = 0; i < 18; i++) {
    const dot = document.createElement('span');
    dot.className = 'sparkle-dot';
    dot.textContent = symbols[i % symbols.length];
    dot.style.left = `${Math.random() * 96}%`;
    dot.style.top = `${Math.random() * 92}%`;
    dot.style.animationDelay = `${(Math.random() * 3).toFixed(2)}s`;
    sparklesLayer.appendChild(dot);
  }
});

// Tombol untuk tabur confetti lagi
document.getElementById('btn-confetti').addEventListener('click', () => launchConfetti(150));
document.getElementById('btn-hero-confetti').addEventListener('click', () => launchConfetti(170));

// === 2. Interaksi & Suara Karakter My Little Pony ===
const ponyBubble = document.getElementById('pony-bubble');
const ponyActors = document.querySelectorAll('.pony-actor, .hero-pony-item');

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Suara "tring tring" ceria saat karakter pony diklik
function playPonySound() {
  const ctxAudio = getAudioContext();
  if (!ctxAudio) return;

  const now = ctxAudio.currentTime;
  const bellHits = [
    { time: 0, baseFreq: 1318.51, overtone: 2637.02 },    // Tring 1 (E6 + E7)
    { time: 0.16, baseFreq: 1567.98, overtone: 3135.96 }  // Tring 2 (G6 + G7)
  ];

  bellHits.forEach((hit) => {
    const start = now + hit.time;
    const duration = 0.45;

    [hit.baseFreq, hit.overtone].forEach((freq, idx) => {
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const peak = idx === 0 ? 0.22 : 0.1;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

      osc.connect(gain);
      gain.connect(ctxAudio.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  });
}

ponyActors.forEach((pony) => {
  pony.addEventListener('click', () => {
    const quote = pony.dataset.quote || 'Friendship is Magic! ✨';
    ponyBubble.textContent = quote;
    ponyBubble.style.transform = 'scale(1.05)';
    setTimeout(() => {
      ponyBubble.style.transform = 'scale(1)';
    }, 220);

    pony.classList.remove('jump');
    void pony.offsetWidth; // trigger reflow
    pony.classList.add('jump');

    playPonySound();
    launchConfetti(45);
  });
});

// === 3. Galeri Foto & Lightbox ===
const photos = [
  { src: 'foto 1.jpeg', caption: 'Foto 1 — Momen Spesial Azzahra Pramesti' },
  { src: 'foto 2.jpeg', caption: 'Foto 2 — XII TKJ Bangun Nusa Bangsa' },
  { src: 'foto 3.jpeg', caption: 'Foto 3 — Cerita Indah Penuh Warna Pastel' }
];

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
let currentIndex = 0;

function openLightbox(index) {
  currentIndex = index;
  lightboxImg.src = encodeURI(photos[currentIndex].src);
  lightboxImg.alt = photos[currentIndex].caption;
  lightboxCaption.textContent = photos[currentIndex].caption;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}

function navigateLightbox(step) {
  currentIndex = (currentIndex + step + photos.length) % photos.length;
  openLightbox(currentIndex);
}

document.querySelectorAll('.photo-card').forEach((card) => {
  card.addEventListener('click', () => {
    openLightbox(Number(card.dataset.index));
  });
});

document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
document.getElementById('lightbox-prev').addEventListener('click', () => navigateLightbox(-1));
document.getElementById('lightbox-next').addEventListener('click', () => navigateLightbox(1));

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') navigateLightbox(-1);
  if (e.key === 'ArrowRight') navigateLightbox(1);
});
