const musicButton = document.querySelector("#music-toggle");
const musicLabel = document.querySelector("#music-label");
const audio = document.querySelector("#background-audio");

let audioContext;
let musicTimer;
let noteIndex = 0;
let usingAudioFile = false;

const melody = [
  392, 523, 659, 523, 440, 587, 698, 587,
  392, 523, 659, 784, 698, 659, 523, 440,
];

function playNote(frequency, startTime, duration, volume) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

function startGeneratedMusic() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    musicLabel.textContent = "Музика недоступна";
    return false;
  }

  audioContext = audioContext || new AudioContext();
  audioContext.resume();
  noteIndex = 0;
  const playNextNote = () => {
    const now = audioContext.currentTime;
    playNote(melody[noteIndex % melody.length], now, 0.5, 0.045);
    if (noteIndex % 4 === 0) {
      playNote(melody[(noteIndex + 4) % melody.length] / 2, now, 1.65, 0.018);
    }
    noteIndex += 1;
  };
  playNextNote();
  musicTimer = window.setInterval(playNextNote, 480);
  usingAudioFile = false;
  return true;
}

function setMusicPlaying(isPlaying) {
  musicButton.classList.toggle("is-playing", isPlaying);
  musicButton.setAttribute("aria-pressed", String(isPlaying));
}

function stopMusic() {
  window.clearInterval(musicTimer);
  musicTimer = undefined;
  if (usingAudioFile) {
    audio.pause();
    audio.currentTime = 0;
  }
  if (audioContext && audioContext.state !== "closed") {
    audioContext.suspend();
  }
  usingAudioFile = false;
  musicLabel.textContent = "Увімкнути мелодію";
  setMusicPlaying(false);
}

musicButton.addEventListener("click", async () => {
  if (musicButton.getAttribute("aria-pressed") === "true") {
    stopMusic();
    return;
  }

  musicLabel.textContent = "Готуємо музику...";
  try {
    await audio.play();
    usingAudioFile = true;
    musicLabel.textContent = "Вимкнути музику";
    setMusicPlaying(true);
  } catch {
    const started = startGeneratedMusic();
    if (started) {
      musicLabel.textContent = "Вимкнути мелодію";
      setMusicPlaying(true);
    } else {
      setMusicPlaying(false);
    }
  }
});

audio.addEventListener("error", () => {
  if (musicButton.getAttribute("aria-pressed") === "true" && usingAudioFile) {
    stopMusic();
  }
});

document.querySelectorAll(".photo-frame img, .hero-photo img").forEach((image) => {
  const frame = image.closest(".photo-frame, .hero-photo");
  image.addEventListener("load", () => frame.classList.add("has-photo"));
  image.addEventListener("error", () => {
    image.hidden = true;
  });
  if (image.complete && image.naturalWidth > 0) {
    frame.classList.add("has-photo");
  } else if (image.complete) {
    image.hidden = true;
  }
});

const particleCanvas = document.querySelector("#particle-canvas");
const particleContext = particleCanvas?.getContext("2d");

if (particleCanvas && particleContext && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let particles = [];
  let particleWidth = 0;
  let particleHeight = 0;

  function resizeParticles() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    particleWidth = window.innerWidth;
    particleHeight = window.innerHeight;
    particleCanvas.width = particleWidth * pixelRatio;
    particleCanvas.height = particleHeight * pixelRatio;
    particleCanvas.style.width = `${particleWidth}px`;
    particleCanvas.style.height = `${particleHeight}px`;
    particleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const count = Math.min(55, Math.max(24, Math.round(particleWidth / 24)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * particleWidth,
      y: Math.random() * particleHeight,
      radius: 0.8 + Math.random() * 2,
      speedX: -0.12 + Math.random() * 0.24,
      speedY: -0.18 - Math.random() * 0.22,
      alpha: 0.18 + Math.random() * 0.42,
      pulse: Math.random() * Math.PI * 2,
    }));
  }

  function drawParticles() {
    particleContext.clearRect(0, 0, particleWidth, particleHeight);

    particles.forEach((particle) => {
      particle.x += particle.speedX;
      particle.y += particle.speedY;
      particle.pulse += 0.018;

      if (particle.y < -10) particle.y = particleHeight + 10;
      if (particle.x < -10) particle.x = particleWidth + 10;
      if (particle.x > particleWidth + 10) particle.x = -10;

      const glow = particle.alpha + Math.sin(particle.pulse) * 0.12;
      particleContext.beginPath();
      particleContext.fillStyle = `rgba(122, 189, 145, ${Math.max(0.08, glow)})`;
      particleContext.shadowColor = "rgba(100, 221, 155, 0.55)";
      particleContext.shadowBlur = 8;
      particleContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      particleContext.fill();
    });

    particleContext.shadowBlur = 0;
    window.requestAnimationFrame(drawParticles);
  }

  window.addEventListener("resize", resizeParticles);
  resizeParticles();
  drawParticles();
}
